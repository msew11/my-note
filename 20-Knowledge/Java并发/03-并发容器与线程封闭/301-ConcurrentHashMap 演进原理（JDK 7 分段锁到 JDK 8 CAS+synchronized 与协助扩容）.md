---
domain: Java并发
module: 并发容器与线程封闭
status: 已整理
interview: true
---

# 301-ConcurrentHashMap 演进原理（JDK 7 分段锁到 JDK 8 CAS+synchronized 与协助扩容）

`HashMap` 是 Java 中使用频率最高的容器，但它完全不是线程安全的；而古老的 `Hashtable` 与 `Collections.synchronizedMap()` 对整张表加一把大锁，并发读都要互相排队。**`ConcurrentHashMap`** 则是 Java 并发容器设计的教科书级范本——从 JDK 7 到 JDK 8 的重构几乎浓缩了整个 JUC 演进的核心思想：**不断压窄锁粒度、能无锁就 CAS、把扩容从单线程瓶颈改造成多线程协作**。

---

## 从 HashMap 并发事故到 JDK 7 分段锁的局限

### 1. 为什么不能在多线程下裸用 `HashMap`？
- **JDK 7 扩容头插法死循环**：两条线程同时触发 `resize()`，头插法会反转链表顺序，极易把节点首尾相连拧成**环形链表**，后续 `get()` 命中该桶直接让 CPU 飙到 100%；
- **JDK 8 虽改为尾插法消除成环，依然线程不安全**：多线程同时执行 `put()` 时会发生**数据覆盖丢失**（两线程同时判断同一桶为空并写入）、`++size` 计数不准以及树化/扩容过程中的结构破坏。

### 2. JDK 7 分段锁（`Segment`）设计与痛点
JDK 7 采用 **`Segment[]` + `HashEntry[]`** 两级数组：每个 `Segment` 继承自 `ReentrantLock`，默认把整张表切成 **16 个独立分段**，操作不同分段的线程互不阻塞。
- **三大局限**：
  1. **并发度上限写死**：`Segment[]` 数组长度初始化后无法扩容（默认 16），即使数据涨到千万级、服务器有 64 核，最大写并发仍被锁死在 16；
  2. **二次哈希与额外内存开销**：每次查找都要先定位 `Segment` 再定位 `HashEntry`，每个 `Segment` 还要额外携带一把 `ReentrantLock`；
  3. **长链表退化**：哈希冲突严重时仍停留在 $O(N)$ 链表遍历。

---

## JDK 8 底层架构：CAS 空桶写入 + synchronized 桶头锁

JDK 8 彻底抛弃 `Segment` 分段锁，回归和 `HashMap` 一致的 **`Node[]` + 链表 + 红黑树（`TreeBin`）** 扁平结构，并将锁粒度直接下沉到**每一个哈希桶的头节点**（理论上数组有多长，并发度就有多高）：

![[301-ConcurrentHashMap读写链路与多线程协助扩容架构图.excalidraw.md]]

### 1. `putVal()` 四步核心链路
1. **空校验与扰动哈希**：严格**禁止 `key == null` 或 `value == null`**（原因见文末面试追问），用 `spread(key.hashCode())` 将高 16 位异或低 16 位并屏蔽符号位（保证普通节点 `hash >= 0`，负数留给特殊状态节点）。
2. **空桶无锁写入**：如果桶位 `tabAt(tab, i) == null`，直接通过 **`CAS`** 原子把新 `Node` 放进槽位——**完全不加锁**！
3. **遇扩容则出手协助**：如果读到桶头节点 `f.hash == MOVED (-1)`，说明它是一个 **`ForwardingNode`**（该桶已迁往新表），当前写线程不会傻等，而是主动调用 **`helpTransfer()`** 加入多线程扩容大军。
4. **普通冲突桶级加锁**：仅对当前桶的头节点 `f` 加 **`synchronized (f)`**，遍历链表尾插或写入红黑树；当链表长度 `>= 8` 且数组长度 `>= 64` 时触发树化（表长 `< 64` 优先扩容而非树化）。

### 2. 为什么 JDK 8 反过来用 `synchronized` 替代了 `ReentrantLock`？
- **内存占用更省**：数组里每个桶头节点都可能成为锁对象。如果每个桶都挂一个 `ReentrantLock`（继承 AQS 含等待队列指针等几十字节），内存开销极大；而 `synchronized` 直接复用对象头里本来就有的 [[201-synchronized 底层原理、对象头 Mark Word 与锁升级演进#64 位对象头 Mark Word 与锁状态编码|Mark Word]]，零额外对象内存；
- **JVM 锁优化加持**：经过 JDK 1.6+ 的轻量级锁、适应性自旋和锁消除优化，在桶级低竞争场景下 `synchronized` 性能已完全不输 `ReentrantLock`。

### 3. `get()` 为什么可以做到全程无锁？
`Node` 的 **`volatile V val`** 和 **`volatile Node<K,V> next`** 以及数组引用 **`volatile Node<K,V>[] table`** 全部带有 `volatile` 语义（结合 `Unsafe.getObjectVolatile` 读取数组元素），依靠 [[102-JMM 内存模型、Happens-Before 与 volatile 底层原理#volatile 底层原理：内存屏障与 DCL 双重检查锁|volatile 可见性与禁止重排]] 保证读线程总能看到最新写入的结果；如果恰好撞上扩容中的 `ForwardingNode`，`ForwardingNode.find()` 会自动把查询透明转发到 `nextTable` 新表。

---

## sizeCtl 状态位与多线程分段协助扩容（helpTransfer）

`ConcurrentHashMap` 最精妙的源码当属 **`private transient volatile int sizeCtl`** 与多线程并发扩容：

| `sizeCtl` 取值 | 状态语义 |
| :--- | :--- |
| **`-1`** | 正在初始化数组 `table`（通过 CAS 抢到 `-1` 的线程执行初始化，其余线程 `Thread.yield()` 让出 CPU） |
| **`-(1 + N)`**（高 16 位戳记 + 低 16 位线程数） | 正在扩容中，当前有 `N` 条线程在协作搬迁数据 |
| **`0`** | 默认初始值，尚未初始化 |
| **`> 0`** | 未初始化时表示初始容量；初始化完成后表示**下一次触发扩容的阈值**（默认 `0.75 * capacity`） |

### 多线程如何做到既并发迁移、又不重复不遗漏？
- **步长切分（`stride`）**：根据 CPU 核数计算每条线程每次认领的桶区间步长（最小为 **16 个桶**），维护全局游标 `transferIndex`（从数组最大下标 `N` 倒着往 `0` 推进）。
- **CAS 抢任务区间**：每条进入 `transfer()` 的线程通过 CAS 把 `transferIndex` 减去 `stride`，独占认领一段连续桶区间（例如线程 A 搬 `[32..47]`，线程 B 搬 `[16..31]`），彼此毫无交集。
- **逐桶迁移 + 占位转发**：对认领区间内的每个桶加 `synchronized (f)`，利用 `hash & n` 是否为 `0` 把原链表无拷贝拆分成**低位链（原索引 `i`）**和**高位链（新索引 `i + n`）**放入 `nextTable`，随后在旧表该槽位放上一枚 **`ForwardingNode`（`hash = -1`）** 标记“此桶已搬完”。
- **最后一个撤退的线程收尾**：当所有区间都迁移完毕、最后一个退出 `transfer()` 的线程将 `table` 切换为 `nextTable` 并更新 `sizeCtl` 为新阈值。

---

## 高并发计数（CounterCell）与弱一致性设计

1. **借鉴 `LongAdder` 的分段计数（`addCount` / `size()`）**：
   - 如果每次 `put/remove` 都去 CAS 修改同一个 `volatile long baseCount`，高并发下它会沦为整张表的性能瓶颈。
   - JDK 8 直接把 [[103-CAS 无锁化原理、原子类家族与 LongAdder 分段累加#LongAdder 高并发分段累加原理|LongAdder 的分段思想]] 搬了进来：维护 `baseCount` + `@Contended CounterCell[] counterCells`，有竞争就分散到线程专属槽位累加；调用 `size()` 或 `mappingCount()`（推荐，返回 `long` 防 `int` 溢出）时汇总 `baseCount + Σ CounterCell[i].value`——因此 **`size()` 返回的是瞬时近似值而非强一致快照**。
2. **弱一致性迭代器**：遍历 `ConcurrentHashMap` 时**不会抛出 `ConcurrentModificationException`（非 Fail-Fast）**，迭代过程中其他线程新增或修改的元素可能可见也可能不可见，这是为了保证高并发读写零全局阻塞所做的明确取舍。

---

## 常见面试追问与坑点

1. **为什么 `HashMap` 允许 `null` 键和 `null` 值，而 `ConcurrentHashMap` 严格禁止？**
   - **避免并发场景下的二义性（Ambiguity）**！当 `map.get(k)` 返回 `null` 时，有两种可能：① key 根本不存在；② key 存在但对应的 value 是 `null`。在单线程 `HashMap` 中可以再调一次 `containsKey(k)` 区分；但在多线程并发环境下，`get(k)` 和 `containsKey(k)` 之间可能已有其他线程删改了该 key，**二次检查依然无法给出可靠答案**。因此 Doug Lea 在设计并发 Map 时直接干脆禁止了 `null` 键值。
2. **复合操作（如 `if (!map.containsKey(k)) map.put(k, v)`）在 `ConcurrentHashMap` 上是线程安全的吗？**
   - **不安全！** `ConcurrentHashMap` 只保证**单个方法调用**的原子性，两次调用之间没有锁保护。正确做法是使用内置原子复合方法：**`putIfAbsent()`、`computeIfAbsent()`、`merge()`、`replace(k, oldV, newV)`**。
   - **额外避坑（JDK 8 死循环坑）**：在 JDK 8 中，`computeIfAbsent(k1, ...)` 的 lambda 回调内部如果**递归修改了哈希落到同一个桶的另一个键 `k2`**，会因为重复抢占桶锁或 `ReservationNode` 占位导致死锁/死循环（JDK 9+ 已改为抛 `IllegalStateException`）。
