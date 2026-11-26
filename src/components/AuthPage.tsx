import { useState } from 'react';
import { AlertCircle, CheckCircle2, KeyRound, Mail, UserPlus } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { AppRoute } from './Navbar';

interface AuthPageProps {
  onNavigate: (route: AppRoute) => void;
  redirectAfter?: AppRoute;
  headingOverride?: string;
  adminOnly?: boolean;
}

type AuthTab = 'signin' | 'register' | 'reset';

export function AuthPage({
  onNavigate,
  redirectAfter = '/profile',
  headingOverride,
  adminOnly = false,
}: AuthPageProps) {
  const { signInWithGoogle, signInWithEmail, registerWithEmail, sendResetEmail } = useAuth();
  const [tab, setTab] = useState<AuthTab>('signin');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const mapAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Use Google Sign-In below, or enable Email/Password under Authentication -> Sign-in method.';
    }
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
      return 'Invalid email or password.';
    }
    if (raw.includes('auth/email-already-in-use')) {
      return 'An account with this email already exists.';
    }
    if (raw.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters.';
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Google Sign-In popup was closed before completing.';
    }
    return raw;
  };

  const handleGoogleLogin = async () => {
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);
    try {
      await signInWithGoogle();
      onNavigate(redirectAfter);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);
    setBusy(true);

    try {
      if (tab === 'signin') {
        await signInWithEmail(email, password);
        onNavigate(redirectAfter);
      } else if (tab === 'register') {
        if (displayName.trim().length < 2) {
          setErrorMsg('Enter your display name (at least 2 characters).');
          setBusy(false);
          return;
        }
        await registerWithEmail(displayName, email, password);
        setInfoMsg(
          'Account created! A verification email has been sent to your inbox. Please verify your email before placing orders.'
        );
      } else {
        await sendResetEmail(email);
        setInfoMsg('Password reset link sent to your email address.');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div className="rounded-2xl border border-white/10 bg-[#10121b] p-6 sm:p-8 space-y-6">
        <div className="space-y-1.5 text-center">
          <h1 className="font-display text-2xl font-bold text-white">
            {headingOverride ||
              (tab === 'signin'
                ? 'Sign In to Your Account'
                : tab === 'register'
                ? 'Create Customer Account'
                : 'Reset Your Password')}
          </h1>
          <p className="text-xs text-zinc-400">
            Secure Firebase authentication for orders, payment verification, and profile management.
          </p>
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleGoogleLogin()}
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-white/15 bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-50 py-2.5 px-4 text-sm font-semibold transition-colors"
        >
          <span>Continue with Google</span>
        </button>

        <div className="relative flex items-center py-1">
          <div className="flex-grow border-t border-white/10" />
          <span className="mx-3 text-xs text-zinc-500">or with email</span>
          <div className="flex-grow border-t border-white/10" />
        </div>

        <div className={`grid ${adminOnly ? 'grid-cols-2' : 'grid-cols-3'} gap-1 rounded-lg border border-white/10 bg-zinc-950 p-1`}>
          <button
            type="button"
            onClick={() => {
              setTab('signin');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
              tab === 'signin' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          {!adminOnly ? (
            <button
              type="button"
              onClick={() => {
                setTab('register');
                setErrorMsg(null);
                setInfoMsg(null);
              }}
              className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                tab === 'register' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              Register
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => {
              setTab('reset');
              setErrorMsg(null);
              setInfoMsg(null);
            }}
            className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
              tab === 'reset' ? 'bg-indigo-600 text-white' : 'text-zinc-400 hover:text-white'
            }`}
          >
            Forgot
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="space-y-4">
          {tab === 'register' ? (
            <div>
              <label htmlFor="auth-display-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Full Name
              </label>
              <input
                id="auth-display-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          ) : null}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-zinc-300 mb-1.5">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {tab !== 'reset' ? (
            <div>
              <label htmlFor="auth-password" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          ) : null}

          {errorMsg ? (
            <div className="flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-950/30 p-3 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          ) : null}

          {infoMsg ? (
            <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMsg}</span>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={busy}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 py-2.5 px-4 text-sm font-semibold text-white transition-all"
          >
            {tab === 'signin' ? (
              <>
                <KeyRound className="w-4 h-4" />
                <span>{busy ? 'Signing In...' : 'Sign In'}</span>
              </>
            ) : tab === 'register' ? (
              <>
                <UserPlus className="w-4 h-4" />
                <span>{busy ? 'Creating Account...' : 'Create Account'}</span>
              </>
            ) : (
              <>
                <Mail className="w-4 h-4" />
                <span>{busy ? 'Sending...' : 'Send Reset Link'}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
