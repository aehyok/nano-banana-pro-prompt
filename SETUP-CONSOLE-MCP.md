# Console MCP 系统快速配置指南

## 🎯 你现在需要做什么

我已经在你的项目中添加了完整的 Console MCP 系统和测试日志。现在只需要 **2 个步骤** 就能让它工作：

## 步骤 1: 配置 MCP 服务器

在你的 IDE 的 MCP 配置文件中添加 Console Logger MCP Server。

### 配置文件位置

配置文件的具体位置取决于你使用的 IDE。通常在：

- **VS Code / Cursor**: 查找用户设置中的 MCP 配置
- **其他 IDE**: 查看 IDE 文档

### 添加配置

在 MCP 配置文件中添加以下内容：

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

### 重启 IDE

添加配置后，**重启 IDE** 以加载 MCP 服务器。

---

## 步骤 2: 测试系统

### 2.1 访问测试页面

打开浏览器，访问：

```
http://localhost:3000/test-logs
```

### 2.2 生成测试日志

在测试页面上点击各种按钮：

- 📊 增加计数器
- ❌ 触发错误
- ⚠️ 触发警告
- 等等...

### 2.3 查看浏览器控制台

按 `F12` 打开浏览器控制台，你应该能看到：

- ✅ "🚀 Console MCP Client 已启用"
- ✅ 可用命令列表
- ✅ 你点击按钮产生的各种日志

### 2.4 在 AI 聊天窗口获取日志

在 IDE 的 AI 聊天窗口中输入：

```
/get-logs
```

或者直接说：

```
请获取浏览器控制台日志
```

AI 会自动显示格式化的日志并提供分析！

---

## 🎉 已添加的测试日志

### 应用启动时

- `layout.tsx`: 应用启动日志

### 图片列表页面 (/)

- `ImageList.tsx`: 组件加载、图片数量统计
- `ImageCard.tsx`: 每张卡片的渲染、点击、展开等事件

### 测试页面 (/test-logs)

- 各种类型的日志：log, warn, error, info, debug
- 计数器自动触发警告和错误
- 数据获取日志
- 系统信息日志

---

## 🔍 验证 MCP 是否工作

### 检查 1: MCP 服务器是否加载

在 IDE 中查看 MCP 服务器列表，应该能看到 `console-logger`。

### 检查 2: 工具是否可用

在 AI 聊天窗口说 "列出可用的 MCP 工具"，应该能看到：

- `get_logs`
- `save_logs`
- `clear_logs`
- `list_sessions`
- `get_session`

### 检查 3: 日志文件是否生成

检查这个文件是否存在并包含日志：

```
console-logger-mcp/logs/current-session.json
```

---

## 🛠️ 故障排除

### 问题：AI 说找不到日志

**原因**: 日志可能还没有发送到服务器

**解决方案**:

1. 在浏览器控制台运行 `sendConsoleLogs()` 立即发送
2. 或等待 3 秒（自动发送间隔）
3. 或点击"触发错误"按钮（错误会立即发送）

### 问题：浏览器控制台没有看到初始化消息

**原因**: Console MCP Client 可能没有初始化

**解决方案**:

1. 刷新浏览器页面
2. 检查浏览器控制台是否有错误
3. 确保 `npm run start` 正在运行

### 问题：MCP 服务器未加载

**原因**: 配置路径可能不正确

**解决方案**:

1. 确认配置中的路径是绝对路径
2. 确认 `dist/index.js` 文件存在（运行 `npm run build`）
3. 重启 IDE

---

## 📚 更多信息

查看完整文档：

- `README-Console-MCP.md` - 系统架构和详细说明
- `console-logger-mcp/README.md` - MCP 服务器文档

---

## ✅ 配置完成后

一旦系统工作，你就可以：

1. **实时调试**: 遇到问题时，立即在 AI 聊天窗口获取日志
2. **AI 分析**: AI 会自动分析错误并提供修复建议
3. **历史查询**: 可以查看之前会话的日志
4. **自动化**: 所有 console.log 都会自动捕获，无需手动操作

祝你使用愉快！🎉
