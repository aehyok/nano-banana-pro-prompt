"use client";

import { useState, useEffect } from "react";

export default function TestLogsPage() {
  const [count, setCount] = useState(0);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    console.log("🎯 测试页面已加载");
    console.info("当前环境:", process.env.NODE_ENV);
  }, []);

  useEffect(() => {
    if (count > 0) {
      console.log("📊 计数器更新:", count);

      if (count === 5) {
        console.warn("⚠️ 计数器已达到 5，小心了！");
      }

      if (count >= 10) {
        console.error("❌ 计数器超过 10 了！这是一个测试错误");
      }
    }
  }, [count]);

  const handleClick = () => {
    console.log("👆 按钮被点击");
    setCount((prev) => prev + 1);
  };

  const handleError = () => {
    console.error("💥 手动触发错误", {
      timestamp: new Date().toISOString(),
      userAction: "click-error-button",
      count,
    });

    try {
      // 故意触发一个错误
      throw new Error("这是一个测试错误，用于触发堆栈跟踪");
    } catch (error) {
      console.error("捕获到错误:", error);
    }
  };

  const handleFetchData = async () => {
    console.log("🌐 开始获取数据...");

    try {
      const response = await fetch("/api/images");
      const result = await response.json();

      console.log("✅ 数据获取成功:", {
        total: result.total,
        count: result.data?.length,
      });

      setData(result);
    } catch (error) {
      console.error("❌ 数据获取失败:", error);
    }
  };

  const handleWarning = () => {
    console.warn("⚠️ 这是一个警告消息", {
      level: "warning",
      message: "某些功能可能无法正常工作",
    });
  };

  const handleDebug = () => {
    console.debug("🐛 调试信息:", {
      state: { count, hasData: !!data },
      timestamp: Date.now(),
      userAgent: navigator.userAgent,
    });
  };

  const handleInfo = () => {
    console.info("ℹ️ 系统信息:", {
      screen: `${window.screen.width}x${window.screen.height}`,
      viewport: `${window.innerWidth}x${window.innerHeight}`,
      language: navigator.language,
    });
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "2rem",
        background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      }}
    >
      <div
        style={{
          maxWidth: "800px",
          margin: "0 auto",
          background: "white",
          borderRadius: "16px",
          padding: "2rem",
          boxShadow: "0 20px 60px rgba(0,0,0,0.3)",
        }}
      >
        <h1
          style={{
            fontSize: "2.5rem",
            marginBottom: "1rem",
            color: "#667eea",
          }}
        >
          🧪 Console.log 测试页面
        </h1>

        <p
          style={{
            fontSize: "1.1rem",
            color: "#666",
            marginBottom: "2rem",
          }}
        >
          点击下面的按钮来生成各种类型的控制台日志，然后在 AI 聊天窗口运行{" "}
          <code
            style={{
              background: "#f0f0f0",
              padding: "0.25rem 0.5rem",
              borderRadius: "4px",
              color: "#e74c3c",
            }}
          >
            /get-logs
          </code>{" "}
          查看所有日志！
        </p>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            marginBottom: "2rem",
            padding: "1.5rem",
            background:
              count >= 10 ? "#fee" : count >= 5 ? "#fef3cd" : "#e8f5e9",
            borderRadius: "8px",
            border:
              count >= 10
                ? "2px solid #f44336"
                : count >= 5
                ? "2px solid #ff9800"
                : "2px solid #4caf50",
          }}
        >
          <span style={{ fontSize: "3rem", marginRight: "1rem" }}>
            {count >= 10 ? "🔥" : count >= 5 ? "⚠️" : "✅"}
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: "1.5rem" }}>计数器: {count}</h2>
            <p style={{ margin: "0.5rem 0 0 0", color: "#666" }}>
              {count >= 10
                ? "已触发错误日志！"
                : count >= 5
                ? "已触发警告日志"
                : "正常状态"}
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          <button
            onClick={handleClick}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#667eea",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "transform 0.2s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            📊 增加计数器
          </button>

          <button
            onClick={handleError}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#f44336",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            ❌ 触发错误
          </button>

          <button
            onClick={handleWarning}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#ff9800",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            ⚠️ 触发警告
          </button>

          <button
            onClick={handleInfo}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#2196f3",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            ℹ️ 系统信息
          </button>

          <button
            onClick={handleDebug}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#9c27b0",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            🐛 调试信息
          </button>

          <button
            onClick={handleFetchData}
            style={{
              padding: "1rem",
              fontSize: "1rem",
              background: "#4caf50",
              color: "white",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.transform = "scale(1.05)")
            }
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            🌐 获取数据
          </button>
        </div>

        {data && (
          <div
            style={{
              padding: "1rem",
              background: "#f5f5f5",
              borderRadius: "8px",
              marginTop: "1rem",
            }}
          >
            <h3>已获取数据：</h3>
            <p>总数: {data.total}</p>
            <p>图片数量: {data.data?.length || 0}</p>
          </div>
        )}

        <div
          style={{
            marginTop: "2rem",
            padding: "1.5rem",
            background: "#fff3cd",
            borderRadius: "8px",
            border: "1px solid #ffc107",
          }}
        >
          <h3 style={{ margin: "0 0 1rem 0", color: "#856404" }}>
            💡 使用提示
          </h3>
          <ol style={{ margin: 0, paddingLeft: "1.5rem", color: "#856404" }}>
            <li>点击上面的按钮生成各种类型的日志</li>
            <li>打开浏览器控制台（F12）查看日志输出</li>
            <li>等待 3 秒（或点击"触发错误"立即发送）</li>
            <li>
              在 IDE 的 AI 聊天窗口运行 <code>/get-logs</code>
            </li>
            <li>AI 会显示并分析所有日志！</li>
          </ol>
        </div>

        <div
          style={{
            marginTop: "1rem",
            textAlign: "center",
          }}
        >
          <a
            href="/"
            style={{
              color: "#667eea",
              textDecoration: "none",
              fontSize: "1.1rem",
            }}
          >
            ← 返回首页
          </a>
        </div>
      </div>
    </div>
  );
}
