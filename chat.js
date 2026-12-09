// Works with any OpenAI-compatible provider (Groq, OpenRouter, Gemini, Mistral, Cerebras, OpenAI, DeepSeek, Together, ...) or Anthropic.
// Set these in Cloudflare: AI_API_KEY (secret), AI_MODEL, and AI_PROVIDER or AI_BASE_URL. ACCESS_CODE is optional.
const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

const PRESETS = {
  openai: "https://api.openai.com/v1",
  groq: "https://api.groq.com/openai/v1",
  openrouter: "https://openrouter.ai/api/v1",
  gemini: "https://generativelanguage.googleapis.com/v1beta/openai",
  mistral: "https://api.mistral.ai/v1",
  cerebras: "https://api.cerebras.ai/v1",
  deepseek: "https://api.deepseek.com/v1",
  together: "https://api.together.xyz/v1",
};

export async function onRequestPost({ request, env }) {
  if (env.ACCESS_CODE && request.headers.get("x-access-code") !== env.ACCESS_CODE) return j({ error: "Wrong or missing access code" }, 401);
  if (!env.AI_API_KEY) return j({ error: "AI_API_KEY secret is not set" }, 500);
  if (!env.AI_MODEL) return j({ error: "AI_MODEL is not set (use a model name from your provider)" }, 500);
  const provider = (env.AI_PROVIDER || "").toLowerCase();
  const base = (env.AI_BASE_URL || PRESETS[provider] || "").replace(/\/$/, "");
  if (provider !== "anthropic" && !base) return j({ error: "Set AI_PROVIDER (" + Object.keys(PRESETS).join(", ") + ", anthropic) or AI_BASE_URL" }, 500);

  const b = await request.json().catch(() => ({}));
  const msgs = (b.messages || []).slice(-20).map(m => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: String(m.content).slice(0, 6000),
  }));
  while (msgs.length && msgs[0].role === "assistant") msgs.shift();
  if (!msgs.length) return j({ error: "No question" }, 400);

  const system =
    "You are a patient Python tutor inside a learning website. Explain simply with short examples and VS Code steps. " +
    "For lesson tasks, guide the student with hints before giving full solutions. Keep answers under 250 words.\n" +
    "Current lesson: " + String(b.level || "").slice(0, 200) + "\nStudent's code in the editor:\n" + String(b.code || "").slice(0, 4000);

  let r, text;
  if (provider === "anthropic") {
    r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.AI_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ model: env.AI_MODEL, max_tokens: 1000, system, messages: msgs }),
    });
  } else {
    r = await fetch(base + "/chat/completions", {
      method: "POST",
      headers: { "content-type": "application/json", authorization: "Bearer " + env.AI_API_KEY },
      body: JSON.stringify({ model: env.AI_MODEL, max_tokens: 1000, messages: [{ role: "system", content: system }, ...msgs] }),
    });
  }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = d.error;
    return j({ error: (e && (e.message || e)) || (Array.isArray(d) && d[0] && d[0].error && d[0].error.message) || "Provider error " + r.status }, 502);
  }
  text = provider === "anthropic"
    ? (d.content || []).filter(c => c.type === "text").map(c => c.text).join("")
    : (d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content) || "";
  return j({ text: text || "(empty reply)" });
}
