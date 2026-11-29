// Regression tests for review findings (code-based only; not part of the 10 common cases)
const test = require('node:test');
const assert = require('node:assert');
const L = require('../src/logic.js');
const V = require('../src/validation.js');

const mem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const TODAY = new Date(2026, 11, 1, 10, 0);

test('F1: impossible calendar date 2026-12-32 / 2026-02-30 rejected', () => {
  assert.strictEqual(V.parseLocalDate('2026-12-32'), null);
  assert.strictEqual(V.parseLocalDate('2026-02-30'), null);
});

test('F6: back-to-back bookings get unique sequential ids', () => {
  const s = L.createStore(mem());
  const a = L.createBooking({ name: 'A B', email: 'a@e.com', date: '2026-12-03', time: '09:00' }, s, TODAY);
  const b = L.createBooking({ name: 'C D', email: 'b@e.com', date: '2026-12-03', time: '09:30' }, s, TODAY);
  assert.strictEqual(a.booking.id, 'APT-0001');
  assert.strictEqual(b.booking.id, 'APT-0002');
});

test('F4: stored JSON that is not an array is reported, not crashed', () => {
  const st = mem(); st.setItem('appointments', '{"a":1}');
  const r = L.createBooking({ name: 'A B', email: 'a@e.com', date: '2026-12-03', time: '09:00' }, L.createStore(st), TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.storage);
});

test('F3: email stored trimmed and lower-case', () => {
  const r = L.createBooking({ name: ' A B ', email: '  A@E.com ', date: '2026-12-03', time: '09:00' }, L.createStore(mem()), TODAY);
  assert.strictEqual(r.booking.email, 'a@e.com');
  assert.strictEqual(r.booking.name, 'A B');
});
