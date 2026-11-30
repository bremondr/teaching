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
    pool.style.cssText = "flex-shrink:0;display:flex;flex-wrap:wrap;gap:12px;min-height:76px;margin-top:10px;padding:8px;border:3px dashed var(--stage-dim);border-radius:16px";
    var zrow = el("div", "dk-sort-zones"); zrow.style.cssText = "flex-shrink:0;display:grid;grid-template-columns:repeat(" + zones.length + ",1fr);gap:16px;margin-top:14px";
    var fb = el("p", "dk-small"); fb.style.cssText = "min-height:1.4em;margin-top:10px";
    var row = el("div", "dk-row"); row.style.marginTop = "8px";
    box.appendChild(pool); box.appendChild(zrow); box.appendChild(fb);
    var zbox = {};
    zones.forEach(function (z) {
      var zb = el("div", "dk-sort-zone"); zb.dataset.zone = z.id; zb.style.cssText = "border:4px solid var(--stage-hi);border-radius:18px;padding:10px;min-height:150px;display:flex;flex-direction:column;gap:8px";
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
      b.style.cssText = "font-size:26px;line-height:1.15;padding:10px 16px;border:3px solid " + col + ";border-radius:14px;cursor:grab;touch-action:none;user-select:none;background:color-mix(in srgb, var(--stage-fg) 8%, var(--stage));position:relative";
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

  window.DeckWidgets = { dealer: dealer, sorter: sorter, shuffle: shuffle, pick: pick };
})();
