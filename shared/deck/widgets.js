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
  function readDeal(key) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null"); if (v && v.t && Date.now() - v.t < KEEP_MS && v.dealt && v.pile) return v; } catch (e) {}
    return null;
  }

  /* dealer: deal cards one by one, none twice, to table 1, 2, 3 ...
   * opts.cards   [{ id, title:{en,cs}, text:{en,cs}, mark }]   (mark = a short symbol or emoji)
   * opts.heading {en,cs}   opts.hint {en,cs}
   * opts.who     {en,cs}   word for the receiver, default "Table" / "Stůl"
   * opts.key     storage key part, so a reload keeps the deal and passOn can read it */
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

  /* passOn: round two. Table i takes the card that table i-1 was dealt (table 1 takes the last one), so every table
   * gets a second kind that is not its own. Reads the deal made by dealer() with the same opts.key.
   * opts.cards, opts.heading, opts.who as for dealer; opts.hint is shown while fewer than two tables are dealt. */
  function passOn(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", cards = opts.cards;
    var who = opts.who ? pick(opts.who, lang) : (lang === "cs" ? "Stůl" : "Table");
    var saved = readDeal("dk-deal:" + (opts.key || "x")), dealt = saved ? saved.dealt : [];
    if (opts.heading) box.appendChild(el("h2", "", pick(opts.heading, lang)));
    if (dealt.length < 2) { box.appendChild(el("p", "", pick(opts.hint, lang))); return; }
    var u = el("ul", ""); u.style.cssText = "display:grid;grid-template-columns:1fr 1fr;gap:10px 40px;margin-top:10px";
    dealt.forEach(function (ci, i) {
      var from = dealt[(i + dealt.length - 1) % dealt.length], c = cards[from], li = el("li", "");
      li.style.fontSize = "30px";
      var b = el("b", "", who + " " + (i + 1) + ": "); li.appendChild(b);
      li.appendChild(document.createTextNode((c.mark ? c.mark + " " : "") + pick(c.title, lang)));
      u.appendChild(li);
    });
    box.appendChild(u);
  }

  window.DeckWidgets = { dealer: dealer, passOn: passOn, shuffle: shuffle, pick: pick };
})();
