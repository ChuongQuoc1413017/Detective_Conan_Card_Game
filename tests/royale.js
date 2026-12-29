/* Detectives Club: Battle Royale engine checks: scenes, methods, Cases, villains, and whole battles on every level.
   node tests/royale.js [battles per matchup] */
"use strict";
const E = require("../assets/royale.js"), assert = require("assert");
const N = +process.argv[2] || 440, K = Object.keys(E.DET);
const fresh = (team, foes, scene) => { const st = E.newGame(team, foes, "normal", 4869); if (scene) { st.scene = scene; st.opts = E.SKEYS.filter(k => k !== scene).slice(0, 2); } st.fx.length = 0; return st; };

/* every card has its words in both languages, and every method a circumstance */
for (const S of Object.values(E.SCENES)) for (const p of ["n", "d", "v"]) assert(S[p].length === 2 && S[p][0] && S[p][1], "every scene has an effect for each team");
for (const [k, c] of Object.entries(E.DET).concat(Object.entries(E.FOE))) for (const p of ["n", "m", "d", "s", "w"]) assert(c[p].length === 2 && c[p][0] && c[p][1], k + "." + p);
for (const k of K) { const c = E.DET[k]; assert(c.in || c.when, k + " needs a circumstance"); (c.in || []).forEach(s => assert(E.SCENES[s], s)); }

/* the story and the narrator: every line in both languages, and one for every detective, scene and villain */
require("../assets/royale-story.js"); const { STORIES, SAY } = globalThis.BR_STORY, two = p => Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "string" && x.length > 5);
assert.strictEqual(STORIES.length, 5); assert.strictEqual(new Set(STORIES.map(S => S.id)).size, 5);
for (const S of STORIES) {
  assert(two(S.title) && two(S.sum) && S.ic, S.id); assert.strictEqual(S.ch.length, 5, S.id + " has five chapters");
  S.ch.forEach((c, i) => { for (const p of [c.n, c.blurb, c.mid, c.win, c.lose, ...c.pages]) assert(two(p), S.id + " chapter " + (i + 1)); assert(c.pages.length >= 2 && c.mid[0].length < 115 && c.mid[1].length < 125, S.id + (i + 1) + " mid"); assert(c.five ? E.FOE[c.lead].boss && E.FOE[c.aide].boss && c.lead !== c.aide : c.foes.every(f => E.FOE[f.k || f])); assert(!c.scene || E.SCENES[c.scene]); });
}
const lines = o => Array.isArray(o) ? o : Object.values(o).flatMap(lines); for (const p of lines(SAY)) { assert(two(p), JSON.stringify(p)); assert.strictEqual((p[0].match(/\{\w\}/g) || []).sort().join(), (p[1].match(/\{\w\}/g) || []).sort().join(), "the same names in both languages: " + p[0]); assert(p[0].length < 115 && p[1].length < 115, "too long to read in a battle: " + p[0]); }
for (const k of K) assert(SAY.method[k], k); for (const k of E.SKEYS) assert(SAY.scene[k], k); for (const k of E.BOSSES.concat("gang", "pair", "five")) assert(SAY.start[k], k);

/* methods work only in their circumstance, once a round, and do not use up the action */
let st = fresh(["conan", "heiji", "ran"], ["gin"], "storm");
assert.strictEqual(E.can(st, 0, "method", 0), "circ"); assert.strictEqual(E.act(st, 0, "method", 0), "circ");
let hp = st.F[0].hp; assert.strictEqual(E.act(st, 1, "method", 0), ""); assert.strictEqual(hp - st.F[0].hp, 4, "Heiji's rush in a storm");
assert.strictEqual(E.can(st, 1, "method", 0), "used"); assert.strictEqual(E.can(st, 1, "fight", 0), "");
assert.strictEqual(E.can(st, 2, "method", 0), "circ", "nobody was hurt yet");
st = fresh(["conan", "heiji", "ran"], ["gin"], "locked");
assert.strictEqual(E.act(st, 0, "method", 0), ""); E.endTurn(st); const h0 = st.T.map(d => d.hp).join();
E.foeStep(st); assert.strictEqual(st.T.map(d => d.hp).join(), h0, "a stunned villain loses its move");

/* evidence: investigating, a Deduction, changing the scene */
st = fresh(["hakuba", "heiji", "sato"], ["rum"], "locked"); st.ev = 2;
assert.strictEqual(E.can(st, 0, "deduce", 0), "noev"); E.act(st, 0, "look"); assert.strictEqual(st.ev, 6, "3 evidence, 1 more in a locked room");
assert.strictEqual(E.can(st, 0, "look"), "acted"); hp = st.F[0].hp; E.act(st, 0, "deduce", 0); assert.strictEqual(st.ev, 1); assert.strictEqual(hp - st.F[0].hp, 5, "a Deduction ignores the alibi");
/* choosing between two scenes; the one you leave behind stays on offer and comes next */
st.ev = 2; const [o1, o2] = st.opts; assert(new Set([st.scene, o1, o2]).size === 3, "three different scenes");
assert.strictEqual(E.act(st, 0, "shift", 1), ""); assert.strictEqual(st.scene, o2); assert.strictEqual(st.opts[0], o1); assert.strictEqual(st.ev, 0); assert.strictEqual(E.can(st, 0, "shift", 0), "shifted");
E.endTurn(st); st.q = []; E.nextRound(st); assert.strictEqual(st.scene, o1, "the first scene on offer comes next");
/* the boss drags the battle: everyone is hurt a little and the next round is fought there; a stunned boss can't */
st = fresh(["conan", "heiji", "ran"], ["gin"], "storm"); st.F[0].plan = [{ t: "drag", k: "masks", n: 1 }]; E.endTurn(st); E.foeStep(st);
assert.deepStrictEqual(st.T.map(d => d.max - d.hp), [1, 1, 1]); E.nextRound(st); assert.strictEqual(st.scene, "masks"); assert.strictEqual(st.by, "gin"); assert(!st.opts.includes("masks") && st.opts.length === 2);
st = fresh(["conan", "heiji", "ran"], ["gin"], "locked"); st.F[0].plan = [{ t: "drag", k: "masks", n: 1 }]; const n1 = st.opts[0]; E.act(st, 0, "method", 0); E.endTurn(st); E.foeStep(st); E.nextRound(st); assert.strictEqual(st.scene, n1, "Conan's dart stops it"); assert.strictEqual(st.by, "");

/* alibis, Vodka's cover and the crowd weaken hits */
st = fresh(["heiji", "akai", "makoto"], ["vodka", "chianti", "korn"], "crowd"); hp = st.F[1].hp;
E.act(st, 0, "fight", 1); assert.strictEqual(hp - st.F[1].hp, 2, "3, minus Vodka's cover");
st = fresh(["akai", "heiji", "ran"], ["rum"], "night"); hp = st.F[0].hp; E.act(st, 0, "method", 0); assert.strictEqual(hp - st.F[0].hp, 4, "the silver bullet goes through the alibi");

/* scenes: a different effect for each team */
{
  const T3 = ["heiji", "conan", "ran"], hit = (scene, n) => { const g = fresh(T3, ["gin"], scene); return E.hits(g, n); };
  assert.deepStrictEqual(["night", "locked", "crowd", "storm", "masks", "chase"].map(s => hit(s, 4)), [5, 4, 3, 4, 4, 4], "how hard villains hit");
  assert.deepStrictEqual(["night", "storm", "chase"].map(s => E.guardOf(fresh(T3, ["gin"], s))), [4, 1, 3], "how much Protect blocks");
  assert.deepStrictEqual(["crowd", "night"].map(s => E.cost(fresh(T3, ["gin"], s))), [4, 5], "what a Deduction costs");
  const dealt = scene => { const g = fresh(T3, ["rum"], scene), h = g.F[0].hp; E.act(g, 0, "fight", 0); return h - g.F[0].hp; };
  assert.deepStrictEqual(["night", "locked", "masks", "chase"].map(dealt), [2, 1, 3, 3], "a Confront of 3 against an alibi of 1");
  let g = fresh(T3, ["gin"], "storm"); g.F[0].plan = [{ t: "blast", i: 0, n: 8 }]; E.endTurn(g); E.foeStep(g); assert.strictEqual(g.T[0].hp, g.T[0].max, "aimed shots miss in a storm");
  g = fresh(T3, ["rum"], "crowd"); g.ev = 6; g.F[0].plan = [{ t: "steal", n: 2 }]; E.endTurn(g); E.foeStep(g); assert.strictEqual(g.ev, 3, "1 more is stolen in a crowd");
  g = fresh(T3, ["vodka", "korn"], "chase"); g.F.forEach(f => { f.hp = 10; f.plan = []; }); E.act(g, 0, "fight", 1); const k = g.F[1].hp; E.endTurn(g); E.nextRound(g); assert.deepStrictEqual(g.F.map(f => f.hp), [12, k], "only the villain nobody hit heals");
}

/* a Case: solved at the end of the turn, then its last line works */
st = fresh(["akai", "heiji", "ran"], ["rum"], "night"); st.T[0].looked = 2; assert(!st.T[0].solved); E.endTurn(st); assert(st.T[0].solved, "Akai's Case"); st.q = null;
st.T[0].left = 1; hp = st.F[0].hp; E.act(st, 0, "fight", 0); assert.strictEqual(hp - st.F[0].hp, 4);
/* a crime: completed at the end of the round */
st = fresh(["conan", "heiji", "ran"], ["gin"], "locked"); st.T[0].hp = 0; const at = st.F[0].at; E.endTurn(st); st.q = []; E.nextRound(st); assert(st.F[0].solved && st.F[0].at === at + 1, "Gin's crime");

/* whole battles: they always end, numbers stay legal, and the levels feel different */
const teams = []; for (let a = 0; a < K.length; a++) for (let b = a + 1; b < K.length; b++) for (let c = b + 1; c < K.length; c++) teams.push([K[a], K[b], K[c]]);
const won = {}, by = {}, cases = {}, used = {};
for (const lv of ["easy", "normal", "hard"]) for (const f of E.BOSSES.map(b => [b]).concat([E.GANG])) {
  let w = 0, rounds = 0;
  for (let i = 0; i < N; i++) {
    const g = E.newGame(teams[(i * 37) % teams.length], f, lv, i * 7919 + 13); let guard = 0;
    while (!g.over) {
      assert(guard++ < 30, "a battle must end"); let a, k = 0;
      while ((a = E.advice(g))) { assert(k++ < 30, "a turn must end"); assert.strictEqual(E.act(g, a.i, a.a, a.t), ""); }
      if (g.over) break;
      E.endTurn(g); while (E.foeStep(g)); E.nextRound(g); g.fx.length = 0;
      assert(new Set([g.scene, ...g.opts]).size === 3); assert(g.ev >= 0 && g.T.concat(g.F).every(x => x.hp >= 0 && x.hp <= x.max));
    }
    w += g.over.win; rounds += g.round;
    g.T.forEach(d => { const x = by[d.k] = by[d.k] || [0, 0]; x[1]++; x[0] += g.over.win; cases[d.k] = (cases[d.k] || 0) + d.solved; used[d.k] = (used[d.k] || 0) + d.uses; });
  }
  won[lv + " " + (f.length > 1 ? "team" : f[0])] = Math.round(100 * w / N); assert(rounds / N > 3 && rounds / N < 10, "rounds");
}
console.log("wins in %:", JSON.stringify(won));
console.log("by detective:", K.map(k => k + " " + Math.round(100 * by[k][0] / by[k][1])).join(", "));
const avg = lv => Object.keys(won).filter(k => k.startsWith(lv)).reduce((s, k) => s + won[k], 0) / 4;
assert(avg("easy") > avg("normal") + 10 && avg("normal") > avg("hard") + 10, "the levels must differ");
for (const k of Object.keys(won)) assert(won[k] > 15 && won[k] < 99, k + " is too one-sided: " + won[k]);
for (const k of K) { const p = 100 * by[k][0] / by[k][1]; assert(p > 48 && p < 82, k + " wins " + p); assert(cases[k] > 0 && used[k] > 0, k + " never solves their Case or uses their method"); }
/* Ultimate: five against five. The leader acts twice, the right hand once and with less health */
{
  st = E.newGame(["conan", "ran", "akai", "sato", "kid"], E.five("gin", "rum"), "ultimate", 99);
  assert.deepStrictEqual(st.F.map(f => f.k), ["gin", "rum", "vodka", "chianti", "korn"]); assert.strictEqual(st.T.length, 5);
  assert.deepStrictEqual(st.F.map(f => f.plan.length), [2, 1, 1, 1, 1]); assert(st.F[1].max < st.F[0].max * 0.7);
  let w = 0, n = 0; const lead = {};
  for (let i = 0; i < N * 2; i++) {
    const t = K.slice(); let r = i * 7919 + 13; while (t.length > 5) { r = (r * 48271) % 2147483647; t.splice(r % t.length, 1); }
    const b = E.BOSSES[i % 3], g = E.newGame(t, E.five(b, E.BOSSES[(i % 3 + 1 + (i >> 2) % 2) % 3]), "ultimate", i * 104729 + 7); let guard = 0;
    while (!g.over) { assert(guard++ < 30); let a, k = 0; while ((a = E.advice(g))) { assert(k++ < 45); assert.strictEqual(E.act(g, a.i, a.a, a.t), ""); } if (g.over) break; E.endTurn(g); while (E.foeStep(g)); E.nextRound(g); g.fx.length = 0; }
    w += g.over.win; n++; lead[b] = (lead[b] || 0) + g.over.win;
  }
  const p = 100 * w / n; console.log("ultimate 5 vs 5: " + p.toFixed(0) + "%", JSON.stringify(lead));
  assert(p > 20 && p < 42, "ultimate wins " + p); assert(p < avg("hard") - 5, "ultimate must be harder than hard");
}
/* every chapter: starts in its scene, can be won on Hard, isn't a walk on Normal, and the first chapter is easier than the last */
for (const S of STORIES) {
  const p = S.ch.map((c, i) => {
    const play = lv => { let w = 0; for (let g = 0; g < N / 2; g++) {
      const t = K.slice(); let r = g * 7919 + 13; while (t.length > (c.five ? 5 : 3)) { r = (r * 48271) % 2147483647; t.splice(r % t.length, 1); }
      const st = E.newGame(t, c.five ? E.five(c.lead, c.aide) : c.foes, lv, g * 104729 + 7, { scene: c.scene, net: c.net, hp: c.hp }); let guard = 0;
      if (c.scene) assert.strictEqual(st.scene, c.scene); if (c.net) assert.strictEqual(st.net, c.net);
      while (!st.over) { assert(guard++ < 30); let a, k = 0; while ((a = E.advice(st))) { assert(k++ < 45); assert.strictEqual(E.act(st, a.i, a.a, a.t), ""); } if (st.over) break; E.endTurn(st); while (E.foeStep(st)); E.nextRound(st); st.fx.length = 0; }
      w += st.over.win; } return Math.round(200 * w / N); };
    const n = play("normal"), h = play("hard"); assert(n > 50 && n < 95, `${S.id} ${i + 1}: ${n}% on Normal`); assert(h > 20, `${S.id} ${i + 1}: ${h}% on Hard`); return n;
  });
  console.log("story " + S.id + ":", p.join(" ")); assert(p[0] > p[p.length - 1] - 5, S.id + " should get harder");
}
/* health that villains lose to a counter after your turn counts for Sato's Case as well */
{
  const st = E.newGame(["sato", "sera", "ran"], ["rum"], "normal", 9); st.F[0].plan = [{ t: "hit", i: 2, n: 1 }]; st.lost = 10; st.counter = 1; st.scene = "crowd"; st.F[0].al = 0;
  E.endTurn(st); while (E.foeStep(st)); E.nextRound(st); assert(E.DET.sato.solve(st, 0)[0] >= 12); assert(!st.T[0].solved); E.endTurn(st); assert(st.T[0].solved);
}
/* the inn: only Vodka is locked up, so Korn may come back; and only the missing guests were in the cellar */
{ const I = STORIES.find(S => S.id === "inn").ch; assert(!/lock the two/.test(I[0].win[0]) && I[1].foes.includes("korn")); assert(!/nine guests climb/.test(I[4].win[0])); }
console.log("Battle Royale: all checks passed.");
