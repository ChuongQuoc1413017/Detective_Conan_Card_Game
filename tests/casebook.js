/* The Beika Casebook: every case can really be solved from what the player can find, in both languages; and the rules count correctly.
   node tests/casebook.js */
"use strict";
const E = require("../assets/casebook-j8.js"), assert = require("assert"), fs = require("fs"), path = require("path");
const IM = path.join(__dirname, "..", "Card_List", "small"), two = (p, w) => assert(Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "string" && x.trim()), "both languages: " + w);
const im = (x, w) => assert(!x.im || fs.existsSync(path.join(IM, x.im + ".webp")), w + ": picture");

/* the town: 32 places, none on top of another */
const spots = new Set();
for (const [k, p] of Object.entries(E.PLACES)) { two(E.name(k), k); im(p, k); assert(p.x >= 0 && p.x < 8 && p.y >= 0 && p.y < 4, k); spots.add(p.x + "," + p.y); if (!p.who) { two(p.d, k); two(p.m, k); assert(p.e, k); } }
assert.strictEqual(spots.size, 32); assert.strictEqual(Object.keys(E.PLACES).length, 32); two(E.NOBODY);
for (const [k, h] of Object.entries(E.HELPERS)) { two(h.n, k); if (h.guest) { two(h.b, k); assert(h.e && E.HELPERS[h.as] && !E.HELPERS[h.as].guest, k); assert.strictEqual(E.CASES.filter(c => c.who === k).length, 1, k + " leads one episode"); } two(h.s, k); two(h.d, k); im(h, k); }
/* the trips: a smaller map each, no key used twice, and a text for every place that its cases never use */
const keys = new Set(Object.keys(E.PLACES));
for (const [a, A] of Object.entries(E.AREAS)) {
  two(A.n, a); two(A.post, a); assert(A.music, a); const used = E.CASES.filter(c => (c.area || "beika") === a); assert(used.length, a); if (a === "beika") continue; const at = new Set();
  for (const [k, p] of Object.entries(A.places)) { assert(!keys.has(k), k + " is used twice"); keys.add(k); assert(p.x >= 0 && p.x < A.w && p.y >= 0 && p.y < A.h, k); at.add(p.x + "," + p.y + (p.map || "")); two(p.n, k); two(p.d, k); assert(p.e, k); im(p, k); if (!used.every(c => c.at[k])) two(p.m, k); }
  /* no holes in the maps, except the one that is a clue */
  if (A.maps) { A.maps.forEach(m => two(m.n, m.id)); assert(Object.values(A.places).every(p => A.maps.some(m => m.id === p.map)), a); }
  assert.strictEqual(at.size, A.w * A.h * (A.maps ? A.maps.length : 1) - (a === "vietnam" ? 1 : 0), a); if (a === "vietnam") assert(!at.has("1,1dl"), "the ninth room is not on the map"); assert.strictEqual(E.PAPERS.filter(p => p.area === a).length, used.length, a + ": one issue for each case");
}
/* every case has a living backdrop that is really drawn, and no two Beika cases share one */
{ const drawn = fs.readFileSync(path.join(__dirname, "..", "assets", "scenery.js"), "utf8"), css = fs.readFileSync(path.join(__dirname, "..", "assets", "scenery.css"), "utf8"), own = E.CASES.filter(c => !c.area).map(c => c.scene);
  E.CASES.forEach(c => { const n = c.area || c.scene; assert(n && drawn.includes("\n  " + n + ": function ()") && css.includes(".sy-" + n + "{"), c.id + ": backdrop"); }); assert.strictEqual(new Set(own).size, own.length); }
E.CASES.forEach(c => { assert.strictEqual(E.PAPERS[c.paper].area, c.area, c.id); if (c.area) { assert(E.MOODS[c.mood], c.id); two(E.MOODS[c.mood][1]); } });
const ids = E.PAPERS.flatMap(p => { two(p.date); return p.a.map(a => { two(a.h, a.id); two(a.t, a.id); return a.id; }); }); assert.strictEqual(new Set(ids).size, ids.length);

for (const C of E.CASES) {
  const w = C.id, ck = Object.keys(C.clues); [C.n, C.sum, ...C.open, ...C.end].forEach(p => two(p, w)); ck.forEach(k => { two(C.clues[k].n, k); two(C.clues[k].d, k); assert(C.clues[k].e, k); });
  Object.entries(C.at).forEach(([k, a]) => { assert(E.town(C.id)[k], w + " " + k); two(a.t, k); (a.c || []).forEach(c => assert(C.clues[c], k + " " + c)); });
  /* every clue can be found, in exactly one way */
  const found = C.start.concat(...Object.values(C.at).map(a => a.c || []), C.links.map(l => l.gives).filter(Boolean)); assert.deepStrictEqual(found.slice().sort(), ck.slice().sort(), w + ": each clue is found once");
  const news = E.papers(E.start(C.id, "conan")).flatMap(p => p.a.map(a => a.id)), known = c => ck.includes(c) || news.includes(c);
  C.links.forEach(l => { two(l.t, w); assert(known(l.a) && known(l.b) && l.a !== l.b, w + ": link " + l.a); });
  assert.strictEqual(C.q.filter(q => !q.bonus).length, 4, w); assert.strictEqual(C.q.filter(q => q.bonus).length, 2, w);
  C.q.forEach((q, i) => { two(q.q, w); q.o.forEach(o => two(o, w)); for (const l of [0, 1]) assert.strictEqual(new Set(q.o.map(o => o[l])).size, q.o.length, w + ": two equal answers"); assert(q.why.length && q.why.every(known), w + ": proof of question " + i); const o = E.order(C.id, i); assert.deepStrictEqual(o.slice().sort(), q.o.map((x, n) => n)); });
  /* the right answer is not always in the same place */
  assert(new Set(C.q.map((q, i) => E.order(C.id, i).indexOf(0))).size > 2, w + ": answers are mixed");

  /* Conan's way: with his leads and the newspaper, all the main questions are proved and every deduction about them can be drawn */
  assert.strictEqual(C.path.length, C.lvl > 5 ? 9 : Math.max(4, C.lvl + 1), w + ": harder cases need more leads"); ck.forEach(k => assert.strictEqual(!!C.clues[k].con, C.links.some(l => l.gives === k), k));
  const st = E.start(C.id, "heiji"); C.path.forEach(k => assert(E.visit(st, k).hit, w + " " + k)); news.forEach(a => E.cut(st, a));
  C.q.filter(q => !q.bonus).forEach((q, i) => assert(q.why.every(c => st.got.includes(c)), w + ": Conan can prove question " + (i + 1)));
  C.links.forEach((l, i) => { if (!l.more) assert.strictEqual(E.link(st, l.b, l.a), i, w); });
  /* joining clues that belong together is never a mistake: whatever proves an answer together, and whatever is on the same trail */
  { const s = E.start(C.id, "kid"), pairs = (C.near || "").split(" ").map(p => p.split("+")), L = (a, b) => C.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)); s.got = ck.concat(news);
    assert.strictEqual(new Set(C.links.map(l => [l.a, l.b].sort().join())).size, C.links.length, w + ": a pair twice"); pairs.forEach(([a, b]) => { assert(known(a) && known(b), w + ": " + a + "+" + b); assert(!L(a, b), w + ": " + a + "+" + b + " is a deduction already"); });
    C.q.forEach(q => q.why.forEach((a, i) => q.why.slice(i + 1).forEach(b => pairs.push([a, b])))); pairs.concat(C.links.map(l => [l.a, l.b])).forEach(([a, b]) => assert.notStrictEqual(E.link(s, a, b), -1, w + ": " + a + "+" + b)); assert.strictEqual(s.miss, 0);
    /* no clue is a dead end: each can be joined with something, except the few that say everything themselves */
    const used = new Set(C.links.flatMap(l => [l.a, l.b]).concat(pairs.flat())); ck.forEach(k => assert(used.has(k) || C.q.some(q => q.why.length === 1 && q.why[0] === k), w + ": " + k + " belongs to nothing")); } assert.strictEqual(st.miss, 0); assert.strictEqual(E.link(st, C.links[0].a, C.links[0].b), "known");
  assert.strictEqual(E.leads(st), C.path.length); const s = E.finish(st, C.q.map(() => 0)); assert.strictEqual(s.total, 100, w); assert(s.main); assert.strictEqual(E.visit(st, "bank"), null, "a closed case stays closed");
  /* everything can be found by going everywhere, and that costs points */
  const all = E.start(C.id, "conan"); Object.keys(E.town(C.id)).forEach(k => E.visit(all, k)); assert(ck.every(c => C.clues[c].con || all.got.includes(c)), w); assert.strictEqual(E.finish(all, C.q.map(() => 0)).total, Math.max(0, 100 - 5 * (Object.keys(E.town(C.id)).length - C.path.length)));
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
/* facts that two texts must agree on: the days of high water, and the ring in which each of the six does somebody else's crime */
for (const l of [0, 1]) { const days = t => t.match(/\b(14|17|22|28|1|4)\b/g).slice(0, 6).join(); assert.strictEqual(days(E.article("at_tide").t[l]), "14,17,22,28,1,4"); assert.strictEqual(days(E.def("ring").clues.r_dates.d[l]), "14,17,22,28,1,4"); }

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
st = E.start(C.id, "haibara"); assert.deepStrictEqual(E.help(st).mark, ["s_voice", "s_umbrella"]);
/* points come back for a pair that used to count as wrong */
st = E.start("notes", "kid"); st.got.push("n_ears", "p_conductor"); st.tried = ["n_ears,p_conductor", "n_ears,n_notes"]; st.miss = 2; assert.strictEqual(E.mend(st).miss, 1); assert.deepStrictEqual(st.tried, ["n_ears,n_notes"]);
/* fewer leads are worth something only when the main questions are right */
st = E.start(C.id, "kid"); E.visit(st, P[3]); assert.strictEqual(E.finish(st, [0, 0, 0, 0, 1, 1]).total, 90); st = E.start(C.id, "kid"); assert.strictEqual(E.finish(st, [1, 1, 1, 1, 1, 1]).total, 0);
st = JSON.parse(JSON.stringify(E.start(C.id, "kid"))); assert(E.visit(st, "post").c.length, "survives saving");
assert.strictEqual(E.rank(110)[0], E.RANKS[0][1][0]); assert.strictEqual(E.rank(0)[0], E.RANKS[E.RANKS.length - 1][1][0]);
/* ---------- the play beside the stories ---------- */
require("../assets/casebook-play.js"); const PL = E.PLAY; const ALL = E.CASES, OLD = ALL.filter(c => !c.ep), SAGA = ALL.filter(c => c.ep); assert.deepStrictEqual(Object.keys(PL).sort(), OLD.map(c => c.id).sort()); assert.deepStrictEqual(Object.keys(E.EXTRA).sort(), SAGA.map(c => c.id).sort());
const conan = (C, who) => { const s = E.start(C.id, who || "conan"); C.path.forEach(k => { assert(E.visit(s, k).hit, C.id + " " + k + ": Conan's way stays open"); E.tick(s); }); E.papers(s).forEach(p => p.a.forEach(a => E.cut(s, a.id))); C.links.forEach(l => { if (!l.more) E.link(s, l.a, l.b); }); return s; };
/* a trial: only a statement that is really a lie can be broken, asking is free, and what was hidden comes out */
function trial(C, t, s) {
  const w = C.id, f = E.face(s), breaks = r => r.s.map((x, j) => x.by ? j : -1).filter(j => j > -1); two(t.last, w); t.who.forEach(x => two(x.n, w)); assert(t.who.length > 1, w + ": several witnesses"); assert.strictEqual(new Set(t.rounds.flatMap(r => r.s.map(x => x.w))).size, t.who.length, w + ": each of them speaks"); assert(t.rounds.length > 2);
  /* each of the culprits is named in the right answer */
  for (const l of [0, 1]) t.who.forEach(x => { const a = x.n[l].replace(/^(Dr\.|Rev\.|Prof\.|Col\.|General|Abbot|Madam|Khun Ying|Don|Bác sĩ|Mục sư|Giáo sư|Đại tá|Tướng quân|Trụ trì) /, ""), k = C.q[C.key].o[0][l]; assert(k.includes(a) || a.split(" ").some(y => y.length > 2 && k.includes(y)), w + ": " + a); });
  t.rounds.forEach((r, i) => {
    const L = breaks(r); assert(L.length && L.length < r.s.length, w + ": not every statement is a lie"); assert(r.s.some(x => x.w !== r.s[L[0]].w), w + ": somebody supports the liar");
    r.s.forEach((x, j) => { two(x.t, w); if (x.by) { two(x.r, w); assert(x.by.every(c => E.clue(s, c)), w); assert(x.by.some(c => s.got.includes(c)), w + ": round " + i + " can be won on the way of " + (C.who || "Conan")); } if (x.ask) { two(x.ask.t, w); if (x.ask.add !== undefined) assert(r.s[x.ask.add].hid, w); } assert(x.hid ? r.s.some(y => y.ask && y.ask.add === j) : x.ask, w + ": something can always be asked"); });
    assert.strictEqual(E.round(s), r); r.s.forEach((x, j) => { if (x.hid) { assert(!E.said(s).includes(j)); assert.strictEqual(E.object(s, j, x.by[0]), null, "not said yet"); } }); const miss = f.miss; r.s.forEach((x, j) => { if (!x.hid) assert.strictEqual(E.ask(s, j), x.ask.add !== undefined ? 2 : 1); }); assert.strictEqual(f.miss, miss, "asking is free"); assert.strictEqual(E.said(s).length, r.s.length);
    if (!i) { const j = r.s.findIndex(x => !x.by), c = s.got[0]; assert.strictEqual(E.object(s, j, c), 0); assert.strictEqual(E.object(s, j, c), null, "the same objection costs nothing again"); }
    L.forEach((j, n) => assert.strictEqual(E.object(s, j, r.s[j].by.find(c => s.got.includes(c))), n === L.length - 1 ? 2 : 1, w));
  });
}
for (const C of E.CASES) {
  const w = C.id, p = E.of(w), T = E.when(w), zero = C.q.map(() => 0), s = conan(C); assert.strictEqual(p.ev.length, 2); assert.strictEqual(!!p.trial, !!C.ep); if (p.face) { two(p.face.n, w); two(p.face.last, w); assert.strictEqual(p.face.lies.length, 3);
  /* the culprit of the confrontation is the one in the answer */
  for (const l of [0, 1]) { const a = p.face.n[l].replace(/^(Dr\.|Bác sĩ|Count|Bá tước|Sir|Ngài) /, ""); assert(C.q[C.key].o[0][l].includes(a), w + ": " + a); }
  p.face.lies.forEach(l => { two(l.t, w); two(l.r, w); assert(l.by.every(c => E.clue(s, c)), w); assert(l.by.some(c => s.got.includes(c)), w + ": Conan can break it"); }); }
  p.ev.forEach(e => { two(e.t, w); assert(e.e); }); /* the next episode of The Journey opens only with the best ending, so there nothing that it needs is lost */
  assert(E.town(w)[p.ev[1].k]); assert.strictEqual(!!((C.at[p.ev[1].k] || {}).c || []).length, !C.ep, w + ": something is lost"); assert(!C.path.includes(p.ev[1].k), w); assert.deepStrictEqual(s.ev.map(x => x.i), [0, 1], w + ": both events happen on Conan's way"); assert(T[0] < T[1] && T[1] <= C.path.length);
  assert(C.ep ? C.at[p.look.k] : C.path.includes(p.look.k)); two(p.look.q, w); two(p.look.t, w); assert.strictEqual(new Set(p.look.o).size, 9); assert(p.look.o.includes(p.look.odd));
  /* too late */
  const late = E.start(w, "conan"); C.path.slice(0, T[1]).forEach(k => { E.visit(late, k); E.tick(late); }); const gone = E.visit(late, p.ev[1].k); assert.strictEqual(gone.hit, 0); assert.strictEqual(gone.c.length, 0); assert.strictEqual(E.entry(s, C.path[0]).hit, 1);
  const early = E.start(w, "conan"); E.visit(early, p.ev[1].k); C.path.forEach(k => { E.visit(early, k); E.tick(early); }); assert.strictEqual(E.entry(early, p.ev[1].k).hit, 1, "who was there in time keeps it");
  /* theory: with proof Conan still has 100; without it a right answer is half a guess */
  const proof = C.q.map((q, i) => q.bonus ? undefined : q.why.find(c => s.got.includes(c))); C.q.forEach((q, i) => { if (!q.bonus) { assert(q.why.every(c => E.fits(w, i, c)), w); assert(s.got.some(c => !E.fits(w, i, c)), w + ": not everything is a proof"); } }); assert(!E.fits(w, 0, undefined));
  const g = conan(C); E.finish(g, zero, []); assert.strictEqual(E.score(g).total, 60, w); assert.strictEqual(E.score(g).guess, 4);
  assert.strictEqual(E.finish(s, zero, proof).total, 100, w); assert.strictEqual(E.score(s).guess, 0);
  /* confrontation */
  if (C.ep) trial(C, p.trial, s); else p.face.lies.forEach((l, i) => { const f = E.face(s), bad = s.got.find(c => !l.by.includes(c)); if (!i) { assert.strictEqual(E.show(s, bad), 0); assert.strictEqual(E.show(s, bad), null, "the same clue costs nothing again"); } assert.strictEqual(f.i, i); assert.strictEqual(E.show(s, l.by.find(c => s.got.includes(c))), 1); });
  assert.strictEqual(s.face.end, 1); assert.strictEqual(E.score(s).total, 98); assert.strictEqual(E.show(s, s.got[0]), null);
  const no = conan(C); E.finish(no, zero.map((x, i) => i === C.key ? 1 : 0), proof); assert.strictEqual(E.face(no), null, "an innocent does not confess");
  for (let m = 1; m < 64; m++) { const x = conan(C); E.finish(x, zero.map((z, i) => m >> i & 1), proof); assert.strictEqual(!!E.face(x), ["best", "good"].includes(E.ending(x).id), w + ": a confession only goes with an ending that knows of it"); }
  const mute = conan(C); E.finish(mute, zero, proof); E.face(mute); E.show(mute, null); assert.strictEqual(mute.face.end, -1);
  /* six right answers and a lost confrontation: good, not best, and the next episode stays closed. A pair of detectives has no confrontation, so there the answers decide */
  assert.strictEqual(E.ending(mute).id, "good", w); assert.strictEqual(E.ending(s).id, "best", w); { const d = conan(C); E.finish(d, zero, proof); assert.strictEqual(E.ending(d).id, "best"); E.face(d); assert.strictEqual(E.ending(d).id, "good", w + ": not won yet"); const nx = C.ep && E.CASES.find(c => c.ep === C.ep + 1); if (nx) { assert(E.locked({ ends: { [w]: [E.ending(mute).id] } }, nx.id)); assert(!E.locked({ ends: { [w]: [E.ending(s).id] } }, nx.id)); } } { const N = p.trial ? p.trial.rounds.length : 3; assert.strictEqual(E.score(mute).total, 100 - N * E.SILENT, w + ": giving up costs points for every lie that stands");
    /* whoever gives up never gets 100, however far they came and however few leads they needed; only a full confession is free */
    for (let i = 0; i <= N; i++) { const x = conan(C); x.seen.forEach(v => { v.free = 1; }); E.finish(x, zero, proof); assert.strictEqual(E.score(x).total, 110); const f = E.face(x); f.i = i; f.end = i === N ? 1 : -1; const t = E.score(x); if (i < N) assert(t.total < E.FULL && t.mute === -(N - i) * E.SILENT, w); else assert(t.total === 110 && !t.mute, w); } }
  /* hints alone lead to the solution, and each step is clearer */
  const h = E.start(w, "conan"); let n = 0, a; while ((a = E.hint(h)).kind !== "solve") { assert(++n < 200, w); if (a.lvl < 3) continue; if (a.kind === "place") { assert(C.path.includes(a.place)); E.visit(h, a.place); E.tick(h); } else if (a.kind === "paper") E.cut(h, a.art); else assert(E.link(h, a.pair[0], a.pair[1]) > -1); }
  assert(C.q.every(q => q.bonus || q.why.every(c => h.got.includes(c))), w + ": hints find every proof"); assert.strictEqual(h.miss, 0); assert.strictEqual(E.leads(h), C.path.length); assert(h.hp <= E.HINTS); E.finish(h, zero, C.q.map(q => q.why.find(c => h.got.includes(c)))); assert(E.score(h).total >= 60 && E.score(h).total < 100, w + ": hints cost something, but never everything");
  /* the scene */
  const e = E.start(w, "conan"); assert.strictEqual(E.look(e, p.look.odd), null, "not before you are there"); E.visit(e, p.look.k); const wrong = p.look.o.filter(x => x !== p.look.odd); assert.strictEqual(E.look(e, wrong[0]), 0); assert.strictEqual(E.look(e, p.look.odd), 1); assert.strictEqual(E.price(e), 0); E.hint(e); assert.strictEqual(e.hp, 0); assert.strictEqual(E.price(e), 2);
  const e2 = E.start(w, "conan"); E.visit(e2, p.look.k); E.look(e2, wrong[0]); E.look(e2, wrong[1]); assert.strictEqual(e2.eye, -1); assert.strictEqual(E.look(e2, p.look.odd), null);
  Object.keys(E.HELPERS).forEach(k => { const x = E.start(w, k); C.path.forEach((q, i) => { E.visit(x, q); two(E.word(x, i), k); }); });
}
for (const [k, s] of Object.entries(E.SAY)) { assert(E.HELPERS[k]); ["clue", "talk", "none"].forEach(x => s[x].forEach(l => two(l, k))); two(s.join, k); two(s.wrong, k); Object.entries(s.at).forEach(([c, l]) => { assert(E.def(c), c); two(l, k); }); }
/* further proofs: known clues, only for main questions, and never one that was accepted already */
for (const [id, p] of Object.entries(PL).concat(Object.entries(E.EXTRA))) for (const [q, l] of Object.entries(p.ok || {})) { const C = E.def(id); assert(C.q[q] && !C.q[q].bonus, id); l.split(" ").forEach(c => { assert(C.clues[c] || E.article(c), id + " " + c); assert(E.fits(id, +q, c)); const ok = p.ok; delete p.ok; assert(!E.fits(id, +q, c), id + " " + c + " is there already"); p.ok = ok; }); }
assert(E.fits("feathers", 0, "f_flat") && E.fits("mask", 2, "y_ice") && !E.fits("mask", 3, "y_ice"));
/* clues that plainly break a lie are taken, although they were first thought of for another one */
for (const [id, n, c] of [["sparrow", 1, "s_letter"], ["balloons", 0, "p_birthday"], ["twice", 0, "k_sign"], ["twice", 1, "k_shrimp"], ["feathers", 0, "f_gold"], ["train", 0, "t_granny"], ["midnights", 0, "m_summer"], ["novel", 0, "b_hot"], ["novel", 1, "b_ink"], ["sailor", 1, "d_patient"], ["statues", 1, "s_radio"], ["ring", 0, "r_petal"]]) assert(PL[id].face.lies[n].by.includes(c), id + " " + c);
/* numbers that a culprit and a witness must agree on: Mizuno's guests, and the years of Mio Tachibana */
for (const [l, n, y] of [[0, /forty guests/i, /eleven years/i], [1, /(bốn mươi|40) (khách|vị khách|người)/i, /mười một năm/i]]) { assert(n.test(E.def("twice").open[0][l]) && n.test(PL.twice.face.lies[0].t[l]), "guests " + l); assert(y.test(E.def("balloons").at.suzuki.t[l]) && y.test(PL.balloons.face.last[l]), "years " + l); }
/* old saved games have none of this and go on as before */
{ const s = E.start("sparrow", "conan"); delete s.ev; delete s.hp; E.visit(s, "toda"); assert.deepStrictEqual(E.tick(s), []); E.finish(s, [0, 0, 0, 0, 0, 0]); assert.strictEqual(E.score(s).total, 110); assert.strictEqual(E.face(s), null); }
/* damaged saved games: what is sound stays, the rest is left out */
{ const good = E.start("sparrow", "kid"); E.visit(good, "toda"); const m = E.sound({ v: 1, pick: "sparrow", helper: "conan", open: { sparrow: good, balloons: {}, notes: null, gone: good, mask: E.start("snow", "kid") }, best: { sparrow: 90, notes: "x" }, ends: { sparrow: ["best"], notes: 3 }, duel: { snow: E.duel("snow", "conan", "kid"), room: { st: [] } }, log: { sparrow: {} } });
  assert.deepStrictEqual(Object.keys(m.open), ["sparrow"]); assert.strictEqual(m.open.sparrow, good); assert.deepStrictEqual(m.best, { sparrow: 90 }); assert.deepStrictEqual(m.ends, { sparrow: ["best"] }); assert.deepStrictEqual(Object.keys(m.duel), ["snow"]); assert.deepStrictEqual(m.log, { sparrow: { help: [] } });
  assert.notStrictEqual(E.sound({ helper: "heiji", helper2: "heiji" }).helper2, "heiji"); E.CASES.forEach(c => { const s = conan(c); assert(E.whole(s, c.id) && E.known(JSON.parse(JSON.stringify(s))), c.id); }); good.got.push("nothing"); assert(!E.known(good)); }
/* a damaged confrontation or trial never stops the game: it begins again, and the rest of the attempt is kept */
{ const V = [null, undefined, -1, 99, 1.5, "x", [], {}, [99], ["9:x"], [null], true]; for (const C of [E.def("sparrow")].concat(SAGA)) { const s = conan(C); E.finish(s, C.q.map(() => 0), C.q.map(q => q.why[0])); E.face(s);
  for (const k of ["i", "miss", "off", "end", "asked", "open", "hit", "was", "pre", ""]) for (const v of V) { const t = JSON.parse(JSON.stringify(s)); if (k) t.face[k] = v; else t.face = v; const u = JSON.parse(JSON.stringify(t)); assert(E.whole(u, C.id) && E.known(u), C.id); const f = E.face(u), n = E.score(u).total; assert(n >= 0 && n <= 110, k); if (!f.end) { if (C.ep) { E.said(u).forEach(j => E.ask(u, j)); E.object(u, E.said(u)[0], u.got[0]); } else E.show(u, u.got[0]); } } } }
/* "What did I miss?": says which answers hold and where to look again, and never gives away an answer */
{ let seed = 7; const rnd = n => (seed = (seed * 48271) % 2147483647) % n, seenGap = new Set(); assert.strictEqual(E.review(E.start("sparrow", "conan")), null, "nothing before the answers");
  for (const C of E.CASES) {
    const best = conan(C); E.finish(best, C.q.map(() => 0), C.q.map(q => q.why.find(w => best.got.includes(w)))); const B = E.review(best); assert(B.q.every(x => x.state === "sure" && !x.look && !x.gap), C.id); assert.strictEqual(B.off, 0); assert.deepStrictEqual(B.cost, [], C.id);
    for (let n = 0; n < 60; n++) {
      const s = E.start(C.id, "conan"), all = Object.keys(E.town(C.id)); for (let j = rnd(9); j--;) { E.visit(s, all[rnd(all.length)]); if (rnd(2)) E.visit(s, C.path[rnd(C.path.length)]); E.tick(s); } E.papers(s).forEach(p => p.a.forEach(a => rnd(2) && E.cut(s, a.id))); C.links.forEach(l => rnd(2) && E.link(s, l.a, l.b)); if (rnd(2)) E.link(s, s.got[rnd(s.got.length)], s.got[rnd(s.got.length)]);
      E.finish(s, C.q.map(q => rnd(q.o.length)), C.q.map(() => s.got[rnd(s.got.length)])); const R = E.review(s), S = E.score(s);
      R.q.forEach((x, i) => { const q = C.q[i], ok = s.ans[i] === 0; assert.strictEqual(x.state === "wrong", !ok); assert(ok || x.look || x.gap, C.id + ": a wrong answer gets some help"); assert(!x.look || (s.got.includes(x.look) && q.why.includes(x.look)), "only a clue the player has"); assert(["", "join", "paper", "place", "late"].includes(x.gap)); assert.deepStrictEqual(Object.keys(x).sort(), ["fit", "gap", "look", "state"]); seenGap.add(x.gap);
        if (x.gap === "late") assert(s.gone.length); if (x.gap === "place") assert(Object.keys(C.at).some(k => C.at[k].c && !E.been(s, k)), C.id); });
      assert.strictEqual(R.q.filter(x => x.state === "guess").length, S.guess, C.id); assert.strictEqual(Math.max(0, 100 - R.cost.reduce((a, x) => a + x[1], 0) + Math.max(0, S.walk)), S.total, C.id + ": the lost points add up"); } }
  assert.strictEqual(seenGap.size, 5, [...seenGap].join()); }
/* challenges: what the rule forbids cannot be done, and only a won confrontation earns the gem */
require("../assets/casebook-show.js");
{ const C = E.def("sparrow"), win = (s, f) => { C.path.forEach(k => E.visit(s, k)); E.papers(s).forEach(p => p.a.forEach(a => E.cut(s, a.id))); C.links.forEach(l => E.link(s, l.a, l.b)); if (f) f(s); E.finish(s, C.q.map(() => 0), C.q.map(q => q.why[0])); E.face(s); if (f !== "quit") for (const l of E.PLAY.sparrow.face.lies) E.show(s, l.by.find(c => s.got.includes(c))); return s; };
  for (const [k, c] of Object.entries(E.CH)) { two(c.n, k); two(c.d, k); const s = E.start("sparrow", "conan", k); assert(!E.held(s)); win(s); assert(E.held(s), k); assert(E.known(JSON.parse(JSON.stringify(s)))); }
  const solo = E.start("sparrow", "conan", "solo"); assert.strictEqual(E.hint(solo), null); assert.strictEqual(E.help(solo), null); assert(!solo.used && !solo.hp);
  const p = E.start("sparrow", "heiji", "path"), all = Object.keys(E.town("sparrow")); all.forEach(k => E.visit(p, k)); assert.strictEqual(E.leads(p), C.path.length); assert(E.spent(p)); E.help(p); assert(E.visit(p, all.find(k => !E.been(p, k))), "a free visit"); assert(E.spent(p));
  assert(!E.held(win(E.start("sparrow", "conan", "clock"), s => { s.sec = E.minutes("sparrow") * 60 + 1; }))); assert(!E.held(win(E.start("sparrow", "conan")))); assert.strictEqual(E.start("sparrow", "conan", "constructor").ch, undefined);
  const q = E.start("sparrow", "conan", "path"); C.path.forEach(k => E.visit(q, k)); E.finish(q, C.q.map(() => 0), C.q.map(x => x.why[0])); E.face(q); E.show(q, null); assert(!E.held(q), "given up");
  E.CASES.forEach(c => { assert(E.minutes(c.id) >= 13); const s = E.start(c.id, "conan", "path"); c.path.forEach(k => assert(E.visit(s, k), c.id)); }); }
/* the case of the week: changes on Monday, everybody has the same, no Journey, and each comes once in a round */
{ const mon = Date.UTC(2026, 11, 28), w = E.week(mon); assert.strictEqual(E.week(mon - 1), w - 1); assert.strictEqual(E.week(mon + 7 * 864e5 - 1), w); assert.strictEqual(E.days(mon), 7); assert.strictEqual(E.days(mon + 6 * 864e5), 1); const l = Array.from({ length: 24 }, (x, i) => E.weekly(w + i)); assert.strictEqual(new Set(l).size, 24); assert(l.every(c => !c.ep)); }
/* the string board: free of charge, and a damaged one never stops the game */
{ const C = E.def("sparrow"), s = conan(C), B = E.bd, before = E.score(s).total; s.got.forEach(c => assert(B.pin(s, c))); assert(!B.pin(s, s.got[0])); assert(!B.pin(s, "nothing")); assert.strictEqual(new Set(Object.values(B.get(s).at).map(String)).size, s.got.length, "no card on another"); const [a, b] = s.got;
  assert.strictEqual(B.tie(s, a, b), 1); assert.strictEqual(B.tie(s, b, a), 0); assert.strictEqual(B.tie(s, a, a), null); B.tie(s, a, b); const me = B.add(s, "  Mr.   <b>X</b> ", 1); assert.strictEqual(B.own(s, me).t, "Mr. <b>X</b>"); B.mark(s, me); assert.strictEqual(B.own(s, me).s, 1); assert.strictEqual(B.add(s, "  ", 0), null); B.move(s, me, 999, -5); assert.deepStrictEqual(B.get(s).at[me], [88, 2]); s.nt = "x"; assert.strictEqual(E.score(s).total, before);
  const copy = JSON.parse(JSON.stringify(s)); assert(E.known(copy)); assert.deepStrictEqual(copy, JSON.parse(JSON.stringify(s)), "a sound board is not changed"); B.drop(s, a); assert.strictEqual(B.get(s).str.length, 0); B.drop(s, me); assert(!B.own(s, me)); for (let i = 0; i < 40; i++) B.add(s, "n" + i, 0); assert.strictEqual(B.get(s).own.length, 24);
  for (const v of [null, 5, "x", [], {}, { at: null }, { at: { [a]: ["1", 2], zz: [1, 2] }, str: [null, [a], [a, "zz"]], own: [null, { id: "my1" }, { id: "<i>", t: "x" }, { id: "my2", t: "ok", s: 9 }], n: "x" }]) { const t = JSON.parse(JSON.stringify(s)); t.bd = v; t.nt = v; t.dr = v; assert(E.known(t)); B.get(t); assert(B.add(t, "new", 1)); assert.strictEqual(new Set(B.get(t).own.map(x => x.id)).size, B.get(t).own.length); } }
/* the deduction show: four pictures for every case outside The Journey, that never tell the answer to an extra question */
{ assert.deepStrictEqual(Object.keys(E.ACTS).sort(), OLD.map(c => c.id).sort()); Object.values(E.VOICE).forEach(v => { two(v.n); two(v.d); two(v.t); });
  for (const C of OLD) { const l = E.ACTS[C.id], m = E.mixed(C.id); assert.strictEqual(l.length, 4); l.forEach(x => { assert(x[0]); two([x[1], x[2]], C.id); C.q.filter(q => q.bonus).forEach(q => [0, 1].forEach(g => assert(!x[1 + g].toLowerCase().includes(q.o[0][g].toLowerCase()) || C.q.some(y => !y.bonus && y.o[0][g].includes(q.o[0][g])), C.id + ": tells " + q.o[0][g]))); }); assert.deepStrictEqual(m.slice().sort(), [0, 1, 2, 3]); assert.notDeepStrictEqual(m, [0, 1, 2, 3], C.id);
    const s = conan(C); assert.strictEqual(E.acts(s), null); E.finish(s, C.q.map(() => 0), C.q.map(q => q.why[0])); E.face(s); assert.strictEqual(E.acts(s), l); s.dr = { v: "me", miss: 0, pick: [], end: 0 }; const n = E.score(s).total; [0, 1, 3].forEach(i => assert.strictEqual(E.tell(s, i), null)); assert.strictEqual(E.tell(s, 2), 0); assert.deepStrictEqual(s.dr.pick, [0, 1]); E.tell(s, 2); assert.strictEqual(E.tell(s, 3), 1); assert.strictEqual(E.tell(s, 0), null); assert.strictEqual(E.score(s).total, n); assert(E.known(JSON.parse(JSON.stringify(s)))); s.dr.go = 1; assert.strictEqual(E.acts(s), null); } }
/* the saved game as a text: whole or not at all, and loading never takes anything away */
{ const m = E.sound({ v: 1, pick: "snow", helper: "kid", best: { snow: 80, room: 100 }, ends: { snow: ["good"] }, ch: { snow: ["solo", "x"] }, log: { snow: { help: ["kid"], show: 1 } }, weeks: 3, week: { w: 9, pts: 70 } }); m.open.snow = E.start("snow", "kid"); m.open.snow.nt = "Ai đã ở đâu? 🕵️"; const t = E.pack(m), u = E.unpack("  " + t.replace(/(.{50})/g, "$1\n")); assert.deepStrictEqual(u, JSON.parse(JSON.stringify(m))); assert.deepStrictEqual(u.ch.snow, ["solo"]);
  for (const bad of ["", "x", t.slice(0, -9), t.replace(/.$/, c => c === "A" ? "B" : "A"), null, undefined, E.pack({ v: 2 }), E.pack(null), E.pack({ v: 1, pick: "gone", helper: "conan" })]) assert.strictEqual(E.unpack(bad), null);
  const a = E.sound({ v: 1, pick: "room", helper: "conan", best: { snow: 95 }, ends: { snow: ["bad"], room: ["best"] }, ch: { snow: ["clock"] }, weeks: 1 }); a.open.snow = E.start("snow", "heiji"); E.merge(a, u); assert.deepStrictEqual(a.best, { snow: 95, room: 100 }); assert.deepStrictEqual(a.ends.snow.sort(), ["bad", "good"]); assert.deepStrictEqual(a.ch.snow.sort(), ["clock", "solo"]); assert.strictEqual(a.open.snow.helper, "heiji"); assert.strictEqual(a.weeks, 3); assert.strictEqual(a.week.w, 9); assert.strictEqual(a.log.snow.show, 1); assert.strictEqual(a.pick, "room"); }
/* a saved game from elsewhere may contain anything: it is mended before the menu reads it, and nothing in it can stop the page */
{ const base = () => E.start("sparrow", "conan"), load = s => E.sound({ v: 1, pick: "sparrow", helper: "conan", open: { sparrow: s } }).open.sparrow; assert.strictEqual(E.unpack(E.pack({ v: 1, pick: "sparrow", helper: "constructor" })), null);
  assert(!load(Object.assign(base(), { helper: "constructor" }))); assert.strictEqual(load(Object.assign(base(), { ch: "zzz" })).ch, undefined); assert.strictEqual(load(Object.assign(base(), { ch: "clock", sec: 1.5 })).sec, 1); assert.strictEqual(load(Object.assign(base(), { ch: "clock", sec: "x" })).sec, 0); assert.strictEqual(E.sound({ helper: "conan", helper2: "toString" }).helper2, "heiji");
  assert(!E.known(Object.assign(base(), { seen: [{ k: "constructor" }] }))); const h = Object.assign(base(), { hp: "x", dr: { v: "constructor", miss: 0, pick: [], end: 0 } }); assert(E.known(h)); assert.strictEqual(E.score(h).total, 0); assert.strictEqual(h.dr, undefined); const p = Object.assign(base(), { dr: { v: "me", miss: 0, pick: [1.5], end: 0 } }); E.known(p); assert.strictEqual(p.dr, undefined); }
/* the same at random: any three fields of a saved game are replaced by junk; whatever is accepted can be played and scored */
{ let seed = 11, ok = 0; const rnd = n => (seed = (seed * 48271) % 2147483647) % n, junk = () => JSON.parse(["null", "-1", "1e9", "1.5", '"x"', '"constructor"', "[]", "{}", "[null]", "[[]]", "true", '""', '{"i":0}', '["constructor"]'][rnd(14)]), paths = (o, p) => o && typeof o === "object" ? Object.keys(o).flatMap(k => [[...p, k], ...paths(o[k], [...p, k])]) : [];
  const seeds = [E.def("sparrow"), SAGA[0]].flatMap(C => [0, 1].map(done => { const s = conan(C); E.look(s, E.PLAY[C.id] ? E.PLAY[C.id].look.o[0] : "x"); E.bd.pin(s, s.got[0]); E.bd.add(s, "x", 1); E.hint(s); if (done) { E.finish(s, C.q.map(() => 0), C.q.map(q => q.why.find(w => s.got.includes(w)) || null)); E.face(s); s.dr = { v: "me", miss: 0, pick: [0], end: 0 }; } const c = JSON.stringify(s); assert(E.known(s)); assert.strictEqual(JSON.stringify(s), JSON.stringify(Object.assign(JSON.parse(c), {})), C.id + ": a sound attempt is not changed"); return c; }));
  for (let n = 0; n < 6000; n++) { const s = JSON.parse(seeds[n % 4]), l = paths(s, []), what = []; for (let i = 0; i < 3; i++) { const p = l[rnd(l.length)]; let o = s; for (const k of p.slice(0, -1)) o = o && o[k]; if (o && typeof o === "object") { o[p[p.length - 1]] = junk(); what.push(p.join(".") + "=" + JSON.stringify(o[p[p.length - 1]])); } }
    const m = E.sound({ v: 1, pick: "sparrow", helper: "conan", open: { [JSON.parse(seeds[n % 4]).id]: s } }).open[JSON.parse(seeds[n % 4]).id]; if (!m || !E.known(m)) continue; ok++;
    try { assert(Number.isFinite(E.score(m).total)); E.ending(m); E.review(m); E.face(m); E.acts(m); E.tick(m); m.seen.forEach((v, i) => { E.word(m, i); E.entry(m, v.k); }); m.got.forEach(c => assert(E.clue(m, c).n)); if (m.proof) m.proof.forEach(c => c && assert(E.clue(m, c).n)); if (!m.done) { E.hint(m); E.help(m); E.mend(m); } assert(E.known(JSON.parse(JSON.stringify(m)))); } catch (e) { e.message = what.join(" ; ") + ": " + e.message; throw e; } }
  assert(ok > 1000, "enough of them are mended: " + ok); }
/* when a challenge has no leads left, neither a hint nor a skill sends you to a place, and the skill is not used up */
for (const C of E.CASES) { const s = E.start(C.id, "conan", "path"); if (E.power(s.helper) === "conan") { Object.keys(E.town(C.id)).filter(k => !C.path.includes(k)).slice(0, C.path.length).forEach(k => E.visit(s, k)); assert(E.spent(s), C.id); assert.strictEqual(E.help(s), null); assert(!s.used); } else C.path.map((k, i) => Object.keys(E.town(C.id)).filter(x => !C.path.includes(x))[i]).forEach(k => k && E.visit(s, k)); if (!E.spent(s)) continue; for (let i = 0; i < 60; i++) { const h = E.hint(s); assert.notStrictEqual(h.kind, "place", C.id); if (h.kind === "paper") E.cut(s, h.art); if (h.kind === "pair") E.link(s, ...h.pair); if (h.kind === "solve") { assert.strictEqual(h.cost, 0); break; } } assert.strictEqual(E.extra(s), null); }
/* every part of the Casebook works offline */
{ const dir = path.join(__dirname, ".."), sw = fs.readFileSync(path.join(dir, "sw.js"), "utf8"); fs.readdirSync(path.join(dir, "assets")).filter(f => /^casebook/.test(f)).forEach(f => assert(sw.includes('"assets/' + f + '"'), f + " is in the offline list")); [...sw.matchAll(/"((?:assets\/)?casebook[^"]+)"/g)].forEach(m => assert(fs.existsSync(path.join(dir, m[1])), m[1])); }
/* two detectives: one lead each in turn, and nobody waits for one who has answered */
{ const D = E.duel("sparrow", "conan", "heiji"); assert(E.walk(D, "toda")); assert.strictEqual(E.walk(D, "maki"), null, "one lead in a turn"); assert(E.pass(D)); assert.strictEqual(D.turn, 1); E.help(D.st[1]); assert(E.walk(D, "toda")); assert(E.walk(D, "maki"), "a free visit is not a lead"); assert(!E.walk(D, "post")); E.pass(D); E.finish(D.st[0], [1, 1, 1, 1, 1, 1], []); E.pass(D); assert(E.walk(D, "post")); assert(E.walk(D, "theater"), "alone now"); assert.strictEqual(E.pass(D), false); E.finish(D.st[1], [0, 0, 0, 0, 0, 0], []); assert.strictEqual(E.winner(D), 1); assert.strictEqual(E.winner(E.duel("sparrow", "conan", "kid")), -1); assert(JSON.parse(JSON.stringify(D)).st[1].done); }
/* career */
{ const C6 = Object.keys(E.HELPERS).filter(k => !E.HELPERS[k].guest), n = E.career({}); assert.strictEqual(n.pts, 0); assert(n.stamps.every(s => !s.on)); const m = { best: {}, ends: {}, log: {}, duels: 1, weeks: 4, ch: {} }; E.CASES.forEach((c, i) => { m.best[c.id] = 101; m.ends[c.id] = ["best", "good", "sad", "bad"]; m.ch[c.id] = ["solo", "path", "clock"]; m.log[c.id] = { show: 1, face: 1, eye: 1, clean: 1, help: [C6[i % 6]] }; }); const a = E.career(m); assert(a.stamps.every(s => s.on), "every stamp can be earned"); assert.strictEqual(a.next, 0); a.stamps.forEach(s => { two(s.n); two(s.d); });
  /* the number words in the texts are the numbers that count, in both languages */
  const NUM = [["one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"], ["một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín", "mười"]]; a.stamps.forEach(s => { if (/^Solve all/.test(s.d[0])) { assert.strictEqual(NUM[0].indexOf(s.d[0].split(" ")[2]) + 1, s.of, s.d[0]); assert.strictEqual(NUM[1].indexOf(s.d[1].split(" ")[2]) + 1, s.of, s.d[1]); } });
  /* every case belongs to exactly one of the four groups */
  const reg = ["🏘️", "🧳", "🌍", "🖋️"].map(e => a.stamps.find(s => s.e === e).of); assert.strictEqual(reg.reduce((x, y) => x + y), E.CASES.length); assert(reg.every(n => n === 8), "the memory palace has a lamp for each of eight books in four galleries"); assert.strictEqual(new Set(a.stamps.map(s => s.e)).size, a.stamps.length); assert.strictEqual(E.career({ ends: { gone: ["best"] }, best: { gone: 50 } }).pts, 0); }

/* ---------- The Journey: one story in eight episodes ---------- */
{ const S = SAGA; assert.deepStrictEqual(S.map(c => c.ep), [1, 2, 3, 4, 5, 6, 7, 8]); assert.deepStrictEqual(S.filter(c => !c.who).map(c => c.ep), [1, 8], "you choose your detective only in the first and in the last one");
  /* an episode opens only with the best ending of the one before */
  const ends = {}; S.forEach((c, i) => { S.forEach((d, j) => assert.strictEqual(E.locked({ ends }, d.id), j > i, d.id)); ends[c.id] = ["good", "sad", "bad"]; if (S[i + 1]) assert(E.locked({ ends }, S[i + 1].id)); ends[c.id].push("best"); }); OLD.forEach(c => assert(!E.locked({ ends: {} }, c.id)));
  S.forEach(c => { const s = E.start(c.id, "heiji"); assert.strictEqual(s.helper, c.who || "heiji"); });
  /* the explanation is read after every ending, so nothing may happen in it that a lost case contradicts; what happens stands in the scenes before and after the trial, and only for whoever has won */
  S.forEach(c => { assert.strictEqual(c.end.length, 2, c.id); [c.pre, c.post].forEach(p => p && two(p, c.id)); if (c.ep > 1) assert(c.pre, c.id + ": how it comes to the trial"); }); OLD.forEach(c => assert(!c.pre && !c.post));
  const lost = { ashes: /microphone|climbs|washerwoman|Sunday the three/, wall: /A-Ning takes|first blow/, envelope: /Hsueh-mei walks|whip/, cup: /coughs|half of Rome/, mirror: /laughs|handcuffs/, verdict: /cameras|Sunrise/, call: /window open/ }; for (const k in lost) E.def(k).end.forEach(p => assert(!lost[k].test(p[0]), k));
  /* whoever needs help is also led to what the two extra questions ask for, because the next episode depends on them */
  S.forEach(c => { const s = conan(c); let k, n = 0; while ((k = E.extra(s))) { assert(++n < 4 && !c.path.includes(k), c.id); assert(E.visit(s, k).hit); E.tick(s); } c.q.filter(q => q.bonus).forEach(q => assert(q.why.every(w => s.got.includes(w)), c.id + ": extra question")); }); assert.strictEqual(E.extra(E.start("sparrow", "conan")), null);
  /* the seven lines are found one after another, in the best endings, and lie on the table in the last episode */
  const V = E.def("verdict"), sq = x => x.replace(/[“”.]/g, "").toLowerCase(); for (const l of [0, 1]) S.slice(0, 7).forEach(c => { const q = c.fin.best.t[l].match(/“[^”]+”/g).map(sq); assert(q.some(x => x.length > 14 && sq(V.clues.hh_lines.d[l]).includes(x)), c.id + ": its line"); });
  /* the Writer never asks anything: no page has a question mark, and Tịnh Văn asks for the first time in the very last words of the trial */
  const mark = /\?/; [["page", "open", 0], ["call", "open", 2], ["mirror", "open", 2], ["envelope", "open", 2], ["ashes", "open", 2], ["cup", "open", 2], ["wall", "open", 2], ["verdict", "open", 2]].forEach(([id, k, n]) => { for (const l of [0, 1]) { const t = E.def(id)[k][n][l], q = t.match(/“[^”]*”/g)[id === "verdict" ? 1 : 0]; assert(!mark.test(q), id + ": " + q); } });
  const X = E.EXTRA.verdict.trial, me = X.who.findIndex(x => x.n[0] === "Tịnh Văn"); X.rounds.forEach(r => r.s.forEach(x => { if (x.w === me) [x.t, x.r, x.ask && x.ask.t].forEach(p => p && p.forEach(t => assert(!mark.test(t), t))); })); for (const l of [0, 1]) assert(mark.test(X.last[l]));
  [[E.def("page").at.e1_book.t, /Madam Tịnh Văn|bà Tịnh Văn/], [V.at.e8_house.t, /./]].forEach(([t]) => t.forEach(x => assert(!mark.test(x), x.slice(0, 80))));
  S.forEach(c => c.open.concat(c.end, Object.values(c.fin).map(f => f.t)).forEach(p => p.forEach(t => assert(!/\{(?!me\})/.test(t))))); assert(!JSON.stringify(S.slice(0, 7).map(c => [c.open, c.at, c.fin])).includes("{me}")); }

/* ---------- the cinema ---------- */
{ const F = require("../assets/casebook-film.js"); require("../assets/casebook-reels.js"); require("../assets/casebook-reels-j.js");
  /* only for whoever has 100 points: no film for less, for nonsense, or for a damaged saved game; the great film wants all eight episodes */
  assert.deepStrictEqual(E.films({}), []); assert.deepStrictEqual(E.films({ best: { sparrow: 99, snow: 100, room: 115, mask: "x", nobody: 200 } }), ["room", "snow"]);
  const eight = {}; SAGA.forEach((c, i) => { assert.deepStrictEqual(E.saga({ best: eight }), { n: i, of: 8 }); eight[c.id] = 100; }); assert.strictEqual(E.saga({ best: eight }).n, 8); eight.verdict = 99; assert.strictEqual(E.saga({ best: eight }).n, 7);
  const page = fs.readFileSync(path.join(__dirname, "..", "assets", "casebook.js"), "utf8"); assert(/function cinema\(id\) \{\s*if \(filming \|\| !mayWatch\(id\)\) return;/.test(page), "the door of the cinema is guarded"); assert(fs.readFileSync(path.join(__dirname, "..", "assets", "casebook-film.js"), "utf8").includes('setProperty("display", "flex", "important")'), "a film that is started at the table can be seen");
  /* every case has its film, and everything a script names really exists; the captions can be read in time, in both languages */
  assert.deepStrictEqual(Object.keys(F.REELS).sort(), E.CASES.map(c => c.id).concat("saga").sort()); const own = /^\{?(me|conan)\}?$/;
  for (const id in F.REELS) { const f = F.film(id); assert(f.shots.length >= (id === "saga" ? 24 : 9), id); assert(f.long > 60 && f.long < (id === "saga" ? 240 : 110), id + ": " + f.long);
    f.shots.forEach((s, i) => { const w = id + ", shot " + (i + 1); two(s.t, w); assert(!s.odd, w + ": " + s.odd); s.t.forEach(t => { assert(t.length < 150, w); assert(t.length / s.d < 19, w + ": too fast to read"); assert(!/\{(?!me\})/.test(t), w); });
      s.items.forEach(o => { assert(!o.odd, w + ": " + o.odd); assert(o.x.flat().every(Number.isFinite), w); if (o.draw) assert(F.THINGS[o.thing], w + ": " + o.thing); if (o.id) { assert(f.cast[o.id] || F.CAST[o.id] || o.id === "me", w + ": who is " + o.id); o.pose.forEach(p => assert(F.POSES[p], w + ": " + p)); } }); });
    assert(id === "saga" || ["tense", "reveal", "end"].every(m => f.shots.some(s => s.mark === m)) , id + ": the music turns"); if (id !== "page" && id !== "saga" && id !== "verdict") assert(!JSON.stringify(f.shots.map(s => s.t)).includes("{me}"), id); }
  /* every moment of every film can be painted, with nothing impossible in it, and the pen is put back where it was */
  let depth = 0, calls = 0; const g = new Proxy({ globalAlpha: 1 }, { get(o, k) { if (k in o) return o[k]; if (k === "measureText") return t => ({ width: t.length * 20 }); if (/^create/.test(k)) return (...a) => { a.forEach(x => assert(Number.isFinite(x), k)); return { addColorStop() {} }; };
    return (...a) => { calls++; if (k === "save") depth++; if (k === "restore") assert(--depth >= 0); a.forEach(x => typeof x === "number" && assert(Number.isFinite(x), k + " " + a)); if (k === "ellipse") assert(a[2] >= 0 && a[3] >= 0, "ellipse " + a); if (k === "arc") assert(a[2] >= 0, "arc " + a); }; }, set(o, k, v) { assert(v !== undefined && !Number.isNaN(v) && !(typeof v === "string" && /NaN|undefined/.test(v)), String(k) + " " + v); o[k] = v; return true; } });
  for (const id in F.REELS) { const f = F.film(id); for (let t = 0; t <= f.long; t += .47) { try { F.paint(g, f, t, { ic: "x", n: "A title of some length", sub: "s", end: "e", me: ["conan", "heiji", "kid", "akai", "furuya", "haibara"][Math.floor(t) % 6] }, 1); } catch (e) { e.message = id + " at " + t.toFixed(1) + ": " + e.message; throw e; } assert.strictEqual(depth, 0, id); } } assert(calls > 1e5); [-5, NaN, 1e9].forEach(t => F.paint(g, F.film("sparrow"), Number.isNaN(t) ? 0 : t, { ic: "x", n: "n", sub: "s", end: "e" }, 1)); }

const words = E.CASES.reduce((s, c) => s + [...c.open, ...c.end, ...Object.values(c.fin).map(f => f.t), ...Object.values(c.at).map(a => a.t)].reduce((n, p) => n + p[0].split(/\s+/).length, 0), 0);
console.log(`The Beika Casebook: ${E.CASES.length} cases with ${E.ENDS.length} endings each, ${E.CASES.reduce((s, c) => s + Object.keys(c.at).length, 0)} written visits, about ${words} words of story. All checks passed.`);
/* a card on the string board takes no look from the tips of the table (.arena .note is white text without a place of its own) */
{ const dir = path.join(__dirname, "..", "assets"), b = fs.readFileSync(path.join(dir, "casebook-board.js"), "utf8"), c = fs.readFileSync(path.join(dir, "casebook.css"), "utf8"); assert(!/own " \+ c\.own\.k/.test(b) && b.includes('"memo"') && c.includes(".cbd-card.memo{")); }
