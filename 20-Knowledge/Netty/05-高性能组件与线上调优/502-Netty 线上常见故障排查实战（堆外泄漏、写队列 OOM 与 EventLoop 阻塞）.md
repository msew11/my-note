---
domain: Netty
module: 高性能组件与线上调优
status: 已整理
interview: true
---

# 502-Netty 线上常见故障排查实战（堆外泄漏、写队列 OOM 与 EventLoop 阻塞）

线上高并发网关一旦出现内存持续上涨、单核 CPU 100% 或全服连接批量超时，通常逃不开四大经典故障：**堆外内存泄漏、慢消费者写队列 OOM、`EventLoop` 线程阻塞、以及底层 `epoll`/fd 异常**。

![[502-Netty线上典型故障排查决策树.excalidraw.md]]

## 1. 堆外内存泄漏（DirectMemory OOM）排查

- **典型症状**：JVM 堆内存（Heap）非常健康、Full GC 正常，但进程 RSS 物理内存持续飙升，最终抛出 `OutOfMemoryError: Direct buffer memory` 或被 OS OOM-Killer 强杀。
- **常见根因**：继承了 `ChannelInboundHandlerAdapter` 却忘记调用 `ReferenceCountUtil.release(msg)`；或者 `ByteBuf` 在异常分支提前 `return` 导致 `refCnt` 未归零。
- **排查三板斧**：
  1. 开启 JDK NMT（Native Memory Tracking）：启动参数加 `-XX:NativeMemoryTracking=summary`，用 `jcmd <pid> VM.native_memory summary` 确认是否是 `Internal`（DirectBuffer）或 `Other` 区域暴涨。
  2. 调高 Netty `ResourceLeakDetector` 级别：临时将 `-Dio.netty.leakDetection.level=ADVANCED`（或压测环境用 `PARANOID`），日志中会直接打印出**泄漏 `ByteBuf` 最近一次被分配和访问的精确代码调用栈**。
  3. 检查自定义编解码器：确保入站终点优先继承 `SimpleChannelInboundHandler`（自动释放），或手动 `try-finally` 释放。

## 2. 写队列积压 OOM 与 `isWritable()` 限流

- **典型症状**：进程内存暴涨，但 `ResourceLeakDetector` 无任何泄漏告警；Heap Dump 显示大量对象被 `ChannelOutboundBuffer` 持有。
- **根因**：遇到弱网/假死客户端（慢消费者），服务端却持续高频推送广播或状态帧，数据全积压在 `ChannelOutboundBuffer` 链表里发不出去。
- **解法**：
  - 配置合理的 [[501-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer 时间轮#3. 高低水位线（`WriteBufferWaterMark`）防写积压 OOM|WriteBufferWaterMark]]（如低水位 `32KB`、高水位 `64KB`）。
  - 在写数据前主动检查 `if (ctx.channel().isWritable())`；一旦变为 `false`，立即丢弃非关键帧（如高频位置同步）或直接踢掉该慢连接，防止拖垮整台网关。

## 3. `EventLoop` 阻塞排查

- **典型症状**：网关吞吐骤降，同一批玩家同时掉线或心跳超时，但其他连接正常。
- **根因**：在 `WorkerGroup` 的 `EventLoop` 线程中执行了同步阻塞操作（如同步查 MySQL/Redis、同步 HTTP 调用、大锁竞争或死循环），导致**绑定在该 `EventLoop` 上的成百上千个连接全部卡死**。
- **定位方法**：对网关进程连续执行 2~3 次 `jstack <pid>`，观察 `nioEventLoopGroup-3-x` 或 `epollEventLoopGroup-3-x` 线程是否长期停留在 `WAITING`、`TIMED_WAITING` 或业务阻塞栈上。

## 4. JDK NIO Epoll 空轮询 100% CPU Bug

- **现象与原理**：早期 Linux 内核与 JDK NIO 中，当连接异常断开（如收到 `RST`）时，`Selector.select()` 可能在没有任何 fd 就绪的情况下直接返回 `0`，导致 `while (true)` 死循环把单核 CPU 打满 100%。
- **Netty 的解法**：在 `NioEventLoop` 中统计连续空轮询次数，一旦超过阈值（默认 `SELECTOR_AUTO_REBUILD_THRESHOLD = 512`），自动新建一个 `Selector`，将旧 `Selector` 上的所有 `Channel` 重新注册过去并关闭旧 `Selector`。

## 5. 高并发连接数与 `TIME_WAIT` / fd 急救速查表

| 线上告警现象 | 首选排查命令 / 指标 | 核心处理方向 |
| :--- | :--- | :--- |
| **`Too many open files`** | `ulimit -n`、`lsof -p <pid> \| wc -l` | 调大系统 `/etc/security/limits.conf` 中的 `nofile` 上限（如 `655350`） |
| **大量 `TIME_WAIT` 占满端口** | `ss -ant \| awk '{print $1}' \| sort \| uniq -c` | 服务端尽量避免主动高频建连/断连（复用连接池）；必要时开启 `tcp_tw_reuse` |
| **全连接队列溢出丢包** | `netstat -s \| grep -i listen` | 调大 `ServerBootstrap` 的 `SO_BACKLOG` 与内核 `net.core.somaxconn` |

## 常见面试追问与坑点

- **追问 1：为什么 `jmap -histo` 看不出堆外内存泄漏？**
  - 因为 `jmap` 统计的是 JVM 堆内对象，而 `DirectByteBuf` 的底层字节数组分配在堆外（Off-Heap）。堆内只能看到一个很小的 `DirectByteBuffer` 壳对象，真正的大内存需要靠 `jcmd VM.native_memory` 和 `ResourceLeakDetector` 定位。
- **追问 2：如何优雅地关闭 Netty 服务端，避免正在处理的请求丢失？**
  - 调用 `bossGroup.shutdownGracefully()` 和 `workerGroup.shutdownGracefully()`。Netty 会先停止接收新连接，等待一个静默期（`quietPeriod`）确认没有新任务提交，并在超时时间（`timeout`）内把已入队的出站数据刷盘后再销毁线程。
