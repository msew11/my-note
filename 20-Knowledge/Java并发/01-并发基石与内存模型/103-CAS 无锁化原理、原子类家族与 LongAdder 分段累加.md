---
domain: Java并发
module: 并发基石与内存模型
status: 已整理
interview: true
---

# 103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加

通过 [[102-JMM 内存模型、Happens-Before 与 volatile 底层原理#volatile 底层原理：内存屏障与 DCL 双重检查锁|volatile]] 我们解决了可见性与有序性，但面对最简单的 `count++` 计数器，仅靠 `volatile` 依然会丢更新。如果每次自增都要上重量级互斥锁、触发线程阻塞与内核切换，代价又太高——**CAS（Compare-And-Swap，比较并交换）** 正是在“无锁性能”与“原子安全”之间架起的核心桥梁，也是整个 JUC 与 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#AQS 的设计定位：模板方法与 state 状态机|AQS]] 的底层引擎。

---

## 悲观锁 vs 乐观锁：CAS 的硬件原子指令

- **悲观锁**（如 `synchronized`、`ReentrantLock`）：默认“每次都会冲突”，进入临界区前先独占锁，竞争失败则挂起线程。适合写冲突激烈、临界区执行时间长的场景。
- **乐观锁 / 无锁化（CAS）**：默认“大概率不冲突”，直接干活，最后写回时用一条原子指令核对数据有没有被别人动过；如果被动过就重新读取最新值再试一次（自旋重试）。

CAS 包含三个操作数：**内存地址 $V$、旧的预期值 $A$、待写入的新值 $B$**。逻辑语义只有一句话：**当且仅当内存地址 $V$ 处的当前值等于 $A$ 时，才将其原子更新为 $B$ 并返回 `true`，否则什么都不做返回 `false`。**

### JVM 到 CPU 的落地链路
在 Java 中，CAS 最终调用 `Unsafe.compareAndSwapInt / Long / Object`（JDK 9+ 迁移至 `jdk.internal.misc.Unsafe` 与 `VarHandle`），HotSpot 会通过编译器内联（Intrinsic）将其直接翻译为单条 CPU 硬件原子指令：
- **x86 架构**：`lock cmpxchg`（多核处理器会自动加上 `lock` 前缀）；
- **ARM 架构**：基于 LL/SC（Load-Link / Store-Conditional）指令对 `ldrex`/`strex`（ARMv8.1+ 引入 LSE 单指令 `casal`）。

**`lock` 前缀怎么保证跨核原子性？**
现代 CPU 优先使用**缓存行锁（Cache Lock）**：通过 MESI 协议锁住目标变量所在的 64 字节缓存行，阻止其他核心同时修改该缓存行（开销极小）；只有当数据跨越了两个缓存行或处于不可缓存内存区时，才退化为锁住整个内存总线的**总线锁（Bus Lock）**。同时 `lock` 前缀天然自带完整内存屏障语义，兼顾可见性与禁止重排序。

---

## CAS 三大经典缺陷与工程破局

![[103-CAS无锁闭环与LongAdder分段Cell累加对比图.excalidraw.md]]

| 经典缺陷 | 触发机制与危害 | 标准工程解法 |
| :--- | :--- | :--- |
| **1. ABA 问题** | 线程 1 读到值 `A` 后被挂起；线程 2 把 `A → B → A`；线程 1 醒来 CAS 见仍是 `A` 便成功写入。纯数值计数无所谓，但在**无锁栈/链表**中可能把已回收复用的旧节点错当原节点导致结构损坏 | 引入**单调递增版本号**：`AtomicStampedReference`（带 `int stamp` 版本戳）或 `AtomicMarkableReference`（带 `boolean` 标记，关心有没有动过而非动了几次） |
| **2. 高竞争自旋烧 CPU** | 几十条线程同时 CAS 抢改同一个内存地址，每轮只有 1 条成功、其余全部失败重来，CPU 飙到 100% 却几乎没有吞吐 | ① 热点计数改用 **`LongAdder`** 分散热点；② 自旋有限次后升级为阻塞挂起（如 [[201-synchronized 底层原理、对象头 Mark Word 与锁升级演进#synchronized 锁升级完整路径（为什么 JDK 15 废弃偏向锁）|synchronized 锁升级]] 与 AQS 入队） |
| **3. 仅保单变量原子** | CAS 只能对单个字长内存地址操作，无法同时原子更新 `x` 和 `y` 两个字段 | ① 把多字段打包成不可变对象，用 **`AtomicReference`** 原子替换引用；② 两个 `int` 可位打包进单个 `long`（如 [[203-ReentrantLock、读写锁与 StampedLock 深度对比与选型#ReentrantReadWriteLock：32 位 state 高低位拆分与锁降级|读写锁高低位拆分]] 与 [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#ctl 32 位打包与线程池五态演进|线程池 `ctl`]]）；③ 直接加锁 |

---

## Atomic 原子类家族与 VarHandle 演进

JUC `java.util.concurrent.atomic` 按操作目标分为四大类：
1. **基本类型**：`AtomicBoolean`、`AtomicInteger`、`AtomicLong`（底层均为 `volatile` 值 + `CAS` 自旋）。
2. **数组类型**：`AtomicIntegerArray`、`AtomicLongArray`、`AtomicReferenceArray`（对指定下标元素提供原子 CAS，补足 `volatile` 数组不保元素可见性的短板）。
3. **引用类型**：`AtomicReference`、`AtomicStampedReference`、`AtomicMarkableReference`。
4. **字段更新器（省内存利器）**：`AtomicIntegerFieldUpdater` / `AtomicReferenceFieldUpdater`。当系统里有几百万个对象实例，若每个对象内部都包一个 `AtomicInteger` 成员会多出百万个包装对象开销；使用静态全局的 `FieldUpdater` 可直接对普通对象的 `volatile` 字段做反射式 CAS（如 `ConcurrentHashMap` 与 Netty 引用计数）。

> [!NOTE] 趣味冷知识：JDK 9 的 `VarHandle` 为什么取代 `Unsafe`？
> `sun.misc.Unsafe` 名字直白地写着“不安全”，原本只是 JDK 内部后门，却被无数框架通过反射偷用，导致 JVM 演进举步维艰。JDK 9 推出的 **`VarHandle`（变量句柄）** 是官方认证的安全替代品，不仅提供了比 `Unsafe` 更细粒度的内存访问语义（`Plain`、`Opaque`、`Acquire/Release`、`Volatile` 四档，ARM 平台性能显著优于全量 `volatile`），还彻底免除了 `FieldUpdater` 的反射安全检查开销。

---

## LongAdder 高并发分段累加原理

在埋点统计、QPS 限流计数、全局吞吐累加等**写多读少、高并发热点**场景下，`AtomicLong` 会因为所有线程挤在同一个 `volatile long value` 上疯狂 CAS 失败+缓存行失效而性能断崖式下跌。JDK 8 引入的 **`LongAdder`**（继承自 `Striped64`）用极其优雅的**“空间换时间 + 热点分散”**思想彻底破局（如上图右侧所示）：

1. **低竞争快路径（`base`）**：如果当前几乎没有竞争，直接对单一的 `volatile long base` 做 CAS 累加，退化为和 `AtomicLong` 一样零额外内存开销。
2. **高竞争分段扩容（`Cell[]`）**：一旦对 `base` 的 CAS 失败，说明出现并发争抢。`LongAdder` 懒初始化一个 `Cell[]` 数组（长度为 2 的幂，上限为 CPU 核数），每条线程通过 `Thread` 内部的伪随机探针 `threadLocalRandomProbe` 哈希映射到自己的专属 `Cell[i]` 槽位做独立 CAS 累加；如果槽位仍冲突，就重新哈希（`advanceProbe`）并在未达核数上限时将 `Cell[]` 两倍扩容。
3. **消除伪共享（`@Contended`）**：每个 `Cell` 类都标注了 `@Contended`，确保相邻两个 `Cell` 对象落在不同的 64 字节缓存行上，彻底切断多核间的缓存行乒乓！
4. **最终汇总（`sum()`）**：把 `base` 加上所有非空 `Cell[i].value` 返回。

### `AtomicLong` vs `LongAdder` 选型取舍

| 维度 | `AtomicLong` | `LongAdder` |
| :--- | :--- | :--- |
| **高并发写吞吐** | 低（单热点 CAS 激烈自旋） | **极高**（分散到多核独立缓存行，高并发下快 5~10 倍） |
| **读一致性** | **强一致**（每次 `get()` / `incrementAndGet()` 精确唯一） | **最终一致**（`sum()` 遍历时不加锁，期间可能有新写入） |
| **适用场景** | 全局唯一发号器、序列号生成、精确库存扣减 | 监控指标统计、实时 QPS 计数、`ConcurrentHashMap` 元素总数（[[301-ConcurrentHashMap 演进原理（JDK 7 分段锁到 JDK 8 CAS+synchronized 与协助扩容）#高并发计数（CounterCell）与弱一致性设计|CounterCell 思想同源]]） |

---

## 常见面试追问与坑点

1. **为什么 `LongAdder` 不能直接用来做分布式发号器或防超卖库存扣减？**
   - 因为 `LongAdder` 不提供原子性的“加 1 并返回精确最新值”操作（`sum()` 遍历期间不加锁，可能漏算或重复感知并发更新）。需要强一致单调序号或精确边界判断的场景，必须使用 `AtomicLong`（配合双 Buffer 号段）或锁。
2. **为什么 `LongAdder` 的 `Cell[]` 扩容上限卡在 CPU 核心数（`NCPU`）？**
   - 物理上同一时刻最多只有 `NCPU` 条线程真正并行执行 CAS 指令。数组超过核数不仅不会继续减少并发冲突，反而会白白浪费内存并拉长 `sum()` 遍历的耗时。
