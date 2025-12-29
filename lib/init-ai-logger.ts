/**
 * AI 日志初始化配置
 * 在应用启动时调用此文件来启用 AI 日志分析
 */

import { initAIConsoleLogger } from "./ai-console-logger";

// 从环境变量获取 API Key
const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "";

export function initializeAILogger() {
  // 仅在浏览器环境且有 API Key 时启用
  if (typeof window === "undefined" || !GEMINI_API_KEY) {
    console.warn("AI 日志分析未启用：缺少 GEMINI_API_KEY");
    return;
  }

  // 初始化 AI 日志捕获器
  const logger = initAIConsoleLogger({
    apiKey: GEMINI_API_KEY,

    // 配置：遇到错误时立即分析
    triggerOnError: true,

    // 配置：遇到警告时不立即分析（可选）
    triggerOnWarning: false,

    // 配置：累积 10 条日志后进行批量分析
    batchSize: 10,

    // 配置：每 2 分钟自动分析一次
    analysisInterval: 120000,

    // 自定义分析结果处理
    onAnalysis: (analysis, logs) => {
      // 在控制台显示 AI 分析
      console.group("🤖 AI 日志分析 (" + new Date().toLocaleTimeString() + ")");
      console.log("%c" + analysis, "color: #4CAF50; font-size: 12px;");
      console.log("分析的日志数量:", logs.length);
      console.groupEnd();

      // 可选：将分析结果保存到 localStorage
      try {
        const savedAnalyses = JSON.parse(
          localStorage.getItem("ai-analyses") || "[]"
        );
        savedAnalyses.push({
          timestamp: new Date().toISOString(),
          analysis,
          logCount: logs.length,
        });
        // 只保留最近 20 次分析
        if (savedAnalyses.length > 20) {
          savedAnalyses.shift();
        }
        localStorage.setItem("ai-analyses", JSON.stringify(savedAnalyses));
      } catch (e) {
        console.error("保存分析结果失败:", e);
      }

      // 可选：如果检测到严重错误，可以发送通知
      if (analysis.includes("严重") || analysis.includes("critical")) {
        // 这里可以添加通知逻辑，比如显示 toast
        console.error("⚠️ 检测到严重问题，请查看 AI 分析结果");
      }
    },
  });

  console.log("✅ AI 日志分析已启用");

  // 在开发模式下，暴露全局方法用于手动触发分析
  if (process.env.NODE_ENV === "development") {
    (window as any).analyzeLogs = () => {
      const { triggerManualAnalysis } = require("./ai-console-logger");
      triggerManualAnalysis();
      console.log("手动触发 AI 日志分析...");
    };
    console.log("💡 开发提示: 可以在控制台运行 analyzeLogs() 手动触发日志分析");
  }

  return logger;
}
