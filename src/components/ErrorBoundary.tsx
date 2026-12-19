import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8EFDF] text-[#49372C] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-3xl bg-[#FFFBF2] border border-[#8E292E]/40 p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-[#8E292E]">
              Đã có sự cố hiển thị
            </h1>
            <p className="text-sm text-[#49372C]/80">
              Hệ thống gặp lỗi tạm thời khi xử lý dữ liệu. Vui lòng tải lại trang để tiếp tục trải
              nghiệm.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#8E292E] text-[#FFFBF2] text-sm font-semibold"
            >
              Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
