import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';

interface LoginViewProps {
  onLoginSuccess: (needsVerification?: boolean) => void;
}

function getAuthErrorMessage(code: string, mode: 'google' | 'login' | 'signup' | 'reset'): string {
  switch (code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'লগইন পপআপ বন্ধ করা হয়েছে। আবার চেষ্টা করুন।';
    case 'auth/popup-blocked':
      return 'ব্রাউজারে পপআপ ব্লক করা হয়েছে। দয়া করে Allow করে আবার চেষ্টা করুন।';
    case 'auth/unauthorized-domain':
      return 'এই ওয়েবসাইট ডোমেইনটি Firebase Authentication-এর Authorized domains-এ যুক্ত করা নেই। Firebase Console থেকে ডোমেইনটি যুক্ত করুন।';
    case 'auth/operation-not-allowed':
      if (mode === 'google') {
        return 'Firebase Console-এ Google Sign-In চালু করা নেই। Authentication → Sign-in method থেকে Google চালু করুন।';
      }
      return 'Firebase Console-এ Email/Password চালু করা নেই। Authentication → Sign-in method থেকে Email/Password চালু করুন, অথবা উপরের "Login with Google" ব্যবহার করুন।';
    case 'auth/email-already-in-use':
      return 'এই Gmail দিয়ে ইতিমধ্যেই অ্যাকাউন্ট খোলা আছে। Login ট্যাবে গিয়ে পাসওয়ার্ড দিন অথবা "Login with Google" ব্যবহার করুন।';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'ইমেইল বা পাসওয়ার্ড সঠিক নয়। আপনি আগে Google দিয়ে সাইন আপ করে থাকলে "Login with Google" বাটনে ক্লিক করুন।';
    case 'auth/weak-password':
      return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
    case 'auth/invalid-email':
      return 'সঠিক Gmail / ইমেইল ঠিকানা লিখুন।';
    case 'auth/user-disabled':
      return 'এই অ্যাকাউন্টটি বন্ধ (disabled) করা হয়েছে। সাপোর্টে যোগাযোগ করুন।';
    case 'auth/too-many-requests':
      return 'অতিরিক্ত চেষ্টার কারণে সাময়িকভাবে ব্লক করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
    case 'auth/network-request-failed':
      return 'ইন্টারনেট সংযোগ চেক করে আবার চেষ্টা করুন।';
    case 'auth/account-exists-with-different-credential':
      return 'এই ইমেইলটি অন্য একটি লগইন পদ্ধতিতে যুক্ত আছে। "Login with Google" দিয়ে চেষ্টা করুন।';
    default:
      if (mode === 'google') {
        return `Google লগইন সম্পন্ন হয়নি (${code || 'error'})। অন্য Gmail-এ "Access blocked" দেখালে Google Cloud Console → OAuth consent screen "In production" করতে হবে।`;
      }
      return `সম্পন্ন হয়নি (${code || 'error'})। দয়া করে আবার চেষ্টা করুন।`;
  }
}

export function LoginView({ onLoginSuccess }: LoginViewProps) {
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loadingGoogle, setLoadingGoogle] = useState(false);
  const [loadingCreds, setLoadingCreds] = useState(false);
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'info' | 'error' | 'success'>('info');

  const isBusy = loadingGoogle || loadingCreds;

  const setNotice = (text: string, tone: 'info' | 'error' | 'success' = 'error') => {
    setMessage(text);
    setMessageTone(tone);
  };

  const handleGoogleSignIn = async () => {
    if (isBusy) return;
    setMessage('');
    setLoadingGoogle(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      onLoginSuccess(!cred.user.emailVerified);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      console.error('Google Sign-In error:', code, err);
      setNotice(getAuthErrorMessage(code, 'google'), 'error');
    } finally {
      setLoadingGoogle(false);
    }
  };

  const handleCredentialsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBusy) return;
    const trimmedEmail = email.trim();
    const trimmedName = fullName.trim();

    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setNotice('সঠিক Gmail / ইমেইল ঠিকানা লিখুন।', 'error');
      return;
    }
    if (password.length < 6) {
      setNotice('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।', 'error');
      return;
    }
    if (authMode === 'signup' && trimmedName.length < 2) {
      setNotice('আপনার নাম লিখুন (কমপক্ষে ২ অক্ষর)।', 'error');
      return;
    }

    setMessage('');
    setLoadingCreds(true);
    try {
      if (authMode === 'signup') {
        const cred = await createUserWithEmailAndPassword(auth, trimmedEmail, password);
        await updateProfile(cred.user, {
          displayName: trimmedName.slice(0, 80),
        });
        try {
          await sendEmailVerification(cred.user);
        } catch (verifyErr) {
          console.error('Verification email send error:', verifyErr);
        }
        onLoginSuccess(true);
      } else {
        const cred = await signInWithEmailAndPassword(auth, trimmedEmail, password);
        onLoginSuccess(!cred.user.emailVerified);
      }
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      console.error(`Email ${authMode} error:`, code, err);
      setNotice(getAuthErrorMessage(code, authMode), 'error');
    } finally {
      setLoadingCreds(false);
    }
  };

  const handleForgotPassword = async () => {
    if (isBusy) return;
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setNotice('পাসওয়ার্ড রিসেট করতে উপরে আপনার Gmail লিখুন।', 'info');
      return;
    }
    setLoadingCreds(true);
    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setNotice('পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে। Inbox বা Spam ফোল্ডার চেক করুন।', 'success');
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      setNotice(getAuthErrorMessage(code, 'reset'), 'error');
    } finally {
      setLoadingCreds(false);
    }
  };

  return (
    <div className="bg-[#EEF4FC] px-5 py-10 min-h-[520px] flex items-center justify-center">
      <div className="w-full bg-white rounded-[12px] border border-[#DCE5F4] shadow-[0_4px_18px_rgba(15,23,42,0.06)] px-5 py-7">
        <h1 className="font-ui-serif text-[25px] font-bold text-[#0F172A] mb-6">
          {authMode === 'login' ? 'Login' : 'Sign Up'}
        </h1>

        <button
          type="button"
          disabled={isBusy}
          onClick={handleGoogleSignIn}
          className="mx-auto flex items-center justify-center gap-2.5 px-6 py-2.5 rounded-[8px] border border-[#CBD5E1] bg-white hover:bg-[#F8FAFC] active:scale-[0.98] disabled:opacity-70 transition-all text-[15px] font-medium text-[#1E293B] shadow-[0_1px_3px_rgba(15,23,42,0.06)] cursor-pointer"
        >
          {loadingGoogle ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#0F47C6]" />
          ) : (
            <svg width="19" height="19" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
              />
              <path
                fill="#EA4335"
                d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
              />
            </svg>
          )}
          <span>{loadingGoogle ? 'Signing in...' : 'Login with Google'}</span>
        </button>

        <div className="flex items-center gap-3 my-6">
          <div className="h-[1px] bg-[#E2E8F0] flex-1" />
          <span className="font-ui-serif text-[13.5px] text-[#64748B] whitespace-nowrap">
            {authMode === 'login' ? 'Or sign in with credentials' : 'Or create an account'}
          </span>
          <div className="h-[1px] bg-[#E2E8F0] flex-1" />
        </div>

        <form onSubmit={handleCredentialsSubmit} className="space-y-4">
          {authMode === 'signup' && (
            <div>
              <label
                htmlFor="login-name"
                className="block font-ui-serif text-[15px] font-bold text-[#0F172A] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="login-name"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="আপনার নাম"
                className="w-full h-[46px] px-3.5 rounded-[7px] border border-[#BFDBFE] bg-white text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F47C6] focus:outline-none transition-colors"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="login-email"
              className="block font-ui-serif text-[15px] font-bold text-[#0F172A] mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full h-[46px] px-3.5 rounded-[7px] border border-[#BFDBFE] bg-white text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F47C6] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block font-ui-serif text-[15px] font-bold text-[#0F172A]"
              >
                Password
              </label>
              {authMode === 'login' && (
                <button
                  type="button"
                  onClick={() => void handleForgotPassword()}
                  disabled={isBusy}
                  className="text-[12.5px] font-medium text-[#0F47C6] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <input
              id="login-password"
              type="password"
              autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full h-[46px] px-3.5 rounded-[7px] border border-[#BFDBFE] bg-white text-[15px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#0F47C6] focus:outline-none transition-colors"
            />
          </div>

          {message && (
            <p
              className={`text-[13px] font-medium rounded-[6px] px-3 py-2 leading-relaxed border ${
                messageTone === 'error'
                  ? 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]'
                  : messageTone === 'success'
                  ? 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]'
                  : 'text-[#1E3A8A] bg-[#EFF6FF] border-[#BFDBFE]'
              }`}
            >
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={isBusy}
            className="w-full h-[46px] mt-1 bg-[#0F47C6] hover:bg-[#0C3BA6] disabled:opacity-70 active:scale-[0.99] text-white font-semibold text-[15.5px] rounded-[7px] transition-all cursor-pointer shadow-[0_2px_8px_rgba(15,71,198,0.22)] flex items-center justify-center gap-2"
          >
            {loadingCreds && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {loadingCreds
                ? authMode === 'login'
                  ? 'Logging in...'
                  : 'Creating account...'
                : authMode === 'login'
                ? 'Login'
                : 'Create Account'}
            </span>
          </button>
        </form>

        <div className="mt-5 text-center text-[13.5px] text-[#475569]">
          {authMode === 'login' ? (
            <>
              নতুন অ্যাকাউন্ট খুলতে চান?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('signup');
                  setMessage('');
                }}
                className="font-semibold text-[#0F47C6] hover:underline cursor-pointer"
              >
                Sign Up
              </button>
            </>
          ) : (
            <>
              ইতিমধ্যেই অ্যাকাউন্ট আছে?{' '}
              <button
                type="button"
                onClick={() => {
                  setAuthMode('login');
                  setMessage('');
                }}
                className="font-semibold text-[#0F47C6] hover:underline cursor-pointer"
              >
                Login
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
