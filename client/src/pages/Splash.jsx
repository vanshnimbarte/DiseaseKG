import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const STEPS = [
  'Clinical-style risk scoring + disease probabilities',
  'Knowledge graph (full + your relevance subgraph)',
  'Gemini recommendations & Dr. Ada AI specialist chat',
];

export default function Splash() {
  const nav = useNavigate();

  useEffect(() => {
    const t = setTimeout(() => nav('/login', { replace: true }), 2800);
    return () => clearTimeout(t);
  }, [nav]);

  return (
    <div className="bg-mesh flex min-h-screen flex-col items-center justify-center px-6">
      <div className="relative mb-10 flex h-28 w-28 items-center justify-center">
        <div className="absolute h-28 w-28 rounded-full border-2 border-accent-cyan/30 bg-white/5" />
        <div
          className="animate-ring absolute h-28 w-28 rounded-full border-2 border-transparent border-t-accent-indigo border-r-accent-cyan"
          style={{ borderWidth: '3px' }}
        />
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-accent-indigo to-accent-cyan text-white shadow-lg">
          <svg className="h-9 w-9" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
        </div>
      </div>

      <h1 className="mb-2 text-center text-4xl font-bold tracking-tight md:text-5xl">
        <span className="text-gradient">HealthPredict AI</span>
      </h1>
      <p className="mb-2 max-w-md text-center text-xs uppercase tracking-widest text-accent-cyan/90">
        Healthcare Knowledge Graph Disease Predictor
      </p>
      <p className="mb-10 max-w-md text-center text-sm text-slate-400">
        Intelligent risk signals, graph context, and AI guidance — clarity first.
      </p>

      <ul className="max-w-md space-y-3 text-left">
        {STEPS.map((s, i) => (
          <li
            key={s}
            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 backdrop-blur-md"
          >
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-indigo/30 text-xs font-bold text-accent-cyan">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs text-slate-500">Loading experience…</p>
      <Link
        to="/login"
        className="mt-4 text-sm text-accent-cyan/90 underline-offset-4 hover:text-accent-cyan hover:underline"
      >
        Skip to sign in
      </Link>
    </div>
  );
}
