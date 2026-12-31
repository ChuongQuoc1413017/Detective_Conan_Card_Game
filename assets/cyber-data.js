/* Cyber Sleuth: the rules, without any page (tests/cyber.js runs them in Node). A detective game at a computer, about real online safety.
   What a case may contain is described at the top of assets/cyber-cases.js. Everything in it is invented: addresses end in .example and
   the numbers of machines come from the ranges kept for examples, so nothing here can ever lead to a real person or site. */
(function () {
"use strict";
var CASES = [], PTS = { q: 15, weak: 9, shield: 5, law: 10, care: 15, slip: 2, hint: 3, again: 5 };

/* ---------- small helpers ---------- */
/* without capitals and accents, so that "Lừa đảo" and "lua dao" find the same pages */
function fold(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/[“”„]/g, '"').replace(/\s+/g, " ").trim(); }
/* [[key|words]] marks words that can be kept as evidence */
var MARK = /\[\[([a-zA-Z0-9]+)\|([^\]]+)\]\]/g;
function plain(s) { return String(s).replace(MARK, "$2").replace(/<[^>]*>/g, " "); }
function keysIn(s) { var r = [], m; MARK.lastIndex = 0; while ((m = MARK.exec(s))) r.push(m[1]); return r; }
/* only what we wrote ourselves: a plain o[k] would also find "constructor" and the other built-in names, if somebody types them */
function own(o, k) { return o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined; }
function of(id) { return CASES.filter(function (c) { return c.id === id; })[0]; }
function seeded(s) { var h = 7; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 2147483647; return function (n) { h = (h * 48271) % 2147483647; return h % n; }; }
/* the first answer in the script is the right one; on the page they are mixed, always in the same way */
function order(key, n) { var r = seeded(key), a = [], i; for (i = 0; i < n; i++) a.push(i); for (i = n - 1; i > 0; i--) { var j = r(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

/* ---------- the search engine: words, "exact words", site:, filetype: and -word ---------- */
function query(text) {
  var q = { words: [], exact: [], site: [], type: [], not: [] };
  fold(text).replace(/(-?)(site:|filetype:)?(?:"([^"]*)"?|(\S+))/g, function (x, no, op, ph, w) {
    var v = (ph !== undefined ? ph : w || "").trim(); if (!v) return "";
    if (no) q.not.push(v); else if (op === "site:") q.site.push(v.replace(/^https?:\/\//, "")); else if (op) q.type.push(v.replace(/^\./, "")); else if (ph !== undefined) q.exact.push(v);
    else if (v.length > 1) q.words.push(v); return "";
  });
  q.sharp = !!(q.exact.length || q.site.length || q.type.length); return q;
}
function hay(p) { return p._h || (p._h = fold([p.u, p.t[0], p.t[1], plain(p.b[0]), plain(p.b[1]), p.tags || ""].join(" "))); }
/* answers {hits: pages, best first; deep: how many good pages are buried because the question was too loose} */
function search(C, text) {
  var q = query(text), hits = [], deep = 0, any = q.words.length || q.sharp; if (!any) return { hits: [], deep: 0, empty: true };
  C.pages.concat(COMMON).forEach(function (p, i) {
    var h = hay(p), n = q.words.filter(function (w) { return h.indexOf(w) > -1; }).length;
    if (q.words.length && n < Math.ceil(q.words.length / 2)) return;
    if (q.exact.some(function (x) { return h.indexOf(x) < 0; }) || q.site.some(function (x) { return fold(p.u).split("/")[0].indexOf(x) < 0; }) || q.type.some(function (x) { return (p.type || "html") !== x; }) || q.not.some(function (x) { return h.indexOf(x) > -1; })) return;
    if (p.deep && !q.sharp) { deep++; return; }
    var tt = fold(p.t.join(" ")); hits.push({ p: p, s: n * 2 + q.words.filter(function (w) { return tt.indexOf(w) > -1; }).length - i / 1000 });
  });
  return { hits: hits.sort(function (a, b) { return b.s - a.s; }).map(function (x) { return x.p; }), deep: deep };
}

/* ---------- who owns an address: the last two parts of the name count, whatever stands in front of them ---------- */
function registered(text) {
  var t = fold(text).replace(/^[a-z]+:\/\//, "").replace(/[/?#].*$/, "").replace(/^.*@/, "").replace(/:\d+$/, ""); if (/^\d+(\.\d+){3}$/.test(t)) return t;
  return t.split(".").filter(Boolean).slice(-2).join(".");
}
function whois(C, text) { var d = registered(text); return { name: d, cut: d !== fold(text).replace(/^[a-z]+:\/\//, ""), hit: own(C.dom, d) || null }; }
function people(C, text) { var h = fold(text).replace(/^@/, ""); return { name: h, hits: own(C.people, h) || [] }; }

/* ---------- the decoder ---------- */
function decode(kind, text) {
  text = String(text).trim();
  if (kind === "url") { try { return decodeURIComponent(text.replace(/\+/g, " ")); } catch (e) { return null; } }
  if (kind === "rot") return text.replace(/[a-z]/gi, function (c) { var b = c <= "Z" ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + 13) % 26 + b); });
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(text) || text.length % 4) return null;
  try { var s = typeof atob === "function" ? atob(text) : Buffer.from(text, "base64").toString("binary"); return /^[\x20-\x7e\n]*$/.test(s) ? s : null; } catch (e) { return null; }
}

/* ---------- the password lab: a rough count of the guesses, for a thief who has stolen the scrambled list and can try ten billion a second ---------- */
var COMMON_PW = ["password", "123456", "qwerty", "iloveyou", "admin", "letmein", "welcome", "conan", "sakura", "dragon", "111111", "abc123", "matkhau", "anhyeuem"];
function password(C, text) {
  var p = String(text), low = p.toLowerCase(), pool = 0, words, why = [], log;
  if (/[a-z]/.test(p)) pool += 26; if (/[A-Z]/.test(p)) pool += 26; if (/\d/.test(p)) pool += 10; if (/[^a-zA-Z0-9]/.test(p)) pool += 33;
  log = p.length * Math.log10(pool || 1); words = p.split(/[^a-zA-Z]+/).filter(function (w) { return w.length > 2; });
  var known = COMMON_PW.some(function (w) { return low.indexOf(w) > -1 && low.length < w.length + 7; }), leak = own(C && C.pass, low);
  if (known) { log = Math.min(log, 5); why.push("known"); }
  /* a word with a few digits or signs behind it is in every cracking program */
  if (/^[a-z]+[^a-z]{0,5}$/i.test(p) && words.length === 1 && p.length < 16) { log = Math.min(log, 8); why.push("word"); }
  /* whole words count as words, not letters: about 8,000 to choose from */
  if (words.length > 1 && words.every(function (w) { return w.length < 12; })) log = Math.min(log, words.length * 3.9 + 1.5);
  if (/^(.)\1+$/.test(p)) { log = 2; why.push("same"); }
  if (p.length < 12) why.push("short"); if (leak) { log = 0; why.push("leak"); }
  return { len: p.length, log: log, sec: Math.pow(10, log) / 2 / 1e10, why: why, fact: leak || null, grade: leak || known ? 0 : log < 11 ? 0 : log < 15 ? 1 : log < 19 ? 2 : 3 };
}

/* ---------- one investigation ---------- */
/* mate: the partner at the desk; used: the skill has been spent; bait: what the message to YOU did (true: seen through); sent: reports so far */
function start(id, mate) { return { id: id, mate: own(MATES, mate) ? mate : "conan", got: [], links: [], bad: [], miss: 0, hints: [], line: null, bait: null, used: false, pardon: 0, free: 0, sent: 0, sus: {}, open: {} }; }
/* the four partners. Each skill works once in a case */
var MATES = {
  conan: { im: "CT-D01/D01002", n: ["Conan", "Conan"], s: ["Flash of insight", "Tia chớp suy luận"], d: ["Shows two pieces that belong together, if you hold a pair.", "Chỉ ra hai bằng chứng khớp nhau, nếu bạn đang có một cặp."], say: ["These two… of course!", "Hai thứ này… đúng rồi!"] },
  ai: { im: "CT-D01/D01012", n: ["Haibara", "Haibara"], s: ["Cold analysis", "Phân tích lạnh lùng"], d: ["Points at a strange line or a detail that you have missed.", "Chỉ vào một dòng bất thường hoặc chi tiết bạn bỏ sót."], say: ["You overlooked this.", "Cậu bỏ sót chỗ này."] },
  agasa: { im: "CT-D01/D01008", n: ["Agasa", "Agasa"], s: ["Careful gloves", "Găng tay cẩn thận"], d: ["Two mistakes, past or future, cost nothing.", "Hai lỗi, đã hoặc sẽ mắc, không bị trừ điểm."], say: ["My newest invention!", "Phát minh mới nhất của bác!"] },
  boys: { im: "CT-D01/D01010", n: ["Mitsuhiko", "Mitsuhiko"], s: ["Detective Boys, search!", "Đội thám tử nhí, tìm!"], d: ["Brings one more hint free of charge.", "Mang về thêm một gợi ý miễn phí."], say: ["We found something!", "Tụi mình tìm thấy rồi!"] }
};
/* the skill of the partner. null: nothing to do at the moment, and nothing is used up */
function help(G) {
  var C = of(G.id), r = null, no = function (k) { return G.got.indexOf(k) < 0; }; if (G.used) return null;
  if (G.mate === "conan") { var l = C.links.filter(function (l) { return !no(l.a) && !no(l.b) && no(l.gives); })[0]; if (l) r = { pair: [l.a, l.b] }; }
  else if (G.mate === "ai") {
    (C.sheets || []).forEach(function (s) { s.rows.forEach(function (x, i) { if (!r && x.k && no(x.k)) r = { app: s.app, item: s.id, row: s.id + "/" + i, k: x.k }; }); });
    (C.photos || []).forEach(function (p) { if (!p.need || !no(p.need)) p.spots.forEach(function (x, i) { if (!r && x.k && no(x.k)) r = { app: "photo", item: p.id, spot: i, k: x.k }; }); });
  } else if (G.mate === "agasa") { G.pardon = 2; r = { pardon: 2 }; } else if (C.path.some(function (h) { return no(h[0]); })) { G.free = 1; r = { hint: hint(G) }; }
  if (r) G.used = true; return r;
}
/* somebody writes to the player when a third of the evidence is there; wrong answers cost a little care */
function due(G) { return G.bait === null && G.got.length >= 6; }
function bait(G, n) { if (G.bait !== null) return null; G.bait = !!of(G.id).bait.o[n][1]; if (!G.bait) slip(G, "bait"); return G.bait; }
/* the surnames of the four suspects, as they stand in the texts */
function names(C) { return C._n || (C._n = C.q[C.who].o.map(function (o) { return o[0].split(",")[0].trim().split(" ").pop(); }).filter(function (x) { return x.length > 3 && x[0] !== x[0].toLowerCase(); })); }
/* a pair that makes sense but proves nothing new. Two things about the same person always make sense */
function near(C, a, b) {
  var F = C.facts, say = function (k) { return F[k][1][0] + " " + F[k][2][0]; }; if (own(F, a) && own(F, b) && names(C).some(function (n) { return say(a).indexOf(n) > -1 && say(b).indexOf(n) > -1; })) return true;
  if ((C.near || "").split(" ").some(function (p) { return p === a + "+" + b || p === b + "+" + a; })) return true;
  var set = {}; C.links.forEach(function (l) { var s = set[l.gives] = set[l.gives] || {}; s[l.a] = s[l.b] = s[l.gives] = 1; }); return Object.keys(set).some(function (g) { return set[g][a] && set[g][b]; });
}
function pin(G, k) { if (!own(of(G.id).facts, k) || G.got.indexOf(k) > -1) return false; G.got.push(k); return true; }
/* a normal line reported as suspicious: costs a little care, once */
function slip(G, key) { if (G.bad.indexOf(key) > -1) return false; G.bad.push(key); G.miss++; return true; }
function link(G, a, b) {
  if (a === b || G.got.indexOf(a) < 0 || G.got.indexOf(b) < 0) return null;
  var l = of(G.id).links.filter(function (l) { return (l.a === a && l.b === b) || (l.a === b && l.b === a); })[0];
  if (l) { if (G.got.indexOf(l.gives) > -1) return "again"; pin(G, l.gives); G.links.push([a, b, l.gives]); return l.gives; }
  if (near(of(G.id), a, b)) return "near";
  return slip(G, [a, b].sort().join("+")) ? -1 : "again";
}
/* the next thing that is still missing on the way to the solution; the same hint is never paid for twice, and the first is free */
function hint(G) {
  var C = of(G.id), h = C.path.filter(function (h) { return G.got.indexOf(h[0]) < 0; })[0]; if (!h) return null;
  if (G.hints.indexOf(h[0]) < 0) G.hints.push(h[0]); return { k: h[0], t: h[1], paid: cost(G) };
}
function cost(G) { return Math.max(0, G.hints.length - 1 - (G.free || 0)) * PTS.hint; }
/* ans: the chosen option of each question; proof: the evidence laid down for each; shield: the three chosen protections */
function finish(G, ans, proof, shield) {
  var C = of(G.id), s = { q: [], shield: 0, law: G.line === false ? 0 : PTS.law, care: Math.max(0, PTS.care - Math.max(0, G.miss - (G.pardon || 0)) * PTS.slip), hints: cost(G), again: (G.sent || 0) * PTS.again }, sum = 0;
  C.q.forEach(function (q, i) { var ok = ans[i] === 0, fit = ok && G.got.indexOf(proof[i]) > -1 && q.why.indexOf(proof[i]) > -1; s.q.push(ok ? fit ? 2 : 1 : 0); sum += ok ? fit ? PTS.q : PTS.weak : 0; });
  shield.slice(0, 3).filter(function (x, i, a) { return a.indexOf(x) === i; }).forEach(function (n) { if (C.shield[n] && C.shield[n].ok) s.shield += PTS.shield; });
  s.total = Math.max(0, Math.min(100, sum + s.shield + s.law + s.care - s.hints - s.again)); s.solved = ans[C.who] === 0; s.all = s.q.every(Boolean); return s;
}
var RANKS = [[100, ["Perfect trace", "Dấu vết hoàn hảo"]], [85, ["Senior analyst", "Chuyên viên cao cấp"]], [65, ["Analyst", "Chuyên viên"]], [40, ["Trainee", "Học việc"]], [0, ["Signal lost", "Mất tín hiệu"]]];
function rank(n) { return RANKS.filter(function (r) { return n >= r[0]; })[0][1]; }

/* everything a player can look at: [where it is, text or key]. Used by the tests: each piece of evidence must really be somewhere */
function places(C) {
  var r = [], add = function (w, t) { (Array.isArray(t) ? t : [t]).forEach(function (x) { if (x) keysIn(x).forEach(function (k) { r.push([w, k]); }); }); };
  add("brief", [].concat.apply([], C.brief)); C.pages.forEach(function (p) { add("web:" + p.u, p.b); });
  Object.keys(C.dom || {}).forEach(function (d) { add("who:" + d, C.dom[d]); }); Object.keys(C.people || {}).forEach(function (h) { C.people[h].forEach(function (p) { add("people:" + h, p.b); }); });
  (C.sheets || []).forEach(function (s) { s.rows.forEach(function (x) { if (x.k) r.push([s.app + ":" + s.id, x.k]); }); });
  (C.photos || []).forEach(function (p) { p.spots.forEach(function (x) { if (x.k) r.push(["photo:" + p.id, x.k]); }); p.meta.forEach(function (x) { if (x[2]) r.push(["photo:" + p.id, x[2]]); }); add("photo:" + p.id, p.rev); });
  (C.files || []).forEach(function (f) { f.rows.forEach(function (x) { if (x[2]) r.push(["files:" + f.id, x[2]]); }); if (f.k) r.push(["files:" + f.id, f.k]); });
  (C.chats || []).forEach(function (c) { add("chat:" + c.id, c.say); c.ask.forEach(function (a) { add("chat:" + c.id, a.a); }); });
  Object.keys(C.code || {}).forEach(function (x) { r.push(["code:" + x, C.code[x][1]]); }); Object.keys(C.pass || {}).forEach(function (x) { r.push(["pass:" + x, C.pass[x]]); });
  C.links.forEach(function (l) { r.push(["link", l.gives]); }); return r;
}

/* ---------- pages that every case's search engine knows ---------- */
var COMMON = [
  { u: "police.beika.example/cyber", t: ["Beika Police: report an online crime", "Cảnh sát Beika: trình báo tội phạm mạng"], d: "—", b: ["Keep the message, the address and the time. Do not delete anything and do not reply. If money has left your account, <b>call your bank first</b>, on the number printed on your card, and then us.", "Hãy giữ lại tin nhắn, địa chỉ và thời gian. Đừng xóa gì và đừng trả lời. Nếu tiền đã rời tài khoản, <b>hãy gọi ngân hàng trước</b>, theo số in trên thẻ, rồi gọi cho chúng tôi."], tags: "help scam trinh bao lua dao" },
  { u: "agasa-lab.example/search-tips", t: ["Professor Agasa: how to search well", "Tiến sĩ Agasa: cách tìm kiếm cho giỏi"], d: "—", b: ["Put <b>\"exact words\"</b> in quotation marks. Write <b>site:</b> and an address to look only there. Write <b>filetype:pdf</b> for documents. Put a <b>-minus</b> before a word that you do not want. By the way, did you hear about the detective who searched for his glasses? He needed a <i>site</i> for sore eyes!", "Đặt <b>\"cụm từ chính xác\"</b> trong ngoặc kép. Viết <b>site:</b> kèm một địa chỉ để chỉ tìm ở đó. Viết <b>filetype:pdf</b> để tìm tài liệu. Đặt <b>-dấu trừ</b> trước từ bạn không muốn thấy. Nhân tiện, đố cháu: thám tử nào hay tìm nhất? Thám <i>từ khóa</i>!"], tags: "help operators quotes toan tu tim kiem" }
];

var API = { CASES: CASES, PTS: PTS, COMMON: COMMON, own: own, fold: fold, plain: plain, keysIn: keysIn, of: of, order: order, query: query, search: search, registered: registered, whois: whois, people: people, decode: decode, password: password, MATES: MATES, start: start, help: help, due: due, bait: bait, near: near, pin: pin, slip: slip, link: link, hint: hint, cost: cost, finish: finish, rank: rank, places: places };
if (typeof module !== "undefined" && module.exports) { module.exports = API; global.Cyber = API; } else window.Cyber = API;
})();
