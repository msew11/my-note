---
domain: 设计模式
module: 创建型模式
---

# 201-单例模式（Singleton）与线程安全演进

单例模式是 GoF 23 种设计模式里**结构最简单、面试被挖得最深、同时也是工程界争议最大**的一个模式。简单在于“全局只允许有一个实例”，深挖在于它串联了类加载机制、JMM 内存屏障、反射与序列化漏洞，而争议则在于滥用单例会让代码退化成隐蔽的全局变量。

---

## 单例模式要解决什么问题：以及它为什么常被当成“反模式”

### 真正适合单例的场景
1. **逻辑上必须全局唯一协调**：如全局递增发号器、统一配置中心客户端、共享状态注册表；多个实例会导致状态撕裂或冲突。
2. **重量级资源复用**：如数据库连接池、线程池、RPC 客户端连接管理器，反复创建和销毁会耗尽系统资源。

### 为什么很多人批评单例是“反模式”？
- **隐藏依赖关系**：调用方在方法内部直接写 `ConfigManager.getInstance()`，从构造函数签名完全看不出它依赖了什么，违背了 [[101-设计模式的本质与七大面向对象设计原则（SOLID、迪米特与组合优于继承）#SOLID 五大原则：用大白话讲清因果与取舍|依赖倒置原则（DIP）]]。
- **单元测试噩梦**：全局静态状态会在多个测试用例之间互相污染，且很难用 Mock 对象替换掉静态 `getInstance()`。
- **违背单一职责（SRP）**：一个类既要管自己的业务逻辑，又要操心“自己怎么保证全局唯一”。

因此现代工程中，**“需要全局唯一”≠“必须手写 GoF 静态单例”**，更推荐交由 IoC 容器管理生命周期（详见下文 Spring 对比）。

---

## 五种经典写法的演进与底层原理

手写单例的演进史，本质上是在 **“线程安全”“延迟加载（懒加载）”“读取无锁高性能”** 三者之间找平衡：

### 1. 饿汉式（Eager Initialization）
```java
public class EagerSingleton {
    private static final EagerSingleton INSTANCE = new EagerSingleton();
    private EagerSingleton() {}
    public static EagerSingleton getInstance() { return INSTANCE; }
}
```
- **原理**：利用 JVM 类加载阶段的 `<clinit>` 线程安全保障，在类加载时就初始化实例。
- **取舍**：写法最简、绝对线程安全、读无锁；缺点是**不支持懒加载**，如果实例很重且启动后可能根本用不到，会拖慢启动并白占内存。

### 2. 懒汉式 + 粗粒度 `synchronized`（已淘汰）
在 `getInstance()` 方法上直接加 `synchronized`，虽然实现了懒加载和线程安全，但**实例早已创建好后，每次读取还要排队抢锁**，高并发下性能断崖式下跌。

### 3. 双重检查锁（DCL，Double-Checked Locking）
```java
public class DclSingleton {
    // 必须加 volatile，禁止指令重排序！
    private static volatile DclSingleton instance;
    private DclSingleton() {}

    public static DclSingleton getInstance() {
        if (instance == null) {                      // 第一次检查：避免初始化后还走加锁路径
            synchronized (DclSingleton.class) {
                if (instance == null) {              // 第二次检查：防止多条线程同时穿过第一层后重复创建
                    instance = new DclSingleton();
                }
            }
        }
        return instance;
    }
}
```
- **高频深挖：为什么 `instance` 必须加 `volatile`？**
  - `instance = new DclSingleton()` 在字节码与 CPU 层面并非原子操作，会拆成三步：
    1. 分配对象内存空间；
    2. 调用构造方法初始化对象字段；
    3. 把内存地址赋值给 `instance` 引用（此时 `instance != null`）。
  - 如果不加 `volatile`，JIT 编译器或 CPU 可能把步骤 2 和步骤 3 **指令重排序**（先赋值引用、后初始化字段）。此时线程 B 走到第一次 `if (instance == null)` 看到非空直接返回，拿到的是一个**字段全是默认零值的“半初始化对象”**，直接引发诡异 NPE 或业务错乱。加上 `volatile` 会插入内存屏障，严禁步骤 2、3 越界重排。

### 4. 静态内部类（Bill Pugh Singleton / Initialization-on-Demand Holder）
```java
public class HolderSingleton {
    private HolderSingleton() {}

    private static class Holder {
        private static final HolderSingleton INSTANCE = new HolderSingleton();
    }

    public static HolderSingleton getInstance() {
        return Holder.INSTANCE;
    }
}
```
- **原理**：外部类加载时并不会触发静态内部类 `Holder` 的加载；只有首次调用 `getInstance()` 访问 `Holder.INSTANCE` 时，JVM 才加载并初始化 `Holder`，同时借助 JVM 类初始化锁天然保证线程安全与禁止指令重排。
- **评价**：**兼顾懒加载、零同步读取开销与代码简洁**，是需要懒加载且支持继承时的首选方案。

### 5. 枚举单例（Enum Singleton，《Effective Java》首推）
```java
public enum EnumSingleton {
    INSTANCE;

    public void doSomething() { /* 业务逻辑 */ }
}
```
- **原理**：枚举常量本质是 `public static final` 静态字段，由 JVM 保证全局唯一与线程安全，**并且天然免疫反射与反序列化破坏**（详见下节）。
- **唯一局限**：枚举默认饿汉式加载，且因为已隐式继承 `java.lang.Enum`，无法再继承其他父类（但可以实现接口）。

### 五种实现全景对比

| 实现方式 | 线程安全 | 懒加载 | 读取性能 | 防反射 / 反序列化 | 推荐度 |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **饿汉式** | 是 | 否 | 极高（无锁） | 否 | 轻量对象推荐 |
| **方法同步懒汉式** | 是 | 是 | 差（每次加锁） | 否 | 不推荐 |
| **DCL 双重检查锁** | 是（须 `volatile`） | 是 | 极高 | 否 | 需动态传参初始化时适用 |
| **静态内部类** | 是 | 是 | 极高 | 否 | **懒加载首选** |
| **枚举单例** | 是 | 否 | 极高 | **天然免疫** | **最安全首选** |

---

## 破坏单例的两大后门：反射与反序列化

除了枚举单例，上面前四种手写单例在 Java 中都可以被绕过：

1. **反射暴力破门**
   - 攻击方可通过 `Constructor.setAccessible(true)` 强行调用私有构造方法创建第二个实例。
   - **防线**：在私有构造器中加防重入检查（若 `instance != null` 直接抛出异常，但对懒加载在首次正常调用前先反射仍可能失效）；而 **JVM 在 `Constructor.newInstance()` 源码里硬编码禁止对 `Enum` 类型反射实例化**，直接抛出 `IllegalArgumentException: Cannot reflectively create enum objects`。
2. **反序列化克隆新对象**
   - 如果单例类实现了 `Serializable`，每次 `ObjectInputStream.readObject()` 都会在堆上分配一个全新的实例。
   - **防线**：在类中定义 `private Object readResolve() { return INSTANCE; }` 回调钩子，反序列化时直接替换为既有单例；而**枚举的反序列化走 `Enum.valueOf(Class, name)` 直接按名称查表返回既有常量**，彻底免疫。

> [!NOTE] 趣味冷知识：DCL 曾经在 Java 1.4 时代是“彻底坏掉的”
> 在 JDK 1.5（JSR-133 内存模型规范）落地之前，Java 的 `volatile` 语义并不够强，无法彻底阻止 `volatile` 写前后的普通变量初始化被重排。2000 年前后，包括 Doug Lea、Joshua Bloch、Bill Pugh 在内的一群 Java 大神联名发表了一篇著名论文《The "Double-Checked Locking is Broken" Declaration》，狠狠“封杀”了 DCL，直到 JDK 5 强化了 `volatile` 语义后 DCL 才正式沉冤得雪——而 Bill Pugh 也顺手普及了更优雅的“静态内部类”写法。

---

## 作用域边界与工程替代方案（Spring 单例 vs GoF 单例）

面试官非常喜欢把手写单例和 Spring 默认的 Singleton Bean 放在一起考，两者的核心差异必须一针见血：

| 对比维度 | GoF 经典单例 | Spring Singleton Bean |
| :--- | :--- | :--- |
| **唯一性作用域** | 单个 **ClassLoader**（同一 JVM 若被不同自定义 ClassLoader 加载，仍会出现多份） | 单个 **Spring IoC ApplicationContext 容器**（同类型在容器里配两个不同 `beanName` 就会有两个实例） |
| **创建控制权** | 类自己私有化构造器并管生命周期（硬编码耦合） | 容器通过反射/工厂统一创建并缓存到 `singletonObjects`（`ConcurrentHashMap`） |
| **可测试性与扩展性** | 差，难以 Mock 替换 | **极佳**，面向接口注入，测试时随意替换 Mock 实现 |
| **集群/分布式唯一性** | 仅限单进程内，多节点部署每个 JVM 各有一份 | 仅限单容器内，跨进程全局唯一需靠分布式锁或外部协调组件 |

**工程建议**：在 Spring 等依赖注入框架项目中，**优先用无状态 Bean + 默认容器单例 + 构造器注入**，把“全局唯一”的职责剥离给容器，不要自己到处写 `static getInstance()`。

---

## 常见面试追问与工程避坑

1. **为什么说“单 JVM 内静态单例也不一定绝对唯一”？**
   - Java 中一个类的唯一标识是 **“全限定类名 + 加载它的 ClassLoader”**。在 Tomcat 多 Web 应用或 OSGi 插件化热部署场景下，如果同一个单例类被两个互不委派的自定义 `ClassLoader` 分别加载，就会在同一 JVM 内存里诞生两个独立的静态单例。
2. **单例对象里存可变业务状态会出什么事故？**
   - 单例实例被所有请求线程共享。如果开发者顺手在单例 Service 里定义了一个非线程安全的成员变量（如 `private SimpleDateFormat sdf` 或 `private List<String> tempCache`），高并发下立刻出现数据串台、结果错乱甚至死循环。**单例对象要么完全无状态，要么内部共享状态必须严格做好并发同步**。
