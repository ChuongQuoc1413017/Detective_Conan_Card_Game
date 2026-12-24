/* Detectives Club: Battle Royale engine checks: scenes, methods, Cases, villains, and whole battles on every level.
   node tests/royale.js [battles per matchup] */
"use strict";
const E = require("../assets/royale.js"), assert = require("assert");
const N = +process.argv[2] || 440, K = Object.keys(E.DET);
const fresh = (team, foes, scene) => { const st = E.newGame(team, foes, "normal", 4869); if (scene) st.scene = scene; st.fx.length = 0; return st; };

/* every card has its words in both languages, and every method a circumstance */
for (const [k, c] of Object.entries(E.DET).concat(Object.entries(E.FOE))) for (const p of ["n", "m", "d", "s", "w"]) assert(c[p].length === 2 && c[p][0] && c[p][1], k + "." + p);
for (const k of K) { const c = E.DET[k]; assert(c.in || c.when, k + " needs a circumstance"); (c.in || []).forEach(s => assert(E.SCENES[s], s)); }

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
st.ev = 2; const nx = st.next; assert.strictEqual(E.act(st, 0, "shift"), ""); assert.strictEqual(st.scene, nx); assert.strictEqual(E.can(st, 0, "shift"), "shifted");

/* alibis, Vodka's cover and the crowd weaken hits */
st = fresh(["heiji", "akai", "makoto"], ["vodka", "chianti", "korn"], "crowd"); hp = st.F[1].hp;
E.act(st, 0, "fight", 1); assert.strictEqual(hp - st.F[1].hp, 1, "3, minus the crowd, minus Vodka");
st = fresh(["akai", "heiji", "ran"], ["rum"], "night"); hp = st.F[0].hp; E.act(st, 0, "method", 0); assert.strictEqual(hp - st.F[0].hp, 4, "the silver bullet goes through the alibi");

/* a Case: solved at the end of the turn, then its last line works */
st = fresh(["akai", "heiji", "ran"], ["rum"], "locked"); st.T[0].looked = 2; assert(!st.T[0].solved); E.endTurn(st); assert(st.T[0].solved, "Akai's Case"); st.q = null;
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
      assert(g.ev >= 0 && g.T.concat(g.F).every(x => x.hp >= 0 && x.hp <= x.max));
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
console.log("Battle Royale: all checks passed.");
