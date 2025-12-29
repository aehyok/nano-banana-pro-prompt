/**
 * 浏览器 Console 日志捕获器
 * 自动捕获 console.log 并发送到服务端
 */

interface LogEntry {
  timestamp: string;
  level: "log" | "warn" | "error" | "info" | "debug";
  messages: any[];
  userAgent: string;
  url: string;
}

class ConsoleLogger {
  private originalConsole: {
    log: typeof console.log;
    warn: typeof console.warn;
    error: typeof console.error;
    info: typeof console.info;
    debug: typeof console.debug;
  };
  private apiEndpoint: string;
  private batchSize: number;
  private logQueue: LogEntry[] = [];
  private flushInterval: number;
  private timerId?: NodeJS.Timeout;

  constructor(config: {
    apiEndpoint: string;
    batchSize?: number;
    flushInterval?: number;
  }) {
    this.apiEndpoint = config.apiEndpoint;
    this.batchSize = config.batchSize || 10; // 默认批量发送10条
    this.flushInterval = config.flushInterval || 5000; // 默认5秒发送一次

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
    this.startAutoFlush();
    this.setupBeforeUnload();
  }

  /**
   * 重写 console 方法
   */
  private overrideConsole() {
    const createWrapper = (level: LogEntry["level"]) => {
      return (...args: any[]) => {
        // 调用原始方法，保持控制台正常输出
        this.originalConsole[level](...args);

        // 捕获日志
        this.captureLog(level, args);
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
  private captureLog(level: LogEntry["level"], messages: any[]) {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      messages: this.serializeMessages(messages),
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    this.logQueue.push(logEntry);

    // 如果队列达到批量大小，立即发送
    if (this.logQueue.length >= this.batchSize) {
      this.flush();
    }
  }

  /**
   * 序列化消息（处理对象、错误等）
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
   * 发送日志到服务端
   */
  private async flush() {
    if (this.logQueue.length === 0) return;

    const logsToSend = [...this.logQueue];
    this.logQueue = [];

    try {
      await fetch(this.apiEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          logs: logsToSend,
          sessionId: this.getSessionId(),
        }),
        // 使用 keepalive 确保页面关闭时也能发送
        keepalive: true,
      });
    } catch (error) {
      // 发送失败，使用原始 console.error 输出错误
      this.originalConsole.error("Failed to send logs:", error);
      // 可以选择将失败的日志放回队列
      // this.logQueue.unshift(...logsToSend);
    }
  }

  /**
   * 定时自动发送日志
   */
  private startAutoFlush() {
    this.timerId = setInterval(() => {
      this.flush();
    }, this.flushInterval);
  }

  /**
   * 页面卸载前发送剩余日志
   */
  private setupBeforeUnload() {
    window.addEventListener("beforeunload", () => {
      this.flush();
    });
  }

  /**
   * 获取或生成会话ID
   */
  private getSessionId(): string {
    let sessionId = sessionStorage.getItem("console-logger-session-id");
    if (!sessionId) {
      sessionId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      sessionStorage.setItem("console-logger-session-id", sessionId);
    }
    return sessionId;
  }

  /**
   * 停止日志捕获
   */
  destroy() {
    // 恢复原始 console 方法
    console.log = this.originalConsole.log;
    console.warn = this.originalConsole.warn;
    console.error = this.originalConsole.error;
    console.info = this.originalConsole.info;
    console.debug = this.originalConsole.debug;

    // 清除定时器
    if (this.timerId) {
      clearInterval(this.timerId);
    }

    // 发送剩余日志
    this.flush();
  }
}

// 导出单例
let loggerInstance: ConsoleLogger | null = null;

export function initConsoleLogger(config: {
  apiEndpoint: string;
  batchSize?: number;
  flushInterval?: number;
}) {
  if (loggerInstance) {
    console.warn("Console logger already initialized");
    return loggerInstance;
  }

  loggerInstance = new ConsoleLogger(config);
  loggerInstance.init();
  return loggerInstance;
}

export function destroyConsoleLogger() {
  if (loggerInstance) {
    loggerInstance.destroy();
    loggerInstance = null;
  }
}

export default ConsoleLogger;
