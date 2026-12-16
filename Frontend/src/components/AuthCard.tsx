import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, ServerOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, supabaseConfigured } from '../lib/supabase';

type Mode = 'login' | 'signup';

const COPY: Record<Mode, { title: string; subtitle: string; cta: string; switchHint: string }> = {
  login: {
    title: 'Welcome back',
    subtitle: 'Sign in to predict prices and access your history',
    cta: 'Log in',
    switchHint: 'New to ModelX? Switch to Sign up above.',
  },
  signup: {
    title: 'Create account',
    subtitle: 'Join ModelX to save predictions and model feedback',
    cta: 'Sign up',
    switchHint: 'Already have an account? Switch to Log in above.',
  },
};

function friendlyError(message: string): string {
  if (/supabaseurl/i.test(message)) {
    return 'Cannot reach the authentication server. Restart the frontend dev server and try again.';
  }
  if (/invalid login credentials/i.test(message)) {
    return 'Incorrect email or password. Please try again.';
  }
  if (/user already registered|already exists/i.test(message)) {
    return 'This email already has an account. Switch to Log in.';
  }
  if (/error sending confirmation email|error sending .*email/i.test(message)) {
    return 'Could not send the confirmation email. Turn OFF “Confirm email” in Supabase Auth, or check SMTP settings.';
  }
  if (/email not confirmed/i.test(message)) {
    return 'Please confirm your email first, then log in.';
  }
  if (/network|fetch|failed/i.test(message)) {
    return 'Network error. Check your connection and retry.';
  }
  return message;
}

function GoogleMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M21.35 11.1H12v2.9h5.35c-.5 2.4-2.55 3.7-5.35 3.7a5.9 5.9 0 0 1 0-11.8c1.5 0 2.85.55 3.9 1.45l2.15-2.1A9 9 0 1 0 12 21a9 9 0 0 0 9.35-9.9z"
      />
    </svg>
  );
}

export default function AuthCard() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const copy = COPY[mode];

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const client = supabase();
      if (mode === 'login') {
        const { error } = await client.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await client.auth.signUp({ email, password });
        if (error) throw error;
      }
      navigate('/predict', { replace: true });
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : 'Something went wrong.'));
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setGoogleLoading(true);
    try {
      const { error } = await supabase().auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/predict` },
      });
      if (error) throw error;
    } catch (err) {
      setError(friendlyError(err instanceof Error ? err.message : 'Google sign-in failed.'));
      setGoogleLoading(false);
    }
  }

  if (!supabaseConfigured) {
    return (
      <div className="mx-card-elevated w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/30 bg-amber-500/15 text-amber-300">
          <ServerOff size={20} />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-white">Authentication not configured</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/60">
          Add <code className="font-mono text-white/85">VITE_SUPABASE_URL</code> and{' '}
          <code className="font-mono text-white/85">VITE_SUPABASE_ANON_KEY</code> to{' '}
          <code className="font-mono text-white/85">Frontend/.env.local</code> and restart the dev server.
        </p>
        <Link to="/" className="mx-btn-secondary mt-6">
          <ArrowLeft size={15} />
          Back to Market Overview
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="relative w-full max-w-sm overflow-hidden rounded-[28px] border border-white/20 bg-gradient-to-b from-white/[0.14] via-white/[0.07] to-white/[0.03] shadow-[0_40px_90px_-20px_rgba(0,0,0,0.85),0_0_60px_-20px_rgba(168,85,247,0.35),inset_0_1px_0_rgba(255,255,255,0.35),inset_0_-1px_0_rgba(255,255,255,0.06)] backdrop-blur-2xl backdrop-saturate-150"
    >
      <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full bg-accent/25 blur-3xl" />

      <div className="relative p-7 sm:p-8">
        <h1 className="text-center text-[26px] font-semibold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)]">
          {copy.title}
        </h1>
        <p className="mt-1.5 text-center text-[13px] text-white/65">{copy.subtitle}</p>

        <div
          role="tablist"
          aria-label="Authentication mode"
          className="mt-6 grid grid-cols-2 rounded-2xl border border-white/10 bg-black/45 p-1 shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]"
        >
          {(['login', 'signup'] as Mode[]).map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={mode === m}
              onClick={() => {
                setMode(m);
                setError(null);
              }}
              className={`mx-focus rounded-xl py-2 text-sm font-medium transition-all duration-200 ${
                mode === m
                  ? 'bg-gradient-to-b from-white/20 to-white/10 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3),0_4px_12px_rgba(0,0,0,0.4)]'
                  : 'text-white/55 hover:text-white/85'
              }`}
            >
              {m === 'login' ? 'Log in' : 'Sign up'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-3.5">
          <label className="group flex items-center gap-3 rounded-2xl border border-white/12 bg-black/45 px-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all focus-within:border-accent/70 focus-within:shadow-[inset_0_2px_8px_rgba(0,0,0,0.45),0_0_0_3px_rgba(168,85,247,0.18)]">
            <Mail size={17} className="shrink-0 text-white/45 transition-colors group-focus-within:text-accent" />
            <span className="sr-only">Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="email"
              className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-white/40"
            />
          </label>

          <label className="group flex items-center gap-3 rounded-2xl border border-white/12 bg-black/45 px-4 shadow-[inset_0_2px_8px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] transition-all focus-within:border-accent/70 focus-within:shadow-[inset_0_2px_8px_rgba(0,0,0,0.45),0_0_0_3px_rgba(168,85,247,0.18)]">
            <Lock size={17} className="shrink-0 text-white/45 transition-colors group-focus-within:text-accent" />
            <span className="sr-only">Password</span>
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (6+ characters)"
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="w-full bg-transparent py-3.5 text-sm text-white outline-none placeholder:text-white/40"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="mx-focus rounded-md p-1 text-white/45 transition-colors hover:text-white/85"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </label>

          {error && (
            <motion.p
              role="alert"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-start gap-2 overflow-hidden rounded-xl border border-red-400/25 bg-red-500/12 px-3.5 py-2.5 text-[13px] leading-snug text-red-200"
            >
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mx-btn-primary group relative w-full overflow-hidden py-3.5"
          >
            <span className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading && <Loader2 size={16} className="animate-spin" />}
              {copy.cta}
            </span>
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-white/40">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-white/15" />
          or
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-white/15" />
        </div>

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="mx-btn-secondary w-full rounded-2xl py-3.5"
        >
          {googleLoading ? <Loader2 size={16} className="animate-spin" /> : <GoogleMark />}
          Continue with Google
        </button>

        <p className="mt-5 text-center text-xs text-white/50">{copy.switchHint}</p>
      </div>
    </motion.div>
  );
}
