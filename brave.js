const j = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });

export async function onRequestGet({ request, env }) {
  if (env.ACCESS_CODE && request.headers.get("x-access-code") !== env.ACCESS_CODE) return j({ error: "Wrong or missing access code" }, 401);
  if (!env.BRAVE_API_KEY) return j({ error: "BRAVE_API_KEY secret is not set" }, 500);
  const q = (new URL(request.url).searchParams.get("q") || "").slice(0, 300);
  if (!q) return j({ error: "Empty search" }, 400);
  const r = await fetch("https://api.search.brave.com/res/v1/web/search?count=8&q=" + encodeURIComponent(q), {
    headers: { "X-Subscription-Token": env.BRAVE_API_KEY, Accept: "application/json" },
  });
  if (!r.ok) return j({ error: "Brave API error " + r.status }, 502);
  const d = await r.json();
  const results = ((d.web && d.web.results) || []).map(x => ({ title: x.title, url: x.url, description: x.description }));
  return j({ results });
}
