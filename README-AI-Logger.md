# AI 控制台日志分析系统

这个系统可以自动捕获浏览器的 console.log 日志，并使用 Gemini AI 进行智能分析，帮助你快速定位和解决问题。

## 功能特点

- ✅ 自动捕获所有 console 日志（log, warn, error, info, debug）
- 🤖 使用 Gemini AI 自动分析日志
- ⚡ 遇到错误时实时触发分析
- 📊 定期批量分析累积的日志
- 💾 分析结果自动保存到 localStorage
- 🎨 在控制台美观显示 AI 分析结果

## 快速开始

### 1. 获取 Gemini API Key

访问 [Google AI Studio](https://aistudio.google.com/app/apikey) 获取免费的 API Key。

### 2. 配置环境变量

复制 `.env.example` 到 `.env.local`：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 API Key：

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_actual_api_key_here
```

### 3. 在应用中启用

在你的主入口文件（如 `app/layout.tsx` 或 `pages/_app.tsx`）中添加：

```typescript
"use client"; // 如果使用 App Router

import { useEffect } from "react";
import { initializeAILogger } from "@/lib/init-ai-logger";

export default function RootLayout({ children }) {
  useEffect(() => {
    // 初始化 AI 日志分析
    initializeAILogger();
  }, []);

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

### 4. 开始使用

现在，你的应用中的任何 console 输出都会被自动捕获和分析：

```javascript
console.log("这是一条普通日志");
console.warn("这是一个警告");
console.error("这是一个错误"); // 会立即触发 AI 分析
```

## 配置选项

你可以在 `lib/init-ai-logger.ts` 中自定义配置：

```typescript
initAIConsoleLogger({
  apiKey: GEMINI_API_KEY,

  // 遇到错误时立即分析
  triggerOnError: true,

  // 遇到警告时立即分析
  triggerOnWarning: false,

  // 累积多少条日志后触发批量分析
  batchSize: 10,

  // 定期分析间隔（毫秒）
  analysisInterval: 120000, // 2分钟

  // 自定义分析结果处理
  onAnalysis: (analysis, logs) => {
    console.log("AI 分析:", analysis);
  },
});
```

## 手动触发分析

在开发模式下，你可以在浏览器控制台手动触发分析：

```javascript
analyzeLogs();
```

## 查看历史分析

分析结果会保存在 localStorage 中，你可以这样查看：

```javascript
const analyses = JSON.parse(localStorage.getItem("ai-analyses") || "[]");
console.table(analyses);
```

## AI 分析内容

AI 会为你提供：

1. **问题识别** - 识别主要的错误和警告
2. **模式分析** - 找出重复出现的问题
3. **修复建议** - 提供具体的代码修复方案
4. **严重程度评估** - 评估问题的优先级

## 示例输出

```
🤖 AI 日志分析 (14:25:30)

  分析结果：

  1. 主要问题：
     - 检测到 3 个 TypeError，都与 undefined 属性访问有关
     - 在 component.tsx:45 处反复出现

  2. 问题模式：
     - 组件在数据加载完成前尝试访问属性
     - 缺少空值检查

  3. 修复建议：
     - 添加可选链操作符: `data?.property`
     - 或添加条件渲染: `{data && <Component />}`

  4. 严重程度：中等
     - 影响用户体验但不会导致应用崩溃
     - 建议在下次迭代中修复

  分析的日志数量: 15
```

## 注意事项

- 🔒 API Key 仅在客户端使用，注意不要暴露敏感信息
- 💰 Gemini API 有免费额度，注意使用量
- 🚀 生产环境建议调整 `batchSize` 和 `analysisInterval` 以减少 API 调用
- 🔍 仅在开发和测试环境使用，或在生产环境中限制分析频率

## 高级用法

### 自定义通知

```typescript
onAnalysis: (analysis, logs) => {
  // 如果检测到严重错误，发送通知
  if (analysis.includes('严重') || analysis.includes('critical')) {
    // 显示 toast 通知
    toast.error('检测到严重问题，请查看控制台');

    // 或发送到错误追踪服务
    errorTracking.report({
      type: 'ai-analysis',
      analysis,
      logs,
    });
  }
},
```

### 集成到现有日志系统

```typescript
import { initAIConsoleLogger } from "./ai-console-logger";

// 与现有的错误追踪集成
const logger = initAIConsoleLogger({
  apiKey: GEMINI_API_KEY,
  onAnalysis: (analysis, logs) => {
    // 发送到你的后端
    fetch("/api/log-analysis", {
      method: "POST",
      body: JSON.stringify({ analysis, logs }),
    });
  },
});
```

## 故障排除

### AI 分析没有触发

1. 检查 API Key 是否正确配置
2. 打开浏览器网络面板，查看是否有 API 请求
3. 检查控制台是否有错误消息

### API 配额用完

1. 检查 [Google AI Studio](https://aistudio.google.com/) 的配额使用情况
2. 调整 `batchSize` 和 `analysisInterval` 减少请求频率
3. 考虑升级到付费计划

## 许可

MIT
