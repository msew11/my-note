---
domain: Java并发
module: 锁机制与 AQS 同步框架
status: 已整理
interview: true
---

# 203-ReentrantLock、读写锁与 StampedLock 深度对比与选型

理解了 [[201-synchronized 底层原理、对象头 Mark Word 与锁升级演进#synchronized 锁升级完整路径（为什么 JDK 15 废弃偏向锁）|synchronized]] 和 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#AQS 的设计定位：模板方法与 state 状态机|AQS]] 之后，面对业务开发中琳琅满目的锁组件，最关键的能力是**讲清每一代锁为了解决什么性能瓶颈而生、付出了什么设计代价，以及线上如何精准选型**。

---

## ReentrantLock 核心能力：公平锁、可中断与多条件变量

`ReentrantLock` 是 JUC 对互斥锁的标准实现（内部组合 `Sync extends AbstractQueuedSynchronizer`）。相比 `synchronized`，它用“必须手动在 `finally` 中 `unlock()`”的微小编码约束，换来了四项硬核控制力：
1. **可中断抢锁（`lockInterruptibly()`）**：避免线程死等锁无法响应停机或取消指令；
2. **非阻塞/超时尝试（`tryLock()` / `tryLock(timeout, unit)`）**：是工程中打破 [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）#死锁与活锁：定位特征与破局手段|死锁]] 的核心武器；
3. **多条件精确唤醒（`newCondition()`）**：如 [[302-阻塞队列、CopyOnWrite 与无锁队列（BlockingQueue 与 ConcurrentLinkedQueue）#BlockingQueue 家族对比：双锁分离与背压语义|`ArrayBlockingQueue`]] 用 `notEmpty` 和 `notFull` 两个 `Condition` 彻底消除无效惊群；
4. **可选公平性（`new ReentrantLock(true)`）**。

### 公平锁 vs 非公平锁：源码差异与为什么默认非公平？
两者源码差距其实**只有一行 `hasQueuedPredecessors()`**：
- **非公平锁（默认）**：新线程一进来先直接 CAS 抢一次 `state`（`0 → 1`），**不管同步队列里有没有人排队**；抢不到才老实入队。
- **公平锁**：CAS 之前必须先调 `hasQueuedPredecessors()` 检查队列里是否已有前辈在等；只有队列空或自己是队头第一个等待者才允许抢锁。

**为什么默认选非公平锁？**
假设持锁线程 A 刚释放锁并唤醒队头线程 B，线程 B 从内核挂起态被唤醒恢复到 CPU 执行需要数微秒；而此刻刚好在 CPU 上运行的新线程 C 直接插队抢走锁并在 1 微秒内执行完释放，**既省去了两次昂贵的上下文切换，又不耽误线程 B 醒来拿锁**。因此非公平锁吞吐量往往高出数倍；代价仅是极端高负载下可能引发队尾线程“饥饿”。

---

## ReentrantReadWriteLock：32 位 state 高低位拆分与锁降级

互斥锁最大的浪费在于：**两个只读不写的线程明明彼此毫无数据冲突，却被迫串行排队**。`ReentrantReadWriteLock` 引入“读读并发、读写互斥、写写互斥”的读写分离机制，它的 AQS 复用堪称位运算艺术：

![[203-读写锁state高低位拆分与StampedLock乐观读链路图.excalidraw.md]]

### 1. 单一 32 位 `int state` 拆两半
- **高 16 位（`state >>> 16`）**：记录全局**读锁**获取总次数（最多支持 65535 个读锁重入）；
- **低 16 位（`state & 0xFFFF`）**：记录当前独占**写锁**的重入次数（最多 65535 次）。
- **每条读线程自己的重入次数记在哪？** 因为读锁可以被多条线程同时持有，高 16 位只存总数，每条线程各自的读锁重入计数单独存在 **`ThreadLocal<HoldCounter>`** 中（并对首个读线程做 `firstReader` 字段缓存，避免无谓查找 `ThreadLocal`）。

### 2. 锁降级（安全允许）vs 锁升级（严禁、必死锁）
- **为什么禁止“读锁升级为写锁”？**
  假设线程 A 和线程 B **同时**持有了读锁，此时两者都想直接升级为写锁：A 等 B 释放读锁，B 等 A 释放读锁，**立刻酿成死锁**！因此 `ReentrantReadWriteLock` 明确不支持锁升级（必须先释放读锁，再去争抢写锁）。
- **为什么允许且提倡“写锁降级为读锁”？**
  标准顺序：**① 获取写锁并修改数据 → ② 在释放写锁前获取读锁 → ③ 释放写锁 → ④ 使用数据 → ⑤ 释放读锁**。
  这样做的核心价值是**保证本地缓存更新后的数据可见性与连续性**：如果在第 ② 步之前就释放了写锁，另一条写线程可能瞬间抢走写锁篡改数据，导致当前线程接下来读到的不是自己刚算出来的结果；先拿住读锁再放写锁，就能把其他写线程挡在门外，同时放行其他读线程并发读取！

### 3. 读写锁的隐藏痛点：写饥饿与读锁 CAS 乒乓
1. **写饥饿风险**：非公平模式下如果读请求源源不断，写锁可能长期抢不到。JDK 为此内置了 **`readerShouldBlock()`** 保护——只要发现同步队列队头第一个等待节点是**写线程**，新来的读线程必须主动让步排队，防止写线程彻底饿死。
2. **读锁依然有 CAS 写开销**：哪怕 100% 是纯读场景，每个读线程进出仍要 CAS 修改同一个 `state` 高 16 位，引发剧烈的多核缓存行失效（MESI 乒乓）。这正是 JDK 8 引入 `StampedLock` 的直接动因。

---

## StampedLock 乐观读：读多写少的极致无 CAS 路径

JDK 8 新增的 **`StampedLock`**（注意：**它没有直接继承 AQS**，而是独立实现了一套类似 AQS 的 CLH 变体队列）在读写锁基础上增加了第三种模式——**乐观读（Optimistic Reading）**，把读多写少场景的性能榨干到了极致（见上方图示下半部）：

1. **`long stamp = lock.tryOptimisticRead()`**：**不加任何锁、不执行任何 CAS 写操作**，仅仅读取一次 `volatile` 版本戳 `state`，开销趋近于零，也绝不阻塞写线程。
2. **拷贝共享数据到方法局部变量**：趁机把需要读取的多个字段（如坐标 `x`, `y`）快速读到栈上局部变量中。
3. **`lock.validate(stamp)`**：插入一道 `loadFence` 内存屏障，比对期间版本号有没有被写线程改过：
   - 返回 `true`：说明读到的是完整一致快照，直接返回计算结果；
   - 返回 `false`：说明期间刚好有写线程介入，安全降级为悲观读锁（`readLock()`）重读一次即可。

> [!WARNING] StampedLock 的三大使用红线
> 1. **不可重入！** 同一个线程已经持有写锁时，如果再次调用 `writeLock()` 会直接**自我死锁**；
> 2. **不支持 `Condition` 条件变量**；
> 3. **JDK 8 早期版本的中断 CPU 100% Bug**：如果线程阻塞在 `readLock()` / `writeLock()`（不可中断方法）期间收到 `interrupt()`，底层 `Unsafe.park()` 立即返回但未消费中断标志，会导致外层死循环空转飙 CPU 100%。生产环境务必优先使用可中断版本 `readLockInterruptibly()` / `writeLockInterruptibly()`（JDK 10+ 已修复）。

---

## 四大锁组件全景对比与选型指南

| 维度 | `synchronized` | `ReentrantLock` | `ReentrantReadWriteLock` | `StampedLock` |
| :--- | :--- | :--- | :--- | :--- |
| **实现层次** | JVM 字节码 + C++ Monitor | Java（AQS） | Java（AQS 高低 16 位） | Java（独立 CLH 变体） |
| **可重入 / Condition** | 可重入 / 单等待集 | 可重入 / 多 `Condition` | 可重入 / 仅写锁支持 | **不可重入 / 不支持** |
| **公平性** | 仅非公平 | 公平 / 非公平可选 | 公平 / 非公平可选 | 非公平为主 |
| **读读并发** | 互斥 | 互斥 | 并发（有 `state` CAS 开销） | **极致无 CAS 乐观读** |
| **推荐选型场景** | 绝大多数常规同步、临界区短、追求简洁无泄漏 | 需要**超时、可中断、公平锁、多条件队列**，或 JDK 21 [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑#JDK 21 的 Pinning（钉住）陷阱与 JDK 24 演进|虚拟线程防 Pinning]] | 读明显多于写、需锁降级或可重入的本地缓存/配置表 | 极高读占比（如 99:1 坐标/元数据查询）、无重入需求且写冲突少 |

---

## 常见面试追问与坑点

1. **在 `ReentrantLock` 的 `lock()` 应该写在 `try` 块里面还是外面？**
   - **必须写在 `try` 块外面！** 如果写在 `try` 里面，万一加锁过程本身抛出异常（例如 `lockInterruptibly()` 被中断），代码会直接跳进 `finally` 执行 `unlock()`——此时当前线程根本没持有锁，会抛出 `IllegalMonitorStateException` 并**覆盖掉原本真实的异常**。
2. **既然 `StampedLock` 性能比 `ReentrantReadWriteLock` 高那么多，为什么不全面替换它？**
   - 因为它牺牲了**可重入性**与 `Condition` 支持，编码容错率低得多（一旦方法 A 调方法 B 嵌套加写锁就会立刻自死锁），且乐观读模板代码必须严格做 `validate()` 兜底校验，只适合封装在底层基础组件或极热点数据结构内部使用。
