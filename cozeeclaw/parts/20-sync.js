/* Cozeeclaw page · part 20 · Other computer: her work uploaded from her other computer that cannot come in here on its own.
   The files in this folder are joined in name order into ONE script (the helper serves it as /cozeeclaw/page.js). Together they are the body of a single function,
   so a name made in one part can be used in any other, and the order of the files matters. Edit the part that owns what you are changing.
   ---- Added 8 Dec 2026, her ask: a job outside Cozeeclaw (git-autosync, every 15 minutes) brings in what she uploaded from her other computer, but only when nothing
   needs joining. With a save here that is not uploaded yet (or unsaved changes here) it skipped silently for a whole day and she had no way to know. So while that is so,
   a small "Other computer" button sits just under the project button (the top-left row is full at 1440 wide, so it gets its own line), with the number of saves waiting. Its card says why in one or two
   sentences and "Bring it in" joins the two here (/api/sync POST in serve.py: a merge, never a rewrite, and nothing is uploaded). It is gone again once they match. */
  const syncEl = $('sync');
  let syncS = null, syncBusy = false, syncWhy = '';
  const syncN = n => n === 1 ? '1 save' : n + ' saves';
  const SYNC_WHY = {
    unsaved: 'Some changes here aren’t saved yet, so nothing can be joined. Ask a chat to save them and bring in your other computer’s work.',
    clash: 'Both computers changed the same lines, so this needs a hand. Nothing was changed: ask a chat to bring in your other computer’s work.',
    offline: 'Couldn’t reach GitHub. Check you’re online and try again.' };
  function syncDraw() {
    const on = !!(LIVE && syncS && syncS.stuck);
    if (syncEl.hidden === on) { syncEl.hidden = !on; if (!on) { syncEl.classList.remove('open'); syncWhy = ''; } }
    if (!on) return;
    $('syncn').textContent = syncS.behind || '';
    $('synct').textContent = 'Your other computer’s work is waiting';
    $('syncp').textContent = SYNC_WHY[syncWhy] || (syncS.ahead ? `${syncN(syncS.behind)} can’t come in on their own while this computer has ${syncN(syncS.ahead)} not uploaded yet. Bring it in joins them here; nothing gets uploaded.`
      : syncS.dirty ? SYNC_WHY.unsaved : `${syncN(syncS.behind)} haven’t come in yet.`);
    const go = $('syncgo'); go.hidden = !!(syncWhy && syncWhy !== 'offline') || (!syncS.ahead && syncS.dirty); go.disabled = syncBusy; go.textContent = syncBusy ? 'Bringing it in…' : syncWhy === 'offline' ? 'Try again' : 'Bring it in';
  }
  function syncTick() { if (!LIVE || syncBusy) return; fetch('/api/sync').then(r => r.json()).then(s => { syncS = s; syncDraw(); }).catch(() => {}); }
  function syncIn() {
    if (syncBusy) return; syncBusy = true; syncWhy = ''; syncDraw();
    fetch('/api/sync', { method: 'POST', body: '{}' }).then(r => r.json()).then(r => {
      syncBusy = false;
      if (!r.ok) { syncWhy = r.why || 'offline'; syncDraw(); return; }
      syncS = { stuck: false }; syncDraw();
      const msg = `Brought in ${syncN(r.n || 0)} from your other computer` + (r.app ? '. The Mac app changed too: ask a chat to rebuild it' : '');
      if (r.waiting) return note(msg + '. The new helper switches on once your chats finish');
      if (!r.restart && !r.page) return note(msg);
      sessionStorage.setItem('cozy-syncnote', msg);      /* shown again after the page reloads with the new parts */
      const reload = () => { if ($('chati').value.trim()) note(msg + ' <u>Reload</u>', () => location.reload()); else location.reload(); };
      if (!r.restart) return reload();
      let tries = 0; const back = () => setTimeout(() => fetch('/api/sync').then(x => x.ok ? reload() : Promise.reject()).catch(() => { if (++tries < 30) back(); }), 1500);      /* the helper restarts itself for its new code: wait until it answers again */
      setTimeout(back, 1500);
    }).catch(() => { syncBusy = false; syncWhy = 'offline'; syncDraw(); });
  }
  $('syncb').onclick = () => { ['next', 'catch', 'away', 'arts'].forEach(id => $(id) && $(id).classList.remove('open')); syncEl.classList.toggle('open'); };
  $('syncgo').onclick = syncIn;
  addEventListener('pointerdown', e => { if (!syncEl.contains(e.target)) syncEl.classList.remove('open'); });
  { const m = sessionStorage.getItem('cozy-syncnote'); if (m) { sessionStorage.removeItem('cozy-syncnote'); setTimeout(() => note(m), 900); } }
  if (LIVE) { setTimeout(syncTick, 2500); setInterval(syncTick, 60000); }
