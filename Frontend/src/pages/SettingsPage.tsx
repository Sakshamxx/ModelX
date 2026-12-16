import { useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Eye, EyeOff, Loader2, LogOut } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthGate } from '../components/ui/AuthGate';
import { PageHeader } from '../components/ui/PageHeader';
import { StatusBanner } from '../components/ui/StatusBanner';
import { useSession } from '../hooks/useSession';
import { supabase } from '../lib/supabase';

interface Status {
  tone: 'success' | 'error';
  text: string;
}

function SettingsForm({ session }: { session: Session }) {
  const navigate = useNavigate();
  const [name, setName] = useState(() => String(session.user.user_metadata?.full_name ?? ''));
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [nameStatus, setNameStatus] = useState<Status | null>(null);
  const [pwStatus, setPwStatus] = useState<Status | null>(null);
  const [busyName, setBusyName] = useState(false);
  const [busyPw, setBusyPw] = useState(false);

  const email = session.user.email ?? '—';
  const initial = ((name.trim() || email)[0] ?? '?').toUpperCase();

  async function onName(e: FormEvent) {
    e.preventDefault();
    setBusyName(true);
    setNameStatus(null);
    try {
      const { error } = await supabase().auth.updateUser({ data: { full_name: name.trim() } });
      if (error) throw error;
      setNameStatus({ tone: 'success', text: 'Display name updated.' });
    } catch (err) {
      setNameStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not save display name.' });
    } finally {
      setBusyName(false);
    }
  }

  async function onPassword(e: FormEvent) {
    e.preventDefault();
    setBusyPw(true);
    setPwStatus(null);
    try {
      const { error } = await supabase().auth.updateUser({ password });
      if (error) throw error;
      setPassword('');
      setPwStatus({ tone: 'success', text: 'Password updated successfully.' });
    } catch (err) {
      setPwStatus({ tone: 'error', text: err instanceof Error ? err.message : 'Could not change password.' });
    } finally {
      setBusyPw(false);
    }
  }

  async function onSignOut() {
    await supabase().auth.signOut();
    navigate('/login', { replace: true });
  }

  return (
    <main id="main-content" className="min-h-screen bg-void px-4 pb-24 pt-24 sm:px-6 sm:pt-28">
      <div className="mx-auto w-full max-w-2xl">
        <PageHeader
          eyebrow="Account"
          title="Settings"
          description="Manage your ModelX profile, credentials, and active session."
          action={
            <Link to="/predict" className="mx-btn-secondary">
              Back to Predict
            </Link>
          }
        />

        <div className="mx-card-elevated mt-8 p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-4 border-b border-white/10 pb-6">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-xl font-semibold text-white shadow-lg">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-semibold text-white">{name.trim() || email}</p>
              <p className="truncate text-xs text-white/55">{email} · Signed in via Supabase Auth</p>
            </div>
          </div>

          <form onSubmit={onName} className="mt-6">
            <label htmlFor="display-name" className="mb-1.5 block text-xs font-medium text-white/60">
              Display name
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                id="display-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="mx-input"
              />
              <button
                type="submit"
                disabled={busyName}
                className="mx-focus inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-white/90 disabled:opacity-60"
              >
                {busyName && <Loader2 size={14} className="animate-spin" />}
                Save
              </button>
            </div>
            {nameStatus && <StatusBanner tone={nameStatus.tone} message={nameStatus.text} className="mt-3" />}
          </form>

          <form onSubmit={onPassword} className="mt-6 border-t border-white/10 pt-6">
            <label htmlFor="new-password" className="mb-1.5 block text-xs font-medium text-white/60">
              New password
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <input
                  id="new-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="6+ characters"
                  minLength={6}
                  autoComplete="new-password"
                  className="mx-input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="mx-focus absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/45 hover:text-white/85"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button
                type="submit"
                disabled={busyPw || password.length < 6}
                className="mx-focus inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition-colors hover:bg-white/90 disabled:opacity-50"
              >
                {busyPw && <Loader2 size={14} className="animate-spin" />}
                Update
              </button>
            </div>
            {pwStatus && <StatusBanner tone={pwStatus.tone} message={pwStatus.text} className="mt-3" />}
          </form>

          <div className="mt-8 border-t border-white/10 pt-6">
            <button
              type="button"
              onClick={onSignOut}
              className="mx-focus flex w-full items-center justify-center gap-2 rounded-2xl border border-red-400/25 bg-red-500/10 py-3 text-sm font-medium text-red-200 transition-colors hover:bg-red-500/20"
            >
              <LogOut size={15} />
              Sign out
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function SettingsPage() {
  const { session, ready } = useSession();

  if (!ready) return null;
  if (!session) {
    return (
      <AuthGate
        title="Sign in to manage account settings"
        description="Update your display name, change your password, or manage your ModelX session."
      />
    );
  }

  return <SettingsForm key={session.user.id} session={session} />;
}
