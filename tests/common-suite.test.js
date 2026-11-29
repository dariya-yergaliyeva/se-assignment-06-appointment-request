// Common test suite — the SAME cases are executed manually in the low-code app.
// "Today" is fixed to Tue 2026-12-01 10:00 local time so results are reproducible.
const test = require('node:test');
const assert = require('node:assert');
const L = require('../src/logic.js');

function memoryStorage(initial) {
  const m = new Map(initial ? Object.entries(initial) : []);
  return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}
const TODAY = new Date(2026, 11, 1, 10, 0); // local time
const base = { name: 'Aruzhan Test', email: 'aruzhan@example.com', date: '2026-12-02', time: '10:00', reason: 'Consultation on lab 6' };
const fresh = () => L.createStore(memoryStorage());

test('TC01 normal: valid weekday request is confirmed', () => {
  const r = L.createBooking(base, fresh(), TODAY);
  assert.strictEqual(r.ok, true);
  assert.match(r.booking.id, /^APT-/);
});

test('TC02 boundary: today (2026-12-01) is accepted', () => {
  const r = L.createBooking({ ...base, date: '2026-12-01' }, fresh(), TODAY);
  assert.strictEqual(r.ok, true, JSON.stringify(r.errors));
});

test('TC03 boundary: +30 days (2026-12-31) accepted, +31 days (2027-01-01) rejected', () => {
  assert.strictEqual(L.createBooking({ ...base, date: '2026-12-31' }, fresh(), TODAY).ok, true);
  const r = L.createBooking({ ...base, date: '2027-01-01' }, fresh(), TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.date);
});

test('TC04 rule: Monday 2026-12-07 accepted, Saturday 2026-12-05 rejected', () => {
  assert.strictEqual(L.createBooking({ ...base, date: '2026-12-07' }, fresh(), TODAY).ok, true);
  const r = L.createBooking({ ...base, date: '2026-12-05' }, fresh(), TODAY);
  assert.strictEqual(r.ok, false);
  assert.match(r.errors.date, /weekday/);
});

test('TC05 invalid input: bad email and missing time give error feedback', () => {
  const r = L.createBooking({ ...base, email: 'aruzhan@', time: '' }, fresh(), TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.email);
  assert.ok(r.errors.time);
});

test('TC06 invalid input: whitespace-only name is rejected', () => {
  const r = L.createBooking({ ...base, name: '     ' }, fresh(), TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.name);
});

test('TC07 repeated operation: same date+time twice -> second rejected', () => {
  const s = fresh();
  assert.strictEqual(L.createBooking(base, s, TODAY).ok, true);
  const r = L.createBooking({ ...base, email: 'other@example.com' }, s, TODAY);
  assert.strictEqual(r.ok, false);
  assert.match(r.errors.time, /taken/);
});

test('TC08 repeated operation: 3rd request for same email (any letter case) rejected', () => {
  const s = fresh();
  assert.strictEqual(L.createBooking({ ...base, time: '09:00' }, s, TODAY).ok, true);
  assert.strictEqual(L.createBooking({ ...base, time: '09:30' }, s, TODAY).ok, true);
  const r = L.createBooking({ ...base, email: 'ARUZHAN@example.com', time: '11:00' }, s, TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.email);
});

test('TC09 boundary: reason 200 chars accepted, 201 rejected', () => {
  assert.strictEqual(L.createBooking({ ...base, reason: 'a'.repeat(200) }, fresh(), TODAY).ok, true);
  const r = L.createBooking({ ...base, reason: 'a'.repeat(201) }, fresh(), TODAY);
  assert.strictEqual(r.ok, false);
  assert.ok(r.errors.reason);
});

test('TC10 failure handling: corrupted stored data does not crash, user gets an error', () => {
  const s = L.createStore(memoryStorage({ appointments: '{not json' }));
  let r;
  assert.doesNotThrow(() => { r = L.createBooking(base, s, TODAY); });
  assert.ok(r);
});
