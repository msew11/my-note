---
domain: Akka
module: 容错与状态管理
status: 已整理
interview: true
---

# 04-监督策略（Supervision）与 Let It Crash 哲学

## 一句话讲清楚
**Let It Crash（让它崩溃）** 是 Akka 借鉴 Erlang 的核心容错哲学：**与其在业务代码里写满战战兢兢的 `try-catch` 试图掩盖错误，不如让出错的子 Actor 干脆地“挂掉”，由它的父 Actor（监督者）根据监督策略决定是恢复、重启清空脏状态，还是彻底停止**，从而把“业务逻辑”与“故障恢复”彻底解耦。

---

## 核心原理与底层机制

### 1. 层级监督树（Supervision Hierarchy）
在 Akka 中，Actor 不是散落一地的孤岛，而是一棵严格的树：
- 任何 Actor 都必须由另一个 Actor 创建，**创建者（父 Actor）天然就是被创建者（子 Actor）的监督者（Supervisor）**。
- 当子 Actor 在处理消息时抛出未捕获异常，该子 Actor 会立刻暂停处理 Mailbox，并将异常封装为失败信号上报给父 Actor；父 Actor 决断完之前，子 Actor 不会继续消费后续消息。

### 2. 监督的四大指令（Directives）
父 Actor 收到子 Actor 的异常后，可以返回以下四种处理指令之一：
1. **`Resume`（恢复）**：保留子 Actor 当前的内存状态，直接跳过出错的那条消息，继续处理下一条。适用于明确知道“状态没被污染”的瞬时异常。
2. **`Restart`（重启）**：**清空子 Actor 的所有内存状态，销毁旧实例并重建新实例**（依次触发 [[02-Akka Actor 生命周期、Mailbox 与消息传递#核心原理与底层机制|preRestart 与 postRestart]] 生命周期钩子）。
   - **关键细节**：重启期间，子 Actor 的 **Mailbox 不会丢失**，其余排队消息会在重启完成后继续被新实例处理；而**引发本次异常的那条消息会被丢弃**，避免新实例一上来又踩同一个坑导致死循环。
3. **`Stop`（停止）**：彻底终止子 Actor（触发 `postStop`），释放资源，Mailbox 剩余消息进入死信队列（DeadLetters）。
4. **`Escalate`（上报）**：父 Actor 认为自己处理不了这个异常，继续往上抛给“爷爷 Actor”。注意：这会导致父 Actor 自己也进入被监督处理的流程。

### 3. 两种监督范围：OneForOne vs AllForOne
- **`OneForOneStrategy`（一对一，默认）**：哪个子 Actor 出错，指令就只作用于它自己，其他兄弟 Actor 正常干活。适合子 Actor 之间相互独立的场景（如一个用户一个 Session Actor）。
- **`AllForOneStrategy`（一对多/全员）**：只要有一个子 Actor 出错，所有兄弟 Actor **全部一起**执行同样的指令（如一起重启或一起停止）。适合子 Actor 之间存在强状态耦合、一个挂了其余继续跑会产生数据不一致的场景。

### 4. DeathWatch（`watch`）与监督的区别
很多初学者容易把 `context.watch(target)` 和监督搞混：
- **监督（Supervision）**：只能是**父对子**，目的是**故障恢复**（决定重启还是停止）。
- **DeathWatch（死亡监控）**：**任意 Actor 之间**都可以互相 `watch`，目的是**生命周期感知**。只有当被监控的 Actor 彻底 `Stop` 销毁时，监控者才会收到 `Terminated` 消息；**`Restart` 重启不会触发 `Terminated`**。

---

## 关键设计取舍与对比

### 1. 为什么推崇 “Let It Crash”，而不是到处写 `try-catch`？
- **防错式编程（`try-catch`）的隐患**：在传统并发代码里，开发者习惯捕获异常后勉强继续运行，结果往往把对象留在“改了一半”的**半损坏中间态**，后续引发更诡异的 Bug。
- **容错式编程（Let It Crash）的思路**：承认复杂分布式系统中“异常必然发生”。把高风险操作（如解析不可信数据、调用外部不稳定接口）下沉到**叶子 Actor** 中执行。一旦出错，直接 `Restart` 回到干净的初始状态，既保证了核心父 Actor 的稳定，又把故障半径死死锁在局部。

> [!NOTE] 趣味冷知识
> 这套思想源自 1980 年代爱立信（Ericsson）为电信交换机设计的 **Erlang** 语言——电信系统要求“九个 9”的高可用（一年停机时间不超过 31 毫秒），靠的不是“代码永不出错”，而是“出错后能毫秒级局部重启恢复”。

### 2. Classic Untyped 与 Akka Typed 的监督差异
在早期的 Classic Untyped Akka 中，默认监督策略对普通 `Exception` 是 **`Restart`**；而在 [[05-Akka Typed 与经典 Untyped 的演进对比|Akka Typed]] 中，官方把默认行为改成了 **`Stop`**。
- **为什么这么改？** 因为无脑重启可能会掩盖真正需要修复的 Bug，或者在没有限流的情况下疯狂重启耗尽 CPU。Akka Typed 强制要求开发者显式使用 `Behaviors.supervise(behavior).onFailure(SupervisorStrategy.restart())` 来声明容错策略，让容错边界变得显式且可控。

---

## 常见面试追问与坑点

1. **追问：如果子 Actor 每次重启都因为同一类外部原因（比如数据库挂了）立刻再崩溃，会无限重启死循环吗？**
   - **不会，前提是配置了重启限流**。监督策略支持设置 `maxNrOfRetries`（最大重启次数）和 `withinTimeRange`（时间窗口），例如“1 分钟内最多重启 3 次”。如果超过阈值，Akka 会自动将指令升级为 **`Stop`**，彻底终止该 Actor，防止 CPU 被无限重启打满。
2. **追问：Actor 重启时内存状态会清空，那业务上不能丢的状态怎么办？**
   - **结合持久化**：内存状态在重启时本就应该被视为“可丢弃的临时缓存”。真正需要跨重启、跨宕机保留的核心状态，需要配合 [[07-Akka Persistence（事件溯源与状态恢复）|Akka Persistence（事件溯源）]]，在 `Restart` 后通过重放事件日志来恢复状态。
3. **追问：父 Actor 应该把所有逻辑都自己干吗？**
   - **不应该**。架构上应遵循**“危险工作向下委托”原则（Error Kernel Pattern）**：越靠近树根的父 Actor 越应该只做调度与监督，越容易出错的脏活累活越应该交给叶子 Actor，这样即便叶子崩溃重启，也不会波及上层核心状态。

---

## 相关笔记
- [[00-Akka 知识体系总览]]
- [[01-Actor 模型核心思想（为什么能无锁高并发）]]
- [[02-Akka Actor 生命周期、Mailbox 与消息传递]]
- [[03-Dispatcher 调度器与线程模型（ForkJoinPool）]]
- [[05-Akka Typed 与经典 Untyped 的演进对比]]
- [[07-Akka Persistence（事件溯源与状态恢复）]]
