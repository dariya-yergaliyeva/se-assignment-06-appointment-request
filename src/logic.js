// logic.js — core business rules (booking, duplicate slot, per-email limit)
(function (root) {
  const V = typeof require !== 'undefined' ? require('./validation.js') : root.Validation;

  const MAX_PER_EMAIL = 2;
  const STORAGE_KEY = 'appointments';
  const STORAGE_ERROR = 'Saved data is unreadable. Use "Clear all" to reset the demo.';

  class StorageError extends Error {}

  // FIX F4: corrupted/foreign localStorage content no longer crashes the app.
  function createStore(storage) {
    function load() {
      const raw = storage.getItem(STORAGE_KEY);
      if (raw === null) return [];
      let list;
      try { list = JSON.parse(raw); } catch (e) { throw new StorageError(STORAGE_ERROR); }
      if (!Array.isArray(list)) throw new StorageError(STORAGE_ERROR);
      return list;
    }
    function save(list) {
      storage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
    return { load, save };
  }

  // FIX F6: Date.now() ids collided for back-to-back bookings (199/200).
  function nextId(list) {
    const max = list.reduce((m, b) => {
      const n = parseInt(String(b.id).replace('APT-', ''), 10);
      return Number.isFinite(n) && n > m ? n : m;
    }, 0);
    return 'APT-' + String(max + 1).padStart(4, '0');
  }

  function createBooking(rawInput, store, today) {
    const { errors, value: input } = V.validateRequest(rawInput, today);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    let list;
    try { list = store.load(); } catch (e) {
      return { ok: false, errors: { storage: e instanceof StorageError ? e.message : STORAGE_ERROR } };
    }

    if (list.some(b => b.date === input.date && b.time === input.time)) {
      return { ok: false, errors: { time: 'This slot is already taken' } };
    }

    // FIX F3: compare normalised (lower-case) email so "A@x.com" == "a@x.com".
    const mine = list.filter(b => String(b.email).toLowerCase() === input.email);
    if (mine.length >= MAX_PER_EMAIL) {
      return { ok: false, errors: { email: 'Maximum 2 active requests per email' } };
    }

    const booking = {
      id: nextId(list),
      name: input.name,
      email: input.email,
      date: input.date,
      time: input.time,
      reason: input.reason
    };
    list.push(booking);
    store.save(list);
    return { ok: true, booking };
  }

  const api = { MAX_PER_EMAIL, STORAGE_KEY, StorageError, createStore, createBooking, nextId };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(this);
