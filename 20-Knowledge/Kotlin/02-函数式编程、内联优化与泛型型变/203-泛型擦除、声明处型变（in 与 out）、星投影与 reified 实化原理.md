---
domain: Kotlin
module: 函数式编程、内联优化与泛型型变
---

# 203-泛型擦除、声明处型变（in 与 out）、星投影与 reified 实化原理

写 Java 时几乎每个人都被 `? extends T`、`? super T` 以及“为什么 `List<String>` 不能传给 `List<Object>`”折磨过；而到了运行时，JVM 又会把泛型实参擦得干干净净，迫使各种序列化和框架 API 到处传 `Class<T> clazz`。Kotlin 在同一套 JVM 泛型擦除规则之下，用**声明处型变（`in` / `out`）**把 90% 的通配符心智收拢到类库作者一侧，再用 **`inline + reified`** 巧妙绕开擦除墙，实现了极简的类型安全 API。

---

## JVM 泛型擦除与不变性（Invariant）：类型安全的底层底线

### 1. JVM 运行时看不到泛型实参
Java 5 引入泛型时，为了二进制兼容旧版 JVM 字节码，选择了**类型擦除（Type Erasure）**：编译完成后，`List<String>` 和 `List<Int>` 在字节码里全部擦除成原始类型 `List`（类型参数 `<T : Number>` 则擦除为上界 `Number`）。

这直接导致运行时无法做两件事：
- 无法用 `obj is List<String>` 判断元素类型（只能写 `obj is List<*>`）；
- 无法在普通泛型函数内直接写 `T::class.java` 或 `value is T`。

### 2. 为什么泛型默认必须“不变（Invariant）”？
`String` 是 `Any` 的子类型，为什么 `MutableList<String>` **不是** `MutableList<Any>` 的子类型？用一段反证就能看懂：

```kotlin
val strings: MutableList<String> = mutableListOf("a", "b")
// 假设编译器允许把 MutableList<String> 赋值给 MutableList<Any>：
// val anys: MutableList<Any> = strings
// anys.add(123) // 合法写入一个 Int！
// val s: String = strings[2] // 运行时立刻爆 ClassCastException！
```

- **根源在于“既可读又可写”**：只要一个容器同时支持“往里写（消费）”和“往外读（生产）”，任何子类型替换都会破坏堆污染底线（Java 早年让数组 `String[]` 协变为 `Object[]`，付出的代价就是运行时随时可能爆 `ArrayStoreException`）。
- 因此，**Kotlin 连 `Array<T>` 都刻意设计为不变的**（`Array<String>` 不是 `Array<Any>` 的子类型），把数组和泛型统一拉回严格的编译期安全底线。

---

## 声明处型变（out 协变与 in 逆变）：对比 Java PECS 的设计取舍

如果一个接口**只读不写**（比如只读 `List<E>`、生产者 `Producer<T>`），把 `List<String>` 当作 `List<Any>` 来读根本不可能塞进非法类型，完全安全！反过来，如果一个接口**只写不读**（比如比较器 `Comparator<T>`、事件处理器 `Consumer<T>`），一个能处理任意 `Any` 的处理器用来处理 `String` 也完全安全！

### 1. 协变 `out`（只生产，保留子类型方向）
- **规则**：类型参数标为 `out T` 后，`T` 只能出现在**输出位置（返回值、只读 `val` 属性类型）**，禁止出现在输入位置（方法参数）。
- **子类型关系**：若 `Cat` 是 `Animal` 的子类，则 `Producer<Cat>` 是 `Producer<Animal>` 的子类型（方向一致，称为**协变 Covariant**）。
- **经典例子**：Kotlin 只读集合 `interface List<out E>`（所以 `List<String>` 可以直接赋值给 `List<Any>`，且空集合 `List<Nothing>` 能赋值给任意 `List<T>`）。

### 2. 逆变 `in`（只消费，反转子类型方向）
- **规则**：类型参数标为 `in T` 后，`T` 只能出现在**输入位置（方法参数）**，禁止出现在输出位置（返回值）。
- **子类型关系**：若 `Cat` 是 `Animal` 的子类，则 `Consumer<Animal>` 是 `Consumer<Cat>` 的子类型（方向反转，称为**逆变 Contravariant**）。
- **经典例子**：`interface Comparable<in T>`、`interface Comparator<in T>`——一个能比较任意 `Number` 的比较器，天然可以用来比较 `Int`。

### 3. `@UnsafeVariance`：打破严格 `out` 位置限制的受控后门
打开 Kotlin 标准库 `List<out E>` 源码，你会发现一个反直觉的签名：`fun contains(element: @UnsafeVariance E): Boolean`——`E` 明明标了 `out`，怎么能出现在参数位？
- **原因**：`contains(element)` 只是拿传入对象做只读相等比对，**绝不会把参数存进集合内部破坏类型安全**；但编译器只做机械的位置检查，不知道方法体不会写入。标准库通过 `@UnsafeVariance` 向编译器签下“人工保证无堆污染”的豁免声明。业务代码极少需要它，使用前必须能严格证明方法绝不存储或泄露该参数。

### 4. 为什么声明处型变优于 Java 的使用处 PECS？
Java 没有声明处型变，遵循《Effective Java》著名的 **PECS 法则（Producer Extends, Consumer Super）**，迫使调用方在**每一个使用该方法签名的地方**重复写冗长的通配符：

| 维度 | Java 使用处型变（PECS） | Kotlin 声明处型变（`out` / `in`） |
| :--- | :--- | :--- |
| **语法写法** | `List<? extends Animal>` / `Comparator<? super Cat>` | 接口声明一次 `List<out E>` / `Comparator<in T>`，调用处直接写 `List<Animal>` |
| **心智负担** | 每个业务开发者在每次写函数签名时都要推导 `extends`/`super` | 负担集中到类库设计者一次搞定，业务调用方几乎零感知 |
| **局限性** | 语法啰嗦、嵌套泛型极其难读 | 对于**既读又写**的接口（如 `MutableList<T>`）无法在声明处定死，此时再退回使用处投影 |

> [!NOTE] 趣味冷知识：为什么选 `in` / `out` 这两个词？
> 协变（Covariance）和逆变（Contravariance）源自范畴论与线性代数，名字晦涩到让无数程序员背了忘、忘了背。C# 和 Kotlin 设计者跳出学院术语，直接用数据流向命名：**只往外吐数据叫 `out`，只往里吃数据叫 `in`**——“Consumer `in`, Producer `out`”，连记忆口诀都缩成了四个字母。

---

## 使用处类型投影与星投影（*）的读写边界

当一个类本身**既读又写**（例如 `MutableList<T>`、`Array<T>`），它必须在声明处保持不变；但某个具体函数可能**只用到了它的读能力或写能力**，此时就需要在函数参数上临时加上**使用处型变（类型投影 Type Projection）**：

```kotlin
// from 投影为只读（out），dest 投影为只写（in）
fun <T> copyItems(
    from: MutableList<out T>,
    dest: MutableList<in T>,
) {
    for (item in from) {
        dest.add(item)
    }
    // from.add(...) 编译报错：out 投影禁止写入！
}
```

### 星投影（Star Projection：`*`）究竟代表什么？
当你拿到一个泛型对象，既不关心也不确定它的具体类型实参，只希望安全地读取或判断长度时，用 **`*`**（对应 Java 的无界通配符 `?`）。星投影不是“关闭类型检查”，而是编译器按型变方向自动生成的**最安全上下界投影**：

| 原声明形式 | 星投影写法 | 编译器等效语义 | 读取结果类型 | 写入权限 |
| :--- | :--- | :--- | :--- | :--- |
| `Foo<out T : Upper>` | `Foo<*>` | `Foo<out Upper>` | 可安全读出 `Upper`（无上界时为 `Any?`） | 禁止写入 |
| `Foo<in T>` | `Foo<*>` | `Foo<in Nothing>` | 禁止读取 | 无法安全写入任何值（因 `Nothing` 无实例） |
| `Foo<T : Upper>`（不变） | `Foo<*>` | 读按 `out Upper`，写按 `in Nothing` | 可安全读出 `Upper`（或 `Any?`） | 禁止写入任何非安全类型 |

因此，对于 `val list: MutableList<*> = mutableListOf("a", "b")`：
- 读 `val first: Any? = list[0]` **合法**；
- 写 `list.add("c")` **编译报错**（编译器把它看作 `in Nothing`，防止把错误类型塞进未知具体类型的列表）。

---

## inline + reified：如何用代码内联突破 JVM 泛型擦除

在 Java 服务端框架里，写 JSON 反序列化或路由解码经常被迫多传一个丑陋的 `Class<T>` 参数：
`User u = jsonMapper.readValue(payload, User.class);`

在 Kotlin 里，把 **`inline`** 和 **`reified`**（实化）组合在一起，就可以直接抹掉 `Class<T>` 样板：

```kotlin
inline fun <reified T> parseJson(payload: String): T {
    // 竟然可以直接访问 T::class.java 和 is T！
    return objectMapper.readValue(payload, T::class.java)
}

inline fun <reified T> List<*>.filterByType(): List<T> {
    val result = mutableListOf<T>()
    for (item in this) {
        if (item is T) {
            result.add(item)
        }
    }
    return result
}

// 调用点极度简洁
val user: User = parseJson(jsonText)
val strings = listOf("a", 1, "b").filterByType<String>()
```

### 1. 底层真相：并没有改变 JVM，只是编译器在调用点直接“填空”
JVM 的泛型擦除机制丝毫未变！`reified` 之所以成立，完全借了 [[201-高阶函数、Lambda 编译机制与 inline、noinline、crossinline 本质#inline 内联函数的字节码本质与非局部返回（Non-local Return）|inline 代码内联]] 的东风：
- 当编译器在 `caller` 里内联展开 `parseJson<User>(jsonText)` 时，**调用点明明在编译期就知道 `T` 就是具体的 `User` 类**；
- 编译器把方法体复制到 `caller` 字节码里的同时，直接把 `T::class.java` 替换成字面常量 `User.class`，把 `item is T` 替换成真实的 JVM 指令 `instanceof java/lang/String`！

```java
// val user: User = parseJson(jsonText) 内联展开后的真实字节码逻辑
User user = (User) objectMapper.readValue(jsonText, User.class);
```

### 2. `reified` 的四大刚性限制（理解原理就秒懂）
1. **必须配合 `inline` 函数使用**：不内联就没有调用点静态替换的机会；
2. **不能直接从 Java 代码调用**：Java 编译器不支持展开 Kotlin 的 `inline` 函数体，且反编译后的 `reified` 函数会带合成标记阻止 Java 调用；对外暴露给 Java 的 SDK 必须同时提供一个接收 `Class<T>` 的普通重载，再用 `inline reified` 作为 Kotlin 壳转发过去；
3. **不能用于类或接口的泛型参数**：类不能被内联展开；
4. **无法获取嵌套泛型实参**：`parseJson<List<User>>(payload)` 中 `T::class.java` 拿到的依然是被擦除的 `List.class`（拿不到 `User`）；处理嵌套泛型反序列化仍需借助匿名子类保留签名（如 Jackson 的 `TypeReference<T>` + `inline reified` 封装）。

```kotlin
// 服务端高频实用封装：reified + TypeReference 完美处理 List<User> 等嵌套泛型
inline fun <reified T> ObjectMapper.readTyped(json: String): T {
    return readValue(json, object : TypeReference<T>() {})
}
```

---

## 常见面试追问与坑点

1. **`List<*>` 和 `List<Any?>` 有什么本质区别？**
   - 对只读 `List<out E>` 来说，读出来的元素都是 `Any?`，行为接近；但在**不变集合 `MutableList`** 上差异巨大：
   - `MutableList<Any?>` 明确表示“这个列表能装任意类型对象”，你可以合法地往里 `add("abc")`、`add(123)`、`add(null)`；
   - `MutableList<*>` 表示“这个列表装着某种**特定但未知**的类型”，为防堆污染，**禁止往里 `add` 任何元素**（只能读出 `Any?` 或做 `clear`/`removeAt` 等与类型无关操作）。
2. **为什么 Kotlin 函数类型 `(P) -> R` 在源码里声明为 `Function1<in P, out R>`？**
   - 这是型变在函数式编程里的黄金定律：**参数逆变（`in`），返回值协变（`out`）**！假设某处期望一个 `(Cat) -> Animal` 的处理函数，你传入一个 `(Animal) -> PersianCat` 是完全安全的：它能接收比 `Cat` 更宽泛的 `Animal` 输入，又吐出比 `Animal` 更具体的 `PersianCat` 输出。
3. **如果 `reified T` 用来做 `inline fun <reified T> isType(x: Any) = x is T`，传入另一个普通泛型函数的未实化类型参数 `U` 行不行？**
   - **编译报错**（`Cannot use 'U' as reified type parameter`）。因为普通泛型函数在编译时 `U` 已被擦除，调用点根本拿不到真实类字面量，无法给 `reified T` 填空；只有把外层调用函数也改成 `inline` 并把 `U` 标为 `reified`，或者显式传递 `KClass<U>`/`Class<U>` 才能打通。
