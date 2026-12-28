---
domain: Java并发
module: 锁机制与 AQS 同步框架
status: 已整理
interview: true
---

# 202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）

如果说 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#悲观锁 vs 乐观锁：CAS 的硬件原子指令|CAS]] 是 JUC 的硬件心脏，那 **`AbstractQueuedSynchronizer`（AQS）** 就是整个 JUC 同步器生态的骨骼。`ReentrantLock`、`ReentrantReadWriteLock`、`Semaphore`、`CountDownLatch` 乃至 [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#Worker 线程复用、非重入锁与拒绝策略取舍|ThreadPoolExecutor 的 `Worker`]]，全部建立在同一个 AQS 框架之上。

---

## AQS 的设计定位：模板方法与 state 状态机

构建一个同步器最难的部分，永远不是“怎么判断能不能拿到锁”，而是**“拿不到锁之后怎么线程安全地排队、阻塞、响应中断、超时退出、以及释放时精准唤醒后继”**。Doug Lea 用经典的**模板方法模式**把这两层彻底解耦：

- **AQS 父类统一兜底**：维护核心同步状态 **`private volatile int state`**、当前独占线程引用，以及完整的 FIFO 同步等待队列管理、线程 `park/unpark` 挂起唤醒、取消节点清理与 `Condition` 条件队列。
- **子类只重写极少数状态判定钩子**：
  - 独占模式：`tryAcquire(int arg)`、`tryRelease(int arg)`、`isHeldExclusively()`；
  - 共享模式：`tryAcquireShared(int arg)`、`tryReleaseShared(int arg)`。

不同子类只是赋予了同一个 `int state` 不同的业务语义：
- **`ReentrantLock`**：`state == 0` 表示无锁；`state >= 1` 表示已被占用且数值等于重入次数；
- **`CountDownLatch`**：`state` 初始化为倒计时总数 $N$，每次 `countDown()` 减 1，归零放行；
- **`Semaphore`**：`state` 表示剩余可用许可证数量；
- **`ReentrantReadWriteLock`**：把 32 位 `state` 劈成高 16 位读计数 + 低 16 位写计数（详见 [[203-ReentrantLock、读写锁与 StampedLock 深度对比与选型#ReentrantReadWriteLock：32 位 state 高低位拆分与锁降级|读写锁高低位拆分]]）。

> [!NOTE] 趣味冷知识：CLH 队列的名字由来
> AQS 同步队列被称为 **CLH 锁队列的变体**。**CLH** 取自三位发明人的姓氏首字母——**Craig、Landin 和 Hagersten**。原始 CLH 锁是一种隐式单向链表自旋锁（每个线程只自旋观察前驱节点的锁标志位，天然适配 NUMA 架构降低缓存一致性流量）；而 AQS 在此基础上显式加上了 `next` 指针并改用 `LockSupport.park()` 阻塞挂起，避免高竞争下无休止自旋烧毁 CPU。

---

## CLH 变体双向同步队列的入队、阻塞与唤醒

![[202-AQS同步队列与Condition条件队列协作流转图.excalidraw.md]]

### 1. 节点结构与 `waitStatus` 状态机
同步队列是一个带**虚拟头节点（Dummy Head，代表当前已持有锁的线程）**的双向链表，每个 `Node` 记录 `thread`、`prev`、`next`、`nextWaiter` 与核心状态 `volatile int waitStatus`：
- **`0`**：初始默认状态；
- **`SIGNAL (-1)`**：**最核心状态**——表示“我的后继节点已经（或即将）阻塞，我释放锁时**必须**唤醒后继”；
- **`CANCELLED (1)`**：当前节点因超时或中断被取消，必须从队列中剔除；
- **`CONDITION (-2)`**：节点当前正躺在 `Condition` 条件队列里等待 `signal()`；
- **`PROPAGATE (-3)`**：共享模式下无条件向后传播唤醒信号，避免并发释放导致后继线程漏唤醒。

### 2. 抢锁失败后的完整闭环（`acquire` → `addWaiter` → `acquireQueued`）
1. **快速尝试**：先调子类 `tryAcquire(arg)`（CAS 修改 `state`），成功直接返回。
2. **CAS 尾插入队（`addWaiter` / `enq`）**：封装当前线程为 `Node`，死循环 CAS 将 `tail` 指向新节点。注意入队三步顺序：**① `node.prev = pred` → ② `CAS(tail, pred, node)` → ③ `pred.next = node`**。
3. **挂起前把前驱置为 `SIGNAL`（`acquireQueued`）**：
   - 如果我的前驱正好是 `head`，再试一次 `tryAcquire()`（万一头节点刚好释放锁呢）；成功就把自己晋升为新 `head`（断掉旧 `head` 方便 GC）。
   - 否则先检查前驱 `waitStatus`：若已是 `SIGNAL`，放心调用 [[101-Java 线程生命周期、OS 映射与中断协作机制#LockSupport.park/unpark 的“许可证”模型|`LockSupport.park(this)`]] 挂起；若为 `0`，先 CAS 把前驱改成 `SIGNAL` 再循环确认一次；若前驱是 `CANCELLED`，顺着 `prev` 跳过所有已取消节点。

### 3. 高频深挖面试题：为什么释放锁唤醒后继（`unparkSuccessor`）时要从 `tail` 逆向往前找？
看回上面入队的 3 步顺序，答案瞬间清晰：
- 第 ① 步 `node.prev = pred` 在第 ② 步 `CAS(tail)` **之前**就已经完成，因此 **`prev` 指针从 tail 往前追溯永远是绝对连续、强一致的**；
- 而第 ③ 步 `pred.next = node` 是在 `CAS(tail)` **之后**才补上的非原子赋值！如果在 ② 和 ③ 之间发生并发释放锁，顺着 `head.next` 往后遍历会读到 `next == null` 而**误以为队列空了、漏掉刚刚入队的新节点**。
- 因此当 `node.next == null` 或 `node.next.waitStatus > 0`（已取消）时，AQS 必须**从 `tail` 顺着 `prev` 逆向遍历**，找到离 `head` 最近的有效待唤醒节点，再执行 `LockSupport.unpark(s.thread)`！

---

## 独占模式与共享模式的传播差异

| 维度 | 独占模式（Exclusive） | 共享模式（Shared） |
| :--- | :--- | :--- |
| **典型实现** | `ReentrantLock`、`WriteLock` | `Semaphore`、`CountDownLatch`、`ReadLock` |
| **资源占用** | 同一时刻仅允许 **1 条线程**持有 | 同一时刻允许**多条线程**同时获取（只要剩余资源 ≥ 0） |
| **唤醒传播机制** | 持锁线程 `release()` 时仅唤醒队头后继 1 条线程 | 队头共享节点被唤醒并成功拿到资源后，如果**剩余资源仍 > 0**，会调用 `setHeadAndPropagate()` **继续链式唤醒下一个共享节点**，直到遇到独占节点或资源耗尽 |

---

## ConditionObject 条件队列与精确唤醒机制

`synchronized` 配合 `Object.wait/notify` 最大的硬伤是：**一个 Monitor 锁只有一个 `_WaitSet`**。在有界阻塞队列场景下，“队列满等待”和“队列空等待”的线程被迫挤在同一个等待集里，每次只能 `notifyAll()` 全部惊醒再白白抢锁。

AQS 的内部类 **`ConditionObject`**（一个锁可 `newCondition()` 出任意多个，如 `notEmpty`、`notFull`）彻底解决了这个痛点：
1. **单向条件队列**：每个 `ConditionObject` 维护独立的 `firstWaiter` / `lastWaiter` 单向链表（复用 `Node.nextWaiter` 指针）。
2. **`await()` 流程**：调用前必须先持有独占锁 → 封装 `CONDITION` 节点插入条件队列尾部 → **完全释放当前线程的所有重入锁**（保存 `savedState` 并唤醒同步队列后继）→ 循环 `LockSupport.park()` 直到被转移到同步队列 → 在同步队列中重新抢回锁并恢复 `savedState`。
3. **`signal()` 流程**：把 `firstWaiter` 从条件队列摘下，将其 `waitStatus` 从 `CONDITION` 改为 `0`，通过 `enq()` **转移到 AQS 同步队列尾部**（注意：`signal()` 本身并不立即让出锁，等调用方 `unlock()` 后，被转移的线程才会在同步队列里依次被唤醒）。

---

## 常见面试追问与坑点

1. **为什么 AQS 同步队列非要放一个空的哨兵头节点（Dummy Head）？**
   - 哨兵头节点充当“当前持锁线程占位符”：一是极大简化入队、出队、取消节点时的边界判空逻辑；二是后继线程需要把**前驱节点的 `waitStatus` 设为 `SIGNAL`** 来约定释放锁时叫醒自己，如果没有哨兵头节点，队列里第一个等待线程就找不到前驱节点来写 `SIGNAL` 标志。
2. **AQS 的 `acquire()` 阻塞期间收到 `interrupt()` 会抛异常吗？**
   - 不会。不可中断版本 `acquire()` 醒来后会用局部布尔变量记下 `interrupted = true`，继续把锁抢到手之后再调用 `selfInterrupt()` **补发一次中断标志位**，让外层业务感知；如果需要排队期间立刻响应中断退出，应使用 `lockInterruptibly()`（底层走 `doAcquireInterruptibly()`，直接抛出 `InterruptedException`）。
