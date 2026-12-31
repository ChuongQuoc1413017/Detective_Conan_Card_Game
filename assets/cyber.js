/* Cyber Sleuth, the page (cyber.html): the menu with the handbook and the inbox drill, and the desk with its tools.
   Rules: assets/cyber-data.js. Cases: cyber-cases.js, cyber-cases2.js. Handbook and drill: cyber-notes.js. */
(function () {
"use strict";
var E = window.Cyber, FX = window.ConanFX, K = window.ArenaKit, put = K.put, html = document.documentElement, KEY = "conanCyber", $ = function (id) { return document.getElementById(id); };
function L(en, vi) { return html.lang === "vi" ? vi : en; }
function T(p) { return Array.isArray(p) ? p[html.lang === "vi" ? 1 : 0] : p === undefined ? "" : p; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
function btn(a, l, cls, more) { return '<button type="button" class="btn ' + (cls || "") + '" data-a="' + esc(a) + '"' + (more || "") + ">" + l + "</button>"; }

/* ---------- what is remembered ---------- */
var M = { v: 1, pick: E.CASES[0].id, open: {}, best: {}, solved: {}, done: {}, drill: 0, mate: "conan", clean: {}, duel: {}, bait: {}, day: null, calm: false, lever: 0 };
try { var o = JSON.parse(localStorage.getItem(KEY)); if (o && o.v === 1 && E.of(o.pick)) { ["open", "best", "solved", "done", "clean", "duel", "bait"].forEach(function (k) { if (!o[k] || typeof o[k] !== "object") o[k] = {}; }); o.drill = +o.drill || 0; if (!E.own(E.MATES, o.mate)) o.mate = "conan"; if (!o.day || typeof o.day.last !== "number" || typeof o.day.n !== "number") o.day = null; o.calm = !!o.calm; o.lever = +o.lever || 0; M = o; } } catch (e) {}
function keep() { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} }
/* an attempt from an older or damaged save: only what still exists is taken over */
function sound(id) {
  var g = M.open[id], C = E.of(id), n = E.start(id, g && g.mate || M.mate); if (!g || typeof g !== "object") return n; var list = function (x) { return Array.isArray(x) ? x : []; };
  n.got = list(g.got).filter(function (k, i, a) { return E.own(C.facts, k) && a.indexOf(k) === i; }); n.links = list(g.links).filter(function (l) { return Array.isArray(l) && l.length === 3 && l.every(function (k) { return E.own(C.facts, k); }); });
  n.bad = list(g.bad).filter(function (x) { return typeof x === "string"; }); n.miss = n.bad.length; n.hints = list(g.hints).filter(function (k) { return E.own(C.facts, k); }); n.line = g.line === true || g.line === false ? g.line : null; n.bait = g.bait === true || g.bait === false ? g.bait : null; n.used = !!g.used; n.pardon = g.used && n.mate === "agasa" ? 2 : 0; n.free = g.used && n.mate === "boys" ? 1 : 0; n.sent = Math.max(0, Math.min(20, Math.floor(+g.sent) || 0)); n.sus = g.sus && typeof g.sus === "object" ? g.sus : {}; n.open = g.open && typeof g.open === "object" ? g.open : {}; return n;
}
var G = null, C = null, ui = {};
function solvedN() { return E.base().filter(function (c) { return M.solved[c.id]; }).length; }
var NEED = 3;
/* the last case of the first campaign waits for any three others; an episode waits for the one before it */
function locked(c) { return c.ep ? c.ep > 1 && !M.solved[c.saga + (c.ep - 1)] : !!c.final && solvedN() < NEED; }

/* ---------- pictures ---------- */
var ART = {
  sky: '<rect width="320" height="200" fill="#f3a76b"/><rect width="320" height="90" fill="#6b7fc0"/><rect y="60" width="320" height="60" fill="#c98fa0" opacity=".7"/><g fill="#ffe3cf"><ellipse cx="150" cy="36" rx="48" ry="12"/><ellipse cx="186" cy="28" rx="30" ry="10"/><ellipse cx="292" cy="62" rx="26" ry="7"/></g><path d="M0 200v-42h50v-14h36v20h40v-26h44v18h36v-10h40v22h34v-16h40v48z" fill="#3b2f4a"/><path d="M226 154l4-46h10l4 46zM218 72h34l-4 38h-26z" fill="#5b5468"/><path d="M217 84h36" stroke="#e0463c" stroke-width="7"/><path d="M96 200v-92M78 116h36" stroke="#2b2236" stroke-width="5"/><rect x="82" y="134" width="30" height="24" rx="2" fill="#2f7d4f" stroke="#fff"/><text x="97" y="144" font-size="7.5" fill="#fff" text-anchor="middle">BEIKA</text><text x="97" y="154" font-size="9" font-weight="700" fill="#fff" text-anchor="middle">3</text><path d="M114 116Q216 134 320 100" stroke="#2b2236" fill="none"/><rect width="34" height="200" fill="#e9e2d4"/><path d="M34 0v200" stroke="#b9ae98" stroke-width="4"/>',
  room: '<rect width="320" height="200" fill="#d8c3a4"/><rect y="162" width="320" height="38" fill="#9a7650"/><rect x="180" y="18" width="120" height="100" fill="#fff"/><rect x="188" y="26" width="104" height="84" fill="#8fb6dc"/><path d="M188 110V86l22-10 16 14 24-20 20 12 22-8v36z" fill="#7a86a4"/><path d="M240 26v84" stroke="#fff" stroke-width="5"/><g transform="rotate(12 90 104)"><ellipse cx="90" cy="134" rx="28" ry="24" fill="#b8652a"/><ellipse cx="90" cy="104" rx="20" ry="17" fill="#b8652a"/><circle cx="90" cy="116" r="8" fill="#3c2110"/><path d="M90 116V30" stroke="#4a2a14" stroke-width="7"/><rect x="83" y="20" width="14" height="18" fill="#3c2110"/></g><path d="M166 192v-44M150 194l16-12 16 12" stroke="#333" stroke-width="3" fill="none"/><path d="M144 126h44l4 26h-52z" fill="#fffdf4" stroke="#777"/><path d="M150 134h32M149 140h34M148 146h36" stroke="#999"/>',
  bouquet: '<rect width="320" height="200" fill="#6d5b4b"/><path d="M0 40h320M0 80h320M0 120h320M0 160h320" stroke="#5d4d3f" stroke-width="3"/><path d="M106 84l50 108 44-104z" fill="#e9dcc3"/><path d="M128 96l28 84M154 90l2 90M184 94l-28 86" stroke="#4c8a4a" stroke-width="4"/><g fill="#fffdf6" stroke="#d9cfb8"><path d="M126 66q-26-22-22 8 4 18 24 16 24 0 22-20-2-24-24-4z"/><path d="M158 42q-24-26-24 6 2 20 24 20 24-2 24-22-2-28-24-4z"/><path d="M190 64q-20-26-24 4 0 20 22 22 24 0 26-18 0-26-24-8z"/></g><g fill="#e0a92e"><circle cx="126" cy="76" r="4"/><circle cx="158" cy="54" r="4"/><circle cx="190" cy="76" r="4"/></g><rect x="56" y="118" width="54" height="36" rx="5" fill="#f7c7d6"/><text x="83" y="133" font-size="8" text-anchor="middle" fill="#7a2744">HANAMIZUKI</text><text x="83" y="146" font-size="10" font-weight="700" text-anchor="middle" fill="#7a2744">19:40</text><g transform="rotate(5 224 132)"><rect x="188" y="106" width="74" height="52" fill="#fffef6"/><path d="M196 120h58M196 130h52M196 140h56M196 150h30" stroke="#5a6a9a" stroke-width="2"/></g>',
  poster: '<rect width="320" height="200" fill="#8b9aa6"/><rect x="66" y="6" width="206" height="190" fill="#fffaf0"/><rect x="66" y="6" width="206" height="46" fill="#e25b45"/><text x="169" y="37" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">NEW MENU!</text><g transform="translate(130 82)"><rect width="62" height="62" fill="#fff"/><path fill="#111" d="M4 4h18v18H4zM40 4h18v18H40zM4 40h18v18H4zM26 6h6v6h-6zM28 18h8v6h-8zM8 28h8v6H8zM22 28h6v8h-6zM34 30h8v6h-8zM48 28h8v8h-8zM28 42h6v14h-6zM40 42h8v6h-8zM52 46h6v12h-6zM40 54h6v4h-6z"/><path fill="#fff" d="M8 8h10v10H8zM44 8h10v10H44zM8 44h10v10H8z"/><path fill="#111" d="M11 11h4v4h-4zM47 11h4v4h-4zM11 47h4v4h-4z"/></g><path d="M88 66h162M100 74h138M96 158h146M110 168h118" stroke="#b9b2a4" stroke-width="3"/><text x="240" y="189" font-size="5.500" text-anchor="middle" fill="#666">EVT-3 02/10 21:32</text>',
  side: '<rect width="320" height="200" fill="#b9b2a4"/><path d="M0 66h320M0 132h320M60 0v66M180 0v66M120 66v66M0 0" stroke="#a49c8c" stroke-width="2"/><rect y="180" width="320" height="20" fill="#7d776b"/><rect x="214" y="22" width="92" height="160" fill="#20303c"/><path d="M214 22l-24 14v156l24-10z" fill="#4b6a80"/><path d="M200 30v156" stroke="#38505f" stroke-width="2"/><path d="M246 182v-66q18-16 40 0v66z" fill="#d8dfe4"/><circle cx="266" cy="84" r="18" fill="#efc59b"/><path d="M247 80q0-20 20-20t19 22q-18-10-39-2z" fill="#4a4a4a"/><path d="M257 92q8 7 16 0" stroke="#7a3a28" stroke-width="2" fill="none"/><path d="M252 118l-42-24-5 11 42 28z" fill="#d8dfe4"/><circle cx="206" cy="98" r="9" fill="#efc59b"/><path d="M58 190l22-172M92 194l22-172M62 160l32 4M66 130l32 4M70 100l32 4M74 70l32 4M78 40l32 4" stroke="#c9ccd0" stroke-width="7"/><path d="M80 24l-6 10" stroke="#333"/><rect x="58" y="32" width="28" height="14" rx="2" fill="#ffe066" stroke="#8a6d00"/><text x="72" y="42" font-size="9" font-weight="700" text-anchor="middle" fill="#5a4500">4980</text><path d="M118 182V98q18-14 38 0v84z" fill="#3e6b9a"/><path d="M124 104l-34 10 2 12 36-8z" fill="#3e6b9a"/><circle cx="137" cy="74" r="17" fill="#efc59b"/><path d="M118 66q2-14 20-14t20 12l8 4h-48z" fill="#24435f"/><path d="M129 81q8 6 16 0" stroke="#7a3a28" stroke-width="2" fill="none"/><path d="M128 98l8 12 8-12" stroke="#ddd" fill="none"/><rect x="128" y="108" width="19" height="14" rx="2" fill="#fff" stroke="#999"/><path d="M112 182h22v8h-26zM140 182h20l4 8h-24z" fill="#15110f"/><path d="M116 184h8M146 184h8" stroke="#fff" opacity=".8"/>',
  desk: '<rect width="320" height="200" fill="#cfd8d6"/><rect x="196" y="16" width="110" height="88" fill="#fff"/><rect x="202" y="22" width="98" height="76" fill="#bcdcf0"/><path d="M202 60h98v38h-98z" fill="#c98d62"/><path d="M206 60h90l-6-10h-78z" fill="#a33d33"/><text x="251" y="58" font-size="7" font-weight="700" text-anchor="middle" fill="#fff">MARRON</text><path d="M212 68h18v20h-18zM240 68h18v20h-18zM268 68h18v20h-18z" fill="#ffeab8"/><circle cx="249" cy="76" r="4" fill="#3a2a20"/><path d="M243 88q6-10 12 0z" fill="#3a2a20"/><path d="M202 42h98" stroke="#fff" stroke-width="4"/><rect y="142" width="320" height="58" fill="#a8794f"/><rect x="62" y="50" width="106" height="70" rx="4" fill="#23303a"/><rect x="68" y="56" width="94" height="58" fill="#dfeefa"/><path d="M78 104l12-32 14 18 12-10 26 24z" fill="#e2574a"/><path d="M106 120h18v18h-18zM92 136h46v6H92z" fill="#23303a"/><g transform="rotate(-4 112 68)"><rect x="92" y="54" width="42" height="28" fill="#ffe15a"/><text x="113" y="66" font-size="7" text-anchor="middle" fill="#4a3b00">DESIGN</text><text x="113" y="77" font-size="10" font-weight="700" text-anchor="middle" fill="#4a3b00">4137</text></g><path d="M190 150q-10 8 0 16" stroke="#2c4fa0" stroke-width="3" fill="none"/><rect x="184" y="156" width="40" height="26" rx="3" fill="#2f63c4"/><circle cx="195" cy="168" r="7" fill="#efc59b"/><path d="M206 164h14M206 171h12" stroke="#fff" stroke-width="2"/><path d="M20 154h26l-4 24H24z" fill="#b1553a"/><path d="M24 154v-36q9-10 18 0v36z" fill="#4f8d4d"/><path d="M42 134q12 0 10-14" stroke="#4f8d4d" stroke-width="7" fill="none"/>',
  bins: '<rect width="320" height="200" fill="#8f9a94"/><path d="M0 40h320M0 80h320M0 120h320M40 0v40M120 0v40M200 0v40M280 0v40M80 40v40M160 40v40M240 40v40" stroke="#7d8882" stroke-width="3"/><rect y="160" width="320" height="40" fill="#6b6f6c"/><path d="M36 92h196l-14 96H50z" fill="#3f7ab0"/><path d="M36 92h196l-3 14H39z" fill="#326592"/><text x="134" y="152" font-size="20" font-weight="800" text-anchor="middle" fill="#dcecf8">PAPER</text><g transform="rotate(-10 86 74)"><path d="M56 50h30l-5 12 7 12-6 12 4 12H56z" fill="#fffdf4"/><path d="M96 48h30v48H92l5-12-7-12 6-12z" fill="#fffdf4"/><path d="M62 90l10-26 9 10M100 90l4-16 14 16M64 58h14M102 56h16" stroke="#c4453a" stroke-width="2.500" fill="none"/></g><g transform="rotate(7 180 80)"><rect x="156" y="52" width="48" height="58" fill="#fff"/><path d="M161 62h20M161 70h22M161 78h18M161 86h22M161 94h20" stroke="#444" stroke-width="2"/><path d="M190 62h9M190 70h9M190 78h9M190 86h9M190 94h9" stroke="#2f63c4" stroke-width="2"/></g><path d="M262 154h26l-4 32h-18z" fill="#f3eee2"/><path d="M259 150h32v6h-32z" fill="#5b3a22"/><path d="M264 164h22l-1 9h-20z" fill="#a33d33"/>',
  board: '<rect width="320" height="200" fill="#dfe4ea"/><rect x="42" y="22" width="166" height="112" fill="#fff" stroke="#8e99a4" stroke-width="5"/><text x="58" y="46" font-size="12" font-weight="700" fill="#b8322a">TEST 3–7 SEPT</text><text x="58" y="66" font-size="12" fill="#234">TSUDA AUDITS</text><text x="58" y="88" font-size="11" fill="#234">CODE WORD:</text><text x="140" y="108" font-size="15" font-weight="800" fill="#234">HERON</text><path d="M80 131L128 25h24l-30 106z" fill="#fff" opacity=".9"/><ellipse cx="108" cy="102" rx="31" ry="13" fill="#fff"/><path d="M60 122h40M164 122h28" stroke="#9ab" stroke-width="2"/><path d="M214 200v-46q32-22 64 0v46z" fill="#6a4b8f"/><circle cx="246" cy="112" r="24" fill="#f2c79c"/><path d="M220 118q-4-34 26-34t26 34q-4-20-14-22-20 8-38 22z" fill="#3b2418"/><circle cx="238" cy="114" r="2.500"/><circle cx="255" cy="114" r="2.500"/><path d="M237 123q9 8 18 0" stroke="#a03a30" stroke-width="2.500" fill="none"/><path d="M274 158l22-34-7-6-24 32z" fill="#6a4b8f"/><path d="M288 118l-2-14M294 118l4-13" stroke="#f2c79c" stroke-width="5"/><rect x="16" y="132" width="44" height="56" rx="4" fill="#39424a"/><rect x="24" y="140" width="28" height="12" fill="#7fe0c8"/><path d="M28 164h20v14H28z" fill="#fff"/><path d="M0 188h320v12H0z" fill="#9a7650"/>',
  viral: '<rect width="320" height="200" fill="#e9c98f"/><rect width="320" height="70" fill="#9ccbe6"/><path d="M196 40h124v110H196z" fill="#cfa37a"/><path d="M196 40h124" stroke="#8c6240" stroke-width="6"/><rect x="100" y="12" width="172" height="30" fill="#fff" stroke="#c5392f" stroke-width="3"/><text x="186" y="33" font-size="15" font-weight="800" text-anchor="middle" fill="#c5392f">37 · FESTIVAL</text><circle cx="288" cy="58" r="17" fill="#fff" stroke="#333" stroke-width="3"/><path d="M288 58l6.100 5.100M288 58l11.300 6.500" stroke="#333" stroke-width="2.500"/><path d="M150 182l96 14h64l-128-24z" fill="#7d5a3a" opacity=".45"/><path d="M128 190v-58q26-18 52 0v58z" fill="#3f5a86"/><circle cx="154" cy="92" r="21" fill="#f2c79c"/><path d="M132 88q4-26 24-24 22 0 20 26-8-14-22-14-14 2-22 12z" fill="#3a2a20"/><circle cx="147" cy="93" r="5" fill="none" stroke="#222"/><circle cx="162" cy="93" r="5" fill="none" stroke="#222"/><path d="M146 103q8 7 16 0" stroke="#7a3a28" stroke-width="2" fill="none"/><rect x="54" y="126" width="84" height="46" fill="#b98146" stroke="#6d451d" stroke-width="3"/><path d="M84 126h24" stroke="#22150a" stroke-width="5"/><path d="M132 142l10-8 8 8-10 10z" fill="#f2c79c"/><path d="M0 116h38q14 2 20 10l2 12-14 2-46 6z" fill="#454f38"/><ellipse cx="54" cy="136" rx="11" ry="8" fill="#e8b98d"/>'
};
/* the culprit as every reader of the manga knows him: all black, until he is named */
var SHADOW = '<svg class="cy-shadow" viewBox="0 0 120 120" aria-hidden="true"><path d="M8 120q2-34 30-40l10-6q-20-14-18-38 2-28 30-28t30 28q2 24-18 38l10 6q28 6 30 40z"/><path class="e" d="M42 40q8-7 15 0-7 7-15 0zM63 40q7-7 15 0-8 7-15 0z"/><circle cx="50" cy="40" r="2.200"/><circle cx="70" cy="40" r="2.200"/><path class="e" d="M46 56q14 12 28 0-14 5-28 0z"/></svg>';
/* what stands on Haibara's board: it grows with the number of solved cases, in whatever order they are played */
var BIRD = [null, ["🐦 A small black-and-white bird was hidden in the culprit’s tools. Haibara draws it on the board.", "🐦 Trong công cụ của thủ phạm giấu một con chim nhỏ đen trắng. Haibara vẽ nó lên bảng."], ["🐦🐦 The same bird again, in quite another crime. “That is no coincidence,” says Haibara.", "🐦🐦 Lại con chim đó, trong một vụ hoàn toàn khác. “Không phải trùng hợp,” Haibara nói."], ["🐦‍⬛ Three birds. Haibara writes one word below them: MAGPIE. Somebody sells crimes like bread rolls. The last case is open.", "🐦‍⬛ Ba con chim. Haibara viết bên dưới một chữ: MAGPIE (Ác Là). Có kẻ bán tội ác như bán bánh mì. Vụ cuối cùng đã mở."], ["🐦‍⬛ More and more customers of the Magpie are in custody, and he is getting nervous.", "🐦‍⬛ Ngày càng nhiều khách hàng của Ác Là bị bắt, và hắn bắt đầu lo lắng."], ["🐦‍⬛ All his customers are gone. Only the Magpie himself is left.", "🐦‍⬛ Khách hàng của hắn đã hết. Chỉ còn lại chính Ác Là."], ["🕊️ The board is empty. For now.", "🕊️ Tấm bảng đã trống. Tạm thời là vậy."]];
function bird() { var n = solvedN(); return M.solved.magpie ? BIRD[6] : n >= E.base().length - 1 ? BIRD[5] : BIRD[Math.min(4, n)]; }
function art(n) { return '<svg viewBox="0 0 320 200" aria-hidden="true">' + ART[n] + "</svg>"; }

/* ---------- the tools ---------- */
var APPS = [
  { id: "brief", ic: "📁", n: ["Case", "Vụ án"] },
  { id: "mail", ic: "✉️", n: ["Mail", "Thư"], tip: ["Tap each line that gives the letter away. Reporting a normal line costs 2 points.", "Chạm vào từng dòng làm lộ lá thư. Báo nhầm dòng bình thường mất 2 điểm."] },
  { id: "photo", ic: "🖼️", n: ["Photos", "Ảnh"], tip: ["Tap things in the picture. Then read the data of the file, and search backwards.", "Chạm vào các chi tiết trong ảnh. Rồi đọc dữ liệu của tệp, và tìm kiếm ngược."] },
  { id: "logs", ic: "📋", n: ["Logs", "Nhật ký"], tip: ["Tap the lines that are not normal. Reporting a normal line costs 2 points.", "Chạm vào những dòng bất thường. Báo nhầm dòng bình thường mất 2 điểm."] },
  { id: "files", ic: "🗃️", n: ["Files", "Tệp"], tip: ["A file knows more than it shows. Two copies are equal only if their fingerprints are.", "Tệp biết nhiều hơn những gì nó hiện ra. Hai bản chỉ giống nhau khi dấu vân tay giống nhau."] },
  { id: "web", ic: "🔎", n: ["Search", "Tìm kiếm"], tip: ["Type anything, or tap a word that you have found. Highlighted words can be kept as evidence.", "Gõ bất cứ gì, hoặc chạm vào từ bạn đã tìm được. Những chữ tô sáng có thể giữ làm bằng chứng."] },
  { id: "who", ic: "📇", n: ["Owner", "Chủ web"], tip: ["Whose address is this, and since when? Works with names and with machine numbers.", "Địa chỉ này của ai, từ bao giờ? Dùng được với tên miền và số máy chủ."] },
  { id: "people", ic: "👥", n: ["People", "Người"], tip: ["Many people use the same handle everywhere. Look only at what they show to everybody.", "Nhiều người dùng cùng một biệt danh ở mọi nơi. Chỉ xem những gì họ công khai."] },
  { id: "code", ic: "🧩", n: ["Decoder", "Giải mã"], tip: ["Encoded is not encrypted: these can be turned back by anyone.", "Đổi cách viết không phải là khóa lại: ai cũng đổi ngược được."] },
  { id: "pass", ic: "🔑", n: ["Passwords", "Mật khẩu"], tip: ["How long would a thief need? Never type a password that you really use into a page like this one.", "Kẻ trộm cần bao lâu? Đừng bao giờ gõ mật khẩu bạn đang dùng thật vào một trang như thế này."] },
  { id: "chat", ic: "💬", n: ["Chat", "Trò chuyện"], tip: ["Asking costs nothing. New questions appear when you find something.", "Hỏi không mất gì. Tìm được thêm thì có thêm câu hỏi."] },
  { id: "sus", ic: "🕵️", n: ["Suspects", "Nghi phạm"], tip: ["Your own notes, free of charge: tap a suspect to mark or to clear him or her.", "Ghi chú riêng của bạn, không tính điểm: chạm vào nghi phạm để đánh dấu hoặc loại trừ."] },
  { id: "board", ic: "📌", n: ["Evidence", "Bằng chứng"] }];
function app(id) { return APPS.filter(function (a) { return a.id === id; })[0]; }
function has(id) {
  if (id === "mail" || id === "logs") return (C.sheets || []).some(function (s) { return s.app === id; });
  /* pictures that have to be found first: no tool before there is something in it */ if (id === "photo") return items("photo").length > 0; if (id === "files") return !!C.files; if (id === "people") return Object.keys(C.people || {}).length > 0; if (id === "code") return !!C.code; if (id === "pass") return !!C.pass; return true;
}
function items(id) {
  if (id === "mail" || id === "logs") return (C.sheets || []).filter(function (s) { return s.app === id; }); if (id === "photo") return (C.photos || []).filter(function (p) { return !p.need || got(p.need); }); if (id === "files") return C.files || []; if (id === "chat") return C.chats || []; return [];
}
function got(k) { return G.got.indexOf(k) > -1; }
function asks(c) { return c.ask.map(function (a, i) { return { a: a, i: i, old: !!G.open["ask:" + c.id + ":" + i] }; }).filter(function (x) { return !x.a.need || got(x.a.need); }); }
/* how much is waiting behind an icon */
function fresh(id) { if (id === "chat") return items(id).filter(function (c) { return asks(c).some(function (x) { return !x.old; }); }).length; return items(id).filter(function (x) { return !G.open[id + ":" + x.id]; }).length; }

/* ---------- words that can be kept ---------- */
function mark(s) { return T(s).replace(/\[\[([a-zA-Z0-9]+)\|([^\]]+)\]\]/g, function (x, k, t) { return '<button type="button" class="cy-mark' + (got(k) ? " on" : "") + '" data-a="pin:' + k + '">' + t + "</button>"; }); }
function tokens() { return G.got.map(function (k) { return C.facts[k][3]; }).filter(function (t, i, a) { return t && a.indexOf(t) === i; }); }
function chips(kind) {
  var t = tokens(), url = function (x) { return /^[\w.-]+\.example$|^\d+(\.\d+){3}$/.test(x); };
  if (kind === "who") t = t.filter(url).concat(t.some(function (x) { return /@/.test(x); }) ? ["postbox.example"] : []); if (kind === "people") t = t.filter(function (x) { return /^[a-z0-9_]+$/.test(x); }); /* secret writing goes into the decoder, everything else into the search */ var secret = function (x) { return /%[0-9A-F]{2}|=$/.test(x) || !!E.own(C.code, x); }; if (kind === "code") t = t.filter(secret); if (kind === "web") t = t.filter(function (x) { return !secret(x); });
  if (kind === "pass") t = t.filter(function (x) { return E.own(C.pass, x); }); if (kind === "code" && C.files) C.files.forEach(function (f) { var m = /[A-Za-z0-9+/]{24,}={0,2}/.exec(f.rows.map(function (r) { return T(r[1]); }).join(" ")); if (m && G.open["files:" + f.id] && t.indexOf(m[0]) < 0) t.push(m[0]); });
  return t.length ? '<div class="cy-chips"><small>' + L("Found so far:", "Đã tìm được:") + "</small>" + t.map(function (x) { return '<button type="button" class="chip" data-a="use:' + esc(x) + '">' + esc(x.length > 34 ? x.slice(0, 32) + "…" : x) + "</button>"; }).join("") + "</div>" : "";
}
function form(kind, label, go) { return '<form class="cy-form" data-f="' + kind + '"><input id="cyIn" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" maxlength="160" aria-label="' + label + '" placeholder="' + label + '"><button class="btn" type="submit">' + go + "</button></form>"; }

/* ---------- each tool's window ---------- */
function tabs(id, list, cur) { return list.length > 1 ? '<div class="cy-tabs" role="group">' + list.map(function (x) { return '<button type="button" data-a="item:' + x.id + '" aria-pressed="' + (x === cur) + '">' + T(x.n || x.who) + (id !== "chat" && !G.open[id + ":" + x.id] ? ' <i class="cy-dot"></i>' : "") + "</button>"; }).join("") + "</div>" : ""; }
function current(id) { var l = items(id), c = l.filter(function (x) { return x.id === ui.item[id]; })[0] || l[0]; return c; }
function sheetView(id) {
  var s = current(id); return tabs(id, items(id), s) + '<h3 class="cy-h">' + T(s.n) + '</h3><div class="cy-rows">' + s.rows.map(function (r, i) {
    var key = s.id + "/" + i, bad = r.k && got(r.k), slip = G.bad.indexOf(key) > -1, open = G.open["real:" + key];
    return '<div class="cy-row' + (ui.glow === key && !bad ? " glow" : "") + (bad ? " bad" : slip ? " fine" : "") + '"><button type="button" class="cy-line" data-a="row:' + key + '"><small>' + T(r.l) + "</small><span>" + T(r.t) + "</span>" + (bad ? "<em>🚩</em>" : slip ? "<em>✓</em>" : "") + "</button>" +
      (r.real ? '<div class="cy-real">' + (open ? "<code>" + r.real + "</code>" : btn("real:" + key, "👆 " + L("Rest the pointer on it: where does it lead?", "Rê chuột lên: nó dẫn đi đâu?"), "ghost")) + "</div>" : "") +
      (bad ? "<p>" + T(C.facts[r.k][2]) + "</p>" : slip ? "<p>" + T(r.ok) + "</p>" : "") + "</div>"; }).join("") + "</div>";
}
function photoView() {
  var p = current("photo"), tab = ui.ptab || "look", say = ui.say && ui.say[0] === p.id ? ui.say[1] : "";
  return tabs("photo", items("photo"), p) + '<h3 class="cy-h">' + T(p.n) + '</h3><div class="cy-pic" data-a="nospot">' + (p.svg ? '<svg viewBox="0 0 320 200" aria-hidden="true">' + p.svg + "</svg>" : art(p.art)) + p.spots.map(function (s, i) { return '<button type="button" class="cy-spot' + (G.open["spot:" + p.id + i] ? " on" : ui.glow === "spot" + i ? " glow" : "") + '" style="left:' + s.x + "%;top:" + s.y + "%;--r:" + s.r + '%" data-a="spot:' + i + '" aria-label="' + T(s.n) + '"></button>'; }).join("") + '</div><p class="cy-say" aria-live="polite">' + (say || L("What stands out?", "Có gì đáng chú ý?")) + "</p>" +
    '<div class="cy-two"><div><h4>' + L("Data in the file", "Dữ liệu trong tệp") + "</h4><dl>" + p.meta.map(function (m) { return "<div><dt>" + T(m[0]) + "</dt><dd>" + (m[2] ? '<button type="button" class="cy-mark' + (got(m[2]) ? " on" : "") + '" data-a="pin:' + m[2] + '">' + T(m[1]) + "</button>" : T(m[1])) + "</dd></div>"; }).join("") + "</dl></div><div><h4>" + L("Reverse search", "Tìm kiếm ngược") + "</h4>" + (G.open["rev:" + p.id] ? "<p>" + mark(p.rev) + "</p>" : btn("rev", "🔄 " + L("Search with this picture", "Tìm bằng bức ảnh này"))) + "</div></div>";
}
function filesView() {
  return '<div class="cy-files">' + C.files.map(function (f) {
    var open = G.open["cmp:" + f.id]; return '<article><h3 class="cy-h">📄 ' + T(f.n) + "</h3><dl>" + f.rows.map(function (r) { return "<div><dt>" + T(r[0]) + "</dt><dd>" + (r[2] ? '<button type="button" class="cy-mark' + (got(r[2]) ? " on" : "") + '" data-a="pin:' + r[2] + '">' + esc(T(r[1])) + "</button>" : "<code>" + esc(T(r[1])) + "</code>") + "</dd></div>"; }).join("") + "</dl>" +
      (f.hash ? open ? '<p class="cy-cmp ' + (f.hash === f.ref ? "same" : "diff") + '">' + (f.hash === f.ref ? "✓ " + L("The two rows are the same: not one letter was changed.", "Hai dãy giống hệt: không một chữ cái nào bị sửa.") : "✗ " + L("Different! These are not the same file.", "Khác nhau! Đây không phải cùng một tệp.")) + "</p>" : btn("cmp:" + f.id, "🧬 " + L("Compare the fingerprints", "So dấu vân tay")) : "") + "</article>"; }).join("") + "</div>";
}
function page(p) { return '<article class="cy-page"><small>' + esc(p.u) + " · " + T(p.d) + "</small><h3>" + T(p.t) + "</h3><p>" + mark(p.b) + "</p></article>"; }
function webView() {
  var h = form("web", L("Search the web", "Tìm trên web"), "🔎") + '<div class="cy-ops"><button type="button" data-a="op:q">"…"</button><button type="button" data-a="op:site">site:</button><button type="button" data-a="op:pdf">filetype:pdf</button><button type="button" data-a="op:not">−</button></div>' + chips("web");
  if (ui.page) return h + btn("results", "← " + L("Results", "Kết quả"), "ghost") + page(ui.page);
  if (ui.q === undefined) return h + '<p class="cy-empty">' + L("Try a name or an address from the case. If you are stuck, search for “help”.", "Hãy thử một cái tên hay địa chỉ trong vụ án. Nếu bí, hãy tìm “help”.") + "</p>";
  var r = E.search(C, ui.q);
  return h + '<div class="cy-hits">' + r.hits.map(function (p) { return '<button type="button" data-a="open:' + esc(p.u) + '"' + (G.open["web:" + p.u] ? ' class="seen"' : "") + "><small>" + esc(p.u) + (p.type ? " · " + p.type.toUpperCase() : "") + "</small><b>" + T(p.t) + "</b><span>" + esc(E.plain(T(p.b)).slice(0, 92)) + "…</span></button>"; }).join("") + "</div>" +
    (r.hits.length ? "" : '<p class="cy-empty">' + L("Nothing found. Fewer words often find more.", "Không tìm thấy gì. Ít từ hơn thường tìm được nhiều hơn.") + "</p>") + (r.deep ? '<p class="cy-deep">🌊 ' + L("There is more, buried under thousands of results. Ask more precisely: \"quotation marks\", site: or filetype:.", "Vẫn còn nữa, chìm dưới hàng nghìn kết quả. Hãy hỏi chính xác hơn: \"ngoặc kép\", site: hoặc filetype:.") + "</p>" : "");
}
function whoView() {
  var h = form("who", L("Address or machine number", "Địa chỉ hoặc số máy chủ"), L("Look up", "Tra")) + chips("who"); if (ui.who === undefined) return h; var r = E.whois(C, ui.who);
  return h + '<article class="cy-page"><small>' + L("Owner’s record", "Hồ sơ chủ sở hữu") + "</small><h3>" + esc(r.name) + "</h3>" + (r.cut ? '<p class="cy-note">✂️ ' + L("Only the end of an address has an owner, so the record is about", "Chỉ phần cuối của địa chỉ có chủ, nên hồ sơ này là về") + " <b>" + esc(r.name) + "</b>.</p>" : "") + "<p>" + (r.hit ? mark(r.hit) : L("No unusual entries. (For this case the address does not matter, or it does not exist.)", "Không có gì đáng chú ý. (Địa chỉ này không quan trọng với vụ án, hoặc không tồn tại.)")) + "</p></article>";
}
function peopleView() {
  var h = form("people", L("Handle, for example genta_77", "Biệt danh, ví dụ genta_77"), L("Find", "Tìm")) + chips("people"); if (ui.who2 === undefined) return h; var r = E.people(C, ui.who2);
  return h + (r.hits.length ? r.hits.map(function (p) { return '<article class="cy-page"><small>' + p.net + "</small><h3>@" + esc(r.name) + "</h3><p>" + mark(p.b) + "</p></article>"; }).join("") : '<p class="cy-empty">' + L("Nobody uses this handle in public.", "Không ai dùng biệt danh này công khai.") + "</p>");
}
function codeView() {
  var h = form("code", L("Unreadable text", "Đoạn chữ khó đọc"), L("Decode", "Giải mã")) + '<div class="cy-ops">' + [["b64", "Base64"], ["url", "URL (%3A…)"], ["rot", "ROT13"]].map(function (x) { return '<button type="button" data-a="kind:' + x[0] + '" aria-pressed="' + (ui.kind === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>" + chips("code"); if (ui.code === undefined) return h;
  var out = E.decode(ui.kind, ui.code), hit = E.own(C.code, ui.code.trim()), ok = hit && hit[0] === ui.kind;
  return h + '<pre class="cy-out">' + (out === null ? "✗ " + L("This is not written in that way. Try another key.", "Nó không được viết theo kiểu đó. Hãy thử kiểu khác.") : ok ? '<button type="button" class="cy-mark' + (got(hit[1]) ? " on" : "") + '" data-a="pin:' + hit[1] + '">' + esc(out) + "</button>" : esc(out)) + "</pre>";
}
function span(s) {
  var u = [[31557600, L("years", "năm")], [86400, L("days", "ngày")], [3600, L("hours", "giờ")], [60, L("minutes", "phút")], [1, L("seconds", "giây")]], x = u.filter(function (y) { return s >= y[0]; })[0]; if (!x) return L("less than a second", "chưa đến một giây");
  var n = s / x[0]; return n > 1e9 ? L("longer than the Earth has existed", "lâu hơn cả tuổi Trái Đất") : L("about ", "khoảng ") + Math.round(n).toLocaleString(html.lang === "vi" ? "vi" : "en") + " " + x[1];
}
var WHY = { known: ["It contains one of the most common passwords.", "Nó chứa một trong những mật khẩu phổ biến nhất."], word: ["One word with something behind it is the first thing that is tried.", "Một từ kèm vài ký tự phía sau là thứ bị thử đầu tiên."], same: ["One sign, repeated.", "Một ký tự lặp lại."], "short": ["Shorter than 12 characters.", "Ngắn hơn 12 ký tự."], leak: ["It stands in a list of stolen passwords. Its length no longer matters.", "Nó nằm trong danh sách mật khẩu bị đánh cắp. Độ dài không còn ý nghĩa gì."] };
function passView() {
  var h = form("pass", L("An invented password", "Một mật khẩu bịa ra"), L("Test", "Thử")) + chips("pass"); if (ui.pw === undefined) return h; var r = E.password(C, ui.pw);
  return h + '<article class="cy-page"><h3><code>' + esc(ui.pw) + '</code></h3><div class="cy-meter g' + r.grade + '"><i></i><i></i><i></i></div><p><b>' + (r.why.indexOf("leak") > -1 ? L("Broken at once", "Bị phá ngay lập tức") : L("Broken in ", "Bị phá trong ") + span(r.sec)) + "</b> " + L("(a thief with a stolen list and ten billion guesses a second)", "(kẻ trộm có danh sách bị lộ và đoán mười tỷ lần mỗi giây)") + "</p><ul>" + r.why.map(function (w) { return "<li>" + T(WHY[w]) + "</li>"; }).join("") + (r.grade > 1 ? "<li>" + L("Good. Now use it for one account only.", "Tốt. Giờ chỉ dùng nó cho một tài khoản thôi.") : "") + (r.grade > 1 ? "</li>" : "") + "</ul>" + (r.fact ? mark(["[[" + r.fact + "|📌 Keep this result]]", "[[" + r.fact + "|📌 Giữ kết quả này]]"]) : "") + "</article>";
}
function chatView() {
  var c = current("chat"); return tabs("chat", items("chat"), c) + '<div class="cy-chat"><p class="you-not"><b>' + c.ic + " " + T(c.who) + "</b>" + mark(c.say) + "</p>" + asks(c).filter(function (x) { return x.old; }).map(function (x) { return '<p class="you">' + T(x.a.q) + '</p><p class="you-not">' + mark(x.a.a) + "</p>"; }).join("") + '</div><div class="cy-asks">' + asks(c).filter(function (x) { return !x.old; }).map(function (x) { return btn("ask:" + x.i, "💬 " + T(x.a.q), "ghost"); }).join("") + "</div>";
}
function boardView() {
  var d = G.got.length; return '<p class="cy-tip">' + L("Tap two pieces that belong together to draw a conclusion. A wrong pair costs 2 points.", "Chạm hai bằng chứng khớp nhau để rút ra kết luận. Ghép sai mất 2 điểm.") + '</p><div class="cy-cards">' + (d ? G.got.map(function (k) { var f = C.facts[k]; return '<button type="button" class="cy-card' + (f[0] === "💡" ? " idea" : "") + (ui.sel === k ? " sel" : "") + (ui.pair && ui.pair.indexOf(k) > -1 ? " glow" : "") + '" data-u="' + k + '" data-a="card:' + k + '" aria-pressed="' + (ui.sel === k) + '"><i>' + f[0] + "</i><b>" + T(f[1]) + "</b><small>" + T(f[2]) + "</small></button>"; }).reverse().join("") : '<p class="cy-empty">' + L("Empty. Highlighted words, strange lines and details of pictures end up here.", "Còn trống. Chữ tô sáng, dòng bất thường và chi tiết trong ảnh sẽ nằm ở đây.") + "</p>") + "</div>";
}
/* the four names of the question "who", all in black */
function susView() {
  var q = C.q[C.who]; return '<div class="cy-sus">' + E.order(C.id + C.who, 4).map(function (i) { var m = G.sus[i] || 0; return '<button type="button" class="m' + m + '" data-a="sus:' + i + '">' + SHADOW + "<b>" + T(q.o[i]) + "</b><small>" + [L("no mark", "chưa đánh dấu"), "❗ " + L("suspicious", "đáng ngờ"), "✖ " + L("ruled out", "loại trừ")][m] + "</small></button>"; }).join("") + '</div><p class="cy-law">' + L("A motive is not evidence, and neither is a bad character. Who could have done it, and who alone?", "Động cơ không phải bằng chứng, tính xấu cũng không. Ai có thể làm được, và ai là người duy nhất?") + "</p>";
}
var VIEW = { sus: susView, mail: function () { return sheetView("mail"); }, logs: function () { return sheetView("logs"); }, photo: photoView, files: filesView, web: webView, who: whoView, people: peopleView, code: codeView, pass: passView, chat: chatView, board: boardView,
  brief: function () { return '<div class="cy-brief">' + C.brief.map(function (b) { return "<p>" + mark(b) + "</p>"; }).join("") + '<p class="cy-law">⚖️ ' + L("Our rule: open sources, permission, or a warrant. Nothing else.", "Quy tắc của chúng ta: nguồn mở, sự cho phép, hoặc lệnh của tòa. Không gì khác.") + "</p></div>"; } };

/* ---------- drawing the desk ---------- */
function render() {
  if (!G) return; var a = app(ui.app), all = Object.keys(C.facts).length;
  put($("cyTop"), '<b class="cy-name">' + C.ic + " " + T(C.n) + '</b><span class="cy-count" title="' + L("Evidence", "Bằng chứng") + '">📌 ' + G.got.length + "/" + all + "</span>" + '<button type="button" class="btn ghost cy-skill" data-a="skill"' + (G.used ? " disabled" : "") + ' title="' + esc(T(E.MATES[G.mate].d)) + '" aria-label="' + esc(T(E.MATES[G.mate].s)) + '">' + K.pic(E.MATES[G.mate].im) + "<span>" + T(E.MATES[G.mate].s) + "</span></button>" + btn("hint", "💡<span> " + L("Hint", "Gợi ý") + "</span>", "ghost", ' aria-label="' + L("Hint", "Gợi ý") + '"') + btn("report", "📤 " + L("Report", "Báo cáo")) + '<button type="button" class="btn ghost" data-k="menu" aria-label="' + L("Menu", "Trình đơn") + '">☰</button>');
  put($("cyDock"), APPS.filter(function (x) { return has(x.id); }).map(function (x) { var n = fresh(x.id); return '<button type="button" class="d-' + x.id + '" data-a="app:' + x.id + '" aria-pressed="' + (x.id === ui.app) + '"><i aria-hidden="true">' + x.ic + "</i><span>" + T(x.n) + "</span>" + (x.id === "board" && G.got.length ? '<em>' + G.got.length + "</em>" : n ? '<em class="new">' + n + "</em>" : "") + "</button>"; }).join(""));
  var win = $("cyWin"), same = win.dataset.app === ui.app, old = $("cyIn") && same ? $("cyIn").value : ui.text[ui.app] || "", top = same ? win.scrollTop : 0;
  if (!same) { win.innerHTML = ""; win.__html = null; } win.dataset.app = ui.app;
  put(win, '<div class="cy-bar"><i></i><i></i><i></i><b>' + a.ic + " " + T(a.n) + "</b></div>" + (a.tip ? '<p class="cy-tip">' + T(a.tip) + "</p>" : "") + '<div class="cy-body">' + VIEW[ui.app]() + "</div>");
  if ($("cyIn")) $("cyIn").value = old; win.scrollTop = top; put($("cySide"), '<div class="cy-bar"><i></i><i></i><i></i><b>📌 ' + L("Evidence", "Bằng chứng") + "</b></div>" + boardView()); $("cyStage").dataset.app = ui.app;
}
function go(id) { if ($("cyIn")) ui.text[ui.app] = $("cyIn").value; ui.app = id; var c = current(id); if (c && id !== "chat") G.open[id + ":" + c.id] = 1; if (id === "files") items(id).forEach(function (f) { G.open["files:" + f.id] = 1; }); keep(); render(); $("cyWin").scrollTop = 0; }
var flashT = 0;
function flash(t, ms) { var f = $("cyFlash"); f.innerHTML = t; f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, ms || 4200); }
/* at: the place in a longer sheet stays where it was while only a choice changes */
/* while a window lies over the desk, the desk behind it cannot be reached, with the keyboard either */
function shade(on) { $("cyStage").querySelector(".cy-desk").inert = on; }
function over(h, at) { var o = $("cyOver"), same = !!at && at === o.dataset.at && !!o.firstChild, y = same ? o.firstChild.scrollTop : 0; if (h) $("cyFlash").hidden = true; o.dataset.at = at || ""; o.hidden = !h; o.innerHTML = h ? '<div class="cy-sheet' + (same ? " still" : "") + '" role="dialog" aria-modal="true" tabindex="-1">' + h + "</div>" : ""; if (h) { o.firstChild.focus({ preventScroll: true }); o.firstChild.scrollTop = y; } shade(!!h); if (!h && G && document.activeElement === document.body) $("cyWin").focus({ preventScroll: true }); }

/* ---------- finding something ---------- */
function pin(k, from) {
  if (!E.pin(G, k)) { flash(C.facts[k][0] + " " + L("You have this already.", "Bạn đã có rồi."), 1500); return; }
  keep(); var r = from && FX.rectOf(from), f = C.facts[k]; render(); FX.sound("evidence"); var to = document.querySelector('#cyDock .d-board'); if (!to || !to.offsetWidth) to = $("cySide"); if (r && FX.on()) FX.orbs(r, FX.rectOf(to), 2);
  flash("<b>" + f[0] + " " + T(f[1]) + "</b> " + T(f[2])); surprise();
}
/* the temptation of the case, then the message to the player: never two at once, and never over another window */
function surprise() {
  var g = G; setTimeout(function () { if (G !== g || !$("cyOver").hidden) return; if (got(C.line.at) && G.line === null) tempt(); else if (E.due(G)) lure(); }, FX.on() ? 1100 : 0);
}
/* a stranger is in the line: two red bars run over the window */
function breach() { if (!FX.on()) return; var d = document.createElement("div"); d.className = "cy-breach"; d.setAttribute("aria-hidden", "true"); d.innerHTML = "<i></i><i></i><b>" + L("UNKNOWN SIGNAL", "TÍN HIỆU LẠ") + "</b>"; $("cyStage").appendChild(d); setTimeout(function () { d.remove(); }, FX.dur(900)); }
function lure() {
  if (ui.again !== lure) breach(); ui.again = lure; var b = C.bait; FX.sound("swoosh"); over('<div class="cy-lure"><i>' + b.ic + "</i><span><small>" + L("Incoming, for you", "Tin đến, gửi cho bạn") + "</small><b>" + T(b.who) + "</b></span></div><p>" + T(b.t) + '</p><div class="cy-col">' + E.order(C.id + "bait", 3).map(function (i) { return btn("bait:" + i, T(b.o[i][0]), "ghost"); }).join("") + "</div>");
}
/* a page of manga: speed lines, the partner's face and the thought. A tap ends it */
function cut(im, big, small) {
  if (!FX.on()) return; var old = document.querySelector(".cy-cut"); if (old) old.remove(); var d = document.createElement("div"); d.className = "cy-cut"; d.innerHTML = '<i class="cy-speed"></i>' + K.pic(im) + "<p><b>" + big + "</b><small>" + small + "</small></p>";
  var end = function () { d.remove(); }; d.onclick = end; $("cyStage").appendChild(d); setTimeout(end, FX.dur(1800));
}
function skill() {
  var m = E.MATES[G.mate], r = E.help(G); if (!r) { flash(L("Not now: ", "Chưa được: ") + (G.mate === "conan" ? L("you do not hold a new pair yet. Find more first.", "bạn chưa có cặp nào mới. Hãy tìm thêm đã.") : L("there is nothing left to find for this skill.", "kỹ năng này không còn gì để tìm."))); return; }
  keep(); FX.sound("ability"); cut(m.im, T(m.say), T(m.s));
  if (r.pair) { ui.pair = r.pair; if (!$("cySide").offsetWidth) go("board"); render(); flash("💡 " + L("These two belong together: ", "Hai thứ này khớp nhau: ") + r.pair.map(function (k) { return "<b>" + T(C.facts[k][1]) + "</b>"; }).join(" + "), 7000); }
  else if (r.app) { ui.item[r.app] = r.item; ui.glow = r.row || "spot" + r.spot; go(r.app); var e = $("cyWin").querySelector(".glow"); if (e) e.scrollIntoView({ block: "center" }); }
  else if (r.hint) { render(); flash("💡 " + T(r.hint.t), 9000); } else { render(); flash("🧤 " + L("Two mistakes cost nothing in this case.", "Trong vụ này, hai lỗi không bị trừ điểm.")); }
}
function tempt() {
  ui.again = tempt; var o = E.order(C.id + "line", 2); over('<i class="cy-big" aria-hidden="true">⚖️</i><h3>' + L("A temptation", "Một cám dỗ") + "</h3><p>" + T(C.line.t) + '</p><div class="cy-col">' + o.map(function (i) { return btn("line:" + i, T(C.line.o[i][0]), "ghost"); }).join("") + "</div>");
}
function card(k) {
  if (ui.sel === null || !got(ui.sel)) { ui.sel = k; render(); return; } if (ui.sel === k) { ui.sel = null; render(); return; }
  var a = ui.sel, r = E.link(G, a, k); ui.sel = null; keep(); render();
  if (r === -1) { FX.sound("robbed"); flash("−" + E.PTS.slip + " · " + L("These two do not lead to anything new.", "Hai thứ này không dẫn đến điều gì mới.")); }
  else if (r === "near") flash("🤝 " + L("True, they belong together. But you knew that already: it proves nothing new.", "Đúng là chúng liên quan. Nhưng bạn đã biết rồi: không chứng minh thêm điều gì."), 3200);
  else if (r === "again") flash(L("You have tried this pair already.", "Bạn đã thử cặp này rồi."), 1800);
  else if (r) { ui.pair = null; FX.sound("insight"); cut(E.MATES[G.mate].im, T(C.facts[r][1]), L("One more piece of the truth", "Thêm một mảnh của sự thật")); surprise(); flash("<b>💡 " + T(C.facts[r][1]) + "</b> " + T(C.facts[r][2]), 7000); var e = document.querySelector('#cySide [data-u="' + r + '"], #cyWin [data-u="' + r + '"]'); if (e && e.offsetWidth && FX.on()) FX.burst(FX.rectOf(e)); }
}

/* ---------- the report ---------- */
function report() {
  ui.again = report; var n = C.q.length, s = ui.step, last = s === n, q = C.q[s], dots = '<div class="cy-steps" aria-hidden="true">' + C.q.concat([0]).map(function (x, i) { return '<i class="' + (i === s ? "on" : i < s ? "ok" : "") + '"></i>'; }).join("") + "</div>", h;
  if (!last) h = dots + "<h3>" + (s + 1) + ". " + T(q.q) + '</h3><div class="cy-opts">' + E.order(C.id + s, q.o.length).map(function (i) { return '<button type="button" data-a="ans:' + i + '" aria-pressed="' + (ui.ans[s] === i) + '">' + T(q.o[i]) + "</button>"; }).join("") + "</div><h4>📌 " + L("Which piece of evidence proves it best? (15 points with proof, 9 without)", "Bằng chứng nào chứng minh rõ nhất? (15 điểm nếu khớp, 9 nếu không)") + '</h4><div class="cy-proof">' + G.got.map(function (k) { return '<button type="button" data-a="proof:' + k + '" aria-pressed="' + (ui.proof[s] === k) + '" title="' + esc(T(C.facts[k][2])) + '">' + C.facts[k][0] + " " + T(C.facts[k][1]) + "</button>"; }).join("") + (G.got.length ? "" : "<p>" + L("You have no evidence yet.", "Bạn chưa có bằng chứng nào.") + "</p>") + "</div>";
  else h = dots + "<h3>🛡️ " + L("And next time? Choose the three protections that really help.", "Còn lần sau? Chọn ba cách bảo vệ thật sự có ích.") + '</h3><div class="cy-opts">' + E.order(C.id + "shield", C.shield.length).map(function (i) { return '<button type="button" data-a="shield:' + i + '" aria-pressed="' + (ui.shield.indexOf(i) > -1) + '">' + T(C.shield[i].t) + "</button>"; }).join("") + "</div>";
  over(h + '<div class="pbtns">' + btn("shut", L("Back to the desk", "Về bàn làm việc"), "ghost") + (s ? btn("step:-1", "←", "ghost", ' aria-label="' + L("Back", "Lùi") + '"') : "") + (last ? btn("send", "📤 " + L("Send the report", "Gửi báo cáo"), "gold", ui.shield.length === 3 ? "" : " disabled") : btn("step:1", L("Next", "Tiếp"), "gold", ui.ans[s] === undefined ? " disabled" : "")) + "</div>", "report" + s);
}
/* the way of the evidence, drawn from the first find to the conclusion */
function trace(good) {
  var k = G.got.slice(0, 14), n = Math.max(2, k.length), P = k.map(function (x, i) { return [20 + i * 360 / (n - 1), 45 + (i % 2 ? 22 : -20) * (i === k.length - 1 ? 0 : 1)]; });
  return '<svg class="cy-trace ' + (good ? "good" : "") + '" viewBox="0 0 400 90" aria-hidden="true"><path pathLength="100" d="M' + P.map(function (p) { return p[0].toFixed(0) + " " + p[1]; }).join("L") + '"/>' + P.map(function (p, i) { return '<g style="--n:' + i + '"><circle cx="' + p[0].toFixed(0) + '" cy="' + p[1] + '" r="13"/><text x="' + p[0].toFixed(0) + '" y="' + (p[1] + 5) + '" text-anchor="middle" font-size="13">' + C.facts[k[i]][0] + "</text></g>"; }).join("") + "</svg>";
}
/* the last scene: the black figure steps into the light, then he strikes once more. ally: whoever is found here is a friend, and the attack comes from Styx */
function reveal() {
  ui.again = reveal; over('<div class="cy-reveal">' + SHADOW + "<i></i></div><h3 class=\"cy-stamp good\">" + (C.ally ? L("You are alive!", "Anh còn sống!") : L("It was you!", "Chính là ngươi!")) + '</h3><p class="cy-score"><b class="cy-who">' + T(C.q[C.who].o[0]) + '</b></p><p class="cy-mid">' + (C.ally ? L("But his letter was followed. Somebody from Styx is knocking at your screen…", "Nhưng có kẻ lần theo lá thư của anh. Ai đó từ Styx đang gõ cửa màn hình bạn…") : L("The report is on its way. But one last window opens on your screen…", "Báo cáo đang được gửi đi. Nhưng một cửa sổ cuối cùng bật lên trên màn hình bạn…")) + '</p><div class="pbtns">' + btn("noduel", L("Straight to the result", "Xem ngay kết quả"), "ghost") + btn("duel", "⚔️ " + L("Stop the last attack", "Chặn đòn cuối"), "gold") + "</div>", "reveal");
}
var DU = null, FILES = {};
/* a script that is needed only now; ok(true) when it is there, however often it is asked for */
function load(f, ok) {
  var x = FILES[f]; if (x === 1) { ok(true); return; } if (x) { x.push(ok); return; } x = FILES[f] = [ok]; var e = document.createElement("script"); e.src = f;
  e.onload = function () { FILES[f] = 1; x.forEach(function (y) { y(true); }); }; e.onerror = function () { delete FILES[f]; e.remove(); x.forEach(function (y) { y(false); }); }; document.head.appendChild(e);
}
function duel() {
  var g = G; load("assets/cyber-duel.js", function (ok) {
    if (G !== g || DU) return; if (!ok || !window.CyberDuel) { result(); return; } var o = $("cyOver"); o.hidden = false; shade(true); $("cyFlash").hidden = true; ui.again = function () { if (DU) DU.draw(); };
    DU = CyberDuel({ box: o, id: C.duel || C.id, lvl: C.lvl, name: C.ally ? "Styx" : T(C.q[C.who].o[0]).split(",")[0], foe: SHADOW, me: K.pic(E.MATES[G.mate].im), calm: M.calm, FX: FX, L: L, T: T, done: function (h, calm) { DU = null; M.calm = calm; var was = earned(); if (h > 0) { M.duel[C.id] = Math.max(M.duel[C.id] || 0, calm ? Math.min(h, 2) : h); } keep(); result(); cheer(was); } });
  });
}
function earned() { return E.MEDALS.map(function (m) { return !!m[3](M); }); }
function cheer(was) { var n = E.MEDALS.filter(function (m, i) { return !was[i] && m[3](M); }); if (n.length) { FX.sound("badge"); toastMedal("🏅 " + L("New medal: ", "Huy chương mới: ") + n.map(function (m) { return "<b>" + m[0] + " " + T(m[1]) + "</b>"; }).join(" · ")); } }
function toastMedal(t) { if (G) flash(t, 6000); else { var e = $("cyNews"); if (e) { e.innerHTML = t; e.hidden = false; } } }
function send() {
  var was = earned();
  var s = ui.score = E.finish(G, ui.ans, ui.proof, ui.shield); M.best[C.id] = Math.max(M.best[C.id] || 0, s.total); if (s.solved) { M.solved[C.id] = 1; if (!G.miss && !G.hints.length && !G.sent) M.clean[C.id] = 1; } if (G.bait) M.bait[C.id] = 1; G.sent = (G.sent || 0) + 1; keep(); FX.sound(s.solved ? "insight" : "lose"); ui.was = was; if (s.solved) reveal(); else { result(); cheer(was); }
}
/* Operation Styx: the mask of this episode comes off; after the last one all eight lie on the bank */
function mask(i, on) { return '<svg class="cy-mask m' + i + (on ? " on" : "") + '" viewBox="0 0 40 46" aria-hidden="true"><path d="M4 8q16-9 32 0v14q-2 14-16 21Q6 36 4 22z"/><path class="e" d="' + ["M10 19q5-4 8 1-4 3-8-1zM30 19q-5-4-8 1 4 3 8-1z", "M9 17l9 4-8 1zM31 17l-9 4 8 1z", "M10 20h8M22 20h8", "M10 21q4-6 8 0zM30 21q-4-6-8 0z"][i % 4] + '"/><path class="m" d="' + ["M13 31q7 5 14 0", "M13 33l3-3 4 3 4-3 3 3", "M14 32h12", "M13 33q7-5 14 0"][i % 4] + '"/></svg>'; }
function unmask() { var end = C.ep === 8; return '<div class="cy-unmask' + (end ? " all" : "") + '"><div class="cy-fall">' + (end ? [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { return mask(i, true); }).join("") : mask(C.ep - 1, true)) + "</div><p>" + (end ? "<b>" + T(E.STYX.done) + "</b>" : L("A mask has fallen: ", "Một chiếc mặt nạ đã rơi: ") + "<b>" + T(C.piece) + "</b> · " + C.ep + "/8") + "</p></div>"; }
/* what this episode has taken away from M., and the country breathing again after the last one */
function piece() { if (C.saga === "u") return unmask(); return C.ep === 8 ? '<div class="cy-dawn">' + nation("end") + "<p><b>" + T(E.SAGA.done) + "</b></p></div>" : '<p class="cy-piece"><i>' + C.ic + "</i><span>" + L("Taken from M.’s machine: ", "Đã gỡ khỏi cỗ máy của M.: ") + "<b>" + T(C.piece) + "</b> · " + C.ep + "/8</span></p>"; }
function result() {
  ui.again = result; var s = ui.score, full = s.total === 100, open = full || M.best[C.id] === 100, row = function (l, n, m) { return "<div><dt>" + l + "</dt><dd>" + n + (m ? "/" + m : "") + "</dd></div>"; };
  var pts = s.q.reduce(function (a, x) { return a + (x === 2 ? E.PTS.q : x ? E.PTS.weak : 0); }, 0);
  over(trace(s.solved) + '<h3 class="cy-stamp ' + (s.solved ? "good" : "") + '">' + (s.solved ? L("Case closed", "Đã phá án") : L("The trail goes cold", "Mất dấu")) + '</h3><p class="cy-score"><b>' + s.total + "</b>/100 · " + T(E.rank(s.total)) + "</p>" +
    (s.solved ? C.end.map(function (p) { return "<p>" + T(p) + "</p>"; }).join("") + (C.ep ? piece() : bird() ? '<p class="cy-law">' + T(bird()) + "</p>" : "") : "<p>" + L("The police question the wrong person, and let them go with an apology. Your evidence is still on the desk: look again. (Each further report costs 5 points.)", "Cảnh sát thẩm vấn nhầm người, rồi thả ra kèm lời xin lỗi. Bằng chứng vẫn ở trên bàn: hãy xem lại. (Mỗi báo cáo gửi thêm mất 5 điểm.)") + "</p>") +
    '<dl class="cy-sum">' + row(L("Answers and proof", "Câu trả lời và bằng chứng"), pts, 60) + row("🛡️ " + L("Protection", "Bảo vệ"), s.shield, 15) + row("⚖️ " + L("Within the law", "Đúng luật"), s.law, 10) + row("🧤 " + L("Careful hands", "Cẩn thận"), s.care, 15) + (s.hints ? row("💡 " + L("Hints", "Gợi ý"), "−" + s.hints) : "") + (s.again ? row("📤 " + L("Earlier reports", "Các báo cáo trước"), "−" + s.again) : "") + (s.solved ? row("⚔️ " + L("Last attack", "Đòn cuối"), M.duel[C.id] ? "❤️".repeat(M.duel[C.id]) : "–") : "") + "</dl>" +
    "<h4>" + L("Your answers", "Câu trả lời của bạn") + '</h4><ul class="cy-rev">' + C.q.map(function (q, i) { var x = s.q[i]; return '<li class="' + (x === 2 ? "ok" : x ? "half" : "no") + '"><b>' + (x ? "✓ " : "✗ ") + T(q.q) + "</b> " + (open ? "<b>" + T(q.o[0]) + ".</b> " + T(q.w) : x === 2 ? L("Right, and proved.", "Đúng, và đã chứng minh.") : x ? L("Right, but this evidence does not prove it. ", "Đúng, nhưng bằng chứng này chưa chứng minh được. ") + T(q.look) : T(q.look)) + "</li>"; }).join("") + "</ul>" + (open ? "" : '<p class="cy-seal">🔏 ' + L("The full solution is opened at 100 points.", "Lời giải đầy đủ mở ra khi bạn đạt 100 điểm.") + "</p>") +
    "<h4>🛡️ " + L("Your protections", "Cách bảo vệ bạn chọn") + '</h4><ul class="cy-rev">' + ui.shield.map(function (i) { var x = C.shield[i]; return '<li class="' + (x.ok ? "ok" : "no") + '"><b>' + (x.ok ? "✓ " : "✗ ") + T(x.t) + ".</b> " + T(x.w) + "</li>"; }).join("") + "</ul><h4>📘 " + L("What this case teaches", "Vụ án này dạy điều gì") + '</h4><div class="cy-notes">' + C.notes.map(function (n) { return note(n); }).join("") + '</div><div class="pbtns">' + (full ? "" : btn("shut", L("Back to the desk", "Về bàn làm việc"), "ghost")) + (s.solved ? btn("duel", "⚔️ " + L("Duel", "Đấu"), "ghost") : "") + btn("again", "↻ " + L("Start this case afresh", "Làm lại từ đầu"), "ghost") + (C.ep && C.ep < 8 && s.solved ? btn("home", L("All cases", "Tất cả vụ án"), "ghost") + btn("nextep", L("Episode ", "Tập ") + (C.ep + 1) + " →", "gold") : btn("home", L("All cases", "Tất cả vụ án"), "gold")) + "</div>");
}

/* ---------- the menu, the handbook and the drill ---------- */
function note(n) { var x = E.NOTES[n], on = !!M.done[n]; return '<details class="cy-nt' + (on ? " done" : "") + '" data-n="' + n + '"><summary><i>' + x[0] + "</i><b>" + T(x[1]) + "</b>" + (on ? "<em>✓</em>" : "") + "</summary><p>" + T(x[2]) + '</p><label><input type="checkbox" data-done="' + n + '"' + (on ? " checked" : "") + "> <span><b>" + L("Do this today:", "Làm ngay hôm nay:") + "</b> " + T(x[3]) + "</span></label></details>"; }
/* the picture above the menu: a still net; only the small lights move, by transform and opacity alone */
/* the handbook: a home in the middle, eight things around it, and one light for each page. A light goes on when its small task has been done
   in real life. BK: what is open. It can stand twice on the page (menu, and the window at the desk), so every copy is drawn. */
var BK = { hub: 0, note: null };
function lit(h) { return h[3].filter(function (n) { return M.done[n]; }).length; }
function spot(i) { var a = (i * 45 - 90) * Math.PI / 180; return [50 + 37 * Math.cos(a), 50 + 37 * Math.sin(a)]; }
/* thin line drawings instead of pictures: envelope, key, eye, mask, magnifier, parcel, scales, shield */
var LINE = ["M3 6h18v12H3zM3 7l9 7 9-7", "M12 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM12 12h9v3M17 12v2.500", "M2 12q10-13 20 0-10 13-20 0zM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z", "M4 5q8 3 16 0v7q-2 8-8 8t-8-8zM7.500 11h3M13.500 11h3M9 15.500q3 1.500 6 0", "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zM14.500 14.500L21 21", "M12 3l9 5v8l-9 5-9-5V8zM3 8l9 5 9-5M12 13v8", "M12 4v16M7 20h10M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z", "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM12 8v8M8 12h8"];
function two(n) { return (n < 10 ? "0" : "") + n; }
function nodes() {
  return E.HUBS.map(function (y, i) { var p = spot(i), n = lit(y); return '<button type="button" class="cy-hub' + (n === y[3].length ? " full" : "") + '" style="left:' + p[0].toFixed(1) + "%;top:" + p[1].toFixed(1) + '%" data-a="hub:' + i + '" aria-pressed="' + (i === BK.hub) + '" aria-label="' + T(y[1]) + ", " + n + "/" + y[3].length + '"><i><svg viewBox="0 0 24 24"><path d="' + LINE[i] + '"/></svg></i><b>' + T(y[1]) + "</b><small>" + n + "/" + y[3].length + "</small></button>"; }).join("");
}
function chosen() { var h = E.HUBS[BK.hub]; return h[3].indexOf(BK.note) > -1 ? BK.note : h[3].filter(function (n) { return !M.done[n]; })[0] || h[3][0]; }
function leaf() {
  var h = E.HUBS[BK.hub], k = chosen(), x = E.NOTES[k], on = !!M.done[k], num = function (q) { return two(BK.hub + 1) + "." + (h[3].indexOf(q) + 1); };
  return '<p class="cy-hubt"><small>' + L("Node ", "Nút ") + two(BK.hub + 1) + " / 08</small><b>" + T(h[1]) + "</b><span>" + T(h[2]) + '</span></p><div class="cy-pages" role="group">' + h[3].map(function (q) { return '<button type="button" data-a="leaf:' + q + '" aria-pressed="' + (q === k) + '"' + (M.done[q] ? ' class="done"' : "") + "><i>" + num(q) + "</i>" + T(E.NOTES[q][1]) + "</button>"; }).join("") + '</div><article class="cy-lcard"><h3><i>' + num(k) + "</i>" + T(x[1]) + '</h3><p class="cy-like">' + T(E.LIKE[k]) + "</p><p>" + T(x[2]) + '</p><label><input type="checkbox" data-done="' + k + '"' + (on ? " checked" : "") + "> <span><b>" + L("Do this today:", "Làm ngay hôm nay:") + "</b> " + T(x[3]) + "</span></label></article>";
}
var NETS = [];
/* front: bring the chosen hub to the front. Each copy of the handbook keeps its frame; only what has changed is drawn anew */
function books(front) {
  var all = Object.keys(E.NOTES).length, d = Object.keys(E.NOTES).filter(function (n) { return M.done[n]; }).length; NETS = NETS.filter(function (n) { if (n.net.alive()) return true; n.net.stop(); return false; });
  document.querySelectorAll(".cy-book").forEach(function (b) {
    if (!b.firstChild) b.innerHTML = '<div class="cy-hud"><b></b><span></span><button type="button" data-a="next"></button><i><u></u></i></div><div class="cy-map"><i class="cy-sweep"></i><canvas aria-hidden="true"></canvas><div class="cy-nodes"></div></div><div class="cy-leaf"></div>';
    var u = b.firstChild; u.children[0].textContent = L("Knowledge network", "Mạng lưới tri thức"); u.children[1].textContent = d + "/" + all + " " + L("nodes secured", "nút đã bảo vệ"); u.children[2].textContent = L("What next?", "Làm gì tiếp?"); u.querySelector("u").style.transform = "scaleX(" + d / all + ")";
    put(b.querySelector(".cy-nodes"), nodes()); put(b.querySelector(".cy-leaf"), leaf()); var n = NETS.filter(function (x) { return x.b === b; })[0]; if (n) n.net.update(front); else if (window.CyberNet && b.offsetWidth) { n = { b: b, net: CyberNet({ map: b.querySelector(".cy-map"), lite: FX.lite, moving: function () { return FX.settings.anim !== false && !matchMedia("(prefers-reduced-motion:reduce)").matches; }, leaf: function (id) { BK = { hub: E.HUBS.findIndex(function (h) { return h[3].indexOf(id) > -1; }), note: id }; FX.sound("turn"); books(true); }, data: function () { return { hub: BK.hub, note: chosen(), hubs: E.HUBS.map(function (h) { return { pages: h[3].map(function (q) { return { id: q, name: T(E.NOTES[q][1]), on: !!M.done[q] }; }) }; }) }; } }) }; NETS.push(n); n.net.update(true); }
  });
}
function net() { if (!window.CyberNet) load("assets/cyber-net.js", function (ok) { if (ok) books(true); }); }
/* the banner of the first campaign: the chosen case, or the next one while an episode is chosen */
function hero(c) {
  var P = [[40, 150], [110, 70], [170, 165], [250, 95], [320, 170], [395, 55], [470, 140], [545, 80], [620, 160], [700, 60], [765, 130]];
  return '<svg class="cy-net" viewBox="0 0 800 210" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M40 150L110 70L170 165L250 95L320 170L395 55L470 140L545 80L620 160L700 60L765 130M110 70L250 95L395 55L545 80L700 60M40 150L170 165L320 170L470 140L620 160L765 130"/>' + P.map(function (p, i) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="' + (i % 3 ? 4 : 6) + '"/>'; }).join("") + "</svg>" + [0, 1, 2, 3].map(function (i) { return '<i class="cy-blip b' + i + '"></i>'; }).join("") + '<div class="cy-foe">' + SHADOW + '</div><div class="cy-chead"><small>' + L("Training campaign in eight cases", "Chiến dịch huấn luyện tám vụ án") + "</small><h2>" + T(E.CAMP.n) + "</h2></div>" + '<div class="cy-count3"><b>' + solvedN() + "/8</b><small>" + L("solved", "đã phá") + '</small></div><div class="cy-cap"><b>' + c.ic + " " + T(c.n) + "</b><p>" + T(c.sum) + "</p><small>" + "★".repeat(c.lvl) + " · 📘 " + T(c.teach) + "</small></div>";
}
/* the country as M. sees it: eight places, joined by lines. Red: still in M.'s hands; light: saved */
var LAND = '<path class="land" d="M72 6q9-3 16 3l5 9-6 6-9-1-5 5-6-4-1-9zM65 32l7-3 4 5-3 10 1 8-4 10-8 3-9 1-3 5-9 0-8 5-9-1-2-4 8-4 9-2 8-1 7-6 5-10zM36 72l9-3 6 2-6 5-8 2zM16 72l8-3 5 4-2 9-5 8-6-3-3-8z"/>';
/* id: two maps can stand on the page, and a pattern of a hidden picture is not drawn: each brings its own */
function nation(id) {
  var S = saga(), cur = S.filter(function (c) { return !M.solved[c.id]; })[0], way = S.map(function (c) { return c.place.join(" "); });
  return '<div class="cy-nat' + (M.solved.s8 ? " calm" : "") + '"><svg class="cy-nation" viewBox="0 0 104 100" aria-hidden="true"><defs><pattern id="cyg-' + id + '" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".55"/></pattern></defs>' + LAND.replace('class="land"', 'class="land" style="fill:url(#cyg-' + id + ')"') + '<path class="way" d="M' + way.join("L") + '"/>' + S.map(function (c) { var on = M.solved[c.id], now = c === cur; return '<g class="' + (on ? "ok" : now ? "now" : "far") + '" transform="translate(' + c.place.join(" ") + ')">' + '<circle class="pt" r="' + (now ? 2.4 : 1.8) + '"/></g>'; }).join("") + "</svg>" + S.map(function (c) { return (M.solved.s8 ? M.solved[c.id] : c === cur) ? '<i class="cy-ping" style="left:' + (c.place[0] / 1.04).toFixed(1) + "%;top:" + c.place[1] + '%"></i>' : ""; }).join("") + "</div>";
}
function saga() { return E.story("s"); }
function tale(c) { return c.saga === "u" ? E.STYX : E.SAGA; }
var DAYS = [67, 53, 40, 28, 21, 13, 6, 0];
/* the eight buttons of a story, and below them the chosen episode or the way on; c: only an episode of this story */
function episodes(S, c, cur, won) {
  return '<div class="cy-eps">' + S.map(function (x) {
    var k = locked(x), b = M.best[x.id]; return '<button type="button" data-a="case:' + x.id + '" aria-pressed="' + (x === c) + '"' + (k ? " disabled" : "") + ' class="' + (M.solved[x.id] ? "won" : "") + '"><i>' + (k ? "🔒" : x.ic) + "</i><span><b>" + x.ep + ". " + (k ? "· · ·" : T(x.n)) + "</b><small>" + T(x.date) + (b !== undefined ? " · " + b + "/100" : k ? "" : " · " + "★".repeat(x.lvl)) + "</small></span></button>"; }).join("") + "</div>" + (c ? '<div class="cy-epcard"><p><b>' + c.ic + " " + T(c.n) + ".</b> " + T(c.sum) + "</p><small>📘 " + T(c.teach) + "</small></div>" + gobar(c) : '<div class="cy-go">' + btn("case:" + cur.id, "▶ " + (won === 8 ? L("Play an episode again", "Chơi lại một tập") : won ? L("Go on with episode ", "Tiếp tục tập ") + cur.ep : L("Begin the series", "Bắt đầu loạt truyện")), "cy-play") + "</div>");
}
function series(c) {
  if (c.saga !== "s") c = null; var S = saga(), won = S.filter(function (x) { return M.solved[x.id]; }).length, cur = c || S[Math.min(7, won)], left = won === 8 ? null : DAYS[won];
  return '<section class="cy-saga"><div class="cy-smap">' + nation("menu") + '<div class="cy-count2"><b>' + (left === null ? "✓" : left ? left : "18:00") + "</b><small>" + (left === null ? L("the country is safe", "đất nước an toàn") : left ? L("days until 20 March", "ngày nữa đến 20 tháng 3") : L("today", "hôm nay")) + '</small></div><div class="cy-machine"><b>' + L("M.’s machine", "Cỗ máy của M.") + "</b>" + S.map(function (x) { var on = M.solved[x.id]; return '<span class="' + (on ? "on" : "") + '">' + (on ? "✓ " + T(x.piece) : "?") + "</span>"; }).join("") + '</div></div><div class="cy-sbody"><small class="cy-tag">' + L("A story in eight episodes", "Câu chuyện tám tập") + "</small><h2>" + T(E.SAGA.n) + "</h2><p>" + T(won === 8 ? E.SAGA.done : E.SAGA.sum) + '</p>' + episodes(S, c, cur, won) + "</div></section>";
}
/* the way down to Styx: eight landings below the city, and the boat waits at the next one */
function shaft(won) {
  var h = "", i, y, at = Math.min(won, 7); for (i = 0; i < 8; i++) { y = 52 + i * 27; h += '<g class="' + (i < won ? "ok" : i === at ? "now" : "far") + '"><path d="M' + (i % 2 ? "150 " + y + "h74" : "36 " + y + "h74") + '"/><circle cx="' + (i % 2 ? 187 : 73) + '" cy="' + (y - 6) + '" r="4"/></g>'; }
  y = 52 + at * 27;
  return '<div class="cy-well"><svg class="cy-shaft" viewBox="0 0 260 300" aria-hidden="true"><path class="town" d="M0 34h260V26h-14V10h-16v16h-12V4h-20v22h-18v-10h-14v10h-22V2h-18v24h-16V12h-20v14H66V6H48v20H34V14H18v12H0z"/><path class="wall" d="M36 34v240M224 34v240"/><path class="rope" d="M130 34V' + (y - 24) + '"/>' + h + '</svg><i class="cy-tide"></i><i class="cy-tide"></i><div class="cy-boat" style="top:' + (y / 3).toFixed(1) + '%"><i></i><svg viewBox="-24 -30 48 42"><path d="M-22 0h44l-8 9h-28z"/><path d="M-9 0v-14q6-8 12 0V0z"/><circle cx="-3" cy="-20" r="5"/><path class="pole" d="M14 0v-14"/><circle class="lamp" cx="14" cy="-18" r="3.500"/></svg></div></div>';
}
function styx(c) {
  if (c.saga !== "u") c = null; var S = E.story("u"), won = S.filter(function (x) { return M.solved[x.id]; }).length, cur = c || S[Math.min(7, won)];
  return '<section class="cy-saga cy-styx' + (won === 8 ? " calm" : "") + '"><div class="cy-smap">' + shaft(won) + '<div class="cy-count2"><b>' + won + "/8</b><small>" + L(won === 1 ? "mask lifted" : "masks lifted", "mặt nạ đã lật") + '</small></div><div class="cy-masks">' + S.map(function (x, i) { var on = M.solved[x.id]; return "<span>" + mask(i, on) + "<small>" + (on ? T(x.piece) : "?") + "</small></span>"; }).join("") + '</div></div><div class="cy-sbody"><small class="cy-tag">' + L("A story in eight episodes", "Câu chuyện tám tập") + "</small><h2>" + T(E.STYX.n) + "</h2><p>" + T(won === 8 ? E.STYX.done : E.STYX.sum) + "</p>" + episodes(S, c, cur, won) + "</div></section>";
}
function gobar(c) { var going = M.open[c.id] && (M.open[c.id].got || []).length; return '<div class="cy-go">' + btn("play", waiting === c.id ? "📡 " + L("Loading…", "Đang tải…") : "▶ " + (going ? L("Continue the case", "Tiếp tục vụ án") : c.ep ? L("Start episode ", "Bắt đầu tập ") + c.ep : L("Open the case", "Mở vụ án")), "cy-play", waiting ? " disabled" : "") + (going ? btn("anew", "↻ " + L("Start afresh", "Làm lại từ đầu"), "ghost") : "") + "</div>" + (going ? "" : '<h2 class="cy-h2">' + L("Who sits beside you?", "Ai ngồi cạnh bạn?") + "</h2>" + mates()); }
function mates() { return '<div class="cy-mates" role="group" aria-label="' + L("Partner", "Cộng sự") + '">' + Object.keys(E.MATES).map(function (k) { var m = E.MATES[k]; return '<button type="button" data-a="mate:' + k + '" aria-pressed="' + (M.mate === k) + '">' + K.pic(m.im) + "<span><b>" + T(m.n) + ": " + T(m.s) + "</b><small>" + T(m.d) + "</small></span></button>"; }).join("") + "</div>"; }
function medals() { var h = earned(); return '<p class="cy-prog"><b>' + T(E.titleOf(M)) + "</b> · " + h.filter(Boolean).length + "/" + h.length + " " + L("medals", "huy chương") + '</p><div class="cy-medals">' + E.MEDALS.map(function (m, i) { return '<div class="' + (h[i] ? "on" : "") + '"><i aria-hidden="true">' + m[0] + "</i><b>" + T(m[1]) + "</b><small>" + (h[i] ? "✓ " : "") + T(m[2]) + "</small></div>"; }).join("") + "</div>"; }
function campaign(c) {
  var l = E.base(), next = l.filter(function (x) { return !M.solved[x.id] && !locked(x); })[0], cur = c.ep ? next || l[0] : c;
  return '<section class="cy-camp"><div class="cy-hero">' + hero(cur) + '</div><div class="cy-cbody"><p>' + T(next ? E.CAMP.sum : E.CAMP.done) + '</p><div class="cy-cases">' + l.map(function (x) { var k = locked(x), b = M.best[x.id]; return '<button type="button" class="cy-case" data-a="case:' + x.id + '" aria-pressed="' + (x === c) + '"' + (k ? " disabled" : "") + ">" + K.pic(x.img) + "<span><b>" + (k ? "🔒 " : "") + T(x.n) + "</b><small>" + (k ? L("Solve any three cases first", "Hãy phá ba vụ bất kỳ trước") : T(x.teach)) + "</small><em>" + "★".repeat(x.lvl) + (b !== undefined ? " · " + (M.solved[x.id] ? "✓ " : "") + b + "/100" : "") + "</em></span></button>"; }).join("") + "</div>" + (bird() ? '<p class="cy-birds">' + T(bird()) + "</p>" : "") + (c.ep ? '<div class="cy-go">' + btn("case:" + cur.id, "▶ " + (next ? T(cur.n) : L("Play a case again", "Chơi lại một vụ")), "cy-play") + "</div>" : gobar(c)) + "</div></section>";
}
function menu() {
  if (G) return; var c = E.of(M.pick); if (locked(c)) { c = c.ep ? E.of(c.saga + "1") : E.CASES[0]; M.pick = c.id; }
  $("cySetup").hidden = $("cyStyx").hidden = false; put($("cySetup"), campaign(c)); put($("cySaga"), series(c)); put($("cyStyx"), styx(c));
  put($("cyMedals"), medals()); books(); drill(); levers();
}
var DR = null;
function today() { var d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5); }
function drill() {
  var box = $("cyDrill"), t = today(), D = M.day, did = D && D.last === t, run_ = D && D.last >= t - 1 ? D.n : 0;
  if (!DR) { put(box, "<p>" + L("Messages from real life. Trust it, or is it a trap?", "Những tin nhắn như ngoài đời. Tin được, hay là bẫy?") + '</p><p class="cy-streak">🔥 ' + run_ + " " + L(run_ === 1 ? "day in a row" : "days in a row", "ngày liền") + (did ? " · ✓ " + L("done for today", "hôm nay xong rồi") : "") + (M.drill ? " · 📨 " + M.drill + "/8" : "") + '</p><div class="pbtns">' + btn("daily", "📅 " + L("Today’s five", "Năm tin hôm nay")) + btn("drill", "📨 " + L("Eight at random", "Tám tin bất kỳ"), "ghost") + "</div>"); return; }
  var N = DR.list.length; if (DR.i >= N) { put(box, '<p class="cy-score"><b>' + DR.ok + "</b>/" + N + "</p><p>" + (DR.ok === N ? L("Nobody fools you today.", "Hôm nay không ai lừa được bạn.") : L("Every mistake here is one that you will not make out there.", "Mỗi lần sai ở đây là một lần không sai ngoài kia.")) + "</p>" + btn("stopdrill", L("Done", "Xong"))); return; }
  var m = E.DRILL[DR.list[DR.i]], a = DR.said; put(box, '<small class="cy-num">' + (DR.i + 1) + "/" + N + '</small><div class="cy-msg"><i>' + m[0] + "</i><span><b>" + T(m[1]) + "</b><br>" + T(m[2]) + "</span></div>" + (a === null ? '<div class="pbtns">' + btn("say:0", "👍 " + L("I trust it", "Tin được"), "ghost") + btn("say:1", "🪤 " + L("It’s a trap", "Là bẫy"), "ghost") + "</div>" : '<p class="cy-ans ' + (a === m[3] ? "ok" : "no") + '"><b>' + (a === m[3] ? "✓ " + L("Right!", "Đúng!") : "✗ " + (m[3] ? L("It was a trap.", "Đó là bẫy.") : L("This one was honest.", "Tin này là thật."))) + "</b> " + T(m[4]) + "</p>" + btn("more", L("Next", "Tiếp"))));
}
function startDrill(day) {
  var pool = E.DRILL.map(function (x, i) { return i; }), l = [], bad = 0; if (day) l = E.daily(today()); else while (l.length < 8) { var i = pool.splice(Math.floor(Math.random() * pool.length), 1)[0], b = E.DRILL[i][3]; /* always some honest ones, or "trap" would be the answer to everything */ if (b && bad === 5) continue; bad += b; l.push(i); }
  DR = { list: l, i: 0, ok: 0, said: null, day: day ? today() : 0 }; drill();
}
function more() {
  DR.i++; DR.said = null; if (DR.i >= DR.list.length) { var was = earned(); if (DR.day) M.day = E.streak(M.day, DR.day); else M.drill = Math.max(M.drill, DR.ok); keep(); cheer(was); put($("cyMedals"), medals()); } drill();
}

/* which lever is being pulled? Six sentences, each lever once, in any order */
var LV = null;
function levers() {
  var box = $("cyLever"), K6 = Object.keys(E.LEVERS); if (!LV) { put(box, "<p>" + L("Six sentences, six ways to steer you. Which lever is being pulled?", "Sáu câu nói, sáu cách điều khiển bạn. Đòn bẩy nào đang bị kéo?") + (M.lever ? " <b>🎛️ " + M.lever + "/6</b>" : "") + "</p>" + btn("lever", "🎛️ " + L("Start", "Bắt đầu"))); return; }
  if (LV.i >= LV.list.length) { put(box, '<p class="cy-score"><b>' + LV.ok + "</b>/6</p><p>" + L("Whoever knows the lever feels the hand on it.", "Ai nhận ra đòn bẩy sẽ cảm thấy bàn tay đang đặt lên nó.") + "</p>" + btn("stoplever", L("Done", "Xong"))); return; }
  var m = E.LINES[LV.list[LV.i]], a = LV.said; put(box, '<small class="cy-num">' + (LV.i + 1) + '/6</small><div class="cy-msg"><i>🗣️</i><span>' + T(m[0]) + '</span></div><div class="cy-levers">' + K6.map(function (k) { var v = E.LEVERS[k]; return '<button type="button" data-a="pull:' + k + '"' + (a ? " disabled" : "") + ' class="' + (a ? k === m[1] ? "right" : k === a ? "wrong" : "off" : "") + '"><b>' + v[0] + " " + T(v[1]) + "</b><small>" + T(v[2]) + "</small></button>"; }).join("") + "</div>" + (a ? '<p class="cy-ans ' + (a === m[1] ? "ok" : "no") + '"><b>' + (a === m[1] ? "✓ " + L("Right!", "Đúng!") : "✗ " + T(E.LEVERS[m[1]][1]) + ".") + "</b> " + T(m[2]) + "</p>" + btn("nextlever", L("Next", "Tiếp")) : ""));
}
function startLevers() {
  var r = function (n) { return Math.floor(Math.random() * n); }, l = Object.keys(E.LEVERS).map(function (k) { var p = E.LINES.map(function (x, i) { return i; }).filter(function (i) { return E.LINES[i][1] === k; }); return p[r(p.length)]; }); for (var i = l.length - 1; i > 0; i--) { var j = r(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; }
  LV = { list: l, i: 0, ok: 0, said: null }; levers();
}
function pull(k) { if (!LV || LV.said) return; LV.said = k; if (k === E.LINES[LV.list[LV.i]][1]) { LV.ok++; FX.sound("ready"); } else FX.sound("robbed"); levers(); }
function nextLever() { LV.i++; LV.said = null; if (LV.i >= LV.list.length) { var was = earned(); M.lever = Math.max(M.lever, LV.ok); keep(); cheer(was); put($("cyMedals"), medals()); } levers(); }

/* a title that is being decrypted: every letter falls into its place. The real words are there from the start for screen readers */
function crack(el) {
  if (!el || !FX.on()) return; var t = el.textContent, G_ = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#%&", n = 0, max = 18; el.setAttribute("aria-label", t);
  (function step() { if (!el.isConnected) return; var k = Math.floor(n / max * t.length); el.textContent = n >= max ? t : t.slice(0, k) + t.slice(k).replace(/[^\s]/g, function () { return G_[Math.floor(Math.random() * G_.length)]; }); if (n++ < max) setTimeout(step, FX.dur(38)); })();
}
/* the desk starts up and the telephone rings; a tap goes straight on */
function opening() {
  ui.again = opening; var m = E.MATES[G.mate], l = ["AGASA-OS 4.8.6.9", L("network: isolated ✓", "mạng: đã cách ly ✓"), L("police line: open ✓", "đường dây cảnh sát: đã mở ✓"), L("partner: ", "cộng sự: ") + T(m.n) + " ✓"];
  over('<div class="cy-boot"><pre aria-hidden="true">' + l.map(function (x, i) { return '<span style="--n:' + i + '">&gt; ' + x + "</span>"; }).join("") + '</pre><div class="cy-call">' + K.pic(C.img) + "<span><small>📡 " + (C.ep ? T(tale(C).n) + " · " + L("Episode ", "Tập ") + C.ep + "/8 · " + T(C.date) : L("Incoming case", "Vụ án mới")) + " · " + "★".repeat(C.lvl) + "</small><b>" + C.ic + " " + T(C.n) + "</b><em>" + T(C.sum) + '</em></span></div></div><div class="pbtns">' + btn("shut", "📞 " + L("Take the case", "Nhận vụ án"), "gold") + "</div>", "open"); $("cyOver").querySelector(".gold").focus({ preventScroll: true }); setTimeout(function () { crack($("cyOver").querySelector(".cy-call b")); }, FX.on() ? FX.dur(1000) : 0);
}

/* ---------- opening and leaving a case ---------- */
var waiting = "";
function play(anew) {
  var c = E.of(M.pick); if (locked(c)) return;
  if (!c.facts) { if (waiting) return; waiting = c.id; menu(); load(c.file, function (ok) { var same = waiting === c.id && M.pick === c.id; waiting = ""; if (ok && c.facts && same && !G) play(anew); else { menu(); if (!ok) toastMedal("📡 " + L("The episode could not be loaded. Check your connection and try again.", "Không tải được tập này. Hãy kiểm tra kết nối rồi thử lại.")); } }); return; }
  C = c; if (DU) { DU.stop(); DU = null; } G = anew ? E.start(C.id, M.mate) : sound(C.id); if (!G.got.length && !G.sent && !G.used) G.mate = M.mate;  M.open[C.id] = G; keep();
  ui = { app: "brief", item: {}, text: {}, sel: null, kind: "b64", step: 0, ans: [], proof: [], shield: [], again: null }; $("cyWin").dataset.app = ""; $("cyStage").classList.remove("idle"); over("");
  if (!K.on()) K.enter($("cyStage"), { pages: pages, music: function () { return "cyber"; }, changed: function () { if (G) render(); }, onLeave: function () { if (DU) { DU.stop(); DU = null; } $("cyStage").classList.add("idle"); G = C = null; over(""); $("cyFlash").hidden = true; menu(); $({ s: "cySaga", u: "cyStyx" }[E.of(M.pick).saga] || "cySetup").scrollIntoView({ block: "start" }); } });
  $("cySetup").hidden = $("cyStyx").hidden = true; render(); $("cyWin").focus({ preventScroll: true }); FX.sound("draw"); if (!G.got.length) opening(); load("assets/cyber-duel.js", function () {});
}
function pages() { return [{ l: L("Handbook", "Cẩm nang"), h: function () { setTimeout(function () { books(true); net(); }, 0); return '<div class="cy-book"></div>'; } }, { l: L("How to play", "Cách chơi"), h: function () { return $("cyRules").innerHTML; } }]; }

/* ---------- clicks, keys and forms ---------- */
function run(kind, v) {
  v = v.trim(); if (!v) return; if (kind === "web") { ui.q = v; ui.page = null; } else if (kind === "who") ui.who = v; else if (kind === "people") ui.who2 = v; else if (kind === "code") ui.code = v; else if (kind === "pass") ui.pw = v; FX.sound("turn"); render(); $("cyWin").scrollTop = 0;
}
$("cyStage").addEventListener("submit", function (e) { e.preventDefault(); if (G) run(e.target.dataset.f, $("cyIn").value); });
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("#cyStage [data-a],#cySetup [data-a],#cySaga [data-a],#cyStyx [data-a],#cyDrill [data-a],#cyLever [data-a],#cyBook [data-a]"); if (!b || b.disabled) return; var p = b.dataset.a, i = p.indexOf(":"), a = i < 0 ? p : p.slice(0, i), v = i < 0 ? "" : p.slice(i + 1), inp = $("cyIn"), s;
  if (a === "case") { M.pick = v; keep(); FX.sound("turn"); menu(); if (E.of(v).ep) load(E.of(v).file, function () {}); } else if (a === "play") play(); else if (a === "anew") { if (b.dataset.sure) play(true); else { b.dataset.sure = 1; b.textContent = L("Really? Your evidence will be gone", "Chắc chứ? Bằng chứng sẽ mất"); } }
  else if (a === "mate") { M.mate = v; keep(); FX.sound("turn"); menu(); } else if (a === "drill" || a === "daily") startDrill(a === "daily"); else if (a === "stopdrill") { DR = null; menu(); } else if (a === "say") { DR.said = +v; if (DR.said === E.DRILL[DR.list[DR.i]][3]) { DR.ok++; FX.sound("ready"); } else FX.sound("robbed"); drill(); } else if (a === "more") more(); else if (a === "hub") { BK = { hub: +v, note: null }; FX.sound("turn"); books(true); } else if (a === "leaf") { BK.note = v; FX.sound("turn"); books(); }
  else if (a === "next") { var open_ = Object.keys(E.NOTES).filter(function (n) { return !M.done[n] && n !== BK.note; }), nx = open_[Math.floor(Math.random() * open_.length)]; if (nx) { BK = { hub: E.HUBS.findIndex(function (h) { return h[3].indexOf(nx) > -1; }), note: nx }; FX.sound("ability"); books(true); } }
  else if (a === "lever") startLevers(); else if (a === "pull") pull(v); else if (a === "nextlever") nextLever(); else if (a === "stoplever") { LV = null; menu(); }
  if (!G) return;
  if (a === "app") go(v); else if (a === "item") { ui.item[ui.app] = v; go(ui.app); } else if (a === "pin") pin(v, b);
  else if (a === "row") { s = v.split("/"); var r = C.sheets.filter(function (x) { return x.id === s[0]; })[0].rows[+s[1]]; if (r.k) pin(r.k, b); else if (E.slip(G, v)) { keep(); FX.sound("robbed"); render(); flash("−" + E.PTS.slip + " · " + T(r.ok)); } }
  else if (a === "real") { G.open["real:" + v] = 1; keep(); render(); }
  else if (a === "spot") { s = current("photo"); var sp = s.spots[+v]; G.open["spot:" + s.id + v] = 1; ui.say = [s.id, "<b>" + T(sp.n) + ":</b> " + T(sp.k ? C.facts[sp.k][2] : sp.t)]; keep(); if (sp.k && !got(sp.k)) pin(sp.k, b); else render(); }
  else if (a === "nospot") { ui.say = [current("photo").id, L("Nothing special here.", "Chỗ này không có gì đặc biệt.")]; render(); }
  else if (a === "rev") { G.open["rev:" + current("photo").id] = 1; keep(); FX.sound("turn"); render(); }
  else if (a === "cmp") { G.open["cmp:" + v] = 1; keep(); var f = C.files.filter(function (x) { return x.id === v; })[0]; if (f.k && !got(f.k)) pin(f.k, b); else render(); }
  else if (a === "use") { if (inp) { inp.value = ui.app === "web" && / /.test(v) ? '"' + v + '"' : v; if (ui.app === "code" && /%[0-9A-F]{2}/.test(v)) ui.kind = "url";  run(ui.app, inp.value); } }
  else if (a === "op") { var t = inp.value.trim(); inp.value = v === "q" ? '"' + t.replace(/"/g, "") + '"' : v === "site" ? (t ? t + " " : "") + "site:" : v === "pdf" ? (t ? t + " " : "") + "filetype:pdf" : (t ? t + " " : "") + "-"; inp.focus(); if (v === "q" && t || v === "pdf" && t) run("web", inp.value); else if (v === "q") inp.setSelectionRange(1, 1); }
  else if (a === "open") { ui.page = C.pages.concat(E.COMMON).filter(function (x) { return x.u === v; })[0]; G.open["web:" + v] = 1; keep(); render(); $("cyWin").scrollTop = 0; } else if (a === "results") { ui.page = null; render(); }
  else if (a === "kind") { ui.kind = v; if (inp.value.trim()) ui.code = inp.value.trim(); render(); } else if (a === "ask") { G.open["ask:" + current("chat").id + ":" + v] = 1; keep(); FX.sound("turn"); render(); s = $("cyWin").querySelector(".cy-chat p:last-child"); if (s) s.scrollIntoView({ block: "nearest" }); }
  else if (a === "card") card(v); else if (a === "skill") skill(); else if (a === "sus") { G.sus[v] = ((G.sus[v] || 0) + 1) % 3; keep(); FX.sound("turn"); render(); } else if (a === "duel") duel(); else if (a === "noduel") { result(); cheer(ui.was); }
  else if (a === "bait") { var bt = C.bait.o[+v]; if (E.bait(G, +v) === null) return; keep(); FX.sound(bt[1] ? "ready" : "robbed"); ui.again = null; over('<i class="cy-big" aria-hidden="true">' + (bt[1] ? "🛡️" : "🪤") + "</i><h3>" + (bt[1] ? L("Seen through!", "Bị bạn nhìn thấu!") : L("That was a trap", "Đó là một cái bẫy")) + "</h3><p>" + T(bt[2]) + (bt[1] ? "" : " <b>−" + E.PTS.slip + "</b>") + '</p><div class="pbtns">' + btn("shut", L("Go on", "Tiếp tục"), "gold") + "</div>"); render(); }
  else if (a === "hint") { var was = E.cost(G), h = E.hint(G); keep(); FX.sound("ability"); flash(h ? "💡 " + T(h.t) + (h.paid > was ? " <small>(−" + E.PTS.hint + ")</small>" : "") : "💡 " + L("You have everything that you need. Write your report!", "Bạn đã có đủ mọi thứ. Hãy viết báo cáo!"), 9000); }
  else if (a === "report") { ui.step = 0; report(); } else if (a === "shut") { ui.again = null; over(""); render(); if (G.got.length) surprise(); } else if (a === "step") { ui.step += +v; report(); } else if (a === "ans") { ui.ans[ui.step] = +v; report(); } else if (a === "proof") { ui.proof[ui.step] = ui.proof[ui.step] === v ? undefined : v; report(); }
  else if (a === "shield") { var n = ui.shield.indexOf(+v); if (n > -1) ui.shield.splice(n, 1); else if (ui.shield.length < 3) ui.shield.push(+v); report(); } else if (a === "send") { if (ui.shield.length === 3) send(); }
  else if (a === "line") { var o = C.line.o[+v]; G.line = !!o[1]; keep(); FX.sound(o[1] ? "ready" : "robbed"); ui.again = null; over('<i class="cy-big" aria-hidden="true">' + (o[1] ? "👍" : "🚫") + "</i><p>" + T(o[2]) + '</p><div class="pbtns">' + btn("shut", L("Go on", "Tiếp tục"), "gold") + "</div>"); }
  else if (a === "nextep") { var nx_ = C.saga + (C.ep + 1); K.leave(); M.pick = nx_; keep(); play(); } else if (a === "again") play(true); else if (a === "home") K.leave();
});
document.addEventListener("change", function (e) {
  var n = e.target.dataset && e.target.dataset.done; if (!n || !E.own(E.NOTES, n)) return; var was = earned(); if (e.target.checked) { M.done[n] = 1; FX.sound("badge"); } else delete M.done[n]; keep();
  var d = e.target.closest(".cy-nt"); if (d) d.classList.toggle("done", e.target.checked); if (e.target.closest(".cy-book")) BK.note = n; books(); if (!G) { put($("cyMedals"), medals()); cheer(was); }
});
/* Escape closes what may be closed; a question that waits for an answer stays */
document.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !G || DU || $("cyOver").hidden) return; var b = $("cyOver").querySelector("[data-a=shut]"); if (b) { e.stopPropagation(); b.click(); } });
document.addEventListener("conan-lang", function () { if (!G) { menu(); return; } render(); if (!$("cyOver").hidden && ui.again) ui.again(); });
/* nothing moves while nobody can see it */
var SEEN = window.IntersectionObserver ? new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.classList.toggle("rest", !x.isIntersecting); }); }) : null; if (SEEN) ["cySetup", "cySaga", "cyStyx", "cyBook"].forEach(function (x) { SEEN.observe($(x)); });
/* the network is fetched when the handbook comes near */
if (window.IntersectionObserver) { var NEAR = new IntersectionObserver(function (l) { if (l[l.length - 1].isIntersecting) { NEAR.disconnect(); net(); } }, { rootMargin: "500px" }); NEAR.observe($("cyBook")); } else net();
menu();
})();
