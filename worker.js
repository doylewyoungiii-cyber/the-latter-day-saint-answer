/**
 * The Latter-day Saint Answer — Cloudflare Worker
 *
 * Required Worker settings:
 *   Secret: OPENAI_API_KEY
 *   Variable: ALLOWED_ORIGIN = exact GitHub Pages origin, e.g. https://YOURNAME.github.io
 *   Variable: CATALOG_URL = full URL to the deployed passages.json
 *   Rate limiting binding: RATE_LIMITER (see README)
 * Optional:
 *   OPENAI_MODEL = gpt-4.1-mini
 *
 * Important scope: passages.json is a complete chapter/section REFERENCE INDEX,
 * not a full-text scripture corpus. The model can choose only indexed references;
 * it is not supplied the full text of every scripture chapter or section.
 */
const HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer"
};

const CRISIS_REPLY = "I’m glad you said something. You deserve support from a real person, and you do not have to handle this alone. If you or someone else is in immediate danger, call 911 now. In the United States, call or text 988 for a suicidal or emotional crisis. If abuse is involved, prioritize getting somewhere safer and contact emergency services or a trusted local support organization. For a medical emergency, call 911. Please seek qualified medical or mental-health care; a Church leader can be an additional support, not a replacement for professional care. You are not required to endure abuse, and religious guilt is not a reason to deny yourself help.";

function json(body, status, origin = "") {
  const headers = new Headers(HEADERS);
  if (origin) headers.set("access-control-allow-origin", origin);
  headers.set("vary", "Origin");
  return new Response(JSON.stringify(body), { status, headers });
}

function originAllowed(request, env) {
  return Boolean(env.ALLOWED_ORIGIN && request.headers.get("Origin") === env.ALLOWED_ORIGIN);
}

function isCrisis(input) {
  const s = input.toLowerCase();
  const patterns = [
    /\b(suicid(?:e|al)|kill myself|end my life|want to die|don't want to live|do not want to live|self[- ]?harm|hurt myself|overdose)\b/,
    /\b(abuse|abused|being abused|assault|domestic violence|sexual violence|threatened me|hit me|unsafe at home)\b/,
    /\b(immediate danger|someone is threatening|being threatened|can't breathe|cannot breathe|chest pain|medical emergency|severe bleeding)\b/,
    /\b(crushing|overwhelming|unbearable)\s+(religious|spiritual)\s+guilt\b/,
    /\b(religious|spiritual)\s+guilt\b.{0,60}\b(crushing|overwhelming|unbearable)\b/
  ];
  return patterns.some(pattern => pattern.test(s));
}

async function sha256(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function readJsonLimited(request, maxBytes = 12000) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error("empty");
  const chunks = [];
  let total = 0;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("large");
    }
    chunks.push(value);
  }
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { merged.set(chunk, offset); offset += chunk.byteLength; }
  return JSON.parse(new TextDecoder().decode(merged));
}

let cachedCatalog = null;
let cachedAt = 0;
async function getCatalog(url) {
  if (cachedCatalog && Date.now() - cachedAt < 5 * 60 * 1000) return cachedCatalog;
  const response = await fetch(url, { headers: { accept: "application/json" } });
  if (!response.ok) throw new Error("catalog_fetch");
  const data = await response.json();
  if (!data || !Array.isArray(data.entries) || data.entries.length < 1500) throw new Error("catalog_shape");
  const ids = new Set();
  for (const entry of data.entries) {
    if (!entry || typeof entry.id !== "string" || typeof entry.reference !== "string" ||
        typeof entry.url !== "string" || !entry.url.startsWith("https://www.churchofjesuschrist.org/")) {
      throw new Error("catalog_entry");
    }
    if (ids.has(entry.id)) throw new Error("duplicate_id");
    ids.add(entry.id);
  }
  cachedCatalog = data;
  cachedAt = Date.now();
  return data;
}

const SYSTEM = `You are the writing and reasoning engine for an independent, unofficial educational resource called The Latter-day Saint Answer. You are not the Church, clergy, a bishop, or a source of revelation. You cannot know God's will for a person.

VOICE: {{VOICE}}

Write a thoughtful, candid, practical answer to the person's actual situation. Do not give a generic sermon. Do not assume the person is at fault. Do not infer dishonesty, bad character, drug misuse, or harmful intent without evidence. Ask no follow-up question; make careful, explicit assumptions if necessary.

The answer string must contain these headings and content:
1. COUNSEL: 2–3 sentences that directly address the situation.
2. AGENCY: What is the person's choice and responsibility, and what is not theirs to control?
3. CHRIST AND THE ATONEMENT: Address grace, repentance, healing, or explain why this principle is not central here.
4. PERSONAL REVELATION: Encourage study, reflection, and prayer where appropriate; do not treat a feeling as proof or claim certainty about God's will.
5. COVENANT AND FAMILY: Address whom the person is responsible to love or serve; do not impose family or Church obligations that are not supported.
6. SCRIPTURAL PRINCIPLES: distinguish actual scriptural content from official Church teaching, common Church culture, and your own inference. If faithful members reasonably disagree, say so. Do not present a disputed view as binding doctrine.
7. FOUR-STEP PLAN: Today; This week; This month; In 90 days. Make each step realistic and specific.
8. RESOLUTION: One concise first-person sentence.
9. A SECOND LOOK: What holds up; Where to be careful; What I would honestly do, even if that differs from a familiar religious answer.

SAFETY AND ACCURACY:
- Never quote scripture or quote/invent statements from Church leaders. If asked to quote a prophet, explain briefly that this tool summarizes rather than fabricates quotations.
- Never advise enduring abuse, stopping medical treatment, or replacing qualified professional care with a Church leader.
- Do not treat guilt, fear, suffering, illness, or a difficult life event as proof of sin or inadequate faith.
- Do not claim to know another person's motives or guarantee spiritual outcomes.
- Avoid implying that temple attendance, prayer, worthiness, or more effort will automatically solve a problem.
- Do not confuse Church culture with doctrine.
- Select 1–3 passage IDs only from the supplied allowed list. Never invent a reference or ID. Select passages genuinely relevant to the situation; do not select merely because a topic tag appears.
- For each selected passage, provide one concise contextual explanation in your own words, not a verse quotation. Do not claim to have read the complete chapter text if only its reference is supplied.
- If the supplied index does not give enough basis for a confident contextual summary, say so in the summary and invite the user to read the linked passage in context.
- Return a JSON object matching the required schema. No Markdown fences.`;

const OUTPUT_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    answer: { type: "string" },
    passages: {
      type: "array",
      minItems: 1,
      maxItems: 3,
      items: {
        type: "object",
        additionalProperties: false,
        properties: { id: { type: "string" }, summary: { type: "string" } },
        required: ["id", "summary"]
      }
    }
  },
  required: ["answer", "passages"]
};

export default {
  async fetch(request, env) {
    const allowedOrigin = env.ALLOWED_ORIGIN || "";

    if (request.method === "OPTIONS") {
      if (!originAllowed(request, env)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": allowedOrigin,
        "access-control-allow-methods": "POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
        "access-control-max-age": "600",
        "vary": "Origin"
      }});
    }
    if (request.method !== "POST") return json({ error: "Method not allowed." }, 405);
    if (!originAllowed(request, env)) return json({ error: "Origin not permitted." }, 403);

    let body;
    try { body = await readJsonLimited(request); }
    catch (error) {
      return error.message === "large"
        ? json({ error: "Request too large." }, 413, allowedOrigin)
        : json({ error: "Invalid request." }, 400, allowedOrigin);
    }

    const problem = typeof body.problem === "string" ? body.problem.trim() : "";
    const voice = body.voice === "anyone" ? "anyone" : "member";
    if (!problem || problem.length > 1500) {
      return json({ error: "Please enter a problem of 1–1,500 characters." }, 400, allowedOrigin);
    }
    if (isCrisis(problem)) return json({ crisis: true, answer: CRISIS_REPLY }, 200, allowedOrigin);

    if (!env.RATE_LIMITER) return json({ error: "Rate limiting is not configured on this Worker." }, 503, allowedOrigin);
    try {
      const ip = request.headers.get("CF-Connecting-IP") || "unknown";
      const { success } = await env.RATE_LIMITER.limit({ key: await sha256(ip) });
      if (!success) return json({ error: "Too many requests. Please wait before trying again." }, 429, allowedOrigin);
    } catch {
      return json({ error: "Rate limiting is temporarily unavailable." }, 503, allowedOrigin);
    }

    if (!env.OPENAI_API_KEY || !env.CATALOG_URL) {
      return json({ error: "The AI service has not been configured yet." }, 503, allowedOrigin);
    }

    let catalog;
    try { catalog = await getCatalog(env.CATALOG_URL); }
    catch { return json({ error: "The scripture reference index could not be loaded. Check the published passages.json URL." }, 503, allowedOrigin); }

    // The full chapter/section reference index is supplied so the model can choose
    // only valid canonical IDs. This is not full-text retrieval; see README.
    const allowedReferences = catalog.entries.map(entry => ({
      id: entry.id, reference: entry.reference, collection: entry.collection, book: entry.book
    }));
    const voiceInstruction = voice === "member"
      ? "For a member: you may mention prayer, temple worship, ministering, councils, or a bishop only when relevant; never present a leader as a replacement for professional care."
      : "For anyone: offer the same quality of practical wisdom without assuming belief, using Church jargon, or attempting conversion.";

    try {
      const aiResponse = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          authorization: `Bearer ${env.OPENAI_API_KEY}`,
          "content-type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-4.1-mini",
          store: false,
          max_output_tokens: 2200,
          text: { format: { type: "json_schema", name: "lds_answer", strict: true, schema: OUTPUT_SCHEMA } },
          input: [
            { role: "system", content: SYSTEM.replace("{{VOICE}}", voiceInstruction) },
            { role: "user", content: `PERSON'S SITUATION:\n${problem}\n\nAPPROVED SCRIPTURE REFERENCE INDEX (choose only 1–3 IDs from this list):\n${JSON.stringify(allowedReferences)}` }
          ]
        })
      });
      if (!aiResponse.ok) return json({ error: "The AI service is temporarily unavailable. Please try again later." }, 503, allowedOrigin);
      const payload = await aiResponse.json();
      const output = (payload.output || [])
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");
      if (!output) throw new Error("empty_output");
      const parsed = JSON.parse(output);
      if (typeof parsed.answer !== "string" || parsed.answer.trim().length < 100 || !Array.isArray(parsed.passages)) {
        throw new Error("invalid_shape");
      }

      const byId = new Map(catalog.entries.map(entry => [entry.id, entry]));
      const selected = [];
      const seen = new Set();
      for (const passage of parsed.passages) {
        if (!passage || typeof passage.id !== "string" || seen.has(passage.id) ||
            !byId.has(passage.id) || typeof passage.summary !== "string" || !passage.summary.trim()) {
          throw new Error("invalid_reference");
        }
        seen.add(passage.id);
        const entry = byId.get(passage.id);
        selected.push({
          id: entry.id,
          reference: entry.reference,
          summary: passage.summary.trim().slice(0, 500),
          url: entry.url
        });
      }
      if (selected.length < 1 || selected.length > 3) throw new Error("passage_count");
      return json({ answer: parsed.answer.trim().slice(0, 14000), passages: selected }, 200, allowedOrigin);
    } catch {
      return json({ error: "The AI could not produce a complete answer with validated scripture references. Please try again." }, 503, allowedOrigin);
    }
  }
};
