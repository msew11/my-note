---
domain: Java并发
module: 总览
status: 已整理
interview: true
---

# 00-Java并发 知识体系总览

> [!INFO] 学习路线与阅读主线
> 建议按照 **并发基石与内存模型（10x） → 锁机制与 AQS 同步框架（20x） → 并发容器与线程封闭（30x） → 线程池、异步编排与虚拟线程（40x） → 并发工程实战与线上故障排查（50x）** 逐层推进：先从多核 CPU 缓存与硬件原子指令搞懂可见性、有序性与 CAS 无锁化，再沿着 `synchronized` 锁升级与 AQS 队列吃透 JUC 同步器家族，接着深入高并发容器与 `ThreadLocal` 隔离之道，然后掌握线程池、工作窃取与虚拟线程的调度演进，最后沉淀为线上死锁、CPU 飙高与线程池饥饿的排障闭环。

## 全局知识脉络图

![[00-Java并发 知识体系脉络图.excalidraw.md]]

## 跨模块核心因果线（读通这 4 条线就串起了全库）

1. **硬件可见性与无锁原子线**：多核 CPU 引入 L1/L2 私有缓存、写缓冲与指令重排后，多线程读写同一变量天然丧失可见性与有序性，因此 JMM 通过 [[102-JMM 内存模型、Happens-Before 与 volatile 底层原理#Happens-Before 规则：不用背内存屏障的正确性契约|Happens-Before 契约]] 与 `volatile` 内存屏障建立跨核可见性；但纯靠 `volatile` 无法解决复合读改写的原子性，于是借助 CPU `LOCK CMPXCHG` 演化出 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#悲观锁 vs 乐观锁：CAS 的硬件原子指令|CAS 无锁原语]]，并在高竞争热点计数场景进一步通过 `LongAdder` 的 `@Contended` 分段 `Cell[]` 消除缓存行伪共享。
2. **互斥锁升级与 AQS 派生线**：当临界区变复杂、单纯自旋 CAS 会烧干 CPU 时，必须引入阻塞挂起机制——JVM 内置的 [[201-synchronized 底层原理、对象头 Mark Word 与锁升级演进#synchronized 锁升级完整路径（为什么 JDK 15 废弃偏向锁）|synchronized]] 通过对象头 Mark Word 按竞争烈度逐级升级至 `ObjectMonitor`；而 JUC 为了提供可中断、超时、公平性与多条件变量能力，基于 `volatile state + CAS + LockSupport.park` 抽出了 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#AQS 的设计定位：模板方法与 state 状态机|AQS 同步器基座]]，一次性派生出 [[203-ReentrantLock、读写锁与 StampedLock 深度对比与选型#四大锁组件全景对比与选型指南|ReentrantLock、读写锁]] 与 [[204-JUC 线程协作工具全景（CountDownLatch、CyclicBarrier、Semaphore、Phaser）#CountDownLatch：基于 AQS 共享模式的一次性倒计时|CountDownLatch / Semaphore]] 等核心组件。
3. **细粒度并发容器与零共享隔离线**：业务代码不应处处手写粗粒度锁——键值检索通过 [[301-ConcurrentHashMap 演进原理（JDK 7 分段锁到 JDK 8 CAS+synchronized 与协助扩容）#JDK 8 底层架构：CAS 空桶写入 + synchronized 桶头锁|ConcurrentHashMap 桶级锁与协助扩容]] 压榨并发度；生产者消费者解耦通过 [[302-阻塞队列、CopyOnWrite 与无锁队列（BlockingQueue 与 ConcurrentLinkedQueue）#BlockingQueue 家族对比：双锁分离与背压语义|双锁分离阻塞队列]]、写时复制或无锁 CAS 链表按读写比精准选型；而能不共享的状态则用 [[303-ThreadLocal 底层原理、内存泄漏根因与跨线程上下文传递#线程封闭设计：Thread 持有 ThreadLocalMap 的引用方向|ThreadLocal 线程封闭]] 彻底消灭竞争（同时严防线程池复用引发的 Value 内存泄漏）。
4. **线程调度演进与线上稳定性线**：由于传统 Java 线程与 OS 内核线程 [[101-Java 线程生命周期、OS 映射与中断协作机制#Java 线程的本质：OS 1:1 内核映射|1:1 绑定]]、创建与切换昂贵，必须用 [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#七大核心参数与 execute() 四级任务流转|ThreadPoolExecutor]] 池化复用与限流削峰，用 [[402-ForkJoinPool 工作窃取、CompletableFuture 异步编排与定时调度#ForkJoinPool 分治与 Work-Stealing 双端队列|ForkJoinPool + CompletableFuture]] 释放多核与异步编排能力，并在高并发阻塞 IO 场景借助 JDK 21 [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑#M:N 调度核心：Continuation 栈帧卸载与 Carrier Thread|虚拟线程 Continuation 卸载]] 突破百万连接墙；而一旦配置失当（无界队列、父子共用线程池、`commonPool` 阻塞、漏调 `remove()`），就会触发 [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）#线上并发排障工具箱与排查决策树|线上死锁、CPU 100%、线程饥饿与 OOM]]，必须建立标准化排障闭环。

---

## 01-并发基石与内存模型
- [[101-Java 线程生命周期、OS 映射与中断协作机制]]
- [[102-JMM 内存模型、Happens-Before 与 volatile 底层原理]]
- [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加]]

## 02-锁机制与 AQS 同步框架
- [[201-synchronized 底层原理、对象头 Mark Word 与锁升级演进]]
- [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）]]
- [[203-ReentrantLock、读写锁与 StampedLock 深度对比与选型]]
- [[204-JUC 线程协作工具全景（CountDownLatch、CyclicBarrier、Semaphore、Phaser）]]

## 03-并发容器与线程封闭
- [[301-ConcurrentHashMap 演进原理（JDK 7 分段锁到 JDK 8 CAS+synchronized 与协助扩容）]]
- [[302-阻塞队列、CopyOnWrite 与无锁队列（BlockingQueue 与 ConcurrentLinkedQueue）]]
- [[303-ThreadLocal 底层原理、内存泄漏根因与跨线程上下文传递]]

## 04-线程池、异步编排与虚拟线程
- [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战]]
- [[402-ForkJoinPool 工作窃取、CompletableFuture 异步编排与定时调度]]
- [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑]]

## 05-并发工程实战与线上故障排查
- [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）]]
