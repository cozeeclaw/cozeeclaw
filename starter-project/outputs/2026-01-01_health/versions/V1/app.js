// Health: the page's script. One file, top to bottom:
// 1 helpers + drawings   2 state + routing   3 screens   4 adding documents   5 chat   6 viewer + events
// Prototype copy: the same screens as the Health app. Data and replies come from mock.js (all made up); page images come from pageSrc.
(() => {
'use strict';
// Every version, newest first, each with a few words on what it is: Cozeeclaw shows them beside the name in its version menu.
const VERSION_LIST = [
  ['V1', 'V1', 'Original'],
];
const pageSrc = window.pageSrc;
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) });

// ---------------------------------------------------------------- 1 helpers + drawings
const I = {
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z"/>',
  time: '<path d="M7 4v16"/><circle cx="7" cy="7" r="1.6" fill="currentColor"/><circle cx="7" cy="16" r="1.6" fill="currentColor"/><path d="M12 7h8M12 16h6"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  team: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/>',
  pencil: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
  clip: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1M9 11h6M9 15h4"/>',
  look: '<circle cx="11" cy="11" r="6"/><path d="M16 16l4 4"/>',
  scan: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="12" cy="12" r="3.5"/>',
  pin: '<path d="M12 21s-6-5.5-6-10a6 6 0 0 1 12 0c0 4.5-6 10-6 10z"/><circle cx="12" cy="11" r="2"/>',
  eye: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.5"/>',
  chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
  send: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  min: '<path d="M6 12h12"/>',
  tall: '<path d="M8 9l4-4 4 4M8 15l4 4 4-4"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  pill: '<rect x="3" y="9" width="18" height="6" rx="3" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/>',
  trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
};
const ic = (n, size = 18, sw = 1.8) => `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${I[n] || I.doc}</svg>`;
const chip = (icon, cls = '') => `<span class="chip ${cls}">${ic(icon, cls === 'sm' ? 16 : cls === 'lg' ? 22 : 20, 1.9)}</span>`;

const face = (x1, x2, y, c, w = 5) => `<circle cx="${x1}" cy="${y}" r="1.8" fill="${c}"/><circle cx="${x2}" cy="${y}" r="1.8" fill="${c}"/><path d="M${x1 + 1} ${y + 6}q${(x2 - x1 - 2) / 2} ${w - 1.5} ${x2 - x1 - 2} 0" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`;
const ILL = {
  flower: '<path d="M26 50V30" stroke="#5E9E78" stroke-width="3" stroke-linecap="round"/><path d="M26 42c6 0 9-3 10-7-6 0-9 2-10 7z" fill="#A9D4B7"/><g fill="#F28BA4"><circle cx="26" cy="9" r="7"/><circle cx="35" cy="16" r="7"/><circle cx="32" cy="26" r="7"/><circle cx="20" cy="26" r="7"/><circle cx="17" cy="16" r="7"/></g><circle cx="26" cy="18" r="5.5" fill="#FBEDBE"/>',
  heart: '<path d="M26 46S7 34 7 20a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 14-19 26-19 26z" fill="#B9A3EC"/>' + face(19, 33, 22, '#4A3A6E', 6),
  sun: '<g stroke="#F2A93B" stroke-width="3" stroke-linecap="round"><path d="M26 3v6M26 43v6M3 26h6M43 26h6M10 10l4 4M38 38l4 4M10 42l4-4M38 14l4-4"/></g><circle cx="26" cy="26" r="13" fill="#F9C66B"/>' + face(21, 31, 24, '#7A4A12'),
  tooth: '<path d="M14 8c5-3 8 1 12 1s7-4 12-1c7 4 4 14 2 20-2 7-3 16-7 16-3 0-3-9-7-9s-4 9-7 9c-4 0-5-9-7-16-2-6-5-16 2-20z" fill="#FFFFFF"/>' + face(21, 31, 20, '#2B5797') + '<path d="M43 6l1.500 3.500L48 11l-3.500 1.500L43 16l-1.500-3.500L38 11l3.500-1.500z" fill="#8FB6EC"/>',
  leaf: '<path d="M26 50V22" stroke="#5E9E78" stroke-width="3" stroke-linecap="round"/><path d="M26 30C14 30 9 22 8 12c12 0 17 7 18 18z" fill="#A9D4B7"/><path d="M26 24c10 0 15-7 16-17-11 0-15 7-16 17z" fill="#8CC6A2"/>',
  drop: '<path d="M26 5C18 17 12 24 12 33a14 14 0 0 0 28 0c0-9-6-16-14-28z" fill="#8FB6EC"/>' + face(21, 31, 31, '#24477A'),
  star: '<path d="M26 5l6 13 14 2-10 10 2.500 14L26 37l-12.500 7L16 30 6 20l14-2z" fill="#F9C66B"/>' + face(21, 31, 23, '#7A4A12'),
  moon: '<path d="M36 40A19 19 0 0 1 22 6a17 17 0 1 0 14 34z" fill="#B9A3EC"/><path d="M40 8l1.500 3.500L45 13l-3.500 1.500L40 18l-1.500-3.500L35 13l3.500-1.500z" fill="#F9C66B"/>',
  pages: '<rect x="16" y="6" width="26" height="34" rx="5" fill="#FBD5B8" transform="rotate(8 29 23)"/><rect x="10" y="10" width="26" height="34" rx="5" fill="#FFFFFF" stroke="#F9A86B" stroke-width="2"/><path d="M23 34V20M17 26l6-6 6 6" fill="none" stroke="#F2742B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
  logo: '<g fill="#F28BA4"><circle cx="26" cy="12" r="9"/><circle cx="38" cy="21" r="9"/><circle cx="34" cy="35" r="9"/><circle cx="18" cy="35" r="9"/><circle cx="14" cy="21" r="9"/></g><circle cx="26" cy="25" r="7" fill="#FBEDBE"/>',
};
const ill = (n, s = 50) => `<svg aria-hidden="true" width="${s}" height="${s}" viewBox="0 0 52 52">${ILL[n] || ILL.leaf}</svg>`;

function flowerAt(cx, cy, r, d, fill, mid = '#FBEDBE') {
  const pts = [[0, -d], [d * .95, -d * .31], [d * .59, d * .81], [-d * .59, d * .81], [-d * .95, -d * .31]];
  return `<g fill="${fill}">${pts.map(([x, y]) => `<circle cx="${(cx + x).toFixed(1)}" cy="${(cy + y).toFixed(1)}" r="${r}"/>`).join('')}</g><circle cx="${cx}" cy="${cy}" r="${(r * .72).toFixed(1)}" fill="${mid}"/>`;
}
function banner(eyebrow, title, h = 120, eyebrowHtml) {
  const b = h - 6;
  const sun = h < 140 ? '' : `<circle cx="580" cy="78" r="46" fill="#FBD98F" opacity=".55"/><circle cx="580" cy="78" r="31" fill="#F9C66B"/><circle cx="571" cy="74" r="2.3" fill="#7A4A12"/><circle cx="589" cy="74" r="2.3" fill="#7A4A12"/><path d="M572 84q8 7 16 0" fill="none" stroke="#7A4A12" stroke-width="2.3" stroke-linecap="round"/>`;
  return `<div class="banner" style="min-height:${h}px">
<svg class="hills" aria-hidden="true" viewBox="0 0 700 ${h}" preserveAspectRatio="none"><path d="M0 ${h - 26}C120 ${h - 52} 240 ${h - 40} 360 ${h - 30}S580 ${h - 14} 700 ${h - 46}V${h}H0Z" fill="#CFE8D6"/><path d="M0 ${h - 12}C160 ${h - 30} 300 ${h - 18} 440 ${h - 13}S640 ${h - 24} 700 ${h - 18}V${h}H0Z" fill="#A9D4B7"/></svg>
<svg class="art" aria-hidden="true" viewBox="430 0 270 ${h}" preserveAspectRatio="xMaxYMax meet">
<ellipse cx="470" cy="34" rx="30" ry="9" fill="#fff" opacity=".7"/><ellipse cx="492" cy="28" rx="18" ry="8" fill="#fff" opacity=".7"/>${sun}
<path d="M610 ${b}V${b - 26}M640 ${b}V${b - 16}M662 ${b}V${b - 22}M520 ${b}V${b - 12}M488 ${b}V${b - 10}" stroke="#5E9E78" stroke-width="2.6" stroke-linecap="round"/>
${flowerAt(610, b - 34, 7, 9.5, '#F5A3B5')}${flowerAt(640, b - 22, 5, 7, '#B9A3EC', '#fff')}${flowerAt(662, b - 28, 6, 8, '#F9A86B')}${flowerAt(520, b - 16, 4.4, 6, '#8FB6EC', '#fff')}${flowerAt(488, b - 14, 3.8, 5.2, '#F5A3B5')}
</svg><div class="banner-text"><div class="eyebrow">${eyebrowHtml || esc(eyebrow)}</div><h1>${esc(title)}</h1></div></div>`;
}

const KIND = { result: ['flask', 'lav', 'Result'], visit: ['clip', 'mint', 'Visit'], imaging: ['scan', 'peach', 'Imaging'], procedure: ['look', 'butter', 'Procedure'], message: ['mail', 'sky', 'Message'],
  note: ['pencil', 'sky', 'Your note'], vaccine: ['shield', 'pink', 'Vaccine'], medication: ['pill', 'pink', 'Medication'], other: ['doc', 'sand', 'Record'] };
const kindOf = k => KIND[k] || KIND.other;
const STATUS = { normal: ['All clear', 'mint'], watching: ['Watching', 'sky'], 'needs-follow-up': ['Follow up', 'butter'], info: ['', 'lav'] };
const statusOf = s => STATUS[s] || STATUS.info;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const pd = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
function fmt(date, precision = 'day', short = false) {
  const d = pd(date); if (!d) return date ? String(date).slice(0, 4) : 'Undated';
  if (precision === 'year') return String(d.getFullYear());
  if (precision === 'month') return `${MON[d.getMonth()]} ${d.getFullYear()}`;
  return short ? `${MON[d.getMonth()]} ${d.getDate()}` : `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function dueText(due) {
  const d = pd(due); if (!d) return '';
  const days = Math.round((d - pd(S.today)) / 864e5);
  if (days < 0) return `Was due ${MON[d.getMonth()]} ${d.getFullYear()}`;
  if (days === 0) return 'Today'; if (days === 1) return 'Tomorrow';
  if (days < 14) return `In ${days} days`; if (days < 60) return `In ${Math.round(days / 7)} weeks`;
  if (days < 335) return `In ${Math.round(days / 30)} months`;
  return `${MON[d.getMonth()]} ${d.getFullYear()}`;
}
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

// ---------------------------------------------------------------- 2 state + routing
let S = null, lastSig = '', lastChatSig = '';
const F = { tl: 'all', doc: 'all', q: '' };
const drafts = {}, picked = {};                       // per dropped batch: her edits to what was read, and which event is open
const byId = (list, id) => (S[list] || []).find(x => x.id === id);
const route = () => (location.hash.slice(1) || 'home').split('/');
const overdue = f => !f.done && f.kind === 'dated' && f.due && pd(f.due) < pd(S.today);

async function refresh() {
  try { S = await (await fetch('/api/state')).json(); } catch (e) { setTimeout(refresh, 3000); return; }
  render();
  const busy = S.chat.state === 'working' || S.inbox.some(i => i.status === 'reading' || i.status === 'uploading');
  clearTimeout(refresh.t); refresh.t = setTimeout(refresh, busy ? 1200 : 5000);
}
function render(force) {
  if (!S) return;
  const r = route();
  const sig = JSON.stringify([r, S.insights, S.profile, S.ahead, aheadEdit, S.documents, S.events, S.followups, S.topics, S.doctors, S.inbox, S.today, F.tl, F.doc, picked]);
  if (force || sig !== lastSig) { lastSig = sig; renderSide(r); renderMain(r); }
  renderChat();
}
function renderSide(r) {
  const on = n => (r[0] === n || (n === 'topics' && r[0] === 'topic')) ? ' on' : '';
  const ready = S.inbox.filter(i => i.status === 'ready').length;
  $('#side').innerHTML = `<div class="brand">${ill('logo', 30)}Health</div>
<a class="addbtn" href="#add">${ic('plus', 18, 2.2)}Add documents${ready ? ` · ${ready}` : ''}</a>
<a class="nav${on('home')}" href="#home">${ic('home')}Home</a>
<a class="nav${on('timeline')}" href="#timeline">${ic('time')}Timeline</a>
<a class="nav${on('ahead')}" href="#ahead">${ic('shield')}Staying ahead</a>
<a class="nav${on('topics')}" href="#topics">${ic('grid')}Topics</a>
<a class="nav${on('documents')}" href="#documents">${ic('doc')}Documents</a>
<a class="nav${on('care')}" href="#care">${ic('team')}Care team</a>`;
}
function renderMain(r) {
  const screens = { home, ahead, timeline, topics, topic, documents, care, add };
  const main = $('#main'), top = main.scrollTop, same = main.dataset.route === r.join('/');
  main.innerHTML = '<div class="col">' + (screens[r[0]] || home)(r) + '</div>';
  main.dataset.route = r.join('/');
  main.scrollTop = same ? top : 0;
}

// ---------------------------------------------------------------- 3 screens
const sect = (title, inner) => `<section><h2>${esc(title)}</h2>${inner}</section>`;
const dropTile = () => `<button class="tile droptile" data-act="pick">${ill('pages', 42)}<span><strong>Drop anything here</strong><span class="meta muted">PDFs, screenshots, photos</span></span></button>`;
const dropZone = () => `<button class="dropzone" data-act="pick">${ill('pages', 64)}<strong>Drop anything here</strong><span class="muted">PDFs, screenshots, photos of paper. Or click to choose files.</span></button>`;

function topicTile(t) {
  const evs = S.events.filter(e => e.topic === t.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const st = evs[0] ? statusOf(evs[0].status)[0] : '';
  return `<a class="topic h-${t.hue}" href="#topic/${t.id}">${ill(t.art)}<span><strong>${esc(t.name)}</strong><span class="meta">${plural(evs.length, 'event')}${st ? ' · ' + st.toLowerCase() : ''}</span></span></a>`;
}
function followTile(f) {
  const t = byId('topics', f.topic), hue = t ? t.hue : 'lav', late = overdue(f);
  return `<div class="tile h-${hue}">${chip('cal')}
<button class="check" data-act="done" data-id="${f.id}" aria-label="Mark done: ${esc(f.title)}"><i></i></button>
<a href="${t ? '#topic/' + t.id : '#home'}" style="color:inherit"><strong>${esc(f.title)}</strong><span class="meta">${esc([dueText(f.due), t && t.name].filter(Boolean).join(' · '))}</span></a></div>`;
}
function home() {
  const now = pd(S.today) || new Date();
  const out = [banner(DAYS[now.getDay()], `${MONTHS[now.getMonth()]} ${now.getDate()}`, 150)];
  if (!S.events.length && !S.inbox.length) {
    out.push(`<section>${dropZone()}</section>`, `<div class="empty"><strong>Nothing here yet</strong><span>Drop in a result, a doctor's message or a whole stack of records. I'll read them and show you what I found before anything is filed.</span></div>`);
    return out.join('');
  }
  const notices = [];
  for (const i of S.inbox) {
    if (i.status === 'reading' || i.status === 'uploading') notices.push(`<div class="notice h-sky"><span class="spin"></span><span class="txt"><span class="label">Just dropped in</span><strong>Reading ${plural(i.files.length || 1, 'file')}…</strong></span><a class="btn white" href="#add">See</a></div>`);
    else if (i.status === 'ready') notices.push(`<div class="notice h-peach">${chip('look', 'lg')}<span class="txt"><span class="label">Ready to check</span><strong>${plural((i.proposal.events || []).length, 'event')} found in what you dropped</strong></span><a class="btn white" href="#add">Review</a></div>`);
    else if (i.status === 'error') notices.push(`<div class="notice h-butter">${chip('doc', 'lg')}<span class="txt"><span class="label">Couldn't read it</span><strong>${esc(i.error || 'Something went wrong')}</strong></span><a class="btn white" href="#add">Open</a></div>`);
  }
  for (const f of S.followups.filter(overdue)) {
    const t = byId('topics', f.topic);
    notices.push(`<div class="notice h-butter">${chip('cal', 'lg')}<span class="txt"><span class="label">${esc(dueText(f.due))}, nothing filed since</span><strong>${esc(f.title)}</strong></span><a class="btn white" href="${t ? '#topic/' + t.id : '#home'}">Open</a></div>`);
  }
  const catchUp = aheadItems().filter(x => !x.hidden && x.state === 'over');
  if (catchUp.length) notices.push(`<div class="notice h-mint">${chip('shield', 'lg')}<span class="txt"><span class="label">Staying ahead</span><strong>${plural(catchUp.length, 'routine thing')} overdue</strong></span><a class="btn white" href="#ahead">See</a></div>`);
  if (notices.length) out.push(sect('Noticed for you', `<div class="grid g300">${notices.join('')}</div>`));
  const N = S.insights || { items: [] }, KIND = { trend: ['time', 'sky', 'Over time'], pattern: ['scan', 'lav', 'Pattern'], gap: ['look', 'butter', 'Missing piece'], ask: ['chat', 'peach', 'Worth asking'], good: ['check', 'mint', 'Good news'] };
  if (N.items.length || N.state === 'working') {
    const cards = N.items.map(n => { const [icon, hue, label] = KIND[n.kind] || KIND.pattern, t = byId('topics', n.topic), e = byId('events', n.events[0]);
      return `<a class="insight h-${hue}" href="${t ? '#topic/' + t.id : '#timeline'}">${chip(icon, 'lg')}<span class="txt"><span class="label">${label}${t ? ' · ' + esc(t.name) : ''}</span><strong>${esc(n.title)}</strong><span class="plain">${esc(n.text)}</span><span class="src">From ${n.events.length > 1 ? plural(n.events.length, 'event') + ' in your record' : esc(e ? e.title : 'your record')}</span></span></a>`; }).join('');
    out.push(`<section><h2 class="h2row">Worth knowing<button class="iconbtn sm" data-act="insights" aria-label="Look again" title="Look again">${N.state === 'working' ? '<span class="spin"></span>' : ic('scan', 16, 2)}</button></h2>${cards ? `<div class="grid g340">${cards}</div>` : '<p class="muted">Looking across your records…</p>'}<p class="fine">These connect what your documents and doctors say. They are not medical advice.</p></section>`);
  }
  const open = S.followups.filter(f => !f.done && f.due && !overdue(f)).sort((a, b) => (a.due > b.due ? 1 : -1)).slice(0, 5);
  out.push(sect('Follow-ups', `<div class="grid g200">${open.map(followTile).join('')}${dropTile()}</div>`));
  if (S.topics.length) out.push(sect('Your topics', `<div class="grid g170">${S.topics.map(topicTile).join('')}</div>`));
  return out.join('');
}

function eventOpen(e) { return e.documents && e.documents.length ? `data-act="open-doc" data-id="${e.documents[0]}"` : (e.topic ? `data-act="go" data-to="#topic/${e.topic}"` : ''); }
function timeline() {
  const groups = { all: null, results: ['result', 'imaging', 'procedure'], visits: ['visit', 'vaccine', 'medication'], messages: ['message'], notes: ['note'] };
  const names = { all: 'Everything', results: 'Results', visits: 'Visits', messages: 'Messages', notes: 'Your notes' };
  const evs = S.events.filter(e => !groups[F.tl] || groups[F.tl].includes(e.kind)).sort((a, b) => (a.date < b.date ? 1 : -1));
  let year = '', rows = '';
  evs.forEach((e, i) => {
    const [icon, hue, label] = kindOf(e.kind), y = (e.date || '').slice(0, 4) || 'Undated', dr = byId('doctors', e.doctor), st = statusOf(e.status);
    if (y !== year) { year = y; rows += `<div class="tl-year">${y}</div>`; }
    rows += `<div class="tl-row h-${hue}"><div class="tl-date">${esc(fmt(e.date, e.date_precision === 'day' ? 'day' : e.date_precision, true))}</div>
<div class="tl-rail"><b></b>${i < evs.length - 1 ? '<i></i>' : ''}</div>
<button class="tl-card" ${eventOpen(e)}>${chip(icon, 'lg')}<span class="txt"><span class="label">${esc([label, dr && dr.name, e.mentioned && 'mentioned in a later report'].filter(Boolean).join(' · '))}</span><strong>${esc(e.title)}</strong><span class="plain">${esc(e.plain)}</span></span>${st[0] ? `<span class="pill">${st[0]}</span>` : ''}</button></div>`;
  });
  return banner('Everything that has happened', 'Timeline') +
    `<div class="chips">${Object.keys(names).map(k => `<button class="fchip${F.tl === k ? ' on' : ''}" data-act="filter-tl" data-id="${k}">${names[k]}</button>`).join('')}</div>` +
    (evs.length ? `<div class="tl">${rows}</div>` : `<div class="empty"><strong>Nothing here yet</strong><span>Events appear as you add documents.</span></div>`);
}

// Staying ahead: routine care. The guideline list comes from the helper (general guidelines, labelled as such on the page);
// what she last did comes from her record (matched by Claude) or from her own "I did this"; her doctors' dates always win.
let aheadEdit = '';
const addMonths = (d, n) => { const x = new Date(d.getFullYear(), d.getMonth() + n, 1); x.setDate(Math.min(d.getDate(), new Date(x.getFullYear(), x.getMonth() + 1, 0).getDate())); return x; };
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function aheadItems() {
  const A = S.ahead || {}, P = S.profile || {}, today = pd(S.today), born = pd(P.born);
  const age = born ? (today - born) / 31557600000 : 30;
  return (S.guide || []).map(g => {
    const m = (A.match || {})[g.key] || {}, man = (A.manual || {})[g.key] || {};
    const mine = man.last && (!m.last || man.last > m.last), last = mine ? man.last : (m.last || '');
    const x = { g, m, last, mine, hidden: !!man.hide, due: '', byDoctor: false, state: 'ok' };
    const steps = g.every || [], step = steps.filter(st => age >= st[0]).pop();
    const docDue = m.doctor_due && (!last || m.doctor_due > last) ? m.doctor_due : '';
    if (g.to && age > g.to) x.hidden = true;
    if (steps.length && !step) { x.state = 'later'; x.startAge = steps[0][0]; if (born) x.due = iso(new Date(born.getFullYear() + steps[0][0], born.getMonth(), born.getDate())); }
    else if (g.kind === 'ask') x.state = last ? 'done' : 'ask';
    else if (g.kind === 'once') x.state = last ? 'done' : 'none';
    else if (g.kind === 'flu') {
      const y = today.getMonth() >= 7 ? today.getFullYear() : today.getFullYear() - 1;      // the flu season that started last August
      if (last && last >= `${y}-08-01`) x.due = `${y + 1}-09-15`; else x.due = `${y}-09-15`;
    }
    else if (docDue) { x.due = docDue; x.byDoctor = true; }
    else if (last) x.due = iso(addMonths(pd(last), step[1]));
    else x.state = 'none';
    if (x.due && x.state === 'ok') { const days = (pd(x.due) - today) / 864e5; x.state = days < 0 ? 'over' : days <= 92 ? 'soon' : 'ok'; }
    return x;
  });
}
function ahead() {
  const A = S.ahead || {}, P = S.profile || {}, today = pd(S.today), all = aheadItems(), items = all.filter(x => !x.hidden), hidden = all.filter(x => x.hidden && !(x.g.to && pd(P.born) && (today - pd(P.born)) / 31557600000 > x.g.to));
  const out = [banner('Routine care, before anything is wrong', 'Staying ahead')];
  out.push(`<div class="about"><label><span>Birthday</span><input type="date" data-p="born" value="${esc(P.born || '')}"></label><label><span>Where you live now</span><input type="text" data-p="city" placeholder="City" value="${esc(P.city || '')}"></label><span class="fine" style="margin:0">${P.born ? '' : 'Add your birthday so the right items show. '}${P.city ? '' : 'Add your city and I can tell which doctors you still need there.'}</span>${A.state === 'working' ? '<span class="spin"></span>' : ''}</div>`);

  // new in town: kinds of doctor the open items need, with nobody on file in her city
  const city = (P.city || '').split(',')[0].trim().toLowerCase(), WHO = { primary: 'a primary care doctor', gyn: 'a gynecologist', dentist: 'a dentist', eye: 'an eye doctor' };
  if (city) {
    const here = k => ((A.who || {})[k] || []).map(id => byId('doctors', id)).filter(d => d && (d.city || '').split(',')[0].trim().toLowerCase() === city);
    const cards = Object.keys(WHO).map(k => {
      const needs = items.filter(x => x.g.who === k && x.state !== 'later' && x.state !== 'done');
      if (!needs.length || here(k).length || (k === 'gyn' && here('primary').length)) return '';
      const old = ((A.who || {})[k] || []).map(id => byId('doctors', id)).filter(Boolean)[0];
      return `<div class="notice h-sky">${chip('pin', 'lg')}<span class="txt"><span class="label">${old ? `Your last one, ${esc(old.name)}, is in ${esc(old.city || 'another city')}` : 'None on file yet'}</span><strong>Find ${WHO[k]} in ${esc(P.city.split(',')[0].trim())}</strong><span class="meta">For: ${esc(needs.map(x => x.g.name.toLowerCase()).join(', '))}</span></span></div>`;
    }).filter(Boolean);
    if (cards.length) out.push(sect(`New in ${P.city.split(',')[0].trim()}`, `<div class="grid g300">${cards.join('')}</div>`));
  }

  // the next 12 months: her dated follow-ups plus what the routine list makes due
  const end = iso(addMonths(today, 12)), used = new Set(items.map(x => x.byDoctor && x.m.followup).filter(Boolean)), plan = [];
  for (const f of S.followups) if (!f.done && f.kind === 'dated' && f.due && f.due <= end && !used.has(f.id)) plan.push({ due: f.due, name: f.title, hue: 'lav', href: f.topic ? '#topic/' + f.topic : '#home' });
  for (const x of items) if (x.due && x.due <= end && x.state !== 'later' && x.state !== 'done') plan.push({ due: x.due, name: x.g.name, hue: 'mint', href: '#ahead' });
  if (plan.length) {
    const cols = {};
    for (const p of plan.sort((a, b) => (a.due > b.due ? 1 : -1))) { const late = !p.due || p.due < S.today, k = late ? 'now' : p.due.slice(0, 7); (cols[k] = cols[k] || { late, due: p.due, list: [] }).list.push(p); }
    out.push(sect('Your next 12 months', `<div class="year">${Object.keys(cols).sort((a, b) => (a === 'now' ? -1 : b === 'now' ? 1 : a > b ? 1 : -1)).map(k => { const c = cols[k], d = pd(c.due);
      return `<div class="month${c.late ? ' late' : ''}"><span class="label">${c.late ? 'Catch up' : d.getFullYear() === today.getFullYear() ? MONTHS[d.getMonth()] : MON[d.getMonth()] + ' ' + d.getFullYear()}</span>${c.list.map(p => `<a class="h-${p.hue}" href="${p.href}"><b></b>${esc(p.name)}</a>`).join('')}</div>`; }).join('')}</div>`));
  }

  // the routine list
  const LOOK = { over: ['butter', 'Overdue'], none: ['peach', 'Nothing on file'], soon: ['sky', 'Coming up'], ok: ['mint', 'On track'], done: ['mint', 'Done'], ask: ['lav', 'Worth asking'], later: ['sand', 'Later'] };
  const row = x => {
    const [hue, tag] = LOOK[x.state], g = x.g, e = byId('events', (x.m.events || [])[0]);
    const lastLine = x.last ? `Last: ${fmt(x.last, 'month')}${x.mine ? ' · you told me' : e ? ' · ' + esc(e.title) : ''}` : x.state === 'later' ? '' : 'Nothing in your records yet';
    const next = x.state === 'later' ? `Starts at ${x.startAge}${x.due ? ' · ' + fmt(x.due, 'month') : ''}` : x.due ? (x.state === 'over' ? `Was due ${fmt(x.due, 'month')}` : `Next: ${fmt(x.due, 'month')}`) : '';
    const edit = aheadEdit === g.key ? `<span class="did"><input type="date" id="didwhen" max="${S.today}" value="${S.today}"><button class="btn teal sm" data-act="ahead-save" data-id="${g.key}">Save</button><button class="btn sand sm" data-act="ahead-edit" data-id="">Cancel</button></span>`
      : `<span class="did">${x.state === 'later' ? '' : `<button class="btn white sm" data-act="ahead-edit" data-id="${g.key}">${ic('check', 14, 2.4)}I did this</button>`}<button class="btn ghost sm" data-act="ahead-hide" data-id="${g.key}">Not for me</button></span>`;
    return `<div class="routine h-${hue}">${chip(g.icon, 'lg')}<span class="txt"><span class="label">${[tag, next].filter(Boolean).join(' · ')}</span><strong>${esc(g.name)}</strong>${lastLine ? `<span class="plain">${lastLine}</span>` : ''}${x.byDoctor && x.m.doctor_says ? `<span class="doc-says">${ic('team', 14, 2)}Your doctor: ${esc(x.m.doctor_says)}</span>` : ''}<span class="rule">General guideline (${esc(g.source)}): ${esc(g.rule)}</span></span>${edit}</div>`;
  };
  const group = (title, states) => { const list = items.filter(x => states.includes(x.state)).sort((a, b) => states.indexOf(a.state) - states.indexOf(b.state)); return list.length ? sect(title, `<div class="routines">${list.map(row).join('')}</div>`) : ''; };
  out.push(group('Needs attention', ['over', 'none', 'soon']), group('On track', ['ok', 'done']), group('Worth asking your doctor about', ['ask']), group('Later', ['later']));
  out.push(`<p class="fine">These are general guidelines for adults in the US, shown so nothing routine slips. They are not advice for you personally: your own doctors' instructions come first, so confirm the timing with them.${hidden.length ? ` Hidden: ${hidden.map(x => `<button class="link" data-act="ahead-show" data-id="${x.g.key}">${esc(x.g.name)}</button>`).join(', ')}.` : ''}</p>`);
  return out.join('');
}

function topics() {
  return banner('One for each area of your health', 'Topics') + (S.topics.length ? `<div class="grid g170">${S.topics.map(topicTile).join('')}</div>` : `<div class="empty"><strong>No topics yet</strong><span>They are created as you add documents.</span></div>`);
}
function topic(r) {
  const t = byId('topics', r[1]); if (!t) return topics();
  const evs = S.events.filter(e => e.topic === t.id).sort((a, b) => (a.date < b.date ? 1 : -1));
  const fus = S.followups.filter(f => f.topic === t.id);
  const dated = fus.filter(f => !f.done && f.kind === 'dated').sort((a, b) => ((a.due || '9') > (b.due || '9') ? 1 : -1));
  let year = '', rows = '';
  evs.forEach((e, i) => {
    const [icon, , label] = kindOf(e.kind), st = statusOf(e.status), dr = byId('doctors', e.doctor), y = (e.date || '').slice(0, 4) || 'Undated';
    const pages = (e.documents || []).reduce((n, id) => n + ((byId('documents', id) || {}).pages || []).length, 0);
    if (y !== year) { year = y; rows += `<div class="tl-year">${y}</div>`; }
    rows += `<div class="tl-row h-${st[1]}"><div class="tl-date">${esc(fmt(e.date, e.date_precision === 'day' ? 'day' : e.date_precision, true))}</div>
<div class="tl-rail"><b></b>${i < evs.length - 1 ? '<i></i>' : ''}</div>
<button class="tl-card" ${eventOpen(e)}>${chip(icon, 'lg')}<span class="txt"><span class="label">${esc([label, dr && dr.name].filter(Boolean).join(' · '))}</span><strong>${esc(e.title)}</strong><span class="plain">${esc(e.plain)}</span>${e.doctor_words ? `<span class="said">"${esc(e.doctor_words)}"</span>` : ''}<span class="src">${e.mentioned ? 'Mentioned in a later report' : pages ? plural(pages, 'page') + ' · open' : 'No document'}</span></span>${st[0] ? `<span class="pill">${st[0]}</span>` : ''}</button></div>`;
  });
  const row = (f, icon) => `<div class="keep-row"><span class="chip h-sand" style="background:var(--sand)">${ic(icon, 20, 1.9)}</span><span class="txt"><span class="label" style="color:${overdue(f) ? 'var(--fg)' : 'var(--muted)'}">${esc(f.kind === 'conditional' ? 'Only if something changes' : f.due ? fmt(f.due, 'month') + ' · ' + dueText(f.due) : 'Someday')}</span><strong>${esc(f.title)}</strong>${f.detail ? `<span class="plain">${esc(f.detail)}</span>` : ''}</span><button class="iconbtn" data-act="done" data-id="${f.id}" aria-label="Mark done" title="Mark done">${ic('check', 18, 2)}</button></div>`;
  const keep = fus.filter(f => !f.done && f.kind !== 'dated');
  const box = (title, list, icon) => list.length ? sect(title, `<div class="keep">${list.map(f => row(f, icon(f))).join('')}</div>`) : '';
  const ahead = box('To do', dated, () => 'cal') + box('Keep in mind', keep, f => f.kind === 'conditional' ? 'eye' : 'pin');
  return banner('', t.name, 120, `<a class="crumb" href="#topics">${ic('back', 14, 2.4)}Topics</a>`) +
    `<div class="topic-head">${ill(t.art, 64)}<p class="lead">${esc(t.summary || 'No summary yet.')}</p></div>` +
    (ahead ? `<div class="ahead">${ahead}</div>` : '') +
    sect('The story so far', evs.length ? `<div class="tl">${rows}</div>` : '<p class="muted">Nothing filed here yet.</p>');
}

function docCards() {
  const kinds = { all: null, reports: ['result', 'imaging', 'procedure'], messages: ['message'], other: ['visit', 'vaccine', 'medication', 'other', 'note'] };
  const q = F.q.trim().toLowerCase();
  const docs = S.documents.filter(d => {
    if (kinds[F.doc] && !kinds[F.doc].includes(d.kind)) return false;
    if (!q) return true;
    const e = byId('events', d.event) || {}, dr = byId('doctors', d.doctor) || {}, t = byId('topics', d.topic) || {};
    return [d.title, e.plain, e.doctor_words, dr.name, dr.clinic, t.name, d.date].join(' ').toLowerCase().includes(q);
  }).sort((a, b) => (a.date < b.date ? 1 : -1));
  if (!docs.length) return `<div class="empty"><strong>${S.documents.length ? 'Nothing matches' : 'No documents yet'}</strong><span>${S.documents.length ? 'Try a different word.' : 'Your originals are kept here, exactly as you add them.'}</span></div>`;
  let out = '', year = null, open = false;
  for (const d of docs) {
    const y = (d.date || '').slice(0, 4) || 'Undated';
    if (y !== year) { out += (open ? '</div></section>' : '') + `<section><h2>${y}</h2><div class="grid g190">`; year = y; open = true; }
    const [, hue, label] = kindOf(d.kind), dr = byId('doctors', d.doctor);
    out += `<button class="doc h-${hue}" data-act="open-doc" data-id="${d.id}"><span class="thumb">${d.pages[0] ? `<img loading="lazy" alt="" src="${pageSrc(d.id, d.pages[0])}">` : ''}</span>
<span class="txt"><span class="label">${label} · ${plural(d.pages.length, 'page')}</span><strong>${esc(d.title)}</strong><span class="small muted">${esc([fmt(d.date, 'day', true), dr && dr.name].filter(Boolean).join(' · '))}</span></span></button>`;
  }
  return out + '</div></section>';
}
function documents() {
  const names = { all: `All ${S.documents.length}`, reports: 'Results', messages: 'Messages', other: 'Other' };
  return banner('Your originals, exactly as you added them', 'Documents') +
    `<div class="toolbar"><label class="search">${ic('search', 18, 2)}<input id="docq" type="text" aria-label="Search documents" placeholder="Search by doctor, test or word" value="${esc(F.q)}"></label>
<div class="chips">${Object.keys(names).map(k => `<button class="fchip${F.doc === k ? ' on' : ''}" data-act="filter-doc" data-id="${k}">${names[k]}</button>`).join('')}</div></div>
<div id="docgrid" style="display:flex;flex-direction:column;gap:26px">${docCards()}</div>`;
}

function care() {
  if (!S.doctors.length) return banner('Everyone who has looked after you, by where you lived', 'Care team') + `<div class="empty"><strong>No doctors yet</strong><span>They are picked up from your documents.</span></div>`;
  const cities = {};
  for (const d of S.doctors) {
    const evs = S.events.filter(e => e.doctor === d.id), dates = evs.map(e => e.date).filter(Boolean).sort();
    const c = cities[d.city || ''] = cities[d.city || ''] || { name: d.city || 'City not noted', drs: [], first: '9', last: '' };
    c.drs.push({ d, last: dates[dates.length - 1] || '', docs: S.documents.filter(x => x.doctor === d.id).length });
    if (dates.length) { c.first = dates[0] < c.first ? dates[0] : c.first; c.last = dates[dates.length - 1] > c.last ? dates[dates.length - 1] : c.last; }
  }
  const list = Object.values(cities).sort((a, b) => (a.last < b.last ? 1 : -1));
  const hues = ['mint', 'sky', 'lav', 'peach', 'pink', 'butter'];
  return banner('Everyone who has looked after you, by where you lived', 'Care team') + list.map((c, ci) => {
    const now = ci === 0, y1 = c.first.slice(0, 4), y2 = c.last.slice(0, 4);
    const when = !c.last ? '' : now ? `Most recent · since ${y1}` : (y1 === y2 ? y1 : `${y1} to ${y2}`);
    return `<section><div class="city-head"><span class="chip sm ${now ? 'h-pink' : 'h-sand'}" style="background:var(--chip);color:var(--fg)">${ic('pin', 16, 1.9)}</span><h2>${esc(c.name)}</h2><span class="when${now ? ' now' : ''}">${when}</span></div>
<div class="grid g280">${c.drs.sort((a, b) => (a.last < b.last ? 1 : -1)).map((x, i) => {
      const ini = x.d.name.replace(/^dr\.?\s*/i, '').replace(/,?\s*(md|do|np|pa|dds)\.?$/i, '').split(/\s+/).filter(Boolean).map(w => w[0]).slice(0, 2).join('').toUpperCase();
      return `<div class="dr h-${now ? hues[i % hues.length] : 'sand'}"><span class="ini">${esc(ini)}</span><span class="txt"><span class="label">${esc(x.d.role || 'Doctor')}</span><strong>${esc(x.d.name)}</strong>${x.d.clinic ? `<span class="small" style="color:var(--ink2)">${esc(x.d.clinic)}</span>` : ''}<span class="small muted">${esc([x.last && 'Last seen ' + fmt(x.last, 'month'), x.docs && plural(x.docs, 'document')].filter(Boolean).join(' · '))}</span></span></div>`;
    }).join('')}</div></section>`;
  }).join('');
}

// ---------------------------------------------------------------- 4 adding documents
function add() {
  const out = [banner('PDFs, screenshots, photos or pasted text', 'Add documents')];
  if (!S.inbox.length) {
    out.push(`<section>${dropZone()}</section>`, `<div class="paste"><h2>Or paste text</h2><textarea id="pastebox" placeholder="Paste a message from your doctor or a result from a patient portal"></textarea><button class="btn teal" style="align-self:flex-start" data-act="paste">Read this</button></div>`);
    return out.join('');
  }
  for (const item of S.inbox) out.push(inboxItem(item));
  out.push(`<section>${dropTile()}</section>`);
  return out.join('');
}
function inboxItem(item) {
  const names = item.files.map(f => f.name).join(', ') || 'pasted text';
  if (item.status === 'reading' || item.status === 'uploading') return `<div class="notice h-sky reading"><span class="spin"></span><span class="txt"><span class="label">${esc(names)}</span><strong>Reading… this usually takes a minute or two</strong><span class="small" style="color:var(--sub)">You can keep using the app. Nothing is filed until you confirm it.</span></span></div>`;
  if (item.status === 'error') return `<div class="notice h-butter">${chip('doc', 'lg')}<span class="txt"><span class="label">${esc(names)}</span><strong>${esc(item.error || 'Something went wrong')}</strong></span><button class="btn white" data-act="retry" data-id="${item.id}">Try again</button><button class="btn white" data-act="discard" data-id="${item.id}">Remove</button></div>`;
  const d = drafts[item.id] = drafts[item.id] || JSON.parse(JSON.stringify(item.proposal));
  const evs = d.events, n = evs.filter(e => e.keep).length, cur = Math.min(picked[item.id] || 0, Math.max(evs.length - 1, 0));
  const list = evs.map((e, i) => {
    const [icon, hue] = kindOf(e.kind);
    return `<button class="grp h-${hue}${i === cur ? ' on' : ''}${e.keep ? '' : ' off'}" data-act="pick-ev" data-id="${item.id}" data-i="${i}">${chip(icon)}<span class="txt"><strong>${esc(e.title)}</strong><span class="small" style="color:var(--sub)">${esc(fmt(e.date, e.date_precision))} · ${plural((e.pages || []).length, 'page')}</span></span><span class="pill">${!e.keep ? 'Skipped' : e.unsure ? '1 question' : 'Ready'}</span></button>`;
  }).join('');
  const mentions = (d.mentions || []).map((m, i) => `<div class="tile h-peach" style="min-height:0"><span class="label">Also spotted</span><span>${esc(m.title)}${m.date ? ' (' + esc(String(m.date).slice(0, 4)) + ')' : ''} is mentioned but isn't in your records. ${esc(m.plain || '')}</span>
<span style="display:flex;gap:8px"><button class="btn white" data-act="mention" data-id="${item.id}" data-i="${i}">${m.keep ? ic('check', 16, 2.2) + 'Will be added' : 'Add it to my timeline'}</button></span></div>`).join('');
  const e = evs[cur];
  let detail = '<div class="card"><p class="muted">Nothing was found in this file.</p></div>';
  if (e) {
    const [icon, hue, label] = kindOf(e.kind), b = `data-b="${item.id}" data-i="${cur}"`;
    const fus = (d.followups || []).filter(f => f.event === cur);
    detail = `<div class="card h-${hue}"><div style="display:flex;align-items:center;gap:12px">${chip(icon)}<span style="flex:1;min-width:0"><span class="label">Here's what I read · ${label}</span><input class="plain-edit" style="min-height:0;font-size:18px;font-weight:700;padding:4px 8px;margin-left:-8px;background:transparent" data-f="title" ${b} value="${esc(e.title)}" aria-label="Title"></span></div>
${e.unsure ? `<div class="quotebox h-butter"><span class="label">One thing I'm not sure about</span><br>${esc(e.unsure)}</div>` : ''}
${e.doctor_words ? `<div class="quotebox">"${esc(e.doctor_words)}"${e.doctor ? ` <span class="label">${esc(e.doctor)}</span>` : ''}</div>` : ''}
<textarea class="plain-edit" data-f="plain" ${b} aria-label="In plain words">${esc(e.plain)}</textarea>
<div><label class="field"><span>Date</span><input type="date" data-f="date" ${b} value="${esc(e.date)}"></label>
<label class="field"><span>From</span><input data-f="doctor" ${b} value="${esc(e.doctor)}" placeholder="Doctor"></label>
<label class="field"><span>Goes into</span><input data-f="topic" ${b} value="${esc(e.topic)}" placeholder="Topic"></label>
${fus.map(f => `<div class="field"><span>Follow-up</span><span style="color:var(--ink);font-weight:600;text-align:right;flex:1">${esc(f.title)}${f.due ? ' · ' + esc(fmt(f.due, 'month')) : ''}</span></div>`).join('')}</div>
<div class="thumbs">${(e.pages || []).map((p, pi) => `<button data-act="open-inbox" data-id="${item.id}" data-i="${cur}" data-p="${pi}" aria-label="Open page ${pi + 1}"><img alt="" src="${pageSrc(item.id, p)}"></button>`).join('')}</div>
<div style="display:flex;flex-wrap:wrap;gap:10px"><button class="btn sand big" data-act="keep" data-id="${item.id}" data-i="${cur}">${e.keep ? "Don't file this one" : 'Include this one'}</button>
<button class="btn teal big" style="flex:1 1 160px" data-act="file" data-id="${item.id}" ${n ? '' : 'disabled'}>File ${n === evs.length ? (n === 1 ? 'it' : `all ${n}`) : `the ${n} ready`}</button></div></div>`;
  }
  return `<section><div style="display:flex;align-items:center;gap:12px"><h2 style="flex:1">${plural(evs.length, 'event')} found in ${esc(names)}</h2><button class="btn sand" data-act="discard" data-id="${item.id}">${ic('trash', 16)}Remove</button></div>
<div class="review"><div class="list">${list}${mentions}</div>${detail}</div></section>`;
}
async function uploadFiles(files) {
  files = [...files].filter(f => f && f.size);
  if (!files.length) return;
  const batch = 'b' + Math.random().toString(36).slice(2, 10);
  location.hash = '#add';
  for (const f of files) await fetch(`/api/upload?batch=${batch}&name=${encodeURIComponent(f.name)}`, { method: 'POST', body: f });
  await post(`/api/inbox/${batch}/read`);
  refresh();
}

// ---------------------------------------------------------------- 5 chat
const C = { open: localStorage.getItem('chatOpen') === '1' || location.search.includes('chat'), tall: location.search.includes('tall'), draft: '' };
function chatText(text) {
  const ids = [];
  const clean = text.replace(/\s*\[\[e:([a-z0-9]+)\]\]/gi, (_, id) => { if (!ids.includes(id)) ids.push(id); return ''; });
  const cites = ids.map(id => byId('events', id)).filter(Boolean).map(e => `<button class="cite h-${kindOf(e.kind)[1]}" data-act="cite" data-id="${e.id}">${esc(e.title)} · ${esc(fmt(e.date, 'month'))}</button>`).join('');
  return `<div class="msg claude">${esc(clean.trim())}</div>${cites ? `<div class="cites">${cites}</div>` : ''}`;
}
function renderChat() {
  const sig = JSON.stringify([C.open, C.tall, S.chat, S.events.length]);
  if (sig === lastChatSig) return; lastChatSig = sig;
  const el = $('#chat');
  if (!C.open) { el.innerHTML = `<button class="chat-pill" data-act="chat-open">${ill('leaf', 26)}Ask anything</button>`; return; }
  const ta = $('.chat-in textarea'), had = ta && document.activeElement === ta, box = $('.chat-msgs'), atEnd = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 60;
  if (ta) C.draft = ta.value;
  const msgs = S.chat.msgs.map(m => m.role === 'user' ? `<div class="msg user">${esc(m.text)}</div>` : chatText(m.text)).join('');
  const working = S.chat.state === 'working' ? (S.chat.partial ? chatText(S.chat.partial) : `<div class="msg claude"><span class="dots"><i></i><i></i><i></i></span></div>`) : '';
  const hello = S.chat.msgs.length ? '' : `<div class="chat-hint">Ask about anything in your records, or tell me something to remember.</div><div class="chat-sugg">${(S.events.length ? ['What should I follow up on?', 'Summarise my last year', 'I want to note a symptom'] : ['What can you do?']).map(q => `<button data-act="sugg">${q}</button>`).join('')}</div>`;
  el.innerHTML = `<aside class="chat-card${C.tall ? ' tall' : ''}" aria-label="Chat"><div class="chat-grip" title="Drag to resize"></div>
<div class="chat-head">${ill('leaf', 26)}<strong>Ask anything</strong>
${S.chat.msgs.length ? `<button class="iconbtn" data-act="chat-clear" aria-label="Start a new chat" title="Start a new chat">${ic('trash', 18)}</button>` : ''}
<button class="iconbtn" data-act="chat-tall" aria-label="${C.tall ? 'Make chat smaller' : 'Make chat full height'}" title="${C.tall ? 'Smaller' : 'Full height'}">${ic('tall', 18, 2)}</button>
<button class="iconbtn" data-act="chat-close" aria-label="Minimise chat" title="Minimise">${ic('min', 18, 2.2)}</button></div>
<div class="chat-msgs">${hello}${msgs}${working}</div>
<div class="chat-in"><textarea rows="1" writingsuggestions="false" aria-label="Ask about your health" placeholder="Ask about your health…"></textarea><button class="send" data-act="send" aria-label="Send">${ic('send', 18, 2.2)}</button></div></aside>`;
  const nta = $('.chat-in textarea'), nbox = $('.chat-msgs');
  nta.value = C.draft; grow(nta);
  if (had || C.focus) { nta.focus(); C.focus = false; }
  if (atEnd) nbox.scrollTop = nbox.scrollHeight;
}
const grow = ta => { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'; };
async function sendChat(text) {
  text = (text || '').trim();
  if (!text || S.chat.state === 'working') return;
  C.draft = ''; const ta = $('.chat-in textarea'); if (ta) ta.value = '';
  S.chat.msgs.push({ role: 'user', text }); S.chat.state = 'working'; S.chat.partial = ''; C.focus = true;
  renderChat();
  await post('/api/chat', { text });
  refresh();
}
const savedH = +localStorage.getItem('chatH'); if (savedH) $('#chat').style.setProperty('--chat-h', savedH + 'px');
document.addEventListener('mousedown', ev => {
  if (!ev.target.closest('.chat-grip')) return;
  ev.preventDefault(); C.tall = false;
  const card = $('.chat-card'); card.classList.remove('tall');
  const move = m => { const h = Math.max(320, Math.min(window.innerHeight - 56, window.innerHeight - 28 - m.clientY)); $('#chat').style.setProperty('--chat-h', h + 'px'); localStorage.setItem('chatH', h); };
  const up = () => { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); };
  document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
});

// ---------------------------------------------------------------- 6 viewer + events
function openViewer(title, sub, pages, original) {
  $('#viewer').innerHTML = `<div class="viewer-card" role="dialog" aria-label="${esc(title)}"><div class="viewer-head"><span class="txt"><strong>${esc(title)}</strong><span class="small muted">${esc(sub)}</span></span>
${original ? `<a class="btn sand" href="${original.url}" download="${esc(original.name)}">Save the original</a>` : ''}<button class="iconbtn" data-act="close-viewer" aria-label="Close">${ic('x', 20, 2)}</button></div>
<div class="viewer-pages">${pages.map(p => `<img alt="Page of ${esc(title)}" src="${p}">`).join('') || '<p class="muted">No pages to show.</p>'}</div></div>`;
  $('#viewer').hidden = false;
}
function openDoc(id) {
  const d = byId('documents', id); if (!d) return;
  const dr = byId('doctors', d.doctor), o = (d.originals || [])[0];
  openViewer(d.title, [fmt(d.date), dr && dr.name, plural(d.pages.length, 'page')].filter(Boolean).join(' · '), d.pages.map(p => pageSrc(d.id, p)), o && { url: `/files/${d.id}/${encodeURIComponent(o.stored)}`, name: o.name });
}

document.addEventListener('click', async ev => {
  if (ev.target.id === 'viewer') { $('#viewer').hidden = true; return; }
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, id = el.dataset.id, i = +el.dataset.i;
  if (act === 'go') location.hash = el.dataset.to;
  else if (act === 'pick') $('#picker').click();
  else if (act === 'ahead-edit') { aheadEdit = id || ''; render(); }
  else if (act === 'ahead-save') { const v = $('#didwhen').value; if (v) { aheadEdit = ''; await post(`/api/ahead/${id}`, { last: v }); refresh(); } }
  else if (act === 'ahead-hide' || act === 'ahead-show') { await post(`/api/ahead/${id}`, { hide: act === 'ahead-hide' }); refresh(); }
  else if (act === 'insights') { await post('/api/insights/refresh', {}); refresh(); }
  else if (act === 'done') { ev.preventDefault(); await post(`/api/followup/${id}`, { done: true }); refresh(); }
  else if (act === 'filter-tl') { F.tl = id; render(); }
  else if (act === 'filter-doc') { F.doc = id; render(); }
  else if (act === 'open-doc') openDoc(id);
  else if (act === 'close-viewer') $('#viewer').hidden = true;
  else if (act === 'pick-ev') { picked[id] = i; render(); }
  else if (act === 'keep') { drafts[id].events[i].keep = !drafts[id].events[i].keep; render(true); }
  else if (act === 'mention') { drafts[id].mentions[i].keep = !drafts[id].mentions[i].keep; render(true); }
  else if (act === 'open-inbox') { const e = drafts[id].events[i]; openViewer(e.title, 'Not filed yet', e.pages.map(p => pageSrc(id, p))); }
  else if (act === 'file') { el.disabled = true; el.textContent = 'Filing…'; await post(`/api/inbox/${id}/file`, { proposal: drafts[id] }); delete drafts[id]; delete picked[id]; location.hash = '#timeline'; refresh(); }
  else if (act === 'discard') { await post(`/api/inbox/${id}/discard`); delete drafts[id]; refresh(); }
  else if (act === 'retry') { await post(`/api/inbox/${id}/read`); refresh(); }
  else if (act === 'paste') { const t = $('#pastebox').value.trim(); if (t) { await post('/api/paste', { text: t }); refresh(); } }
  else if (act === 'chat-open') { C.open = true; C.focus = true; localStorage.setItem('chatOpen', '1'); renderChat(); }
  else if (act === 'chat-close') { C.open = false; localStorage.setItem('chatOpen', '0'); renderChat(); }
  else if (act === 'chat-tall') { C.tall = !C.tall; renderChat(); }
  else if (act === 'chat-clear') { await post('/api/chat/clear'); refresh(); }
  else if (act === 'send') sendChat($('.chat-in textarea').value);
  else if (act === 'sugg') sendChat(el.textContent);
  else if (act === 'cite') { const e = byId('events', id); if (e && e.documents && e.documents.length) openDoc(e.documents[0]); else if (e && e.topic) location.hash = '#topic/' + e.topic; }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'docq') { F.q = t.value; $('#docgrid').innerHTML = docCards(); }
  else if (t.dataset.f && drafts[t.dataset.b]) drafts[t.dataset.b].events[+t.dataset.i][t.dataset.f] = t.value;
  else if (t.closest('.chat-in')) { C.draft = t.value; grow(t); }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !$('#viewer').hidden) $('#viewer').hidden = true;
  if (ev.key === 'Enter' && !ev.shiftKey && !ev.isComposing && ev.target.closest && ev.target.closest('.chat-in')) { ev.preventDefault(); sendChat(ev.target.value); }
});
document.addEventListener('change', async ev => { const k = ev.target.dataset && ev.target.dataset.p; if (k) { await post('/api/profile', { [k]: ev.target.value }); refresh(); } });
$('#picker').addEventListener('change', ev => { uploadFiles(ev.target.files); ev.target.value = ''; });
$('#dropveil-art').innerHTML = ill('pages', 72);
let dragDepth = 0;
const hasFiles = ev => ev.dataTransfer && [...ev.dataTransfer.types].includes('Files');
window.addEventListener('dragenter', ev => { if (hasFiles(ev)) { dragDepth++; $('#dropveil').hidden = false; ev.preventDefault(); } });
window.addEventListener('dragover', ev => { if (hasFiles(ev)) ev.preventDefault(); });
window.addEventListener('dragleave', ev => { if (hasFiles(ev) && --dragDepth <= 0) { dragDepth = 0; $('#dropveil').hidden = true; } });
window.addEventListener('drop', ev => { if (!hasFiles(ev)) return; ev.preventDefault(); dragDepth = 0; $('#dropveil').hidden = true; uploadFiles(ev.dataTransfer.files); });
window.addEventListener('hashchange', () => render());
refresh();
})();
