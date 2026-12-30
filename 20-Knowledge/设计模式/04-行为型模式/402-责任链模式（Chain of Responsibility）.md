---
domain: 设计模式
module: 行为型模式
---

# 402-责任链模式（Chain of Responsibility）

日常开发中，一个请求往往要经过一连串关卡：先做参数格式校验、再做登录鉴权、接着防刷限流、再查黑名单风控、最后才落到真正的核心业务逻辑；或者一份报销单要按金额依次经过组长、部门经理、财务总监审批。如果把这些关卡硬编码串在一个大方法里，每增删一个风控规则或调换两个拦截器顺序，都要大动主流程——**责任链模式（Chain of Responsibility）** 就是用来把这套串行关卡改造成可自由插拔的**流水线（Pipeline）**。

---

## 责任链的核心定位：把审批与拦截流水线解耦

用大白话讲，责任链就像工厂的**质检传送带**：
- **请求发送者**只需要把任务扔上传送带入口，完全不需要知道后面挂了多少个质检员、具体是谁最终处理或拦截了它；
- **每个处理节点（Handler）** 只聚焦自己那一小块单一职责（完美贯彻 [[101-设计模式的本质与七大面向对象设计原则（SOLID、迪米特与组合优于继承）#SOLID 五大原则：用大白话讲清因果与取舍|单一职责 SRP 与开闭原则 OCP]]），处理完后把接力棒传给下一棒。

---

## 两种经典工程变体：中断型 vs 贯穿型

![[402-责任链模式中断型与贯穿型流转对比图.excalidraw.md]]

GoF 原书只强调了“找到第一个能处理的节点就停下”，但在真实服务端框架与业务里，责任链分化出了两种主流形态（面试一定要主动点出两者的区别）：

| 对比维度 | 中断型（经典 GoF / 审批与风控拦截） | 贯穿型 / 洋葱模型（Filter / Interceptor / Pipeline） |
| :--- | :--- | :--- |
| **流转规则** | 遇到第一个“能处理”或“判定拦截拒绝”的节点即**短路终止**，后续节点不再执行 | 正常情况下请求会**穿过整条链**（每个节点都能加工请求），且可沿反方向回溯执行后置逻辑 |
| **典型流程形态** | 单向直通 + 随时短路返回 | **双向“洋葱模型”**：`Filter1.pre → Filter2.pre → Target → Filter2.post → Filter1.post` |
| **适用场景** | OA 多级审批、风控黑名单拦截、敏感词过滤（命重即拒）、异常兜底匹配 | Web 请求日志/鉴权/编码转换、RPC 监控埋点、Netty 编解码入站/出站流水线 |

---

## 链表指针式 vs 数组/List 编排式实现取舍

手写责任链时，节点之间的串联方式主要有两种，各有优劣：

### 1. 链表指针式（`next` 引用）
- 每个 `Handler` 内部持有 `protected Handler next;` 指针，处理完手动调用 `if (next != null) next.handle(ctx)`。
- **优点**：最贴近 GoF 原始定义，适合需要动态增删局部节点或双向链表的框架底层（如 Netty `ChannelPipeline`）。
- **痛点**：容易在某个节点漏写传递逻辑导致链条悄无声息断掉；且节点类持有 `next` 状态后，**不能把同一个 Handler 单例复用到多条不同顺序的链条里**！

### 2. 数组 / List 编排器式（现代业务与 Spring 首推）
- 由一个专门的链调度器 `HandlerChain` 持有 `List<Handler>`（配合 `@Order` 控制顺序）以及当前推进下标 `index`：
  ```java
  public interface OrderValidator {
      void validate(OrderContext ctx, ValidatorChain chain);
  }

  public class ValidatorChain {
      private final List<OrderValidator> validators;
      private int index = 0;

      public ValidatorChain(List<OrderValidator> validators) {
          this.validators = validators;
      }

      public void proceed(OrderContext ctx) {
          if (index < validators.size()) {
              OrderValidator current = validators.get(index++);
              // 节点可决定调用 chain.proceed(ctx) 放行，或直接短路返回
              current.validate(ctx, this);
          }
      }
  }
  ```
- **核心优势**：
  - 所有 `OrderValidator` 实现类都是**纯无状态单例**，可由 Spring 自动收集并按 `@Order` 排序，还能安全复用于不同业务链条；
  - 每次请求只需 `new ValidatorChain(validators)`（极轻的游标对象），彻底杜绝线程安全问题；
  - 天然支持**洋葱模型**：节点在 `chain.proceed(ctx)` 之前写前置逻辑、之后写后置逻辑，放行或中断收放自如！

---

## 框架源码里的经典责任链（Servlet Filter、Spring Interceptor、Netty Pipeline）

几乎所有主流 Java 服务端框架的核心骨干都是责任链：

1. **Servlet `FilterChain`（`ApplicationFilterChain`）**：典型的 **数组游标 + 递归洋葱模型**。每个 `Filter.doFilter(req, resp, chain)` 内部决定是否调用 `chain.doFilter(req, resp)`；链尾是真正的 `Servlet.service()`。
2. **Spring MVC `HandlerExecutionChain`**：内部用 `List<HandlerInterceptor>` 管理，通过 `for` 循环正序执行所有 `preHandle()`（任一返回 `false` 立即短路触发已通过节点的 `afterCompletion()`），执行完目标 Controller 后再**倒序**遍历执行 `postHandle()` 与 `afterCompletion()`。
3. **Netty `ChannelPipeline`**：经典的**双向链表责任链**（带 `HeadContext` 与 `TailContext` 哨兵），同时承载入站事件（`fireChannelRead`，从 Head 往 Tail 传）与出站事件（`write`，从 Tail 往 Head 传）。
4. **Spring Security 过滤器链 & MyBatis `InterceptorChain`**：MyBatis 的插件链更是把**责任链**和 [[301-代理模式（Proxy）：静态代理、JDK 动态代理与 CGLIB 原理#静态代理 vs JDK 动态代理 vs CGLIB 字节码增强|JDK 动态代理]] 结合起来，层层包装 `Executor` / `StatementHandler`。

> [!NOTE] 趣味冷知识：洋葱模型写多了真的会爆栈吗？
> 递归式责任链（如 Servlet `FilterChain`）每穿过一个节点就会在 JVM 线程栈里压入一层栈帧。在普通业务（5~20 个节点）里毫无压力，但如果某个规则引擎或工作流平台动态挂了上千个节点并采用递归推进，真的可能触发 `StackOverflowError`！此时应改用**显式 `for` 循环迭代式责任链**（不递归压栈），把栈深度控制在 $O(1)$。

---

## 常见面试追问与工程避坑

1. **责任链模式和装饰器模式看着都是“一层套一层依次执行”，区别在哪？**
   - **装饰器**（详见 [[302-装饰器模式（Decorator）与适配器模式（Adapter）#装饰器模式（Decorator）：像套娃一样动态叠加职责|装饰器模式]]）强调**对象包装套娃**，目的是给同一个核心对象动态叠加能力，每一层通常都会继续调用内层核心对象，最终都要落到被包装的目标上；
   - **责任链**强调**请求在多个独立处理器之间流转与决策**，任何一环都有权直接**拦截短路**让请求到此为止，甚至不需要存在一个固定的“终极被包装核心对象”。
2. **线上落地责任链最容易踩哪三个坑？**
   - **① 链条状态并发串台**：把 `index` 游标直接写在了单例 `Chain` Bean 的成员变量里，高并发下多线程互相改 `index` 导致跳过鉴权或数组越界——游标必须**每次请求独立创建**或作为方法参数传递；
   - **② 节点顺序隐式依赖**：比如“解密节点”排在了“参数校验节点”后面导致校验全失败。务必通过显式顺序常量（如 `@Order` 枚举段位）与启动自检固定关键顺序；
   - **③ 中断型链条无人兜底**：所有节点都觉得“不归我管”而全部放行，导致请求石沉大海。经典中断型链条必须在末尾挂一个明确的 **默认兜底处理器（Fallback Handler）**。
