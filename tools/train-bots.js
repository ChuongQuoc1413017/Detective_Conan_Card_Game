/* Teaches the bots by self-play (reinforcement learning: PPO, an actor-critic policy-gradient method) and saves what they
   learned in assets/bot-weights.js. Needs only Node.js 18+, no packages. Run it again after changing rules, cards or the
   numbers the bots look at (rlState / rlMove in practice.js, assets/multiverse.js and assets/cluedo.js).

     node tools/train-bots.js practice|multiverse|cluedo [--minutes 20] [--resume] [--workers 8] [--out file.js] [--from file.js]
     node tools/train-bots.js practice --search [--minutes 45]   (continue from the saved network, learning from its own look-ahead)

   Each round, every worker plays games with the current network against itself, against earlier copies of itself and
   against the fixed-rule bots, then all workers improve the network together. The only reward is the result: win or lose. */
"use strict";
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");
const fs = require("fs"), os = require("os"), path = require("path");
const A = path.join(__dirname, "..", "assets"), B = require(path.join(A, "bot-brain.js"));

/* warm: rounds spent copying the fixed-rule bot before self-play (without them the practice bot settled on a timid
   style and won only 40% against that bot) · games: a worker plays this many each round · old: the fixed-rule bot to practise against and to measure with */
const MODES = {
  practice: { H: 64, K: 32, C: 128, games: 150, old: "old-hard", seats: 2, warm: 60 },
  multiverse: { H: 48, K: 24, C: 48, games: 45, old: "old-normal", seats: 2 },
  cluedo: { H: 48, K: 24, C: 48, games: 30, old: "old-normal", seats: 4 }
};
/* --search: learning from the look-ahead (expert iteration, the idea behind AlphaZero). The bot plays with its search on, and
   the network learns to pick what the search picked and to foresee who wins. games: per worker each round · keep: rounds of games to
   learn from · trust: how strongly the search's findings move the network's own opinion · result: how much of the value comes from
   the final result, the rest from what the search saw */
const EXIT = { games: 3, keep: 14, steps: 6, size: 256, lr: 4e-4, trust: 6, result: 0.7, level: { t: 0.6, look: 16, top: 4, cut: true } };
const PPO = { epochs: 3, batches: 4, clip: 0.2, entropy: 0.012, value: 0.5, lambda: 0.95, lr: 7e-4, gradMax: 0.7, pool: 8 };

/* ---------- a game of each mode: play(levels) -> winner's seat, or -1 ---------- */
function makeEnv(mode) {
  const rnd = n => Math.floor(Math.random() * n);
  if (mode === "practice") {
    const win = require("../tests/harness").load({ practice: true }), P = win.__practice, all = win.CONAN_CARDS.cards;
    const starters = Object.keys(P.DECKS).filter(k => k !== "custom" && k !== "botdeck");
    const partners = all.filter(c => c.type === "パートナー"), cases = all.filter(c => c.type === "事件" && c.color), main = all.filter(c => c.type === "キャラ" || c.type === "イベント");
    const randomDeck = () => {
      const k = cases[rnd(cases.length)], pool = main.filter(c => String(c.color).split("").some(x => k.color.includes(x))), list = {}, ids = {};
      for (let n = 0; n < 40;) { const c = pool[rnd(pool.length)], have = ids[c.card_id] || 0; if (have >= 3) continue; const add = Math.min(3 - have, 40 - n, 1 + rnd(3)); ids[c.card_id] = have + add; list[c.card_num] = (list[c.card_num] || 0) + add; n += add; }
      return JSON.stringify({ partner: partners[rnd(partners.length)].card_num, caze: k.card_num, list });
    };
    const custom = key => { win.__deck = randomDeck(); const r = P.loadCustom(); if (!r.deck) return starters[rnd(6)]; P.DECKS[key] = P.DECKS.custom; return key; };
    return { rl: P.rl, play: async (lv, fair) => {
      const own = !fair && Math.random() < 0.2, a = own ? custom("ta") : starters[rnd(6)], b = own && rnd(2) ? custom("tb") : starters[rnd(6)];
      try { const G = await P.sim(a, b, true, lv); return G.over.w; } catch (e) { return -2; }
    } };
  }
  const E = require(path.join(A, mode + ".js")), D = require(path.join(A, "multiverse-decks.js")), keys = Object.keys(D);
  if (mode === "multiverse") return { rl: E.rl, play: async lv => {
    let s = E.newGame(D, keys[rnd(6)], keys[rnd(6)], rnd(2));
    for (let t = 0; t < 60 && !s.over; t++) {
      const pi = E.toMove(s); let branched = false, guard = 0;
      while (!s.over && E.toMove(s) === pi && guard++ < 40) { const n = s.maxL - s.minL; s = E.botBoard(s, E.required(s, pi)[0].l, lv[pi], !branched).st; if (s.maxL - s.minL > n) branched = true; }
    }
    return s.over ? s.over.w : -1;
  } };
  return { rl: E.rl, play: async lv => {
    const ks = keys.slice(); for (let i = 5; i > 0; i--) { const j = rnd(i + 1);[ks[i], ks[j]] = [ks[j], ks[i]]; }
    const st = E.newGame(D, ks.slice(0, 4), rnd(4), lv); let n = 0;
    while (!st.over && n++ < 400) E.botTurn(st, st.turn);
    return st.over ? st.over.w : -1;
  } };
}

/* ---------- worker: plays, then works out how each weight should move ---------- */
async function worker() {
  const { mode, params, grads, pool } = workerData, M = MODES[mode], env = makeEnv(mode), P = env, rnd = n => Math.floor(Math.random() * n);
  const dims = { S: env.rl.S, A: env.rl.A, H: M.H, K: M.K, C: M.C }, net = B.make(dims, new Float32Array(params)), g = new Float32Array(grads);
  const size = net.L.size, G = new Float64Array(size), past = [];
  for (let i = 0; i < PPO.pool; i++) past.push(B.make(dims, new Float32Array(pool, i * size * 4, size)));
  let data = [];

  async function collect(nPast, warm) {
    data = []; let crashed = 0, won = 0, old = 0;
    for (let n = 0; n < M.games; n++) {
      const kind = Math.random(), lv = [], who = [], tr = [];
      const rival = nPast && kind < 0.25 ? past[rnd(nPast)] : null, fixed = kind > 0.7, hero = rnd(M.seats);
      for (let i = 0; i < M.seats; i++) { const me = (!rival && !fixed) || i === hero; who.push(me ? net : rival); lv.push(me || rival ? "normal" : M.old); tr.push([]); }
      env.rl.hook((pi, s, f, teach) => {
        if (warm) { const a = teach(); tr[pi].push({ s, f, a, lp: 0, v: 0 }); return Math.random() < 0.9 ? a : B.sample(B.probs(B.scores(net, s, f), 1)); }
        const p = B.probs(B.scores(who[pi], s, f), 1), a = B.sample(p);
        if (who[pi] === net) tr[pi].push({ s, f, a, lp: Math.log(p[a] + 1e-12), v: B.value(net, s) });
        return a;
      });
      const w = await env.play(lv); if (w === -2) { crashed++; continue; }
      if (fixed) { old++; if (w === hero) won++; }
      for (let i = 0; i < M.seats; i++) {
        const t = tr[i], z = w < 0 ? -0.5 : w === i ? 1 : -1; let adv = 0;
        for (let k = t.length - 1; k >= 0; k--) { const next = k === t.length - 1 ? z : t[k + 1].v; if (warm) { t[k].copy = true; t[k].ret = z; data.push(t[k]); continue; } adv = next - t[k].v + PPO.lambda * adv; t[k].adv = adv; t[k].ret = adv + t[k].v; data.push(t[k]); }
      }
    }
    if (warm) return { n: data.length, crashed, won, old };
    let m = 0, v = 0; for (const d of data) m += d.adv; m /= data.length; for (const d of data) v += (d.adv - m) ** 2; v = Math.sqrt(v / data.length) + 1e-6;
    for (const d of data) d.adv = (d.adv - m) / v;
    return { n: data.length, crashed, won, old };
  }
  /* what the network should have thought: its own scores, moved by what the search saw. Moves the search never tried count as average. */
  const shelf = [];
  async function study() {
    const fresh = []; let crashed = 0;
    P.rl.levels.student = EXIT.level; P.rl.setNet(net);
    for (let n = 0; n < EXIT.games; n++) {
      const tr = [];
      P.rl.watch((pi, s, f, z, seen) => {
        const p = B.probs(z, 1); let m = 0, v = 0, best = -1; for (const i in seen) { m += p[i]; v += p[i] * seen[i]; best = Math.max(best, seen[i]); } v = m > 0 ? v / m : 0;
        tr.push({ pi, s, f, want: B.probs(z.map((x, i) => x + EXIT.trust * ((seen[i] === undefined ? v : seen[i]) - v)), 1), saw: best });
      });
      const w = await env.play(["student", "student"]); if (w === -2) { crashed++; continue; }
      for (const d of tr) { d.ret = EXIT.result * (w < 0 ? 0 : w === d.pi ? 1 : -1) + (1 - EXIT.result) * d.saw; fresh.push(d); }
    }
    P.rl.watch(null); shelf.push(fresh); if (shelf.length > EXIT.keep) shelf.shift(); data = shelf.flat();
    return { n: fresh.length, crashed, won: 0, old: 0 };
  }
  const { S, A: NA, H, K, C } = dims, L = net.L, w = net.w;
  function backward(d) {
    const z = B.scores(net, d.s, d.f), p = B.probs(z, 1), n = p.length; let ent = 0;
    for (let i = 0; i < n; i++) ent -= p[i] * Math.log(p[i] + 1e-12);
    const ratio = Math.exp(Math.log(p[d.a] + 1e-12) - d.lp), clipped = (d.adv > 0 && ratio > 1 + PPO.clip) || (d.adv < 0 && ratio < 1 - PPO.clip);
    const base = new Float64Array(H), dBase = new Float64Array(H);
    for (let i = 0; i < H; i++) base[i] = w[L.bh + i];
    for (let i = 0; i < S; i++) if (d.s[i]) for (let j = 0; j < H; j++) base[j] += d.s[i] * w[L.ws + i * H + j];
    const h = new Float64Array(H), k = new Float64Array(K), dh = new Float64Array(H);
    for (let a = 0; a < n; a++) {
      const dz = d.want ? p[a] - d.want[a] : d.copy ? p[a] - (a === d.a ? 1 : 0) : (clipped ? 0 : -d.adv * ratio * ((a === d.a ? 1 : 0) - p[a])) + PPO.entropy * p[a] * (Math.log(p[a] + 1e-12) + ent), f = d.f[a];
      h.set(base); for (let i = 0; i < NA; i++) if (f[i]) for (let j = 0; j < H; j++) h[j] += f[i] * w[L.wa + i * H + j];
      for (let j = 0; j < K; j++) k[j] = w[L.bk + j];
      for (let i = 0; i < H; i++) { h[i] = Math.tanh(h[i]); for (let j = 0; j < K; j++) k[j] += h[i] * w[L.wk + i * K + j]; }
      dh.fill(0);
      for (let j = 0; j < K; j++) { const t = Math.tanh(k[j]), dk = dz * w[L.wo + j] * (1 - t * t); G[L.wo + j] += dz * t; G[L.bk + j] += dk; for (let i = 0; i < H; i++) { G[L.wk + i * K + j] += dk * h[i]; dh[i] += dk * w[L.wk + i * K + j]; } }
      for (let i = 0; i < H; i++) { dh[i] *= 1 - h[i] * h[i]; dBase[i] += dh[i]; }
      for (let i = 0; i < NA; i++) if (f[i]) for (let j = 0; j < H; j++) G[L.wa + i * H + j] += f[i] * dh[j];
    }
    for (let j = 0; j < H; j++) G[L.bh + j] += dBase[j];
    for (let i = 0; i < S; i++) if (d.s[i]) for (let j = 0; j < H; j++) G[L.ws + i * H + j] += d.s[i] * dBase[j];
    /* the value part */
    const c = new Float64Array(C); let o = w[L.bo];
    for (let j = 0; j < C; j++) c[j] = w[L.bc + j];
    for (let i = 0; i < S; i++) if (d.s[i]) for (let j = 0; j < C; j++) c[j] += d.s[i] * w[L.vs + i * C + j];
    for (let j = 0; j < C; j++) { c[j] = Math.tanh(c[j]); o += c[j] * w[L.vo + j]; }
    const v = Math.tanh(o), dv = PPO.value * 2 * (v - d.ret) * (1 - v * v); G[L.bo] += dv;
    for (let j = 0; j < C; j++) { G[L.vo + j] += dv * c[j]; c[j] = dv * w[L.vo + j] * (1 - c[j] * c[j]); G[L.bc + j] += c[j]; }
    for (let i = 0; i < S; i++) if (d.s[i]) for (let j = 0; j < C; j++) G[L.vs + i * C + j] += d.s[i] * c[j];
    return ent / Math.log(n);
  }
  parentPort.on("message", async m => {
    if (m.t === "play") parentPort.postMessage(await collect(m.past, m.warm));
    else if (m.t === "study") parentPort.postMessage(await study());
    else if (m.t === "learn") {
      G.fill(0); let ent = 0; const n = Math.min(EXIT.size, data.length);
      for (let i = 0; i < n; i++) ent += backward(data[rnd(data.length)]);
      for (let i = 0; i < size; i++) g[i] = G[i] / Math.max(1, n);
      parentPort.postMessage({ ent: ent / Math.max(1, n) });
    } else if (m.t === "grad") {
      if (m.b === 0) for (let i = data.length - 1; i > 0; i--) { const j = rnd(i + 1);[data[i], data[j]] = [data[j], data[i]]; }
      G.fill(0); let ent = 0; const from = Math.floor(data.length * m.b / PPO.batches), to = Math.floor(data.length * (m.b + 1) / PPO.batches);
      for (let i = from; i < to; i++) ent += backward(data[i]);
      for (let i = 0; i < size; i++) g[i] = G[i] / (to - from);
      parentPort.postMessage({ ent: ent / (to - from) });
    } else if (m.t === "test") {
      let won = 0, n = 0;
      env.rl.hook((pi, s, f) => B.sample(B.probs(B.scores(net, s, f), 0.3)));
      for (let i = 0; i < m.games; i++) { const hero = i % M.seats, lv = Array(M.seats).fill(M.old); lv[hero] = "normal"; const r = await env.play(lv, true); n++; if (r === hero) won++; }
      parentPort.postMessage({ won, n });
    }
  });
  parentPort.postMessage({ S: dims.S, A: dims.A });
}

/* ---------- main: spreads the work, updates the network (Adam) and saves it ---------- */
function save(file, mode, net, note) {
  /* a new file starts from the site's weights, so the other games keep their networks */
  let W = {}; for (const f of [path.join(A, "bot-weights.js"), file]) try { delete require.cache[require.resolve(f)]; W = Object.assign(W, require(f)); } catch (e) { }
  let m = 0; for (const x of net.w) m = Math.max(m, Math.abs(x));
  const scale = m / 32767, buf = Buffer.alloc(net.w.length * 2); net.w.forEach((x, i) => buf.writeInt16LE(Math.round(x / scale), i * 2));
  W[mode] = { S: net.S, A: net.A, H: net.H, K: net.K, C: net.C, scale, note, data: buf.toString("base64") };
  fs.writeFileSync(file, "/* What the bots learned by self-play. Generated by tools/train-bots.js. Do not edit by hand. */\n(function(g){var W=" + JSON.stringify(W) +
    ";if(typeof module!==\"undefined\"&&module.exports)module.exports=W;else g.CONAN_WEIGHTS=W})(typeof window!==\"undefined\"?window:this);\n");
}
async function main() {
  const mode = process.argv[2], arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : process.argv[i + 1]; };
  if (!MODES[mode]) { console.log("usage: node tools/train-bots.js " + Object.keys(MODES).join("|") + " [--minutes 20] [--resume] [--workers 8] [--out file.js]"); process.exit(1); }
  const M = MODES[mode], minutes = +arg("minutes", 20), nW = +arg("workers", Math.max(1, os.cpus().length - 1)), out = path.resolve(arg("out", path.join(A, "bot-weights.js")));
  const rl = makeEnv(mode).rl, dims = { S: rl.S, A: rl.A, H: M.H, K: M.K, C: M.C }, size = B.layout(dims).size;
  const params = new SharedArrayBuffer(size * 4), pool = new SharedArrayBuffer(size * 4 * PPO.pool), net = B.make(dims, new Float32Array(params)), w = net.w, L = net.L;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const fill = (at, n, sd) => { for (let i = 0; i < n; i++) w[at + i] = gauss() * sd; };
  fill(L.ws, dims.S * M.H, 0.12); fill(L.wa, dims.A * M.H, 0.25); fill(L.wk, M.H * M.K, 1 / Math.sqrt(M.H)); fill(L.wo, M.K, 0.05); fill(L.vs, dims.S * M.C, 0.2); fill(L.vo, M.C, 0.05);
  const search = process.argv.includes("--search"), resume = search || process.argv.includes("--resume"), from = path.resolve(arg("from", out)); let before = "";
  if (search && mode !== "practice") throw new Error("--search is only for practice");
  if (resume) { let old = B.load(require(from), mode, dims.S, dims.A); if (old && old.C < dims.C) { const c = old.C; old = B.grow(old, dims.S, dims.C); for (let i = 0; i < dims.S; i++) for (let j = c; j < dims.C; j++) old.w[old.L.vs + i * dims.C + j] = gauss() * 0.2; } before = require(from)[mode].note || ""; if (!old || old.w.length !== size) throw new Error("nothing to resume"); w.set(old.w); }
  const ws = [], gr = [];
  for (let i = 0; i < nW; i++) { const g = new SharedArrayBuffer(size * 4); gr.push(new Float32Array(g)); ws.push(new Worker(__filename, { workerData: { mode, params, grads: g, pool } })); }
  const all = msg => Promise.all(ws.map(x => new Promise((res, rej) => { x.once("message", m => { x.off("error", rej); res(m); }); x.once("error", rej); if (msg) x.postMessage(msg); })));
  await all(null);
  const m1 = new Float64Array(size), m2 = new Float64Array(size), t0 = Date.now(), el = () => (Date.now() - t0) / 60000; let step = 0, nPast = 0, games = 0, seen = 0;
  const note = () => (before ? before + " + " : "") + games + (search ? " games studied with look-ahead" : " games of self-play");
  const learn = async (msg, lr) => {
    const q = await all(msg); step++;
    let norm = 0; const g = new Float64Array(size);
    for (let i = 0; i < size; i++) { let s = 0; for (const x of gr) s += x[i]; g[i] = s / nW; norm += g[i] * g[i]; }
    if (!isFinite(norm)) { console.error("training stopped: a bot input is not a number (check rlState / rlMove)"); process.exit(1); }
    norm = Math.min(1, PPO.gradMax / (Math.sqrt(norm) + 1e-9));
    for (let i = 0; i < size; i++) { const x = g[i] * norm; m1[i] = 0.9 * m1[i] + 0.1 * x; m2[i] = 0.999 * m2[i] + 0.001 * x * x; w[i] -= lr * (m1[i] / (1 - 0.9 ** step)) / (Math.sqrt(m2[i] / (1 - 0.999 ** step)) + 1e-7); }
    return q.reduce((a, x) => a + x.ent, 0) / nW;
  };
  if (search) for (let it = 1; el() < minutes; it++) {
    const r = await all({ t: "study" }), lr = EXIT.lr * Math.max(0.1, 1 - el() / minutes); games += EXIT.games * nW; seen += r.reduce((a, x) => a + x.n, 0);
    let ent = 0; for (let k = 0; k < EXIT.steps; k++) ent = await learn({ t: "learn" }, lr);
    if (it % 10 === 0) { console.log(`${el().toFixed(1)} min · round ${it} · ${games} games · ${seen} positions studied · undecided ${(ent * 100).toFixed(0)}%` + (r.some(x => x.crashed) ? " · crashed " + r.reduce((a, x) => a + x.crashed, 0) : "")); save(out, mode, net, note()); }
  }
  else for (let it = 1; el() < minutes; it++) {
    const warm = !resume && it <= (M.warm || 0);
    const lr = (warm ? 3 : 1) * (resume ? 0.6 : 1) * PPO.lr * Math.max(0.1, 1 - el() / minutes), r = await all({ t: "play", past: Math.min(nPast, PPO.pool), warm }); games += M.games * nW;
    let ent = 0;
    for (let e = 0; e < PPO.epochs; e++) for (let b = 0; b < PPO.batches; b++) {
      ent = await learn({ t: "grad", b }, lr);
    }
    if (!warm && it % 12 === 0) { new Float32Array(pool, (nPast % PPO.pool) * size * 4, size).set(w); nPast++; }
    if (it % 25 === 0 || it === M.warm) {
      const t = await all({ t: "test", games: 100 }), won = t.reduce((a, x) => a + x.won, 0), n = t.reduce((a, x) => a + x.n, 0);
      console.log(`${el().toFixed(1)} min · round ${it} · ${games} games · undecided ${(ent * 100).toFixed(0)}% · beats ${M.old} ${(100 * won / n).toFixed(1)}% of ${n}` + (r.some(x => x.crashed) ? " · crashed " + r.reduce((a, x) => a + x.crashed, 0) : ""));
      save(out, mode, net, note());
    }
  }
  save(out, mode, net, note()); console.log("saved " + out + " after " + games + " games"); process.exit(0);
}
if (isMainThread) main(); else worker();
