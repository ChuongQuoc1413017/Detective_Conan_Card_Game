/* The Beika Casebook: every case can really be solved from what the player can find, in both languages; and the rules count correctly.
   node tests/casebook.js */
"use strict";
const E = require("../assets/casebook-cases.js"), assert = require("assert"), fs = require("fs"), path = require("path");
const IM = path.join(__dirname, "..", "Card_List", "small"), two = (p, w) => assert(Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "string" && x.trim()), "both languages: " + w);
const im = (x, w) => assert(!x.im || fs.existsSync(path.join(IM, x.im + ".webp")), w + ": picture");

/* the town: 32 places, none on top of another */
const spots = new Set();
for (const [k, p] of Object.entries(E.PLACES)) { two(E.name(k), k); im(p, k); assert(p.x >= 0 && p.x < 8 && p.y >= 0 && p.y < 4, k); spots.add(p.x + "," + p.y); if (!p.who) { two(p.d, k); two(p.m, k); assert(p.e, k); } }
assert.strictEqual(spots.size, 32); assert.strictEqual(Object.keys(E.PLACES).length, 32); two(E.NOBODY);
for (const [k, h] of Object.entries(E.HELPERS)) { two(h.n, k); two(h.s, k); two(h.d, k); im(h, k); }
const ids = E.PAPERS.flatMap(p => { two(p.date); return p.a.map(a => { two(a.h, a.id); two(a.t, a.id); return a.id; }); }); assert.strictEqual(new Set(ids).size, ids.length);

for (const C of E.CASES) {
  const w = C.id, ck = Object.keys(C.clues); [C.n, C.sum, ...C.open, ...C.end].forEach(p => two(p, w)); ck.forEach(k => { two(C.clues[k].n, k); two(C.clues[k].d, k); assert(C.clues[k].e, k); });
  Object.entries(C.at).forEach(([k, a]) => { assert(E.PLACES[k], w + " " + k); two(a.t, k); (a.c || []).forEach(c => assert(C.clues[c], k + " " + c)); });
  /* every clue can be found, in exactly one way */
  const found = C.start.concat(...Object.values(C.at).map(a => a.c || []), C.links.map(l => l.gives).filter(Boolean)); assert.deepStrictEqual(found.slice().sort(), ck.slice().sort(), w + ": each clue is found once");
  const news = E.PAPERS.slice(0, C.paper + 1).flatMap(p => p.a.map(a => a.id)), known = c => ck.includes(c) || news.includes(c);
  C.links.forEach(l => { two(l.t, w); assert(known(l.a) && known(l.b) && l.a !== l.b, w + ": link " + l.a); });
  assert.strictEqual(C.q.filter(q => !q.bonus).length, 4, w); assert.strictEqual(C.q.filter(q => q.bonus).length, 2, w);
  C.q.forEach((q, i) => { two(q.q, w); q.o.forEach(o => two(o, w)); for (const l of [0, 1]) assert.strictEqual(new Set(q.o.map(o => o[l])).size, q.o.length, w + ": two equal answers"); assert(q.why.length && q.why.every(known), w + ": proof of question " + i); const o = E.order(C.id, i); assert.deepStrictEqual(o.slice().sort(), q.o.map((x, n) => n)); });
  /* the right answer is not always in the same place */
  assert(new Set(C.q.map((q, i) => E.order(C.id, i).indexOf(0))).size > 2, w + ": answers are mixed");

  /* Conan's way: with his leads and the newspaper, all the main questions are proved and every deduction about them can be drawn */
  assert.strictEqual(C.path.length, Math.max(4, C.lvl + 1), w + ": harder cases need more leads"); ck.forEach(k => assert.strictEqual(!!C.clues[k].con, C.links.some(l => l.gives === k), k));
  const st = E.start(C.id, "heiji"); C.path.forEach(k => assert(E.visit(st, k).hit, w + " " + k)); news.forEach(a => E.cut(st, a));
  C.q.filter(q => !q.bonus).forEach((q, i) => assert(q.why.every(c => st.got.includes(c)), w + ": Conan can prove question " + (i + 1)));
  C.links.forEach((l, i) => assert.strictEqual(E.link(st, l.b, l.a), i, w)); assert.strictEqual(st.miss, 0); assert.strictEqual(E.link(st, C.links[0].a, C.links[0].b), "known");
  assert.strictEqual(E.leads(st), C.path.length); const s = E.finish(st, C.q.map(() => 0)); assert.strictEqual(s.total, 100, w); assert(s.main); assert.strictEqual(E.visit(st, "bank"), null, "a closed case stays closed");
  /* everything can be found by going everywhere, and that costs points */
  const all = E.start(C.id, "conan"); Object.keys(E.PLACES).forEach(k => E.visit(all, k)); assert(ck.every(c => C.clues[c].con || all.got.includes(c)), w); assert.strictEqual(E.finish(all, C.q.map(() => 0)).total, 0);
}

/* four endings for each case, and the answers that lead to them */
for (const C of E.CASES) {
  assert.deepStrictEqual(Object.keys(C.fin), E.ENDS.map(e => e.id), C.id); Object.entries(C.fin).forEach(([k, f]) => { two(f.n, C.id + k); two(f.t, C.id + k); }); assert(C.q[C.key] && !C.q[C.key].bonus, C.id);
  const end = a => { const s = E.start(C.id, "conan"); E.finish(s, a); return E.ending(s).id; }, right = C.q.map(() => 0), seen = {};
  /* every combination of right and wrong answers has exactly the ending that it should */
  for (let m = 0; m < 64; m++) { const a = right.map((x, i) => m >> i & 1), main = C.q.every((q, i) => q.bonus || !a[i]), want = !m ? "best" : main ? "good" : !a[C.key] ? "sad" : "bad"; assert.strictEqual(end(a), want, C.id + " " + a); seen[want] = 1; }
  assert.strictEqual(Object.keys(seen).length, 4);
}
E.ENDS.forEach(e => { two(e.n); two(e.d); });

/* rules */
const C = E.CASES[0], P = C.path; let st = E.start(C.id, "conan");
assert.strictEqual(E.visit(st, "nowhere"), null); assert.strictEqual(E.visit(st, "suzuki").hit, 0); assert.strictEqual(E.visit(st, "suzuki"), null, "a second visit is not a lead"); assert.strictEqual(E.leads(st), 1);
assert.strictEqual(E.link(st, C.start[0], C.start[1]), -1); assert.strictEqual(E.link(st, C.start[1], C.start[0]), "again"); assert.strictEqual(st.miss, 1); assert.strictEqual(E.link(st, "s_letter", "p_review"), "same", "not in your notebook");
assert.deepStrictEqual(E.cut(st, "p_tour"), [], "tomorrow's paper"); assert.deepStrictEqual(E.cut(st, "p_rain"), ["p_rain"]); assert.deepStrictEqual(E.cut(st, "p_rain"), []);
assert.strictEqual(E.help(st).place, P[0]); assert.strictEqual(E.help(st), null, "once");
st = E.start(C.id, "heiji"); E.help(st); E.visit(st, P[0]); assert.strictEqual(E.leads(st), 0); E.visit(st, P[1]); assert.strictEqual(E.leads(st), 1);
st = E.start(C.id, "kid"); assert.strictEqual(E.help(st), null); assert.strictEqual(st.used, 0); E.visit(st, P[0]); E.help(st); assert.strictEqual(E.leads(st), 0); assert(st.got.includes("s_envelope"));
st = E.start(C.id, "akai"); E.help(st, 0); assert.strictEqual(st.out.length, 3); assert(!st.out.slice(1).includes(0), "never the right answer");
st = E.start(C.id, "furuya"); assert.strictEqual(E.help(st), null); E.cut(st, "p_rain"); assert.deepStrictEqual(E.help(st).pair, ["s_umbrella", "p_rain"]);
st = E.start(C.id, "haibara"); assert.deepStrictEqual(E.help(st).mark, ["s_umbrella"]);
/* fewer leads are worth something only when the main questions are right */
st = E.start(C.id, "kid"); E.visit(st, P[3]); assert.strictEqual(E.finish(st, [0, 0, 0, 0, 1, 1]).total, 90); st = E.start(C.id, "kid"); assert.strictEqual(E.finish(st, [1, 1, 1, 1, 1, 1]).total, 0);
st = JSON.parse(JSON.stringify(E.start(C.id, "kid"))); assert(E.visit(st, "post").c.length, "survives saving");
assert.strictEqual(E.rank(110)[0], E.RANKS[0][1][0]); assert.strictEqual(E.rank(0)[0], E.RANKS[E.RANKS.length - 1][1][0]);
const words = E.CASES.reduce((s, c) => s + [...c.open, ...c.end, ...Object.values(c.fin).map(f => f.t), ...Object.values(c.at).map(a => a.t)].reduce((n, p) => n + p[0].split(/\s+/).length, 0), 0);
console.log(`The Beika Casebook: ${E.CASES.length} cases with ${E.ENDS.length} endings each, ${E.CASES.reduce((s, c) => s + Object.keys(c.at).length, 0)} written visits, about ${words} words of story. All checks passed.`);
