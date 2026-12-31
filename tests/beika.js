/* Beika After Dark engine checks: words, maps, tests, foes, the plan, the campaign, saving, whole campaigns on every level, and the campaign in three times.
   node tests/beika.js [campaigns per team] */
"use strict";
const E = require("../assets/beika-engine.js"), assert = require("assert"), fs = require("fs"), path = require("path"), D = E.D;
const N = +process.argv[2] || 120, K = Object.keys(D.DET), IM = path.join(__dirname, "..", "Card_List", "small");
const two = (p, w) => assert(Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "string" && x), w);
const pic = (x, w) => assert(x.im ? fs.existsSync(path.join(IM, x.im + ".webp")) : x.e, w + " needs a picture");

/* words in both languages, pictures that exist, decks made of real cards */
for (const [k, c] of Object.entries(D.CARDS)) { two(c.n, k); two(c.d, k); pic(c, k); assert(["ally", "gear", "event", "skill", "weak"].includes(c.t), k); if (c.t === "event" || c.t === "weak") assert(c.go, k); if (c.t === "ally") assert(c.hp && c.nv, k); }
for (const [k, d] of Object.entries(D.DET)) { two(d.n, k); two(d.me, k); two(d.star.t, k); pic(d, k); const l = E.deckOf({ k, add: [] }); assert.strictEqual(l.length, 22, k); l.forEach(c => assert(D.CARDS[c], k + " " + c)); assert.strictEqual(D.CARDS[d.weak].t, "weak"); }
for (const [k, f] of Object.entries(D.FOE)) { two(f.n, k); pic(f, k); }
for (const [k, t] of Object.entries(D.TROUBLE)) { if (t.foe) assert(D.FOE[t.foe], k); else { two(t.n, k); two(t.d, k); assert(t.test ? t.fail : t.go, k); } }
for (const x of Object.values(D.TRAIN)) { two(x.n); two(x.d); }
assert.strictEqual(new Set(D.ENDS.map(e => e.id)).size, 8, "eight endings"); D.ENDS.forEach(e => { two(e.n, e.id); two(e.t, e.id); two(e.hint, e.id); assert(e.ic && ["best", "good", "mixed", "bad"].includes(e.mood), e.id); });
for (const S of D.CASES) {
  [S.n, S.sum, S.win, S.lose, ...S.pages].forEach(p => two(p, S.id)); const seen = new Set();
  for (const [k, l] of Object.entries(S.L)) { two(l.n, k); assert(l.art ? fs.existsSync(path.join(__dirname, "..", "assets", "clues", l.art + ".svg")) : l.e, k); assert(l.x < 3 && l.y < 2 && !seen.has(l.x + "," + l.y), k + " has its own spot"); seen.add(l.x + "," + l.y); l.to.forEach(t => assert(S.L[t].to.includes(k), k + " and " + t + " are neighbors both ways")); }
  S.acts.forEach((a, i) => { two(a.n); two(a.t); if (i < S.acts.length - 1) two(a.end); }); S.plan.forEach((p, i) => { two(p.n); assert(p.lose || p.end, S.id); assert.strictEqual(!!p.lose, i === S.plan.length - 1); });
  Object.keys(S.enc).forEach(k => assert(D.TROUBLE[k], k));
  /* the map holds enough clues for every goal */
  assert(Object.values(S.L).reduce((s, l) => s + l.c, 0) >= S.acts.reduce((s, a) => s + (a.need || 0) + (a.or ? a.or.need : 0), 0), S.id);
}

const fresh = (team, cs, lvl) => { const C = E.campaign(team, lvl || "normal", 4869); C.cs = cs || 0; const st = E.start(C, true); st.swap = 0; st.fx = []; return st; };
const force = (st, t) => { st.bag = [t]; };
/* opening hand: five cards, no weakness, and one swap */
let st = E.start(E.campaign(["conan"], "normal", 1)); assert.strictEqual(st.T[0].hand.length, 5); assert(st.T[0].hand.every(c => D.CARDS[c.c].t !== "weak"));
const us = st.T[0].hand.slice(0, 2).map(c => c.u); E.swap(st, 0, us); assert.strictEqual(st.T[0].hand.length, 5); assert(st.T[0].hand.every(c => !us.includes(c.u) && D.CARDS[c.c].t !== "weak")); assert.strictEqual(st.T[0].deck.length, 17);
/* searching: a test that costs an action; ❌ always fails; the odds shown are exact */
st = fresh(["heiji"]); force(st, "0"); assert.strictEqual(E.move(st, 0, "look"), ""); assert.strictEqual(st.ask.t, "test"); assert.strictEqual(st.T[0].left, 3, "nothing is paid yet"); assert.strictEqual(E.move(st, 0, "draw"), "wait");
E.answer(st, { back: 1 }); assert(!st.ask && st.T[0].left === 3, "you can think again"); E.move(st, 0, "look"); E.answer(st, {}); assert.strictEqual(st.T[0].clues, 1); assert.strictEqual(st.T[0].left, 2); assert.strictEqual(E.can(st, 0, "look"), "noclue");
st = fresh(["conan"]); force(st, "x"); E.move(st, 0, "look"); assert.strictEqual(E.odds(st, st.ask, []), 0); E.answer(st, {}); assert.strictEqual(st.T[0].clues, 0);
st = fresh(["heiji"]); st.bag = ["1", "0", "-1", "-2", "-3", "-4", "x", "x", "star", "-2"]; E.move(st, 0, "look"); assert.strictEqual(E.odds(st, st.ask, []), 60, "3 against 1");
/* added cards count and are used up; cards that don't fit stay */
st = fresh(["conan"]); st.T[0].hand = [{ u: "a", c: "truth" }, { u: "b", c: "ranhit" }]; st.L.mouri.clues = 3; force(st, "0"); E.move(st, 0, "look"); assert.strictEqual(E.total(st, st.ask, ["a", "b"]), 7);
E.answer(st, { us: ["a", "b"] }); assert.strictEqual(st.T[0].clues, 3, "one, one more from the card, one more from Conan"); assert.deepStrictEqual(st.T[0].hand.map(c => c.c), ["ranhit"]);
/* foes: they grab you, strike when you do something else, but not when you fight or slip away */
st = fresh(["heiji"]); force(st, "0"); let f = E.H.spawn(st, "muscle", "mouri"); assert.strictEqual(f.on, 0); let hp = st.T[0].hp; E.move(st, 0, "draw"); assert.strictEqual(st.T[0].hp, hp - 1);
hp = st.T[0].hp; E.move(st, 0, "fight", f.id); E.answer(st, {}); assert.strictEqual(st.T[0].hp, hp); assert.strictEqual(f.hp, 2); st.T[0].hand = []; force(st, "1"); E.move(st, 0, "evade", f.id); E.answer(st, {}); assert(f.tired && f.on === -1);
/* allies take the harm first */
st = fresh(["heiji"]); st.T[0].play = [{ u: "a", c: "kazuha", hp: 2, nv: 2 }]; hp = st.T[0].hp; E.H.hurt(st, 0, 3, 0); assert.strictEqual(st.T[0].hp, hp - 1); assert.strictEqual(st.T[0].play.length, 0);
/* one ally, two pieces of gear */
st = fresh(["akai"]); st.T[0].cash = 99; st.T[0].left = 9; st.T[0].hand = ["jodie", "camel", "rifle", "torch", "dossier"].map((c, i) => ({ u: "p" + i, c })); for (let i = 0; i < 5; i++) assert.strictEqual(E.move(st, 0, "play", "p" + i), ""); assert.deepStrictEqual(st.T[0].play.map(c => c.c), ["camel", "torch", "dossier"]);
/* Kid slips away for free once; Rei trades a card for an action; Haibara heals */
st = fresh(["kid"]); f = E.H.spawn(st, "lookout", "mouri"); force(st, "0"); E.move(st, 0, "evade", f.id); E.answer(st, {}); assert.strictEqual(st.T[0].left, 3); assert(f.tired);
st = fresh(["furuya"]); E.move(st, 0, "quick", st.T[0].hand[0].u); assert.strictEqual(st.T[0].left, 4); assert.strictEqual(st.T[0].hand.length, 4); assert.strictEqual(E.can(st, 0, "quick", st.T[0].hand[0].u), "used");
st = fresh(["haibara"]); assert.strictEqual(E.can(st, 0, "quick"), "well"); st.T[0].hp = 3; E.move(st, 0, "quick"); assert.strictEqual(st.T[0].hp, 4);
/* the goal, accusing, and the decision at the end of the first case */
st = fresh(["conan"]); st.T[0].clues = 3; assert.strictEqual(E.move(st, 0, "advance"), ""); assert.strictEqual(st.T[0].clues, 0); assert.strictEqual(st.act, 1); E.answer(st, {}); st.T[0].clues = 2; E.move(st, 0, "advance"); E.answer(st, {}); f = st.F.find(x => x.k === "culprit"); assert(f && f.at === "haido" && f.hp === 5);
st.T[0].at = "haido"; assert.strictEqual(E.can(st, 0, "accuse", f.id), "need"); st.T[0].clues = 2; E.move(st, 0, "accuse", f.id); assert.strictEqual(st.ask.t, "pick"); E.answer(st, { n: 1 }); assert(st.over.won); assert.strictEqual(st.picked, "talk");
/* the plan: a step, then the end; with two accomplices caught the ball is still won */
st = fresh(["akai"]); st.doom = 5; E.H.doom(st, 1); E.move(st, 0, "cash"); assert.strictEqual(st.plan, 1); assert(st.ask && st.ask.plan); E.answer(st, {}); st.doom = 7; E.move(st, 0, "cash"); assert(st.over && !st.over.won);
for (const n of [1, 2]) { st = fresh(["akai"], 1); st.act = 1; st.plan = 2; st.caught = ["korn", "chianti"].slice(0, n); assert.strictEqual(E.can(st, 0, "advance"), n > 1 ? "" : "mates"); st.doom = 5; E.move(st, 0, "cash"); assert.strictEqual(st.over.won, n > 1); }
/* a closed place opens with the story; the campaign remembers wounds, choices and who got away */
st = fresh(["akai"], 2); st.T[0].at = "maze"; assert.strictEqual(E.can(st, 0, "move", "wheel"), "shut"); st.T[0].clues = 3; E.move(st, 0, "advance"); E.answer(st, {}); assert.strictEqual(E.can(st, 0, "move", "wheel"), "");
let C = E.campaign(["conan", "kid"], "normal", 5); st = E.start(C); E.H.hurt(st, 0, 99, 0); E.H.hurt(st, 1, 0, 99); assert(st.over && !st.over.won); E.finish(C, st); E.finish(C, st); assert.strictEqual(C.res.length, 1); assert.strictEqual(C.cs, 1); assert.deepStrictEqual(C.team.map(m => [m.hp, m.nv]), [[-1, 0], [0, -1]]);
C.team[0].xp = 5; assert.strictEqual(E.buy(C, 0, "skate"), ""); assert.strictEqual(E.buy(C, 0, "skate"), "xp"); assert.strictEqual(E.buy(C, 0, "hp"), ""); st = E.start(C); assert.strictEqual(st.T[0].mhp, D.DET.conan.hp + 1); assert(st.T[0].deck.concat(st.T[0].hand).some(c => c.c === "skate"));
st.caught = ["korn"]; st.T.forEach((d, i) => E.H.hurt(st, i, 99, 0)); E.finish(C, st); assert.deepStrictEqual(C.marks.free, ["chianti", "vermouth"]); st = E.start(C); assert.strictEqual(st.enc.length, Object.values(D.CASES[2].enc).reduce((a, b) => a + b) + 2);

/* every ending, and the one that comes first when several fit */
const endOf = (one, caught, three, why, act, mark) => E.ending({ marks: mark ? { [mark]: 1 } : {}, res: [{ won: one }, { won: caught > 1, caught: ["chianti", "korn", "vermouth"].slice(0, caught) }, { won: three, why, act }] }).id;
assert.strictEqual(endOf(true, 3, true, "beat", 2, "police"), "truth"); assert.strictEqual(endOf(true, 3, true, "beat", 2, "talk"), "truth"); assert.strictEqual(endOf(false, 3, true, "beat", 2), "gin"); assert.strictEqual(endOf(true, 2, true, "beat", 2, "talk"), "gin");
assert.strictEqual(endOf(true, 3, true, "proof", 2, "talk"), "witness"); assert.strictEqual(endOf(true, 3, true, "proof", 2, "police"), "proof"); assert.strictEqual(endOf(true, 3, false, "time", 2, "talk"), "gone"); assert.strictEqual(endOf(false, 0, false, "out", 2), "gone");
assert.strictEqual(endOf(true, 2, false, "time", 1, "police"), "ring"); assert.strictEqual(endOf(true, 1, false, "out", 0, "police"), "fire"); assert.strictEqual(endOf(false, 1, false, "time", 1), "crows");
/* the last case tells the engine how it was won */
for (const w of ["beat", "proof"]) { const c = E.campaign(["akai"], "normal", 3); c.cs = 2; c.res = [{ won: true }, { won: true, caught: ["korn", "chianti"] }]; c.marks.talk = 1; const s = E.start(c); s.swap = 0; s.act = 2; const g = E.H.spawn(s, "gin", "gate"); if (w === "beat") { E.H.hit(s, 0, g, 99); } else { s.T[0].clues = 2; assert.strictEqual(E.move(s, 0, "advance"), ""); } assert(s.over.won); E.finish(c, s); assert.strictEqual(E.ending(c).id, w === "beat" ? "gin" : "witness"); }

/* a partner beside you may add one card, and only one; from another place none */
st = fresh(["conan", "heiji"]); force(st, "0"); st.T[0].hand = [{ u: "a", c: "truth" }]; st.T[1].hand = [{ u: "b", c: "insight" }, { u: "c", c: "torch" }, { u: "d", c: "spirit" }]; E.move(st, 0, "look"); assert.deepStrictEqual(E.pool(st, st.ask).map(x => x.c.u), ["a", "b", "c"]); assert.strictEqual(E.total(st, st.ask, ["a", "b", "c"]), 9, "5, 2 of your own and 2 from the partner");
E.answer(st, { us: ["a", "b", "c"] }); assert.deepStrictEqual([st.T[1].hand.length, st.T[1].pile.length, st.T[0].pile.length], [2, 1, 1]); st = fresh(["conan", "heiji"]); st.T[1].at = "teitan"; E.move(st, 0, "look"); assert(E.pool(st, st.ask).every(x => x.i === 0));
/* think again: once a case, for 2 calm, never when it would take the last of it or can't help; until then nothing of the failure happens */
st = fresh(["heiji"]); st.bag = ["x"]; E.move(st, 0, "look"); E.answer(st, {}); assert(!st.ask, "no offer without a chance");
st = fresh(["heiji"]); st.bag = Array(99).fill("mask").concat("0"); st.T[0].sk = 0; E.move(st, 0, "look"); st.ask.diff = 3; let left = st.T[0].nv; st.seed = 1; E.answer(st, {}); assert.strictEqual(st.ask.t, "again"); assert.strictEqual(st.T[0].nv, left, "the 🎭 waits"); assert(E.sane(E.campaign(["heiji"], "normal", 4869), JSON.parse(JSON.stringify(st))), "the open question can be saved");
{ const no = JSON.parse(JSON.stringify(st)); E.answer(no, {}); assert.strictEqual(no.T[0].nv, left - 1, "kept: now it counts"); assert(!no.ask && !no.T[0].grit); }
st.bag = ["0"]; E.answer(st, { yes: 1 }); assert.deepStrictEqual([st.T[0].nv, st.T[0].clues, st.T[0].grit, st.ask], [left - 2, 1, 1, null]);
st.bag = ["x", "0"]; for (let n = 0; n < 12; n++) { st.T[0].left = 3; st.L.mouri.clues = 3; E.move(st, 0, "look"); E.answer(st, {}); assert(!st.ask, "only once"); }
st = fresh(["heiji"]); st.T[0].nv = 2; st.bag = Array(99).fill("-9").concat("0"); st.seed = 1; E.move(st, 0, "look"); E.answer(st, {}); assert(!st.ask, "not with the last calm");
/* the nights: each one appears, three different ones in a campaign, and each does what it says */
{ const o = new Set(), a = new Set(); for (let s = 0; s < 60; s++) { const c = E.campaign(["akai"], "normal", s), l = [0, 1, 2].map(n => { c.cs = n; const z = E.start(c); a.add(z.aim); return z.omen; }); assert.strictEqual(new Set(l).size, 3); l.forEach(k => o.add(k)); } assert.strictEqual(o.size, Object.keys(D.OMEN).length); assert.strictEqual(a.size, Object.keys(D.AIM).length); }
for (const O of [...Object.values(D.OMEN), ...Object.values(D.AIM)]) { two(O.n, O.e); two(O.d, O.e); }
st = fresh(["akai"]); f = E.H.spawn(st, "muscle", "mouri"); const m1 = E.mystery(st, "kudo"), d1 = [E.test(st, 0, "fight", f.id).diff, E.test(st, 0, "evade", f.id).diff]; st.omen = "fog"; assert.deepStrictEqual([E.test(st, 0, "fight", f.id).diff, E.test(st, 0, "evade", f.id).diff], [d1[0] + 1, Math.max(0, d1[1] - 2)]); st.omen = "moon"; assert.strictEqual(E.mystery(st, "kudo"), m1 - 1); st.omen = "dark"; assert.strictEqual(E.mystery(st, "kudo"), m1 + 1); st.round = 3; assert.strictEqual(E.mystery(st, "kudo"), m1);
assert.deepStrictEqual(E.threat(st), { hp: D.FOE.muscle.dmg, nv: D.FOE.muscle.fear, plan: false }); f.tired = 1; assert.strictEqual(E.threat(st).hp, 0);
st = fresh(["akai"]); st.omen = "rain"; E.move(st, 0, "end"); assert(!st.ask && !st.F.length && st.round === 2, "a round without trouble"); for (const [won, want] of [[true, true], [false, false]]) { st = fresh(["akai"]); st.aim = "ahead"; st.omen = "press"; if (won) { st.act = 2; const g = E.H.spawn(st, "culprit", "mouri"); E.H.hit(st, 0, g, 99); E.answer(st, { n: 0 }); assert.strictEqual(st.over.xp, D.FOE.culprit.vp + 3); } else E.H.hurt(st, 0, 99, 0); assert.strictEqual(st.over.aim, want); }

/* a saved game goes on exactly the same way */
{ const a = E.start(E.campaign(["conan", "akai"], "normal", 77)); for (let i = 0; i < 25 && !a.over; i++) { if (a.ask) E.answer(a, E.reply(a)); else E.move(a, ...E.advice(a)); } const b = JSON.parse(JSON.stringify(a)); assert.deepStrictEqual(JSON.parse(JSON.stringify(E.autoplay(a))), JSON.parse(JSON.stringify(E.autoplay(b)))); }

/* whole campaigns: they always end, never break a rule, and the levels get harder */
const sane = st => { for (const d of st.T) assert(d.hp >= 0 && d.nv >= 0 && d.cash >= 0 && d.clues >= 0 && d.hp <= d.mhp && d.nv <= d.mnv && (d.out || d.hp * d.nv > 0), "numbers"); for (const d of st.T) { const all = d.hand.concat(d.deck, d.pile, d.play).map(c => c.u); assert.strictEqual(new Set(all).size, all.length, "no card is in two places"); } st.F.forEach(f => assert(f.hp > 0 && (f.on < 0 || (!st.T[f.on].out && st.T[f.on].at === f.at)), "a foe that holds you is with you")); };
const teams = K.map(k => [k]); K.forEach((a, i) => K.slice(i + 1).forEach(b => teams.push([a, b]))); const rate = {}, ends = {};
for (const lvl of ["easy", "normal", "hard"]) { const w = { 1: [0, 0, 0], 2: [0, 0, 0] }, c = { 1: 0, 2: 0 };
  for (const t of teams) for (let s = 0; s < N; s++) { C = E.campaign(t, lvl, s * 977 + 13); c[t.length]++;
    for (let n = 0; n < 3; n++) { st = E.start(C); const cards = st.T.map(d => d.hand.length + d.deck.length); let k = 0; while (!st.over) { assert(k++ < 3000, "a case always ends"); if (st.ask) E.answer(st, E.reply(st)); else assert.strictEqual(E.move(st, ...E.advice(st)), "", "the hint is a legal move"); if (s < 20) sane(st); }
      st.T.forEach((d, i) => assert.strictEqual(d.hand.length + d.deck.length + d.pile.length + d.play.length, cards[i], "no card is lost")); w[t.length][n] += st.over.won; E.finish(C, st); C.team.forEach((m, i) => ["kuroda", "solved", "ball", "vest", "nv", "hp"].forEach(x => E.buy(C, i, x))); } ends[E.ending(C).id] = (ends[E.ending(C).id] || 0) + 1; }
  rate[lvl] = [1, 2].map(n => w[n].map(x => Math.round(100 * x / c[n]))); console.log("  " + lvl + ": one detective " + rate[lvl][0].join("/") + "%, two " + rate[lvl][1].join("/") + "%"); }
for (let n = 0; n < 3; n++) { for (const t of [0, 1]) assert(rate.easy[t][n] > rate.normal[t][n] && rate.normal[t][n] > rate.hard[t][n], "harder levels are harder"); assert(rate.normal[1][n] > rate.normal[0][n], "two are better than one"); assert(rate.normal[0][n] > 35 && rate.normal[1][n] < 98 && rate.hard[0][n] > 12, "fair"); }
console.log("  endings: " + D.ENDS.map(e => e.id + " " + (ends[e.id] || 0)).join(", ")); if (N > 50) for (const e of D.ENDS) assert(ends[e.id], "the ending can be reached in play: " + e.id);
/* ---------- One Case, Three Times ---------- */
const TE = require("../assets/beika-time.js"), TM = D.TIME, CH = TM.CHAPTERS.length;
assert.strictEqual(CH, 6); assert.strictEqual(TM.CASES.length, 18); assert.strictEqual(TM.SUSPECTS.length, 12);
[...TM.ERAS.flatMap(e => [e.n, e.when]), ...TM.SUSPECTS.flatMap(s => [s.n, s.job]), ...TM.TRAITS.flatMap(x => [x.n, ...x.v]), ...TM.CHAPTERS.flatMap(c => [c.n, c.sum, ...c.pages]), ...TM.ENDS.flatMap(e => [e.n, e.t, e.hint])].forEach(p => two(p, JSON.stringify(p)));
assert.strictEqual(new Set(TM.SUSPECTS.map(s => s.t.join())).size, 12, "every suspect is unique"); assert.strictEqual(new Set(TM.SUSPECTS.map(s => s.t.slice(0, 3).join())).size, 6);
TM.SUSPECTS.forEach(s => assert.strictEqual(TM.SUSPECTS.filter(o => o.t.slice(0, 3).join() === s.t.slice(0, 3).join()).length, 2, "the first chapter always leaves two"));
for (const k of ["shadow", "drone", "robot", "courier", "abductor", "masked", "sentry", "impostor", "warden"]) { two(D.FOE[k].n, k); pic(D.FOE[k], k); }
TM.CASES.forEach((S, i) => {
  const seen = new Set(), w = S.id; [S.win, S.lose, ...S.acts.flatMap(a => [a.n, a.t]), ...S.plan.map(p => p.n)].forEach(p => two(p, w)); S.acts.slice(0, -1).forEach(a => two(a.end, w)); S.plan.forEach((p, n) => { assert.strictEqual(!!p.lose, n === S.plan.length - 1); if (!p.lose) two(p.end, w); });
  for (const [k, l] of Object.entries(S.L)) { two(l.n, w + k); assert(l.m > 0 && l.c > 0, w + k); assert(l.art ? fs.existsSync(path.join(__dirname, "..", "assets", "clues", l.art + ".svg")) : l.e, k); seen.add(l.x + "," + l.y); l.to.forEach(t => assert(S.L[t].to.includes(k), w + " " + k + "-" + t)); if (l.go) { two(l.go.n); two(l.go.d); } }
  assert.strictEqual(seen.size, 6, w); Object.keys(S.enc).forEach(k => assert(D.TROUBLE[k], k)); S.acts.forEach(a => { if (a.at) assert(S.L[a.at], w); if (a.beat) assert(D.FOE[a.beat].acc, w); });
  /* a closed place of the present is always opened by a step of the past */
  if (S.era === 1) Object.keys(S.L).filter(k => S.L[k].shut).forEach(k => assert(TM.CASES[i - 1].acts.some(a => a.opens === k), w + " " + k)); else assert(Object.values(S.L).every(l => !l.shut), w);
  assert(Object.values(S.L).reduce((s, l) => s + l.c, 0) >= S.acts.reduce((s, a) => s + (a.need || 0) + (a.beat ? 1 : 0), 0) - S.acts.reduce((s, a) => Math.max(s, a.msg || 0), 0) / 2, w + " has enough clues");
});
const T3 = [["akai", "furuya"], ["conan", "heiji"], ["haibara", "kid"]], newX = ch => { const X = TE.campaign(T3, "normal", 11); X.ch = ch || 0; TE.begin(X); X.w.st.forEach(s => { s.swap = 0; }); return X; };
/* the radio: a clue goes back, the present counts a message, the paradox grows and cracks at three */
let X = newX(), [pa, no, fu] = X.w.st; assert.strictEqual(TE.can(X, 2, 0, "send"), "need"); assert.strictEqual(TE.can(X, 0, 0, "send"), "none"); fu.T[0].clues = 3; assert.strictEqual(TE.move(X, 2, 0, "send"), ""); assert.strictEqual(no.msgs, 1); assert.strictEqual(E.clues(no), 1); assert.strictEqual(fu.T[0].left, 2); assert.strictEqual(X.w.px, 1); assert.strictEqual(pa.px, 1);
TE.move(X, 2, 0, "send"); const calm = no.T[0].nv; TE.move(X, 2, 0, "send"); assert.strictEqual(X.w.px, 0); assert.strictEqual(no.T[0].nv, calm - 1); X.w.st.forEach(s => assert(s.F.some(f => f.k === "shadow"), "a shadow in every time"));
/* a capsule: one card, once a round, only from the past */
X = newX(); [pa, no, fu] = X.w.st; let cd = pa.T[0].hand[0]; const h1 = no.T[1].hand.length; assert.strictEqual(TE.can(X, 1, 0, "capsule", no.T[0].hand[0].u), "none"); assert.strictEqual(TE.move(X, 0, 0, "capsule", cd.u, "1:1"), ""); assert.strictEqual(no.T[1].hand.length, h1 + 1); assert.strictEqual(no.T[1].hand[h1].c, cd.c); assert.strictEqual(pa.T[0].hand.length, 4); assert.strictEqual(TE.can(X, 0, 0, "capsule", pa.T[0].hand[0].u, "2:0"), "used");
/* ripples: a place searched in the past, a foe beaten in the past, a goal in the present, a door left open */
X = newX(1); [pa, no, fu] = X.w.st; const m0 = [E.mystery(no, "bridge"), E.mystery(fu, "bridge")]; pa.L.bridge.clues = 0; fu.doom = 2; E.H.hit(pa, 0, E.H.spawn(pa, "lookout", "bridge"), 9); TE.sync(X); assert.deepStrictEqual([E.mystery(no, "bridge"), E.mystery(fu, "bridge")], m0.map(n => n - 1)); assert.strictEqual(fu.doom, 1);
no.T[0].at = "pier"; assert.strictEqual(E.can(no, 0, "move", "vault"), "shut"); pa.T[0].clues = 6; TE.move(X, 0, 0, "advance"); assert.strictEqual(E.can(no, 0, "move", "vault"), "");
/* nobody waits for a time that is over: a lost past opens the door at a price, a lost future ends the waiting for messages */
X = newX(1); [pa, no, fu] = X.w.st; pa.T.forEach((d, i) => E.H.hurt(pa, i, 99, 0)); TE.sync(X); assert(no.L.vault.open && no.doom === 2 && X.w.px === 2); fu.T.forEach((d, i) => E.H.hurt(fu, i, 99, 0)); TE.sync(X); assert(no.msgs > 9);
/* no time runs more than one round ahead */
X = newX(); assert.strictEqual(TE.move(X, 0, 0, "end"), ""); while (X.w.st[0].ask) TE.answer(X, 0, E.reply(X.w.st[0])); assert.strictEqual(TE.can(X, 0, 0, "end"), "ahead"); assert.strictEqual(TE.can(X, 1, 0, "end"), "");
/* endings, and the one try */
const eo = (right, r) => { const Z = TE.campaign(T3, "normal", 1); Z.ch = CH; for (let i = 0; i < CH; i++) Z.res.push({ won: r }); TE.name(Z, right ? Z.who : (Z.who + 1) % 12); assert.strictEqual(TE.name(Z, 0), "none"); return TE.ending(Z).id; };
assert.deepStrictEqual([eo(1, [true, true, true]), eo(1, [true, false, true]), eo(1, [false, true, true]), eo(1, [false, true, false]), eo(0, [true, true, false]), eo(0, [false, true, false])], ["eternal", "saved", "stars", "late", "wrong", "broken"]);
/* the culprit is fair: every suspect can be it, the traces always fit them, and all traces together leave nobody else */
const whos = new Set(); for (let s = 0; s < 600; s++) { const Z = TE.campaign(T3, "normal", s * 7919); whos.add(Z.who); assert(!Z.clear.includes(Z.who) && new Set(Z.clear).size === 6); Z.clear.forEach(c => assert.notStrictEqual(TM.SUSPECTS[c].t.slice(0, 3).join(), TM.SUSPECTS[Z.who].t.slice(0, 3).join(), "an alibi never gives the twin away")); } assert.strictEqual(whos.size, 12);
/* whole campaigns, two sizes, three levels; a saved chapter goes on the same way */
const tr = {}; for (const lvl of ["easy", "normal", "hard"]) for (const [size, t] of [[6, T3], [3, [["furuya"], ["heiji"], ["haibara"]]]]) { let won = 0, all = 0; for (let s = 0; s < Math.max(8, N / 4); s++) { X = TE.campaign(t, lvl, s * 977 + 5);
  for (let c = 0; c < CH; c++) { TE.begin(X); if (s === 1 && c === 2) { const Y = JSON.parse(JSON.stringify(X)); TE.autoplay(Y); TE.autoplay(X); assert.deepStrictEqual(Y.w.st.map(q => q.over), X.w.st.map(q => q.over)); } else TE.autoplay(X); X.w.st.forEach(sane); assert(TE.finish(X)); won += X.res[c].won.filter(Boolean).length; all += 3; assert(TE.fits(X, X.who), "the culprit fits every trace"); X.eras.forEach(z => z.team.forEach((m, i) => ["kuroda", "solved", "ball", "vest", "nv", "hp"].forEach(k => E.buy(z, i, k)))); }
  if (X.res.slice(0, 5).every(r => r.won.every(Boolean))) assert.strictEqual(TM.SUSPECTS.filter((z, k) => TE.fits(X, k)).length, 1, "every trace found: only one is left"); assert.strictEqual(TE.name(X, TE.guess(X)), ""); assert(TE.ending(X)); }
  tr[lvl + size] = Math.round(100 * won / all); }
console.log("  three times, groups that win: " + JSON.stringify(tr)); assert(tr.easy6 >= tr.normal6 && tr.normal6 > tr.hard6 && tr.easy3 > tr.hard3 && tr.hard3 > 40);
/* beating the culprit decides the case: the card that Conan's 💡 would draw can't take the victory away again */
{
  const C = E.campaign(["conan"], "normal", 5), st = E.start(C), d = st.T[0]; st.swap = 0; st.act = 2; st.F = []; const f = E.H.spawn(st, "culprit", d.at); f.hp = 1; st.bag = ["star"]; d.hp = 1; d.deck.push({ u: "w", c: "wears" });
  assert.strictEqual(E.move(st, 0, "fight", f.id), ""); st.ask.diff = 0; E.answer(st, {}); assert(!d.out && st.ask && st.ask.t === "pick", "only the decision is left"); E.answer(st, { n: 0 }); assert(st.over.won);
}
/* ---------- Murder in a Dream ---------- */
const DE = require("../assets/beika-dream.js"), DM = D.DREAM, NN = DM.CASES.length;
{
  const deep = (o, w) => { if (Array.isArray(o) && o.length === 2 && o.every(x => typeof x === "string")) two(o, w); else if (o && typeof o === "object") Object.entries(o).forEach(([k, v]) => { if (!["to", "beds"].includes(k)) deep(v, w + "." + k); }); };
  const words = o => { let n = 0; (function go(x) { if (typeof x === "string") { n++; assert(!/undefined|  /.test(x), x); } else if (x && typeof x === "object") Object.values(x).forEach(go); })(o); return n; };
  assert.strictEqual(NN, 10); assert.strictEqual(DM.ENDS.length, 8); assert.strictEqual(new Set(DM.ENDS.map(e => e.id).concat(D.ENDS.map(e => e.id), TM.ENDS.map(e => e.id))).size, 22, "every ending of the three campaigns has a name of its own"); deep(DM.ENDS, "ends"); deep(DM.SUSPECTS, "suspects"); deep(DM.LAW, "law"); deep(DM.AIM, "aim"); deep(DM.MARKS, "marks"); assert(words(DM.CASES) > 900);
  DM.CARDS.forEach(k => { const c = D.CARDS[k]; two(c.n, k); two(c.d, k); pic(c, k); assert(c.xp && c.dream, k); if (c.t === "event") assert(c.go, k); });
  K.forEach(k => { two(D.FOE["nm_" + k].n, k); pic(D.FOE["nm_" + k], k); });
  DM.CASES.forEach((S, i) => {
    const w = S.id; deep(S, w); [S.n, S.sum, S.win, S.lose, S.who, ...S.pages, ...S.acts.flatMap(a => [a.n, a.t]), ...S.plan.map(p => p.n)].forEach(p => two(p, w)); S.acts.slice(0, -1).forEach(a => two(a.end, w)); S.plan.forEach((p, n) => { assert.strictEqual(!!p.lose, n === S.plan.length - 1, w); if (!p.lose) two(p.end, w); });
    const ks = Object.keys(S.L); assert.strictEqual(new Set(ks.map(k => S.L[k].x + "," + S.L[k].y)).size, 6, w);
    ks.forEach(k => { const l = S.L[k]; two(l.n, w); assert(l.art ? fs.existsSync(path.join(__dirname, "..", "assets", "clues", l.art + ".svg")) : l.e, k); assert.strictEqual(!!l.dream, l.y === 0); const other = ks.find(x => E.under({ cs: 200 + i }, k, x)); if (l.dream) assert(l.to.includes(other), "you can always wake up"); else assert.strictEqual(l.to.includes(other), !!l.bed, "you only fall asleep in a bed"); l.to.filter(x => x !== other).forEach(x => assert(S.L[x].to.includes(k) && !!S.L[x].dream === !!l.dream)); if (l.shut) assert(S.acts.some(a => (a.open || []).includes(k)), w + " " + k + " opens"); });
    assert(!S.L[S.start].dream && S.L[S.sleeper].dream, w); [...Object.keys(S.enc), ...Object.keys(S.enc2)].forEach(k => assert(D.TROUBLE[k], k)); assert(S.acts.some(a => a.wake || a.beat), w);
    assert(ks.reduce((s, k) => s + S.L[k].c, 0) >= S.acts.reduce((s, a) => s + (a.need || 0) + (a.beat || a.beaten ? 2 : 0), 0), w + " has enough clues"); S.acts.forEach(a => { const f = a.beat || a.beaten; if (f) assert(D.FOE[f].acc, f); });
    if (i < NN - 1) { const Q = S.file; assert.strictEqual(Q.facts.length, 3, w); assert.strictEqual(Q.o.length, 4, w); assert(Q.o.every((o, k) => (k === Q.ok) === !o.no), w + ": every wrong explanation has a fact against it"); assert(Q.out.length && !Q.out.includes(DM.WHO), w); } else assert(!S.file);
  });
  /* the leads leave exactly one person, and nobody hangs on a single file except the one who came from abroad */
  const cut = {}; DM.CASES.forEach(S => S.file && S.file.out.forEach(x => { cut[x] = (cut[x] || 0) + 1; })); assert.strictEqual(Object.keys(cut).length, DM.SUSPECTS.length - 1); assert(Object.values(cut).every(n => n > 1), "two leads speak for everyone who is innocent"); assert.strictEqual(new Set(DM.CASES.slice(0, 9).map(S => S.file.ok)).size, 4, "the right answer has no fixed place");
}
const night = (team, n, lvl) => { const c = DE.campaign(team, lvl || "normal", 4869); c.cs = 200 + (n || 0); for (let i = 0; i < (n || 0); i++) c.res.push({ won: true, caught: [], round: 5, xp: 2, act: 1 }); const s = E.start(c, true); s.swap = 0; s.fx = []; return s; };
/* asleep and awake: a bed is needed one way only; foes stay behind; courage may fight in a dream; what you own does not carry you across */
st = night(["haibara"]); assert.strictEqual(E.can(st, 0, "move", "d1"), "far"); f = E.H.spawn(st, "prowler", "w0"); assert.strictEqual(f.on, 0); assert.strictEqual(E.test(st, 0, "fight", f.id).sk, "arm"); assert.strictEqual(E.move(st, 0, "move", "d0"), ""); assert(st.T[0].at === "d0" && f.on === -1 && f.at === "w0"); assert(st.fx.some(x => x.t === "sleep"));
f = E.H.spawn(st, "shade", "d0"); assert.strictEqual(E.test(st, 0, "fight", f.id).sk, "will"); assert.strictEqual(E.test(st, 0, "fight", f.id).base, D.DET.haibara.sk.will); st.T[0].play = [{ u: "g", c: "glider" }, { u: "k", c: "alarm" }]; st.L.w0.seen = 1; assert.strictEqual(E.can(st, 0, "use", "g", "w0"), "far"); assert.strictEqual(E.can(st, 0, "use", "k", "w0"), ""); assert.strictEqual(E.can(st, 0, "use", "k", "d1"), "far");
st.T[0].deep = 2; E.move(st, 0, "use", "k", "w0"); assert(st.T[0].at === "w0" && st.T[0].deep === 0 && f.at === "d0", "waking up brings you back to the surface"); assert.strictEqual(E.path(st, "d0", "w1", true), null); assert(E.path(st, "d0", "w1"));
/* a shot does not leave a dream */
st = night(["akai"]); f = E.H.spawn(st, "prowler", "w0"); f.on = -1; st.T[0].at = "d0"; assert.strictEqual(E.targets(st, 0, "far").length, 0);
/* too deep: the third round in a dream wakes your own nightmare; dream troubles in a dream, others outside */
st = night(["conan"]); st.T[0].at = "d0"; for (let i = 0; i < 3; i++) { st.enc2 = ["melted"]; st.doom = 0; st.F = []; E.move(st, 0, "end"); if (i < 2) assert.strictEqual(st.T[0].deep, i + 1); while (st.ask) E.answer(st, {}); } assert(st.F.some(x => x.k === "nm_conan") && st.T[0].deep === 0 && st.woken === 1); assert(st.encPile2.concat(st.enc2).includes("melted"));
st = night(["conan"]); st.enc = ["sand"]; st.enc2 = ["melted"]; E.move(st, 0, "end"); assert.strictEqual(st.ask.enc, "sand");
/* calling the sleeper: only beside them, only when the story asks for it, two steps when you are sure */
st = night(["heiji", "conan"]); st.T[1].at = "d1"; assert.strictEqual(E.can(st, 1, "call"), "nobody"); st.act = 1; assert.strictEqual(E.can(st, 0, "call"), "nobody"); assert.strictEqual(E.can(st, 1, "call"), ""); assert.strictEqual(E.can(st, 0, "advance"), "asleep"); force(st, "0"); E.move(st, 1, "call"); assert.strictEqual(st.ask.sk, "wit"); E.answer(st, {}); assert.strictEqual(st.sl.n, 1); st.T[1].deep = 0; st.ask = null; E.move(st, 1, "call"); st.ask.base = 6; E.answer(st, {}); assert.strictEqual(st.sl.n, 3); assert.strictEqual(E.can(st, 1, "call"), "awake"); assert.strictEqual(E.move(st, 0, "advance"), ""); assert(st.over.won);
/* a foe that has to go before the story continues */
st = night(["heiji"], 7); st.act = 1; f = E.H.spawn(st, "maestro", "w0"); assert.strictEqual(E.goal(st), "beat"); E.H.hit(st, 0, f, 99); assert(!st.over); assert.strictEqual(E.goal(st), "");
/* the laws of the dreams do what they say */
st = night(["conan"]); f = E.H.spawn(st, "shade", "d0"); st.T[0].at = "d0"; { const t0 = E.test(st, 0, "fight", f.id), r0 = E.test(st, 0, "evade", f.id).diff, m = E.mystery(st, "d0"), mw = E.mystery(st, "w0"); st.omen = "light"; assert.strictEqual(E.test(st, 0, "fight", f.id).diff, t0.diff + 1); st.omen = "mud"; assert.strictEqual(E.test(st, 0, "evade", f.id).diff, r0 + 1); st.omen = "lucid"; assert.strictEqual(E.test(st, 0, "fight", f.id).base, t0.base + 1); st.omen = "tide"; assert.deepStrictEqual([E.mystery(st, "d0"), E.mystery(st, "w0")], [m - 1, mw]); }
for (const [law, to, left] of [["bell", "w0", 3], ["lucid", "w0", 2], ["light", "d1", 3], ["light", "w0", 2]]) { st = night(["conan"]); st.T[0].at = "d0"; st.T[0].free = 1; st.omen = law; E.move(st, 0, "move", to); assert.strictEqual(st.T[0].left, left, law + " " + to); }
{ const seen = new Set(), aims = new Set(); for (let s = 0; s < 60; s++) { const c = DE.campaign(["akai"], "normal", s); for (let n = 0; n < NN; n++) { c.cs = 200 + n; const z = E.start(c); seen.add(z.omen); aims.add(z.aim); assert(z.sink >= 2 && DM.LAW[z.omen] && E.aimOf(z.aim)); } } assert.strictEqual(seen.size, 6); assert.strictEqual(aims.size, 4); }
/* what you decided, whom you saved and whom you lost comes back */
{ const c = DE.campaign(["conan"], "normal", 5), at = (m, n, won) => { c.marks = m; c.cs = 200 + n; c.res = Array.from({ length: n }, (x, i) => ({ won: i < won, caught: [] })); return E.start(c, true); }, base = at({}, 3, 3); assert.strictEqual(at({ warn: 1 }, 3, 3).T[0].cash, base.T[0].cash + 2); assert.strictEqual(at({ quiet: 1 }, 3, 3).T[0].clues, 1); assert.strictEqual(at({ list: 1 }, 5, 5).T[0].hand.length, 6); assert.strictEqual(at({ hina: 1 }, 5, 5).T[0].mnv, base.T[0].mnv + 1); assert.strictEqual(at({ lamp: 1 }, 7, 7).sink, 4); assert.strictEqual(at({ bare: 1 }, 7, 7).bag.filter(t => t === "star").length, 2);
  const good = at({}, 9, 9), bad = at({}, 9, 5); assert(good.bag.length === bad.bag.length + 2 && !good.enc2.includes("candle")); assert.strictEqual(bad.enc2.filter(k => k === "candle").length, 4); }
/* case files: one try a night, a wrong one waits, the first try pays */
{ const c = DE.campaign(["conan", "kid"], "normal", 5), end = () => { const s = E.start(c); s.T.forEach((d, i) => E.H.hurt(s, i, 99, 0)); E.finish(c, s); const n = c.res.length; E.finish(c, s); assert.strictEqual(c.res.length, n, "a night counts once"); }; assert.strictEqual(DE.explain(c, 0, 1), "none"); end(); assert.strictEqual(DE.fileState(c, 0), "open"); const x0 = c.team[0].xp; assert.strictEqual(DE.explain(c, 0, 0), "no"); assert.strictEqual(DE.fileState(c, 0), "wait"); assert.strictEqual(DE.explain(c, 0, 1), "none"); end(); assert.strictEqual(DE.explain(c, 0, 1), "ok"); assert.strictEqual(c.team[0].xp, x0, "only the first try pays"); assert.strictEqual(DE.explain(c, 1, DM.CASES[1].file.ok), "ok"); assert.strictEqual(c.team[0].xp, x0 + 1); assert.deepStrictEqual(DE.solved(c), [0, 1]); assert(DE.fits(c).includes(DM.WHO)); assert(DE.sane(JSON.parse(JSON.stringify(c)))); assert.strictEqual(DE.name(c, 5), "none", "nobody is accused before the last night");
  DE.cross(c, 3); assert.deepStrictEqual(c.off, [3]); DE.cross(c, 3); assert.deepStrictEqual(c.off, []); }
/* endings */
{ const eo = (right, last, saved, files, mercy) => { const c = DE.campaign(["conan"], "normal", 1); c.cs = 210; const l = Array.from({ length: 10 }, (x, i) => ({ won: i === 9 ? !!last : i < saved - (last ? 1 : 0), caught: [] })); c.res = l; for (let i = 0; i < files; i++) c.files[i] = { ok: 1, at: 200, k: DM.CASES[i].file.ok }; if (mercy) c.marks.mercy = 1; assert.strictEqual(DE.name(c, right ? DM.WHO : 0), ""); assert.strictEqual(DE.name(c, 1), "none", "one try"); return DE.ending(c).id; };
  assert.deepStrictEqual([eo(1, 1, 10, 9, 1), eo(1, 1, 9, 9), eo(1, 1, 5, 9, 1), eo(1, 1, 8, 9, 1), eo(1, 1, 9, 8), eo(1, 0, 9, 9), eo(0, 1, 9, 9), eo(0, 0, 6, 3), eo(0, 0, 1, 0)], ["dawn", "awake", "candles", "lullaby", "awake", "window", "innocent", "asleep", "again"]);
  DM.ENDS.forEach(e => { if (["innocent", "asleep", "again"].includes(e.id)) assert(!DM.SUSPECTS.some(x => JSON.stringify(e).includes(x.n[0].split(" ").pop())), "a wrong name does not give the right one away"); }); }
/* flaws found once: who waits in the corridor on the last night; numbers and names of people who may be dead by then; leads that were only true after a defeat */
{ const c = DE.campaign(["conan"], "normal", 1), S = DM.CASES[9], say = n => { c.res = Array.from({ length: 9 }, (x, i) => ({ won: i < n, caught: [] })); const t = DE.page(c, S, 1); two(t, "corridor"); assert(!t.join().includes("{")); return t[0]; }; assert(/Everyone you have saved/.test(say(4)) && /only one/.test(say(1)) && /empty/.test(say(0))); DM.CASES.forEach((Z, i) => Z.pages.forEach((p, n) => assert.strictEqual(p.join().includes("{out}"), i === 9 && n === 1)));
  const sleepers = DM.CASES.map(z => z.who[0]), after = JSON.stringify([DM.ENDS, S.acts, S.win, S.lose]); ["Kanae", "Nonomura", "Kanzaki", "Yuriko", "Shiina", "Chiyo", "Nagisa", "Kogoro"].forEach(x => { assert(sleepers.includes(x)); assert(!after.includes(x), x + " may be dead by then"); }); assert(!/Nine people|let go of the rope/.test(JSON.stringify(DM.CASES) + after)); }
/* flaw found once: ten lost nights left a detective with 2 health and no way back. The short campaign keeps its own rule */
{ const c = DE.campaign(["conan"], "normal", 9); while (c.cs < 209) { const z = E.start(c); E.H.hurt(z, 0, c.cs % 2 ? 99 : 0, c.cs % 2 ? 0 : 99); E.finish(c, z); } assert.deepStrictEqual([c.team[0].hp, c.team[0].nv], [-2, -2]); const z = E.start(c, true); assert.strictEqual(z.T[0].mhp, D.DET.conan.hp - 2); c.team[0].hp = 2; E.H.hurt(z, 0, 99, 0); E.finish(c, z); assert.strictEqual(c.team[0].hp, 1); }
/* random legal play, not the careful player: nothing breaks, whatever has been decided before */
{ let sd = 77; const R = () => (sd = (sd * 48271) % 2147483647) / 2147483647; for (let r = 0; r < 300; r++) { const c = DE.campaign(r % 2 ? [K[r % 6]] : [K[r % 6], K[(r + 1 + r % 5) % 6]], "normal", r * 7919), n = r % 10; c.cs = 200 + n; for (let i = 0; i < n; i++) c.res.push({ won: R() < .6, caught: [] }); Object.keys(DM.MARKS).forEach(m => { if (R() < .3) c.marks[m] = 1; }); c.team.forEach(m => m.add.push(...DM.CARDS)); const z = E.start(c); let g = 0; while (!z.over) { assert(g++ < 4000, "ends"); if (z.ask) { E.answer(z, z.ask.t === "again" ? { yes: R() < .5 } : z.ask.t === "pick" ? { n: 0 } : {}); continue; } const l = [[0, "end"]]; z.T.forEach((d, i) => { if (d.out) return; ["advance", "look", "draw", "cash", "place", "call"].forEach(a => { if (!E.can(z, i, a)) l.push([i, a]); }); Object.keys(z.L).forEach(k => { if (!E.can(z, i, "move", k)) l.push([i, "move", k]); d.play.forEach(p => { if ((D.CARDS[p.c].use || {}).a === "move" && !E.can(z, i, "use", p.u, k)) l.push([i, "use", p.u, k]); }); }); z.F.forEach(q => ["fight", "evade", "accuse"].forEach(a => { if (!E.can(z, i, a, q.id)) l.push([i, a, q.id]); })); d.hand.forEach(h => { if (!E.can(z, i, "play", h.u)) l.push([i, "play", h.u]); }); }); assert.strictEqual(E.move(z, ...l[Math.floor(R() * l.length)]), ""); sane(z); z.T.forEach(d => assert(d.deep >= 0 && (E.dream(z, d.at) || !d.deep), "awake is awake")); } } }
/* the page itself never tells who it was before the end */
DM.CASES.forEach(S => assert(!JSON.stringify([S.pages, S.win, S.lose, S.acts, S.file, S.sum]).includes("Tachibana")));
/* whole campaigns of ten nights */
{ const w = {}; for (const lvl of ["easy", "normal", "hard"]) for (const size of [1, 2]) { let won = 0, all = 0; for (const t of teams.filter(t => t.length === size)) for (let s = 0; s < Math.max(2, N / 40); s++) { const c = DE.campaign(t, lvl, s * 977 + 5); for (let n = 0; n < NN; n++) { const z = E.start(c), cards = z.T.map(d => d.hand.length + d.deck.length); assert(E.sane(JSON.parse(JSON.stringify(c)), JSON.parse(JSON.stringify(z)))); if (s === 1 && n === 4) assert.deepStrictEqual(E.autoplay(JSON.parse(JSON.stringify(z))).over, E.autoplay(JSON.parse(JSON.stringify(z))).over); E.autoplay(z); sane(z); assert(z.over, "a night always ends"); z.T.forEach((d, i) => assert.strictEqual(d.hand.length + d.deck.length + d.pile.length + d.play.length, cards[i])); won += z.over.won; all++; E.finish(c, z); if (n < NN - 1) DE.explain(c, n, DM.CASES[n].file.ok); c.team.forEach((m, i) => ["lantern", "kuroda", "solved", "catcher", "kick", "alarm", "ball", "vest", "nv", "hp"].forEach(k => E.buy(c, i, k))); assert(DE.sane(JSON.parse(JSON.stringify(c)))); } assert.deepStrictEqual(DE.fits(c), [DM.WHO], "all files explained: only one is left"); DE.name(c, DM.WHO); assert(DE.ending(c)); } w[lvl + size] = Math.round(100 * won / all); }
  console.log("  ten nights, sleepers saved: " + JSON.stringify(w)); assert(w.easy1 > w.normal1 && w.normal1 > w.hard1 && w.easy2 >= w.normal2 && w.normal2 > w.hard2 && w.hard1 > 40 && w.normal2 < 99); }
/* damaged saves of this campaign */
{ const J = x => JSON.parse(JSON.stringify(x)), c0 = DE.campaign(["conan", "kid"], "normal", 12); const s0 = E.start(c0); for (let i = 0; i < 30 && !s0.over; i++) { if (s0.ask) E.answer(s0, E.reply(s0)); else E.move(s0, ...E.advice(s0)); } const V = [null, -1, 99, 1.5, "x", [], {}, [null], true]; let kept = 0;
  for (const o of [["game", s0], ["det", s0.T[0]], ["sleeper", s0.sl]]) for (const k of Object.keys(o[1])) for (const v of V) { const g = J(s0), t = o[0] === "game" ? g : o[0] === "det" ? g.T[0] : g.sl; t[k] = v; if (E.sane(J(c0), g)) { kept++; assert.doesNotThrow(() => E.autoplay(g), o[0] + "." + k + " " + JSON.stringify(v)); } }
  for (const k of Object.keys(c0)) for (const v of V) { const c = J(c0); c[k] = v; assert.doesNotThrow(() => { if (DE.sane(c) && !DE.over(c)) E.autoplay(E.start(c)); }, k + JSON.stringify(v)); } console.log("  damaged saves of the dream: " + kept + " harmless ones kept"); }
/* ---------- one variant with three campaigns ---------- */
{
  const fs = require("fs"), read = f => fs.readFileSync(require("path").join(__dirname, "..", f), "utf8"), V = read("variants.html"), J = read("assets/beika.js");
  const tabs = [...V.matchAll(/class="vr-tab"[^>]*data-v="(\w+)"/g)].map(m => m[1]), panels = [...V.matchAll(/<section class="vr-panel vr-(\w+)" id="(\w+)"/g)].map(m => m[2]);
  assert.deepStrictEqual(tabs, panels, "every tab has its panel, in the same order");
  assert.deepStrictEqual(tabs, ["multiverse", "cluedo", "royale", "beika", "casebook", "cyber"]);
  assert(V.includes('href="beika.html"') && !/beika\.html#/.test(V.slice(V.indexOf("<main"))), "one button leads to both campaigns");
  assert(read("assets/variants.js").includes('if (id === "time") id = "beika"'), "old links to the second campaign still lead somewhere");
  /* flaw found once: a full hand was cropped, and the cards that help lay out of sight */ assert(/\.bk-hand \.bk-c\+\.bk-c\{margin-left:clamp\(/.test(read("assets/beika-table.css")) && J.includes('setProperty("--n"'), "a full hand overlaps");
  /* adding a card to a test does not go through the map */ assert(read("beika.html").includes('id="bkTest"') && !/testHtml\(S\);\n\}/.test(J) && J.includes("put(tb, ts)"), "a test has a layer of its own");
  /* flaws found once: the table behind a window, the wrong page after a change of language, a hidden table that kept its pictures, an ending that was not counted */
  assert(/t\.inert = !!h/.test(J), "the table cannot be reached behind a story page"); assert(/again\(\)/.test(J) && (J.match(/AGAIN = /g) || []).length >= 5, "every page can be drawn again in the other language");
  assert(/onLeave: function \(\) \{ clearTable\(\);/.test(J) && J.includes("if (sit !== SIT) return;"), "leaving empties the table and stops what still runs");
  assert.strictEqual((J.match(/foundEnd\(fin\.id\); camps\(\);/g) || []).length, 2, "the menu counts an ending as well");
  const P = V.slice(V.indexOf('id="beika"'), V.indexOf("</section>", V.indexOf('id="beika"'))), css = read("assets/variants.css");
  assert(!P.includes("--n:") && !/\.mo \.vs-(city|clock) [a-z.]/.test(css) && !/\.vs-rain\{[^}]*mask/.test(css), "nothing moves inside the drawing of Beika, or it is painted again for every frame");
  assert(read("beika.html").includes('id="bkCamps"') && J.includes('card("crow"') && J.includes('card("time"') && J.includes('card("dream"'), "all campaigns can be chosen on the page");
}
console.log("Beika After Dark: all checks passed.");
/* saved games: a sound one is accepted at every step; a damaged one is left out, or can be played to its end */
{
  const J = x => JSON.parse(JSON.stringify(x)), BE = E, BT = require("../assets/beika-time.js"), okC = n => n >= 0 && n <= 3; let tried = 0, kept = 0;
  const V = [null, -1, 99, 1.5, "x", [], {}, [null], true], hurt = (o, f) => { for (const k of Object.keys(o)) for (const v of V.concat(undefined)) { const was = o[k]; if (v === undefined) delete o[k]; else o[k] = v; f(k, v); o[k] = was; } };
  const C0 = BE.campaign(["conan", "kid"], "normal", 12), s = BE.start(C0); for (let i = 0; i < 40 && !s.over; i++) { assert(BE.saneC(J(C0), okC) && BE.sane(J(C0), J(s)), "a sound game is kept"); if (s.ask) BE.answer(s, BE.reply(s)); else BE.move(s, ...BE.advice(s)); }
  const g = J(s), check = (k, v) => { tried++; const c = J(g); if (!BE.sane(J(C0), c)) return; kept++; assert.doesNotThrow(() => BE.autoplay(c), k + " " + JSON.stringify(v)); }; hurt(g, check); hurt(g.T[0], check); if (g.F[0]) hurt(g.F[0], check); hurt(g.L, check);
  const c1 = J(C0); hurt(c1, (k, v) => { tried++; const c = J(c1); if (BE.saneC(c, okC) && c.cs < 3) assert.doesNotThrow(() => BE.autoplay(BE.start(c)), k + " " + JSON.stringify(v)); });
  const X = BT.campaign([["akai", "furuya"], ["conan", "heiji"], ["haibara", "kid"]], "normal", 5); assert(BT.sane(J(X))); BT.begin(X); let y = J(X); assert(BT.sane(y) && y.w, "an open chapter is kept");
  hurt(X, () => { tried++; assert.doesNotThrow(() => BT.sane(J(X))); }); y = J(X); y.w.st[1].T[0].hand = null; assert(BT.sane(y) && y.w === null, "only the damaged chapter begins again");
  assert(!BT.sane(null) && !BE.saneC(null, okC) && !BE.sane(C0, null)); console.log("damaged saves: " + tried + " tried, " + kept + " harmless ones kept");
}
