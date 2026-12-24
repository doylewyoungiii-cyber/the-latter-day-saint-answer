/**
 * The Latter-day Saint Answer — Cloudflare Worker
 * Required settings:
 *   Secret: OPENAI_API_KEY
 *   Variable: ALLOWED_ORIGIN = https://YOUR-USERNAME.github.io
 *   Variable: CATALOG_URL = https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/passages.json
 *   Optional variable: OPENAI_MODEL = gpt-4.1-mini
 *   Binding: RATE_LIMITER (Cloudflare Rate Limiting binding)
 *
 * Does not log prompts or answers. Requests store:false with the AI provider.
 * Standard platform request metadata may still be processed.
 */
const HEADERS={"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff","referrer-policy":"no-referrer"};
const CRISIS_REPLY="I’m sorry you’re facing this. You deserve real support, and you do not have to handle this alone. If you or someone else is in immediate danger, call 911 now. In the United States, call or text 988 for a suicidal or emotional crisis. If abuse is involved, prioritize getting to a safer place and contact emergency services or a trusted local support organization. For a medical emergency, call 911. Please seek qualified medical or mental-health care; a Church leader can be an additional support, not a replacement for professional care. You are not required to endure abuse, and religious guilt is not a reason to deny yourself help.";
function json(body,status,allow){const h=new Headers(HEADERS);if(allow)h.set('access-control-allow-origin',allow);h.set('vary','Origin');return new Response(JSON.stringify(body),{status,headers:h});}
function isCrisis(text){const s=text.toLowerCase();return [
 /\b(suicid(?:e|al)|kill myself|end my life|want to die|don't want to live|do not want to live|self[- ]?harm|hurt myself|overdose)\b/,
 /\b(abuse|abused|being abused|assault|domestic violence|sexual violence|threatened me|hit me|unsafe at home)\b/,
 /\b(immediate danger|someone is threatening|being threatened|can't breathe|cannot breathe|chest pain|medical emergency|severe bleeding)\b/,
 /\b(crushing|overwhelming|unbearable)\s+(religious|spiritual)\s+guilt\b/,
 /\b(religious|spiritual)\s+guilt\b.{0,50}\b(crushing|overwhelming|unbearable)\b/
 ].some(r=>r.test(s));}
function originAllowed(req,env){return Boolean(env.ALLOWED_ORIGIN&&(req.headers.get('Origin')||'')===env.ALLOWED_ORIGIN);}
async function hash(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
let cache=null,cacheTime=0;
async function catalog(url){if(cache&&Date.now()-cacheTime<300000)return cache;const r=await fetch(url,{headers:{accept:'application/json'}});if(!r.ok)throw Error('catalog');const d=await r.json();if(!d||!Array.isArray(d.entries)||d.entries.length<1000)throw Error('catalog');const ids=new Set();for(const x of d.entries){if(!x||typeof x.id!=='string'||typeof x.reference!=='string'||typeof x.url!=='string'||!x.url.startsWith('https://www.churchofjesuschrist.org/'))throw Error('entry');if(ids.has(x.id))throw Error('duplicate');ids.add(x.id);}cache=d;cacheTime=Date.now();return d;}
const SYSTEM=`You provide careful, practical educational reflections informed by teachings and scripture in The Church of Jesus Christ of Latter-day Saints. You are not the Church, clergy, or a source of revelation, and you cannot know God's will for anyone. This is unofficial AI-written interpretation.
VOICE: {{VOICE}}
RULES:
- Apply the principles to the user's exact situation; avoid generic sermons.
- Never invent or quote statements from Church leaders. Do not quote scripture verses.
- Distinguish scriptural text, official Church teaching, common Church culture, and your own inference.
- Where faithful members reasonably disagree, say so. Do not portray a disputed interpretation as binding doctrine.
- Never advise enduring abuse, stopping medical treatment, or replacing qualified professional care with a Church leader.
- Do not claim certainty about God's will, another person's motives, or a guaranteed spiritual outcome.
- Do not treat guilt, fear, suffering, or illness as proof of sin or inadequate faith.
- If a principle is not directly relevant, explain that rather than forcing an application.
- Select 1–3 passage IDs only from the supplied allowed list. Never invent IDs or references.
- For every selected passage, provide one careful contextual summary sentence. Do not quote scripture.
- Return ONLY JSON: {"answer":"...","passages":[{"id":"allowed ID","summary":"one contextual sentence"}]}
- The answer must contain THE COUNSEL (2–3 sentences), AGENCY, CHRIST AND HIS ATONEMENT, PERSONAL REVELATION, COVENANT AND FAMILY, FOUR-STEP PLAN (Today, This week, This month, In 90 days), RESOLUTION, and A SECOND LOOK (What holds up, Where to be careful, What I would honestly do).`;
export default {async fetch(request,env){
 const allowed=env.ALLOWED_ORIGIN||'';
 if(request.method==='OPTIONS'){if(!originAllowed(request,env))return new Response(null,{status:403});return new Response(null,{status:204,headers:{'access-control-allow-origin':allowed,'access-control-allow-methods':'POST, OPTIONS','access-control-allow-headers':'Content-Type','access-control-max-age':'600','vary':'Origin'}});}
 if(request.method!=='POST')return json({error:'Method not allowed.'},405,'');
 if(!originAllowed(request,env))return json({error:'Origin not permitted.'},403,'');
 const size=Number(request.headers.get('content-length')||0);if(size>12000)return json({error:'Request too large.'},413,allowed);
 let body;try{body=await request.json();}catch{return json({error:'Invalid request.'},400,allowed);}
 const problem=typeof body.problem==='string'?body.problem.trim():'';const voice=body.voice==='anyone'?'anyone':'member';
 if(!problem||problem.length>1500)return json({error:'Please enter a problem of 1–1,500 characters.'},400,allowed);
 if(isCrisis(problem))return json({crisis:true,answer:CRISIS_REPLY},200,allowed);
 if(!env.RATE_LIMITER)return json({error:'Rate limiting is not configured.'},503,allowed);
 try{const ip=request.headers.get('CF-Connecting-IP')||'unknown';const limit=await env.RATE_LIMITER.limit({key:await hash(ip)});if(!limit.success)return json({error:'Too many requests. Please wait before trying again.'},429,allowed);}catch{return json({error:'Rate limiting is temporarily unavailable.'},503,allowed);}
 if(!env.OPENAI_API_KEY||!env.CATALOG_URL)return json({error:'The AI service has not been configured yet.'},503,allowed);
 let db;try{db=await catalog(env.CATALOG_URL);}catch{return json({error:'The scripture reference index is unavailable.'},503,allowed);}
 // The list is a complete reference index, not the full scripture text.
 const allowedRefs=db.entries.map(x=>({id:x.id,reference:x.reference,collection:x.collection,book:x.book}));
 const system=SYSTEM.replace('{{VOICE}}',voice==='member'?'For a member: may mention prayer, temple worship, ministering, councils, or a bishop when relevant; a leader never replaces professional care.':'For anyone: same practical wisdom without assuming belief, using Church jargon, or attempting conversion.');
 try{const ai=await fetch('https://api.openai.com/v1/responses',{method:'POST',headers:{authorization:`Bearer ${env.OPENAI_API_KEY}`,'content-type':'application/json'},body:JSON.stringify({model:env.OPENAI_MODEL||'gpt-4.1-mini',store:false,max_output_tokens:1500,input:[{role:'system',content:system},{role:'user',content:`Situation:\n${problem}\n\nAllowed canonical passage IDs (choose 1–3 exact IDs):\n${JSON.stringify(allowedRefs)}`} ]})});
 if(!ai.ok)return json({error:'The AI service is temporarily unavailable. Please try again later.'},503,allowed);
 const payload=await ai.json();const output=(payload.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');const parsed=JSON.parse(output);
 if(typeof parsed.answer!=='string'||!Array.isArray(parsed.passages))throw Error('shape');const byId=new Map(db.entries.map(x=>[x.id,x]));const selected=[];const seen=new Set();
 for(const p of parsed.passages.slice(0,3)){if(!p||typeof p.id!=='string'||seen.has(p.id)||!byId.has(p.id)||typeof p.summary!=='string'||!p.summary.trim())throw Error('invalid passage');seen.add(p.id);const x=byId.get(p.id);selected.push({id:x.id,reference:x.reference,summary:p.summary.trim().slice(0,500),url:x.url});}
 if(!selected.length)throw Error('no passage');return json({answer:parsed.answer.slice(0,14000),passages:selected},200,allowed);
 }catch{return json({error:'The AI could not produce a validated answer. Please try again.'},503,allowed);}
}};
