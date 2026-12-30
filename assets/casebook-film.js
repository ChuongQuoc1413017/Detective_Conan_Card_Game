/* The Beika Casebook: the cinema. A silent film for every case, and one for the whole of The Journey: people who move, music and short captions, no voice.
   Nothing is a video file. Every picture is drawn from the script (casebook-reels.js, casebook-reels-j.js) for one moment of the film, so it can be
   stopped, wound back, shown in both languages and watched offline.
   Who may see a film is decided in casebook-data.js: films() and saga(). Fetched only when somebody wants to watch.

   A script: reel("case", { id: "look" }, [[set, what happens, English, Vietnamese], …])
   - look: hair style/color, clothes/color, and what else: hat/… cap/… glasses beard/… kid old big tan brown
   - set: a base (room, stone, city, sea …), then things in it (win, shelf, moon …), weather, light (night, dusk …), camera (in, out, close, f30: looks at 30 percent)
     and music (tense, reveal, end, m:name). A slash gives a color or a number
   - what happens, separated by ";": a person: id x pose, or id 20>60 walk>point; +🗝️ in the hand, =❗ a bubble, ~dark a shadow, ~stone, ~ghost, < or > where they look, @.3 later, *1.2 larger, x,y above the floor
     a thing: *🎈 x,y size and how it moves (float spin melt grow fade show fall swing glow shake); names made of letters are drawn below (THINGS)
   Everything goes from 0 to 100 across, and upward from the floor. */
(function (root) {
"use strict";
var W = 960, H = 540, FL = 452, INK = "#10121f", c = null, REELS = {}, PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
function lerp(a, b, k) { return a + (b - a) * k; }
function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }
function dice(s) { return function () { s = (s * 48271) % 2147483647; return s / 2147483647; }; }
/* lighter (k above 0) or darker */
function shade(h, k) { if (h.length === 4) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; var n = parseInt(h.slice(1), 16), f = function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }; return "rgb(" + f(n >> 16) + "," + f(n >> 8 & 255) + "," + f(n & 255) + ")"; }
function R(x, y, w, h, f) { c.fillStyle = f; c.fillRect(x, y, w, h); }
function O(x, y, r, f, ry) { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, r, ry || r, 0, 0, 7); c.fill(); }
function poly(p, f, line, w) { c.beginPath(); for (var i = 0; i < p.length; i += 2) c[i ? "lineTo" : "moveTo"](p[i], p[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (line) { c.strokeStyle = line; c.lineWidth = w || 3; c.lineJoin = "round"; c.stroke(); } }
function line(p, f, w) { c.beginPath(); for (var i = 0; i < p.length; i += 2) c[i ? "lineTo" : "moveTo"](p[i], p[i + 1]); c.strokeStyle = f; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.stroke(); }
function box(x, y, w, h, r, f, l, lw) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (l) { c.strokeStyle = l; c.lineWidth = lw || 3; c.stroke(); } }
function fall(y0, y1, l) { var g = c.createLinearGradient(0, y0, 0, y1); l.forEach(function (x, i) { g.addColorStop(i / (l.length - 1), x); }); return g; }
/* a soft light. In the browser each color is painted once, as a small picture that is stretched: a new gradient for every lamp in every frame costs far more */
var SPOTS = {};
function canvas(w, h) { var e = document.createElement("canvas"); e.width = w; e.height = h; return e; }
function soft(g, r, col) { var a = g.createRadialGradient(r, r, 0, r, r, r); a.addColorStop(0, col); a.addColorStop(1, "rgba(0,0,0,0)"); return a; }
function glow(x, y, r, col, a) {
  c.save(); c.globalAlpha *= a === undefined ? 1 : a; c.globalCompositeOperation = "lighter"; var e = SPOTS[col], g;
  if (!e && typeof document !== "undefined") { e = SPOTS[col] = canvas(128, 128); g = e.getContext("2d"); g.fillStyle = soft(g, 64, col); g.fillRect(0, 0, 128, 128); }
  if (e) c.drawImage(e, x - r, y - r, r * 2, r * 2); else { c.translate(x - r, y - r); c.fillStyle = soft(c, r, col); c.fillRect(0, 0, r * 2, r * 2); } c.restore();
}
/* in a hand or a bubble: a picture sign, or one of the THINGS */
function sign(e, x, y, s) { if (!/^[a-z]/.test(e)) { emoji(e, x, y, s); return; } var i = e.indexOf("/"); c.save(); c.translate(x, y); THINGS[i > 0 ? e.slice(0, i) : e](s, i > 0 ? e.slice(i + 1) : "", .5, 0); c.restore(); }
function emoji(e, x, y, s) { c.font = Math.round(s) + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#fff"; c.fillText(e, x, y); }
function words(t, x, y, s, f, weight) { c.font = (weight || 800) + " " + s + "px 'Bricolage Grotesque',Nunito,sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = f; c.fillText(t, x, y); }

/* ---------- people ---------- */
var HAIR = { black: "#23202c", brown: "#5a3a28", gray: "#9a9ba6", white: "#e9e6e0", blond: "#d9b25f", red: "#a8472c", auburn: "#8a4a34", plum: "#4a2c4e" };
/* those who come back in many films */
var CAST = {
  conan: "spiky/black conan/#2c55a5 bow/#d1323a glasses kid", ran: "long/#3a2a2e shirt/#e8d9e4:#5b6a9a girl", kogoro: "short/#2b2430 suit/#5c6b8c tie/#b8413a mustache/#2b2430", sonoko: "bob/#b98a4c dress/#d98a3c girl", haibara: "bob/#b5714d shirt/#c9504f:#e8e2d6 kid girl",
  megure: "short/#3a2f2a coat/#b0763c hat/#b0763c mustache/#3a2f2a big", takagi: "short/#3b2c26 suit/#7a7468 tie/#3f5d7d", heiji: "short/#2a1e1c shirt/#3f7d5a:#3b4256 cap/#2f6a49 tan", kid: "short/#3b2a24 suit/#f1f0ea tie/#c8323c tophat/#f1f0ea monocle cape/#f7f6f1",
  akai: "short/#1d1c22 suit/#24262f cap/#1a1b21", furuya: "short/#e0bd74 suit/#8d8f96 tan", agasa: "bald/#e9e6e0 gown/#f1efe8 mustache/#e9e6e0 glasses old big", cop: "short/#2b2430 uniform/#34507f cap/#2b4270", man: "short/#4a3a30 suit/#56606f", woman: "long/#5a3a28 dress/#8a5a6b girl", folk: "short/#3a3030 shirt/#7b6a58", fisher: "short/#4a4038 shirt/#6b7f86 straw", guard: "short/#2b2430 uniform/#3b3f4c cap/#2a2d38",
  hanh: "bun/#23202c uniform/#4b6148 girl", fabian: "short/#7a7a80 coat/#5e5a50 hat/#4a463e big", pinkerton: "short/#8a8a90 suit/#3b3a44 beard/#9a9aa0 big hat/#2b2a33", apana: "short/#2a2524 suit/#eee9dc straw tan small", locard: "side/#8d8d92 suit/#4d4438 mustache/#8d8d92 glasses", cicero: "side/#a9a5a0 toga/#efe9dc old", dee: "bun/#8a8a8e robe/#5a3d66 beard/#a0a0a4 judge big" };
var LOOKS = {};
function look(s) {
  if (LOOKS[s]) return LOOKS[s]; var o = { skin: "#f3cfae", hair: "short", hc: "#23202c", wear: "suit", wc: "#4d5a78", legs: "#30364a", has: {} };
  s.split(" ").forEach(function (t) { var p = t.split("/"), k = p[0], v = p[1] && (HAIR[p[1]] || p[1]);
    if (/^(short|spiky|long|bob|bun|bald|side|curl)$/.test(k)) { o.hair = k; if (v) o.hc = v; }
    else if (/^(suit|coat|dress|kimono|robe|toga|shirt|apron|uniform|gown|armor|aodai|conan)$/.test(k)) { o.wear = k; if (v) { var q = v.split(":"); o.wc = q[0]; o.legs = q[1] || (k === "suit" || k === "uniform" ? shade(q[0], -.25) : o.legs); } }
    else if (k === "tan") o.skin = "#d9a577"; else if (k === "brown") o.skin = "#a56b45"; else if (k === "pale") o.skin = "#f6e3d6"; else o.has[k] = v || true; });
  return LOOKS[s] = o;
}
/* angles in radians: arms and thighs hang down at 0 and go forward; f: the side toward us, b: behind; e, k: elbow and knee; dy: how much lower the hips are */
var KEYS = ["lean", "sf", "ef", "sb", "eb", "hf", "kf", "hb", "kb", "hd", "dy", "rot"], BASE = { lean: 0, sf: .06, ef: .22, sb: -.1, eb: .2, hf: .07, kf: .05, hb: -.1, kb: .05, hd: 0, dy: 0, rot: 0 };
var SIT = { hf: 1.5, kf: 1.5, hb: 1.35, kb: 1.35, dy: 38, seat: 1 }, KNEEL = { hf: 1.45, kf: 1.5, hb: -.1, kb: 1.5, dy: 37 };
function mix(a, b) { var o = {}, k; for (k in a) o[k] = a[k]; for (k in b) o[k] = b[k]; return o; }
/* t: seconds since the shot began; s: seconds since this pose began */
var POSES = {
  stand: function (t) { return { sf: .06 + sin(t * 1.7) * .03, dy: sin(t * 1.7) * .7 }; },
  walk: function (t) { var a = sin(t * 7.2), b = cos(t * 7.2); return { lean: .05, hf: a * .52, hb: -a * .52, kf: Math.max(0, b) * .8 + .06, kb: Math.max(0, -b) * .8 + .06, sf: -a * .5, sb: a * .5, ef: .35, eb: .35, dy: abs(a) * 4 }; },
  run: function (t) { var a = sin(t * 12), b = cos(t * 12); return { lean: .3, hf: .15 + a * .95, hb: .15 - a * .95, kf: Math.max(0, b) * 1.4 + .15, kb: Math.max(0, -b) * 1.4 + .15, sf: -a * 1.1, sb: a * 1.1, ef: 1.5, eb: 1.5, dy: abs(a) * 8 - 3, m: "shock" }; },
  sneak: function (t) { var a = sin(t * 4.6), b = cos(t * 4.6); return { lean: .38, hd: -.2, hf: .65 + a * .45, hb: .1 - a * .45, kf: .9 + Math.max(0, b) * .5, kb: .7 + Math.max(0, -b) * .5, sf: .9, ef: 1.4, sb: .6, eb: 1.5, dy: 14, m: "sly" }; },
  sit: function (t) { return mix(SIT, { sf: .5, ef: .9, sb: .4, eb: .9, lean: sin(t * 1.5) * .015 }); },
  sleep: function (t) { return mix(SIT, { lean: .16 + sin(t * 1.3) * .02, hd: .55, sf: .3, ef: .8, sb: .3, eb: .8, m: "sleep", zzz: 1 }); },
  slump: function () { return mix(SIT, { lean: .28, hd: .7, sf: .1, ef: .1, sb: 0, eb: 0, m: "sleep" }); },
  tied: function (t) { return mix(SIT, { sf: -.55, ef: -.7, sb: -.6, eb: -.7, lean: sin(t * 5) * .05, m: "sad", rope: 1 }); },
  lie: function () { return { rot: -PI / 2, sf: .05, ef: .1, sb: .05, hf: .03, hb: -.03, kf: 0, kb: 0, m: "sleep", flat: 1 }; },
  rest: function (t) { return { rot: -PI / 2, sf: .7, ef: 1.4, sb: .4, eb: 1.2, hf: .03, hb: -.03, kf: 0, kb: 0, m: "sleep", flat: 1, zzz: 1, lean: sin(t) * .01 }; },
  fall: function (t, s) { var k = ease(s / .7); return { rot: -PI / 2 * k, sf: 2.2 * (1 - k) + .3, ef: .2, sb: 1.6 * (1 - k), hf: .3 * (1 - k), hb: -.2 * (1 - k), kf: 0, kb: 0, m: k < .9 ? "shock" : "sleep", flat: k }; },
  point: function (t, s) { var o = s < .35 ? sin(s * 9) * .16 : 0; return { sf: 1.52 + o, ef: 0, sb: -.35, eb: .9, hf: .32, hb: -.28, lean: .07, dy: 3, m: "sure" }; },
  up: function () { return { sf: 1.9, ef: .95, hd: -.42, m: "open" }; },
  think: function (t) { return { sf: .75, ef: 2.15, sb: .75, eb: 1.45, hd: .1 + sin(t * 1.4) * .05, m: "calm" }; },
  talk: function (t) { return { sf: .75 + sin(t * 4.1) * .3, ef: 1 + sin(t * 5.3) * .3, sb: .3 + sin(t * 3.1) * .15, eb: .9, hd: sin(t * 3.7) * .05, m: "talk" }; },
  shock: function (t) { return { sf: 1.9, ef: 1.6, sb: 1.7, eb: 1.7, lean: -.16, hd: -.12 + sin(t * 26) * .02, hf: .2, hb: -.3, m: "shock" }; },
  hold: function (t) { return { sf: 1.05 + sin(t * 1.8) * .04, ef: .55, m: "calm" }; },
  show: function () { return { sf: 2.1, ef: .5, sb: -.2, eb: .4, lean: -.03, hd: -.12, m: "smile" }; },
  carry: function () { return { sf: .75, ef: 1.05, sb: .65, eb: 1.15, lean: -.05 }; },
  give: function (t, s) { return { sf: 1.35 * ease(s / .5) + .06, ef: .2, lean: .08, m: "smile" }; },
  cry: function (t) { return { sf: .85, ef: 2.35, sb: .8, eb: 2.4, lean: .12, hd: .3 + sin(t * 9) * .03, m: "cry" }; },
  sad: function () { return { hd: .38, lean: .1, sf: .04, ef: .05, sb: -.03, eb: .05, m: "sad" }; },
  bow: function (t, s) { var k = ease(s / .6); return { lean: .85 * k, hd: .25 * k, sf: .05, ef: .1, sb: .05, eb: .1, m: "sad" }; },
  kneel: function () { return mix(KNEEL, { sf: .6, ef: .7, sb: .5, eb: .7, lean: .12, hd: .15 }); },
  beg: function () { return mix(KNEEL, { lean: .5, hd: .55, sf: .25, ef: .15, sb: .15, eb: .1, m: "cry" }); },
  look: function (t) { return { lean: .22, sf: 1.15, ef: 1.25, sb: -.3, eb: .7, hd: .08 + sin(t * 1.6) * .06, hf: .25, kf: .25, hb: -.2, m: "calm" }; },
  search: function (t) { return mix(KNEEL, { lean: .35, sf: .95 + sin(t * 3) * .15, ef: .3, sb: .3, eb: .4, hd: .15, m: "calm" }); },
  climb: function (t) { var a = sin(t * 6); return { sf: 2.5 + a * .4, ef: .4, sb: 2.5 - a * .4, eb: .4, hf: .8 + a * .5, kf: 1.1 + a * .4, hb: .8 - a * .5, kb: 1.1 - a * .4, dy: 6 }; },
  push: function (t) { var a = sin(t * 6), b = cos(t * 6); return { lean: .42, sf: 1.2, ef: .1, sb: 1.1, eb: .1, hf: a * .5, hb: -a * .5 - .2, kf: Math.max(0, b) * .7 + .1, kb: Math.max(0, -b) * .7 + .1, dy: 7, m: "angry" }; },
  wave: function (t) { return { sf: 2.05, ef: .5 + sin(t * 8) * .35, m: "smile" }; },
  cheer: function (t) { return { sf: 2.25 + sin(t * 8) * .12, ef: .35, sb: -2.2 + sin(t * 8) * .12, eb: -.35, dy: -abs(sin(t * 6)) * 9, m: "laugh" }; },
  laugh: function (t) { return { lean: -.12, hd: -.18, sf: .7, ef: 1.7, sb: .1, eb: .4, dy: sin(t * 16) * 1.6, m: "laugh" }; },
  write: function (t) { return mix(SIT, { sf: .85 + sin(t * 9) * .05, ef: .75, sb: .7, eb: .8, lean: .2, hd: .25, desk: 1, m: "calm" }); },
  type: function (t) { return mix(SIT, { sf: .85 + sin(t * 17) * .07, ef: .8, sb: .85 - sin(t * 17) * .07, eb: .8, lean: .1, hd: .16, desk: 1, m: "calm" }); },
  play: function (t) { return mix(SIT, { sf: .95 + sin(t * 6.3) * .12, ef: .6, sb: .95 - sin(t * 5.1) * .12, eb: .6, lean: .1 + sin(t * 2) * .05, hd: .1, m: "calm" }); },
  fiddle: function (t) { return { sf: 1.25 + sin(t * 5) * .22, ef: 1.35 - sin(t * 5) * .4, sb: 1.45, eb: .7, hd: .22, lean: sin(t * 1.6) * .06, violin: 1, m: "sleep" }; },
  read: function (t) { return { sf: .75, ef: 1.35, sb: .7, eb: 1.3, hd: .24 + sin(t * 1.1) * .03, m: "calm" }; },
  drink: function (t, s) { var k = ease(s / .6); return { sf: .5 + .75 * k, ef: .5 + 1.6 * k, hd: -.2 * k, m: "calm" }; },
  toast: function () { return { sf: 2.05, ef: .25, sb: -.1, eb: .3, m: "smile" }; },
  cross: function () { return { sf: .5, ef: 1.75, sb: .55, eb: 1.65, lean: -.04, m: "sly" }; },
  hammer: function (t) { var a = (t * 1.5) % 1, k = a < .6 ? ease(a / .6) : 1 - ease((a - .6) / .25); return { sf: .75 + k * 1.35, ef: .3 + k * .2, sb: .6 + k * 1.3, eb: .4 + k * .2, lean: .24 - k * .28, hf: .3, hb: -.3, m: "angry" }; },
  dance: function (t) { return { sf: 1.6 + sin(t * 1.7) * .9, ef: .4, sb: 1.2 - sin(t * 1.7) * .9, eb: .4, lean: sin(t * 1.7) * .1, hd: sin(t * 1.7) * .15, hf: .15, hb: -.2, m: "calm" }; },
  ghost: function (t) { return { sf: 1.3 + sin(t * 1.5) * .25, ef: .3, sb: 1.1 - sin(t * 1.5) * .2, eb: .3, hf: .1, hb: -.1, kf: .3, kb: .4, dy: -16 + sin(t * 2) * 6, hd: .15, m: "blank" }; },
  phone: function () { return { sf: .75, ef: 2.35, hd: .08, m: "talk" }; },
  hide: function (t) { return { hf: 1.7, kf: 2.2, hb: 1.5, kb: 2.1, dy: 42, lean: .45, sf: .6, ef: 1.3, sb: .5, eb: 1.3, hd: -.1 + sin(t * 20) * .015, m: "shock" }; },
  cold: function (t) { return mix(SIT, { sf: .55, ef: 1.7, sb: .5, eb: 1.7, lean: .15 + sin(t * 30) * .015, hd: .25, m: "sad" }); },
  hug: function () { return { sf: 1.3, ef: .5, sb: 1.2, eb: .5, lean: .12, hd: .2, m: "smile" }; },
  whip: function (t) { return { sf: 1.6 + sin(t * 9) * .8, ef: .3, hf: .35, hb: -.3, lean: .1, m: "angry" }; },
  ride: function (t) { return { hf: 1.1, kf: 1.1, hb: 1, kb: 1.1, dy: 20, sf: .9, ef: .5, sb: .8, eb: .5, lean: .1 + sin(t * 7) * .04 }; },
  faint: function (t, s) { return POSES.fall(t, s); } };
var GO = { walk: 1, run: 1, sneak: 1, push: 1, climb: 1, ghost: 1, carry: 1, ride: 1 };
function pose(n, t, s) { var p = (POSES[n] || POSES.stand)(t, s), o = mix(BASE, p); return o; }
function blend(a, b, k) { if (k >= 1) return b; var o = mix(b, {}); KEYS.forEach(function (x) { o[x] = lerp(a[x], b[x], k); }); if (k < .5) { o.m = a.m; o.seat = a.seat; o.desk = a.desk; } return o; }

function limb(x, y, a, l1, b, l2, w, f, ink) {
  var x1 = x + sin(a) * l1, y1 = y + cos(a) * l1, x2 = x1 + sin(b) * l2, y2 = y1 + cos(b) * l2; line([x, y, x1, y1, x2, y2], ink, w + 4.5); line([x, y, x1, y1, x2, y2], f, w); return [x1, y1, x2, y2];
}
/* L: a look, p: a pose, o: {t, hold, mod} ; drawn with the feet at 0,0, about 210 high, looking to the right */
function person(L, p, o) {
  var h = L.has, t = o.t, dark = o.mod === "dark", stone = o.mod === "stone", gold = o.mod === "gold", flat = dark ? "#0b0d18" : stone ? "#8d9488" : gold ? "#c89a3c" : "", ink = dark ? "#46557f" : stone ? "#4c5249" : gold ? "#6e4d12" : INK;
  function f(x, k) { return flat ? (k && !dark ? shade(flat, k) : flat) : k ? shade(x, k) : x; }
  var kid = h.kid, big = h.big ? 1.22 : h.small ? .92 : 1, skin = f(L.skin), wear = L.wear, wc = f(L.wc), wd = f(L.wc, -.22), pants = f(L.legs), long = /^(robe|toga|kimono|aodai|dress|gown|coat|apron)$/.test(wear), shin = wear === "dress" || wear === "conan" || (h.girl && wear === "shirt") ? skin : pants, shoe = f(h.girl ? "#7a3d46" : "#241f28");
  c.save(); if (kid) c.scale(.66, .66); else if (h.small) c.scale(.9, .9); if (h.old && !p.rot && !p.seat) p = mix(p, { lean: p.lean + .16, hd: p.hd - .1 });
  if (p.rot) { c.translate(0, -16 * (p.flat || 1)); c.rotate(p.rot); c.translate(0, 95 * abs(p.rot) / (PI / 2)); }
  var hy = -78 + p.dy, le = p.lean, sx = sin(le) * 57, sy = hy - cos(le) * 57, bw = 15 * big;
  if (p.seat && !o.bare) { box(-26, hy + 9, 46, 9, 3, f("#5b4030"), ink, 2.5); line([-20, hy + 19, -22, 0], ink, 6); line([14, hy + 19, 16, 0], ink, 6); line([-26, hy + 9, -32, hy - 50], ink, 7); }
  if (h.cape) { c.beginPath(); c.moveTo(sx - 12, sy); c.quadraticCurveTo(sx - 40, hy, -52 + sin(t * 3) * 8, -14); c.lineTo(8, -10); c.lineTo(sx + 12, sy); c.closePath(); c.fillStyle = f(h.cape === true ? "#f7f6f1" : h.cape); c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); }
  if (L.hair === "long" && !flat) { c.save(); c.translate(sx, sy); c.rotate(le * .5 + p.hd * .5); box(-27, -48, 34, 62, 14, f(L.hc, -.15), ink, 3); c.restore(); }
  /* behind: arm, legs */
  var AW = 12 * big, sl = wear === "robe" || wear === "kimono" || wear === "toga" ? 17 : AW, back = limb(sx - 3, sy + 7, p.sb + le * .3, 29, p.sb + p.eb + le * .3, 26, sl, wd, ink); O(back[2], back[3], 7.5, ink); O(back[2], back[3], 6, skin);
  var LB = limb(-5, hy, p.hb, 38, p.hb - p.kb, 36, 14 * big, shin, ink), LF = limb(5, hy, p.hf, 38, p.hf - p.kf, 36, 15 * big, shin, ink);
  if (wear === "conan") { line([-5, hy, lerp(-5, LB[0], .8), lerp(hy, LB[1], .8)], pants, 17); line([5, hy, lerp(5, LF[0], .8), lerp(hy, LF[1], .8)], pants, 18); }
  [LB, LF].forEach(function (l) { O(l[2] + 5, l[3] + 1, 12, ink, 7.5); O(l[2] + 5, l[3] + .5, 10, shoe, 5.5); });
  /* clothes that hang down over the legs */
  if (long || (h.girl && wear === "shirt")) {
    var low = wear === "dress" ? .5 : wear === "coat" || wear === "gown" || wear === "apron" ? .3 : wear === "shirt" ? 0 : .92, w = wear === "dress" ? 17 : wear === "shirt" ? 12 : 13 * big, a = LB[0] < LF[0] ? LB : LF, b = a === LB ? LF : LB, hem = function (l, s) { return [lerp(l[0], l[2], low) + s * w, lerp(l[1], l[3], low) + 2]; }, A = hem(a, -1), B = hem(b, 1), sk = wear === "shirt" ? pants : wc;
    c.beginPath(); c.moveTo(-14 * big, hy - 10); c.quadraticCurveTo(Math.min(a[0] - w, -14), a[1] - 8, A[0], A[1]); c.quadraticCurveTo((A[0] + B[0]) / 2, Math.max(A[1], B[1]) + 6, B[0], B[1]); c.quadraticCurveTo(Math.max(b[0] + w, 14), Math.min(b[1], hy + 30), 14 * big, hy - 10); c.closePath(); c.fillStyle = sk; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
    if (wear === "aodai" || wear === "coat" || wear === "gown") line([3, hy - 4, (A[0] + B[0]) / 2 + 3, Math.max(A[1], B[1])], wd, 2.5); if (wear === "toga") line([-8, hy - 6, A[0] + 10, A[1] - 4, 6, hy, B[0] - 8, B[1] - 6], wd, 3);
  }
  /* body */
  c.save(); c.translate(0, hy); c.rotate(le); c.beginPath(); c.moveTo(-bw + 1, 6); c.quadraticCurveTo(-bw - 5, -30, -bw + 1, -58); c.quadraticCurveTo(0, -66, bw - 1, -58); c.quadraticCurveTo(bw + 5 + (h.big ? 7 : 0), -26, bw - 1, 6); c.closePath(); c.fillStyle = wc; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
  if (!flat) {
    if (/^(suit|coat|gown|conan)$/.test(wear)) { poly([2, -62, 15 * big, -60, 9, -30], wear === "gown" ? "#cfe0e8" : "#f6f3ea"); if (h.tie) poly([8, -58, 12, -58, 12, -36, 9, -30, 7, -37], f(h.tie)); if (wear !== "conan") { line([2, -61, 9, -30, 9, 3], wd, 2.5); O(4, -18, 1.8, wd); O(4, -7, 1.8, wd); } }
    if (wear === "uniform") { line([8, -60, 8, 4], wd, 2); [-50, -36, -22].forEach(function (y) { O(8, y, 2.4, "#e4b94a"); }); R(-bw, -8, bw * 2, 7, "#2a2420"); O(8, -4.5, 4, "#e4b94a"); }
    if (/^(kimono|robe)$/.test(wear)) { line([-6, -62, 10, -34, 12, -20], wd, 4); line([13, -60, 3, -40], "#f6f3ea", 3); R(-bw - 1, -22, bw * 2 + 4, 13, h.obi ? f(h.obi) : wd); }
    if (wear === "toga") { poly([-bw, -58, -bw + 12, -60, bw + 2, -8, bw, 5, -2, 2], shade(L.wc, -.12)); line([-bw + 5, -58, bw, 0], "#8a2f4a", 4); } if (wear === "aodai") line([10, -60, -6, -40, -8, -20], wd, 2.5);
    if (wear === "apron") { box(-3, -44, bw + 4, 52, 4, "#f4efe2", INK, 2); } if (wear === "armor") { for (var i = 0; i < 5; i++) line([-bw, -50 + i * 12, bw, -50 + i * 12], shade(L.wc, i % 2 ? .25 : -.3), 3); }
    if (h.scarf) { line([-12, -58, 14, -57], f(h.scarf), 10); line([-8, -56, -16 - sin(t * 3) * 3, -32], f(h.scarf), 8); } if (h.medal) [[2, 0], [9, 1]].forEach(function (m) { O(m[0], -40, 4, "#e4b94a"); R(m[0] - 2, -50, 4, 7, "#b8323c"); });
  }
  if (p.rope) [-46, -34, -22].forEach(function (y) { line([-bw - 2, y, bw + 3, y + 3], flat ? ink : "#c9a56a", 4); });
  c.restore();
  if (p.desk && !o.bare) { box(30, hy - 14, 92, 8, 3, f("#7a5236"), ink, 3); line([40, hy - 6, 40, 0], ink, 7); line([112, hy - 6, 112, 0], ink, 7); if (!o.hold) { if (p.dy && o.pose === "type") { box(48, hy - 40, 44, 26, 5, f("#39404f"), ink, 2.5); R(56, hy - 58, 28, 22, f("#f4efe2")); } else R(44, hy - 17, 34, 3, f("#f4efe2")); } }
  /* head */
  c.save(); c.translate(sx, sy); c.rotate(le * .4 + p.hd * .5); line([0, 4, 1, -12], ink, 14); line([0, 4, 1, -12], skin, 9.5); c.translate(1, -34); c.rotate(p.hd * .6); if (kid) c.scale(1.3, 1.3); head(L, p, o, f, ink, skin, dark, flat); c.restore();
  if (h.bow && !flat) { c.save(); c.translate(sx + 6, sy + 7); poly([0, 0, -13, -8, -13, 8], f(h.bow), INK, 2); poly([0, 0, 13, -8, 13, 8], f(h.bow), INK, 2); O(0, 0, 4, f(h.bow, -.2)); c.restore(); }
  /* in front: arm and what is in the hand */
  var sF = p.sf + le * .3, hnd = [sx + 3 + sin(sF) * 29 + sin(sF + p.ef) * 32, sy + 8 + cos(sF) * 29 + cos(sF + p.ef) * 32];
  if (p.violin) { c.save(); c.translate(sx + 26, sy - 6); c.rotate(-.2); O(0, 0, 17, ink, 11); O(0, 0, 14.5, f("#b5652c"), 8.5); line([12, 0, 44, -2], ink, 5); c.restore(); }
  if (o.hold && o.under) { c.save(); if (kid) c.scale(1.2, 1.2); sign(o.hold, hnd[0] / (kid ? 1.2 : 1), hnd[1] / (kid ? 1.2 : 1), 34); c.restore(); }
  var arm = limb(sx + 3, sy + 8, sF, 29, sF + p.ef, 26, sl, wc, ink); if (o.hold && !o.under) { var hs = kid ? 50 : 38; c.save(); c.translate(hnd[0], hnd[1] - 4); if (p.rot) c.rotate(-p.rot); sign(o.hold, 4, -8, hs); c.restore(); }
  O(arm[2], arm[3], 8, ink); O(arm[2], arm[3], 6.3, skin); if (o.pose === "point") line([arm[2], arm[3], arm[2] + 13, arm[3] - 1], ink, 8), line([arm[2], arm[3], arm[2] + 13, arm[3] - 1], skin, 4.5);
  if (p.violin) line([arm[2] - 24, arm[3] - 16, arm[2] + 30, arm[3] + 8], f("#e8dcc0"), 2.5);
  c.restore();
}
function head(L, p, o, f, ink, skin, dark, flat) {
  var h = L.has, r = 28, t = o.t, m = o.face || p.m || "calm", hc = f(L.hc), blink = (t * .37 + o.seed) % 1 < .035, st = L.hair, i;
  if (st === "long" || st === "bob") { c.beginPath(); c.ellipse(-4, st === "bob" ? 3 : 8, r + 4, r + (st === "bob" ? 6 : 14), 0, 0, 7); c.fillStyle = hc; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); }
  if (st === "bun") { O(-15, -31, 13.5, ink); O(-15, -31, 11, hc); }
  if (st === "curl") for (i = 0; i < 9; i++) { O(cos(i * .55 + 2.2) * 29, sin(i * .55 + 2.2) * 27 - 3, 13, ink); }
  if (st === "spiky") poly([-20, -20, -38, -30, -27, -14, -42, -8, -26, 2], hc, ink, 3);
  c.beginPath(); c.ellipse(0, 0, r, r - 1, 0, 0, 7); c.fillStyle = skin; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke();
  if (dark) {
    if (!/^(sleep|blank)$/.test(m)) { poly([2, -4, 13, 0, 3, 5], "#fff"); poly([25, -4, 16, 0, 24, 5], "#fff"); c.beginPath(); c.moveTo(3, 11); c.quadraticCurveTo(14, 22, 24, 10); c.quadraticCurveTo(14, 15, 3, 11); c.fillStyle = "#fff"; c.fill(); }
  } else {
    O(-9, 4, 5.5, ink, 7); O(-9, 4, 3.6, skin, 5);
    var ex = [5, 20], shut = blink || /^(sleep|laugh|cry)$/.test(m), big = m === "shock" ? 1.3 : 1, ec = flat ? ink : "#1c2030";
    ex.forEach(function (x, j) {
      if (shut) { c.beginPath(); c.arc(x, m === "laugh" ? 4 : 0, 5, m === "laugh" ? PI : 0, m === "laugh" ? 0 : PI); c.strokeStyle = ec; c.lineWidth = 2.6; c.lineCap = "round"; c.stroke(); }
      else { if (m === "shock") O(x, 1, 7.5, "#fff", 9); O(x, 1, m === "shock" ? 2.6 : 4.1 * big, ec, m === "shock" ? 3 : m === "sly" || m === "angry" ? 4.4 : 6.4); if (!flat && m !== "shock") O(x + 1.4, -1.6, 1.5, "#fff"); }
      var by = -10, s = j ? -1 : 1; if (m === "angry" || m === "sure" || m === "sly") line([x - 6, by + (j ? 3 : -2), x + 6, by + (j ? -2 : 3)], ec, 2.6); else if (m === "sad" || m === "cry") line([x - 5, by + s, x + 5, by - s], ec, 2.2); else line([x - 5, by + (m === "shock" ? -5 : 0), x + 5, by + (m === "shock" ? -5 : 0)], ec, 2);
    });
    if (h.girl && !flat && !shut) ex.forEach(function (x) { line([x + 3, -4, x + 7, -6.5], ec, 2); });
    c.beginPath(); c.strokeStyle = ec; c.lineWidth = 2.4; c.lineCap = "round";
    if (m === "smile" || m === "sure") { c.moveTo(7, 12); c.quadraticCurveTo(13, 17, 19, 11); c.stroke(); } else if (m === "sad" || m === "cry") { c.moveTo(8, 15); c.quadraticCurveTo(13, 10, 18, 15); c.stroke(); }
    else if (m === "sly") { c.moveTo(7, 14); c.quadraticCurveTo(15, 15, 20, 9); c.stroke(); } else if (m === "laugh" || m === "open" || m === "shock" || (m === "talk" && sin(t * 13) > -.2)) { c.ellipse(13, 14, m === "shock" ? 4 : 5.5, m === "talk" ? 2.5 + abs(sin(t * 13)) * 2.5 : m === "laugh" ? 6 : 5.5, 0, 0, 7); c.fillStyle = flat ? ink : "#7d2230"; c.fill(); c.stroke(); } else { c.moveTo(9, 13); c.lineTo(17, 13); c.stroke(); }
    if (m === "cry") ex.forEach(function (x, j) { var k = (t * 1.4 + j * .5) % 1; c.globalAlpha *= 1 - k; O(x, 6 + k * 20, 3, "#8fd0f5", 4.5); c.globalAlpha /= 1 - k || 1; });
    if (h.beard) { c.beginPath(); c.moveTo(-8, 6); c.quadraticCurveTo(-2, 44, 14, 36); c.quadraticCurveTo(26, 28, 24, 10); c.quadraticCurveTo(13, 4, 4, 11); c.closePath(); c.fillStyle = f(h.beard === true ? "#9a9ba6" : h.beard); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); line([9, 16, 17, 16], ec, 2.2); }
    if (h.mustache) { c.beginPath(); c.moveTo(13, 7); c.quadraticCurveTo(4, 6, 2, 12); c.quadraticCurveTo(10, 13, 13, 10); c.quadraticCurveTo(17, 13, 24, 11); c.quadraticCurveTo(21, 6, 13, 7); c.fillStyle = f(h.mustache === true ? "#2b2430" : h.mustache); c.fill(); }
    if (h.scar) line([-3, 8, 3, 16], "#b8413a", 2.5);
  }
  /* hair in front */
  if (st !== "bald" && st !== "side") {
    c.beginPath(); c.moveTo(-r + 1, 9); c.quadraticCurveTo(-r - 7, -24, -8, -r - 5); c.quadraticCurveTo(20, -r - 6, r + 1, -7); c.lineTo(22, -14); c.lineTo(17, -7); c.lineTo(11, -16); c.lineTo(4, -7); c.lineTo(-1, -15); c.lineTo(-8, -5); c.lineTo(-12, 7); c.closePath(); c.fillStyle = hc; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.6; c.lineJoin = "round"; c.stroke();
    if (st === "spiky") poly([-6, -30, -12, -46, 2, -37, 8, -45, 11, -31], hc, ink, 2.6), poly([-7, -27, 11, -28, 3, -35], hc); if (st === "curl") for (i = 0; i < 9; i++) O(cos(i * .55 + 2.2) * 29, sin(i * .55 + 2.2) * 27 - 3, 11, hc);
  } else if (st === "side") { c.beginPath(); c.moveTo(-r + 3, 10); c.quadraticCurveTo(-r - 8, -14, -14, -23); c.quadraticCurveTo(-14, -6, -12, 7); c.closePath(); c.fillStyle = hc; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.4; c.stroke(); } else if (h.old || !h.monk) { O(-24, 2, 8, ink, 10); O(-24, 2, 6, hc, 8); }
  if (h.glasses && !dark) { [5, 21].forEach(function (x) { c.beginPath(); c.arc(x, 1, 8.6, 0, 7); c.strokeStyle = flat ? ink : "#1c2030"; c.lineWidth = 2.6; c.stroke(); if (o.shine) { c.fillStyle = "#eaf6ff"; c.fill(); } }); line([-4, 0, -12, -1], ink, 2.2); }
  if (h.monocle && !dark) { c.beginPath(); c.arc(20, 1, 8.5, 0, 7); c.strokeStyle = "#e4b94a"; c.lineWidth = 2.6; c.stroke(); c.fillStyle = "rgba(200,230,255,.5)"; c.fill(); }
  /* hats */
  function brim(x0, x1, y, b, top, w0, w1, bend) { box(x0 + 0, y - b, x1 - x0, b * 2, b, h.__, ink, 2.6); c.beginPath(); c.moveTo(-w0, y - b + 1); c.quadraticCurveTo(-w0 + 2, y - top, -w1, y - top); c.quadraticCurveTo(0, y - top + bend, w1, y - top); c.quadraticCurveTo(w0 - 2, y - top, w0, y - b + 1); c.closePath(); c.fillStyle = h.__; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); }
  if (h.hat) { h.__ = f(h.hat === true ? "#3b3530" : h.hat); brim(-38, 40, -16, 4, 32, 25, 17, 9); line([-24, -22, 24, -22], f("#1f1b1a"), 5); }
  if (h.tophat) { h.__ = f(h.tophat === true ? "#24222c" : h.tophat); brim(-36, 38, -17, 4, 50, 22, 24, -3); line([-21, -25, 21, -25], f("#3f62b5"), 7); }
  if (h.straw) { h.__ = f("#d9b878"); brim(-44, 46, -15, 4, 26, 23, 17, -4); line([-22, -21, 22, -21], f("#6e3b2c"), 4); }
  if (h.cone) poly([-46, -8, 2, -46, 50, -8], f("#d9c08a"), ink, 3);
  if (h.cap) { h.__ = f(h.cap === true ? "#2b4270" : h.cap); c.beginPath(); c.moveTo(-29, -9); c.quadraticCurveTo(-29, -38, 2, -38); c.quadraticCurveTo(29, -36, 28, -12); c.closePath(); c.fillStyle = h.__; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.8; c.stroke(); box(16, -15, 30, 7, 3.5, h.__, ink, 2.4); }
  if (h.beret) { c.beginPath(); c.ellipse(-4, -25, 33, 13, -.15, 0, 7); c.fillStyle = f(h.beret === true ? "#8a2f3a" : h.beret); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); }
  if (h.judge) { box(-26, -38, 52, 26, 5, f("#1f1b26"), ink, 2.6); box(-17, -54, 32, 20, 4, f("#1f1b26"), ink, 2.6); line([-26, -24, -52, -20], f("#1f1b26"), 6); O(2, -25, 4.5, f("#5fae9a")); }
  if (h.helm) { c.beginPath(); c.arc(0, -6, 31, PI, 0); c.closePath(); c.fillStyle = f("#8a8f98"); c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); line([0, -37, 0, -52], ink, 5); line([0, -46, -8, -58], f("#c8323c"), 7); }
  if (h.lamps) { c.beginPath(); c.arc(0, 0, 35, 0, 7); c.fillStyle = "#4b5560"; c.fill(); c.strokeStyle = ink; c.lineWidth = 3; c.stroke(); for (i = 0; i < 6; i++) O(8 + cos(i * 1.05) * 17, sin(i * 1.05) * 19, 6.5, "#fff2a8"); }
  if (h.crown) poly([-22, -20, -24, -42, -11, -31, 0, -46, 11, -31, 24, -42, 22, -20], f("#e4b94a"), ink, 2.6);
  if (h.veil) { c.beginPath(); c.moveTo(-32, 30); c.quadraticCurveTo(-42, -40, 4, -36); c.quadraticCurveTo(30, -34, 26, -14); c.quadraticCurveTo(-4, -22, -12, 34); c.closePath(); c.fillStyle = f(h.veil === true ? "#c8323c" : h.veil); c.fill(); c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); }
  if (h.wreath) for (i = 0; i < 7; i++) O(-24 + i * 8, -18 - sin(i / 6 * PI) * 9, 5, f("#5c8a4a"), 3.5);
  if (h.mask && !dark) { c.beginPath(); c.ellipse(13, 3, 17, 21, 0, 0, 7); c.fillStyle = "#f4ead8"; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(); line([2, -1, 9, 1], INK, 3); line([16, 1, 24, -1], INK, 3); O(13, 14, 4, "#b8323c", 2.5); }
}

/* ---------- things ---------- */
/* s: the size in pixels; a: what stands behind the slash; u: how far the shot has gone, 0 to 1; t: seconds */
function wood(x, y, w, h, f) { box(x, y, w, h, 4, f || "#7a5236", INK, 3); }
var BRONZE = "#a87b3c";
var THINGS = {
  door: function (s, a) { wood(-s * .27, -s * .62, s * .54, s * 1.24, a && a[0] === "#" ? a : "#7d4f34"); box(-s * .2, -s * .54, s * .4, s * .46, 3, null, "rgba(0,0,0,.35)", 3); box(-s * .2, s * .02, s * .4, s * .5, 3, null, "rgba(0,0,0,.35)", 3); O(s * .19, 0, s * .03, "#e4b94a"); if (a && a[0] !== "#") { box(-s * .13, -s * .42, s * .26, s * .15, 3, "#e4b94a", INK, 2); words(a, 0, -s * .34, s * .12, INK); } },
  hole: function (s) { R(-s * .27, -s * .62, s * .54, s * 1.24, "#0a0a12"); box(-s * .27, -s * .62, s * .54, s * 1.24, 4, null, "#5b4030", 8); },
  table: function (s, a) { wood(-s / 2, -s * .2, s, s * .08, a); line([-s * .42, -s * .12, -s * .44, s * .22], INK, 9); line([s * .42, -s * .12, s * .44, s * .22], INK, 9); },
  bed: function (s) { wood(-s / 2, -s * .28, s * .07, s * .46); wood(s * .43, -s * .1, s * .07, s * .28); box(-s * .45, -s * .02, s * .9, s * .14, 6, "#5f7fa8", INK, 3); box(-s * .43, -s * .1, s * .22, s * .1, 8, "#f4efe2", INK, 2.5); },
  case: function (s) { wood(-s * .3, s * .12, s * .6, s * .4, "#4b3429"); box(-s * .26, -s * .44, s * .52, s * .56, 3, "rgba(170,215,235,.22)", "rgba(230,245,255,.8)", 3); line([-s * .16, -s * .36, -s * .04, -s * .1], "rgba(255,255,255,.6)", 4); },
  clock: function (s, a, u, t) { var l = String(a || 12).split(":"), h = +l[0], q = +l[1] || 0; O(0, 0, s / 2, INK); O(0, 0, s * .46, "#f6efdc"); for (var i = 0; i < 12; i++) O(sin(i * PI / 6) * s * .38, -cos(i * PI / 6) * s * .38, i % 3 ? s * .012 + 1 : s * .025 + 1, INK); var m = q / 60 * 2 * PI + (a ? sin(t * 2) * .02 : t * 3), g = a ? (h % 12 + q / 60) * PI / 6 : t * .25; line([0, 0, sin(g) * s * .22, -cos(g) * s * .22], INK, s * .05); line([0, 0, sin(m) * s * .35, -cos(m) * s * .35], INK, s * .03); O(0, 0, s * .035, "#c8323c"); },
  safe: function (s, a, u) { box(-s / 2, -s / 2, s, s, 8, "#4b5568", INK, 4); var k = a === "open" ? 1 : 0; box(-s * .4, -s * .4, s * .8, s * .8, 5, k ? "#0c0f18" : "#66738a", INK, 3); if (!k) { O(0, 0, s * .16, INK); O(0, 0, s * .13, "#c9ced8"); for (var i = 0; i < 4; i++) line([0, 0, cos(i * PI / 2 + u * 4) * s * .2, sin(i * PI / 2 + u * 4) * s * .2], INK, 4); } else poly([-s * .4, -s * .4, -s * .72, -s * .32, -s * .72, s * .48, -s * .4, s * .4], "#66738a", INK, 3); },
  sign: function (s, a) { var w = Math.max(s, (a || "").length * s * .34 + s * .3); box(-w / 2, -s * .3, w, s * .6, 5, "#f4e6c2", INK, 3); words(a || "", 0, 2, s * .42, INK); },
  screen: function (s, a, u, t) { box(-s * .55, -s * .36, s * 1.1, s * .72, 6, "#0c0f18", "#39404f", 6); c.globalAlpha *= .85 + sin(t * 17) * .05; R(-s * .5, -s * .31, s, s * .62, "#7fb4c9"); if (a) emoji(a, 0, 4, s * .42); for (var i = 0; i < 6; i++) R(-s * .5, -s * .31 + i * s * .11 + (t * 14) % (s * .11), s, 2, "rgba(0,0,0,.18)"); },
  crate: function (s, a) { wood(-s / 2, -s * .4, s, s * .8, "#a5794a"); line([-s / 2, -s * .15, s / 2, -s * .15], INK, 2.5); line([-s / 2, s * .13, s / 2, s * .13], INK, 2.5); if (a) emoji(a, 0, 0, s * .4); },
  trunk: function (s, a) { box(-s / 2, -s * .3, s, s * .62, 10, "#6e3b2c", INK, 4); line([-s / 2, -s * .08, s / 2, -s * .08], INK, 3); [-.3, .3].forEach(function (x) { R(s * x - 6, -s * .3, 12, s * .62, "#c89a3c"); }); box(-s * .07, -s * .14, s * .14, s * .14, 3, "#e4b94a", INK, 2); if (a) emoji(a, 0, s * .15, s * .28); },
  cage: function (s, a) { c.beginPath(); c.arc(0, -s * .05, s * .34, PI, 0); c.lineTo(s * .34, s * .34); c.lineTo(-s * .34, s * .34); c.closePath(); c.strokeStyle = "#dfe5ee"; c.lineWidth = 5; c.stroke(); for (var i = -2; i < 3; i++) line([i * s * .13, -s * .36 + abs(i) * s * .05, i * s * .13, s * .34], "#b9c2d0", 3); line([0, -s * .4, 0, -s * .9], "#b9c2d0", 3); if (a) O(0, s * .12, s * .16, a); },
  ball: function (s, a) { O(0, 0, s / 2, INK); O(0, 0, s / 2 - 3, a || "#1b1722"); O(-s * .14, -s * .16, s * .1, "rgba(255,255,255,.7)"); },
  drops: function (s, a, u, t) { for (var i = 0; i < 5; i++) { var k = (t * .8 + i * .21) % 1; O((i - 2) * s * .09, k * s, 4, a || "#6b3f8a", 6); } },
  mirror: function (s, a, u, t) { O(0, 0, s / 2, INK); O(0, 0, s * .47, BRONZE); O(0, 0, s * .4, "#e9dca8"); c.globalAlpha *= .5; poly([-s * .2, s * .25, -s * .05, -s * .33, s * .08, -s * .33, -s * .06, s * .3], "#fff"); },
  beam: function (s, a, u, t) { var g = c.createLinearGradient(0, 0, s * 4, -s); g.addColorStop(0, a || "rgba(255,236,160,.75)"); g.addColorStop(1, "rgba(255,236,160,.05)"); c.globalCompositeOperation = "lighter"; c.globalAlpha *= .8 + sin(t * 3) * .1; poly([0, -6, 0, 6, s * 4, s * .55, s * 4, -s * 2], null); c.fillStyle = g; c.fill(); },
  basket: function (s) { line([0, -s * 2.4, -s * .34, -s * .2], "#2a2a30", 4); line([0, -s * 2.4, s * .34, -s * .2], "#2a2a30", 4); poly([-s * .42, -s * .2, s * .42, -s * .2, s * .32, s * .34, -s * .32, s * .34], "#a5794a", INK, 4); for (var i = 0; i < 3; i++) line([-s * .39 + i * 3, -s * .05 + i * s * .13, s * .39 - i * 3, -s * .05 + i * s * .13], INK, 2); },
  boat: function (s, a, u, t) { c.rotate(sin(t * 1.7) * .04); poly([-s * .55, -s * .06, s * .58, -s * .1, s * .4, s * .16, -s * .42, s * .16], a && a[0] === "#" ? a : "#7a4b34", INK, 4); line([-s * .53, 0, s * .54, -s * .03], "#f4e6c2", 3); },
  ship: function (s, a, u, t) { c.rotate(sin(t * 1.3) * .03); poly([-s * .5, 0, s * .55, -s * .04, s * .42, s * .15, -s * .43, s * .15], a && a[0] === "#" ? a : "#e9e6e0", INK, 4); box(-s * .28, -s * .15, s * .5, s * .15, 4, "#dcd8ce", INK, 3); for (var i = 0; i < 5; i++) O(-s * .2 + i * s * .085, -s * .075, s * .02, "#f4c56a"); box(-s * .04, -s * .28, s * .1, s * .13, 3, "#b8323c", INK, 3); },
  truck: function (s, a, u, t) { c.translate(0, sin(t * 21) * 1.2); box(-s * .5, -s * .34, s * .66, s * .5, 5, "#f1efe8", INK, 4); if (a) emoji(a, -s * .17, -s * .08, s * .26); box(s * .17, -s * .18, s * .3, s * .34, 7, "#c94f4a", INK, 4); box(s * .27, -s * .12, s * .15, s * .14, 3, "#bfe0ee", INK, 2.5); [-.3, .3].forEach(function (x) { O(s * x, s * .19, s * .1, INK); O(s * x, s * .19, s * .05, "#9aa3b2"); }); },
  tram: function (s, a, u, t) { c.translate(0, sin(t * 15)); box(-s * .6, -s * .3, s * 1.2, s * .48, 10, a || "#3f6fa3", INK, 4); for (var i = 0; i < 6; i++) box(-s * .52 + i * s * .18, -s * .22, s * .13, s * .16, 3, "#f8dd97", INK, 2.5); R(-s * .6, s * .02, s * 1.2, s * .04, "#f4efe2"); [-.4, -.2, .2, .4].forEach(function (x) { O(s * x, s * .2, s * .06, INK); }); },
  mask: function (s) { c.beginPath(); c.moveTo(-s * .34, -s * .3); c.quadraticCurveTo(0, -s * .66, s * .34, -s * .3); c.quadraticCurveTo(s * .4, s * .2, 0, s * .52); c.quadraticCurveTo(-s * .4, s * .2, -s * .34, -s * .3); c.closePath(); c.fillStyle = "#f4ead8"; c.fill(); c.strokeStyle = INK; c.lineWidth = Math.max(2, s * .035); c.stroke(); c.beginPath(); c.moveTo(-s * .34, -s * .28); c.quadraticCurveTo(0, -s * .64, s * .34, -s * .28); c.quadraticCurveTo(0, -s * .46, -s * .34, -s * .28); c.fillStyle = INK; c.fill(); [-1, 1].forEach(function (d) { line([d * s * .22, -s * .05, d * s * .07, -s * .02], INK, s * .05); O(d * s * .13, -s * .25, s * .05, "rgba(40,30,40,.45)", s * .025); }); O(0, s * .26, s * .1, "#b8323c", s * .045); line([0, s * .02, -s * .03, s * .12, s * .02, s * .13], "rgba(60,40,40,.6)", s * .02); },
  frame: function (s, a) { box(-s * .5, -s * .5, s, s, 3, "#c89a3c", INK, 3); box(-s * .36, -s * .36, s * .72, s * .72, 2, "#efe6d0", INK, 2.5); if (a) emoji(a, 0, 0, s * .46); },
  rug: function (s) { box(-s * .4, -s * .6, s * .8, s * 1.2, 3, "#a5303c", INK, 3); box(-s * .32, -s * .5, s * .64, s, 3, null, "#e4b94a", 4); poly([0, -s * .36, s * .22, 0, 0, s * .36, -s * .22, 0], "#2f4468", "#e4b94a", 3); for (var i = -4; i < 5; i++) { line([i * s * .09, -s * .6, i * s * .09, -s * .67], "#e9e6e0", 2); line([i * s * .09, s * .6, i * s * .09, s * .67], "#e9e6e0", 2); } },
  cart: function (s) { line([s * .1, -s * .1, s * .1, -s * .75], INK, 5); poly([-s * .4, -s * .62, s * .1, -s * .95, s * .6, -s * .62], "#e2708a", INK, 3); poly([-s * .07, -s * .62, s * .1, -s * .95, s * .27, -s * .62], "#fff7e2"); box(-s * .4, -s * .3, s * .9, s * .5, 6, "#7fc0d0", INK, 4); R(-s * .4, -s * .1, s * .9, s * .06, "#fff7e2"); emoji("🍦", s * .05, -s * .02, s * .26); [-.2, .3].forEach(function (x) { O(s * x, s * .24, s * .1, INK); O(s * x, s * .24, s * .05, "#c9ced8"); }); },
  lamp: function (s, a, u, t) { line([0, -s * .5, 0, 0], INK, 4); O(0, s * .12, s * .2, INK); O(0, s * .12, s * .17, a || "#f4c56a"); glow(0, s * .12, s * 1.6, "rgba(255,190,90,.55)", .8 + sin(t * 7) * .1); },
  candle: function (s, a, u, t) { box(-s * .08, -s * .1, s * .16, s * .5, 3, "#f4efe2", INK, 2.5); O(sin(t * 9), -s * .22, s * .06, "#ffb347", s * .13); glow(0, -s * .2, s * 1.6, "rgba(255,170,70,.6)", .75 + sin(t * 11) * .12); },
  spot: function (s, a, u, t) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= .3; poly([-s * .08, -s * 2.2, s * .08, -s * 2.2, s * .62, s * .1, -s * .62, s * .1], a || "#ffe9b0"); O(0, s * .1, s * .62, a || "#ffe9b0", s * .12); c.restore(); },
  statue: function (s, a) { wood(-s * .22, s * .3, s * .44, s * .2, "#6b6f6a"); c.save(); c.translate(0, s * .3); c.scale(s / 270, s / 270); if (a === "back") c.scale(-1, 1); person(look("short coat"), pose("up", 0, 1), { t: 0, mod: "stone", seed: .5, pose: "up" }); c.restore(); },
  doll: function (s) { c.scale(s / 210, s / 210); c.translate(0, 0); person(look("short/#8a5a38 suit/#d8cfc0 tan"), pose("lie", 0, 1), { t: 0, mod: "", seed: .5, pose: "lie" }); },
  piano: function (s) { poly([-s * .5, -s * .1, -s * .42, -s * .26, s * .1, -s * .34, s * .5, -s * .2, s * .5, 0, -s * .5, 0], "#17151f", "#4a4458", 3); R(-s * .5, -s * .1, s * .2, s * .05, "#f4efe2"); [-.42, .1, .42].forEach(function (x) { line([s * x, 0, s * x, s * .34], "#17151f", 8); }); poly([-s * .3, -s * .3, s * .46, -s * .62, s * .5, -s * .24], "#221e2c", "#4a4458", 3); },
  tank: function (s, a, u, t) { box(-s * .5, -s * .32, s, s * .64, 5, "rgba(80,160,200,.55)", "#dcebf2", 5); var r = dice(7), i; for (i = 0; i < 46; i++) O((r() - .5) * s * .92, s * .26 - r() * s * .1, s * .03, i === 23 && a ? "#e9fbff" : ["#2f6fb0", "#3d86c6", "#2a5f9a"][i % 3]); if (a) glow(-s * .02, s * .2, s * .35, "rgba(150,220,255,.9)", .6 + sin(t * 4) * .3); for (i = 0; i < 6; i++) O(-s * .3 + i * s * .12, s * .2 - ((t * .3 + i * .17) % 1) * s * .45, 3, "rgba(255,255,255,.7)"); },
  well: function (s) { O(0, 0, s * .5, INK, s * .17); O(0, 0, s * .46, "#0a0d16", s * .14); box(-s * .5, 0, s, s * .36, 8, "#6f746f", INK, 4); for (var i = 0; i < 4; i++) line([-s * .5 + i * s * .28 + 10, s * .1, -s * .4 + i * s * .28 + 10, s * .1], INK, 3); },
  /* a typed page: line after line appears; at the end the bird without an eye */
  page: function (s, a, u) { box(-s * .36, -s * .5, s * .72, s, 4, "#f3ead2", INK, 3); var r = dice(31), n = Math.floor(clamp(u * 1.5, 0, 1) * 40), k = 0, y, x; for (y = 0; y < 7; y++) for (x = -s * .29; x < s * .24 && k < n; k++) { var w = s * (.05 + r() * .07); if (x + w > s * .29) break; R(x, -s * .42 + y * s * .085, w, s * .025, "#3a3440"); x += w + s * .025; } if (a !== "plain") { c.save(); c.translate(0, s * .32); c.scale(s / 620, s / 620); BIRD(a === "eye"); c.restore(); } if (a === "?") words("?", s * .16, s * .1, s * .3, "#c8323c"); },
  bird: function (s, a, u, t) { c.scale(s / 300, s / 300); c.rotate(sin(t) * .04); BIRD(a === "eye", "#c89a3c"); },
  /* the bronze plate in eight pieces: a = how many are there; the last one comes flying */
  shards: function (s, a, u, t) { var n = +a || 8; O(0, 0, s * .52, "rgba(0,0,0,.35)"); c.beginPath(); c.arc(0, 0, s * .5, 0, 7); c.strokeStyle = "rgba(230,200,130,.35)"; c.lineWidth = 2; c.stroke(); for (var i = 0; i < n; i++) { var g = i * PI / 4 - PI / 2, k = i === n - 1 ? 1 - ease((u - .12) / .4) : 0; c.save(); c.translate(cos(g + .4) * k * s * 1.1, sin(g + .4) * k * s * 1.1); c.rotate(k * 4); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, s * .49, g + .02, g + PI / 4 - .02); c.closePath(); c.fillStyle = i % 2 ? "#8f7a45" : "#a08a4e"; c.fill(); c.strokeStyle = "#3e3a22"; c.lineWidth = 3; c.stroke(); for (var j = 0; j < 3; j++) { c.beginPath(); c.arc(0, 0, s * (.24 + j * .09), g + .12, g + PI / 4 - .12); c.strokeStyle = "#4f6b58"; c.lineWidth = s * .018; c.setLineDash([s * .03, s * .025]); c.stroke(); c.setLineDash([]); } c.restore(); } if (n > 7) glow(0, 0, s, "rgba(255,210,120,.6)", ease((u - .5) * 3) * (.8 + sin(t * 3) * .2)); },
  drum: function (s, a, u, t) { O(0, 0, s / 2, INK); O(0, 0, s * .48, BRONZE); [.4, .32, .24].forEach(function (r) { c.beginPath(); c.arc(0, 0, s * r, 0, 7); c.strokeStyle = "#5c4218"; c.lineWidth = s * .012; c.stroke(); }); var p = [], i; for (i = 0; i < 28; i++) { var g = i * PI / 14, r = i % 2 ? s * .07 : s * .2; p.push(cos(g) * r, sin(g) * r); } poly(p, "#e4b94a", "#5c4218", 2); for (i = 0; i < 6; i++) { c.save(); c.rotate(i * PI / 3 + t * .05); c.translate(s * .36, 0); c.rotate(PI / 2); c.scale(s / 2600, s / 2600); BIRD(a === "eye"); c.restore(); } },
  city: function (s, a, u) { O(0, 0, s * .5, "#c8323c"); O(0, 0, s * .32, "#fff"); if (a) { box(-a.length * 6 - 8, s * .6, a.length * 12 + 16, 24, 6, "rgba(16,18,31,.85)"); words(a, 0, s * .6 + 13, 16, "#f8dd97"); } },
  dots: function () {}, bars: function (s) { for (var i = -4; i < 5; i++) line([i * s * .11, -s * .6, i * s * .11, s * .6], INK, 12), line([i * s * .11, -s * .6, i * s * .11, s * .6], "#5d6675", 7); },
  cloth: function (s, a) { c.beginPath(); c.moveTo(-s * .3, s * .5); c.quadraticCurveTo(-s * .34, -s * .3, -s * .1, -s * .52); c.quadraticCurveTo(s * .06, -s * .62, s * .14, -s * .46); c.quadraticCurveTo(s * .34, -s * .2, s * .3, s * .5); c.closePath(); c.fillStyle = a || "#d8d3c6"; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); [-.14, .02, .16].forEach(function (x) { line([s * x, -s * .3, s * x * 1.3, s * .46], "rgba(0,0,0,.2)", 4); }); },
  brick: function (s) { for (var y = 0; y < 6; y++) for (var x = 0; x < 5; x++) box(-s * .5 + x * s * .2 - (y % 2 ? s * .05 : 0), -s * .6 + y * s * .2, s * .19, s * .19, 3, (x + y) % 3 ? "#8b6a55" : "#7a5a48", INK, 2.5); },
  spin: function (s, a, u, t) { c.rotate(t * 2.2); for (var i = 0; i < 6; i++) { var g = i * PI / 3; O(cos(g) * s * .42, sin(g) * s * .42, s * .07, i % 2 ? "#e4b94a" : "#c8323c"); c.beginPath(); c.arc(0, 0, s * .42, g + .2, g + .85); c.strokeStyle = "#f4efe2"; c.lineWidth = s * .025; c.stroke(); } },
  smoke: function (s, a, u, t) { for (var i = 0; i < 7; i++) { var k = (t * .28 + i / 7) % 1; c.globalAlpha = (1 - k) * .45; O(sin(i * 2.1 + t) * s * .16 * (1 + k), -k * s, s * (.1 + k * .18), a || "#cfc9d6"); } c.globalAlpha = 1; },
  fire: function (s, a, u, t) { [["#e2582c", 1], ["#f39a3a", .7], ["#ffe08a", .4]].forEach(function (q, j) { c.beginPath(); c.moveTo(-s * .3 * q[1], 0); for (var i = 0; i < 5; i++) c.lineTo(s * q[1] * (-.24 + i * .12), -s * q[1] * (i % 2 ? .85 : .5) + sin(t * 11 + i * 2 + j) * s * .07); c.lineTo(s * .3 * q[1], 0); c.closePath(); c.fillStyle = q[0]; c.fill(); }); glow(0, -s * .3, s * 1.8, "rgba(255,130,50,.6)", .8 + sin(t * 13) * .12); },
  waves: function (s, a, u, t) { for (var i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-s, 200); for (var x = -s; x <= s; x += 20) c.lineTo(x, i * 16 + sin(x / 46 + t * (1.5 + i * .4) + i) * 7); c.lineTo(s, 200); c.closePath(); c.fillStyle = a || ["#2f5f86", "#24507a", "#1a3f66"][i]; c.fill(); } } };
/* a long-feathered bird in the manner of the old bronze drums (our own drawing) */
function BIRD(eye, col) { var b = col || "#4f3a16"; line([-150, 14, -60, 4, 20, 0], b, 14); line([-150, -8, -60, -6], b, 9); line([-138, 34, -60, 14], b, 9); c.beginPath(); c.moveTo(-60, 8); c.quadraticCurveTo(-10, -52, 60, -8); c.quadraticCurveTo(20, 34, -60, 8); c.fillStyle = b; c.fill(); line([30, -6, 78, -34], b, 15); O(84, -38, 19, b); poly([98, -46, 158, -34, 98, -28], b); line([74, -54, 34, -76], b, 7); line([6, 16, 0, 52, 18, 54], b, 6); line([-16, 14, -24, 48, -6, 52], b, 6); O(86, -40, 7.5, "#f3ead2"); if (eye) { O(86, -40, 4.5, "#c8323c"); } }

/* ---------- places ---------- */
function planks(y, a, b) { R(0, y, W, H - y, a); for (var i = -8; i < 9; i++) line([W / 2 + i * 62, y, W / 2 + i * 150, H], b, 2); R(0, y, W, 5, "rgba(0,0,0,.35)"); }
function skyline(seed, base, lo, hi, step, f, lit) { var r = dice(seed), x = -10; while (x < W) { var w = step * (.6 + r() * .8), h = lo + r() * (hi - lo), i, j; R(x, base - h, w - 3, h, f); if (lit) for (i = 0; i < Math.floor(w / 16) - 1; i++) for (j = 0; j < Math.floor(h / 22) - 1; j++) if (r() < .4) R(x + 8 + i * 16, base - h + 12 + j * 22, 7, 10, lit); x += w; } }
function hill(seed, y, a, f) { var r = dice(seed), x; c.beginPath(); c.moveTo(-10, H); c.lineTo(-10, y); for (x = 0; x < 5; x++) c.quadraticCurveTo(x * 200 + 90, y - a * (.4 + r()), x * 200 + 200, y - r() * a * .3); c.lineTo(W + 10, H); c.closePath(); c.fillStyle = f; c.fill(); }
function hut(x, w, f, roof) { R(x - w * .4, FL - w * .4, w * .8, w * .45, f); poly([x - w * .62, FL - w * .36, x, FL - w * .95, x + w * .62, FL - w * .36], roof, INK, 3); R(x - w * .12, FL - w * .25, w * .22, w * .26, "#f4c56a"); }
function column(x, w, h, f) { R(x - w / 2, FL - h, w, h, f); [.2, .5, .8].forEach(function (k) { R(x - w / 2 + w * k - 2, FL - h, 3, h, "rgba(0,0,0,.16)"); }); R(x - w * .7, FL - h - 12, w * 1.4, 14, shadeOr(f)); R(x - w * .7, FL - 12, w * 1.4, 14, shadeOr(f)); }
function shadeOr(f) { return f[0] === "#" ? shade(f, .15) : f; }
function dark(n, d) { return NIGHT ? n : d; }
/* still: painted once for each shot; the ones in LIVE move */
var STILL = {
  room: function (a) { a = a || "#5d4a5e"; R(0, 0, W, FL, fall(0, FL, [shade(a, -.35), a])); for (var i = 0; i < 25; i++) R(i * 40, 0, 2, FL - 96, "rgba(255,255,255,.045)"); R(0, FL - 96, W, 96, shade(a, -.42)); R(0, FL - 100, W, 6, shade(a, .12)); for (i = 0; i < 9; i++) box(i * 112 + 12, FL - 82, 90, 66, 3, null, shade(a, -.2), 3); planks(FL, "#4a3226", "rgba(0,0,0,.25)"); },
  office: function () { STILL.room("#7b7263"); STILL.win(0, 300, 250); [[210, "🕵️"]].forEach(function () {}); box(60, FL - 170, 120, 170, 4, "#6d7480", INK, 4); [0, 1, 2].forEach(function (i) { box(70, FL - 160 + i * 52, 100, 44, 3, "#838b98", INK, 2.5); R(108, FL - 142 + i * 52, 24, 6, INK); }); },
  wood: function (a) { a = a || "#6b4a34"; R(0, 0, W, FL, fall(0, FL, [shade(a, -.4), a])); for (var i = 0; i < 16; i++) R(i * 62, 0, 3, FL, "rgba(0,0,0,.28)"); R(0, 60, W, 16, shade(a, -.45)); planks(FL, shade(a, -.28), "rgba(0,0,0,.3)"); },
  paper: function () { R(0, 0, W, FL, "#e4d5b0"); for (var i = 0; i < 9; i++) { R(i * 120, 0, 8, FL, "#5b4030"); } for (i = 0; i < 6; i++) R(0, i * 86 + 20, W, 4, "#7a5a42"); planks(FL, "#b59a63", "rgba(0,0,0,.18)"); },
  stone: function (a) { a = a || "#4a5058"; R(0, 0, W, H, fall(0, H, [shade(a, -.6), a, shade(a, -.35)])); var r = dice(5), y, x; for (y = 0; y < 8; y++) for (x = -1; x < 11; x++) box(x * 98 + (y % 2) * 48, y * 57 + 2, 93, 52, 6, null, "rgba(0,0,0," + (.2 + r() * .15).toFixed(2) + ")", 3); R(0, FL, W, H, shade(a, -.5)); },
  white: function () { R(0, 0, W, FL, fall(0, FL, ["#a9c0c9", "#dbe7ea"])); for (var i = 0; i < 12; i++) R(i * 84, FL - 130, 2, 130, "rgba(60,90,110,.2)"); R(0, FL - 134, W, 6, "#7fa5b3"); planks(FL, "#9fb3b8", "rgba(60,90,110,.25)"); },
  hall: function (a) { a = a || "#5b5468"; R(0, 0, W, FL, fall(0, FL, [shade(a, -.5), a])); for (var i = 0; i < 6; i++) { var x = i * 184 + 20; c.beginPath(); c.moveTo(x + 30, FL); c.lineTo(x + 30, 190); c.arc(x + 92, 190, 62, PI, 0); c.lineTo(x + 154, FL); c.closePath(); c.fillStyle = shade(a, -.35); c.fill(); column(x, 30, FL - 90, shade(a, .1).replace("rgb", "rgb")); } R(0, 70, W, 20, shade(a, .1)); R(0, FL, W, H - FL, fall(FL, H, ["#1b1a24", "#3a3646"])); for (i = -8; i < 9; i++) line([W / 2 + i * 70, FL, W / 2 + i * 170, H], "rgba(255,255,255,.09)", 2); },
  stage: function (a) { R(0, 0, W, FL, fall(0, FL, ["#0d0a14", "#2c1a2a"])); planks(FL, "#7a5236", "rgba(0,0,0,.28)"); [0, 1].forEach(function (s) { for (var i = 0; i < 5; i++) { var x = s ? W - i * 34 : i * 34 - 34; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 24, 240, x + (s ? -8 : 8), FL + 20); c.lineTo(x + 34, FL + 20); c.lineTo(x + 34, 0); c.closePath(); c.fillStyle = i % 2 ? "#8c2430" : "#a5303c"; c.fill(); } }); for (var i = 0; i < 10; i++) { c.beginPath(); c.ellipse(i * 106, 0, 58, 46, 0, 0, PI); c.fillStyle = i % 2 ? "#8c2430" : "#a5303c"; c.fill(); } },
  vault: function () { R(0, 0, W, FL, fall(0, FL, ["#2f3846", "#5a6678"])); for (var y = 0; y < 5; y++) for (var x = 0; x < 13; x++) { box(x * 76 - 8, y * 78 + 18, 68, 68, 3, "#6d7a8e", "#39424f", 3); O(x * 76 + 44, y * 78 + 52, 4, "#39424f"); } planks(FL, "#39424f", "rgba(0,0,0,.2)"); },
  corridor: function (a) { STILL.room(a || "#7a4b42"); for (var i = 0; i < 4; i++) { c.save(); c.translate(130 + i * 235, FL - 118); THINGS.door(190); c.restore(); R(130 + i * 235 + 88, 170, 10, 22, "#e4b94a"); glow(130 + i * 235 + 93, 170, 80, "rgba(255,200,110,.5)"); } R(0, FL + 30, W, 60, "#8c2f3a"); },
  city: function (a) { R(0, 0, W, FL, fall(0, FL, ["#141c38", "#33416b", "#7a6a86"])); skyline(11, FL, 90, 260, 70, "#1b2442", "#f4c56a"); skyline(29, FL, 40, 130, 90, "#111831", "#f8dd97"); R(0, FL, W, H, "#2a2d3d"); R(0, FL, W, 6, "#4b4f63"); for (var i = 0; i < 8; i++) R(i * 140, FL + 52, 70, 6, "#6b6f82"); },
  town: function () { R(0, 0, W, FL, fall(0, FL, ["#7fb2d9", "#dcebee"])); skyline(11, FL, 90, 240, 70, "#a9b8c6", "#d6e4ea"); skyline(29, FL, 40, 140, 90, "#c2a98f", "#f3e6cd"); R(0, FL, W, H, "#7d818c"); R(0, FL, W, 8, "#b9b4a8"); for (var i = 0; i < 8; i++) R(i * 140, FL + 52, 70, 6, "#d9d6cc"); },
  field: function (a) { R(0, 0, W, FL, fall(0, FL, dark(["#1a2350", "#4a5688"], ["#6fa3cf", "#cfe3ea"]))); hill(5, FL - 60, 110, NIGHT ? "#33455a" : "#7f9a86"); hill(9, FL - 20, 60, NIGHT ? "#2d4a44" : "#6a8a5f"); R(0, FL, W, H, a || (NIGHT ? "#35543f" : "#5c7d4a")); },
  sea: function (a) { R(0, 0, W, H, fall(0, FL, dark(["#0e1530", "#2a3a63", "#51648a"], ["#5f95c2", "#a9cbdc", "#e6ecdf"]))); R(0, 300, W, H, NIGHT ? "#1d3a5c" : "#3a7399"); },
  deck: function () { STILL.sea(); R(0, FL, W, H, "#8a6444"); for (var i = -8; i < 9; i++) line([W / 2 + i * 80, FL, W / 2 + i * 170, H], "rgba(0,0,0,.3)", 3); line([0, FL - 74, W, FL - 74], "#e9e6e0", 7); line([0, FL - 40, W, FL - 40], "#e9e6e0", 4); for (i = 0; i < 9; i++) line([i * 120 + 20, FL - 74, i * 120 + 20, FL], "#e9e6e0", 6); },
  pier: function () { STILL.sea(); planks(FL, "#7a6048", "rgba(0,0,0,.35)"); for (var i = 0; i < 6; i++) box(i * 190 + 10, FL - 34, 22, 60, 5, "#4b3a2c", INK, 3); },
  snowy: function () { R(0, 0, W, FL, fall(0, FL, dark(["#1f2c58", "#6677a8"], ["#5a87b8", "#cfe0ec"]))); hill(251, FL - 60, 170, "#9fb6cb"); hill(3, FL - 24, 90, "#dbe7f1"); R(0, FL - 14, W, H, "#f3f7fb"); [120, 830].forEach(function (x) { hut(x, 130, "#5b4030", "#f3f7fb"); }); },
  village: function () { R(0, 0, W, FL, fall(0, FL, dark(["#1a2340", "#565f80"], ["#8fb0c6", "#dfe3d6"]))); hill(15, FL - 40, 130, NIGHT ? "#2a3644" : "#7f9a86"); [90, 250, 700, 870].forEach(function (x, i) { hut(x, 120 + i % 2 * 30, "#4a3b33", "#2c2730"); }); R(0, FL, W, H, "#4a4640"); },
  desert: function () { R(0, 0, W, FL, fall(0, FL, ["#d08a4c", "#f1cf94"])); hill(401, FL - 20, 120, "#c99355"); hill(409, FL + 4, 60, "#b57f45"); R(0, FL, W, H, "#c08a4e"); },
  canal: function () { R(0, 0, W, 340, fall(0, 340, ["#1f2747", "#54506f", "#a27a72"])); hill(307, 340, 50, "#232a3c"); [110, 300, 660, 860].forEach(function (x, i) { R(x - 60, 236, 120, 84, "#4b3a30"); poly([x - 84, 240, x, 172 + i % 2 * 12, x + 84, 240], "#33282a", INK, 3); R(x - 16, 262, 32, 34, "#f4c56a"); [-46, 46].forEach(function (d) { R(x + d - 4, 318, 8, 66, "#2b2220"); }); }); R(0, 356, W, H, "#26405a"); planks(FL + 6, "#6b5038", "rgba(0,0,0,.35)"); },
  venice: function () { R(0, 0, W, 360, fall(0, 360, dark(["#1a2350", "#4a4a78"], ["#7fb2d9", "#f0dcc0"]))); var f = ["#c98a6a", "#d9b98a", "#b86f5a", "#d8c8a8", "#c07a62", "#caa57a"]; for (var i = 0; i < 6; i++) { var x = i * 164 - 10, h = 200 + i * 53 % 80; R(x, 360 - h, 160, h, NIGHT ? shade(f[i], -.55) : f[i]); for (var y = 0; y < 3; y++) for (var j = 0; j < 3; j++) { var a = x + 28 + j * 46, b = 360 - h + 34 + y * 62; c.beginPath(); c.moveTo(a, b + 34); c.lineTo(a, b); c.quadraticCurveTo(a + 11, b - 18, a + 22, b); c.lineTo(a + 22, b + 34); c.closePath(); c.fillStyle = NIGHT ? (i + j + y) % 3 ? "#1a1f38" : "#f4c56a" : "#4a5a6b"; c.fill(); } } R(0, 360, W, H, NIGHT ? "#1d3452" : "#4f8a94"); [180, 520, 800].forEach(function (x) { R(x, 270, 9, 140, "#f1efe8"); for (var k = 0; k < 5; k++) R(x, 276 + k * 26, 9, 12, "#c8323c"); }); R(0, FL + 6, W, H, NIGHT ? "#5a5a68" : "#c9bda6"); for (i = -8; i < 9; i++) line([W / 2 + i * 80, FL + 6, W / 2 + i * 170, H], "rgba(0,0,0,.15)", 2); },
  ruins: function () { R(0, 0, W, FL, fall(0, FL, ["#8d8a8c", "#d0c3b2"])); var r = dice(353), i; for (i = 0; i < 9; i++) { var x = i * 116 - 20, h = 110 + r() * 170; poly([x, FL, x, FL - h, x + 26, FL - h + 34, x + 44, FL - h - 14, x + 70, FL - h + 50, x + 98, FL - h + 20, x + 100, FL], i % 2 ? "#6b615c" : "#7d716a"); R(x + 22, FL - h + 70, 18, 28, "#d0c3b2"); R(x + 60, FL - h + 80, 18, 28, "#4a4340"); } R(0, FL, W, H, "#7a6f66"); for (i = 0; i < 20; i++) O(r() * W, FL + r() * 70, 6 + r() * 14, "#5f5650", 6); },
  forum: function () { R(0, 0, W, FL, fall(0, FL, dark(["#1a2148", "#5a4a72"], ["#5f9ac8", "#f1dcb0"]))); hill(12, FL - 40, 90, "#a9a67a"); for (var i = 0; i < 7; i++) column(60 + i * 140, 34, 250, "#d9cdb4"); R(0, FL - 292, W, 32, "#d9cdb4"); poly([180, FL - 292, 480, FL - 392, 780, FL - 292], "#cbbd9f", "#a9987a", 4); R(0, FL, W, H, "#cbb58e"); for (i = -6; i < 7; i++) line([W / 2 + i * 90, FL, W / 2 + i * 190, H], "rgba(0,0,0,.12)", 2); },
  rampart: function () { R(0, 0, W, FL, fall(0, FL, ["#7a6a7e", "#d9a06a"])); hill(419, FL - 80, 170, "#7d6a5a"); hill(8, FL - 40, 90, "#96795a"); R(0, FL - 150, W, 150, "#a58a66"); for (var i = 0; i < 16; i++) R(i * 64, FL - 184, 40, 38, "#a58a66"); for (var y = 0; y < 5; y++) for (i = 0; i < 13; i++) box(i * 80 - y % 2 * 40, FL - 148 + y * 30, 76, 27, 2, null, "rgba(60,40,20,.28)", 2.5); box(740, FL - 290, 150, 290, 3, "#977c5a", INK, 4); for (i = 0; i < 4; i++) R(738 + i * 42, FL - 312, 28, 26, "#977c5a"); R(0, FL, W, H, "#8f7450"); },
  fair: function () { R(0, 0, W, FL, fall(0, FL, dark(["#1a2350", "#5a4a68"], ["#7fb2d6", "#f3e3bd"]))); for (var i = 0; i < 6; i++) { c.beginPath(); c.arc(i * 190, FL - 130, 95, PI, 0); c.fillStyle = "#c9d9dc"; c.fill(); c.strokeStyle = "#7c8f94"; c.lineWidth = 5; c.stroke(); R(i * 190 - 95, FL - 130, 190, 130, i % 2 ? "#d9c7a0" : "#cbb58e"); line([i * 190, FL - 225, i * 190, FL - 268], "#6b5a42", 5); poly([i * 190, FL - 268, i * 190 + 44, FL - 258, i * 190, FL - 246], i % 2 ? "#c8323c" : "#3f62b5"); } R(0, FL, W, H, "#b59a6c"); },
  plaza: function () { R(0, 0, W, FL, fall(0, FL, dark(["#1a2350", "#5a5a80"], ["#7ba6cf", "#e6dcc4"]))); skyline(41, FL, 80, 210, 100, "#a99c8c", "#6f7f8f"); R(0, FL, W, H, "#b5a893"); for (var i = -8; i < 9; i++) line([W / 2 + i * 70, FL, W / 2 + i * 170, H], "rgba(0,0,0,.13)", 2); },
  map: function () { R(0, 0, W, H, "#18324a"); for (var i = 1; i < 10; i++) { R(i * 96, 0, 1.5, H, "rgba(255,255,255,.09)"); R(0, i * 54, W, 1.5, "rgba(255,255,255,.09)"); } var g = "#5f7f68"; [[70, 110, 130, 60, 210, 60, 280, 110, 250, 170, 200, 200, 190, 240, 150, 200, 100, 160], [220, 260, 290, 270, 310, 320, 270, 400, 245, 460, 228, 380, 205, 310], [430, 120, 470, 70, 540, 70, 560, 120, 520, 165, 450, 170], [430, 210, 500, 190, 580, 215, 600, 270, 555, 310, 545, 390, 505, 420, 480, 340, 430, 280], [560, 110, 640, 60, 780, 60, 880, 110, 850, 180, 790, 200, 770, 250, 730, 280, 700, 230, 670, 300, 630, 220, 580, 200], [770, 350, 840, 330, 890, 370, 870, 420, 800, 420]].forEach(function (p) { c.beginPath(); var n = p.length; c.moveTo((p[0] + p[n - 2]) / 2, (p[1] + p[n - 1]) / 2); for (var j = 0; j < n; j += 2) { var a = (j + 2) % n; c.quadraticCurveTo(p[j], p[j + 1], (p[j] + p[a]) / 2, (p[j + 1] + p[a + 1]) / 2); } c.closePath(); c.fillStyle = g; c.fill(); c.strokeStyle = "#a9c4a0"; c.lineWidth = 2; c.stroke(); }); },
  black: function (a) { R(0, 0, W, H, a || "#0c0d16"); },
  train: function () { R(0, 0, W, H, "#5a4038"); R(0, 0, W, 70, "#3b2a26"); R(0, FL - 90, W, 90, "#432e28"); R(0, FL - 94, W, 6, "#c89a3c"); planks(FL, "#6e2f36", "rgba(0,0,0,.25)"); },
  river: function () { R(0, 0, W, FL, fall(0, FL, ["#d98a5a", "#f3cf95"])); hill(77, FL - 70, 130, "#8a6a4a"); hill(21, FL - 30, 60, "#5f6b3f"); R(0, FL - 34, W, 40, "#6fa0a6"); R(0, FL, W, H, "#9a7a4c"); },
  yard: function () { R(0, 0, W, FL, fall(0, FL, ["#3a3560", "#c9785a", "#f3cf95"])); hill(61, FL - 20, 70, "#4a4a3a"); R(0, FL, W, H, "#7d6a48"); R(560, FL - 90, 400, 90, "#7a4a38"); poly([530, FL - 86, 590, FL - 150, 930, FL - 150, 990, FL - 86], "#5a3230", INK, 4); [600, 700, 800, 900].forEach(function (x) { R(x, FL - 90, 12, 90, "#8c2f2a"); }); },
  /* things in the room */
  win: function (a, x, y) { x = x || 640; y = y || 90; var w = 190, h = 200; R(x - 8, y - 8, w + 16, h + 16, "#3b2a26"); R(x, y, w, h, fall(y, y + h, NIGHT ? ["#16203e", "#3c4f7c"] : ["#7fb2d9", "#dcebee"])); skyline2(x, y, w, h); line([x + w / 2, y, x + w / 2, y + h], "#3b2a26", 7); line([x, y + h / 2, x + w, y + h / 2], "#3b2a26", 7); R(x - 18, y + h + 6, w + 36, 10, "#5b4030"); },
  shelf: function (a) { var r = dice(17), x0 = a ? +a / 100 * W : 40, y, x; R(x0, 60, 250, FL - 60, "#3b2820"); for (y = 0; y < 5; y++) { R(x0 + 8, 68 + y * 77, 234, 68, "#24180f"); for (x = 0; x < 212;) { var w = 10 + r() * 14, h = 40 + r() * 24; R(x0 + 14 + x, 136 + y * 77 - h, w, h, ["#8c3a34", "#3f5d7d", "#5f7d4a", "#b98a4c", "#6b4a78"][Math.floor(r() * 5)]); x += w + 2; } } },
  picture: function (a) { [[90, 110, 100, 76], [780, 100, 90, 110]].forEach(function (p, i) { box(p[0], p[1], p[2], p[3], 2, i ? "#5c7a86" : "#8a9a6a", "#c89a3c", 8); }); },
  clocks: function () { for (var i = 0; i < 6; i++) { c.save(); c.translate(110 + i * 148, 140); O(0, 0, 47, "#c89a3c"); c.restore(); } },
  counter: function () { box(520, FL - 104, 460, 124, 5, "#6e3b2c", INK, 4); R(508, FL - 116, 480, 16, "#a5794a"); },
  bar: function () { STILL.counter(); for (var i = 0; i < 9; i++) { box(560 + i * 42, 170, 20, 58, 6, ["#7fa86a", "#b8653a", "#5d7fa8"][i % 3], INK, 2.5); } R(540, 228, 420, 9, "#3b2820"); },
  moon: function (a) { var x = a ? +a / 100 * W : 720; O(x, 96, 48, "#f6eecb"); O(x - 14, 86, 9, "#e3d7a8"); O(x + 13, 108, 12, "#e3d7a8"); glow(x, 96, 210, "rgba(240,230,180,.45)"); },
  sun: function (a) { var x = a ? +a / 100 * W : 740; O(x, 120, 44, "#fff1b8"); glow(x, 120, 260, "rgba(255,220,130,.7)"); },
  tower: function () { R(120, FL - 330, 90, 330, "#4b4458"); poly([110, FL - 326, 165, FL - 400, 220, FL - 326], "#33304a", INK, 4); O(165, FL - 270, 34, INK); O(165, FL - 270, 30, "#f6efdc"); line([165, FL - 270, 165, FL - 293], INK, 4); line([165, FL - 270, 178, FL - 262], INK, 5); },
  gate: function () { [250, 610].forEach(function (x) { box(x, FL - 200, 46, 200, 3, "#8a7a6a", INK, 4); O(x + 23, FL - 212, 18, "#a5957f"); }); for (var i = 0; i < 12; i++) line([306 + i * 26, FL, 306 + i * 26, FL - 150 - sin(i / 11 * PI) * 40], "#2b2f3d", 6); line([296, FL - 60, 610, FL - 60], "#2b2f3d", 6); },
  tree: function (a) { var x = a ? +a / 100 * W : 150; line([x, FL + 8, x - 6, FL - 160], "#3e2c22", 34); [[-60, -210, 74], [44, -226, 84], [0, -280, 80], [-110, -176, 52], [104, -180, 58]].forEach(function (p) { O(x + p[0], FL + p[1], p[2], "#3d5a3c", p[2] * .72); }); [-70, -34, 40, 82].forEach(function (d) { line([x + d, FL - 180, x + d * 1.05, FL - 40], "#5b4634", 5); }); },
  pagoda: function () { for (var i = 0; i < 4; i++) { var w = 170 - i * 28, y = FL - i * 70; R(200 - w * .32, y - 62, w * .64, 62, "#7a3430"); poly([200 - w * .66, y - 54, 200 - w * .3, y - 82, 200 + w * .3, y - 82, 200 + w * .66, y - 54], "#2f2a33", INK, 3); } line([200, FL - 290, 200, FL - 350], "#2f2a33", 6); },
  torii: function () { line([330, FL, 336, FL - 230], "#b8413a", 22); line([630, FL, 624, FL - 230], "#b8413a", 22); line([290, FL - 236, 670, FL - 236], "#b8413a", 24); line([318, FL - 188, 642, FL - 188], "#b8413a", 14); },
  cable: function () { c.beginPath(); c.moveTo(-10, 60); c.quadraticCurveTo(480, 170, 970, 40); c.strokeStyle = "#23242c"; c.lineWidth = 5; c.stroke(); },
  houses: function () { [120, 330, 640, 850].forEach(function (x, i) { var f = ["#d9508a", "#4fa3a0", "#e4b94a", "#7a6ac0"][i]; R(x - 70, FL - 130, 140, 130, f); poly([x - 92, FL - 126, x, FL - 200, x + 92, FL - 126], shade(f, -.3), INK, 3); R(x - 16, FL - 62, 32, 62, "#f8ecd0"); [-44, 44].forEach(function (d) { box(x + d - 14, FL - 100, 28, 28, 2, "#f8ecd0", INK, 2.5); }); }); },
  seats: function () { for (var y = 0; y < 2; y++) for (var i = 0; i < 12; i++) { box(i * 88 - 30 + y * 40, H - 74 + y * 34, 76, 80, 14, y ? "#4a1c26" : "#641f2b", INK, 3); } },
  shelves: function () { for (var y = 0; y < 3; y++) { R(40, 130 + y * 90, 880, 10, "#5b4030"); for (var i = 0; i < 15; i++) emoji(["🧸", "🐎", "🚂", "🎎", "🪆", "🐘"][(i * 7 + y * 3) % 6], 74 + i * 58, 106 + y * 90, 40); } },
  masks: function () { for (var i = 0; i < 14; i++) { var x = 70 + (i % 7) * 136, y = 100 + Math.floor(i / 7) * 130; c.beginPath(); c.ellipse(x, y, 30, 40, 0, 0, 7); c.fillStyle = ["#f4ead8", "#c94f4a", "#e4c88a"][i % 3]; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); line([x - 16, y - 6, x - 5, y - 3], INK, 4); line([x + 5, y - 3, x + 16, y - 6], INK, 4); O(x, y + 18, 8, "#7d2230", 4); } },
  mural: function () { box(150, 50, 660, 330, 4, "#e6cf9a", "#6b4a2c", 8); O(480, 150, 62, "#c8604a"); O(480, 150, 50, "#e4b94a"); [[230, 130], [700, 110], [300, 250], [660, 240], [480, 300]].forEach(function (p, i) { var f = i % 2 ? "#4f8f8a" : "#5d7fa8"; [[-34, 6, 26], [0, -8, 32], [36, 6, 24]].forEach(function (q) { O(p[0] + q[0], p[1] + q[1], q[2], f); O(p[0] + q[0], p[1] + q[1], q[2] * .6, shade(f, .35)); }); R(p[0] - 62, p[1] + 14, 126, 12, f); }); for (var i = 0; i < 7; i++) line([240 + i * 80, 360, 240 + i * 80, 336], "#4f7d4a", 6), O(240 + i * 80, 328, 13, "#d9708a", 9); },
  banner: function () { [160, 480, 800].forEach(function (x, i) { poly([x - 40, 0, x + 40, 0, x + 40, 190, x, 160, x - 40, 190], i % 2 ? "#c8323c" : "#3f62b5", INK, 3); O(x, 86, 18, "#e4b94a"); }); },
  arch: function () { c.beginPath(); c.moveTo(330, FL); c.lineTo(330, 190); c.arc(480, 190, 150, PI, 0); c.lineTo(630, FL); c.closePath(); c.fillStyle = "#07080f"; c.fill(); c.strokeStyle = "#8a8f86"; c.lineWidth = 16; c.stroke(); } };
function skyline2(x, y, w, h) { var r = dice(9); for (var i = 0; i < 7; i++) { var k = 30 + r() * 70; R(x + i * w / 7, y + h - k, w / 7 - 2, k, NIGHT ? "#121a33" : "#9fb0bf"); if (r() < .7) R(x + i * w / 7 + 8, y + h - k + 12, 7, 9, NIGHT ? "#f4c56a" : "#dbe7ec"); } }
/* the ones that move; t: seconds, u: 0 to 1 */
var LIVE = {
  hearth: function (a, t) { box(60, FL - 170, 200, 170, 4, "#6b5a52", INK, 4); box(96, FL - 116, 128, 116, 4, "#120c0c", INK, 3); c.save(); c.translate(160, FL - 6); THINGS.fire(84, "", 0, t); c.restore(); },
  tick: function (a, t) { for (var i = 0; i < 6; i++) { c.save(); c.translate(110 + i * 148, 140); THINGS.clock(82, a === "12" ? "12" : (i * 2 + 1) + ":" + (i * 7 % 60), 0, t); c.restore(); } },
  wave: function (a, t) { c.save(); c.translate(W / 2, 330); THINGS.waves(W * .62, "", 0, t); c.restore(); },
  tide: function (a, t) { c.save(); c.translate(W / 2, FL + 22); THINGS.waves(W * .62, "", 0, t); c.restore(); },
  passing: function (a, t) { for (var i = 0; i < 4; i++) { var x = 70 + i * 230; c.save(); c.beginPath(); c.rect(x, 110, 150, 150); c.clip(); R(x, 110, 150, 150, a === "tunnel" ? "#08090f" : "#1b2442"); for (var j = 0; j < 4; j++) { var k = (j * 75 - t * 620) % 300; if (k < 0) k += 300; if (a === "tunnel") R(x - 60 + k, 170, 34, 7, "#f4c56a"); else R(x - 60 + k, 190 + j % 2 * 16, 60, 90, "#0f1630"); } c.restore(); box(x, 110, 150, 150, 8, null, "#2b1d1a", 9); } },
  crowd: function (a, t) { var r = dice(83), n = 13; for (var i = 0; i < n; i++) { var x = i * 80 - 6 + r() * 26, y = H - 20 - r() * 34 + sin(t * 3 + i) * 3, f = ["#1b1a2a", "#241f30", "#17182a"][i % 3]; O(x, y - 34, 26, f, 29); c.beginPath(); c.ellipse(x, y + 44, 48, 52, 0, 0, 7); c.fillStyle = f; c.fill(); if (a === "up") line([x + 30, y + 10, x + 40, y - 50 + sin(t * 8 + i) * 8], f, 14); } },
  lanterns: function (a, t) { for (var i = 0; i < 8; i++) { c.save(); c.translate(60 + i * 122, 40 + i % 2 * 26); c.rotate(sin(t * 1.4 + i) * .1); THINGS.lamp(54, i % 2 ? "#e2582c" : "#f4c56a", 0, t + i); c.restore(); } },
  rain: function (a, t) { var r = dice(8); c.beginPath(); for (var i = 0; i < 90; i++) { var x = (r() * 1100 - t * 120) % 1100, y = (r() * H + t * 900) % (H + 40) - 20; if (x < 0) x += 1100; c.moveTo(x, y); c.lineTo(x - 5, y + 22); } c.strokeStyle = "rgba(190,215,240,.5)"; c.lineWidth = 2; c.stroke(); },
  storm: function (a, t) { LIVE.rain(a, t); LIVE.rain(a, t * 1.3 + 3); var k = (t * .31) % 1; if (k < .05) R(0, 0, W, H, "rgba(225,235,255," + (.35 * (1 - k / .05)).toFixed(2) + ")"); },
  snow: function (a, t) { bits(70, 151, t, 46, function (x, y, r) { O(x, y, 2 + r * 3.4, "rgba(255,255,255,.9)"); }); },
  ash: function (a, t) { bits(46, 353, t, 30, function (x, y, r, i) { O(x, y, 2 + r * 2.5, i % 5 ? "rgba(90,85,88,.8)" : "#f39a3a"); }); },
  petals: function (a, t) { bits(28, 5, t, 40, function (x, y, r) { O(x, y, 5, "#f3b9c6", 3); }); },
  confetti: function (a, t) { bits(60, 77, t, 90, function (x, y, r, i) { R(x, y, 7, 4 + r * 5, ["#e4b94a", "#c8323c", "#4fa3a0", "#f4efe2"][i % 4]); }); },
  pages: function (a, t) { bits(16, 31, t, 60, function (x, y, r, i) { c.save(); c.translate(x, y); c.rotate(sin(t * 2 + i) * .8); R(-13, -17, 26, 34, "#f3ead2"); for (var j = 0; j < 4; j++) R(-9, -11 + j * 7, 18, 2, "#6a6070"); c.restore(); }); },
  embers: function (a, t) { bits(34, 19, -t, 60, function (x, y, r) { O(x, y, 1.6 + r * 2, "#ffb05a"); }); },
  fog: function (a, t) { for (var i = 0; i < 5; i++) { var x = (i * 260 + t * 18) % 1300 - 170; c.globalAlpha = .2; O(x, FL - 20 - i % 2 * 60, 210, "#cfd6df", 46); } c.globalAlpha = 1; },
  dust: function (a, t) { bits(26, 3, -t, 10, function (x, y, r) { O(x, y, 1.2 + r * 1.6, "rgba(255,235,190,.5)"); }); },
  lights: function (a, t) { for (var i = 0; i < 22; i++) { var x = i * 46; O(x, 44 + sin(i * .9) * 18, 6, ["#f4c56a", "#e2582c", "#7fd0c0"][i % 3]); if ((i + Math.floor(t * 2)) % 3 === 0) glow(x, 44 + sin(i * .9) * 18, 34, "rgba(255,220,140,.8)"); } },
  fireworks: function (a, t) { [[200, 120, 0], [520, 90, .4], [780, 150, .75]].forEach(function (p, n) { var k = (t * .6 + p[2]) % 1; for (var i = 0; i < 16; i++) { var g = i * PI / 8, d = ease(k) * 95; c.globalAlpha = 1 - k; O(p[0] + cos(g) * d, p[1] + sin(g) * d + k * k * 30, 4, ["#f4c56a", "#e2708a", "#7fd0f0"][n]); } }); c.globalAlpha = 1; } };
function bits(n, seed, t, v, f) { var r = dice(seed); for (var i = 0; i < n; i++) { var a = r(), b = r(), q = r(), y = (b * (H + 40) + t * v * (.6 + q * .8)) % (H + 40); if (y < 0) y += H + 40; f(a * W + sin(t * .9 + i) * 22, y - 20, q, i); } }
/* light over the whole picture: [multiplied color, how dark the edges are] */
var LIGHT = { night: "#a9b4e6", dusk: "#f0b69a", dawn: "#f6cfb0", dim: "#b0abc4", red: "#e88a80", cold: "#a9cdf0", sepia: "#e6cfa6", green: "#a8cfae" };

/* ---------- a script becomes shots ---------- */
var CAM = { in: [1, 1.12], out: [1.14, 1], close: [1.3, 1.4], wide: [1, 1], left: [1.12, 1.12, .58, .42], right: [1.12, 1.12, .42, .58] };
function num(p) { return p.split(">").map(function (q) { var l = q.split(","); return [+l[0], l[1] ? +l[1] : 0]; }); }
function item(s) {
  var l = s.trim().split(/\s+/), o = { at: 0 }, i, x;
  if (l[0][0] === "*") {
    o.thing = l[0].slice(1); i = o.thing.indexOf("/"); o.arg = ""; if (/^[a-z]+(\/|$)/.test(o.thing)) { if (i > 0) { o.arg = o.thing.slice(i + 1).replace(/_/g, " "); o.thing = o.thing.slice(0, i); } o.draw = 1; } o.x = num(l[1]); o.size = 60; o.how = [];
    l.slice(2).forEach(function (x) { if (x[0] === "@") o.at = +x.slice(1); else if (/^\d/.test(x)) o.size = +x; else o.how.push(x); }); return o;
  }
  o.id = l[0]; o.x = num(l[1]); o.pose = (l[2] || "stand").split(">"); o.scale = 1;
  for (i = 3; i < l.length; i++) { x = l[i]; if (x[0] === "+") o.hold = x.slice(1); else if (x[0] === "=") o.say = x.slice(1); else if (x[0] === "~") o.mod = x.slice(1); else if (x === "<" || x === ">") o.dir = x === "<" ? -1 : 1; else if (x[0] === "@") o.at = +x.slice(1); else if (x[0] === "*") o.scale = +x.slice(1); else if (x[0] === "!") o.face = x.slice(1); else if (x === "bare") o.bare = 1; else o.odd = x; }
  if (o.x.length > 1 && o.pose.length < 2 && !GO[o.pose[0]] && o.pose[0] !== "fall") o.pose.unshift("walk"); if (o.x.length > 1 && o.pose.length < 2 && /^(walk|run|sneak|push)$/.test(o.pose[0])) o.pose.push("stand");
  return o;
}
function shot(a) {
  var o = { still: [], live: [], cam: CAM.in, fx: null, t: [a[2], a[3]], items: a[1] ? a[1].split(";").map(item) : [], light: [], front: [] };
  a[0].split(/\s+/).forEach(function (w, n) { var i = w.indexOf("/"), k = i > 0 ? w.slice(0, i) : w, v = i > 0 ? w.slice(i + 1) : ""; if (/^(moon|storm)$/.test(k)) o.night = true; if (STILL[k]) o.still.push([k, v]); else if (LIVE[k]) (/^(rain|storm|snow|ash|petals|confetti|pages|embers|fog|dust|crowd)$/.test(k) ? o.front : o.live).push([k, v]); else if (LIGHT[k]) { o.light.push(LIGHT[k]); if (/^(night|dim)$/.test(k)) o.night = true; } else if (CAM[k]) o.cam = CAM[k]; else if (/^f\d+$/.test(k)) o.fx = +k.slice(1) / 100; else if (/^(tense|reveal|end)$/.test(k)) o.mark = k; else if (k.slice(0, 2) === "m:") o.music = k.slice(2); else if (k === "shake") o.shake = 1; else (o.odd = o.odd || []).push(k); });
  if (o.still.some(function (x) { return x[0] === "seats"; })) o.still = o.still.filter(function (x) { return x[0] !== "seats" || !(o.seats = 1); });
  o.d = clamp(2.1 + Math.max(o.t[0].length, o.t[1].length) * .052, 4.4, 9.5); return o;
}
var OPEN = 4.2, CLOSE = 4.6;
/* id: a case, or "saga"; c: {ic, n, lvl, music}. The whole film: when each shot begins, and which music belongs to it */
function film(id) {
  var r = REELS[id]; if (!r) return null; if (r.film) return r.film; var t = OPEN, mark = "", l = r.shots.map(function (a) { var s = shot(a); s.at = t; t += s.d; if (s.mark) mark = s.mark; s.phase = mark; return s; });
  return r.film = { id: id, shots: l, cast: r.cast, end: t, long: t + CLOSE };
}
root.reel = function (id, cast, shots) { REELS[id] = { cast: cast, shots: shots }; };
function who(F, id, me) { return look((F.cast && F.cast[id]) || CAST[id === "me" ? me || "conan" : id] || CAST.man); }

/* ---------- one moment of a film ---------- */
function along(x, k) { var n = x.length - 1; if (!n) return [x[0][0], x[0][1], 0]; var q = clamp(k, 0, 1) * n, i = Math.min(n - 1, Math.floor(q)), e = n > 1 ? q - i : ease(q); return [lerp(x[i][0], x[i + 1][0], e), lerp(x[i][1], x[i + 1][1], e), x[i + 1][0] - x[i][0]]; }
function actor(F, o, t, d, me, n) {
  var u = t / d, k = (u - .04 - o.at) / (.54 - o.at * .5), p = along(o.x, k), cut = (o.x.length > 1 ? .04 + o.at + .54 - o.at * .5 : .42 + o.at) * d, P = o.pose, second = P.length > 1 && t >= cut, name = second ? P[1] : P[0], ps = pose(name, t + n * 1.7, second ? t - cut : t - o.at * d);
  if (second) ps = blend(pose(P[0], t + n * 1.7, t), ps, ease((t - cut) / .3)); if (o.at && !second && t < o.at * d && P[0] !== "fall") ps = pose(o.x.length > 1 && GO[P[0]] ? "stand" : P[0], t + n, t); if (P[0] === "fall" && t < o.at * d) ps = pose("stand", t, t);
  var move = o.x.length > 1 ? (p[2] < 0 ? -1 : 1) : 0, dir = o.dir && (!move || second) ? o.dir : move || (p[0] <= 50 ? 1 : -1), L = who(F, o.id, me), sc = 1.34 * o.scale, y = FL + 34 - p[1] / 100 * H;
  c.save(); c.translate(p[0] / 100 * W, y); if (o.mod !== "ghost" && p[1] < 8 && !ps.flat) O(0, 3, 40 * sc, "rgba(0,0,0,.28)", 8); if (o.mod === "ghost") { c.globalAlpha = .62 + sin(t * 2) * .12; glow(0, -110, 190, "rgba(190,215,255,.55)"); } if (o.mod === "gold") glow(0, -110, 200, "rgba(255,210,120,.5)");
  if (o.mod === "fade") c.globalAlpha = 1 - ease((u - .45) * 3); if (o.mod === "show") c.globalAlpha = ease((u - .35) * 4);
  c.save(); c.scale(sc * dir, sc); person(L, ps, { t: t + n, hold: o.hold, mod: o.mod, seed: (n * .31 + o.id.length * .13) % 1, pose: name, face: o.face, shine: L.has.kid && L.has.glasses && name === "point", bare: o.bare }); c.restore();
  var top = -(ps.flat ? 90 : 250 - ps.dy) * sc * (L.has.kid ? .72 : 1); if (ps.zzz) for (var i = 0; i < 3; i++) { var z = (t * .4 + i / 3) % 1; c.globalAlpha = 1 - z; words("z", (28 + z * 30) * dir, top + 30 - z * 34, 16 + z * 14, "#dfe9ff"); } c.globalAlpha = 1;
  if (o.say) { var b = ease((u - .22 - o.at) * 6), s = b * (1 + sin(t * 3) * .025); if (b > 0) { c.translate(34 * dir, top - 8); c.scale(s, s); O(0, 0, 31, INK, 27); O(0, 0, 28, "#fffdf4", 24); poly([-8 * dir, 20, -22 * dir, 40, 6 * dir, 22], "#fffdf4", INK, 0); if (/^[!?…\d:]+$/.test(o.say)) words(o.say, 0, 2, 34, "#c8323c"); else sign(o.say, 0, 2, 31); } }
  c.restore();
}
function thing(o, t, d, n) {
  var u = t / d, p = along(o.x, (u - .06 - o.at) / (.62 - o.at * .5)), s = o.size, h = o.how, k = clamp((u - .1 - o.at) / .55, 0, 1), y = FL + 30 - p[1] / 100 * H, sx = 1, sy = 1, r = 0, a = 1;
  h.forEach(function (w) { if (w === "float") y += sin(t * 1.8 + n) * 9; else if (w === "spin") r += t * 2.4; else if (w === "roll") r += t * 6; else if (w === "swing") r += sin(t * 2.6) * .22; else if (w === "shake") r += sin(t * 31) * .06; else if (w === "melt") { sy *= 1 - k * .92; sx *= 1 + k * .35; y += s * .42 * k; a *= 1 - Math.max(0, k - .75) * 3.6; } else if (w === "grow") { sx *= ease(k * 1.4); sy *= ease(k * 1.4); } else if (w === "fade") a *= 1 - ease((k - .35) * 1.8); else if (w === "show") a *= ease((u - .3 - o.at) * 5); else if (w === "fall") y -= Math.pow(1 - k, 2) * 420; else if (w === "sink") { y += ease(k) * 150; r += k * .35; } else if (w === "pulse") sx = sy = 1 + sin(t * 5) * .07; else if (w === "flip") sx *= -1; else if (w === "turn") sx *= cos(ease(k) * PI); else if (w === "tilt") r -= .2; });
  c.save(); c.translate(p[0] / 100 * W, y); c.globalAlpha = clamp(a, 0, 1); if (h.indexOf("glow") > -1) glow(0, 0, s * 1.5, "rgba(255,220,130,.75)", .75 + sin(t * 4) * .2); c.rotate(r); c.scale(sx || .01, sy || .01); if (o.draw) THINGS[o.thing](s, o.arg, u, t); else emoji(o.thing, 0, 0, s); c.restore();
}
var STORE = [], SHADE = {}, NIGHT = true;
/* the painted part of a place is kept as a picture while its shot lasts; the place of the next shot is painted ahead, so that no cut has to wait for it */
function backdrop(F, i, q) {
  var S = F.shots[i], k = F.id + i + "/" + q, l = STORE.filter(function (x) { return x.at === k; })[0], was = c, n = NIGHT; if (l || !S) return l;
  l = STORE.length < 2 ? { e: canvas(1, 1) } : STORE.shift(); STORE.push(l); l.at = k; l.e.width = Math.round(W * q); l.e.height = Math.round(H * q); c = l.e.getContext("2d", { alpha: false }); c.setTransform(q, 0, 0, q, 0, 0); stills(S); c = was; NIGHT = n; return l;
}
function stills(S) { NIGHT = S.night; S.still.forEach(function (x) { STILL[x[0]](x[1]); }); }
/* phones give the memory of a canvas back only when it is made empty */
function forget() { STORE.forEach(function (x) { x.e.width = x.e.height = 0; }); STORE = []; }
/* the light of a shot and the dark edges of the picture, together in one small picture that is laid over everything */
function edges(g) { var v = g.createRadialGradient(W / 2, H / 2, 260, W / 2, H / 2, 620); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.42)"); g.fillStyle = v; g.fillRect(0, 0, W, H); }
function tints(g, l) { l.forEach(function (f) { g.globalCompositeOperation = "multiply"; g.fillStyle = f; g.fillRect(0, 0, W, H); }); g.globalCompositeOperation = "source-over"; }
function light(l) {
  if (typeof document === "undefined") { tints(c, l); edges(c); return; }
  var k = l.join(), e = SHADE[k], g; if (!e) { e = SHADE[k] = canvas(480, 270); g = e.getContext("2d", { alpha: false }); g.scale(.5, .5); g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); tints(g, l); edges(g); }
  c.globalCompositeOperation = "multiply"; c.drawImage(e, 0, 0, W, H); c.globalCompositeOperation = "source-over";
}
/* what crosses the picture between two shots; k: 0 open, 1 closed */
function slash(k, n) { if (k <= 0) return; k = ease(k); c.fillStyle = "#0a0a12"; for (var i = 0; i < 6; i++) { var x = i * 230 - 200, w = 262 * k; c.beginPath(); if (n % 3 === 1) c.rect(0, i * 90, W, 90 * k + 1); else { var s = n % 3 ? -1 : 1; c.moveTo(x + 90 * s, 0); c.lineTo(x + 90 * s + w, 0); c.lineTo(x - 90 * s + w, H); c.lineTo(x - 90 * s, H); } c.closePath(); c.fill(); } }
function iris(x, y, r) { c.beginPath(); c.rect(0, 0, W, H); c.arc(x, y, Math.max(0, r), 0, 7, true); c.fillStyle = "#0a0a12"; c.fill(); }
function curtain(k) { k = ease(k); [0, 1].forEach(function (s) { for (var i = 0; i < 8; i++) { var w = 62, x = i * w - k * 500; if (s) x = W - x - w; c.fillStyle = fallX(x, w, i % 2 ? "#7c1f2b" : "#96283a"); c.fillRect(x, 0, w + 1, H); } }); }
function fallX(x, w, f) { var g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, shade(f, -.35)); g.addColorStop(.5, f); g.addColorStop(1, shade(f, -.4)); return g; }
function wrap(t, x, y, s, f, max) { var l = [""], i; c.font = "800 " + s + "px 'Bricolage Grotesque',Nunito,sans-serif"; t.split(" ").forEach(function (w) { var a = l[l.length - 1]; if (a && c.measureText(a + " " + w).width > max) l.push(w); else l[l.length - 1] = a ? a + " " + w : w; }); for (i = 0; i < l.length; i++) words(l[i], x, y + (i - (l.length - 1) / 2) * s * 1.12, s, f); return l.length; }
/* g: a 2d context whose unit is one 960th of the width; T: {ic, n: title, sub, end, me} */
function paint(g, F, t, T, q) {
  c = g; t = clamp(t, 0, F.long); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); var l = F.shots, i = 0, lit = false; while (i < l.length - 1 && t >= l[i + 1].at) i++;
  if (t < OPEN) {
    var a = t / OPEN; R(0, 0, W, H, fall(0, H, ["#141a33", "#2a2140"])); c.save(); c.translate(W / 2, H / 2); c.rotate(t * .12); for (i = 0; i < 12; i++) { c.rotate(PI / 6); poly([0, 0, -70, -700, 70, -700], "rgba(244,197,106,.06)"); } c.restore();
    c.save(); c.translate(W / 2, 176); var z = ease(t / .9 - .5); c.scale(z || .01, z || .01); glow(0, 0, 190, "rgba(255,210,120,.55)"); if (F.id === "saga") THINGS.shards(190, "8", t / OPEN, t); else emoji(T.ic, 0, 0, 120); c.restore();
    c.globalAlpha = ease((t - .9) * 2); var n = wrap(T.n, W / 2, 330, 50, "#fff7e2", 800); words(T.sub, W / 2, 380 + n * 18, 22, "#f4c56a", 700); c.globalAlpha = 1;
    c.save(); c.translate(lerp(-60, 200, ease(t / 2.2)), 486); c.scale(1.1, 1.1); person(look(CAST.conan), blend(pose("walk", t, t), pose("look", t, t), ease((t - 2.1) * 3)), { t: t, seed: .4, pose: "look", hold: "🔍" }); c.restore();
    curtain(t < .3 ? 0 : (t - .3) / 1.2); if (a > .9) iris(W / 2, H / 2, (1 - (a - .9) / .1) * 620);
  } else if (t >= F.end) {
    a = (t - F.end) / CLOSE; R(0, 0, W, H, fall(0, H, ["#1a1530", "#3a2040"])); LIVE.confetti("", t); c.save(); c.translate(W / 2, 470); [["ran", -150, "wave"], ["conan", 0, "point"], ["kogoro", 160, "laugh"]].forEach(function (p, j) { c.save(); c.translate(p[1], 0); c.scale(p[1] > 0 ? -1.15 : 1.15, 1.15); person(look(CAST[p[0]]), pose(p[2], t + j, t - F.end), { t: t + j, seed: j * .3, pose: p[2], shine: 0 }); c.restore(); }); c.restore();
    c.globalAlpha = ease(a * 4); words(T.end, W / 2, 118, 64, "#fff7e2"); words(T.ic + "  " + T.n, W / 2, 180, 24, "#f4c56a", 700); c.globalAlpha = 1; if (a < .1) iris(W / 2, H / 2, a / .1 * 620); if (a > .8) curtain(1 - (a - .8) / .2);
  } else {
    var S = l[i], s = t - S.at, d = S.d, u = s / d, C = S.cam, m = lerp(C[0], C[1], ease(u * .9 + .05)), fx = S.fx !== null ? S.fx : C[2] ? lerp(C[2], C[3], ease(u)) : .5, ox = clamp(W * fx, W / 2 / m, W - W / 2 / m), oy = clamp(H * .56, H / 2 / m, H - H / 2 / m);
    c.save(); if (S.shake) c.translate(sin(t * 47) * 4, cos(t * 39) * 3); c.translate(W / 2, H / 2); c.scale(m, m); c.translate(-ox, -oy); if (typeof document === "undefined") stills(S); else { NIGHT = S.night; g.drawImage(backdrop(F, i, q || 1).e, 0, 0, W, H); } S.live.forEach(function (x) { LIVE[x[0]](x[1], t, u); });
    S.items.forEach(function (o, n) { if (o.id === "conan" && (!T.me || T.me === "conan") && S.items.some(function (x) { return x.id === "me"; })) return; if (o.thing) thing(o, s, d, n); else actor(F, o, s, d, T.me, n); }); if (S.seats) STILL.seats(); S.front.forEach(function (x) { LIVE[x[0]](x[1], t, u); }); c.restore();
    light(S.light); lit = true;
    slash(1 - s / .32, i); slash((s - d + .24) / .24, i + 1);
  }
  /* an old projector: dark edges and a little dust */
  if (!lit) light([]); var r = dice(Math.floor(t * 8) + 5); r(); for (i = 0; i < 3; i++) O(r() * W, r() * H, 1 + r() * 1.4, "rgba(255,255,255,.22)");
  c.restore();
}

/* ---------- the music of the cinema: "Light on the Screen" for piano, and its last reel, a waltz; both written for this site ---------- */
function score() {
  var M = root.ConanMusic; if (!M || !M.add || M.score.styles.indexOf("film") > -1) return;
  M.add(function (k) {
    var I = k.I, hz = k.hz, env = k.env, osc = k.osc, low = k.low;
    function key(x, out, t, m, v, len) { var g = env(x, low(x, 3200, out), t, .004, v, .12 + len * .3); osc(x, "triangle", hz(m), t, t + len + 1, g); osc(x, "sine", hz(m) * 2.002, t, t + len + .5, env(x, out, t, .003, v * .3, .12)); }
    var A = [[36, [60, 63, 67], [[0, 1, 72], [1, 1, 75], [2, 2, 79], [5, 1, 78], [6, 2, 79]]], [36, [60, 63, 67], [[0, 2, 75], [3, 1, 74], [4, 3, 72]]], [41, [60, 65, 68], [[0, 1, 77], [1, 1, 80], [2, 2, 84], [5, 1, 83], [6, 2, 84]]], [36, [60, 63, 67], [[0, 4, 79]]], [44, [60, 63, 68], [[0, 1, 80], [2, 1, 79], [3, 1, 77], [4, 3, 75]]], [38, [60, 65, 68], [[0, 1, 77], [2, 1, 75], [3, 1, 74], [4, 3, 72]]], [43, [59, 62, 65], [[0, 1, 71], [1, 1, 74], [2, 1, 77], [3, 1, 80], [4, 3, 79]]], [36, [60, 63, 67], [[0, 1, 72], [2, 4, 60]]]];
    var Z = [[48, [64, 67], [[0, 2, 76], [2, 1, 79]]], [45, [64, 69], [[0, 3, 84]]], [41, [65, 69], [[0, 2, 81], [2, 1, 79]]], [43, [62, 65], [[0, 3, 74]]], [48, [64, 67], [[0, 2, 76], [2, 1, 79]]], [40, [64, 67], [[0, 2, 83], [2, 1, 84]]], [41, [65, 69], [[0, 1, 81], [1, 1, 79], [2, 1, 77]]], [43, [59, 65], [[0, 3, 79]]], [45, [60, 64], [[0, 2, 84], [2, 1, 83]]], [40, [59, 64], [[0, 2, 79], [2, 1, 76]]], [41, [60, 65], [[0, 2, 77], [2, 1, 81]]], [48, [60, 64], [[0, 3, 79]]], [38, [60, 65], [[0, 2, 77], [2, 1, 74]]], [43, [59, 65], [[0, 1, 71], [1, 1, 74], [2, 1, 77]]], [48, [60, 64], [[0, 3, 76]]], [48, [55, 64], [[0, 3, 72]]]];
    return { film: { n: ["Light on the Screen", "Ánh sáng trên màn bạc"], vol: 2.7, bar: function (x, out, n, t) { var e = 60 / 112 / 2, b = A[n % 8], hi = n % 16 > 7, i; for (i = 0; i < 4; i++) { key(x, out, t + i * 2 * e, i % 2 ? b[0] + 7 : b[0], .15, e); b[1].forEach(function (m) { key(x, out, t + (i * 2 + 1) * e, m, .045, e * .7); }); } b[2].forEach(function (p) { key(x, out, t + p[0] * e, p[2], .14, p[1] * e); if (hi) key(x, out, t + p[0] * e + e / 2, p[2] - 12, .05, e * .5); }); if (n % 8 === 7) I.bell(x, out, t + 6 * e, 72); return t + 8 * e; } },
      curtain: { n: ["The Last Reel", "Cuộn phim cuối"], vol: 2.9, bar: function (x, out, n, t) { var e = 60 / 118, b = Z[n % 16], full = n % 32 > 15; key(x, out, t, b[0], .16, e * 2); [1, 2].forEach(function (i) { b[1].forEach(function (m) { key(x, out, t + i * e, m, .05, e * .7); }); }); b[2].forEach(function (p) { key(x, out, t + p[0] * e, p[2], .14, p[1] * e); if (full) I.strings(x, out, t + p[0] * e, p[2] - 12, p[1] * e, false, .07); }); return t + 3 * e; } } };
  });
}

/* ---------- the player ---------- */
/* o: {id, E, L, text(pair), title, sub, ic, me, area: name of the music, FX, done()} */
function play(o) {
  var F = film(o.id); if (!F) return null; score(); var L = o.L, FX = o.FX, M = root.ConanMusic, doc = document, e = doc.createElement("div"), t = 0, on = true, last = 0, raf = 0, gone = false, idle = 0, cc = true, was = doc.activeElement, shut = [], heard = "", at = -1; try { cc = localStorage.getItem("conanFilmText") !== "0"; } catch (x) {}
  e.className = "cbf"; /* the full-screen table hides whatever else lies on the page (arena.css); not this */ e.style.setProperty("display", "flex", "important"); e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", L("Film: ", "Phim: ") + o.title());
  function b(k, ic, l) { return '<button type="button" data-f="' + k + '" aria-label="' + l + '" title="' + l + '">' + ic + "</button>"; }
  e.innerHTML = '<div class="cbf-in"><div class="cbf-pic"><canvas aria-hidden="true"></canvas></div><p class="cbf-cap" aria-live="polite"></p><div class="cbf-bar">' + b("play", "⏸", "") + '<input type="range" min="0" max="' + Math.floor(F.long * 10) + '" step="1" value="0"><span class="cbf-time"></span>' + b("cc", "CC", "") + b("music", "♪", "") + b("full", "⛶", "") + b("close", "✕", "") + "</div></div>";
  function $(s) { return e.querySelector(s); } var can = $("canvas"), g = can.getContext("2d", { alpha: false }), cap = $(".cbf-cap"), bar = $("input"), q = 1;
  [].forEach.call(doc.body.children, function (x) { if (!x.inert && x.tagName !== "SCRIPT") { x.inert = true; shut.push(x); } }); doc.body.appendChild(e); var scroll = doc.documentElement.style.overflow; doc.documentElement.style.overflow = "hidden";
  /* as sharp as the screen, but never sharper than the device can draw: if the pictures come too slowly for a while, they get a step smaller */
  var most = FX.lite ? 1120 : 1920, late = 0, seen = 0, box = 0, told = "";
  function size() { if (!box) box = can.clientWidth || W; var n = Math.round(Math.min(box * Math.min(root.devicePixelRatio || 1, FX.lite ? 1.5 : 2), most)); if (can.width !== n) { can.width = n; can.height = Math.round(n * 9 / 16); q = n / W; } }
  function resized() { box = 0; next(); }
  function pace(ms) { if (ms > 250) return; seen++; if (ms > 28) late++; if (seen < 60) return; if (late > 30 && most > 640 && can.width > 640) most = Math.max(640, Math.round(Math.min(most, can.width) * .75)); seen = late = 0; }
  function mmss(x) { x = Math.floor(x); return Math.floor(x / 60) + ":" + ("0" + x % 60).slice(-2); }
  function here() { for (var i = F.shots.length - 1; i >= 0; i--) if (t >= F.shots[i].at) return t < F.end ? F.shots[i] : null; return null; }
  function style() { var j = /^j\d$/.test(o.area), s = here(), p = t >= F.end ? "end" : s ? s.phase : ""; if (s && s.music) return s.music; if (o.id === "saga") { var i = F.shots.indexOf(s), r = t >= F.end ? "answer" : "j1"; for (; i >= 0; i--) if (F.shots[i].music) { r = F.shots[i].music; break; } return r; } return p === "end" ? j ? "answer" : "curtain" : p === "reveal" ? j ? "trial" : "hero" : j ? o.area : "film"; }
  function tune() { if (!M) return; var s = style(), h = on + s + M.wanted(FX.settings); if (h === heard) return; heard = h; M.sync(on, FX.settings, { style: s, tense: false }); }
  function label(k, ic, l) { var x = $('[data-f="' + k + '"]'); if (x.textContent !== ic) x.textContent = ic; if (x.title !== l) { x.title = l; x.setAttribute("aria-label", l); } return x; }
  function show() {
    var s = here(), x = s && cc ? o.text(s.t) : "", over = t >= F.long; if (cap.textContent !== x) cap.textContent = x; cap.classList.toggle("off", !cc);
    var v = Math.floor(t * 10), st = [over, on, cc, M && M.wanted(FX.settings), document.documentElement.lang].join(); if (st !== told) { told = st;
    label("play", over ? "↻" : on ? "⏸" : "▶", over ? L("Again", "Xem lại") : on ? L("Pause", "Tạm dừng") : L("Play", "Phát")); label("cc", "CC", L("Captions", "Phụ đề")).setAttribute("aria-pressed", cc); label("music", "♪", L("Music", "Nhạc")).setAttribute("aria-pressed", !!M && M.wanted(FX.settings)); label("full", "⛶", L("Full screen", "Toàn màn hình")); label("close", "✕", L("Close", "Đóng")); bar.setAttribute("aria-label", L("Place in the film", "Vị trí trong phim")); at = -1; }
    if (v === at) return; at = v; if (+bar.value !== v) bar.value = v; bar.setAttribute("aria-valuetext", mmss(t)); bar.style.setProperty("--p", t / F.long * 100 + "%"); $(".cbf-time").textContent = mmss(t) + " / " + mmss(F.long);
  }
  function draw() { size(); g.setTransform(q, 0, 0, q, 0, 0); g.globalAlpha = 1; paint(g, F, t, { ic: o.ic, n: o.title(), sub: o.sub(), end: L("The End", "Hết"), me: o.me }, q); show(); }
  function step(now) { if (gone) return; raf = 0; if (!e.isConnected) { close(); return; } if (FX.lite && last && now - last < 24) { next(); return; } if (last) pace(FX.lite ? (now - last) * .7 : now - last); var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; if (on) { t += dt; idle += dt; if (t >= F.long) { t = F.long; on = false; } } draw(); ahead(); tune(); e.classList.toggle("quiet", on && idle > 2.6); if (on) next(); }
  function ahead() { var i = F.shots.indexOf(here()); if (t < OPEN) backdrop(F, 0, q); else if (i >= 0 && t > F.shots[i].at + 1) backdrop(F, i + 1, q); }
  function next() { if (!raf && !gone) raf = requestAnimationFrame(step); }
  function set(v) { on = v; last = 0; idle = 0; if (on && t >= F.long) t = 0; heard = ""; next(); }
  function seek(x) { t = clamp(x, 0, F.long); idle = 0; last = 0; next(); }
  function act(k) { if (k === "play") set(!on); else if (k === "close") close(); else if (k === "cc") { cc = !cc; try { localStorage.setItem("conanFilmText", cc ? "1" : "0"); } catch (x) {} next(); } else if (k === "music" && M) { FX.settings.music = !M.wanted(FX.settings); if (FX.save) FX.save(); heard = ""; next(); } else if (k === "full") { if (doc.fullscreenElement) doc.exitFullscreen(); else if (e.requestFullscreen) e.requestFullscreen().catch(function () {}); } }
  function keys(x) { if (x.ctrlKey || x.metaKey || x.altKey) return; var k = x.key, r = x.target === bar, f = { " ": "play", k: "play", c: "cc", m: "music", f: "full", Escape: "close" }[k]; if (k === " " && x.target.dataset && x.target.dataset.f) f = ""; if (k === "ArrowRight" || k === "ArrowLeft") { seek(t + (k === "ArrowRight" ? 5 : -5)); x.preventDefault(); } else if (f && !(k === "Escape" && doc.fullscreenElement)) { act(f); x.preventDefault(); } if (k !== "Tab") x.stopPropagation(); else if (!r) idle = 0; }
  function hidden() { if (doc.hidden && on) { set(false); tune(); } }
  function close() { if (gone) return; gone = true; if (raf) cancelAnimationFrame(raf); if (M) M.sync(false, FX.settings); doc.removeEventListener("keydown", keys, true); doc.removeEventListener("visibilitychange", hidden); doc.removeEventListener("conan-lang", next); removeEventListener("resize", resized); if (doc.fullscreenElement) doc.exitFullscreen().catch(function () {}); shut.forEach(function (x) { x.inert = false; }); doc.documentElement.style.overflow = scroll; e.remove(); forget(); if (was && was.isConnected) was.focus({ preventScroll: true }); if (o.done) o.done(); }
  e.addEventListener("click", function (x) { idle = 0; var k = x.target.closest("[data-f]"); if (k) act(k.dataset.f); else if (x.target === can) act("play"); }); e.addEventListener("pointermove", function () { idle = 0; e.classList.remove("quiet"); }); bar.addEventListener("input", function () { seek(+bar.value / 10); });
  doc.addEventListener("keydown", keys, true); doc.addEventListener("visibilitychange", hidden); doc.addEventListener("conan-lang", next); addEventListener("resize", resized); $('[data-f="play"]').focus({ preventScroll: true }); next();
  return { close: close, seek: seek, film: F, at: function () { return t; } };
}
root.ConanFilm = { play: play, film: film, paint: paint, REELS: REELS, CAST: CAST, POSES: POSES, THINGS: THINGS, W: W, H: H };
if (typeof module !== "undefined") module.exports = root.ConanFilm;
})(typeof window !== "undefined" ? window : globalThis);
