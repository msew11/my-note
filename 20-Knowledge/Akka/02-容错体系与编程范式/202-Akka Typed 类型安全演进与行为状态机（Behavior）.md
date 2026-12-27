---
domain: Akka
module: 02-容错体系与编程范式
status: 已整理
interview: true
---

# 202-Akka Typed 类型安全演进与行为状态机（Behavior）

早期 Akka 的 Classic Untyped API 就像一个“什么都能塞的万能信箱”：`ActorRef` 没有泛型，收发全靠 `Any` / `Object`，发错消息类型编译器完全不管，只能等线上运行时掉进 `unhandled` 才暴露。**Akka Typed（Akka 2.6+ 主推）** 则是向**编译期强类型（`ActorRef[T]`）**的全面演进，用函数式的 `Behavior[T]` 取代了传统的继承 `Actor` 类，把消息协议错误提前消灭在编译期。

![[202-AkkaTyped行为状态机与消息适配图.excalidraw.md]]

## 类型安全的消息契约与显式 `replyTo`

1. **`ActorRef[T]` 强类型约束**：`ActorRef[Command]` 带有明确的类型参数，只有实现了 `Command` 接口的消息才能发送给它，从根源上杜绝“张冠李戴”，IDE 重构也更安全。
2. **显式 `replyTo` 取代隐式 `sender()`**：
   - Classic Untyped 通过隐式的 `sender()` 获取发送方引用，一旦在异步回调（如 `Future`）或转发链中忘记保存 `sender()`，回复就会发给 `deadLetters`。
   - Akka Typed 彻底删除了 `sender()`，需要回复的请求必须在消息体中显式携带 `replyTo: ActorRef[Response]`，让请求-响应契约在类型签名上清晰可见。

## 函数式状态机：`Behavior[T]` 返回值替代 `become`

在 Akka Typed 中，Actor 不再通过继承 `Actor` 基类并在成员里塞一堆可变 `var` 字段来维护状态，而是通过**组合 `Behaviors.receive`**：

- 处理完一条消息后，直接返回**下一个 `Behavior[T]`**（如 `Behaviors.same` 保持当前行为不变，或返回一个携带新状态参数的新 `Behavior`）。
- 这种纯函数式的状态机写法，让状态流转一目了然，也更容易拆分行为与编写单元测试。

## 跨协议交互与服务发现：`messageAdapter` 与 `Receptionist`

- **`messageAdapter`**：当 Actor A 需要向 Actor B 发请求，但 B 的返回类型是 `B.Response`（A 不认识）时，A 可以通过 `context.messageAdapter` 注册一个转换器，把 `B.Response` 包装成 `A.Command` 再投递到 A 的 [[102-Actor 生命周期、Mailbox 与消息传递语义#Mailbox（邮箱）机制与队列选型|Mailbox]]，全程线程安全。
- **`Receptionist`（接待员）**：Typed 废弃了基于路径字符串的 `actorSelection`（因为路径字符串无法在编译期确定类型，且在集群模式下极易失效），改用类型安全的 `ServiceKey[T]` 向 `Receptionist` 注册与发现服务。

## Classic Untyped vs Akka Typed 演进对比

| 维度 | Classic Untyped | Akka Typed | 为什么这样演进？ |
| :--- | :--- | :--- | :--- |
| **引用类型** | `ActorRef`（无泛型，收 `Any`） | `ActorRef[T]`（强类型） | 把消息协议错误从线上运行时左移到编译期 |
| **回复机制** | 隐式 `sender()` | 消息体显式带 `replyTo: ActorRef[R]` | 消除异步转发时 `sender()` 丢失的经典 Bug |
| **默认监督** | 默认 `Restart` | 默认 **`Stop`** | 参见 [[201-层级监督策略（Supervision）与 Let It Crash 哲学#Classic Untyped 与 Akka Typed 的监督差异|监督策略演进]]：强制显式声明容错边界 |
| **服务发现** | `actorSelection("/user/...")` | `Receptionist` + `ServiceKey[T]` | 路径字符串无法做静态类型检查 |
| **定义方式** | 继承 `Actor` 基类，重写 `receive` | 组合 `Behaviors.receive`（函数式） | 组合优于继承，更容易拆分行为与做状态机 |

## 常见面试追问与坑点

1. **`messageAdapter` 的转换函数是在哪个线程执行的？会引发并发问题吗？**
   - **线程安全**。虽然适配器生成了一个代理 `ActorRef`，但转换逻辑是在**目标 Actor 自己被 [[103-Dispatcher 调度器、ForkJoinPool 与内存可见性#解耦：Actor、Mailbox 与线程的协作流程|Dispatcher]] 调度时**在自身线程内执行的，不会与目标 Actor 的状态产生竞态。
2. **如果一个 Actor 对外只暴露部分消息，内部还有私有消息（如定时心跳），Typed 怎么处理？**
   - 使用 **`Behaviors.narrow`**：内部实现 `Behavior[InternalCommand]`（包含私有心跳和对外指令），对外暴露时通过 `.narrow[PublicCommand]` 向上转型，外部只能看到 `ActorRef[PublicCommand]`，既保证了封装性又不失类型安全。
3. **迁移老项目时，Classic 和 Typed 可以混用吗？**
   - **可以**。Akka 提供了 `akka.actor.typed.scaladsl.adapter`（Java 为 `Adapter`），支持在同一个 `ActorSystem` 中让 Classic Actor 与 Typed Actor 互相创建和发消息，方便渐进式重构。
