---
domain: Kotlin
module: 集合框架、序列惰性求值与标准库设计
---

# 302-Sequence 惰性求值机制、与 Iterable 和 Java Stream 的对比选型

上一篇我们看到，[[301-只读与可变集合体系、底层映射与高频操作符陷阱#高频集合操作符的隐性分配陷阱与 GC 压力|`Iterable` 的链式操作符]]每经过一环都会全量扫一遍并 `new` 一个中间 `ArrayList`。如果上游有 10 万条战斗日志，我们只想筛选出前 5 条符合条件的异常记录，难道真要先把 10 万条全部过滤、全部映射完再丢掉 99,995 条吗？Kotlin 给出的解法正是 **`Sequence<T>` 惰性序列**。

---

## 水平求值 vs 垂直流水线：Iterable 与 Sequence 的底层执行差异

![[302-Iterable水平求值与Sequence垂直流水线对比图.excalidraw.md]]

`Iterable` 和 `Sequence` 的所有差异，归根结底在于**求值方向（Evaluation Order）**不同：

### 1. `Iterable`：水平（逐阶段）即时求值（Eager）
- 拿到一个集合后，先对**全部元素**跑完第 1 个操作符（`filter`）并装进中间集合 #1；
- 再拿中间集合 #1 对**全部元素**跑完第 2 个操作符（`map`）并装进中间集合 #2；
- 即使你最后只需要 `first()`，前面所有元素也已经被全部算完、全部装箱分配了一遍。

### 2. `Sequence`：垂直（逐元素）惰性拉取流水线（Lazy）
打开 `Sequence` 源码，你会发现它简单到极致——整个接口只有一个方法 `operator fun iterator(): Iterator<T>`。

当你写下 `list.asSequence().filter(p).map(f)` 时，**没有任何元素被遍历，也没有任何新集合被分配**！编译器仅仅是在外层套了两层极轻量的装饰器对象：
- `FilteringSequence(source, predicate)`
- `TransformingSequence(filteringSeq, transformer)`

只有当你调用**终端操作（Terminal Operation，如 `toList()`、`first()`、`count()`、`sum()`）**开始拉取 `iterator().next()` 时，数据才会**一个元素接一个元素地纵向穿过整条管道**：元素 #1 先过 `filter`，通过后立刻过 `map`，满足终端条件就交付；如果没通过 `filter`，元素 #1 直接被丢弃，根本不会进入 `map`！

```kotlin
// 仅需前 2 条达标记录：Sequence 垂直拉取，找到第 2 条立即终止，零中间集合
val firstTwo = logs.asSequence()
    .filter { it.level == "ERROR" }
    .map { it.traceId }
    .take(2)
    .toList()
```

---

## 短路优化红利与“有状态中间操作”的破功边界

### 1. 短路终端操作的最大收益
遇到 **`first()`、`firstOrNull()`、`any()`、`none()`、`find()`、`take(n)`** 这类只需要局部结果的终端操作时，`Sequence` 的优势是指数级的：
- 假设在 10 万条记录的第 3 条就命中了 `first { ... }`，`Iterable` 要对 10 万条先跑完全部 `map`/`filter`，而 `Sequence` 只处理 3 个元素就彻底停手，CPU 与内存开销相差上万倍。

### 2. 警惕破坏惰性的“有状态中间操作（Stateful Operations）”
并不是放进 `Sequence` 里的所有操作符都能做到逐元素流式通过！一旦流水线中出现需要**看全局才能决定输出顺序或去重结果**的操作符，惰性管道就会在该节点被迫**全量缓冲**：

| 操作符类型 | 代表操作符 | 底层行为与内存代价 |
| :--- | :--- | :--- |
| **无状态中间操作** | `filter`、`map`、`mapNotNull`、`take`、`drop` | 纯逐元素拉取，**$O(1)$ 额外内存**，完全保留短路能力 |
| **有状态去重/窗口** | `distinct`、`distinctBy`、`chunked`、`windowed` | `distinct` 内部维护 `HashSet` 记录已见元素，仍可流式输出但内存随不重复元素数增长 |
| **全量阻断型排序** | **`sorted`、`sortedBy`、`sortedDescending`** | 底层直接调用 `toMutableList().apply { sort() }`——**必须把上游全部元素一次性拉进内存数组排完序**才能吐出第一个元素！ |

- **工程铁律**：把 **`filter` 和 `take` 尽量放在 `sorted` 前面**先大幅缩减数据规模；若上游是无限序列（如 `generateSequence(0) { it + 1 }`），在其上直接调 `sorted()` 会直接导致内存耗尽（OOM）或死循环！

---

## sequence { yield(...) } 惰性生成器与受限挂起原理

除了把已有集合转成序列，Kotlin 还提供了类似 Python 生成器的 **`sequence { ... }`** 构建器，允许用同步循环的直观写法按需生成潜在无限的数据流：

```kotlin
fun fibonacci(): Sequence<Long> = sequence {
    var a = 0L
    var b = 1L
    while (true) {
        // 每产出一个值就原地暂停，等下游再调 next() 才恢复
        yield(a)
        val next = a + b
        a = b
        b = next
    }
}

val top10 = fibonacci().take(10).toList()
```

### 底层竟然复用了协程的 `suspend` 机制！
`yield(value)` 并不是多线程切换，而是 Kotlin **无栈协程基础原语（`kotlin.coroutines` 标准库内置层，无需引入 `kotlinx.coroutines` 依赖）**的经典应用：
1. `sequence { ... }` 里的 Lambda 会被编译器改写为 [[401-suspend 挂起函数与 CPS 状态机编译原理（无栈协程本质）#有限状态机（FSM）编译全拆解：从源码到反编译字节码|CPS 状态机]]，封装进内部类 `SequenceBuilderIterator`；
2. 每次下游调用 `iterator.hasNext()` / `next()` 时，驱动状态机从上次暂停的 `label` 往下跑；
3. 跑到 `yield(a)` 时，把 `a` 暂存到 `nextValue` 字段并返回 `COROUTINE_SUSPENDED` 原地挂起，交出控制权给调用方，**全程运行在同一条线程的栈上，零线程切换、零线程池开销**；
4. 为了防止开发者在同步的 `sequence { }` 里误调网络 IO 等真正异步的 `suspend` 函数，接收者 `SequenceScope` 类上标注了 **`@RestrictsSuspension`**——编译器强制限制代码块内**只能调用 `SequenceScope` 自身的 `yield` / `yieldAll`**，守住了同步迭代器的安全边界。

---

## Iterable、Sequence 与 Java Stream 深度对比与选型决策

在 JVM 服务端写 Kotlin 时，三者经常让人犹豫不决。先看清它们在底层机制上的本质差异：

| 对比维度 | Kotlin `Iterable` | Kotlin `Sequence` | Java `Stream` |
| :--- | :--- | :--- | :--- |
| **求值策略** | 即时（水平逐阶段） | 惰性（垂直逐元素） | 惰性（垂直逐元素） |
| **中间集合分配** | 每步新建中间 `ArrayList` | **零中间集合**（仅轻量装饰器） | **零中间集合**（Sink 管道） |
| **可重复消费性** | 可多次遍历 | **可多次遍历**（除非底层是 `constrainOnce()` 或流式 IO） | **仅能消费一次**（二次消费抛 `IllegalStateException`） |
| **高阶函数开销** | `inline` 平铺展开（**无 Lambda 对象**） | **非 `inline`**（装饰器需保存 `Function1` 对象引用！） | 非 `inline`（依赖 `invokedynamic` + Sink 包装） |
| **多核并行能力** | 不支持 | 不支持（单线程拉取） | 支持 `parallelStream()`（但默认共享全局 `ForkJoinPool.commonPool`） |
| **基本类型特化** | 无（全装箱） | 无（全装箱） | 有 `IntStream`/`LongStream`/`DoubleStream` 避免装箱 |
| **空安全与 API 体验** | 原生空安全、API 最丰富 | 原生空安全、与 `Iterable` API 几乎无缝一致 | 需 `collect(Collectors.toList())`、易混入平台类型 `T!` |

### 关键反常识：为什么小集合用 `Sequence` 反而比 `Iterable` 慢？
很多开发者听完“惰性求值零中间分配”后，恨不得给所有集合都顺手加上 `.asSequence()`——这是典型的过度优化误区！
- `Iterable` 的 `map`/`filter` 是 **`inline` 内联函数**，编译后就是裸 `for` 循环，**没有 Lambda 对象，也没有虚方法调用**；
- `Sequence` 的 `map`/`filter` **不能是 `inline`**（因为 Lambda 必须作为字段保存在 `TransformingSequence`/`FilteringSequence` 对象里延迟到终端操作时执行！），所以每加一步链式操作，就会多一层 `Iterator.next()` 虚调用 + 一层 `Function1.invoke()` 接口调用 + 装饰器对象分配！
- **实测选型口诀**：
  1. **元素少（如几百条以内）且只有 1~2 步变换**：直接用 **`Iterable`**（内联展开最快、代码最干净）；
  2. **多步链式变换（≥ 3 步）+ 数据量大（数千以上）或存在 `first`/`take`/`any` 短路**：果断用 **`Sequence`**；
  3. **纯 CPU 密集型超大规模基本类型统计（如百万级 `long` 求和/聚合）**：优先考虑 **`IntArray`/`LongArray` 原生循环**或 Java **`IntStream`/`LongStream`** 规避装箱；
  4. **警惕 `parallelStream()`**：在服务端高并发请求里严禁在 `parallelStream()` 中执行阻塞 IO，否则会占满 JVM 进程全局共享的 `ForkJoinPool.commonPool` 拖垮全服；需要并发异步处理流式 IO，应使用 Kotlin 协程的 [[404-Channel 通信与 Flow 响应式冷热流（SharedFlow 与 StateFlow）原理#上下文守恒、flowOn 隔离与背压调优三板斧|Flow / channelFlow]]！

---

## 常见面试追问与坑点

1. **为什么对同一个 `Sequence` 两次调用终端操作（如先 `count()` 再 `toList()`）有时会重跑上游逻辑，有时却抛异常？**
   - `list.asSequence()` 每次调 `iterator()` 都会从原集合重新开一个新迭代器，因此会**把整条 `filter`/`map` 管道完整重算两遍**（如果里面有副作用或昂贵计算会被执行两次）；
   - 而像 `bufferedReader.lineSequence()` 这类基于单次 IO 流的序列，底层包装了 `constrainOnce()`，第二次遍历会直接抛出 `IllegalStateException: This sequence can be consumed only once`。
2. **`asSequence()` 的操作顺序会影响执行次数吗？**
   - **会，且影响巨大！** 务必遵循**“先过滤 `filter`，后变换 `map`”**的原则：如果先 `map` 再 `filter`，所有最终会被丢弃的元素都白跑了一遍昂贵的 `map` 转换；反过来先 `filter` 把 90% 无效元素挡在门外，剩下的 10% 才进入 `map`。
3. **`Sequence` 和协程 `Flow` 看起来都很像惰性流，本质区别在哪里？**
   - `Sequence` 是**同步阻塞拉取模型**（受 `@RestrictsSuspension` 限制，内部只能 `yield` 同步产值，不能在管道里 `delay` 或挂起等异步 RPC）；
   - `Flow` 是**全异步非阻塞挂起流**（基于完整协程上下文与调度器，支持任意异步挂起、切换线程 `flowOn` 与背压缓冲，详见 [[404-Channel 通信与 Flow 响应式冷热流（SharedFlow 与 StateFlow）原理#冷流 Flow 的极简本质：为什么比 RxJava / Reactor 轻得多|Flow 底层本质]]）。
