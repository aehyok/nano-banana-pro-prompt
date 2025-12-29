"use client";

import { useEffect } from "react";
import { initializeConsoleMCPClient } from "@/lib/init-console-mcp-client";

export default function ClientInit() {
  useEffect(() => {
    // 初始化 Console MCP Client
    initializeConsoleMCPClient();

    // 添加测试日志
    console.log("🚀 应用已启动");
    console.info("当前时间:", new Date().toLocaleString("zh-CN"));
  }, []);

  return null;
}
