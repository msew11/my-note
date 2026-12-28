---
domain: Java并发
module: 并发容器与线程封闭
status: 已整理
interview: true
---

# 302-阻塞队列、CopyOnWrite 与无锁队列（BlockingQueue 与 ConcurrentLinkedQueue）

在生产者-消费者解耦、[[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#七大核心参数与 execute() 四级任务流转|线程池任务缓冲]]、只读热点配置列表和极致吞吐异步队列等场景下，并没有哪一种容器能通吃所有负载。JUC 按**“是否阻塞背压”、“读写比例”、“是否容忍弱一致性”**三个维度，给出了三套截然不同的并发设计范式：**双锁分离阻塞队列、写时复制（COW）与 Michael-Scott 无锁 CAS 队列**。

![[302-阻塞队列双锁分离、COW写时复制与无锁入队对比图.excalidraw.md]]

---

## BlockingQueue 家族对比：双锁分离与背压语义

`BlockingQueue` 最大的工程价值在于**天然封装了线程挂起唤醒与背压（Backpressure）**：队列满时阻塞生产者防止打爆内存，队列空时阻塞消费者避免空转烧 CPU。

### 1. 四套标准 API 行为语义（面试常考）

| 操作类型 | 抛异常 | 返回特殊值（`false`/`null`） | 一直阻塞 | 超时等待 |
| :--- | :---: | :---: | :---: | :---: |
| **入队** | `add(e)` | `offer(e)` | `put(e)` | `offer(e, time, unit)` |
| **出队** | `remove()` | `poll()` | `take()` | `poll(time, unit)` |
| **查看队头** | `element()` | `peek()` | — | — |

### 2. 六大内置阻塞队列底层结构与选型

| 队列实现 | 底层结构 | 锁设计 | 是否有界 | 核心特点与典型场景 |
| :--- | :--- | :--- | :---: | :--- |
| **`ArrayBlockingQueue`** | 循环数组 | **单把 `ReentrantLock`** + `notEmpty`/`notFull` | **必须有界** | 内存连续、无额外节点 GC 压力，可选公平锁；但入队与出队互斥 |
| **`LinkedBlockingQueue`** | 单向链表 | **双锁分离（`putLock` + `takeLock`）** + `AtomicInteger count` | 默认 `Integer.MAX_VALUE`（**务必显式传容量！**） | 生产与消费可真正并行，高并发吞吐通常高于 ABQ；代价是每次入队创建 `Node` 对象 |
| **`SynchronousQueue`** | 无缓冲传递栈/队列 | 无锁 CAS（`TransferStack` / `TransferQueue`） | **容量为 0** | 生产与消费必须“一手交钱一手交货”配对才返回，`Executors.newCachedThreadPool` 核心队列 |
| **`PriorityBlockingQueue`** | 二叉小顶堆数组 | 单把 `ReentrantLock` | **无界自动扩容** | 按优先级出队，入队永不阻塞（注意防 OOM） |
| **`DelayQueue`** | 内部组合 `PriorityQueue` | 单把 `ReentrantLock` + **Leader-Follower 模式** | **无界** | 按到期时间出队；**Leader 线程只等队头剩余时间**，其余 Follower 无限等待避免惊群 |
| **`LinkedTransferQueue`** | 无锁 CAS 链表 | 纯无锁 CAS | 无界 | 结合了 `ConcurrentLinkedQueue` 与 `SynchronousQueue`，支持 `transfer()` 等消费者接手 |

### 关键设计深挖：为什么 `LinkedBlockingQueue` 的双锁分离能提升吞吐？
在 `ArrayBlockingQueue` 中，生产者和消费者共用同一把 `lock`，哪怕队列里已经有 500 个元素（头尾毫无交集），消费也必须等生产放锁。
`LinkedBlockingQueue` 利用单向链表“只改 `last` 尾指针入队、只改 `head` 头指针出队”的天然隔离性：
- 生产者只抢 **`putLock`**，消费者只抢 **`takeLock`**，两者在非空非满时**100% 并发执行**；
- 唯一共享的队列长度用 **`AtomicInteger count`** 维护，并在入队/出队跨越边界（如从 `0 → 1` 或从 `capacity → capacity - 1`）时执行**级联唤醒（Cascade Signal）**，把抢另一把锁的频次压到最低。

---

## CopyOnWriteArrayList：写时复制的读写隔离取舍

面对**“读占 99.9%、极偶尔修改”**的白名单、路由表、事件监听器列表等场景，如果连遍历都要加锁，并发读性能会被严重拖累。**`CopyOnWriteArrayList`**（COW）借鉴了操作系统的**写时复制（Copy-On-Write）**思想：
- **读完全无锁**：内部仅持有一个 **`private transient volatile Object[] array`**，所有 `get()` 与迭代器遍历直接读取当前 `array` 引用，零加锁、零 CAS、极快。
- **写加锁拷贝整份数组**：执行 `add()` / `set()` / `remove()` 时先加独占锁（JDK 8 用 `ReentrantLock`，JDK 11+ 改用 `synchronized`）→ 调用 `Arrays.copyOf()` **完整复制出一份新数组** → 在新数组上完成修改 → 将 `volatile array` 指向新数组 → 释放锁。

### 必须认清的三大硬伤（绝对不能滥用！）
1. **写放大与内存双倍峰值**：如果列表里有 10 万条大对象，哪怕只 `add` 1 个元素都要瞬间拷贝 10 万条引用，内存瞬间翻倍并诱发高频 Young/Full GC；
2. **数据弱一致性**：写线程正在修改新副本但尚未切换引用时，读线程看到的仍是旧快照（迭代器持有创建瞬间的数组快照，**绝不抛 `ConcurrentModificationException`**，也不支持迭代期 `remove()`）；
3. **禁止在循环里逐条 `add()`**：批量写入务必优先调用 **`addAll()`**，只复制一次数组！

---

## ConcurrentLinkedQueue：Michael-Scott 无锁算法与 HOPS 松弛

如果业务不需要“队列空/满时阻塞线程”，只追求极致的多线程非阻塞入队出队吞吐，JUC 提供了基于经典 **Michael-Scott 无锁链表算法** 的 **`ConcurrentLinkedQueue`**：

1. **纯 CAS 无锁推进**：入队 `offer()` 和出队 `poll()` 没有任何锁，全靠循环 CAS 修改节点的 `next` 指针与哨兵节点状态。
2. **HOPS（松弛阀值 = 2）黑科技**：
   - 直觉上每次入队都要先 CAS 挂上 `tail.next = newNode`，再 CAS 把 `tail` 往后挪一位——这意味着每次入队要付出 **2 次昂贵的 CAS**！
   - Doug Lea 允许 **`tail` 指针落后于真正的尾节点最多 1 步（`HOPS` 延迟更新）**：偶数次入队只把新节点 CAS 挂到末尾、不改 `tail`；奇数次入队时才顺带一次 CAS 把 `tail` 推进两步（`head` 同理）。
   - **直接收益**：将 `volatile` 写与 CAS 次数砍半，大幅减少多核缓存行争用！
3. **两大工程坑点**：
   - **`size()` 不是 $O(1)$ 而是 $O(N)$ 全链表遍历！** 千万不要在 `while (queue.size() > 0)` 这种热循环里调用 `size()`，判断判空必须用 **`!queue.isEmpty()`**（$O(1)$）；
   - **无界队列**：若消费速率长期低于生产速率会直接堆积直至堆内存 OOM，必须在外层配合 [[204-JUC 线程协作工具全景（CountDownLatch、CyclicBarrier、Semaphore、Phaser）#Semaphore：基于 AQS 许可证的并发度限流器|`Semaphore`]] 或计数器做限流保护。

---

## 常见面试追问与坑点

1. **同样是单线程消费 + 多线程生产，为什么很多高性能网络框架（如日志异步队列、事件循环）不用 `LinkedBlockingQueue` 而倾向于无锁数组环形队列（Disruptor / MpscQueue）？**
   - `LinkedBlockingQueue` 虽然双锁分离，但高并发下依然存在锁争用、每个元素都要 `new Node` 引发 GC 压力、链表节点在堆中离散分布导致 CPU 缓存局部性差；而环形数组（RingBuffer）内存连续预分配（零 GC）+ 缓存行填充消除伪共享 + 纯 CAS 推进，吞吐可高出一个数量级。
2. **`ArrayBlockingQueue` 和 `LinkedBlockingQueue` 在创建线程池时分别有什么注意要点？**
   - 使用 `LinkedBlockingQueue` **必须显式指定有界容量**（默认 `Integer.MAX_VALUE` 相当于无界队列，不仅会撑爆内存，还会让 [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#七大核心参数与 execute() 四级任务流转|`maximumPoolSize` 彻底失效]]）；`ArrayBlockingQueue` 构造时强制要求传容量且内存预分配，更不容易踩无界 OOM 的坑。
