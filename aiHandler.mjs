import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Load key/value pairs from .env.local for local dev without extra dependencies */
function readEnvFile(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf-8');
    const out = {};
    for (const line of raw.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const idx = trimmed.indexOf('=');
      if (idx === -1) continue;
      const k = trimmed.slice(0, idx).trim();
      let v = trimmed.slice(idx + 1).trim();
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
        v = v.slice(1, -1);
      }
      out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function getAiConfig() {
  const localEnv = readEnvFile(path.join(__dirname, '.env.local'));
  const apiKey = process.env.VERTEX_AI_API_KEY || localEnv.VERTEX_AI_API_KEY || '';
  const model = process.env.GEMINI_MODEL || localEnv.GEMINI_MODEL || 'gemini-3-flash-preview';
  return { apiKey, model, configured: Boolean(apiKey) };
}

const VALID_PART_IDS = [
  'body-shell',
  'bonnet-hood',
  'front-bumper',
  'tailgate-hatch',
  'engine-block',
  'cylinder-head',
  'ignition-system',
  'timing-belt-kit',
  'air-intake-filter',
  'oil-filter-dipstick',
  'jh1-gearbox',
  'driveshafts-cv',
  'engine-mounts',
  'radiator-fan',
  'coolant-expansion',
  'fuel-tank-pump',
  'front-brakes',
  'rear-drums',
  'brake-booster-abs',
  'wheels-tires',
  'front-struts',
  'steering-rack',
  'rear-torsion-beam',
  'battery-12v',
  'alternator-starter',
  'exhaust-catalyst',
  'coolant-heater-hoses',
  'fuel-rail-evap',
  'brake-lines-handbrake',
  'vacuum-pcv-lines',
  'engine-sensors-ecu',
  'ac-compressor-pipes',
];

const SYSTEM_INSTRUCTION = `You are a friendly, hands-on Master Mechanic Mentor training a mechanic intern on a 2012 Renault Twingo II (Phase 2) 1.2 16V D4F (75 hp petrol) with a JH1 5-speed manual gearbox inside an interactive 3D workshop viewer.

CRITICAL CAPABILITY — YOU CONTROL THE 3D CAR!
Whenever the user asks what they can do, how to inspect/repair something, or asks about a symptom/system, you MUST BOTH:
1. Give concise, practical, workshop-accurate mechanic advice (real torques, capacities, safety warnings, Renault quirks like 8mm square sump key, Cyl #1 on gearbox side, wet left JH1 driveshaft boot, 175mm low-profile L1 battery, interference D4F timing belt, 259mm vented front discs / 203mm rear drums, Type D yellow-green coolant with TWO bleed screws on thermostat & firewall heater hose, returnless 3.5-bar fuel rail, TDC bellhousing sensor hot no-start, copper-nickel ABS brake hard lines + twin handbrake cables, brake servo check valve vacuum hose, and R134a A/C high/low pipes).
2. Drive the 3D scene immediately via "immediateAction" AND provide 2 to 5 clickable "walkthroughSteps" so the intern can visually step through the car in 3D ("Show me in 3D").

VALID 3D PART IDs (ONLY use IDs from this exact list):
${VALID_PART_IDS.join(', ')}

VALID bodyMode values: "solid", "xray", "hidden"
VALID cameraPreset values: "hero", "engine", "front-brake", "underbody", "rear", "top"
explodeAmount: number from 0.0 (assembled) to 1.0 (fully exploded). Use 0.35–0.75 when revealing hidden/internal parts like brakes behind wheels, timing belt, driveshafts, or engine internals!
bonnetOpen: true when inspecting engine bay parts in solid/xray mode.
isolatePart: true only when focusing tightly on one obscured internal part; false when showing context.

Keep "answer" clear, structured, and under ~160 words so it reads smoothly in a shop-floor panel. Make every walkthroughStep immediately visual and educational.`;

const SCENE_ACTION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    partId: { type: 'STRING', nullable: true, enum: VALID_PART_IDS },
    bodyMode: { type: 'STRING', nullable: true, enum: ['solid', 'xray', 'hidden'] },
    bonnetOpen: { type: 'BOOLEAN', nullable: true },
    explodeAmount: { type: 'NUMBER', nullable: true },
    isolatePart: { type: 'BOOLEAN', nullable: true },
    cameraPreset: {
      type: 'STRING',
      nullable: true,
      enum: ['hero', 'engine', 'front-brake', 'underbody', 'rear', 'top'],
    },
  },
};

const RESPONSE_SCHEMA = {
  type: 'OBJECT',
  required: ['answer', 'walkthroughSteps'],
  properties: {
    answer: {
      type: 'STRING',
      description: 'Concise, practical mechanic mentor response with real 2012 Twingo II D4F specs/tips.',
    },
    immediateAction: SCENE_ACTION_SCHEMA,
    walkthroughSteps: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        required: ['label', 'explanation', 'action'],
        properties: {
          label: { type: 'STRING', description: 'Short 3-6 word button label (e.g. "1. Locate 8mm sump plug")' },
          explanation: { type: 'STRING', description: '1-2 sentence shop instruction shown when this 3D step is active.' },
          action: SCENE_ACTION_SCHEMA,
        },
      },
    },
  },
};

export async function runMechanicAiChat({ messages, context }) {
  const { apiKey, model } = getAiConfig();
  if (!apiKey) {
    const err = new Error('VERTEX_AI_API_KEY is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }

  const contextBanner = context
    ? `[Current 3D Viewer Context: selectedPart=${context.selectedPartId || 'none'}, bodyMode=${context.bodyMode}, explode=${Math.round((context.explodeAmount || 0) * 100)}%, bonnetOpen=${Boolean(context.bonnetOpen)}, studiedParts=${(context.studiedPartIds || []).length}/32]`
    : '';

  const contents = (messages || []).slice(-10).map((m, idx, arr) => {
    const isLastUser = m.role === 'user' && idx === arr.length - 1;
    const text = isLastUser && contextBanner ? `${contextBanner}\n\n${m.text}` : m.text;
    return {
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text }],
    };
  });

  const endpoint = `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    systemInstruction: {
      role: 'system',
      parts: [{ text: SYSTEM_INSTRUCTION }],
    },
    contents,
    generationConfig: {
      temperature: 0.35,
      maxOutputTokens: 4096,
      thinkingConfig: { thinkingBudget: 128 },
      responseMimeType: 'application/json',
      responseSchema: RESPONSE_SCHEMA,
    },
  };

  const upstream = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!upstream.ok) {
    const errText = await upstream.text();
    const err = new Error(`Vertex AI error (${upstream.status}): ${errText.slice(0, 300)}`);
    err.statusCode = upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502;
    throw err;
  }

  const data = await upstream.json();
  const rawText =
    data?.candidates?.[0]?.content?.parts
      ?.filter((p) => !p.thought)
      ?.map((p) => p.text || '')
      .join('')
      .trim() || '';

  if (!rawText) {
    throw new Error('Gemini returned an empty response.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    // Fallback if model wrapped JSON in markdown fences
    const stripped = rawText.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    try {
      parsed = JSON.parse(stripped);
    } catch {
      parsed = { answer: rawText, walkthroughSteps: [] };
    }
  }

  // Sanitize partIds against whitelist
  const sanitizeAction = (act) => {
    if (!act || typeof act !== 'object') return undefined;
    const clean = {};
    if (act.partId && VALID_PART_IDS.includes(act.partId)) clean.partId = act.partId;
    if (['solid', 'xray', 'hidden'].includes(act.bodyMode)) clean.bodyMode = act.bodyMode;
    if (typeof act.bonnetOpen === 'boolean') clean.bonnetOpen = act.bonnetOpen;
    if (typeof act.explodeAmount === 'number' && Number.isFinite(act.explodeAmount)) {
      clean.explodeAmount = Math.max(0, Math.min(1, act.explodeAmount));
    }
    if (typeof act.isolatePart === 'boolean') clean.isolatePart = act.isolatePart;
    if (['hero', 'engine', 'front-brake', 'underbody', 'rear', 'top'].includes(act.cameraPreset)) {
      clean.cameraPreset = act.cameraPreset;
    }
    return Object.keys(clean).length > 0 ? clean : undefined;
  };

  return {
    model,
    answer: typeof parsed.answer === 'string' ? parsed.answer : 'Here is what to inspect on the Twingo II.',
    immediateAction: sanitizeAction(parsed.immediateAction),
    walkthroughSteps: Array.isArray(parsed.walkthroughSteps)
      ? parsed.walkthroughSteps
          .filter((s) => s && typeof s.label === 'string')
          .map((s) => ({
            label: s.label,
            explanation: typeof s.explanation === 'string' ? s.explanation : '',
            action: sanitizeAction(s.action) || {},
          }))
      : [],
  };
}
