/* Clumsy players: random moves in every variant, with the rules of the table checked after each one. The bots in the other tests
   play sensibly, so they never try the odd moves that people do. Half of the players here follow the hints most of the time, so that
   the late parts of a game are reached as well.
    node tests/random.js [games] */
"use strict";
const assert = require("assert"), N = +process.argv[2] || 100, D = require("../assets/multiverse-decks.js"), keys = Object.keys(D);
const pick = a => a[Math.floor(Math.random() * a.length)], sum = (a, f) => a.reduce((s, x) => s + f(x), 0), uniq = a => new Set(a).size === a.length;
const cardsOf = P => [P.deck, P.hand, P.file, P.ev, P.rem, P.scene].reduce((a, l) => a.concat(l.map(c => c.u)), []);
const only = (process.argv.find(a => a.startsWith("--only=")) || "").slice(7), run = (n, f) => { if (!only || only === n) f(); };

/* ---------- Cluedo ---------- */
run("cluedo", () => {
  const E = require("../assets/cluedo.js"), why = {}; let outs = 0;
  for (let g = 0; g < N * 3; g++) {
    const st = E.newGame(D, keys.slice(0, 4), g % 4, [null, null, null, null]), size = st.P.map(P => cardsOf(P).length), truth = c => st.cf.includes(c) ? 4 : st.P.findIndex(P => P.clues.includes(c));
    if (g % 3 === 0) st.P.forEach(P => { P.deck.splice(0, 22); }), st.P.forEach((P, i) => size[i] -= 22); /* short decks, so that some run out */
    const check = w => {
      st.P.forEach((P, i) => { const c = cardsOf(P); assert(uniq(c) && c.length === size[i], "cluedo cards " + w); assert(P.scene.length <= 5 && P.leads >= 0, w); });
      st.know.forEach((K, pi) => K.forEach((r, c) => { r.forEach((v, h) => { if (v) assert.strictEqual(v === 1, truth(c) === h, "a false note in the notebook " + w); }); }));
    };
    let turns = 0;
    while (!st.over && turns++ < 400) {
      const pi = st.turn, P = st.P[pi]; assert(!P.out, "a player whose deck ran out gets no turn");
      for (let k = 0; k < 14 && !st.over; k++) {
        const was = P.out, o = pick([0, 1, 2, 3]), a = pick([["move", { cell: pick([0, 1, 2, 3, 4, 5, 6, 7, 8]) }], ["play", { h: pick([0, 1, 2, 3, 4, 5]), sw: pick([0, 1, 4]) }], ["deduce", { c: pick(["pt", 0, 1, 2, 3]) }], ["attack", { c: pick([0, 1, 2]), o, t: pick(["case", 0, 1, 2]) }], ["assist", {}], ["solve", {}],
          Math.random() < .02 ? ["accuse", { s: pick([0, 1, 2, 3, 4, 5]), t: 6 + pick([0, 1, 2, 3, 4, 5]), p: 12 + pick([0, 1, 2, 3, 4, 5, 6, 7]) }] : ["solve", {}]]);
        const dry = E.act(st, pi, a[0], a[1], true), before = JSON.stringify(st.P.map(q => [q.scene.length, q.out])), err = E.act(st, pi, a[0], a[1]);
        assert.strictEqual(dry, err, "the button and the move agree: " + a[0]);
        if (!err && was) assert(!["play", "deduce", "attack", "assist", "solve"].includes(a[0]), "out of the card game, but " + a[0]);
        if (!err) JSON.parse(before).forEach((x, i) => { if (x[1] && i !== pi) assert.strictEqual(st.P[i].scene.length, x[0], "nobody touches a player who is out"); });
        check(a[0]);
      }
      if (st.over) break;
      if (!E.canSuggest(st, pi)) { const sg = E.startSuggest(st, pi, pick([0, 1, 2, 3, 4, 5]), 6 + pick([0, 1, 2, 3, 4, 5]), 12 + pick([0, 1, 2, 3, 4, 5, 6, 7])); if (sg.j >= 0) E.finishSuggest(st, sg, pick(sg.matches)); check("suggest"); assert(E.canSuggest(st, pi)); }
      E.endTurn(st); check("end");
    }
    if (st.over) { why[st.over.why] = (why[st.over.why] || 0) + 1; if (st.over.why === "last") assert.strictEqual(st.P.filter(P => !P.out).length, 1); assert(!st.P[st.over.w].out, "the winner is still in the game"); }
    outs += st.P.filter(P => P.out).length;
  }
  console.log("Cluedo: ok", why, "decks that ran out", outs);
});

/* ---------- Multiverse ---------- */
run("multiverse", () => {
  const E = require("../assets/multiverse.js"), why = {}; let trips = 0;
  for (let g = 0; g < N; g++) {
    let st = E.newGame(D, pick(keys), pick(keys), g % 2), n = 0; const size = st.tl[0].boards[0].s.P.map(P => cardsOf(P).length);
    const check = w => { for (let l = st.minL; l <= st.maxL; l++) { const t = st.tl[l], b = t.boards[t.boards.length - 1].s; b.P.forEach((P, i) => { const c = cardsOf(P); assert(P.scene.length <= 5, w); assert(!P.scene.some(x => x.st !== "active" && x.st !== "sleep"), w); assert(Math.abs(c.length - size[i]) <= 12, w); }); } };
    while (!st.over && n++ < 700) {
      const pi = E.toMove(st), req = E.required(st, pi); assert(req.length, "somebody can always move");
      const l = Math.random() < .8 ? req[0].l : pick(E.playable(st, pi)).l, old = JSON.stringify(st.tl[l].boards), T = st.tl[l], b = T.boards[T.boards.length - 1].s, P = b.P[pi];
      let r; const x = Math.random();
      if (x < .06 && P.scene.length && st.maxL - st.minL < 5) { const c = pick(P.scene.map((q, i) => i)), to = E.travelTargets(st, l, c); if (!to.length) continue; const d = pick(to), all = s => { let k = 0; for (let q = s.minL; q <= s.maxL; q++) { const z = s.tl[q]; k += z.boards[z.boards.length - 1].s.P[pi].scene.length; } return k; }, a0 = all(st); r = E.travel(st, l, c, d.l, d.p); assert(!r.err); trips++; if (!d.branch) assert.strictEqual(all(r.st), a0, "a trip to a present table moves one character"); }
      else if (x < .2) r = E.endTurn(st, l);
      else { const a = pick([["play", { h: pick([0, 1, 2, 3, 4, 5]), sw: pick([0, 1, 2]) }], ["hint", {}], ["skip", {}], ["deduce", { c: pick(["pt", 0, 1, 2]) }], ["attack", { c: pick([0, 1, 2]), t: pick(["case", 0, 1, 2]) }], ["assist", {}], ["solve", {}]]), dry = E.act(st, l, a[0], a[1], true).err; r = E.act(st, l, a[0], a[1]); assert.strictEqual(dry, r.err, a[0]); if (r.err) assert.strictEqual(r.st, st);
        if (!r.err && !r.st.over) { const q = r.st.tl[l], z = q.boards[q.boards.length - 1].s; z.P.forEach((p, i) => { const c = cardsOf(p); assert.strictEqual(c.length, cardsOf(b.P[i]).length, "no card is lost: " + a[0]); }); } }
      assert.strictEqual(JSON.stringify(T.boards), old, "Undo needs the old table unchanged"); st = r.st; check("multiverse");
    }
    if (st.over) why[st.over.why] = (why[st.over.why] || 0) + 1;
  }
  console.log("Multiverse: ok", why, "trips", trips);
});

/* ---------- Battle Royale ---------- */
run("royale", () => {
  const E = require("../assets/royale.js"), all = Object.keys(E.DET), res = { won: 0, lost: 0 };
  for (let g = 0; g < N * 6; g++) {
    const five = g % 4 === 0, pool = all.slice().sort(() => Math.random() - .5), b = pick(E.BOSSES), st = E.newGame(pool.slice(0, five ? 5 : 3), five ? E.five(b, pick(E.BOSSES.filter(x => x !== b))) : g % 4 === 1 ? E.GANG : [b], five ? "ultimate" : pick(["easy", "normal", "hard"]));
    const check = w => {
      assert(st.ev >= 0, w); st.T.concat(st.F).forEach(x => assert(x.hp >= 0 && x.hp <= x.max, w + " health")); st.T.forEach(d => assert(d.left >= 0 && d.stun >= 0, w));
      assert(st.opts.length === 2 && uniq(st.opts.concat(st.scene)), w + ": the scenes on offer are new"); assert.strictEqual(!!st.over, !E.foes(st).length || !E.alive(st).length, w + ": over when a side is gone");
      if (!st.over) st.F.forEach(f => f.plan.forEach(p => { if (p.t === "drag" && !st.q) assert.notStrictEqual(p.k, st.scene, "a boss drags you to another scene"); }));
    };
    while (!st.over) {
      assert(st.round < 40); check("round");
      for (let k = 0; k < 25 && !st.over; k++) { if (g % 2 && Math.random() < .8) { const v = E.advice(st); if (!v) break; assert.strictEqual(E.act(st, v.i, v.a, v.t), "", "a hint that can't be followed"); check("hint " + v.a); continue; } const i = pick(st.T.map((d, n) => n)), a = pick(["look", "fight", "guard", "method", "deduce", "shift"]), aim = a === "method" ? E.DET[st.T[i].k].aim : a === "guard" ? "ally" : a === "fight" || a === "deduce" ? "foe" : "", t = aim === "foe" ? pick(st.F.map((d, n) => n)) : aim === "ally" ? pick(st.T.map((d, n) => n)) : a === "shift" ? pick([0, 1]) : undefined; const can = E.can(st, i, a, t); assert.strictEqual(E.act(st, i, a, t), can); check(a); }
      if (st.over) break; E.endTurn(st); st.fx.length = 0;
      while (E.foeStep(st)) { let dead = -1; st.fx.forEach(x => { if (x.t === "ko" && x.f !== undefined) dead = x.f; if (x.t === "hitd" && x.f === dead) assert.fail("a caught villain goes on hitting"); }); st.fx.length = 0; check("foe"); }
      E.nextRound(st); check("next");
    }
    res[st.over.win ? "won" : "lost"]++;
  }
  console.log("Battle Royale: ok", res);
});

/* ---------- Beika After Dark: both campaigns ---------- */
run("beika", () => {
  const E = require("../assets/beika-engine.js"), T = require("../assets/beika-time.js"), B = E.D, K = Object.keys(B.DET), res = {}; let chapters = 0;
  const allCards = d => d.deck.concat(d.hand, d.pile, d.play).map(c => c.u);
  function check(st, size, w, given) {
    const S = E.cs(st); st.T.forEach((d, i) => { const c = allCards(d); assert(uniq(c), w + ": the same card twice"); if (!given) assert.strictEqual(c.length, size[i], w + ": cards of a detective"); assert(d.cash >= 0 && d.clues >= 0 && d.left >= 0, w + " " + JSON.stringify([d.cash, d.clues, d.left])); assert(d.hp <= d.mhp && d.nv <= d.mnv && S.L[d.at], w); assert.strictEqual(!!d.out, d.hp <= 0 || d.nv <= 0, w + ": out"); });
    st.F.forEach(f => { assert(f.hp > 0 && S.L[f.at], w); if (f.on > -1) { assert(!st.T[f.on].out, w + ": held by a foe but out"); assert.strictEqual(st.T[f.on].at, f.at, w + ": held from another place"); } });
    if (!st.over && !st.ask) assert(E.alive(st).length, w + ": nobody left, but not over"); if (!st.over) assert(S.plan[st.plan], w);
    if (st.over && st.ask) assert.fail(w + ": a question after the end");
    const last = E.act(st); if (!st.over && !st.ask && last.beat) assert(!st.beaten.includes(last.beat), w + ": beaten, but the case goes on");
  }
  const reply = q => q.t === "pick" ? { n: pick([0, 1]) } : q.t === "test" ? (q.why.k !== "enc" && Math.random() < .1 ? { back: 1 } : { us: [] }) : {};
  function moves(st) {
    const i = pick(E.alive(st)), d = st.T[i], S = E.cs(st), out = [["look"], ["draw"], ["cash"], ["place"], ["advance"], ["quick", d.hand.length ? pick(d.hand).u : ""]];
    S.L[d.at].to.forEach(k => out.push(["move", k])); d.hand.forEach(c => out.push(["play", c.u])); st.F.forEach(f => { out.push(["fight", f.id], ["evade", f.id], ["accuse", f.id]); d.play.forEach(c => { const W = B.CARDS[c.c].use; if (!W || W.a !== "move") out.push(["use", c.u, f.id]); }); d.hand.forEach(c => out.push(["play", c.u, f.id])); });
    d.play.forEach(c => { const W = B.CARDS[c.c].use; if (W && W.a === "move") Object.keys(S.L).forEach(k => out.push(["use", c.u, k])); else if (W && W.a !== "fight" && W.a !== "dodge") out.push(["use", c.u]); });
    return [i, out];
  }
  for (let g = 0; g < N; g++) {
    const C = E.campaign([K[g % 6]].concat(g % 2 ? [K[(g + 1 + g % 5) % 6]] : []).filter((x, i, a) => a.indexOf(x) === i), pick(["easy", "normal", "hard"]), g * 31 + 7);
    while (C.cs < B.CASES.length) {
      const wise = g % 4 > 0, st = E.start(C), size = st.T.map(d => allCards(d).length); let n = 0; if (g % 3 === 0) E.swap(st, 0, st.T[0].hand.slice(0, 3).map(c => c.u)); check(st, size, "start");
      while (!st.over) {
        assert(n++ < 6000, "a case that never ends"); let w;
        if (st.ask) { const q = st.ask, picked = q.t === "pick"; w = "answer " + JSON.stringify(q.why || q.t); const o = reply(q); if (q.t === "test" && !o.back && (wise || Math.random() < .5)) o.us = E.commit(st, q); E.answer(st, o); if (picked) assert(st.over && st.over.won, "the culprit was beaten"); }
        else { let [i, l] = moves(st), a = l[Math.floor(Math.random() * l.length)]; if (Math.random() < .06) a.splice(0, 3, "end"); if (wise && Math.random() < .85) { const v = E.advice(st); i = v[0]; a = v.slice(1); assert.strictEqual(E.can(st, i, ...a), "", "a hint that can't be followed: " + a); } w = a.join(" "); const c = E.can(st, i, ...a), b = JSON.stringify(st), e = E.move(st, i, ...a); assert.strictEqual(e, c, w); if (e) { assert.strictEqual(JSON.stringify(st), b, "a refused move changes nothing: " + w); continue; } }
        check(st, size, w);
      }
      res[st.over.won ? "won" : st.over.why] = (res[st.over.won ? "won" : st.over.why] || 0) + 1; E.finish(C, st);
    }
    assert(E.ending(C));
  }
  for (let g = 0; g < N / 4; g++) {
    const t = K.slice().sort(() => Math.random() - .5), X = T.campaign(g % 2 ? [[t[0]], [t[1]], [t[2]]] : [[t[0], t[3]], [t[1], t[4]], [t[2], t[5]]], pick(["easy", "normal", "hard"]), g * 97 + 3);
    while (X.ch < B.TIME.CHAPTERS.length) {
      const w = T.begin(X); let n = 0; chapters++;
      while (T.live(w).length) {
        assert(n++ < 12000, "a chapter that never ends"); const e = pick(T.live(w)), st = w.st[e]; let s;
        if (st.ask) { s = "answer " + JSON.stringify(st.ask.why || st.ask.t); T.answer(X, e, g % 4 && Math.random() < .9 ? E.reply(st) : reply(st.ask)); }
        else { const [i, l] = moves(st); l.push(["send"], ["send"]); if (e === 0 && st.T[i].hand.length) l.push(["capsule", pick(st.T[i].hand).u, pick(["1:0", "2:0"])]); let a = pick(l); if (Math.random() < .08) a = ["end"]; let j = i; if (g % 4 && Math.random() < .85) { const v = T.advice(X, e); if (v[1] === "other") continue; j = v[0]; a = v.slice(1); } s = "era " + e + " " + a.join(" "); const c = T.can(X, e, j, ...a); assert.strictEqual(T.move(X, e, j, ...a), c, s); }
        w.st.forEach(z => { if (!z.over) check(z, null, s, true); }); assert(w.px >= 0 && w.px < 3, "paradox"); const r = T.live(w).map(z => w.st[z].round); if (r.length) assert(Math.max(...r) - Math.min(...r) <= 1, "one round ahead at most");
        w.news = [];
      }
      w.st.forEach(z => { const k = "time " + (z.over.won ? "won" : z.over.why); res[k] = (res[k] || 0) + 1; }); assert(T.finish(X));
    }
    assert(T.fits(X, X.who), "the culprit fits every trace"); T.name(X, g % 12); assert(T.ending(X));
  }
  console.log("Beika After Dark: ok", res, "chapters in three times", chapters);
});

/* ---------- the Casebook ---------- */
run("casebook", () => {
  require("../assets/casebook-play.js"); const E = require("../assets/casebook-j8.js"), H = Object.keys(E.HELPERS); let top = 0;
  for (let g = 0; g < N * 10; g++) {
    const C = E.CASES[g % E.CASES.length], P = Object.keys(E.town(C.id)), st = E.start(C.id, pick(H)), news = E.PAPERS.flatMap(p => p.a.map(a => a.id));
    for (let k = 0; k < 50; k++) {
      const x = Math.random(), n = E.leads(st), miss = st.miss;
      if (x < .3) { const p = pick(P), was = E.been(st, p), bike = st.bike; E.visit(st, p); assert.strictEqual(E.leads(st), n + (was || bike ? 0 : 1)); }
      else if (x < .45) E.cut(st, pick(news)); else if (x < .9) { const a = pick(st.got), b = pick(st.got), r = E.link(st, a, b); assert.strictEqual(st.miss, miss + (r === -1 ? 1 : 0)); if (r === -1) assert.strictEqual(E.link(st, b, a), "again"); }
      else { const u = st.used, r = E.help(st, pick([0, 1, 2, 3, 4, 5])); if (u) assert.strictEqual(r, null, "a helper helps once"); if (r === null) assert.strictEqual(st.used, u, "no help, nothing used"); assert(E.leads(st) <= n); }
      assert(uniq(st.got) && uniq(st.links) && uniq(st.seen.map(v => v.k)));
      st.got.forEach(c => assert(E.clue(st, c)));
    }
    const paid = st.hp, h = Math.random() < .5 && E.hint(st); if (h) { assert(st.hp >= paid && st.hp <= paid + 3); } E.tick(st).forEach(i => assert(i === 0 || i === 1)); assert(st.ev.length <= 2 && (st.gone || []).length <= 1); if (Math.random() < .5) E.look(st, pick(E.of(C.id).look.o)); st.seen.forEach((v, i) => assert(E.word(st, i)));
    const s = E.finish(st, C.q.map(q => pick(q.o.map((o, i) => i))), Math.random() < .5 ? C.q.map(() => pick(st.got)) : undefined); if (E.face(st)) for (let i = 0; i < 9; i++) { if (C.ep) { if (E.round(st)) { const j = pick(E.said(st)); Math.random() < .4 ? E.ask(st, j) : E.object(st, j, pick(st.got)); } } else E.show(st, pick(st.got)); } assert(s.total >= 0 && s.total <= 110); top = Math.max(top, s.total); assert(E.ending(st) && E.rank(s.total)); { const n = E.finish(st, C.q.map(() => 0)); assert.strictEqual(n.pts, s.pts, "one answer only"); assert(n.total <= s.total && n.total >= 0); }
  }
  console.log("Casebook: ok, best clumsy score", top);
});
