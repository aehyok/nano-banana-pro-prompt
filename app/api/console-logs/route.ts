import { NextRequest, NextResponse } from "next/server";

/**
 * API 路由：接收浏览器日志并转发到 MCP 服务器
 *
 * 注意：这个 API 路由本身不直接调用 MCP 服务器
 * 而是将日志保存到文件系统，让 MCP 服务器监听文件变化
 */

import * as fs from "fs/promises";
import * as path from "path";

const LOGS_DIR = path.join(process.cwd(), "console-logger-mcp", "logs");
const CURRENT_LOG_FILE = path.join(LOGS_DIR, "current-session.json");

interface LogEntry {
  timestamp: string;
  level: "log" | "warn" | "error" | "info" | "debug";
  messages: any[];
  userAgent: string;
  url: string;
  stack?: string;
}

interface LogSession {
  sessionId: string;
  startTime: string;
  lastUpdate: string;
  logs: LogEntry[];
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { sessionId, logs } = body;

    if (!sessionId || !Array.isArray(logs)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 }
      );
    }

    // 确保日志目录存在
    await fs.mkdir(LOGS_DIR, { recursive: true });

    // 读取现有会话或创建新会话
    let session: LogSession;
    try {
      const content = await fs.readFile(CURRENT_LOG_FILE, "utf-8");
      session = JSON.parse(content);

      // 如果会话 ID 不同，这是一个新会话
      if (session.sessionId !== sessionId) {
        session = {
          sessionId,
          startTime: new Date().toISOString(),
          lastUpdate: new Date().toISOString(),
          logs,
        };
      } else {
        // 合并新日志（去重）
        const existingTimestamps = new Set(
          session.logs.map((l) => l.timestamp)
        );
        const newLogs = logs.filter(
          (l) => !existingTimestamps.has(l.timestamp)
        );
        session.logs.push(...newLogs);
        session.lastUpdate = new Date().toISOString();
      }
    } catch {
      // 文件不存在，创建新会话
      session = {
        sessionId,
        startTime: new Date().toISOString(),
        lastUpdate: new Date().toISOString(),
        logs,
      };
    }

    // 保存到文件
    await fs.writeFile(CURRENT_LOG_FILE, JSON.stringify(session, null, 2));

    return NextResponse.json({
      success: true,
      message: `Saved ${logs.length} logs to session ${sessionId}`,
      totalLogs: session.logs.length,
    });
  } catch (error) {
    console.error("Error saving logs:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // 确保目录存在
    await fs.mkdir(LOGS_DIR, { recursive: true });

    // 读取当前会话
    try {
      const content = await fs.readFile(CURRENT_LOG_FILE, "utf-8");
      const session: LogSession = JSON.parse(content);

      return NextResponse.json({
        sessionId: session.sessionId,
        startTime: session.startTime,
        lastUpdate: session.lastUpdate,
        logCount: session.logs.length,
        errorCount: session.logs.filter((l) => l.level === "error").length,
        warnCount: session.logs.filter((l) => l.level === "warn").length,
      });
    } catch {
      return NextResponse.json({
        message: "No active session",
        logCount: 0,
      });
    }
  } catch (error) {
    console.error("Error reading logs:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
