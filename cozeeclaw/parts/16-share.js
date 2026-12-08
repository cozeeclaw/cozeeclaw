/* Cozeeclaw page · part 16 · Push to repo: has the version on screen gone to the prototype repo, and has it been edited here since?
   The files in this folder are joined in name order into ONE script (the helper serves it as /cozeeclaw/page.js). Together they are the body of a single function,
   so a name made in one part can be used in any other, and the order of the files matters. Edit the part that owns what you are changing. */
  /* ---- Push to repo (the code calls it "share": wbshare, shmenu, /api/shared) ----
     The helper answers /api/shared for the version she is looking at (serve.py, shared_state): it reads the link in the prototype's _working/shared.json and the repo's own history.
     A prototype has one place in the repo, and any of its versions can be the one that is there (she may keep pushing B1, or push B2 over it later).
     The whole button carries the state: green and "In repo" when the repo has this version and it is the latest, amber and "Changes to push" when this version was edited after it was last pushed,
     plain and "Repo has B1" when the repo holds another version (the card can push this one in its place, at the same link), plain and "Push to repo" when nothing of this prototype is there.
     Its small card can open the live page, or start the push: that sends a plain request to this prototype's own chat, which does the pushing (this page never touches the repo).
     Pushing a version over a DIFFERENT one asks first, in the same card: "Replace B1 with A1?" with Yes and Cancel (her call, 11/16). Pushing the same version again does not ask.
     While that is under way the button says "Pushing…"; it goes green by itself once the repo has the new push.
     When this version has changes to push, the card also lists what changed in a few plain sentences (/api/shared-changes, serve.py shared_changes: the real
     differences from the repo copy, described by a small fast model). Asked only when she opens the card; the helper keeps the answer until the files change again. ---- */
  { const sbtn = $('wbshare'), smenu = $('shmenu'); let skey = '', sstate = null, sasked = 0, spush = null, sconf = false, schg = null;      /* sconf = the card is asking "Replace B1 with A1?" */      /* spush = a push she started from here that has not landed yet */      /* schg = what changed since the last push, in plain words */
    const sday = t => { const d = new Date(t * 1000); return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); };
    const scode = () => { const f = F[wb.f], v = f.versions.find(x => x.id === wb.v); return v && f.versions.length > 1 ? v.code : f.name; };
    const vcode = id => { const v = F[wb.f].versions.find(x => x.id === id); return v ? v.code : id; };
    /* no prototype repo hooked up yet (settings.json has no prototype_repo; a new install starts this way): the button stays, and its card says what it does and how to hook it up */
    const NOREPO = SETUP.repo === false, SETUPCMD = 'cd ~/.cozeeclaw && claude';
    const sdraw = () => { const s = sstate, on = !!(s && s.shared), chg = on && s.changed > 0, o = !on && s && s.other; $('shw').style.display = LIVE ? '' : 'none';
      if (NOREPO) { sbtn.querySelector('span').textContent = 'Push to repo'; sbtn.dataset.s = 'none'; sbtn.removeAttribute('title'); sbtn.dataset.tip = 'Push to repo (not set up yet)';
        smenu.innerHTML = `<p><strong>Not set up yet</strong><small>This button can send the version you're looking at to a prototype repo on GitHub, where it gets its own folder and a link anyone with access can open. Once it's hooked up, the button shows whether the repo has your latest.</small></p>`
          + `<p><small>To hook it up, open Terminal and run <code>${SETUPCMD}</code>, then tell Claude: "Hook up Push to repo to my prototype repo", with the repo's GitHub link.</small></p><button type="button" data-a="copy">Copy the Terminal line</button>`; return; }
      if (spush) { sbtn.querySelector('span').textContent = 'Pushing…'; sbtn.dataset.s = 'busy'; sbtn.removeAttribute('title'); sbtn.dataset.tip = 'Pushing to the repo…'; smenu.innerHTML = '<p><strong>Pushing to the repo…</strong><small>The chat is doing it. This turns green when it has landed.</small></p>'; return; }
      if (o) { const oc = esc(vcode(o.v)), mc = esc(vcode(wb.v)); sbtn.querySelector('span').textContent = 'Repo has ' + vcode(o.v); sbtn.dataset.s = 'other'; sbtn.dataset.short = vcode(o.v); sbtn.removeAttribute('title'); sbtn.dataset.tip = `The prototype repo has ${vcode(o.v)}, not this version`;
        smenu.innerHTML = sconf ? `<p><strong>Replace ${oc} with ${mc}?</strong><small>The live link will show ${mc} instead of ${oc}. ${oc} stays on your computer.</small></p><button type="button" data-a="go">Yes, push ${mc}</button><button type="button" data-a="no">Cancel</button>`
          : `<p><strong>The repo has ${oc}</strong><small>Pushed ${sday(o.at)}. The live link shows ${oc}, not ${mc}.${o.by ? '<br>Last changed there by ' + esc(o.by) + '.' : ''}</small></p><button type="button" data-a="ask">Push ${mc} instead</button>` + (o.url ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">Open live link ↗</a>` : ''); return; }
      sbtn.querySelector('span').textContent = !on ? 'Push to repo' : chg ? 'Changes to push' : 'In repo'; sbtn.dataset.s = !on ? 'none' : chg ? 'changed' : 'ok'; sbtn.removeAttribute('title');
      sbtn.dataset.tip = !on ? 'Push to repo' : chg ? 'In the prototype repo, but edited here since the last push' : 'In the prototype repo, and it has the latest';
      smenu.innerHTML = !on ? '<p><strong>Not in the repo yet</strong><small>This version is only on your computer.</small></p><button type="button" data-a="ask">Push to repo</button>'
        : `<p><strong>${chg ? 'Edited since the last push' : 'Pushed ' + sday(s.at)}</strong><small>${chg ? 'Last pushed ' + sday(s.at) : 'The prototype repo has the latest.'}${s.by ? '<br>Last changed there by ' + esc(s.by) + '.' : ''}</small></p>`
          + (!chg || !schg ? '' : schg.state === 'ready' ? '<ul class="shchg">' + schg.items.map(t => `<li${/^behind the scenes/i.test(t) ? ' class="bts"' : ''}>${esc(t)}</li>`).join('') + '</ul>' : schg.state === 'writing' ? '<p class="shchgw"><small>Reading what changed…</small></p>' : '')
          + (chg ? '<button type="button" data-a="ask">Push again</button>' : '') + (s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">Open live link ↗</a>` : ''); };
    const sget = () => { if (wb === null || !LIVE || NOREPO) return; const k = skey;
      fetch('/api/shared?p=' + PK + '&fam=' + encodeURIComponent(F[wb.f].id) + '&v=' + encodeURIComponent(wb.v)).then(r => r.ok ? r.json() : null).then(d => { if (k !== skey) return; if (spush && d && d.shared && d.at > spush.at && !d.changed) spush = null; else if (JSON.stringify(d) === JSON.stringify(sstate)) return; sstate = d; sdraw(); }).catch(() => {}); };
    /* what changed, asked when the card opens; while the helper is still writing it, asked again every 2.5 seconds as long as the card stays open */
    const cget = () => { if (wb === null || !LIVE || !(sstate && sstate.shared && sstate.changed > 0)) return; const k = skey;
      fetch('/api/shared-changes?p=' + PK + '&fam=' + encodeURIComponent(F[wb.f].id) + '&v=' + encodeURIComponent(wb.v)).then(r => r.ok ? r.json() : null).then(d => { if (k !== skey || !d) return; schg = d; if (!spush && !sconf) sdraw();
        if (d.state === 'writing') setTimeout(() => { if (k === skey && smenu.classList.contains('on')) cget(); }, 2500); }).catch(() => {}); };
    /* asked again when she steps into another version, when she comes back to this window, and every 15 seconds while a prototype is open */
    setInterval(() => { if (wb === null) return; const k = F[wb.f].id + '|' + wb.v; if (k !== skey) { skey = k; sstate = null; sasked = 0; spush = null; sconf = false; schg = null; sdraw(); }
      if (spush) { const c = chatFor(F[wb.f].id, wb.v), age = Date.now() - spush.t; if (age > 900000 || (age > 20000 && !(c && c.state === 'working'))) { spush = null; sasked = 0; sdraw(); } }      /* the chat stopped (it asked something, or it failed) or a quarter of an hour passed: show what is true */
      if (Date.now() - sasked > (spush ? 3000 : 15000) && !document.hidden) { sasked = Date.now(); sget(); } }, 600);
    addEventListener('focus', () => { sasked = 0; });
    /* the click that opens the card also closes every other menu (their own listeners), so the card is switched on a moment later */
    sbtn.onclick = () => { const was = smenu.classList.contains('on'); if (sconf) { sconf = false; sdraw(); } setTimeout(() => smenu.classList.toggle('on', !was), 0); if (!was) cget(); };
    addEventListener('click', e => { if (!(e.target.closest && e.target.closest('#shmenu'))) smenu.classList.remove('on'); }); addEventListener('blur', () => smenu.classList.remove('on'));
    addEventListener('keydown', e => { if (e.key === 'Escape' && smenu.classList.contains('on')) { smenu.classList.remove('on'); e.stopImmediatePropagation(); } }, true);
    smenu.onclick = e => { if (e.target.closest('a')) return smenu.classList.remove('on'); const hit = e.target.closest('[data-a]'); if (!hit || wb === null || !LIVE) return;
      if (hit.dataset.a === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(SETUPCMD) : Promise.reject()).then(() => { hit.textContent = 'Copied'; }).catch(() => { hit.textContent = SETUPCMD; }); return; }      /* the card stays open: it holds the instructions */
      const f = F[wb.f], c = chatFor(f.id, wb.v), again = sstate && sstate.shared, o = sstate && !sstate.shared && sstate.other;
      if (o && hit.dataset.a !== 'go') { sconf = hit.dataset.a === 'ask'; return setTimeout(sdraw, 0); }      /* another version is there: ask before replacing it (Cancel goes back to the card). Redrawn a moment later so this click is still seen as inside the card */
      sconf = false; smenu.classList.remove('on'); const
        words = o ? `Push ${scode()} to the prototype repo in place of ${vcode(o.v)}: same repo folder (${o.folder}) and same live link. ${vcode(o.v)} stays as it is on my computer.` : again ? `Push my latest ${scode()} to the prototype repo again.` : `Push ${scode()} to the prototype repo.`;
      UI.chat(true, c ? c.id : `p|${f.id}|${wb.v}`); spush = { at: (sstate && (sstate.at || (o && o.at))) || 0, t: Date.now() }; sdraw(); setTimeout(() => ask(words, []), 60); };      /* sent for her, in this prototype's own chat, where she can watch it and answer if it asks */
    sdraw(); }
