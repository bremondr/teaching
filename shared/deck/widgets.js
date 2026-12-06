/* Shared widgets for interactive slides, used by the MVT lecture and the redesign lab.
 * Load after deck.js:  <script src="../../shared/deck/widgets.js"></script>
 * Each widget is a render function for a slide:  { id, render: function (box, ctx) { return DeckWidgets.dealer(box, ctx, opts); } }
 * Nothing is sent anywhere. In the small preview (ctx.preview) a widget draws its first state and starts nothing.
 */
(function () {
  "use strict";
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; }
  function pick(v, lang) { return v && typeof v === "object" ? (v[lang] || v.en || "") : (v || ""); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // Deal state is kept in localStorage (same browser, any window of the site) for 12 hours, so a reload keeps the deal
  // and another slide can read it. Older state counts as empty.
  var KEEP_MS = 12 * 3600 * 1000;
  function readDeal(key, raw) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null"); if (v && v.t && Date.now() - v.t < KEEP_MS && v.dealt && v.pile) return raw ? v.st : v; } catch (e) {}
    return null;
  }

  /* dealer: deal cards one by one, none twice, to table 1, 2, 3 ...
   * opts.cards   [{ id, title:{en,cs}, text:{en,cs}, mark }]   (mark = a short symbol or emoji)
   * opts.heading {en,cs}   opts.hint {en,cs}
   * opts.who     {en,cs}   word for the receiver, default "Table" / "Stůl"
   * opts.key     storage key part, so a reload keeps the deal  */
  function dealer(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", cards = opts.cards, key = "dk-deal:" + (opts.key || "x");
    var who = opts.who ? pick(opts.who, lang) : (lang === "cs" ? "Stůl" : "Table");
    var dealt = [], pile = shuffle(cards.map(function (c, i) { return i; }));
    if (!ctx.preview) { var saved = readDeal(key); if (saved) { dealt = saved.dealt; pile = saved.pile; } }
    var bc = null, isSlide = ctx.mode === "slide";
    if (!ctx.preview) { try { bc = new BroadcastChannel(key); } catch (e) {} }   // the projector window follows the presenter window
    function save() {
      if (ctx.preview) return;
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), dealt: dealt, pile: pile })); } catch (e) {}
      if (bc) try { bc.postMessage({ dealt: dealt, pile: pile }); } catch (e) {}
    }
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    var stage = el("div", "dk-deal-stage"); stage.style.cssText = "display:grid;grid-template-columns:1.2fr 1fr;gap:40px;align-items:stretch;margin-top:12px";
    var big = el("div", "dk-deal-card"); big.style.cssText = "border:6px solid var(--stage-hi);border-radius:24px;padding:26px 32px;display:grid;gap:10px;align-content:center;min-height:300px";
    var list = el("ol", "dk-deal-list"); list.style.cssText = "list-style:none;padding:0;margin:0;display:grid;gap:8px;align-content:start";
    stage.appendChild(big); stage.appendChild(list); box.appendChild(stage);
    var row = el("div", "dk-row"); row.style.marginTop = "18px";
    var go = el("button", "", lang === "cs" ? "Rozdat další stůl" : "Deal to the next table"); go.id = "deal-next";
    var undo = el("button", "", lang === "cs" ? "Zpět" : "Undo"); undo.id = "deal-undo";
    var reset = el("button", "", lang === "cs" ? "Znovu" : "Reset"); reset.id = "deal-reset";
    if (!ctx.preview && !isSlide) { row.appendChild(go); row.appendChild(undo); row.appendChild(reset); box.appendChild(row); }
    function draw() {
      big.textContent = "";
      var last = dealt.length ? cards[dealt[dealt.length - 1]] : null;
      if (!last) {
        big.appendChild(el("div", "dk-big", pick(opts.hint, lang) || "?"));
      } else {
        big.appendChild(el("div", "dk-small", who + " " + dealt.length));
        var t = el("div", "dk-big", (last.mark ? last.mark + " " : "") + pick(last.title, lang)); t.style.fontSize = "56px";
        big.appendChild(t); big.appendChild(el("p", "", pick(last.text, lang)));
      }
      list.textContent = "";
      dealt.forEach(function (ci, i) {
        var c = cards[ci], li = el("li", "", ""); li.style.cssText = "font-size:26px;line-height:1.2;display:flex;gap:12px";
        li.appendChild(el("b", "", String(i + 1))); li.appendChild(el("span", "", (c.mark ? c.mark + " " : "") + pick(c.title, lang)));
        li.firstChild.style.cssText = "min-width:1.6em;color:var(--stage-hi);font-family:var(--font-display)";
        list.appendChild(li);
      });
      go.disabled = !pile.length; undo.disabled = !dealt.length;
    }
    go.addEventListener("click", function () { if (pile.length) { dealt.push(pile.shift()); save(); draw(); } });
    undo.addEventListener("click", function () { if (dealt.length) { pile.unshift(dealt.pop()); save(); draw(); } });
    reset.addEventListener("click", function () { dealt = []; pile = shuffle(cards.map(function (c, i) { return i; })); save(); draw(); });
    if (bc) bc.onmessage = function (m) {
      var d = m.data || {};
      if (d.hello) { if (!isSlide) save(); return; }
      if (isSlide && d.dealt && d.pile) { dealt = d.dealt; pile = d.pile; draw(); }
    };
    draw();
    if (bc && isSlide) try { bc.postMessage({ hello: true }); } catch (e) {}
    return function () { if (bc) bc.close(); };
  }

  /* sorter: a touch and mouse sorting game. Cards sit in a pile; drag one into a zone, or tap a card and then a zone.
   * "Reveal" turns the next placed card green or red and shows its reason; "Reveal all" does the rest. Every window of
   * the deck (presenter, projector, a touch screen) is live and follows the others.
   * opts.key, opts.heading {en,cs}, opts.zones [{id,label:{en,cs}}],
   * opts.cards [{id, text:{en,cs}, answer:zoneId, why:{en,cs}}] */
  function sorter(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", cards = opts.cards, zones = opts.zones, key = "dk-sort:" + (opts.key || "x");
    var T = lang === "cs" ? { pile: "Hromádka", reveal: "Odhalit další", all: "Odhalit vše", reset: "Znovu", tap: "Přetáhněte kartu do zóny, nebo ji klepněte a pak klepněte na zónu.", now: "Klepněte na zónu.", right: "Správně", of: "z", back: "zpět do hromádky" }
                                  : { pile: "Pile", reveal: "Reveal next", all: "Reveal all", reset: "Reset", tap: "Drag a card into a zone, or tap a card and then a zone.", now: "Now tap a zone.", right: "Right", of: "of", back: "back to the pile" };
    var st = { placed: {}, order: [], revealed: [] }, sel = null;
    if (!ctx.preview) { var sv = readDeal(key, true); if (sv) st = sv; }
    var bc = null; if (!ctx.preview) { try { bc = new BroadcastChannel(key); } catch (e) {} }
    function save() {
      if (ctx.preview) return;
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), st: st, dealt: [], pile: [] })); } catch (e) {}
      if (bc) try { bc.postMessage({ st: st }); } catch (e) {}
    }
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    var pool = el("div", "dk-sort-pile"); pool.dataset.zone = "";
    pool.style.cssText = "flex-shrink:0;display:flex;flex-wrap:wrap;gap:12px;min-height:64px;margin-top:2px;padding:6px;border:3px dashed var(--stage-dim);border-radius:16px";
    var zrow = el("div", "dk-sort-zones"); zrow.style.cssText = "flex-shrink:0;display:grid;grid-template-columns:repeat(" + zones.length + ",1fr);gap:16px;margin-top:4px";
    var fb = el("p", "dk-small"); fb.style.cssText = "min-height:1.4em;margin-top:2px";
    var row = el("div", "dk-row"); row.style.marginTop = "8px";
    box.appendChild(pool); box.appendChild(zrow); box.appendChild(fb);
    var zbox = {};
    zones.forEach(function (z) {
      var zb = el("div", "dk-sort-zone"); zb.dataset.zone = z.id; zb.style.cssText = "border:4px solid var(--stage-hi);border-radius:18px;padding:8px;min-height:104px;display:flex;flex-direction:column;gap:8px";
      var lab = el("button", "", pick(z.label, lang)); lab.type = "button"; lab.style.cssText = "align-self:stretch;text-align:center;font-size:30px";
      lab.addEventListener("click", function () { if (sel != null) place(sel, z.id); });
      var list = el("div", ""); list.style.cssText = "display:flex;flex-direction:column;gap:8px";
      zb.appendChild(lab); zb.appendChild(list); zrow.appendChild(zb); zbox[z.id] = list;
    });
    var bReveal = el("button", "", T.reveal), bAll = el("button", "", T.all), bReset = el("button", "", T.reset);
    bReveal.id = "sort-reveal"; bAll.id = "sort-all"; bReset.id = "sort-reset";
    if (!ctx.preview) { row.appendChild(bReveal); row.appendChild(bAll); row.appendChild(bReset); box.appendChild(row); }
    function byId(id) { return cards.filter(function (c) { return c.id === id; })[0]; }
    function place(id, zone) {
      if (st.revealed.indexOf(id) >= 0) return;
      if (zone) { st.placed[id] = zone; st.order = st.order.filter(function (x) { return x !== id; }); st.order.push(id); }
      else { delete st.placed[id]; st.order = st.order.filter(function (x) { return x !== id; }); }
      sel = null; save(); draw();
    }
    function zoneAt(x, y) {
      var hit = null;
      [pool].concat(Array.prototype.slice.call(zrow.children)).forEach(function (n) { var r = n.getBoundingClientRect(); if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) hit = n.dataset.zone; });
      return hit;
    }
    function cardEl(c) {
      var done = st.revealed.indexOf(c.id) >= 0, ok = st.placed[c.id] === c.answer;
      var b = el("div", "", pick(c.text, lang)); b.dataset.card = c.id;
      var col = done ? (ok ? "var(--stage-hi)" : "var(--stage-bad)") : (sel === c.id ? "var(--stage-hi)" : "var(--stage-dim)");
      b.style.cssText = "font-size:23px;line-height:1.1;padding:7px 14px;border:3px solid " + col + ";border-radius:14px;cursor:grab;touch-action:none;user-select:none;background:color-mix(in srgb, var(--stage-fg) 8%, var(--stage));position:relative";
      if (done) b.textContent = (ok ? "✓ " : "✗ ") + pick(c.text, lang);
      if (done || ctx.preview) { b.style.cursor = "default"; return b; }
      var x0 = null, y0 = null, moved = false, scale = 1;
      b.addEventListener("pointerdown", function (e) {
        if (e.button > 0) return; b.setPointerCapture(e.pointerId); x0 = e.clientX; y0 = e.clientY; moved = false;
        var r = box.getBoundingClientRect(); scale = box.offsetWidth ? r.width / box.offsetWidth : 1; e.preventDefault();
      });
      b.addEventListener("pointermove", function (e) {
        if (x0 == null) return; var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!moved && Math.hypot(dx, dy) > 8) { moved = true; b.style.zIndex = 9; }
        if (moved) b.style.transform = "translate(" + dx / scale + "px," + dy / scale + "px)";
      });
      b.addEventListener("pointerup", function (e) {
        if (x0 == null) return; var was = moved; x0 = null; moved = false;
        if (!was) { sel = sel === c.id ? null : c.id; draw(); return; }
        var z = zoneAt(e.clientX, e.clientY); b.style.transform = ""; b.style.zIndex = "";
        if (z === null) draw(); else place(c.id, z === "" ? null : z);
      });
      b.addEventListener("pointercancel", function () { x0 = null; moved = false; b.style.transform = ""; });
      return b;
    }
    function draw() {
      pool.textContent = ""; Object.keys(zbox).forEach(function (k) { zbox[k].textContent = ""; });
      cards.forEach(function (c) { (st.placed[c.id] && zbox[st.placed[c.id]] ? zbox[st.placed[c.id]] : pool).appendChild(cardEl(c)); });
      var n = st.revealed.length, good = st.revealed.filter(function (id) { return st.placed[id] === byId(id).answer; }).length;
      var last = n ? byId(st.revealed[n - 1]) : null;
      fb.textContent = last ? (st.placed[last.id] === last.answer ? "✓ " : "✗ ") + pick(last.why, lang) + "   (" + T.right + ": " + good + " " + T.of + " " + n + ")" : (sel != null ? T.now : T.tap);
      bReveal.disabled = !st.order.some(function (id) { return st.revealed.indexOf(id) < 0; }); bAll.disabled = bReveal.disabled;
    }
    bReveal.addEventListener("click", function () { var id = st.order.filter(function (x) { return st.revealed.indexOf(x) < 0; })[0]; if (id) { st.revealed.push(id); save(); draw(); } });
    bAll.addEventListener("click", function () { st.order.forEach(function (id) { if (st.revealed.indexOf(id) < 0) st.revealed.push(id); }); save(); draw(); });
    bReset.addEventListener("click", function () { st = { placed: {}, order: [], revealed: [] }; sel = null; save(); draw(); });
    if (bc) bc.onmessage = function (m) { if (m.data && m.data.st) { st = m.data.st; sel = null; draw(); } };
    draw();
    return function () { if (bc) bc.close(); };
  }

  /* voter: a counting board for a show of hands. Every item is a big card; tap it once for each raised hand. Bars grow with
   * the count, "Sort by votes" moves the cards into ranking order with an animation and marks the top three. Undo takes
   * back the last tap. Every window of the deck is live and follows the others. Counts are kept in this browser (12 hours),
   * and DeckWidgets.readVotes(key) gives them to another slide.
   * opts.key, opts.heading {en,cs}, opts.hint {en,cs}, opts.items [{id, mark, text:{en,cs}}] */
  function readVotes(key) { var v = readDeal("dk-vote:" + key, true); return (v && v.c) || {}; }
  function voter(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", items = opts.items, key = "dk-vote:" + opts.key;
    var T = lang === "cs" ? { votes: "Hlasů", sort: "Seřadit podle hlasů", orig: "Původní pořadí", undo: "Zpět", reset: "Znovu", sure: "Opravdu?" }
                          : { votes: "Votes", sort: "Sort by votes", orig: "Original order", undo: "Undo", reset: "Reset", sure: "Sure?" };
    var st = { c: {}, sorted: false, last: [] };
    if (!ctx.preview) { var sv = readDeal(key, true); if (sv && sv.c) st = sv; }
    var bc = null; if (!ctx.preview) { try { bc = new BroadcastChannel(key); } catch (e) {} }
    function save() {
      if (ctx.preview) return;
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), st: st, dealt: [], pile: [] })); } catch (e) {}
      if (bc) try { bc.postMessage({ st: st }); } catch (e) {}
    }
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    var top = el("div", "dk-row"); top.style.cssText = "margin:4px 0 8px;gap:12px;align-items:center";
    var total = el("span", "", ""); total.style.cssText = "font-family:var(--font-display);font-size:30px;font-weight:700;min-width:5.5em";
    var hint = el("span", "dk-small", pick(opts.hint, lang)); hint.style.flex = "1 1 auto";
    var bSort = el("button", "", T.sort), bUndo = el("button", "", T.undo), bReset = el("button", "", T.reset);
    bSort.id = "vote-sort"; bUndo.id = "vote-undo"; bReset.id = "vote-reset";
    [bSort, bUndo, bReset].forEach(function (b) { b.style.cssText = "font-size:22px;padding:3px 18px"; });
    top.appendChild(total); top.appendChild(hint); if (!ctx.preview) { top.appendChild(bSort); top.appendChild(bUndo); top.appendChild(bReset); }
    var grid = el("div", ""); grid.style.cssText = "display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px 14px;flex-shrink:0";
    box.appendChild(top); box.appendChild(grid);
    var els = {};
    items.forEach(function (it) {
      var c = el("div", ""); c.dataset.vote = it.id;
      c.style.cssText = "position:relative;overflow:hidden;border:3px solid var(--stage-dim);border-radius:12px;padding:1px 12px;font-size:21px;line-height:1.1;cursor:pointer;touch-action:manipulation;user-select:none;display:flex;gap:10px;align-items:center;min-height:32px;background:color-mix(in srgb,var(--stage-fg) 7%,var(--stage))";
      var bar = el("div", ""); bar.style.cssText = "position:absolute;left:0;top:0;bottom:0;width:0;background:color-mix(in srgb,var(--stage-hi) 38%,transparent);transition:width .35s ease;z-index:0";
      var rank = el("span", ""); rank.style.cssText = "position:relative;z-index:1;font-family:var(--font-display);font-weight:700;color:var(--stage-hi);min-width:1em;display:none";
      var txt = el("span", "", (it.mark ? it.mark + " " : "") + pick(it.text, lang)); txt.style.cssText = "position:relative;z-index:1;flex:1 1 auto;min-width:0";
      var n = el("span", ""); n.style.cssText = "position:relative;z-index:1;font-family:var(--font-display);font-weight:700;font-size:26px;min-width:1.2em;text-align:right";
      c.appendChild(bar); c.appendChild(rank); c.appendChild(txt); c.appendChild(n); grid.appendChild(c);
      els[it.id] = { c: c, bar: bar, rank: rank, n: n };
      if (!ctx.preview) c.addEventListener("click", function () {
        st.c[it.id] = (st.c[it.id] || 0) + 1; st.last.push(it.id); save(); update(false);
        try { c.animate([{ transform: "scale(1)" }, { transform: "scale(1.05)" }, { transform: "scale(1)" }], { duration: 220 }); } catch (e) {}
      });
    });
    function update(animate) {
      var scale = box.offsetWidth ? box.getBoundingClientRect().width / box.offsetWidth : 1, before = {};
      if (animate) items.forEach(function (it) { var r = els[it.id].c.getBoundingClientRect(); before[it.id] = [r.left, r.top]; });
      var order = items.map(function (it, i) { return { it: it, i: i, v: st.c[it.id] || 0 }; });
      if (st.sorted) order.sort(function (a, b) { return b.v - a.v || a.i - b.i; });
      var max = Math.max.apply(null, order.map(function (o) { return o.v; }).concat([1])), sum = 0;
      order.forEach(function (o, rank) {
        var e = els[o.it.id]; sum += o.v; grid.appendChild(e.c);
        e.n.textContent = o.v ? String(o.v) : ""; e.bar.style.width = (o.v / max * 100) + "%";
        var top3 = st.sorted && o.v > 0 && rank < 3; e.rank.style.display = top3 ? "inline" : "none"; e.rank.textContent = top3 ? String(rank + 1) : "";
        e.c.style.borderColor = top3 ? "var(--stage-hi)" : (o.v ? "var(--stage-fg)" : "var(--stage-dim)");
      });
      grid.style.gridAutoFlow = st.sorted ? "row" : "column"; grid.style.gridTemplateRows = st.sorted ? "none" : "repeat(" + Math.ceil(items.length / 3) + ", auto)";
      total.textContent = T.votes + ": " + sum; bSort.textContent = st.sorted ? T.orig : T.sort; bUndo.disabled = !st.last.length;
      if (animate) items.forEach(function (it) { var e = els[it.id].c, r = e.getBoundingClientRect(), b = before[it.id]; if (!b) return; var dx = (b[0] - r.left) / scale, dy = (b[1] - r.top) / scale; if (dx || dy) { try { e.animate([{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" }); } catch (x) {} } });
    }
    bSort.addEventListener("click", function () { st.sorted = !st.sorted; save(); update(true); });
    bUndo.addEventListener("click", function () { var id = st.last.pop(); if (id) { st.c[id] = Math.max(0, (st.c[id] || 0) - 1); save(); update(false); } });
    var sureT = null;
    bReset.addEventListener("click", function () {
      if (bReset.dataset.sure) { clearTimeout(sureT); delete bReset.dataset.sure; bReset.textContent = T.reset; st = { c: {}, sorted: false, last: [] }; save(); update(true); }
      else { bReset.dataset.sure = "1"; bReset.textContent = T.sure; sureT = setTimeout(function () { delete bReset.dataset.sure; bReset.textContent = T.reset; }, 3000); }
    });
    if (bc) bc.onmessage = function (m) { if (m.data && m.data.st) { var was = st.sorted; st = m.data.st; update(was !== st.sorted); } };
    update(false);
    return function () { clearTimeout(sureT); if (bc) bc.close(); };
  }

  /* printList: a checklist of printed material for a presenter-view panel. Each item says what it is, how many copies, what to do before,
   * and at which slides it is used (a click on the slide name jumps there).
   * items: [{ name:{en,cs}, file, copies:{en,cs}, prep:{en,cs}, uses:[{ slide, label:{en,cs}, text:{en,cs} }] }] */
  function printList(box, ctx, items, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", T = lang === "cs" ? { h: "Tisk: co a kdy se použije", prep: "Před lekcí", copies: "Kopií", files: "Soubory v jazykových složkách: print/ (česky i anglicky), print/cs/ (česky), print/en/ (anglicky)." }
                                                                  : { h: "Print: what is used when", prep: "Before the session", copies: "Copies", files: "Files in the language folders: print/ (Czech and English together), print/cs/ (Czech), print/en/ (English)." };
    var wrap = el("div", ""); wrap.style.cssText = "display:grid;gap:12px;font-size:.95rem";
    var h = el("h3", "dk-h", (opts && opts.heading ? pick(opts.heading, lang) : T.h)); wrap.appendChild(h);
    items.forEach(function (it) {
      var card = el("div", ""); card.style.cssText = "border:1.5px solid var(--line);border-radius:10px;padding:10px 12px;display:grid;gap:4px";
      var top = el("div", ""); top.style.cssText = "display:flex;gap:10px;align-items:baseline;flex-wrap:wrap";
      top.appendChild(el("b", "", pick(it.name, lang)));
      if (it.copies) { var c = el("span", "dk-tag", T.copies + ": " + pick(it.copies, lang)); top.appendChild(c); }
      card.appendChild(top);
      if (it.file) { var f = el("div", "dk-label", it.file); f.style.fontFamily = "monospace"; card.appendChild(f); }
      if (it.prep) { var p = el("div", ""); var b = el("b", "", T.prep + ": "); p.appendChild(b); p.appendChild(document.createTextNode(pick(it.prep, lang))); card.appendChild(p); }
      (it.uses || []).forEach(function (u) {
        var r = el("div", ""); r.style.cssText = "display:flex;gap:8px;align-items:baseline;flex-wrap:wrap";
        var btn = el("button", "dk-mini", pick(u.label, lang)); btn.type = "button";
        btn.addEventListener("click", function () { if (ctx.deck && ctx.deck.goTo) ctx.deck.goTo(u.slide); });
        r.appendChild(btn); r.appendChild(el("span", "", pick(u.text, lang))); card.appendChild(r);
      });
      wrap.appendChild(card);
    });
    wrap.appendChild(el("div", "dk-label", T.files));
    box.appendChild(wrap);
  }

  /* dotVote: dot voting for feedback on the blocks of a session, on a touch screen. Two kinds of dot: green (most useful) and red (cut).
   * The student picks the kind with a button, then taps a block: a dot of that kind is added. Counts and dots stay in this browser
   * (12 hours); "Copy results" puts them on the clipboard as text. Every window of the deck follows the others. Anonymous, nothing is sent.
   * opts.key, opts.heading, opts.hint {en,cs}, opts.items [{ id, label:{en,cs}, min }] */
  function dotVote(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", items = opts.items, key = "dk-dots:" + opts.key;
    var T = lang === "cs" ? { good: "✓ Nejužitečnější", bad: "✗ Vyřadit", undo: "Zpět", reset: "Znovu", sure: "Opravdu?", copy: "Kopírovat výsledky", copied: "Zkopírováno", min: "min", total: "Hlasů" }
                          : { good: "✓ Most useful", bad: "✗ Cut it", undo: "Undo", reset: "Reset", sure: "Sure?", copy: "Copy results", copied: "Copied", min: "min", total: "Votes" };
    var st = { g: {}, r: {}, last: [], mode: "g" };
    if (!ctx.preview) { var sv = readDeal(key, true); if (sv && sv.g) st = sv; }
    var bc = null; if (!ctx.preview) { try { bc = new BroadcastChannel(key); } catch (e) {} }
    function save() {
      if (ctx.preview) return;
      try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), st: st, dealt: [], pile: [] })); } catch (e) {}
      if (bc) try { bc.postMessage({ st: st }); } catch (e) {}
    }
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    var top = el("div", "dk-row"); top.style.cssText = "margin:4px 0 8px;gap:12px;align-items:center";
    var bGood = el("button", "", T.good), bBad = el("button", "", T.bad), bUndo = el("button", "", T.undo), bReset = el("button", "", T.reset), bCopy = el("button", "", T.copy);
    bGood.id = "dots-good"; bBad.id = "dots-bad"; bUndo.id = "dots-undo"; bReset.id = "dots-reset"; bCopy.id = "dots-copy";
    [bGood, bBad, bUndo, bReset, bCopy].forEach(function (b) { b.style.cssText = "font-size:23px;padding:4px 18px"; });
    var hint = el("span", "dk-small", pick(opts.hint, lang)); hint.style.cssText = "flex:1 1 100%;font-size:22px";
    if (!ctx.preview) { [bGood, bBad, bUndo, bReset, bCopy].forEach(function (b) { top.appendChild(b); }); }
    top.appendChild(hint);
    var grid = el("div", ""); grid.style.cssText = "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-flow:column;grid-template-rows:repeat(" + Math.ceil(items.length / 2) + ",auto);gap:8px 16px;flex-shrink:0";
    box.appendChild(top); box.appendChild(grid);
    var rows = {};
    items.forEach(function (it) {
      var c = el("div", ""); c.dataset.dot = it.id;
      c.style.cssText = "border:3px solid var(--stage-dim);border-radius:12px;padding:4px 12px;display:grid;gap:3px;cursor:pointer;touch-action:manipulation;user-select:none;background:color-mix(in srgb,var(--stage-fg) 7%,var(--stage));min-height:54px;align-content:start";
      var l = el("div", "", pick(it.label, lang) + (it.min ? "  ·  " + it.min + " " + T.min : "")); l.style.cssText = "font-size:21px;line-height:1.1";
      var d = el("div", ""); d.style.cssText = "display:flex;flex-wrap:wrap;gap:4px;min-height:22px;align-items:center";
      c.appendChild(l); c.appendChild(d); grid.appendChild(c); rows[it.id] = { c: c, d: d };
      if (!ctx.preview) c.addEventListener("click", function () {
        var k = st.mode === "r" ? "r" : "g"; st[k][it.id] = (st[k][it.id] || 0) + 1; st.last.push(k + ":" + it.id); save(); draw();
        try { c.animate([{ transform: "scale(1)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 200 }); } catch (e) {}
      });
    });
    function dots(n, color) { var f = document.createDocumentFragment(), show = Math.min(n, 14); for (var i = 0; i < show; i++) { var o = el("span", ""); o.style.cssText = "width:18px;height:18px;border-radius:50%;background:" + color + ";display:inline-block"; f.appendChild(o); } if (n > show) { var m = el("span", "", "+" + (n - show)); m.style.cssText = "font-size:18px;color:" + color; f.appendChild(m); } return f; }
    function draw() {
      var tot = 0;
      items.forEach(function (it) {
        var g = st.g[it.id] || 0, r = st.r[it.id] || 0, d = rows[it.id].d; tot += g + r; d.textContent = "";
        d.appendChild(dots(g, "#7fd8a0")); if (g && r) { var sp = el("span", ""); sp.style.width = "14px"; d.appendChild(sp); } d.appendChild(dots(r, "var(--stage-bad)"));
      });
      bGood.setAttribute("aria-pressed", String(st.mode !== "r")); bBad.setAttribute("aria-pressed", String(st.mode === "r"));
      bGood.style.background = st.mode !== "r" ? "#7fd8a0" : "transparent"; bGood.style.color = st.mode !== "r" ? "#0b2a30" : ""; bGood.style.borderColor = "#7fd8a0";
      bBad.style.background = st.mode === "r" ? "var(--stage-bad)" : "transparent"; bBad.style.color = st.mode === "r" ? "#0b2a30" : ""; bBad.style.borderColor = "var(--stage-bad)";
      bUndo.disabled = !st.last.length; hint.firstChild && (hint.textContent = pick(opts.hint, lang) + "   (" + T.total + ": " + tot + ")");
    }
    bGood.addEventListener("click", function () { st.mode = "g"; save(); draw(); });
    bBad.addEventListener("click", function () { st.mode = "r"; save(); draw(); });
    bUndo.addEventListener("click", function () { var x = st.last.pop(); if (x) { var p = x.split(":"), k = p[0], id = p.slice(1).join(":"); st[k][id] = Math.max(0, (st[k][id] || 0) - 1); save(); draw(); } });
    var sureT = null;
    bReset.addEventListener("click", function () {
      if (bReset.dataset.sure) { clearTimeout(sureT); delete bReset.dataset.sure; bReset.textContent = T.reset; st = { g: {}, r: {}, last: [], mode: st.mode }; save(); draw(); }
      else { bReset.dataset.sure = "1"; bReset.textContent = T.sure; sureT = setTimeout(function () { delete bReset.dataset.sure; bReset.textContent = T.reset; }, 3000); }
    });
    bCopy.addEventListener("click", function () {
      var text = items.map(function (it) { return pick(it.label, lang) + ": ✓ " + (st.g[it.id] || 0) + "  ✗ " + (st.r[it.id] || 0); }).join("\n");
      var done = function () { bCopy.textContent = T.copied; setTimeout(function () { bCopy.textContent = T.copy; }, 1500); };
      try { navigator.clipboard.writeText(text).then(done, function () { var ta = el("textarea"); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} ta.remove(); }); } catch (e) {}
    });
    if (bc) bc.onmessage = function (m) { if (m.data && m.data.st) { st = m.data.st; draw(); } };
    hint.textContent = pick(opts.hint, lang);
    draw();
    return function () { clearTimeout(sureT); if (bc) bc.close(); };
  }

  window.DeckWidgets = { dealer: dealer, sorter: sorter, voter: voter, readVotes: readVotes, printList: printList, dotVote: dotVote, shuffle: shuffle, pick: pick };
})();
