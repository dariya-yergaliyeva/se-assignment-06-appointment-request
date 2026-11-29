// logic.js — core business rules (booking, duplicate slot, per-email limit)
(function (root) {
  const V = typeof require !== 'undefined' ? require('./validation.js') : root.Validation;

  const MAX_PER_EMAIL = 2;
  const STORAGE_KEY = 'appointments';

  function createStore(storage) {
    function load() {
      return JSON.parse(storage.getItem(STORAGE_KEY)) || [];
    }
    function save(list) {
      storage.setItem(STORAGE_KEY, JSON.stringify(list));
    }
    return { load, save };
  }

  function createBooking(input, store, today) {
    const errors = V.validateRequest(input, today);
    if (Object.keys(errors).length > 0) {
      return { ok: false, errors };
    }

    const list = store.load();

    if (list.find(b => b.date === input.date && b.time === input.time)) {
      return { ok: false, errors: { time: 'This slot is already taken' } };
    }

    const mine = list.filter(b => b.email === input.email);
    if (mine.length >= MAX_PER_EMAIL) {
      return { ok: false, errors: { email: 'Maximum 2 active requests per email' } };
    }

    const booking = {
      id: 'APT-' + Date.now(),
      name: input.name,
      email: input.email,
      date: input.date,
      time: input.time,
      reason: input.reason || ''
    };
    list.push(booking);
    store.save(list);
    return { ok: true, booking };
  }

  const api = { MAX_PER_EMAIL, STORAGE_KEY, createStore, createBooking };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Logic = api;
})(this);
