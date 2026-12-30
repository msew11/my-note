---
domain: Kotlin
module: 类型系统、空安全与对象模型
---

# 102-类模型、data class、sealed class 与 value class 底层实现

在服务端开发中，超过一半的类既不是复杂的领域服务，也不是多层继承体系，而是承载数据传输（DTO）、状态分支（事件/结果）与强类型业务标识（`UserId`/`OrderId`）的值建模载体。Kotlin 通过“默认 `final`”收紧继承边界，再用 `data class`、`sealed` 与 `@JvmInline value class` 三把手术刀，把原本在 Java 里动辄上百行的样板代码与隐性装箱开销一并压缩进编译期字节码生成。

---

## 构造器体系、初始化顺序与默认 final 的设计哲学

### 1. 主构造器、次构造器与严格初始化顺序
Kotlin 把最核心的构造入口直接提到类头（**主构造器 Primary Constructor**），并要求所有**次构造器（Secondary Constructor）**最终必须直接或间接通过 `: this(...)` 委托到主构造器，彻底避免 Java 多构造器之间漏初始化关键字段的隐患。

类实例化时的字节码执行顺序严格遵循**源码从上到下**的声明顺序（主构造参数 → 父类构造 → 类体中属性初始化器与 `init` 块按源码出现顺序交错执行 → 次构造器方法体）：

```kotlin
class Player(rawName: String) {
    // 1. 按源码顺序先执行
    val normalizedName: String = rawName.trim().also {
        println("1. property: $it")
    }

    // 2. 再执行 init 块
    init {
        println("2. init: $normalizedName")
    }

    // 3. 最后执行次构造器体
    constructor(id: Long, rawName: String) : this(rawName) {
        println("3. secondary: $id")
    }
}
```

- **高频初始化顺序陷阱**：如果父类在构造器或 `init` 块中调用了 `open` 方法或访问了 `open` 属性，此时子类字段尚未初始化，子类覆写方法读到的**非空 `String` 属性实际上会是 `null`**，直接打破空安全防线！因此绝不要在父类构造阶段调用任何可覆写成员。

### 2. 为什么 Kotlin 的类与方法默认是 `final`？
Java 默认允许任何类被继承、任何非 `final` 方法被覆写，但在《Effective Java》中有一条著名的忠告：“**要么为继承而设计并提供文档说明，要么就禁止继承**。”

- **脆弱基类问题（Fragile Base Class）**：父类只是把内部方法 A 改成调用方法 B，就可能把未经充分约束的子类直接弄崩；
- **Smart Cast 与内联优化友好**：默认 `final` 减少了意外的动态多态覆盖，也让调用边界更清晰。
- 在 Kotlin 中，想允许继承必须显式标注 **`open`**（注意：Spring AOP / JPA 等依赖 CGLIB 代理的框架需要子类化 Bean，因此在 Spring 工程里务必启用 `kotlin-spring` / `all-open` 编译器插件自动为 `@Service`/`@Component` 打开 `open`）。

---

## data class 字节码生成规律与四大高频坑点

![[102-Kotlin特殊类JVM字节码形态对比图.excalidraw.md]]

声明 `data class User(val id: Long, val name: String)` 后，编译器只根据**主构造器中声明的属性**，在字节码中自动生成五组标准方法：
1. **`equals()` 与 `hashCode()`**：按主构造属性逐字段结构比较；
2. **`toString()`**：格式固定为 `"User(id=1, name=Alice)"`；
3. **`component1()`、`component2()` ...**：按主构造参数位置顺序生成，支撑解构声明 `val (id, name) = user`；
4. **`copy(...)` + `copy$default(...)`**：用默认参数生成新副本，只覆盖调用方传入的字段。

### 线上最容易踩的 4 个 `data class` 坑点

1. **类体中声明的属性完全不参与 `equals` / `hashCode` / `copy` / `toString`**
   - 下面两个 `Account` 虽然 `cachedScore` 不同，但 `a == b` 返回 **`true`**！需要参与相等性判定的字段必须放进主构造器；反过来，想让某个缓存字段不参与 `equals` 时，把它放进类体正好是惯用手法。
2. **`copy()` 是纯浅拷贝（Shallow Copy）**
   - 如果主构造器里包含可变集合 `MutableList` 或数组 `ByteArray`，`copy()` 只会复制引用地址；修改新对象的列表会直接污染原对象。数据类应尽可能只包含不可变字段。
3. **数组字段破坏 `equals` / `hashCode` 语义**
   - `Array` / `ByteArray` 在 JVM 上默认按引用地址比对 `equals`。一旦 `data class` 含有数组属性，必须手动覆写 `equals`（用 `contentEquals`）与 `hashCode`（用 `contentHashCode`），否则两个内容相同的对象会被判不相等。
4. **解构声明是按“位置”而非按“属性名”绑定**
   - 重构 `data class` 时如果把 `(val firstName: String, val lastName: String)` 调换顺序，所有 `val (first, last) = user` 不会报任何编译错误，而是悄悄把姓和名互换！公共跨模块模型谨慎使用解构，或尽量避免调整主构造字段顺序。
5. **为何禁止 `open data class`（不能被继承）**
   - 数学上 `equals` 必须满足**对称性**（`a.equals(b) == b.equals(a)`）与**传递性**。如果允许子类继承 `data class` 并新增属性，编译器根本无法自动生成同时满足 Liskov 替换与对称性的 `equals` 与 `copy`，因此 Kotlin 直接在语法层彻底禁止继承 `data class`（但 `data class` 可以实现接口或继承普通类/`sealed class`）。

---

## sealed class 与 sealed interface：穷尽 when 与代数数据类型建模

在业务建模里，我们经常遇到“结果只有有限几种确定形态，且每种形态携带的字段各不相同”的场景（例如 RPC 响应、游戏技能结算结果、订单状态事件）：
- 用普通 `enum`：枚举实例是全局单例，**无法为每次事件携带不同的动态载荷**（如失败时的 `errorCode + cause`）；
- 用普通 `open class` 继承：任何人都能在外部模块悄悄新增子类，导致 `when` 分支永远不敢省略 `else`，新增一种状态时编译器也不会提醒你漏改了哪处处理逻辑。

### 1. 代数数据类型（ADT）与穷尽 `when`
`sealed class` / `sealed interface` 代表**受限的类层级（Restricted Class Hierarchy）**：编译期就锁死了它的全部直接子类集合。

```kotlin
sealed interface RpcResult<out T> {
    data class Success<T>(val data: T) : RpcResult<T>
    data class BizError(val code: Int, val msg: String) : RpcResult<Nothing>
    data object Timeout : RpcResult<Nothing>
}

fun handle(res: RpcResult<String>): String = when (res) {
    is RpcResult.Success -> res.data
    is RpcResult.BizError -> "err=${res.code}:${res.msg}"
    RpcResult.Timeout -> "retry"
    // 无需 else！未来若新增一种子类，所有未处理的 when 立即编译报错
}
```

- **切忌画蛇添足写 `else`**：一旦给 `sealed` 的 `when` 加上 `else` 兜底，就亲手废掉了编译器帮你检查漏分支的最大红利。
- **`data object`（Kotlin 1.9+）**：配合 `sealed` 表达“不带参数的单例分支”时，优先用 `data object` 替代普通 `object`——它自动生成可读的 `toString()`（直接输出 `"Timeout"` 而不是 `"RpcResult$Timeout@6f94fa3e"`）以及跨反序列化安全的 `equals`/`hashCode`。

### 2. 编译器如何在 JVM 字节码层锁死子类范围？
- **可见性与编译单元约束**：从 Kotlin 1.5 起，`sealed class` / `sealed interface` 的所有直接子类必须位于**同一个包且同一个编译模块（Module）**内，外部模块即使声明相同包名也无法继承。
- **字节码防伪机制**：对于 `sealed class`，编译器会将其主构造器编译为 `private`（或生成一个仅同模块可见的带合成参数 `DefaultConstructorMarker` 的受保护构造器），从而在字节码层面挡住外部 Java 代码随意 `extends`。
- **`sealed class` vs `sealed interface` 选型**：
  - 需要共享公共构造参数或状态字段时用 `sealed class`；
  - 需要多继承组合（例如一个事件同时属于 `AuditEvent` 和 `BillingEvent` 两个密封层级），或允许 `enum class` 直接实现密封接口时，用 `sealed interface`。

---

## @JvmInline value class：零开销包装、装箱边界与方法名混淆

服务端经常需要区分语义不同但底层都是 `Long` 的业务 ID——例如 `transfer(fromUserId: Long, toAccountId: Long, amountCent: Long)`。参数全都是 `Long` 时，调用方一不小心传反顺序，编译器完全发现不了，线上直接酿成资损。

但如果用普通包装类 `class UserId(val value: Long)`，每次创建都要在堆上分配 24 字节对象（12B 对象头 + 8B `long` + 4B 对齐填充），高并发下瞬间放大 GC 压力。

**`@JvmInline value class`（值类，前身为 `inline class`）正是为了解决“既要强类型安全，又要原始类型零堆分配”的矛盾而生**：

```kotlin
@JvmInline
value class UserId(val raw: Long) {
    init {
        require(raw > 0) { "UserId must be positive: $raw" }
    }

    fun shardIndex(total: Int): Int = (raw % total).toInt()
}
```

### 1. 编译期拆箱与静态方法转发
在绝大多数非装箱路径上，编译器会把 `UserId` 彻底擦除回底层类型 `long`：
- 变量 `val uid = UserId(1001L)` 在字节码里只是一个栈上的原始 `long`；
- 成员方法 `uid.shardIndex(16)` 编译成 `UserId` 类里的静态方法 `UserId.shardIndex-impl(long $this, int total)`，全程**零对象分配**。

### 2. 必须警惕的三大“隐式装箱边界”
值类并非在所有位置都能保持未装箱！一旦把 `UserId` 当作**另一种抽象类型**来使用（规则与 `Int` 装箱为 `Integer` 完全一致），编译器被迫实例化真正的包装对象 `UserId`：

| 触发装箱的场景 | 典型代码示例 | 底层原因 |
| :--- | :--- | :--- |
| **1. 作为可空类型使用** | `val uid: UserId? = findUser()` | 原始 `long` 无法表示 `null`，必须装箱成引用对象（注意：若底层类型本身是引用类型如 `String`，可空时不一定需要再包一层） |
| **2. 作为泛型类型实参** | `List<UserId>`、`Map<UserId, User>` | JVM 泛型擦除为 `Object`，只能存引用对象 |
| **3. 向上转型为接口多态** | `val id: Identifiable = UserId(1L)` | 动态接口分派需要真实对象头指向 `vtable` / `itable` |

### 3. 方法名混淆（Name Mangling）的由来与影响
假设你写了两个重载函数：
```kotlin
fun load(id: UserId) { ... }
fun load(raw: Long) { ... }
```
既然 `UserId` 在字节码里会被拆箱成 `long`，那两个函数在 JVM 里的签名岂不是全都变成了 `load(J)V` 从而冲突？

Kotlin 编译器给出的精妙解法是**名称混淆（Mangling）**：自动在包含值类参数的方法名后追加一段稳定哈希后缀，比如编译成 `load-7xK2m9A(long)`！
- **正效应**：彻底避免签名碰撞，同时刻意阻止不知情的 Java 代码绕过 `UserId` 的构造校验直接塞一个裸 `long` 进来；
- **副作用（Java 互操作注意）**：因为名字带 `-`，Java 源码无法直接合法调用被混淆的方法；如确需暴露给 Java，可在 Kotlin 函数上显式加 `@JvmName("loadByUserId")` 指定清晰方法名（详见 [[501-Kotlin 与 Java 双向互操作、注解治理与字节码反编译排查#Java 调用 Kotlin 注解治理：@JvmStatic、@JvmField、@JvmOverloads、@JvmName 与 @Throws|@JvmName 注解治理]]）。

---

## 常见面试追问与坑点

1. **为什么 `value class` 只能有一个主构造 `val` 属性（目前 JVM 稳定版），不能有 `var` 或多个字段？**
   - 因为 JVM 当前规范下尚不支持原生多字段值类型（Project Valhalla 仍在演进中），JVM 字节码一次只能把值类拆箱为**单个已有类型**（单字段 `long`/`String` 等）；如果允许 `var` 可变，拆箱后的值拷贝与装箱后的引用共享会产生状态分裂的语义矛盾。
2. **`typealias UserId = Long` 和 `@JvmInline value class UserId(val raw: Long)` 有什么本质区别？**
   - `typealias` 只是**纯别名**，编译后完全等价于 `Long`，**不提供任何类型安全隔离**——你依然可以把 `OrderId` 传给需要 `UserId` 的函数而编译器一声不吭；
   - `value class` 引入的是**全新独立类型**，在享受几乎同等零开销性能的同时，获得严格的编译期类型隔离与构造校验。
3. **在 `data class` 上使用 JPA / Hibernate `@Entity` 为什么常常出问题？**
   - 三个冲突叠加：① JPA 要求实体类可被代理子类继承（不能 `final`），而 `data class` 强制 `final`；② JPA 依赖无参构造器，需额外配 `kotlin-noarg` 插件；③ `data class` 自动生成的 `equals`/`hashCode` 包含所有主构造字段（包括延迟加载的关联集合和未持久化前为 `null` 的主键），极易引发 `LazyInitializationException` 或实体放进 `Set` 后修改主键导致哈希漂移。因此 **JPA 实体应使用普通类而非 `data class`**。
