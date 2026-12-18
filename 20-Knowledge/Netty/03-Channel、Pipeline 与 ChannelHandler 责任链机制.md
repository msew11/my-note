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

### 1. 网关 Pipeline 四段式编排（代码 + 传播方向）
```kotlin
override fun initChannel(ch: SocketChannel) {
    val p = ch.pipeline()

    // ① 握手与帧转换：先解 HTTP 握手并提取真实 IP 存入 Channel.attr，升级后再转二进制 ByteBuf
    p.addLast(HttpServerCodec(), HttpObjectAggregator(65536))
    p.addLast(ProxyIpExtractHandler())
    p.addLast(WebSocketServerProtocolHandler("/ws", null, true))
    p.addLast(WebSocketToBinaryDecoder(), BinaryToWebSocketEncoder())

    // ② 心跳保活：放在业务解码前，空闲超时直接清理死连接
    p.addLast(IdleStateHandler(60, 0, 0), HeartBeatHandler())

    // ③ 协议安全与编解码：
    //    入站 (Head → Tail)：CrcDecoder(验签) → CryptoDecoder(解密) → ProtobufDecoder(反序列化)
    //    出站 (Tail → Head)：ProtobufEncoder(序列化) → CrcEncoder(加签/广播零拷贝透传) → BinaryToWebSocketEncoder
    p.addLast("crcDecoder", CrcDecoder())
    p.addLast("cryptoDecoder", CryptoDecoder())
    p.addLast("protobufDecoder", ProtobufDecoder())
    p.addLast("crcEncoder", CrcEncoder())
    p.addLast("protobufEncoder", ProtobufEncoder())

    // ④ 唯一无状态业务入口（@Sharable 全局复用同一实例，节省内存）
    p.addLast(sharedGateDispatchHandler)
}
```

### 2. Netty 与后端会话 Actor 的生命周期桥接（I/O 与业务解耦）
```kotlin
@ChannelHandler.Sharable
class GateDispatchHandler : SimpleChannelInboundHandler<ClientPacket>() {
    private val sessionKey = AttributeKey.valueOf<SessionBinding>("session")

    // 1. TCP 建连：若集群处于维护态直接拒连，否则记录客户端 IP
    override fun channelActive(ctx: ChannelHandlerContext) {
        if (!cluster.isRunning()) { ctx.close(); return }
    }

    // 2. WebSocket 握手真正完成后，才创建后端会话 Actor 并绑定到 Channel.attr（防空连接白耗资源）
    override fun userEventTriggered(ctx: ChannelHandlerContext, evt: Any) {
        if (evt is WebSocketServerProtocolHandler.HandshakeComplete) {
            val sessionActor = actorSystem.actorOf(SessionActor.props(ctx))
            ctx.channel().attr(sessionKey).set(SessionBinding(sessionActor))
        }
        super.userEventTriggered(ctx, evt)
    }

    // 3. 收包转发：Netty I/O 线程不执行任何重业务逻辑，直接 tell 给会话 Actor 后立刻释放线程
    override fun channelRead0(ctx: ChannelHandlerContext, msg: ClientPacket) {
        ctx.channel().attr(sessionKey).get()?.actor?.tell(msg, ActorRef.noSender())
    }

    // 4. 断连清理：通知会话 Actor 保存状态并退出
    override fun channelInactive(ctx: ChannelHandlerContext) {
        ctx.channel().attr(sessionKey).get()?.actor?.tell(ClientDisconnected, ActorRef.noSender())
    }
}
```

## 常见面试追问与坑点
- **追问 1：为什么在 `ChannelInitializer` 里添加 Handler 后，它自己会从 Pipeline 中移除？**
  - `ChannelInitializer` 本质上是一个特殊的 `ChannelInboundHandlerAdapter`。当连接注册完成触发 `channelRegistered` 并执行完 `initChannel()` 后，它会自动调用 `ctx.pipeline().remove(this)` 把自己摘掉，避免后续每次事件都要经过它。
- **追问 2：异常（`exceptionCaught`）在 Pipeline 中是如何传播的？**
  - 无论异常发生在 Inbound 还是 Outbound，Netty 默认都是**按 Inbound 方向（从当前节点向 `TailContext`）**传播 `exceptionCaught`。如果前面所有节点都不处理，最终会由 `TailContext` 兜底打印警告日志。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[02-Netty Reactor 线程模型（EventLoopGroup 与单线程无锁化）]]
- [[06-TCP 粘包拆包问题与 Netty 编解码器（Protobuf 实战）]]
