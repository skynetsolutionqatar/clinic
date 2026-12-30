/* Booking state shared by the hero bar, the service and doctor links, and the booking panel.
   Demo only: nothing is sent anywhere. Wire submit() to a real backend before going live. */
(() => {
  const SERVICES = {
    family: { name: 'Family medicine', doctor: 'haddad' },
    child: { name: "Children's health", doctor: 'okafor' },
    dental: { name: 'Dental care', doctor: 'karam' },
    physio: { name: 'Physiotherapy', doctor: 'said' },
    smile: { name: 'Cosmetic dentistry', doctor: 'karam' },
  };
  const DOCTORS = {
    haddad: { name: 'Dr. Sami Haddad', service: 'family' },
    okafor: { name: 'Dr. Grace Okafor', service: 'child' },
    karam: { name: 'Dr. Elias Karam', service: 'dental' },
    said: { name: 'Omar Said', service: 'physio' },
  };
  const SLOTS = ['14:30', '15:15', '16:00', '16:45', '17:30', '18:15', '19:00', '19:45'];

  const $ = (sel) => document.querySelector(sel);
  const state = { service: 'family', doctor: 'haddad', day: 0, time: null };

  const dates = [1, 2, 3, 4, 5, 6].map((n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d;
  });
  const fmt = (d, opts) => d.toLocaleDateString('en-GB', opts);
  const longDay = (d, i) => (i === 0 ? 'Tomorrow' : fmt(d, { weekday: 'long', day: 'numeric', month: 'short' }));

  /* Placeholder availability until a real calendar is connected */
  const taken = (i) => (i * 3 + state.day * 2 + Object.keys(DOCTORS).indexOf(state.doctor)) % 5 === 1;

  const selects = {
    service: $('[data-bind="service"]'),
    doctor: $('[data-bind="doctor"]'),
    day: $('[data-bind="day"]'),
  };
  Object.entries(SERVICES).forEach(([id, s]) => selects.service.add(new Option(s.name, id)));
  Object.entries(DOCTORS).forEach(([id, d]) => selects.doctor.add(new Option(d.name, id)));
  dates.forEach((d, i) => selects.day.add(new Option(longDay(d, i), i)));

  /* Day and time buttons are built once and only updated after that, so keyboard focus stays put */
  const button = (cls, html, onClick) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.innerHTML = html;
    b.addEventListener('click', onClick);
    return b;
  };
  const dayButtons = dates.map((d, i) =>
    button('day', `<small>${fmt(d, { weekday: 'short' })}</small><b>${d.getDate()}</b>`, () => set({ day: i, time: null })));
  const timeButtons = SLOTS.map((t) => button('time', t, () => set({ time: t })));
  $('#days').append(...dayButtons);
  $('#times').append(...timeButtons);

  const form = $('#booking');
  const done = $('#done');
  const phone = $('#phone');
  let when = '';

  function render() {
    const free = SLOTS.filter((_, i) => !taken(i));
    if (!free.includes(state.time)) state.time = free[0];

    selects.service.value = state.service;
    selects.doctor.value = state.doctor;
    selects.day.value = state.day;

    dayButtons.forEach((b, i) => b.setAttribute('aria-pressed', i === state.day));
    timeButtons.forEach((b, i) => {
      b.disabled = taken(i);
      b.setAttribute('aria-pressed', SLOTS[i] === state.time);
    });

    const d = dates[state.day];
    when = `${state.day === 0 ? 'tomorrow' : fmt(d, { weekday: 'long' })} at ${state.time}`;
    $('#submit').textContent = `Request ${when}`;
    $('#who-name').textContent = DOCTORS[state.doctor].name;
    $('#who-service').textContent = SERVICES[state.service].name;
    $('#who-photo').src = `assets/img/avatar-${state.doctor}.jpg`;
  }

  function set(patch) {
    Object.assign(state, patch);
    form.hidden = false;
    done.hidden = true;
    render();
  }

  const pickService = (id) => set({ service: id, doctor: SERVICES[id].doctor, time: null });
  const pickDoctor = (id) => set({
    doctor: id,
    service: SERVICES[state.service].doctor === id ? state.service : DOCTORS[id].service,
    time: null,
  });

  selects.service.addEventListener('change', (e) => pickService(e.target.value));
  selects.doctor.addEventListener('change', (e) => pickDoctor(e.target.value));
  selects.day.addEventListener('change', (e) => set({ day: Number(e.target.value), time: null }));
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-service], [data-doctor]');
    if (!link) return;
    if (link.dataset.service) pickService(link.dataset.service);
    else pickDoctor(link.dataset.doctor);
  });

  $('#quick').addEventListener('submit', (e) => {
    e.preventDefault();
    set({});
    document.dispatchEvent(new CustomEvent('ovela:goto', { detail: '#book' }));
  });

  const setError = (on) => {
    $('#phone-error').hidden = !on;
    phone.setAttribute('aria-invalid', on);
  };
  phone.addEventListener('input', () => setError(false));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (phone.value.replace(/\D/g, '').length < 6) {
      setError(true);
      phone.focus();
      return;
    }
    $('#summary').textContent = `${DOCTORS[state.doctor].name}, ${when}`;
    form.hidden = true;
    done.hidden = false;
    done.focus({ preventScroll: true });
  });

  $('#again').addEventListener('click', () => {
    set({});
    dayButtons[state.day].focus({ preventScroll: true });
  });

  render();
})();
