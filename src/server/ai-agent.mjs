import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const DEFAULT_CONFIG = {
  provider: "gemini",
  model: "gemini-3.5-flash-lite",
  baseUrl: "",
  apiKey: ""
};

const PROP_SPECS = {
  position: { channels: 2, min: -1e5, max: 1e5 },
  scale: { channels: 2, min: 0, max: 2000 },
  rotation: { channels: 1, min: -3600, max: 3600 },
  opacity: { channels: 1, min: 0, max: 100 },
  pivot: { channels: 2, min: -1e5, max: 1e5 }
};

const PROVIDERS = new Set(["gemini", "openai", "ollama"]);
const DEFAULT_MODELS = {
  gemini: "gemini-3.5-flash-lite",
  openai: "gpt-4o-mini",
  ollama: "llama3.2"
};

export class AiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function aiErrorReply(cause) {
  if (cause instanceof AiError) return { status: cause.status, message: cause.message };
  if (cause instanceof SyntaxError) return { status: 400, message: "Format permintaan JSON tidak valid." };
  return { status: 500, message: cause?.message || "Permintaan AI gagal diproses." };
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeConfig(raw = {}) {
  const provider = PROVIDERS.has(raw.provider) ? raw.provider : "gemini";
  const model = typeof raw.model === "string" && raw.model.trim()
    ? raw.model.trim().slice(0, 120)
    : DEFAULT_MODELS[provider];
  const baseUrl = typeof raw.baseUrl === "string" ? raw.baseUrl.trim().replace(/\/+$/, "").slice(0, 300) : "";
  const apiKey = typeof raw.apiKey === "string" ? raw.apiKey.trim().slice(0, 500) : "";
  return { provider, model, baseUrl, apiKey };
}

export async function loadAiConfig(configPath) {
  try {
    const raw = JSON.parse(await readFile(configPath, "utf8"));
    return normalizeConfig(raw);
  } catch {
    const envKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY || "";
    const provider = process.env.GEMINI_API_KEY ? "gemini" : process.env.OPENAI_API_KEY ? "openai" : DEFAULT_CONFIG.provider;
    return normalizeConfig({ ...DEFAULT_CONFIG, provider, apiKey: envKey });
  }
}

export async function saveAiConfig(configPath, incoming) {
  const current = await loadAiConfig(configPath);
  const provider = PROVIDERS.has(incoming?.provider) ? incoming.provider : current.provider;
  const keepKey = incoming?.keepExistingKey === true || (!incoming?.apiKey && incoming?.clearKey !== true);
  const next = normalizeConfig({
    provider,
    model: incoming?.model || (provider !== current.provider ? DEFAULT_MODELS[provider] : current.model),
    baseUrl: typeof incoming?.baseUrl === "string" ? incoming.baseUrl : current.baseUrl,
    apiKey: incoming?.clearKey === true ? "" : keepKey ? current.apiKey : incoming.apiKey
  });
  await mkdir(dirname(configPath), { recursive: true });
  await writeFile(configPath, JSON.stringify(next, null, 2), "utf8");
  return publicAiConfig(next);
}

export function publicAiConfig(config) {
  return {
    provider: config.provider,
    model: config.model,
    baseUrl: config.baseUrl,
    hasKey: Boolean(config.apiKey)
  };
}

function buildSystemPrompt(context) {
  const { composition, layers } = context;
  return [
    "Anda adalah motion director ahli untuk editor animasi vektor 2D ErMotion Studio.",
    "Tugas Anda: mengubah instruksi pengguna menjadi rencana keyframe JSON yang mulus, profesional, dan langsung bisa diputar.",
    "",
    "SKEMA OUTPUT (WAJIB JSON MURNI, tanpa teks tambahan atau markdown):",
    "{",
    '  "summary": "Ringkasan singkat animasi dalam Bahasa Indonesia (1-2 kalimat)",',
    '  "replaceExisting": true,',
    '  "actions": [',
    "    {",
    '      "layerId": "id layer persis dari daftar",',
    '      "keys": {',
    '        "position": [{"t": 0, "v": [0, 80], "ease": [0.16, 1, 0.3, 1]}, {"t": 1, "v": [0, 0], "ease": [0.42, 0, 0.58, 1]}],',
    '        "scale": [{"t": 0, "v": [85, 85], "ease": [0.16, 1, 0.3, 1]}, {"t": 1, "v": [100, 100], "ease": [0.42, 0, 0.58, 1]}],',
    '        "rotation": [{"t": 0, "v": [-8], "ease": [0.16, 1, 0.3, 1]}, {"t": 1, "v": [0], "ease": [0.42, 0, 0.58, 1]}],',
    '        "opacity": [{"t": 0, "v": [0], "ease": [0.26, 0, 0.35, 1]}, {"t": 0.7, "v": [100], "ease": [0.42, 0, 0.58, 1]}]',
    "      }",
    "    }",
    "  ]",
    "}",
    "",
    "ATURAN KETAT:",
    "- Hanya gunakan layerId yang ada di daftar layer.",
    "- Semua waktu t harus di antara 0 dan " + composition.duration + " detik.",
    "- Properti valid: position ([dx, dy] relatif dari posisi awal), scale ([sx, sy] persen, normal 100), rotation ([derajat]), opacity ([0..100]), pivot ([dx, dy]).",
    "- Setiap ease adalah [x1, y1, x2, y2] dengan x1,x2 di [0,1] dan y1,y2 di [-0.75,1.75].",
    "- Jika ada layer background/latar yang menutupi seluruh kanvas, biarkan diam kecuali diminta khusus.",
    "- Pastikan animasi berakhir di posisi/skala/rotasi/opasitas normal agar desain terlihat utuh saat berhenti (kecuali untuk loop).",
    "- Gunakan jeda (stagger) antar layer agar terasa hidup dan profesional.",
    "",
    "KONTEKS KOMPOSISI:",
    JSON.stringify({ composition, layers })
  ].join("\n");
}

function extractJson(text) {
  const trimmed = String(text || "").trim();
  if (!trimmed) throw new AiError(502, "Model AI mengembalikan respons kosong.");
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = (fence ? fence[1] : trimmed).trim();
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try { return JSON.parse(candidate.slice(start, end + 1)); } catch { /* handled below */ }
    }
    throw new AiError(502, "Respons AI bukan JSON valid. Coba ulangi atau ganti model.");
  }
}

export function validatePlan(raw, context) {
  if (!raw || typeof raw !== "object") throw new AiError(502, "Format rencana animasi AI tidak valid.");
  const duration = clamp(Number(context?.composition?.duration) || 6, 1, 120);
  const validIds = new Set((context?.layers || []).map(layer => layer.id));
  const rawActions = Array.isArray(raw.actions) ? raw.actions : [];
  const actions = [];

  for (const item of rawActions.slice(0, 350)) {
    if (!item || !validIds.has(item.layerId) || !item.keys || typeof item.keys !== "object") continue;
    const keys = {};
    for (const [prop, list] of Object.entries(item.keys)) {
      const spec = PROP_SPECS[prop];
      if (!spec || !Array.isArray(list) || !list.length) continue;
      const byTime = new Map();
      for (const kf of list.slice(0, 500)) {
        if (!kf || !Number.isFinite(Number(kf.t)) || !Array.isArray(kf.v)) continue;
        const t = clamp(Number(kf.t), 0, duration);
        const v = Array.from({ length: spec.channels }, (_, i) => {
          const fallback = prop === "scale" || prop === "opacity" ? 100 : 0;
          const n = Number(kf.v[i]);
          return Number.isFinite(n) ? clamp(n, spec.min, spec.max) : fallback;
        });
        const rawEase = Array.isArray(kf.ease) ? kf.ease : [0.42, 0, 0.58, 1];
        const ease = [
          clamp(Number.isFinite(Number(rawEase[0])) ? Number(rawEase[0]) : 0.42, 0, 1),
          clamp(Number.isFinite(Number(rawEase[1])) ? Number(rawEase[1]) : 0, -0.75, 1.75),
          clamp(Number.isFinite(Number(rawEase[2])) ? Number(rawEase[2]) : 0.58, 0, 1),
          clamp(Number.isFinite(Number(rawEase[3])) ? Number(rawEase[3]) : 1, -0.75, 1.75)
        ];
        byTime.set(t, { t, v, ease });
      }
      const sorted = [...byTime.values()].sort((a, b) => a.t - b.t);
      if (sorted.length) keys[prop] = sorted;
    }
    if (Object.keys(keys).length) actions.push({ layerId: item.layerId, keys });
  }

  if (!actions.length) {
    throw new AiError(502, "AI tidak menghasilkan keyframe yang cocok dengan layer komposisi.");
  }
  return {
    summary: String(raw.summary || "Animasi AI diterapkan.").slice(0, 300),
    replaceExisting: raw.replaceExisting !== false,
    actions
  };
}

async function callGemini(config, systemPrompt, userPrompt) {
  if (!config.apiKey) throw new AiError(400, "API key Gemini belum diatur. Buka Pengaturan AI.");
  const base = config.baseUrl || "https://generativelanguage.googleapis.com";
  const url = `${base}/v1beta/models/${encodeURIComponent(config.model)}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": config.apiKey
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: "user", parts: [{ text: userPrompt }] }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.4 }
    }),
    signal: AbortSignal.timeout(60_000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AiError(res.status, data?.error?.message || `Gemini API error (${res.status}).`);
  return data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
}

async function callOpenAiCompatible(config, systemPrompt, userPrompt) {
  if (!config.apiKey) throw new AiError(400, "API key OpenAI belum diatur. Buka Pengaturan AI.");
  const base = config.baseUrl || "https://api.openai.com/v1";
  const url = `${base}/chat/completions`;
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.apiKey}`
    },
    body: JSON.stringify({
      model: config.model,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    }),
    signal: AbortSignal.timeout(60_000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AiError(res.status, data?.error?.message || `API error (${res.status}).`);
  return data?.choices?.[0]?.message?.content || "";
}

async function callOllama(config, systemPrompt, userPrompt) {
  const base = config.baseUrl || "http://127.0.0.1:11434";
  const url = `${base}/api/chat`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      stream: false,
      format: "json",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    }),
    signal: AbortSignal.timeout(120_000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new AiError(res.status, data?.error || `Ollama error (${res.status}). Pastikan Ollama berjalan.`);
  return data?.message?.content || "";
}

export async function generateAiPlan(config, payload) {
  const prompt = String(payload?.prompt || "").trim();
  if (!prompt) throw new AiError(400, "Tulis instruksi animasi terlebih dahulu.");
  if (!payload?.composition || !Array.isArray(payload?.layers) || !payload.layers.length) {
    throw new AiError(400, "Komposisi tidak memiliki layer untuk dianimasikan.");
  }
  const context = {
    composition: {
      width: Number(payload.composition.width) || 1920,
      height: Number(payload.composition.height) || 1080,
      duration: clamp(Number(payload.composition.duration) || 6, 1, 120),
      fps: Number(payload.composition.fps) || 60
    },
    layers: payload.layers.slice(0, 350).map(layer => ({
      id: String(layer.id),
      name: String(layer.name || "Layer").slice(0, 80),
      visible: layer.visible !== false,
      bounds: layer.bounds || null
    }))
  };

  const systemPrompt = buildSystemPrompt(context);
  let text;
  if (config.provider === "openai") text = await callOpenAiCompatible(config, systemPrompt, prompt);
  else if (config.provider === "ollama") text = await callOllama(config, systemPrompt, prompt);
  else text = await callGemini(config, systemPrompt, prompt);

  return validatePlan(extractJson(text), context);
}
