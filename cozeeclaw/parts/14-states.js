/* Cozeeclaw page · part 14 of 14 · States (named moments of a screen), the page that shows them side by side, the Reload button, and Phone + desktop side by side.
   The files in this folder are joined in name order into ONE script (the helper serves it as /cozeeclaw/page.js). Together they are the body of a single function,
   so a name made in one part can be used in any other, and the order of the files matters. Edit the part that owns what you are changing. */
  /* ---- states: versions are different ideas, experiments are options not chosen yet, states are the same design at different moments ("Inbox · Loading").
     Each version keeps its own list in states.json next to its index.html. Cozeeclaw only reads it, and gets to a state by pressing the prototype's own Demo controls,
     the way Light / Dark is pressed, so the prototype and Cozeeclaw cannot disagree. No states.json, no button. ---- */
  let ST = null, stFor = '', stSheet = false, stKeep = null, stT = 0, pair = null;      /* pair = the phone + desktop view, when it is open (end of this part) */
  const stSrc = () => via(F[wb.f].url(wb.v)).split(/[?#]/)[0], stDoc = () => { try { return (pair ? pair.fr[0] : protoIf).contentDocument; } catch (e) { return null; } };
  const stCtl = (d, c) => d && d.querySelector('[data-act="' + c[0] + '"]' + (c[1] != null ? '[data-id="' + c[1] + '"]' : ''));
  const stIco = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2.5" width="8.5" height="8.5" rx="2"/><path d="M5.5 13.5h6a2 2 0 0 0 2-2v-6"/></svg>', stChev = '<svg class="chev" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 3.5 5 6.5l3-3"/></svg>';
  function stLoad(force) { if (wb === null) { ST = null; stFor = ''; return; } const key = wb.f + '|' + wb.v; if (key === stFor && !force) return; if (key !== stFor) ST = null; stFor = key;
    fetch(stSrc().replace(/[^/]*$/, '') + 'states.json', { cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { if (stFor !== key) return; ST = j && Array.isArray(j.screens) && j.screens.length ? j : null; stDraw(); }); }
  /* where she is: the screen whose address matches, and the state whose Demo controls are all pressed */
  function stNow() { if (!ST || op) return null; let h = '', best = null; const d = stDoc(); try { h = (pair ? pair.fr[0] : protoIf).contentWindow.location.hash || ''; } catch (e) {}
    ST.screens.forEach(s => { let m = false; try { m = !!s.hash && new RegExp(s.hash).test(h); } catch (e) {} if (m && (!best || s.hash.length > best.hash.length)) best = s; }); if (!best) return null;
    return { screen: best, state: (best.states || []).find(x => (x.set || []).length && x.set.every(c => { const b = stCtl(d, c); return b && b.getAttribute('aria-pressed') === 'true'; })) || null }; }
  const stFits = s => !(s.minWidth && bp && bp < s.minWidth);      /* a screen can say it has no layout below a width ("minWidth"); at a narrower size it is left out of the list and the page */
  const stName = n => n ? n.screen.name + (n.state ? ' · ' + n.state.name : '') : '';
  function stCtx() { const n = stNow(); return n && wb !== null ? ` She is on the state "${stName(n)}" (the named states of this version are listed in states.json next to its index.html).` : ''; }
  /* the state's own controls first, then the way to its screen: in the phone layout changing a state steps back a screen, so the screen has to come last */
  function stGo(d, scr, st, then) { const press = l => (l || []).forEach(c => { try { const b = stCtl(d, c); if (b) b.click(); } catch (e) {} }); press(st && st.set); const go = scr.go || []; go.forEach((c, i) => setTimeout(() => press([c]), (st && st.set ? 200 : 0) + i * 220)); if (then) setTimeout(then, (st && st.set ? 200 : 0) + go.length * 220 + 200); }      /* the presses of "go" come one after another with a breath between, so a screen two presses away has time to arrive */
  function stDraw() { const w = $('stw'), b = $('wbst'); const on = !!ST && wb !== null && !op && B.dataset.view !== 'figma'; w.classList.toggle('on', on); if (!on) { $('stmenu').classList.remove('on'); if (stSheet && !ST) stAll(false); return; }
    const n = stSheet ? null : stNow(), html = stIco + '<span>' + (stSheet ? 'All states' : n ? esc(n.screen.short || n.screen.name) + (n.state ? ' <em>' + esc(n.state.name) + '</em>' : '') : 'States') + '</span>' + stChev;
    if (b.dataset.k !== html) { b.dataset.k = html; b.innerHTML = html; b.title = n ? 'You are on ' + stName(n) : 'The states of this prototype'; } b.setAttribute('aria-pressed', stSheet); }
  function stMenu() { const n = stNow(), cnt = ST.screens.filter(stFits).reduce((a, s) => a + Math.max(1, (s.states || []).length), 0);
    $('stmenu').innerHTML = ST.screens.map((s, i) => !stFits(s) ? '' : `<button type="button" class="scr" data-s="${i}" aria-current="${!!n && n.screen === s && !n.state}"><span>${esc(s.name)}</span></button>` + (s.states || []).map((t, k) => `<button type="button" class="st" data-s="${i}" data-t="${k}" aria-current="${!!n && n.state === t}"><span>${esc(t.name)}</span></button>`).join('')).join('') + `<hr><button type="button" data-a="all"><span>${stSheet ? 'Back to the prototype' : 'See all ' + cnt + ' side by side'}</span></button>`; }
  $('wbst').onclick = e => { e.stopPropagation(); const m = $('stmenu'); if (m.classList.contains('on')) return m.classList.remove('on'); stLoad(true); stMenu(); m.classList.add('on'); };
  $('stmenu').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('stmenu').classList.remove('on'); if (b.dataset.a === 'all') { if (pair) pairAll(false); return stAll(!stSheet); } const s = ST.screens[+b.dataset.s]; if (!s) return; const t = b.dataset.t != null ? (s.states || [])[+b.dataset.t] : null; if (stSheet) stAll(false); stGo(stDoc(), s, t, stDraw);      /* no such screen any more: states.json was changed while the menu was open */
    if (pair && pairHas(s)) { try { stGo(pair.fr[1].contentDocument, s, t); } catch (err) {} pair.last = null; pair.quiet = Date.now() + 1800; } };      /* with phone + desktop open, a state picked here is set on both */
  addEventListener('pointerdown', e => { if (!$('stw').contains(e.target)) $('stmenu').classList.remove('on'); });

  /* ---- every state side by side: one live copy of the prototype per state, at the size she has chosen, each put in its state by its own Demo controls ---- */
  const stSheetOn = () => stSheet;
  function stFit() { document.querySelectorAll('#stsheet .shot').forEach(sh => { const fr = sh.firstChild, w = parseFloat(fr.style.width), h = parseFloat(fr.style.height), k = Math.min(1, sh.clientWidth / w); sh.style.height = Math.round(h * k) + 'px'; fr.style.transform = `scale(${k})`; }); }
  /* the copies share the browser's per-tab memory with the real prototype, so that memory is put back as it was once they are set up and again on the way out */
  const stSnap = () => { try { const o = {}; for (let i = 0; i < sessionStorage.length; i++) { const k = sessionStorage.key(i); o[k] = sessionStorage.getItem(k); } return o; } catch (e) { return null; } },
    stBack = () => { if (!stKeep) return; try { Object.keys(sessionStorage).forEach(k => { if (!(k in stKeep)) sessionStorage.removeItem(k); }); Object.keys(stKeep).forEach(k => { if (sessionStorage.getItem(k) !== stKeep[k]) sessionStorage.setItem(k, stKeep[k]); }); } catch (e) {} };
  function stAll(on) { const box = $('stsheet'); if (on === stSheet) return; clearTimeout(stT);
    if (!on) { stSheet = false; const fr = $('wbframe'); fr.classList.add('obye'); return setTimeout(() => { box.classList.remove('on'); box.innerHTML = ''; stBack(); stKeep = null; glide(() => B.classList.remove('stating')); fr.classList.remove('obye'); stDraw(); }, B.classList.contains('instant') ? 0 : 170); }
    if (!ST || wb === null || op) return; setMark(false); setInspect(false); if (B.dataset.view) setView('code'); stSheet = true; stKeep = stSnap();
    const f = F[wb.f], v = f.versions.find(x => x.id === wb.v) || f.versions[0], sz = bp ? [bp, vhNow || 844] : [1440, 900], src = stSrc(), items = []; ST.screens.filter(stFits).forEach(s => (s.states && s.states.length ? s.states : [null]).forEach(t => items.push([s, t])));
    box.innerHTML = `<div class="ohead"><button type="button" id="stexit">← Back to ${esc(v.code)}</button></div><h3>Every state of ${esc(v.code)}</h3><div class="osub"><span>In the order someone meets them · these are live, so hover them · click a name to open it</span></div><div class="ogrid${bp ? ' sized' : ''}" style="--ow:${bp ? Math.min(bp, 300) : 300}px"></div>`;
    $('stexit').onclick = () => stAll(false);
    items.forEach(([s, t], i) => { const c = document.createElement('div'); c.className = 'ocard'; c.innerHTML = `<div class="nm"><span></span>${t ? '<small></small>' : ''}</div><div class="shot"><iframe title=""></iframe></div>`;
      c.querySelector('.nm span').textContent = t ? t.name : s.name; if (t) c.querySelector('small').textContent = s.name; const fr = c.querySelector('iframe'); fr.title = s.name + (t ? ' · ' + t.name : ''); fr.style.width = sz[0] + 'px'; fr.style.height = sz[1] + 'px';
      /* an empty frame reports "loaded" the moment it is added, so the real page is only listened for once it is asked for; Esc pressed inside a copy still closes the page */
      setTimeout(() => { if (!stSheet || !fr.isConnected) return; fr.onload = () => { fr.onload = null; themeOpt(fr); try { fr.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && stSheet) stAll(false); }, true); } catch (e) {} setTimeout(() => { try { stGo(fr.contentDocument, s, t); } catch (e) {} }, 500); }; fr.src = src; }, i * 300);
      c.querySelector('.nm').onclick = () => { stAll(false); setTimeout(() => stGo(stDoc(), s, t, stDraw), 260); }; box.lastChild.append(c); });
    box.classList.add('on'); glide(() => B.classList.add('stating')); stFit(); setTimeout(stFit, 450); stDraw(); stT = setTimeout(stBack, items.length * 300 + 3500); }
  addEventListener('resize', () => { if (stSheet) stFit(); });
  setInterval(() => { if (stSheet && (wb === null || op || stFor !== wb.f + '|' + wb.v)) stAll(false); stLoad(); stDraw(); }, 700);      /* follows her as she moves through the prototype or changes version */

  /* ---- Reload: loads again whatever she is looking at (the prototype, an option, the side-by-side pages, or Figma) and keeps her on the same screen ---- */
  $('wbreload').onclick = () => { if (wb === null) return; reloadHeld = false; const again = fr => { try { fr.contentWindow.location.reload(); } catch (e) { const u = fr.src; fr.src = u; } };
    if (pair) { pair.fr.forEach(again); pair.last = null; pair.quiet = Date.now() + 3500; return; }
    if (B.dataset.view === 'figma') return again($('wbfig')); if (stSheet) { stSheet = false; $('stsheet').innerHTML = ''; stBack(); return stAll(true); }
    if (op && !op.id) return document.querySelectorAll('#opts iframe').forEach(again);
    ifr.classList.remove('ready'); again(ifr); setTimeout(() => ifr.classList.add('ready'), 5000); };

  /* ---- Phone + desktop (the last button of the size row): two live copies of the prototype side by side, the middle desktop (1440 × 900) and the middle phone (390 × 844),
     each shrunk only as much as it must be to fit. Both can be clicked. When she moves to another screen in one, the other follows: through that screen's own Demo
     controls when the version has a states.json, otherwise by address. A screen with no phone layout (its "minWidth") leaves the phone where it was, dimmed, with a line
     saying so. The prototype underneath keeps its own size; on the way out it is taken to the screen she ended on. Esc, the button again, or any other size closes it. ---- */
  const PAIR = { d: [1440, 900], p: [390, 844] }, pairHas = s => !(s && s.minWidth && PAIR.p[0] < s.minWidth);
  const pairKey = fr => { try { const h = fr.contentWindow.location.hash || ''; if (!ST) return h; let best = null; ST.screens.forEach(s => { let m = false; try { m = !!s.hash && new RegExp(s.hash).test(h); } catch (e) {} if (m && (!best || s.hash.length > best.hash.length)) best = s; }); return best ? best.name : ''; } catch (e) { return ''; } };
  const pairScr = k => ST ? ST.screens.find(s => s.name === k) : null, pairMark = () => { const b = document.querySelector('#wbsize [data-pair]'); if (b) b.setAttribute('aria-pressed', !!pair); };
  function pairFit() { if (!pair) return; const box = $('pair'), H = box.clientHeight - 48, W = box.clientWidth - 48 - 28, kp = Math.min(1, H / PAIR.p[1]), kd = Math.max(.2, Math.min(1, (W - PAIR.p[0] * kp) / PAIR.d[0], H / PAIR.d[1]));
    [[kd, PAIR.d], [kp, PAIR.p]].forEach(([k, sz], i) => { const c = pair.cell[i], fr = pair.fr[i]; c.style.width = Math.round(sz[0] * k) + 'px'; c.style.height = Math.round(sz[1] * k) + 'px'; fr.style.width = sz[0] + 'px'; fr.style.height = sz[1] + 'px'; fr.style.transform = `scale(${k})`; }); }
  function pairSend(i, key) { try { const fr = pair.fr[i]; if (ST) { const s = pairScr(key); if (!s || (i === 1 && !pairHas(s))) return; stGo(fr.contentDocument, s, null); pair.quiet = Date.now() + (s.go || []).length * 220 + 900; } else { fr.contentWindow.location.hash = key; pair.quiet = Date.now() + 500; } pair.last = null; } catch (e) {} }
  function pairTick() { if (!pair) return; if (wb === null || op) return pairAll(false);
    if (pair.src !== stSrc()) { pair.src = stSrc(); pair.fr.forEach(fr => { fr.src = pair.src; }); pair.last = null; pair.quiet = Date.now() + 3500; return; }      /* another version was picked: both copies show that one */
    const s0 = pairScr(pairKey(pair.fr[0])), no = !!s0 && !pairHas(s0); pair.cell[1].classList.toggle('none', no); if (no) pair.cell[1].dataset.why = s0.name + ' has no phone layout';
    if (Date.now() < pair.quiet) return; const now = [pairKey(pair.fr[0]), pairKey(pair.fr[1])]; if (!pair.last) { pair.last = now; return; }
    const who = now[0] !== pair.last[0] ? 0 : now[1] !== pair.last[1] ? 1 : -1; pair.last = now; if (who >= 0 && now[who] && now[who] !== now[1 - who]) pairSend(1 - who, now[who]); }
  function pairAll(on) { const box = $('pair'); if (on === !!pair) return;
    if (!on) { const p = pair, k = pairKey(p.fr[0]); pair = null; clearInterval(p.t); pairMark();
      try { if (wb !== null && k && k !== pairKey(protoIf)) { if (ST) { const s = pairScr(k); if (s) stGo(protoIf.contentDocument, s, null); } else protoIf.contentWindow.location.hash = k; } } catch (e) {}
      frame.classList.add('obye'); return setTimeout(() => { if (!pair) { box.classList.remove('on'); box.innerHTML = ''; glide(() => B.classList.remove('pairing')); } frame.classList.remove('obye'); stDraw(); }, B.classList.contains('instant') ? 0 : 170); }
    if (wb === null || op) return; if (stSheet) stAll(false); setMark(false); setInspect(false); if (B.dataset.view) setView('code'); let h = ''; try { h = protoIf.contentWindow.location.hash || ''; } catch (e) {}
    box.innerHTML = '<div class="pc"><iframe title="Desktop layout"></iframe></div><div class="pc"><iframe title="Phone layout"></iframe></div>';
    pair = { src: stSrc(), cell: [...box.children], fr: [...box.querySelectorAll('iframe')], last: null, quiet: Date.now() + 3500, t: 0 };
    pair.fr.forEach(fr => { fr.onload = () => { themeOpt(fr); setTimeout(() => { if (pair) { themeOpt(fr); orientFrame(fr, true); } }, 900); try { fr.contentWindow.addEventListener('keydown', e => { if (e.key === 'Escape' && pair) pairAll(false); }, true); } catch (e) {} }; fr.src = pair.src + h; });
    box.classList.add('on'); glide(() => B.classList.add('pairing')); pairFit(); setTimeout(pairFit, 450); pair.t = setInterval(pairTick, 300); pairMark(); stDraw(); }
  $('wbsize').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.pair != null) { e.stopPropagation(); pairAll(!pair); } else if (pair) pairAll(false); }, true);      /* heard before the size buttons' own handler: this button is not a size, and picking a size leaves the pair */
  $('wbtheme').addEventListener('click', e => { const b = e.target.closest('button'); if (b && pair) setTimeout(() => { if (pair) pair.fr.forEach(fr => b.dataset.or ? orientFrame(fr, true) : themeOpt(fr)); }, 0); });      /* Light / Dark and the video shape reach both copies */
  addEventListener('keydown', e => { if (e.key === 'Escape' && pair && !/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '')) { e.stopImmediatePropagation(); pairAll(false); } }, true);
  new MutationObserver(() => { if (pair && (B.classList.contains('marking') || B.classList.contains('inspecting'))) pairAll(false); }).observe(B, { attributes: true, attributeFilter: ['class'] });      /* comments and tokens work on one layout, so they bring the single prototype back */
  addEventListener('resize', pairFit);
