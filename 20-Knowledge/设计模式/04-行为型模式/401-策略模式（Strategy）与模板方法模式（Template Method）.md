---
domain: 设计模式
module: 行为型模式
---

# 401-策略模式（Strategy）与模板方法模式（Template Method）

在行为型模式中，**策略模式**和**模板方法模式**是业务代码里使用频率最高的一对搭档。它们共同对付的都是“主体流程相似，但关键算法或步骤存在多种变体”的扩展难题，只不过一个站在**组合（运行时热插拔）**阵营，另一个站在**继承（编译期固化骨架）**阵营。

---

## 策略模式（Strategy）：把算法族变成可热插拔组件

### 痛点：按类型膨胀的 `if-else` 算法瀑布
电商促销算价（满减、打折、阶梯折扣、会员专享）、文件导出格式（CSV、Excel、PDF）、订单路由/负载均衡算法（轮询、随机、加权最小连接）——如果全堆在一个方法的 `if-else` 里，几轮需求迭代后，一个算价方法就能长到 600 行，改一个促销规则怕误伤其他活动，彻底违背 [[101-设计模式的本质与七大面向对象设计原则（SOLID、迪米特与组合优于继承）#SOLID 五大原则：用大白话讲清因果与取舍|开闭原则（OCP）]]。

### 核心结构：定义策略接口 + 策略表驱动派发
策略模式的本质非常干脆：**把一组可互换的算法分别封装进实现了同一接口的独立类里，让算法的选择与算法的执行解耦**。

落地时往往配合 [[202-工厂模式家族（简单工厂、工厂方法与抽象工厂）#工程实战：用“表驱动 + 注册中心”消除工厂里的 if-else|Map 表驱动注册工厂]] 组成“策略 + 工厂”黄金搭档：
1. **策略定义**：`DiscountStrategy` 接口定义 `BigDecimal calculate(Order order)`；
2. **策略注册**：将无状态策略实现类按 `type` 注册进 `Map<DiscountType, DiscountStrategy>`（在 Spring 中通过构造器注入 `List<DiscountStrategy>` 自动装配）；
3. **策略执行**：调用方根据业务参数查表取出对应策略直接 `strategy.calculate(order)`，彻底消灭冗长的 `switch/if-else`。

**典型源码案例**：JDK 的 `Comparator<T>`（传不同比较器给 `Collections.sort()`）、`ThreadPoolExecutor` 的 4 种 `RejectedExecutionHandler` 拒绝策略、Spring 的 `Resource` 加载策略。

---

## 模板方法模式（Template Method）：固定流程骨架与“好莱坞原则”

### 核心定位
很多业务或框架流程的**宏观步骤与先后顺序是严格固定的**，只有其中 1~2 个子步骤因场景而异。例如：
- 各类三方支付回调处理：`验签（固定） → 幂等校验（固定） → 解析渠道报文（变化） → 更新订单状态（固定） → 组装渠道回执（变化）`；
- 框架生命周期：JUC 的 `AbstractQueuedSynchronizer`（AQS 父类包办全部排队、挂起、唤醒骨架，子类只重写 `tryAcquire`/`tryRelease`）、Spring 的 `AbstractApplicationContext.refresh()`、MyBatis 的 `BaseExecutor`。

### 写法与关键细节
```java
public abstract class AbstractCallbackTemplate {
    // 1. 模板方法通常加 final，严防子类私自篡改核心流程顺序！
    public final CallbackResponse handle(CallbackRequest req) {
        verifySignature(req);
        if (isDuplicate(req)) {
            return buildAck(req);
        }
        // 抽象步骤：子类必须实现
        OrderEvent event = parseChannelPayload(req);
        updateOrder(event);
        // 钩子方法（Hook）：子类按需可选覆盖
        afterOrderUpdated(event);
        return buildAck(req);
    }

    protected abstract OrderEvent parseChannelPayload(CallbackRequest req);
    protected void afterOrderUpdated(OrderEvent event) {} // 默认空实现钩子
    protected abstract CallbackResponse buildAck(CallbackRequest req);
    // verifySignature / isDuplicate / updateOrder 为父类公共固定实现
}
```
这里有两个极易漏掉的工程要点：
1. **模板方法加 `final`**：守住“稳定骨架不可被子类破坏”的底线；
2. **区分“抽象方法”与“钩子方法（Hook）”**：子类**必须**定制的用 `abstract`，**可选**介入扩展的用默认空实现的普通 `protected` 方法（让子类只在需要时挂载扩展点）。

> [!NOTE] 趣味冷知识：什么叫“好莱坞原则（Hollywood Principle）”？
> 模板方法模式是“好莱坞原则”最经典的体现——**“Don't call us, we'll call you（别给我们打电话，有戏我们会打给你）”**。传统代码里是子类去调用父类的工具方法；而在模板方法里，控制权彻底反转给抽象父类，父类按固定剧本推进流程，到了特定节点再回头“传唤”子类的扩展点方法。这也正是框架（Framework）与工具库（Library）最根本的区别。

---

## 策略模式 vs 模板方法模式：组合与继承的正面交锋

| 对比维度 | 策略模式（Strategy） | 模板方法模式（Template Method） |
| :--- | :--- | :--- |
| **底层机制** | **对象组合（委托）**，运行期可动态替换算法 | **类继承（多态重写）**，编译期绑定子类 |
| **复用粒度** | 替换的是**一整套独立算法** | 复用的是**公共流程骨架**，只替换局部几个步骤 |
| **扩展灵活性** | 极高，不受 Java 单继承限制；一个上下文可同时组合多个正交策略 | 受单继承限制；若流程里有 3 个独立变化步骤，继承极易引发子类组合爆炸 |
| **客户端感知** | 客户端（或路由工厂）通常需知道不同策略的区别并做出选择 | 客户端只调父类统一入口，由具体子类实例决定内部差异 |
| **最佳工程拍档** | 经常联合使用：父类用**模板方法**锁死主干流程，内部易变的局部步骤改用**策略接口**注入！ |

---

## 现代 Java 演进：用函数式接口与回调消灭冗余子类

在 Java 8+ 之后，策略模式和模板方法模式都有了更轻量、更优雅的“去类爆炸”进化形态：

1. **函数式策略（Lambda 替代小策略类）**
   - 当某个策略只包含单一无状态算法时，根本不必建 5 个 `XxxStrategyImpl` 文件——直接用 `Function` / `BiFunction` / `Predicate` 放进注册 Map 即可：
     ```java
     Map<String, UnaryOperator<BigDecimal>> discountRules = Map.of(
         "VIP", price -> price.multiply(new BigDecimal("0.85")),
         "NEW_USER", price -> price
             .subtract(new BigDecimal("20"))
             .max(BigDecimal.ZERO)
     );
     ```
2. **回调模式（Callback）替代模板方法继承**
   - 典型案例就是 Spring 的 **`JdbcTemplate`**、**`TransactionTemplate`**、**`RestTemplate`**！
   - 为什么它们明明叫 `*Template`，却**不需要你去 `extends JdbcTemplate`**？因为 Spring 把模板方法演进成了 **“模板 + 回调接口（策略）”**：`JdbcTemplate.execute(StatementCallback<T> action)` 在内部锁死了“获取连接 → 创建 Statement → 异常转译 → 释放连接”骨架，把唯一变化的 SQL 执行逻辑以回调参数（Lambda）传进去——既保留了模板方法的骨架复用，又彻底摆脱了 Java 单继承的束缚！

---

## 常见面试追问与工程避坑

1. **策略模式真的消灭了 `if-else` 吗？**
   - **没有凭空消灭，而是“转移并收口”了**。原本散落在 5 个业务方法里的 `if-else` 业务逻辑，被拆进独立且高内聚的策略类里；至于“根据请求决定选哪个策略”的路由决策，则被收口到唯一一处的工厂/注册中心（如 `Map` 查表），业务代码从此满足开闭原则。但如果某个分支只有 2~3 行极简逻辑且几乎不变，直接写 `if-else` / `switch` 反而最清爽，强上策略模式就是 [[502-经典框架中的设计模式组合拳与反模式避坑#过度设计与反模式避坑红线|过度设计]]。
2. **策略模式和状态模式代码结构几乎完全一样，到底怎么区分？**
   - 核心差异在于**“谁决定切换”与“彼此认不认识”**：策略模式里各个策略**互不知晓、平级无依赖**，由**外部调用方**主动挑一个塞进去；而 [[404-状态模式（State）与有限状态机（FSM）实战#状态模式 vs 策略模式：结构几乎一样，灵魂截然不同|状态模式]] 里各个状态之间存在明确的**生命周期迁移关系**，往往由状态机内部在事件驱动下自动流转到下一个状态（详见 [[501-高频易混设计模式深度辨析#策略 vs 状态|策略与状态深度辨析]]）。
