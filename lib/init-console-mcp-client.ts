/**
 * Console MCP Client 初始化配置
 */

import { initConsoleMCPClient } from "./console-mcp-client";

export function initializeConsoleMCPClient() {
  // 仅在浏览器环境中启用
  if (typeof window === "undefined") {
    return;
  }

  // 初始化 MCP 客户端
  const client = initConsoleMCPClient({
    // API 端点
    apiEndpoint: "/api/console-logs",

    // 发送间隔（毫秒）
    sendInterval: 3000, // 每3秒发送一次
  });

  console.log("\n");
  console.log(
    "%c🚀 Console MCP Client 已启用",
    "color: #2196F3; font-weight: bold; font-size: 14px;"
  );
  console.log(
    "%c📡 日志将自动发送到 MCP 服务器",
    "color: #666; font-size: 12px;"
  );
  console.log(
    "%c💡 在 AI 聊天窗口运行 /get-logs 查看日志",
    "color: #4CAF50; font-size: 12px;"
  );
  console.log("\n");
  console.log("%c可用命令:", "color: #666; font-size: 12px;");
  console.log(
    "%c  • sendConsoleLogs()  - 立即发送日志",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log(
    "%c  • clearConsoleLogs() - 清空本地日志",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log("\n");

  return client;
}
