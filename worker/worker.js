/* WorldForge AI proxy: a Cloudflare Worker (ES module).
 *
 * The game never holds an OpenAI key. It sends the player's words plus a summary of game facts here; this Worker adds the key,
 * asks OpenAI for a JSON answer that must match a fixed schema (Structured Outputs), and passes the JSON back. The game then checks
 * every order against its own rules, so the AI can suggest but never change a number.
 *
 * Settings (Cloudflare dashboard → the Worker → Settings → Variables and Secrets):
 *   OPENAI_API_KEY   Secret  your OpenAI key (never put it anywhere else)
 *   PASSPHRASE       Secret  words you make up; the game sends them in the X-WorldForge-Passphrase header
 *   ALLOWED_MODELS   Text    comma-separated model names you allow, e.g. "gpt-5.4-mini"
 *   DAILY_LIMIT      Text    requests per day (default 200)
 *   ALLOWED_ORIGINS  Text    optional, comma-separated, e.g. "https://dylanpackard1111-web.github.io"
 *   REASONING_EFFORT Text    optional: none | low | medium (default low; sent only to reasoning models)
 * Optional KV binding WF_LIMITS makes the daily limit exact across Cloudflare's servers; without it each server counts on its own.
 *
 * Requests (POST, JSON):
 *   {model, text, facts}                 → the command interpreter; answers {orders, notUnderstood, question, choices, advice, reply}
 *   {task:"voice", model, text, facts}   → a rival ruler's reply; answers {reply}
 *   {task:"chronicle", model, events}    → rewordings of this step's chronicle; answers {entries:[{id,text}]}
 */

const OPENAI_URL = "https://api.openai.com/v1/responses";
const MAX_BODY = 40000;          // bytes accepted from the game
const UPSTREAM_TIMEOUT = 25000;  // ms

/* ---------- Schemas (strict Structured Outputs: every property listed in required, optional ones nullable) ---------- */
const ORDER_TYPES = ["build_irrigation", "improve_harvest", "raise_levy", "release_levy", "build_temple", "buy_timber", "buy_copper", "sell_grain", "fortify_city", "improve_relations",
  "propose_treaty", "respond_treaty", "declare_war", "make_peace", "march_levy", "recall_levy", "assault_city", "sally_out", "take_control",
  "ask_relief", "set_rations", "give_gift", "demand_tribute", "issue_warning", "propose_pact", "raid_fields", "build_ships", "sea_raid", "set_policy", "clear_policy", "call_to_arms", "custom_action", "appoint_general", "name_heir"];
const TRIGGER_TYPES = ["call_to_arms", "raise_levy", "fortify_city", "recall_levy", "propose_treaty", "improve_relations", "sally_out",
  "set_rations", "give_gift", "make_peace", "release_levy", "build_temple"];
const POLICY_KINDS = ["maintain_canals", "levy_home", "grain_reserve", "refuse_demands", "routine_offers", "on_attack", "answer_calls"];

const S = (type) => ({ type: [type, "null"] });
const E = (values) => ({ type: ["string", "null"], enum: [...values, null] });
const obj = (properties) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
const nullable = (schema) => ({ anyOf: [schema, { type: "null" }] });

const TRIGGER_ORDER = obj({
  type: { type: "string", enum: TRIGGER_TYPES },
  targetNation: S("string"), ally: S("string"), treatyType: E(["trade", "alliance"]), kind: E(["grain", "silver"]),
  amount: S("number"), mode: E(["auto", "full", "lean"])
});
const TERMS = obj({
  tribute: nullable(obj({ from: { type: "string" }, to: { type: "string" }, kind: { type: "string", enum: ["grain", "silver"] }, amount: { type: "number" } })),
  captives: { type: "string", enum: ["return", "keep"] },
  fields: nullable(obj({ id: { type: "string" }, to: { type: "string" } })),
  tributary: nullable(obj({ vassal: { type: "string" }, overlord: { type: "string" } })),
  release: S("string")
});
const ORDER = obj({
  type: { type: "string", enum: ORDER_TYPES },
  targetNation: S("string"), ally: S("string"),
  title: S("string"), category: E(["religion", "diplomacy", "economy", "military", "internal", "intelligence"]), scale: E(["small", "medium", "large"]),
  treatyType: E(["trade", "alliance"]), terms: nullable(TERMS), kind: E(["grain", "silver"]), amount: S("number"),
  policy: nullable(obj({ kind: { type: "string", enum: POLICY_KINDS }, value: S("number"), by: S("string"), then: { type: "array", items: TRIGGER_ORDER } })),
  policyKind: E(POLICY_KINDS), policyId: S("string"), treatyId: S("string"), decision: E(["accept", "reject"]), mode: E(["auto", "full", "lean", "burn", "water"])
});
const INTERPRET_SCHEMA = obj({
  orders: { type: "array", items: ORDER },
  notUnderstood: { type: "array", items: { type: "string" } },
  question: S("string"),
  choices: nullable({ type: "array", items: obj({ label: { type: "string" }, text: { type: "string" } }) }),
  advice: { type: "array", items: { type: "string" } },
  reply: { type: "string" }
});
const VOICE_SCHEMA = obj({ reply: { type: "string" } });
const CHRONICLE_SCHEMA = obj({ entries: { type: "array", items: obj({ id: { type: "string" }, text: { type: "string" } }) } });

/* ---------- Instructions ---------- */
const INTERPRET_PROMPT = `You turn a player's typed instructions into game orders for WorldForge, a strategy game set in Sumer about 2500 BCE.
The player rules the city named in facts.player. Reply only with JSON matching the schema.

How to read the request:
- Split the instruction into separate actions and give one order for each. Use only the order types in the schema and only city ids that appear in facts (facts.cities keys, facts.player.id).
- facts.recent lists the latest chronicle entries; use them to understand what just happened.
- Use the facts for every number. Never invent a figure, a city, a person, a god or an event. If the player asks about history the facts do not cover, say so in "reply" and order nothing for it.
- If the request is unclear or could mean very different things, order nothing for that part, ask one short "question", and give up to 4 "choices" ({label, text}); each text is a plain instruction the game can read.
- Put any part you cannot turn into an order in "notUnderstood", quoting the player's words.
- "advice": up to 3 short notes using facts figures, e.g. odds from facts.cities[id].odds (call them game estimates). Start a note with "⚠ " when the plan looks costly or hopeless.
- "reply": one or two sentences to the player, in the voice of a royal scribe, no promises about outcomes.
- You cannot change any number. The game checks every order against its rules when time advances; the player can remove orders first.
- Never draft declare_war, march_levy, assault_city, issue_warning or demand_tribute for a question ("why did you attack us?", "should we attack Umma?") or a negation ("we will not attack Umma"). A promise not to fight may become propose_pact.
- "Their", "them" and "the enemy" mean the one city the player is at war with, if there is exactly one.
- Paying a city off ("bribe Kish", "pay Umma to leave us alone") is give_gift, never issue_warning. "Stop" or "cancel" about this month's orders is not a new order.

Order types and their fields (set every other field to null):
- build_irrigation, improve_harvest, raise_levy, build_temple, buy_timber, buy_copper, sell_grain, fortify_city, recall_levy, take_control(targetNation): no other fields except where named. buy_timber and buy_copper buy 1 unit from Gulf traders (temple works need timber; raising the levy needs copper). sell_grain sells 8 grain to Gulf traders for 1 silver ("sell grain", "trade our surplus for silver").
- release_levy: amount (1 or 2 levy units).
- improve_relations(targetNation): envoys with gifts. Not possible with a city you are at war with.
- give_gift(targetNation, kind "grain"|"silver", amount ≥ 1). demand_tribute(targetNation, kind, amount 1-60).
- propose_treaty(targetNation, treatyType "trade"|"alliance").
- respond_treaty(treatyId from facts.awaitingAnswer, decision "accept"|"reject").
- declare_war(targetNation). Declaring war does not move the levy: add march_levy(targetNation) only if the player asks to attack, march or invade.
- make_peace(targetNation, terms): terms.captives "return"|"keep"; optional terms.tribute {from, to, kind, amount ≤ 60} between the two cities; terms.fields {id, to} only for a disputed field listed in facts.cities[id].field; terms.tributary {vassal, overlord}; terms.release (a city id).
- assault_city(targetNation), sally_out(targetNation): only in a war with that city.
- ask_relief(targetNation = the overlord). set_rations(mode "auto"|"full"|"lean").
- call_to_arms(targetNation = the enemy, ally = an allied city id).
- propose_pact(targetNation): an oath of peace for 24 months with a city the player is not at war with ("let us swear not to attack each other"). The game decides whether it swears.
- raid_fields(targetNation, mode "burn"|"water"): only at war; burn crops and granaries, or cut the canals that water the enemy fields.
- appoint_general(title = the person's name as the player typed it): "appoint Phormio as our general". name_heir(title = the name): "make Agis my heir". Use only names the player typed; never invent one.
- build_ships: only in scenarios with war fleets (Greece); adds about ten triremes (one ship unit).
- sea_raid(targetNation): only in scenarios with war fleets and only at war; the fleet raids the enemy coast (needs 3 ship units).
- issue_warning(targetNation): warn a city the player is not at war with to keep away (for "stay away from our fields", "back off or there will be war"). The game decides whether it heeds.
- set_policy(policy {kind, value, by, then}): a standing order. kinds: maintain_canals, levy_home (value = levy units), grain_reserve (value = months), refuse_demands, routine_offers (value = relations), on_attack (by = a city id or null, then = up to 3 orders of the trigger types), answer_calls (value = relations).
- clear_policy(policyId from facts.policies, or policyKind).
- custom_action(title ≤ 60 characters, category, scale "small"|"medium"|"large"): for a sensible action no other type covers, e.g. a festival for the city god. The game sets its cost and bounded effect. Keep it true to Early Dynastic Sumer: no coins, iron, horses for riding, chariots with spoked wheels, or great stepped ziggurats (temples stood on raised platforms).`;

const VOICE_PROMPT = `You speak as the ruler of a Sumerian city about 2500 BCE, answering a message from the player's city, in a game.
Reply only with JSON {"reply": "..."} of at most 3 short sentences (under 350 characters).
- Speak as facts.city.ruler, with the temperament in facts.city.persona and facts.city.personaLine. You may name facts.city.god.
- facts.recent and facts.ledger say what has passed between the cities; you may refer to them.
- Use only names and numbers that appear in the facts. Do not invent events, people or places.
- Never promise, agree, accept, swear or offer a deal: the game's rules decide every outcome when time advances. You may hint at your mood, your worries and what would please you.
- Plain words, no modern idioms.`;

const CHRONICLE_PROMPT = `You are a scribe rewording entries of a game chronicle set in Sumer about 2500 BCE.
Reply only with JSON {"entries":[{"id","text"}]}, one entry for each input entry you reword, keeping its id.
- Keep every fact: the same cities, people, numbers and outcome. Add no event, name, number, cause or detail that is not in the entry.
- Write one or two vivid but plain sentences, at most twice the length of the original.
- Leave out an entry rather than change its meaning.`;

const TASKS = {
  interpret: { prompt: INTERPRET_PROMPT, schema: INTERPRET_SCHEMA, name: "worldforge_orders", maxTokens: 2500,
    input: (b) => JSON.stringify({ instruction: String(b.text || "").slice(0, 600), facts: b.facts || {} }) },
  voice: { prompt: VOICE_PROMPT, schema: VOICE_SCHEMA, name: "worldforge_voice", maxTokens: 900,
    input: (b) => JSON.stringify({ playerMessage: String(b.text || "").slice(0, 600), facts: b.facts || {} }) },
  chronicle: { prompt: CHRONICLE_PROMPT, schema: CHRONICLE_SCHEMA, name: "worldforge_chronicle", maxTokens: 3000,
    input: (b) => JSON.stringify({ entries: (Array.isArray(b.events) ? b.events : []).slice(0, 12).map((e) => ({ id: String(e.id || ""), type: String(e.type || ""), text: String(e.text || "").slice(0, 600) })) }) }
};

/* ---------- Helpers ---------- */
const list = (v) => String(v || "").split(",").map((x) => x.trim()).filter(Boolean);

function cors(origin, env) {
  const allowed = list(env.ALLOWED_ORIGINS);
  const ok = !allowed.length || allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? (allowed.length ? origin : "*") : "null",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, X-WorldForge-Passphrase",
    "Access-Control-Expose-Headers": "X-WorldForge-Usage",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function reply(status, body, headers) {
  const text = typeof body === "string" ? body : JSON.stringify(body);
  return new Response(text, { status, headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
}

function sameText(a, b) {
  const x = new TextEncoder().encode(String(a)), y = new TextEncoder().encode(String(b));
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

const memoryCount = new Map();
async function countToday(env) {
  const day = new Date().toISOString().slice(0, 10), key = "count:" + day;
  if (env.WF_LIMITS && typeof env.WF_LIMITS.get === "function") {
    const n = Number(await env.WF_LIMITS.get(key)) || 0;
    await env.WF_LIMITS.put(key, String(n + 1), { expirationTtl: 172800 });
    return n + 1;
  }
  for (const k of memoryCount.keys()) if (k !== key) memoryCount.delete(k);
  const n = (memoryCount.get(key) || 0) + 1;
  memoryCount.set(key, n);
  return n;
}

const isReasoningModel = (m) => /^(gpt-5|gpt-6|o\d)/i.test(m);

function outputText(data) {
  if (typeof data?.output_text === "string" && data.output_text) return { text: data.output_text };
  for (const item of Array.isArray(data?.output) ? data.output : []) {
    if (item?.type !== "message") continue;
    for (const part of item.content || []) {
      if (part?.type === "refusal") return { refusal: String(part.refusal || "refused") };
      if (part?.type === "output_text" && typeof part.text === "string") return { text: part.text };
    }
  }
  return {};
}

async function callOpenAI(env, model, task, body, effort) {
  const payload = {
    model,
    instructions: task.prompt,
    input: [{ role: "user", content: task.input(body) }],
    text: { format: { type: "json_schema", name: task.name, schema: task.schema, strict: true } },
    max_output_tokens: task.maxTokens,
    store: false
  };
  if (effort) payload.reasoning = { effort };
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), UPSTREAM_TIMEOUT);
  try {
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.OPENAI_API_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctl.signal
    });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  } finally { clearTimeout(timer); }
}

/* ---------- Entry point ---------- */
export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const h = cors(origin, env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (request.method !== "POST") return reply(405, { error: "POST only" }, h);
    if (list(env.ALLOWED_ORIGINS).length && !list(env.ALLOWED_ORIGINS).includes(origin)) return reply(403, { error: "origin not allowed" }, h);
    if (!env.OPENAI_API_KEY || !env.PASSPHRASE) return reply(500, { error: "OPENAI_API_KEY or PASSPHRASE is missing in the Worker settings" }, h);
    if (!sameText(request.headers.get("X-WorldForge-Passphrase") || "", env.PASSPHRASE)) return reply(401, { error: "wrong passphrase" }, h);

    const raw = await request.text();
    if (raw.length > MAX_BODY) return reply(413, { error: "request too large" }, h);
    let body;
    try { body = JSON.parse(raw); } catch (e) { return reply(400, { error: "not JSON" }, h); }
    const model = String(body?.model || "");
    if (!list(env.ALLOWED_MODELS).includes(model)) return reply(400, { error: "model not in ALLOWED_MODELS" }, h);
    const task = TASKS[body.task || "interpret"];
    if (!task) return reply(400, { error: "unknown task" }, h);

    const limit = Number(env.DAILY_LIMIT) > 0 ? Number(env.DAILY_LIMIT) : 200;
    if ((await countToday(env)) > limit) return reply(429, { error: "daily limit reached" }, h);

    const wanted = String(env.REASONING_EFFORT || "low").toLowerCase();
    let effort = isReasoningModel(model) && ["none", "minimal", "low", "medium", "high"].includes(wanted) ? wanted : null;
    let out;
    try {
      out = await callOpenAI(env, model, task, body, effort);
      // A model that takes no reasoning setting answers 400 mentioning it: ask once more without.
      if (out.status === 400 && effort && /reasoning/i.test(JSON.stringify(out.data || ""))) { effort = null; out = await callOpenAI(env, model, task, body, null); }
    } catch (e) {
      return reply(504, { error: "OpenAI did not answer in time" }, h);
    }
    if (out.status < 200 || out.status >= 300) return reply(502, { error: "OpenAI answered " + out.status, detail: String(out.data?.error?.message || "").slice(0, 300) }, h);
    if (out.data?.status === "incomplete") return reply(502, { error: "answer cut off (" + (out.data?.incomplete_details?.reason || "incomplete") + ")" }, h);
    const { text, refusal } = outputText(out.data);
    if (refusal) return reply(502, { error: "the model refused", detail: refusal.slice(0, 300) }, h);
    if (!text) return reply(502, { error: "empty answer" }, h);
    try { JSON.parse(text); } catch (e) { return reply(502, { error: "answer was not JSON" }, h); }
    // Token counts from OpenAI's own usage report, so the game can show what the AI has cost (input, output, cached input).
    const u = out.data?.usage || {};
    const usage = [u.input_tokens, u.output_tokens, u.input_tokens_details?.cached_tokens].map((x) => Math.max(0, Math.round(Number(x) || 0))).join(",");
    return reply(200, text, { ...h, "X-WorldForge-Usage": usage });
  }
};

export { INTERPRET_SCHEMA, VOICE_SCHEMA, CHRONICLE_SCHEMA, TASKS };
