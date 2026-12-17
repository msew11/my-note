---
domain: Netty
module: 总览
status: 已整理
interview: true
---

# 00-Netty 知识体系总览

> [!INFO] 学习路线
> 按照 **I/O 模型与底层基础 → 核心架构与线程模型 → 内存管理与零拷贝 → 编解码与协议设计 → 高可用与实战调优** 的顺序逐篇攻克，理清高并发网络编程与游戏服务器长连接通信的底层逻辑。

## 模块一：I/O 模型与底层基础
- [[01-Java BIO、NIO 与 epoll 多路复用原理]]

## 模块二：核心架构与线程模型
- [[02-Netty Reactor 线程模型（EventLoopGroup 与单线程无锁化）]]
- [[03-Channel、Pipeline 与 ChannelHandler 责任链机制]]

## 模块三：内存管理与零拷贝
- [[04-ByteBuf 结构设计与内存池原理（PooledByteBufAllocator）]]
- [[05-Netty 零拷贝（Zero-Copy）实现机制]]

## 模块四：编解码与协议设计
- [[06-TCP 粘包拆包问题与 Netty 编解码器（Protobuf 实战）]]

## 模块五：高可用与实战调优
- [[07-Netty 心跳检测（IdleStateHandler）与断线重连机制]]
- [[08-Netty 高并发调优、FastThreadLocal 与 HashedWheelTimer]]
