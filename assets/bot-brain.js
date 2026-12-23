/* The learned bots' "brain": a small neural network that scores every move a bot could make, shared by the practice game,
   Detective of the Multiverse and the Cluedo Edition. The numbers it runs on are in assets/bot-weights.js, learned by
   self-play with tools/train-bots.js. Works in the browser (window.ConanBrain) and in Node (require).

   net = { S, A, H, K, C, w }   S: numbers describing the position · A: numbers describing one move
   policy: (position, move) -> H tanh -> K tanh -> score      value: position -> C tanh -> tanh (1 = sure win, -1 = sure loss) */
(function (g) {
"use strict";
function layout(n) {
  var o = 0, L = {};
  function add(k, len) { L[k] = o; o += len; }
  add("ws", n.S * n.H); add("wa", n.A * n.H); add("bh", n.H);
  add("wk", n.H * n.K); add("bk", n.K); add("wo", n.K);
  add("vs", n.S * n.C); add("bc", n.C); add("vo", n.C); add("bo", 1);
  L.size = o; return L;
}
function make(dims, w) {
  var n = { S: dims.S, A: dims.A, H: dims.H, K: dims.K, C: dims.C };
  n.L = layout(n); n.w = w || new Float32Array(n.L.size); return n;
}
/* tanh from a table (within 0.000002 of the exact value): most of a bot's thinking time goes into this function */
var TN=8192,TX=8,TT=new Float64Array(TN+2);
for(var ti=0;ti<TN+2;ti++)TT[ti]=Math.tanh(ti*TX/TN);
function tanh(x) {
  var a = (x < 0 ? -x : x) * (TN / TX); if (!(a < TN)) return x > 0 ? 1 : x < 0 ? -1 : x;
  var i = a | 0, y = TT[i] + (a - i) * (TT[i + 1] - TT[i]); return x < 0 ? -y : y;
}
/* adds in * W to out, skipping zeros (most inputs are zero), four inputs at a time */
function mulAdd(w, at, x, nIn, nOut, out) {
  var v0 = 0, v1 = 0, v2 = 0, p0 = 0, p1 = 0, p2 = 0, have = 0, j;
  for (var i = 0; i < nIn; i++) {
    var v = x[i]; if (v === 0) continue; var p = at + i * nOut;
    if (have === 0) { v0 = v; p0 = p; have = 1; } else if (have === 1) { v1 = v; p1 = p; have = 2; } else if (have === 2) { v2 = v; p2 = p; have = 3; }
    else { for (j = 0; j < nOut; j++) out[j] += v0 * w[p0 + j] + v1 * w[p1 + j] + v2 * w[p2 + j] + v * w[p + j]; have = 0; }
  }
  if (have > 0) for (j = 0; j < nOut; j++) out[j] += v0 * w[p0 + j];
  if (have > 1) for (j = 0; j < nOut; j++) out[j] += v1 * w[p1 + j];
  if (have > 2) for (j = 0; j < nOut; j++) out[j] += v2 * w[p2 + j];
}
/* one score for each move */
function scores(n, s, acts) {
  var L = n.L, w = n.w, H = n.H, K = n.K, base = new Float64Array(H), out = new Float64Array(acts.length), h = new Float64Array(H), k = new Float64Array(K), i, j;
  for (i = 0; i < H; i++) base[i] = w[L.bh + i];
  mulAdd(w, L.ws, s, n.S, H, base);
  for (var a = 0; a < acts.length; a++) {
    for (i = 0; i < H; i++) h[i] = base[i];
    mulAdd(w, L.wa, acts[a], n.A, H, h);
    for (j = 0; j < K; j++) k[j] = w[L.bk + j];
    for (i = 0; i < H; i++) h[i] = tanh(h[i]);
    mulAdd(w, L.wk, h, H, K, k);
    var z = 0; for (j = 0; j < K; j++) z += tanh(k[j]) * w[L.wo + j];
    out[a] = z;
  }
  return out;
}
function value(n, s) {
  var L = n.L, w = n.w, c = new Float64Array(n.C), z = w[L.bo], i;
  for (i = 0; i < n.C; i++) c[i] = w[L.bc + i];
  mulAdd(w, L.vs, s, n.S, n.C, c);
  for (i = 0; i < n.C; i++) z += tanh(c[i]) * w[L.vo + i];
  return tanh(z);
}
/* chance of each move. T (temperature): 1 is how the bot practised, lower is more careful, higher makes more mistakes.
   A bad move stays rarer than a slightly worse one at any T, so mistakes look like misjudgements, not dice rolls. */
function probs(z, T) {
  var m = -Infinity, i, t = 0, p = new Float64Array(z.length); T = T || 1;
  for (i = 0; i < z.length; i++) if (z[i] > m) m = z[i];
  for (i = 0; i < z.length; i++) { p[i] = Math.exp((z[i] - m) / T); t += p[i]; }
  for (i = 0; i < z.length; i++) p[i] /= t;
  return p;
}
function sample(p) { var r = Math.random(), i; for (i = 0; i < p.length; i++) { r -= p[i]; if (r <= 0) return i; } return p.length - 1; }
function choose(n, s, acts, T) { return acts.length < 2 ? 0 : sample(probs(scores(n, s, acts), T)); }
/* 0 when one move is clearly best, 1 when every move looks equally good */
function doubt(p) { var h = 0; for (var i = 0; i < p.length; i++) if (p[i] > 0) h -= p[i] * Math.log(p[i]); return p.length > 1 ? h / Math.log(p.length) : 0; }

/* weights are saved as 16-bit numbers in base64 text */
function unpack(d) {
  var bin = typeof atob === "function" ? atob(d.data) : Buffer.from(d.data, "base64").toString("latin1"), w = new Float32Array(bin.length / 2);
  for (var i = 0; i < w.length; i++) { var v = bin.charCodeAt(2 * i) | bin.charCodeAt(2 * i + 1) << 8; w[i] = (v > 32767 ? v - 65536 : v) * d.scale; }
  var n = make(d, w); if (n.L.size !== w.length) throw new Error("bot weights do not fit the network"); return n;
}
/* the same network with room for more inputs describing the position (added at the end) and more value units. The new parts
   have no influence yet, so it plays exactly as before until it is trained further. */
function grow(n, S, C) {
  if (n.S === S && n.C === C) return n;
  var m = make({ S: S, A: n.A, H: n.H, K: n.K, C: C }), a = n.L, b = m.L, i;
  function copy(from, to, len) { for (var x = 0; x < len; x++) m.w[to + x] = n.w[from + x]; }
  copy(a.ws, b.ws, n.S * n.H); copy(a.wa, b.wa, a.vs - a.wa);
  for (i = 0; i < n.S; i++) copy(a.vs + i * n.C, b.vs + i * C, n.C);
  copy(a.bc, b.bc, n.C); copy(a.vo, b.vo, n.C); copy(a.bo, b.bo, 1);
  return m;
}
/* the trained network for a mode, or null (the bots then fall back to their older fixed rules) */
function load(weights, mode, S, A) {
  try { var d = weights && weights[mode]; if (!d || d.S > S || d.A !== A) return null; return grow(unpack(d), S, d.C); } catch (e) { return null; }
}
/* collects numbers in order; every call site must push the same count */
function clip(x, lo, hi) { return x < lo ? lo : x > hi ? hi : x; }

var api = { make: make, layout: layout, scores: scores, value: value, probs: probs, sample: sample, choose: choose, doubt: doubt, load: load, grow: grow, unpack: unpack, clip: clip };
if (typeof module !== "undefined" && module.exports) module.exports = api; else g.ConanBrain = api;
})(typeof window !== "undefined" ? window : this);
