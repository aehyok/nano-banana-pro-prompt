/**
 * 浏览器日志桥接器
 * 将 console.log 自动保存到文件，供 IDE 读取并发送给 AI 分析
 */

interface LogEntry {
  timestamp: string;
  level: "log" | "warn" | "error" | "info" | "debug";
  messages: any[];
  userAgent: string;
  url: string;
  stack?: string;
}

class ConsoleBridge {
  private originalConsole: {
    log: typeof console.log;
    warn: typeof console.warn;
    error: typeof console.error;
    info: typeof console.info;
    debug: typeof console.debug;
  };
  private logQueue: LogEntry[] = [];
  private sessionId: string;
  private autoSendOnError: boolean;
  private maxQueueSize: number;

  constructor(
    config: {
      autoSendOnError?: boolean;
      maxQueueSize?: number;
    } = {}
  ) {
    this.autoSendOnError = config.autoSendOnError ?? true;
    this.maxQueueSize = config.maxQueueSize ?? 50;
    this.sessionId = this.generateSessionId();

    // 保存原始的 console 方法
    this.originalConsole = {
      log: console.log,
      warn: console.warn,
      error: console.error,
      info: console.info,
      debug: console.debug,
    };
  }

  /**
   * 初始化日志捕获
   */
  init() {
    this.overrideConsole();
    this.setupBeforeUnload();
    this.loadExistingLogs();

    // 在控制台显示提示
    this.originalConsole.log(
      "%c🔗 Console Bridge 已启用",
      "color: #2196F3; font-weight: bold; font-size: 14px;"
    );
    this.originalConsole.log(
      "%c日志将自动保存，你可以随时在 IDE 中查看和分析",
      "color: #666; font-size: 12px;"
    );
  }

  /**
   * 重写 console 方法
   */
  private overrideConsole() {
    const createWrapper = (level: LogEntry["level"]) => {
      return (...args: any[]) => {
        // 调用原始方法，保持控制台正常输出
        this.originalConsole[level](...args);

        // 捕获堆栈信息
        const stack = level === "error" ? new Error().stack : undefined;

        // 捕获日志
        this.captureLog(level, args, stack);
      };
    };

    console.log = createWrapper("log");
    console.warn = createWrapper("warn");
    console.error = createWrapper("error");
    console.info = createWrapper("info");
    console.debug = createWrapper("debug");
  }

  /**
   * 捕获日志条目
   */
  private captureLog(
    level: LogEntry["level"],
    messages: any[],
    stack?: string
  ) {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      messages: this.serializeMessages(messages),
      userAgent: navigator.userAgent,
      url: window.location.href,
      stack,
    };

    this.logQueue.push(logEntry);

    // 限制队列大小
    if (this.logQueue.length > this.maxQueueSize) {
      this.logQueue.shift();
    }

    // 保存到 localStorage
    this.saveLogs();

    // 如果是错误且启用了自动发送，立即保存
    if (level === "error" && this.autoSendOnError) {
      this.markForAnalysis();
    }
  }

  /**
   * 序列化消息
   */
  private serializeMessages(messages: any[]): any[] {
    return messages.map((msg) => {
      if (msg instanceof Error) {
        return {
          type: "Error",
          message: msg.message,
          stack: msg.stack,
          name: msg.name,
        };
      } else if (typeof msg === "object" && msg !== null) {
        try {
          return JSON.parse(JSON.stringify(msg));
        } catch {
          return String(msg);
        }
      }
      return msg;
    });
  }

  /**
   * 保存日志到 localStorage
   */
  private saveLogs() {
    try {
      const data = {
        sessionId: this.sessionId,
        logs: this.logQueue,
        lastUpdate: new Date().toISOString(),
      };
      localStorage.setItem("console-bridge-logs", JSON.stringify(data));
    } catch (error) {
      this.originalConsole.error("保存日志失败:", error);
    }
  }

  /**
   * 加载现有日志
   */
  private loadExistingLogs() {
    try {
      const saved = localStorage.getItem("console-bridge-logs");
      if (saved) {
        const data = JSON.parse(saved);
        // 只加载同一会话的日志
        if (data.sessionId === this.sessionId) {
          this.logQueue = data.logs || [];
        }
      }
    } catch (error) {
      this.originalConsole.error("加载日志失败:", error);
    }
  }

  /**
   * 标记需要分析（设置一个标志，供 IDE 读取）
   */
  private markForAnalysis() {
    try {
      localStorage.setItem("console-bridge-needs-analysis", "true");
      localStorage.setItem(
        "console-bridge-analysis-time",
        new Date().toISOString()
      );
    } catch (error) {
      this.originalConsole.error("标记分析失败:", error);
    }
  }

  /**
   * 获取所有日志（用于导出）
   */
  getLogs(): LogEntry[] {
    return [...this.logQueue];
  }

  /**
   * 获取格式化的日志文本
   */
  getFormattedLogs(): string {
    return this.formatLogsForAI(this.logQueue);
  }

  /**
   * 格式化日志用于 AI 分析
   */
  private formatLogsForAI(logs: LogEntry[]): string {
    const errorCount = logs.filter((l) => l.level === "error").length;
    const warnCount = logs.filter((l) => l.level === "warn").length;

    let output = `# 浏览器控制台日志报告\n\n`;
    output += `**会话 ID**: ${this.sessionId}\n`;
    output += `**生成时间**: ${new Date().toLocaleString("zh-CN")}\n`;
    output += `**总日志数**: ${logs.length}\n`;
    output += `**错误数**: ${errorCount}\n`;
    output += `**警告数**: ${warnCount}\n`;
    output += `**当前页面**: ${logs[logs.length - 1]?.url || "Unknown"}\n\n`;

    output += `---\n\n`;
    output += `## 日志详情\n\n`;

    logs.forEach((log, index) => {
      const time = new Date(log.timestamp).toLocaleTimeString("zh-CN");
      const emoji =
        {
          error: "❌",
          warn: "⚠️",
          info: "ℹ️",
          log: "📝",
          debug: "🔍",
        }[log.level] || "📝";

      output += `### ${emoji} [${log.level.toUpperCase()}] ${time}\n\n`;

      log.messages.forEach((msg) => {
        if (typeof msg === "object") {
          output += "```json\n";
          output += JSON.stringify(msg, null, 2);
          output += "\n```\n\n";
        } else {
          output += `${msg}\n\n`;
        }
      });

      if (log.stack) {
        output += `**堆栈跟踪**:\n\`\`\`\n${log.stack}\n\`\`\`\n\n`;
      }

      output += `**页面**: ${log.url}\n\n`;
      output += `---\n\n`;
    });

    return output;
  }

  /**
   * 清空日志
   */
  clearLogs() {
    this.logQueue = [];
    this.saveLogs();
    localStorage.removeItem("console-bridge-needs-analysis");
    this.originalConsole.log("✅ 日志已清空");
  }

  /**
   * 页面卸载前保存日志
   */
  private setupBeforeUnload() {
    window.addEventListener("beforeunload", () => {
      this.saveLogs();
    });
  }

  /**
   * 生成会话 ID
   */
  private generateSessionId(): string {
    const existing = sessionStorage.getItem("console-bridge-session-id");
    if (existing) return existing;

    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem("console-bridge-session-id", id);
    return id;
  }

  /**
   * 停止日志捕获
   */
  destroy() {
    console.log = this.originalConsole.log;
    console.warn = this.originalConsole.warn;
    console.error = this.originalConsole.error;
    console.info = this.originalConsole.info;
    console.debug = this.originalConsole.debug;

    this.saveLogs();
  }
}

// 全局单例
let bridgeInstance: ConsoleBridge | null = null;

export function initConsoleBridge(config?: {
  autoSendOnError?: boolean;
  maxQueueSize?: number;
}) {
  if (bridgeInstance) {
    console.warn("Console bridge already initialized");
    return bridgeInstance;
  }

  bridgeInstance = new ConsoleBridge(config);
  bridgeInstance.init();

  // 暴露全局方法
  if (typeof window !== "undefined") {
    (window as any).getConsoleLogs = () => bridgeInstance?.getFormattedLogs();
    (window as any).clearConsoleLogs = () => bridgeInstance?.clearLogs();
    (window as any).copyLogsToClipboard = async () => {
      const logs = bridgeInstance?.getFormattedLogs() || "";
      try {
        await navigator.clipboard.writeText(logs);
        console.log("✅ 日志已复制到剪贴板，可以粘贴到 AI 聊天窗口");
      } catch (error) {
        console.error("复制失败:", error);
        console.log("请手动复制以下内容:\n", logs);
      }
    };
  }

  return bridgeInstance;
}

export function destroyConsoleBridge() {
  if (bridgeInstance) {
    bridgeInstance.destroy();
    bridgeInstance = null;
  }
}

export default ConsoleBridge;
