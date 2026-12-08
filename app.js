'use strict';

const KEY = 'planer.v1';
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const DAYS = ['Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag', 'Sonntag'];

/* ---------- Datum (Woche nach ISO 8601, Montag zuerst) ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
const weekday = d => (d.getDay() + 6) % 7;
const monday = d => addDays(d, -weekday(d));
function isoWeek(d) {
  const thu = addDays(monday(d), 3);
  const jan1 = new Date(thu.getFullYear(), 0, 1, 12);
  return { year: thu.getFullYear(), week: Math.floor(Math.round((thu - jan1) / 864e5) / 7) + 1 };
}
const short = d => `${d.getDate()}.${d.getMonth() + 1}.`;
const range = mon => `${short(mon)} – ${short(addDays(mon, 6))}${addDays(mon, 6).getFullYear()}`;
const today = () => iso(new Date());

/* ---------- Speichern ---------- */
function validTask(t) {
  return t && typeof t.id === 'string' && typeof t.title === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(t.date) && iso(parse(t.date)) === t.date;
}
const clean = t => ({
  id: t.id, title: t.title.slice(0, 200), date: t.date,
  time: !t.weekOnly && /^\d{2}:\d{2}$/.test(t.time) ? t.time : '',
  weekOnly: t.weekOnly === true, focus: !t.weekOnly && t.focus === true, done: t.done === true
});
let state = { tasks: [], theme: 'auto' };
let storageProblem = '';
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    state = { tasks: data.tasks.filter(validTask).map(clean), theme: data.theme || 'auto' };
  } catch (e) {
    // Unlesbare Daten beiseitelegen, damit sie nicht überschrieben werden.
    try { localStorage.setItem(`${KEY}.defekt`, localStorage.getItem(KEY)); } catch (ignore) { /* kein Speicher */ }
    storageProblem = 'Die gespeicherten Aufgaben konnten nicht gelesen werden.';
  }
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); storageProblem = ''; }
  catch (e) { storageProblem = 'Speichern nicht möglich. Prüfe, ob du im privaten Modus bist oder der Speicher voll ist.'; }
}

/* ---------- Bausteine ---------- */
function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k.startsWith('aria-') || k.startsWith('data-')) node.setAttribute(k, v);
    else node[k] = v;
  }
  node.append(...children.flat().filter(c => c !== null && c !== false && c !== undefined));
  return node;
}
function svg(viewBox, w, h, paths, cls) {
  const ns = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(ns, 'svg');
  const attrs = { viewBox, width: w, height: h, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' };
  for (const [k, v] of Object.entries(attrs)) s.setAttribute(k, v);
  if (cls) s.setAttribute('class', cls);
  for (const p of paths) {
    const path = document.createElementNS(ns, 'path');
    for (const [k, v] of Object.entries(typeof p === 'string' ? { d: p } : p)) path.setAttribute(k, v);
    s.append(path);
  }
  return s;
}
/* Zunehmender Mond: share von 0 (Neumond) bis 1 (Vollmond) */
function moon(share, size = 48) {
  const paths = ['M24 4A20 20 0 0 1 24 44A20 20 0 0 1 24 4Z'];
  if (share >= 1) paths.push({ d: paths[0], fill: 'currentColor' });
  else if (share > 0) {
    const rx = Math.abs(1 - 2 * share) * 20;
    paths.push({ d: `M24 4A20 20 0 0 1 24 44A${rx} 20 0 0 ${share < .5 ? 0 : 1} 24 4Z`, fill: 'currentColor' });
  }
  return svg('0 0 48 48', size, size, paths, 'moon');
}
const twig = () => svg('0 0 76 64', 76, 64, ['M6 58C24 48 44 34 66 8', 'M22 47C20 38 23 33 30 31C32 38 29 44 22 47ZM36 36C45 37 49 41 50 47C43 48 38 44 36 36ZM47 26C45 18 47 13 53 10C56 17 54 22 47 26ZM57 19C64 18 69 21 71 26C65 28 60 25 57 19Z'], 'twig');
const arrow = () => svg('0 0 40 16', 40, 16, ['M2 8H37M31 3L37 8L31 13M2 3L7 8L2 13M7 3L12 8L7 13']);

/* ---------- Zustand der Ansicht ---------- */
const view = { name: 'day', date: today(), onlyOpen: false, followToday: true };
let lastToday = today();

function go(name, date) {
  view.name = name;
  if (date) { view.date = date; view.followToday = date === today(); }
  render();
  window.scrollTo(0, 0);
}
function shift(step) {
  const d = parse(view.date);
  let n;
  if (view.name === 'day') n = addDays(d, step);
  else if (view.name === 'week') n = addDays(d, 7 * step);
  else if (view.name === 'month') n = new Date(d.getFullYear(), d.getMonth() + step, 1, 12);
  else n = new Date(d.getFullYear() + step, 0, 1, 12);
  if (n.getFullYear() < 1970 || n.getFullYear() > 2999) return;
  view.date = iso(n); view.followToday = false;
  render();
}

const byOrder = (a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99');
const dayTasks = date => state.tasks.filter(t => !t.weekOnly && t.date === date).sort(byOrder);
const weekTasks = mon => state.tasks.filter(t => iso(monday(parse(t.date))) === iso(mon)).sort(byOrder);
const doneCount = list => list.filter(t => t.done).length;

function taskList(tasks, { showDay = false, empty = 'Noch nichts geplant.' } = {}) {
  if (!tasks.length) return el('p', { class: 'empty' }, empty);
  return el('ul', { class: 'tasks' }, tasks.map(t => {
    const d = parse(t.date);
    const tag = [showDay ? (t.weekOnly ? `KW ${isoWeek(d).week}` : `${DAYS[weekday(d)].slice(0, 2)} ${short(d)}`) : '', t.time].filter(Boolean).join(' · ');
    const box = el('input', { type: 'checkbox', checked: t.done, 'aria-label': `Erledigt: ${t.title}`, 'data-key': `c-${t.id}`,
      onchange: () => { t.done = box.checked; save(); render(); } });
    return el('li', { class: t.done ? 'task done' : 'task' },
      el('label', { class: 'box' }, box),
      el('button', { type: 'button', title: 'Bearbeiten', 'data-key': `e-${t.id}`, onclick: () => openTask(t) },
        el('span', { class: 'title' }, t.title),
        t.focus ? el('span', { class: 'tag' }, 'Fokus') : null,
        tag ? el('span', { class: 'tag' }, tag) : null));
  }));
}
function progressCard(tasks) {
  const done = doneCount(tasks), all = tasks.length;
  const text = !all ? 'Platz für Neues.' : done === all ? 'Vollmond – alles geschafft.' : done ? 'Dein Mond nimmt zu.' : 'Neumond – leg in Ruhe los.';
  return el('section', { class: 'card progress' }, moon(all ? done / all : 0),
    el('div', {}, el('strong', {}, all ? `${done} von ${all} erledigt` : 'Keine Aufgaben'), el('span', { class: 'muted' }, text)));
}
function header(sub, title, { nav = true, decoration = null } = {}) {
  const unit = { day: ['Vorheriger Tag', 'Nächster Tag'], week: ['Vorherige Woche', 'Nächste Woche'], month: ['Vorheriger Monat', 'Nächster Monat'], year: ['Vorheriges Jahr', 'Nächstes Jahr'], todos: ['Vorheriges Jahr', 'Nächstes Jahr'] }[view.name];
  const arrowBtn = (step, label, d) => el('button', { type: 'button', class: 'iconbtn', 'aria-label': label, 'data-key': `nav${step}`, onclick: () => shift(step) }, svg('0 0 24 24', 20, 20, [d]));
  return [
    el('header', { class: 'head' }, el('div', {}, el('div', { class: 'muted' }, sub), el('h1', {}, title)), decoration),
    el('div', { class: 'tools' },
      nav ? [arrowBtn(-1, unit[0], 'M15 5L8 12L15 19'), arrowBtn(1, unit[1], 'M9 5L16 12L9 19'),
        el('button', { type: 'button', class: 'btn plain small', 'data-key': 'now', onclick: () => go(view.name, today()) }, 'Zu heute')] : null,
      el('span', { class: 'spacer' }),
      el('button', { type: 'button', class: 'iconbtn', 'aria-label': 'Einstellungen', onclick: openSettings },
        svg('0 0 24 24', 22, 22, ['M4 7H14M18 7H20M4 17H6M10 17H20', 'M16 5A2 2 0 1 1 16 9A2 2 0 1 1 16 5M8 15A2 2 0 1 1 8 19A2 2 0 1 1 8 15'])))
  ];
}

/* ---------- Ansichten ---------- */
const views = {
  day() {
    const d = parse(view.date), now = today(), isToday = view.date === now;
    const tasks = dayTasks(view.date);
    const focus = tasks.find(t => t.focus);
    const thisMon = monday(d);
    const weekly = weekTasks(thisMon).filter(t => t.weekOnly);
    const overdue = isToday ? state.tasks.filter(t => !t.done && (t.weekOnly ? t.date < iso(monday(parse(now))) : t.date < now)).sort(byOrder) : [];
    return [
      header(`${DAYS[weekday(d)]}, ${d.getDate()}. ${MONTHS[d.getMonth()]} ${d.getFullYear()} · KW ${isoWeek(d).week}`,
        isToday ? 'Heute' : DAYS[weekday(d)], { decoration: twig() }),
      progressCard(tasks),
      focus ? el('button', { type: 'button', class: focus.done ? 'card focus done' : 'card focus', onclick: () => openTask(focus) },
        arrow(), el('div', {}, el('span', {}, focus.done ? 'Fokus · erledigt' : 'Fokus'), el('strong', {}, focus.title))) : null,
      el('h2', {}, 'Aufgaben'), taskList(tasks),
      weekly.length ? [el('h2', {}, 'Diese Woche'), taskList(weekly)] : null,
      overdue.length ? [
        el('div', { class: 'block-head' }, el('h2', {}, 'Noch offen'),
          el('button', { type: 'button', class: 'btn outline small', onclick: () => {
            overdue.forEach(t => { t.date = t.weekOnly ? iso(monday(parse(now))) : now; t.focus = false; });
            save(); render();
          } }, 'Alle übernehmen')),
        taskList(overdue, { showDay: true })] : null
    ];
  },

  week() {
    const mon = monday(parse(view.date)), w = isoWeek(mon);
    const all = weekTasks(mon);
    return [
      header(range(mon), `Woche ${w.week}`),
      progressCard(all),
      el('section', { class: 'card' },
        el('div', { class: 'block-head' }, el('h2', {}, 'Ohne festen Tag'),
          el('button', { type: 'button', class: 'btn plain small', 'aria-label': 'Wochenaufgabe hinzufügen', onclick: () => openTask(null, iso(mon), true) }, '+ Hinzufügen')),
        taskList(all.filter(t => t.weekOnly), { empty: 'Keine Wochenaufgaben.' })),
      DAYS.map((name, i) => {
        const date = iso(addDays(mon, i));
        return el('section', { class: date === today() ? 'card today' : 'card' },
          el('div', { class: 'block-head' },
            el('button', { type: 'button', class: 'linkbtn', onclick: () => go('day', date) }, el('h2', {}, `${name}, ${short(parse(date))}`)),
            el('button', { type: 'button', class: 'iconbtn', 'aria-label': `Aufgabe am ${name} hinzufügen`, onclick: () => openTask(null, date) }, '+')),
          taskList(dayTasks(date), { empty: 'Frei.' }));
      })
    ];
  },

  month() {
    const d = parse(view.date), m = d.getMonth();
    const cells = [el('span', { class: 'dow' }, 'KW'), ...DAYS.map(n => el('span', { class: 'dow' }, n.slice(0, 2)))];
    for (let mon = monday(new Date(d.getFullYear(), m, 1, 12)); mon <= new Date(d.getFullYear(), m + 1, 0, 12); mon = addDays(mon, 7)) {
      const start = iso(mon), week = isoWeek(mon).week;
      cells.push(el('button', { type: 'button', class: 'kw', 'aria-label': `Kalenderwoche ${week} öffnen`, onclick: () => go('week', start) }, String(week)));
      for (let i = 0; i < 7; i++) {
        const day = addDays(mon, i), date = iso(day), list = dayTasks(date);
        const open = list.length - doneCount(list);
        cells.push(el('button', {
          type: 'button', class: ['day', day.getMonth() !== m && 'out', date === today() && 'today'].filter(Boolean).join(' '),
          'aria-label': `${day.getDate()}. ${MONTHS[day.getMonth()]}: ${list.length ? `${open} offen, ${doneCount(list)} erledigt` : 'keine Aufgaben'}`,
          onclick: () => go('day', date)
        }, String(day.getDate()), list.length ? el('span', { class: open ? 'badge' : 'badge done' }, open ? String(open) : '✓') : null));
      }
    }
    return [header(String(d.getFullYear()), MONTHS[m]), el('div', { class: 'month' }, cells),
      el('p', { class: 'muted' }, 'Die Zahl zeigt offene Aufgaben, der Haken: alles erledigt.')];
  },

  year() {
    const y = parse(view.date).getFullYear();
    const planned = new Set(state.tasks.filter(t => !t.weekOnly).map(t => t.date));
    const all = state.tasks.filter(t => parse(t.date).getFullYear() === y);
    return [
      header('Jahresplaner', String(y)),
      progressCard(all),
      el('div', { class: 'year' }, MONTHS.map((name, m) => {
        const first = new Date(y, m, 1, 12), count = new Date(y, m + 1, 0).getDate();
        const open = all.filter(t => !t.done && parse(t.date).getMonth() === m).length;
        const grid = Array.from({ length: weekday(first) }, () => el('span'));
        for (let n = 1; n <= count; n++) {
          const date = iso(new Date(y, m, n, 12));
          grid.push(el('span', { class: [planned.has(date) && 'has', date === today() && 'today'].filter(Boolean).join(' ') }, String(n)));
        }
        return el('button', { type: 'button', class: 'mini', 'aria-label': `${name} ${y} öffnen, ${open} offene Aufgaben`, onclick: () => go('month', iso(first)) },
          el('strong', {}, name), el('div', { class: 'grid', 'aria-hidden': 'true' }, grid),
          el('span', { class: 'muted' }, open ? `${open} offen` : ' '));
      }))
    ];
  },

  todos() {
    const y = parse(view.date).getFullYear();
    const weeks = new Map();
    const current = monday(parse(today()));
    if (isoWeek(current).year === y) weeks.set(iso(current), []);
    for (const t of [...state.tasks].sort(byOrder)) {
      const mon = monday(parse(t.date));
      if (isoWeek(mon).year !== y) continue;
      if (!weeks.has(iso(mon))) weeks.set(iso(mon), []);
      weeks.get(iso(mon)).push(t);
    }
    const sections = [...weeks].sort(([a], [b]) => a.localeCompare(b)).map(([start, list]) => {
      const mon = parse(start), shown = view.onlyOpen ? list.filter(t => !t.done) : list;
      if (view.onlyOpen && !shown.length) return null;
      const now = start === iso(current);
      return el('section', { class: now ? 'card today' : 'card' },
        el('div', { class: 'week-head' }, moon(list.length ? doneCount(list) / list.length : 0, 36),
          el('div', {}, el('button', { type: 'button', class: 'linkbtn', onclick: () => go('week', start) },
            el('h2', {}, `KW ${isoWeek(mon).week}${now ? ' · diese Woche' : ''}`)),
            el('div', { class: 'muted' }, `${range(mon)} · ${doneCount(list)} von ${list.length} erledigt`))),
        taskList(shown, { showDay: true }));
    }).filter(Boolean);
    const only = el('input', { type: 'checkbox', checked: view.onlyOpen, 'data-key': 'only', onchange: () => { view.onlyOpen = only.checked; render(); } });
    return [
      header(`Todos je Kalenderwoche`, String(y)),
      el('label', { class: 'toggle' }, only, 'Nur offene zeigen'),
      sections.length ? sections : el('p', { class: 'empty' }, view.onlyOpen ? 'Nichts offen.' : 'In diesem Jahr ist noch nichts geplant.')
    ];
  }
};

function render() {
  const key = document.activeElement && document.activeElement.getAttribute('data-key');
  const root = document.getElementById('view');
  root.replaceChildren();
  root.append(...[storageProblem ? el('p', { class: 'card', role: 'alert' }, storageProblem) : null, views[view.name]()].flat(Infinity).filter(Boolean));
  if (key) { const node = root.querySelector(`[data-key="${CSS.escape(key)}"]`); if (node) node.focus({ preventScroll: true }); }
  for (const b of document.querySelectorAll('#nav button')) {
    if (b.dataset.view === view.name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  }
}

/* ---------- Dialog: Aufgabe ---------- */
const dialog = document.getElementById('taskDialog');
const form = document.getElementById('taskForm');
let editing = null;

function syncForm() {
  const weekOnly = form.elements.weekOnly.checked;
  document.getElementById('timeField').hidden = weekOnly;
  document.getElementById('focusField').hidden = weekOnly;
}
function openTask(task, date, weekOnly = false) {
  editing = task;
  form.reset();
  const f = form.elements;
  f.title.value = task ? task.title : '';
  f.date.value = task ? task.date : date;
  f.time.value = task ? task.time : '';
  f.weekOnly.checked = task ? task.weekOnly : weekOnly;
  f.focus.checked = task ? task.focus : false;
  document.getElementById('taskHeading').textContent = task ? 'Aufgabe bearbeiten' : 'Neue Aufgabe';
  document.getElementById('delete').hidden = !task;
  syncForm();
  dialog.showModal();
}
form.elements.weekOnly.addEventListener('change', syncForm);
form.addEventListener('submit', e => {
  e.preventDefault();
  const f = form.elements;
  const title = f.title.value.trim();
  if (!title) { f.title.value = ''; form.reportValidity(); return; }
  const weekOnly = f.weekOnly.checked;
  const task = clean({
    id: editing ? editing.id : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    title, weekOnly, time: f.time.value, focus: f.focus.checked, done: editing ? editing.done : false,
    date: weekOnly ? iso(monday(parse(f.date.value))) : f.date.value
  });
  if (task.focus) state.tasks.forEach(t => { if (t.date === task.date) t.focus = false; });
  const i = state.tasks.findIndex(t => t.id === task.id);
  if (i >= 0) state.tasks[i] = task; else state.tasks.push(task);
  save(); dialog.close(); render();
});
document.getElementById('delete').addEventListener('click', () => {
  if (!editing || !confirm(`„${editing.title}“ wirklich löschen?`)) return;
  state.tasks = state.tasks.filter(t => t.id !== editing.id);
  save(); dialog.close(); render();
});

/* ---------- Dialog: Einstellungen ---------- */
const settings = document.getElementById('settingsDialog');
const status = document.getElementById('status');

function applyTheme() {
  const root = document.documentElement;
  if (state.theme === 'light' || state.theme === 'dark') root.dataset.theme = state.theme;
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
function openSettings() {
  document.getElementById('theme').value = state.theme;
  status.textContent = '';
  settings.showModal();
}
document.getElementById('theme').addEventListener('change', e => { state.theme = e.target.value; save(); applyTheme(); });
document.getElementById('export').addEventListener('click', () => {
  const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
  el('a', { href: url, download: `planer-sicherung-${today()}.json` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  status.textContent = 'Sicherung erstellt. Schau in deinem Download-Ordner nach.';
});
const file = document.getElementById('file');
document.getElementById('import').addEventListener('click', () => file.click());
file.addEventListener('change', async () => {
  if (!file.files[0]) return;
  try {
    const data = JSON.parse(await file.files[0].text());
    if (!Array.isArray(data.tasks) || !data.tasks.every(validTask)) throw new Error('format');
    if (confirm(`Sicherung mit ${data.tasks.length} Aufgaben laden? Die jetzigen Aufgaben werden ersetzt.`)) {
      state.tasks = data.tasks.map(clean);
      save(); render();
      status.textContent = storageProblem || 'Sicherung geladen.';
    }
  } catch (e) {
    status.textContent = 'Diese Datei ist keine gültige Planer-Sicherung.';
  }
  file.value = '';
});

/* ---------- Start ---------- */
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
document.getElementById('nav').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) go(b.dataset.view, b.dataset.view === 'day' ? today() : null);
});
document.getElementById('add').addEventListener('click', () => {
  // In Wochen-, Monats- und Jahresansicht ist heute vorausgewählt, sofern heute sichtbar ist.
  const d = parse(view.date), now = parse(today());
  let date = view.date;
  if (view.name === 'week' && iso(monday(d)) === iso(monday(now))) date = today();
  if (view.name === 'month' && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()) date = today();
  if ((view.name === 'year' || view.name === 'todos') && d.getFullYear() === now.getFullYear()) date = today();
  openTask(null, date);
});
/* Nach Mitternacht oder Änderungen in einem anderen Tab neu anzeigen */
function refresh() {
  if (today() !== lastToday) {
    lastToday = today();
    if (view.followToday) view.date = lastToday;
    render();
  }
}
document.addEventListener('visibilitychange', refresh);
setInterval(refresh, 60000);
window.addEventListener('storage', e => {
  if (e.key !== KEY) return;
  if (dialog.open) dialog.close();
  load(); applyTheme(); render();
});

load();
applyTheme();
render();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
