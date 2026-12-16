---
domain: Redis
module: 核心数据结构与底层编码
status: 已整理
interview: false
---

# 02a-Redis 常用命令与命名规律速查

## 命名规律
Redis 命令通常遵循 **“首字母代表数据类型 + 操作名”**：
- **无前缀 / 通用**：多为 String 或全局键操作（`SET`、`GET`、`DEL`、`EXPIRE`）
- **`L` 开头**：List（`LPUSH`、`RPOP`、`LRANGE`）
- **`H` 开头**：Hash（`HSET`、`HGET`、`HGETALL`）
- **`S` 开头**：Set（`SADD`、`SREM`、`SMEMBERS`）
- **`Z` 开头**：ZSet（`ZADD`、`ZSCORE`、`ZRANGE`）

---

## 五大类型常用命令速查

### 1. String（字符串）
| 命令 | 作用 | 示例 |
| :--- | :--- | :--- |
| `SET` / `GET` | 设置 / 获取值 | `SET user:1 "Tom" EX 60`（60 秒过期） |
| `SETNX` | 仅当 key 不存在时设置（常用于分布式锁） | `SET lock:order 1 NX EX 10` |
| `INCR` / `DECR` | 原子自增 / 自减 1（计数器） | `INCR article:100:views` |
| `MSET` / `MGET` | 批量设置 / 获取（减少网络往返） | `MGET k1 k2 k3` |

### 2. List（列表）
| 命令 | 作用 | 示例 |
| :--- | :--- | :--- |
| `LPUSH` / `RPUSH` | 从左端 / 右端插入元素 | `LPUSH queue:msg "m1" "m2"` |
| `LPOP` / `RPOP` | 从左端 / 右端弹出元素 | `RPOP queue:msg` |
| `LRANGE` | 获取指定下标范围元素 | `LRANGE queue:msg 0 -1`（查全部） |
| `LLEN` | 获取列表长度 | `LLEN queue:msg` |

### 3. Hash（哈希）
| 命令 | 作用 | 示例 |
| :--- | :--- | :--- |
| `HSET` / `HGET` | 设置 / 获取单个字段 | `HSET user:1 name "Tom" age 18` |
| `HMGET` / `HGETALL` | 批量获取字段 / 获取全部字段 | `HGETALL user:1`（大 Key 慎用） |
| `HDEL` | 删除指定字段 | `HDEL user:1 age` |
| `HINCRBY` | 对某个数值字段原子增减 | `HINCRBY cart:101 item:5 1` |

### 4. Set（集合）
| 命令 | 作用 | 示例 |
| :--- | :--- | :--- |
| `SADD` / `SREM` | 添加 / 删除元素（自动去重） | `SADD tags:1 "java" "redis"` |
| `SISMEMBER` | 判断元素是否存在 | `SISMEMBER tags:1 "redis"` |
| `SMEMBERS` | 获取所有元素（大 Key 慎用） | `SMEMBERS tags:1` |
| `SINTER` / `SUNION` / `SDIFF` | 交集 / 并集 / 差集（共同好友） | `SINTER u1:friends u2:friends` |

### 5. ZSet（有序集合）
| 命令 | 作用 | 示例 |
| :--- | :--- | :--- |
| `ZADD` | 添加或更新成员及分数 | `ZADD rank 100 "Alice" 200 "Bob"` |
| `ZSCORE` | 查询成员分数（O(1)） | `ZSCORE rank "Alice"` |
| `ZRANK` / `ZREVRANK` | 查升序 / 降序排名（从 0 开始） | `ZREVRANK rank "Bob"` |
| `ZRANGE` / `ZREVRANGE` | 按排名区间获取（`WITHSCORES` 带分数） | `ZREVRANGE rank 0 9 WITHSCORES` |
| `ZRANGEBYSCORE` | 按分数区间获取 | `ZRANGEBYSCORE rank 100 300` |

---

## 通用键管理与线上排查命令
- **`EXPIRE key seconds` / `TTL key`**：设置过期时间 / 查看剩余秒数（`-1` 永不过期，`-2` 已过期）。
- **`UNLINK key`**：**异步非阻塞删除**（推荐替代 `DEL` 删除大 Key）。
- **`SCAN cursor MATCH pattern COUNT n`**：**渐进式遍历**匹配的 Key（线上严禁用 `KEYS *` 阻塞主线程）。
- **`TYPE key` / `OBJECT ENCODING key`**：查看对外数据类型 / 查看实际底层编码（如 `listpack`、`hashtable`、`skiplist`）。

---

## 相关笔记
- [[00-Redis 知识体系总览]]
- [[02-Redis 常见数据结构与底层编码（SDS、Hash、ZSet 等）]]
