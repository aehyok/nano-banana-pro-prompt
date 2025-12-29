# Console Bridge - 浏览器日志桥接系统

一个简单而强大的工具，让你的浏览器控制台日志能够轻松发送到 IDE 的 AI 聊天窗口进行分析。

## 🌟 特点

- ✅ 自动捕获所有 console 日志（log, warn, error, info, debug）
- 📋 一键复制所有日志到剪贴板
- 💾 自动保存日志到 localStorage
- 🔍 遇到错误时自动提醒
- 📊 美观的日志格式，包含统计信息
- 🎯 完整的堆栈跟踪信息

## 🚀 快速开始

### 1. 在应用中启用

在你的主入口文件（如 `app/layout.tsx`）中添加：

```typescript
"use client";

import { useEffect } from "react";
import { initializeConsoleBridge } from "@/lib/init-console-bridge";

export default function RootLayout({ children }) {
  useEffect(() => {
    initializeConsoleBridge();
  }, []);

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

### 2. 使用方式

当你的应用运行时，所有控制台日志都会被自动捕获。

## 💡 将日志发送给 AI

### 方法 1: 自动提醒（推荐）

当浏览器控制台出现错误时，系统会自动显示提醒：

```
⚠️  检测到错误日志！
💡 运行以下命令将日志发送给 AI 分析:
   saveLogsToFile()
```

在控制台运行 `saveLogsToFile()`，日志会自动复制到剪贴板，然后你可以直接粘贴到 IDE 的 AI 聊天窗口。

### 方法 2: 手动触发

随时在浏览器控制台运行以下命令：

```javascript
// 复制所有日志到剪贴板
saveLogsToFile();

// 或者使用这个命令
copyLogsToClipboard();
```

然后在 IDE 的 AI 聊天窗口中粘贴（Ctrl+V / Cmd+V），AI 就会自动分析这些日志！

### 方法 3: 查看日志

如果你只想查看日志内容：

```javascript
// 获取格式化的日志文本
getConsoleLogs();

// 清空所有日志
clearConsoleLogs();
```

## 📊 日志格式

日志会以 Markdown 格式保存，包含：

```markdown
# 浏览器控制台日志报告

**会话 ID**: 1234567890-abc123
**生成时间**: 2025-12-29 00:34:00
**总日志数**: 15
**错误数**: 2
**警告数**: 3
**当前页面**: http://localhost:3000/

---

## 日志详情

### ❌ [ERROR] 00:34:05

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

这种格式对 AI 非常友好，能够快速理解问题并提供解决方案！

## 🎯 工作流程示例

1. **开发时遇到错误**

   ```
   ❌ TypeError: Cannot read property...
   ```

2. **控制台自动提醒**

   ```
   ⚠️  检测到错误日志！
   💡 运行以下命令将日志发送给 AI 分析:
      saveLogsToFile()
   ```

3. **运行命令**

   ```javascript
   saveLogsToFile();
   // ✅ 日志已复制到剪贴板！
   ```

4. **粘贴到 AI 聊天窗口**

   - 切换到 IDE
   - 在 AI 聊天窗口粘贴
   - 发送给 AI

5. **AI 分析并给出建议**
   ```
   我看到了这个错误，问题在于...
   建议的修复方案是...
   ```

## 🛠️ 高级用法

### 自定义配置

```typescript
import { initConsoleBridge } from "@/lib/console-bridge";

const bridge = initConsoleBridge({
  // 是否在错误时自动标记需要分析
  autoSendOnError: true,

  // 最大保存日志数量
  maxQueueSize: 100,
});
```

### 编程式访问

```typescript
// 获取原始日志数据
const logs = bridge.getLogs();

// 获取格式化文本
const formatted = bridge.getFormattedLogs();

// 清空日志
bridge.clearLogs();

// 销毁桥接
bridge.destroy();
```

## 🔧 可用命令

在浏览器控制台中可用的全局命令：

| 命令                    | 说明                                                   |
| ----------------------- | ------------------------------------------------------ |
| `saveLogsToFile()`      | 保存并复制日志（自动尝试复制到剪贴板，失败时下载文件） |
| `copyLogsToClipboard()` | 复制日志到剪贴板                                       |
| `getConsoleLogs()`      | 获取格式化的日志文本                                   |
| `clearConsoleLogs()`    | 清空所有日志                                           |

## 💡 使用技巧

1. **定期清理日志**

   - 解决问题后运行 `clearConsoleLogs()` 清空旧日志
   - 这样下次发送时只包含新的相关日志

2. **重现问题**

   - 清空日志
   - 重现问题
   - 立即保存日志
   - 这样 AI 能看到最清晰的问题路径

3. **批量分析**

   - 让应用运行一段时间
   - 收集多个问题的日志
   - 一次性发送给 AI 做综合分析

4. **结合其他工具**
   - 可以在发送日志的同时截图
   - 或者复制相关代码
   - 给 AI 提供更完整的上下文

## 🔒 隐私说明

- 所有日志仅保存在浏览器的 localStorage 中
- 不会自动发送到任何服务器
- 只有你手动复制并粘贴时，日志才会离开浏览器
- 可以随时使用 `clearConsoleLogs()` 清空所有日志

## 🚨 故障排除

### 日志没有被捕获

1. 确认 `initializeConsoleBridge()` 已被调用
2. 检查浏览器控制台是否有初始化成功的消息
3. 尝试刷新页面

### 复制到剪贴板失败

1. 确保网站使用 HTTPS（localhost 除外）
2. 检查浏览器权限设置
3. 如果复制失败，会自动下载为文件

### 日志太多

1. 使用 `clearConsoleLogs()` 清空旧日志
2. 调整 `maxQueueSize` 限制日志数量
3. 只在需要时启用日志捕获

## 📝 示例场景

### 场景 1: 调试生产环境问题

用户报告了一个问题，但你无法重现。让用户：

1. 打开浏览器控制台（F12）
2. 重现问题
3. 运行 `saveLogsToFile()`
4. 将复制的内容发送给你
5. 你粘贴到 AI 聊天窗口分析

### 场景 2: 性能分析

```javascript
console.time("render");
// ... 你的代码 ...
console.timeEnd("render");

// 查看所有性能日志
saveLogsToFile();
```

### 场景 3: 团队协作

团队成员遇到问题时，可以快速分享日志：

1. 运行 `saveLogsToFile()`
2. 粘贴到团队聊天工具
3. 其他成员复制后发送给 AI 分析
4. 一起查看 AI 的建议

## 🎓 最佳实践

1. **在开发开始时启用** - 从一开始就捕获所有日志
2. **遇到错误立即保存** - 趁记忆清晰时记录上下文
3. **定期清理** - 保持日志相关性
4. **结合注释** - 在发送给 AI 时添加你的观察
5. **保存 AI 的建议** - 将有用的分析结果记录下来

## 📄 许可

MIT

---

**提示**: 这个工具让你的浏览器和 IDE 的 AI 助手无缝协作，让调试变得更加高效！🚀
