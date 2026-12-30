---
domain: 设计模式
module: 创建型模式
---

# 203-建造者模式（Builder）与原型模式（Prototype）

[[202-工厂模式家族（简单工厂、工厂方法与抽象工厂）#三大工厂模式的逐级演进与核心差异|工厂模式]] 解决的是“选哪个类来造”，但现实中还有两类截然不同的对象创建痛点：一是**单个对象的构造参数太多、必填与选填混杂、字段间还有联动校验**；二是**对象构造极其耗时（要查库/算配置/深层初始化），需要基于现成模板快速复制出一份副本**。前者催生了**建造者模式（Builder）**，后者催生了**原型模式（Prototype）**。

---

## 建造者模式（Builder）：治好“重叠构造器”与不可变装配难题

### 痛点：当一个配置类有 8 个参数时
假设你要创建一个 HTTP 客户端配置 `HttpClientConfig`：必填 `baseUrl`，选填 `connectTimeout`、`readTimeout`、`maxRetries`、`proxyHost`、`proxyPort`、`keepAlive`、`followRedirects`。
1. **反例 1：重叠构造器（Telescoping Constructor）**
   - 写五六个重载构造函数，调用方写 `new HttpClientConfig("...", 3000, 5000, 3, null, 0, true, false)`——**完全看不懂每个数字和布尔值代表啥**，调换了两个 `int` 顺序编译器还一点不报错！
2. **反例 2：无参构造 + 一堆 `setter`（JavaBeans 风格）**
   - 看着可读了，但埋了两个大坑：
     - **对象处于“半成品”无效状态**：`new` 完之后还没调完 `setProxyPort()`，对象就被传给别的线程用了；
     - **丧失不可变性（Immutability）**：对外暴露了 `setter`，任何地方都能在运行期把配置偷偷改掉，引发并发安全隐患；且**跨字段约束无法统一校验**（比如“填了 `proxyHost` 就必须填合法的 `proxyPort`”“`readTimeout` 不能小于 `connectTimeout`”）。

### 破局：用 Builder 把“校验、装配、不可变交付”收口在 `build()`
```java
public final class HttpClientConfig {
    private final String baseUrl;
    private final int connectTimeoutMs;
    private final int readTimeoutMs;
    private final String proxyHost;
    private final int proxyPort;

    private HttpClientConfig(Builder b) {
        this.baseUrl = b.baseUrl;
        this.connectTimeoutMs = b.connectTimeoutMs;
        this.readTimeoutMs = b.readTimeoutMs;
        this.proxyHost = b.proxyHost;
        this.proxyPort = b.proxyPort;
    }

    public static Builder builder(String baseUrl) {
        return new Builder(baseUrl);
    }

    public static final class Builder {
        // 必填项放 Builder 构造器，编译期强制约束
        private final String baseUrl;
        // 选填项给合理默认值
        private int connectTimeoutMs = 3000;
        private int readTimeoutMs = 5000;
        private String proxyHost;
        private int proxyPort;

        private Builder(String baseUrl) {
            if (baseUrl == null || baseUrl.isBlank()) {
                throw new IllegalArgumentException("baseUrl required");
            }
            this.baseUrl = baseUrl;
        }

        public Builder connectTimeoutMs(int ms) {
            this.connectTimeoutMs = ms;
            return this;
        }

        public Builder readTimeoutMs(int ms) {
            this.readTimeoutMs = ms;
            return this;
        }

        public Builder proxy(String host, int port) {
            this.proxyHost = host;
            this.proxyPort = port;
            return this;
        }

        public HttpClientConfig build() {
            if (readTimeoutMs < connectTimeoutMs) {
                throw new IllegalArgumentException(
                    "readTimeoutMs must >= connectTimeoutMs"
                );
            }
            if (proxyHost != null && (proxyPort <= 0 || proxyPort > 65535)) {
                throw new IllegalArgumentException("Invalid proxyPort");
            }
            return new HttpClientConfig(this);
        }
    }
}
```
这一手同时拿到四大红利：**① 链式调用语义一目了然；② 必填项编译期卡死；③ 跨字段规则在 `build()` 集中兜底；④ 产出的目标对象全字段 `final`，天生线程安全**。

---

## 经典 GoF Director 写法 vs 现代流式链式 Builder

| 维度 | 经典 GoF 建造者（含 `Director` 指挥者） | 现代流式链式 Builder（Effective Java 风格） |
| :--- | :--- | :--- |
| **核心角色** | `Builder`（抽象构建步骤）+ `ConcreteBuilder` + `Director`（固定装配流程） | 目标类内部的静态 `Builder` 类 + 返回 `this` 的链式配置方法 + `build()` |
| **关注重点** | **同样一套装配步骤，换不同具体 Builder 产出不同表示**（如同一份文档导出器，分别构建 HTML 版与 PDF 版） | **解决多可选参数构造、跨字段校验与不可变对象创建** |
| **日常出现频率** | 较低（常用于报表/编译器 AST/复杂文档渲染器） | **极高**（`StringBuilder`、Guava `CacheBuilder`、OkHttp `Request.Builder`、Netty `ServerBootstrap`、Lombok `@Builder`） |

> [!NOTE] 趣味冷知识：Lombok `@Builder` 的隐藏大坑
> 很多人图省事直接给类贴一个 `@Builder`，却踩过两个经典坑：第一，字段上写了 `private int timeout = 3000;`，但如果不额外加 `@Builder.Default`，Lombok 生成的 Builder 会**直接无视你的默认值把它清零成 `0`**；第二，`@Builder` 默认没有任何 `build()` 业务校验钩子，如果存在必填项或跨字段不变量，记得自己写或覆盖 `build()`，别让非法对象流进核心域。

---

## 原型模式（Prototype）：什么时候该克隆而不是重新 new

原型模式的核心思想极简：**如果从零构建一个对象的成本非常高，那就先造好一个“母版（原型）”，以后需要新实例时直接克隆（Clone）一份，再微调少数差异字段**。

### 真正值得用原型的 3 类场景
1. **初始化成本高昂**：对象需要从数据库/配置中心拉取上万条规则、做复杂索引构建或耗时解析（例如游戏里的怪物模板/技能配置表、搜索引擎的内存快照索引、定时刷新的大字典缓存）。每次更新只需把当前线上版本克隆一份，在副本上做增量变更，完成后原子替换引用（写时复制思路）。
2. **运行时对象类型未知，但需要精确复制当前状态**：调用方手里只拿到了抽象接口 `Shape`（可能是圆也可能是带 20 个样式属性的多边形），无法直接 `new`，通过 `shape.clone()` 即可多态复制出同类型且状态一致的新实例。
3. **保存历史快照**：配合 [[405-命令模式（Command）、备忘录模式（Memento）与中介者模式（Mediator）#备忘录模式（Memento）：不破坏封装的状态快照与回滚|备忘录模式]] 在执行危险操作前快速留一份状态备份。

如果一个普通对象只有三五个基本字段，`new` 一次只需几纳秒，强行上原型模式纯属画蛇添足。

---

## 浅拷贝与深拷贝的坑点与工程实现方案

原型模式在工程里 90% 的 Bug 都出在 **浅拷贝 vs 深拷贝** 上：

| 对比维度 | 浅拷贝（Shallow Copy） | 深拷贝（Deep Copy） |
| :--- | :--- | :--- |
| **拷贝机制** | 复制对象本身和基本类型字段；**引用类型字段只复制内存地址指针** | 递归复制整个对象图，**所有嵌套的可变引用对象都分配全新副本** |
| **核心风险** | 修改副本里的 `List`、`Map` 或嵌套对象，**原型母版也被悄悄改脏**（极难排查的隐蔽 Bug） | 内存与 CPU 开销更大，且要防范对象图里存在**循环引用**导致栈溢出 |
| **适用前提** | 内部引用字段全是**不可变对象**（`String`、`Integer`、`LocalDateTime`、`ImmutableList`） | 内部包含可变集合或嵌套可变业务对象 |

### Java 里怎么安全地做深拷贝？
1. **慎用 JDK 原生 `Cloneable` + `Object.clone()`**
   - 《Effective Java》明确警告 `Cloneable` 是 Java 早期设计最糟糕的接口之一：它是个空标记接口，`Object.clone()` 是 `protected` 的且默认只做浅拷贝，绕过构造函数，遇到 `final` 引用字段更是无法在 `clone()` 里重新赋值，还强制抛出受检异常 `CloneNotSupportedException`。
2. **推荐方案 ①：拷贝构造器 / 静态拷贝工厂（最清晰、高性能）**
   - 直接写 `public Order(Order other)` 或 `Order.copyOf(other)`，明确控制哪些可变字段需要 `new ArrayList<>(other.items)`、哪些不可变对象可以直接复用（**浅拷贝不可变部分 + 深拷贝可变部分**，性能与安全兼得）。
3. **推荐方案 ②：序列化 / 反序列化（对象图极深且不想手写递归时）**
   - 如 Kryo、Protobuf、JSON 序列化反序列化，天然支持深层对象图复制；注意 Java 原生 `ObjectOutputStream` 性能极差且有安全漏洞，生产环境应避免。

---

## 常见面试追问与工程避坑

1. **建造者模式和工厂模式怎么区分？什么情况下一起用？**
   - 工厂关注**“造什么类型”**（隐藏子类选择），建造者关注**“怎么按配置一步步组装出复杂合法对象”**（见 [[501-高频易混设计模式深度辨析#工厂方法 vs 抽象工厂 vs 建造者|三者深度辨析]]）。两者完全可以配合：先用工厂根据环境拿到对应 `HttpClientConfig.Builder`，再由调用方按需链式微调超时与重试参数后 `build()`。
2. **原型模式和享元模式都能省内存/省开销，本质区别是什么？**
   - **原型模式**每次克隆都会产出一个**全新的、可独立修改的副本**，重点是**省去重复初始化的计算/I/O 开销**；
   - **享元模式**（详见 [[304-享元模式（Flyweight）与对象池化思维#享元模式（Flyweight）：把“不变的骨架”共享出来|享元模式]]）是让成千上万个地方**共享同一个不可变对象实例**，重点是**节省内存空间**。
