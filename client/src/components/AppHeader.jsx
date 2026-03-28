import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/home', label: 'Home' },
  { to: '/assessment', label: 'Assessment' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/graph', label: 'Graph' },
];

export default function AppHeader() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname === '/graph') return null;

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-content items-center justify-between gap-4 px-6 py-3">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Link
            to="/home"
            onClick={closeMobile}
            className="shrink-0 text-sm font-semibold tracking-tight text-white"
          >
            <span className="text-gradient">HealthPredict AI</span>
            <span className="ml-2 hidden font-normal text-slate-500 lg:inline">KG Disease Predictor</span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`rounded-lg px-3 py-1.5 text-sm transition ${
                  pathname === to ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
                }`}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden max-w-[120px] truncate text-xs text-slate-500 sm:inline md:max-w-[160px]">
            {user?.fullName || user?.email}
          </span>
          <button
            type="button"
            onClick={() => {
              logout();
              nav('/login', { replace: true });
            }}
            className="hidden rounded-lg border border-white/15 px-3 py-1.5 text-xs text-slate-300 hover:bg-white/5 sm:inline sm:text-sm"
          >
            Log out
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white md:hidden"
            aria-expanded={mobileOpen}
            aria-label="Open menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <>
          <button
            type="button"
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={closeMobile}
            aria-label="Close menu"
          />
          <div className="fixed inset-x-0 top-[52px] z-50 border-b border-white/10 bg-navy-950/98 p-4 shadow-xl md:hidden">
            <nav className="flex flex-col gap-1">
              {NAV.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={closeMobile}
                  className={`rounded-xl px-4 py-3 text-sm ${
                    pathname === to ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/5'
                  }`}
                >
                  {label}
                </Link>
              ))}
              <button
                type="button"
                onClick={() => {
                  closeMobile();
                  logout();
                  nav('/login', { replace: true });
                }}
                className="mt-2 rounded-xl border border-white/15 px-4 py-3 text-left text-sm text-slate-300"
              >
                Log out
              </button>
            </nav>
          </div>
        </>
      )}
    </header>
  );
}
