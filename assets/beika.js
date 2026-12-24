/* Beika After Dark: the page. The rules are in beika-engine.js, the cards and cases in beika-data.js, the full-screen table's shared parts in arena-kit.js. */
(function () {
"use strict";
var E = window.BeikaEngine, D = E.D, FX = window.ConanFX, K = window.ArenaKit, put = K.put, $ = function (id) { return document.getElementById(id); };
var LANG = (function () { try { var s = localStorage.getItem("conanLang"); if (s === "vi" || s === "en") return s; } catch (e) {} return String(navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en"; })();
function L(en, vi) { return LANG === "vi" ? vi : en; }
function T(p) { return p[LANG === "vi" ? 1 : 0]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function first(p) { var n = T(p); return /Kid/.test(n) ? "Kid" : n.split(" ")[0]; }
var KEYS = Object.keys(D.DET), SKS = ["wit", "will", "arm", "run"], SHOP = Object.keys(D.CARDS).filter(function (k) { return D.CARDS[k].xp; }).concat(Object.keys(D.TRAIN));
var ERR = {
  over: ["The case is over.", "Vụ án đã kết thúc."], wait: ["Finish what is going on first.", "Hãy giải quyết xong việc đang diễn ra."], out: ["This detective has left the case.", "Thám tử này đã rời vụ án."], left: ["No actions left this round.", "Đã hết hành động trong vòng này."],
  used: ["Already used this round.", "Đã dùng trong vòng này."], empty: ["No uses left.", "Đã hết lượt dùng."], cash: ["Not enough 🪙.", "Không đủ 🪙."], noclue: ["There are no clues here.", "Ở đây không còn manh mối."], nofoe: ["No foe within reach.", "Không có đối thủ trong tầm."],
  far: ["That place is not next to you.", "Nơi đó không kề bên bạn."], shut: ["This place is not open yet.", "Nơi này chưa mở."], need: ["Not enough clues yet.", "Chưa đủ manh mối."], at: ["Every detective has to be there.", "Mọi thám tử phải có mặt ở đó."], beat: ["Beat or accuse them first.", "Hãy hạ gục hoặc tố cáo trước."], mates: ["Catch at least two first.", "Hãy bắt ít nhất hai kẻ trước."],
  commit: ["Skill cards are added to tests.", "Lá kỹ năng dùng để thêm vào thử thách."], well: ["Nobody here needs it.", "Không ai ở đây cần đến."], cards: ["Your hand is empty.", "Bạn không còn bài trên tay."], none: ["Nothing to do.", "Không có gì để làm."], xp: ["Not enough ⭐.", "Không đủ ⭐."], have: ["Already in the deck.", "Đã có trong bộ bài."]
};
function errText(e) { return T(ERR[e] || [e, e]); }

/* ---------- the campaign, kept in this browser after every move ---------- */
var C = null, G = null, TEAM = ["conan", "heiji"], LEVEL = "normal", LAST = "conan", me = 0, sel = null, com = [], busy = false, sure = false, shopper = 0, done = null;
try { var o = JSON.parse(localStorage.getItem("conanBeika")); if (o && o.v === 1 && o.C && o.C.team.every(function (m) { return D.DET[m.k]; }) && D.BAG[o.C.lvl]) { C = o.C; G = o.G && !o.G.over && D.CASES[o.G.cs] ? o.G : null; } } catch (e) { C = G = null; }
function keep() { try { if (C) localStorage.setItem("conanBeika", JSON.stringify({ v: 1, C: C, G: G && !G.over ? G : null })); else localStorage.removeItem("conanBeika"); } catch (e) {} }

/* the endings found so far, also kept when a new campaign begins */
var FOUND = []; try { FOUND = JSON.parse(localStorage.getItem("conanBeikaEnds")) || []; if (!Array.isArray(FOUND)) FOUND = []; } catch (e) { FOUND = []; }
function foundEnd(id) { if (FOUND.indexOf(id) > -1) return; FOUND.push(id); try { localStorage.setItem("conanBeikaEnds", JSON.stringify(FOUND)); } catch (e) {} }
function mood(m) { return { best: L("Best ending", "Kết thúc đẹp nhất"), good: L("Happy ending", "Kết thúc có hậu"), mixed: L("Bittersweet ending", "Kết thúc buồn vui lẫn lộn"), bad: L("Bad ending", "Kết thúc buồn") }[m]; }
function endList() {
  return '<div class="bk-ends"><h3>' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + D.ENDS.filter(function (e) { return FOUND.indexOf(e.id) > -1; }).length + "/" + D.ENDS.length + "</h3><ul>" + D.ENDS.map(function (e) { var on = FOUND.indexOf(e.id) > -1; return '<li class="' + (on ? "on" : "") + '"><i aria-hidden="true">' + (on ? e.ic : "🔒") + "</i><span><b>" + (on ? T(e.n) : "???") + "</b><small>" + (on ? mood(e.mood) : T(e.hint)) + "</small></span></li>"; }).join("") + "</ul></div>";
}

/* ---------- small parts ---------- */
function pic(im) { return '<img src="Card_List/small/' + im + '.webp" alt="" decoding="async" draggable="false" onerror="this.onerror=function(){this.remove()};this.src=this.src.replace(\'/small/\',\'/\')">'; }
function face(X, cls) { return X.im ? '<span class="bk-face ' + (cls || "") + '">' + pic(X.im) + "</span>" : '<span class="bk-face em ' + (cls || "") + '">' + (X.e || "❔") + "</span>"; }
function icons(c) { var ic = D.CARDS[c].ic || {}, h = ""; Object.keys(ic).forEach(function (k) { for (var n = 0; n < ic[k]; n++) h += k === "any" ? "✳️" : D.SK[k].e; }); return h; }
function kind(X) { return { ally: L("Ally", "Đồng minh"), gear: L("Gear", "Trang bị"), event: L("Event", "Sự kiện"), skill: L("Skill", "Kỹ năng"), weak: L("Weakness", "Điểm yếu") }[X.t] || L("Training", "Luyện tập"); }
function btn(label, a, err, cls) { return '<button type="button" class="btn ' + (cls || "ghost") + (err ? " off" : "") + '" data-a="' + a + '"' + (err ? ' aria-disabled="true" title="' + esc(errText(err)) + '"' : "") + ">" + label + "</button>"; }
function bar(n, max, cls) { return '<span class="bk-bar ' + cls + (n * 3 <= max ? " low" : "") + '"><i style="width:' + Math.round(100 * n / max) + '%"></i><em>' + (cls === "nv" ? "💙" : "❤️") + " " + n + "/" + max + "</em></span>"; }
function pct(q, us) { return ' <small class="bk-pct">' + E.odds(G, q, us || []) + "%</small>"; }
var flashT = null;
function flash(m) { var f = $("bkFlash"); f.textContent = m; f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, 2600); }

/* ---------- the menu: a new team, or the campaign so far with its shop ---------- */
function caseList() {
  return '<div class="br-chap">' + D.CASES.map(function (S, n) {
    var r = C && C.res[n], now = C ? C.cs === n : n === 0;
    return '<div class="br-ch bk-case' + (now ? " now" : "") + '"><i>' + (r ? (r.won ? "✅" : "❌") : S.ic) + "</i><div><b>" + (n + 1) + ". " + T(S.n) + "</b><small>" + (r ? (r.won ? L("Solved", "Đã phá") : L("Unsolved", "Chưa phá được")) + " · " + r.round + L(" rounds", " vòng") + " · +" + r.xp + "⭐" : T(S.sum)) + "</small></div></div>";
  }).join("") + "</div>";
}
function about(k) {
  var X = D.DET[k];
  return '<div class="pm-about bk-about"><b>' + T(X.n) + '</b><span class="bk-sk">' + SKS.map(function (s) { return '<span title="' + T(D.SK[s].n) + '">' + D.SK[s].e + " <b>" + X.sk[s] + "</b></span>"; }).join("") + "<span>❤️ <b>" + X.hp + "</b></span><span>💙 <b>" + X.nv + "</b></span></span><span>✨ " + T(X.me) + "</span><span>💡 " + T(X.star.t) + "</span><span>🃏 " + T(D.CARDS[X.sig].n) + ": " + T(D.CARDS[X.sig].d) + "</span><span>⚠️ " + T(D.CARDS[X.weak].n) + ": " + T(D.CARDS[X.weak].d) + "</span></div>";
}
function menu() {
  var h, over = C && C.cs >= D.CASES.length, fin = over ? E.ending(C) : null;
  if (!C) h = '<div class="panel pm-pick"><div class="pm-head"><h2>' + L("Choose one or two detectives", "Chọn một hoặc hai thám tử") + '</h2></div><div class="pm-tiles six" role="group">' + KEYS.map(function (k) { var n = TEAM.indexOf(k); return '<button type="button" class="pm-tile" data-m="pick:' + k + '" aria-pressed="' + (n > -1) + '"><span class="pm-art">' + pic(D.DET[k].im) + (n > -1 ? '<span class="br-no">' + (n + 1) + "</span>" : "") + "</span><b>" + first(D.DET[k].n) + "</b></button>"; }).join("") + "</div>" + about(LAST) + '<p class="why">' + L("Two detectives are easier than one: put a thinker beside a fighter.", "Hai thám tử dễ hơn một: hãy ghép người suy luận với người đánh giỏi.") + "</p>" + (FOUND.length ? endList() : '<p class="why">' + L("The campaign has eight endings. Your decisions and the last case choose yours.", "Chiến dịch có tám kết thúc. Quyết định của bạn và vụ án cuối sẽ chọn kết thúc cho bạn.") + "</p>") + "</div>";
  else h = '<div class="panel pm-pick">' + (over ? '<div class="bk-end"><i aria-hidden="true">' + fin.ic + "</i><div><small>" + mood(fin.mood) + "</small><h2>" + T(fin.n) + "</h2></div></div><p>" + T(fin.t) + "</p>" + '<div class="bk-team">' + C.team.map(function (m) { return face(D.DET[m.k], "big"); }).join("") + "</div>" + endList() : shop()) + "</div>";
  h += '<div class="panel pm-opp"><h2>' + L("The Crow's Hour", "Giờ của quạ") + "</h2>" + caseList() + (C ? '<p class="why">' + L("Difficulty: ", "Độ khó: ") + levelName(C.lvl) + (C.marks.police ? " · 👮 " + L("Megure helps you", "Megure giúp đỡ bạn") : "") + (C.marks.talk ? " · 🤫 " + L("You kept a secret", "Bạn giữ một bí mật") : "") + "</p>" :
    '<label class="pm-field"><span>' + L("Difficulty", "Độ khó") + '</span><select id="bkLevel">' + ["easy", "normal", "hard"].map(function (v) { return '<option value="' + v + '"' + (v === LEVEL ? " selected" : "") + ">" + levelName(v) + "</option>"; }).join("") + "</select></label>") +
    '<div class="pm-go">' + (over ? "" : '<button type="button" class="btn pm-play" data-m="play">' + (G ? L("Continue the case", "Tiếp tục vụ án") : L("Start case ", "Bắt đầu vụ ") + (C ? C.cs + 1 : 1)) + "</button>") + (C ? '<button type="button" class="btn ' + (over ? "pm-play" : "ghost") + '" data-m="reset">' + (over ? L("New campaign", "Chiến dịch mới") : sure ? L("Really? This campaign will be lost", "Chắc chứ? Chiến dịch này sẽ mất") : L("Start a new campaign", "Bắt đầu chiến dịch mới")) + "</button>" : "") + "</div></div>";
  put($("bkSetup"), h);
}
function levelName(v) { return { easy: L("Easy", "Dễ"), normal: L("Normal", "Thường"), hard: L("Hard", "Khó") }[v]; }
function shop() {
  shopper = Math.min(shopper, C.team.length - 1); var m = C.team[shopper];
  return '<div class="pm-head"><h2>' + (C.cs ? L("Prepare for the next case", "Chuẩn bị cho vụ tiếp theo") : L("Your team", "Đội của bạn")) + "</h2></div>" + '<div class="bk-team">' + C.team.map(function (x, i) { return '<button type="button" class="bk-mate" data-m="who:' + i + '" aria-pressed="' + (i === shopper) + '">' + face(D.DET[x.k]) + "<span><b>" + first(D.DET[x.k].n) + "</b><small>⭐ " + x.xp + (x.hp ? " · ❤️ " + (x.hp > 0 ? "+" : "") + x.hp : "") + (x.nv ? " · 💙 " + (x.nv > 0 ? "+" : "") + x.nv : "") + "</small></span></button>"; }).join("") + "</div>" +
    (C.cs && !G ? '<div class="bk-shop">' + SHOP.map(function (k) { var X = D.CARDS[k] || D.TRAIN[k], e = E.canBuy(C, shopper, k); return '<button type="button" class="bk-buy' + (e ? " off" : "") + (e === "have" ? " have" : "") + '" data-m="buy:' + k + '"' + (e ? ' aria-disabled="true" title="' + esc(errText(e)) + '"' : "") + ">" + face(X) + "<span><b>" + T(X.n) + "</b><small>" + kind(X) + " · " + T(X.d) + "</small></span><em>" + (e === "have" ? "✓" : X.xp + "⭐") + "</em></button>"; }).join("") + "</div>" : about(m.k));
}
$("bkSetup").addEventListener("click", function (e) {
  var b = e.target.closest("[data-m]"); if (!b || b.getAttribute("aria-disabled") === "true") return; var p = b.dataset.m.split(":"), a = p[0], v = p[1];
  if (a !== "reset") sure = false;
  if (a === "pick") { var n = TEAM.indexOf(v); LAST = v; if (n > -1) { if (TEAM.length > 1) TEAM.splice(n, 1); } else { if (TEAM.length > 1) TEAM.shift(); TEAM.push(v); } }
  if (a === "who") shopper = +v; if (a === "buy") { E.buy(C, shopper, v); keep(); FX.sound("badge"); }
  if (a === "reset") { if (sure || C.cs >= D.CASES.length) { C = G = null; sure = false; keep(); } else sure = true; }
  if (a === "play") { play(); return; } menu();
});
$("bkSetup").addEventListener("change", function (e) { if (e.target.id === "bkLevel") LEVEL = e.target.value; });

/* ---------- the table ---------- */
function openTable() { $("bkStage").classList.remove("idle"); K.enter($("bkStage"), { pages: pages, changed: function () { if (G) render(); }, onLeave: function () { $("bkStage").classList.add("idle"); page(null); if (G && G.over) G = null; menu(); } }); }
function pages() {
  return [{ l: L("Log", "Nhật ký"), h: function () { return '<ol class="br-log">' + G.log.slice().reverse().map(function (x) { return "<li><small>" + x.r + "</small> " + esc(LANG === "vi" ? x.vi : x.en) + "</li>"; }).join("") + "</ol>"; } },
    { l: L("The twist bag", "Túi bất ngờ"), h: bagHtml }, { l: L("How to play", "Cách chơi"), h: function () { return $("bkRules").outerHTML.replace(' id="bkRules"', ""); } }];
}
var TOK = { crow: "🐦‍⬛", mask: "🎭", clock: "⏰", x: "❌", star: "💡" };
function tokText(t) { return TOK[t] || (+t > 0 ? "+" + t : t.replace("-", "−")); }
function bagHtml() {
  var S = E.cs(G), c = {}; G.bag.forEach(function (t) { c[t] = (c[t] || 0) + 1; });
  return '<div class="bk-bag">' + Object.keys(c).map(function (t) { return '<span class="bk-tok t-' + (TOK[t] ? t : "n") + '">' + tokText(t) + (c[t] > 1 ? "<small>×" + c[t] + "</small>" : "") + "</span>"; }).join("") + "</div><p>🐦‍⬛ " + T(S.tok.crow.t) + "<br>🎭 " + T(S.tok.mask.t) + "<br>⏰ " + T(S.tok.clock.t) + "<br>❌ " + L("Always fails.", "Luôn thất bại.") + G.T.map(function (d) { return "<br>💡 " + first(D.DET[d.k].n) + ": " + T(D.DET[d.k].star.t); }).join("") + "</p>";
}
function play() {
  if (!C) { C = E.campaign(TEAM, LEVEL); } var fresh = !G; if (fresh) G = E.start(C); G.fx = []; me = E.alive(G)[0] || 0; sel = null; com = []; done = null; busy = false; keep(); K.forget(); openTable(); render(); if (fresh) intro(0); else asks();
}
/* story pages, news and results lie over the table */
function page(h) { var b = $("bkPage"); b.hidden = !h; put(b, h || ""); if (h) { var f = b.querySelector(".btn"); if (f) f.focus({ preventScroll: true }); } }
function sheet(o) { page('<div class="br-page bk-page" role="dialog" aria-modal="true" aria-label="' + esc(o.n) + '"><div class="bk-pic">' + o.pic + '</div><div class="br-words"><small>' + o.top + "</small><h3>" + o.n + "</h3><p>" + o.t + "</p>" + (o.more || "") + '<div class="pbtns' + (o.stack ? " stack" : "") + '">' + o.b + "</div></div></div>"); }
function intro(n) { var S = E.cs(G); sheet({ pic: '<span class="bk-face em huge">' + S.ic + "</span>", top: L("Case ", "Vụ ") + (G.cs + 1), n: T(S.n), t: T(S.pages[n]), b: btn(n < S.pages.length - 1 ? L("Next ▶", "Tiếp ▶") : L("Begin ▶", "Bắt đầu ▶"), "intro:" + (n + 1), "", "gold") }); }
function asks() {
  var q = G.ask; if (!q) return; if (q.t === "test") { com = []; sel = null; me = q.i; render(); return; }
  if (q.t === "pick") { sheet({ pic: '<span class="bk-face em huge">⚖️</span>', top: L("Your decision", "Quyết định của bạn"), n: T(E.act(G).n), t: T(q.txt), stack: 1, b: q.o.map(function (o, n) { return '<button type="button" class="btn gold" data-a="pick:' + n + '"><b>' + T(o.n) + "</b><small>" + T(o.d) + "</small></button>"; }).join("") }); return; }
  if (q.act || q.plan) { sheet({ pic: '<span class="bk-face em huge">' + (q.act ? "🔎" : "🪶") + "</span>", top: q.act ? L("The story continues", "Câu chuyện tiếp diễn") : L("The Organization's plan moves on", "Kế hoạch của Tổ chức tiến thêm"), n: T(q.n), t: T(q.txt), b: btn(L("Continue ▶", "Tiếp tục ▶"), "ok", "", "gold") }); return; }
  var X = q.foe ? D.FOE[q.foe] : D.TROUBLE[q.enc];
  sheet({ pic: face(X, "huge"), top: L("Trouble for ", "Rắc rối cho ") + first(D.DET[G.T[q.i].k].n), n: T(X.n), t: q.foe ? foeText(X) : T(X.d), b: btn(L("Continue ▶", "Tiếp tục ▶"), "ok", "", "gold") });
}
function foeText(F) { return L("A foe appears in your place. ", "Một đối thủ xuất hiện tại chỗ bạn. ") + foeLine(F); }
function foeLine(F) {
  return "👊 " + F.f + " · 👟 " + F.r + " · " + L("hits for ", "gây ") + [F.dmg ? F.dmg + " ❤️" : "", F.fear ? F.fear + " 💙" : ""].filter(Boolean).join(" + ") + (F.hunt ? " · 👁️ " + L("comes after you", "đuổi theo bạn") : "") + (F.far ? " · 🎯 " + L("shoots at neighboring places", "bắn sang nơi kề bên") : "") + (F.acc ? " · 👉 " + F.acc * G.T.length + " 🔎" : "");
}

/* ---------- drawing ---------- */
function handCard(c, i, zone, q) {
  var X = D.CARDS[c.c], n = q ? E.icons(c.c, q.sk) : 0, on = q ? com.indexOf(c.u) > -1 : sel && sel.k === "card" && sel.v === c.u, ok = !busy && (q ? n : zone === "play" ? X.use && !E.can(G, i, "use", c.u) : !E.can(G, i, "play", c.u));
  if (!q && G.swap && !G.T[i].swapped) { on = com.indexOf(c.u) > -1; ok = true; }
  return '<button type="button" class="bk-c k-' + X.t + (on ? " on" : "") + (ok ? " ok" : "") + (q && !n ? " dim" : "") + (c.used ? " used" : "") + '" data-a="card:' + c.u + '" data-u="' + c.u + '" data-z="' + (zone === "play" ? "s" : "h") + i + '" data-s="0" aria-label="' + esc(T(X.n) + ". " + T(X.d)) + '"><span class="bk-art">' + (X.im ? pic(X.im) : "<i>" + X.e + "</i>") + "</span>" +
    (zone === "hand" && X.c !== undefined ? '<em class="bk-cost">' + X.c + "</em>" : "") + (zone === "hand" ? '<span class="bk-ic">' + icons(c.c) + "</span>" : '<span class="bk-ic">' + (c.n !== undefined ? "×" + c.n : "") + (c.hp ? " ❤️" + c.hp : "") + (c.nv ? " 💙" + c.nv : "") + "</span>") + "<b>" + T(X.n) + "</b></button>";
}
function foeCard(f) { var F = D.FOE[f.k]; return '<button type="button" class="bk-c k-foe' + (sel && sel.k === "foe" && sel.v === f.id ? " on" : "") + '" data-a="foe:' + f.id + '" aria-label="' + esc(T(F.n)) + '"><span class="bk-art">' + (F.im ? pic(F.im) : "<i>" + F.e + "</i>") + '</span><span class="bk-ic">❤️' + f.hp + (f.tired ? " 💫" : "") + "</span><b>" + T(F.n) + "</b></button>"; }
function render() {
  if (!G) return; var S = E.cs(G), A = E.act(G), P = S.plan[G.plan], d = G.T[me], last = G.act === S.acts.length - 1, g = E.goal(G), need = E.needs(G), way = A.or || A;
  var q = G.ask && G.ask.t === "test" ? G.ask : null, swap = G.swap && !d.swapped;
  K.mood(G, [{ sol: last, mine: true, near: false }, { sol: G.plan === S.plan.length - 1, mine: false, near: P.d - G.doom < 3 }]);
  K.redraw($("bkTable"), "beika" + me, function () {
    if (!need && A.or) need = A.or.need * G.T.length;
    put($("bkGoals"), '<button type="button" class="ar-menu" data-k="menu" aria-label="Menu">☰</button><div class="bk-act"><small>' + L("Goal ", "Mục tiêu ") + (G.act + 1) + "/" + S.acts.length + (need ? ' · <b data-n="all" data-c="' + E.clues(G, way.at) + '">🔎 ' + E.clues(G, way.at) + "/" + need + "</b>" : A.mates ? " · <b>🎭 " + G.caught.length + "/" + A.mates + "</b>" : "") + "</small><b>" + T(A.n) + "</b><p>" + T(A.t) + "</p></div>" + (g ? "" : btn(A.mates ? L("Leave ▶", "Ra về ▶") : L("Go on ▶", "Tiếp tục ▶"), "advance", busy || G.ask || G.over ? "wait" : "", "gold bk-adv")) +
      '<div class="bk-plan"><small>' + L("Their plan ", "Kế hoạch ") + (G.plan + 1) + "/" + S.plan.length + "</small><b>" + T(P.n) + '</b><span class="bk-doom" role="img" aria-label="' + G.doom + "/" + P.d + '">' + Array.apply(null, { length: P.d }).map(function (x, n) { return '<i class="' + (n < G.doom ? "on" : "") + '">🪶</i>'; }).join("") + "</span></div>");
    put($("bkMap"), mapHtml(S));
    put($("bkMe"), G.T.map(function (t, i) {
      var X = D.DET[t.k]; return '<button type="button" class="bk-det' + (i === me ? " on" : "") + (t.out ? " out" : "") + '" data-a="me:' + i + '" data-hit="' + i + '" aria-pressed="' + (i === me) + '">' + face(X) + '<span class="bk-stats"><b>' + first(X.n) + '<span class="bk-left">' + (t.out ? "🏥" : [0, 1, 2].concat(t.left > 3 ? [3] : []).map(function (n) { return '<i class="' + (n < t.left ? "on" : "") + '"></i>'; }).join("")) + "</span></b>" + bar(t.hp, t.mhp, "hp") + bar(t.nv, t.mnv, "nv") + '<span class="bk-line"><span>🪙 ' + t.cash + '</span><span data-n="c' + i + '" data-c="' + t.clues + '">🔎 ' + t.clues + '</span></span><span class="bk-line sk">' + SKS.map(function (s) { return "<span>" + D.SK[s].e + E.skill(G, i, s) + "</span>"; }).join("") + "</span></span></button>";
    }).join(""));
    var held = E.held(G, me);
    put($("bkPlay"), held.map(foeCard).join("") + d.play.map(function (c) { return handCard(c, me, "play"); }).join("") || '<span class="bk-none">' + L("Cards you play stay here", "Lá bài bạn đánh ra nằm ở đây") + "</span>");
    put($("bkHand"), d.hand.map(function (c) { return handCard(c, me, "hand", q && q.i === me ? q : null); }).join(""));
    $("bkHand").style.setProperty("--n", Math.max(5, d.hand.length)); $("bkTable").classList.toggle("asking", !!q || !!swap);
    info(q, swap); buttons(q, swap);
  });
}
function mapHtml(S) {
  var ks = Object.keys(S.L), h = '<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">', seen = {}, at = G.T[me].at;
  ks.forEach(function (a) { S.L[a].to.forEach(function (b) { var id = [a, b].sort().join(); if (seen[id]) return; seen[id] = 1; var p = S.L[a], r = S.L[b]; h += '<path class="' + (a === at || b === at ? "on" : "") + '" d="M' + (p.x * 100 + 50) + " " + (p.y * 100 + 50) + "L" + (r.x * 100 + 50) + " " + (r.y * 100 + 50) + '"/>'; }); });
  return h + "</svg>" + ks.map(function (k) {
    var P = S.L[k], l = G.L[k], op = E.open(G, k), can = !busy && !G.ask && !E.can(G, me, "move", k), goal = (E.act(G).or || E.act(G)).at === k;
    /* plain boxes instead of nested buttons: a place is one button, and the people in it are buttons above it */
    return '<div class="bk-loc' + (k === at ? " here" : "") + (can ? " ok" : "") + (sel && sel.k === "loc" && sel.v === k ? " on" : "") + (op ? "" : " shut") + (l.seen ? "" : " new") + '" style="grid-area:' + (P.y + 1) + "/" + (P.x + 1) + '"><button type="button" class="bk-place" data-a="loc:' + k + '" aria-label="' + esc(T(P.n)) + '"><span class="bk-scene">' + (P.art ? '<img src="assets/clues/' + P.art + '.svg" alt="" draggable="false">' : "<i>" + P.e + "</i>") + "</span><b>" + (goal ? "🎯 " : "") + T(P.n) + '</b><span class="bk-tags"><i>🌫️' + E.mystery(G, k) + "</i>" + (op ? "<i" + (l.seen && !l.clues ? ' class="zero"' : "") + ">🔎" + (l.seen ? l.clues : "?") + "</i>" : "<i>🔒</i>") + (P.vp ? '<i class="' + (l.seen && !l.clues ? "" : "zero") + '">⭐</i>' : "") + '</span></button><span class="bk-who">' +
      G.T.map(function (t, i) { return t.out || t.at !== k ? "" : '<button type="button" class="bk-pawn' + (i === me ? " me" : "") + '" data-a="me:' + i + '" data-u="d' + i + '" data-z="s' + k + '" data-s="0" aria-label="' + esc(T(D.DET[t.k].n)) + '">' + pic(D.DET[t.k].im) + "</button>"; }).join("") +
      E.foes(G, k).map(function (f) { var F = D.FOE[f.k]; return '<button type="button" class="bk-pawn foe' + (f.tired ? " tired" : "") + (f.on === me ? " held" : "") + (sel && sel.k === "foe" && sel.v === f.id ? " sel" : "") + '" data-a="foe:' + f.id + '" data-u="f' + f.id + '" data-z="s' + k + '" data-s="0" aria-label="' + esc(T(F.n)) + ", " + f.hp + '">' + (F.im ? pic(F.im) : "<i>" + F.e + "</i>") + "<em>" + f.hp + "</em></button>"; }).join("") + "</span></div>";
  }).join("");
}
function box(X, t, d, tag) { return '<div class="bk-box">' + (X ? face(X, "mid") : "") + "<div><small>" + tag + "</small><b>" + t + "</b><p>" + d + "</p></div></div>"; }
function info(q, swap) {
  var h = "", d = G.T[me], S = E.cs(G), X, x;
  if (q) {
    var K1 = D.SK[q.sk], Z = q.why.k === "enc" ? D.TROUBLE[q.why.enc] : null, f = q.why.f && E.foe(G, q.why.f), n = E.total(G, q, com);
    h = box(Z || (f ? D.FOE[f.k] : null), Z ? T(Z.n) : q.why.k === "look" ? L("Search ", "Tìm kiếm ở ") + T(S.L[d.at].n) : (q.why.k === "fight" ? L("Fight ", "Đối đầu ") : L("Slip away from ", "Lẩn tránh ")) + T(D.FOE[f.k].n), Z ? T(Z.d) : L("Tap cards with a ", "Chạm lá bài có ") + K1.e + L(" to add them, then draw a twist.", " để thêm vào, rồi rút thẻ bất ngờ."), Z ? L("Trouble for ", "Rắc rối cho ") + first(D.DET[d.k].n) : L("Test", "Thử thách")) +
      '<div class="bk-sum"><span>' + K1.e + " " + T(K1.n) + " <b>" + n + '</b></span><span>' + L("against", "đấu với") + " <b>" + q.diff + '</b></span><strong class="' + (E.odds(G, q, com) >= 60 ? "good" : E.odds(G, q, com) < 35 ? "bad" : "") + '">' + E.odds(G, q, com) + "%</strong></div>";
  } else if (swap) h = box(D.DET[d.k], L("Your opening hand", "Bài khởi đầu"), L("Tap the cards you want to swap for new ones. You can do this once.", "Chạm những lá bạn muốn đổi lấy lá mới. Chỉ được đổi một lần."), first(D.DET[d.k].n));
  else if (sel && sel.k === "card" && (x = d.hand.concat(d.play).filter(function (c) { return c.u === sel.v; })[0])) { X = D.CARDS[x.c]; h = box(X, T(X.n), T(X.d) + (icons(x.c) ? '<br><span class="bk-dim">' + L("In a test: ", "Trong thử thách: ") + icons(x.c) + "</span>" : ""), kind(X) + (X.c !== undefined ? " · " + X.c + " 🪙" : "") + (X.fast ? " · " + L("free", "miễn phí") : "")); }
  else if (sel && sel.k === "foe" && (x = E.foe(G, sel.v))) { X = D.FOE[x.k]; h = box(X, T(X.n), foeLine(X), L("Foe", "Đối thủ") + " · ❤️ " + x.hp + "/" + x.max + (x.tired ? " · 💫 " + L("loses its next attack", "mất đòn kế tiếp") : "")); }
  else if (sel && sel.k === "loc") { X = S.L[sel.v]; x = G.L[sel.v]; h = box({ e: X.e || "📍" }, T(X.n), "🌫️ " + E.mystery(G, sel.v) + " · 🔎 " + (x.seen ? x.clues : X.c * G.T.length) + (X.vp ? " · ⭐ " + L("experience once all clues are found", "kinh nghiệm khi tìm hết manh mối") : "") + (X.go ? "<br>" + T(X.go.n) + ": " + T(X.go.d) : ""), L("Place", "Địa điểm")); }
  else {
    var l = G.log.slice(-4).reverse(), hold = E.held(G, me).filter(function (f) { return !f.tired; });
    h = (hold.length && d.left > 0 && !G.over ? '<p class="bk-warn">⚠️ ' + hold.map(function (f) { return T(D.FOE[f.k].n); }).join(", ") + L(" will strike if you do anything except fight, slip away or accuse.", " sẽ đánh nếu bạn làm việc khác ngoài đối đầu, lẩn tránh hay tố cáo.") + "</p>" : "") + '<div class="bk-news"><small>' + L("Round ", "Vòng ") + G.round + "</small>" + l.map(function (e) { return '<p class="' + e.k + '">' + esc(LANG === "vi" ? e.vi : e.en) + "</p>"; }).join("") + "</div>";
  }
  put($("bkInfo"), h);
}
function buttons(q, swap) {
  var b = [], d = G.T[me], w = busy || G.over || G.ask ? "wait" : "", S = E.cs(G), x, W;
  function add(l, a, err, cls) { b.push(btn(l, a, busy ? "wait" : err, cls)); }
  if (G.over) add(L("See the result", "Xem kết quả"), "result", "", "gold wide");
  else if (q) { add(L("Draw a twist ▶", "Rút thẻ bất ngờ ▶"), "draw", "", "gold wide"); add(L("Suggest cards", "Gợi ý lá bài"), "best"); add(L("The bag", "Xem túi"), "bag"); if (q.why.k !== "enc") add(L("Back", "Quay lại"), "back"); }
  else if (swap) add(com.length ? L("Swap ", "Đổi ") + com.length + L(" cards", " lá") : L("Keep them all", "Giữ tất cả"), "swap", "", "gold wide");
  else if (sel && sel.k === "card") {
    if ((x = d.play.filter(function (c) { return c.u === sel.v; })[0])) {
      W = D.CARDS[x.c].use;
      if (W && W.a === "fight") E.foes(G, d.at).forEach(function (f) { add(L("Fight ", "Đánh ") + first(D.FOE[f.k].n) + pct(E.test(G, me, "fight", f.id, x.u)), "use:" + x.u + ":" + f.id, w || E.can(G, me, "use", x.u, f.id), "gold"); });
      else if (W && W.a === "dodge") E.foes(G, d.at).forEach(function (f) { add(L("Use on ", "Dùng với ") + first(D.FOE[f.k].n), "use:" + x.u + ":" + f.id, w || E.can(G, me, "use", x.u, f.id), "gold"); });
      else if (W && W.a === "move") Object.keys(S.L).forEach(function (k) { if (!E.can(G, me, "use", x.u, k)) add("→ " + T(S.L[k].n), "use:" + x.u + ":" + k, w, "gold"); });
      else if (W) add(L("Use it", "Sử dụng") + (W.a === "look" && G.L[d.at].clues ? pct(E.test(G, me, "look", 0, x.u)) : ""), "use:" + x.u, w || E.can(G, me, "use", x.u), "gold wide");
      if (!b.length) add(W ? L("Nothing to use it on", "Chưa dùng được") : L("Always works", "Luôn có tác dụng"), "none", "none", "ghost wide");
    } else { x = d.hand.filter(function (c) { return c.u === sel.v; })[0]; W = x && D.CARDS[x.c];
      if (W && (W.need === "foe" || W.need === "far") && E.targets(G, me, W.need).length) E.targets(G, me, W.need).forEach(function (f) { add(L("Play on ", "Đánh vào ") + first(D.FOE[f.k].n), "play:" + x.u + ":" + f.id, w || E.can(G, me, "play", x.u, f.id), "gold"); });
      else if (W) add(W.t === "skill" ? L("Add it during a test", "Thêm vào khi thử thách") : L("Play for ", "Đánh với ") + W.c + " 🪙", "play:" + x.u, w || E.can(G, me, "play", x.u), "gold wide");
      if (x && D.DET[d.k].quick === "card") add(L("Discard: +1 action", "Bỏ: +1 hành động"), "quick:" + x.u, w || E.can(G, me, "quick"));
    } add(L("Back", "Quay lại"), "clear");
  } else if (sel && sel.k === "foe" && (x = E.foe(G, sel.v))) {
    add("👊 " + L("Fight", "Đối đầu") + (x.at === d.at ? pct(E.test(G, me, "fight", x.id)) : ""), "fight:" + x.id, w || E.can(G, me, "fight", x.id), "gold");
    d.play.forEach(function (c) { var U = D.CARDS[c.c].use; if (U && U.a === "fight" && x.at === d.at) add((D.CARDS[c.c].e || "") + " " + T(D.CARDS[c.c].n) + pct(E.test(G, me, "fight", x.id, c.u)), "use:" + c.u + ":" + x.id, w || E.can(G, me, "use", c.u, x.id), "gold"); });
    add("👟 " + L("Slip away", "Lẩn tránh") + (x.at === d.at ? pct(E.test(G, me, "evade", x.id)) : ""), "evade:" + x.id, w || E.can(G, me, "evade", x.id)); if (D.FOE[x.k].acc) add("👉 " + L("Accuse ", "Tố cáo ") + D.FOE[x.k].acc * G.T.length + "🔎", "accuse:" + x.id, w || E.can(G, me, "accuse", x.id)); add(L("Back", "Quay lại"), "clear");
  } else if (sel && sel.k === "loc" && sel.v !== d.at) { add(L("Go there", "Đi tới đó"), "move:" + sel.v, w || E.can(G, me, "move", sel.v), "gold wide"); add(L("Back", "Quay lại"), "clear"); }
  else {
    var here = S.L[d.at], out = d.out ? "out" : "";
    add("🔎 " + L("Search", "Tìm kiếm") + (G.L[d.at].clues ? pct(E.test(G, me, "look")) : ""), "look", w || E.can(G, me, "look"), E.can(G, me, "look") ? "ghost" : "gold");
    if (here.go) add(T(here.go.n), "place", w || E.can(G, me, "place"));
    if (D.DET[d.k].quick === "heal") add("✨ " + L("Heal", "Chữa trị"), "quick", w || E.can(G, me, "quick"));
    add("🃏 " + L("Draw a card", "Rút 1 lá"), "card1", w || E.can(G, me, "draw")); add("🪙 " + L("Gain 1", "Nhận 1"), "cash", w || E.can(G, me, "cash")); add("💡 " + L("Hint", "Gợi ý"), "hint", w || out);
    add(L("End the round ▶", "Kết thúc vòng ▶"), "end", w, (E.alive(G).some(function (i) { return G.T[i].left > 0; }) ? "ghost" : "gold") + " end");
  }
  put($("bkBtns"), b.join(""));
}

/* ---------- playing ---------- */
function nap(ms) { return new Promise(function (r) { setTimeout(r, FX.on() ? FX.dur(ms) : Math.min(ms, 350)); }); }
async function showToken(t) {
  var e = document.createElement("div"); e.className = "bk-draw " + (t.ok ? "ok" : "no"); e.setAttribute("role", "status");
  e.innerHTML = '<span class="bk-tok t-' + (TOK[t.tok] ? t.tok : "n") + '">' + tokText(t.tok) + "</span><b>" + (t.ok ? L("Passed!", "Thành công!") : L("Failed", "Thất bại")) + "</b><small>" + D.SK[t.sk].e + " " + t.sum + L(" against ", " đấu với ") + t.diff + "</small>";
  $("bkStage").appendChild(e); FX.sound("coin"); await nap(520); e.classList.add("open"); FX.sound(t.ok ? "won" : "lost"); await nap(1050); e.remove();
}
async function after() {
  var list = G.fx.splice(0), tk = list.filter(function (x) { return x.t === "token"; }); sel = null; com = []; keep();
  busy = true; buttons(null, false); for (var n = 0; n < tk.length; n++) await showToken(tk[n]); busy = false; if (!G) return;
  if (G.ask && G.ask.i !== undefined && !G.T[G.ask.i].out) me = G.ask.i; if (G.T[me].out && !G.over) me = E.alive(G)[0];
  render(); if (!K.on()) return;
  var delay = 0, el = function (i) { return $("bkMe").querySelector('[data-hit="' + i + '"]'); };
  list.forEach(function (x) {
    var t = x.t === "hurt" ? "−" + x.n + " ❤️" : x.t === "fear" ? "−" + x.n + " 💙" : x.t === "heal" ? "+" + x.n : x.t === "cash" ? "+" + x.n + " 🪙" : x.t === "weak" ? "⚠️ " + T(D.CARDS[x.c].n) : x.t === "own" ? "✨" : "", o = x.f ? $("bkMap").querySelector('[data-u="f' + x.f + '"]') : x.i !== undefined ? el(x.i) : null;
    if (x.t === "hit") t = "−" + x.n; if (x.t === "dodge") t = "💫"; if (!t || !o) return;
    setTimeout(function () { if (!o.isConnected) return; FX.floatText(FX.rectOf(o), t, x.t === "heal" || x.t === "cash" || x.t === "own" ? "good" : "bad"); if (x.t === "hurt" || x.t === "fear" || x.t === "hit") FX.shake(o); }, delay); delay += 130;
  });
  if (list.some(function (x) { return x.t === "hurt" || x.t === "fear"; })) FX.sound("clash"); else if (list.some(function (x) { return x.t === "clue"; })) FX.sound("evidence"); else if (list.some(function (x) { return x.t === "play"; })) FX.sound("play");
  list.forEach(function (x) { if (x.t === "accuse") FX.banner(L("“The culprit is you!”", "“Thủ phạm chính là ngươi!”"), T(D.FOE[x.k].n), "win"); });
  if (G.over) result(true); else asks();
}
function doMove(a, x, y) { if (busy) return; var e = E.move(G, me, a, x, y); if (e) { flash(errText(e)); return; } after(); }
function reply(o) { if (busy || !G.ask) return; page(null); E.answer(G, o); after(); }
/* the case is written into the campaign once, then the result can be looked at again */
function result(now) {
  if (!done) { E.finish(C, G); done = G; keep(); FX.sound(G.over.won ? "win" : "lose"); }
  var S = E.cs(G), o = G.over, end = C.cs >= D.CASES.length, fin = end ? E.ending(C) : null; if (fin) foundEnd(fin.id);
  var why = o.why === "out" ? L("No detective could go on.", "Không còn thám tử nào có thể tiếp tục.") : o.why === "time" && !o.won ? L("The plan was completed.", "Kế hoạch đã hoàn tất.") : "";
  setTimeout(function () { if (G !== done || !K.on()) return; sheet({ pic: '<span class="bk-face em huge">' + (o.won ? "🏆" : "🌫️") + "</span>", top: T(S.n), n: o.won ? L("Case solved!", "Phá được vụ án!") : L("The case slips away", "Vụ án tuột khỏi tay"), t: (why ? why + " " : "") + T(o.won ? S.win : S.safe && G.act > 1 ? S.safe : S.lose), more: '<p class="bk-xp">+' + o.xp + " ⭐ " + L("experience for everyone", "kinh nghiệm cho mỗi người") + "</p>" + (end ? '<div class="bk-fin"><small>' + fin.ic + " " + mood(fin.mood) + "</small><b>" + T(fin.n) + "</b><p>" + T(fin.t) + "</p></div>" : ""), b: btn(end ? L("Finish the campaign", "Kết thúc chiến dịch") : L("Prepare for the next case ▶", "Chuẩn bị cho vụ sau ▶"), "leave", "", "gold") + btn(L("Look at the table", "Xem bàn chơi"), "shut") }); }, now && FX.on() ? FX.dur(700) : 0);
}
function hint() {
  var a = E.advice(G); if (!a) return; var n = first(D.DET[G.T[a[0]].k].n) + ": ", S = E.cs(G), c = G.T[a[0]], card = function (u) { var x = c.hand.concat(c.play).filter(function (y) { return y.u === u; })[0]; return x ? T(D.CARDS[x.c].n) : ""; }, f = function (id) { var x = E.foe(G, id); return x ? T(D.FOE[x.k].n) : ""; };
  me = a[0]; sel = a[1] === "play" || a[1] === "use" ? { k: "card", v: a[2] } : a[1] === "fight" || a[1] === "evade" || a[1] === "accuse" ? { k: "foe", v: a[2] } : a[1] === "move" ? { k: "loc", v: a[2] } : null; render();
  flash("💡 " + (a[1] === "end" ? L("Nothing better to do: end the round.", "Không còn gì tốt hơn: hãy kết thúc vòng.") : n + ({ advance: L("the goal is reached, go on!", "đã đạt mục tiêu, tiếp tục thôi!"), look: L("search here", "tìm kiếm tại đây"), draw: L("draw a card", "rút một lá"), cash: L("gain 1 🪙", "nhận 1 🪙"), place: S.L[c.at].go ? T(S.L[c.at].go.n) : "", quick: L("use the special ability", "dùng khả năng riêng") }[a[1]] || (a[1] === "move" ? L("go to ", "tới ") + T(S.L[a[2]].n) : a[1] === "play" ? L("play ", "đánh ") + card(a[2]) : a[1] === "use" ? L("use ", "dùng ") + card(a[2]) : a[1] === "fight" ? L("fight ", "đối đầu ") + f(a[2]) : a[1] === "evade" ? L("slip away from ", "lẩn tránh ") + f(a[2]) : L("accuse ", "tố cáo ") + f(a[2])))));
}
$("bkStage").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || !G || b.closest(".ar-sheet")) return; if (b.getAttribute("aria-disabled") === "true") { if (b.title) flash(b.title); return; }
  var p = b.dataset.a.split(":"), a = p[0], v = p[1], num = function (x) { return x === undefined ? x : /^\d+$/.test(x) ? +x : x; };
  if (a === "intro") { if (+v < E.cs(G).pages.length) intro(+v); else { page(null); render(); } return; }
  if (a === "leave") { K.leave(); $("bkSetup").scrollIntoView({ block: "start" }); return; } if (a === "shut") { page(null); return; } if (a === "result") { result(); return; }
  if (busy) return;
  var q = G.ask && G.ask.t === "test" ? G.ask : null, swap = G.swap && !G.T[me].swapped;
  if (a === "ok") reply({}); else if (a === "pick") reply({ n: +v }); else if (a === "draw") reply({ us: com.slice() });
  else if (a === "back") { E.answer(G, { back: 1 }); com = []; keep(); render(); } else if (a === "best") { com = E.commit(G, q); render(); if (!com.length) flash(L("Your cards don't help much here.", "Bài của bạn không giúp nhiều lúc này.")); } else if (a === "bag") K.sheet('<b class="ar-h">' + L("The twist bag", "Túi bất ngờ") + "</b>" + bagHtml());
  else if (a === "card") { if (q || swap) { if (q && !G.T[me].hand.some(function (c) { return c.u === v && E.icons(c.c, q.sk); })) { flash(L("This card has no matching icon.", "Lá này không có biểu tượng phù hợp.")); return; } var n = com.indexOf(v); if (n > -1) com.splice(n, 1); else com.push(v); } else sel = sel && sel.k === "card" && sel.v === v ? null : { k: "card", v: v }; render(); }
  else if (a === "me") { if (q && +v !== me) return; if (G.T[+v].out) { flash(errText("out")); return; } me = +v; sel = null; com = []; render(); }
  else if (q) return;
  else if (a === "swap") { E.swap(G, me, com); com = []; sel = null; var next = G.T.map(function (t, i) { return i; }).filter(function (i) { return !G.T[i].swapped; })[0]; if (next === undefined) { G.swap = 0; me = 0; } else me = next; keep(); render(); }
  else if (a === "loc") { if (swap) return; if (sel && sel.k === "loc" && sel.v === v && !E.can(G, me, "move", v)) doMove("move", v); else { sel = v === G.T[me].at && !(sel && sel.v === v) ? { k: "loc", v: v } : sel && sel.v === v ? null : { k: "loc", v: v }; render(); } }
  else if (a === "foe") { if (swap) return; sel = sel && sel.k === "foe" && sel.v === +v ? null : { k: "foe", v: +v }; render(); }
  else if (a === "clear") { sel = null; render(); } else if (a === "hint") hint(); else if (a === "card1") doMove("draw");
  else if (["look", "cash", "place", "end", "advance"].indexOf(a) > -1) doMove(a); else if (a === "quick") doMove("quick", v); else if (a === "play" || a === "use") doMove(a, v, num(p[2])); else if (["fight", "evade", "accuse"].indexOf(a) > -1) doMove(a, +v); else if (a === "move") doMove(a, v);
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && G && K.on() && sel) { sel = null; render(); } });
document.addEventListener("conan-lang", function (e) { if (e.detail && e.detail.lang) LANG = e.detail.lang; menu(); if (G && K.on()) { render(); if (G.over) return; if (!$("bkPage").hidden) { if (G.ask) asks(); else intro(0); } } });
menu();
/* for checking from the browser console */
window.BK = { E: E, game: function () { return G; }, camp: function () { return C; }, busy: function () { return busy; } };
})();
