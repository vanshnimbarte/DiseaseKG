import { Link } from 'react-router-dom';
import GlassCard from '../components/GlassCard';
import FooterDisclaimer from '../components/FooterDisclaimer';

const FEATURES = [
  {
    title: 'Rules-based disease risk',
    desc: 'Cardiovascular, Type 2 diabetes, and hypertension signals with explainable inputs — not a black-box ML score.',
    icon: '📊',
  },
  {
    title: 'Knowledge graph reasoning',
    desc: 'Map diseases, risk factors, symptoms, and drugs in one interactive graph — full ontology or your personal subgraph.',
    icon: '🕸️',
  },
  {
    title: 'Gemini + Dr. Ada specialist',
    desc: 'Structured recommendations, plain-language explanations, and an AI physician chat grounded in your profile.',
    icon: '✨',
  },
];

const STEPS = [
  'Create your secure account & patient profile',
  'Complete the 4-step health assessment (vitals + lifestyle)',
  'Review dashboard risk, trajectories, and AI guidance',
  'Explore the knowledge graph & chat with Dr. Ada',
];

export default function Home() {
  return (
    <div className="bg-mesh min-h-screen">
      <div className="mx-auto max-w-content px-6 py-16">
        <header className="mb-16 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-sm font-medium uppercase tracking-widest text-accent-cyan">
              Healthcare Knowledge Graph Disease Predictor
            </p>
            <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-5xl">
              <span className="text-gradient">HealthPredict AI</span>
              <span className="text-white"> — see risk, context, and care paths together.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-slate-400">
              A desktop-first experience (1440px layout) with glassmorphism, indigo & cyan accents on deep navy. Built to
              connect clinical scoring, graph intelligence, and generative guidance in one workflow.
            </p>
          </div>
          <Link
            to="/assessment"
            className="inline-flex shrink-0 items-center justify-center rounded-2xl bg-gradient-to-r from-accent-indigo to-accent-cyan px-8 py-4 font-semibold text-white shadow-xl shadow-accent-indigo/30 transition hover:opacity-95"
          >
            Start Health Assessment
          </Link>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {FEATURES.map((f) => (
            <GlassCard key={f.title} className="transition hover:border-accent-indigo/30">
              <div className="mb-4 text-3xl">{f.icon}</div>
              <h3 className="mb-2 text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-400">{f.desc}</p>
            </GlassCard>
          ))}
        </div>

        <GlassCard className="mt-12">
          <h2 className="mb-6 text-lg font-semibold text-white">How it works</h2>
          <ol className="grid gap-4 md:grid-cols-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex gap-3 text-sm text-slate-300">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-indigo/25 text-sm font-bold text-accent-cyan">
                  {i + 1}
                </span>
                {s}
              </li>
            ))}
          </ol>
        </GlassCard>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            to="/dashboard"
            className="rounded-xl border border-white/15 px-6 py-3 text-sm font-medium text-white hover:bg-white/5"
          >
            View dashboard
          </Link>
          <Link
            to="/graph"
            className="rounded-xl border border-accent-cyan/30 px-6 py-3 text-sm font-medium text-accent-cyan hover:bg-accent-cyan/10"
          >
            Open knowledge graph
          </Link>
        </div>
      </div>

      <FooterDisclaimer />
    </div>
  );
}
