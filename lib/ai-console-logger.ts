/**
 * AI 控制台日志捕获器
 * 自动捕获 console.log 并发送给 Gemini AI 进行分析
 */

interface LogEntry {
  timestamp: string;
  level: "log" | "warn" | "error" | "info" | "debug";
  messages: any[];
  userAgent: string;
  url: string;
}

interface AIAnalysisConfig {
  apiKey: string;
  // 触发 AI 分析的条件
  triggerOnError?: boolean; // 遇到 error 时触发
  triggerOnWarning?: boolean; // 遇到 warning 时触发
  batchSize?: number; // 累积多少条日志后触发分析
  analysisInterval?: number; // 定期分析间隔（毫秒）
  onAnalysis?: (analysis: string, logs: LogEntry[]) => void; // AI 分析结果回调
}

class AIConsoleLogger {
  private originalConsole: {
    log: typeof console.log;
    warn: typeof console.warn;
    error: typeof console.error;
    info: typeof console.info;
    debug: typeof console.debug;
  };
  private config: Required<AIAnalysisConfig>;
  private logQueue: LogEntry[] = [];
  private analysisTimer?: NodeJS.Timeout;

  constructor(config: AIAnalysisConfig) {
    this.config = {
      apiKey: config.apiKey,
      triggerOnError: config.triggerOnError ?? true,
      triggerOnWarning: config.triggerOnWarning ?? false,
      batchSize: config.batchSize ?? 20,
      analysisInterval: config.analysisInterval ?? 60000, // 默认1分钟
      onAnalysis: config.onAnalysis ?? this.defaultAnalysisHandler,
    };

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
    this.startPeriodicAnalysis();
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

    // 根据配置决定是否立即触发分析
    const shouldTrigger =
      (level === "error" && this.config.triggerOnError) ||
      (level === "warn" && this.config.triggerOnWarning) ||
      this.logQueue.length >= this.config.batchSize;

    if (shouldTrigger) {
      this.analyzeLogsWithAI();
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
   * 使用 Gemini AI 分析日志
   */
  private async analyzeLogsWithAI() {
    if (this.logQueue.length === 0) return;

    const logsToAnalyze = [...this.logQueue];
    this.logQueue = [];

    try {
      const prompt = this.buildAnalysisPrompt(logsToAnalyze);

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.config.apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: prompt,
                  },
                ],
              },
            ],
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 1000,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.statusText}`);
      }

      const data = await response.json();
      const analysis =
        data.candidates?.[0]?.content?.parts?.[0]?.text ||
        "No analysis available";

      // 调用回调函数
      this.config.onAnalysis(analysis, logsToAnalyze);
    } catch (error) {
      this.originalConsole.error("AI 日志分析失败:", error);
    }
  }

  /**
   * 构建发送给 AI 的分析提示
   */
  private buildAnalysisPrompt(logs: LogEntry[]): string {
    const logSummary = logs
      .map((log, index) => {
        const messages = log.messages
          .map((m) =>
            typeof m === "object" ? JSON.stringify(m, null, 2) : String(m)
          )
          .join(" ");

        return `[${index + 1}] ${
          log.timestamp
        } [${log.level.toUpperCase()}] ${messages}`;
      })
      .join("\n");

    const errorCount = logs.filter((l) => l.level === "error").length;
    const warnCount = logs.filter((l) => l.level === "warn").length;

    return `作为一个前端开发助手，请分析以下浏览器控制台日志：

统计信息：
- 总日志数: ${logs.length}
- 错误数: ${errorCount}
- 警告数: ${warnCount}
- 页面: ${logs[0]?.url || "Unknown"}

日志内容：
${logSummary}

请提供以下分析：
1. 识别主要问题和错误
2. 找出重复出现的问题模式
3. 提供具体的修复建议
4. 评估问题的严重程度

请用简体中文回复，保持简洁明了。`;
  }

  /**
   * 默认的分析结果处理器
   */
  private defaultAnalysisHandler(analysis: string, logs: LogEntry[]) {
    console.group("🤖 AI 日志分析结果");
    console.log(analysis);
    console.groupEnd();
  }

  /**
   * 定期分析日志
   */
  private startPeriodicAnalysis() {
    this.analysisTimer = setInterval(() => {
      if (this.logQueue.length > 0) {
        this.analyzeLogsWithAI();
      }
    }, this.config.analysisInterval);
  }

  /**
   * 页面卸载前分析剩余日志
   */
  private setupBeforeUnload() {
    window.addEventListener("beforeunload", () => {
      if (this.logQueue.length > 0) {
        // 注意：beforeunload 中异步操作可能不会完成
        // 这里只是尽力而为
        this.analyzeLogsWithAI();
      }
    });
  }

  /**
   * 手动触发分析
   */
  async triggerAnalysis() {
    await this.analyzeLogsWithAI();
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
    if (this.analysisTimer) {
      clearInterval(this.analysisTimer);
    }

    // 分析剩余日志
    if (this.logQueue.length > 0) {
      this.analyzeLogsWithAI();
    }
  }
}

// 导出单例
let loggerInstance: AIConsoleLogger | null = null;

export function initAIConsoleLogger(config: AIAnalysisConfig) {
  if (loggerInstance) {
    console.warn("AI Console logger already initialized");
    return loggerInstance;
  }

  loggerInstance = new AIConsoleLogger(config);
  loggerInstance.init();
  return loggerInstance;
}

export function triggerManualAnalysis() {
  if (loggerInstance) {
    return loggerInstance.triggerAnalysis();
  }
}

export function destroyAIConsoleLogger() {
  if (loggerInstance) {
    loggerInstance.destroy();
    loggerInstance = null;
  }
}

export default AIConsoleLogger;
