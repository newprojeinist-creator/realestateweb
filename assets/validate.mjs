// Shared inquiry validation, used by the browser form and the server function.
export const INTERESTS = ['apartment', 'commercial', 'investment', 'visit', 'details', 'other'];
export const BUDGETS = ['', 'lt250', '250-400', '400-700', '700-1000', 'gt1000'];
const LIMITS = { name: 80, phone: 30, email: 120, country: 60, message: 1500, project: 80, district: 80 };

const clean = v => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim();

export function normalise(input = {}) {
  const out = {};
  for (const k of ['name', 'phone', 'email', 'country', 'interest', 'project', 'district', 'budget', 'message', 'lang', 'page']) {
    out[k] = clean(input[k]).slice(0, LIMITS[k] || 200);
  }
  out.message = String(input.message ?? '').trim().slice(0, LIMITS.message);
  out.consent = input.consent === true || input.consent === 'on' || input.consent === 'true';
  out.company = clean(input.company); // honeypot
  out.utm = {};
  for (const k of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content']) {
    const v = clean(input.utm?.[k]).slice(0, 100);
    if (v) out.utm[k] = v;
  }
  return out;
}

// Returns { ok, errors: {field: code}, data }
export function validate(input) {
  const d = normalise(input);
  const errors = {};
  if (d.name.length < 2) errors.name = 'required';
  const digits = d.phone.replace(/\D/g, '');
  if (!d.phone) errors.phone = 'required';
  else if (!/^\+?[\d\s().-]+$/.test(d.phone) || digits.length < 8 || digits.length > 15) errors.phone = 'phone';
  if (d.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) errors.email = 'email';
  if (!INTERESTS.includes(d.interest)) errors.interest = 'required';
  if (!BUDGETS.includes(d.budget)) errors.budget = 'invalid';
  if (!d.consent) errors.consent = 'required';
  return { ok: Object.keys(errors).length === 0, errors, data: d, spam: d.company !== '' };
}

// Same person + same project within the window counts as a duplicate.
export function dedupeKey(d) {
  return [d.phone.replace(/\D/g, ''), d.email.toLowerCase(), d.project].join('|');
}
