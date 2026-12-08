/* Cozeeclaw page · part 19 · The welcome tour, for a NEW install only (settings.json "starter": true, which the installer writes; off when that setting is missing).
   A guide mushroom with a lantern pops up bottom-left and walks a new person through it:
     1 hello: this meadow IS a project folder · 2 your chats: a chat with a prototype, its prototype (a folder), just a chat (tooltips on the two example chats)
     3 have a look around: a checklist that ticks itself when the person really does each thing (or by hand) · 4 make it yours: Remix this world / Build your own
     5 build it in Claude Code (or Codex): the command, a first message to paste, and what the assistant will answer · then the guide sinks away for good.
   Afterwards: the + in the top-right bar opens "make it yours" again, and the shortcut card (?) has "Take the tour again".
   Where the person is in the tour is kept in this browser (localStorage 'cozee-tour'). Designed as a clickable sketch first: _mockups/2026-11-26-onboarding (not public). */
  if (SETUP.starter) {
    /* the tour belongs to Meadow, the world the alpha ships with. In any other world (a remix, or one built from scratch) the guide never appears and nothing is ticked,
       and the shortcut card has no "Take the tour again", but the + still opens "make it yours" (her calls, 30 Nov 2026, after a tester's own world opened with the tour) */
    const TOUR_HERE = (q.get('world') || D.world || 'meadow') === 'meadow';
    const TK = 'cozee-tour', TS = (() => { try { return Object.assign({ stage: 'arrive', done: [] }, JSON.parse(localStorage.getItem(TK) || '{}')); } catch (e) { return { stage: 'arrive', done: [] }; } })();
    const tsave = () => { try { localStorage.setItem(TK, JSON.stringify(TS)); } catch (e) {} };
    const tel = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
    const tesc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const tilde = p => String(p || '').replace(/^\/Users\/[^/]+/, '~');
    /* the checklist, in the order a designer wants to go: see what it does for a prototype, make one of your own, then keep things tidy; the fun group is optional and not counted.
       Only the group you're on is open; the others fold to a title and a count (her calls, 30 Nov 2026) */
    const GROUPS = [
      ['See a prototype', [
        ['proto', 'Click the floating <b>Health</b> app, then read its chat to see what you can do'],
        ['link', 'Open the sunflower chat and click the link in it'],      /* was: leave a comment (her call, 1 Dec 2026) */
      ]],
      ['Make your own', [
        ['plant', 'Drag across the grass to plant a chat'],
        ['start', 'In your new chat, click <b>Start a prototype</b>'],
      ]],
      ['Keep it tidy', [
        ['putaway', 'Put a prototype away: right-click its mushroom, or use Put away at the top of the prototype'],
        ['bringback', 'Open it again from <b>Put away</b> in the top row, then <b>Start a chat</b>'],
        ['keys', 'Click <b>?</b> in the bottom-right corner for every shortcut'],
      ]],
      ['Just for fun', [
        ['kitten', 'Play with the kitten'],
        ['dj', 'Click the tree stump to make the kitty DJ 🎧'],
        ['time', 'Go from morning to night with the sun and moon up top'],
      ], true],
    ];
    const ITEMS = GROUPS.flatMap(g => g[1]), COUNTED = GROUPS.filter(g => !g[2]).flatMap(g => g[1]).map(([k]) => k), got = () => COUNTED.filter(k => done.has(k)).length;      /* progress counts everything but the fun group */
    let openGroup = -1;      /* -1: the first group that isn't finished */
    let listShut = false, tucking = 0;
    const EXAMPLES = ['exproto', 'exlink'];      /* the two example chats the installer plants (tools/starter-chats.json in the copy) */
    const FIRST = {
      remix: 'I want to give Meadow a new look of my own. Read the world guide. Ask me what kind of place I want, and how I use Claude Code, and offer to look at my chat history so the world fits how many chats and prototypes I have. Show me 2 or 3 quick sketches before building, and keep every tool working the way it does now.',
      build: 'I want to set up Cozeeclaw around how I actually work. Read the world guide. Ask me about the last few things I did with Claude Code and what got in my way, and offer to look at my chat history if that helps. Then tell me which tools I would use, which I can skip, and how to arrange them. Keep the look plain, and build the smallest version first.',
    };

    document.head.insertAdjacentHTML('beforeend', `<style>
      .tg-bub{position:fixed;z-index:70;background:rgba(255,255,255,.8);backdrop-filter:blur(18px) saturate(1.3);-webkit-backdrop-filter:blur(18px) saturate(1.3);border:1px solid rgba(255,255,255,.7);border-radius:20px;box-shadow:0 10px 40px rgba(20,40,25,.18),0 1px 2px rgba(20,40,25,.08);padding:18px 20px;color:#1d2a22;font:14.5px/1.45 'DM Sans',system-ui,sans-serif}
      .tg-bub[hidden],.tg-tip[hidden]{display:none!important}.tg-bub h2{font:600 19px 'Instrument Sans',sans-serif;margin:0 0 8px;letter-spacing:-.01em}.tg-bub p{margin:0 0 10px;color:#56655b}.tg-bub p b{color:#1d2a22}
      .tg-who{font:600 12px 'DM Sans';letter-spacing:.02em;text-transform:uppercase;color:#9a7b2e;margin-bottom:6px}
      .tg-row{display:flex;gap:8px;align-items:center;margin-top:12px}.tg-sp{flex:1}.tg-prog{font:500 13px 'DM Sans';color:#56655b}
      .tg-btn{font:600 14px 'DM Sans';border:0;border-radius:999px;padding:9px 16px;cursor:pointer;background:rgba(29,42,34,.07);color:#1d2a22}.tg-btn:hover{background:rgba(29,42,34,.12)}.tg-btn.go{background:#3f8c5f;color:#fff}.tg-btn.go:hover{background:#2f6e49}.tg-btn.q{background:none;color:#56655b}
      .tg-folder{display:inline-flex;flex-direction:column;gap:2px;background:#fff;border:1px solid rgba(29,42,34,.1);border-radius:10px;padding:7px 11px;font:600 14px 'DM Sans';margin:2px 0 10px}.tg-folder small{font:400 12px 'Monaspace Neon',monospace;color:#56655b;word-break:break-all}
      .tg-tree{background:#fff;border:1px solid rgba(29,42,34,.1);border-radius:12px;padding:10px 12px;font:500 13.5px/1.7 'DM Sans';margin:4px 0 10px}.tg-tree .i1{padding-left:18px}.tg-tree .i2{padding-left:36px}.tg-tree em{font-style:normal;color:#3f8c5f;font-weight:600;font-size:12.5px;margin-left:6px}
      #tg-guide{position:fixed;z-index:69;left:58px;bottom:28px;width:84px;height:96px;cursor:pointer;transform-origin:50% 100%;transform:scale(0);transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
      #tg-guide.up{transform:scale(1)}#tg-guide.small{transform:scale(.62)}#tg-guide.gone{transition:transform .8s ease-in;transform:translateY(40px) scale(0)}
      #tg-guide .halo{position:absolute;left:-40px;top:-30px;width:164px;height:150px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,236,170,.55),rgba(255,236,170,0));animation:tgbr 2.6s ease-in-out infinite}
      #tg-guide svg{position:relative;width:100%;height:100%;filter:drop-shadow(0 6px 8px rgba(30,60,20,.3))}@keyframes tgbr{50%{opacity:.55;transform:scale(.92)}}
      #tg-say{left:150px;bottom:60px;width:372px}#tg-list{left:150px;bottom:48px;width:352px;transform-origin:-40px 100%;transition:opacity .2s ease,transform .32s cubic-bezier(.3,1.35,.5,1)}#tg-list.tg-tuck{opacity:0;transform:translate(-28px,14px) scale(.86);transition:opacity .18s ease,transform .22s ease-in}
      .tg-items{list-style:none;margin:4px 0 0;padding:0}
      .tg-grp{border-top:1px solid rgba(29,42,34,.08)}.tg-grp:first-of-type{border-top:0}.tg-grp .tg-items{display:none;margin:0 0 8px}.tg-grp.open .tg-items{display:block}
      .tg-gh{all:unset;cursor:pointer;display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:10px 0;font:700 14.5px 'DM Sans'}.tg-gn{flex:1}.tg-gc{font-weight:600;font-size:12.5px;color:#56655b}.tg-grp.all .tg-gc{color:#3f8c5f}
      .tg-gh svg{width:12px;height:12px;fill:none;stroke:#56655b;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round;transition:transform .2s}.tg-grp.open .tg-gh svg{transform:rotate(180deg)}
      .tg-grp.open .tg-items li{animation:tgIn .28s ease both}@keyframes tgIn{from{opacity:0;transform:translateY(-4px)}}.tg-items li{display:flex;gap:11px;align-items:flex-start;padding:7px 0;font-size:14px;line-height:1.38}
      .tg-box{flex:none;width:20px;height:20px;border-radius:7px;border:2px solid rgba(29,42,34,.25);margin-top:1px;display:grid;place-items:center;cursor:pointer;transition:all .25s}.tg-box:hover{border-color:#3f8c5f}
      .tg-items li.done .tg-box{background:#3f8c5f;border-color:#3f8c5f}.tg-items li.done .tg-box::after{content:'';width:9px;height:5px;border-left:2.5px solid #fff;border-bottom:2.5px solid #fff;transform:rotate(-45deg) translate(1px,-1px)}.tg-items li.done span{color:#56655b}
      .tg-bar{height:4px;background:rgba(29,42,34,.08);border-radius:4px;margin:8px 0 2px;overflow:hidden}.tg-bar i{display:block;height:100%;background:#3f8c5f;border-radius:4px;transition:width .4s}
      #tg-pill{left:50%;bottom:22px;transform:translateX(-50%);padding:8px 8px 8px 16px;border-radius:999px;display:flex;gap:12px;align-items:center;font:500 14px 'DM Sans'}
      body.wb #tg-guide,body.chat-on #tg-guide,body.wb #tg-list,body.chat-on #tg-list{z-index:8}      /* under an open chat or prototype, never on top of them (her call, 30 Nov 2026) */
      .tg-tip{position:fixed;z-index:69;background:#1d2a22;color:#fff;border-radius:12px;padding:8px 12px;font:500 13.5px 'DM Sans';white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.15);pointer-events:none}
      .tg-tip::before{content:'';position:absolute;width:12px;height:12px;background:inherit;transform:rotate(45deg);border-radius:2px}.tg-tip.left::before{left:-5px;top:50%;margin-top:-6px}.tg-tip.up::before{top:-5px;left:24px}.tg-tip b{font-weight:700}
      body.tg-quiet .dbub.ttl{opacity:0!important;pointer-events:none}
      #tg-choice{left:50%;top:50%;transform:translate(-50%,-50%);width:min(720px,calc(100vw - 32px));padding:24px;max-height:calc(100vh - 40px);overflow:auto}#tg-choice h2{font-size:24px}
      .tg-opts{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}.tg-opt{background:rgba(255,255,255,.75);border:1.5px solid rgba(29,42,34,.08);border-radius:18px;padding:18px;cursor:pointer;display:flex;flex-direction:column;transition:border-color .15s,transform .15s}.tg-opt:hover{border-color:#3f8c5f;background:#fff;transform:translateY(-2px)}
      .tg-thumb{position:relative;height:150px;border-radius:12px;overflow:hidden;margin-bottom:14px;background:#0c0c0d}.tg-thumb canvas,.tg-thumb img{width:100%;height:100%;object-fit:cover;display:block;image-rendering:pixelated}.tg-thumb img{image-rendering:auto}
      .tg-ftag{position:absolute;transform:translate(-50%,-100%);display:flex;align-items:center;gap:4px;background:#fff;border-radius:4px;padding:2px 6px 2px 5px;font:700 9.5px/1.2 'DM Sans';color:#1d2a22;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.25)}.tg-ftag i{width:5px;height:5px;border-radius:1px}
      .tg-opt h3{font:600 18px 'Instrument Sans';margin:0 0 2px}.tg-sub{font:600 14px 'DM Sans';color:#3f8c5f;margin-bottom:6px}
      .tg-pts{list-style:none;margin:4px 0 0;padding:0}.tg-pts li{display:flex;gap:8px;font-size:14px;line-height:1.4;color:#56655b;margin:6px 0}.tg-pts i{font-style:normal;color:#3f8c5f;font-weight:700;width:14px;flex:none}.tg-pts b{color:#1d2a22;font-weight:600}
      .tg-foot{display:flex;align-items:center;margin-top:auto;padding-top:14px;font:600 12.5px 'DM Sans';color:#56655b}.tg-foot b{margin-left:auto;font:600 14px 'DM Sans';color:#3f8c5f}
      #tg-term{left:50%;top:50%;transform:translate(-50%,-50%);width:min(620px,calc(100vw - 32px));padding:24px;max-height:calc(100vh - 40px);overflow:auto}
      .tg-cols{display:flex;gap:18px;align-items:flex-start}.tg-steps{flex:1;min-width:0}.tg-step{display:flex;gap:12px;margin:12px 0}.tg-n{flex:none;width:24px;height:24px;border-radius:50%;background:#1d2a22;color:#fff;font:700 12.5px 'DM Sans';display:grid;place-items:center}
      .tg-code{display:flex;align-items:center;gap:10px;background:#1d2a22;color:#e8efe9;border-radius:12px;padding:10px 10px 10px 14px;margin-top:6px;font:13px/1.5 'Monaspace Neon',monospace}.tg-code span{flex:1;white-space:pre-wrap;word-break:break-word}
      .tg-copy{font:600 12.5px 'DM Sans';border:0;border-radius:8px;background:rgba(255,255,255,.14);color:#fff;padding:6px 10px;cursor:pointer;flex:none}
      .tg-why{margin:10px 0 4px;padding:11px 14px;border-radius:12px;background:#fbfaf7;border:1px solid rgba(29,42,34,.1);font-size:13.5px;line-height:1.5;color:#56655b}.tg-why b{color:#1d2a22}
      .tg-reply{flex:0 0 380px;background:#fbfaf7;border:1px solid rgba(29,42,34,.1);border-radius:14px;padding:12px 14px;font-size:13.5px;line-height:1.45;color:#56655b}.tg-reply p{margin:6px 0}.tg-reply p b{color:#1d2a22}
      .tg-rh{font:600 12px 'DM Sans';color:#c4643c}.tg-rg{margin:8px 0}.tg-rg>b{display:block;font-size:12px;color:#1d2a22;margin-bottom:5px}.tg-chips{display:flex;flex-wrap:wrap;gap:6px}.tg-chips i{font:500 12.5px 'DM Sans';font-style:normal;background:rgba(63,140,95,.1);color:#1d2a22;border-radius:999px;padding:4px 10px}
      #tg-toast{right:70px;bottom:22px;padding:10px 14px;border-radius:14px;font-size:14px}
      .kgcard .tg-again{display:block;width:100%;margin-top:12px;background:#3f8c5f !important;color:#fff !important}
      @media (max-width:760px){.tg-opts,.tg-cols{grid-template-columns:1fr;flex-direction:column}.tg-reply{flex:none;width:100%}}
    </style>`);

    /* ---------- the guide mushroom ---------- */
    const guide = tel('div', '', `<div class="halo"></div><svg viewBox="0 0 96 110" aria-hidden="true"><defs><radialGradient id="tgcap" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffe7a3"/><stop offset=".55" stop-color="#f2b84b"/><stop offset="1" stop-color="#c98a2a"/></radialGradient><linearGradient id="tgstem" x1="0" x2="1"><stop offset="0" stop-color="#fff8ea"/><stop offset="1" stop-color="#e9dcc2"/></linearGradient><radialGradient id="tglamp"><stop offset="0" stop-color="#fffbe6"/><stop offset=".5" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffd25a" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="48" cy="104" rx="26" ry="5" fill="rgba(30,60,20,.25)"/><path d="M35 58 C33 75 32 92 36 103 L60 103 C64 92 63 75 61 58 Z" fill="url(#tgstem)"/><circle cx="42" cy="80" r="2.2" fill="#3a3a3a"/><circle cx="54" cy="80" r="2.2" fill="#3a3a3a"/><path d="M44 87 Q48 91 52 87" stroke="#3a3a3a" stroke-width="1.8" fill="none" stroke-linecap="round"/><ellipse cx="38" cy="86" rx="3" ry="1.8" fill="#f5a7a0" opacity=".7"/><ellipse cx="58" cy="86" rx="3" ry="1.8" fill="#f5a7a0" opacity=".7"/>
      <path d="M8 58 C8 26 28 10 48 10 C68 10 88 26 88 58 C74 64 22 64 8 58 Z" fill="url(#tgcap)"/><circle cx="32" cy="32" r="6" fill="#fff6dc"/><circle cx="58" cy="24" r="4.5" fill="#fff6dc"/><circle cx="70" cy="42" r="5" fill="#fff6dc"/><circle cx="46" cy="46" r="3.5" fill="#fff6dc"/>
      <line x1="66" y1="66" x2="78" y2="74" stroke="#7a5a2a" stroke-width="2" stroke-linecap="round"/><circle cx="80" cy="84" r="14" fill="url(#tglamp)"/><rect x="75" y="76" width="10" height="13" rx="3" fill="#ffe9a6" stroke="#7a5a2a" stroke-width="1.6"/></svg>`);
    guide.id = 'tg-guide'; guide.title = 'Your guide';
    const say = tel('div', 'tg-bub'), list = tel('div', 'tg-bub'), pill = tel('div', 'tg-bub'), choice = tel('div', 'tg-bub'), term = tel('div', 'tg-bub'), toast = tel('div', 'tg-bub');
    say.id = 'tg-say'; list.id = 'tg-list'; pill.id = 'tg-pill'; choice.id = 'tg-choice'; term.id = 'tg-term'; toast.id = 'tg-toast';
    const tips = [0, 1, 2, 3].map(() => tel('div', 'tg-tip'));
    [say, list, pill, choice, term, toast, ...tips].forEach(e => e.hidden = true);
    document.body.append(guide, say, list, pill, choice, term, toast, ...tips);
    const WHO = '<div class="tg-who">✦ Your guide</div>';

    /* ---------- 1 + 2: hello, the folder, the chats ---------- */
    const proj = () => ({ name: D.full || D.label || 'your project', dir: tilde(D.dir), fam: (F[0] && F[0].name) || 'your first prototype' });
    function sayStep(n) {
      const p = proj();
      say.innerHTML = WHO + (n === 0
        ? `<h2>Hi! Welcome to Cozeeclaw.</h2><p>Cozeeclaw turns a project folder on your Mac into a little world. Instead of a terminal and a pile of files, your work grows here, where you can see it, open it and come back to it.</p><p>This meadow <b>is</b> your project folder:</p><div class="tg-folder">📁 ${tesc(p.name)}<small>${tesc(p.dir)}</small></div><p>Every chat you have with Claude grows in the grass. Everything you make together is saved in the folder as normal files, so you can open them in Finder any time.</p><div class="tg-row"><span class="tg-prog">1 of 2</span><span class="tg-sp"></span><button class="tg-btn go">Next</button></div>`
        : `<h2>Your chats grow here</h2><p>Every chat you have with Claude in this folder grows here, as a mushroom or a flower.</p><p>When a chat makes a <b>prototype</b>, the prototype gets its own folder inside your project and floats above its chat:</p><div class="tg-tree"><div>📁 ${tesc(p.name)}</div><div class="i1">📁 outputs</div><div class="i2">📁 ${tesc(p.fam)} <em>← the prototype</em></div></div><p>Every other chat is <b>just a chat</b>: ask, explore, think out loud. Two are already growing so you can try things.</p><div class="tg-row"><span class="tg-prog">2 of 2</span><span class="tg-sp"></span><button class="tg-btn go">Show me around</button></div>`);
      say.querySelector('.go').onclick = () => go(n === 0 ? 'chats' : 'explore');
    }
    function placeTips() {
      const put = (t, html, cls, x, y) => { if (x == null) { t.hidden = true; return; } t.className = 'tg-tip ' + cls; t.innerHTML = html; t.hidden = false; t.style.left = x + 'px'; t.style.top = y + 'px'; };
      const a = UI.plantXY && UI.plantXY('exproto'), b = UI.plantXY && UI.plantXY('exlink'), r = UI.famRect && UI.famRect(0), pj = document.getElementById('proj');
      put(tips[0], '<b>A chat with a prototype</b>', 'left', a ? a[0] + 34 : null, a ? a[1] - 18 : 0);
      put(tips[1], '<b>Its prototype</b> · a folder in your project', 'left', r && r.width > 4 ? r.left + r.width + 14 : null, r ? r.top + r.height / 2 - 17 : 0);
      put(tips[2], '<b>Just a chat</b> · no prototype', 'left', b ? b[0] + 30 : null, b ? b[1] - 18 : 0);
      const pr = pj && pj.getBoundingClientRect(); put(tips[3], 'Each folder is its own meadow. Switch here.', 'up', pr ? pr.left + 8 : null, pr ? pr.bottom + 12 : 0);
    }

    /* ---------- 3: have a look around ---------- */
    const done = new Set(TS.done);
    const mark = k => { if (done.has(k)) return; done.add(k); TS.done = [...done]; tsave(); openGroup = -1; if (TS.stage === 'explore') drawList(); };
    function drawList() {
      const first = GROUPS.findIndex(g => g[1].some(([k]) => !done.has(k))), on = openGroup >= 0 ? openGroup : first;      /* the fun group opens by itself only once the rest is done */
      list.innerHTML = WHO + '<h2>Have a look around</h2>' + GROUPS.map(([name, its, fun], gi) => { const n = its.filter(([k]) => done.has(k)).length, all = n === its.length;
        return `<div class="tg-grp${gi === on ? ' open' : ''}${all ? ' all' : ''}" data-g="${gi}"><button class="tg-gh" type="button"><span class="tg-gn">${name}</span><span class="tg-gc">${all ? '✓ done' : fun ? 'optional' : n + ' of ' + its.length}</span><svg viewBox="0 0 12 12"><path d="M3 4.5l3 3 3-3"/></svg></button>`
          + `<ul class="tg-items">${its.map(([k, t]) => `<li data-k="${k}" class="${done.has(k) ? 'done' : ''}"><span class="tg-box" title="Tick by hand"></span><span>${t}</span></li>`).join('')}</ul></div>`; }).join('')
        + `<div class="tg-bar"><i style="width:${got() / COUNTED.length * 100}%"></i></div><div class="tg-row"><span class="tg-prog">${got()} of ${COUNTED.length}</span><span class="tg-sp"></span><button class="tg-btn${got() >= 3 ? ' go' : ''}">I’ve looked around</button></div>`;
      list.querySelectorAll('.tg-box').forEach(bx => bx.onclick = () => { const k = bx.parentNode.dataset.k; done.has(k) ? done.delete(k) : done.add(k); TS.done = [...done]; tsave(); drawList(); });
      list.querySelectorAll('.tg-gh').forEach(h => h.onclick = () => { const g = +h.parentNode.dataset.g; openGroup = g === on ? GROUPS.length : g; drawList(); });      /* a group's title opens it (and closes the one that was open) */
      list.querySelector('.tg-row .tg-btn').onclick = () => { TS.from = 'explore'; go('choice'); };      /* only from here does the next card have a way back to the tour */
    }
    /* noticing what the person really does (polled; each tick happens once) */
    const before = new Set((D.chats || []).map(c => c.id));
    const exFam = ((D.chats || []).find(c => c.id === 'exproto') || {}).fam || '';      /* the example prototype (tools/starter-chats.json) */
    addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="http"]'); if (e.target.closest && e.target.closest('#chat [data-k="new"], #chat .tile[data-f]')) mark('start'); if (e.target.closest && e.target.closest('#tod button[data-t]')) mark('time'); if (a && a.closest('#chat')) mark('link'); }, true);
    const chatOpen = () => { const c = document.getElementById('chat'); return !!(c && c.classList.contains('on')) || wb !== null; };
    setInterval(() => {
      if (!TOUR_HERE) return;
      try { if (wb !== null) mark('proto'); } catch (e) {}
      try { if ((D.chats || []).some(c => !c.hidden && !EXAMPLES.includes(c.id) && !before.has(c.id) && !(exFam && c.fam === exFam))) mark('plant'); } catch (e) {}
      try { if (exFam && (D.chats || []).some(c => c.fam === exFam && !EXAMPLES.includes(c.id))) mark('bringback'); } catch (e) {}
      try { if ((D.chats || []).some(c => c.fam && c.fam !== exFam && !before.has(c.id))) mark('start'); } catch (e) {}      /* a new chat that now has a prototype of its own */      /* a new chat on the example prototype: it came back from Put away */
      try { if (typeof AWAY !== 'undefined' && AWAY.length) mark('putaway'); } catch (e) {}
      if (document.querySelector('.dbub.kask.on')) mark('kitten');
      try { if (UI.musicOn && UI.musicOn()) mark('dj'); } catch (e) {}
      if (document.querySelector('#kgcard.on')) mark('keys');
      if (TS.stage === 'explore') { const open = chatOpen(); if (!tucking) list.hidden = open || listShut; pill.hidden = !open; guide.classList.toggle('small', open); if (open) pill.querySelector('span').textContent = `Tour · ${got()} of ${COUNTED.length} done`; }
      if (TS.stage === 'chats') placeTips();
    }, 500);
    pill.innerHTML = '<span></span><button class="tg-btn go">Back to the meadow</button>';
    pill.querySelector('button').onclick = () => { try { if (wb !== null && typeof leave === 'function') leave(); } catch (e) {} try { UI.chat(false); } catch (e) {} };

    /* ---------- 4: make it yours ---------- */
    choice.innerHTML = WHO + `<h2>Want to make this place your own?</h2><p>Pick how far you want to go.</p><div class="tg-opts">
      <div class="tg-opt" data-pick="remix"><div class="tg-thumb"><canvas width="190" height="119"></canvas><div class="tg-ftag" style="left:25%;top:52%"><i style="background:#5b8cff"></i>My first prototype</div><div class="tg-ftag" style="left:65%;top:52%"><i style="background:#ff9f2e"></i>Calmer inbox</div><div class="tg-ftag" style="left:42%;top:22%"><i style="background:#8e8e93"></i>Copy ideas</div></div>
        <h3>Remix this world</h3><div class="tg-sub">Same tools, new world</div><ul class="tg-pts"><li><i>✓</i><span><b>Stays:</b> every tool, right where it is here: chats, versions, sizes, comments, recording</span></li><li><i>✎</i><span><b>You change:</b> what you see and hear: the place, the creatures, the art style, the sounds</span></li><li><i>✦</i><span><b>How it starts:</b> Claude asks what kind of place feels like yours, shows you a few sketches, then builds it</span></li></ul>
        <div class="tg-foot">About an hour<b>Remix it →</b></div></div>
      <div class="tg-opt" data-pick="build"><div class="tg-thumb"><img src="tour/helix.jpg" alt=""></div>
        <h3>Build your own</h3><div class="tg-sub">Your tools, new world</div><ul class="tg-pts"><li><i>✓</i><span><b>Stays:</b> the same tools, ready to use, but nothing is laid out for you</span></li><li><i>✎</i><span><b>You change:</b> which tools you keep and how they fit together, like several chats on one prototype, or tools in a dock</span></li><li><i>✦</i><span><b>How it starts:</b> Claude asks how you work, then builds the smallest version first. It looks plain until you style it</span></li></ul>
        <div class="tg-foot">A few sessions<b>Build it →</b></div></div></div>
      <div class="tg-row"><button class="tg-btn go" data-a="back">← Back to the tour</button><span class="tg-prog">Not sure? Start with a remix.</span><span class="tg-sp"></span><button class="tg-btn" data-a="notyet">Not yet</button></div>`;
    (function drawPond(c) {      /* the pixel pond: a remix of the meadow, drawn here so it needs no picture file */
      const x = c.getContext('2d'), W = 190, H = 119; let seed = 7; const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280, px = (a, b, w, h, col) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
      px(0, 0, W, H, '#3d7fa6'); for (let i = 0; i < 260; i++) px((rnd() * W) | 0, 22 + (rnd() * (H - 30)) | 0, 2 + (rnd() * 3 | 0), 1, rnd() < .5 ? '#5a9cc2' : '#326d93');
      for (let xx = 0; xx < W; xx++) { const h = 18 + Math.round(Math.sin(xx / 9) * 2 + Math.sin(xx / 4)); px(xx, 0, 1, h, '#62a84d'); px(xx, h, 1, 2, '#4d8a3b'); }
      for (let i = 0; i < 40; i++) { const a = (rnd() * W) | 0, h = 4 + (rnd() * 6 | 0); px(a, 18 - h, 1, h, '#3f7a30'); }
      for (let xx = 0; xx < W; xx++) { const h = 6 + Math.round(Math.sin(xx / 7) * 1.5); px(xx, H - h, 1, h, '#62a84d'); px(xx, H - h - 1, 1, 1, '#4d8a3b'); }
      const pad = (a, b, r, fl) => { for (let yy = -r; yy <= r; yy++) for (let xx = -r - 2; xx <= r + 2; xx++) if ((xx * xx) / ((r + 2) * (r + 2)) + (yy * yy) / (r * r) <= 1 && !(xx > 0 && Math.abs(yy) < 1)) px(a + xx, b + yy, 1, 1, '#4f9a3c'); if (fl) { px(a - 1, b - 1, 3, 2, '#f4a6c0'); px(a, b - 2, 1, 1, '#fff'); } };
      pad(14, 40, 4, true); pad(150, 34, 3, false); pad(96, 96, 4, true); pad(22, 96, 3, false); pad(160, 82, 5, false);
      px(156, 77, 8, 4, '#2c2c2c'); px(158, 78, 3, 2, '#c0392b'); px(165, 78, 5, 4, '#7cc35a'); px(166, 76, 3, 2, '#7cc35a'); px(166, 76, 1, 1, '#000'); px(168, 76, 1, 1, '#000');
      const fish = (a, b, body, spot) => { px(a, b, 10, 4, body); px(a + 1, b - 1, 7, 1, body); px(a + 1, b + 4, 7, 1, body); px(a - 3, b - 1, 3, 2, body); px(a - 3, b + 3, 3, 2, body); px(a + 3, b + 1, 3, 2, spot); px(a + 8, b + 1, 1, 1, '#000'); };
      for (let k = 0; k < 360; k += 12) { const a = k * Math.PI / 180; px(46 + Math.round(Math.cos(a) * 14), 72 + Math.round(Math.sin(a) * 8), 1, 1, '#8ec3de'); }
      fish(42, 70, '#f08a3c', '#fff'); fish(118, 70, '#e9c46a', '#f6e7b0'); fish(76, 32, '#e86a8a', '#ffd6e0');
      px(178, 64, 2, 40, '#c9c9c9'); px(171, 60, 9, 6, '#d9dde0'); px(172, 52, 2, 9, '#d9dde0'); px(170, 50, 4, 3, '#d9dde0'); px(166, 51, 4, 1, '#e0a030'); px(171, 50, 1, 1, '#000'); px(173, 66, 1, 22, '#9a9a9a'); px(176, 66, 1, 22, '#9a9a9a');
    })(choice.querySelector('canvas'));
    choice.querySelectorAll('.tg-opt').forEach(o => o.onclick = () => { TS.pick = o.dataset.pick; tsave(); go('term'); });
    choice.querySelector('[data-a="back"]').onclick = () => { listShut = false; go('explore'); };      /* came here by accident: back to the tour where it was, ticks kept (her ask, 7 Dec 2026) */
    choice.querySelector('[data-a="notyet"]').onclick = () => go('done');      /* closing it ends the tour: the guide leaves; ? → Take the tour again brings it back (her call, 30 Nov 2026) */

    /* ---------- 5: build it in Claude Code ---------- */
    function drawTerm() {
      const pick = TS.pick === 'build' ? 'build' : 'remix', cmd = 'cd ~/.cozeeclaw && claude';      /* the installer always links ~/.cozeeclaw to this copy */
      term.innerHTML = WHO + `<h2>${pick === 'remix' ? 'Let’s remix it, in Claude Code' : 'Let’s build it, in Claude Code'}</h2>
        <div class="tg-why"><b>Why Terminal, not a chat here?</b> Chats in the meadow work inside your project folder, on the things you make. Cozeeclaw itself lives in its own folder, so to change the world and its tools, Claude has to start there. And if something breaks while you’re changing it, your Terminal chat keeps going.</div><div class="tg-cols"><div class="tg-steps">
        <div class="tg-step"><div class="tg-n">1</div><div>Open <b>Terminal</b>, or wherever you usually use Claude Code (Codex works too).</div></div>
        <div class="tg-step"><div class="tg-n">2</div><div>Go to Cozeeclaw’s folder and start Claude:<div class="tg-code"><span>${tesc(cmd)}</span><button class="tg-copy">Copy</button></div></div></div>
        <div class="tg-step"><div class="tg-n">3</div><div>Send this as your first message:<div class="tg-code"><span>${tesc(FIRST[pick])}</span><button class="tg-copy">Copy</button></div></div></div>
        <div class="tg-step"><div class="tg-n">4</div><div>Reload Cozeeclaw to see your changes. Your world gets its own button up top, next to Meadow.</div></div></div>
        </div>
        <div class="tg-row"><button class="tg-btn q" data-a="back">Back</button><span class="tg-sp"></span><button class="tg-btn go" data-a="done">Done, I’m off to build</button></div>`;
      term.querySelectorAll('.tg-copy').forEach(b => b.onclick = () => { try { navigator.clipboard.writeText(b.previousElementSibling.textContent); } catch (e) {} b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1200); });
      term.querySelector('[data-a="back"]').onclick = () => go('choice');
      term.querySelector('[data-a="done"]').onclick = () => go('done');
    }

    /* ---------- moving between steps ---------- */
    const quiet = on => B0.classList.toggle('tg-quiet', on);
    function go(stage) {
      if (!TOUR_HERE) {      /* another world: only the + card and its Claude Code steps, and the tour's own place is left as it was */
        [say, list, pill, choice, term, toast, ...tips].forEach(e => e.hidden = true); quiet(false);
        if (stage === 'choice') { choice.querySelector('[data-a="back"]').hidden = true; choice.hidden = false; }
        if (stage === 'term') { drawTerm(); term.hidden = false; }
        return;
      }
      TS.stage = stage; tsave();
      [say, list, pill, choice, term, toast, ...tips].forEach(e => e.hidden = true); quiet(false);
      guide.className = stage === 'done' ? 'gone' : stage === 'notyet' ? 'up small' : 'up';
      if (stage === 'arrive') { guide.className = ''; setTimeout(() => { guide.className = 'up'; setTimeout(() => { if (TS.stage === 'arrive') { sayStep(0); say.hidden = false; } }, 550); }, 900); }
      if (stage === 'chats') { sayStep(1); say.hidden = false; quiet(true); placeTips(); }
      if (stage === 'explore') { drawList(); list.hidden = false; }
      if (stage === 'choice') { choice.querySelector('[data-a="back"]').hidden = TS.from !== 'explore'; choice.hidden = false; }
      if (stage === 'term') { drawTerm(); term.hidden = false; }
      if (stage === 'done') { toast.innerHTML = '<b>That’s the tour!</b><br>Make a new world any time with <b>+</b> up top.<br>Take the tour again from <b>?</b> in the corner.'; setTimeout(() => { toast.hidden = false; setTimeout(() => toast.hidden = true, 7000); }, 900); }
    }
    guide.onclick = () => { if (TS.stage === 'notyet' || TS.stage === 'done') { TS.from = ''; go('choice'); } else if (TS.stage === 'explore' && !chatOpen()) { listShut = !listShut; clearTimeout(tucking);
        if (listShut) { list.classList.add('tg-tuck'); tucking = setTimeout(() => { list.hidden = true; list.classList.remove('tg-tuck'); tucking = 0; }, 230); }      /* it shrinks back into the guide… */
        else { list.classList.add('tg-tuck'); list.hidden = false; void list.offsetWidth; list.classList.remove('tg-tuck'); tucking = 0; } } };      /* …and springs back out of it */      /* the guide hides and brings back the checklist (her ask, 30 Nov 2026) */
    addEventListener('keydown', e => { if (e.key === 'Escape' && (TS.stage === 'choice' || TS.stage === 'term')) go('done'); });

    /* the + in the top-right bar (next to the worlds): make a new world, any time */
    { const tod = document.getElementById('tod'), sep = tod && tod.querySelector('.todsep');
      if (sep) { const b = tel('button', '', '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>'); b.title = 'New world'; b.onclick = e => { e.stopPropagation(); TS.from = ''; go('choice'); }; sep.before(b); } }
    /* the shortcut card (?) gets "Take the tour again" */
    { const card = document.getElementById('kgcard'); if (card && TOUR_HERE) { const b = tel('button', 'tg-btn tg-again', 'Take the tour again'); b.onclick = () => { done.clear(); TS.done = []; TS.pick = ''; card.classList.remove('on'); go('arrive'); }; card.append(b); } }      /* only in Meadow: a world someone made has no tour button at all (her call, 30 Nov 2026) */

    if (!TOUR_HERE) {} else if (TS.stage === 'done') guide.className = 'gone'; else go(TS.stage === 'chats' ? 'chats' : TS.stage);
  }
