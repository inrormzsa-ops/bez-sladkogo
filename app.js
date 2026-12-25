{
// Забег: пишем через вебхук Make, читаем прямо из Гугл Таблицы. Пустой HOOK скрывает забег.
const HOOK = 'https://hook.eu1.make.com/piiv5nxi314cyzu6mx67ez2pnri3mla0';
const SHEET = 'https://docs.google.com/spreadsheets/d/1rn605GAXi6DeSxhc0K2UdcLI4DGnaibHklcKNlxU7wY/gviz/tq';
const POLL = 20000, DB = !!HOOK;
const KEY = 'bez-sladkogo-v1', DAYS = 10, WAIT = 180000;
const $ = id => document.getElementById(id);
const TASKS = [
  'Выпей стакан воды. Медленно, как дорогое вино.',
  'Почисти зубы. После мятной пасты торт уже не тот.',
  'Двадцать приседаний. Конфета столько не стоит.',
  'Напиши партнёру по челленджу: «Держи меня семеро».',
  'Выйди на балкон или на улицу и найди пять красных предметов.',
  'Включи любимую песню и дотанцуй до конца.',
  'Скажи вслух: «Я тебя вижу, печенька. Нет».',
  'Завари чай. Без сахара, не хитри.',
  'Съешь что-нибудь нормальное. Вдруг это просто голод?',
  'Убери сладкое с глаз. Пусть оно тоже отдохнёт от тебя.',
  'Сделай десять медленных вдохов и выдохов.',
  'Придумай эклеру отговорку, почему вы сегодня не увидитесь.',
  'Позвони тому, кому давно собираешься.',
  'Разбери одну полку. Или хотя бы один карман.'
];
const COL = ['#ffd23f', '#7df0cf', '#ff9ec4', '#fff', '#ffa94d'];
let pt = 0, s = null, cur = null, tick = 0, last = -1, canSave = true;
try { s = JSON.parse(localStorage.getItem(KEY)); } catch { canSave = false; }
if (!s || !Array.isArray(s.log) || !s.start) s = null;

const save = () => { clearTimeout(pt); pt = setTimeout(push, 1500); keep(); };
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { toast('Телефон не даёт сохранить запись. Проверь, что это не приватная вкладка.'); } };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const num = v => { const [y, m, d] = v.split('-'); return Date.UTC(y, m - 1, d) / 864e5; };
const dayOf = t => num(iso(new Date(t))) - num(s.start) + 1;
const g = (m, f) => s?.g === 'f' ? f : m;
const plural = (n, a, b, c) => n % 10 === 1 && n % 100 !== 11 ? a : n % 10 > 1 && n % 10 < 5 && (n % 100 < 10 || n % 100 > 20) ? b : c;

let tt;
function toast(m) { $('toast').textContent = m; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 4000); }

function candy(n, state) {
  const c = COL[(n - 1) % 5], now = state === 'now' || state === 'nowslip', slip = state.endsWith('slip');
  if (state === 'next') return `<svg viewBox="0 0 100 64" aria-hidden="true"><g fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" stroke-dasharray="5 5"><path d="M26 32 5 16v32z"/><path d="M74 32 95 16v32z"/><circle cx="50" cy="32" r="25"/></g><text x="50" y="41" fill="#fff">${n}</text></svg>`;
  if (slip) return `<svg viewBox="0 0 100 64" aria-hidden="true"><path d="M4 18 30 27 44 21 58 29 72 22 96 14 90 32 97 49 71 41 56 46 42 39 28 45 5 50 11 34z" fill="#6d0a21"/><path d="M4 18 30 27 28 45 5 50 11 34zM96 14 72 22 71 41 97 49 90 32z" fill="#fff" fill-opacity=".22"/><text x="50" y="42" fill="#fff">${n}</text></svg>`;
  return `<svg viewBox="0 0 100 64" aria-hidden="true"><g ${now ? 'class="now"' : ''}><path d="M28 32 3 12l5 20-5 20z M72 32 97 12l-5 20 5 20z" fill="${c}"/><path d="M28 32 3 52l5-20z M72 32 97 52l-5-20z" fill="#2b0711" fill-opacity=".18"/><circle cx="50" cy="32" r="27" fill="${c}" ${now ? 'stroke="#fff" stroke-width="4"' : ''}/><path d="M71 15A27 27 0 0 1 32 52 34 34 0 0 0 71 15z" fill="#2b0711" fill-opacity=".14"/><path d="M31 25a21 21 0 0 1 14-13" fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="4" stroke-linecap="round"/><text x="50" y="41" fill="#2b0711">${n}</text></g></svg>`;
}

function render() {
  const on = !!s;
  $('setup').hidden = on; $('app').hidden = !on;
  const today = on ? dayOf(Date.now()) : 0;
  const slips = new Set(on ? s.log.filter(e => e.r === 'slip').map(e => dayOf(e.t)) : []);
  $('days').innerHTML = Array.from({ length: DAYS }, (_, i) => {
    const n = i + 1, sl = slips.has(n);
    const st = !on ? 'ok' : n > today ? 'next' : n === today ? (sl ? 'nowslip' : 'now') : sl ? 'slip' : 'ok';
    const l = !on ? '' : st === 'next' ? 'впереди' : sl ? 'был срыв' : n === today ? 'идёт сегодня' : 'без сладкого';
    return `<li ${on ? `aria-label="День ${n}: ${l}"` : 'aria-hidden="true"'}>${candy(n, st)}</li>`;
  }).join('');
  if (!on) {
    $('title').textContent = '10 дней без сладкого';
    $('sub').textContent = 'За каждый день без сладкого получаешь целую конфету. Собери все десять.';
    return;
  }
  const all = s.log.filter(e => !e.d).length, win = s.log.filter(e => e.r === 'win').length, slip = s.log.filter(e => e.r === 'slip').length;
  drawRace();
  const over = today > DAYS, clean = DAYS - [...slips].filter(n => n >= 1 && n <= DAYS).length;
  $('title').textContent = over ? 'Десять дней позади!' : today < 1 ? 'Скоро начинаем' : `День ${today} из ${DAYS}`;
  $('sub').textContent = over ? `${s.name}, целых конфет: ${clean} из ${DAYS}.`
    : today < 1 ? `${s.name}, до старта ${1 - today} ${plural(1 - today, 'день', 'дня', 'дней')}.`
    : slips.has(today) ? `${s.name}, сегодня остался фантик. Завтра новая конфета.`
    : today === DAYS ? `${s.name}, последний день. Конфета почти твоя.`
    : `${s.name}, сегодняшняя конфета пока цела.`;
  $('want').hidden = $('slip').hidden = over || today < 1;
  $('slip').textContent = g('Я сорвался', 'Я сорвалась');
  $('win').textContent = g('Отговорил себя', 'Отговорила себя');
  $('lose').textContent = g('Сорвался', 'Сорвалась');
  $('lAll').textContent = plural(all, 'раз', 'раза', 'раз') + g(' поймал себя на мысли', ' поймала себя на мысли');
  $('lWin').textContent = plural(win, 'раз', 'раза', 'раз') + g(' отговорил себя', ' отговорила себя');
  $('lSlip').textContent = plural(slip, 'раз', 'раза', 'раз') + g(' сорвался', ' сорвалась');
  $('nAll').textContent = all; $('nWin').textContent = win; $('nSlip').textContent = slip;
  $('empty').hidden = s.log.length > 0 || over || today < 1;
  $('again').textContent = over ? 'Ещё десять дней' : 'Начать заново';
  $('log').innerHTML = s.log.map((e, i) => {
    const d = new Date(e.t), w = e.r === 'win' ? g('Отговорил себя', 'Отговорила себя') : e.r === 'slip' ? g('Сорвался', 'Сорвалась') : g('Поймал себя на мысли', 'Поймала себя на мысли');
    return `<li><span>${w}<small>День ${dayOf(e.t)}, ${d.toLocaleTimeString('ru', { hour: '2-digit', minute: '2-digit' })}</small></span>${e.r ? '' : `<button data-fin="${i}">Чем кончилось?</button>`}<button data-del="${i}" aria-label="Удалить запись: ${w}">Удалить</button></li>`;
  }).reverse().join('');
}

// --- Забег. Наружу уходит только сводка из mine(), журнал остаётся на телефоне ---
const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const rnd = n => [...crypto.getRandomValues(new Uint8Array(n))].map(x => ABC[x % 32]).join('');
const clean = v => v.toUpperCase().replace(/[^A-Z0-9]/g, '');
const good = c => /^[A-Z2-9]{10}$/.test(c);
let rivals = {}, es = null, state = '';
const mine = () => {
  const now = dayOf(Date.now()), c = q => s.log.filter(q).length;
  return { n: s.name, start: s.start, slips: ',' + [...new Set(s.log.filter(e => e.r === 'slip').map(e => dayOf(e.t)))].join(',') + ',',
    day: now, today: c(e => e.r === 'win' && dayOf(e.t) === now), win: c(e => e.r === 'win'), slip: c(e => e.r === 'slip'), u: Date.now() };
};
function metres(p) {
  const now = num(iso(new Date())) - num(p.start) + 1; let m = 0;
  for (let d = 1; d <= Math.min(now, DAYS); d++) if (!p.slips.includes(`,${d},`)) m += d < now ? 10 : p.day === now ? Math.min(5, p.today) : 0;
  return m;
}
const horse = c => `<svg viewBox="0 0 80 61" aria-hidden="true"><path d="M15 25C4 22 1 34 4 45c5-3 6-11 14-13z" fill="#2b0711"/><g stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"><path d="M20 35 11 44 6 54M26 37l-2 10-6 9M46 37l5 9 0 10M50 34l12 7 5 9"/></g><g stroke="#2b0711" stroke-width="6" stroke-linecap="round"><path d="M6 54l-1 1M18 56h-1M51 56l1 1M67 50l1 1"/></g><path d="M16 22c8-5 18-1 26-3L54 5c5-5 10-1 13 3l9 9c3 4-1 8-5 6l-10-3-6 14c-3 9-14 10-24 9-9 0-17-2-19-10-1-5 1-9 4-11z" fill="${c}"/><path d="M12 33c2 8 10 10 19 10 10 1 21 0 24-9l2-5c-8 8-30 11-45 4z" fill="#2b0711" fill-opacity=".16"/><path d="M57 5l0-7 5 5z" fill="${c}"/><path d="M57 3C47 5 43 13 36 19l8 2c4-6 8-11 14-14z" fill="#2b0711"/><circle cx="65" cy="11" r="1.8" fill="#2b0711"/><path d="M25 20h13v13q-6 4-13 0z" fill="#fff"/></svg>`;
const HC = ['#ff8f3f', '#3fc9a5', '#ff7fb0', '#e8b923'];
function drawRace() {
  if (!DB) return;
  const list = [[s.pid || 'me', mine(), 'ты']];
  for (const [k, p] of Object.entries(rivals)) if (k !== s.pid && p && /^\d{4}-\d\d-\d\d$/.test(p.start) && typeof p.slips === 'string') {
    const ago = num(iso(new Date())) - num(iso(new Date(+p.u || 0)));
    list.push([k, { ...p, today: Math.max(0, +p.today || 0) }, ago < 1 ? '' : ago === 1 ? 'не заходит со вчера' : `не заходит ${ago} ${plural(ago, 'день', 'дня', 'дней')}`]);
  }
  const L = $('lanes'), keys = list.slice(0, 4).map(x => x[0]);
  if (L.dataset.k !== keys.join()) {
    L.dataset.k = keys.join();
    L.innerHTML = keys.map((k, i) => `<div class="lane"><p><span></span><span></span></p><div class="run"><div>${horse(HC[i])}</div></div></div>`).join('');
  }
  list.slice(0, 4).forEach(([, p, note], i) => {
    const m = metres(p), el = L.children[i], [a, b] = el.querySelectorAll('p>span');
    a.innerHTML = `${esc(p.n)}${note ? ` <small>${note}</small>` : ''}`; b.textContent = m >= 100 ? 'Финиш!' : `${m} м`;
    el.querySelector('svg').style.left = `calc((100% - 76px) * ${m / 100})`;
  });
  const alone = s.room && list.length < 2;
  $('rt').textContent = state || (alone ? 'Забег: ждём соперника' : 'Забег');
  $('codeline').hidden = $('leave').hidden = !s.room; $('join').hidden = !!s.room || !DB; $('priv').hidden = !DB;
  $('codeval').textContent = s.room || '';
  $('invite').textContent = s.room ? 'Отправить приглашение' : 'Позвать соперника';
}
// Таблица открыта по ссылке, поэтому сводка шифруется ключом из кода забега
const keys = {};
const secret = room => keys[room] ||= (async () => {
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(room), 'PBKDF2', false, ['deriveBits']);
  const b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode('bez-sladkogo'), iterations: 200000 }, base, 384));
  return { id: [...b.slice(32)].map(x => x.toString(16).padStart(2, '0')).join(''), key: await crypto.subtle.importKey('raw', b.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']) };
})();
async function seal(room, obj) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), { key } = await secret(room);
  const c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(obj))));
  return btoa(String.fromCharCode(...iv, ...c)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}
async function unseal(room, str) {
  const b = Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), x => x.charCodeAt(0)), { key } = await secret(room);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12))));
}
async function send(room, pid, data) {
  const { id } = await secret(room);
  const q = await fetch(HOOK, { method: 'POST', body: new URLSearchParams({ room: id, pid, data }), keepalive: true });
  if (!q.ok) throw 0;
}
async function push() {
  if (!DB || !s?.room) return;
  const me = s, sum = mine(), mark = s.room + JSON.stringify({ ...sum, u: 0 });
  if (s.sent === mark) return; // ничего не изменилось: бережём лимит Make
  try { await send(s.room, s.pid, await seal(s.room, sum)); me.sent = mark; if (s === me) keep(); state = ''; }
  catch { state = 'Забег: нет связи'; }
  if (s) drawRace();
}
async function pull() {
  if (!DB || !s?.room) return;
  const room = s.room;
  try {
    const { id } = await secret(room);
    const q = await fetch(`${SHEET}?headers=1&tqx=out:json&tq=${encodeURIComponent(`select B,C where A='${id}'`)}`, { cache: 'no-store' });
    const t = await q.text(), d = JSON.parse(t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1));
    if (d.status !== 'ok') throw 0;
    const lastOf = {}, out = {};
    for (const { c } of d.table.rows) lastOf[c[0]?.v] = c[1]?.v;
    for (const [k, v] of Object.entries(lastOf)) if (v && v !== 'x') try { out[k] = await unseal(room, v); } catch {}
    if (s?.room !== room) return;
    rivals = out; state = '';
  } catch { state = 'Забег: нет связи'; }
  if (s) drawRace();
}
function live() { clearInterval(es); es = null; if (!DB || !s?.room) return; push().then(pull); es = setInterval(() => document.hidden || pull(), POLL); }
function enter(c) { s.room = c; s.pid ||= rnd(12); rivals = {}; save(); live(); drawRace(); }
$('invite').onclick = async () => {
  if (!s.room) enter(rnd(10));
  const text = `Зову тебя в забег «10 дней без сладкого». Код: ${s.room}. На айфоне сначала поставь иконку на экран, потом введи код в приложении.`, link = location.href.split('#')[0] + '#' + s.room;
  if (navigator.share) { try { await navigator.share({ text, url: link }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(`${text}\n${link}`); toast('Приглашение скопировано. Вставь его в чат.'); } catch { toast(`Не скопировалось. Отправь код: ${s.room}`); }
};
$('join').onsubmit = ev => { ev.preventDefault(); const c = clean($('code1').value); good(c) ? enter(c) : toast('В коде должно быть 10 знаков. Проверь, всё ли скопировалось.'); };
$('leave').onclick = async () => {
  try { await send(s.room, s.pid, 'x'); } catch { return toast('Нет связи. Попробуй выйти позже.'); }
  clearInterval(es); es = null; delete s.room; delete s.sent; rivals = {}; state = ''; save(); render(); toast('Ты больше не в забеге.');
};

function newTask() { let i; do i = Math.floor(Math.random() * TASKS.length); while (i === last); last = i; $('task').textContent = TASKS[i]; }
function clock() {
  const left = Math.max(0, cur.t + WAIT - Date.now()), sec = Math.ceil(left / 1000);
  $('clock').textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  $('fill').style.transform = `scaleX(${left / WAIT})`;
  $('ut').textContent = left ? 'Стоп. Дай себе три минуты' : 'Три минуты прошли. Ну как?';
  if (!left) clearInterval(tick);
}
function openUrge(e) { cur = e; newTask(); $('urge').showModal(); clearInterval(tick); tick = setInterval(clock, 250); clock(); }
function finish(r) {
  cur.r = r; save(); $('urge').close(); render();
  toast(r === 'win' ? 'Есть! Конфета цела.' : 'Записано. Бывает. Челлендж продолжается.');
}

$('want').onclick = () => { const e = { t: Date.now(), r: '' }; s.log.push(e); save(); render(); openUrge(e); };
$('slip').onclick = () => { s.log.push({ t: Date.now(), r: 'slip', d: 1 }); save(); render(); toast('Записано. Если случайно, удали в журнале.'); };
$('win').onclick = () => finish('win');
$('lose').onclick = () => finish('slip');
$('other').onclick = newTask;
$('urge').addEventListener('close', () => clearInterval(tick));
$('log').onclick = ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.del && !b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Точно?'; setTimeout(() => { b.dataset.ok = ''; b.textContent = 'Удалить'; }, 3000); }
  else if (b.dataset.del) { s.log.splice(+b.dataset.del, 1); save(); render(); toast('Запись удалена.'); }
  else openUrge(s.log[+b.dataset.fin]);
};
$('share').onclick = async () => {
  const d = dayOf(Date.now()), c = r => s.log.filter(e => e.r === r).length;
  const text = `10 дней без сладкого. ${d > DAYS ? 'Финиш!' : d < 1 ? 'Скоро старт.' : `День ${d} из ${DAYS}.`}\n${g('Поймал себя на мысли', 'Поймала себя на мысли')}: ${s.log.filter(e => !e.d).length}\n${g('Отговорил себя', 'Отговорила себя')}: ${c('win')}\n${g('Сорвался', 'Сорвалась')}: ${c('slip')}\nА у тебя как?`;
  if (navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Счёт скопирован. Вставь его в чат.'); } catch { toast('Не получилось скопировать.'); }
};
$('again').onclick = () => $('sure').showModal();
const OLD = KEY + '-old';
$('no').onclick = () => $('sure').close();
$('yes').onclick = () => {
  $('name').value = s.name; $(s.g === 'f' ? 'gf' : 'gm').checked = true; $('start').value = iso(new Date());
  $('code0').value = s.room || ''; if (s.room) localStorage.setItem(OLD, JSON.stringify({ pid: s.pid, room: s.room })); clearInterval(es); es = null; rivals = {}; state = '';
  s = null; try { localStorage.removeItem(KEY); } catch {}
  $('sure').close(); render(); scrollTo(0, 0);
};
$('form').onsubmit = ev => {
  ev.preventDefault();
  const name = $('name').value.trim(); if (!name) { $('name').value = ''; $('name').reportValidity(); return; }
  const code = clean($('code0').value);
  if (code && !good(code)) return toast('В коде забега должно быть 10 знаков. Проверь его или оставь поле пустым.');
  s = { name, g: $('gf').checked ? 'f' : 'm', start: $('start').value, log: [] };
  let old = null; try { old = JSON.parse(localStorage.getItem(OLD)); localStorage.removeItem(OLD); } catch {}
  if (old) { s.pid = old.pid; if (DB && old.room !== code) send(old.room, old.pid, 'x').catch(() => {}); }
  if (code && DB) enter(code);
  save(); render(); scrollTo(0, 0); navigator.storage?.persist?.().catch(() => {});
};

$('start').value = iso(new Date());
const ios = /iPhone|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
if (!app && !s && self === top) {
  $('install').hidden = false;
  $('install').textContent = ios
    ? 'Сначала поставь на экран: открой ссылку в Safari, нажми «Поделиться», потом «На экран „Домой“». Начинай уже с иконки, иначе записи останутся в браузере.'
    : 'Поставь на экран: открой ссылку в Chrome, меню с тремя точками, «Добавить на главный экран» или «Установить приложение». Потом начинай с иконки.';
}
{ const c = clean(location.hash); if (good(c)) { $('code0').value = $('code1').value = c; } }
$('race').hidden = $('codebox').hidden = $('priv0').hidden = !DB;
render(); live();
if (!canSave) toast('Браузер не даёт хранить записи. Открой ссылку в обычной вкладке.');
let shown = iso(new Date());
const fresh = () => { if (iso(new Date()) !== shown) { if ($('start').value === shown) $('start').value = iso(new Date()); shown = iso(new Date()); render(); } };
document.addEventListener('visibilitychange', () => { if (document.hidden) return; fresh(); if (s) live(); });
addEventListener('online', () => { if (s) live(); }); setInterval(fresh, 60000);
if ('serviceWorker' in navigator && self === top) navigator.serviceWorker.register('sw.js').catch(() => {});
}
