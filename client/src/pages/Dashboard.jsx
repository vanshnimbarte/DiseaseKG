import { Link } from 'react-router-dom';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { usePrediction } from '../context/PredictionContext';
import GlassCard from '../components/GlassCard';
import FooterDisclaimer from '../components/FooterDisclaimer';

function RiskGauge({ score }) {
  const s = Math.min(100, Math.max(0, Number(score) || 0));
  const r = 52;
  const c = 2 * Math.PI * r;
  const offset = c - (s / 100) * c;
  return (
    <div className="relative mx-auto flex h-56 w-56 items-center justify-center">
      <svg className="-rotate-90 transform" width="220" height="220" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke="url(#dashGaugeGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
        <defs>
          <linearGradient id="dashGaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#22d3ee" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-4xl font-bold text-white">{Math.round(s)}</p>
        <p className="text-xs uppercase tracking-wider text-slate-400">Risk score</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { lastRun } = usePrediction();
  const ra = lastRun?.prediction?.rawModelResponse?.riskAssessment;
  const recs = lastRun?.recommendations || [];
  const fi = (ra?.featureImportance || []).slice(0, 8);

  if (!lastRun || !ra) {
    return (
      <div className="bg-mesh flex min-h-screen flex-col items-center justify-center px-6">
        <GlassCard className="max-w-md text-center">
          <p className="mb-4 text-slate-300">No prediction yet. Run an assessment first.</p>
          <Link
            to="/assessment"
            className="inline-block rounded-xl bg-gradient-to-r from-accent-indigo to-accent-cyan px-6 py-3 font-semibold text-white"
          >
            Start Health Assessment
          </Link>
        </GlassCard>
      </div>
    );
  }

  const tl = ra.progressionTimeline || {};
  const chartData = [0, 6, 12, 24, 60].map((m) => ({
    month: `${m} mo`,
    risk: tl[m]?.riskScore ?? tl[String(m)]?.riskScore ?? ra.riskScore,
  }));

  return (
    <div className="bg-mesh min-h-screen py-12">
      <div className="mx-auto max-w-content px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h1 className="text-3xl font-bold text-white">Your dashboard</h1>
            <p className="text-slate-400">Risk overview, trajectories, and AI guidance.</p>
          </div>
          <div className="flex gap-3">
            <Link
              to="/graph"
              className="rounded-xl border border-accent-cyan/40 px-5 py-2 text-sm text-accent-cyan hover:bg-accent-cyan/10"
            >
              Knowledge graph
            </Link>
            <Link to="/home" className="rounded-xl border border-white/15 px-5 py-2 text-sm text-white hover:bg-white/5">
              Home
            </Link>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <GlassCard className="flex flex-col items-center">
            <p className="mb-2 text-sm font-medium text-accent-cyan">Composite risk</p>
            <RiskGauge score={ra.riskScore} />
            <p className="mt-4 text-center text-sm capitalize text-slate-300">
              Level: <span className="text-white">{ra.riskLevel}</span>
            </p>
            {lastRun.explanation && (
              <p className="mt-4 text-center text-sm leading-relaxed text-slate-400">{lastRun.explanation}</p>
            )}
            {lastRun.geminiError && (
              <p className="mt-3 text-center text-xs text-amber-400/90">
                AI narrative limited: {lastRun.geminiError}
              </p>
            )}
          </GlassCard>

          <GlassCard>
            <p className="mb-4 text-sm font-medium text-accent-cyan">Disease probabilities</p>
            <div className="space-y-4">
              {(ra.diseases || []).map((d) => (
                <div key={d.name}>
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span>{d.name}</span>
                    <span>{(d.probability * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan"
                      style={{ width: `${Math.min(100, d.probability * 100)}%` }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-slate-500">Stage: {d.stage}</p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

        {fi.length > 0 && (
          <GlassCard className="mt-6">
            <p className="mb-4 text-sm font-medium text-accent-cyan">Feature influence (relative)</p>
            <div className="space-y-3">
              {fi.map((f) => (
                <div key={f.feature}>
                  <div className="mb-1 flex justify-between text-xs text-slate-400">
                    <span className="capitalize">{f.feature.replace(/_/g, ' ')}</span>
                    <span>{f.percentContribution != null ? `${f.percentContribution}%` : ''}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-accent-indigo/80 to-accent-cyan/80"
                      style={{
                        width: `${Math.min(
                          100,
                          f.percentContribution != null ? f.percentContribution : (f.importance || 0) * 100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        )}

        <GlassCard className="mt-6">
          <p className="mb-4 text-sm font-medium text-accent-cyan">Risk progression (0–60 months)</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{
                    background: '#121a2e',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                  }}
                  labelStyle={{ color: '#94a3b8' }}
                />
                <Line type="monotone" dataKey="risk" stroke="#22d3ee" strokeWidth={2} dot={{ fill: '#6366f1' }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>

        <div className="mt-6">
          <h2 className="mb-4 text-lg font-semibold text-white">AI recommendations</h2>
          {recs.length === 0 ? (
            <GlassCard className="!p-6 text-center text-sm text-slate-400">
              No AI-generated recommendations for this run. Your numeric risk scores and graph above are still valid.
              {lastRun.geminiError && (
                <p className="mt-2 text-xs text-amber-400/90">Reason: Gemini unavailable — {lastRun.geminiError}</p>
              )}
            </GlassCard>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {recs.map((r) => (
                <GlassCard key={r._id || r.title} className="!p-5">
                  <p className="mb-1 text-xs uppercase tracking-wide text-accent-indigo">{r.type || r.priority}</p>
                  <h3 className="mb-2 font-semibold text-white">{r.title}</h3>
                  <p className="text-sm text-slate-400">{r.description}</p>
                  {r.rationale && <p className="mt-2 text-xs text-slate-500">Evidence: {r.rationale}</p>}
                </GlassCard>
              ))}
            </div>
          )}
        </div>

        <FooterDisclaimer className="mt-16" />
      </div>
    </div>
  );
}
