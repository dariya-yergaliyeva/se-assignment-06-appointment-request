// ui.js — user-facing output (DOM only)
(function () {
  const store = Logic.createStore(window.localStorage);
  const form = document.getElementById('form');
  const out = document.getElementById('result');
  const timeSel = document.getElementById('time');

  Validation.SLOTS.forEach(s => {
    const o = document.createElement('option');
    o.value = s; o.textContent = s;
    timeSel.appendChild(o);
  });

  function renderList() {
    const list = store.load();
    document.getElementById('list').innerHTML = list
      .map(b => `<li>${b.date} ${b.time} — ${b.name}</li>`)
      .join('');
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = {
      name: form.name.value,
      email: form.email.value,
      date: form.date.value,
      time: form.time.value,
      reason: form.reason.value
    };
    const res = Logic.createBooking(input, store, new Date());
    if (res.ok) {
      out.className = 'ok';
      out.innerHTML = `Request <b>${res.booking.id}</b> confirmed for ${res.booking.name} on ${res.booking.date} at ${res.booking.time}.`;
      form.reset();
    } else {
      out.className = 'err';
      out.innerHTML = Object.values(res.errors).join('<br>');
    }
    renderList();
  });

  document.getElementById('clear').addEventListener('click', () => {
    store.save([]);
    renderList();
    out.textContent = '';
  });

  renderList();
})();
