// 读取并显示日志文件内容
const fs = require("fs");
const path = require("path");

const logFile = path.join(
  __dirname,
  "../console-logger-mcp/logs/current-session.json"
);

try {
  const content = fs.readFileSync(logFile, "utf-8");
  const data = JSON.parse(content);

  console.log("\n=== 日志文件信息 ===");
  console.log("会话 ID:", data.sessionId);
  console.log("开始时间:", data.startTime);
  console.log("最后更新:", data.lastUpdate);
  console.log("日志数量:", data.logs.length);
  console.log("\n=== 最近 5 条日志 ===");

  const recentLogs = data.logs.slice(-5);
  recentLogs.forEach((log, index) => {
    console.log(
      `\n[${index + 1}] ${log.level.toUpperCase()} - ${new Date(
        log.timestamp
      ).toLocaleString("zh-CN")}`
    );
    console.log("消息:", log.messages);
    if (log.stack) {
      console.log("堆栈:", log.stack.split("\n").slice(0, 3).join("\n"));
    }
  });

  console.log("\n=== 文件大小 ===");
  const stats = fs.statSync(logFile);
  console.log("大小:", (stats.size / 1024).toFixed(2), "KB");
  console.log("行数:", content.split("\n").length);
} catch (error) {
  console.error("读取失败:", error.message);
}
