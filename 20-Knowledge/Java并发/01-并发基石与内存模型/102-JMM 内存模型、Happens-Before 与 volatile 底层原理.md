---
domain: Java并发
module: 并发基石与内存模型
status: 已整理
interview: true
---

# 102-JMM 内存模型、Happens-Before 与 volatile 底层原理

多线程程序最反直觉的 Bug 莫过于：**线程 A 明明已经把共享变量 `flag` 改成了 `true`，线程 B 却死循环一直读到 `false`**；或者对象还没初始化完，另一条线程却拿到了半成品引用。要彻底讲清这些灵异现象，必须从多核 CPU 的硬件缓存结构下探，再回到 **JMM（Java Memory Model）** 的抽象与 `volatile` 屏障。

---

## 多核硬件根因：CPU 缓存、写缓冲与指令重排

CPU 运算速度比主内存（RAM）快出两个数量级（寄存器纳秒级 vs 主存约 100 ns）。为了填平这道速度鸿沟，现代多核处理器引入了三层硬件优化，而每一层都埋下了并发隐患：

1. **多级高速缓存（L1/L2 私有、L3 共享）与 MESI 协议**：每个核心都有私有 L1/L2 Cache，读写数据按 **64 字节缓存行（Cache Line）** 加载。为了避免两核缓存里同一份数据不一致，硬件通过 **MESI（Modified / Exclusive / Shared / Invalid）** 协议在总线上嗅探广播写失效信号。
2. **写缓冲区（Store Buffer）与失效队列（Invalidate Queue）**：MESI 同步等待其他核心返回失效确认（Invalidate Ack）太慢了！于是 CPU 又在核与 L1 Cache 之间塞了 **Store Buffer**（写完先放缓冲就继续跑下条指令）和 **Invalidate Queue**（收到失效通知先入队回 Ack，稍后再真正作废本地缓存）。**结果就是：即使有 MESI，一个核心刚写的数据也可能短时间停留在本地 Store Buffer，另一核心依然读到旧值！**
3. **三级指令重排序**：只要不破坏**单线程**执行结果（`as-if-serial` 语义），以下三处都会悄悄打乱代码顺序以榨干流水线：
   - **编译器重排**（JIT / `javac` 优化）；
   - **指令级并行重排**（CPU 乱序执行 Out-of-Order Execution）；
   - **内存系统重排**（Store Buffer / Invalidate Queue 导致的表观读写乱序）。

---

## JMM 抽象与并发三大特性

不同 CPU 架构（x86 TSO 强内存模型 vs ARM/PowerPC 弱内存模型）的缓存行为与屏障指令千差万别。**JMM（Java 内存模型）** 并不是真实存在的物理内存分区（切勿与 JVM 堆/栈/方法区混淆！），而是 **JVM 屏蔽底层硬件差异、定义多线程读写共享变量行为的一套规范**。

![[102-CPU缓存架构、JMM内存屏障与volatile可见性链路图.excalidraw.md]]

JMM 把所有共享变量放在逻辑上的**主内存（Main Memory）**，每条线程拥有自己的**工作内存（Working Memory，抽象对应寄存器 + L1/L2 Cache + Store Buffer）**，线程对变量的所有读写只能在工作内存中进行。围绕这一模型，并发安全必须同时守住三大特性：

| 特性 | 核心含义 | `volatile` 能否保证 | `synchronized` / `Lock` |
| :--- | :--- | :---: | :---: |
| **可见性（Visibility）** | 线程 A 修改共享变量后，线程 B 能立刻看到最新值 | **能** | **能** |
| **有序性（Ordering）** | 禁止关键指令跨边界重排，观察顺序符合预期 | **能**（局部禁重排） | **能**（临界区互斥） |
| **原子性（Atomicity）** | 一组操作不可分割（如 `count++` 含读-改-写三步） | **不能**（单次读写原子，复合操作不原子） | **能** |

---

## Happens-Before 规则：不用背内存屏障的正确性契约

如果程序员写每行并发代码都要人肉推导 CPU 屏障与重排序，几乎不可能写对。JSR-133 于是提出 **Happens-Before（先行发生）** 偏序关系作为面向开发者的契约：

> **核心含义**：如果操作 A Happens-Before 操作 B，并不强制要求 A 在物理时钟上一定比 B 先执行，而是**保证 A 的执行结果对 B 绝对可见**（只要结果等价，底层仍可自由优化）。

工程中最常用的 6 条天然 Happens-Before 规则（且具备**传递性**：若 `A hb B` 且 `B hb C`，则 `A hb C`）：
1. **程序次序规则**：同一线程内，按代码顺序前面的操作 Happens-Before 后面的操作。
2. **管程锁规则**：对同一把锁的 `unlock()` Happens-Before 后续对这把锁的 `lock()`。
3. **`volatile` 变量规则**：对一个 `volatile` 变量的**写**操作 Happens-Before 后续任意线程对它的**读**操作。
4. **线程启动规则**：`t.start()` Happens-Before 线程 `t` 内的任何动作。
5. **线程终止规则**：线程 `t` 内的所有动作 Happens-Before 其他线程检测到 `t` 终止（如 `t.join()` 返回）。
6. **对象终结规则**：对象的构造函数执行结束 Happens-Before 它的 `finalize()` 方法开始。

**实战威力**：结合传递性，只要线程 A 先给普通变量 `data = 42` 赋值，再写 `volatile ready = true`；线程 B 读到 `ready == true` 后再去读 `data`，就必然读到 `42`——哪怕 `data` 本身**并没有**声明 `volatile`！这正是 JUC 与 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#AQS 的设计定位：模板方法与 state 状态机|AQS `state`]] 的基石。

---

## volatile 底层原理：内存屏障与 DCL 双重检查锁

`volatile` 在字节码层面仅仅给字段加了一个 `ACC_VOLATILE` 访问标志；真正发力的是 JVM 在编译为机器码时插入的**四类逻辑内存屏障**（见上方架构图右侧）：
- **在每个 `volatile` 写之前插入 `StoreStore`**：确保前面的所有普通写都已刷出，禁止普通写重排到 `volatile` 写之后；
- **在每个 `volatile` 写之后插入 `StoreLoad`**：全能屏障（开销最大），强制将 Store Buffer 全部刷入主存并使其他核心对应缓存行失效，禁止后面的 `volatile` 读写上移；
- **在每个 `volatile` 读之后插入 `LoadLoad` + `LoadStore`**：确保后续普通读/写不会被重排到 `volatile` 读之前。

### x86 平台的落地指令：`lock addl $0x0, (%rsp)`
x86 属于强内存模型（TSO），天然不会发生 `LoadLoad`、`LoadStore`、`StoreStore` 重排，唯一需要防的是 **`StoreLoad` 重排**。因此 HotSpot 在 x86 上对 `volatile` 写只需生成一条带 `lock` 前缀的空操作指令 `lock addl $0x0, (%rsp)`（比 `mfence` 更轻量）：
1. 把当前核心 Store Buffer 中的数据立刻刷回主内存（同步刷新 L1/L2 Cache）；
2. 通过缓存一致性协议广播写失效，令其他 CPU 核心缓存了该地址的缓存行全部置为 `Invalid`；
3. 作为内存屏障，阻断指令跨该点重排序。

### 经典案例：为什么 DCL 单例必须加 `volatile`？
```java
private static volatile Singleton instance;

public static Singleton getInstance() {
    if (instance == null) {                // 第一次检查：无锁快路径
        synchronized (Singleton.class) {
            if (instance == null) {        // 第二次检查：防并发重复创建
                instance = new Singleton();
            }
        }
    }
    return instance;
}
```
`instance = new Singleton()` 在底层分为 **3 步**：① 分配堆内存空间 → ② 执行构造函数初始化字段 → ③ 将 `instance` 引用指向该内存地址。
- **若不加 `volatile`**：JIT 可能把步骤 ② 和 ③ 重排为 **① → ③ → ②**。线程 A 刚执行完 ③（此时 `instance != null`，但对象字段还是零值），线程 B 进第一次检查发现 `instance != null` 直接返回，拿到一个**未初始化完毕的“半成品对象”**引发空指针或状态异常。
- **加上 `volatile`**：`StoreStore` 屏障死死锁住 ② 必须在 ③ 之前完成，彻底消灭半成品发布。

---

## 伪共享（False Sharing）与缓存行填充

CPU 缓存同步的最小单位是 **64 字节缓存行**，而非单个变量。如果两个互不相关的热点变量 `A` 和 `B` 恰好被紧凑地分配在**同一个 64 字节缓存行**内：
- 核心 0 修改 `A` → 导致整条缓存行在核心 1 上失效；
- 核心 1 此时要修改 `B` → 被迫缓存未命中（Cache Miss）去 L3/主存重新加载，顺带又把核心 0 的缓存行打失效。
- 这种“逻辑无关、物理同居导致缓存行来回乒乓失效”的现象就是**伪共享（False Sharing）**，高并发下可令性能暴跌数倍。

**解决方案**：
- **手工填充**：在字段前后各塞 7 个 `long`（56 字节），硬把热点字段撑满独占一条 64 字节缓存行；
- **JDK 8+ `@sun.misc.Contended`（JDK 9+ `jdk.internal.vm.annotation.Contended`）**：在对象字段周围自动填充 128 字节（兼容 64B 甚至双行预取），[[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#LongAdder 高并发分段累加原理|LongAdder 的 `Cell`]]、`Thread` 的随机种子和 `ConcurrentHashMap` 的 `CounterCell` 均重度使用该注解（业务代码开启需加 JVM 参数 `-XX:-RestrictContended`）。

---

## 常见面试追问与坑点

1. **既然 `volatile` 保证了可见性，为什么 `volatile int count = 0; count++` 依然线程不安全？**
   - 因为 `count++` 包含**读（`getstatic`）→ 加 1（`iadd`）→ 写（`putstatic`）**三条字节码指令。线程 A 刚读到 `0` 被挂起，线程 B 也读到 `0` 并写成 `1` 刷回主存；线程 A 恢复执行时，操作数栈里早已压入了旧值 `0`，加 1 后依然把 `1` 写回去，覆盖了线程 B 的更新。解决复合原子性需要 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#悲观锁 vs 乐观锁：CAS 的硬件原子指令|CAS 原子类]] 或锁。
2. **用 `volatile` 修饰数组（如 `volatile int[] arr`）能保证修改数组元素 `arr[0] = 1` 的可见性吗？**
   - **不能保证！** `volatile` 只修饰数组**引用本身**，不修饰内部元素。如果需要对数组元素做具备 `volatile`/CAS 语义的并发读写，应使用 `AtomicIntegerArray` / `AtomicReferenceArray` 或 JDK 9+ 的 `VarHandle`。
3. **JIT 为什么会导致没加 `volatile` 的 `while (!flag)` 死循环永远停不下来？**
   - HotSpot C2 编译器做热点循环优化（Loop Hoisting）时，发现循环体内没有任何地方修改 `flag`，也没有内存屏障，会直接把 `if (!flag) while (true) {}` 提升到循环外，连 L1 Cache 都不再重读，线程彻底卡死。
