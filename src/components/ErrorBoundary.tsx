import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'অপ্রত্যাশিত একটি সমস্যা হয়েছে।',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#E9EFF9] flex items-center justify-center p-5">
          <div className="w-full max-w-[400px] bg-white rounded-[14px] border border-[#DCE5F4] shadow-lg p-6 text-center">
            <h1 className="font-ui-serif text-[20px] font-bold text-[#0F172A] mb-2">
              সমস্যা দেখা দিয়েছে
            </h1>
            <p className="text-[14px] text-[#64748B] mb-5 break-words">
              পেজটি রিফ্রেশ করে আবার চেষ্টা করুন।
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full h-[44px] bg-[#0F47C6] text-white font-semibold rounded-[8px] cursor-pointer hover:bg-[#0D3CA8]"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
