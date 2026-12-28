---
domain: Java并发
module: 锁机制与 AQS 同步框架
status: 已整理
interview: true
---

# 201-synchronized 底层原理、对象头 Mark Word 与锁升级演进

在 JDK 1.5 之前，`synchronized` 一旦加锁就直接陷入操作系统内核互斥量（Mutex），性能极差；而 JDK 1.6 之后，HotSpot 团队为它引入了**对象头 Mark Word 锁升级、适应性自旋、锁消除与锁粗化**一整套优化，使其在大多数中低竞争场景下与 [[203-ReentrantLock、读写锁与 StampedLock 深度对比与选型#ReentrantLock 核心能力：公平锁、可中断与多条件变量|ReentrantLock]] 性能几乎持平。要真正讲透 `synchronized`，必须从 Java 对象头里的 64 位比特说起。

---

## 64 位对象头 Mark Word 与锁状态编码

在 64 位 HotSpot JVM 中，每个普通对象在堆内存里都由三部分组成：**对象头（Header） + 实例数据（Instance Data） + 对齐填充（8 字节对齐）**。其中对象头包含两项：
- **Klass Pointer（类型指针）**：指向方法区中的类元数据（开启压缩指针后占 4 字节）；
- **Mark Word（标记字，8 字节 / 64 位）**：为了省内存，它在不同锁状态下**动态复用这 64 位空间**，由最低 2~3 位决定当前锁形态：

| 锁状态 | 偏向标志（1b） | 锁标志位（2b） | 高位存储内容 |
| :--- | :---: | :---: | :--- |
| **无锁（Unlocked）** | `0` | `01` | 25b 未使用 + 31b 身份哈希码（`identity_hashCode`）+ 4b GC 分代年龄 |
| **偏向锁（Biased）** | `1` | `01` | 54b 偏向线程 ID + 2b Epoch（时间戳）+ 4b GC 分代年龄 |
| **轻量级锁（Lightweight）** | — | `00` | 62b 指向持锁线程栈帧中 **Lock Record** 的指针 |
| **重量级锁（Heavyweight）** | — | `10` | 62b 指向堆外/C++ **`ObjectMonitor`** 对象的指针 |
| **GC 标记** | — | `11` | 垃圾回收阶段临时标记 |

**经典面试细节：为什么调用 `Object.hashCode()` 后，对象就再也不能进入偏向锁状态？**
观察上表立即秒懂：无锁状态下 `identity_hashCode` 占着 Mark Word 的 31 位（懒计算，首次调用时写入且必须终身不变）；而偏向锁的 54 位线程 ID 把这片空间全占满了，**根本没地方同时存哈希码和线程 ID**！因此：
- 若对象尚未加锁就调用了 `hashCode()`，再加 `synchronized` 会直接跳过偏向锁，升为轻量级锁；
- 若对象正处于偏向锁期间被调用 `hashCode()`，会立刻触发偏向锁撤销并膨胀为重量级锁（把原 Mark Word 连同哈希码一起搬进 `ObjectMonitor` 保存）。

---

## synchronized 锁升级完整路径（为什么 JDK 15 废弃偏向锁）

![[201-MarkWord位布局与synchronized锁升级演进图.excalidraw.md]]

HotSpot 根据实际竞争烈度，按**无锁 → 偏向锁 → 轻量级锁 → 重量级锁**单向演进（运行期不可逆降级；仅在全局 STW 安全点下由 JVM 后台线程执行极少数降级回收）：

1. **偏向锁（应对“始终只有一条线程反复重入”）**：
   - 线程首次进入时用一次 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#悲观锁 vs 乐观锁：CAS 的硬件原子指令|CAS]] 把自己的线程 ID 写进 Mark Word；此后同一线程再重入只需比对线程 ID 是否相等，**连 CAS 都不需要**。
   - **为什么 JDK 15（JEP 374）默认关闭并最终废弃偏向锁？**
     - 偏向锁是为早期 `Hashtable`、`Vector` 这类默认全方法加锁的单线程老容器设计的；现代 Java 早已普及无锁容器与 `ConcurrentHashMap`；
     - 真正发生多线程竞争时，撤销偏向锁必须等所有线程进入 **STW（Stop-The-World）安全点** 挂起原持锁线程来检查其栈帧，**STW 停顿开销远大于省下来的那点 CAS 成本**，同时还让 HotSpot 同步子系统代码极度复杂。
2. **轻量级锁（应对“多线程交替执行、无实质同时竞争”）**：
   - 线程进入同步块前，在自己**当前栈帧**里开辟一块 `Lock Record` 空间，先把对象头 Mark Word 拷贝进去（称为 `Displaced Mark Word`）；
   - 再通过 CAS 尝试把对象的 Mark Word 替换为指向该 `Lock Record` 的指针：成功即拿锁；重入时再压入一条 `Displaced Mark Word = null` 的 `Lock Record` 充当重入计数器。
3. **重量级锁（应对“多线程真正并发争抢”）**：
   - 一旦 CAS 替换失败说明锁已被其他线程占用，当前线程先尝试**适应性自旋**（根据上次在同把锁上自旋成功的概率动态增减自旋次数）；
   - 自旋仍拿不到锁，或者有第三条线程加入竞争，立刻膨胀（Inflate）为重量级锁：Mark Word 改写为指向 C++ **`ObjectMonitor`** 的指针，未抢到锁的线程全部进入 OS 级阻塞挂起（`BLOCKED` 状态）。

---

## 重量级锁核心：ObjectMonitor 管程与三大队列

在字节码层面：
- **同步代码块**依靠成对的 `monitorenter` 与 `monitorexit` 指令实现（编译器会自动在异常表里补一条兜底 `monitorexit`，保证抛异常也能释放锁）；
- **同步方法**则在方法标志位上打上 `ACC_SYNCHRONIZED`，由 JVM 隐式完成管程进出。

HotSpot 的 `ObjectMonitor` 内部维护三个核心队列（见上图下半部）：
- **`_owner` & `_recursions`**：分别记录当前持有锁的线程指针与可重入嵌套次数。
- **`_cxq`（ContentionList，竞争栈）**：新来抢锁失败的线程先通过 CAS 无锁头插进这个单向链表（后进先出栈结构），降低入队锁竞争。
- **`_EntryList`（就绪队列）**：当 `_owner` 执行 `monitorexit` 释放锁时，会按默认策略把 `_cxq` 里的线程批量迁移到 `_EntryList`，唤醒队头线程作为候选者（OnDeck）去重新竞争锁（**因此 `synchronized` 是非公平锁**——刚来的新线程可能直接插队抢走锁）。
- **`_WaitSet`（等待集）**：持锁线程调用 `Object.wait()` 后，清零 `_recursions`、释放 `_owner` 并进入 `_WaitSet`（线程状态变为 [[101-Java 线程生命周期、OS 映射与中断协作机制#Thread.State 六大状态与转换路径|`WAITING`]]）；直到被其他线程 `notify()` / `notifyAll()` 移回 `_EntryList`（或 `_cxq`）重新排队抢锁。

---

## JIT 编译器锁优化：锁消除与锁粗化

除了运行期锁升级，JIT 即时编译器在 C2 编译阶段还会通过**逃逸分析（Escape Analysis）**做两项静态优化：
- **锁消除（Lock Elimination）**：如果逃逸分析证明锁对象**绝对不会逃逸出当前线程**（例如在方法内部 `new StringBuffer().append(...)`，局部变量不可能被其他线程访问），JIT 会直接把内部的 `synchronized` 彻底删掉。
- **锁粗化（Lock Coarsening）**：如果在紧邻的 `for` 循环内部反复对**同一个锁对象**加锁解锁（如循环 100 次调用 `sb.append(i)`），JIT 会把加锁范围外扩合并到循环外部，避免无意义的频繁加解锁开销。

---

## 常见面试追问与坑点

1. **为什么不要用 `String` 常量、`Integer`（-128~127）或 `Boolean` 作为 `synchronized` 锁对象？**
   - 因为字符串常量池和包装类缓存池是**全 JVM 全局共享**的！两个毫无关系的业务模块如果都写了 `synchronized ("LOCK")` 或 `synchronized (Integer.valueOf(1))`，锁住的其实是同一个对象，极易引发莫名其妙的全局串行甚至跨模块死锁。锁对象应使用 `private final Object lock = new Object()`。
2. **`synchronized` 修饰静态方法和实例方法锁住的是同一个对象吗？**
   - 不是。修饰实例方法锁的是当前对象实例 **`this`**；修饰静态方法锁的是类的 **`Class` 对象（如 `Foo.class`）**，两者互不互斥。
3. **`synchronized` 在发生异常时会自动释放锁吗？会破坏可见性吗？**
   - 会自动释放（字节码异常处理器内置 `monitorexit`）。且 `monitorexit` 天然遵守 [[102-JMM 内存模型、Happens-Before 与 volatile 底层原理#Happens-Before 规则：不用背内存屏障的正确性契约|管程锁 Happens-Before 规则]]，释放锁前会把工作内存修改刷回主存，下一个获取锁的线程必然可见。
