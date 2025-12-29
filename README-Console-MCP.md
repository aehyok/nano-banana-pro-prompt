# Console Logger MCP 系统

一个完整的浏览器控制台日志捕获和分析系统，通过 MCP 协议实现浏览器与 AI 的无缝集成。

## 🎯 功能特点

- ✅ 自动捕获所有浏览器 console 日志
- 📡 自动发送到 MCP 服务器
- 🤖 一键在 AI 聊天窗口查看和分析日志
- 💾 持久化存储历史会话
- 🔍 智能日志格式化和分类
- ⚡ 遇到错误时实时发送

## 📦 系统架构

```
浏览器应用
    ↓ (自动捕获)
Console MCP Client (lib/console-mcp-client.ts)
    ↓ (HTTP POST 每3秒)
Next.js API Route (app/api/console-logs/route.ts)
    ↓ (保存到文件)
console-logger-mcp/logs/current-session.json
    ↑ (MCP 工具读取)
Console Logger MCP Server
    ↑ (AI 调用工具)
AI 聊天窗口
```

## 🚀 快速开始

### 1. 安装 MCP 服务器

```bash
cd console-logger-mcp
npm install
npm run build
```

### 2. 配置 MCP 客户端

在你的 IDE 的 MCP 配置中添加（位置因 IDE 而异）：

**Windows:**

```json
{
  "mcpServers": {
    "console-logger": {
      "command": "node",
      "args": [
        "h:\\github\\nano-banana-pro-prompt\\console-logger-mcp\\dist\\index.js"
      ]
    }
  }
}
```

**macOS/Linux:**

```json
{
  "mcpServers": {
    "console-logger": {
      "command": "node",
      "args": [
        "/path/to/nano-banana-pro-prompt/console-logger-mcp/dist/index.js"
      ]
    }
  }
}
```

### 3. 在浏览器应用中启用

编辑你的主布局文件（如 `app/layout.tsx`）：

```typescript
"use client";

import { useEffect } from "react";
import { initializeConsoleMCPClient } from "@/lib/init-console-mcp-client";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    // 初始化 Console MCP Client
    initializeConsoleMCPClient();
  }, []);

  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
```

### 4. 开始使用！

现在：

- 你的应用中的所有 `console.log/warn/error/info/debug` 都会被自动捕获
- 日志每 3 秒自动发送到 MCP 服务器
- 遇到错误时会立即发送

## 💡 在 AI 聊天窗口查看日志

### 方法 1: 使用 workflow（推荐）

在 AI 聊天窗口直接输入：

```
/get-logs
```

AI 会自动获取日志并显示格式化的分析报告！

### 方法 2: 直接询问

直接对 AI 说：

```
请获取并分析浏览器控制台日志
```

AI 会调用 MCP 工具获取日志。

## 📊 日志格式

AI 会看到这样的格式化日志：

```markdown
# 🔍 浏览器控制台日志

**会话 ID**: 1735413521234-abc123
**生成时间**: 2025-12-29 00:45:21
**总日志数**: 25
**错误数**: 2 ❌
**警告数**: 5 ⚠️
**当前页面**: http://localhost:3000/dashboard

---

## 📋 日志详情

### ❌ [ERROR] 00:45:15

TypeError: Cannot read property 'foo' of undefined

**堆栈跟踪**:
```

Error
at Component.tsx:45
at renderComponent
...

```

**页面**: http://localhost:3000/dashboard

---
```

## 🛠️ 可用命令

### 浏览器控制台命令

```javascript
// 立即发送所有日志到 MCP 服务器
sendConsoleLogs();

// 清空本地日志缓存
clearConsoleLogs();
```

### AI 聊天窗口命令

```
/get-logs          - 获取当前会话日志
```

直接对 AI 说话（AI 会自动调用相应的 MCP 工具）：

```
- "获取控制台日志"
- "显示浏览器日志"
- "分析最近的错误"
- "清空日志"
- "列出所有历史会话"
```

## 🔧 MCP 工具列表

MCP 服务器提供以下工具：

1. **`get_logs`** - 获取当前会话的所有日志
2. **`save_logs`** - 保存日志（由 API 自动调用）
3. **`clear_logs`** - 清空当前会话
4. **`list_sessions`** - 列出历史会话
5. **`get_session`** - 获取指定历史会话的日志

## 📁 文件结构

```
nano-banana-pro-prompt/
├── console-logger-mcp/          # MCP 服务器
│   ├── src/
│   │   └── index.ts            # MCP 服务器核心代码
│   ├── logs/                   # 日志存储目录
│   │   ├── current-session.json  # 当前会话
│   │   └── history/            # 历史会话
│   ├── package.json
│   └── tsconfig.json
├── lib/
│   ├── console-mcp-client.ts   # 浏览器客户端
│   └── init-console-mcp-client.ts  # 初始化配置
├── app/
│   └── api/
│       └── console-logs/
│           └── route.ts        # API 路由
└── .agent/
    └── workflows/
        └── get-logs.md         # Workflow 定义
```

## 🎓 使用场景

### 场景 1: 实时调试

1. 在浏览器中使用应用
2. 遇到错误时，立即切换到 AI 聊天窗口
3. 运行 `/get-logs`
4. AI 显示错误并提供修复建议

### 场景 2: 性能分析

```javascript
console.time("render");
// ... 你的代码 ...
console.timeEnd("render");

console.log("Memory usage:", performance.memory);
```

然后在 AI 聊天窗口运行 `/get-logs`，AI 会分析性能数据。

### 场景 3: 用户反馈

用户报告问题时：

1. 让用户重现问题
2. 后台自动记录日志
3. 你运行 `/get-logs` 查看用户遇到的具体错误
4. AI 帮你分析并提供解决方案

### 场景 4: 历史回溯

```
AI: "列出所有历史会话"
```

AI 会显示所有历史会话，你可以选择查看特定会话的日志。

## ⚙️ 配置选项

### 浏览器客户端配置

在 `lib/init-console-mcp-client.ts` 中修改：

```typescript
initConsoleMCPClient({
  // API 端点
  apiEndpoint: "/api/console-logs",

  // 发送间隔（毫秒）
  sendInterval: 3000, // 调整发送频率
});
```

### API 路由配置

如果需要，可以在 `app/api/console-logs/route.ts` 中添加：

- 身份验证
- 速率限制
- 日志过滤
- 敏感信息脱敏

## 🔒 安全和隐私

- ✅ 日志仅保存在本地文件系统
- ✅ 不会发送到外部服务器
- ✅ 可以随时清空日志
- ⚠️ 注意不要在 console.log 中输出敏感信息（密码、令牌等）

## 🚨 故障排除

### 日志没有出现在 AI 聊天窗口

1. 检查 MCP 服务器是否正在运行
2. 检查浏览器网络面板，确认日志正在发送到 `/api/console-logs`
3. 检查 `console-logger-mcp/logs/current-session.json` 文件是否存在
4. 尝试重启 IDE 以重新加载 MCP 配置

### API 路由返回 404

1. 确认文件路径正确：`app/api/console-logs/route.ts`
2. 重启 Next.js 开发服务器
3. 检查 Next.js 版本（需要 App Router 支持）

### MCP 工具调用失败

1. 检查 MCP 服务器是否已编译：`npm run build`
2. 检查 IDE 的 MCP 配置路径是否正确
3. 查看 MCP 服务器日志（如果有的话）

## 📝 开发建议

1. **定期清理日志** - 使用 `clearConsoleLogs()` 保持日志相关性
2. **有意义的日志** - 使用清晰的日志消息，方便 AI 理解
3. **错误上下文** - 在 error 附近添加相关信息
4. **分类使用** - 正确使用 log/info/warn/error 级别
5. **避免敏感信息** - 不要记录密码、令牌等

## 🎉 工作流程示例

```
# 开发者视角

1. 编写代码
   console.log('User clicked button', { userId: 123 });

2. 测试应用
   （浏览器自动捕获日志）

3. 遇到错误
   ❌ TypeError: ...

4. 切换到 AI 聊天窗口
   输入: /get-logs

5. AI 分析日志
   "我看到了一个 TypeError，问题在 Component.tsx:45..."
   "建议添加空值检查：if (data) { ... }"

6. 修复代码
   （应用 AI 的建议）

7. 验证修复
   清空日志，重新测试，再次获取日志确认问题已解决
```

## 📄 许可

MIT

---

**🌟 享受无缝的浏览器日志分析体验！**
