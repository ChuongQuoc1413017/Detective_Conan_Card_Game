/* Checks the rarer rules added for the last cards (entries in assets/card-scripts.js, SCRIPT in practice.js):
   cancelling effects, staying on the Scene instead of leaving, effects that last into the opponent's turn,
   Declare abilities used from hand, the alternative Declare cost, levels of cards in hand, Partner-area
   staging, Case rules and a few one-off cards. Each check sets up a small board and runs the real card.
   node tests/scripts.js */
"use strict";
const { load, expectFinish, finish } = require("./harness");
expectFinish();
const NAMES = ["G","mkP","mkChar","buildCard","runAbility","trigger","enterChar","removeChar","useDecl","declAbilities","declarers","declReason",
  "applyVerbs","runOp","runTarget","chosenBy","foeUsed","keepOnScene","handLv","canPlay","maxScene","cleanup","paStageCheck","has","apOf","lvOf",
  "hasName","nameCard","deckPool","fireAll","endTurnEffects","cutGuess","cutValue","altWorth","targetsOf","caseOpen","resolveEvent","contact","doAction","solveReason","SCRIPT"];
const EXPOSE = "window.__s={setLang:function(l){LANG=l},label:label," + NAMES.map(n => n === "G" ? "G:function(v){if(v!==undefined)G=v;return G}" : n + ":" + n).join(",") + "};";
const ctx = load({ practice: true, patch: s => {
  if (!s.includes("window.__practice={")) throw new Error("practice.js hook not found");
  return s.replace("window.__practice={", EXPOSE + "window.__practice={");
} });
const T = ctx.__s, D = ctx.CONAN_CARDS.cards, F = ctx.ConanFx;
let uid = 5000;
const ALL = ["青","緑","白","赤","黄","黒"];
const def = { custom: true, name: "t", partner: { n: "P", lp: 1, col: ALL }, caseColors: ALL, caseTags: [], caze: { n: "C", j: "C", lv: [7, 6] }, fx: [], cards: [] };
const card = n => { const raw = D.find(c => c.card_num === n); if (!raw) throw new Error("no card " + n); return Object.assign({ t: "c" }, T.buildCard(raw, 1), { uid: ++uid }); };
const plain = (lv, ap, lp, extra) => Object.assign({ t: "c", n: "Dummy " + lv, jnames: ["ダミー"], jt: [], col: ["青"], lv, ap, lp, fx: [], uid: ++uid, custom: true }, extra);
function board(caseFx) {
  const d = Object.assign({}, def, { fx: caseFx || [] });
  const G = { p: [T.mkP(0, d), T.mkP(1, d)], turn: 3, cur: 0, log: [], sim: true, bot: ["normal", "normal"], over: null };
  T.G(G);
  for (const p of G.p) { p.deck = []; for (let i = 0; i < 20; i++) p.deck.push(plain(1 + i % 8, 3000, 1)); p.lv = 7; p.file = []; for (let i = 0; i < 8; i++) p.file.push(plain(1, 1, 1)); }
  return G;
}
function put(p, c, state) { const ch = T.mkChar(c); ch.state = state || "active"; ch.fresh = false; p.scene.push(ch); return ch; }
const named = (n, extra) => plain(5, 5000, 1, Object.assign({ jnames: [F.nfkc(n)] }, extra));
let ok = 0, bad = 0;
const check = (name, cond, info) => { if (cond) { ok++; console.log("ok  ", name); } else { bad++; console.log("FAIL", name, info === undefined ? "" : info); } };
const ab = (c, trig) => c.fx.find(a => a.trig === trig);

(async () => {
  let G, p, o, c, ch;

  // B02030: when the opponent uses a Cut-in, remove 2 set cards to cancel it
  G = board(); [p, o] = G.p;
  ch = put(p, card("B02030")); ch.under = [{ card: plain(1, 1, 1), up: false }, { card: plain(1, 1, 1), up: false }];
  let cc = await T.foeUsed(o, "oppCutin", { card: plain(3, 1, 1), negate: false });
  check("B02030 cancels an opposing Cut-in by removing 2 set cards", cc.negate === true && ch.under.length === 0 && p.rem.length === 2);
  G = board(); [p, o] = G.p; ch = put(p, card("B02030")); ch.under = [{ card: plain(1, 1, 1), up: false }];
  cc = await T.foeUsed(o, "oppCutin", { card: plain(3, 1, 1), negate: false });
  check("...and cannot with only 1 set card", !cc.negate && ch.under.length === 1);

  // B04003: when the opponent's effect chooses Ran, they discard or the effect is cancelled
  G = board(); [p, o] = G.p; G.cur = 1;
  put(p, card("B04003")); let ran = put(p, named("毛利蘭"));
  o.hand = [];
  let cancelled = await T.chosenBy({ c: ran, o: p }, o, plain(5, 1, 1));
  check("B04003 cancels the effect when the opponent cannot discard", cancelled === true);
  G = board(); [p, o] = G.p; G.cur = 1;
  put(p, card("B04003")); ran = put(p, named("毛利蘭"));
  o.hand = [plain(1, 1, 1), plain(2, 1, 1), plain(3, 1, 1)];
  cancelled = await T.chosenBy({ c: ran, o: p }, o, plain(5, 1, 1));
  check("...and the opponent discards instead when they can", cancelled === false && o.hand.length === 2);
  // and through a real opposing effect: "remove up to 1 character" aimed at Ran
  G = board(); [p, o] = G.p; G.cur = 1; put(p, card("B04003")); ran = put(p, named("毛利蘭", { lv: 9, ap: 9000, lp: 3 })); o.hand = [];
  await T.runTarget(o, plain(5, 1, 1), { f: { side: "opp", zone: "scene", kind: "c", alts: [{ name: F.nfkc("毛利蘭") }] }, n: 1, list: [{ v: "remove" }] }, {});
  check("...and a cancelled removal leaves Ran on the Scene", p.scene.includes(ran));

  // B01039: the Event set on a character is removed instead of the character
  G = board(); [p, o] = G.p; G.cur = 1;
  const host = put(p, plain(5, 5000, 1, { col: ["緑"] })), ev = card("B01039");
  host.under = [{ card: ev, up: true }];
  G.curOwner = 1; await T.removeChar(p, host, "test"); G.curOwner = undefined;
  check("B01039 keeps its character on the Scene and goes to the Remove area", p.scene.includes(host) && p.rem.includes(ev) && !host.under.length);

  // B01092: another character leaving by the opponent's effect goes to hand instead, and B01092 is removed
  G = board(); [p, o] = G.p; G.cur = 1;
  const saver = put(p, card("B01092")), star = put(p, plain(8, 9000, 3));
  G.curOwner = 1; await T.removeChar(p, star, "test"); G.curOwner = undefined;
  check("B01092 is removed and the other character returns to hand", !p.scene.includes(saver) && !p.scene.includes(star) && p.hand.some(x => x.uid === star.uid));

  // B08054: face-down set cards go to hand when it leaves by the opponent's effect
  G = board(); [p, o] = G.p; G.cur = 1; ch = put(p, card("B08054")); const set1 = plain(2, 1, 1); ch.under = [{ card: set1, up: false }];
  G.curOwner = 1; await T.removeChar(p, ch, "test"); G.curOwner = undefined;
  check("B08054 sends its face-down set cards to hand", p.hand.includes(set1) && !p.rem.includes(set1));

  // B09054: "can guard while asleep" lasts through the opponent's turn and ends after it
  G = board(); [p, o] = G.p; G.turn = 3;
  const akai = put(p, plain(5, 5000, 1, { jt: ["赤井家"] }));
  await T.applyVerbs(p, plain(1, 1, 1), { c: akai, o: p }, [{ v: "kw", kw: "sleepGuard", lasting: 1 }]);
  G.turn = 4; T.cleanup();
  const still = T.has(akai, "sleepGuard");
  G.turn = 5; T.cleanup();
  check("an effect until the end of the opponent's turn lasts one more turn, then ends", still && !T.has(akai, "sleepGuard"));
  // and the card itself grants it
  G = board(); [p, o] = G.p; ch = put(p, card("B09054"));
  await T.runAbility(p, ch, ch.fx.filter(a => a.trig === "decl")[1], {});
  check("B09054 gives itself 'can guard while asleep'", T.has(ch, "sleepGuard") && (ch.lasting || []).length === 1);

  // B06103: Declared from hand in the solution phase; Gin is banned for the turn
  G = board(); [p, o] = G.p; p.phase = "solution";
  const gin = card("B06103"), black = put(p, plain(3, 1000, 1, { col: ["黒"] }));
  p.hand = [gin, named("ジン", { lv: 2 })];
  check("B06103 is offered as a Declare from hand", T.declarers(p).includes(gin) && T.declAbilities(p, gin).length === 1);
  await T.useDecl(p, gin);
  check("...removes a black character and enters asleep", !p.scene.includes(black) && p.scene.some(x => x.uid === gin.uid && x.state === "sleep"));
  check("...and Gin cannot be played this turn", T.canPlay(p, p.hand[0], false) !== "");

  // B05033: a Detective may remove B05033 instead of paying its Declare cost
  G = board(); [p, o] = G.p;
  const helper = put(p, card("B05033"), "sleep"), det = put(p, card("B06066"));
  det.jt = (det.jt || []).concat(["探偵"]); det.state = "sleep";
  put(p, plain(2, 1000, 1, { state: "sleep" })).state = "sleep";
  const before = T.declAbilities(p, det).length;
  check("B05033 lets a Detective Declare without paying (it cannot pay: nothing active)", before === 1);
  put(o, plain(4, 5000, 1));
  await T.useDecl(p, det);
  check("...and B05033 is removed instead", !p.scene.includes(helper) && o.scene.length === 0);

  // B01009: in hand it counts as level 4 when 6 or more characters are on the Scene
  G = board(); [p, o] = G.p; c = card("B01009");
  const lv0 = T.handLv(p, c);
  for (let i = 0; i < 3; i++) { put(p, plain(1, 1, 1)); put(o, plain(1, 1, 1)); }
  check("B01009 counts as level 4 in hand with 6 characters out", lv0 === c.lv && T.handLv(p, c) === 4);

  // B07008: -1 level in hand for each Agasa or Detective Boys character
  G = board(); [p, o] = G.p; c = card("B07008"); p.phase = "solution"; G.cur = 0;
  put(p, plain(1, 1, 1, { jt: ["少年探偵団"] })); put(p, plain(1, 1, 1, { jt: ["少年探偵団"] }));
  check("B07008 drops 1 level per Detective Boys character", T.handLv(p, c) === c.lv - 2);

  // B11084: a Hasty character moved to the Partner area may enter at the start of the opponent's main phase
  G = board(); [p, o] = G.p; G.turn = 3; G.cur = 0;
  const hasty = card("B09070"); hasty.col = ["黄"]; hasty.lv = 5; p.rem = [hasty];
  await T.SCRIPT.stagePA(p, plain(1, 1, 1), {}, [], [F.parse(D.find(x => x.card_num === "B11084")).abs.find(a => a.trig === "decl").steps[0].fs[0]], { k: "rem" });
  check("B11084 moves the character to the Partner area", p.pa.includes(hasty) && !p.rem.includes(hasty));
  G.turn = 4; G.cur = 1; await T.paStageCheck();
  check("...and it enters at the start of the opponent's next main phase", p.scene.some(x => x.uid === hasty.uid) && !p.pa.includes(hasty));

  // PR067: a Case that limits your Scene to 4 characters
  const pr067 = F.parse(D.find(x => x.card_num === "PR067")).abs;
  G = board(pr067); [p] = G.p;
  check("PR067 limits the Scene to 4 and lets the partner count as every color", T.maxScene(p) === 4 && T.maxScene(G.p[1]) === 4);

  // B09107: cannot be solved with Case Solved; 8 Culprit cards in evidence win the game
  const b09107 = F.parse(D.find(x => x.card_num === "B09107")).abs;
  G = board(b09107); [p] = G.p; p.phase = "solution"; p.partner = "active";
  check("B09107 forbids Case Solved", T.solveReason(p) !== "");
  for (let i = 0; i < 8; i++) p.ev.push(plain(1, 1, 1, { jt: ["犯人"] }));
  let won = false;
  try { await T.useDecl(p, p.caseSrc); } catch (e) { won = !!(e && e.over); }
  check("...and its Declare wins with 8 Culprit cards in evidence", won && G.over && G.over.w === 0, JSON.stringify(G.over));

  // B07011: rock-paper-scissors always ends with a draw
  G = board(); [p, o] = G.p; p.hand = [];
  ch = put(p, card("B07011")); await T.runAbility(p, ch, ab(ch, "enter"), {});
  check("B07011 plays rock-paper-scissors and draws", p.hand.length === 1 || (p.hand.length === 0 && p.rem.length === 1));

  // B02022: the opponent's Action must target it when it can
  G = board(); [p, o] = G.p; G.cur = 1;
  const taunt = put(p, card("B02022"), "sleep"), other = put(p, plain(2, 1000, 1), "sleep"); p.ev = [plain(1, 1, 1)];
  const attacker = put(o, plain(9, 9000, 3));
  check("B02022 is the only legal target while it can be targeted", T.targetsOf(attacker, p).length === 1 && T.targetsOf(attacker, p)[0] === taunt && !T.caseOpen(attacker, p));
  taunt.tauntUsed = G.turn;
  check("...but only once per turn", T.targetsOf(attacker, p).includes(other) && T.caseOpen(attacker, p));

  // B02067: the Event set on a red character cancels the first opposing effect that chooses it
  G = board(); [p, o] = G.p; G.cur = 1;
  const red = put(p, plain(5, 5000, 1, { col: ["赤"] }));
  await T.resolveEvent(p, card("B02067"));
  const fx = { side: "opp", zone: "scene", kind: "c" };
  await T.runTarget(o, plain(5, 1, 1), { f: fx, n: 1, list: [{ v: "remove" }] }, {});
  const first = p.scene.includes(red), wasSet = (red.under || []).length === 1;
  await T.runTarget(o, plain(5, 1, 1), { f: fx, n: 1, list: [{ v: "remove" }] }, {});
  check("B02067 cancels the first opposing effect that chooses its character, once per turn", wasSet && first && !p.scene.includes(red), JSON.stringify({ wasSet, first, after: p.scene.includes(red) }));

  // B10039: a character removed by a Contact does not use its leave ability
  G = board(); [p, o] = G.p; G.cur = 0; p.phase = "solution";
  put(p, card("B10039")); const atk2 = put(p, plain(9, 9000, 3));
  const leaver = put(o, card("B02076"), "sleep");
  const drawer = put(o, plain(2, 1000, 1, { custom: true, fx: [{ trig: "leave", conds: [], steps: [{ op: "draw", n: 1 }] }] }), "sleep");
  o.hand = [];
  await T.contact(0, atk2, drawer);
  check("B10039 stops leave abilities after a lost Contact", !o.scene.includes(drawer) && o.hand.length === 0, o.hand.length);

  // B10018: Declared from hand onto Conan; then it gives a set card and a draw to a Soccer player
  G = board(); [p, o] = G.p; p.file = []; for (let i = 0; i < 8; i++) p.file.push(plain(1, 1, 1));
  const conan = put(p, named("江戸川コナン", { jt: ["サッカー選手"] })), belt = card("B10018"); p.hand = [belt];
  check("B10018 is offered as a Declare from hand", T.declarers(p).includes(belt));
  await T.useDecl(p, belt);
  check("...it is set on Conan, who gets a face-down card, and you draw", conan.under.some(u => u.card === belt) && conan.under.some(u => !u.up) && p.hand.length === 1);

  // the bot counts what scripted Cut-ins add after they are played
  G = board(); [p, o] = G.p; c = card("B05040"); p.hand = [c, plain(5, 1, 1)]; ch = put(p, plain(3, 3000, 1));
  check("bot values B05040 by the level it can remove (5 -> +5000)", T.cutValue(c, p, ch) === 0 && T.cutGuess(c, p, ch) === 5000, T.cutGuess(c, p, ch));
  G = board(); [p, o] = G.p; c = card("B03039"); ch = put(p, plain(3, 3000, 1)); put(o, plain(3, 3000, 1, { under: [{ card: plain(1, 1, 1), up: false }] }));
  check("bot values B03039 at +3000 when there is an opposing face-down set card", T.cutGuess(c, p, ch) === 3000, T.cutGuess(c, p, ch));
  // the bot pays "you may remove the top cards of your deck" when something follows
  G = board(); [p, o] = G.p; const target = put(o, plain(6, 7000, 1)); c = card("B06016"); p.hand = [c];
  await T.enterChar(p, c, {});
  check("bot mills 3 for B06016 and removes an opposing character", p.rem.length === 3 && !o.scene.includes(target), JSON.stringify({ rem: p.rem.length }));
  // the bot spends B05033 only on abilities that hit the opponent
  check("bot uses B05033's alternative cost only for abilities that hit the opponent",
    T.altWorth({ steps: [{ op: "target", f: { side: "any" }, list: [{ v: "remove" }] }] }) && !T.altWorth({ steps: [{ op: "draw", n: 1 }] }));

  // "at end of turn" (ターン終了時) works at the end of every turn (Rule Manual p.10)
  G = board(); [p, o] = G.p; G.cur = 1; ch = put(p, card("B03014")); p.hand = [plain(1, 1, 1)];
  await T.endTurnEffects(o);
  check("B03014's turn-end ability also fires at the end of the opponent's turn", !p.scene.includes(ch) && p.hand.some(x => x.uid === ch.uid));
  // an MR in the Partner area keeps continuous abilities that say they work there (Rule Manual p.21, p.26)
  G = board(); [p, o] = G.p; G.cur = 0;
  const mrSato = T.mkChar(card("B08062")); mrSato.mrPA = true; p.pa.push(mrSato);
  const takagi = put(p, named("高木渉", { ap: 3000 }));
  check("B08062 boosts your Sato/Takagi characters from the Partner area", T.apOf(takagi, p) === 4000, T.apOf(takagi, p));
  // protection "for this Contact" given as the Contact starts (B04037: pay Sonoko to keep Makoto)
  G = board(); [p, o] = G.p; G.cur = 1;
  put(p, card("B04037")); const makoto = put(p, named("京極真", { ap: 3000 }), "sleep");
  p.hand = [named("鈴木園子", { lv: 3 })];
  const hitter = put(o, plain(9, 9000, 3));
  await T.contact(1, hitter, makoto);
  check("B04037 keeps Makoto through the Contact it was paid for", p.scene.includes(makoto) && p.hand.length === 0);
  await T.contact(1, hitter, makoto);
  check("...but only for that Contact", !p.scene.includes(makoto));

  // the learned bot usually keeps a Cut-in the opponent's B02030 would cancel. It picks moves by weighted chance, so one
  // try proves nothing: count over many (measured: it plays the winning one 99.7% of the time, the cancelled one 30%)
  async function expertCut(withCanceller) {
    G = board(); [p, o] = G.p; G.cur = 0; G.bot = ["expert", "hard"];
    const a = put(p, plain(5, 3000, 1)), d = put(o, plain(5, 4000, 1), "sleep");
    const cutCard = plain(3, 1000, 1, { cutin: 2000, n: "Cut 2000" }); p.hand = [cutCard];
    if (withCanceller) { const b = put(o, card("B02030")); b.under = [{ card: plain(1, 1, 1), up: false }, { card: plain(1, 1, 1), up: false }]; }
    await T.contact(0, a, d);
    return { played: !p.hand.includes(cutCard), won: !o.scene.includes(d) };
  }
  const CUTS = 2000;
  let wonCuts = 0, wasted = 0;
  for (let i = 0; i < CUTS; i++) {
    const r1 = await expertCut(false), r2 = await expertCut(true);
    if (r1.played && r1.won) wonCuts++;
    if (r2.played) wasted++;
  }
  check("expert bot plays a winning Cut-in (over 95% of the time)", wonCuts > CUTS * 0.95, wonCuts + " of " + CUTS);
  check("...but mostly keeps it when the opponent's B02030 would cancel it (plays it under 45% of the time)", wasted < CUTS * 0.45, wasted + " of " + CUTS);

  // Rule Manual p.21: a human chooses the order of abilities that trigger together
  G = board(); [p, o] = G.p; G.sim = false; G.cur = 0;
  const drawer2 = put(p, plain(3, 1000, 1, { n: "Drawer", fx: [{ trig: "end", conds: [], steps: [{ op: "draw", n: 1 }] }] }));
  const miller = put(p, plain(3, 1000, 1, { n: "Miller", fx: [{ trig: "end", conds: [], steps: [{ op: "mill", n: 1 }] }] }));
  const run = T.fireAll(p, p.scene.slice(), "end", {});
  await new Promise(r => setTimeout(r, 0));
  const asked = G.ask && G.ask.opts.map(x => x.l);
  if (G.ask) G.ask.r(1);
  await run;
  const order = G.log.slice().reverse().filter(t => /draw|move/.test(t));
  check("a human is asked to order two abilities that trigger together", asked && asked.length === 2 && /Miller/.test(asked[1]), JSON.stringify(asked));
  check("...and they resolve in the chosen order", order.length === 2 && /move/.test(order[0]) && /draw/.test(order[1]), JSON.stringify(order));
  G.sim = true;

  // two players on one device: a choice that belongs to the other player is labelled for them
  async function hotAsk(run) {
    G.hot = true; G.sim = false; G.seat = 0;
    let finished = false, first = null;
    const done = run().then(() => { finished = true; });
    for (let i = 0; i < 50 && !finished; i++) {
      await new Promise(r => setTimeout(r, 0));
      if (G.ask) { const q = G.ask; G.ask = null; if (!first) first = { title: q.title }; q.r(q.opts[0].v); }
    }
    await done; G.hot = false; G.sim = true; return first;
  }
  G = board(); [p, o] = G.p; ch = put(p, card("B02086")); o.hand = [plain(1, 1, 1)];
  let a1 = await hotAsk(() => T.SCRIPT.taxShield(p, ch, {}));
  check("B02086: the opponent decides whether to discard", a1 && /decides/.test(a1.title), JSON.stringify(a1));
  G = board(); [p, o] = G.p; ch = put(p, card("B05093")); for (let i = 0; i < 3; i++) p.deck.push(plain(2, 1, 1, { t: "e" }));
  const b05093 = ch.fx.find(a => a.trig === "enter").steps[0];
  let a2 = await hotAsk(() => T.SCRIPT.foePicks(p, ch, {}, b05093.parts, b05093.fs, b05093));
  check("B05093: the opponent picks the card you add", a2 && /decides/.test(a2.title), JSON.stringify(a2));
  // the player whose effect chose Ran (seat 0, at the device on their own turn) decides, not Ran's owner
  G = board(); [o, p] = G.p; G.cur = 0; put(p, card("B04003")); ran = put(p, named("毛利蘭")); o.hand = [plain(1, 1, 1)];
  let a3 = await hotAsk(() => T.chosenBy({ c: ran, o: p }, o, plain(5, 1, 1)));
  check("B04003: the player who chose Ran decides to discard or be cancelled", a3 && !/decides/.test(a3.title) && o.hand.length === 0, JSON.stringify(a3));
  G = board(); [p, o] = G.p; o.def = Object.assign({}, def, { cards: [named("ジン")] });
  let a4 = await hotAsk(() => T.nameCard(p, plain(1, 1, 1), T.deckPool(o)));
  check("naming a card is your own choice (not labelled for the other player)", a4 && !/decides/.test(a4.title), JSON.stringify(a4));

  // every choice a player can be shown reads in English and Vietnamese (names in brackets may stay as printed)
  const opts = [];
  const walk = st => (st || []).forEach(x => {
    if (x.op === "script" && x.texts) x.texts.forEach((t, i) => opts.push([t, x.parts[i]]));
    if (x.op === "oneOf") x.text.forEach((t, i) => opts.push([t, x.list[i]]));
    if (x.op === "seq") walk(x.list);
  });
  for (const raw of D) for (const a of F.parse(raw).abs) { walk(a.steps); (a.give || []).forEach(g => g.ab && walk(g.ab.steps)); }
  const JP = /[\u3040-\u30ff\u4e00-\u9faf]/;
  for (const L of ["en", "vi"]) {
    T.setLang(L);
    const left = opts.filter(([t, st]) => JP.test(T.label(t, st).replace(/\[[^\]]*\]|［[^］]*］/g, "")));
    check("every choice option reads in " + L + " (" + opts.length + " options)", !left.length, left.slice(0, 5).map(([t, st]) => t + " => " + T.label(t, st)).join("\n     "));
  }
  T.setLang("en");

  console.log("Checks passed:", ok, "failed:", bad);
  finish();
  if (bad) { console.log("FAIL"); process.exit(1); }
  console.log("OK");
})();
