#!/usr/bin/env node

/**
 * 日志检查脚本
 * 用于读取浏览器保存的日志并输出到控制台
 * 你可以在 IDE 中运行此脚本来查看浏览器日志
 */

const fs = require("fs");
const path = require("path");

// 注意：浏览器的 localStorage 无法直接从 Node.js 访问
// 此脚本演示了如果将日志保存到文件系统的方式

const LOG_FILE = path.join(__dirname, "../.logs/browser-console.json");

function checkLogs() {
  try {
    if (!fs.existsSync(LOG_FILE)) {
      console.log("📭 暂无浏览器日志\n");
      console.log("提示：在浏览器控制台运行以下命令保存日志：");
      console.log("  window.saveLogsToFile()\n");
      return;
    }

    const data = fs.readFileSync(LOG_FILE, "utf-8");
    const logs = JSON.parse(data);

    console.log("\n📋 浏览器控制台日志\n");
    console.log("=".repeat(60));
    console.log(`会话 ID: ${logs.sessionId}`);
    console.log(
      `最后更新: ${new Date(logs.lastUpdate).toLocaleString("zh-CN")}`
    );
    console.log(`总日志数: ${logs.logs.length}`);
    console.log("=".repeat(60));
    console.log("\n");

    logs.logs.forEach((log, index) => {
      const time = new Date(log.timestamp).toLocaleTimeString("zh-CN");
      const emoji =
        {
          error: "❌",
          warn: "⚠️",
          info: "ℹ️",
          log: "📝",
          debug: "🔍",
        }[log.level] || "📝";

      console.log(`${emoji} [${log.level.toUpperCase()}] ${time}`);

      log.messages.forEach((msg) => {
        if (typeof msg === "object") {
          console.log(JSON.stringify(msg, null, 2));
        } else {
          console.log(msg);
        }
      });

      if (log.stack) {
        console.log("\n堆栈跟踪:");
        console.log(log.stack);
      }

      console.log(`页面: ${log.url}`);
      console.log("-".repeat(60));
      console.log("\n");
    });

    // 询问是否需要分析
    const needsAnalysis = logs.logs.some((log) => log.level === "error");
    if (needsAnalysis) {
      console.log("\n⚠️  检测到错误日志，建议发送给 AI 分析\n");
    }
  } catch (error) {
    console.error("读取日志失败:", error.message);
  }
}

// 监听模式
function watchLogs() {
  console.log("👀 监听日志文件变化...\n");

  const logDir = path.dirname(LOG_FILE);
  if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
  }

  fs.watch(logDir, (eventType, filename) => {
    if (filename === path.basename(LOG_FILE)) {
      console.clear();
      console.log("🔄 检测到日志更新\n");
      checkLogs();
    }
  });

  checkLogs();
}

// 命令行参数
const args = process.argv.slice(2);
const command = args[0];

if (command === "watch" || command === "-w") {
  watchLogs();
} else {
  checkLogs();
}
