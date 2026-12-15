import test from 'node:test';
import assert from 'node:assert/strict';
import { handle } from '../netlify/functions/inquiry.mjs';

const req = (body, method = 'POST') => new Request('http://x/api/inquiry', { method, body: method === 'POST' ? JSON.stringify(body) : undefined, headers: { 'content-type': 'application/json' } });
const good = { name: 'Test Buyer', phone: '+44 7700 900123', interest: 'visit', project: 'ebruli-basaksehir', consent: true, utm: { utm_source: 'meta' } };
const send = async () => true;

test('rejects GET', async () => assert.equal((await handle(req(null, 'GET'), { send })).status, 405));
test('rejects bad JSON', async () => {
  const r = new Request('http://x', { method: 'POST', body: '{nope' });
  assert.equal((await handle(r, { send })).status, 400);
});
test('validates required fields', async () => {
  const r = await handle(req({ name: 'A', phone: '12', interest: 'x' }), { send });
  assert.equal(r.status, 422);
  const b = await r.json();
  assert.deepEqual(Object.keys(b.errors).sort(), ['consent', 'interest', 'name', 'phone']);
});
test('rejects bad email only when given', async () => {
  const r = await handle(req({ ...good, phone: '+90 555 000 1111', email: 'bad@' }), { send });
  assert.equal(r.status, 422);
});
test('accepts a good inquiry and keeps project + utm', async () => {
  let lead; const r = await handle(req(good), { now: 1000, send: async l => { lead = l; return true; } });
  const b = await r.json();
  assert.equal(r.status, 200); assert.ok(b.id); assert.equal(lead.project, 'ebruli-basaksehir'); assert.equal(lead.utm.utm_source, 'meta');
});
test('flags duplicate within 10 minutes, accepts after', async () => {
  const b1 = await (await handle(req(good), { now: 2000, send })).json();
  assert.equal(b1.duplicate, true);
  const b2 = await (await handle(req(good), { now: 2000 + 11 * 60 * 1000, send })).json();
  assert.equal(b2.duplicate, undefined);
});
test('honeypot returns ok without sending', async () => {
  let called = false; const r = await handle(req({ ...good, phone: '+1 202 555 0100', company: 'bot inc' }), { send: async () => (called = true) });
  assert.equal(r.status, 200); assert.equal(called, false);
});
test('strips control characters and caps length', async () => {
  let lead; await handle(req({ ...good, phone: '+1 202 555 0199', name: 'Ab\u0000c' + 'x'.repeat(200) }), { send: async l => { lead = l; return true; } });
  assert.ok(!lead.name.includes('\u0000')); assert.ok(lead.name.length <= 80);
});
