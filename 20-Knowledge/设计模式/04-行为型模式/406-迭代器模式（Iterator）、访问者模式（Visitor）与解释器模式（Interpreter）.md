---
domain: 设计模式
module: 行为型模式
---

# 406-迭代器模式（Iterator）、访问者模式（Visitor）与解释器模式（Interpreter）

这是 GoF 23 种设计模式中最后三位行为型模式。它们在现代语言里的地位呈现鲜明的两极分化：**迭代器**因为太基础已被直接融进各大语言的语法糖（`for-each`）里；而**访问者**与**解释器**则属于高度特化的“特种武器”——平时几乎用不到，但一旦碰上编译器 AST 遍历或轻量规则引擎，或者面试被追问“Java 为什么不支持真多态双分派”，就能直接拉开技术深度。

---

## 迭代器模式（Iterator）：把遍历算法从集合结构里抽离

### 核心定位
容器的底层物理结构五花八门：连续数组（`ArrayList`）、双向链表（`LinkedList`）、红黑树（`TreeSet`）、哈希桶（`HashMap`）、图或自定义分页游标。如果不抽象遍历过程，调用方就必须根据每种容器的内部字段手写不同的遍历代码——不仅暴露了容器内部实现，而且把 `List` 换成 `Set` 时所有遍历代码全要重写。

**迭代器模式** 通过在集合接口上暴露 `iterator()`（结合 [[202-工厂模式家族（简单工厂、工厂方法与抽象工厂）#三大工厂模式的逐级演进与核心差异|工厂方法模式]]）返回一个统一的游标对象（`hasNext()`、`next()`、`remove()`），把**“数据怎么存”**和**“数据怎么遍历”**彻底拆开：
- 调用方永远只用同一套 `for (E item : collection)` 语法糖遍历任意容器；
- 同一个复杂集合（比如树或图）还能同时对外提供多种不同遍历策略的迭代器（前序、中序、层序、BFS、DFS），且多个线程/游标各自独立推进互不干扰。

### 高频面试深挖：遍历集合时删除元素为什么会抛 `ConcurrentModificationException`？
这是 Java 迭代器最著名的 **`fail-fast`（快速失败）机制**：
- 集合内部维护一个修改版本号 **`modCount`**，每次增删元素都会 `modCount++`；
- 创建迭代器时，迭代器把当前的 `modCount` 拍一份快照记作 **`expectedModCount`**；
- 每次调用 `next()` 时先核对 `modCount == expectedModCount`，如果发现遍历途中有人绕过迭代器直接调了 `list.remove(x)` 导致两者不等，立刻抛出 `ConcurrentModificationException` 止损，防止遍历出跳过元素或脏数据！
- **正确做法**：遍历中删除必须调用迭代器自己的 **`iterator.remove()`**（它会在删除后同步更新 `expectedModCount`），或使用 `Collection.removeIf(...)`；若需并发遍历安全，则使用基于快照的 `fail-safe` 集合（如 `CopyOnWriteArrayList`）。

---

## 访问者模式（Visitor）：用双分派解决“结构稳定、操作常变”难题

### 痛点：当数据结构很稳定，但新业务操作源源不断时
假设你在写一个文档处理引擎（或编译器 AST 抽象语法树），底层元素类型非常稳定，就那么几种：`PdfFile`、`WordFile`、`PptFile`（或者 AST 里的 `IfNode`、`LoopNode`、`ExprNode`）。
但产品不断提新操作需求：今天要给它们加“提取纯文本”，明天加“压缩文件”，后天加“敏感词扫描”，下周加“统计字数与图片数”。

如果每次都直接去改 `PdfFile`、`WordFile`、`PptFile` 三个类加新方法：
- 文件类会越来越臃肿，塞满彼此无关的功能，严重违背 [[101-设计模式的本质与七大面向对象设计原则（SOLID、迪米特与组合优于继承）#SOLID 五大原则：用大白话讲清因果与取舍|单一职责（SRP）与开闭原则（OCP）]]。

### 核心难点：为什么不能直接用方法重载？——单分派 vs 双分派
直觉上你会想：“那我抽一个 `Extractor` 类，写三个重载方法 `extract(PdfFile)`、`extract(WordFile)`、`extract(PptFile)` 不就行了？”
**在 Java 里这样行不通！** 看下面这段代码：
```java
List<ResourceFile> files = List.of(new PdfFile(), new WordFile());
Extractor extractor = new Extractor();
for (ResourceFile file : files) {
    // 编译报错！Java 是“单分派”语言：方法重载在【编译期】只看参数的静态类型 ResourceFile，
    // 根本不会在运行期根据 file 的真实类型动态匹配 extract(PdfFile)！
    extractor.extract(file);
}
```
- **单分派（Single Dispatch）**：Java / C++ / C# 只根据**方法调用者（接收者）的运行时类型**做一次动态多态分发（`override`），而**方法参数的类型绑定在编译期就写死了**（`overload`）。
- **双分派（Double Dispatch）——访问者模式的灵魂黑魔法**：既然一次动态分发不够，那就**主动来回踢两脚球，做两次多态分发**！
  ```java
  // 第一脚（第一次动态分发）：根据 file 的真实运行时类型，动态进入 PdfFile.accept()
  public class PdfFile implements ResourceFile {
      @Override
      public void accept(FileVisitor visitor) {
          // 第二脚（第二次动态分发）：此时 this 的编译期静态类型已经是精准的 PdfFile！
          // 同时结合 visitor 的运行时具体类型（压缩器 or 扫描器），精准落到目标方法！
          visitor.visit(this);
      }
  }
  ```
通过 `file.accept(visitor)` → `visitor.visit(this)` 这记精巧的二传手，以后每新增一种业务操作（如 `WatermarkVisitor`），只需新建一个 `Visitor` 实现类，**所有文件元素类一行不改**！

### 访问者模式的致命取舍（为什么日常业务极少用）
访问者模式是一把典型的**“跷跷板”**：
- **新增一种操作（加一个 `Visitor` 类）**：极其轻松，完美符合 OCP；
- **新增一种元素类型（如新增 `ExcelFile`）**：**极其痛苦**！必须修改 `FileVisitor` 接口及所有已有的 `Visitor` 实现类，全部补上 `visit(ExcelFile)`！
- **适用边界**：仅适合**元素类型极其固定、但施加其上的操作经常扩展**的领域——如编译器/静态分析器的 AST 遍历（`ASM` 字节码框架的 `ClassVisitor`/`MethodVisitor`、Java NIO 的 `FileVisitor`）。

> [!NOTE] 趣味冷知识：现代 Java 21 的模式匹配正在“降维打击”访问者模式
> 访问者模式之所以显得晦涩绕弯，本质上是在为 Java 早期缺乏“双分派与代数数据类型（ADT）”打补丁。从 Java 21 正式转正的 **`sealed interface`（密封类） + `switch` 模式匹配** 后，如果你确定元素类型封闭且固定，直接写 `switch (file) { case PdfFile p -> ...; case WordFile w -> ...; }` 不仅编译器能自动检查是否穷举所有子类（防漏写），还彻底省去了绕晕人的 `accept`/`visit` 乒乓球！

---

## 解释器模式（Interpreter）：轻量 DSL 规则解析与性能红线

### 核心定位
如果业务里有一套反复出现的**微型领域语言（DSL）**——比如告警触发条件表达式 `cpu_usage > 85 && (mem_usage > 90 || load_5m > 4)`、风控标签筛选表达式、或者极简的数学/正则/Cron 表达式——把语法里的每一条规则拆成终结符表达式（如变量、常量比较）和非终结符表达式（如 `AND`、`OR`、`NOT`），利用 [[303-外观模式（Facade）、桥接模式（Bridge）与组合模式（Composite）#组合模式（Composite）：用一套接口递归统吃“树形部分-整体”|组合模式]] 拼成一棵**语法树（AST）**，调用根节点的 `interpret(context)` 递归求值，这就是**解释器模式**。

### 工程实战红线：什么时候千万别自己手写解释器？
- **手写解释器的适用上限**：仅限语法极其简单（不超过 5~10 条规则）、变化极少的微型内部规则；
- **复杂度与性能痛点**：语法一旦稍微复杂（支持括号优先级、函数嵌套、类型转换、报错行号定位），手写解释器会瞬间演变成灾难性的类爆炸，且递归解释执行性能远不如编译执行；
- **生产替代方案**：真实项目里直接用成熟表达式引擎——如 **Spring SpEL**、**AviatorScript**、**MVEL**、**QLExpress**、**Groovy**，或者直接上专业词法/语法生成器 **ANTLR**，绝不要在业务系统里从零造一门编程语言。

---

## 常见面试追问与工程避坑

1. **为什么说访问者模式在一定程度上会破坏元素的封装？**
   - 因为操作逻辑被搬出了元素类，放进了外部的 `Visitor` 里；为了让 `Visitor` 干活，元素类往往不得不对外暴露更多原本私有的内部状态读取方法。所以只有当“频繁新增外部操作”的收益远大于“轻微暴露读接口”的代价时，才值得采用访问者模式。
2. **自定义集合类如果要实现 `Iterable<T>`，怎样设计既支持 `for-each` 又避免外部修改损坏遍历？**
   - 优先让 `iterator()` 每次调用都返回**全新的独立游标实例**（严禁把集合自身作为迭代器共享游标状态，否则嵌套 `for-each` 会直接串台崩溃）；如果集合本身允许可变修改，像 JDK `ArrayList` 那样维护 `modCount` 做 `fail-fast` 检查，或者对不可变集合直接返回只读视图迭代器（`remove()` 抛出 `UnsupportedOperationException`）。
