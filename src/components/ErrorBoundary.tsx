import React, { ErrorInfo, ReactNode } from "react";
import { AlertTriangle, RefreshCw, Shield } from "lucide-react";

interface Props {
  children: ReactNode;
  locale?: "ar" | "en";
  componentName?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ errorInfo });
    console.error(`[CAEOS ErrorBoundary] Component crashed: ${this.props.componentName || "Unknown"}`, error, errorInfo);
  }

  handleReset() {
    this.setState({ hasError: false, error: null, errorInfo: null });
  }

  render() {
    const { hasError, error } = this.state;
    const { locale = "ar", componentName } = this.props;

    if (hasError) {
      return (
        <div className="bg-[#0a0510] border border-red-900/40 rounded-xl p-5 flex flex-col items-center justify-center gap-4 min-h-[160px] text-center">
          <div className="flex items-center gap-2.5">
            <div className="h-10 w-10 rounded-full bg-red-950/40 border border-red-800/40 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-red-400" />
            </div>
            <div className="text-left">
              <p className="text-[11px] font-mono font-bold text-red-400 tracking-widest uppercase">
                {locale === "ar" ? "خطأ في المكوّن" : "Component Error"}
              </p>
              {componentName && (
                <p className="text-[10px] text-red-500/60 font-mono">{componentName}</p>
              )}
            </div>
          </div>

          <p className="text-xs text-gray-400 font-mono max-w-sm leading-relaxed">
            {locale === "ar"
              ? "حدث خطأ غير متوقع في هذا القسم. باقي النظام يعمل بشكل طبيعي."
              : "An unexpected error occurred in this section. The rest of the system is unaffected."}
          </p>

          {error && (
            <p className="text-[10px] text-red-600/70 font-mono bg-red-950/20 border border-red-900/20 rounded px-3 py-1.5 max-w-sm truncate">
              {error.message}
            </p>
          )}

          <div className="flex gap-2">
            <button
              onClick={this.handleReset}
              className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 border border-emerald-900/50 bg-emerald-950/20 hover:bg-emerald-950/40 rounded-md px-3 py-1.5 transition-colors"
            >
              <RefreshCw className="h-3 w-3" />
              {locale === "ar" ? "إعادة المحاولة" : "Retry"}
            </button>
            <button
              onClick={() => window.location.reload()}
              className="flex items-center gap-1.5 text-[10px] font-mono text-gray-400 border border-gray-800/50 bg-gray-900/20 hover:bg-gray-800/30 rounded-md px-3 py-1.5 transition-colors"
            >
              <Shield className="h-3 w-3" />
              {locale === "ar" ? "إعادة تحميل الصفحة" : "Reload Page"}
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
