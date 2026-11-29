// validation.js — input validation layer (no DOM, no storage)
(function (root) {
  const SLOTS = [];
  for (let h = 9; h < 17; h++) {
    SLOTS.push(String(h).padStart(2, '0') + ':00');
    SLOTS.push(String(h).padStart(2, '0') + ':30');
  }

  const MAX_DAYS_AHEAD = 30;

  function validateRequest(input, today) {
    const errors = {};

    const name = input.name;
    if (!name || name.length < 2 || name.length > 50) {
      errors.name = 'Name must be 2-50 characters';
    }

    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.email)) {
      errors.email = 'Invalid email address';
    }

    const d = new Date(input.date);
    if (isNaN(d.getTime())) {
      errors.date = 'Invalid date';
    } else {
      const day = d.getDay();
      if (day === 0 || day === 6) {
        errors.date = 'Appointments are only available on weekdays';
      } else if (d < today) {
        errors.date = 'Date cannot be in the past';
      } else if ((d - today) / 86400000 > MAX_DAYS_AHEAD) {
        errors.date = 'Date must be within the next 30 days';
      }
    }

    if (!SLOTS.includes(input.time)) {
      errors.time = 'Please choose a valid time slot (09:00-16:30)';
    }

    if (input.reason && input.reason.length > 200) {
      errors.reason = 'Reason must be at most 200 characters';
    }

    return errors;
  }

  const api = { SLOTS, MAX_DAYS_AHEAD, validateRequest };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Validation = api;
})(this);
