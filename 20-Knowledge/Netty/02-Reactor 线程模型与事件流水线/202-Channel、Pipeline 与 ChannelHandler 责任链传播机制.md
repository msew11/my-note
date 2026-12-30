---
domain: Netty
module: Reactor 线程模型与事件流水线
---

# 202-Channel、Pipeline 与 ChannelHandler 责任链传播机制

在 [[201-Netty 主从 Reactor 线程模型与 EventLoop 单线程无锁化#3. `NioEventLoop.run()` 事件循环三部曲与 `ioRatio`|EventLoop]] 轮询到 I/O 事件后，数据是如何一步步穿过协议拆包、加解密、反序列化最终到达业务层的？Netty 通过 `Channel`、`ChannelPipeline`、`ChannelHandlerContext` 和 `ChannelHandler` 四个组件构建了一条职责清晰、可自由插拔的**双向责任链**。

## 1. Head/Tail 双向链表与事件传播方向

![[202-Pipeline双向责任链与write传播路径对比图.excalidraw.md]]

`ChannelPipeline` 内部维护着一个由 `ChannelHandlerContext` 节点组成的双向链表，创建时自动固定好头尾两个哨兵节点：
- **`HeadContext`（头节点）**：同时实现了 Inbound 和 Outbound 接口，直接持有底层 `Unsafe` 对象，负责把出站数据真正写入操作系统 Socket 缓冲区。
- **`TailContext`（尾节点）**：实现了 Inbound 接口，作为入站事件的终点，负责**自动释放未被消费的 `ByteBuf`**（防止内存泄漏），并打印未捕获的异常日志。

事件在链表中的传播方向严格区分入站与出站：
- **Inbound（入站）事件**：数据从底层 Socket 读入应用层（如 `channelActive`、`channelRead`、`exceptionCaught`）。
  - 传播方向：**`HeadContext` → 业务 InboundHandler（按 `addLast` 顺序） → `TailContext`**。
- **Outbound（出站）事件**：应用层向底层 Socket 写出数据（如 `write`、`flush`、`close`）。
  - 传播方向：**调用点 → 业务 OutboundHandler（按 `addLast` 逆序） → `HeadContext`**。

## 2. `ctx.writeAndFlush()` vs `channel.writeAndFlush()`

这是 Netty 开发中最容易踩坑的细节之一，两者在传播起点上截然不同：

| 调用方式 | 传播起点 | 优点与风险 |
| :--- | :--- | :--- |
| **`channel.writeAndFlush(msg)`**（或 `ctx.channel().writeAndFlush(msg)`） | **`TailContext`**（链表最末尾） | 必经所有 OutboundHandler，语义最安全；适合在 InboundHandler 末尾统一回包 |
| **`ctx.writeAndFlush(msg)`** | **当前 `ChannelHandlerContext` 所在节点** | 跳过排在它后面的 OutboundHandler，路径更短性能更优；但若写错位置会导致消息绕过编码器直接发出 |

## 3. `ChannelHandler` 与 `ChannelHandlerContext` 解耦及 `@Sharable`

- **为什么要把 `ChannelHandler` 和 `ChannelHandlerContext` 拆开？**
  `ChannelHandler` 是纯编解码或业务逻辑的载体，它可以被复用到多个 `Channel` 上；而 `ChannelHandlerContext` 则保存了该 Handler 在**某一条特定 Pipeline** 中的上下文（前驱/后继指针、所属 `Channel` 与 `EventLoop`）。这种分离让“逻辑复用”与“链式状态”彻底解耦。
- **`@Sharable` 与线程安全**：
  - 默认情况下，每次新连接接入，`ChannelInitializer.initChannel()` 都会为该连接 `new` 一套新的 `ChannelHandler` 实例，因此 Handler 内部可以安全保存连接级成员变量（如半包状态）。
  - 如果希望多个连接共享同一个无状态 Handler 实例（减少对象创建与 GC 压力），必须加上 `@Sharable` 注解，且内部绝不能有未加同步控制的共享可变状态。

## 4. 工程实战：网关 Pipeline 四段式编排与会话桥接

### 1. 网关 Pipeline 四段式编排（代码 + 传播方向）
```kotlin
override fun initChannel(ch: SocketChannel) {
    val p = ch.pipeline()

    // ① 握手与帧转换：先解 HTTP 握手并提取真实 IP 存入 Channel.attr，
    //    协议升级后再转二进制 ByteBuf
    p.addLast(HttpServerCodec(), HttpObjectAggregator(65536))
    p.addLast(ProxyIpExtractHandler())
    p.addLast(WebSocketServerProtocolHandler("/ws", null, true))
    p.addLast(WebSocketToBinaryDecoder(), BinaryToWebSocketEncoder())

    // ② 心跳保活：放在业务解码前，空闲超时直接清理死连接
    p.addLast(IdleStateHandler(60, 0, 0), HeartBeatHandler())

    // ③ 协议安全与编解码：
    //    入站 (Head → Tail)：
    //      CrcDecoder(验签) → CryptoDecoder(解密) → ProtobufDecoder(反序列化)
    //    出站 (Tail → Head)：
    //      ProtobufEncoder → CrcEncoder(加签/广播零拷贝) → BinaryToWebSocketEncoder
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
        if (!cluster.isRunning()) {
            ctx.close()
            return
        }
    }

    // 2. WebSocket 握手真正完成后，才创建后端会话 Actor 并绑定到 Channel.attr
    //    （防空连接白耗资源）
    override fun userEventTriggered(ctx: ChannelHandlerContext, evt: Any) {
        if (evt is WebSocketServerProtocolHandler.HandshakeComplete) {
            val sessionActor = actorSystem.actorOf(SessionActor.props(ctx))
            ctx.channel().attr(sessionKey).set(SessionBinding(sessionActor))
        }
        super.userEventTriggered(ctx, evt)
    }

    // 3. 收包转发：Netty I/O 线程不执行任何重业务逻辑，
    //    直接 tell 给会话 Actor 后立刻释放线程
    override fun channelRead0(ctx: ChannelHandlerContext, msg: ClientPacket) {
        ctx.channel().attr(sessionKey).get()
            ?.actor?.tell(msg, ActorRef.noSender())
    }

    // 4. 断连清理：通知会话 Actor 保存状态并退出
    override fun channelInactive(ctx: ChannelHandlerContext) {
        ctx.channel().attr(sessionKey).get()
            ?.actor?.tell(ClientDisconnected, ActorRef.noSender())
    }
}
```

## 常见面试追问与坑点

- **追问 1：为什么在 `ChannelInitializer` 里添加 Handler 后，它自己会从 Pipeline 中移除？**
  - `ChannelInitializer` 本质上是一个特殊的 `ChannelInboundHandlerAdapter`。当连接注册完成触发 `channelRegistered` 并执行完 `initChannel()` 后，它会自动调用 `ctx.pipeline().remove(this)` 把自己摘掉，避免后续每次事件都要经过它。
- **追问 2：异常（`exceptionCaught`）在 Pipeline 中是如何传播的？**
  - 无论异常发生在 Inbound 还是 Outbound，Netty 默认都是**按 Inbound 方向（从当前节点向 `TailContext`）**传播 `exceptionCaught`。如果前面所有节点都不处理，最终会由 `TailContext` 兜底打印警告日志。
