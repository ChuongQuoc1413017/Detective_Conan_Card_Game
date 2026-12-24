/* Official Rule Manual Ver.2.7 changes:
   1. Refresh (p.20): "remove N cards from the top of the deck" removes what is there; if the deck runs out it refreshes and
      the rest is not removed. "You may remove N … if you do" and ability costs can't be used with fewer than N cards.
   2. Icons (p.24): the new "case has only this color" icon (事件○のみ), and "or" colors on the case icon.
   node tests/rules27.js */
"use strict";
const { load, expectFinish, finish } = require("./harness");
expectFinish();
const EXPOSE = "window.__r27={G:function(v){if(v!==undefined)G=v;return G},mkP:mkP,runSteps:runSteps,costPayable:costPayable,holds:holds,draw:draw};";
const ctx = load({ practice: true, patch: s => s.replace("window.__practice={", EXPOSE + "window.__practice={") });
const T = ctx.__r27, F = ctx.ConanFx, D = ctx.CONAN_CARDS.cards;
let bad = 0, uid = 9000;
const check = (name, ok, info) => { console.log((ok ? "ok   " : "FAIL ") + name + (ok ? "" : " " + (info || ""))); if (!ok) bad++; };
const plain = lv => ({ t: "c", n: "Dummy " + lv, jnames: ["ダミー"], jt: [], col: ["白"], lv, ap: 1000, lp: 1, fx: [], uid: ++uid, custom: true });
const def = colors => ({ custom: true, name: "t", partner: { n: "P", lp: 1, col: ["白"] }, caseColors: colors, caseTags: [], caze: { n: "C", lv: [7, 6] }, cards: [] });
function board(deckSize, remSize, colors) {
  const G = { p: [T.mkP(0, def(colors || ["白"])), T.mkP(1, def(["白"]))], turn: 4, cur: 0, log: [], sim: true, bot: ["normal", "normal"], over: null };
  T.G(G);
  for (const p of G.p) { p.deck = []; p.rem = []; for (let i = 0; i < 20; i++) p.deck.push(plain(1)); }
  const me = G.p[0];
  me.deck = []; for (let i = 0; i < deckSize; i++) me.deck.push(plain(2));
  for (let i = 0; i < remSize; i++) me.rem.push(plain(3));
  return G;
}

(async () => {
  const src = { n: "Test source", uid: 1 };

  /* remove 3 with only 2 in the deck: both go, then refresh; the third is not taken from the new deck */
  let G = board(2, 4), me = G.p[0], opp = G.p[1];
  await T.runSteps(me, src, [{ op: "mill", n: 3 }], {});
  check("short deck: refresh after removing what is there", me.rem.length === 0 && me.deck.length === 6, `deck ${me.deck.length} rem ${me.rem.length}`);
  check("short deck: the removed cards were shuffled into the new deck", me.deck.filter(c => c.lv === 2).length === 2);
  check("short deck: the opponent gains 1 evidence from the refresh", opp.ev.length === 1);

  /* drawing when the deck is already empty: refresh first, never a missing card */
  G = board(0, 5); me = G.p[0]; T.draw(me, 2);
  check("empty deck: a draw refreshes first and gives real cards", me.hand.length === 2 && me.hand.every(Boolean) && me.deck.length === 3 && G.p[1].ev.length === 1, `hand ${me.hand.map(c => !!c)} deck ${me.deck.length}`);

  /* remove 3 with plenty of cards: exactly 3, no refresh */
  G = board(10, 0); me = G.p[0];
  await T.runSteps(me, src, [{ op: "mill", n: 3 }], {});
  check("full deck: exactly 3 removed", me.deck.length === 7 && me.rem.length === 3);

  /* "may remove 3. If you do, draw 1." with 2 cards: can't be done, so nothing happens */
  G = board(2, 4); me = G.p[0];
  await T.runSteps(me, src, [{ op: "mill", n: 3, opt: true }, { op: "draw", n: 1, ifDid: true }], {});
  check("'may remove N, if you do' needs N cards", me.deck.length === 2 && me.rem.length === 4 && me.hand.length === 0, `deck ${me.deck.length} rem ${me.rem.length} hand ${me.hand.length}`);

  /* ability cost: remove 3 from the deck */
  G = board(3, 1); me = G.p[0];
  check("cost: exactly N cards in the deck can pay", T.costPayable(me, src, { c: "mill", n: 3 }) === true);
  G = board(2, 1); me = G.p[0];
  check("cost: fewer than N cards can't pay", T.costPayable(me, src, { c: "mill", n: 3 }) === false);

  /* icons */
  const conds = num => { const c = D.find(x => x.card_num === num); return JSON.stringify(F.parse(c)); };
  check("B03050 reads 【事件白or赤】 as 'white or red'", conds("B03050").includes('{"c":"caseColorAny","colors":"白赤"}'));
  G = board(5, 0, ["白"]); me = G.p[0];
  check("only-white icon holds for a white case", T.holds({ c: "caseOnly", colors: "白" }, me, src, {}) === true);
  G = board(5, 0, ["白", "黄"]); me = G.p[0];
  check("only-white icon fails for a white and yellow case", T.holds({ c: "caseOnly", colors: "白" }, me, src, {}) === false);
  check("white-or-red icon holds for a white and yellow case", T.holds({ c: "caseColorAny", colors: "白赤" }, me, src, {}) === true);
  G = board(5, 0, ["黄"]); me = G.p[0];
  check("white-or-red icon fails for a yellow case", T.holds({ c: "caseColorAny", colors: "白赤" }, me, src, {}) === false);

  console.log(bad ? `${bad} FAILED` : "OK");
  finish();
  if (bad) process.exitCode = 1;
})();
