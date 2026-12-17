---
domain: Netty
module: 编解码与协议设计
status: 已整理
interview: true
---

# TCP 粘包拆包问题与 Netty 编解码器（Protobuf 实战）

## 一句话讲清楚
TCP 是面向**无边界字节流**的协议，底层只管把字节按顺序送到，不管应用层的“消息边界”；因此应用层必须通过**定长、分隔符或“长度字段 + 包体”**来界定每条完整消息，Netty 提供了开箱即用的拆包器与 Protobuf 编解码器。

## 核心原理与底层机制

### 1. 为什么会出现粘包和拆包？
- **粘包**：应用层连续发送了两条小消息 `A` 和 `B`，TCP 发送缓冲区（或 Nagle 算法）把它们合并成一个 TCP 段发出，接收端一次 `read()` 读到了 `AB`。
- **拆包**：应用层发送了一条大消息 `C`，超过了 **MSS（最大报文段长度，约 1460B）** 或对方接收窗口不足，TCP 将其拆分成 `C1` 和 `C2` 两次发出，接收端一次 `read()` 只读到了 `C1`。

### 2. Netty 的四种内置拆包器
1. **`FixedLengthFrameDecoder`**：固定长度拆包（如每包固定 128 字节）。不够长则浪费带宽，超长则无法表示。
2. **`LineBasedFrameDecoder` / `DelimiterBasedFrameDecoder`**：按换行符 `\n` 或自定义分隔符（如 `$_`）拆包。如果消息体本身包含分隔符，需要做转义处理。
3. **`LengthFieldBasedFrameDecoder`（最推荐，游戏/RPC 通用）**：在包头中显式携带“包体长度”字段。关键参数：
   - `maxFrameLength`：单包最大长度（防恶意超大包打爆内存）。
   - `lengthFieldOffset`：长度字段在包头中的偏移量。
   - `lengthFieldLength`：长度字段本身占几个字节（通常 2 或 4 字节）。
   - `lengthAdjustment`：长度调整值（如果长度字段后面还有协议号等字段才到包体，需做偏移调整）。
   - `initialBytesToStrip`：解码后需要跳过的字节数（如跳过长度字段本身，只把包体传给下游）。

### 3. 游戏服务器常用方案：自定义协议 + Protobuf
游戏服务器对包体大小（省流量）和序列化速度要求极高，通常采用 **“自定义二进制协议头 + Protobuf 包体”**：
- **协议头（Header）**：`魔数（2B，防非法请求） + 版本号（1B） + 协议号/MsgId（2B/4B，路由到具体业务 Handler） + 长度（4B）`。
- **Netty 编解码链**：
  - 入站：`LengthFieldBasedFrameDecoder`（解决粘包拆包） → `ProtobufDecoder`（将二进制字节反序列化为 Protobuf 对象）。
  - 出站：`LengthFieldPrepender`（自动在包头加上长度字段） → `ProtobufEncoder`。

## 关键设计取舍与对比

| 序列化方案 | 体积大小 | 编解码速度 | 跨语言 | 适用场景 |
| :--- | :--- | :--- | :--- | :--- |
| **JSON** | 较大（文本） | 较慢 | 是 | Web API、后台管理接口 |
| **JDK 原生序列化** | 极大 | 极慢 | 否（仅 Java） | 几乎不在生产网络通信中使用 |
| **Protobuf** | **极小（二进制 Varint 编码）** | **极快** | 是 | **游戏服务器、微服务 RPC（gRPC）** |

- **为什么游戏服务器首选 Protobuf + `LengthFieldBasedFrameDecoder`？**
  手游/弱网环境下，玩家流量敏感且延迟敏感。Protobuf 的 Varint 变长编码能把小整数压缩到 1~2 字节，配合 `LengthFieldBasedFrameDecoder` 精确切分二进制帧，既无分隔符转义开销，又能防恶意超大包攻击。

## 工程实战

1. **无栈异常防恶意非法包打满 CPU**
   - 网关解析长度帧或做 CRC 校验遇到非法包时，若直接抛普通异常，恶意客户端高频发包会导致 JVM 反复抓取异常堆栈耗尽 CPU。通常重写 `fillInStackTrace()` 构造轻量级无栈异常，仅记录关键标识并直接断连：
   ```kotlin
   class NoStackDecodeException(msg: String) : RuntimeException(msg) {
       // 跳过代价高昂的堆栈填充，防止恶意非法包打满 CPU
       override fun fillInStackTrace(): Throwable = this
   }
   ```
2. **WebSocket 二进制帧省去长度拆包器 + 连接级协议限流**
   - 若网关对外统一采用 **WebSocket 二进制帧（`BinaryWebSocketFrame`）**，由于 WebSocket 本身自带消息帧边界，接入握手和二进制帧转换 Handler 后即可省去 `LengthFieldBasedFrameDecoder` / `LengthFieldPrepender`；同时在业务分发前按协议号做滑动/计数限流防外挂刷包：
   ```kotlin
   // Pipeline 组装示意（WebSocket 二进制帧替代裸 TCP 长度帧拆包）
   pipeline.addLast(HttpServerCodec(), HttpObjectAggregator(65536))
   pipeline.addLast(WebSocketServerProtocolHandler("/ws", null, true))
   pipeline.addLast(WebSocketToBinaryDecoder(), BinaryToWebSocketEncoder())
   pipeline.addLast(IdleStateHandler(60, 0, 0), HeartBeatHandler())
   pipeline.addLast(CrcDecoder(), CryptoDecoder(), ProtobufFrameDecoder())
   pipeline.addLast(CrcEncoder(), ProtobufFrameEncoder())
   pipeline.addLast(ProtocolRateLimitAndDispatchHandler())
   ```

## 常见面试追问与坑点
- **追问 1：`LengthFieldBasedFrameDecoder` 的 `maxFrameLength` 设得过大或过小会怎样？**
  - 设得过小：正常业务大包（如全服排行榜、背包全量数据）会直接触发 `TooLongFrameException` 断连。
  - 设得过大：恶意客户端伪造一个长度字段为 `2GB` 的假包头，会导致服务端等待积攒数据或分配超大缓冲区，引发内存溢出。
- **追问 2：既然 `ProtobufVarint32FrameDecoder` 也能拆包，为什么很多项目还是用 `LengthFieldBasedFrameDecoder`？**
  - 因为游戏协议通常不仅有 Protobuf 包体，还需要在包头里放**协议号（MsgId）、校验码（CRC）、压缩标志位**等元数据，用自定义的 `LengthFieldBasedFrameDecoder` 可以把包头和包体统一管理，扩展性更好。

## 相关笔记
- [[00-Netty 知识体系总览]]
- [[03-Channel、Pipeline 与 ChannelHandler 责任链机制]]
