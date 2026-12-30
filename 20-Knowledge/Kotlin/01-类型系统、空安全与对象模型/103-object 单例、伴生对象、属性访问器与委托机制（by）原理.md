---
domain: Kotlin
module: 类型系统、空安全与对象模型
---

# 103-object 单例、伴生对象、属性访问器与委托机制（by）原理

Kotlin 在语法层面直接砍掉了 Java 里的 `static` 关键字、显式 getter/setter 模板以及手写单例的繁文缛节，转而提供 `object`、`companion object`、一等公民属性（Property）与 `by` 委托机制。看透这些特性在 JVM 字节码中的展开方式，才能避免在并发初始化、Java 互操作以及内存分配上踩进隐蔽坑点。

---

## object 单例、匿名对象与 companion object 的字节码本质

### 1. `object` 声明：线程安全的饿汉式单例
```kotlin
object IdGenerator {
    fun nextId(): Long = System.nanoTime()
}
```
编译器把 `object` 编译成一个带私有构造器、`public static final` 静态实例字段的 `final` 类，并在 JVM 类的 `<clinit>` 静态初始化块中完成实例化：

```java
public final class IdGenerator {
    @NotNull
    public static final IdGenerator INSTANCE;

    private IdGenerator() {}

    public final long nextId() {
        return System.nanoTime();
    }

    static {
        INSTANCE = new IdGenerator();
    }
}
```
- **核心特征**：利用 JVM 类加载机制天然保证**线程安全与延迟到首次类加载时初始化**；但因为不能声明构造器，无法在构造阶段传入动态依赖参数，且在单元测试中难以直接 Mock，因此只适合无状态工具或纯常量注册表，有复杂依赖的服务仍应交给 IoC 容器管理。

### 2. `object : Interface` 对象表达式（匿名内部类）
与单例声明不同，`object : Runnable { ... }` 每次执行都会**创建一个新匿名类实例**（类似 Java 匿名内部类，但可同时实现多个接口并直接修改捕获的外层局部变量——底层借助 `Ref` 包装，详见 [[201-高阶函数、Lambda 编译机制与 inline、noinline、crossinline 本质#Lambda 捕获变量与堆分配真相：无捕获单例 vs Ref 装箱|捕获变量与 Ref 装箱]]）。

### 3. `companion object` 伴生对象：静态内部类持有唯一实例
Kotlin 之所以废除 `static`，是因为想贯彻“一切皆对象”——伴生对象本身是一个**真正的对象**，可以实现接口、继承类、被当作参数传递给函数，甚至参与泛型约束。

在字节码中，`class Config { companion object { ... } }` 会生成一个名为 `Config$Companion` 的静态内部类，并在外部类 `Config` 中持有一个 `public static final Companion Companion = new Companion(null)` 静态引用。

因此，在伴生对象里声明成员时，**不同修饰符在字节码和性能上的差别非常大**：

| 写法 | 生成的字节码形态 | Java 调用方式 | 适用场景 |
| :--- | :--- | :--- | :--- |
| `val MAX = 100` | `Config` 里的 `private static final int MAX` + `Companion.getMAX()` | `Config.Companion.getMAX()` | 纯 Kotlin 内部只读值（有方法调用间接层） |
| `const val MAX = 100` | `public static final int MAX = 100`，**调用点直接编译期内联字面量** | `Config.MAX` | 原始类型与 `String` 的编译期常量（零开销首选） |
| `@JvmField val CACHE = ...` | 直接暴露 `public static final` 字段，**不生成 getter/setter** | `Config.CACHE` | 非原始/非编译期常量的静态常量（如 `Regex`、`Logger`） |
| `@JvmStatic fun of(...)` | 除 `Companion.of(...)` 外，**额外在外部类生成真正的 `public static` 桥接方法** | `Config.of(...)` | 需要给 Java 优雅静态调用的工厂方法 |

> [!TIP] 别把伴生对象里的常量漏写 `const`
> 伴生对象里写 `val DEFAULT_TIMEOUT = 3000L` 不仅会在每次读取时多走一次 `Companion.getDEFAULT_TIMEOUT()` 方法调用，还迫使 JVM 初始化 `Companion` 内部类对象；改成 `const val` 后直接内联成字节码常量指令，既省内存又无间接调用。

---

## 属性模型（Property）、Backing Field 与 lateinit 底层机制

Java 里“字段（Field）”和“访问器（Getter/Setter）”是割裂的，迫使开发者要么把字段设成 `public` 丧失封装，要么满屏写无聊的 `getXxx`/`setXxx`。Kotlin 直接把**属性（Property）**升级为语言一等公民：你声明的 `var age: Int = 0` 在字节码层面对应 `private int age`（幕后字段）+ `public int getAge()` + `public void setAge(int)`。

### 1. Backing Field（幕后字段）与 `field` 标识符
并不是每个属性在字节码里都会生成真实的存储字段！编译器只在以下两种情况生成 Backing Field：
1. 属性使用了至少一个默认访问器（`get` 或 `set`）；
2. 自定义访问器中显式引用了特殊标识符 **`field`**。

如果一个 `val` 属性完全由其他属性计算得出且未引用 `field`，字节码中**不会分配任何存储字段**，只生成一个纯计算 `getter` 方法：

```kotlin
class Rectangle(val width: Int, val height: Int) {
    // 无 Backing Field，对象内存中不占任何空间
    val area: Int
        get() = width * height

    // 引用了 field，字节码中生成 private int tag 字段
    var tag: String = ""
        set(value) {
            field = value.trim()
        }
}
```
- **常见递归栈溢出坑**：在自定义 `set(value)` 里把 `field = value` 误写成 `tag = value`，会编译成 `setTag(value)` 无限递归调用自身，直接 `StackOverflowError`。

### 2. `lateinit var` 的底层真相与三大限制
在依赖注入（Spring `@Autowired`）或测试框架（`@BeforeEach`）中，属性无法在构造器里初始化，但又不想声明成可空类型导致处处判空。`lateinit var` 允许把非空属性的初始化延迟到构造之后。

- **字节码原理**：编译器把 `lateinit var repo: UserRepo` 编译为一个**允许暂存 `null` 的普通字段**；每次在 `getRepo()` 里读取它时，自动插入空值检查：

```java
// lateinit var repo: UserRepo 反编译后的 getter 逻辑
@NotNull
public final UserRepo getRepo() {
    UserRepo var1 = this.repo;
    if (var1 == null) {
        Intrinsics.throwUninitializedPropertyAccessException("repo");
    }
    return var1;
}
```

- **由此直接推导出 `lateinit` 的三大硬性限制（面试高频）**：
  1. **必须是 `var`**（必须在构造之后可被重新赋值）；
  2. **不能是可空类型**（因为底层正是用 `null` 作为“尚未初始化”的哨兵标记，若允许合法值就是 `null`，哨兵语义立刻失效）；
  3. **不能是基本数据类型（`Int`/`Long`/`Boolean` 等）**（JVM 基本类型字段默认值为 `0`/`false`，无法存放 `null` 哨兵标记；基本类型的延迟初始化需改用属性委托 `Delegates.notNull<Int>()`）。
- **安全探测**：可通过反射语法 `::repo.isInitialized` 检查是否已初始化（编译器直接优化为 `this.repo != null`，**不会触发真正反射开销**）。

---

## 类委托（by）：编译期静态转发如何替代脆弱继承

面向对象设计里反复强调“组合优于继承”，但在 Java 里写装饰器模式（Decorator）极其痛苦——即便只想拦截 `Map` 的 `put` 方法加一行日志，也得把其余十几个接口方法全部手动转发一遍。

Kotlin 的**类委托（Class Delegation）**直接把这套枯燥的样板转发交给了编译器：

```kotlin
class CountingMap<K, V>(
    private val inner: MutableMap<K, V>,
) : MutableMap<K, V> by inner {

    var putCount: Int = 0
        private set

    override fun put(key: K, value: V): V? {
        putCount++
        return inner.put(key, value)
    }
}
```

- **字节码机制**：编译器自动生成 `MutableMap` 所有未被覆写的方法，方法体内一行代码直接转发给 `this.$$delegate_0.xxx(...)`，**完全是编译期静态绑定，零反射、零动态代理开销**。
- **容易忽视的自调用陷阱（Self-Call Pitfall）**：如果被委托对象 `inner` 在 `putAll()` 内部调用了 `this.put()`，这里的 `this` 指向的是 `inner` 本身而不是外层的 `CountingMap`，因此 `CountingMap.putCount` 不会被累加！这也是装饰器/委托模式与继承在语义上的经典差异。

---

## 属性委托（by）与 lazy 三种线程安全模式源码拆解

把多个类里重复出现的属性存取逻辑（惰性加载、配置热读、变更监听、线程本地缓存）抽成一个可复用组件，就是**属性委托（Delegated Properties）**。

### 1. 编译期展开原理：`KProperty` 静态元数据 + 委托实例
写 `val token: String by TokenDelegate()` 时，编译器自动做三件事：
1. 在类里生成一个合成的私有字段 `private final TokenDelegate token$delegate = new TokenDelegate()`；
2. 在类的静态初始化块中生成静态数组 `static final KProperty[] $$delegatedProperties`（缓存属性名等元数据，**整个类只创建一次，不在每次读写时重新分配**）；
3. 把 `getToken()` / `setToken(v)` 转发为 `token$delegate.getValue(this, $$delegatedProperties[0])` 与 `setValue(...)`。

实现自定义委托无需强制继承特定接口，只需提供满足签名的 `operator fun getValue` / `setValue` 即可（标准库提供了 `ReadOnlyProperty<T, V>` 与 `ReadWriteProperty<T, V>` 辅助接口约束签名）。

### 2. `by lazy` 三种线程安全模式源码与选型
标准库中最常用的属性委托 `by lazy(mode) { initializer }` 底层对应三个实现类，核心差异在于**并发初始化的同步成本与防重入语义**：

| 模式（`LazyThreadSafetyMode`） | 底层实现类 | 同步机制 | 特点与适用场景 |
| :--- | :--- | :--- | :--- |
| **`SYNCHRONIZED`（默认）** | `SynchronizedLazyImpl` | DCL 双重检查锁 + `synchronized` + `@Volatile` | 保证 `initializer` **绝对只执行一次**且结果对所有线程可见；**服务端多线程共享对象的默认首选** |
| **`PUBLICATION`** | `SafePublicationLazyImpl` | 无锁 CAS（`AtomicReferenceFieldUpdater`） | 允许多个线程并发竞态计算 `initializer`，但只有 CAS 赢家的值会被最终发布生效；适合**初始化无副作用、纯计算且想避开重量锁**的场景 |
| **`NONE`** | `UnsafeLazyImpl` | 无任何锁与 `volatile` | 零同步开销，性能最高，但**完全非线程安全**；仅限单线程封闭环境（如 Actor 单线程内部、确定无并发访问的局部对象） |

```kotlin
// 关键源码机制示意（SynchronizedLazyImpl 核心逻辑）
override val value: T
    get() {
        val v1 = _value
        // 首次读取命中已初始化值时直接无锁返回
        if (v1 !== UNINITIALIZED_VALUE) {
            @Suppress("UNCHECKED_CAST")
            return v1 as T
        }
        return synchronized(lock) {
            val v2 = _value
            if (v2 !== UNINITIALIZED_VALUE) {
                @Suppress("UNCHECKED_CAST")
                v2 as T
            } else {
                val typedValue = initializer!!()
                _value = typedValue
                // 置空闭包引用，防止捕获的外层大对象发生内存泄漏！
                initializer = null
                typedValue
            }
        }
    }
```

- **源码里的精妙细节**：
  1. 用私有单例哨兵 `UNINITIALIZED_VALUE` 而不是 `null` 判断是否初始化，因此 `by lazy` **完美支持计算结果为 `null` 的可空属性**（不会因为结果是 `null` 而反复重算）；
  2. 初始化完成后立刻执行 `initializer = null`，**主动断开 Lambda 闭包引用**，避免闭包捕获的临时大对象随长生命周期对象常驻内存导致 GC 无法回收。

---

## 常见面试追问与坑点

1. **为什么 `by lazy` 只能用于 `val`，而 `lateinit` 只能用于 `var`？**
   - `by lazy` 底层返回的是只读委托 `Lazy<T>`（仅定义了 `getValue`，没有 `setValue`），语义是“首次访问时惰性算出一个不变的值”；
   - `lateinit` 语义是“声明后由外部框架或生命周期钩子重新赋值写入”，必然要求可写，因此限定为 `var`。
2. **在 `object` 单例中使用 `by lazy` 或互相引用时，会发生类初始化死锁吗？**
   - **会！** `object` 的实例化发生在 JVM `<clinit>` 类初始化锁期间。如果线程 A 初始化 `object A` 时同步引用 `object B`，同时线程 B 初始化 `object B` 时引用 `object A`（或在 `object` 初始化块里开新线程访问同一个 `object`），会触发经典的 JVM `<clinit>` 循环等待死锁，且 `jstack` 里看不到常规 `synchronized` 锁竞争。解决方式是打破静态初始化环路，把相互依赖移出顶层初始化路径。
3. **委托属性支持局部委托（方法体内部 `val x by lazy { ... }`）吗？**
   - **支持**（Kotlin 1.1+）。局部 `by lazy` 在复杂分支逻辑里非常实用：如果某条前置分支提前 `return`，昂贵的计算闭包根本不会被执行。但注意每进一次函数都会创建一个轻量 `Lazy` 包装对象，极高频热点循环里应权衡分配成本。
