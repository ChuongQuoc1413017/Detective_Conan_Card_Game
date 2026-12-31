/* Beika After Dark: the page. The rules are in beika-engine.js, the cards and cases in beika-data.js, the full-screen table's shared parts in arena-kit.js. */
(function () {
"use strict";
var E = window.BeikaEngine, TE = window.BeikaTime, D = E.D, TM = D.TIME, FX = window.ConanFX, SY = window.ConanScenery, K = window.ArenaKit, put = K.put, $ = function (id) { return document.getElementById(id); };
var LANG = (function () { try { var s = localStorage.getItem("conanLang"); if (s === "vi" || s === "en") return s; } catch (e) {} return String(navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en"; })();
function L(en, vi) { return LANG === "vi" ? vi : en; }
function T(p) { return p[LANG === "vi" ? 1 : 0]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function first(p) { var n = T(p); return /Kid/.test(n) ? "Kid" : n.split(" ")[0]; }
var KEYS = Object.keys(D.DET), SKS = ["wit", "will", "arm", "run"], SHOP = Object.keys(D.CARDS).filter(function (k) { return D.CARDS[k].xp; }).concat(Object.keys(D.TRAIN));
var ERR = {
  over: ["The case is over.", "Vụ án đã kết thúc."], wait: ["Finish what is going on first.", "Hãy giải quyết xong việc đang diễn ra."], out: ["This detective has left the case.", "Thám tử này đã rời vụ án."], left: ["No actions left this round.", "Đã hết hành động trong vòng này."],
  ahead: ["The other times have to catch up first.", "Các thời đại khác phải theo kịp đã."], silent: ["Nobody can receive it any more.", "Không còn ai nhận được nữa."], msg: ["The present is waiting for a message from the future.", "Hiện tại đang chờ tin nhắn từ tương lai."],
  used: ["Already used this round.", "Đã dùng trong vòng này."], empty: ["No uses left.", "Đã hết lượt dùng."], cash: ["Not enough 🪙.", "Không đủ 🪙."], noclue: ["There are no clues here.", "Ở đây không còn manh mối."], nofoe: ["No foe within reach.", "Không có đối thủ trong tầm."],
  far: ["That place is not next to you.", "Nơi đó không kề bên bạn."], shut: ["This place is not open yet.", "Nơi này chưa mở."], need: ["Not enough clues yet.", "Chưa đủ manh mối."], at: ["Every detective has to be there.", "Mọi thám tử phải có mặt ở đó."], beat: ["Beat or accuse them first.", "Hãy hạ gục hoặc tố cáo trước."], mates: ["Catch at least two first.", "Hãy bắt ít nhất hai kẻ trước."],
  commit: ["Skill cards are added to tests.", "Lá kỹ năng dùng để thêm vào thử thách."], well: ["Nobody here needs it.", "Không ai ở đây cần đến."], cards: ["Your hand is empty.", "Bạn không còn bài trên tay."], none: ["Nothing to do.", "Không có gì để làm."], xp: ["Not enough ⭐.", "Không đủ ⭐."], have: ["Already in the deck.", "Đã có trong bộ bài."]
};
function errText(e) { return T(ERR[e] || [e, e]); }

/* ---------- the campaign, kept in this browser after every move ---------- */
var C = null, G = null, CG = null, TEAM = ["conan", "heiji"], LEVEL = "normal", LAST = "conan", me = 0, sel = null, com = [], busy = false, sure = false, shopper = 0, done = null;
try { var o = JSON.parse(localStorage.getItem("conanBeika")); if (o && o.v === 1 && E.saneC(o.C, function (n) { return n % 1 === 0 && n >= 0 && n <= D.CASES.length; })) { C = o.C; G = o.G && D.CASES[C.cs] && E.sane(C, o.G) ? o.G : null; } } catch (e) { C = G = null; }
/* the campaign in three times: X (see beika-time.js); era: the time on show, G its game; feed: what has just reached the other times */
var CAMP = "crow", X = null, era = 0, meOf = [0, 0, 0], feed = [], TEAMS = [["akai", "furuya"], ["conan", "heiji"], ["haibara", "kid"]], slot = 1, culprit = -1;
try { var o2 = JSON.parse(localStorage.getItem("conanBeikaTime")); if (o2 && o2.v === 1 && TE.sane(o2.X)) X = o2.X; if (localStorage.getItem("conanBeikaCamp") === "time") { CAMP = "time"; CG = G; G = null; LAST = TEAMS[1][0]; } } catch (e) { X = null; }
/* the page of variants links straight to one of the two campaigns */
function byLink() { var w = { "#time": "time", "#cases": "crow" }[location.hash]; if (w) toCamp(w); }
byLink();
function timed() { return CAMP === "time"; }
function eraName(e) { return T(TM.ERAS[e].n); }
function keep() { if (timed()) { try { if (X) localStorage.setItem("conanBeikaTime", JSON.stringify({ v: 1, X: X })); else localStorage.removeItem("conanBeikaTime"); localStorage.setItem("conanBeikaCamp", CAMP); } catch (e) {} return; } try { localStorage.setItem("conanBeikaCamp", CAMP); if (C) localStorage.setItem("conanBeika", JSON.stringify({ v: 1, C: C, G: G && !G.over ? G : null })); else localStorage.removeItem("conanBeika"); } catch (e) {} }

/* the endings found so far, also kept when a new campaign begins */
var FOUND = []; try { FOUND = JSON.parse(localStorage.getItem("conanBeikaEnds")) || []; if (!Array.isArray(FOUND)) FOUND = []; FOUND = FOUND.filter(function (x) { return typeof x === "string"; }); } catch (e) { FOUND = []; }
function foundEnd(id) { if (FOUND.indexOf(id) > -1) return; FOUND.push(id); try { localStorage.setItem("conanBeikaEnds", JSON.stringify(FOUND)); } catch (e) {} }
function mood(m) { return { best: L("Best ending", "Kết thúc đẹp nhất"), good: L("Happy ending", "Kết thúc có hậu"), mixed: L("Bittersweet ending", "Kết thúc buồn vui lẫn lộn"), bad: L("Bad ending", "Kết thúc buồn") }[m]; }
function endList() {
  var ENDS = timed() ? TM.ENDS : D.ENDS;
  return '<div class="bk-ends"><h3>' + L("Endings found: ", "Kết thúc đã tìm thấy: ") + ENDS.filter(function (e) { return FOUND.indexOf(e.id) > -1; }).length + "/" + ENDS.length + "</h3><ul>" + ENDS.map(function (e) { var on = FOUND.indexOf(e.id) > -1; return '<li class="' + (on ? "on" : "") + '"><i aria-hidden="true">' + (on ? e.ic : "🔒") + "</i><span><b>" + (on ? T(e.n) : "???") + "</b><small>" + (on ? mood(e.mood) : T(e.hint)) + "</small></span></li>"; }).join("") + "</ul></div>";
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

/* ---------- the two campaigns, each with how far you are ---------- */
function camps() {
  function card(id, no, ic, n, len, t, ENDS, st) {
    var f = ENDS.filter(function (e) { return FOUND.indexOf(e.id) > -1; }).length;
    return '<button type="button" class="bk-camp ' + id + '" data-camp="' + id + '" aria-pressed="' + (CAMP === id) + '"><i aria-hidden="true">' + ic + "</i><span><small>" + L("Campaign ", "Chiến dịch ") + no + " · " + len + "</small><b>" + n + "</b><span>" + t + "</span><em>" + (st ? "<u>▶ " + st + "</u>" : "") + "<u>🏁 " + L("Endings ", "Kết thúc ") + f + "/" + ENDS.length + "</u></em></span></button>";
  }
  function far(n, max, word) { return n >= max ? L("Finished", "Đã xong") : word + (n + 1) + "/" + max; }
  var h = card("crow", 1, "🐦‍⬛", L("The Crow's Hour", "Giờ của quạ"), L("three cases", "ba vụ án"), L("One or two detectives against the Organization's plan. Start here.", "Một hoặc hai thám tử chống lại kế hoạch của Tổ chức. Hãy bắt đầu từ đây."), D.ENDS, C && far(C.cs, D.CASES.length, L("Case ", "Vụ "))) +
    card("time", 2, "🕰️", L("One Case, Three Times", "Một vụ án, ba thời đại"), L("six chapters", "sáu chương"), L("Past, present and future at once, and one culprit to name.", "Quá khứ, hiện tại và tương lai cùng lúc, và một thủ phạm phải gọi tên."), TM.ENDS, X && (X.ch >= TM.CHAPTERS.length && X.named < 0 ? L("Name the culprit", "Gọi tên thủ phạm") : far(X.ch, TM.CHAPTERS.length, L("Chapter ", "Chương "))));
  $("bkCamps").setAttribute("aria-label", L("Campaign", "Chiến dịch")); put($("bkCamps"), h); $("bkCamps").hidden = false;
}
/* the game on the table belongs to one campaign: the other one's is laid aside */
function toCamp(v) {
  if (v === CAMP) return; CAMP = v; shopper = 0; sure = false; if (timed()) { CG = G; G = null; LAST = TEAMS[slot][0]; } else { G = CG; LAST = TEAM[0]; }
  try { localStorage.setItem("conanBeikaCamp", CAMP); } catch (e) {}
}
$("bkCamps").addEventListener("click", function (e) { var b = e.target.closest("[data-camp]"); if (!b) return; var v = b.dataset.camp; toCamp(v); menu(); b = $("bkCamps").querySelector('[data-camp="' + v + '"]'); if (b) b.focus({ preventScroll: true }); });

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
  if (K.on()) return; /* no menu, and none of its pictures, while the table is open */
  /* a window onto the city: the night, or the time that you are filling with detectives */
  SY.set($("bkHero"), timed() ? ["past", "present", "future"][X ? 1 : slot] : "night"); var cap = $("bkHero").querySelector(".sy-cap"); if (!cap) { cap = document.createElement("div"); cap.className = "sy-cap"; $("bkHero").appendChild(cap); }
  put(cap, "<b>" + (timed() ? TM.ERAS.map(function (e) { return e.ic + " " + T(e.n); }).join(" · ") : L("Three nights in Beika", "Ba đêm ở Beika")) + "</b>"); $("bkHero").hidden = false;
  camps(); var h; if (timed()) { timeMenu(); return; }
  var over = C && C.cs >= D.CASES.length, fin = over ? E.ending(C) : null; if (fin && FOUND.indexOf(fin.id) < 0) { foundEnd(fin.id); camps(); } /* also when the page was closed before the result was shown */
  if (!C) h = '<div class="panel pm-pick"><div class="pm-head"><h2>' + L("Choose one or two detectives", "Chọn một hoặc hai thám tử") + '</h2></div><div class="pm-tiles six" role="group">' + KEYS.map(function (k) { var n = TEAM.indexOf(k); return '<button type="button" class="pm-tile" data-m="pick:' + k + '" aria-pressed="' + (n > -1) + '"><span class="pm-art">' + pic(D.DET[k].im) + (n > -1 ? '<span class="br-no">' + (n + 1) + "</span>" : "") + "</span><b>" + first(D.DET[k].n) + "</b></button>"; }).join("") + "</div>" + about(LAST) + '<p class="why">' + L("Two detectives are easier than one: put a thinker beside a fighter.", "Hai thám tử dễ hơn một: hãy ghép người suy luận với người đánh giỏi.") + "</p>" + (FOUND.length ? endList() : '<p class="why">' + L("The campaign has eight endings. Your decisions and the last case choose yours.", "Chiến dịch có tám kết thúc. Quyết định của bạn và vụ án cuối sẽ chọn kết thúc cho bạn.") + "</p>") + "</div>";
  else h = '<div class="panel pm-pick">' + (over ? '<div class="bk-end"><i aria-hidden="true">' + fin.ic + "</i><div><small>" + mood(fin.mood) + "</small><h2>" + T(fin.n) + "</h2></div></div><p>" + T(fin.t) + "</p>" + '<div class="bk-team">' + C.team.map(function (m) { return face(D.DET[m.k], "big"); }).join("") + "</div>" + endList() : shop()) + "</div>";
  h += '<div class="panel pm-opp"><h2>' + L("Three cases", "Ba vụ án") + "</h2>" + caseList() + (C ? '<p class="why">' + L("Difficulty: ", "Độ khó: ") + levelName(C.lvl) + (C.marks.police ? " · 👮 " + L("Megure helps you", "Megure giúp đỡ bạn") : "") + (C.marks.talk ? " · 🤫 " + L("You kept a secret", "Bạn giữ một bí mật") : "") + "</p>" :
    levels()) +
    '<div class="pm-go">' + (over ? "" : '<button type="button" class="btn pm-play" data-m="play">' + (G ? L("Continue the case", "Tiếp tục vụ án") : L("Start case ", "Bắt đầu vụ ") + (C ? C.cs + 1 : 1)) + "</button>") + (C ? '<button type="button" class="btn ' + (over ? "pm-play" : "ghost") + '" data-m="reset">' + (over ? L("New campaign", "Chiến dịch mới") : sure ? L("Really? This campaign will be lost", "Chắc chứ? Chiến dịch này sẽ mất") : L("Start a new campaign", "Bắt đầu chiến dịch mới")) + "</button>" : "") + "</div></div>";
  put($("bkSetup"), h);
}
function levels() { return '<label class="pm-field"><span>' + L("Difficulty", "Độ khó") + '</span><select id="bkLevel">' + ["easy", "normal", "hard"].map(function (v) { return '<option value="' + v + '"' + (v === LEVEL ? " selected" : "") + ">" + levelName(v) + "</option>"; }).join("") + "</select></label>"; }
/* ---------- the menu of the campaign in three times ---------- */
function timeMenu() {
  var h, over = X && X.ch >= TM.CHAPTERS.length, fin = over && X.named > -1 ? TE.ending(X) : null; if (fin && FOUND.indexOf(fin.id) < 0) { foundEnd(fin.id); camps(); }
  if (!X) {
    var where = {}; TEAMS.forEach(function (t, e) { t.forEach(function (k) { where[k] = e; }); });
    h = "<h2>" + L("Three groups, three times, one case", "Ba nhóm, ba thời đại, một vụ án") + '</h2><div class="pm-seg" role="group"><button type="button" data-m="size:2" aria-pressed="' + (TEAMS[0].length > 1) + '">' + L("Six detectives", "Sáu thám tử") + '</button><button type="button" data-m="size:1" aria-pressed="' + (TEAMS[0].length < 2) + '">' + L("Three detectives (shorter, harder)", "Ba thám tử (ngắn hơn, khó hơn)") + "</button></div>" +
      '<div class="bk-slots">' + TEAMS.map(function (t, e) { return '<button type="button" class="bk-slot" data-m="slot:' + e + '" aria-pressed="' + (e === slot) + '"><small>' + TM.ERAS[e].ic + " " + eraName(e) + " · " + T(TM.ERAS[e].when) + '</small><span class="bk-team">' + t.map(function (k) { return face(D.DET[k]); }).join("") + "</span><b>" + t.map(function (k) { return first(D.DET[k].n); }).join(" + ") + "</b></button>"; }).join("") + "</div>" +
      '<p class="why">' + L("Choose a time, then tap the detectives who work there.", "Chọn một thời đại, rồi chạm vào thám tử sẽ làm việc ở đó.") + '</p><div class="pm-tiles six" role="group">' + KEYS.map(function (k) { var e = where[k]; return '<button type="button" class="pm-tile" data-m="join:' + k + '" aria-pressed="' + (e === slot) + '"><span class="pm-art">' + pic(D.DET[k].im) + (e !== undefined ? '<span class="br-no">' + TM.ERAS[e].ic + "</span>" : "") + "</span><b>" + first(D.DET[k].n) + "</b></button>"; }).join("") + "</div>" + about(LAST) + (TM.ENDS.some(function (e) { return FOUND.indexOf(e.id) > -1; }) ? endList() : "");
  } else if (fin) h = '<div class="bk-end"><i aria-hidden="true">' + fin.ic + "</i><div><small>" + mood(fin.mood) + "</small><h2>" + T(fin.n) + "</h2></div></div><p>" + timeEnd(fin) + "</p>" + endList();
  else if (over) h = "<h2>" + L("Name the culprit", "Gọi tên thủ phạm") + "</h2><p>" + L("The hour is over. Whose face was behind the clock? You have only one try.", "Giờ khắc đã qua. Gương mặt sau chiếc đồng hồ là của ai? Bạn chỉ có một cơ hội.") + "</p>" + notebook(true);
  else h = shop() + (X.ch ? notebook() : "");
  h = '<div class="panel pm-pick">' + h + '</div><div class="panel pm-opp"><h2>' + L("Six chapters", "Sáu chương") + '</h2><div class="br-chap">' + TM.CHAPTERS.map(function (S, n) {
    var r = X && X.res[n], now = X ? X.ch === n : n === 0; return '<div class="br-ch bk-case' + (now ? " now" : "") + '"><i>' + S.ic + "</i><div><b>" + (n + 1) + ". " + T(S.n) + "</b><small>" + (r ? r.won.map(function (w, e) { return TM.ERAS[e].ic + (w ? "✅" : "❌"); }).join(" ") + " · " + r.round + L(" rounds", " vòng") : now ? T(S.sum) : "") + "</small></div></div>";
  }).join("") + "</div>" + (X ? '<p class="why">' + L("Difficulty: ", "Độ khó: ") + levelName(X.lvl) + "</p>" : levels()) + '<div class="pm-go">' + (over ? (fin ? "" : '<button type="button" class="btn pm-play' + (culprit < 0 ? " off" : "") + '" data-m="accuse"' + (culprit < 0 ? ' aria-disabled="true"' : "") + ">" + (culprit < 0 ? L("Choose a suspect", "Chọn một nghi phạm") : L("It was ", "Đó là ") + T(TM.SUSPECTS[culprit].n)) + "</button>") : '<button type="button" class="btn pm-play" data-m="play">' + (X && X.w ? L("Continue the chapter", "Tiếp tục chương này") : L("Start chapter ", "Bắt đầu chương ") + (X ? X.ch + 1 : 1)) + "</button>") +
    (X ? '<button type="button" class="btn ' + (fin ? "pm-play" : "ghost") + '" data-m="reset">' + (fin ? L("New campaign", "Chiến dịch mới") : sure ? L("Really? This campaign will be lost", "Chắc chứ? Chiến dịch này sẽ mất") : L("Start a new campaign", "Bắt đầu chiến dịch mới")) + "</button>" : "") + "</div></div>";
  put($("bkSetup"), h);
}
function timeEnd(fin) { return T(fin.t).replace("{s}", T(TM.SUSPECTS[X.who].n)); }
/* the traces found so far, and who still fits them; pick: as buttons, for the accusation */
function notebook(pick) {
  return '<div class="bk-note"><h3>📓 ' + L("Case notebook", "Sổ tay vụ án") + "</h3><p>" + (X.facts.length ? X.facts.map(function (f) { return '<span class="bk-fact">' + TM.ERAS[f.e].ic + " " + (f.clear !== undefined ? L("Alibi: ", "Có chứng cứ ngoại phạm: ") + T(TM.SUSPECTS[f.clear].n) : TM.TRAITS[f.trait].e + " " + T(TM.TRAITS[f.trait].v[f.v])) + "</span>"; }).join(" ") : L("No traces yet. Every group that wins finds one.", "Chưa có dấu vết. Mỗi nhóm chiến thắng sẽ tìm được một dấu vết.")) + '</p><div class="bk-sus">' + TM.SUSPECTS.map(function (S, n) {
    var ok = TE.fits(X, n), tag = pick ? "button" : "div"; return "<" + tag + (pick ? ' type="button" data-m="sus:' + n + '" aria-pressed="' + (n === culprit) + '"' : "") + ' class="bk-su' + (ok ? "" : " no") + '"><span class="bk-face em">' + S.e + "</span><span><b>" + T(S.n) + "</b><small>" + T(S.job) + S.t.map(function (v, k) { return X.facts.some(function (f) { return f.trait === k; }) ? " · " + TM.TRAITS[k].e + " " + T(TM.TRAITS[k].v[v]) : ""; }).join("") + (ok ? "" : " · " + L("ruled out", "đã loại")) + "</small></span></" + tag + ">";
  }).join("") + "</div></div>";
}
/* puts a detective into the chosen time; whoever has to leave takes the free place */
function join(k) {
  var from = -1, t = TEAMS[slot], max = t.length; TEAMS.forEach(function (x, e) { if (x.indexOf(k) > -1) from = e; }); LAST = k; if (from === slot) return;
  var out = t.shift(); t.push(k); if (from > -1) TEAMS[from][TEAMS[from].indexOf(k)] = out; if (t.length > max) t.pop();
}
/* everybody in the campaign, with the engine campaign they belong to */
function crew() { var l = []; (timed() ? X.eras : [C]).forEach(function (c, e) { c.team.forEach(function (m, i) { l.push({ C: c, i: i, m: m, e: e }); }); }); return l; }
function levelName(v) { return { easy: L("Easy", "Dễ"), normal: L("Normal", "Thường"), hard: L("Hard", "Khó") }[v]; }
function shop() {
  var all = crew(), nth = timed() ? X.ch : C.cs, on = timed() ? X.w : G; shopper = Math.min(shopper, all.length - 1); var c = all[shopper];
  return '<div class="pm-head"><h2>' + (nth && !on ? timed() ? L("Prepare for the next chapter", "Chuẩn bị cho chương tiếp theo") : L("Prepare for the next case", "Chuẩn bị cho vụ tiếp theo") : L("Your team", "Đội của bạn")) + "</h2></div>" + '<div class="bk-team">' + all.map(function (y, n) { var x = y.m; return '<button type="button" class="bk-mate" data-m="who:' + n + '" aria-pressed="' + (n === shopper) + '">' + face(D.DET[x.k]) + "<span><b>" + (timed() ? TM.ERAS[y.e].ic + " " : "") + first(D.DET[x.k].n) + "</b><small>⭐ " + x.xp + (x.hp ? " · ❤️ " + (x.hp > 0 ? "+" : "") + x.hp : "") + (x.nv ? " · 💙 " + (x.nv > 0 ? "+" : "") + x.nv : "") + "</small></span></button>"; }).join("") + "</div>" +
    (nth && !on ? '<div class="bk-shop">' + SHOP.map(function (k) { var X1 = D.CARDS[k] || D.TRAIN[k], e = E.canBuy(c.C, c.i, k); return '<button type="button" class="bk-buy' + (e ? " off" : "") + (e === "have" ? " have" : "") + '" data-m="buy:' + k + '"' + (e ? ' aria-disabled="true" title="' + esc(errText(e)) + '"' : "") + ">" + face(X1) + "<span><b>" + T(X1.n) + "</b><small>" + kind(X1) + " · " + T(X1.d) + "</small></span><em>" + (e === "have" ? "✓" : X1.xp + "⭐") + "</em></button>"; }).join("") + "</div>" : about(c.m.k));
}
$("bkSetup").addEventListener("click", function (e) {
  var b = e.target.closest("[data-m]"); if (!b || b.getAttribute("aria-disabled") === "true") return; var p = b.dataset.m.split(":"), a = p[0], v = p[1];
  if (a !== "reset") sure = false;
  if (a === "pick") { var n = TEAM.indexOf(v); LAST = v; if (n > -1) { if (TEAM.length > 1) TEAM.splice(n, 1); } else { if (TEAM.length > 1) TEAM.shift(); TEAM.push(v); } }
  if (a === "who") shopper = +v; if (a === "buy") { var y = crew()[shopper]; E.buy(y.C, y.i, v); keep(); FX.sound("badge"); }
  if (a === "slot") { slot = +v; LAST = TEAMS[slot][0]; } if (a === "join") join(v); if (a === "sus") culprit = +v;
  if (a === "size" && TEAMS[0].length !== +v) { if (+v === 1) TEAMS = TEAMS.map(function (t) { return [t[0]]; }); else { var rest = KEYS.filter(function (k) { return !TEAMS.some(function (t) { return t[0] === k; }); }); TEAMS = TEAMS.map(function (t, e) { return [t[0], rest[e]]; }); } }
  if (a === "accuse") { TE.name(X, culprit); keep(); var fin = TE.ending(X); foundEnd(fin.id); FX.sound(X.named === X.who ? "win" : "lose"); if (X.named === X.who) FX.banner(L("“The culprit is you!”", "“Thủ phạm chính là ngươi!”"), T(TM.SUSPECTS[X.who].n), "win"); }
  if (a === "reset" && timed()) { if (sure || (X.ch >= TM.CHAPTERS.length && X.named > -1)) { X = null; culprit = -1; sure = false; keep(); } else sure = true; }
  else if (a === "reset") { if (sure || C.cs >= D.CASES.length) { C = G = null; sure = false; keep(); } else sure = true; }
  if (a === "play") { play(); return; } menu();
});
$("bkSetup").addEventListener("change", function (e) { if (e.target.id === "bkLevel") LEVEL = e.target.value; });

/* ---------- the table ---------- */
/* SIT: which visit to the table this is. Whatever still runs from an earlier visit (a twist on show, the clock) looks at it and stops.
   A table that nobody sees keeps no pictures and no scenery */
var SIT = 0;
function clearTable() {
  SIT++; busy = false; SY.clear(); page(null); $("bkStage").classList.add("idle"); ["bkGoals", "bkMap", "bkMe", "bkPlay", "bkHand", "bkInfo", "bkBtns"].forEach(function (id) { put($(id), ""); });
  $("bkStage").querySelectorAll(":scope > .sy, .bk-draw, .bk-round").forEach(function (e) { e.remove(); });
}
function openTable() { SIT++; $("bkHero").hidden = $("bkCamps").hidden = true; $("bkStage").classList.remove("idle"); K.enter($("bkStage"), { pages: pages, music: function () { return timed() ? ["past", "present", "future"][era] : "noir"; }, changed: function () { if (G) render(); }, onLeave: function () { clearTable(); if (timed() || (G && G.over)) G = null; menu(); } }); }
function pages() {
  return (timed() ? [{ l: "📓 " + L("Case notebook", "Sổ tay vụ án"), h: function () { return notebook(); } }] : G.omen ? [{ l: "🌙 " + L("Tonight", "Đêm nay"), h: nightHtml }] : []).concat([{ l: L("Log", "Nhật ký"), h: function () { return '<ol class="br-log">' + G.log.slice().reverse().map(function (x) { return "<li><small>" + x.r + "</small> " + esc(LANG === "vi" ? x.vi : x.en) + "</li>"; }).join("") + "</ol>"; } },
    { l: L("The twist bag", "Túi bất ngờ"), h: bagHtml }, { l: L("How to play", "Cách chơi"), h: function () { return $("bkRules").outerHTML.replace(' id="bkRules"', ""); } }]);
}
var TOK = { crow: "🐦‍⬛", mask: "🎭", clock: "⏰", x: "❌", star: "💡" };
function tokText(t) { return TOK[t] || (+t > 0 ? "+" + t : t.replace("-", "−")); }
function bagHtml() {
  var S = E.cs(G), c = {}; G.bag.forEach(function (t) { c[t] = (c[t] || 0) + 1; });
  return '<div class="bk-bag">' + Object.keys(c).map(function (t) { return '<span class="bk-tok t-' + (TOK[t] ? t : "n") + '">' + tokText(t) + (c[t] > 1 ? "<small>×" + c[t] + "</small>" : "") + "</span>"; }).join("") + "</div><p>🐦‍⬛ " + T(S.tok.crow.t) + "<br>🎭 " + T(S.tok.mask.t) + "<br>⏰ " + T(S.tok.clock.t) + "<br>❌ " + L("Always fails.", "Luôn thất bại.") + G.T.map(function (d) { return "<br>💡 " + first(D.DET[d.k].n) + ": " + T(D.DET[d.k].star.t); }).join("") + "</p>";
}
function play() {
  if (timed()) {
    if (!X) X = TE.campaign(TEAMS, LEVEL); var isNew = !X.w; if (isNew) TE.begin(X); X.w.news = []; feed = []; meOf = X.w.st.map(function (s) { return E.alive(s)[0] || 0; }); era = TE.live(X.w)[0]; if (era === undefined) era = 0; X.w.st.forEach(function (s, e) { if (s.ask) era = e; });
    G = X.w.st[era]; me = meOf[era]; sel = null; com = []; done = null; busy = false; keep(); K.forget(); openTable(); put($("bkSetup"), ""); render(); ahead(); if (isNew) { intro(0); SY.file({ title: T(TM.CHAPTERS[X.ch].n), sub: L("Chapter ", "Chương ") + (X.ch + 1), ic: TM.CHAPTERS[X.ch].ic, stamp: levelName(X.lvl) }); } else if (G.over) result(); else asks(); return;
  }
  if (!C) { C = E.campaign(TEAM, LEVEL); } var fresh = !G; if (fresh) G = E.start(C); G.fx = []; me = E.alive(G)[0] || 0; sel = null; com = []; done = null; busy = false; keep(); K.forget(); openTable(); put($("bkSetup"), ""); render(); ahead(); if (fresh) { intro(0); SY.file({ title: T(E.cs(G).n), sub: L("Case ", "Vụ ") + (G.cs + 1), ic: E.cs(G).ic, stamp: levelName(C.lvl) }); } else asks();
}
/* the pictures this case can still need (its foes, and the cards in your decks) are fetched in quiet moments, so nobody appears with an
   empty frame. Fetched only, not unpacked: they take no graphics memory until they are shown */
var READY = {};
function ahead() {
  if (navigator.connection && navigator.connection.saveData) return; var l = [], foe = function (k) { if (D.FOE[k]) l.push(D.FOE[k].im); };
  Object.keys(E.cs(G).enc).forEach(foe); G.enc.forEach(foe); /* in three times: only the time on show, the others when you go there */ (["", "chianti,korn,vermouth", "gin,vodka"][G.cs] || "").split(",").forEach(foe);
  G.T.forEach(function (d) { d.deck.forEach(function (c) { l.push(D.CARDS[c.c].im); }); if (d.k === "kid") foe("ginzo"); });
  l = l.filter(function (im, n) { return im && !READY[im] && l.indexOf(im) === n; });
  var g = G; (function next() { var im = l.shift(); if (!im || !K.on() || G !== g) return; READY[im] = 1; var i = new Image(); i.onload = i.onerror = function () { setTimeout(next, 60); }; i.src = "Card_List/small/" + im + ".webp"; })();
}
/* story pages, news and results lie over the table */
var AGAIN = null; /* draws the page on show once more, for the other language */
function page(h) {
  var b = $("bkPage"), t = $("bkTable"), was = !b.hidden; b.hidden = !h; t.inert = !!h; AGAIN = null; $("bkStage").classList.toggle("covered", !!h); put(b, h || "");
  if (h) { var f = b.querySelector(".btn"); if (f) f.focus({ preventScroll: true }); } else if (was && K.on()) t.focus({ preventScroll: true });
}
function sheet(o) { page('<div class="br-page bk-page" role="dialog" aria-modal="true" aria-label="' + esc(o.n) + '"><div class="bk-pic">' + o.pic + '</div><div class="br-words"><small>' + o.top + "</small><h3>" + o.n + "</h3><p>" + o.t + "</p>" + (o.more || "") + '<div class="pbtns' + (o.stack ? " stack" : "") + '">' + o.b + "</div></div></div>"); SY.tell($("bkPage").querySelector(".br-words>p")); if (o.stamp) SY.stamp($("bkPage").querySelector(".bk-page"), o.stamp[0], o.stamp[1]); }
function intro(n) { var S = E.cs(G); sheet({ pic: '<span class="bk-face em huge">' + (timed() ? TM.CHAPTERS[X.ch].ic : S.ic) + "</span>", top: timed() ? L("Chapter ", "Chương ") + (X.ch + 1) : L("Case ", "Vụ ") + (G.cs + 1), n: T(S.n), t: T(S.pages[n]), b: btn(n < S.pages.length - 1 || G.omen ? L("Next ▶", "Tiếp ▶") : L("Begin ▶", "Bắt đầu ▶"), "intro:" + (n + 1), "", "gold") }); AGAIN = function () { intro(n); }; }
/* what is special about this night: its own rule, and an extra goal */
function nightHtml() { var A = D.AIM[G.aim], O = D.OMEN[G.omen], p = A.p(G); return "<p>" + O.e + " <b>" + T(O.n) + "</b><br>" + T(O.d) + '</p><div class="bk-fin"><small>⭐ ' + L("Extra goal", "Mục tiêu phụ") + " · +1 ⭐</small><b>" + A.e + " " + T(A.n) + " · " + p[0] + "/" + p[1] + "</b><p>" + T(A.d) + "</p></div>"; }
function tonight() {
  var O = D.OMEN[G.omen], A = D.AIM[G.aim];
  sheet({ pic: '<span class="bk-face em huge">' + O.e + "</span>", top: L("Tonight", "Đêm nay"), n: T(O.n), t: T(O.d), more: '<div class="bk-fin"><small>⭐ ' + L("Extra goal", "Mục tiêu phụ") + " · +1 ⭐</small><b>" + A.e + " " + T(A.n) + "</b><p>" + T(A.d) + "</p></div>", b: btn(L("Begin ▶", "Bắt đầu ▶"), "intro:99", "", "gold") }); AGAIN = tonight;
}
function asks() {
  var q = G.ask; if (!q) return; if (q.t === "test") { com = []; sel = null; me = q.i; render(); return; }
  if (q.t === "again") {
    var p = E.chance(G, q.q, q.n), who = G.T[q.i], sk = D.SK[q.q.sk]; me = q.i; render();
    sheet({ pic: face(D.DET[who.k], "huge"), top: sk.e + " " + T(sk.n) + " · " + L("failed", "thất bại"), n: L("Think again?", "Nghĩ lại chứ?"), t: L("Something does not add up... ", "Có gì đó không khớp... ") + first(D.DET[who.k].n) + L(" may take a deep breath and draw another twist, with the same cards. Only once in this case.", " có thể hít một hơi thật sâu và rút một thẻ bất ngờ khác, với cùng những lá bài đó. Chỉ một lần trong vụ này."),
      stack: 1, b: '<button type="button" class="btn gold" data-a="again:1"><b>' + L("Think again", "Nghĩ lại") + " · −" + E.GRIT + " 💙</b><small>" + p + L("% chance to pass. You have ", "% thành công. Bạn còn ") + who.nv + " 💙</small></button>" + '<button type="button" class="btn ghost" data-a="again:0"><b>' + L("Let it stand", "Chấp nhận") + "</b><small>" + L("Keep this chance for later.", "Để dành cơ hội này cho lúc khác.") + "</small></button>" }); return;
  }
  if (q.t === "pick") { sheet({ pic: '<span class="bk-face em huge">⚖️</span>', top: L("Your decision", "Quyết định của bạn"), n: T(E.act(G).n), t: T(q.txt), stack: 1, b: q.o.map(function (o, n) { return '<button type="button" class="btn gold" data-a="pick:' + n + '"><b>' + T(o.n) + "</b><small>" + T(o.d) + "</small></button>"; }).join("") }); return; }
  if (q.act || q.plan) { sheet({ pic: '<span class="bk-face em huge">' + (q.act ? "🔎" : "🪶") + "</span>", top: q.act ? L("The story continues", "Câu chuyện tiếp diễn") : timed() ? L("Their plan moves on", "Kế hoạch của chúng tiến thêm") : L("The Organization's plan moves on", "Kế hoạch của Tổ chức tiến thêm"), n: T(q.n), t: T(q.txt), b: btn(L("Continue ▶", "Tiếp tục ▶"), "ok", "", "gold") }); return; }
  var X = q.foe ? D.FOE[q.foe] : D.TROUBLE[q.enc];
  sheet({ pic: '<span class="bk-flip">' + face(X, "huge") + '<i class="bk-back"></i></span>', top: L("Trouble for ", "Rắc rối cho ") + first(D.DET[G.T[q.i].k].n), n: T(X.n), t: q.foe ? foeText(X) : T(X.d), b: btn(L("Continue ▶", "Tiếp tục ▶"), "ok", "", "gold") });
}
function foeText(F) { return L("A foe appears in your place. ", "Một đối thủ xuất hiện tại chỗ bạn. ") + foeLine(F); }
function foeLine(F) {
  return "👊 " + F.f + " · 👟 " + F.r + " · " + L("hits for ", "gây ") + [F.dmg ? F.dmg + " ❤️" : "", F.fear ? F.fear + " 💙" : ""].filter(Boolean).join(" + ") + (F.hunt ? " · 👁️ " + L("comes after you", "đuổi theo bạn") : "") + (F.far ? " · 🎯 " + L("shoots at neighboring places", "bắn sang nơi kề bên") : "") + (F.acc ? " · 👉 " + F.acc * G.T.length + " 🔎" : "");
}

/* ---------- drawing ---------- */
function handCard(c, i, zone, q) {
  var X = D.CARDS[c.c], n = q ? E.icons(c.c, q.sk) : 0, on = q ? com.indexOf(c.u) > -1 : sel && sel.k === "card" && sel.v === c.u, ok = !busy && (q ? n : zone === "play" ? X.use && !E.can(G, i, "use", c.u) : !E.can(G, i, "play", c.u));
  if (!q && G.swap && !G.T[i].swapped) { on = com.indexOf(c.u) > -1; ok = true; }
  return '<button type="button" class="bk-c k-' + X.t + (on ? " on" : "") + (ok ? " ok" : "") + (q && !n ? " dim" : "") + (q && i !== q.i ? " mate" : "") + (c.used ? " used" : "") + '" data-a="card:' + c.u + '" data-u="' + c.u + '" data-z="' + (zone === "play" ? "s" : "h") + i + '" data-s="0" aria-label="' + esc(T(X.n) + ". " + T(X.d)) + '"><span class="bk-art">' + (X.im ? pic(X.im) : "<i>" + X.e + "</i>") + "</span>" +
    (zone === "hand" && X.c !== undefined ? '<em class="bk-cost">' + X.c + "</em>" : "") + (zone === "hand" ? '<span class="bk-ic">' + icons(c.c) + "</span>" : '<span class="bk-ic">' + (c.n !== undefined ? "×" + c.n : "") + (c.hp ? " ❤️" + c.hp : "") + (c.nv ? " 💙" + c.nv : "") + "</span>") + (q && i !== q.i ? '<span class="bk-from">' + pic(D.DET[G.T[i].k].im) + "</span>" : "") + "<b>" + T(X.n) + "</b></button>";
}
function foeCard(f) { var F = D.FOE[f.k]; return '<button type="button" class="bk-c k-foe' + (sel && sel.k === "foe" && sel.v === f.id ? " on" : "") + '" data-a="foe:' + f.id + '" aria-label="' + esc(T(F.n)) + '"><span class="bk-art">' + (F.im ? pic(F.im) : "<i>" + F.e + "</i>") + '</span><span class="bk-ic">❤️' + f.hp + (f.tired ? " 💫" : "") + "</span><b>" + T(F.n) + "</b></button>"; }
/* the chapter is in the campaign already and its result lies over a table that is not there any more */
function closed() { return timed() && (!X || !X.w); }
function render() {
  if (!G || closed()) return; var S = E.cs(G), A = E.act(G), P = S.plan[G.plan], d = G.T[me], last = G.act === S.acts.length - 1, g = E.goal(G), need = E.needs(G), way = A.or || A;
  var q = G.ask && G.ask.t === "test" ? G.ask : null, swap = G.swap && !d.swapped;
  K.mood(G, [{ sol: last, mine: true, near: false }, { sol: G.plan === S.plan.length - 1, mine: false, near: P.d - G.doom < 3 }]);
  K.redraw($("bkTable"), "beika" + (timed() ? era : "") + me, function () {
    if (!need && A.or) need = A.or.need * G.T.length;
    put($("bkGoals"), tabs() + '<button type="button" class="ar-menu" data-k="menu" aria-label="Menu">☰</button><div class="bk-act"><small>' + L("Goal ", "Mục tiêu ") + (G.act + 1) + "/" + S.acts.length + (need ? ' · <b data-n="all" data-c="' + E.clues(G, way.at) + '">🔎 ' + E.clues(G, way.at) + "/" + need + "</b>" : A.mates ? " · <b>🎭 " + G.caught.length + "/" + A.mates + "</b>" : "") + (A.msg ? " · <b>📻 " + Math.min(A.msg, G.msgs || 0) + "/" + A.msg + "</b>" : "") + "</small><b>" + T(A.n) + "</b><p>" + T(A.t) + "</p></div>" + (g ? "" : btn(A.mates ? L("Leave ▶", "Ra về ▶") : L("Go on ▶", "Tiếp tục ▶"), "advance", busy || G.ask || G.over ? "wait" : "", "gold bk-adv")) +
      '<div class="bk-plan"><small>' + L("Their plan ", "Kế hoạch ") + (G.plan + 1) + "/" + S.plan.length + "</small><b>" + T(P.n) + '</b><span class="bk-doom" role="img" aria-label="' + G.doom + "/" + P.d + '">' + Array.apply(null, { length: P.d }).map(function (x, n) { return '<i class="' + (n < G.doom ? "on" : "") + '">🪶</i>'; }).join("") + "</span></div>");
    put($("bkMap"), mapHtml(S));
    put($("bkMe"), G.T.map(function (t, i) {
      var X = D.DET[t.k]; return '<button type="button" class="bk-det' + (i === me ? " on" : "") + (t.out ? " out" : "") + '" data-a="me:' + i + '" data-hit="' + i + '" aria-pressed="' + (i === me) + '">' + face(X) + '<span class="bk-stats"><b>' + first(X.n) + '<span class="bk-left">' + (t.out ? "🏥" : [0, 1, 2].concat(t.left > 3 ? [3] : []).map(function (n) { return '<i class="' + (n < t.left ? "on" : "") + '"></i>'; }).join("")) + "</span></b>" + bar(t.hp, t.mhp, "hp") + bar(t.nv, t.mnv, "nv") + '<span class="bk-line"><span>🪙 ' + t.cash + '</span><span data-n="c' + i + '" data-c="' + t.clues + '">🔎 ' + t.clues + '</span></span><span class="bk-line sk">' + SKS.map(function (s) { return "<span>" + D.SK[s].e + E.skill(G, i, s) + "</span>"; }).join("") + "</span></span></button>";
    }).join(""));
    var held = E.held(G, me);
    put($("bkPlay"), held.map(foeCard).join("") + d.play.map(function (c) { return handCard(c, me, "play"); }).join("") || '<span class="bk-none">' + L("Cards you play stay here", "Lá bài bạn đánh ra nằm ở đây") + "</span>");
    var mates = q && q.i === me ? E.pool(G, q).filter(function (x) { return x.i !== me; }) : [];
    put($("bkHand"), d.hand.map(function (c) { return handCard(c, me, "hand", q && q.i === me ? q : null); }).join("") + mates.map(function (x) { return handCard(x.c, x.i, "hand", q); }).join(""));
    $("bkHand").style.setProperty("--n", Math.max(5, d.hand.length + mates.length)); $("bkTable").classList.toggle("asking", !!q || !!swap); $("bkStage").dataset.era = timed() ? era : ""; SY.set($("bkStage"), timed() ? ["past", "present", "future"][era] : G.omen ? D.OMEN[G.omen].sc : "night"); $("bkEdge").className = "bk-edge" + (!d.out && !G.over && d.hp < 3 ? " hp" : !d.out && !G.over && d.nv < 3 ? " nv" : "");
    info(q, swap); buttons(q, swap);
  });
}
/* the three times: which round they are in, what they wait for, and the paradox they share */
function tabs() {
  if (!timed()) return ""; var w = X.w;
  return '<div class="bk-eras" role="group" aria-label="' + L("Times", "Thời đại") + '">' + w.st.map(function (s, e) {
    var n = E.cs(s).acts.length; return '<button type="button" class="bk-era e' + e + '" data-a="era:' + e + '" aria-pressed="' + (e === era) + '"><i>' + TM.ERAS[e].ic + "</i><b>" + eraName(e) + "</b><small>" + (s.over ? (s.over.won ? "✅" : "❌") : "🎯" + (s.act + 1) + "/" + n + " ⏱️" + s.round + (TE.ahead(w, e) ? " ⏳" : "")) + "</small></button>";
  }).join("") + '<span class="bk-px" title="' + L("Paradox: at 3, time cracks", "Nghịch lý: đủ 3 thì thời gian rạn nứt") + '">' + [0, 1, 2].map(function (n) { return '<i class="' + (n < w.px ? "on" : "") + '">🌀</i>'; }).join("") + "</span></div>";
}
/* from one time to another: the hands of a clock run, and behind them the table changes */
function toEra(e) { busy = true; page(null); var sit = SIT; SY.clock({ era: e, back: e < era, title: eraName(e), sub: T(TM.ERAS[e].when) }, function () { if (sit !== SIT) return; busy = false; if (G && X && X.w) goEra(e); }); }
function goEra(e) { meOf[era] = me; era = e; G = X.w.st[e]; me = meOf[e]; if (G.T[me].out) me = E.alive(G)[0] || 0; sel = null; com = []; page(null); render(); ahead(); if (G.over) return; asks(); }
function mapHtml(S) {
  var ks = Object.keys(S.L), h = '<svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden="true">', seen = {}, at = G.T[me].at;
  ks.forEach(function (a) { S.L[a].to.forEach(function (b) { var id = [a, b].sort().join(); if (seen[id]) return; seen[id] = 1; var p = S.L[a], r = S.L[b]; h += '<path class="' + (a === at || b === at ? "on" : "") + '" d="M' + (p.x * 100 + 50) + " " + (p.y * 100 + 50) + "L" + (r.x * 100 + 50) + " " + (r.y * 100 + 50) + '"/>'; }); });
  return h + "</svg>" + ks.map(function (k) {
    var P = S.L[k], l = G.L[k], op = E.open(G, k), can = !busy && !G.ask && !E.can(G, me, "move", k), goal = (E.act(G).or || E.act(G)).at === k;
    /* plain boxes instead of nested buttons: a place is one button, and the people in it are buttons above it */
    return '<div class="bk-loc' + (k === at ? " here" : "") + (can ? " ok" : "") + (sel && sel.k === "loc" && sel.v === k ? " on" : "") + (op ? "" : " shut") + (l.seen ? "" : " new") + '" style="grid-area:' + (P.y + 1) + "/" + (P.x + 1) + '"><button type="button" class="bk-place" data-a="loc:' + k + '" aria-label="' + esc(T(P.n)) + '"><span class="bk-scene">' + (P.art ? '<img src="assets/clues/' + P.art + '.svg" alt="" draggable="false">' : '<i class="v' + (P.x + P.y * 3) + '"><u>' + P.e + "</u></i>") + "</span><b>" + (goal ? "🎯 " : "") + T(P.n) + '</b><span class="bk-tags"><i>🌫️' + E.mystery(G, k) + "</i>" + (op ? "<i" + (l.seen && !l.clues ? ' class="zero"' : "") + ">🔎" + (l.seen ? l.clues || "✓" : "?") + "</i>" : "<i>🔒</i>") + (P.vp ? '<i class="' + (l.seen && !l.clues ? "" : "zero") + '">⭐</i>' : "") + '</span></button><span class="bk-who">' +
      G.T.map(function (t, i) { return t.out || t.at !== k ? "" : '<button type="button" class="bk-pawn' + (i === me ? " me" : "") + '" data-a="me:' + i + '" data-u="d' + i + '" data-z="s' + k + '" data-s="0" aria-label="' + esc(T(D.DET[t.k].n)) + '">' + pic(D.DET[t.k].im) + "</button>"; }).join("") +
      E.foes(G, k).map(function (f) { var F = D.FOE[f.k]; return '<button type="button" class="bk-pawn foe' + (f.tired ? " tired" : "") + (f.on === me ? " held" : "") + (sel && sel.k === "foe" && sel.v === f.id ? " sel" : "") + '" data-a="foe:' + f.id + '" data-u="f' + f.id + '" data-z="s' + k + '" data-s="0" aria-label="' + esc(T(F.n)) + ", " + f.hp + '">' + (F.im ? pic(F.im) : "<i>" + F.e + "</i>") + "<em>" + f.hp + "</em></button>"; }).join("") + "</span></div>";
  }).join("");
}
/* where the chosen detective stands, as a picture: large windows have room for it (small ones hide it) */
function here(S, d) {
  var P = S.L[d.at], l = G.L[d.at], n = E.foes(G, d.at).length; return '<div class="bk-here"><span class="bk-scene">' + (P.art ? '<img src="assets/clues/' + P.art + '.svg" alt="" draggable="false">' : '<i class="v' + (P.x + P.y * 3) + '"><u>' + P.e + "</u></i>") + '</span><span class="bk-hero">' + pic(D.DET[d.k].im) + "</span><div><small>" + first(D.DET[d.k].n) + "</small><b>" + T(P.n) + "</b><p>🌫️ " + E.mystery(G, d.at) + " · 🔎 " + l.clues + (n ? " · ⚔️ " + n : "") + "</p></div></div>";
}
function box(X, t, d, tag) { return '<div class="bk-box">' + (X ? face(X, "mid") : "") + "<div><small>" + tag + "</small><b>" + t + "</b><p>" + d + "</p></div></div>"; }
function info(q, swap) {
  var h = "", d = G.T[me], S = E.cs(G), X, x;
  if (q) {
    var K1 = D.SK[q.sk], Z = q.why.k === "enc" ? D.TROUBLE[q.why.enc] : null, f = q.why.f && E.foe(G, q.why.f), n = E.total(G, q, com);
    h = box(Z || (f ? D.FOE[f.k] : null), Z ? T(Z.n) : q.why.k === "look" ? L("Search ", "Tìm kiếm ở ") + T(S.L[d.at].n) : (q.why.k === "fight" ? L("Fight ", "Đối đầu ") : L("Slip away from ", "Lẩn tránh ")) + T(D.FOE[f.k].n), Z ? T(Z.d) : L("Tap cards with a ", "Chạm lá bài có ") + K1.e + L(" to add them, then draw a twist.", " để thêm vào, rồi rút thẻ bất ngờ.") + (E.pool(G, q).some(function (x) { return x.i !== q.i; }) ? ' <span class="bk-good">🤝 ' + L("Your partner can add one card as well.", "Đồng đội cũng có thể góp một lá.") + "</span>" : ""), Z ? L("Trouble for ", "Rắc rối cho ") + first(D.DET[d.k].n) : L("Test", "Thử thách")) +
      '<div class="bk-sum"><span>' + K1.e + " " + T(K1.n) + " <b>" + n + '</b></span><span>' + L("against", "đấu với") + " <b>" + q.diff + '</b></span><strong class="' + (E.odds(G, q, com) >= 60 ? "good" : E.odds(G, q, com) < 35 ? "bad" : "") + '">' + E.odds(G, q, com) + "%</strong></div>";
  } else if (swap) h = box(D.DET[d.k], L("Your opening hand", "Bài khởi đầu"), L("Tap the cards you want to swap for new ones. You can do this once.", "Chạm những lá bạn muốn đổi lấy lá mới. Chỉ được đổi một lần."), first(D.DET[d.k].n));
  else if (sel && sel.k === "card" && (x = d.hand.concat(d.play).filter(function (c) { return c.u === sel.v; })[0])) { X = D.CARDS[x.c]; h = box(X, T(X.n), T(X.d) + (icons(x.c) ? '<br><span class="bk-dim">' + L("In a test: ", "Trong thử thách: ") + icons(x.c) + "</span>" : ""), kind(X) + (X.c !== undefined ? " · " + X.c + " 🪙" : "") + (X.fast ? " · " + L("free", "miễn phí") : "")); }
  else if (sel && sel.k === "foe" && (x = E.foe(G, sel.v))) { X = D.FOE[x.k]; h = box(X, T(X.n), foeLine(X), L("Foe", "Đối thủ") + " · ❤️ " + x.hp + "/" + x.max + (x.tired ? " · 💫 " + L("loses its next attack", "mất đòn kế tiếp") : "")); }
  else if (sel && sel.k === "loc") { X = S.L[sel.v]; x = G.L[sel.v]; h = box({ e: X.e || "📍" }, T(X.n), "🌫️ " + E.mystery(G, sel.v) + " · 🔎 " + (x.seen ? x.clues : X.c * G.T.length) + (X.vp ? " · ⭐ " + L("experience once all clues are found", "kinh nghiệm khi tìm hết manh mối") : "") + (X.go ? "<br>" + T(X.go.n) + ": " + T(X.go.d) : ""), L("Place", "Địa điểm")); }
  else {
    var l = G.log.slice(-4).reverse(), hold = E.held(G, me).filter(function (f) { return !f.tired; });
    var O = G.omen && D.OMEN[G.omen], A = G.aim && D.AIM[G.aim], p = A && A.p(G);
    h = here(S, d) + (O ? '<button type="button" class="bk-night" data-a="night"><span>' + O.e + " " + T(O.n) + "</span><span" + (p[0] >= p[1] ? ' class="on"' : "") + ">⭐ " + A.e + " " + p[0] + "/" + p[1] + "</span></button>" : "") + (feed.length ? '<div class="bk-feed">' + feed.map(function (n) { return "<p>" + esc(T([n.en, n.vi])) + "</p>"; }).join("") + "</div>" : "") + (hold.length && d.left > 0 && !G.over ? '<p class="bk-warn">⚠️ ' + hold.map(function (f) { return T(D.FOE[f.k].n); }).join(", ") + L(" will strike if you do anything except fight, slip away or accuse.", " sẽ đánh nếu bạn làm việc khác ngoài đối đầu, lẩn tránh hay tố cáo.") + "</p>" : "") + '<div class="bk-news"><small>' + L("Round ", "Vòng ") + G.round + "</small>" + l.map(function (e) { return '<p class="' + e.k + '">' + esc(LANG === "vi" ? e.vi : e.en) + "</p>"; }).join("") + "</div>";
  }
  put($("bkInfo"), h);
}
function buttons(q, swap) {
  var b = [], d = G.T[me], w = busy || G.over || G.ask ? "wait" : "", S = E.cs(G), x, W;
  function add(l, a, err, cls) { b.push(btn(l, a, busy ? "wait" : err, cls)); }
  if (G.over) { add(L("See the result", "Xem kết quả"), "result", "", "gold wide"); if (timed()) TE.live(X.w).forEach(function (e) { add(TM.ERAS[e].ic + " " + eraName(e) + " ▶", "era:" + e); }); }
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
      if (x && timed() && !era) [1, 2].forEach(function (e) { X.w.st[e].T.forEach(function (t, k) { if (TE.heir(X.w, e + ":" + k)) add("🏺 → " + TM.ERAS[e].ic + " " + first(D.DET[t.k].n), "capsule:" + x.u + ":" + e + "-" + k, w || TE.can(X, era, me, "capsule", x.u, e + ":" + k)); }); });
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
    if (timed() && era === 2) add("📻 " + L("Send a clue", "Gửi manh mối"), "send", w || TE.can(X, era, me, "send"), TE.can(X, era, me, "send") ? "ghost" : "gold");
    if (timed() && TE.ahead(X.w, era)) { x = TE.live(X.w).sort(function (p, q) { return X.w.st[p].round - X.w.st[q].round || p - q; })[0]; add(TM.ERAS[x].ic + " " + L("Go to: ", "Tới: ") + eraName(x) + " ▶", "era:" + x, "", (E.alive(G).some(function (i) { return G.T[i].left > 0; }) ? "ghost" : "gold") + " end"); }
    else { var W1 = E.threat(G), cost = (W1.hp ? " −" + W1.hp + " ❤️" : "") + (W1.nv ? " −" + W1.nv + " 💙" : "") + (W1.plan ? " 🪶!" : ""); add(L("End the round ▶", "Kết thúc vòng ▶") + (cost ? '<small class="bk-cost2">' + cost + "</small>" : ""), "end", w, (E.alive(G).some(function (i) { return G.T[i].left > 0; }) ? "ghost" : "gold") + " end"); }
  }
  put($("bkBtns"), b.join(""));
}

/* ---------- playing ---------- */
function nap(ms) { return new Promise(function (r) { setTimeout(r, FX.on() ? FX.dur(ms) : Math.min(ms, 350)); }); }
/* a twist leaves the bag: a strip of what is really in there runs past and stops at the one that counts. One moving layer, gone afterwards */
function tokHtml(t) { return '<span class="bk-tok t-' + (TOK[t] ? t : "n") + '">' + tokText(t) + "</span>"; }
async function showToken(t) {
  var e = document.createElement("div"), reel = FX.on(), l = [], n; e.className = "bk-draw " + (t.ok ? "ok" : "no"); e.setAttribute("role", "status");
  if (reel) for (n = 0; n < 7; n++) l.push(G.bag[Math.floor(Math.random() * G.bag.length)]); l.push(t.tok);
  e.innerHTML = '<span class="bk-reel"><span>' + l.map(tokHtml).join("") + "</span></span><b>" + (t.ok ? L("Passed!", "Thành công!") : L("Failed", "Thất bại")) + "</b><small>" + D.SK[t.sk].e + " " + t.sum + L(" against ", " đấu với ") + t.diff + "</small>";
  $("bkStage").appendChild(e); FX.sound("coin"); if (reel) e.querySelector(".bk-reel>span").animate([{ transform: "none" }, { transform: "translateY(-" + 100 * (1 - 1 / l.length) + "%)" }], { duration: FX.dur(620), easing: "cubic-bezier(.12,.7,.2,1)", fill: "forwards" });
  /* a tap anywhere goes on at once */
  var skip, tap = new Promise(function (r) { skip = r; }); document.addEventListener("pointerdown", skip, { once: true });
  await Promise.race([nap(reel ? 650 : 350), tap]); e.classList.add("open"); FX.sound(t.ok ? "won" : "lost");
  if (reel && e.isConnected) { var at = FX.rectOf(e.querySelector(".bk-reel")); if (t.tok === "star") { FX.burst(at, "ko"); FX.burst(at); } else if (t.ok) FX.burst(at); if (t.tok === "x") FX.shake($("bkTable")); if (t.tok === "crow") SY.feathers(5); }
  await Promise.race([nap(850), tap]); document.removeEventListener("pointerdown", skip); e.remove();
}
/* a ribbon at the start of every round; it never holds up the game */
function ribbon() {
  if (!FX.on()) return; var o = $("bkStage").querySelector(".bk-round"), e = document.createElement("div"); if (o) o.remove(); e.className = "bk-round"; e.setAttribute("aria-hidden", "true"); e.innerHTML = "<b>" + L("Round ", "Vòng ") + G.round + "</b>"; $("bkStage").appendChild(e);
  e.animate([{ transform: "translateX(-60%)", opacity: 0 }, { transform: "none", opacity: 1, offset: .25 }, { transform: "none", opacity: 1, offset: .7 }, { transform: "translateX(60%)", opacity: 0 }], { duration: FX.dur(1100), easing: "ease-in-out" }).onfinish = function () { e.remove(); };
}
async function after() {
  if (timed()) { X.w.st.forEach(function (s) { if (s !== G) s.fx = []; }); feed = X.w.news.splice(0); }
  var list = G.fx.splice(0), tk = list.filter(function (x) { return x.t === "token"; }); sel = null; com = []; if (G.over && !timed()) book(); keep();
  busy = true; buttons(null, false); var sit = SIT; for (var n = 0; n < tk.length; n++) { await showToken(tk[n]); if (sit !== SIT) return; } busy = false; if (!G) return;
  if (G.ask && G.ask.i !== undefined && !G.T[G.ask.i].out) me = G.ask.i; if (G.T[me].out && !G.over) me = E.alive(G)[0];
  render(); if (!K.on()) return;
  if (feed.length) { var big = feed.filter(function (n) { return n.t === "paradox"; })[0]; if (big) { FX.sound("rift"); FX.rift(L("Paradox!", "Nghịch lý!"), L("Time cracks in all three ages", "Thời gian rạn nứt ở cả ba thời đại")); } else { FX.sound("shine"); flash(T([feed[0].en, feed[0].vi])); } }
  story(list);
  var delay = 0, el = function (i) { return $("bkMe").querySelector('[data-hit="' + i + '"]'); };
  list.forEach(function (x) {
    var t = x.t === "hurt" ? "−" + x.n + " ❤️" : x.t === "fear" ? "−" + x.n + " 💙" : x.t === "heal" ? "+" + x.n : x.t === "cash" ? "+" + x.n + " 🪙" : x.t === "weak" ? "⚠️ " + T(D.CARDS[x.c].n) : x.t === "own" ? "✨" : x.t === "help" ? "🤝" : "", o = x.f ? $("bkMap").querySelector('[data-u="f' + x.f + '"]') : x.i !== undefined ? el(x.i) : null;
    if (x.t === "hit") t = "−" + x.n; if (x.t === "dodge") t = "💫"; if (!t || !o) return;
    setTimeout(function () { if (!o.isConnected) return; FX.floatText(FX.rectOf(o), t, x.t === "heal" || x.t === "cash" || x.t === "own" || x.t === "help" ? "good" : "bad"); if (x.t === "hurt" || x.t === "fear" || x.t === "hit") FX.shake(o); }, delay); delay += 130;
  });
  if (list.some(function (x) { return x.t === "hurt" || x.t === "fear"; })) FX.sound("clash"); else if (list.some(function (x) { return x.t === "clue"; })) FX.sound("evidence"); else if (list.some(function (x) { return x.t === "play"; })) FX.sound("play");
  list.forEach(function (x) { if (x.t === "accuse") FX.banner(L("“The culprit is you!”", "“Thủ phạm chính là ngươi!”"), T(D.FOE[x.k].n), "win"); });
  if (G.over) result(true); else asks();
}
function turnOver(e) { if (e) e.animate([{ transform: "perspective(600px) rotateX(-90deg)", opacity: .2 }, { transform: "perspective(600px) rotateX(14deg)", opacity: 1, offset: .7 }, { transform: "none" }], { duration: FX.dur(560), easing: "ease-out" }); }
/* what the story does to the table: new places turn over, clues fly to the goal, feathers fall on the plan, and foes come out of the dark */
function story(list) {
  if (!FX.on()) return; var map = $("bkMap"), tile = function (k) { var b = map.querySelector('[data-a="loc:' + k + '"]'); return b && b.parentNode; }, goal = $("bkGoals").querySelector(".bk-act"), n = 0, foe = 0;
  list.forEach(function (x) {
    var e = x.f ? map.querySelector('[data-u="f' + x.f + '"]') : null, o;
    if (x.t === "seen") SY.reveal(tile(x.at)); if (x.t === "round" && !G.over) ribbon();
    if (x.t === "clue" && !G.L[x.at].clues) { var P = tile(x.at); setTimeout(function () { if (P && P.isConnected) { FX.burst(FX.rectOf(P)); FX.floatText(FX.rectOf(P), "✓ " + L("All found", "Tìm hết"), "good"); } }, FX.dur(420)); } if (x.t === "clue") FX.orbs(FX.rectOf(tile(x.at)), FX.rectOf(goal), x.n); if (x.t === "doom" && x.n > 0) n += x.n;
    if (x.t === "foe" && e) e.animate([{ transform: "translateY(-46px) scale(2.3)", opacity: 0 }, { transform: "none", opacity: 1, offset: .7 }, { transform: "scale(1.14)" }, { transform: "none" }], { duration: FX.dur(620), delay: FX.dur(160 * foe++), easing: "ease-in", fill: "backwards" });
    if (x.t === "strike" && e && (o = map.querySelector('[data-u="d' + x.i + '"]'))) { var a = FX.rectOf(e), b = FX.rectOf(o); if (a && b) e.animate([{ transform: "none" }, { transform: "translate(" + (a.x - b.x) * .25 + "px,0) scale(1.1)", offset: .25 }, { transform: "translate(" + (b.x - a.x) * .8 + "px," + (b.y - a.y) * .8 + "px) scale(1.2)", offset: .5 }, { transform: "none" }], { duration: FX.dur(560), easing: "ease-in-out" }); }
    if (x.t === "act" || x.t === "plan") turnOver($("bkGoals").querySelector(x.t === "act" ? ".bk-act" : ".bk-plan")); if (x.t === "act") { FX.burst(FX.rectOf(goal)); FX.sound("shine"); } if (x.t === "plan") { n = 0; SY.feathers(14); FX.sound("swoosh"); }
  });
  if (n) SY.feathers(n, $("bkGoals").querySelector(".bk-doom"));
}
function doMove(a, x, y) { if (busy) return; var e = timed() ? TE.move(X, era, me, a, x, y) : E.move(G, me, a, x, y); if (e) { flash(errText(e)); return; } after(); }
function reply(o) { if (busy || !G.ask) return; page(null); if (timed()) TE.answer(X, era, o); else E.answer(G, o); after(); }
/* the case is written into the campaign once and before anything is shown, so leaving or closing the page now can't lose it */
function book() { if (done === G) return; E.finish(C, G); done = G; }
function result(now) {
  if (timed()) { timeResult(now); return; }
  if (done !== G) { book(); keep(); } if (now) FX.sound(G.over.won ? "win" : "lose");
  var S = E.cs(G), o = G.over, end = C.cs >= D.CASES.length, fin = end ? E.ending(C) : null; if (fin) foundEnd(fin.id);
  var why = o.why === "out" ? L("No detective could go on.", "Không còn thám tử nào có thể tiếp tục.") : o.why === "time" && !o.won ? L("The plan was completed.", "Kế hoạch đã hoàn tất.") : "";
  setTimeout(function () { if (G !== done || !K.on()) return; sheet({ stamp: o.won ? [L("Solved", "Đã phá"), "good"] : [L("Lost", "Để mất"), "bad"], pic: '<span class="bk-face em huge">' + (o.won ? "🏆" : "🌫️") + "</span>", top: T(S.n), n: o.won ? L("Case solved!", "Phá được vụ án!") : L("The case slips away", "Vụ án tuột khỏi tay"), t: (why ? why + " " : "") + T(o.won ? S.win : S.safe && G.act > 1 ? S.safe : S.lose), more: '<p class="bk-xp">+' + o.xp + " ⭐ " + L("experience for everyone", "kinh nghiệm cho mỗi người") + (G.aim ? "<br>" + (o.aim ? "✅ " : "▫️ ") + T(D.AIM[G.aim].n) + (o.aim ? " +1 ⭐" : "") : "") + "</p>" + (end ? '<div class="bk-fin"><small>' + fin.ic + " " + mood(fin.mood) + "</small><b>" + T(fin.n) + "</b><p>" + T(fin.t) + "</p></div>" : ""), b: btn(end ? L("Finish the campaign", "Kết thúc chiến dịch") : L("Prepare for the next case ▶", "Chuẩn bị cho vụ sau ▶"), "leave", "", "gold") + btn(L("Look at the table", "Xem bàn chơi"), "shut") }); AGAIN = result; }, now && FX.on() ? FX.dur(700) : 0);
}
/* one time is finished; when all three are, the chapter goes into the campaign */
function timeResult(now) {
  var S = E.cs(G), o = G.over, l = TE.live(X.w), show = G; if (now) FX.sound(o.won ? "win" : "lose");
  setTimeout(function () {
    if (G !== show || !X.w || !K.on()) return;
    sheet({ stamp: o.won ? [L("Solved", "Đã phá"), "good"] : [L("Lost", "Để mất"), "bad"], pic: '<span class="bk-face em huge">' + (o.won ? "🏆" : "🌫️") + "</span>", top: TM.ERAS[era].ic + " " + eraName(era) + " · " + T(S.n), n: o.won ? L("This time is solved!", "Thời đại này đã xong!") : L("This time slips away", "Thời đại này tuột khỏi tay"), t: T(o.won ? S.win : S.lose), more: l.length ? '<p class="bk-xp">' + L("The others go on: ", "Các nhóm khác vẫn tiếp tục: ") + l.map(function (e) { return TM.ERAS[e].ic + " " + eraName(e); }).join(", ") + "</p>" : "",
      b: (l.length ? btn(TM.ERAS[l[0]].ic + " " + L("Go to: ", "Tới: ") + eraName(l[0]) + " ▶", "era:" + l[0], "", "gold") : btn(L("The end of the hour ▶", "Kết thúc chương ▶"), "chapter", "", "gold")) + btn(L("Look at the table", "Xem bàn chơi"), "shut") }); AGAIN = result;
  }, now && FX.on() ? FX.dur(700) : 0);
}
function chapter() {
  var S = TM.CHAPTERS[X.ch], had = X.facts.length; if (!TE.finish(X)) return; shopper = 0; keep(); var r = X.res[X.ch - 1], fresh = X.facts.slice(had);
  chapterPage(S, r, fresh);
}
function chapterPage(S, r, fresh) {
  sheet({ pic: '<span class="bk-face em huge">' + S.ic + "</span>", top: L("Chapter ", "Chương ") + X.ch, n: T(S.n), t: r.won.map(function (w, e) { return TM.ERAS[e].ic + " " + eraName(e) + " " + (w ? "✅" : "❌") + " +" + r.xp[e] + "⭐"; }).join("<br>"),
    more: X.ch >= TM.CHAPTERS.length ? "<p>" + L("Now it is time to say a name.", "Đã đến lúc nói ra một cái tên.") + "</p>" : fresh.length ? '<div class="bk-fin"><small>📓 ' + L("New in the notebook", "Mới trong sổ tay") + "</small>" + fresh.map(function (f) { return "<p>" + TM.ERAS[f.e].ic + " " + (f.clear !== undefined ? L("It was not ", "Không phải là ") + T(TM.SUSPECTS[f.clear].n) : L("The culprit: ", "Thủ phạm: ") + TM.TRAITS[f.trait].e + " " + T(TM.TRAITS[f.trait].v[f.v])) + "</p>"; }).join("") + "</div>" : "",
    b: btn(X.ch >= TM.CHAPTERS.length ? L("Name the culprit ▶", "Gọi tên thủ phạm ▶") : L("Prepare for the next chapter ▶", "Chuẩn bị cho chương sau ▶"), "leave", "", "gold") });
  AGAIN = function () { chapterPage(S, r, fresh); };
}
function hint() {
  var a = timed() ? TE.advice(X, era) : E.advice(G); if (a && a[1] === "other") { flash("💡 " + errText("ahead")); return; } if (!a) return; var n = first(D.DET[G.T[a[0]].k].n) + ": ", S = E.cs(G), c = G.T[a[0]], card = function (u) { var x = c.hand.concat(c.play).filter(function (y) { return y.u === u; })[0]; return x ? T(D.CARDS[x.c].n) : ""; }, f = function (id) { var x = E.foe(G, id); return x ? T(D.FOE[x.k].n) : ""; };
  me = a[0]; sel = a[1] === "play" || a[1] === "use" || (a[1] === "quick" && a[2]) ? { k: "card", v: a[2] } : a[1] === "fight" || a[1] === "evade" || a[1] === "accuse" ? { k: "foe", v: a[2] } : a[1] === "move" ? { k: "loc", v: a[2] } : null; render();
  flash("💡 " + (a[1] === "end" ? L("Nothing better to do: end the round.", "Không còn gì tốt hơn: hãy kết thúc vòng.") : n + ({ send: L("send a clue to the present", "gửi một manh mối về hiện tại"), advance: L("the goal is reached, go on!", "đã đạt mục tiêu, tiếp tục thôi!"), look: L("search here", "tìm kiếm tại đây"), draw: L("draw a card", "rút một lá"), cash: L("gain 1 🪙", "nhận 1 🪙"), place: S.L[c.at].go ? T(S.L[c.at].go.n) : "", quick: a[2] ? L("discard ", "bỏ ") + card(a[2]) + L(" for one more action", " để thêm một hành động") : L("use the special ability", "dùng khả năng riêng") }[a[1]] || (a[1] === "move" ? L("go to ", "tới ") + T(S.L[a[2]].n) : a[1] === "play" ? L("play ", "đánh ") + card(a[2]) : a[1] === "use" ? L("use ", "dùng ") + card(a[2]) : a[1] === "fight" ? L("fight ", "đối đầu ") + f(a[2]) : a[1] === "evade" ? L("slip away from ", "lẩn tránh ") + f(a[2]) : L("accuse ", "tố cáo ") + f(a[2])))));
}
$("bkStage").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || !G || b.closest(".ar-sheet")) return; if (b.getAttribute("aria-disabled") === "true") { if (b.title) flash(b.title); return; }
  if (closed() && b.dataset.a !== "leave") return;
  var p = b.dataset.a.split(":"), a = p[0], v = p[1], num = function (x) { return x === undefined ? x : /^\d+$/.test(x) ? +x : x; };
  if (a === "intro") { if (+v < E.cs(G).pages.length) intro(+v); else if (+v === E.cs(G).pages.length && G.omen) tonight(); else { page(null); render(); } return; }
  if (a === "chapter") { chapter(); return; } if (a === "era") { if (busy || (G.ask && G.ask.t === "test") || +v === era) { if (+v === era && G.over) page(null); return; } toEra(+v); return; }
  if (a === "leave") { K.leave(); $("bkSetup").scrollIntoView({ block: "start" }); return; } if (a === "shut") { page(null); return; } if (a === "result") { result(); return; }
  if (busy) return; if (a === "night") { K.sheet('<b class="ar-h">' + L("Tonight", "Đêm nay") + "</b>" + nightHtml()); return; }
  var q = G.ask && G.ask.t === "test" ? G.ask : null, swap = G.swap && !G.T[me].swapped;
  if (a === "ok") reply({}); else if (a === "again") reply({ yes: +v }); else if (a === "pick") reply({ n: +v }); else if (a === "draw") reply({ us: com.slice() });
  else if (a === "back") { E.answer(G, { back: 1 }); com = []; keep(); render(); } else if (a === "best") { com = E.commit(G, q); render(); if (!com.length) flash(L("Your cards don't help much here.", "Bài của bạn không giúp nhiều lúc này.")); } else if (a === "bag") K.sheet('<b class="ar-h">' + L("The twist bag", "Túi bất ngờ") + "</b>" + bagHtml());
  else if (a === "card") { if (q || swap) { var mine = q && E.pool(G, q), its = q && mine.filter(function (x) { return x.c.u === v; })[0]; if (q && !its) { flash(L("This card has no matching icon.", "Lá này không có biểu tượng phù hợp.")); return; } var n = com.indexOf(v); if (n > -1) com.splice(n, 1); else { if (its && its.i !== q.i) com = com.filter(function (u) { return !mine.some(function (x) { return x.c.u === u && x.i === its.i; }); }); com.push(v); } } else if (busy) return; else sel = sel && sel.k === "card" && sel.v === v ? null : { k: "card", v: v }; render(); }
  else if (a === "me") { if (q && +v !== me) return; if (G.T[+v].out) { flash(errText("out")); return; } me = +v; sel = null; com = []; render(); }
  else if (q) return;
  else if (a === "swap") { E.swap(G, me, com); com = []; sel = null; var next = G.T.map(function (t, i) { return i; }).filter(function (i) { return !G.T[i].swapped; })[0]; if (next === undefined) { G.swap = 0; me = 0; } else me = next; keep(); render(); }
  else if (a === "loc") { if (swap) return; if (sel && sel.k === "loc" && sel.v === v && !E.can(G, me, "move", v)) doMove("move", v); else { sel = v === G.T[me].at && !(sel && sel.v === v) ? { k: "loc", v: v } : sel && sel.v === v ? null : { k: "loc", v: v }; render(); } }
  else if (a === "foe") { if (swap) return; sel = sel && sel.k === "foe" && sel.v === +v ? null : { k: "foe", v: +v }; render(); }
  else if (a === "clear") { sel = null; render(); } else if (a === "hint") hint(); else if (a === "card1") doMove("draw");
  else if (a === "capsule") doMove("capsule", v, p[2].replace("-", ":")); else if (["look", "cash", "place", "end", "advance", "send"].indexOf(a) > -1) doMove(a); else if (a === "quick") doMove("quick", v); else if (a === "play" || a === "use") doMove(a, v, num(p[2])); else if (["fight", "evade", "accuse"].indexOf(a) > -1) doMove(a, +v); else if (a === "move") doMove(a, v);
});
/* Escape closes one thing at a time: first the menu (arena-kit.js), then a page that may be closed, then the choice */
document.addEventListener("keydown", function (e) {
  if (e.key !== "Escape" || !G || !K.on() || $("bkStage").querySelector(".ar-sheet")) return;
  if (!$("bkPage").hidden) { if ($("bkPage").querySelector('[data-a="shut"]')) page(null); } else if (sel) { sel = null; render(); }
}, true);
document.addEventListener("conan-lang", function (e) { if (e.detail && e.detail.lang) LANG = e.detail.lang; menu(); if (G && K.on()) { var again = AGAIN; render(); if (!$("bkPage").hidden) { if (again) again(); else if (G.ask) asks(); } } });
menu();
/* for checking from the browser console */
window.BK = { E: E, game: function () { return G; }, camp: function () { return C; }, TE: TE, time: function () { return X; }, era: function () { return era; }, busy: function () { return busy; } };
})();
