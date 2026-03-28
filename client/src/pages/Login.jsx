import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GlassCard from '../components/GlassCard';
import FooterDisclaimer from '../components/FooterDisclaimer';

export default function Login() {
  const { login, register, isAuthenticated, ready } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    setLoading(true);
    try {
      if (mode === 'register') {
        await register(fullName, email, password);
      } else {
        await login(email, password);
      }
      nav('/home', { replace: true });
    } catch (er) {
      setErr(er.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (!ready) {
    return (
      <div className="bg-navy-950 flex min-h-screen items-center justify-center text-slate-400">
        Loading…
      </div>
    );
  }
  if (isAuthenticated) {
    return <Navigate to="/home" replace />;
  }

  const google = async () => {
    setErr('');
    try {
      const res = await fetch('/api/auth/google', { method: 'POST', headers: { 'Content-Type': 'application/json' } });
      const data = await res.json();
      setErr(data.message || 'Google sign-in not configured');
    } catch {
      setErr('Could not reach server');
    }
  };

  return (
    <div className="bg-mesh min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-content flex-col lg:flex-row">
        <div className="flex flex-1 flex-col justify-center px-8 py-16 lg:px-16">
          <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent-cyan">HealthPredict AI</p>
          <h1 className="mb-6 text-4xl font-bold leading-tight md:text-5xl">
            <span className="text-gradient">Smarter signals.</span>
            <br />
            <span className="text-white">Calmer decisions.</span>
          </h1>
          <ul className="max-w-md space-y-4 text-slate-300">
            <li className="flex gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-indigo" />
              Framingham-style cardiovascular risk with transparent scoring
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-cyan" />
              Live knowledge graph + Gemini-powered guidance
            </li>
            <li className="flex gap-3">
              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-accent-indigo" />
              <strong className="text-white">Dr. Ada</strong>&nbsp;— AI specialist chat linked to your profile
            </li>
          </ul>
        </div>

        <div className="flex flex-1 items-center justify-center px-6 pb-16 pt-0 lg:px-12 lg:py-16">
          <GlassCard className="w-full max-w-md">
            <h2 className="mb-1 text-xl font-semibold text-white">
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h2>
            <p className="mb-6 text-sm text-slate-400">
              {mode === 'login' ? 'Sign in to continue your health journey.' : 'Join to run your first assessment.'}
            </p>

            <form onSubmit={submit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">Full name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-accent-indigo focus:outline-none"
                    placeholder="Jane Doe"
                  />
                </div>
              )}
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">Email</label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-accent-indigo focus:outline-none"
                  placeholder="you@example.com"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-400">Password</label>
                <input
                  required
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-accent-indigo focus:outline-none"
                  placeholder="••••••••"
                />
              </div>

              {err && <p className="text-sm text-rose-400">{err}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-gradient-to-r from-accent-indigo to-accent-cyan py-3 font-semibold text-white shadow-lg shadow-accent-indigo/25 disabled:opacity-50"
              >
                {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/10" />
              <span className="text-xs text-slate-500">or</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <button
              type="button"
              onClick={google}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 py-3 text-sm font-medium text-white transition hover:bg-white/10"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </button>

            <p className="mt-6 text-center text-sm text-slate-400">
              {mode === 'login' ? (
                <>
                  No account?{' '}
                  <button type="button" className="text-accent-cyan hover:underline" onClick={() => setMode('register')}>
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{' '}
                  <button type="button" className="text-accent-cyan hover:underline" onClick={() => setMode('login')}>
                    Sign in
                  </button>
                </>
              )}
            </p>

            <p className="mt-4 text-center text-xs text-slate-500">
              <Link to="/" className="hover:text-slate-300">
                Back to splash
              </Link>
            </p>
          </GlassCard>
        </div>
      </div>

      <FooterDisclaimer />
    </div>
  );
}
