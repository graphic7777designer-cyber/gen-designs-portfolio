import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Home,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import { useFirebaseAuth } from '../FirebaseAuthContext';
import { ADMIN_OWNER_EMAIL } from '../../lib/portfolioTypes';

type AuthMode = 'login' | 'setup' | 'reset';

interface AdminLoginScreenProps {
  onBackHome: () => void;
}

function formatAuthError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('auth/operation-not-allowed')) {
    return 'Email/Password sign-in is not enabled in Firebase Console yet. Use "Sign in with Google" right now, or enable Email/Password under Firebase Console → Authentication → Sign-in method.';
  }
  if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
    return 'Invalid email or password. Double-check your credentials or reset your password.';
  }
  if (raw.includes('auth/user-not-found')) {
    return 'No admin account found for that email. Sign in with Google or use Initial Owner Setup.';
  }
  if (raw.includes('auth/email-already-in-use')) {
    return 'An account already exists for this email. Switch to Sign In or Reset Password.';
  }
  if (raw.includes('auth/weak-password')) {
    return 'Please choose a stronger password (at least 8 characters recommended).';
  }
  if (raw.includes('auth/popup-closed-by-user')) {
    return 'Sign-in window was closed before completing authentication.';
  }
  if (raw.includes('auth/too-many-requests')) {
    return 'Too many attempts. Please wait a minute before trying again.';
  }
  return raw;
}

export function AdminLoginScreen({ onBackHome }: AdminLoginScreenProps) {
  const {
    user,
    isAdmin,
    adminCheckLoading,
    signInGoogle,
    signInEmail,
    registerInitialAdminEmail,
    sendPasswordReset,
    logout,
    refreshAdminClaim,
  } = useFirebaseAuth();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState(ADMIN_OWNER_EMAIL);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleGoogle = async () => {
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      await signInGoogle();
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfo(null);

    if (!email.trim().includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'reset') {
      setBusy(true);
      try {
        await sendPasswordReset(email);
        setInfo(`Password reset link sent to ${email.trim()}. Check your inbox and spam folder.`);
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (mode === 'setup') {
      if (password !== confirmPassword) {
        setError('Passwords do not match.');
        return;
      }
      if (email.trim().toLowerCase() !== ADMIN_OWNER_EMAIL.toLowerCase()) {
        setError(
          `Initial owner setup is restricted to the authorized studio email (${ADMIN_OWNER_EMAIL}).`
        );
        return;
      }
      setBusy(true);
      try {
        await registerInitialAdminEmail(email, password);
        setInfo(
          'Account created! Please check your email inbox to verify your address, then click "I Verified My Email".'
        );
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    try {
      await signInEmail(email, password);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // Signed-in but NOT authorized (either unverified email or non-admin account)
  if (user && !isAdmin && !adminCheckLoading) {
    const isOwnerUnverified =
      !user.emailVerified && user.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase();

    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050606] px-6 py-12 text-[#F2F5F3]">
        <div className="w-full max-w-md rounded-3xl p-8 glass-panel gloss-sheen">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/10">
            <ShieldAlert className="h-6 w-6 text-amber-300" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold">
            {isOwnerUnverified ? 'Verify Your Email to Continue' : 'Unauthorized Account'}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#98A49C]">
            {isOwnerUnverified ? (
              <>
                You signed in as <span className="text-[#F2F5F3]">{user.email}</span>, but Firebase
                reports your email is not yet verified. Open the verification link sent to your inbox
                (or sign in with Google directly) to unlock admin permissions.
              </>
            ) : (
              <>
                Signed in as <span className="text-[#F2F5F3]">{user.email}</span>. Only the
                authorized GEN DESIGNS administrator account can access this dashboard.
              </>
            )}
          </p>

          <div className="mt-6 flex flex-col gap-3">
            {isOwnerUnverified && (
              <button
                type="button"
                onClick={() => void refreshAdminClaim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#2EFF66] px-5 py-2.5 text-sm font-semibold text-[#050806] hover:bg-[#52FF83] cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                <span>I Verified My Email — Refresh</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-white/15 px-5 py-2.5 text-sm font-medium text-[#F2F5F3] hover:border-red-400/50 hover:text-red-200 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 text-xs font-medium text-[#98A49C] hover:text-[#F2F5F3] cursor-pointer"
            >
              <Home className="h-3.5 w-3.5" />
              <span>Back to Public Website</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050606] px-6 py-12 text-[#F2F5F3]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full opacity-20 blur-[120px]"
        style={{ background: 'radial-gradient(circle, #2EFF66 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-md rounded-3xl p-7 sm:p-9 glass-panel gloss-sheen">
        <div className="flex items-center justify-between">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2EFF66]/35 bg-[#2EFF66]/12">
            <Lock className="h-5 w-5 text-[#2EFF66]" />
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#98A49C] transition-colors hover:text-[#2EFF66] cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            <span>Public Site</span>
          </button>
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#F2F5F3]">
          GEN DESIGNS Admin
        </h1>
        <p className="mt-1.5 text-sm text-[#98A49C]">
          Private portfolio management dashboard. Authorized administrator sign-in required.
        </p>

        {/* Primary Google Sign-In (works immediately out of the box) */}
        <button
          type="button"
          onClick={handleGoogle}
          disabled={busy || adminCheckLoading}
          className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#2EFF66] px-5 py-3 text-sm font-semibold text-[#050806] transition-all hover:bg-[#52FF83] disabled:opacity-65 cursor-pointer"
        >
          {busy || adminCheckLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Lock className="h-4 w-4" />
          )}
          <span>Sign in with Google</span>
        </button>

        <div className="my-6 flex items-center gap-3 text-[11px] font-mono text-[#98A49C]">
          <span className="h-px flex-1 bg-white/10" />
          <span>or email &amp; password</span>
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Auth mode switch */}
        <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#080B09] p-1 text-xs">
          {(
            [
              { id: 'login', label: 'Sign In' },
              { id: 'setup', label: 'Initial Setup' },
              { id: 'reset', label: 'Reset' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMode(tab.id);
                setError(null);
                setInfo(null);
              }}
              className={`rounded-lg py-2 font-medium transition-colors cursor-pointer ${
                mode === tab.id
                  ? 'bg-white/[0.12] text-[#F2F5F3]'
                  : 'text-[#98A49C] hover:text-[#F2F5F3]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <form onSubmit={handleEmailSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#F2F5F3]">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-2.5 text-sm text-[#F2F5F3] outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20"
            />
          </div>

          {mode !== 'reset' && (
            <div>
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#F2F5F3]">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete={mode === 'setup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-2.5 text-sm text-[#F2F5F3] outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20"
              />
            </div>
          )}

          {mode === 'setup' && (
            <div>
              <label
                htmlFor="admin-confirm-password"
                className="block text-xs font-medium text-[#F2F5F3]"
              >
                Confirm Password
              </label>
              <input
                id="admin-confirm-password"
                type="password"
                required
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repeat password"
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-[#080B09] px-4 py-2.5 text-sm text-[#F2F5F3] outline-none transition-colors focus:border-[#2EFF66] focus:ring-2 focus:ring-[#2EFF66]/20"
              />
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-400/35 bg-red-500/10 p-3 text-xs leading-relaxed text-red-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="flex items-start gap-2 rounded-xl border border-[#2EFF66]/35 bg-[#2EFF66]/10 p-3 text-xs leading-relaxed text-[#D8FFE2]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2EFF66]" />
              <span>{info}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-sm font-medium text-[#F2F5F3] transition-colors hover:border-[#2EFF66]/50 hover:text-[#2EFF66] disabled:opacity-60 cursor-pointer"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? 'Sign In With Email'
                : mode === 'setup'
                  ? 'Create Initial Owner Account'
                  : 'Send Password Reset Email'}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}
