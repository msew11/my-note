---
domain: Java并发
module: 线程池、异步编排与虚拟线程
status: 已整理
interview: true
---

# 403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑

JDK 21（JEP 444）正式落地的**虚拟线程（Virtual Thread，源自 Project Loom）**，是近十年 Java 并发模型最大的一次范式跃迁。它没有推翻 Java 熟悉的 `Thread` API，而是直接把线程从昂贵的操作系统内核解放到了 JVM 用户态，让开发者可以**用最直观的同步阻塞写法（Thread-per-Request），跑出媲美异步响应式框架的百万级并发吞吐**。

---

## 为什么需要虚拟线程：平台线程瓶颈 vs 响应式编程心智

在虚拟线程诞生之前，高并发服务端一直被困在一道二选一的死局里：
1. **传统平台线程（1:1 OS 映射）撞上内存与切换墙**：每个请求独占一条平台线程（默认 ~1 MB 栈），当下游 DB/RPC 耗时 50 ms 时，线程 99% 的时间都在发呆等 IO，却死死占着内核线程与栈内存；单机开到几千条线程就会因为上下文切换和内存耗尽触顶（利特尔法则 $L = \lambda W$ 决定了高延迟下必须靠高并发度换吞吐）。
2. **异步回调 / 响应式编程（Reactive）撕裂工程体验**：为了用少量线程扛住海量 IO，业界转向 `CompletableFuture`、Netty 回调链或 Reactor/WebFlux。性能确实上去了，但代价惨痛——**代码逻辑被切碎成嵌套回调、异常堆栈完全丢失调用上下文、单步 Debug 极度痛苦、且整条链路上的所有驱动（JDBC/Redis/HTTP）都必须彻底重写为非阻塞版**。

**虚拟线程的破局思路**：回归“一个请求一个线程”的极简同步心智，但让**线程本身变得像普通 Java 对象一样廉价**（初始仅几百字节，动态伸缩，单机轻松创建上百万条）！

> [!NOTE] 趣味冷知识：为什么叫 Project Loom（织布机）？
> 在英文里，**Thread** 既有“线程”之意，本义就是织布用的“纱线”；**Fiber**（纤程，早期提案名）指纤维；而 **Loom** 是把无数根细小纱线编织成布匹的**织布机**。项目发起人 Ron Pressler 用这个绝妙的双关寓意 JVM 作为织布机，把成千上万条轻量虚拟线程高效地编织调度在少量物理 CPU 核上。

---

## M:N 调度核心：Continuation 栈帧卸载与 Carrier Thread

![[403-虚拟线程Continuation挂载卸载与Pinning阻塞对比图.excalidraw.md]]

虚拟线程采用 **M:N 用户态协作调度模型**（$M$ 条虚拟线程动态复用到 $N$ 条平台载体线程上），背后的两大核心组件是 **Carrier Thread（载体线程池）** 与 **`Continuation`（续体）**：

1. **Carrier Thread 载体池**：JVM 内部维护一个专门的 **FIFO 模式 `ForkJoinPool`**（默认并行度等于 CPU 核心数），里面的每一条平台线程称为 **Carrier Thread**。
2. **挂载（Mount）执行**：调度器从队列取出一条就绪的 `VirtualThread`，将其绑定的 `Continuation` 挂载到一条空闲的 Carrier Thread 上正常执行 Java 字节码。
3. **遇阻塞自动卸载（Unmount）**：
   - JDK 团队已经把标准库里几乎所有阻塞点（`Socket`、`ServerSocket`、NIO、[[101-Java 线程生命周期、OS 映射与中断协作机制#LockSupport.park/unpark 的“许可证”模型|`LockSupport.park()`]]、[[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#CLH 变体双向同步队列的入队、阻塞与唤醒|AQS 锁等待]]、`BlockingQueue`、`Thread.sleep()`）全部做了**虚拟线程感知改造**；
   - 当虚拟线程执行同步 `socket.read()` 发现数据还没到时，**并不会阻塞底层的 OS 载体线程！** JVM 会调用 `Continuation.yield()`，把该虚拟线程此刻的调用栈帧拷贝保存为一个位于 **JVM 堆内存中的 `StackChunk` 对象**，随即立刻解绑卸载（Unmount），把网络 FD 注册到底层 Poller（Linux `epoll` / macOS `kqueue`），并瞬间把这条 Carrier Thread 让给下一条就绪的虚拟线程继续满负荷跑 CPU！
4. **就绪重挂（Remount）**：当网卡数据到达、`epoll` 通知 Poller 线程后，Poller 调用 `LockSupport.unpark(vt)` 把该虚拟线程重新投递回 `ForkJoinPool` 队列；等某条 Carrier Thread（不一定是原来的那条！）空闲时，再把堆上的 `StackChunk` 恢复回栈上继续接着刚才那行代码往下跑——整个切换全程在用户态完成，**零内核上下文切换开销**！

---

## JDK 21 的 Pinning（钉住）陷阱与 JDK 24 演进

在 **JDK 21** 刚发布虚拟线程时，存在一个面试和线上踩坑率最高的致命限制——**Pinning（载体线程钉住）**（见上方架构图右侧）：

- **触发条件**：当虚拟线程在以下两种场景下执行了阻塞操作（如查数据库、调远程 HTTP、调用 `Object.wait()`）：
  1. **正处于 `synchronized` 代码块或同步方法内部**（原因：JDK 21 中 `ObjectMonitor` 锁的持有者记录在底层 OS 平台线程上，且栈上存在原生帧，JVM 无法安全把栈帧卸载到堆上）；
  2. **正处于 JNI 本地方法（Native Method）或 Foreign Function 调用栈中**。
- **后果**：虚拟线程会被死死**钉住（Pinned）**在当前 Carrier Thread 上无法卸载，直到阻塞结束！如果几百条虚拟线程同时在 `synchronized` 里做慢 IO，瞬间把仅有的几条 Carrier Thread 全部占满卡死，高并发优势荡然无存（尽管 JVM 会通过 `ForkJoinPool` 临时补偿扩展载体线程至最大 `jdk.virtualThreadScheduler.maxPoolSize=256`，但仍严重退化）。
- **治理方案与最新演进**：
  1. **JDK 21 工程改造**：将包住耗时 IO 操作的 `synchronized` 替换为 **`ReentrantLock`**（AQS 底层基于 `LockSupport.park()`，天然完美支持卸载！）；只在纯内存极短临界区（纳秒/微秒级，无任何 IO）保留 `synchronized`；
  2. **线上诊断参数**：启动时开启 **`-Djdk.tracePinnedThreads=full`**（或用 JFR 抓取 `jdk.VirtualThreadPinned` 事件），第一时间打印触发 Pinning 的精确堆栈；
  3. **JDK 24 彻底破局（JEP 491: Synchronize Virtual Threads without Pinning）**：JDK 24 重构了 HotSpot 的 `ObjectMonitor` 归属模型，让锁直接绑定到虚拟线程实体而非载体平台线程，**彻底消除了 `synchronized` 引发的 Pinning 问题**（仅剩 JNI 本地调用仍会 Pinning）。

---

## 虚拟线程生产反模式：别池化、慎用 ThreadLocal、区分计算与 IO

虚拟线程不是无脑替换线程池的银弹，用错反而会把系统拉垮，必须牢记四条反模式红线：

| 反模式 / 误区 | 为什么错？ | 正确工程做法 |
| :--- | :--- | :--- |
| **1. 把虚拟线程放进固定线程池复用** | 虚拟线程本身就廉价到“用完即扔”，池化毫无收益，反而限制并发度或引发 `ThreadLocal` 串号 | 每次任务直接新建虚拟线程：`Executors.newVirtualThreadPerTaskExecutor()`；如需限制下游 DB 并发度，改用 [[204-JUC 线程协作工具全景（CountDownLatch、CyclicBarrier、Semaphore、Phaser）#Semaphore：基于 AQS 许可证的并发度限流器|`Semaphore`]] 限流！ |
| **2. 在虚拟线程里用 `ThreadLocal` 缓存重对象** | 过去 200 条平台线程各缓一个 1 MB 对象只占 200 MB；换成 10 万条虚拟线程就会瞬间复制出 **100 GB** 直接 OOM | 仅传轻量上下文并改用不可变、零拷贝共享的 [[303-ThreadLocal 底层原理、内存泄漏根因与跨线程上下文传递#跨线程上下文传递：从 InheritableThreadLocal、TTL 到 ScopedValue|`ScopedValue`]]，重资源走全局池化 |
| **3. 用虚拟线程加速 CPU 密集型计算** | 虚拟线程只能省下“等 IO 时的空占成本”，**无法凭空变出更多 CPU 核心**；纯计算任务没有 `yield` 挂载点，还会平白多出一层调度与堆栈拷贝开销 | 纯 CPU 密集计算继续使用核心数规模的平台线程池或 [[402-ForkJoinPool 工作窃取、CompletableFuture 异步编排与定时调度#ForkJoinPool 分治与 Work-Stealing 双端队列|`ForkJoinPool`]] |
| **4. 把虚拟线程设成非守护线程防主进程退出** | 虚拟线程**永远强制为守护线程（`isDaemon() == true`）**，且优先级固定为 `NORM_PRIORITY` 不可更改 | 必须通过 `join()`、结构化并发（`StructuredTaskScope`）或业务主线程显式等待任务结束 |

---

## 常见面试追问与坑点

1. **用了虚拟线程，是不是单次数据库查询的延迟（Latency）就会变快？**
   - **不会！** 虚拟线程提升的是系统的**吞吐量（Throughput）与高并发连接承载力**，它并不会让单次 SQL 执行或网络 RTT 变快；它的价值在于当并发请求数飙升到数万时，系统不会因为线程池打满排队或 OS 线程切换雪崩导致尾延迟（P99）失控。
2. **虚拟线程底层既然用的是 `ForkJoinPool`，为什么还要强调“别用虚拟线程跑重 CPU 任务”？**
   - 因为虚拟线程属于**协作式调度**而非抢占式调度（仅在阻塞点自动 `yield`），如果一条虚拟线程跑长达几秒的纯 CPU 死算循环，它会一直霸占着那条 Carrier Thread 不放，导致同载体池里排队等待 IO 唤醒的其他成千上万条虚拟线程集体饥饿卡顿。
