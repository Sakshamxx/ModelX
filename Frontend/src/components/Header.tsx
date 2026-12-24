import { Link, NavLink } from 'react-router-dom';
import { Logo } from './Logo';
import { useSession } from '../hooks/useSession';

const LINKS = [
  { to: '/predict', label: 'Predict' },
  { to: '/assistant', label: 'Assistant' },
  { to: '/history', label: 'History' },
];

export function Header() {
  const { session } = useSession();
  const email = session?.user.email ?? '';
  const initial = (email[0] ?? '?').toUpperCase();

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-black/45 backdrop-blur-2xl">
      <div className="mx-auto flex max-w-6xl flex-col px-4 py-3 sm:px-6 md:relative md:flex-row md:items-center md:justify-between md:py-3.5">
        <div className="flex items-center justify-between md:w-full">
          <Link to="/" className="flex items-center gap-2.5">
            <Logo size={34} />
            <span className="text-[17px] font-semibold tracking-tight text-white">ModelX</span>
          </Link>

          {session ? (
            <Link
              to="/settings"
              aria-label="Account settings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#6d28d9] text-sm font-semibold text-white md:order-3"
            >
              {initial}
            </Link>
          ) : (
            <Link
              to="/login"
              className="rounded-full bg-white px-5 py-2 text-[13px] font-semibold text-gray-900 transition-colors hover:bg-white/85 md:order-3"
            >
              Login
            </Link>
          )}
        </div>

        <nav
          aria-label="Primary navigation"
          className="mt-3 flex w-full items-center gap-1 rounded-2xl border border-white/10 bg-white/[0.06] p-1 md:absolute md:left-1/2 md:top-1/2 md:mt-0 md:w-auto md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-full md:px-1.5 md:py-1"
        >
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end
              className={({ isActive }) =>
                `flex min-h-11 flex-1 items-center justify-center rounded-xl border-b-2 px-2 text-[13px] transition-colors md:min-h-0 md:flex-none md:rounded-full md:px-4 md:py-1.5 ${
                  isActive
                    ? 'border-white bg-white/15 font-semibold text-white'
                    : 'border-transparent font-medium text-white/60 hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
