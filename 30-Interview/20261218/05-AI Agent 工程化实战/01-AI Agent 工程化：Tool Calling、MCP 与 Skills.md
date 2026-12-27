---
domain: Interview
module: 05-AI Agent 工程化实战
status: 已整理
interview: true
---

# 01-AI Agent 工程化：Tool Calling、MCP 与 Skills

## 一句话讲清楚
**AI Agent = 大模型（大脑）+ 记忆/上下文 + 工具调用（手脚）**；其中 **Tool Calling** 解决模型“能调用外部能力”，**MCP** 统一工具接入协议，**Skills** 封装可复用的领域工作流与规范。

---

## 核心原理与底层机制

### 1. Tool Calling（工具调用）闭环
1. **声明**：宿主程序把可用工具的名称、描述、JSON Schema 参数定义传给 LLM。
2. **决策**：LLM 根据用户意图决定是否调用工具，并输出结构化的 `tool_call`（函数名 + 参数）。
3. **执行与回填**：宿主程序在本地/沙箱执行真实工具（查库、读文件、调 API），把结果作为 `tool_result` 塞回上下文，LLM 基于真实结果继续推理或给出最终回答。

### 2. 上下文工程（Context Engineering）
- **核心痛点**：模型上下文窗口有限，且塞入过多无关信息会导致“注意力分散（Lost in the Middle）”和 Token 浪费。
- **工程实践**：
  - **按需加载**：先定位（`grep` / 索引）再读局部代码片段，不整库全读；
  - **记忆分层**：短期对话历史 + 长期结构化记忆（如 `MEMORY.md`）+ 外部知识库检索；
  - **上下文压缩（Compact）**：长会话定期摘要，保留关键决策与当前状态。

### 3. MCP 与 Skills 的定位分工
- **MCP（Model Context Protocol）**：AI 时代的“USB-C 接口标准”，把数据源（Git、数据库、文件系统、内部系统）统一包装成标准化的 Tools/Resources，让不同 Agent 宿主都能即插即用。
- **Skills（技能包）**：把**特定领域的 SOP、最佳实践、脚本工具和约束条件**打包成 `SKILL.md` + 配套脚本，让 Agent 在遇到对应任务时按需加载并严格执行（如代码审查 Skill、知识库整理 Skill）。

---

## 常见面试追问与坑点

1. **Agent 执行多步复杂任务时，如何保证可控性和安全性？**
   - ① **权限隔离**：读操作与写操作分离，高危操作（删库、推送、改生产配置）需人工确认（Human-in-the-Loop）；
   - ② **结构化输出与校验**：对工具参数做 Schema 校验，失败时把明确错误信息返回给模型自纠。
