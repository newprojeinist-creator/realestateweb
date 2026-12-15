// POST /api/inquiry — server-side handler for the inquiry form (Netlify Functions v2 format).
// Status: written and unit-tested locally; NOT deployed and NOT connected to email or CRM.
// Needs before launch: a persistent store for duplicate checks (e.g. Netlify Blobs),
// an email provider key (RESEND_API_KEY) and confirmed TEAM_EMAIL / FROM_EMAIL addresses.
import { validate, dedupeKey } from '../../assets/validate.mjs';

const recent = new Map(); // in-memory only; resets between cold starts
const WINDOW = 10 * 60 * 1000;
const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

export async function handle(req, { now = Date.now(), send = sendEmails } = {}) {
  if (req.method !== 'POST') return json(405, { ok: false, error: 'method' });
  if (+(req.headers.get('content-length') || 0) > 20000) return json(413, { ok: false, error: 'too_large' });
  let body;
  try { body = await req.json(); } catch { return json(400, { ok: false, error: 'bad_json' }); }
  const res = validate(body);
  if (res.spam) return json(200, { ok: true }); // honeypot filled: pretend success, store nothing
  if (!res.ok) return json(422, { ok: false, errors: res.errors });
  const key = dedupeKey(res.data);
  if (recent.has(key) && now - recent.get(key) < WINDOW) return json(200, { ok: true, duplicate: true });
  recent.set(key, now);
  const id = `inq_${now.toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  const delivered = await send({ id, ...res.data, receivedAt: new Date(now).toISOString() });
  return json(200, { ok: true, id, delivered });
}

async function sendEmails(lead) {
  const key = process.env.RESEND_API_KEY, to = process.env.TEAM_EMAIL, from = process.env.FROM_EMAIL;
  if (!key || !to || !from) { console.log('inquiry (email not configured)', lead.id, lead.project || '-'); return false; }
  const lines = Object.entries(lead).filter(([k]) => k !== 'utm').map(([k, v]) => `${k}: ${v}`).join('\n') + `\nutm: ${JSON.stringify(lead.utm)}`;
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from, to, reply_to: lead.email || undefined, subject: `New inquiry${lead.project ? ' — ' + lead.project : ''}`, text: lines })
  });
  return r.ok;
}

export default req => handle(req);
export const config = { path: '/api/inquiry' };
