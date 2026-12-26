/* The Beika Casebook: the page. The rules are in casebook-data.js, the stories in casebook-cases.js, the full-screen frame in arena-kit.js.
   On a large screen the map lies beside the desk (story, newspaper, clues, directory); on a phone each is a tab. */
(function () {
"use strict";
var E = window.Casebook, SY = window.ConanScenery, FX = window.ConanFX, K = window.ArenaKit, put = K.put, html = document.documentElement, $ = function (id) { return document.getElementById(id); }, KEY = "conanCasebook";
function L(en, vi) { return html.lang === "vi" ? vi : en; }
function T(p) { return p[html.lang === "vi" ? 1 : 0]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function txt(p) { return esc(T(p)); }
function pic(im) { return '<img src="Card_List/small/' + im + '.webp" alt="" draggable="false" loading="lazy">'; }
function face(o) { return '<span class="cb-face' + (o.im ? "" : " em") + '">' + (o.im ? pic(o.im) : "<i>" + (o.e || "🏠") + "</i>") + "</span>"; }
function btn(l, a, cls, off) { return '<button type="button" class="btn ' + (cls || "ghost") + '" data-a="' + a + '"' + (off ? " disabled" : "") + ">" + l + "</button>"; }

/* ---------- what is remembered: one open attempt for each case, and the best score ---------- */
var M = { v: 1, pick: E.CASES[0].id, helper: "conan", open: {}, best: {} };
try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && E.def(o.pick) && E.HELPERS[o.helper]) { M = o; Object.keys(M.open).forEach(function (k) { if (!E.def(k)) delete M.open[k]; }); } } catch (e) {}
function keep() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
if (!M.ends) M.ends = {};
var G = null, C = null, ui = {};
/* the four endings of a case, those you have found in color; long: with what the others ask for */
function ends(id, long) {
  var have = M.ends[id] || []; return E.ENDS.map(function (e) { var on = have.indexOf(e.id) > -1, t = on && E.def(id).fin ? txt(E.def(id).fin[e.id].n) : long ? txt(e.d) : on ? "✓" : "???"; return long ? '<li class="' + (on ? "on" : "") + '"><i aria-hidden="true">' + e.ic + "</i><span><b>" + txt(e.n) + "</b><small>" + t + "</small></span></li>" : '<i class="' + (on ? "on" : "") + '" title="' + txt(e.n) + ": " + t + '">' + e.ic + "</i>"; }).join("");
}
function fresh() { ui = { pane: "book", page: 0, view: -1, sel: null, place: null, issue: E.papers(G).length - 1, map: (E.area(C.id).maps || [{}])[0].id, news: [], ans: [], hint: null, last: null }; }

/* ---------- the menu ---------- */
function menu() {
  var c = E.def(M.pick), st = M.open[c.id], b = M.best[c.id], h = E.HELPERS[M.helper];
  /* a window onto the place of the chosen case */
  SY.set($("cbHero"), c.area || c.scene, c.area && c.scene); var cap = $("cbHero").querySelector(".sy-cap"); if (!cap) { cap = document.createElement("div"); cap.className = "sy-cap"; $("cbHero").appendChild(cap); }
  /* everything about the chosen case stands here, so the list below can stay small */
  put(cap, "<small>📍 " + txt(E.area(c.id).n) + " · " + txt(E.PAPERS[c.paper].date) + " · " + "★".repeat(c.lvl) + (c.mood ? " · " + E.MOODS[c.mood][0] + " " + txt(E.MOODS[c.mood][1]) : "") + "</small><b>" + c.ic + " " + txt(c.n) + "</b><p>" + txt(c.sum) + "</p>" +
    (b !== undefined || M.ends[c.id] ? '<div class="cb-mine">' + (b !== undefined ? "<span>🏅 " + L("Best score: ", "Điểm cao nhất: ") + b + "</span>" : "") + '<span class="cb-dots4" role="img" aria-label="' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + (M.ends[c.id] || []).length + '/4">' + ends(c.id) + "</span></div>" : "")); $("cbHero").hidden = false;
  put($("cbSetup"), '<div class="panel pm-pick"><div class="pm-head"><h2>' + L("Choose a case", "Chọn vụ án") + '</h2></div><div class="cb-cases" role="group">' + E.CASES.map(function (x, n) {
    var best = M.best[x.id]; return (n && x.area && !E.CASES[n - 1].area ? '<h3 class="cb-group">' + L("Away from Tokyo", "Rời khỏi Tokyo") + "</h3>" : n && x.area === "world" && E.CASES[n - 1].area !== "world" ? '<h3 class="cb-group">' + L("Around the world: the Meridian Club", "Vòng quanh thế giới: Câu lạc bộ Kinh Tuyến") + "</h3>" : "") + '<button type="button" class="cb-case a-' + (x.area || "beika") + (x.lvl > 5 ? " special" : "") + '" data-m="case:' + x.id + '" aria-pressed="' + (x.id === c.id) + '"><i aria-hidden="true">' + x.ic + "</i><span><b>" + txt(x.n) + '</b><small><span role="img" aria-label="' + L("Difficulty ", "Độ khó ") + x.lvl + '/5">' + "★".repeat(x.lvl) + "</span>" + (x.mood === "world" ? " 🌍" : x.area ? " " + txt(E.AREAS[x.area].n) : "") +
      (M.open[x.id] || best !== undefined ? " <em>" + (M.open[x.id] ? '<span role="img" aria-label="' + L("Open", "Đang điều tra") + '">📖</span>' : "") + (best !== undefined ? '<span title="' + L("Best score", "Điểm cao nhất") + '">🏅' + best + "</span>" : "") + "</em>" : "") + "</small></span></button>";
  }).join("") + '</div></div><div class="panel pm-opp"><h2>' + L("Who comes with you?", "Ai đi cùng bạn?") + '</h2><div class="pm-tiles six" role="group">' + Object.keys(E.HELPERS).map(function (k) {
    var x = E.HELPERS[k]; return '<button type="button" class="pm-tile" data-m="helper:' + k + '" aria-pressed="' + (k === (st ? st.helper : M.helper)) + '"' + (st ? " disabled" : "") + '><span class="pm-art">' + pic(x.im) + "</span><b>" + txt(x.n) + "</b></button>";
  }).join("") + "</div>" + (function () { var x = st ? E.HELPERS[st.helper] : h; return '<p class="why"><b>' + txt(x.s) + "</b> (" + L("once", "một lần") + "): " + txt(x.d) + "</p>"; })() +
    '<div class="pm-go">' + '<button type="button" class="btn pm-play" data-m="play">' + (st ? L("Continue the case", "Tiếp tục vụ án") : L("Open the case", "Mở vụ án")) + "</button>" + (st ? '<button type="button" class="btn ghost" data-m="reset">' + (ui.sure ? L("Really start again?", "Chắc chắn làm lại?") : L("Start again", "Làm lại từ đầu")) + "</button>" : "") + "</div>" + (ui.note ? '<p class="why" role="status">' + ui.note + "</p>" : "") +
    (b !== undefined && !st ? '<p class="why">' + L("You know the truth now, but there are four endings, and perhaps you can do it with fewer leads.", "Bạn đã biết sự thật, nhưng vụ này có bốn kết thúc, và có thể bạn cần ít đầu mối hơn.") + "</p>" : "") + "</div>");
}
$("cbSetup").addEventListener("click", function (e) {
  var b = e.target.closest("[data-m]"); if (!b || b.disabled) return; var p = b.dataset.m.split(":"), sure = ui.sure; ui.sure = false; ui.note = "";
  if (p[0] === "case") { M.pick = p[1]; waiting = ""; ahead(); } if (p[0] === "helper") M.helper = p[1];
  if (p[0] === "reset") { if (sure) delete M.open[M.pick]; else ui.sure = true; }
  keep(); if (p[0] === "play") play(); else menu();
});
/* the stories are by far the largest part, so only the file with the chosen case is fetched: when its card is chosen, or at once if Play is quicker */
var FILES = {}, waiting = "";
function need(c, done) {
  if (c.open) { if (done) done(true); return; }
  var f = "assets/casebook-" + (!c.area ? "cases" : ["vietnam", "world", "atlas"].indexOf(c.area) > -1 ? c.area : "away") + ".js", l = FILES[f]; if (l) { if (done) l.push(done); return; }
  l = FILES[f] = done ? [done] : []; var e = document.createElement("script"), end = function () { delete FILES[f]; e.remove(); l.forEach(function (d) { d(!!c.open); }); }; e.src = f; e.onload = e.onerror = end; document.head.appendChild(e);
}
function ahead() { if (!(navigator.connection && navigator.connection.saveData)) need(E.def(M.pick), function () { if (!G && !K.on()) menu(); }); }
window.addEventListener("load", function () { setTimeout(ahead, 200); });
function play() {
  C = E.def(M.pick); if (!C.open) {
    var id = waiting = C.id; ui.note = L("Opening the case…", "Đang mở vụ án…"); menu();
    need(C, function (ok) { if (waiting !== id || G) return; waiting = ""; if (ok) { ui.note = ""; play(); } else { ui.note = L("The case could not be loaded. Check your connection and try again.", "Không tải được vụ án. Hãy kiểm tra kết nối rồi thử lại."); menu(); } }); return;
  }
  waiting = ""; G = M.open[C.id]; var isNew = !G; if (isNew) G = M.open[C.id] = E.start(C.id, M.helper); else if (!G.done) E.mend(G); fresh(); if (!isNew) { ui.page = -1; ui.view = G.seen.length - 1; }
  keep(); K.forget(); $("cbStage").classList.remove("idle"); $("cbOver").hidden = true;
  K.enter($("cbStage"), { pages: pages, music: function () { return C ? E.area(C.id).music : "casebook"; }, changed: function () { if (G) render(); }, onLeave: function () { SY.clear(); $("cbStage").classList.add("idle"); G = null; over(null); menu(); ahead(); $("cbSetup").scrollIntoView({ block: "start" }); } });
  put($("cbSetup"), ""); $("cbHero").hidden = true; render(); if (isNew) { opening(0); SY.file({ title: T(C.n), sub: T(E.PAPERS[C.paper].date), ic: C.ic, stamp: "★".repeat(C.lvl) }); }
}
function pages() { return [{ l: L("How to play", "Cách chơi"), h: function () { return $("cbRules").outerHTML.replace(' id="cbRules"', ""); } }]; }

/* ---------- pages over the table: the opening, the questions, the solution ---------- */
function over(h) { var b = $("cbOver"); b.hidden = !h; $("cbStage").classList.toggle("covered", !!h); put(b, h || ""); if (h) { b.scrollTop = 0; var f = b.querySelector(".btn"); if (f) f.focus({ preventScroll: true }); } }
function opening(n) {
  ui.page = n; if (n >= C.open.length) { ui.page = -1; over(null); render(); return; }
  over('<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + txt(C.n) + '"><i class="cb-big" aria-hidden="true">' + C.ic + "</i><small>" + txt(E.PAPERS[C.paper].date) + "</small><h3>" + txt(C.n) + "</h3><p>" + txt(C.open[n]) + '</p><div class="cb-dots" aria-hidden="true">' + C.open.map(function (x, i) { return "<i" + (i <= n ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="pbtns">' + (n ? btn("◀ " + L("Back", "Lại"), "open:" + (n - 1)) : "") + btn(n < C.open.length - 1 ? L("Next", "Tiếp") + " ▶" : L("Investigate", "Bắt đầu điều tra") + " ▶", "open:" + (n + 1), "gold") + "</div></div>");
  var g = $("cbOver").querySelector(".gold"); if (g) g.focus({ preventScroll: true }); SY.tell($("cbOver").querySelector(".cb-sheet p"));
}
function questions() {
  var left = C.q.filter(function (q, i) { return ui.ans[i] === undefined; }).length;
  over('<div class="cb-sheet wide" role="dialog" aria-modal="true" aria-label="' + L("Your conclusion", "Kết luận của bạn") + '"><small>' + C.ic + " " + txt(C.n) + "</small><h3>" + L("Your conclusion", "Kết luận của bạn") + "</h3><p>" + L("You can answer only once. Then Conan tells his version.", "Bạn chỉ được trả lời một lần. Sau đó Conan sẽ kể lời giải của cậu ấy.") + "</p>" + C.q.map(function (q, i) {
    var aim = G.helper === "akai" && !G.used, out = G.out[0] === i ? G.out.slice(1) : [];
    return '<fieldset class="cb-q"><legend>' + (q.bonus ? "<em>" + L("Extra", "Phụ") + " +" + E.PTS.bonus + "</em> " : "<em>+" + E.PTS.main + "</em> ") + txt(q.q) + "</legend>" + E.order(C.id, i).map(function (n) { var x = out.indexOf(n) > -1; return '<button type="button" class="cb-o' + (x ? " gone" : "") + '" data-a="ans:' + i + ":" + n + '" aria-pressed="' + (ui.ans[i] === n) + '"' + (x ? " disabled" : "") + ">" + txt(q.o[n]) + "</button>"; }).join("") + (aim ? '<button type="button" class="chip" data-a="akai:' + i + '">🎯 ' + txt(E.HELPERS.akai.s) + "</button>" : "") + "</fieldset>";
  }).join("") + '<div class="pbtns cb-foot">' + btn(L("Keep investigating", "Điều tra tiếp"), "shut") + btn(left ? L("Still to answer: ", "Còn phải trả lời: ") + left : L("This is my conclusion", "Đây là kết luận của tôi"), "finish", "gold", left) + "</div></div>");
}
/* what follows the answers: the truth and what became of everybody. If the case was solved, the truth comes first; if not, you see what your
   mistake leads to and then what really happened */
function result(n) {
  var s = E.score(G), e = E.ending(G), f = C.fin[e.id], won = s.main, last = C.end.length + 1, at = won ? last - 1 : 0, k = won ? n : n - 1;
  ui.res = Math.min(n, last);
  if (n < last) {
    over((n === at ? '<div class="cb-sheet cb-end e-' + e.id + '" role="dialog" aria-modal="true" aria-label="' + txt(f.n) + '"><i class="cb-big" aria-hidden="true">' + e.ic + "</i><small>" + L("Ending: ", "Kết thúc: ") + txt(e.n) + "</small><h3>" + txt(f.n) + "</h3><p>" + txt(f.t) + "</p>" :
      '<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + L("The solution", "Lời giải") + '">' + face(E.HELPERS.conan) + "<small>" + (won ? L("The solution", "Lời giải") : L("What really happened", "Sự thật là")) + " " + (k + 1) + "/" + C.end.length + "</small><h3>" + txt(C.n) + "</h3><p>" + txt(C.end[k]) + "</p>") +
      '<div class="pbtns">' + (n ? btn("◀ " + L("Back", "Lại"), "res:" + (n - 1)) : "") + btn((n < last - 1 ? L("Next", "Tiếp") : L("Your score", "Điểm của bạn")) + " ▶", "res:" + (n + 1), "gold") + "</div></div>");
    $("cbOver").querySelector(".gold").focus({ preventScroll: true }); SY.tell($("cbOver").querySelector(".cb-sheet p"));
    if (n === at) SY.stamp($("cbOver").querySelector(".cb-sheet"), won ? L("Case closed", "Đã phá án") : e.id === "sad" ? L("Too late", "Quá muộn") : L("Unsolved", "Chưa phá án"), won ? "good" : e.id); return;
  }
  function row(a, b) { return "<tr><td>" + a + "</td><td>" + (b > 0 ? "+" : "") + b + "</td></tr>"; }
  over('<div class="cb-sheet wide" role="dialog" aria-modal="true" aria-label="' + L("Your score", "Điểm của bạn") + '"><div class="cb-score"><b data-n="score">' + s.total + "</b><span><small>" + L("Your score", "Điểm của bạn") + "</small><strong>" + txt(E.rank(s.total)) + "</strong></span></div><table>" + row(L("Right answers: ", "Trả lời đúng: ") + s.right + "/" + s.of, s.pts) +
    row(L("Leads: you ", "Đầu mối: bạn ") + E.leads(G) + ", Conan " + C.path.length, s.walk) + (s.miss ? row(L("Clues that did not fit", "Ghép sai manh mối"), s.miss) : "") + "</table>" +
    '<ul class="cb-ans">' + C.q.map(function (q, i) { var ok = G.ans[i] === 0; return "<li class=\"" + (ok ? "ok" : "no") + '"><b>' + (ok ? "✓" : "✗") + "</b><span>" + txt(q.q) + "<strong>" + txt(q.o[0]) + "</strong><small>" + q.why.map(function (w) { var c = E.clue(G, w); return c.e + " " + txt(c.n); }).join(" · ") + "</small></span></li>"; }).join("") + "</ul>" +
    '<div class="cb-route"><small>' + L("Conan's leads", "Đường đi của Conan") + "</small>" + C.path.map(function (k) { return "<span" + (E.been(G, k) ? ' class="on"' : "") + ">" + (E.place(k).e || "🏠") + " " + txt(E.name(k)) + "</span>"; }).join("<i>→</i>") + '</div><small class="cb-gap">' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + (M.ends[C.id] || []).length + '/4</small><ul class="cb-endlist">' + ends(C.id, 1) + '</ul><div class="pbtns">' + btn("◀ " + L("The solution", "Lời giải"), "res:0") + btn(L("Back to the cases", "Về danh sách vụ án"), "home", "gold") + "</div></div>");
}

/* ---------- the map ---------- */
function mapHtml() {
  var A = E.area(C.id), on = function (k) { return !A.maps || E.place(k).map === ui.map; }, pts = G.seen.filter(function (v) { return on(v.k); }).slice(-5).map(function (v) { return E.place(v.k); }), ks = Object.keys(E.town(C.id)).filter(on), P = ui.place && E.place(ui.place);
  /* your last few steps (more would cover the names); phones turn the map by a quarter, so x and y change places there */
  var way = pts.length ? '<polyline points="' + pts.map(function (p) { return K.phone() ? (p.y + .5) * 100 + "," + (p.x + .5) * 100 : (p.x + .5) * 100 + "," + (p.y + .5) * 100; }).join(" ") + '"/>' : "";
  /* a case with several maps: which one lies on the table. Traveling costs nothing */
  return (A.maps ? '<div class="cb-houses' + (A.maps.length > 4 ? " crowded" : "") + '" role="group" aria-label="' + L("Maps", "Bản đồ") + '">' + A.maps.map(function (m) { var n = G.seen.filter(function (v) { return E.place(v.k).map === m.id; }).length; return '<button type="button" class="chip" data-a="map:' + m.id + '" aria-pressed="' + (ui.map === m.id) + '">' + "<i>" + m.e + "</i> " + txt(m.n) + (n ? " <small>" + n + "</small>" : "") + "</button>"; }).join("") + "</div>" : "") + '<svg viewBox="0 0 ' + (K.phone() ? A.h * 100 + " " + A.w * 100 : A.w * 100 + " " + A.h * 100) + '" preserveAspectRatio="none" aria-hidden="true">' + way + "</svg>" + ks.map(function (k) {
    var p = E.place(k), b = E.been(G, k), n = G.seen.findIndex(function (v) { return v.k === k; }) + 1;
    return '<button type="button" class="cb-pin' + (p.who ? " home" : "") + (b ? " been" : "") + (ui.place === k ? " on" : "") + (ui.hint === k ? " hint" : "") + '" data-a="place:' + k + '" data-k="p-' + k + '" style="--x:' + p.x + ";--y:" + p.y + '" aria-pressed="' + (ui.place === k) + '"><i aria-hidden="true">' + (p.e || "🏠") + "</i><b>" + txt(E.name(k)) + "</b>" + (b ? "<em>" + n + "</em>" : "") + "</button>";
  }).join("") + (ui.last && on(ui.last) ? '<span class="cb-me" id="cbMe" style="--x:' + E.place(ui.last).x + ";--y:" + E.place(ui.last).y + '">🔎</span>' : "");
}
function placeBar() {
  var k = ui.place, P = k && E.place(k); if (!k) return "<p>" + L("Tap a place on the map. Every new visit is one lead; the fewer you need, the better.", "Chạm một nơi trên bản đồ. Mỗi nơi mới là một đầu mối; dùng càng ít càng tốt.") + "</p>";
  var b = E.been(G, k); return face(P) + "<div><b>" + txt(E.name(k)) + "</b><p>" + (P.d ? txt(P.d) : L("A private home.", "Nhà riêng.")) + "</p></div>" + (b ? btn(L("Read again", "Đọc lại"), "read:" + k) : G.done ? "" : btn(G.bike ? L("Go (free)", "Đến (miễn phí)") : L("Go there", "Đến đó"), "go:" + k, "gold"));
}

/* ---------- the desk ---------- */
function clueCard(id, big) {
  var c = E.clue(G, id); return '<button type="button" class="cb-clue' + (c.paper ? " paper" : c.con ? " con" : "") + (ui.sel === id ? " on" : "") + (G.mark.indexOf(id) > -1 ? " mark" : "") + (ui.pair && ui.pair.indexOf(id) > -1 ? " hint" : "") + '" data-a="clue:' + id + '" data-u="' + id + '" data-z="c" data-s="0" aria-pressed="' + (ui.sel === id) + '"><i aria-hidden="true">' + c.e + "</i><b>" + txt(c.n) + "</b><span>" + txt(c.d) + "</span></button>";
}
function book() {
  var v = ui.view, s = G.seen[v], h;
  if (s) { var P = E.place(s.k), e = E.entry(G, s.k); h = '<article class="cb-text">' + face(P) + "<div><small>" + L("Lead ", "Đầu mối ") + (v + 1) + (s.free ? " · " + L("free", "miễn phí") : "") + "</small><h3>" + txt(E.name(s.k)) + "</h3></div><p>" + txt(e.t) + "</p>" + (e.c.length ? '<div class="cb-found"><small>' + L("In your notebook", "Đã ghi vào sổ") + "</small>" + e.c.map(function (c) { var x = C.clues[c]; return '<button type="button" class="chip" data-a="see:' + c + '">' + x.e + " " + txt(x.n) + "</button>"; }).join("") + "</div>" : "") + "</article>"; }
  else h = '<article class="cb-text"><i class="cb-big" aria-hidden="true">' + C.ic + "</i><div><small>" + txt(E.PAPERS[C.paper].date) + "</small><h3>" + txt(C.n) + "</h3></div>" + C.open.map(function (p) { return "<p>" + txt(p) + "</p>"; }).join("") + "</article>";
  return h + '<div class="cb-log"><button type="button" class="chip" data-a="view:-1" aria-pressed="' + (v < 0) + '">' + C.ic + " " + L("How it began", "Khởi đầu") + "</button>" + G.seen.map(function (x, i) { return '<button type="button" class="chip" data-a="view:' + i + '" aria-pressed="' + (i === v) + '">' + (i + 1) + ". " + txt(E.name(x.k)) + "</button>"; }).join("") + "</div>";
}
function paper() {
  var l = E.papers(G), p = l[ui.issue];
  return (l.length > 1 ? '<div class="cb-issues" role="group">' + l.map(function (x, i) { return '<button type="button" class="chip" data-a="issue:' + i + '" aria-pressed="' + (i === ui.issue) + '">' + txt(x.date) + "</button>"; }).reverse().join("") + "</div>" : "") + '<div class="cb-paper"><header><b>' + txt(E.area(C.id).post) + "</b><small>" + txt(p.date) + "</small></header>" + p.a.map(function (a) {
    var have = G.got.indexOf(a.id) > -1; return "<article" + (have ? ' class="cut"' : "") + "><h4>" + txt(a.h) + "</h4><p>" + txt(a.t) + '</p><button type="button" class="chip" data-a="cut:' + a.id + '"' + (have || G.done ? " disabled" : "") + ">" + (have ? "✓ " + L("Cut out", "Đã cắt") : "✂️ " + L("Cut out", "Cắt lại")) + "</button></article>";
  }).join("") + "</div>";
}
function clues() {
  return '<p class="cb-tip">' + (ui.msg ? "<b class=\"" + ui.msg[0] + '">' + ui.msg[1] + "</b>" : ui.sel ? L("Now tap the clue that belongs to it.", "Giờ hãy chạm manh mối khớp với nó.") : L("Tap two clues that belong together to draw a conclusion. A pair that does not fit costs ", "Chạm hai manh mối khớp nhau để rút ra suy luận. Ghép sai bị trừ ") + E.PTS.miss + L(" points. Newspaper articles you cut out are clues too.", " điểm. Bài báo bạn cắt ra cũng là manh mối.") + (C.links.some(function (l) { return l.gives; }) ? L(" In this case a conclusion 💡 can be joined with another clue.", " Trong vụ này, một suy luận 💡 có thể ghép tiếp với manh mối khác.") : "")) + "</p>" +
    (G.links.length ? '<div class="cb-links">' + G.links.map(function (i) { var l = C.links[i], a = E.clue(G, l.a), b = E.clue(G, l.b); return '<div class="cb-link" data-l="' + i + '"><small>' + a.e + " " + txt(a.n) + " + " + b.e + " " + txt(b.n) + "</small><p>💡 " + txt(l.t) + "</p></div>"; }).join("") + "</div>" : "") + '<div class="cb-clues">' + G.got.map(function (c) { return clueCard(c); }).join("") + "</div>";
}
function directory() {
  function row(k) { var p = E.place(k); return '<li><button type="button" data-a="place:' + k + '" aria-pressed="' + (ui.place === k) + '"><i aria-hidden="true">' + (p.e || "🏠") + "</i><span><b>" + txt(E.name(k)) + (E.been(G, k) ? " ✓" : "") + "</b>" + (p.d ? "<small>" + txt(p.d) + "</small>" : "") + "</span></button></li>"; }
  var ks = Object.keys(E.town(C.id)); if (E.area(C.id).maps) return E.area(C.id).maps.map(function (m) { return "<h3>" + m.e + " " + txt(m.n) + '</h3><ul class="cb-dir two">' + ks.filter(function (k) { return E.place(k).map === m.id; }).map(row).join("") + "</ul>"; }).join("");
  return "<h3>" + L("Places", "Địa điểm") + '</h3><ul class="cb-dir">' + ks.filter(function (k) { return !E.place(k).who; }).map(row).join("") + "</ul>" + (!ks.some(function (k) { return E.place(k).who; }) ? "" : "<h3>" + L("People at home", "Nhà riêng") + '</h3><ul class="cb-dir two">' + ks.filter(function (k) { return E.place(k).who; }).sort(function (a, b) { var x = T(E.name(a)), y = T(E.name(b)); return x < y ? -1 : x > y ? 1 : 0; }).map(row).join("") + "</ul>");
}
var TABS = [["map", "🗺️", ["Map", "Bản đồ"]], ["book", "📖", ["Story", "Diễn biến"]], ["paper", "📰", ["Paper", "Báo"]], ["clues", "🧩", ["Clues", "Manh mối"]], ["dir", "📇", ["Directory", "Danh bạ"]]];
function render() {
  if (!G) return; var h = E.HELPERS[G.helper], n = E.leads(G);
  /* the finale is heroic, unless the culprit gets away (another object, so that the music may turn once more) */
  var open = !$("cbOver").hidden; K.mood(G.done ? C.fin : G, [{ sol: open && (G.done || !!ui.solving), mine: !G.done || E.ending(G).id !== "bad", near: false }]);
  $("cbStage").dataset.pane = ui.pane; var A = E.area(C.id), mp = $("cbMap"); $("cbStage").dataset.area = C.area || "beika"; mp.style.setProperty("--w", A.w); mp.style.setProperty("--h", A.h); mp.classList.toggle("multi", !!A.maps); $("cbStage").dataset.scene = C.scene || ""; SY.set($("cbView"), C.area || C.scene, A.maps ? ui.map : "");
  put($("cbTop"), '<button type="button" class="ar-menu" data-k="menu" aria-label="Menu">☰</button><b class="cb-name">' + C.ic + " " + txt(C.n) + '</b><span class="cb-lead" title="' + L("Leads used", "Đầu mối đã dùng") + '">👣 <b data-n="leads" data-c="' + n + '">' + n + "</b><small> " + L("leads", "đầu mối") + "</small></span>" +
    '<button type="button" class="cb-help" data-a="help"' + (G.used || G.done ? " disabled" : "") + ' title="' + txt(h.d) + '">' + pic(h.im) + "<span><b>" + txt(h.s) + "</b><small>" + (G.used ? L("used", "đã dùng") : txt(h.n)) + "</small></span></button>" + btn(G.done ? L("The result", "Kết quả") : L("Solve", "Phá án"), "solve", "gold"));
  /* a phone shows the map or the desk; the hidden one is left alone and drawn when its tab is opened */
  var one = K.phone(), map = ui.pane === "map";
  if (!one || map) { put($("cbMap"), mapHtml()); put($("cbBar"), placeBar()); }
  put($("cbTabs"), TABS.map(function (t) { return '<button type="button" class="cb-tab t-' + t[0] + '" data-a="pane:' + t[0] + '" aria-pressed="' + (ui.pane === t[0]) + '"><i aria-hidden="true">' + t[1] + "</i><b>" + T(t[2]) + "</b>" + (t[0] === "clues" ? "<em>" + G.got.length + "</em>" : "") + "</button>"; }).join(""));
  if (!one || !map) put($("cbDesk"), ui.pane === "paper" ? paper() : ui.pane === "clues" ? clues() : ui.pane === "dir" ? directory() : book());
}
/* the first look into the newspaper of a case: it comes spinning out of the dark, as in the old films */
function pane(p) { var was = ui.pane; ui.pane = p; ui.msg = null; render(); $("cbDesk").scrollTop = 0; if (was === p) return;
  if (p === "paper" && !ui.spun) { ui.spun = 1; FX.sound("swoosh"); anim($("cbDesk").querySelector(".cb-paper"), [{ transform: "rotate(-760deg) scale(.04)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "none", opacity: 1 }], 820); }
  else if (p === "clues") pop(".cb-clue:nth-last-child(-n+8)"); }
function anim(el, k, ms, o) { if (el && FX.on()) el.animate(k, Object.assign({ duration: FX.dur(ms), easing: "cubic-bezier(.2,.8,.25,1)" }, o)); }
function pop(sel) { [].forEach.call($("cbDesk").querySelectorAll(sel), function (e, i) { anim(e, [{ opacity: 0, transform: "translateY(16px) rotate(-3deg) scale(.92)" }, { opacity: 1, transform: "none" }], 380, { delay: 160 + i * 110, fill: "backwards" }); }); }

/* ---------- what you do ---------- */
/* puts the map with this place on the table */
function follow(k) { var m = E.place(k).map; if (m) ui.map = m; }
var busy = false;
function go(k) {
  if (busy) return; var from = ui.last, r = E.visit(G, k); if (!r) return; keep(); ui.last = k; follow(k); ui.hint = null; ui.pair = null; FX.sound("steps");
  var end = function () { busy = false; if (!G) return; ui.view = G.seen.length - 1; pane("book"); FX.sound(r.c.length ? "evidence" : "turn"); SY.tell($("cbDesk").querySelector(".cb-text>p")); pop(".cb-found .chip"); };
  if (!FX.on()) { end(); return; }
  /* the magnifying glass walks over the map first */
  var here = from && $("cbMap").querySelector('[data-a="place:' + from + '"]'); busy = true; ui.pane = "map"; follow(k); render(); if (here && here.isConnected) SY.walk(here, $("cbMap").querySelector('[data-a="place:' + k + '"]')); var me = $("cbMe"), a = me.getBoundingClientRect(), f = from && $("cbMap").querySelector('[data-a="place:' + from + '"]'), b = f ? f.getBoundingClientRect() : null;
  anim(me, [{ transform: b ? "translate(" + (b.left - a.left) + "px," + (b.top - a.top) + "px)" : "scale(3)", opacity: b ? 1 : 0 }, { transform: "none", opacity: 1 }], 620); setTimeout(end, FX.dur(760));
}
function tapClue(id) {
  if (G.done) return; ui.msg = null; ui.pair = null; if (!ui.sel) { ui.sel = id; render(); return; } var a = ui.sel; ui.sel = null; if (a === id) { render(); return; }
  var r = E.link(G, a, id); keep();
  if (r === "known") ui.msg = ["ok", L("You have already drawn that conclusion.", "Bạn đã rút ra suy luận này rồi.")];
  else if (r === "near") ui.msg = ["ok", L("These two are on the same trail, but alone they prove nothing yet. No points lost.", "Hai manh mối này cùng một hướng, nhưng riêng chúng chưa chứng minh được gì. Không bị trừ điểm.")];
  else if (r === "again") ui.msg = ["no", L("You have tried this pair before.", "Bạn đã thử cặp này rồi.")];
  else if (r === -1) { ui.msg = ["no", "−" + E.PTS.miss + " · " + L("These two have nothing to do with each other.", "Hai manh mối này không liên quan đến nhau.")]; FX.sound("robbed"); }
  else if (r !== "same") { ui.msg = ["ok", L("That fits! A new conclusion:", "Khớp rồi! Một suy luận mới:")]; FX.sound("ready"); }
  if (typeof r === "number" && r > -1) {
    var show = function () { busy = false; if (!G) return; render(); $("cbDesk").scrollTop = 0; pop('[data-l="' + r + '"]'); FX.burst(FX.rectOf($("cbDesk").querySelector('[data-l="' + r + '"]'))); };
    if (!FX.on()) { show(); return; }
    /* first the string between the two cards, then what follows from them */
    busy = true; SY.string($("cbDesk").querySelector('[data-u="' + a + '"]'), $("cbDesk").querySelector('[data-u="' + id + '"]'), 760); setTimeout(show, FX.dur(720)); return;
  }
  render(); if (r === -1) anim($("cbDesk").querySelector(".cb-tip"), [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "none" }], 300);
}
function flash(t) { var f = $("cbFlash"); f.textContent = t; f.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(function () { f.hidden = true; }, 3600); }
function skill() {
  if (G.helper === "akai") { flash(L("Akai helps at the end: open the questions and choose one.", "Akai giúp ở phần cuối: mở các câu hỏi và chọn một câu.")); return; }
  var r = E.help(G); if (!r) { flash({ kid: L("Visit a place first.", "Hãy ghé một nơi trước đã."), furuya: L("Nothing you have so far belongs together. Find more clues first.", "Những gì bạn có chưa khớp với nhau. Hãy tìm thêm manh mối."), haibara: L("Nothing here to analyze yet.", "Chưa có gì để phân tích.") }[G.helper] || L("That does not help now.", "Lúc này chưa giúp được.")); return; }
  keep(); FX.sound("ability");
  if (G.helper === "conan") { ui.hint = ui.place = r.place; follow(r.place); ui.pane = "map"; flash(L("“Something tells me we should look here: ", "“Linh cảm bảo tớ nên xem chỗ này: ") + T(E.name(r.place)) + ".”"); }
  if (r.bike) flash(L("Your next visit is free.", "Lần ghé thăm kế tiếp miễn phí.")); if (G.helper === "kid") flash(L("Nobody saw you there. That visit no longer counts.", "Không ai thấy bạn ở đó. Lần ghé ấy không còn bị tính."));
  if (r.pair) { ui.pair = r.pair; ui.pane = "clues"; } if (r.mark) { ui.pane = "clues"; flash(L("The marked clues belong to a deduction.", "Manh mối được đánh dấu thuộc về một suy luận.")); } render();
}
$("cbStage").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || b.disabled || !G || busy) return; var p = b.dataset.a.split(":"), a = p[0], v = p[1];
  if (a === "place") { ui.place = ui.place === v && ui.pane !== "dir" ? null : v; follow(v); if (K.phone() && ui.pane === "dir") ui.pane = "map"; render(); }
  else if (a === "map") { ui.map = v; if (ui.place && E.place(ui.place).map !== v) ui.place = null; render(); }
  else if (a === "go") go(v); else if (a === "read") { ui.view = G.seen.findIndex(function (x) { return x.k === v; }); pane("book"); } else if (a === "view") { ui.view = +v; pane("book"); }
  else if (a === "pane") { if (v === "book" && ui.view < 0 && G.seen.length) ui.view = G.seen.length - 1; pane(v); } else if (a === "issue") { ui.issue = +v; pane("paper"); }
  else if (a === "cut") { E.cut(G, v); keep(); FX.sound("draw"); FX.orbs(FX.rectOf(b), FX.rectOf($("cbTabs").querySelector(".t-clues")), 2); render(); } else if (a === "clue") tapClue(v); else if (a === "see") { pane("clues"); pop('[data-u="' + v + '"]'); }
  else if (a === "help") skill(); else if (a === "open") opening(+v);
  else if (a === "solve") { if (G.done) result(C.end.length + 1); else { ui.solving = true; questions(); } render(); } else if (a === "shut") { ui.solving = false; over(null); render(); }
  else if (a === "ans" || a === "akai") { if (a === "ans") ui.ans[+v] = +p[2]; else if (E.help(G, +v)) { keep(); FX.sound("slash"); if (G.out.indexOf(ui.ans[+v], 1) > 0) delete ui.ans[+v]; } var y = $("cbOver").scrollTop; questions(); $("cbOver").scrollTop = y; var q = $("cbOver").querySelector('[data-a="' + b.dataset.a + '"]'); if (q) q.focus({ preventScroll: true }); }
  else if (a === "finish") { var s = E.finish(G, ui.ans), id = C.id, en = E.ending(G).id, l = M.ends[id] || (M.ends[id] = []); if (l.indexOf(en) < 0) l.push(en); M.best[id] = Math.max(M.best[id] || 0, s.total); keep(); result(0); render(); FX.sound(s.main ? "win" : "lose"); if (FX.on()) FX.banner(s.main ? L("Case Solved!", "Phá án!") : en === "sad" ? L("Not the whole truth", "Chưa hết sự thật") : L("The truth was different", "Sự thật lại khác"), s.right + "/" + s.of, s.main ? "win" : "op"); }
  else if (a === "res") { result(+v); if (+v > C.end.length) SY.count($("cbOver").querySelector(".cb-score b"), E.score(G).total); if (+v > C.end.length) anim($("cbOver").querySelector(".cb-score b"), [{ transform: "scale(3)", opacity: 0 }, { transform: "none", opacity: 1 }], 520); }
  else if (a === "home") { delete M.open[C.id]; var next = E.CASES[E.CASES.indexOf(C) + 1]; if (next && M.best[next.id] === undefined) M.pick = next.id; keep(); K.leave(); }
});
document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !G || !K.on()) return; if (!$("cbOver").hidden) { if (ui.page < 0 && !G.done) { ui.solving = false; over(null); render(); } } else if (ui.sel) { ui.sel = null; render(); } });
var turned = K.phone(); window.addEventListener("resize", function () { if (K.phone() !== turned) { turned = K.phone(); if (G) render(); } });
document.addEventListener("conan-lang", function () { if (!G) { menu(); return; } render(); if (!$("cbOver").hidden) { if (ui.page > -1) opening(ui.page); else if (!G.done) questions(); else result(ui.res); } });
menu();
})();
