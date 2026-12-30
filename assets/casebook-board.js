/* The Beika Casebook: the string board. Pin up clues, tie red strings between them, add people and notes of your own, and write whatever you like below.
   It costs nothing, and the game never comments on it. What is stored is described in casebook-data.js (bd).
   ConanBoard(o): o: E, L, txt, esc, FX, stage (the element that holds the desk), game() -> attempt or null, keep(), render(). Returns html() and after(). */
(function () {
"use strict";
window.ConanBoard = function (o) {
  var E = o.E, B = E.bd, L = o.L, sel = null, tie = false, mine = null, drag = null, quiet = 0, late = 0;
  var STATE = [["❔", ["open", "chưa rõ"]], ["🚨", ["suspicious", "đáng ngờ"]], ["✅", ["cleared", "đã loại trừ"]]];
  function info(G, id) { var x = B.own(G, id), c; if (x) return { e: x.k === "who" ? "👤" : "📝", n: o.esc(x.t), own: x }; c = E.clue(G, id); return c ? { e: c.e, n: o.txt(c.n), d: o.txt(c.d), paper: c.paper, con: c.con } : null; }
  function tilt(id) { var s = 0, i; for (i = 0; i < id.length; i++) s = (s * 31 + id.charCodeAt(i)) % 97; return s % 7 - 3; }
  function html() {
    var G = o.game(), b = B.get(G), ids = Object.keys(b.at), rest = G.got.filter(function (c) { return !b.at[c]; }), s, x; if (mine !== G) { mine = G; sel = null; tie = false; } if (sel && !b.at[sel]) { sel = null; tie = false; } s = sel && info(G, sel);
    var near = G.seen.map(function (v) { return v.k; }).filter(function (k) { var p = E.place(k); return p && p.who && !b.own.some(function (y) { return y.t === o.name(k); }); }).slice(0, 8);
    return (s && !tie ? '<div class="cbd-tools"><p><b>' + s.e + " " + s.n + "</b>" + (s.d ? "<small>" + s.d + "</small>" : "") + '</p><button type="button" class="chip" data-b="tie" aria-pressed="' + tie + '">🧵 ' + L("Tie a string", "Buộc dây") + "</button>" + (s.own && s.own.k === "who" ? '<button type="button" class="chip" data-b="mark">' + STATE[s.own.s][0] + " " + L("Mark: ", "Đánh dấu: ") + L(STATE[s.own.s][1][0], STATE[s.own.s][1][1]) + "</button>" : "") + '<button type="button" class="chip" data-b="drop">✕ ' + (s.own ? L("Throw away", "Vứt đi") : L("Take down", "Gỡ xuống")) + "</button></div>" : '<p class="cb-tip">' + (tie ? L("Now tap the card at the other end of the string. A string that is already there is cut.", "Giờ hãy chạm tấm thẻ ở đầu dây bên kia. Sợi dây đã có sẽ bị cắt.") : L("Your own thoughts, free of charge: pin up clues, drag them, tie strings. Only the 🧩 clues page draws conclusions.", "Suy nghĩ của riêng bạn, không tốn điểm: ghim manh mối, kéo, buộc dây. Chỉ trang 🧩 manh mối mới rút ra suy luận.")) + "</p>") +
      '<div class="cbd' + (tie ? " tying" : "") + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + b.str.map(function (l) { var p = b.at[l[0]], q = b.at[l[1]]; return '<line data-l="' + l[0] + " " + l[1] + '" x1="' + p[0] + '" y1="' + p[1] + '" x2="' + q[0] + '" y2="' + q[1] + '"></line>'; }).join("") + "</svg>" +
      ids.map(function (id) { var c = info(G, id), p = b.at[id], st = c.own && c.own.k === "who" ? STATE[c.own.s] : null, n = b.str.filter(function (l) { return l[0] === id || l[1] === id; }).length;
        return '<button type="button" class="cbd-card' + (c.own ? " own " + /* not "note": that is the name of the tips, whose white text would win */ (c.own.k === "who" ? "who" : "memo") + " s" + c.own.s : c.paper ? " paper" : c.con ? " con" : "") + (sel === id ? " on" : "") + '" data-b="card:' + id + '" style="left:' + p[0] + "%;top:" + p[1] + "%;--r:" + tilt(id) + 'deg" aria-pressed="' + (sel === id) + '" aria-label="' + c.n + (st ? ", " + L(st[1][0], st[1][1]) : "") + (n ? ", " + L("strings: ", "số dây: ") + n : "") + '"><i aria-hidden="true">' + c.e + "</i><b>" + c.n + "</b>" + (st ? '<em aria-hidden="true">' + st[0] + "</em>" : "") + "</button>"; }).join("") +
      (ids.length ? "" : '<p class="cbd-empty">📌 ' + L("The board is still empty.", "Tấm bảng còn trống.") + "</p>") + "</div>" +
      (rest.length ? '<h3>' + L("Pin up a clue", "Ghim manh mối") + '</h3><div class="cbd-tray">' + (rest.length > 1 ? '<button type="button" class="chip all" data-b="all">📌 ' + L("All of them", "Tất cả") + "</button>" : "") + rest.map(function (c) { x = info(G, c); return '<button type="button" class="chip" data-b="pin:' + c + '">' + x.e + " " + x.n + "</button>"; }).join("") + "</div>" : "") +
      '<h3>' + L("A card of your own", "Thẻ của riêng bạn") + '</h3><div class="cbd-new"><input id="cbdText" type="text" maxlength="60" autocomplete="off" aria-label="' + L("Name or note", "Tên hoặc ghi chú") + '" placeholder="' + L("Name or note", "Tên hoặc ghi chú") + '"><button type="button" class="chip" data-b="who">👤 ' + L("Person", "Người") + '</button><button type="button" class="chip" data-b="note">📝 ' + L("Note", "Ghi chú") + "</button></div>" +
      (near.length ? '<div class="cbd-tray">' + near.map(function (k) { return '<button type="button" class="chip" data-b="met:' + k + '">+ 👤 ' + o.esc(o.name(k)) + "</button>"; }).join("") + "</div>" : "") +
      '<h3><label for="cbdNotes">' + L("Your notes", "Ghi chép của bạn") + '</label></h3><textarea id="cbdNotes" rows="5" maxlength="3000" placeholder="' + L("Who was where, and when?", "Ai đã ở đâu, vào lúc nào?") + '"></textarea>';
  }
  /* the words in the notebook belong to the attempt on the table; never while somebody is typing in it */
  function after() { var t = document.getElementById("cbdNotes"), G = o.game(); if (t && G && document.activeElement !== t && t.value !== (G.nt || "")) t.value = G.nt || ""; }
  function done(snd) { o.keep(); if (snd) o.FX.sound(snd); o.render(); }
  function tap(a, v) {
    var G = o.game(), t, r;
    if (a === "card") { if (tie && sel && sel !== v) { r = B.tie(G, sel, v); tie = false; done(r ? "evidence" : "turn"); return; } tie = false; sel = sel === v ? null : v; o.render(); }
    else if (a === "pin") { B.pin(G, v); done("draw"); } else if (a === "all") { G.got.forEach(function (c) { B.pin(G, c); }); done("draw"); }
    else if (a === "tie") { tie = !tie; o.render(); } else if (a === "mark") { B.mark(G, sel); done("turn"); } else if (a === "drop") { B.drop(G, sel); sel = null; done("turn"); }
    else if (a === "met") { sel = B.add(G, o.name(v), 1); done("draw"); }
    else if (a === "who" || a === "note") { t = document.getElementById("cbdText"); r = B.add(G, t.value, a === "who"); if (r) { t.value = ""; sel = r; done("draw"); } else t.focus(); }
  }
  o.stage.addEventListener("click", function (e) { var b = e.target.closest("[data-b]"); if (!b || !o.game() || performance.now() < quiet) return; var p = b.dataset.b.split(":"); tap(p[0], p[1]); });
  /* dragging a card: only the card and its strings are touched until it is let go */
  function strings(id, x, y) { o.stage.querySelectorAll(".cbd line").forEach(function (l) { var p = l.dataset.l.split(" "), n = p.indexOf(id); if (n > -1) { l.setAttribute(n ? "x2" : "x1", x); l.setAttribute(n ? "y2" : "y1", y); } }); }
  o.stage.addEventListener("pointerdown", function (e) { var c = e.target.closest(".cbd-card"), G = o.game(), p; if (e.isPrimary) drag = null; if (!c || !G || drag || (e.button && e.pointerType === "mouse")) return; p = B.get(G).at[c.dataset.b.slice(5)]; if (p) drag = { G: G, el: c, id: c.dataset.b.slice(5), by: e.pointerId, x: e.clientX, y: e.clientY, at: p, box: c.parentNode.getBoundingClientRect(), on: false }; });
  o.stage.addEventListener("pointermove", function (e) {
    if (!drag || e.pointerId !== drag.by) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!drag.on) { if (dx * dx + dy * dy < 49) return; drag.on = true; drag.el.classList.add("held"); try { drag.el.setPointerCapture(e.pointerId); } catch (x) {} }
    B.move(drag.G, drag.id, drag.at[0] + dx / drag.box.width * 100, drag.at[1] + dy / drag.box.height * 100); var p = B.get(drag.G).at[drag.id]; drag.el.style.left = p[0] + "%"; drag.el.style.top = p[1] + "%"; strings(drag.id, p[0], p[1]);
  });
  function drop(e) { if (!drag || e.pointerId !== drag.by) return; var d = drag; drag = null; if (!d.on) return; d.el.classList.remove("held"); quiet = performance.now() + 60; o.keep(); if (o.game() === d.G) o.render(); }
  o.stage.addEventListener("pointerup", drop); o.stage.addEventListener("pointercancel", drop);
  o.stage.addEventListener("keydown", function (e) {
    var c = e.target.closest && e.target.closest(".cbd-card"), w = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key], G = o.game(); if (!G) return;
    if (e.target.id === "cbdText" && e.key === "Enter" && !e.isComposing) { e.preventDefault(); tap("who"); return; } if (!c || !w) return; var id = c.dataset.b.slice(5), p = B.get(G).at[id]; if (!p) return; e.preventDefault(); B.move(G, id, p[0] + w[0], p[1] + w[1]); done();
  });
  o.stage.addEventListener("input", function (e) { var G = o.game(); if (e.target.id !== "cbdNotes" || !G) return; G.nt = e.target.value.slice(0, 3000); clearTimeout(late); late = setTimeout(o.keep, 400); });
  o.stage.addEventListener("focusout", function (e) { if (e.target.id === "cbdNotes") { clearTimeout(late); o.keep(); } }); window.addEventListener("pagehide", function () { if (late && o.game()) o.keep(); });
  return { html: html, after: after };
};
})();
