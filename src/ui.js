// ui.js — user-facing output (DOM only)
(function () {
  const store = Logic.createStore(window.localStorage);
  const form = document.getElementById('form');
  const out = document.getElementById('result');
  const listEl = document.getElementById('list');
  const timeSel = document.getElementById('time');

  Validation.SLOTS.forEach(s => {
    const o = document.createElement('option');
    o.value = s; o.textContent = s;
    timeSel.appendChild(o);
  });

  // FIX F0: form.name is the <form>'s own name attribute (a string), not the
  // input -> submit crashed with TypeError. Use form.elements[...] instead.
  const field = id => form.elements.namedItem(id);

  // FIX F5: never build HTML from user data; use textContent (prevents XSS).
  function renderList() {
    listEl.replaceChildren();
    let list;
    try { list = store.load(); } catch (e) { showErrors({ storage: e.message }); return; }
    list.forEach(b => {
      const li = document.createElement('li');
      li.textContent = `${b.id}: ${b.date} ${b.time} — ${b.name}`;
      listEl.appendChild(li);
    });
  }

  function showErrors(errors) {
    out.className = 'err';
    out.replaceChildren();
    Object.values(errors).forEach(msg => {
      const div = document.createElement('div');
      div.textContent = msg;
      out.appendChild(div);
    });
  }

  form.addEventListener('submit', e => {
    e.preventDefault();
    const input = {
      name: field('name').value,
      email: field('email').value,
      date: field('date').value,
      time: field('time').value,
      reason: field('reason').value
    };
    const res = Logic.createBooking(input, store, new Date());
    if (res.ok) {
      const b = res.booking;
      out.className = 'ok';
      out.textContent = `Request ${b.id} confirmed for ${b.name} on ${b.date} at ${b.time}.`;
      form.reset();
    } else {
      showErrors(res.errors);
    }
    renderList();
  });

  document.getElementById('clear').addEventListener('click', () => {
    store.save([]);
    out.className = '';
    out.textContent = '';
    renderList();
  });

  renderList();
})();
