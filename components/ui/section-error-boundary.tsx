"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { reportClientError } from "@/lib/client-error-reporter";
import {
  AlertCircle,
  RefreshCcw,
  ChevronDown,
  ChevronUp,
  Copy,
  Check,
} from "lucide-react";

interface SectionErrorBoundaryProps {
  children: ReactNode;
  title?: string;
  fallback?: ReactNode;
  onReset?: () => void;
  resetKeys?: unknown[];
}

interface SectionErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  showDetails: boolean;
  copied: boolean;
}

export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  constructor(props: SectionErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    };
  }

  static getDerivedStateFromError(
    error: Error,
  ): Partial<SectionErrorBoundaryState> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    this.setState({ errorInfo });
    console.error(
      `[Section Error in "${this.props.title || "Dashboard Widget"}"]`,
      error,
      errorInfo,
    );
    reportClientError(error, {
      source: "boundary",
      context: {
        section: this.props.title || "Dashboard Widget",
        componentStack: errorInfo.componentStack
          ? errorInfo.componentStack.slice(0, 2000)
          : null,
      },
    });
  }

  componentDidUpdate(prevProps: SectionErrorBoundaryProps): void {
    if (this.state.hasError && this.props.resetKeys) {
      const hasChanged = this.props.resetKeys.some(
        (key, index) =>
          key !==
          (prevProps.resetKeys ? prevProps.resetKeys[index] : undefined),
      );
      if (hasChanged) {
        this.resetError();
      }
    }
  }

  resetError = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
      showDetails: false,
      copied: false,
    });
    this.props.onReset?.();
  };

  handleCopy = (): void => {
    const errorText = `${this.state.error?.message || "Unknown error"}\n${this.state.errorInfo?.componentStack || ""}`;
    navigator.clipboard.writeText(errorText);
    this.setState({ copied: true });
    setTimeout(() => this.setState({ copied: false }), 2000);
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const sectionTitle = this.props.title || "This Dashboard Section";

      return (
        <div className="rounded-xl border border-red-200 bg-red-50/60 p-5 shadow-xs">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-red-200 bg-white text-red-600">
                <AlertCircle className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-neutral-900">
                  Failed to render {sectionTitle}
                </h4>
                <p className="text-xs text-neutral-500">
                  {this.state.error?.message ||
                    "An unexpected rendering error occurred."}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={this.resetError}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 shadow-xs transition-colors hover:border-neutral-400"
              >
                <RefreshCcw className="h-3.5 w-3.5" />
                <span>Retry</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  this.setState((prev) => ({ showDetails: !prev.showDetails }))
                }
                className="inline-flex cursor-pointer items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs text-neutral-500 transition-colors hover:text-neutral-900"
                title="Toggle technical details"
              >
                <span>Details</span>
                {this.state.showDetails ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          {this.state.showDetails && (
            <div className="mt-4 space-y-2 border-t border-red-200/70 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-neutral-500">
                  Error stack
                </span>
                <button
                  type="button"
                  onClick={this.handleCopy}
                  className="inline-flex cursor-pointer items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900"
                >
                  {this.state.copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy error</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="max-h-36 overflow-auto rounded-lg bg-neutral-900 p-3 font-mono text-[11px] text-red-200">
                {this.state.error?.stack || this.state.error?.message}
                {this.state.errorInfo?.componentStack}
              </pre>
            </div>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
