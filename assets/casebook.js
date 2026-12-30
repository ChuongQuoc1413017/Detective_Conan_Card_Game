/* The Beika Casebook: the page. The rules are in casebook-data.js, the stories in casebook-cases.js, the full-screen frame in arena-kit.js.
   On a large screen the map lies beside the desk (story, newspaper, clues, directory); on a phone each is a tab. */
(function () {
"use strict";
var E = window.Casebook, SY = window.ConanScenery, FX = window.ConanFX, K = window.ArenaKit, put = K.put, html = document.documentElement, $ = function (id) { return document.getElementById(id); }, KEY = "conanCasebook";
function L(en, vi) { return html.lang === "vi" ? vi : en; }
/* {me}: the name of the detective who has been chosen (the last episode of The Journey speaks of them) */
function T(p) { var s = p[html.lang === "vi" ? 1 : 0]; return s.indexOf("{me}") < 0 ? s : s.split("{me}").join(E.HELPERS[G ? G.helper : M.helper].n[html.lang === "vi" ? 1 : 0]); }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function txt(p) { return esc(T(p)); }
function pic(im) { return '<img src="Card_List/small/' + im + '.webp" alt="" draggable="false" loading="lazy">'; }
function face(o) { return '<span class="cb-face' + (o.im ? "" : " em") + '">' + (o.im ? pic(o.im) : "<i>" + (o.e || "🏠") + "</i>") + "</span>"; }
function btn(l, a, cls, off) { return '<button type="button" class="btn ' + (cls || "ghost") + '" data-a="' + a + '"' + (off ? " disabled" : "") + ">" + l + "</button>"; }

/* ---------- what is remembered: one open attempt for each case, and the best score ---------- */
var M = { v: 1, pick: E.CASES[0].id, helper: "conan", open: {}, best: {} };
try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && E.def(o.pick) && E.HELPERS[o.helper]) M = o; } catch (e) {}
function keep() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
E.sound(M);
/* D: two detectives on one device; G is then the attempt of the one whose turn it is */
var G = null, C = null, D = null, ui = {};
/* the four endings of a case, those you have found in color; long: with what the others ask for */
/* the solution of a case is sealed until it has been solved with 100 points; now: the points of the attempt on the table */
function unsealed(id, now) { return Math.max(M.best[id] || 0, now || 0) >= E.FULL; }
function ends(id, long) {
  var have = M.ends[id] || []; return E.ENDS.map(function (e) { var on = have.indexOf(e.id) > -1, t = on && E.def(id).fin && (unsealed(id) || e.id === "best" || e.id === "good") ? txt(E.def(id).fin[e.id].n) : long ? txt(e.d) : on ? "✓" : "???"; return long ? '<li class="' + (on ? "on" : "") + '"><i aria-hidden="true">' + e.ic + "</i><span><b>" + txt(e.n) + "</b><small>" + t + "</small></span></li>" : '<i class="' + (on ? "on" : "") + '" title="' + txt(e.n) + ": " + t + '">' + e.ic + "</i>"; }).join("");
}
function fresh() { ui = { pane: "book", page: 0, view: -1, sel: null, place: null, issue: E.papers(G).length - 1, map: (E.area(C.id).maps || [{}])[0].id, news: [], ans: [], proof: [], hint: null, last: null }; }

/* ---------- the menu ---------- */
function menu() {
  var c = E.def(M.pick), shutUp = E.locked(M, c.id), duo = M.two && !c.ep, dl = duo && M.duel[c.id], st = duo ? dl && dl.st[0] : M.open[c.id], b = M.best[c.id], h = E.HELPERS[c.who || M.helper];
  /* a window onto the place of the chosen case */
  SY.set($("cbHero"), c.area || c.scene, c.area && c.scene); var cap = $("cbHero").querySelector(".sy-cap"); if (!cap) { cap = document.createElement("div"); cap.className = "sy-cap"; $("cbHero").appendChild(cap); }
  /* everything about the chosen case stands here, so the list below can stay small */
  put(cap, "<small>📍 " + txt(E.area(c.id).n) + " · " + txt(E.PAPERS[c.paper].date) + " · " + "★".repeat(c.lvl) + (c.mood ? " · " + E.MOODS[c.mood][0] + " " + txt(E.MOODS[c.mood][1]) : "") + "</small><b>" + c.ic + " " + txt(c.n) + "</b><p>" + txt(c.sum) + "</p>" + (shutUp ? '<p class="cb-shut">🔒 ' + L("Opens with the best ending of “", "Mở khi đạt kết thúc trọn vẹn của “") + txt(E.before(c.id).n) + "”.</p>" : "") +
    (b !== undefined || M.ends[c.id] ? '<div class="cb-mine">' + (b !== undefined ? "<span>🏅 " + L("Best score: ", "Điểm cao nhất: ") + b + "</span>" : "") + '<span class="cb-dots4" role="img" aria-label="' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + (M.ends[c.id] || []).length + '/4">' + ends(c.id) + "</span></div>" : "")); $("cbHero").hidden = false;
  put($("cbSetup"), '<div class="panel pm-pick"><div class="pm-head"><h2>' + L("Choose a case", "Chọn vụ án") + '</h2></div><div class="cb-cases" role="group">' + E.CASES.map(function (x, n) {
    var best = M.best[x.id]; return (n && x.area && !E.CASES[n - 1].area ? '<h3 class="cb-group">' + L("Away from Tokyo", "Rời khỏi Tokyo") + "</h3>" : n && E.wide(x) && !E.wide(E.CASES[n - 1]) ? '<h3 class="cb-group">' + L("Around the world: the Meridian Club", "Vòng quanh thế giới: Câu lạc bộ Kinh Tuyến") + "</h3>" : x.ep === 1 ? '<h3 class="cb-group saga">' + L("The Journey to the First and Last Conviction", "Hành trình đến bản án đầu tiên và cuối cùng") + "<small>" + L("One story in eight episodes. The best ending of each opens the next.", "Một câu chuyện trong tám tập. Kết thúc trọn vẹn của mỗi tập mở ra tập sau.") + "</small></h3>" : "") + '<button type="button" class="cb-case a-' + (x.area || "beika") + (x.lvl > 5 ? " special" : "") + (E.locked(M, x.id) ? " locked" : "") + '" data-m="case:' + x.id + '" aria-pressed="' + (x.id === c.id) + '"><i aria-hidden="true">' + (E.locked(M, x.id) ? "🔒" : x.ic) + "</i><span><b>" + (x.ep ? x.ep + ". " : "") + txt(x.n) + '</b><small><span role="img" aria-label="' + L("Difficulty ", "Độ khó ") + x.lvl + '/5">' + "★".repeat(x.lvl) + "</span>" + (E.wide(x) ? " 🌍" : x.area ? " " + txt(E.AREAS[x.area].n) : "") +
      (M.open[x.id] || best !== undefined ? " <em>" + (M.open[x.id] ? '<span role="img" aria-label="' + L("Open", "Đang điều tra") + '">📖</span>' : "") + (best !== undefined ? '<span title="' + L("Best score", "Điểm cao nhất") + '">🏅' + best + "</span>" : "") + "</em>" : "") + "</small></span></button>";
  }).join("") + '</div></div><div class="panel pm-opp"><h2>' + (duo ? L("Two detectives", "Hai thám tử") : c.who ? L("Your detective", "Thám tử của bạn") : L("Who comes with you?", "Ai đi cùng bạn?")) + '</h2>' + (c.who ? guest(h) : '<div class="cb-mode" role="group">' + (c.ep ? "" : [[0, L("Alone", "Một mình")], [1, "⚔️ " + L("Two players", "Hai người")]].map(function (x) { return '<button type="button" class="cb-md" data-m="two:' + x[0] + '" aria-pressed="' + (!!M.two === !!x[0]) + '">' + x[1] + "</button>"; }).join("")) + (duo && !dl ? [0, 1].map(function (i) { return '<button type="button" class="cb-md slot" data-m="slot:' + i + '" aria-pressed="' + ((ui.slot || 0) === i) + '">' + "①②"[i] + " " + txt(E.HELPERS[i ? M.helper2 : M.helper].n) + "</button>"; }).join("") : "") + '</div><div class="pm-tiles six" role="group">' + Object.keys(E.HELPERS).filter(function (k) { return !E.HELPERS[k].guest; }).map(function (k) {
    var x = E.HELPERS[k]; return '<button type="button" class="pm-tile" data-m="helper:' + k + '" aria-pressed="' + (k === (st ? st.helper : M.helper) || (duo && k === (dl ? dl.st[1].helper : M.helper2))) + '"' + (st ? " disabled" : "") + '><span class="pm-art">' + pic(x.im) + "</span><b>" + (duo ? (k === (dl ? dl.st[0].helper : M.helper) ? "① " : k === (dl ? dl.st[1].helper : M.helper2) ? "② " : "") : "") + txt(x.n) + "</b></button>";
  }).join("") + "</div>") + (duo ? '<p class="why">' + L("Take turns on one device: one lead each. You keep separate notebooks, and the better score wins.", "Thay phiên trên một thiết bị: mỗi lượt một đầu mối. Mỗi người có sổ riêng, ai cao điểm hơn thì thắng.") + "</p>" : "") + (function () { var x = st ? E.HELPERS[st.helper] : h; return '<p class="why"><b>' + txt(x.s) + "</b> (" + L("once", "một lần") + "): " + txt(x.d) + "</p>"; })() + (c.ep && M.two ? '<p class="why">' + L("The Journey is for one detective: its endings open the next episode.", "Hành trình dành cho một thám tử: kết thúc của nó mở ra tập sau.") + "</p>" : "") +
    '<div class="pm-go">' + '<button type="button" class="btn pm-play" data-m="play"' + (shutUp ? " disabled" : "") + ">" + (shutUp ? "🔒 " : "") + '' + (st ? L("Continue the case", "Tiếp tục vụ án") : L("Open the case", "Mở vụ án")) + "</button>" + (st ? '<button type="button" class="btn ghost" data-m="reset">' + (ui.sure ? L("Really start again?", "Chắc chắn làm lại?") : L("Start again", "Làm lại từ đầu")) + "</button>" : "") + "</div>" + (ui.note ? '<p class="why" role="status">' + ui.note + "</p>" : "") +
    (b !== undefined && !st && !duo ? '<p class="why">' + (c.ep && c.ep < 8 && (M.ends[c.id] || []).indexOf("best") < 0 ? L("The next episode opens when all six questions are answered rightly, also the two extra ones, and the trial is won.", "Tập sau mở ra khi trả lời đúng cả sáu câu hỏi, kể cả hai câu phụ, và thắng phiên đối chất.") : !unsealed(c.id) ? "🔒 " + L("The solution opens when you solve this case with 100 points.", "Lời giải mở ra khi bạn phá vụ này với 100 điểm.") : L("You know the truth now, but there are four endings, and perhaps you can do it with fewer leads.", "Bạn đã biết sự thật, nhưng vụ này có bốn kết thúc, và có thể bạn cần ít đầu mối hơn.")) + "</p>" : "") + "</div>" + career()); palace();
}
/* a detective of The Journey: chosen by the story, and somebody who really lived */
function guest(h) { return '<div class="cb-guest"><i aria-hidden="true">' + h.e + "</i><div><b>" + txt(h.n) + "</b><small>" + txt(h.b) + "</small><p>" + L("This detective really lived. The case is invented.", "Vị thám tử này có thật. Vụ án là hư cấu.") + "</p></div></div>"; }
function portrait(h) { return h.im ? pic(h.im) : '<i class="cb-em" aria-hidden="true">' + h.e + "</i>"; }
/* your career: a rank for all your best scores, stamps, and a shelf with the endings you have found */
function career() {
  var c = E.career(M), got = c.stamps.filter(function (x) { return x.on; }).length, all = Object.keys(M.ends).reduce(function (n, k) { return n + (E.def(k) ? M.ends[k].length : 0); }, 0), w = c.next ? Math.round((c.pts - c.from) / (c.next - c.from) * 100) : 100;
  return '<div class="panel cb-career"><button type="button" class="cb-cv" data-m="career" aria-expanded="' + !!ui.cv + '"><span><small>' + L("Your career and the memory palace", "Sự nghiệp và cung điện ký ức") + "</small><b>" + txt(c.rank) + '</b></span><i class="bar" aria-hidden="true"><u style="width:' + w + '%"></u></i><span class="n">' + c.pts + (c.next ? "/" + c.next : "") + " · 🏵️ " + got + "/" + c.stamps.length + " · 🎭 " + all + "/" + E.CASES.length * 4 + '</span><em aria-hidden="true">' + (ui.cv ? "▲" : "▼") + "</em></button>" + (!ui.cv ? "" :
    '<h3>' + L("The memory palace", "Cung điện ký ức") + '</h3><div id="cbPalace"></div><h3>' + L("Stamps", "Con dấu") + '</h3><ul class="cb-stamps">' + c.stamps.map(function (x) { return '<li class="' + (x.on ? "on" : "") + '"><i aria-hidden="true">' + x.e + "</i><span><b>" + txt(x.n) + "</b><small>" + txt(x.d) + (x.on || x.of < 2 ? "" : " (" + x.has + "/" + x.of + ")") + "</small></span></li>"; }).join("") + "</ul><h3>" + L("The shelf of endings", "Kệ kết thúc") + '</h3><ul class="cb-shelf">' + E.CASES.map(function (x) { return "<li><b>" + x.ic + " " + txt(x.n) + '</b><span class="cb-dots4">' + ends(x.id) + "</span></li>"; }).join("") + "</ul>") + "</div>";
}
/* the memory palace: all casebooks circle in one hall, and the solved ones glow. It stays the same element while the menu around it is drawn again, so nothing jumps */
var PAL = null, GROUPS = [["Beika", "Beika"], ["Away from Tokyo", "Rời khỏi Tokyo"], ["Around the world: the Meridian Club", "Vòng quanh thế giới: Câu lạc bộ Kinh Tuyến"], ["The Journey to the First and Last Conviction", "Hành trình đến bản án đầu tiên và cuối cùng"]];
function group(c) { return c.ep ? 3 : E.wide(c) ? 2 : c.area ? 1 : 0; }
function palace() {
  var at = $("cbPalace"); if (!at) return; if (!window.ConanPalace) { file("assets/casebook-palace.js", function () { if (window.ConanPalace) palace(); }); return; }
  if (!PAL) PAL = ConanPalace({ cases: E.CASES, group: group, groups: GROUPS, text: txt, say: L, lite: FX.lite, moving: function () { return FX.on() && !!at.animate; }, chosen: function (b, on) { FX.sound(on ? "draw" : "turn"); },
    state: function (c) { var l = M.ends[c.id] || []; return { on: l.indexOf("best") > -1 || l.indexOf("good") > -1, full: unsealed(c.id), shut: E.locked(M, c.id) }; },
    info: function (c) { var b = M.best[c.id], shutUp = E.locked(M, c.id); return "<div><small>" + txt(GROUPS[group(c)]) + "</small><b>" + c.ic + " " + (c.ep ? c.ep + ". " : "") + txt(c.n) + "</b><small>" + (shutUp ? "🔒 " + L("Opens with the best ending of “", "Mở khi đạt kết thúc trọn vẹn của “") + txt(E.before(c.id).n) + "”." : b === undefined ? L("Not solved yet", "Chưa phá") : "🏅 " + L("Best score: ", "Điểm cao nhất: ") + b) + '</small></div><span class="cb-dots4">' + ends(c.id) + '</span><button type="button" class="btn gold" data-m="case:' + c.id + ':up">' + L("Go to this case", "Đến vụ án này") + " ▶</button>"; } });
  if (PAL.box.parentNode !== at) at.appendChild(PAL.box); PAL.draw();
}
/* animations were turned on or off somewhere on the page */
document.addEventListener("click", function () { if (PAL && PAL.box.isConnected) setTimeout(function () { PAL.draw(); }, 0); });
$("cbSetup").addEventListener("click", function (e) {
  var b = e.target.closest("[data-m]"); if (!b || b.disabled) return; var p = b.dataset.m.split(":"), sure = ui.sure; ui.sure = false; ui.note = "";
  if (p[0] === "case") { M.pick = p[1]; waiting = ""; ahead(); } if (p[0] === "two") { M.two = +p[1]; ui.slot = 0; } if (p[0] === "slot") ui.slot = +p[1]; if (p[0] === "career") ui.cv = !ui.cv;
  if (p[0] === "helper") { var second = M.two && ui.slot, old = second ? M.helper2 : M.helper; if (p[1] === (second ? M.helper : M.helper2)) { if (second) M.helper = old; else M.helper2 = old; } if (second) M.helper2 = p[1]; else M.helper = p[1]; if (M.two) ui.slot = 1 - (ui.slot || 0); }
  if (p[0] === "reset") { if (sure) { var solo = !M.two || E.def(M.pick).ep; if (solo && M.open[M.pick] && M.open[M.pick].done && E.def(M.pick).q) { G = M.open[M.pick]; C = E.def(M.pick); record(); G = null; } delete (solo ? M.open : M.duel)[M.pick]; } else ui.sure = true; }
  keep(); if (p[0] === "play") play(); else menu(); if (p[2] === "up") $("cbHero").scrollIntoView({ block: "center", behavior: FX.on() ? "smooth" : "auto" });
});
/* the stories are by far the largest part, so only the file with the chosen case is fetched: when its card is chosen, or at once if Play is quicker */
var FILES = {}, waiting = "";
function file(f, done) { var l = FILES[f]; if (l) { l.push(done); return; } l = FILES[f] = [done]; var e = document.createElement("script"), end = function () { delete FILES[f]; e.remove(); l.forEach(function (d) { d(); }); }; e.src = f; e.onload = e.onerror = end; document.head.appendChild(e); }
/* the story of a case, and what is played beside the stories (the same file for all) */
function need(c, done) {
  var l = [], left; if (!c.open) l.push("assets/casebook-" + (!c.area ? "cases" : ["vietnam", "world", "atlas", "orbit"].indexOf(c.area) > -1 ? c.area : c.area === "yuki" || c.area === "island" ? "trips" : c.ep ? c.area : "away") + ".js"); if (!E.PLAY) l.push("assets/casebook-play.js"); if (c.ep && window.ConanMusic && ConanMusic.score.styles.indexOf(c.area) < 0) l.push("assets/music-journey.js"); left = l.length;
  if (!left) { if (done) done(true); return; } l.forEach(function (f) { file(f, function () { if (!--left && done) done(!!c.open && !!E.PLAY); }); });
}
function ahead() { if (!(navigator.connection && navigator.connection.saveData)) need(E.def(M.pick), function () { if (!G && !K.on()) menu(); }); }
window.addEventListener("load", function () { setTimeout(ahead, 200); });
function play() {
  C = E.def(M.pick); if (E.locked(M, C.id)) { menu(); return; } var duo = M.two && !C.ep; if (!C.open || !E.PLAY) {
    var id = waiting = C.id; ui.note = L("Opening the case…", "Đang mở vụ án…"); menu();
    need(C, function (ok) { if (waiting !== id || G) return; waiting = ""; if (ok) { ui.note = ""; play(); } else { ui.note = L("The case could not be loaded. Check your connection and try again.", "Không tải được vụ án. Hãy kiểm tra kết nối rồi thử lại."); menu(); } }); return;
  }
  waiting = ""; if (M.open[C.id] && !E.known(M.open[C.id])) delete M.open[C.id]; if (M.duel[C.id] && !M.duel[C.id].st.every(E.known)) delete M.duel[C.id]; D = duo ? M.duel[C.id] || null : null; var isNew = duo ? !D : !M.open[C.id]; if (duo) { if (isNew) D = M.duel[C.id] = E.duel(C.id, M.helper, M.helper2); G = D.st[D.turn]; } else { G = M.open[C.id]; if (isNew) G = M.open[C.id] = E.start(C.id, M.helper); else if (!G.done) E.mend(G); } fresh(); if (!isNew) { ui.page = -1; ui.view = G.seen.length - 1; }
  keep(); K.forget(); $("cbStage").classList.remove("idle"); $("cbOver").hidden = true;
  K.enter($("cbStage"), { pages: pages, music: function () { return C ? E.area(C.id).music : "casebook"; }, changed: function () { if (G) render(); }, onLeave: function () { SY.clear(); $("cbStage").classList.add("idle"); G = D = null; over(null); menu(); ahead(); $("cbSetup").scrollIntoView({ block: "start" }); } });
  put($("cbSetup"), ""); $("cbHero").hidden = true; render(); if (isNew) { opening(0); SY.file({ title: T(C.n), sub: T(E.PAPERS[C.paper].date), ic: C.ic, stamp: "★".repeat(C.lvl) }); }
  /* a duel goes on: first the right person has to hold the device */
  if (D && !isNew) { if (D.st[0].done && D.st[1].done) compare(); else handed(); } else if (!isNew && G.done && G.face && !G.face.end) confront();
}
function pages() { return [{ l: L("How to play", "Cách chơi"), h: function () { return $("cbRules").outerHTML.replace(' id="cbRules"', ""); } }]; }

/* ---------- pages over the table: the opening, the questions, the solution ---------- */
/* a double tap must not do twice what costs points or cannot be taken back, nor hit something on a page that has only just opened */
var hold = 0, ONCE = ["hint", "show", "quit", "spot", "finish", "pass", "ready", "go", "help", "obj"];
function twice(e, a) { if (ONCE.indexOf(a) < 0) return false; if (e.detail > 1 || (e.isTrusted && performance.now() < hold)) return true; hold = performance.now() + 350; return false; }
function over(h, again) { if (h) hold = performance.now() + 350; var T = $("cbStage").querySelector(".cb-table"), was = T.inert; T.inert = !!h; if (!h && was && G) $("cbDesk").focus({ preventScroll: true }); ui.again = h ? again : null; var b = $("cbOver"); b.classList.remove("veil"); if (h) $("cbFlash").hidden = true; b.hidden = !h; $("cbStage").classList.toggle("covered", !!h); put(b, h || ""); if (h) { b.scrollTop = 0; var f = b.querySelector(".btn"); if (f) f.focus({ preventScroll: true }); } }
function opening(n) {
  ui.page = n; if (n >= C.open.length) { ui.page = -1; over(null); render(); return; }
  over('<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + txt(C.n) + '"><i class="cb-big" aria-hidden="true">' + C.ic + "</i><small>" + txt(E.PAPERS[C.paper].date) + "</small><h3>" + txt(C.n) + "</h3><p>" + txt(C.open[n]) + '</p><div class="cb-dots" aria-hidden="true">' + C.open.map(function (x, i) { return "<i" + (i <= n ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="pbtns">' + (n ? btn("◀ " + L("Back", "Lại"), "open:" + (n - 1)) : "") + btn(n < C.open.length - 1 ? L("Next", "Tiếp") + " ▶" : L("Investigate", "Bắt đầu điều tra") + " ▶", "open:" + (n + 1), "gold") + "</div></div>");
  var g = $("cbOver").querySelector(".gold"); ui.again = function () { opening(n); }; if (g) g.focus({ preventScroll: true }); SY.tell($("cbOver").querySelector(".cb-sheet p"));
}
/* your theory first: a main question shows its answers only when a clue of yours lies beside it as proof */
function questions() {
  var left = C.q.filter(function (q, i) { return ui.ans[i] === undefined; }).length;
  over('<div class="cb-sheet wide" role="dialog" aria-modal="true" aria-label="' + L("Your theory", "Giả thuyết của bạn") + '"><small>' + C.ic + " " + txt(C.n) + "</small><h3>" + L("Your theory", "Giả thuyết của bạn") + "</h3><p>" + L("Lay a clue beside each main question as proof, then answer. A right answer with the wrong proof is only a guess and gives half the points. You can answer only once.", "Với mỗi câu hỏi chính, hãy đặt một manh mối làm bằng chứng rồi mới trả lời. Trả lời đúng mà sai bằng chứng chỉ là đoán, và được nửa số điểm. Bạn chỉ được trả lời một lần.") + "</p>" + C.q.map(function (q, i) {
    var aim = E.power(G.helper) === "akai" && !G.used, out = G.out[0] === i ? G.out.slice(1) : [], w = ui.proof[i], pick = ui.pick === i, c = w && E.clue(G, w), open = q.bonus || (w && !pick);
    return '<fieldset class="cb-q"><legend>' + (q.bonus ? "<em>" + L("Extra", "Phụ") + " +" + E.PTS.bonus + "</em> " : "<em>+" + E.PTS.main + "</em> ") + txt(q.q) + "</legend>" + (q.bonus ? "" : '<div class="cb-proof">' + (pick ? "<small>" + L("Which clue proves it?", "Manh mối nào chứng minh điều đó?") + "</small>" + G.got.map(function (k) { var x = E.clue(G, k); return '<button type="button" class="chip" data-a="proof:' + i + ":" + k + '" title="' + txt(x.d) + '" aria-pressed="' + (w === k) + '">' + x.e + " " + txt(x.n) + "</button>"; }).join("") :
      '<button type="button" class="cb-slot' + (c ? " has" : "") + '" data-a="pick:' + i + '">' + (c ? "📌 " + c.e + " " + txt(c.n) + "<small>" + L("Change", "Đổi") + "</small>" : "📌 " + L("Lay your proof here", "Đặt bằng chứng vào đây")) + "</button>") + "</div>") +
      (!open ? "" : E.order(C.id, i).map(function (n) { var x = out.indexOf(n) > -1; return '<button type="button" class="cb-o' + (x ? " gone" : "") + '" data-a="ans:' + i + ":" + n + '" aria-pressed="' + (ui.ans[i] === n) + '"' + (x ? " disabled" : "") + ">" + txt(q.o[n]) + "</button>"; }).join("") + (aim ? '<button type="button" class="chip" data-a="akai:' + i + '">🎯 ' + txt(E.HELPERS[G.helper].s) + "</button>" : "")) + "</fieldset>";
  }).join("") + '<div class="pbtns cb-foot">' + btn(L("Keep investigating", "Điều tra tiếp"), "shut") + btn(left ? L("Still to answer: ", "Còn phải trả lời: ") + left : L("This is my conclusion", "Đây là kết luận của tôi"), "finish", "gold", left) + "</div></div>", questions);
}
/* draws the questions again without losing the place on the page; at: what should have the focus */
function again(at) { var y = $("cbOver").scrollTop; questions(); $("cbOver").scrollTop = y; var q = at && $("cbOver").querySelector('[data-a="' + at + '"]'); if (q) q.focus({ preventScroll: true }); }

/* ---------- something happens while you are on your way ---------- */
function shut(k) { return !!G.gone && G.gone.indexOf(k) > -1; }
/* the place that it is about: a warning is only fair if you know where to go. Whoever has been there already has lost nothing */
function where(i) { var k = E.of(C.id).ev[1].k, m = E.place(k).map, c = m && E.area(C.id).maps.filter(function (x) { return x.id === m; })[0]; return (E.been(G, k) ? "✓ " : i ? "🔒 " : "📍 ") + "<b>" + txt(E.name(k)) + (c ? ", " + txt(c.n) : "") + "</b>" + (E.been(G, k) ? " · " + L("you have been there", "bạn đã đến đó rồi") : ""); }
function news(i) {
  var e = E.of(C.id).ev[i]; over('<div class="cb-sheet cb-news' + (i ? " late" : "") + '" role="dialog" aria-modal="true" aria-label="' + L("Meanwhile", "Trong lúc đó") + '"><i class="cb-big" aria-hidden="true">' + e.e + "</i><small>" + (i ? L("Too late", "Quá muộn") : L("Meanwhile", "Trong lúc đó")) + "</small><p>" + txt(e.t) + '</p><p class="cb-where">' + where(i) + '</p><div class="pbtns">' + btn(L("Go on", "Tiếp tục") + " ▶", "shut", "gold") + "</div></div>", function () { news(i); });
  FX.sound(i ? "robbed" : "ready"); anim($("cbOver").querySelector(".cb-sheet"), [{ transform: "translateY(-60px) rotate(-3deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 460);
}
/* ---------- the scene: nine things, one of them odd ---------- */
function scene() {
  var p = E.of(C.id).look, off = G.off || [], end = G.eye, P = E.place(p.k), z = 7; function rnd() { z = z * 48271 % 2147483647; return z / 2147483647; }
  over('<div class="cb-sheet wide" role="dialog" aria-modal="true" aria-label="' + txt(E.name(p.k)) + '"><small>🔍 ' + txt(E.name(p.k)) + "</small><h3>" + txt(p.q) + '</h3><div class="cb-scene">' + p.o.map(function (x, i) { var a = "--c:" + (i % 3) + ";--r:" + Math.floor(i / 3) + ";--dx:" + (rnd() * 44 - 22).toFixed(0) + "%;--dy:" + (rnd() * 30 - 15).toFixed(0) + "%;--a:" + (rnd() * 24 - 12).toFixed(0) + "deg;--z:" + (.86 + rnd() * .5).toFixed(2); return '<button type="button" data-a="spot:' + x + '" style="' + a + '" class="' + (end && x === p.odd ? "odd" : off.indexOf(x) > -1 ? "off" : "") + '"' + (end || off.indexOf(x) > -1 ? " disabled" : "") + "><i>" + x + "</i></button>"; }).join("") + "</div><p>" +
    (end ? txt(p.t) : off.length ? L("No, that belongs here. One more try.", "Không, thứ đó vốn ở đây. Còn một lần thử.") : L("Tap the thing that is odd. You have two tries, and mistakes cost no points.", "Chạm vào thứ có vẻ lạ. Bạn có hai lần thử, đoán sai không bị trừ điểm.")) + "</p>" + (end === 1 ? '<p class="cb-win">👁️ ' + L("Sharp eye! Your next hint is free.", "Mắt tinh! Gợi ý kế tiếp miễn phí.") + "</p>" : "") + '<div class="pbtns">' + btn(end ? L("Go on", "Tiếp tục") + " ▶" : L("Back", "Quay lại"), "shut", end ? "gold" : "ghost") + "</div></div>", scene);
}
/* ---------- a hint, in three steps ---------- */
function hintText(h) {
  var P = h.place && E.place(h.place), A = E.area(C.id), m = P && A.maps && A.maps.filter(function (x) { return x.id === P.map; })[0], c, d;
  if (h.kind === "solve" && E.extra(G)) return L("You can prove the four main answers. But the best ending needs the two extra ones as well. Somebody here can still help: ", "Bạn đã chứng minh được bốn câu chính. Nhưng kết thúc trọn vẹn cần cả hai câu phụ. Nơi này còn giúp được: ") + T(E.name(E.extra(G))) + ".";
  if (h.kind === "solve") return L("You have everything you need. Press Solve!", "Bạn đã có đủ mọi thứ. Hãy bấm Phá án!");
  if (h.kind === "pair") { c = E.clue(G, h.pair[0]); d = E.clue(G, h.pair[1]); return h.lvl === 1 ? L("Two of your clues belong together. Go through your notebook.", "Có hai manh mối của bạn khớp nhau. Hãy xem lại sổ.") : h.lvl === 2 ? L("One of the two is: ", "Một trong hai là: ") + c.e + " " + T(c.n) + "." : L("Join: ", "Hãy ghép: ") + c.e + " " + T(c.n) + " + " + d.e + " " + T(d.n) + "."; }
  if (h.kind === "paper") { var l = E.papers(G), n = l.filter(function (x) { return x.a.some(function (a) { return a.id === h.art; }); })[0]; return h.lvl === 1 ? L("The answer to something you know already is in the newspaper.", "Lời giải cho điều bạn đã biết nằm trong báo.") : h.lvl === 2 ? L("Read the issue of ", "Hãy đọc số báo ") + T(n.date) + "." : L("Cut out: “", "Hãy cắt bài: “") + T(E.article(h.art).h) + "”."; }
  return h.lvl === 1 ? (h.q > -1 ? L("You cannot prove this yet: “", "Bạn chưa chứng minh được điều này: “") + T(C.q[h.q].q) + "”" : L("Somebody who matters has not been asked yet.", "Còn một người quan trọng bạn chưa hỏi.")) : h.lvl === 2 ? (m ? L("Look on the map of ", "Hãy tìm trên bản đồ ") + T(m.n) + "." : L("Look in the ", "Hãy tìm ở ") + ((K.phone() ? P.x < A.w / 2 : P.y < A.h / 2) ? L("upper ", "nửa trên, ") : L("lower ", "nửa dưới, ")) + ((K.phone() ? P.y < A.h / 2 : P.x < A.w / 2) ? L("half of the map, on the left.", "bên trái bản đồ.") : L("half of the map, on the right.", "bên phải bản đồ."))) : L("Go here: ", "Hãy đến: ") + T(E.name(h.place)) + ".";
}
function hintBtn() { if (G.done) return ""; var p = E.price(G); return '<button type="button" class="chip cb-hint" data-a="hint">💡 ' + L("Hint", "Gợi ý") + (p ? " −" + p : " " + L("free", "miễn phí")) + "</button>"; }
/* ---------- the confrontation ---------- */
/* ---------- the trial (The Journey): several witnesses at once. Tap a statement, ask more about it, or object with a clue ---------- */
function court() {
  if (C.pre && !G.face.pre) { over('<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + txt(C.n) + '"><i class="cb-big" aria-hidden="true">' + C.ic + "</i><h3>" + txt(C.n) + "</h3><p>" + txt(C.pre) + '</p><div class="pbtns">' + btn("⚖️ " + L("The trial", "Đối chất trước tòa") + " ▶", "court", "gold") + "</div></div>", court); SY.tell($("cbOver").querySelector(".cb-sheet p")); return; }
  var f = G.face, t = E.of(C.id).trial, N = t.rounds.length, w = ui.hit && f.was, R = w ? t.rounds[w[0]] : E.round(G), S = R.s, sel = ui.st, x = sel === undefined ? null : S[sel], list = w ? [w[1]] : E.said(G), hit = f.hit || [], look = w ? S[w[1]].w : x ? x.w : -1;
  var h = '<div class="cb-sheet wide cb-face2 cb-court" role="dialog" aria-modal="true" aria-label="' + L("The trial", "Đối chất trước tòa") + '"><div class="cb-bench"><small>⚖️ ' + L("The trial", "Đối chất trước tòa") + '</small><span class="cb-lies" role="img" aria-label="' + f.i + "/" + N + '">' + t.rounds.map(function (y, n) { return '<b class="' + (n < f.i ? "on" : "") + '">' + (n < f.i ? "💥" : "🛡️") + "</b>"; }).join("") + '</span></div><div class="cb-dock">' + t.who.map(function (y, n) { return '<span class="' + (n === look ? "on" : "") + (w && n === look ? " hurt" : "") + '"><i aria-hidden="true">' + y.e + "</i><b>" + txt(y.n) + "</b></span>"; }).join("") + "</div>";
  if (w) { h += '<p class="cb-say was"><s>“' + txt(S[w[1]].t) + '”</s></p><p class="cb-say broke">“' + txt(S[w[1]].r) + "”</p>" + (f.end ? '<p class="cb-last">' + txt(t.last) + "</p>" : "") + '<div class="pbtns">' + btn(L("Go on", "Tiếp tục") + " ▶", f.end ? "res:0" : "press", "gold") + "</div>"; over(h + "</div>", court); return; }
  h += '<p class="cb-guide">' + (ui.bad ? '<b class="no">−' + E.PTS.miss + "</b> " + L("The others nod at once: that breaks nothing. Try another clue, or another statement.", "Những người kia gật đầu ngay: thứ đó chẳng lật được gì. Hãy thử manh mối khác, hoặc lời khai khác.") : ui.new_ ? "❗ " + L("Somebody has flinched. There is a new statement!", "Có người vừa giật mình. Có lời khai mới!") : (hit.length ? L("One lie is broken, but there is another. Tap a statement.", "Một lời nói dối đã bị lật tẩy, nhưng vẫn còn nữa. Hãy chạm vào một lời khai.") : L("They support each other, but at least one of them says something that you can disprove. Tap a statement.", "Họ đỡ lời cho nhau, nhưng ít nhất một người nói điều bạn bác bỏ được. Hãy chạm vào một lời khai."))) + '</p><div class="cb-sts">' + list.map(function (j) {
    var y = S[j], o = hit.indexOf(j) > -1, on = sel === j; return '<div class="cb-stw' + (on ? " on" : "") + (o ? " gone" : "") + (y.hid ? " fresh" : "") + '"><button type="button" class="cb-st" data-a="st:' + j + '" aria-expanded="' + on + '"' + (o ? " disabled" : "") + '><i aria-hidden="true">' + t.who[y.w].e + "</i><span><small>" + txt(t.who[y.w].n) + "</small>“" + txt(y.t) + "”</span></button>" +
      (on && (f.asked || []).indexOf(j) > -1 && y.ask ? '<p class="cb-more">“' + txt(y.ask.t) + "”</p>" : "") + (on && !o ? '<div class="cb-do">' + (y.ask && (f.asked || []).indexOf(j) < 0 ? '<button type="button" class="chip" data-a="askm:' + j + '">💬 ' + L("Ask more (free)", "Hỏi thêm (miễn phí)") + "</button>" : "") + "<small>🫵 " + L("Object! Which clue breaks this statement?", "Phản đối! Manh mối nào lật tẩy lời khai này?") + '</small></div><div class="cb-arms">' + G.got.map(function (k) { var c = E.clue(G, k), no = f.off.indexOf(j + ":" + k) > -1; return '<button type="button" class="cb-arm' + (no ? " off" : "") + '" data-a="obj:' + j + ":" + k + '"' + (no ? " disabled" : "") + '><i aria-hidden="true">' + c.e + "</i><b>" + txt(c.n) + "</b><span>" + txt(c.d) + "</span></button>"; }).join("") + "</div>" : "") + "</div>"; }).join("") +
    '</div><div class="pbtns">' + btn(ui.quit ? L("Really let them go on? ", "Chắc chắn để họ yên? ") + "−" + E.SILENT * (N - f.i) + lost() : L("I cannot prove it", "Tôi không chứng minh được"), "quit") + "</div>";
  over(h + "</div>", court); var first = $("cbOver").querySelector(sel === undefined ? ".cb-st:not(:disabled)" : '[data-a="st:' + sel + '"]'); if (first) first.focus({ preventScroll: true });
}
/* draws the trial again without losing the place on the page */
function court2() { var y = $("cbOver").scrollTop; court(); $("cbOver").scrollTop = y; }
/* what giving up costs besides points */
function shutNext() { var x = C.ep && E.CASES.filter(function (c) { return c.ep === C.ep + 1; })[0]; return !!x && E.locked(M, x.id); }
function lost() { var s = E.score(G); return s.right < s.of ? "" : shutNext() ? L(", and the next episode stays closed", ", và tập sau vẫn khóa") : L(", and no best ending", ", và mất kết thúc trọn vẹn"); }
function foe() { var p = E.of(C.id); return p.trial ? { n: [0, 1].map(function (l) { return p.trial.who.map(function (w) { return w.n[l]; }).join(" · "); }) } : p.face; }
function confront() {
  var f = E.face(G), p = E.of(C.id).face; if (!f) { result(0); return; } if (!p) { court(); return; }
  var l = p.lies[Math.min(f.i, 2)], was = f.i && p.lies[f.i - 1], h = '<div class="cb-sheet wide cb-face2" role="dialog" aria-modal="true" aria-label="' + L("The confrontation", "Đối chất") + '"><div class="cb-who"><i aria-hidden="true">' + p.e + "</i><div><small>" + L("The confrontation", "Đối chất") + "</small><h3>" + txt(p.n) + '</h3><span class="cb-lies" aria-label="' + f.i + '/3">' + [0, 1, 2].map(function (n) { return '<b class="' + (n < f.i ? "on" : "") + '">' + (n < f.i ? "💥" : "🛡️") + "</b>"; }).join("") + "</span></div></div>";
  if (ui.hit) h += '<p class="cb-say broke">“' + txt(was.r).replace(/^[“"]|[”"]$/g, "") + "”</p>" + (f.end ? '<p class="cb-last">' + txt(p.last) + "</p>" : "") + '<div class="pbtns">' + btn(L("Go on", "Tiếp tục") + " ▶", f.end ? "res:0" : "press", "gold") + "</div>";
  else h += '<p class="cb-say">“' + txt(l.t).replace(/^[“"]|[”"]$/g, "") + "”</p><small>" + (f.off.length ? '<b class="no">−' + E.PTS.miss + "</b> " + L("They only smile. Which clue really breaks this lie?", "Người ấy chỉ mỉm cười. Manh mối nào mới thật sự lật tẩy lời này?") : L("That is a lie. Which clue breaks it?", "Đó là lời nói dối. Manh mối nào lật tẩy nó?")) + '</small><div class="cb-arms">' + G.got.map(function (k) { var x = E.clue(G, k), o = f.off.indexOf(k) > -1; return '<button type="button" class="cb-arm' + (o ? " off" : "") + '" data-a="show:' + k + '"' + (o ? " disabled" : "") + "><i aria-hidden=\"true\">" + x.e + "</i><b>" + txt(x.n) + "</b><span>" + txt(x.d) + "</span></button>"; }).join("") + '</div><div class="pbtns">' + btn(ui.quit ? L("Really let them keep silent? ", "Chắc chắn để họ im lặng? ") + "−" + E.SILENT * (3 - f.i) + lost() : L("I cannot prove it", "Tôi không chứng minh được"), "quit") + "</div>";
  over(h + "</div>", confront); if (!ui.hit) { var first = $("cbOver").querySelector(".cb-arm:not(:disabled)"); if (first) first.focus({ preventScroll: true }); }
}
/* a case is over: the score, and what goes into your career. A duel does not count */
function record() {
  if (D || !G.done || G.noted) return; var s = E.score(G), id = C.id, f = G.face, l = M.log[id] || (M.log[id] = { help: [] }), en = E.ending(G).id, had = M.ends[id] || (M.ends[id] = []); G.noted = 1; if (had.indexOf(en) < 0) had.push(en); M.best[id] = Math.max(M.best[id] || 0, s.total);
  if (f && f.end === 1 && !f.miss) l.face = 1; if (G.eye === 1) l.eye = 1; if (s.main && !(G.hp || (G.hl && G.hl.id))) l.clean = 1; if (l.help.indexOf(G.helper) < 0) l.help.push(G.helper); keep();
}
/* ---------- two detectives ---------- */
function tag(i) { return "①②"[i] + " " + T(E.HELPERS[D.st[i].helper].n); }
/* the page between two turns hides everything, so that nobody sees the other's notebook */
function handed(first) {
  var h = E.HELPERS[G.helper]; ui.lock = 1; over('<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + L("Hand over", "Chuyền máy") + '">' + face(h) + "<small>" + (first || L("Hand over the device", "Hãy chuyền thiết bị")) + "</small><h3>" + L("Your turn: ", "Đến lượt: ") + tag(D.turn) + "</h3><p>" + L("One lead, and as much thinking as you like. The other one looks away!", "Một đầu mối, còn suy nghĩ bao lâu tùy bạn. Người kia đừng nhìn nhé!") + '</p><div class="pbtns">' + btn(L("I am ready", "Tôi sẵn sàng") + " ▶", "ready", "gold") + "</div></div>", function () { handed(first); }); $("cbOver").classList.add("veil");
}
function pass(first) { var other = E.pass(D); keep(); if (!other) { render(); return; } G = D.st[D.turn]; fresh(); ui.page = -1; ui.view = G.seen.length - 1; K.forget(); handed(first); render(); }
function compare() {
  var w = E.winner(D), s = D.st.map(E.score), i; ui.lock = 0; if (!D.noted) { D.noted = 1; M.duels = (M.duels || 0) + 1; keep(); } G = D.st[w < 0 ? 0 : w];
  function row(l, f) { return "<tr><td>" + l + "</td><td>" + f(0) + "</td><td>" + f(1) + "</td></tr>"; }
  over('<div class="cb-sheet wide cb-duel" role="dialog" aria-modal="true" aria-label="' + L("The duel", "Cuộc đấu") + '"><small>⚔️ ' + C.ic + " " + txt(C.n) + "</small><h3>" + (w < 0 ? L("A draw between two great minds", "Hai bộ óc lớn hòa nhau") : tag(w) + L(" wins!", " thắng!")) + '</h3><div class="cb-pair">' + [0, 1].map(function (i) { return '<div class="' + (w === i ? "on" : "") + '">' + face(E.HELPERS[D.st[i].helper]) + "<b>" + s[i].total + "</b><small>" + tag(i) + "</small></div>"; }).join("") + "</div><table>" + row(L("Right answers", "Trả lời đúng"), function (i) { return s[i].right + "/" + s[i].of; }) + row(L("Leads", "Đầu mối"), function (i) { return E.leads(D.st[i]); }) + row(L("Mistakes and hints", "Ghép sai và gợi ý"), function (i) { return s[i].miss + s[i].hint; }) + row(L("Ending", "Kết thúc"), function (i) { var e = E.ending(D.st[i]); return e.ic + " " + txt(e.n); }) + '</table><div class="pbtns">' + btn(L("Back to the cases", "Về danh sách vụ án"), "home") + btn((unsealed(C.id, E.score(G).total) ? L("The truth", "Sự thật") : L("The ending", "Kết thúc")) + " ▶", "res:0", "gold") + "</div></div>", compare);
}
/* what follows the answers: the truth and what became of everybody. If the case was solved, the truth comes first; if not, you see what your
   mistake leads to and then what really happened */
/* the solution: what is true in any case, and for whoever has solved it also what happened afterward */
function told() { var s = E.score(G); return (unsealed(C.id, s.total) ? C.end : []).concat(C.post && s.main && !E.mute(G) ? [C.post] : []); }
/* below 100 points an ending that is not a good one says nothing about who did it or how */
var SEALED = { sad: [["The right name, but not the whole truth", "Đúng người, nhưng chưa đủ sự thật"], ["You name the right person, and for a moment nobody breathes. Then somebody asks how it was done, and your answer has a hole in it. By the time you have closed it, something is lost that nobody can bring back. The file goes into the drawer, half finished.", "Bạn gọi đúng tên, và trong khoảnh khắc không ai dám thở. Rồi có người hỏi chuyện đã xảy ra thế nào, và câu trả lời của bạn có một lỗ hổng. Khi bạn lấp được nó thì đã mất đi một thứ không ai lấy lại nổi. Hồ sơ nằm trong ngăn kéo, dang dở."]],
  bad: [["The wrong name", "Gọi nhầm tên"], ["It all sounded so convincing. But the person you point at has done nothing, and somebody else breathes out, very quietly, and goes home. That night Conan cannot sleep. “We have overlooked something,” he says. The case is still open.", "Mọi thứ nghe thật thuyết phục. Nhưng người bạn chỉ vào chẳng làm gì cả, còn một kẻ khác thì khẽ thở phào rồi ra về. Đêm ấy Conan không ngủ được. “Mình đã bỏ sót điều gì đó,” cậu nói. Vụ án vẫn còn để ngỏ."]] };
/* the culprit is found, but the confrontation was not won: nobody has confessed. One text for the cases with one culprit, one for the trials of The Journey */
var SILENCE = [
  [["Without a Word", "Không một lời"], ["You have the right name, and everybody in the room knows it. The handcuffs click. But the last lie is still standing there, and nobody has knocked it over. “I have nothing to say,” is all that you get to hear, all the way to the car. Conan looks after the red lights. “We were right,” he says. “We only couldn't show it.”", "Bạn gọi đúng tên, và cả căn phòng đều biết thế. Còng tay khóa lại. Nhưng lời nói dối cuối cùng vẫn đứng đó, chưa ai lật đổ được. “Tôi không có gì để nói,” suốt đường ra xe bạn chỉ nghe được chừng ấy. Conan nhìn theo ánh đèn đỏ. “Mình đã đúng,” cậu nói. “Chỉ là mình không chứng minh được.”"]],
  [["The Page Breaks Off", "Trang sách đứt đoạn"], ["You know who it was. But they stand close together, and each of them holds up the lie of the next. The questions stop, and with them the story. Below the last sentence the paper is empty, and no new line appears. Somewhere a pen is put down. The page is waiting for somebody to come back and ask again.", "Bạn biết ai là kẻ gây ra. Nhưng họ đứng sát vào nhau, người này đỡ lời nói dối cho người kia. Những câu hỏi ngừng lại, và câu chuyện cũng ngừng theo. Dưới câu cuối cùng, mặt giấy trống trơn, không dòng mới nào hiện ra. Đâu đó có người đặt bút xuống. Trang sách đang chờ ai đó quay lại và hỏi thêm lần nữa."]]];
function result(n) {
  var s = E.score(G), e = E.ending(G), open = unsealed(C.id, s.total), hid = E.mute(G) ? SILENCE[E.of(C.id).trial ? 1 : 0] : !open && SEALED[e.id], f = hid ? { n: hid[0], t: hid[1] } : C.fin[e.id], won = s.main, all = told(), last = all.length + 1, at = won ? last - 1 : 0, k = won ? n : n - 1;
  ui.res = Math.min(n, last); ui.hit = 0; record();
  if (n < last) {
    over((n === at ? '<div class="cb-sheet cb-end e-' + e.id + '" role="dialog" aria-modal="true" aria-label="' + txt(f.n) + '"><i class="cb-big" aria-hidden="true">' + e.ic + "</i><small>" + L("Ending: ", "Kết thúc: ") + txt(e.n) + "</small><h3>" + txt(f.n) + "</h3><p>" + txt(f.t) + "</p>" :
      '<div class="cb-sheet" role="dialog" aria-modal="true" aria-label="' + L("The solution", "Lời giải") + '">' + face(E.HELPERS[C.who || "conan"]) + "<small>" + (all[k] === C.post ? L("What happened then", "Chuyện xảy ra sau đó") : won ? L("The solution", "Lời giải") : C.ep ? L("What really happened", "Sự thật là") : L("What Conan would have said", "Điều Conan hẳn đã nói")) + (all[k] === C.post ? "" : " " + (k + 1) + "/" + C.end.length) + "</small><h3>" + txt(C.n) + "</h3><p>" + txt(all[k]) + "</p>") +
      '<div class="pbtns">' + (n ? btn("◀ " + L("Back", "Lại"), "res:" + (n - 1)) : "") + btn((n < last - 1 ? L("Next", "Tiếp") : L("Your score", "Điểm của bạn")) + " ▶", "res:" + (n + 1), "gold") + "</div></div>", function () { result(ui.res); });
    $("cbOver").querySelector(".gold").focus({ preventScroll: true }); SY.tell($("cbOver").querySelector(".cb-sheet p"));
    if (n === at) SY.stamp($("cbOver").querySelector(".cb-sheet"), won ? L("Case closed", "Đã phá án") : e.id === "sad" ? L("Too late", "Quá muộn") : L("Unsolved", "Chưa phá án"), won ? "good" : e.id); return;
  }
  function row(a, b) { return "<tr><td>" + a + "</td><td>" + (b > 0 ? "+" : "") + b + "</td></tr>"; }
  over('<div class="cb-sheet wide" role="dialog" aria-modal="true" aria-label="' + L("Your score", "Điểm của bạn") + '"><div class="cb-score"><b data-n="score">' + s.total + "</b><span><small>" + L("Your score", "Điểm của bạn") + "</small><strong>" + txt(E.rank(s.total)) + "</strong></span></div><table>" + row(L("Right answers: ", "Trả lời đúng: ") + s.right + "/" + s.of, s.pts) +
    row(L("Leads: you ", "Đầu mối: bạn ") + E.leads(G) + ", " + (C.who ? T(E.HELPERS[C.who].n) : "Conan") + " " + C.path.length, s.walk) + (s.miss ? row(L("Clues that did not fit", "Dùng sai manh mối"), s.miss) : "") + (s.mute ? row(L("Lies left standing", "Lời nói dối chưa bị lật tẩy"), s.mute) : "") + (s.hint ? row(L("Hints", "Gợi ý"), s.hint) : "") + "</table>" + (s.guess ? '<p class="cb-note">📌 ' + L("Right, but not proved (half the points): ", "Đúng nhưng chưa chứng minh được (nửa số điểm): ") + s.guess + "</p>" : "") + (G.face ? '<p class="cb-note">' + (G.face.end === 1 ? (G.face.miss ? "🗣️ " + L("A confession.", "Hung thủ đã thú tội.") : "🗣️ " + L("A confession, without one wrong clue!", "Thú tội, không sai một manh mối nào!")) : "🤐 " + L("The culprit kept silent.", "Hung thủ giữ im lặng.") + (s.right < s.of ? "" : " " + (shutNext() ? L("Six right answers, but only a trial that is won gives the best ending and opens the next episode.", "Sáu câu đều đúng, nhưng chỉ khi thắng phiên đối chất mới có kết thúc trọn vẹn và mở ra tập sau.") : L("Six right answers, but only a full confession gives the best ending.", "Sáu câu đều đúng, nhưng chỉ khi hung thủ thú tội hoàn toàn mới có kết thúc trọn vẹn.")))) + "</p>" : "") +
    (!open ? '<div class="cb-sealed"><i aria-hidden="true">🔒</i><p><b>' + L("The solution stays sealed", "Lời giải vẫn được niêm phong") + "</b>" + L("It opens when you solve this case with ", "Lời giải mở ra khi bạn phá vụ này với ") + E.FULL + L(" points. You may try as often as you like.", " điểm. Bạn có thể thử lại bao nhiêu lần tùy thích.") + "</p></div>" : '<ul class="cb-ans">' + C.q.map(function (q, i) { var ok = G.ans[i] === 0; return "<li class=\"" + (ok ? "ok" : "no") + '"><b>' + (ok ? "✓" : "✗") + "</b><span>" + txt(q.q) + "<strong>" + txt(q.o[0]) + "</strong><small>" + q.why.map(function (w) { var c = E.clue(G, w); return c.e + " " + txt(c.n); }).join(" · ") + "</small></span></li>"; }).join("") + "</ul>" +
    '<div class="cb-route"><small>' + (C.who ? L("The way of ", "Đường đi của ") + txt(E.HELPERS[C.who].n) : L("Conan's leads", "Đường đi của Conan")) + "</small>" + C.path.map(function (k) { return "<span" + (E.been(G, k) ? ' class="on"' : "") + ">" + (E.place(k).e || "🏠") + " " + txt(E.name(k)) + "</span>"; }).join("<i>→</i>") + "</div>") + '<small class="cb-gap">' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + (M.ends[C.id] || []).length + '/4</small><ul class="cb-endlist">' + ends(C.id, 1) + '</ul><div class="pbtns">' + btn("◀ " + (open ? L("The solution", "Lời giải") : L("The ending", "Kết thúc")), "res:0") + (D ? btn(L("The duel", "Cuộc đấu"), "duel", "gold") : btn(L("Back to the cases", "Về danh sách vụ án"), "home", "gold")) + "</div></div>", function () { result(ui.res); });
}

/* ---------- the map ---------- */
function mapHtml() {
  var A = E.area(C.id), on = function (k) { return !A.maps || E.place(k).map === ui.map; }, pts = G.seen.filter(function (v) { return on(v.k); }).slice(-5).map(function (v) { return E.place(v.k); }), ks = Object.keys(E.town(C.id)).filter(on), P = ui.place && E.place(ui.place);
  /* your last few steps (more would cover the names); phones turn the map by a quarter, so x and y change places there */
  var way = pts.length ? '<polyline points="' + pts.map(function (p) { return K.phone() ? (p.y + .5) * 100 + "," + (p.x + .5) * 100 : (p.x + .5) * 100 + "," + (p.y + .5) * 100; }).join(" ") + '"/>' : "";
  /* a case with several maps: which one lies on the table. Traveling costs nothing */
  return (A.maps ? '<div class="cb-houses' + (A.maps.length > 4 ? " crowded" : "") + '" role="group" aria-label="' + L("Maps", "Bản đồ") + '">' + A.maps.map(function (m) { var n = G.seen.filter(function (v) { return E.place(v.k).map === m.id; }).length; return '<button type="button" class="chip" data-a="map:' + m.id + '" aria-pressed="' + (ui.map === m.id) + '">' + "<i>" + m.e + "</i> " + txt(m.n) + (n ? " <small>" + n + "</small>" : "") + "</button>"; }).join("") + "</div>" : "") + '<svg viewBox="0 0 ' + (K.phone() ? A.h * 100 + " " + A.w * 100 : A.w * 100 + " " + A.h * 100) + '" preserveAspectRatio="none" aria-hidden="true">' + way + "</svg>" + ks.map(function (k) {
    var p = E.place(k), b = E.been(G, k), n = G.seen.findIndex(function (v) { return v.k === k; }) + 1;
    return '<button type="button" class="cb-pin' + (p.who ? " home" : "") + (b ? " been" : shut(k) ? " shut" : "") + (ui.place === k ? " on" : "") + (ui.hint === k ? " hint" : "") + '" data-a="place:' + k + '" data-k="p-' + k + '" style="--x:' + p.x + ";--y:" + p.y + '" aria-pressed="' + (ui.place === k) + '"><i aria-hidden="true">' + (p.e || "🏠") + "</i><b>" + txt(E.name(k)) + "</b>" + (b ? "<em>" + n + "</em>" : shut(k) ? "<em>🔒</em>" : "") + "</button>";
  }).join("") + (ui.last && on(ui.last) ? '<span class="cb-me" id="cbMe" style="--x:' + E.place(ui.last).x + ";--y:" + E.place(ui.last).y + '">🔎</span>' : "");
}
/* in a duel: this turn has had its lead */
function spent() { return D && !G.done && !E.canGo(D); }
function passBtn() { return btn(L("Hand over", "Chuyền máy") + " ▶", "pass", "gold"); }
function placeBar() {
  var k = ui.place, P = k && E.place(k); if (!k) return "<p>" + L("Tap a place on the map. Every new visit is one lead; the fewer you need, the better.", "Chạm một nơi trên bản đồ. Mỗi nơi mới là một đầu mối; dùng càng ít càng tốt.") + "</p>" + (spent() ? passBtn() : hintBtn());
  var b = E.been(G, k); return face(P) + "<div><b>" + txt(E.name(k)) + "</b><p>" + (!b && shut(k) ? L("Too late: nobody here can tell you anything any more.", "Quá muộn: ở đây không còn ai kể được gì nữa.") : P.d ? txt(P.d) : L("A private home.", "Nhà riêng.")) + "</p></div>" + (spent() ? passBtn() : b ? btn(L("Read again", "Đọc lại"), "read:" + k) : G.done || shut(k) ? "" : btn(G.bike ? L("Go (free)", "Đến (miễn phí)") : L("Go there", "Đến đó"), "go:" + k, "gold"));
}

/* ---------- the desk ---------- */
function clueCard(id, big) {
  var c = E.clue(G, id); return '<button type="button" class="cb-clue' + (c.paper ? " paper" : c.con ? " con" : "") + (ui.sel === id ? " on" : "") + (G.mark.indexOf(id) > -1 ? " mark" : "") + (ui.pair && ui.pair.indexOf(id) > -1 ? " hint" : "") + '" data-a="clue:' + id + '" data-u="' + id + '" data-z="c" data-s="0" aria-pressed="' + (ui.sel === id) + '"><i aria-hidden="true">' + c.e + "</i><b>" + txt(c.n) + "</b><span>" + txt(c.d) + "</span></button>";
}
/* beside the story of a visit: your partner's word, the scene, and what happened meanwhile */
function beside(v, s) {
  var w = E.word(G, v), h = E.HELPERS[G.helper], p = E.of(C.id), l = p.look.k === s.k;
  return (w ? '<div class="cb-buddy">' + portrait(h) + "<p><small>" + txt(h.n) + "</small>" + txt(w) + "</p></div>" : "") + (l && (!G.done || G.eye) ? '<button type="button" class="cb-look' + (G.eye ? " seen" : "") + '" data-a="look"><b>🔍 ' + (G.eye ? L("What you saw here", "Điều bạn thấy ở đây") : L("Look around", "Quan sát hiện trường")) + "</b><small>" + (G.eye ? (G.eye > 0 ? "👁️ " : "") + txt(p.look.t) : L("Something here is odd.", "Ở đây có gì đó không ổn.")) + "</small></button>" : "") +
    (G.ev || []).filter(function (x) { return x.at === v; }).map(function (x) { return '<div class="cb-mean' + (x.i ? " late" : "") + '"><i aria-hidden="true">' + p.ev[x.i].e + "</i><p>" + txt(p.ev[x.i].t) + "<small>" + where(x.i) + "</small></p></div>"; }).join("");
}
function book() {
  var v = ui.view, s = G.seen[v], h;
  if (s) { var P = E.place(s.k), e = E.entry(G, s.k); h = '<article class="cb-text">' + face(P) + "<div><small>" + L("Lead ", "Đầu mối ") + (v + 1) + (s.free ? " · " + L("free", "miễn phí") : "") + "</small><h3>" + txt(E.name(s.k)) + "</h3></div><p>" + txt(e.t) + "</p>" + (e.c.length ? '<div class="cb-found"><small>' + L("In your notebook", "Đã ghi vào sổ") + "</small>" + e.c.map(function (c) { var x = C.clues[c]; return '<button type="button" class="chip" data-a="see:' + c + '">' + x.e + " " + txt(x.n) + "</button>"; }).join("") + "</div>" : "") + "</article>" + beside(v, s); }
  else h = '<article class="cb-text"><i class="cb-big" aria-hidden="true">' + C.ic + "</i><div><small>" + txt(E.PAPERS[C.paper].date) + "</small><h3>" + txt(C.n) + "</h3></div>" + C.open.map(function (p) { return "<p>" + txt(p) + "</p>"; }).join("") + "</article>";
  return h + (spent() ? '<p class="cb-pass"><span>' + L("Your lead is used. Join clues if you like, then hand over.", "Bạn đã dùng đầu mối của lượt này. Cứ ghép manh mối nếu muốn, rồi chuyền máy.") + "</span>" + passBtn() + "</p>" : "") + '<div class="cb-log"><button type="button" class="chip" data-a="view:-1" aria-pressed="' + (v < 0) + '">' + C.ic + " " + L("How it began", "Khởi đầu") + "</button>" + G.seen.map(function (x, i) { return '<button type="button" class="chip" data-a="view:' + i + '" aria-pressed="' + (i === v) + '">' + (i + 1) + ". " + txt(E.name(x.k)) + "</button>"; }).join("") + "</div>";
}
function paper() {
  var l = E.papers(G), p = l[ui.issue];
  return (l.length > 1 ? '<div class="cb-issues" role="group">' + l.map(function (x, i) { return '<button type="button" class="chip" data-a="issue:' + i + '" aria-pressed="' + (i === ui.issue) + '">' + txt(x.date) + "</button>"; }).reverse().join("") + "</div>" : "") + '<div class="cb-paper"><header><b>' + txt(E.area(C.id).post) + "</b><small>" + txt(p.date) + "</small></header>" + p.a.map(function (a) {
    var have = G.got.indexOf(a.id) > -1; return "<article" + (have ? ' class="cut"' : "") + "><h4>" + txt(a.h) + "</h4><p>" + txt(a.t) + '</p><button type="button" class="chip" data-a="cut:' + a.id + '"' + (have || G.done ? " disabled" : "") + ">" + (have ? "✓ " + L("Cut out", "Đã cắt") : "✂️ " + L("Cut out", "Cắt lại")) + "</button></article>";
  }).join("") + "</div>";
}
function clues() {
  return '<p class="cb-tip">' + (ui.msg ? "<b class=\"" + ui.msg[0] + '">' + ui.msg[1] + "</b>" : ui.sel ? L("Now tap the clue that belongs to it.", "Giờ hãy chạm manh mối khớp với nó.") : L("Tap two clues that belong together to draw a conclusion. A pair that does not fit costs ", "Chạm hai manh mối khớp nhau để rút ra suy luận. Ghép sai bị trừ ") + E.PTS.miss + L(" points. Newspaper articles you cut out are clues too.", " điểm. Bài báo bạn cắt ra cũng là manh mối.") + (C.links.some(function (l) { return l.gives; }) ? L(" In this case a conclusion 💡 can be joined with another clue.", " Trong vụ này, một suy luận 💡 có thể ghép tiếp với manh mối khác.") : "")) + "</p>" + (G.done ? "" : '<div class="cb-hints">' + hintBtn() + "</div>") +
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
  var open = !$("cbOver").hidden; var inCourt = !!C.ep && G.done && !!G.face && !G.face.end; K.mood(inCourt ? G.face : G.done ? C.fin : G, [{ sol: open && (G.done || (!!ui.solving && !C.ep)), mine: !G.done || E.ending(G).id !== "bad", style: inCourt ? "trial" : C.ep ? "answer" : "", near: false }]);
  $("cbStage").dataset.pane = ui.pane; var A = E.area(C.id), mp = $("cbMap"); $("cbStage").dataset.area = C.area || "beika"; mp.style.setProperty("--w", A.w); mp.style.setProperty("--h", A.h); mp.classList.toggle("multi", !!A.maps); $("cbStage").dataset.scene = C.scene || ""; SY.set($("cbView"), C.area || C.scene, A.maps ? ui.map : "");
  put($("cbTop"), '<button type="button" class="ar-menu" data-k="menu" aria-label="Menu">☰</button><b class="cb-name">' + (D ? "①②"[D.turn] + " " : "") + C.ic + " " + txt(C.n) + '</b><span class="cb-lead" title="' + L("Leads used", "Đầu mối đã dùng") + '">👣 <b data-n="leads" data-c="' + n + '">' + n + "</b><small> " + L("leads", "đầu mối") + "</small></span>" +
    '<button type="button" class="cb-help" data-a="help"' + (G.used || G.done ? " disabled" : "") + ' title="' + txt(h.d) + '">' + portrait(h) + "<span><b>" + txt(h.s) + "</b><small>" + (G.used ? L("used", "đã dùng") : txt(h.n)) + "</small></span></button>" + btn(G.done ? L("The result", "Kết quả") : L("Solve", "Phá án"), "solve", "gold"));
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
  if (busy || shut(k) || (D && !E.canGo(D))) return; var from = ui.last, r = D ? E.walk(D, k) : E.visit(G, k); if (!r) return; var ev = E.tick(G), me0 = G; keep(); ui.last = k; follow(k); ui.hint = null; ui.pair = null; FX.sound("steps");
  var end = function () { busy = false; if (!G) return; ui.view = G.seen.length - 1; pane("book"); FX.sound(r.c.length ? "evidence" : "turn"); SY.tell($("cbDesk").querySelector(".cb-text>p")); pop(".cb-found .chip"); if (ev.length) setTimeout(function () { if (G === me0 && !G.done && $("cbOver").hidden) { news(ev[ev.length - 1]); render(); } }, FX.on() ? FX.dur(900) : 0); };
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
  else if (r === -1) { ui.msg = ["no", "−" + E.PTS.miss + " · " + L("These two have nothing to do with each other.", "Hai manh mối này không liên quan đến nhau.") + " " + txt(E.SAY[G.helper].wrong)]; FX.sound("robbed"); }
  else if (r !== "same") { ui.msg = ["ok", L("That fits! A new conclusion:", "Khớp rồi! Một suy luận mới:") + " " + txt(E.SAY[G.helper].join)]; FX.sound("ready"); }
  if (typeof r === "number" && r > -1) {
    var show = function () { busy = false; if (!G) return; render(); $("cbDesk").scrollTop = 0; pop('[data-l="' + r + '"]'); FX.burst(FX.rectOf($("cbDesk").querySelector('[data-l="' + r + '"]'))); };
    if (!FX.on()) { show(); return; }
    /* first the string between the two cards, then what follows from them */
    busy = true; SY.string($("cbDesk").querySelector('[data-u="' + a + '"]'), $("cbDesk").querySelector('[data-u="' + id + '"]'), 760); setTimeout(show, FX.dur(720)); return;
  }
  render(); if (r === -1) anim($("cbDesk").querySelector(".cb-tip"), [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "none" }], 300);
}
function flash(t, ms) { var f = $("cbFlash"); f.textContent = t; f.hidden = false; clearTimeout(flash.t); flash.t = setTimeout(function () { f.hidden = true; }, ms || 3600); }
function skill() {
  var pw = E.power(G.helper); if (pw === "akai") { flash(T(E.HELPERS[G.helper].n) + L(" helps at the end: open the questions and choose one.", " giúp ở phần cuối: mở các câu hỏi và chọn một câu.")); return; }
  var r = E.help(G); if (!r) { flash({ kid: L("Visit a place first.", "Hãy ghé một nơi trước đã."), furuya: L("Nothing you have so far belongs together. Find more clues first.", "Những gì bạn có chưa khớp với nhau. Hãy tìm thêm manh mối."), haibara: L("Nothing here to analyze yet.", "Chưa có gì để phân tích.") }[pw] || L("That does not help now.", "Lúc này chưa giúp được.")); return; }
  keep(); FX.sound("ability");
  if (pw === "conan") { ui.hint = ui.place = r.place; follow(r.place); ui.pane = "map"; flash(L("“Something tells me we should look here: ", "“Linh cảm bảo tớ nên xem chỗ này: ") + T(E.name(r.place)) + ".”"); }
  if (r.bike) flash(L("Your next visit is free.", "Lần ghé thăm kế tiếp miễn phí.")); if (pw === "kid") flash(L("Nobody saw you there. That visit no longer counts.", "Không ai thấy bạn ở đó. Lần ghé ấy không còn bị tính."));
  if (r.pair) { ui.pair = r.pair; ui.pane = "clues"; } if (r.mark) { ui.pane = "clues"; flash(L("The marked clues belong to a deduction.", "Manh mối được đánh dấu thuộc về một suy luận.")); } render();
}
$("cbStage").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || b.disabled || !G || busy) return; var p = b.dataset.a.split(":"), a = p[0], v = p[1]; if (twice(e, a)) return;
  if (a === "place") { ui.place = ui.place === v && ui.pane !== "dir" ? null : v; follow(v); if (K.phone() && ui.pane === "dir") ui.pane = "map"; render(); }
  else if (a === "map") { ui.map = v; if (ui.place && E.place(ui.place).map !== v) ui.place = null; render(); }
  else if (a === "go") go(v); else if (a === "read") { ui.view = G.seen.findIndex(function (x) { return x.k === v; }); pane("book"); } else if (a === "view") { ui.view = +v; pane("book"); }
  else if (a === "pane") { if (v === "book" && ui.view < 0 && G.seen.length) ui.view = G.seen.length - 1; pane(v); } else if (a === "issue") { ui.issue = +v; pane("paper"); }
  else if (a === "cut") { E.cut(G, v); keep(); FX.sound("draw"); FX.orbs(FX.rectOf(b), FX.rectOf($("cbTabs").querySelector(".t-clues")), 2); render(); } else if (a === "clue") tapClue(v); else if (a === "see") { pane("clues"); pop('[data-u="' + v + '"]'); }
  else if (a === "help") skill(); else if (a === "open") opening(+v);
  else if (a === "solve") { if (G.done) { if (D) compare(); else if (G.face && !G.face.end) confront(); else result(told().length + 1); } else { ui.solving = true; questions(); } render(); } else if (a === "shut") { ui.solving = false; over(null); render(); }
  else if (a === "pick") { ui.pick = +v; again(); } else if (a === "proof") { ui.proof[+v] = p[2]; ui.pick = null; FX.sound("draw"); again("pick:" + v); }
  else if (a === "look") { scene(); render(); } else if (a === "spot") { var sp = E.look(G, v); keep(); FX.sound(sp ? "evidence" : "robbed"); if (sp) FX.burst(FX.rectOf(b)); scene(); render(); }
  else if (a === "hint") { var h = E.hint(G); keep(); if (h) { FX.sound("ability"); if (h.kind === "place" && h.lvl === 3) { ui.hint = ui.place = h.place; follow(h.place); } if (h.kind === "pair" && h.lvl === 3) ui.pair = h.pair; flash("💡 " + hintText(h), 7000); render(); } }
  else if (a === "show") { ui.quit = 0; var ok = E.show(G, v); keep(); if (ok) { ui.hit = 1; FX.sound("clash"); } else FX.sound("robbed"); confront(); if (ok) { FX.shake($("cbOver").querySelector(".cb-sheet")); anim($("cbOver").querySelector(".cb-say"), [{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], 380); } if (ok && G.face.end) { FX.sound("win"); if (FX.on()) FX.banner(L("Confession!", "Thú tội!"), txt(foe().n), "win"); } }
  else if (a === "court") { G.face.pre = 1; keep(); court(); }
  else if (a === "st") { ui.quit = ui.bad = ui.new_ = 0; ui.st = ui.st === +v ? undefined : +v; court2(); }
  else if (a === "askm") { var more = E.ask(G, +v); keep(); ui.bad = 0; ui.new_ = more === 2; FX.sound(more === 2 ? "ready" : "turn"); court2(); if (more === 2) { var nw = $("cbOver").querySelector(".cb-stw.fresh"); anim(nw, [{ transform: "translateX(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], 420); if (nw) nw.scrollIntoView({ block: "nearest" }); } }
  else if (a === "obj") { ui.quit = ui.new_ = 0; var hitIt = E.object(G, +v, p[2]); if (hitIt === null) return; keep(); if (hitIt) { ui.hit = 1; ui.bad = 0; ui.st = undefined; FX.sound("clash"); court(); FX.shake($("cbOver").querySelector(".cb-sheet")); anim($("cbOver").querySelector(".cb-say.broke"), [{ transform: "scale(1.5)", opacity: 0 }, { transform: "none", opacity: 1 }], 380); if (G.face.end) { FX.sound("win"); if (FX.on()) FX.banner(L("The defense collapses!", "Lời khai sụp đổ!"), T(foe().n), "win"); } else if (FX.on()) FX.banner(L("Objection!", "Phản đối!"), "", "op"); } else { ui.bad = 1; FX.sound("robbed"); court2(); anim($("cbOver").querySelector(".cb-guide"), [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "none" }], 300); $("cbOver").querySelector(".cb-guide").scrollIntoView({ block: "nearest" }); } }
  else if (a === "press") { ui.hit = 0; confront(); } else if (a === "quit") { if (!ui.quit) { ui.quit = 1; var qy = $("cbOver").scrollTop; confront(); $("cbOver").scrollTop = qy; $("cbOver").querySelector('[data-a="quit"]').focus({ preventScroll: true }); } else { ui.quit = 0; E.show(G, null); keep(); result(0); } }
  else if (a === "pass") pass(); else if (a === "ready") { ui.lock = 0; over(null); render(); } else if (a === "duel") compare();
  else if (a === "ans" || a === "akai") { if (a === "ans") ui.ans[+v] = +p[2]; else if (E.help(G, +v)) { keep(); FX.sound("slash"); if (G.out.indexOf(ui.ans[+v], 1) > 0) delete ui.ans[+v]; } again(b.dataset.a); }
  else if (a === "finish") { var s = E.finish(G, ui.ans, ui.proof), en = E.ending(G).id; ui.solving = false;
    if (D) { keep(); if (D.st[0].done && D.st[1].done) { compare(); render(); FX.sound("win"); } else pass(L("The answers are locked away.", "Câu trả lời đã được niêm phong.")); return; }
    keep(); if (E.face(G)) { keep(); confront(); render(); FX.sound("ready"); if (FX.on()) FX.banner(E.of(C.id).trial ? L("The trial", "Đối chất trước tòa") : L("The confrontation", "Đối chất"), T(foe().n), "op"); return; } result(0); render(); FX.sound(s.main ? "win" : "lose"); if (FX.on()) FX.banner(s.main ? L("Case Solved!", "Phá án!") : en === "sad" ? L("Not the whole truth", "Chưa hết sự thật") : L("The truth was different", "Sự thật lại khác"), s.right + "/" + s.of, s.main ? "win" : "op"); }
  else if (a === "res") { result(+v); if (C.ep && +v === 0) render(); if (+v > told().length) SY.count($("cbOver").querySelector(".cb-score b"), E.score(G).total); if (+v > told().length) anim($("cbOver").querySelector(".cb-score b"), [{ transform: "scale(3)", opacity: 0 }, { transform: "none", opacity: 1 }], 520); }
  else if (a === "home") { if (D) delete M.duel[C.id]; else { record(); delete M.open[C.id]; } var next = E.CASES[E.CASES.indexOf(C) + 1]; if (next && M.best[next.id] === undefined && !E.locked(M, next.id)) M.pick = next.id; keep(); K.leave(); }
});
document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !G || !K.on()) return; if (!$("cbOver").hidden) { if (ui.page < 0 && !G.done && !ui.lock) { ui.solving = false; over(null); render(); } } else if (ui.sel) { ui.sel = null; render(); } });
var turned = K.phone(); window.addEventListener("resize", function () { if (K.phone() !== turned) { turned = K.phone(); if (G) render(); } });
document.addEventListener("conan-lang", function () { if (!G) { menu(); return; } render(); if (!$("cbOver").hidden) { if (ui.again) ui.again(); } });
menu();
})();
