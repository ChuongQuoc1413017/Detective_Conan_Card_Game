/* The learned bots: they load in every mode, never use hidden cards, misjudge rather than play at random at the lower
   levels, and play better than the fixed-rule bots they replaced.  node tests/bots.js [games per pairing, default 300] */
"use strict";
const { load, expectFinish, finish } = require("./harness");
const B = require("../assets/bot-brain.js"), W = require("../assets/bot-weights.js"), D = require("../assets/multiverse-decks.js");
const M = require("../assets/multiverse.js"), C = require("../assets/cluedo.js"), P = load({ practice: true }).__practice;
expectFinish();
const N = +process.argv[2] || 300, keys = Object.keys(D), starters = Object.keys(P.DECKS).filter(k => k !== "custom" && k !== "botdeck");
let failed = 0;
const check = (name, ok, info) => { console.log((ok ? "ok   " : "FAIL ") + name + (info ? " · " + info : "")); if (!ok) failed++; };
const rnd = n => Math.floor(Math.random() * n), mix = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1);[a[i], a[j]] = [a[j], a[i]]; } return a; };
const same = (a, b) => JSON.stringify(a.map(x => [...x])) === JSON.stringify(b.map(x => [...x]));
/* swaps cards among the places a player cannot see, keeping every count; returns a function that puts them back */
function hide(q, zones, own) {
  const keep = zones.map(z => q[z]), down = c => !c.up, pool = mix(zones.flatMap(z => q[z].filter(down)));
  zones.forEach(z => { q[z] = q[z].map(c => c.up ? c : pool.pop()); });
  return () => zones.forEach((z, i) => { q[z] = keep[i]; });
}
const ALL = ["hand", "deck", "file", "ev"], OWN = ["deck", "file", "ev"];

(async () => {
  check("learned play loads in all three modes", P.rl.ready() && M.rl.ready() && C.rl.ready());

  /* 1. what a bot looks at must not change when only hidden cards change */
  const practiceNet = B.load(W, "practice", P.rl.S, P.rl.A), mvNet = B.load(W, "multiverse", M.rl.S, M.rl.A), clNet = B.load(W, "cluedo", C.rl.S, C.rl.A);
  let seen = 0, leaks = 0, spread = 0;
  P.rl.hook((pi, s, f) => {
    const G = P.dbg();
    if (G.cur === pi && seen < 3000) {
      const look = () => [P.rl.state(pi), ...P.rl.moves(pi)], a = look(), back = [hide(G.p[1 - pi], ALL), hide(G.p[pi], OWN)], b = look();
      back.forEach(x => x()); seen++; if (!same(a, b)) leaks++;
    }
    return B.choose(practiceNet, s, f, 1);
  });
  for (let i = 0; i < 80; i++) await P.sim(starters[i % 6], starters[rnd(6)], true, ["hard", "hard"]);
  P.rl.hook(null);
  check("practice: hidden cards never change what the bot sees", seen > 500 && !leaks, `${seen} positions, ${leaks} leaks`);
  seen = leaks = 0;
  for (let g = 0; g < 60; g++) {
    let s = M.newGame(D, keys[g % 6], keys[rnd(6)], g % 2);
    for (let t = 0; t < 40 && !s.over; t++) {
      const pi = M.toMove(s), l = M.required(s, pi)[0].l, look = () => [M.rl.state(s, l, pi, true), ...M.rl.moves(s, l, pi, true).map(m => m.f)];
      const a = look(), bs = s.tl[l].boards, b = bs[bs.length - 1].s, back = [hide(b.P[1 - pi], ALL), hide(b.P[pi], OWN)], c = look();
      back.forEach(x => x()); seen++; if (!same(a, c)) leaks++;
      s = M.botBoard(s, l, "normal", true).st;
    }
  }
  check("multiverse: hidden cards never change what the bot sees", seen > 200 && !leaks, `${seen} positions, ${leaks} leaks`);
  seen = leaks = 0;
  const real = Math.random;
  for (let g = 0; g < 30; g++) {
    const st = C.newGame(D, mix(keys.slice()).slice(0, 4), g % 4, ["normal", "normal", "normal", "normal"]);
    for (let t = 0; t < 120 && !st.over; t++) {
      const pi = st.turn, look = () => { Math.random = () => 0.5; const r = [C.rl.state(st, pi), ...C.rl.moves(st, pi).map(m => m.f)]; Math.random = real; return r; };
      const a = look(), cf = st.cf, clues = st.P.map(q => q.clues), know = st.know, back = st.P.map((q, i) => hide(q, i === pi ? OWN : ALL));
      st.cf = [9, 9, 9]; st.P.forEach((q, i) => { if (i !== pi) q.clues = q.clues.map(() => -5); }); st.know = know.map((k, i) => (i === pi ? k : null));
      const b = look(); back.forEach(x => x()); st.cf = cf; st.know = know; st.P.forEach((q, i) => { q.clues = clues[i]; });
      seen++; if (!same(a, b)) leaks++;
      C.botTurn(st, pi);
    }
  }
  check("cluedo: hands, clue cards, notebooks and the case file stay secret", seen > 200 && !leaks, `${seen} positions, ${leaks} leaks`);

  /* 2. mistakes: lower levels make more of them, and big blunders stay rarer than small ones */
  const stats = {};
  for (const lv of ["easy", "normal", "hard"]) {
    let small = 0, big = 0, n = 0, variety = 0; const T = P.rl.levels[lv].t;
    P.rl.hook((pi, s, f) => {
      const z = B.scores(practiceNet, s, f), p = B.probs(z, T), best = Math.max(...z), i = B.sample(p), gap = best - z[i];
      n++; if (gap > 0.05 && gap <= 2) small++; else if (gap > 2) big++; variety += B.doubt(p); return i;
    });
    for (let i = 0; i < 120; i++) await P.sim(starters[i % 6], starters[rnd(6)], true, [lv, lv]);
    stats[lv] = { small: small / n, big: big / n, variety: variety / n };
  }
  P.rl.hook(null);
  const pc = x => (100 * x).toFixed(1) + "%", S = stats;
  check("lower levels make more clear mistakes than Master Sleuth", S.easy.big > S.hard.big && S.normal.big > S.hard.big, ["easy", "normal", "hard"].map(k => `${k} ${pc(S[k].big)}`).join(", "));
  check("no level is a script: the same position can be played more than one way", S.hard.variety > 0.03, "Master Sleuth uncertainty " + pc(S.hard.variety));

  /* 3. the look-ahead: exact enough arithmetic, used for every kind of decision, and blind to hidden cards */
  {
    const n = practiceNet, L = n.L, r = () => (Math.random() < 0.6 ? 0 : Math.random() * 2 - 1); let off = 0;
    for (let t = 0; t < 200; t++) {
      const s = Float32Array.from({ length: n.S }, r), f = Float32Array.from({ length: n.A }, r), h = [], k = []; let z = 0;
      for (let j = 0; j < n.H; j++) { let x = n.w[L.bh + j]; for (let i = 0; i < n.S; i++) x += s[i] * n.w[L.ws + i * n.H + j]; for (let i = 0; i < n.A; i++) x += f[i] * n.w[L.wa + i * n.H + j]; h.push(Math.tanh(x)); }
      for (let j = 0; j < n.K; j++) { let x = n.w[L.bk + j]; for (let i = 0; i < n.H; i++) x += h[i] * n.w[L.wk + i * n.K + j]; z += Math.tanh(x) * n.w[L.wo + j]; }
      off = Math.max(off, Math.abs(z - B.scores(n, s, [f])[0]));
    }
    check("the fast network arithmetic matches the exact formula", off < 1e-3, "largest difference " + off.toExponential(1));
  }
  const kinds = {}, look = P.rl.levels.supreme.look, uids = q => q.hand.map(c => c.uid).join(); let games = 0, same2 = 0;
  P.rl.levels.supreme.look = 6;
  P.rl.watch((pi, s, f) => { const k = f[f.length - 1].slice(0, 15).indexOf(1); kinds[k] = (kinds[k] || 0) + 1; });
  P.rl.dealt((pi, real, g) => { if (real.p[1 - pi].hand.length > 2) { games++; if (uids(real.p[1 - pi]) === uids(g.p[1 - pi])) same2++; } if (uids(real.p[pi]) !== uids(g.p[pi])) same2 = Infinity; });
  for (let i = 0; i < 8; i++) await P.sim(starters[i % 6], starters[(i + 1) % 6], true, ["supreme", "supreme"]);
  P.rl.watch(null); P.rl.dealt(null); P.rl.levels.supreme.look = look;
  check("Supreme Detective looks ahead on turns, guards and Cut-ins", kinds[9] > 0 && kinds[11] > 0 && (kinds[13] > 0 || kinds[14] > 0), JSON.stringify(kinds));
  check("imagined games deal the other player a new hand", games > 100 && same2 < games * 0.02, `${same2} of ${games} matched the real one`);

  /* 4. strength against the fixed-rule bots */
  async function practice(a, b) { let w = 0, n = 0; for (let i = 0; i < N; i++) { const f = i % 2, g = await P.sim(starters[rnd(6)], starters[rnd(6)], true, f ? [b, a] : [a, b]); if (g.over.w < 0) continue; n++; if (g.over.w === f) w++; } return w / n; }
  function multi(a, b) {
    let w = 0, n = 0;
    for (let i = 0; i < N; i++) {
      let s = M.newGame(D, keys[rnd(6)], keys[rnd(6)], i % 2); const f = (i >> 1) % 2, lv = f ? [b, a] : [a, b];
      for (let t = 0; t < 120 && !s.over; t++) { const pi = M.toMove(s); let br = false; while (!s.over && M.toMove(s) === pi) { const k = s.maxL - s.minL; s = M.botBoard(s, M.required(s, pi)[0].l, lv[pi], !br).st; if (s.maxL - s.minL > k) br = true; } }
      if (s.over) { n++; if (s.over.w === f) w++; }
    }
    return w / n;
  }
  function cluedo(a, b) { let w = 0; for (let i = 0; i < N; i++) { const h = i % 4, st = C.newGame(D, mix(keys.slice()).slice(0, 4), (i >> 2) % 4, [0, 1, 2, 3].map(x => (x === h ? a : b))); let n = 0; while (!st.over && n++ < 400) C.botTurn(st, st.turn); if (st.over && st.over.w === h) w++; } return w / N; }
  let r = await practice("normal", "old-normal"); check("practice: Sleuth beats the old Sleuth", r > 0.5, pc(r));
  r = await practice("hard", "old-hard"); check("practice: Master Sleuth beats the old Master Sleuth", r > 0.5, pc(r));
  r = multi("normal", "old-normal"); check("multiverse: Normal beats the old Normal", r > 0.5, pc(r));
  r = cluedo("normal", "old-normal"); check("cluedo: one Normal seat wins more than its fair 25% against three old Normal bots", r > 0.25, pc(r));

  finish();
  console.log(failed ? `${failed} check(s) failed` : "Learned bots: all checks passed.");
  if (failed) process.exit(1);
})();
