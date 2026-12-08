/* Cozeeclaw page · part 4 of 13 · The chat's ⋯ menu: Rename, Model and mode (opens part 17's card), Start fresh, earlier chats, the terminal command.
   The files in this folder are joined in name order into ONE script (the helper serves it as /cozeeclaw/page.js). Together they are the body of a single function,
   so a name made in one part can be used in any other, and the order of the files matters. Edit the part that owns what you are changing. */
  /* ---- start fresh ---- */
  let viewing = null;
  /* the chat's ⋯ menu, in groups with a small drawing on each row: this chat (rename, model) · moving on (start fresh, put away) · elsewhere (terminal) · earlier chats */
  const CM_IC = { name: '<path d="M3 13l.6-2.8L10.9 2.9a1.4 1.4 0 0 1 2 0l.2.2a1.4 1.4 0 0 1 0 2L5.8 12.4 3 13z"/>', mode: '<path d="M8 2l1.5 3.9L13.5 7.5 9.5 9l-1.5 4-1.5-4-4-1.5 4-1.6L8 2z"/>', fresh: '<path d="M8 14V8"/><path d="M8 8.5C8 5.5 5.8 4 3 4c0 3 2 4.6 5 4.5z"/><path d="M8 7c0-2.6 2-4.2 5-4 .1 2.8-2 4.2-5 4z"/>', away: '<path d="M2.5 4.5h11v2h-11z"/><path d="M3.5 6.5v6h9v-6"/><path d="M6.5 9h3"/>', term: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M5 6.5l2 1.7-2 1.7"/><path d="M8.5 10.2h2.5"/>', old: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3.2l2 1.3"/>', files: '<path d="M2.5 5V12.5h11V5.5H8L6.5 4h-4z"/>' }, cmIc = k => `<svg class="mi" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CM_IC[k]}</svg>`;
  $('chatm').onclick = () => { const c = chatOf(thread), m = $('cmenu'), mrow = `<button data-a="mode" title="Which Claude answers, and how">${cmIc('mode')}Model and mode<i>${modeNow()}</i></button>`; if (!c) { m.innerHTML = mrow; return m.classList.toggle('on'); } const nf = chatArts(c).length, frow = nf ? `<button data-a="files" title="Pages this chat made for you">${cmIc('files')}Artifacts<i>${nf}</i></button>` : '';
    const groups = [(c !== project && (!c.fam || LIVE) ? `<button data-a="name" title="${c.fam ? 'Rename this prototype: its name here and its folder' : 'Give this chat another name'}">${cmIc('name')}Rename</button>` : '') + mrow + frow,
      `<button data-a="fresh" title="New chat with a hand-off note">${cmIc('fresh')}Start fresh</button>` + (LIVE && c.fam ? `<button data-a="away" title="Put away for now">${cmIc('away')}Put away</button>` : ''),
      LIVE && c.session ? `<button data-a="term" title="Copy the Claude Code command">${cmIc('term')}Copy terminal command</button>` : '',
      ''];      /* earlier chats are no longer kept or listed (her call, 18 Nov 2026) */
    m.innerHTML = groups.filter(Boolean).join('<hr>'); m.classList.toggle('on'); };
  $('cmenu').onclick = e => { const b = e.target.closest('button'), c = chatOf(thread); if (b && b.dataset.a === 'mode') { $('cmenu').classList.remove('on'); return openModes(); } if (!b || !c) return; $('cmenu').classList.remove('on');
    if (b.dataset.a === 'files') return sideFiles();
    if (b.dataset.a === 'name') return renameChat(c);
    if (b.dataset.a === 'away') return putAway(c);
    if (b.dataset.a === 'term') { const cmd = 'cd ' + (D.dir || '.') + ' && claude --resume ' + c.session; (navigator.clipboard ? navigator.clipboard.writeText(cmd) : Promise.reject()).then(() => note('Copied. Paste it into your terminal.'), () => note(cmd)); return; }
    if (b.dataset.i) { const i = +b.dataset.i, e = c.earlier[i]; viewing = { id: c.id, i }; if (LIVE && !e.msgs) { e.msgs = []; fetch(`/api/earlier?p=${PK}&id=${c.id}&i=${i}`).then(r => r.json()).then(d => { e.msgs = d.msgs || []; renderThread(); }).catch(() => {}); } return renderThread(); }
    viewing = null; if (c.state === 'working') return note(LIVE ? 'Wait for this reply to finish, then start fresh.' : 'I’ll start fresh as soon as I finish this step');
    if (LIVE) { if (!c.session) return note('This chat is already fresh.'); c.state = 'working'; c.doing = 'Writing a hand-off note'; c.steps = []; c.started = Date.now() / 1000; stickNext = true; renderThread(); if (c !== project) UI.renderChat(c); return J('/api/fresh', { id: c.id }); }
    const th = thread, noteText = c.id === 'b3' ? 'Built so far\n• The templates row scrolls sideways\n• Three cards show at a time, checked at phone size\n• Download stays under the video\n\nStill open\n• Nothing in progress\n\nDecisions\n• Keep Download under the video' : 'Built so far\n• (a short list of what this chat changed)\n\nStill open\n• (anything unfinished)\n\nDecisions\n• (choices you made along the way)';
    (extra[th] = extra[th] || []).push([0, 'Writing a hand-off note so the new chat knows where we are…']); renderThread();
    setTimeout(() => { (c.earlier = c.earlier || []).unshift({ when: 'Today, ' + new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), msgs: c.msgs.concat(extra[th].slice(0, -1)) }); c.msgs = [[2, noteText], [0, 'Fresh start. I’ve read the hand-off note and the prototype’s files. What’s next?']]; extra[th] = []; c.ai = 0; c.ask = null; if (thread === th) renderThread(); }, 1400); };
  /* ---- rename ----
     A plant's chat: only the chat's name changes. A prototype's chat: the PROTOTYPE is renamed, here and on disk together (the helper renames its dated folder, /api/famname),
     so Cozeeclaw and the folder never say different things; the page then loads again to pick everything up under the new name. It waits if any chat is working.
     The name in the chat's header turns into a box to type in, right where it is. Enter or clicking away keeps the new name, Esc puts the old one back.
     A name she typed is hers: the helper stops giving that chat names of its own (serve.py, /api/update). renderThread leaves the box alone while it is open, and for a few seconds after a rename the helper's older answer cannot put the old name back (namedAt, part 11). */
  function renameChat(c) { const h = $('ctitle'); if (h.querySelector('input')) return; const i = document.createElement('input'); i.value = c.title || ''; i.maxLength = 42; i.dataset.id = c.id; i.spellcheck = false; i.setAttribute('aria-label', 'Chat name');
    h.textContent = ''; h.appendChild(i); i.focus(); i.select(); let over = false;
    const end = keep => { if (over) return; over = true; const t = i.value.trim().replace(/\s+/g, ' '); i.remove();
      if (keep && t && t !== c.title && c.fam) { $('ctitle').textContent = t; return fetch('/api/famname', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ p: PK, fam: c.fam, name: t }) }).then(r => r.json()).then(d => {
          if (d.ok) { try { const r = JSON.parse(sessionStorage.getItem('meadow-wb')); if (r && r.f === c.fam) { r.f = d.id; sessionStorage.setItem('meadow-wb', JSON.stringify(r)); } } catch (e) {} return location.reload(); }
          renderThread(); note(d.error === 'busy' ? 'A chat is still working. Rename it when it has finished.' : d.error === 'taken' ? 'Another prototype already has that name.' : 'That name did not work. Try letters and numbers.'); }).catch(() => { renderThread(); note('The rename did not go through.'); }); }
      if (keep && t && t !== c.title) { c.namedAt = Date.now(); UI.saveChat(c, { title: t, short: t.length <= 16 ? t : t.split(' ').slice(0, 2).join(' ').slice(0, 16) }); if (c !== project) UI.renderChat(c); }
      renderThread(); };
    i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); end(true); } else if (e.key === 'Escape') { e.preventDefault(); end(false); } }; i.onblur = () => end(true); }
