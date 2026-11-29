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

  /* dealer: deal cards one by one, none twice, to table 1, 2, 3 ...
   * opts.cards   [{ id, title:{en,cs}, text:{en,cs}, mark }]   (mark = a short symbol or emoji)
   * opts.heading {en,cs}   opts.hint {en,cs}
   * opts.who     {en,cs}   word for the receiver, default "Table" / "Stůl"
   * opts.key     storage key part, so a reload keeps the deal (sessionStorage, this tab only) */
  function dealer(box, ctx, opts) {
    var lang = ctx.lang === "cs" ? "cs" : "en", cards = opts.cards, key = "dk-deal:" + (opts.key || "x");
    var who = opts.who ? pick(opts.who, lang) : (lang === "cs" ? "Stůl" : "Table");
    var dealt = [], pile = shuffle(cards.map(function (c, i) { return i; }));
    if (!ctx.preview) { try { var s = JSON.parse(sessionStorage.getItem(key) || "null"); if (s && s.dealt && s.pile) { dealt = s.dealt; pile = s.pile; } } catch (e) {} }
    var bc = null, isSlide = ctx.mode === "slide";
    if (!ctx.preview) { try { bc = new BroadcastChannel(key); } catch (e) {} }   // the projector window follows the presenter window
    function save() {
      if (ctx.preview) return;
      try { sessionStorage.setItem(key, JSON.stringify({ dealt: dealt, pile: pile })); } catch (e) {}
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

  window.DeckWidgets = { dealer: dealer, shuffle: shuffle, pick: pick };
})();
