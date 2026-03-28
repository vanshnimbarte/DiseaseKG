const { GoogleGenerativeAI } = require('@google/generative-ai');

const MODEL_NAME = 'gemini-2.5-flash-lite';

function requireApiKey() {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'your_gemini_api_key_here') {
    throw new Error('GEMINI_API_KEY is missing or not configured in environment');
  }
  return key;
}

function getModel() {
  const genAI = new GoogleGenerativeAI(requireApiKey());
  return genAI.getGenerativeModel({ model: MODEL_NAME });
}

/**
 * Strip markdown code fences and isolate JSON for parsing.
 * @param {string} raw
 * @returns {string}
 */
function cleanJsonResponse(raw) {
  if (raw == null) return '';
  let s = String(raw).trim();

  const fencedFull = s.match(/^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```$/i);
  const fencedInline = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedFull) {
    s = fencedFull[1].trim();
  } else if (fencedInline) {
    s = fencedInline[1].trim();
  } else {
    s = s.replace(/^```(?:json)?\s*/i, '');
    s = s.replace(/\s*```\s*$/i, '');
    s = s.trim();
  }

  const start = s.indexOf('[');
  const end = s.lastIndexOf(']');
  if (start !== -1 && end > start) {
    s = s.slice(start, end + 1);
  }

  return s.trim();
}

/**
 * @param {unknown} patientData
 * @param {unknown} prediction
 * @returns {Promise<Array<{ category: string, title: string, description: string, priority: string, evidence: string }>>}
 */
async function generateRecommendations(patientData, prediction) {
  const model = getModel();

  const patientJson = JSON.stringify(patientData ?? {}, null, 2);
  const predictionJson = JSON.stringify(prediction ?? {}, null, 2);

  const prompt = `You are a supportive clinical education assistant for healthcare providers and patients. 
Use the patient context and prediction summary below.

Patient data (JSON):
${patientJson}

Prediction / risk assessment (JSON):
${predictionJson}

Respond with ONLY a valid JSON array (no markdown, no commentary) containing exactly 5 recommendation objects.
Each object MUST have these string fields:
- "category": one of: lifestyle, follow_up, screening, medication_discussion, urgent_care, education
- "title": short headline (max 80 characters)
- "description": 1-3 sentences, actionable and non-alarming
- "priority": one of: low, medium, high, critical
- "evidence": brief note on why this applies (risk factor or guideline-style rationale, not a specific citation unless generic)

Output format example (structure only):
[{"category":"lifestyle","title":"...","description":"...","priority":"medium","evidence":"..."}]

Return the JSON array now:`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  const cleaned = cleanJsonResponse(text);

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (e) {
    const err = new Error(`Failed to parse recommendations JSON: ${e.message}`);
    err.cause = e;
    err.rawSnippet = cleaned.slice(0, 500);
    throw err;
  }

  if (!Array.isArray(parsed)) {
    throw new Error('Gemini response was not a JSON array');
  }

  if (parsed.length !== 5) {
    throw new Error(`Expected 5 recommendations, got ${parsed.length}`);
  }

  const required = ['category', 'title', 'description', 'priority', 'evidence'];
  return parsed.map((item, i) => {
    if (!item || typeof item !== 'object') {
      throw new Error(`Recommendation at index ${i} is not an object`);
    }
    for (const k of required) {
      if (item[k] == null || String(item[k]).trim() === '') {
        throw new Error(`Recommendation at index ${i} missing or empty field: ${k}`);
      }
    }
    return {
      category: String(item.category).trim(),
      title: String(item.title).trim(),
      description: String(item.description).trim(),
      priority: String(item.priority).trim(),
      evidence: String(item.evidence).trim(),
    };
  });
}

/**
 * Plain-language explanation of the prediction / risk score for a patient.
 * @param {unknown} prediction
 * @returns {Promise<string>}
 */
async function explainPrediction(prediction) {
  const model = getModel();
  const predictionJson = JSON.stringify(prediction ?? {}, null, 2);

  const prompt = `You help patients understand health risk scores in simple, calm language.

Prediction data (JSON):
${predictionJson}

Write exactly 2 or 3 short sentences explaining what this risk score means for the patient. 
Use everyday words, avoid jargon, and do not diagnose or prescribe. 
Do not use markdown, bullet points, or numbered lists — plain sentences only.`;

  const result = await model.generateContent(prompt);
  const text = result.response.text();
  return String(text).replace(/```[\s\S]*?```/g, '').trim();
}

/**
 * AI specialist “doctor” assistant — same Gemini stack as the in-app chatbot.
 * @param {{ messages: { role: string, content: string }[], patientContext?: object | null }}
 * @returns {Promise<string>}
 */
async function chatDoctorMessage({ messages, patientContext, predictionSummary }) {
  const model = getModel();
  const system = `You are Dr. Ada, an AI physician specialist for HealthPredict AI. You give clear, empathetic, general health education and triage-style guidance. You are not replacing an in-person clinician. Keep replies concise (2–6 sentences). If symptoms suggest emergency (chest pain, stroke signs, severe breathlessness), urge calling local emergency services immediately. Never prescribe specific drugs or doses; suggest discussing options with a licensed clinician.`;

  const pred = predictionSummary
    ? `\nLatest risk snapshot from this app (may be empty):\n${JSON.stringify(predictionSummary, null, 2)}\n`
    : '';

  const ctx = patientContext
    ? `\nContext (de-identified profile):\n${JSON.stringify(patientContext, null, 2)}\n`
    : '';

  const lines = (messages || [])
    .filter((m) => m && (m.role === 'user' || m.role === 'assistant'))
    .map((m) => `${m.role === 'user' ? 'Patient' : 'Assistant'}: ${String(m.content).trim()}`)
    .join('\n');

  const prompt = `${system}${pred}${ctx}\nConversation:\n${lines}\n\nAssistant (reply only as Dr. Ada):`;

  const result = await model.generateContent(prompt);
  return String(result.response.text()).replace(/```[\s\S]*?```/g, '').trim();
}

module.exports = {
  MODEL_NAME,
  generateRecommendations,
  explainPrediction,
  chatDoctorMessage,
  cleanJsonResponse,
};
