---
domain: Akka
module: 容错与状态管理
status: 已整理
interview: true
---

# 05-Akka Typed 与经典 Untyped 的演进对比

## 一句话讲清楚
**Akka Typed 是 Akka 从“动态弱类型 (`Any`)”向“编译期强类型 (`ActorRef[T]`)”的全面演进**：它用函数式的 `Behavior[T]` 取代了传统的继承 `Actor` 类，强制每个 Actor 明确声明“我能收什么消息”，把原本只能在**线上运行时**暴露的发错消息 Bug，提前消灭在**编译期**。

> [!TIP] 概念速览：它们是 Akka 的两代编程模型（API）
> - **Classic Untyped（经典无类型）**：Akka 早期的传统写法，就像一个**“什么都能塞的万能信箱”**（`ActorRef` 没有泛型，收发全靠 `Any` / `Object`），发错消息类型编译器不管，只能等运行时暴露。
> - **Akka Typed（强类型）**：Akka 2.6+ 官方主推的新一代写法，就像**“只收指定类型信件的专用信箱”**（`ActorRef[T]` 带泛型约束），发错消息在编译期就会直接报错。

---

## 核心原理与底层机制

### 1. 类型安全的消息契约：`ActorRef[T]`
- **Classic Untyped**：`ActorRef` 没有泛型参数，`tell(msg: Any)` 可以往里面塞任何对象。如果发错了类型，编译器完全不管，运行时直接掉进 `unhandled` 甚至石沉大海。
- **Akka Typed**：`ActorRef[Command]` 带有明确的类型参数。只有实现了 `Command` 接口的消息才能发送给它，从根源上杜绝“张冠李戴”。

### 2. 显式 `replyTo` 取代隐式 `sender()`
- **Classic Untyped**：通过隐式的 `sender()` 获取发送方引用。一旦在异步回调（如 `Future`）或转发链中忘记保存 `sender()`，回复就会发给 `deadLetters`。
- **Akka Typed**：彻底删除了 `sender()`。需要回复的请求必须在消息体中显式携带 `replyTo: ActorRef[Response]`，让请求-响应契约在类型签名上清晰可见。

### 3. 状态切换：`Behavior[T]` 返回值替代 `become`
- 在 Typed 中，处理完一条消息后，直接返回**下一个 `Behavior[T]`**（如 `Behaviors.same` 保持不变，或返回一个携带新状态的新 `Behavior`）。
- 这种纯函数式的状态机写法，天然避免了在类成员里到处塞可变 `var` 字段，状态流转一目了然。

### 4. 跨协议交互：`messageAdapter` 与 `Receptionist`
- **`messageAdapter`**：当 Actor A 需要向 Actor B 发请求，但 B 的返回类型是 `B.Response`（A 不认识）时，A 可以通过 `context.messageAdapter` 注册一个转换器，把 `B.Response` 包装成 `A.Command` 再投递到 A 的 [[02-Akka Actor 生命周期、Mailbox 与消息传递#核心原理与底层机制|Mailbox]]，全程线程安全。
- **`Receptionist`（接待员）**：Typed 废弃了基于路径字符串的 `actorSelection`（因为路径字符串无法在编译期确定类型），改用类型安全的 `ServiceKey[T]` 向 `Receptionist` 注册与发现服务。

---

## 关键设计取舍与对比

| 维度 | Classic Untyped | Akka Typed | 为什么这样演进？ |
| :--- | :--- | :--- | :--- |
| **引用类型** | `ActorRef`（无泛型，收 `Any`） | `ActorRef[T]`（强类型） | 把消息协议错误从线上运行时左移到编译期，IDE 重构也更安全。 |
| **回复机制** | 隐式 `sender()` | 消息体显式带 `replyTo: ActorRef[R]` | 消除异步转发时 `sender()` 丢失的经典 Bug。 |
| **默认监督** | 默认 `Restart` | 默认 **`Stop`** | 参见 [[04-监督策略（Supervision）与 Let It Crash 哲学#2. Classic Untyped 与 Akka Typed 的监督差异|监督策略演进]]：强制显式声明容错边界，避免无脑重启掩盖 Bug。 |
| **服务发现** | `actorSelection("/user/...")` | `Receptionist` + `ServiceKey[T]` | 路径字符串无法做静态类型检查，且在集群模式下极易失效。 |
| **定义方式** | 继承 `Actor` 基类，重写 `receive` | 组合 `Behaviors.receive`（函数式） | 组合优于继承，更容易拆分行为、做状态机和单元测试。 |

---

## 常见面试追问与坑点

1. **追问：`messageAdapter` 的转换函数是在哪个线程执行的？会引发并发问题吗？**
   - **线程安全**。虽然适配器生成了一个代理 `ActorRef`，但转换逻辑是在**目标 Actor 自己被 [[03-Dispatcher 调度器与线程模型（ForkJoinPool）#核心原理与底层机制|Dispatcher]] 调度时**在自身线程内执行的，不会与目标 Actor 的状态产生竞态。
2. **追问：如果一个 Actor 对外只暴露部分消息，内部还有私有消息（如定时心跳），Typed 怎么处理？**
   - 使用 **`Behaviors.narrow`**：内部实现 `Behavior[InternalCommand]`（包含私有心跳和对外指令），对外暴露时通过 `.narrow[PublicCommand]` 向上转型，外部只能看到 `ActorRef[PublicCommand]`，既保证了封装性又不失类型安全。
3. **追问：迁移老项目时，Classic 和 Typed 可以混用吗？**
   - **可以**。Akka 提供了 `akka.actor.typed.scaladsl.adapter`（Java 为 `Adapter`），支持在同一个 `ActorSystem` 中让 Classic Actor 与 Typed Actor 互相创建和发消息，方便渐进式重构。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[02-Akka Actor 生命周期、Mailbox 与消息传递]]
- [[03-Dispatcher 调度器与线程模型（ForkJoinPool）]]
- [[04-监督策略（Supervision）与 Let It Crash 哲学]]
