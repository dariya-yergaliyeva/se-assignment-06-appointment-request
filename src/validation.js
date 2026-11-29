// validation.js — input validation layer (no DOM, no storage)
(function (root) {
  const SLOTS = [];
  for (let h = 9; h < 17; h++) {
    SLOTS.push(String(h).padStart(2, '0') + ':00');
    SLOTS.push(String(h).padStart(2, '0') + ':30');
  }

  const MAX_DAYS_AHEAD = 30;
  const DAY_MS = 86400000;

  // FIX F1: "YYYY-MM-DD" is parsed by new Date() as UTC midnight, but getDay()
  // and the "today" comparison use local time -> wrong weekday / today rejected.
  // Parse as a LOCAL calendar date and reject impossible dates (e.g. 2026-02-30).
  function parseLocalDate(str) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(str || ''));
    if (!m) return null;
    const y = +m[1], mo = +m[2] - 1, d = +m[3];
    const date = new Date(y, mo, d);
    if (date.getFullYear() !== y || date.getMonth() !== mo || date.getDate() !== d) return null;
    return date;
  }

  function startOfDay(dt) {
    return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
  }

  // FIX F2/F3: normalise input once (trim; email lower-case) before any rule.
  function normalize(input) {
    const s = v => (typeof v === 'string' ? v.trim() : '');
    return {
      name: s(input.name),
      email: s(input.email).toLowerCase(),
      date: s(input.date),
      time: s(input.time),
      reason: s(input.reason)
    };
  }

  function validateRequest(raw, today) {
    const input = normalize(raw);
    const errors = {};

    if (input.name.length < 2 || input.name.length > 50) {
      errors.name = 'Name must be 2-50 characters';
    }

    if (input.email.length > 100 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) {
      errors.email = 'Invalid email address';
    }

    const d = parseLocalDate(input.date);
    if (!d) {
      errors.date = 'Invalid date';
    } else {
      const t0 = startOfDay(today);
      const diffDays = Math.round((d - t0) / DAY_MS);
      const day = d.getDay();
      if (day === 0 || day === 6) {
        errors.date = 'Appointments are only available on weekdays';
      } else if (diffDays < 0) {
        errors.date = 'Date cannot be in the past';
      } else if (diffDays > MAX_DAYS_AHEAD) {
        errors.date = 'Date must be within the next 30 days';
      }
    }

    if (!SLOTS.includes(input.time)) {
      errors.time = 'Please choose a valid time slot (09:00-16:30)';
    }

    if (input.reason.length > 200) {
      errors.reason = 'Reason must be at most 200 characters';
    }

    return { errors, value: input };
  }

  const api = { SLOTS, MAX_DAYS_AHEAD, validateRequest, normalize, parseLocalDate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Validation = api;
})(this);
