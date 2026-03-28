import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { usePrediction } from '../context/PredictionContext';
import { predictionsApi } from '../api/client';
import GlassCard from '../components/GlassCard';
import FooterDisclaimer from '../components/FooterDisclaimer';

const STEPS = ['Personal', 'Vitals', 'Lifestyle', 'Family & labs'];

const initial = {
  age: '',
  phone: '',
  bloodPressureSystolic: '',
  bloodPressureDiastolic: '',
  weightKg: '',
  heightCm: '',
  heartRate: '',
  smoker: false,
  hasDiabetes: false,
  hasHypertension: false,
  physicalActivity: 'moderate',
  dietType: 'mixed',
  familyHistoryText: 'hypertension',
  cholesterol: '',
  bloodSugar: '',
  symptoms: [],
  symptomInput: '',
};

export default function PatientForm() {
  const { user } = useAuth();
  const { setLastRun } = usePrediction();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const update = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const familyHistory = form.familyHistoryText
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const submit = async () => {
    if (!user?.patientId) {
      setErr('Not signed in');
      return;
    }
    setErr('');
    setLoading(true);
    const vitals = {
      bloodPressureSystolic: form.bloodPressureSystolic ? Number(form.bloodPressureSystolic) : undefined,
      bloodPressureDiastolic: form.bloodPressureDiastolic ? Number(form.bloodPressureDiastolic) : undefined,
      weightKg: form.weightKg ? Number(form.weightKg) : undefined,
      heightCm: form.heightCm ? Number(form.heightCm) : undefined,
      heartRate: form.heartRate ? Number(form.heartRate) : undefined,
    };
    const labResults = [];
    if (form.cholesterol)
      labResults.push({
        testName: 'Total cholesterol',
        value: String(form.cholesterol),
        unit: 'mg/dL',
      });
    if (form.bloodSugar)
      labResults.push({
        testName: 'Fasting glucose',
        value: String(form.bloodSugar),
        unit: 'mg/dL',
      });

    const body = {
      symptoms: form.symptoms,
      vitals,
      labResults,
      notes: form.phone ? `Phone: ${form.phone}` : undefined,
      source: 'manual',
      age: form.age ? Number(form.age) : undefined,
      smoker: form.smoker,
      hasDiabetes: form.hasDiabetes,
      hasHypertension: form.hasHypertension,
      physicalActivity: form.physicalActivity,
      dietType: form.dietType,
      familyHistory,
      cholesterol: form.cholesterol ? Number(form.cholesterol) : undefined,
      bloodSugar: form.bloodSugar ? Number(form.bloodSugar) : undefined,
    };

    try {
      const res = await predictionsApi.run(user.patientId, body);
      setLastRun(res);
      nav('/dashboard');
    } catch (e) {
      setErr(e.message || 'Prediction failed. Check server logs, MongoDB, and GEMINI_API_KEY.');
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    if (step < STEPS.length - 1) setStep((s) => s + 1);
    else submit();
  };

  const back = () => setStep((s) => Math.max(0, s - 1));

  const pct = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="bg-mesh min-h-screen py-12">
      <div className="mx-auto max-w-content px-6">
        <h1 className="mb-2 text-3xl font-bold text-white">Health assessment</h1>
        <p className="mb-8 text-slate-400">Four quick steps — data is sent to your secure backend for scoring.</p>

        <div className="mb-8">
          <div className="mb-2 flex justify-between text-xs text-slate-500">
            <span>
              Step {step + 1} of {STEPS.length}
            </span>
            <span>{STEPS[step]}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-accent-indigo to-accent-cyan transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <GlassCard className="max-w-3xl">
          {step === 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Personal</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <Field label="Age" type="number" value={form.age} onChange={(v) => update('age', v)} />
                <Field label="Phone (optional)" value={form.phone} onChange={(v) => update('phone', v)} />
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Vitals</h2>
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Systolic BP (mmHg)"
                  type="number"
                  value={form.bloodPressureSystolic}
                  onChange={(v) => update('bloodPressureSystolic', v)}
                />
                <Field
                  label="Diastolic BP (mmHg)"
                  type="number"
                  value={form.bloodPressureDiastolic}
                  onChange={(v) => update('bloodPressureDiastolic', v)}
                />
                <Field label="Weight (kg)" type="number" value={form.weightKg} onChange={(v) => update('weightKg', v)} />
                <Field label="Height (cm)" type="number" value={form.heightCm} onChange={(v) => update('heightCm', v)} />
                <Field label="Heart rate" type="number" value={form.heartRate} onChange={(v) => update('heartRate', v)} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Lifestyle</h2>
              <label className="flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.smoker}
                  onChange={(e) => update('smoker', e.target.checked)}
                  className="rounded border-white/20 bg-white/10 text-accent-indigo"
                />
                Current smoker
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.hasDiabetes}
                  onChange={(e) => update('hasDiabetes', e.target.checked)}
                  className="rounded border-white/20 bg-white/10 text-accent-indigo"
                />
                Known diabetes
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-200">
                <input
                  type="checkbox"
                  checked={form.hasHypertension}
                  onChange={(e) => update('hasHypertension', e.target.checked)}
                  className="rounded border-white/20 bg-white/10 text-accent-indigo"
                />
                Treated hypertension
              </label>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Physical activity</label>
                <select
                  value={form.physicalActivity}
                  onChange={(e) => update('physicalActivity', e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-indigo focus:outline-none"
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="light">Light</option>
                  <option value="moderate">Moderate</option>
                  <option value="active">Active</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Diet pattern</label>
                <select
                  value={form.dietType}
                  onChange={(e) => update('dietType', e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white focus:border-accent-indigo focus:outline-none"
                >
                  <option value="balanced">Balanced</option>
                  <option value="mixed">Mixed</option>
                  <option value="poor">Poor / processed</option>
                  <option value="western">Western / high sugar</option>
                </select>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-white">Family history & labs</h2>
              <div>
                <label className="mb-1 block text-xs text-slate-400">Family history (comma-separated keywords)</label>
                <input
                  value={form.familyHistoryText}
                  onChange={(e) => update('familyHistoryText', e.target.value)}
                  placeholder="e.g. hypertension, diabetes, heart disease"
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-accent-indigo focus:outline-none"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <Field
                  label="Total cholesterol (mg/dL)"
                  type="number"
                  value={form.cholesterol}
                  onChange={(v) => update('cholesterol', v)}
                />
                <Field
                  label="Fasting glucose (mg/dL)"
                  type="number"
                  value={form.bloodSugar}
                  onChange={(v) => update('bloodSugar', v)}
                />
              </div>
            </div>
          )}

          {err && <p className="text-sm text-rose-400">{err}</p>}

          <div className="mt-8 flex justify-between gap-4">
            <button
              type="button"
              onClick={back}
              disabled={step === 0 || loading}
              className="rounded-xl border border-white/15 px-6 py-3 text-sm text-white disabled:opacity-40"
            >
              Back
            </button>
            <button
              type="button"
              onClick={next}
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-accent-indigo to-accent-cyan px-8 py-3 font-semibold text-white disabled:opacity-50"
            >
              {loading ? 'Running prediction…' : step === STEPS.length - 1 ? 'Run analysis' : 'Continue'}
            </button>
          </div>
        </GlassCard>
      </div>

      <FooterDisclaimer />
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-slate-400">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-white placeholder:text-slate-500 focus:border-accent-indigo focus:outline-none"
      />
    </div>
  );
}
