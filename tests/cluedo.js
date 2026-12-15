/* Conan: Cluedo Edition engine checks: setup, the board, suggestions, accusations, and whole four-bot games.
   node tests/cluedo.js [games] */
"use strict";
const E = require("../assets/cluedo.js"), D = require("../assets/multiverse-decks.js"), assert = require("assert");
const GAMES = +process.argv[2] || 200;
const KEYS = ["conan", "org", "heiji", "kid", "akai", "amuro"];
const truth = (st, c, h) => h === 4 ? st.cf.includes(c) : st.P[h].clues.includes(c);

/* setup: 20 clue cards, one of each kind in the case file, 17 dealt 5/4/4/4; nobody's knowledge is wrong */
let st = E.newGame(D, ["conan", "org", "heiji", "kid"], 0, [null, "normal", "normal", "normal"]);
assert.deepStrictEqual(st.cf.map(E.cat), [0, 1, 2]);
const all = st.cf.concat(...st.P.map(P => P.clues)).sort((a, b) => a - b);
assert.deepStrictEqual(all, Array.from({ length: 20 }, (_, i) => i), "every clue card is used once");
assert.deepStrictEqual(st.P.map(P => P.clues.length), [5, 4, 4, 4]);
assert.strictEqual(st.turn, 0);
assert.strictEqual(st.P[0].lv, 7 + E.RULES.evPlus); assert.strictEqual(st.P[1].lv, 6 + E.RULES.evPlus, "only the first player's case needs the higher number");
assert.strictEqual(st.P[0].file.length, 1, "the first player files 1 card on turn one");

/* the board: you start at Café Poirot (bottom middle) and move one room at a time; HQ is the middle */
assert.deepStrictEqual(E.adj(st.pos[0]).sort(), [4, 6, 8]);
assert.strictEqual(E.act(st, 0, "move", { cell: 0 }), "far");
assert.strictEqual(E.canSuggest(st, 0), "nolead", "no suggestion before a lead");
assert.strictEqual(E.act(st, 0, "move", { cell: 8 }), "");
assert.strictEqual(st.pos[0], 8); assert.strictEqual(st.P[0].leads, 1, "walking into a room gives a lead");
assert.strictEqual(E.act(st, 0, "move", { cell: 5 }), "moved", "one move a turn");
assert.strictEqual(E.act(st, 0, "accuse", { s: 0, t: 6, p: 12 }), "nothq", "accusations only at the HQ");

/* a suggestion: the first player after you who holds a named card shows one; players before them could not */
const sg = E.startSuggest(st, 0, 1, 7);
assert(!sg.err); assert.strictEqual(st.P[0].leads, 0);
assert.deepStrictEqual(sg.cards, [1, 7, 19]);
for (let k = 1; k < 4; k++) {
  const j = k % 4, has = st.P[j].clues.some(c => sg.cards.includes(c));
  if (sg.j === j) { assert(has); break; }
  assert(!has, "a player who passed holds none of the cards");
}
if (sg.j >= 0) { const shown = E.botShow(st, sg.j, sg); E.finishSuggest(st, sg, shown); assert.strictEqual(st.know[0][shown][sg.j], 1); }
assert.strictEqual(E.canSuggest(st, 0), "nolead");
/* a suggestion can name any place, not only the room you stand in */
{
  const s2 = E.newGame(D, ["conan", "org", "heiji", "kid"], 0, [null, "normal", "normal", "normal"]);
  s2.P[0].leads = 1;
  const g2 = E.startSuggest(s2, 0, 2, 8, 12);
  assert(!g2.err); assert.deepStrictEqual(g2.cards, [2, 8, 12], "the chosen place is used");
  s2.P[0].leads = 1; s2.P[0].sug = 0;
  assert.strictEqual(E.startSuggest(s2, 0, 2, 8, 6).err, "pick", "a place must be a place card");
}
/* questioning is private: who could not answer, and who showed a card, is only in the asker's log */
st.log.filter(l => /can't disprove|Nobody could|showed you|You showed/.test(l.en)).forEach(l => assert.notStrictEqual(l.to, -1, "answers are private"));
/* West passed if someone after West answered: North and East must not have learned that from the questioning */
if (sg.j > 1) for (const x of [2, 3]) if (x !== sg.j) sg.cards.forEach(c => { if (!st.P[x].clues.includes(c)) assert.notStrictEqual(st.know[x][c][1], -1, "others don't learn who passed"); });
/* one suggestion a turn, even with another lead */
st.P[0].leads = 1;
assert.strictEqual(E.canSuggest(st, 0), "sugdone");
/* the Auto phase files 1 card */
const f1 = st.P[1].file.length; E.endTurn(st); assert.strictEqual(st.P[1].file.length, f1 + E.RULES.filePer);

/* a wrong accusation does not knock you out; a right one wins */
st = E.newGame(D, ["conan", "org", "heiji", "kid"], 0, [null, "normal", "normal", "normal"]);
st.pos[0] = 4;
const wrong = { s: st.cf[0], t: st.cf[1], p: st.cf[2] === 19 ? 18 : 19 };
assert.strictEqual(E.act(st, 0, "accuse", wrong), "");
assert(!st.over && st.P[0].accused && !st.P[0].out);
assert.strictEqual(E.act(st, 0, "accuse", wrong), "accused");
st.pos[0] = 7; st.P[0].moved = false;
assert.strictEqual(E.act(st, 0, "move", { cell: 8 }), ""); assert.strictEqual(st.P[0].leads, 0, "no leads after a wrong accusation");
st = E.newGame(D, ["conan", "org", "heiji", "kid"], 2, [null, "normal", "normal", "normal"]);
assert.strictEqual(st.turn, 2);
st.pos[2] = 4;
assert.strictEqual(E.act(st, 2, "accuse", { s: st.cf[0], t: st.cf[1], p: st.cf[2] }), "");
assert.deepStrictEqual(st.over, { w: 2, why: "accuse" });

/* whole games: they end, no card is lost, nobody "knows" something false, and no seat is favoured */
for (const lv of ["easy", "normal"]) {
  const wins = [0, 0, 0, 0], why = {};
  let rounds = 0;
  for (let g = 0; g < GAMES; g++) {
    const keys = KEYS.slice().sort(() => Math.random() - 0.5).slice(0, 4);
    st = E.newGame(D, keys, g % 4, [lv, lv, lv, lv]);
    let n = 0;
    while (!st.over && n++ < 400) E.botTurn(st, st.turn);
    assert(st.over, "the game ends");
    wins[st.over.w]++; why[st.over.why] = (why[st.over.why] || 0) + 1; rounds += st.round;
    st.P.forEach(P => assert.strictEqual(P.deck.length + P.hand.length + P.file.length + P.ev.length + P.rem.length + P.scene.length, 40, "no card is lost"));
    for (let pi = 0; pi < 4; pi++) for (let c = 0; c < 20; c++) for (let h = 0; h < 5; h++) {
      const v = st.know[pi][c][h];
      if (v === 1) assert(truth(st, c, h), "known holders are right");
      if (v === -1) assert(!truth(st, c, h), "ruled-out holders are right");
    }
    if (st.over.why === "accuse") {
      /* a winning accusation is proven, or a fair guess: at most 4 answers were left and the right one was among them */
      const op = E.open3(st, st.over.w);
      assert(op[0].length * op[1].length * op[2].length <= 4 && op.every((list, i) => list.includes(st.cf[i])), "accusations are proven or close guesses");
    }
  }
  console.log(lv, "bots:", GAMES, "games, wins by seat", wins, why, "avg rounds", (rounds / GAMES).toFixed(1));
  if (GAMES >= 200) wins.forEach(w => assert(w > GAMES * 0.14, "no seat wins far less than the others"));
}
console.log("Cluedo Edition: all checks passed.");
