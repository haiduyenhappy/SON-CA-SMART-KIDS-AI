import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class FirebaseErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    let friendly = 'Ứng dụng vừa gặp một chút gián đoạn khi đồng bộ dữ liệu.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed?.error?.includes('permission') || parsed?.error?.includes('PERMISSION_DENIED')) {
        friendly =
          'Tài khoản hiện tại không có quyền truy cập vào dữ liệu này. Vui lòng kiểm tra mã kết nối hoặc đăng nhập đúng không gian.';
      }
    } catch {
      if (error.message) {
        friendly = 'Đã có sự cố nhỏ xảy ra. Dữ liệu học tập của bé vẫn được bảo vệ an toàn.';
      }
    }
    return { hasError: true, message: friendly };
  }

  componentDidCatch(error: Error) {
    console.error('ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FFFDF8] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-[32px] border-2 border-[#E5DFD2] p-8 text-center shadow-lg space-y-5">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#FFF4E5] text-[#D97706] flex items-center justify-center">
              <ShieldAlert className="w-8 h-8" />
            </div>
            <h2 className="font-display font-bold text-2xl text-[#1E293B]">
              Cần tải lại một chút nhé
            </h2>
            <p className="text-sm font-semibold text-[#475569] leading-relaxed">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.reload();
              }}
              className="toy-btn-primary inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-white font-display font-bold text-sm cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Quay lại SON CA SMART KIDS AI
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
