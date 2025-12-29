/**
 * 浏览器端 MCP 客户端
 * 自动捕获 console.log 并发送到 MCP 服务器
 */

interface LogEntry {
  timestamp: string;
  level: "log" | "warn" | "error" | "info" | "debug";
  messages: any[];
  userAgent: string;
  url: string;
  stack?: string;
}

class ConsoleMCPClient {
  private originalConsole: {
    log: typeof console.log;
    warn: typeof console.warn;
    error: typeof console.error;
    info: typeof console.info;
    debug: typeof console.debug;
  };
  private logQueue: LogEntry[] = [];
  private sessionId: string;
  private sendInterval: number;
  private timerId?: NodeJS.Timeout;
  private apiEndpoint: string;

  constructor(
    config: {
      apiEndpoint?: string;
      sendInterval?: number;
    } = {}
  ) {
    this.apiEndpoint = config.apiEndpoint || "/api/console-logs";
    this.sendInterval = config.sendInterval || 3000; // 默认3秒发送一次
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
    this.startAutoSend();
    this.setupBeforeUnload();
    this.loadExistingLogs();

    console.log(
      "%c🚀 Console MCP Client 已启用",
      "color: #4CAF50; font-weight: bold; font-size: 14px;"
    );
    console.log(
      "%c日志将自动发送到 MCP 服务器，你可以在 AI 聊天窗口随时查看",
      "color: #666; font-size: 12px;"
    );
  }

  /**
   * 重写 console 方法
   */
  private overrideConsole() {
    const createWrapper = (level: LogEntry["level"]) => {
      return (...args: any[]) => {
        // 调用原始方法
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
    this.saveLogs();

    // 如果是错误，立即发送
    if (level === "error") {
      this.sendLogs();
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
   * 保存日志到 localStorage（备份）
   */
  private saveLogs() {
    try {
      const data = {
        sessionId: this.sessionId,
        logs: this.logQueue,
        lastUpdate: new Date().toISOString(),
      };
      localStorage.setItem("console-mcp-logs", JSON.stringify(data));
    } catch (error) {
      this.originalConsole.error("保存日志到 localStorage 失败:", error);
    }
  }

  /**
   * 加载现有日志
   */
  private loadExistingLogs() {
    try {
      const saved = localStorage.getItem("console-mcp-logs");
      if (saved) {
        const data = JSON.parse(saved);
        if (data.sessionId === this.sessionId) {
          this.logQueue = data.logs || [];
        }
      }
    } catch (error) {
      this.originalConsole.error("加载日志失败:", error);
    }
  }

  /**
   * 发送日志到服务器
   */
  private async sendLogs() {
    if (this.logQueue.length === 0) return;

    const logsToSend = [...this.logQueue];

    try {
      const response = await fetch(this.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          sessionId: this.sessionId,
          logs: logsToSend,
        }),
        keepalive: true,
      });

      if (response.ok) {
        // 发送成功，可以选择清空队列或保留
        // 这里保留日志，让 MCP 服务器管理
        this.originalConsole.log(
          `%c✅ 已发送 ${logsToSend.length} 条日志到 MCP 服务器`,
          "color: #4CAF50; font-size: 10px;"
        );
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error) {
      this.originalConsole.error("发送日志到 MCP 服务器失败:", error);
    }
  }

  /**
   * 定时自动发送日志
   */
  private startAutoSend() {
    this.timerId = setInterval(() => {
      this.sendLogs();
    }, this.sendInterval);
  }

  /**
   * 页面卸载前发送日志
   */
  private setupBeforeUnload() {
    window.addEventListener("beforeunload", () => {
      this.sendLogs();
    });
  }

  /**
   * 生成会话 ID
   */
  private generateSessionId(): string {
    const existing = sessionStorage.getItem("console-mcp-session-id");
    if (existing) return existing;

    const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem("console-mcp-session-id", id);
    return id;
  }

  /**
   * 手动触发发送
   */
  async triggerSend() {
    await this.sendLogs();
  }

  /**
   * 清空日志
   */
  clearLogs() {
    this.logQueue = [];
    this.saveLogs();
    this.originalConsole.log("✅ 本地日志已清空");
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

    if (this.timerId) {
      clearInterval(this.timerId);
    }

    this.sendLogs();
  }
}

// 全局单例
let clientInstance: ConsoleMCPClient | null = null;

export function initConsoleMCPClient(config?: {
  apiEndpoint?: string;
  sendInterval?: number;
}) {
  if (clientInstance) {
    console.warn("Console MCP client already initialized");
    return clientInstance;
  }

  clientInstance = new ConsoleMCPClient(config);
  clientInstance.init();

  // 暴露全局方法
  if (typeof window !== "undefined") {
    (window as any).sendConsoleLogs = () => clientInstance?.triggerSend();
    (window as any).clearConsoleLogs = () => clientInstance?.clearLogs();
  }

  return clientInstance;
}

export function destroyConsoleMCPClient() {
  if (clientInstance) {
    clientInstance.destroy();
    clientInstance = null;
  }
}

export default ConsoleMCPClient;
