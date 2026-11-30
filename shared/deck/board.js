/* A whiteboard for a slide: pen, sticky notes, undo, clear. No server.
 *
 *   DeckBoard.mount(box, ctx, { key, heading:{en,cs}, seed:[{text,c,x,y}], seedCols, small })     inside a slide's render(box, ctx)
 *   DeckBoard.mount(box, ctx, { pairOnly:true })                                      the pairing panel alone, for a slide at the start
 *   DeckBoard.mount(box, { lang, mode:"page" }, { key })                           on a page of its own (board.html)
 * A paired computer follows the board that is on show (the slide computer announces it), so pairing is done once.
 *
 * Windows of the same computer (presenter view, projector window) follow each other through a BroadcastChannel.
 * Another computer joins by a pairing code: the slide computer shows a code, the other computer enters it and shows an
 * answer code, which is entered back on the slide computer (WebRTC, nothing goes through a server; a public STUN address
 * is asked only to find the network route). The slide computer also shows a QR code of a link that opens board.html with
 * the code filled in, and can scan the answer with a camera (qrcode.js and jsQR.js from assets/vendor/ draw and read the codes). The board keeps what was drawn in this browser for 12 hours.
 * Operations (stroke, note, move, text, del, clear) have unique ids, so the same one arriving twice does nothing.
 */
(function () {
  "use strict";
  var W = 1152, H = 380, KEEP_MS = 12 * 3600 * 1000;
  var COLORS = ["ink", "hi", "bad", "dim"];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function uid() { return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4); }
  function pick(v, lang) { return v && typeof v === "object" ? (v[lang] || v.en || "") : (v || ""); }
  function cssVar(n, fb) { var v = getComputedStyle(document.documentElement).getPropertyValue("--" + n).trim(); return v || fb; }
  function colorOf(c) { return { ink: cssVar("stage-fg", "#f2f8f9"), hi: cssVar("stage-hi", "#ffd166"), bad: cssVar("stage-bad", "#ff8a80"), dim: cssVar("stage-dim", "#9fc2c8") }[c] || "#fff"; }

  /* ---------- the store: one log of operations per board key, shared by every mounted board, window and peer ---------- */
  var boards = {}, peers = [], statusFns = [], showFns = [], lastKey = null;
  function announce(key) { lastKey = key; peers.forEach(function (p) { if (p.ch && p.ch.readyState === "open") try { p.ch.send(JSON.stringify({ k: "show", key: key })); } catch (e) {} }); }
  function board(key) {
    if (boards[key]) return boards[key];
    var b = { key: key, ops: [], seen: {}, strokes: [], notes: {}, subs: [], bc: null, saveT: null };
    boards[key] = b;
    try { var v = JSON.parse(localStorage.getItem("dk-board:" + key) || "null"); if (v && v.t && Date.now() - v.t < KEEP_MS) v.ops.forEach(function (o) { apply(b, o); }); } catch (e) {}
    try {
      b.bc = new BroadcastChannel("dk-board:" + key);
      b.bc.onmessage = function (m) { receive(b, m.data, "bc"); };
      b.bc.postMessage({ k: "hello" });
    } catch (e) {}
    return b;
  }
  function apply(b, op) {
    if (!op || !op.id || b.seen[op.id]) return false;
    b.seen[op.id] = 1; b.ops.push(op);
    if (op.t === "stroke") b.strokes.push(op);
    else if (op.t === "note") b.notes[op.id] = { id: op.id, x: op.x, y: op.y, text: op.text || "", c: op.c || "hi" };
    else if (op.t === "move" && b.notes[op.nid]) { b.notes[op.nid].x = op.x; b.notes[op.nid].y = op.y; }
    else if (op.t === "text" && b.notes[op.nid]) b.notes[op.nid].text = op.text;
    else if (op.t === "del") { delete b.notes[op.target]; b.strokes = b.strokes.filter(function (s) { return s.id !== op.target; }); }
    else if (op.t === "clear") { b.strokes = []; b.notes = {}; }
    return true;
  }
  function changed(b) {
    b.subs.forEach(function (f) { f(); });
    clearTimeout(b.saveT);
    b.saveT = setTimeout(function () { try { localStorage.setItem("dk-board:" + b.key, JSON.stringify({ t: Date.now(), ops: b.ops })); } catch (e) {} }, 400);
  }
  function sendAll(b, msg, except) {
    if (b.bc && except !== "bc") try { b.bc.postMessage(msg); } catch (e) {}
    peers.forEach(function (p) { if (p !== except && p.ch && p.ch.readyState === "open") try { p.ch.send(JSON.stringify(Object.assign({ key: b.key }, msg))); } catch (e) {} });
  }
  function commit(b, op) { op.id = op.id || uid(); if (apply(b, op)) { sendAll(b, { k: "op", op: op }); changed(b); } return op; }
  function receive(b, msg, from) {
    if (!msg) return;
    if (msg.k === "op") { if (apply(b, msg.op)) { sendAll(b, msg, from); changed(b); } }
    else if (msg.k === "state") { var any = false; (msg.ops || []).forEach(function (o) { if (apply(b, o)) any = true; }); if (any) { sendAll(b, { k: "op-batch", ops: msg.ops }, from); changed(b); } }
    else if (msg.k === "op-batch") { var an = false; (msg.ops || []).forEach(function (o) { if (apply(b, o)) an = true; }); if (an) changed(b); }
    else if (msg.k === "hello") { if (from === "bc") try { b.bc.postMessage({ k: "state", ops: b.ops }); } catch (e) {} else if (from && from.ch) try { from.ch.send(JSON.stringify({ key: b.key, k: "state", ops: b.ops })); } catch (e) {} }
  }

  /* ---------- pairing (WebRTC with codes) ---------- */
  function enc(text) {
    if (!window.CompressionStream) return Promise.resolve("0" + btoa(unescape(encodeURIComponent(text))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    return new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer().then(function (buf) {
      var s = ""; new Uint8Array(buf).forEach(function (c) { s += String.fromCharCode(c); });
      return "1" + btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    });
  }
  function dec(code) {
    code = String(code).replace(/\s+/g, "");
    var mode = code.charAt(0), b64 = code.slice(1).replace(/-/g, "+").replace(/_/g, "/"); while (b64.length % 4) b64 += "=";
    if (mode === "0") return Promise.resolve(decodeURIComponent(escape(atob(b64))));
    var bin = atob(b64), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Response(new Blob([arr]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
  }
  function gathered(pc) {
    return new Promise(function (resolve) {
      if (pc.iceGatheringState === "complete") return resolve();
      var t = setTimeout(done, 3000);
      function done() { clearTimeout(t); pc.removeEventListener("icegatheringstatechange", chk); resolve(); }
      function chk() { if (pc.iceGatheringState === "complete") done(); }
      pc.addEventListener("icegatheringstatechange", chk);
    });
  }
  function newPeer() {
    var pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] }), p = { pc: pc, ch: null };
    pc.onconnectionstatechange = function () { if (pc.connectionState === "failed" || pc.connectionState === "closed" || pc.connectionState === "disconnected") { peers = peers.filter(function (x) { return x !== p; }); tellStatus(); } };
    return p;
  }
  function wireChannel(p, ch) {
    p.ch = ch;
    ch.onopen = function () {
      if (peers.indexOf(p) < 0) peers.push(p);
      Object.keys(boards).forEach(function (k) { try { ch.send(JSON.stringify({ key: k, k: "state", ops: boards[k].ops })); } catch (e) {} });
      if (lastKey) try { ch.send(JSON.stringify({ k: "show", key: lastKey })); } catch (e) {}
      tellStatus();
    };
    ch.onclose = function () { peers = peers.filter(function (x) { return x !== p; }); tellStatus(); };
    ch.onmessage = function (m) { try { var d = JSON.parse(m.data); if (d.k === "show") { showFns.forEach(function (f) { f(d.key); }); return; } receive(board(d.key), d, p); } catch (e) {} };
  }
  function makeOffer() {
    var p = newPeer(); wireChannel(p, p.pc.createDataChannel("board"));
    return p.pc.createOffer().then(function (o) { return p.pc.setLocalDescription(o); }).then(function () { return gathered(p.pc); })
      .then(function () { return enc(JSON.stringify(p.pc.localDescription)); }).then(function (code) { return { peer: p, code: code }; });
  }
  function finishOffer(p, answerCode) { return dec(answerCode).then(function (t) { return p.pc.setRemoteDescription(JSON.parse(t)); }); }
  function makeAnswer(offerCode) {
    var p = newPeer(); p.pc.ondatachannel = function (e) { wireChannel(p, e.channel); };
    return dec(offerCode).then(function (t) { return p.pc.setRemoteDescription(JSON.parse(t)); }).then(function () { return p.pc.createAnswer(); })
      .then(function (a) { return p.pc.setLocalDescription(a); }).then(function () { return gathered(p.pc); })
      .then(function () { return enc(JSON.stringify(p.pc.localDescription)); });
  }
  function tellStatus() { statusFns.forEach(function (f) { f(peers.length); }); }

  /* ---------- the board on a slide ---------- */
  var cssDone = false;
  function injectCss() {
    if (cssDone) return; cssDone = true;
    var s = document.createElement("style");
    s.textContent = ".dkb{flex-shrink:0;position:relative;width:100%;aspect-ratio:" + W + "/" + H + ";border:4px solid var(--stage-dim,#9fc2c8);border-radius:18px;background:color-mix(in srgb,var(--stage-fg,#fff) 7%,var(--stage,#0b2a30));overflow:hidden;touch-action:none}" +
      ".dkb canvas{position:absolute;inset:0;width:100%;height:100%}.dkb .dkb-notes{position:absolute;inset:0;pointer-events:none}" +
      ".dkb-note{position:absolute;min-width:150px;max-width:300px;padding:8px 12px;border-radius:6px;font-size:24px;line-height:1.15;color:var(--stage,#0b2a30);pointer-events:auto;cursor:grab;touch-action:none;user-select:none;box-shadow:0 3px 0 rgba(0,0,0,.25);word-break:break-word}" +
      ".dkb-note textarea{font:inherit;color:inherit;background:transparent;border:0;outline:0;resize:none;width:100%;min-height:1.3em;padding:0;display:block}" +
      ".dkb-free{aspect-ratio:auto;min-height:400px;overflow:visible}.dkb-free .dkb-pair{position:relative;inset:auto;font-size:19px}.dkb-free .dkb-pair p,.dkb-free .dkb-pair button{font-size:19px!important}.dkb-free .dkb-pairgrid{grid-template-columns:220px minmax(0,1fr)}.dkb-small .dkb-note{font-size:18px;min-width:110px;max-width:182px;padding:5px 9px}.dkb-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.dkb-tools button{font-size:22px;padding:4px 16px}" +
      ".dkb-tools button[aria-pressed=true]{background:var(--stage-fg,#fff);color:var(--stage,#0b2a30);border-color:var(--stage-fg,#fff)}" +
      ".dkb-sw{width:38px;height:38px;border-radius:50%!important;padding:0!important;border:4px solid transparent!important}.dkb-sw[aria-pressed=true]{border-color:var(--stage-fg,#fff)!important}" +
      ".dkb-pair{position:absolute;inset:0;background:color-mix(in srgb,var(--stage,#0b2a30) 96%,transparent);padding:16px 24px;display:grid;gap:10px;align-content:start;overflow:auto;font-size:26px;z-index:4}" +
      ".dkb-pair textarea{width:100%;height:84px;font:15px/1.25 monospace;background:transparent;color:var(--stage-fg,#fff);border:2px solid var(--stage-dim,#9fc2c8);border-radius:8px;word-break:break-all;box-sizing:border-box}" +
      ".dkb-pair p{font-size:26px!important;line-height:1.2!important;margin:0}.dkb-pair button{font-size:26px!important;padding:5px 20px!important}" +
      ".dkb-pairgrid{display:grid;grid-template-columns:260px minmax(0,1fr);gap:22px;align-items:start}.dkb-pairgrid>div{display:grid;gap:10px;align-content:start}" +
      ".dkb-pair{color:var(--stage-fg,#fff)}.dkb-pair button{font-family:inherit;font-weight:700;color:var(--stage-fg,#fff);background:transparent;border:3px solid var(--stage-dim,#9fc2c8);border-radius:999px;cursor:pointer;align-self:start}.dkb-pair button:hover{border-color:var(--stage-hi,#ffd166)}.dkb-free .dkb-qr{width:220px!important}.dkb-free .dkb-pair{border-radius:12px;padding:14px 18px}.dkb-qr{background:#fff;border-radius:10px;overflow:hidden}.dkb-scan{position:absolute;inset:0;background:#000;z-index:6;display:grid;justify-items:center;align-content:center;gap:12px}.dkb-scan video{max-height:330px;max-width:90%}" +
      ".dkb-stat{font-size:22px;color:var(--stage-dim,#9fc2c8)}";
    document.head.appendChild(s);
  }

  function mount(box, ctx, opts) {
    injectCss();
    var lang = ctx.lang === "cs" ? "cs" : "en", key = opts.key || "board", b = board(key), preview = !!ctx.preview;
    var T = lang === "cs" ? { pen: "Pero", note: "Post-it", move: "Přesun", undo: "Zpět", clear: "Smazat vše", sure: "Opravdu?", pair: "Spárovat další počítač", show: "Ukázat kód", enter: "Zadat kód", copy: "Kopírovat", close: "Zavřít", connected: "Připojeno počítačů", none: "Žádný další počítač", ph: "Napište…", scan: "Skenovat kamerou", cancel: "Zrušit", nocam: "Kamera není k dispozici. Vložte kód ručně." }
                                : { pen: "Pen", note: "Note", move: "Move", undo: "Undo", clear: "Clear all", sure: "Sure?", pair: "Pair another computer", show: "Show a code", enter: "Enter a code", copy: "Copy", close: "Close", connected: "Computers connected", none: "No other computer", ph: "Type…", scan: "Scan with camera", cancel: "Cancel", nocam: "No camera is available. Enter the code by hand." };
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    var wrap = el("div", "dkb"); wrap.id = "board-" + (opts.pairOnly ? "pair" : key);
    if (!preview && !opts.pairOnly) announce(key);
    var cv = el("canvas"); var notesLayer = el("div", "dkb-notes");
    wrap.appendChild(cv); wrap.appendChild(notesLayer); box.appendChild(wrap);
    if (opts.small) wrap.classList.add("dkb-small");
    if (opts.free) wrap.classList.add("dkb-free");   // a panel of the presenter view: as high as its content, not a slide-shaped board
    var tool = "pen", color = "ink", mine = [], drawing = null, pendingNote = null, ctx2 = cv.getContext("2d");
    // seed notes once, on the first mount of this key (deterministic ids, so every window agrees)
    if (opts.seed && !b.seeded && !b.ops.length && !preview) {   // not in the small preview: the seed may depend on what happened on the slides before
      if (typeof opts.seed === "function") opts.seed = opts.seed();
      b.seeded = true;
      opts.seed.forEach(function (n, i) { var cols = opts.seedCols || Math.ceil(Math.sqrt(opts.seed.length * 2.4)), cx = i % cols, cy = Math.floor(i / cols), rows = Math.ceil(opts.seed.length / cols);
        apply(b, { id: "seed-" + key + "-" + i, t: "note", x: n.x != null ? n.x : 12 + cx * ((W - 24) / cols), y: n.y != null ? n.y : 10 + cy * ((H - 70) / rows), text: pick(n.text || n, lang), c: n.c || "hi" }); });
      changed(b);
    }
    function size() { var r = cv.getBoundingClientRect(), w = Math.max(1, cv.offsetWidth), d = Math.min(2, window.devicePixelRatio || 1); cv.width = w * d; cv.height = Math.round(w * H / W * d); ctx2.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); }
    function drawStroke(s) {
      ctx2.strokeStyle = colorOf(s.c); ctx2.lineWidth = 4; ctx2.lineCap = "round"; ctx2.lineJoin = "round"; ctx2.beginPath();
      s.pts.forEach(function (p, i) { if (i === 0) ctx2.moveTo(p[0], p[1]); else ctx2.lineTo(p[0], p[1]); });
      if (s.pts.length === 1) ctx2.lineTo(s.pts[0][0] + .1, s.pts[0][1]); ctx2.stroke();
    }
    var noteEls = {};
    function redraw() {
      size(); ctx2.clearRect(0, 0, W, H); b.strokes.forEach(drawStroke); if (drawing) drawStroke(drawing);
      Object.keys(noteEls).forEach(function (id) { if (!b.notes[id]) { noteEls[id].remove(); delete noteEls[id]; } });
      Object.keys(b.notes).forEach(function (id) {
        var n = b.notes[id], e = noteEls[id];
        if (!e) { e = noteEls[id] = el("div", "dkb-note"); notesLayer.appendChild(e); wireNote(e, id); }
        var bg = colorOf(n.c === "ink" ? "ink" : n.c); e.style.background = bg;
        e.style.left = (n.x / W * 100) + "%"; e.style.top = (n.y / H * 100) + "%";
        if (!e.querySelector("textarea")) e.textContent = n.text || "";
      });
    }
    function pos(e) { var r = wrap.getBoundingClientRect(); return [Math.round((e.clientX - r.left) * W / r.width), Math.round((e.clientY - r.top) * H / r.height)]; }
    function wireNote(e, id) {
      var d = null;
      e.addEventListener("pointerdown", function (ev) { if (tool === "pen" || e.querySelector("textarea")) return; ev.stopPropagation(); e.setPointerCapture(ev.pointerId); var p = pos(ev), n = b.notes[id]; d = { dx: p[0] - n.x, dy: p[1] - n.y, moved: false }; });
      e.addEventListener("pointermove", function (ev) { if (!d) return; var p = pos(ev), n = b.notes[id]; d.moved = true; n.x = Math.max(0, Math.min(W - 160, p[0] - d.dx)); n.y = Math.max(0, Math.min(H - 40, p[1] - d.dy)); e.style.left = n.x / W * 100 + "%"; e.style.top = n.y / H * 100 + "%"; });
      e.addEventListener("pointerup", function () { if (!d) return; var n = b.notes[id], mv = d.moved; d = null; if (mv) { var o = { t: "move", nid: id, x: Math.round(n.x), y: Math.round(n.y) }; commit(b, o); } else edit(id); });
    }
    function edit(id) {
      var e = noteEls[id], n = b.notes[id]; if (!e || !n || e.querySelector("textarea")) return;
      var ta = el("textarea"); ta.value = n.text; ta.placeholder = T.ph; ta.rows = 1; e.textContent = ""; e.appendChild(ta); ta.focus(); ta.select();
      function done() { var v = ta.value.trim(); e.textContent = ""; if (!v && !n.text) { var o = commit(b, { t: "del", target: id }); } else if (v !== n.text) commit(b, { t: "text", nid: id, text: v }); redraw(); }
      ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; });
      ta.addEventListener("blur", done); ta.addEventListener("keydown", function (k) { if (k.key === "Escape" || (k.key === "Enter" && !k.shiftKey)) { k.preventDefault(); ta.blur(); } });
    }
    wrap.addEventListener("pointerdown", function (e) {
      if (preview || e.target.closest(".dkb-pair")) return;
      if (tool === "pen") { wrap.setPointerCapture(e.pointerId); drawing = { id: uid(), t: "stroke", c: color, pts: [pos(e)] }; redraw(); }
      else if (tool === "note" && (e.target === wrap || e.target === cv)) { pendingNote = pos(e); }
    });
    wrap.addEventListener("pointermove", function (e) { if (!drawing) return; var p = pos(e), l = drawing.pts[drawing.pts.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) > 2) { drawing.pts.push(p); redraw(); } });
    function endStroke() {
      if (pendingNote) {   // the note is made on release, so the browser's own focus change on press cannot close the editor at once
        var p = pendingNote; pendingNote = null;
        var o = commit(b, { t: "note", x: Math.max(0, Math.min(W - 170, p[0] - 40)), y: Math.max(0, Math.min(H - 50, p[1] - 20)), text: "", c: color === "ink" ? "hi" : color });
        mine.push(o.id); redraw(); setTimeout(function () { edit(o.id); }, 30); setTool("move"); return;
      }
      if (!drawing) return; var s = drawing; drawing = null; commit(b, s); mine.push(s.id);
    }
    wrap.addEventListener("pointerup", endStroke); wrap.addEventListener("pointercancel", function () { pendingNote = null; endStroke(); });

    var tools = el("div", "dkb-tools"), btn = {};
    function mk(txt, id) { var x = el("button", "", txt); x.type = "button"; x.id = id; tools.appendChild(x); return x; }
    var bPen = mk(T.pen, "bd-pen"), bNote = mk(T.note, "bd-note"), bMove = mk(T.move, "bd-move");
    var sw = COLORS.map(function (c) { var x = el("button", "dkb-sw"); x.type = "button"; x.setAttribute("aria-label", c); x.style.background = colorOf(c); x.dataset.c = c; x.addEventListener("click", function () { color = c; paintTools(); }); tools.appendChild(x); return x; });
    var bUndo = mk(T.undo, "bd-undo"), bClear = mk(T.clear, "bd-clear"), bPair = mk(T.pair, "bd-pair"), stat = el("span", "dkb-stat");
    tools.appendChild(stat);
    if (!preview) box.appendChild(tools);
    function setTool(t) { tool = t; paintTools(); }
    function paintTools() { bPen.setAttribute("aria-pressed", tool === "pen"); bNote.setAttribute("aria-pressed", tool === "note"); bMove.setAttribute("aria-pressed", tool === "move"); sw.forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.c === color); }); wrap.style.cursor = tool === "pen" ? "crosshair" : tool === "note" ? "copy" : "default"; }
    bPen.addEventListener("click", function () { setTool("pen"); }); bNote.addEventListener("click", function () { setTool("note"); }); bMove.addEventListener("click", function () { setTool("move"); });
    bUndo.addEventListener("click", function () { var id = mine.pop(); if (id) commit(b, { t: "del", target: id }); });
    var sureT = null; bClear.addEventListener("click", function () { if (bClear.dataset.sure) { clearTimeout(sureT); delete bClear.dataset.sure; bClear.textContent = T.clear; commit(b, { t: "clear" }); mine = []; } else { bClear.dataset.sure = "1"; bClear.textContent = T.sure; sureT = setTimeout(function () { delete bClear.dataset.sure; bClear.textContent = T.clear; }, 3000); } });
    bPair.addEventListener("click", function () { openPair(); });
    if (ctx.mode === "presenter" || ctx.mode === "slide") bPair.hidden = true;   // there, pairing is a button of the presenter view; the slide shows no setup
    if (opts.join && !preview) setTimeout(function () { openPair(opts.join); }, 50);
    function status(n) { stat.textContent = n ? T.connected + ": " + n : ""; }
    statusFns.push(status); status(peers.length);

    function openPair(join) {
      var pnl = el("div", "dkb-pair"), out = el("div"), row = el("div", "dkb-tools"), cs = lang === "cs";
      row.style.marginTop = "0"; var bShow = el("button", "", T.show), bEnter = el("button", "", T.enter), bClose = el("button", "", T.close);
      [bShow, bEnter, bClose].forEach(function (x) { x.type = "button"; row.appendChild(x); });
      if (opts.pairOnly) row.appendChild(stat);
      pnl.appendChild(row); pnl.appendChild(out); wrap.appendChild(pnl);
      var base; try { base = new URL("board.html", window.DECK_BOARD_PAGE || scriptBase()).href; } catch (e) { base = "board.html"; }   // DECK_BOARD_PAGE: set by a copy of the deck that is not served next to board.html
      function area(readonly, id) { var t = el("textarea"); t.readOnly = !!readonly; t.id = id; t.spellcheck = false; return t; }
      function btn(txt, id) { var x = el("button", "", txt); x.type = "button"; if (id) x.id = id; return x; }
      function copyBtn(t) { var c = btn(T.copy); c.addEventListener("click", function () { t.select(); try { navigator.clipboard.writeText(t.value).catch(function () { document.execCommand("copy"); }); } catch (e) { try { document.execCommand("copy"); } catch (e2) {} } }); return c; }
      function note(txt, into) { var p = el("p", "", txt); (into || out).appendChild(p); return p; }
      function qrBox(text, px) {
        var d = el("div", "dkb-qr"); d.style.width = px + "px";
        try { var q = qrcode(0, "L"); q.addData(text, "Byte"); q.make(); d.innerHTML = q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); d.firstChild.style.cssText = "width:100%;height:auto;display:block"; }
        catch (e) { d.textContent = "QR?"; d.style.cssText += ";color:#000;padding:10px;width:" + px + "px"; }
        return d;
      }
      function codeFrom(text) { var m = /[#&]join=([A-Za-z0-9_-]+)/.exec(String(text)); return (m ? m[1] : String(text)).replace(/\s+/g, ""); }
      function scan(onText) {
        var box = el("div", "dkb-scan"), video = el("video"), cancel = btn(T.cancel), stop = false, stream = null;
        video.setAttribute("playsinline", ""); video.muted = true; box.appendChild(video); box.appendChild(cancel); pnl.appendChild(box);
        var cv2 = document.createElement("canvas"), c2 = cv2.getContext("2d", { willReadFrequently: true }), det = window.BarcodeDetector ? new BarcodeDetector({ formats: ["qr_code"] }) : null;
        function end() { stop = true; if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); box.remove(); }
        cancel.addEventListener("click", end);
        function tick() {
          if (stop) return;
          if (video.readyState < 2) return void setTimeout(tick, 100);
          var w = video.videoWidth, h = video.videoHeight; cv2.width = w; cv2.height = h; c2.drawImage(video, 0, 0, w, h);
          var p = det ? det.detect(cv2).then(function (r) { return r[0] && r[0].rawValue; })
                      : Promise.resolve(window.jsQR ? (function () { var d = c2.getImageData(0, 0, w, h), r = jsQR(d.data, w, h); return r && r.data; })() : null);
          p.then(function (txt) { if (txt) { end(); onText(txt); } else setTimeout(tick, 150); }).catch(function () { setTimeout(tick, 250); });
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { end(); note(T.nocam); return; }
        navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } }).then(function (s) { stream = s; video.srcObject = s; return video.play(); }).then(tick)
          .catch(function () { end(); note(T.nocam); });
      }
      bClose.addEventListener("click", function () { pnl.remove(); });
      bShow.addEventListener("click", function () {
        out.textContent = "";
        var gen = note(cs ? "Vytvářím kód…" : "Making a code…");
        makeOffer().then(function (r) {
          gen.remove();
          var link = base + "?key=" + encodeURIComponent(opts.pairOnly ? (opts.linkKey || "safari") : key) + "&lang=" + lang + "#join=" + r.code;
          var grid = el("div", "dkb-pairgrid"), left = el("div"), right = el("div");
          left.appendChild(qrBox(link, 260));
          note(cs ? "1. Naskenujte kód druhým počítačem nebo telefonem, nebo mu pošlete tento odkaz:" : "1. Scan this with the other computer or a phone, or send it this link:", right);
          var t = area(true, "bd-code"); t.style.height = "70px"; t.value = link; right.appendChild(t); right.appendChild(copyBtn(t));
          note(cs ? "2. Vložte odpověď z druhého počítače:" : "2. Enter the answer from the other computer:", right);
          var a = area(false, "bd-answer"); a.style.height = "50px"; right.appendChild(a);
          var go = btn(cs ? "Připojit" : "Connect", "bd-connect"), sc = btn(T.scan, "bd-scan");
          var brow = el("div", "dkb-tools"); brow.style.marginTop = "0"; brow.appendChild(sc); brow.appendChild(go); right.appendChild(brow);
          grid.appendChild(left); grid.appendChild(right); out.appendChild(grid);
          function connect(text) { finishOffer(r.peer, codeFrom(text)).catch(function () { a.value = ""; a.placeholder = cs ? "Kód nelze použít, zkuste to znovu." : "That code did not work. Try again."; }); }
          go.addEventListener("click", function () { connect(a.value); });
          sc.addEventListener("click", function () { scan(function (txt) { a.value = codeFrom(txt); connect(txt); }); });
        }).catch(function () { gen.textContent = cs ? "Spárování zde není k dispozici." : "Pairing is not available here."; });
      });
      function answerFor(offerText) {
        makeAnswer(codeFrom(offerText)).then(function (code) {
          out.textContent = "";
          var grid = el("div", "dkb-pairgrid"), left = el("div"), right = el("div");
          left.appendChild(qrBox(code, 260));
          note(cs ? "Odpověď je hotová. Ukažte tento kód kameře počítače se slidem, nebo mu ho pošlete:" : "The answer is ready. Show this code to the slide computer’s camera, or send it to it:", right);
          var t = area(true, "bd-answer-code"); t.style.height = "110px"; t.value = code; right.appendChild(t); right.appendChild(copyBtn(t));
          note(cs ? "Na počítači se slidem ho vložte nebo naskenujte a stiskněte Připojit." : "On the slide computer, enter or scan it and press Connect.", right);
          grid.appendChild(left); grid.appendChild(right); out.appendChild(grid);
        }).catch(function () { note(cs ? "Kód nelze použít." : "That code did not work."); });
      }
      bEnter.addEventListener("click", function () {
        out.textContent = ""; note(cs ? "Vložte odkaz nebo kód z počítače, který promítá slide, nebo ho naskenujte:" : "Paste the link or code from the computer that shows the slide, or scan it:");
        var a = area(false, "bd-offer"); out.appendChild(a);
        var go = btn(cs ? "Vytvořit odpověď" : "Make the answer", "bd-answer-go"), sc = btn(T.scan, "bd-scan2"), brow = el("div", "dkb-tools"); brow.style.marginTop = "0"; brow.appendChild(sc); brow.appendChild(go); out.appendChild(brow);
        go.addEventListener("click", function () { answerFor(a.value); });
        sc.addEventListener("click", function () { scan(function (txt) { a.value = txt; answerFor(txt); }); });
      });
      if (opts.pairOnly) { bClose.remove(); }
      if (join) { bEnter.click(); var oa = out.querySelector("#bd-offer"); if (oa) { oa.value = join; answerFor(join); } }
      else if (opts.pairFirst) bEnter.click(); else bShow.click();
    }
    function scriptBase() { var s = document.querySelector('script[src*="board.js"]'); return s ? s.src : location.href; }

    if (opts.pairOnly) { cv.style.display = "none"; if (!preview) { tools.remove(); openPair(opts.join); } return function () { statusFns = statusFns.filter(function (f) { return f !== status; }); }; }
    b.subs.push(redraw); paintTools(); redraw();
    var ro = window.ResizeObserver ? new ResizeObserver(function () { redraw(); }) : null; if (ro) ro.observe(wrap);
    window.addEventListener("resize", redraw);
    if (!preview) setTimeout(redraw, 200);
    return function () { b.subs = b.subs.filter(function (f) { return f !== redraw; }); statusFns = statusFns.filter(function (f) { return f !== status; }); if (ro) ro.disconnect(); window.removeEventListener("resize", redraw); };
  }

  window.DeckBoard = { mount: mount, onShow: function (f) { showFns.push(f); }, _store: boards, _peers: function () { return peers; } };
})();
