---
description: 获取浏览器控制台日志
---

这个 workflow 使用 MCP 服务器获取浏览器控制台日志并显示在聊天窗口中。

## 使用方法

1. 确保你的浏览器应用已启用 Console MCP Client（在 layout.tsx 中初始化）
2. 在浏览器中使用应用，所有 console.log 会被自动捕获
3. 在 IDE 聊天窗口运行 `/get-logs`
4. AI 会显示格式化的日志并提供分析

## 技术细节

浏览器通过以下流程发送日志：

```
浏览器 console.log
    ↓
Console MCP Client (自动捕获)
    ↓
POST /api/console-logs (每3秒或遇错误时)
    ↓
保存到 console-logger-mcp/logs/current-session.json
    ↓
MCP Server 读取文件
    ↓
AI 调用 get_logs 工具
    ↓
显示在聊天窗口
```

## 步骤

// turbo-all

1. 使用 MCP 工具获取日志并显示

请帮我获取并分析浏览器控制台日志。如果有错误，请提供修复建议。
