/* Detective of the Multiverse engine checks: rules on one table, time travel, and whole bot-vs-bot games.
   node tests/multiverse.js [games] */
"use strict";
const E = require("../assets/multiverse.js"), D = require("../assets/multiverse-decks.js"), assert = require("assert");
const last = (st, l) => { const t = st.tl[l]; return t.boards[t.boards.length - 1].s; };

/* setup: 5-card hand, first player draws 1 and files 1 on turn one */
let st = E.newGame(D, "conan", "org", 0);
let b = last(st, 0);
assert.strictEqual(b.P[0].hand.length, 6); assert.strictEqual(b.P[0].file.length, 1);
assert.strictEqual(b.P[1].hand.length, 5); assert.strictEqual(b.P[1].file.length, 0);
assert.strictEqual(b.P[0].lv, 7); assert.strictEqual(b.P[1].lv, 6, "second player's case needs 6");
assert.strictEqual(E.toMove(st), 0);

/* deduce with the partner gives its LP in evidence; it can't deduce twice */
let r = E.act(st, 0, "deduce", { c: "pt" });
assert(!r.err); assert.strictEqual(last(r.st, 0).P[0].ev.length, 1);
assert.strictEqual(last(st, 0).P[0].ev.length, 0, "the old state is untouched");
assert.strictEqual(E.act(r.st, 0, "deduce", { c: "pt" }).err, "ptbusy");
/* Case Solved needs the solution phase */
assert.strictEqual(E.act(r.st, 0, "solve", {}).err, "notsol");
/* end turn: the next table is player 1's with their Auto phase done; the present passes */
r = E.endTurn(r.st, 0); assert(!r.err);
b = last(r.st, 0);
assert.strictEqual(b.P[1].hand.length, 6); assert.strictEqual(b.P[1].file.length, 2);
assert.strictEqual(E.toMove(r.st), 1);
st = r.st;

/* a character that just entered cannot travel; one that has been around can */
function withChar(state, l, pi, ch) {
  const t = state.tl[l], rec = t.boards[t.boards.length - 1], s = JSON.parse(JSON.stringify(rec.s));
  s.P[pi].scene.push(Object.assign({ u: 9999, k: "x", n: "Tester", lv: 1, t: "c", ap: 5000, lp: 1, st: "active", fr: false }, ch));
  t.boards[t.boards.length - 1] = { s0: rec.s0, s }; return state;
}
st = E.endTurn(st, 0).st;                 /* player 0 to move again, on ply 2 */
assert.strictEqual(E.toMove(st), 0);
withChar(st, 0, 0, { fr: true });
assert.strictEqual(E.travelTargets(st, 0, 0).length, 0, "fresh characters can't travel");
last(st, 0).P[0].scene[0].fr = false;
const tg = E.travelTargets(st, 0, 0);
assert.deepStrictEqual(tg.map(d => [d.l, d.p, d.branch]), [[0, 0, true]], "only the past table at ply 0 is player 0's");
r = E.travel(st, 0, 0, 0, 0);
assert(!r.err); assert.strictEqual(r.newL, 1, "player 0 makes L+1");
assert.strictEqual(r.st.tl[1].start, 0, "the new timeline starts from the beginning of that turn");
assert.strictEqual(last(r.st, 1).P[0].scene.length, 1, "the traveller arrived");
assert.strictEqual(last(r.st, 1).P[0].scene[0].tr, 1);
assert.strictEqual(last(r.st, 0).P[0].scene.length, 0, "and left its own table");
assert.strictEqual(E.endPly(r.st.tl[0]), 3, "leaving ended the turn on L0");
assert.strictEqual(E.toMove(r.st), 0, "the new timeline is in the past, so it is still player 0's turn");
assert.deepStrictEqual(E.required(r.st, 0).map(x => x.l), [1]);
st = E.endTurn(r.st, 1).st;
assert.strictEqual(E.toMove(st), 1, "now player 1 answers");
assert.deepStrictEqual(E.required(st, 1).map(x => x.l), [1], "L+1 is the earliest, so it must be played");
assert.deepStrictEqual(E.playable(st, 1).map(x => x.l).sort(), [0, 1], "L0 is a turn ahead but may also be played");

/* attacking the case moves exactly 1 evidence */
st = E.newGame(D, "kid", "heiji", 0);
let s0 = last(st, 0);
s0.P[1].ev.push({ u: 1, n: "ev" }, { u: 2, n: "ev" });
withChar(st, 0, 0, { ap: 1000 });
r = E.act(st, 0, "attack", { c: 0, t: "case" }); assert(!r.err);
assert.strictEqual(last(r.st, 0).P[1].ev.length, 1); assert.strictEqual(last(r.st, 0).P[0].ev.length, 1);
/* attacking an active character is not allowed */
withChar(st, 0, 1, { ap: 9000 });
assert.strictEqual(E.act(st, 0, "attack", { c: 0, t: 0 }, true).err, "tgtactive");

/* refresh happens the moment the deck runs out (manual p.20), not on the next draw */
st = E.newGame(D, "amuro", "akai", 0);
{
  const b0 = last(st, 0), P = b0.P[0];
  P.rem = P.deck.splice(0, P.deck.length - 1);          /* one card left in the deck, the rest in the Remove area */
  const remBefore = P.rem.length, oppEv = b0.P[1].ev.length;
  r = E.act(st, 0, "deduce", { c: "pt" });              /* the partner takes that last card as evidence */
  const b1 = last(r.st, 0);
  assert.strictEqual(b1.P[0].ev.length, 1);
  assert.strictEqual(b1.P[0].deck.length, remBefore, "the Remove area became the deck at once");
  assert.strictEqual(b1.P[0].rem.length, 0);
  assert.strictEqual(b1.P[1].ev.length, oppEv + 1, "and the opponent gained 1 evidence");
}

/* whole bot-vs-bot games */
const N = +process.argv[2] || 20, keys = Object.keys(D);
let finished = 0, branches = 0, worst = 0, maxTl = 0, wins = [0, 0];
for (let g = 0; g < N; g++) {
  let s = E.newGame(D, keys[g % keys.length], keys[(g + 2) % keys.length], g % 2);
  for (let turn = 0; turn < 120 && !s.over; turn++) {
    const pi = E.toMove(s), t0 = Date.now();
    let branched = false, guard = 0;
    while (!s.over && E.toMove(s) === pi && guard++ < 40) {
      const req = E.required(s, pi);
      assert(req.length, "someone must have a table to play");
      const before = s.maxL - s.minL;
      const res = E.botBoard(s, req[0].l, g % 3 ? "normal" : "easy", !branched);
      s = res.st;
      if (s.maxL - s.minL > before) { branched = true; branches++; }
    }
    worst = Math.max(worst, Date.now() - t0);
    maxTl = Math.max(maxTl, s.maxL - s.minL + 1);
    if (!s.over) assert.notStrictEqual(E.toMove(s), pi, "a bot turn ends with the present passed");
  }
  if (s.over) { finished++; wins[s.over.w]++; }
}
console.log(`ok · ${finished}/${N} games finished (wins ${wins.join("–")}) · ${branches} new timelines · up to ${maxTl} timelines · slowest bot turn ${worst} ms`);
assert(finished >= N * 0.8, "most bot games reach a winner");
