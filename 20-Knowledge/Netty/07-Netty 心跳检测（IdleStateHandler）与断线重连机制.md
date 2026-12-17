---
domain: Netty
module: 高可用与实战调优
status: 已整理
interview: true
---

# Netty 心跳检测（IdleStateHandler）与断线重连机制

## 一句话讲清楚
TCP 本身虽然有 KeepAlive，但默认长达 2 小时且无法感知应用层假死；因此必须在应用层通过 Netty 的 **`IdleStateHandler`** 定时检测读写空闲，配合**心跳包（Ping/Pong）**及时清理假死连接，并在客户端实现**指数退避重连与状态恢复**。

## 核心原理与底层机制

### 1. 为什么不能只依赖 TCP KeepAlive？
- **周期太长**：Linux 默认 `tcp_keepalive_time` 为 7200 秒（2 小时），游戏玩家断网 2 小时才被发现，内存和在线状态早就乱套了。
- **无法感知应用层假死**：TCP KeepAlive 只能证明“对方操作系统内核还活着”，如果对方进程已经死锁或卡死，内核依然会回复 ACK，应用层根本无法察觉。

### 2. IdleStateHandler 底层原理
`IdleStateHandler` 继承自 `ChannelDuplexHandler`，内部利用 `EventLoop` 的定时任务（`schedule`）来检测三种空闲状态：
- **`readerIdleTime`（读空闲）**：超过指定时间没有收到对方任何数据。**服务端最常用**——如果连续 N 次读空闲（或未收到心跳），说明客户端可能已经断网或假死，服务端主动 `ctx.close()` 释放连接与玩家会话。
- **`writerIdleTime`（写空闲）**：超过指定时间没有向对方发送数据。**客户端最常用**——如果一段时间内没有业务消息发给服务端，客户端主动发送一个轻量级 `Ping` 心跳包，防止被服务端误判为超时踢下线。
- **`allIdleTime`（全空闲）**：既没有读也没有写。
- **触发机制**：一旦超时，`IdleStateHandler` 会触发 `userEventTriggered(ctx, IdleStateEvent)`，下游的自定义 `HeartbeatHandler` 只需重写该方法即可处理心跳或断连。

### 3. 游戏客户端断线重连与状态恢复
- **指数退避策略**：客户端检测到 `channelInactive`（断线）后，不能 `while(true)` 死循环重连（会打爆网关），应采用指数退避（如 1s → 2s → 4s → 8s，加上随机抖动 Jitter）。
- **重连后的状态恢复**：TCP 重连本质上是一个全新的 `Channel`，必须重新走一遍**鉴权/Token 校验**，并带上**断线前最后收到的消息序号（SeqId）**，由服务端补发断线期间错过的关键状态包（如房间同步帧、结算消息）。

## 关键设计取舍与对比

| 机制 | 检测层级 | 默认灵敏度 | 适用场景 |
| :--- | :--- | :--- | :--- |
| **TCP KeepAlive** | 传输层（内核） | 极低（默认 2 小时） | 仅作底层网络保活兜底 |
| **`IdleStateHandler` + 应用层心跳** | 应用层（Netty） | 秒级可配（如 10s~30s） | **游戏长连接、IM、RPC 框架标配** |

- **为什么建议“客户端发 Ping，服务端只做读空闲检测”？**
  服务端往往连接着上万甚至数十万个客户端。如果由服务端定时给所有客户端群发心跳，会产生巨大的无效网络发包和 CPU 定时器开销；让**客户端在写空闲时主动发 Ping**，服务端只需被动检查 `readerIdleTime`（读空闲），可以极大降低网关压力。

## 常见面试追问与坑点
- **追问 1：为什么在 `IdleStateHandler` 之前，通常要确保业务消息也会刷新空闲时间？**
  - `IdleStateHandler` 只要在 `channelRead()` 或 `write()` 时有数据流动，就会自动重置对应的计时器。因此**有正常业务数据包收发时，不需要额外发心跳**，只有真正“写空闲”时才发，进一步节省流量。
- **追问 2：服务端收到 `IdleStateEvent.READER_IDLE` 就直接踢人吗？**
  - 在手游弱网环境下，偶尔一次丢包很正常。通常的做法是设置一个**容错计数器**（例如 `readerIdleTime = 15s`，连续触发 3 次即 45s 都没收到任何包才 `close()`），收到任何包时清零计数器。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[08-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer]]
