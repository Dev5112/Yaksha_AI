import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: "" };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error, errorInfo: "" };
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    console.error("ErrorBoundary caught:", error, info);
    this.setState({ errorInfo: info.componentStack });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#0f0f1a",
            color: "#e0e0e8",
            fontFamily: "Inter, system-ui, sans-serif",
            padding: "2rem",
          }}
        >
          <div
            style={{
              maxWidth: 640,
              width: "100%",
              background: "#1a1a2e",
              border: "1px solid #2a2a4a",
              borderRadius: "1rem",
              padding: "2rem",
              boxShadow: "0 8px 32px rgba(0,0,0,0.4)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.5rem" }}>
              <div
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: "0.75rem",
                  background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "1.25rem",
                }}
              >
                ⚡
              </div>
              <div>
                <h1 style={{ margin: 0, fontSize: "1.125rem", fontWeight: 700 }}>Yaksha AI</h1>
                <p style={{ margin: 0, fontSize: "0.75rem", color: "#888" }}>Something went wrong</p>
              </div>
            </div>

            <div
              style={{
                background: "#0f0f1a",
                border: "1px solid #ef4444",
                borderRadius: "0.75rem",
                padding: "1rem",
                marginBottom: "1rem",
              }}
            >
              <p style={{ margin: "0 0 0.5rem", color: "#ef4444", fontWeight: 600, fontSize: "0.875rem" }}>
                ❌ {this.state.error?.name ?? "Error"}
              </p>
              <p style={{ margin: 0, fontSize: "0.8125rem", color: "#fca5a5", fontFamily: "monospace" }}>
                {this.state.error?.message ?? "Unknown error"}
              </p>
            </div>

            {this.state.errorInfo && (
              <details style={{ marginBottom: "1rem" }}>
                <summary
                  style={{ cursor: "pointer", color: "#888", fontSize: "0.75rem", marginBottom: "0.5rem" }}
                >
                  Component stack trace
                </summary>
                <pre
                  style={{
                    background: "#0a0a14",
                    border: "1px solid #2a2a4a",
                    borderRadius: "0.5rem",
                    padding: "0.75rem",
                    fontSize: "0.6875rem",
                    overflowX: "auto",
                    color: "#a0a0c0",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                    margin: 0,
                  }}
                >
                  {this.state.errorInfo}
                </pre>
              </details>
            )}

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <button
                onClick={() => window.location.reload()}
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: "0.75rem",
                  background: "linear-gradient(135deg, #7c3aed, #3b82f6)",
                  color: "#fff",
                  border: "none",
                  fontWeight: 600,
                  fontSize: "0.875rem",
                  cursor: "pointer",
                }}
              >
                Reload Page
              </button>
              <button
                onClick={() => {
                  localStorage.clear();
                  window.location.href = "/login";
                }}
                style={{
                  flex: 1,
                  height: 40,
                  borderRadius: "0.75rem",
                  background: "transparent",
                  color: "#888",
                  border: "1px solid #2a2a4a",
                  fontWeight: 500,
                  fontSize: "0.875rem",
                  cursor: "pointer",
                }}
              >
                Clear & Go to Login
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
