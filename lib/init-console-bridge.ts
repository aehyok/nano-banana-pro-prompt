/**
 * Console Bridge 初始化配置
 * 在应用启动时调用此文件来启用日志桥接
 */

import { initConsoleBridge } from "./console-bridge";

export function initializeConsoleBridge() {
  // 仅在浏览器环境中启用
  if (typeof window === "undefined") {
    return;
  }

  // 初始化日志桥接
  const bridge = initConsoleBridge({
    // 遇到错误时自动标记需要分析
    autoSendOnError: true,
    // 最多保存 100 条日志
    maxQueueSize: 100,
  });

  // 扩展全局方法：保存日志到文件（用于自动读取）
  (window as any).saveLogsToFile = async () => {
    const logs = (window as any).getConsoleLogs();
    if (!logs) {
      console.log("暂无日志");
      return;
    }

    // 方案1: 复制到剪贴板
    try {
      await navigator.clipboard.writeText(logs);
      console.log("✅ 日志已复制到剪贴板！");
      console.log("💡 你可以直接粘贴到 IDE 的 AI 聊天窗口中");
      return true;
    } catch (error) {
      console.error("复制失败，将尝试下载文件", error);
    }

    // 方案2: 下载为文件
    try {
      const blob = new Blob([logs], { type: "text/markdown" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `console-logs-${new Date().getTime()}.md`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      console.log("✅ 日志已下载为文件！");
      console.log("💡 打开下载的文件，复制内容到 AI 聊天窗口");
      return true;
    } catch (error) {
      console.error("下载失败:", error);
      console.log("\n请手动复制以下内容:\n");
      console.log(logs);
      return false;
    }
  };

  // 自动检查是否需要分析
  const checkNeedsAnalysis = () => {
    const needsAnalysis = localStorage.getItem("console-bridge-needs-analysis");
    if (needsAnalysis === "true") {
      console.log("\n");
      console.log(
        "%c⚠️  检测到错误日志！",
        "color: #f44336; font-weight: bold; font-size: 16px;"
      );
      console.log(
        "%c💡 运行以下命令将日志发送给 AI 分析:",
        "color: #2196F3; font-size: 14px;"
      );
      console.log(
        "%c   saveLogsToFile()",
        "background: #f0f0f0; padding: 8px; font-family: monospace; font-size: 14px;"
      );
      console.log("\n");

      // 清除标记
      localStorage.removeItem("console-bridge-needs-analysis");
    }
  };

  // 延迟检查，确保其他初始化完成
  setTimeout(checkNeedsAnalysis, 1000);

  // 定期检查（每30秒）
  setInterval(checkNeedsAnalysis, 30000);

  console.log("\n");
  console.log(
    "%c✅ Console Bridge 已启用",
    "color: #4CAF50; font-weight: bold; font-size: 14px;"
  );
  console.log("%c可用命令:", "color: #666; font-size: 12px;");
  console.log(
    "%c  • saveLogsToFile()     - 保存并复制日志",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log(
    "%c  • copyLogsToClipboard() - 复制日志到剪贴板",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log(
    "%c  • getConsoleLogs()     - 获取格式化日志",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log(
    "%c  • clearConsoleLogs()   - 清空日志",
    "color: #666; font-size: 12px; font-family: monospace;"
  );
  console.log("\n");

  return bridge;
}
