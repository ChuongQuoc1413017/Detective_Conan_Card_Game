/* Cyber Sleuth: every case can be solved with 100 points from what the player can really find, in both languages; the tools and the points
   work as described; and nothing in the game can lead to a real address.   node tests/cyber.js */
"use strict";
const E = require("../assets/cyber-s2.js"), assert = require("assert"), fs = require("fs"), path = require("path"), ROOT = path.join(__dirname, ".."), read = f => fs.readFileSync(path.join(ROOT, f), "utf8");
const two = (p, w) => assert(Array.isArray(p) && p.length === 2 && p.every(x => typeof x === "string" && x.trim()), "both languages: " + w), either = (p, w) => typeof p === "string" ? assert(p, w) : two(p, w);
const page = read("assets/cyber.js"), keys = o => Object.keys(o || {});

const N = 16, BASE = E.base(), SAGA = E.CASES.filter(c => c.ep); assert.strictEqual(E.CASES.length, N); assert.strictEqual(BASE.length, 8); assert.deepStrictEqual(SAGA.map(c => c.ep), [1, 2, 3, 4, 5, 6, 7, 8]); assert.strictEqual(new Set(E.CASES.map(c => c.id)).size, N); assert(BASE[7].final && E.CASES.filter(c => c.final).length === 1, "the last case of the first campaign stands last");
/* two campaigns, each in a box of its own; the one that teaches stands on top */
{ [E.CAMP, E.SAGA].forEach(k => ["n", "sum", "done"].forEach(x => two(k[x], x))); const h = read("cyber.html"), a = h.indexOf('id="cySetup"'), b = h.indexOf('id="cySaga"'); assert(a > 0 && b > a, "the first campaign stands above the series"); assert(h.includes(E.CAMP.n[0]) && h.includes(E.CAMP.n[1]), "the page names it"); assert(!/cyHero/.test(h + page), "one banner only"); assert(!/single case|vụ lẻ/i.test(h + page + read("assets/cyber-notes.js").replace(/\/\*[^]*?\*\//g, "")), "nothing still speaks of single cases"); }
for (const [n, x] of Object.entries(E.NOTES)) { assert(x[0]); [1, 2, 3].forEach(i => two(x[i], "note " + n)); assert(E.CASES.some(c => c.notes.includes(n)), n + " is taught in a case"); }
E.DRILL.forEach((x, i) => { [1, 2, 4].forEach(j => two(x[j], "drill " + i)); assert(x[3] === 0 || x[3] === 1); });
{ const bad = E.DRILL.filter(x => x[3]).length; assert(bad >= 5 && E.DRILL.length - bad >= 3, "eight messages with at most five traps can always be drawn"); }

for (const C of E.CASES) {
  const w = C.id, F = keys(C.facts), P = E.places(C); [C.n, C.teach, C.sum, ...C.brief, ...C.end].forEach(p => two(p, w)); assert(fs.existsSync(path.join(ROOT, "Card_List/small", C.img + ".webp")), w + ": picture");
  F.forEach(k => { two(C.facts[k][1], k); two(C.facts[k][2], k); assert(P.some(p => p[1] === k), w + ": " + k + " can be found"); }); P.forEach(p => assert(C.facts[p[1]], w + ": " + p + " exists"));
  /* the same words are marked in both languages */
  const pair = (p, x) => { if (Array.isArray(p)) { two(p, x); assert.deepStrictEqual(E.keysIn(p[0]), E.keysIn(p[1]), w + ": marks in " + x); } };
  C.brief.forEach(p => pair(p, "brief")); C.pages.forEach(p => { pair(p.b, p.u); two(p.t, p.u); either(p.d, p.u); }); keys(C.dom).forEach(d => pair(C.dom[d], d)); keys(C.people).forEach(h => C.people[h].forEach(p => pair(p.b, h)));
  (C.sheets || []).forEach(s => { two(s.n, s.id); s.rows.forEach(r => { either(r.l, s.id); either(r.t, s.id); assert(!!r.k !== !!r.ok, w + ": a line is either strange or explained"); if (r.ok) two(r.ok, s.id); }); });
  (C.photos || []).forEach(p => { two(p.n, p.id); assert(p.svg ? /^<rect[^]*>$/.test(p.svg) && !/undefined|NaN/.test(p.svg) : page.includes("\n  " + p.art + ": '"), (p.art || p.id) + " is drawn"); if (p.need) assert(C.facts[p.need]); pair(p.rev, p.id); p.spots.forEach(s => { two(s.n, p.id); assert(!!s.k !== !!s.t, p.id); if (s.t) two(s.t, p.id); });
    /* no two spots lie on each other (the picture is 1.6 times as wide as it is high) */
    p.spots.forEach((a, i) => p.spots.slice(i + 1).forEach(b => assert(Math.hypot(a.x - b.x, (a.y - b.y) / 1.6) >= Math.max(a.r, b.r), p.id + ": spots overlap"))); });
  (C.chats || []).forEach(c => { two(c.who, c.id); two(c.say, c.id); c.ask.forEach(a => { two(a.q, c.id); pair(a.a, c.id); if (a.need) assert(C.facts[a.need], a.need); }); });
  C.links.forEach(l => assert(C.facts[l.a] && C.facts[l.b] && C.facts[l.gives] && l.a !== l.b, w + ": link")); C.path.forEach(h => { assert(C.facts[h[0]], h[0]); two(h[1], h[0]); });
  assert.strictEqual(C.q.length, 4); assert(C.who === 2); C.q.forEach((q, i) => { two(q.q, w); two(q.w, w); two(q.look, w); assert.strictEqual(q.o.length, 4); q.o.forEach(o => two(o, w)); assert(q.why.length && q.why.every(k => C.facts[k]), w + ": proof " + i); assert.deepStrictEqual(E.order(C.id + i, 4).slice().sort(), [0, 1, 2, 3]); });
  assert(new Set(C.q.map((q, i) => E.order(C.id + i, 4).indexOf(0))).size > 1, w + ": the right answer is not always in the same place");
  assert.strictEqual(C.shield.length, 6); assert.strictEqual(C.shield.filter(s => s.ok).length, 3); C.shield.forEach(s => { two(s.t, w); two(s.w, w); });
  assert(C.facts[C.line.at] && C.line.o.length === 2 && C.line.o[0][1] === 1 && C.line.o[1][1] === 0, w + ": temptation"); two(C.line.t, w); C.line.o.forEach(o => { two(o[0], w); two(o[2], w); }); C.notes.forEach(n => assert(E.NOTES[n], n));

  /* a player who types only what stands somewhere on the desk finds everything, in either language */
  for (const l of [0, 1]) {
    const G = E.start(C.id); let seen = " " + E.fold(C.brief.map(b => E.plain(b[l])).join(" ") + " " + C.sum[l] + " " + C.n[l]), done = new Set(), more = true;
    const see = (id, t) => { if (done.has(id)) return; done.add(id); more = true; const s = Array.isArray(t) ? t[l] : t; E.keysIn(s).forEach(k => E.pin(G, k)); seen += " " + E.fold(E.plain(s)); }, knows = x => seen.includes(E.fold(x)) || G.got.some(k => E.fold(C.facts[k][3] || "").includes(E.fold(x)));
    C.brief.forEach((b, i) => see("b" + i, b));
    while (more) {
      more = false; const n = G.got.length;
      (C.sheets || []).forEach(s => s.rows.forEach((r, i) => { see(s.id + i, r.t); if (r.k) E.pin(G, r.k); }));
      (C.photos || []).filter(p => !p.need || G.got.includes(p.need)).forEach(p => { p.spots.forEach(s => s.k && E.pin(G, s.k)); p.meta.forEach(m => m[2] && E.pin(G, m[2])); see(p.id, p.rev); });
      (C.files || []).forEach(f => { f.rows.forEach((r, i) => { see(f.id + i, r[1]); if (r[2]) E.pin(G, r[2]); }); if (f.k) E.pin(G, f.k); });
      (C.chats || []).forEach(c => { see(c.id, c.say); c.ask.forEach((a, i) => { if (!a.need || G.got.includes(a.need)) see(c.id + i, a.a); }); });
      keys(C.dom).filter(knows).forEach(d => { const r = E.whois(C, d); assert(r.hit, d); see(d, r.hit); }); keys(C.people).filter(knows).forEach(h => E.people(C, h).hits.forEach((p, i) => see(h + i, p.b)));
      C.pages.filter(p => p.by).forEach(p => { const words = E.fold(p.by[l]).replace(/filetype:pdf/g, "").replace(/site:/g, "").replace(/"/g, "").split(" ").filter(Boolean); if (words.every(knows)) { assert(E.search(C, p.by[l]).hits.includes(p), w + ": " + p.by[l] + " finds " + p.u); see(p.u, p.b); } });
      keys(C.code).filter(knows).forEach(c => { const out = E.decode(C.code[c][0], c); assert(out && !out.includes("\ufffd"), c); E.pin(G, C.code[c][1]); seen += " " + E.fold(out); });
      keys(C.pass).filter(knows).forEach(p => { assert.strictEqual(E.password(C, p).fact, C.pass[p]); E.pin(G, C.pass[p]); });
      C.links.forEach(x => E.link(G, x.a, x.b)); G.got.forEach(k => { if (!done.has("f" + k)) { done.add("f" + k); more = true; seen += " " + E.fold(C.facts[k][1][l] + " " + C.facts[k][2][l]); } }); if (G.got.length > n) more = true;
    }
    assert.deepStrictEqual(F.filter(k => !G.got.includes(k)), [], w + (l ? " vi" : " en") + ": everything is found"); assert.strictEqual(G.miss, 0); assert.strictEqual(E.hint(G), null, "nothing left to hint at");
    G.line = true; const ok = C.shield.map((s, i) => s.ok ? i : -1).filter(i => i > -1), s = E.finish(G, [0, 0, 0, 0], C.q.map(q => q.why[0]), ok); assert.strictEqual(s.total, 100, w); assert(s.solved && s.all);
    C.q.forEach((q, i) => q.why.forEach(k => { const pr = C.q.map(x => x.why[0]); pr[i] = k; assert.strictEqual(E.finish(G, [0, 0, 0, 0], pr, ok).total, 100, w + ": every listed proof counts"); }));
  }
  /* the hints lead to the solution: with their evidence alone each question can be proved */
  C.q.forEach((q, i) => assert(q.why.some(k => C.path.some(h => h[0] === k)), w + ": the hints prove question " + (i + 1)));
  { const have = new Set(); C.path.forEach(h => { const l = C.links.filter(x => x.gives === h[0]); if (l.length) assert(l.some(x => have.has(x.a) && have.has(x.b)), w + ": both halves of " + h[0] + " are hinted at first"); have.add(h[0]); }); }
  /* pages that are buried need an exact question, and then they are found */
  C.pages.filter(p => p.deep).forEach(p => { assert(E.query(p.by[0]).sharp, p.u); const r = E.search(C, E.plain(p.t[0]).replace(/["“”]/g, "")); assert(!r.hits.includes(p) && r.deep >= 1, p.u + " is buried"); });
}
/* the shape of an answer does not give it away: the right one is rarely the longest */
for (const l of [0, 1]) { const long = E.CASES.flatMap(c => c.q).filter(q => q.o[0][l].length > Math.max(...q.o.slice(1).map(o => o[l].length))).length; assert(long <= 14, long + " of 64 right answers are the longest"); assert(E.CASES.filter(c => { const s = c.shield.slice().sort((a, b) => b.t[l].length - a.t[l].length); return s.slice(0, 3).every(x => x.ok); }).length <= 2, "protections of one length"); }
/* one time line: the Magpie's last case comes after the others, and every date in case four lies in October */
{ const v = JSON.stringify(E.of("voice")); assert(!/Decem|tháng 12|\bDec\b/.test(v)); assert(!/second time|Lần thứ hai|earlier cases|các vụ trước/.test(JSON.stringify(E.CASES.map(c => c.end))), "the endings hold in any order"); }
/* the message to the player, the free pairs and the partners */
for (const C of E.CASES) {
  assert.strictEqual(C.bait.o.length, 3); assert.deepStrictEqual(C.bait.o.map(o => o[1]), [1, 0, 0]); two(C.bait.who.length === 2 ? C.bait.who : null, C.id); two(C.bait.t, C.id); C.bait.o.forEach(o => { two(o[0], C.id); two(o[2], C.id); });
  for (const p of C.near.split(" ")) { const [a, b] = p.split("+"); assert(C.facts[a] && C.facts[b] && a !== b, C.id + ": " + p); assert(!C.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a)), p + " already leads somewhere"); const G = E.start(C.id); E.pin(G, a); E.pin(G, b); assert.strictEqual(E.link(G, b, a), "near"); assert.strictEqual(G.miss, 0); assert.strictEqual(G.got.length, 2); }
  const F = keys(C.facts); let G = E.start(C.id); assert(!E.due(G)); F.slice(0, 6).forEach(k => E.pin(G, k)); assert(E.due(G)); assert.strictEqual(E.bait(G, 1), false); assert.strictEqual(G.miss, 1); assert.strictEqual(E.bait(G, 0), null, "answered once"); assert(!E.due(G)); G = E.start(C.id); assert.strictEqual(E.bait(G, 0), true); assert.strictEqual(G.miss, 0);
  G = E.start(C.id, "conan"); assert.strictEqual(E.help(G), null); assert(!G.used, "nothing to show, nothing used"); F.forEach(k => k[0] !== "d" && E.pin(G, k)); const h = E.help(G); assert(h.pair && typeof E.link(G, ...h.pair) === "string" && C.facts[G.got[G.got.length - 1]][0] === "💡"); assert.strictEqual(E.help(G), null, "once in a case");
  G = E.start(C.id, "ai"); const a = E.help(G); assert(a.k && !G.got.includes(a.k) && (a.app === "photo" ? C.photos.find(p => p.id === a.item).spots[a.spot].k : C.sheets.find(x => x.id === a.item).rows[+a.row.split("/")[1]].k) === a.k);
  G = E.start(C.id, "agasa"); ["x", "y", "z"].forEach(k => E.slip(G, k)); E.help(G); assert.strictEqual(E.finish(G, [], [], []).care, 13); G = E.start(C.id, "boys"); E.hint(G); E.pin(G, C.path[0][0]); assert.strictEqual(E.help(G).hint.paid, 0, "the second hint is free, too"); E.pin(G, C.path[1][0]); assert.strictEqual(E.hint(G).paid, E.PTS.hint);
  G = E.start(C.id); G.sent = 1; assert.strictEqual(E.finish(G, [0, 0, 0, 0], [], []).again, 5);
}
for (const m of Object.values(E.MATES)) { [m.n, m.s, m.d, m.say].forEach(p => two(p, "partner")); assert(fs.existsSync(path.join(ROOT, "Card_List/small", m.im + ".webp"))); }
/* the last attack: always eight different attacks, three different answers, the right one among them, and it can be won and lost */
{ const D = require("../assets/cyber-duel.js"), n = D.HP + D.HEARTS - 1; D.ATT.forEach(a => { two(a[1], "attack"); two(a[5], "attack"); assert(D.DEF[a[2]] && a[3].length === 2 && a[3].every(d => D.DEF[d] && d !== a[2]) && a[3][0] !== a[3][1]); a[4].forEach(c => assert(E.of(c), c)); }); keys(D.DEF).forEach(d => { two(D.DEF[d][1], d); assert(D.ATT.some(a => a[2] === d), d + " is the answer to something"); });
  for (const C of E.CASES) for (let i = 0; i < 50; i++) { const l = D.draw(C.duel || C.id, Math.random); assert.strictEqual(l.length, n); assert.strictEqual(new Set(l.map(x => x.i)).size, n); l.forEach(x => { assert.strictEqual(new Set(x.o).size, 3); assert(x.o.includes(D.ATT[x.i][2])); }); assert([].concat(C.duel || C.id).some(d => D.ATT[l[0].i][4].includes(d)), "it begins with what this case has taught"); } assert(D.TIME.slice(1).every(t => t >= 12)); }
/* a case whose pictures must all be found first: the tool waits for them, instead of opening on nothing */
assert(E.CASES.some(c => c.photos && c.photos.every(p => p.need)) && page.includes('if (id === "photo") return items("photo").length > 0;'));
/* the handbook network: each page hangs on exactly one of the eight things, and has its picture in words */
{ const at = E.HUBS.flatMap(h => h[3]); assert.strictEqual(E.HUBS.length, 8); assert.deepStrictEqual(at.slice().sort(), keys(E.NOTES).sort()); assert.deepStrictEqual(keys(E.LIKE).sort(), keys(E.NOTES).sort()); E.HUBS.forEach(h => { two(h[1], "hub"); two(h[2], "hub"); assert(h[0] && h[3].length >= 3 && h[3].length <= 7); }); keys(E.LIKE).forEach(k => { two(E.LIKE[k], k); E.LIKE[k].forEach(x => assert(x.length <= 95, k + " stays short")); }); }
/* Operation Mirage: one time line, eight stages, and an end that is prepared from the beginning */
{ const of = E.of, T = c => JSON.stringify(c), day = c => { const [d, m] = c.date[1].split("/").map(Number); return m * 31 + d; }; SAGA.forEach((c, i) => { [c.piece, c.date].forEach(p => two(p, c.id)); assert(c.lvl >= 1 && c.lvl <= 5 && c.duel.every(d => BASE.some(b => b.id === d))); if (i) assert(day(c) > day(SAGA[i - 1]), c.id + " comes later"); if (c.ep < 8) assert(new RegExp("(tage " + c.ep + " of 8|" + c.ep + "/8)").test(T(c.facts)), c.id + ": stage"); assert(c.path.length >= 10 && keys(c.facts).length >= 15, c.id + " is rich"); });
  /* weekdays as in a year whose 12 January is a Monday */ const wd = (d, m) => new Date(2037, m - 1, d).getDay(); assert.strictEqual(wd(12, 1), 1); assert.strictEqual(wd(23, 1), 5); assert.strictEqual(wd(27, 2), 5, "banks are open on the day of the run"); assert.strictEqual(wd(15, 3), 0); assert.strictEqual(wd(20, 3), 5);
  /* the secret number: only in the sheet of episode one and in the lecture, which stands in episode five already */ assert(T(of("s1").files).includes("71.3") && T(of("s5").pages).includes("71.3") && T(of("s8").pages).includes("71.3") && !T(of("s1").pages).includes("71.3"), "71.3 was never in the newspaper");
  /* only one of the four was told 17:30, and the order is one minute earlier */ assert(/Amagi 17:30/.test(of("s8").facts.told[2][0])); assert.strictEqual(E.decode("b64", keys(of("s8").code)[0]), "start 17:29"); ["Kamishiro", "Shirogane", "Nijima"].forEach(n => assert(!new RegExp(n + " 17:30").test(T(of("s8"))))); assert(of("s8").q[2].o[0][0].startsWith("Kaoru Amagi"));
  /* nobody is named as M. before the end */ SAGA.slice(0, 7).forEach(c => assert(!/M\. is (Kaoru|Professor)|Amagi is M/.test(T(c)), c.id)); ["Sudō", "Shirogane", "Amagi", "Kamishiro"].forEach(n => assert(T(of("s7").brief).includes(n), n + " is introduced")); }
/* the lever drill: three sentences for each lever, and an answer to every one */
{ keys(E.LEVERS).forEach(k => { two(E.LEVERS[k][1], k); two(E.LEVERS[k][2], k); assert.strictEqual(E.LINES.filter(l => l[1] === k).length, 3, k); }); assert.strictEqual(keys(E.LEVERS).length, 6); E.LINES.forEach(l => { two(l[0], "lever"); two(l[2], "lever"); assert(E.LEVERS[l[1]]); }); }
/* the two books are named, and their subjects are on the page */
{ const h = read("cyber.html"); ["Joe Gray", "Johnny Long", "Practical Social Engineering", "No Tech Hacking"].forEach(x => assert(h.split(x).length >= 3, x + " in both languages")); }
/* five messages a day, the same for all, never all of one kind; the streak; the medals */
{ for (let d = 20000; d < 21000; d++) { const l = E.daily(d); assert.strictEqual(new Set(l).size, 5); assert.deepStrictEqual(l, E.daily(d)); const b = l.filter(i => E.DRILL[i][3]).length; assert(b > 0 && b < 5); }
  let D = E.streak(null, 10); assert.deepStrictEqual(D, { last: 10, n: 1, top: 1 }); assert.strictEqual(E.streak(D, 10).n, 1); D = E.streak(E.streak(D, 11), 12); assert.strictEqual(D.n, 3); D = E.streak(D, 14); assert.deepStrictEqual(D, { last: 14, n: 1, top: 3 });
  const M = { best: {}, solved: {}, done: {}, clean: {}, duel: {}, bait: {}, day: null, drill: 0 }, n = () => E.MEDALS.filter(m => m[3](M)).length; assert.strictEqual(n(), 0); assert.strictEqual(E.titleOf(M)[0], "New recruit"); E.MEDALS.forEach(m => { two(m[1], "medal"); two(m[2], "medal"); });
  E.CASES.forEach(c => { M.best[c.id] = 100; M.solved[c.id] = M.clean[c.id] = M.bait[c.id] = 1; M.duel[c.id] = 3; }); M.drill = 8; M.lever = 6; M.day = D; keys(E.NOTES).forEach(k => { M.done[k] = 1; }); assert.strictEqual(n(), E.MEDALS.length, "every medal can be won"); assert.strictEqual(E.titleOf(M)[0], "Guardian of the country"); delete M.solved.s8; assert.strictEqual(E.titleOf(M)[0], "Legend of the wires"); }
/* one mistake leads to exactly the points that the rules name */
{ const C = E.of("prize"), G = E.start("prize"), all = C.shield.map((s, i) => s.ok ? i : -1).filter(i => i > -1), P = C.q.map(q => q.why[0]); keys(C.facts).forEach(k => E.pin(G, k)); const f = (a, p, s) => E.finish(G, a || [0, 0, 0, 0], p || P, s || all).total;
  assert.strictEqual(f(), 100); assert.strictEqual(f([1, 0, 0, 0]), 85); assert.strictEqual(f(null, ["rush", ...P.slice(1)]), 94); assert.strictEqual(f(null, null, [all[0], all[0], all[0]]), 90, "one protection counts once"); G.line = false; assert.strictEqual(f(), 90); G.line = null; assert.strictEqual(f(), 100);
  assert.strictEqual(E.link(G, "rush", "shop"), -1); assert.strictEqual(E.link(G, "shop", "rush"), "again"); assert.strictEqual(f(), 98); assert(E.slip(G, "mail/2")); assert(!E.slip(G, "mail/2")); assert.strictEqual(f(), 96); for (let i = 0; i < 20; i++) E.slip(G, "x" + i); assert.strictEqual(f(), 85, "care never falls below nothing");
  const H = E.start("prize"); assert.strictEqual(E.link(H, "nick", "onlythere"), null, "only what you hold can be joined"); assert.strictEqual(E.hint(H).paid, 0); assert.strictEqual(E.hint(H).paid, 0, "the same hint is not paid twice"); E.pin(H, "link"); assert.strictEqual(E.hint(H).paid, E.PTS.hint); assert(!E.pin(H, "nothing")); assert.strictEqual(E.finish(H, [], [], []).solved, false); }
/* the tools */
{ const C = E.of("prize"), u = q => E.search(C, q).hits.map(p => p.u);
  assert.deepStrictEqual(u("winner.desk@postbox.example"), []); assert(E.search(C, "winner.desk@postbox.example").deep === 1); assert.deepStrictEqual(u('"winner.desk@postbox.example"'), ["smallads.example/haido/2217"]); assert.deepStrictEqual(u("“winner.desk@postbox.example”"), ["smallads.example/haido/2217"], "curly quotes of a phone keyboard");
  assert.deepStrictEqual(u("site:nichiuri.example"), ["nichiuri.example/tv/yaiba"]); assert(u("yaiba").length > 1 && !u("yaiba -forumo").includes("forumo.example/yaiba/thread-881")); assert(E.search(C, "   ").empty && E.search(C, '""').empty); assert.deepStrictEqual(u("zzzz"), []); assert(u("LỪA ĐẢO").length && u("lua dao").length, "with and without accents");
  for (const x of ["http://yaiba-club.example.prize-post.example/pay", "PRIZE-POST.example", "yaiba-club.example.prize-post.example:443/x?y=1", "a@prize-post.example"]) assert.strictEqual(E.registered(x), "prize-post.example", x); assert.strictEqual(E.registered("https://203.0.113.24/x"), "203.0.113.24");
  assert.strictEqual(E.decode("rot", "Pbana"), "Conan"); assert.strictEqual(E.decode("b64", "Q29uYW4="), "Conan"); assert.strictEqual(E.decode("b64", "hello world"), null); assert.strictEqual(E.decode("b64", ""), null); assert.strictEqual(E.decode("url", "%E0%A4%A"), null); assert.strictEqual(E.decode("url", "a%3Ab"), "a:b");
  const g = p => E.password(null, p); assert.strictEqual(g("password1").grade, 0); assert.strictEqual(g("Sunshine99!").grade, 0); assert(g("sunflower-train-umbrella-otter-lamp").grade === 3); assert(g("kT9#vQ2!mZ7&xL4p").grade >= 2); assert(g("aaaaaaaaaaaaaaaaaaaa").grade === 0); assert(g("correct horse battery staple").log > g("Tr0ub4dor").log, "length beats decoration"); ["", " ", "ư", "🐦"].forEach(p => assert(Number.isFinite(g(p).sec), JSON.stringify(p))); }
/* the built-in names of JavaScript are ordinary words here: nothing is found, nothing breaks */
for (const C of E.CASES) for (const x of ["constructor", "__proto__", "toString", "hasOwnProperty", "valueOf"]) { assert.strictEqual(E.whois(C, x).hit, null, x); assert.deepStrictEqual(E.people(C, x).hits, [], x); assert.strictEqual(E.password(C, x).fact, null, x); assert.strictEqual(E.pin(E.start(C.id), x), false, x); assert.strictEqual(E.start(C.id, x).mate, "conan", x); assert(Array.isArray(E.search(C, x).hits)); }
/* rules at their edges: who counts as solved, an answer without a fitting proof, only three protections, a pair with itself, the sixth find, loose searches */
{ const C = E.of("prize"), G = E.start("prize"), P = C.q.map(q => q.why[0]), good = C.shield.map((s, i) => s.ok ? i : -1).filter(i => i > -1), wrong = C.shield.map((s, i) => s.ok ? -1 : i).filter(i => i > -1); keys(C.facts).forEach(k => E.pin(G, k));
  assert.strictEqual(E.finish(G, [1, 1, 0, 1], P, good).solved, true, "the culprit alone decides"); assert.strictEqual(E.finish(G, [0, 0, 1, 0], P, good).solved, false); assert.deepStrictEqual(E.finish(G, [0, 0, 1, 0], ["rush", P[1], P[2], undefined], good).q, [1, 2, 0, 1]);
  assert.strictEqual(E.finish(G, [0, 0, 0, 0], P, wrong.concat(good)).shield, 0, "a fourth protection is not counted"); assert.strictEqual(E.link(G, "rush", "rush"), null); assert.strictEqual(G.miss, 0);
  const H = E.start("prize"); keys(C.facts).slice(0, 5).forEach(k => E.pin(H, k)); assert(!E.due(H), "nobody writes after five finds"); E.pin(H, keys(C.facts)[5]); assert(E.due(H));
  assert.deepStrictEqual(E.search(C, "yaiba xxxx yyyy").hits, [], "one word of three is not enough"); assert(E.search(C, "yaiba xxxx").hits.length); assert.strictEqual(E.decode("b64", "/////w=="), null, "bytes that are no text"); }
/* nothing leads to a real place: only names that are kept for examples, and machine numbers from the ranges for documentation */
for (const f of ["assets/cyber-cases.js", "assets/cyber-cases2.js", "assets/cyber-cases3.js", "assets/cyber-notes.js", "assets/cyber-data.js", "assets/cyber-duel.js", "assets/cyber-saga.js", "assets/cyber-s1.js", "assets/cyber-s2.js"]) {
  const s = read(f); (s.match(/https?:\/\/[^\s"'<)\]/%]+/g) || []).forEach(u => assert(/\.example$/.test(u), f + ": " + u)); (s.match(/[\w.]+@[\w-]+\.[a-z]+/g) || []).forEach(m => assert(/\.example$/.test(m), f + ": " + m)); (s.match(/\b\d{1,3}(\.\d{1,3}){3}\b/g) || []).forEach(ip => assert(/^(192\.0\.2|198\.51\.100|203\.0\.113)\./.test(ip), f + ": " + ip));
  (s.replace(/\.com\.vn/g, "").match(/\b[a-z0-9-]+\.(com|net|org|jp|vn|io|info)\b/g) || []).forEach(d => assert.fail(f + ": " + d));
}
/* the page: every file is there, saved for offline use, and loaded in order */
{ const h = read("cyber.html"), sw = read("sw.js"), js = [...h.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]); js.forEach(f => assert(fs.existsSync(path.join(ROOT, f)), f)); fs.readdirSync(path.join(ROOT, "assets")).filter(f => /cyber/.test(f)).forEach(f => { assert(sw.includes('"assets/' + f + '"'), f + " is in sw.js"); assert(h.includes("assets/" + f) || page.includes("assets/" + f) || read("assets/cyber-saga.js").includes("assets/" + f), f + " is on the page, or fetched by it"); });
  assert(sw.includes('"cyber.html"')); ["cyber-data", "cyber-cases", "cyber-cases2", "cyber-cases3", "cyber-notes", "cyber-saga", "cyber"].reduce((a, f) => { const i = js.indexOf("assets/" + f + ".js"); assert(i > a, f); return i; }, -1); assert(read("variants.html").includes('data-v="cyber"')); }
/* random play never leaves the rules */
for (let g = 0; g < 600; g++) { const C = E.CASES[g % N], G = E.start(C.id), F = keys(C.facts), any = a => a[Math.floor(Math.random() * a.length)];
  for (let i = 0; i < 40; i++) { const x = Math.random(); if (x < .5) E.pin(G, any(F)); else if (x < .9) E.link(G, any(F), any(F)); else E.hint(G); }
  assert.strictEqual(new Set(G.got).size, G.got.length); assert.strictEqual(G.miss, G.bad.length); const s = E.finish(G, C.q.map(() => Math.floor(Math.random() * 4)), C.q.map(() => any(F)), [0, 1, 2, 3, 4, 5].sort(() => Math.random() - .5).slice(0, 3)); assert(s.total >= 0 && s.total <= 100); two(E.rank(s.total), "rank"); }
console.log("OK: " + N + " cases, " + E.CASES.reduce((n, c) => n + keys(c.facts).length, 0) + " pieces of evidence, " + keys(E.NOTES).length + " handbook pages, " + E.DRILL.length + " messages, 600 random games");
