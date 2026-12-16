import { useEffect, useState } from 'react';
import { Activity, History, Home, LogIn, Menu, Settings, Sparkles, X } from 'lucide-react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSession } from '../hooks/useSession';
import { Logo } from './Logo';

const LINKS = [
  { to: '/', label: 'Overview', Icon: Home, end: true },
  { to: '/predict', label: 'Predict', Icon: Activity, end: false },
  { to: '/assistant', label: 'Assistant', Icon: Sparkles, end: false },
  { to: '/history', label: 'History', Icon: History, end: false },
];

export function Header() {
  const { session } = useSession();
  const { pathname } = useLocation();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const menuOpen = openPath === pathname;

  const email = session?.user.email ?? '';
  const displayName = String(session?.user.user_metadata?.full_name ?? '').trim();
  const initial = ((displayName || email)[0] ?? '?').toUpperCase();

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenPath(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#08070c]/70 backdrop-blur-2xl backdrop-saturate-150">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to content
      </a>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          to="/"
          className="mx-focus flex items-center gap-2.5 rounded-xl px-1 py-0.5 transition-opacity hover:opacity-90"
        >
          <Logo size={34} />
          <span className="text-[17px] font-semibold tracking-tight text-white">ModelX</span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] p-1 md:flex"
        >
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `mx-focus rounded-full px-4 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]'
                    : 'text-white/65 hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {session ? (
            <NavLink
              to="/settings"
              aria-label="Account settings"
              className={({ isActive }) =>
                `mx-focus flex items-center gap-2 rounded-full border p-1 pr-3 text-xs font-medium transition-all ${
                  isActive
                    ? 'border-accent/60 bg-accent/15 text-white'
                    : 'border-white/10 bg-white/[0.05] text-white/80 hover:border-white/25 hover:bg-white/[0.09]'
                }`
              }
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-xs font-semibold text-white">
                {initial}
              </span>
              <span className="hidden max-w-[120px] truncate lg:inline">
                {displayName || email.split('@')[0] || 'Account'}
              </span>
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `mx-focus inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold transition-all ${
                  isActive
                    ? 'bg-accent text-white shadow-[0_0_24px_-4px_rgba(168,85,247,0.7)]'
                    : 'bg-white text-gray-900 hover:bg-white/90'
                }`
              }
            >
              <LogIn size={14} className="hidden sm:inline" />
              Login
            </NavLink>
          )}

          <button
            type="button"
            onClick={() => setOpenPath((p) => (p === pathname ? null : pathname))}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="mx-focus flex h-9 w-9 items-center justify-center rounded-xl border border-white/12 bg-white/[0.06] text-white/85 transition-colors hover:bg-white/[0.12] md:hidden"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-white/10 bg-[#08070c]/95 px-4 pb-5 pt-3 backdrop-blur-2xl md:hidden"
        >
          <ul className="space-y-1.5">
            {LINKS.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    `mx-focus flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-white/12 text-white'
                        : 'text-white/70 hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  <Icon size={17} className="text-accent" />
                  {label}
                </NavLink>
              </li>
            ))}
            <li className="pt-1.5">
              <NavLink
                to={session ? '/settings' : '/login'}
                className={({ isActive }) =>
                  `mx-focus flex items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-accent/50 bg-accent/15 text-white'
                      : 'border-white/10 bg-white/[0.04] text-white/85 hover:bg-white/[0.08]'
                  }`
                }
              >
                {session ? <Settings size={17} className="text-accent" /> : <LogIn size={17} className="text-accent" />}
                {session ? 'Account Settings' : 'Sign in / Create account'}
              </NavLink>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
