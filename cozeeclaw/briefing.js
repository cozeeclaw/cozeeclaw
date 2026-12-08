/* the morning briefing card: reads what the daily job (starts 8:45am, ready by 9) saved in the project's data/briefings folder and shows it top right */
(function () {
  if (location.protocol.indexOf('http')) return;
  let BASE = '';      /* where this project's briefings are: a project has them only when settings.json says "briefing": true (the helper sends the place) */
  try { const x = new XMLHttpRequest(); x.open('GET', '/api/projects', false); x.send(); const ps = JSON.parse(x.responseText).projects, k = new URLSearchParams(location.search).get('p'); BASE = ((ps.find(p => p.key === k) || ps[0]) || {}).briefing || ''; } catch (e) {}
  if (!BASE) return;
  const $ = id => document.getElementById(id), box = $('brief');
  let latest = null, days = [], at = 0, writing = false, again = 0; const cache = {};      /* writing: a run is going right now (the job leaves running.json there while it works) */
  const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'),
    inl = x => esc(x).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  function render(t) { let out = '', list = '', para = []; const fp = () => { if (para.length) { out += '<p>' + para.map(inl).join(' ') + '</p>'; para = []; } }, fl = () => { if (list) { out += '</' + list + '>'; list = ''; } };
    String(t || '').split('\n').forEach(line => { const ul = line.match(/^\s*[-•*]\s+(.*)/), ol = line.match(/^\s*\d+[.)]\s+(.*)/), h = line.match(/^(#{1,4})\s+(.*)/);
      if (h) { fp(); fl(); if (h[1].length > 1) out += '<h3>' + inl(h[2]) + '</h3>'; }      /* the "# Morning briefing" title and the "> headline" line are already shown in the card's top */
      else if (/^\s*>/.test(line)) { fp(); fl(); }
      else if (ul || ol) { fp(); const w = ul ? 'ul' : 'ol'; if (list !== w) { fl(); out += '<' + w + '>'; list = w; } out += '<li>' + inl((ul || ol)[1]) + '</li>'; }
      else if (!line.trim()) { fp(); fl(); } else { fl(); para.push(line); } });
    fp(); fl(); return out; }
  const nice = d => new Date(d + 'T12:00').toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  function show() { const d = days[at]; $('briefprev').disabled = at >= days.length - 1; $('briefnext').disabled = !at;
    if (!d) { $('briefk').textContent = 'Daily briefing'; $('briefh').textContent = 'No briefing yet'; $('briefd').textContent = ''; $('briefbody').innerHTML = '<p style="margin-top:14px">The first one arrives at 9am.</p>'; return; }
    $('briefh').textContent = d.headline || 'Your briefing is ready'; $('briefk').textContent = 'Daily briefing · ' + nice(d.date); $('briefd').textContent = at ? 'Earlier briefing' : writing ? 'Writing today’s briefing…' : 'Latest';
    if (!box.classList.contains('open')) return;
    const put = md => { if (days[at] === d) { $('briefbody').innerHTML = render(md); $('briefbody').scrollTop = 0; } };
    if (cache[d.date]) put(cache[d.date]); else fetch(BASE + d.date + '.md').then(r => r.ok ? r.text() : '').then(md => { cache[d.date] = md; put(md); }).catch(() => {}); }
  function open(on) { if (on) box.style.left = Math.max(20, Math.min(parseFloat($('catch').style.left) || 150, innerWidth - 480)) + 'px';      /* it drops from the pill, and stays on screen in a narrow window */
    box.classList.toggle('open', on); $('catchb').setAttribute('aria-expanded', on); if (on && latest) { try { localStorage.setItem('brief-read', latest.date); } catch (e) {} $('catch').classList.remove('new'); } if (!on) at = 0; show(); }
  function load() { fetch(BASE + 'running.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { const w = !!(j && j.started && Date.now() / 1000 - j.started < 3600);
      clearTimeout(again); if (w) again = setTimeout(load, 30000); if (w !== writing) { writing = w; show(); } });      /* while one is being written, look again every 30s so it appears as soon as it lands */
    fetch(BASE + 'latest.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => { if (!j || !j.date || (latest && latest.made === j.made)) return;
    latest = j; days = j.days && j.days.length ? j.days : [{ date: j.date, headline: j.headline }]; cache[j.date] = j.md; let read = ''; try { read = localStorage.getItem('brief-read') || ''; } catch (e) {}
    $('catch').classList.toggle('new', read !== j.date && !box.classList.contains('open')); if (!box.classList.contains('open')) at = 0; show(); }).catch(() => {}); }
  window.briefToggle = () => open(!box.classList.contains('open')); $('briefx').onclick = () => open(false);
  $('briefprev').onclick = () => { if (at < days.length - 1) { at++; show(); } }; $('briefnext').onclick = () => { if (at) { at--; show(); } };
  addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open') && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) open(false); });
  addEventListener('pointerdown', e => { if (box.classList.contains('open') && !box.contains(e.target) && !$('catch').contains(e.target)) open(false); });
  load(); setInterval(load, 5 * 60 * 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
