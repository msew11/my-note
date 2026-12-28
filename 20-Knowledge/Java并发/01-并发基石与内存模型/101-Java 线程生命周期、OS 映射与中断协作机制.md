---
domain: Java并发
module: 并发基石与内存模型
status: 已整理
interview: true
---

# 101-Java 线程生命周期、OS 映射与中断协作机制

所有 Java 并发问题都始于一个基本事实：**传统 Java 线程（平台线程）不是 JVM 凭空变出来的轻量对象，而是直接映射到操作系统内核线程的昂贵调度实体**。只有把线程的 OS 映射代价、六大生命周期状态和协作式中断机制摸清，后面理解锁阻塞、线程池复用到虚拟线程演进才会顺理成章。

---

## Java 线程的本质：OS 1:1 内核映射

现代 HotSpot JVM 在 Linux（NPTL `pthread`）和 Windows 上均采用 **1:1 线程模型**：每 `new Thread().start()` 启动一条平台线程，JVM 都会通过本地方法 `start0()` 向操作系统申请一条真正的内核线程（Kernel-Level Thread，KLT）。

| 维度 | 进程（Process） | 平台线程（Platform Thread） | 说明与代价 |
| :--- | :--- | :--- | :--- |
| **核心定位** | 操作系统资源分配最小单位 | CPU 调度与执行的最小单位 | 同一进程内线程共享堆与方法区，各自独占线程栈与程序计数器 |
| **内存开销** | 独立虚拟地址空间与页表 | 默认线程栈约 **1 MB**（`-Xss`） | 单机无限制 `new Thread()` 极易触发 `unable to create native thread` OOM |
| **切换开销** | 切换页表、刷新 TLB、污染 Cache | 陷入内核态保存/恢复寄存器与栈指针 | 线程数远超 CPU 核数时，上下文切换会吞噬大量有效算力 |

正是因为 **1:1 映射导致创建重、内存贵、切换慢**，生产环境才严禁裸建线程，必须依赖 [[401-ThreadPoolExecutor 核心参数、执行流转与动态调优实战#七大核心参数与 execute() 四级任务流转|线程池]] 复用，或在百万阻塞 IO 场景升级到 [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑#M:N 调度核心：Continuation 栈帧卸载与 Carrier Thread|M:N 虚拟线程]]。

---

## Thread.State 六大状态与转换路径

很多初学者容易把“操作系统线程五态（新建、就绪、运行、阻塞、终止）”和 Java `Thread.State` 枚举混为一谈。实际上，**JVM 把操作系统层面“就绪（Ready）”与“运行中（Running）”以及“等待 OS 阻塞 IO（如 `socket.read()`）”全部合并为了 `RUNNABLE`**，因为站在 JVM 视角它并不关心 OS 调度器此刻有没有把时间片分给这条线程。

![[101-Java线程六态转换与中断协作流转图.excalidraw.md]]

| `Thread.State` | 触发条件与核心含义 | 线上 `jstack` 排查要点 |
| :--- | :--- | :--- |
| **`NEW`** | 已创建 `Thread` 对象，尚未调用 `start()` | 调用两次 `start()` 会抛出 `IllegalThreadStateException` |
| **`RUNNABLE`** | 已就绪或在 CPU 上执行，**或正阻塞在 OS 网络/磁盘 IO** | `jstack` 显示 `RUNNABLE` 不代表一定在吃 CPU，需结合 `top -Hp` 区分真计算还是等 IO |
| **`BLOCKED`** | **仅用于竞争 `synchronized` Monitor 入口锁失败** | 大量线程 `BLOCKED` 在同一把锁上，说明存在严重锁竞争或 [[501-并发常见故障排查实战（死锁、活锁、CPU 飙高、线程饥饿与泄漏）#死锁与活锁：定位特征与破局手段|死锁]] |
| **`WAITING`** | 无超时主动让出 CPU：`Object.wait()`、`Thread.join()`、`LockSupport.park()` | **注意**：`ReentrantLock.lock()` 抢不到锁进入的是 **`WAITING`** 而非 `BLOCKED`（因为 AQS 底层调用 `park()`） |
| **`TIMED_WAITING`** | 带超时挂起：`Thread.sleep(t)`、`wait(t)`、`join(t)`、`parkNanos(t)` | `sleep()` **不释放**已持有的锁；`wait()` **立即释放** Monitor 锁并进入 `_WaitSet` |
| **`TERMINATED`** | `run()` 正常返回或抛出未捕获异常 | 线程死亡后不可再次 `start()` |

### 高频易错区分：`wait()` vs `sleep()` 与 `yield()`
- **锁释放差异**：`Object.wait()` 必须在 `synchronized` 同步块内调用，调用后**立刻释放当前对象锁**（否则其他线程永远进不来调用 `notify()`）；`Thread.sleep()` 只是暂停当前线程执行，**绝不释放任何锁**。
- **为什么 `wait()` 必须写在 `while` 循环而非 `if` 中？**
  - 一是存在**虚假唤醒（Spurious Wakeup）**（OS 底层条件变量可能在没有 `notify` 的情况下唤醒线程）；二是 `notifyAll()` 唤醒多个线程后，条件可能已被先抢到锁的线程消耗掉。用 `while (!condition)` 醒来后再次校验条件才能保证正确性。
- **`yield()` 的局限**：仅仅是给操作系统调度器一个“我愿意让出当前时间片”的提示，调度器完全可以忽略它，**绝不能用于保证并发正确性**。

---

## 中断协作机制：为什么 interrupt() 不强杀线程

早期 JDK 曾提供 `Thread.stop()`、`suspend()` 和 `resume()`，但早已全部废弃：
- `stop()` 会直接强行终止线程并**立刻释放它持有的所有 Monitor 锁**，把共享对象留在改到一半的损坏状态；
- `suspend()` 挂起线程却**不释放锁**，如果唤醒它的线程恰好也要抢这把锁，就会立刻酿成死锁。

因此 Java 确立了**协作式中断（Cooperative Interruption）**哲学——没有任何外部代码可以粗暴杀死一条线程，只能给它发一个“请尽快安全收尾”的信号，由目标线程自己决定何时响应：

1. **运行态收到 `t.interrupt()`**：仅仅把线程内部的中断标志位设为 `true`，线程继续正常运行，需要业务代码主动通过 `Thread.currentThread().isInterrupted()` 检查并退出。
2. **阻塞态（`sleep` / `wait` / `join`）收到 `t.interrupt()`**：JVM 会立即唤醒线程、**将中断标志位复位清除为 `false`**，并抛出 `InterruptedException`。
3. **三个极易混淆的方法**：
   - `t.interrupt()`：置位目标线程中断标志（发信号）；
   - `t.isInterrupted()`：实例方法，**只读**中断标志，**不清除**；
   - `Thread.interrupted()`：静态方法，读取当前线程中断标志，并**顺手清空为 `false`**。

> [!WARNING] 工程红线：严禁吞掉 `InterruptedException`
> 在 `catch (InterruptedException e)` 里只写一句 `log.error(...)` 就什么都不做，等于把上游发出的停机/取消信号彻底吞没！正确做法只有两种：要么直接把 `InterruptedException` 继续向上抛出，要么在 `catch` 块里执行 **`Thread.currentThread().interrupt()` 重新恢复中断标志位**，让外层框架（如线程池关闭流程）能够感知。

---

## LockSupport.park/unpark 的“许可证”模型

`Object.wait/notify` 有两个明显的工程痛点：必须先持有 `synchronized` 锁，且 **`notify()` 如果先于 `wait()` 执行，唤醒信号就会永久丢失**，导致后到的线程死等。

为此 JUC 底层（[[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#CLH 变体双向同步队列的入队、阻塞与唤醒|AQS 阻塞唤醒]] 与 [[403-虚拟线程（Virtual Thread）底层原理、Continuation 挂载与 Pinning 避坑#M:N 调度核心：Continuation 栈帧卸载与 Carrier Thread|虚拟线程挂载]]）统一采用 **`LockSupport.park()` / `unpark(thread)`**，它基于每个线程内置的一枚二元**许可证（Permit，上限为 1，不可累加）**：
- `unpark(t)`：给线程 `t` 发放 1 张许可证（已有则维持为 1）；若 `t` 正阻塞在 `park()` 上则立刻唤醒。
- `park()`：如果当前线程已有许可证，直接消耗掉并**立即返回不阻塞**；否则挂起进入 `WAITING` 状态。
- **核心优势**：
  1. **不依赖 `synchronized` 锁**，精准指定要唤醒的某一条 `Thread`（而 `notify()` 只能随机挑一条）；
  2. **不怕“先唤醒后阻塞”的时序反转**（先 `unpark` 攒下许可证，后 `park` 消费即走）；
  3. **响应中断不抛异常**：阻塞在 `park()` 中的线程收到 `interrupt()` 会直接醒来返回，且**保留中断标志位为 `true`**，由上层逻辑（如 AQS `acquireQueued`）统一决定是响应中断还是继续抢锁。

---

## 常见面试追问与坑点

1. **调用 `run()` 和调用 `start()` 有什么区别？**
   - `start()` 会向 OS 申请创建新内核线程并异步执行 `run()`；直接调用 `run()` 只是当前线程里的一次普通方法同步调用，根本不会开启新线程。
2. **守护线程（Daemon Thread）的 `finally` 块一定会执行吗？**
   - **不一定**。当 JVM 中所有非守护线程（用户线程）全部结束时，JVM 会直接退出，所有仍在运行的守护线程会被立刻强制终止，其 `finally` 块不会保证执行。因此绝对不要把文件刷盘、事务提交、资源落库等必须收尾的逻辑放进守护线程。
3. **为什么 `ReentrantLock` 竞争锁失败的线程在 `jstack` 里显示 `WAITING (parking)` 而不是 `BLOCKED`？**
   - 因为 `BLOCKED` 是 JVM 专为 `synchronized` 管程（`ObjectMonitor`）保留的状态；而 `ReentrantLock` 属于 Java 层面的 [[202-AQS 抽象队列同步器底层原理（state、CLH 队列与 Condition）#CLH 变体双向同步队列的入队、阻塞与唤醒|AQS]] 实现，抢锁失败时通过 `LockSupport.park()` 挂起，对应的线程状态必然是 `WAITING`（超时版本对应 `TIMED_WAITING`）。
