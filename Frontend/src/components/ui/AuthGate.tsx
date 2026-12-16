import { ArrowLeft, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { supabaseConfigured } from '../../lib/supabase';

interface AuthGateProps {
  title?: string;
  description: string;
}

export function AuthGate({ title = 'Sign in to continue', description }: AuthGateProps) {
  return (
    <main id="main-content" className="relative flex min-h-screen items-center justify-center bg-void px-6 py-28">
      <div className="auth-fallback pointer-events-none opacity-65" aria-hidden />
      <div className="mx-card-elevated relative w-full max-w-md overflow-hidden p-8 text-center">
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/30 bg-accent/15 text-accent">
          <Lock size={20} />
        </div>
        <h1 className="mt-5 text-2xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-sm leading-relaxed text-white/60">{description}</p>

        {!supabaseConfigured && (
          <p className="mt-4 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200/90">
            Authentication requires <code className="font-mono">VITE_SUPABASE_URL</code> and{' '}
            <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> in <code className="font-mono">Frontend/.env.local</code>.
          </p>
        )}

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
          <Link to="/login" className="mx-btn-primary">
            <Sparkles size={15} />
            Go to login
          </Link>
          <Link to="/" className="mx-btn-secondary">
            <ArrowLeft size={15} />
            Market overview
          </Link>
        </div>
      </div>
    </main>
  );
}
