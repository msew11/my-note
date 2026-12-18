---
domain: Netty
module: 核心架构与线程模型
status: 已整理
interview: true
---

# Channel、Pipeline 与 ChannelHandler 责任链机制

## 一句话讲清楚
`Channel` 是网络连接的抽象，`ChannelPipeline` 是挂载在 `Channel` 上的**双向链表责任链**，`ChannelHandler` 则是链上的具体处理节点，分别负责拦截并处理**入站（Inbound）**和**出站（Outbound）**网络事件。

## 核心原理与底层机制

### 1. Inbound 与 Outbound 事件传播
`ChannelPipeline` 内部维护着一个由 `ChannelHandlerContext` 组成的双向链表，头节点固定为 `HeadContext`，尾节点固定为 `TailContext`：
- **Inbound（入站）事件**：数据从底层 Socket 读入应用层（如 `channelActive`、`channelRead`、`exceptionCaught`）。
  - 传播方向：**`HeadContext` → 业务 InboundHandler → `TailContext`**。
  - `TailContext` 会自动释放未被消费的 `ByteBuf`（防止内存泄漏），并打印未捕获的异常日志。
- **Outbound（出站）事件**：应用层向底层 Socket 写出数据（如 `write`、`flush`、`close`）。
  - 传播方向：**调用点 → 业务 OutboundHandler → `HeadContext`**。
  - `HeadContext` 最终调用底层的 `Unsafe` 将数据写入操作系统 Socket 缓冲区。

### 2. `ctx.writeAndFlush()` vs `channel.writeAndFlush()`
- **`channel.writeAndFlush(msg)`**：事件从 **`TailContext`** 开始，沿着整个 Pipeline 从后往前经过所有 OutboundHandler。
- **`ctx.writeAndFlush(msg)`**：事件从**当前 Handler 所在的 `ChannelHandlerContext`** 开始往前传播，会跳过排在它后面的 OutboundHandler。在确认不需要经过后续出站编码器时，性能更优；但若写错了位置，会导致消息绕过编码器直接发出去。

### 3. `@Sharable` 与 Handler 线程安全
- 默认情况下，每次有新连接接入，`ChannelInitializer.initChannel()` 都会为该连接 `new` 一套新的 `ChannelHandler` 实例，因此 Handler 内部可以安全地保存连接级别的成员变量（如半包状态）。
- 如果希望多个连接共享同一个无状态 Handler 实例（减少对象创建与 GC 压力），必须加上 `@Sharable` 注解，且内部不能有未加同步控制的共享可变状态。

## 关键设计取舍与对比

| 方式 | 优点 | 缺点与适用场景 |
| :--- | :--- | :--- |
| **`ctx.channel().writeAndFlush()`** | 语义明确，必经所有 OutboundHandler | 路径较长；适合在 InboundHandler 末尾统一回包 |
| **`ctx.writeAndFlush()`** | 路径短，跳过后续无关 Handler | 必须清楚自己在链中的位置；适合在编码器之后或确定无需编码时调用 |

- **为什么 Netty 要把 `ChannelHandler` 和 `ChannelHandlerContext` 拆开？**
  `ChannelHandler` 是纯业务逻辑/编解码逻辑的载体，它可以被 `@Sharable` 复用到多个 `Channel` 上；而 `ChannelHandlerContext` 则保存了该 Handler 在**某一条特定 Pipeline** 中的上下文（前驱、后继指针、所属 Channel/EventLoop）。这种分离让逻辑复用与链式状态彻底解耦。

## 工程实战

### 游戏网关 Pipeline 分层编排与“Netty + 会话 Actor”桥接

#### 1. Pipeline 四段式编排（为什么必须按这个顺序？）
1. **HTTP / WebSocket 握手与二进制转换层**：
   - `HttpServerCodec` → `HttpObjectAggregator`：把 TCP 字节流解析成完整的 HTTP 握手请求（`FullHttpRequest`），方便在升级成 WebSocket 前读取代理头里的真实客户端 IP 并存入 `Channel.attr`。
   - `WebSocketServerProtocolHandler`：接管 WebSocket 握手升级与 Ping/Pong/Close 控制帧；握手成功后会向 Pipeline 发射 `HandshakeComplete` 用户事件。
   - `WebSocketToBinaryDecoder` / `BinaryToWebSocketEncoder`：把入站的 `BinaryWebSocketFrame` 剥成纯 `ByteBuf` 交给下游，出站时再把 `ByteBuf` 重新封成 WebSocket 二进制帧。
2. **心跳保活层**：
   - `IdleStateHandler` + `HeartBeatHandler`：放在协议解码前，只要连接在规定时间内无读写事件，立刻触发 `IdleStateEvent` 清理僵尸连接，不让无效连接继续占用网关资源。
3. **协议安全与序列化层**：
   - **入站（Head → Tail）**：`CrcDecoder`（先验校验码，非法包直接丢弃断连）→ `CryptoDecoder`（解密）→ `ProtobufDecoder`（反序列化为强类型业务协议对象）。
   - **出站（Tail → Head，注意 `addLast` 挂载顺序与执行顺序相反）**：从链尾发起写出后，先经过 `ProtobufEncoder`（将协议对象编码为 `ByteBuf`）→ 再向前传给 `CrcEncoder`（追加校验码；若为预编码广播包则跳过编码直接走零拷贝视图透传）→ 最后交给 `BinaryToWebSocketEncoder` 封成 WebSocket 帧写出。
   - *注意*：若某个 Handler 内部存有连接级状态则每次 `initChannel()` 新建实例，无状态 Handler 才可标 `@Sharable` 复用。
4. **唯一业务入口（`@Sharable` 单例）**：
   - 链尾只挂 1 个标注了 `@Sharable` 的全局无状态业务转发 Handler，避免成千上万条连接重复创建业务路由对象，节省内存与 GC 开销。

#### 2. Netty 与后端会话 Actor 的桥接编排（I/O 与业务彻底解耦）
1. **`channelActive`（TCP 建连阶段）**：检查服务端是否处于维护态（维护中直接断连），记录对端基础 IP 到 `Channel.attr`。
2. **`userEventTriggered`（`HandshakeComplete` 阶段）**：**等到 WebSocket 握手真正完成**后再创建专属的后端会话 Actor，并通过 `AttributeKey` 把 `ActorRef`、客户端 IP、会话密钥绑定到 `Channel` 上（避免恶意的未完成握手连接白白创建大量 Actor）。
3. **`channelRead0`（收包阶段）**：Netty `EventLoop` I/O 线程拿到解码后的协议对象后，**绝不在 I/O 线程执行任何重业务逻辑或阻塞调用**，而是直接通过 `sessionActor.tell(msg)` 扔进会话 Actor 邮箱后立刻返回，让 `EventLoop` 迅速服务其他连接。
4. **`channelInactive`（断连阶段）**：连接断开时向绑定的会话 Actor 发送离线通知，触发状态保存与资源释放。

## 常见面试追问与坑点
- **追问 1：为什么在 `ChannelInitializer` 里添加 Handler 后，它自己会从 Pipeline 中移除？**
  - `ChannelInitializer` 本质上是一个特殊的 `ChannelInboundHandlerAdapter`。当连接注册完成触发 `channelRegistered` 并执行完 `initChannel()` 后，它会自动调用 `ctx.pipeline().remove(this)` 把自己摘掉，避免后续每次事件都要经过它。
- **追问 2：异常（`exceptionCaught`）在 Pipeline 中是如何传播的？**
  - 无论异常发生在 Inbound 还是 Outbound，Netty 默认都是**按 Inbound 方向（从当前节点向 `TailContext`）**传播 `exceptionCaught`。如果前面所有节点都不处理，最终会由 `TailContext` 兜底打印警告日志。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[02-Netty Reactor 线程模型（EventLoopGroup 与单线程无锁化）]]
- [[06-TCP 粘包拆包问题与 Netty 编解码器（Protobuf 实战）]]
