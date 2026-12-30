---
domain: 设计模式
module: 结构型模式
---

# 301-代理模式（Proxy）：静态代理、JDK 动态代理与 CGLIB 原理

写业务代码时，鉴权、耗时统计、事务开启/回滚、分布式缓存、远程 RPC 序列化这些“横切逻辑”，如果直接硬塞进每个业务方法里，核心代码很快会被污染得面目全非。**代理模式（Proxy）** 正是为了在不修改原始类一行代码的前提下，在调用方与目标对象之间插进一个“替身”，全权接管对目标对象的访问控制与非业务增强。

---

## 代理模式的本质：为什么不直接调目标对象

用大白话理解代理，就是明星身边的**经纪人**：
- 外部（调用方）只认经纪人（代理对象），因为经纪人和明星对外暴露一模一样的业务接口；
- 找明星商演前，经纪人先审核资质、谈合同（前置增强），谈不拢直接拒掉（访问控制），谈拢了才转交给明星演出（委派给真实目标对象），演完顺手收尾款记账（后置增强）。

按工程意图，代理常见有五种形态：
1. **保护代理（Protection Proxy）**：权限校验、限流熔断、黑白名单拦截；
2. **远程代理（Remote Proxy）**：RPC 框架（Dubbo / gRPC / Feign）为远程服务生成的本地存根，调用方以为在调本地方法，背后是网络序列化与收发；
3. **虚拟代理（Virtual Proxy）**：延迟加载重量级对象（如 ORM 懒加载关联实体、大图片占位图）；
4. **缓存代理（Caching Proxy）**：对幂等读方法拦截查缓存，命中直接返回（如 Spring `@Cacheable`）；
5. **智能引用 / AOP 增强代理**：日志埋点、性能监控、声明式事务（`@Transactional`）。

---

## 静态代理 vs JDK 动态代理 vs CGLIB 字节码增强

![[301-代理模式与动态代理调用链路图.excalidraw.md]]

### 1. 静态代理（编译期手写替身类）
- **做法**：手写一个代理类实现与目标类相同的接口，内部持有目标对象引用，在每个方法前后加增强代码。
- **痛点**：**每个业务接口都要手写一个代理类**；一旦接口新增一个方法，目标类和代理类全部要同步改，几十个 Service 根本维护不过来。

### 2. JDK 动态代理（基于接口的运行时代理）
- **底层机制**：调用 `Proxy.newProxyInstance(classLoader, interfaces, invocationHandler)` 时，JVM 在运行期动态生成字节码类 `$ProxyN extends Proxy implements TargetInterface`，所有接口方法调用都会被统一转发给 `InvocationHandler.invoke(proxy, method, args)`，底层通过反射调用目标对象。
- **硬约束**：由于 Java 单继承，动态生成的代理类已经继承了 `java.lang.reflect.Proxy`，因此**目标类必须至少实现一个接口**，且只能代理接口里声明的方法。

### 3. CGLIB / ByteBuddy 动态代理（基于继承的字节码增强）
- **底层机制**：借助 ASM 字节码框架，在运行期动态生成目标类的**子类**（`Target$$EnhancerByCGLIB extends Target`），重写父类所有非 `final` 方法，将调用拦截到 `MethodInterceptor.intercept(obj, method, args, methodProxy)`。
- **核心性能黑科技 —— `FastClass` 机制**：
  - JDK 动态代理每次调用都要走 `Method.invoke()` 反射（虽然高频触发后 JVM 会做通胀优化生成字节码访问器）；
  - CGLIB 会为目标类和代理类各生成一个 `FastClass`，把每个方法签名映射成一个 `int index` 下标，通过 `switch(index)` 直接硬编码调用目标方法（调用 `methodProxy.invokeSuper()`），绕开传统反射开销。
- **硬约束**：因为本质是“生成子类重写方法”，所以 **`final` 类无法被 CGLIB 代理，`final` / `private` / `static` 方法无法被拦截重写**。

### 三种代理方案全景对比

| 对比维度 | 静态代理 | JDK 动态代理 | CGLIB 动态代理 |
| :--- | :--- | :--- | :--- |
| **生成时机** | 编译期手写代码 | 运行期动态生成字节码 | 运行期 ASM 动态生成子类字节码 |
| **依赖条件** | 同接口或继承 | **必须实现接口** | 无需接口，但类/方法不能是 `final` |
| **调用分发机制** | 直接方法调用 | `InvocationHandler` + 反射 | `MethodInterceptor` + `FastClass` 索引直调 |
| **创建速度 vs 运行性能** | 最快 / 最快 | 生成快；现代 JDK（8/17/21）反射内联后运行性能极佳 | 生成略慢（要生成 3 个类）；运行快 |
| **典型框架应用** | 极少量固定装饰/保护代理 | MyBatis Mapper 代理、Dubbo / Feign 客户端存根 | Spring Boot 2+ 默认 AOP、Hibernate 实体懒加载 |

> [!NOTE] 趣味冷知识：为什么 Spring Boot 2.x 起默认把 AOP 代理从 JDK 换成了 CGLIB？
> 很多人以为是因为“CGLIB 性能比 JDK 动态代理高”，其实在现代 JDK 里两者运行速度几乎难分伯仲。Spring Boot 团队把 `spring.aop.proxy-target-class` 默认改为 `true`（优先 CGLIB），真正的原因是**防踩坑**：真实业务中大量开发者习惯直接注入具体类（`@Autowired UserServiceImpl`）而非接口，一旦走了 JDK 动态代理，容器里放的是 `$Proxy` 实现类而非 `UserServiceImpl` 子类，启动直接报 `BeanNotOfRequiredTypeException` 注入失败！

---

## 实战深挖：Spring AOP 动态代理的选型与“自调用失效”陷阱

理解了“调用必须先经过代理外壳，才能触发切面增强”，就能一眼看穿生产环境里最高发的 Spring 事故——**同类内部自调用导致 `@Transactional` / `@Async` / `@Cacheable` 失效**：

```java
@Service
public class OrderService {
    public void createOrder() {
        // 坑！这里调的是 this.deductStock()，走的是原始目标对象，
        // 彻底绕开了代理外壳！
        this.deductStock();
    }

    @Transactional
    public void deductStock() { /* 事务不会生效！ */ }
}
```

**根因**：代理对象只拦截**外部发往代理对象的调用**；一旦进入目标对象内部，方法里隐式或显式写的 `this` 指向的是**未经包装的原始目标对象**，自然不会触发 `InvocationHandler` 或 `MethodInterceptor`。

**三大标准解法**：
1. **最佳实践（治本）**：把带事务/异步边界的方法拆进另一个独立 Service（顺便遵循 [[101-设计模式的本质与七大面向对象设计原则（SOLID、迪米特与组合优于继承）#SOLID 五大原则：用大白话讲清因果与取舍|单一职责原则]]）；
2. **注入自身代理**：使用构造器/延迟注入自身代理对象（注意避免循环依赖，可配合 `@Lazy` 或 `ObjectProvider`）；
3. **显式获取当前代理**：`((OrderService) AopContext.currentProxy()).deductStock()`（需开启 `exposeProxy = true`，对代码有一定侵入性）。

---

## 常见面试追问与工程避坑

1. **代理模式和装饰器模式代码长得几乎一模一样，到底怎么区分？**
   - 一句话抓意图：**代理是“控制访问 / 附加与业务无关的技术横切能力”**（调用方往往压根不知道背后真实对象是谁，通常由代理自己创建或托管目标对象）；**装饰器是“递归叠加与业务相关的功能增强”**（调用方显式把原始对象层层套壳组装，详见 [[302-装饰器模式（Decorator）与适配器模式（Adapter）#代理、装饰器、适配器三者意图速辨|三者意图速辨]] 与 [[501-高频易混设计模式深度辨析#代理 vs 装饰器 vs 适配器|深度辨析]]）。
2. **CGLIB 代理的目标类，在代理方法里直接读目标对象的字段为什么经常读到 `null`？**
   - 在 Spring 的 CGLIB 代理中，真正执行依赖注入（`@Autowired`）初始化字段的是**目标实例 `target`**，而生成的 CGLIB 代理子类实例本身的那些父类字段往往并未赋值（都是 `null`）。如果调用了目标类的 `final` 方法（无法被子类拦截转发给 `target`），该方法里直接访问 `this.repo` 就会读到代理子类上为 `null` 的字段，直接抛出诡异 NPE！所以**不要在 Spring Bean 上随意把业务方法标为 `final` 或 `private` 并指望走 AOP 代理**。
