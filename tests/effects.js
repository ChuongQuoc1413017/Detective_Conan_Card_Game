/* Card effects compared with their printed text: "you may do A and B" is all or nothing, a cost must be paid in full
   and as worded, "remove 2 ..., if you do" needs 2, hidden evidence stays hidden, and so on.
   Each check sets up a small board and runs the real card. node tests/effects.js */
"use strict";
const { load, expectFinish, finish } = require("./harness");
expectFinish();
const NAMES = ["G","mkP","mkChar","buildCard","runAbility","trigger","enterChar","removeChar","useDecl","declAbilities","declarers","declReason",
  "applyVerbs","runOp","runTarget","chosenBy","foeUsed","keepOnScene","handLv","canPlay","maxScene","cleanup","paStageCheck","has","apOf","lvOf",
  "hasName","nameCard","deckPool","fireAll","endTurnEffects","cutGuess","cutValue","altWorth","targetsOf","caseOpen","resolveEvent","contact","doAction","solveReason","SCRIPT"];
const EXPOSE = "window.__s={setPick:function(f){pick=f},getPick:function(){return pick},flushQueues:flushQueues,abilityDesc:abilityDesc,snipe:snipe,onEnter:onEnter,setLang:function(l){LANG=l},label:label," + NAMES.map(n => n === "G" ? "G:function(v){if(v!==undefined)G=v;return G}" : n + ":" + n).join(",") + "};";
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


/* every choice goes through `answer(title, note, options, default)`; undefined keeps the bot's default */
const botPick = T.getPick(); let answer = null, asked = [];
T.setPick(async (pi, title, note, opts, pref) => {
  asked.push({ pi, title, note, opts });
  const a = answer && answer(title, note, opts, pref);
  return a === undefined || a === null && !answer ? botPick(pi, title, note, opts, pref) : a === "none" ? null : a;
});
const reset = (f, caseFx) => { answer = null; asked = []; const G = board(caseFx); if (f) f(G); return G; };
const noOption = o => o.opts.some(x => x.v === null);
const isYesNo = opts => opts.length === 2 && opts.some(x => x.v === true) && opts.some(x => x.v === false);
const sayNo = (t, n, opts) => isYesNo(opts) ? false : undefined;
const sayYes = (t, n, opts) => isYesNo(opts) ? true : undefined;
const set = up => ({ card: plain(1, 1, 1), up: !!up });

(async () => {
  let G, p, o, c, ch, foe;

  /* ---- "do A and B; you may" is one choice ---- */
  for (const [num, trait] of [["B04049", "FBI"], ["B08064", "警視庁"], ["B09040", "鈴木財閥"]]) {
    const run = async (hand, ans) => {
      G = reset(); [p, o] = G.p; ch = put(p, card(num)); foe = put(o, plain(5, 5000, 1)); p.hand = hand; answer = ans;
      await T.trigger(p, ch, "enter", {});
    };
    await run([plain(6, 1, 1, { jt: [trait] })], sayNo);
    check(num + " saying no keeps it awake and changes nothing", ch.state === "active" && p.hand.length === 1 && o.scene.length === 1);
    await run([plain(6, 1, 1)], sayYes);
    check(num + " without a fitting card in hand it does not fall asleep", ch.state === "active" && p.hand.length === 1 && o.scene.length === 1);
    await run([plain(6, 1, 1, { jt: [trait] })], sayYes);
    check(num + " paying both parts gives the effect", ch.state === "sleep" && o.scene.length === 0);
  }
  G = reset(); [p, o] = G.p; ch = put(p, card("B07094")); ch.lv = 8; put(o, plain(5, 5000, 1)); p.hand = [plain(1, 1, 1), plain(2, 1, 1)];
  await T.trigger(p, ch, "end", {});
  check("B07094 does not lose a hand card when there is no character of level 7 or less to remove", p.hand.length === 2 && o.scene.length === 1);
  put(p, plain(2, 1000, 0)); answer = sayYes;
  await T.trigger(p, ch, "end", {});
  check("...and with one, removes both and then a character", p.hand.length === 1 && p.scene.length === 1 && o.scene.length === 0, [p.hand.length, p.scene.length, o.scene.length]);
  G = reset(); [p, o] = G.p; c = card("B09019"); p.rem = [plain(2, 1000, 1, { jt: ["少年探偵団"] })];
  await T.resolveEvent(p, c);
  check("B09019 keeps the FILE card when its other part cannot be done", p.file.length === 8 && p.scene.length === 0);

  /* ---- colours joined with "or" share the trait ---- */
  const f = F.parse(D.find(x => x.card_num === "B11033")), js = JSON.stringify(f.abs);
  check("B11033 looks for High Schoolers of either colour", js.includes('{"color":"青","trait":"高校生"}') && js.includes('{"color":"白","trait":"高校生"}'), js.slice(0, 600));

  /* ---- "if this (or its cost) removed ..." ---- */
  const declare = async (num, setup, ans, n) => {
    G = reset(); [p, o] = G.p; ch = put(p, card(num)); setup(); answer = ans || null;
    if (n !== undefined) { const f0 = answer; answer = (t, q, opts, pref) => /^Ability |ability/i.test(q) && opts.every(x => typeof x.v === "number") ? n : f0 ? f0(t, q, opts, pref) : undefined; }
    await T.useDecl(p, ch);
  };
  await declare("B09060", () => { p.hand = [plain(3, 1, 1, { jt: ["FBI"] })]; });
  check("B09060 gets +1000 AP and Assault (case) for an FBI cost", ch.mod === 1000 && T.has(ch, "assaultCase"), ch.mod);
  await declare("B08046", () => { p.hand = [plain(8, 1, 1, { jt: ["FBI"] })]; });
  check("B08046 draws 2 when the cost was level 8 or more", p.hand.length === 2, p.hand.length);
  await declare("B08046", () => { p.hand = [plain(3, 1, 1, { jt: ["FBI"] })]; });
  check("...and 1 when it was not", p.hand.length === 1, p.hand.length);
  G = reset(null); [p, o] = G.p; p.def.caseColors = ["赤", "黒"]; c = card("B09097"); ch = put(p, c); p.hand = [plain(7, 1, 1, { col: ["赤"] })]; answer = sayYes;
  let deck = o.deck.length;
  await T.trigger(p, ch, "enter", {});
  check("B09097 removes 3 of the opponent's cards for a level 7 card", o.deck.length === deck - 3, deck - o.deck.length);

  /* ---- costs are not optional ---- */
  await declare("B09060", () => { p.hand = [plain(3, 1, 1)]; });
  check("a hand card cost cannot be answered with nothing", !asked.some(a => noOption(a)), asked.map(a => a.note));
  await declare("B04003", () => { p.hand = [named("毛利蘭")]; });
  check("a reveal cost cannot be answered with nothing", !asked.some(a => /Reveal/.test(a.note) && noOption(a)));
  for (const num of ["B08041"]) {
    G = reset(); [p, o] = G.p; ch = put(p, card(num)); ch.under = [set(true)];
    check(num + " cannot pay with a face-up set card", !T.declAbilities(p, ch).length);
    ch.under = [set(false), set(true)];
    check("...can with a face-down one", T.declAbilities(p, ch).length === 1);
    await T.useDecl(p, ch);
    check("...and the face-down card is the one that goes", ch.under.length === 1 && ch.under[0].up === true);
  }
  const anyDown = D.find(x => /〚現場にいるキャラに裏向きでセットされているカードを1枚リムーブする〛/.test(F.nfkc(x.feature || "")) && x.type === "キャラ").card_num;
  G = reset(); [p, o] = G.p; ch = put(p, card(anyDown)); ch.under = [set(true)];
  check(anyDown + " needs a face-down card anywhere, too", !T.declAbilities(p, ch).length);

  c = put(o, plain(3, 1000, 1)); c.under = [set(false), set(false)]; ch.under = [];
  check("...on your own side: the opponent's cards never pay your cost (Rule Manual p.14)", !T.declAbilities(p, ch).length);
  ch.under = [set(false)]; asked = []; await T.useDecl(p, ch);
  check("...and only your own card is removed", ch.under.length === 0 && c.under.length === 2);
  for (const paying of [false, true]) {
    G = reset(); [p, o] = G.p; ch = put(p, card("B11008")); ch.fx = [{ trig: "leave", conds: [{ c: "byOwnFx" }], steps: [{ op: "draw", n: 1 }] }];
    p.hand = []; G.curOwner = 0; G.payingCost = paying; await T.removeChar(p, ch, "test"); G.payingCost = false;
    check(paying ? "removed as a cost: not removed by your own effect (Rule Manual p.14)" : "removed by your own effect: its ability triggers", p.hand.length === (paying ? 0 : 1), p.hand.length);
  }

  /* ---- "remove 2. If you do" needs 2 ---- */
  G = reset(); [p, o] = G.p; ch = put(p, plain(3, 1, 1)); ch.under = [set()]; put(o, plain(5, 5000, 1));
  await T.resolveEvent(p, card("B02033"));
  check("B02033 does nothing with only 1 set card", ch.under.length === 1 && o.scene.length === 1);
  ch.under.push(set()); await T.resolveEvent(p, card("B02033"));
  check("...and works with 2", ch.under.length === 0 && o.scene.length === 0);
  G = reset(); [p, o] = G.p; ch = put(p, card("B03110")); put(o, plain(5, 5000, 1)); p.file = p.file.slice(0, 1); answer = sayYes;
  await T.trigger(p, ch, "end", {});
  check("B03110 needs 2 FILE cards", p.file.length === 1 && o.scene.length === 1);
  for (const n of [1, 2]) {
    G = reset(); [p, o] = G.p; G.cur = 1; ch = put(p, card("B11097")); p.ev = []; for (let i = 0; i < n; i++) p.ev.push(plain(1, 1, 1)); answer = sayYes; p.hand = [];
    const a = ch.fx.find(x => x.trig === "allyEnter");
    await T.runAbility(p, ch, a, { that: { c: ch, o: p } });
    check("B11097 with " + n + " face-down evidence draws " + n, p.hand.length === n && p.ev.filter(x => x.up).length === (n === 2 ? 2 : 0), p.hand.length);
  }

  /* ---- stacked under a character is not "set" on it (Rule Manual p.23) ---- */
  const boy = (n, lv) => plain(lv || 2, 1000, 1, { n, jnames: [n], jt: ["少年探偵団"] });
  G = reset(); [p, o] = G.p; ch = put(p, card("B03006")); p.rem = [boy("A"), boy("B"), boy("C")];
  await T.trigger(p, ch, "enter", {});
  check("B03006 stacks cards under itself, none of them set", ch.stack.length === 3 && !(ch.under || []).length && p.rem.length === 0);
  check("...and its [1 or more] ability counts them", T.has(ch, "assault"));
  put(o, plain(5, 5000, 1)); await T.resolveEvent(p, card("B02033"));
  check("B02033 (remove 2 set cards) cannot use stacked cards", ch.stack.length === 3 && o.scene.length === 1);
  await T.removeChar(p, ch, "test");
  check("stacked cards go to the Remove area when the character leaves", p.rem.filter(x => x.jt.includes("少年探偵団") && x.t === "c").length >= 3 && !ch.stack.length);
  G = reset(); [p, o] = G.p; ch = put(p, card("B03006")); ch.under = [set(), set(), set()];
  check("...set cards do not count as stacked", !T.has(ch, "assault"));
  G = reset(); [p, o] = G.p; ch = put(p, card("B06006")); let ap0 = T.apOf(ch, p); ch.under = [set()]; let ap1 = T.apOf(ch, p); ch.stack = [boy("A"), boy("B")];
  check("B06006 gets AP for stacked cards only", ap1 === ap0 && T.apOf(ch, p) === ap0 + 2000, [ap0, ap1, T.apOf(ch, p)]);
  G = reset(); [p, o] = G.p; ch = put(p, card("B05030")); ap0 = T.apOf(ch, p); ch.stack = [boy("A")]; ap1 = T.apOf(ch, p); ch.under = [set()];
  check("B05030 gets AP for set cards only", ap1 === ap0 && T.apOf(ch, p) === ap0 + 1000, [ap0, ap1, T.apOf(ch, p)]);
  G = reset(); [p, o] = G.p; ch = put(p, card("B06005")); foe = put(p, card("B02018"), "sleep"); ch.stack = [boy("A"), boy("B")]; answer = (t, n, opts) => { const q = opts.find(x => x.v === foe.uid); return q ? q.v : undefined; };
  await T.useDecl(p, ch); await T.flushQueues();
  check("B06005 moves stacked cards, which does not trigger \"when a card is set on this\" (B02018)", foe.stack && foe.stack.length === 2 && ch.stack.length === 0 && foe.state === "sleep", [foe.stack && foe.stack.length, foe.state]);
  G = reset(); [p, o] = G.p; ch = put(p, card("B08003")); ch.stack = [boy("A", 3), boy("B", 3), boy("C", 3)]; ch.under = [set()]; p.hand = [plain(1, 1, 1), plain(1, 1, 1)];
  check("B08003 can pay with 3 stacked cards", T.declAbilities(p, ch).length === 1);
  ch.stack.pop(); ch.under = [set(), set()];
  check("...and not with 2 stacked and 2 set", T.declAbilities(p, ch).length === 0);
  ch.stack.push(boy("C", 3)); await T.useDecl(p, ch);
  check("...the opponent's pick enters", p.scene.some(x => /^[ABC]$/.test(x.n)), p.scene.map(x => x.n));
  G = reset(); [p, o] = G.p; ch = put(p, card("B08036")); p.rem = [named("工藤有希子")];
  await T.useDecl(p, ch);
  check("B08036 sets the card face down", ch.under.length === 1 && ch.under[0].up === false);
  G = reset(); [p, o] = G.p; ch = put(p, card("B08074")); ch.stack = [boy("A"), boy("B"), boy("C")];
  check("B08074 counts the cards its Investigation found, not stacked ones", !T.has(ch, "swift"));

  /* ---- evidence ---- */
  G = reset(); [p, o] = G.p; p.ev = [plain(1, 1, 1), plain(2, 1, 1)]; o.ev = [plain(1, 1, 1), plain(2, 1, 1), plain(3, 1, 1)];
  answer = (t, n, opts) => opts.some(x => x.v === null) ? "none" : undefined;
  await T.SCRIPT.flipMatch(p, card("B08028"), {}, [], [], {});
  check("B08028 turning none of your evidence turns none of theirs", !o.ev.some(x => x.up));
  answer = null; asked = [];
  p.ev.forEach((x, i) => x.n = "SECRET " + i); o.ev.forEach((x, i) => x.n = "SECRET o" + i);
  await T.SCRIPT.flipMatch(p, card("B08028"), {}, [], [], {});
  ch = put(p, card("B06086")); p.ev.concat(o.ev).forEach(x => x.up = false);
  await T.trigger(p, ch, "action", {});
  check("B06086 turns one of each and gets +1000 AP", p.ev.filter(x => x.up).length === 1 && o.ev.filter(x => x.up).length === 1 && ch.mod === 1000);
  p.ev.forEach(x => x.up = false);
  await T.SCRIPT.flipHira(p, ch, {}, [], [], { k: "YAIBA" });
  check("face-down evidence is never named in a choice", asked.length > 2 && !asked.some(a => a.opts.some(x => /SECRET/.test(x.l))));

  /* ---- all characters, digging, IDs, discards ---- */
  G = reset(); [p, o] = G.p; ch = put(p, card("PR230")); c = put(o, card("B01006")); put(o, named("江戸川コナン"));
  check("B01006 cannot be chosen next to Conan", T.has(c, "untargetable"));
  await T.trigger(p, ch, "enter", {});
  check("PR230 sleeps all characters, also one that cannot be chosen", c.state === "sleep");
  let moved = 0;
  for (let i = 0; i < 6; i++) {
    G = reset(); [p, o] = G.p; p.deck = []; for (let k = 0; k < 20; k++) p.deck.push(plain(2, 1, 1, { n: "D" + k })); p.deck.push(named("小泉紅子")); p.deck.push(plain(2, 1, 1, { n: "TOP" }));
    p.hand = [plain(1, 1, 1)]; await T.trigger(p, put(p, card("B07038")), "enter", {});
    if (p.deck.filter(x => x.n !== "TOP").map(x => x.n).join() !== Array.from({ length: 20 }, (_, k) => "D" + k).join()) moved++;
  }
  check("B07038 shuffles the whole deck after digging", moved >= 5, moved);
  for (const same of [true, false]) {
    G = reset(); [p, o] = G.p; const kid = card("B01052"), kid2 = Object.assign(card("B01052"), same ? {} : { id: "other-id" });
    c = put(o, kid, "sleep"); c.lv = 5; o.hand = [kid2, plain(1, 1, 1)]; put(p, plain(1, 1000, 0));
    answer = (t, n, opts) => { const q = opts.find(x => x.v === kid2.uid); return q ? q.v : undefined; };
    const fx = F.parse(D.find(x => x.card_num === "B11098")).abs.find(a => a.trig === "decl");
    await T.SCRIPT.b11098(p, put(p, plain(1, 1, 1)), {}, [[{ op: "nothing" }]], [{ side: "opp", zone: "scene", kind: "c" }], {});
    check("B11098 compares card IDs, not names (" + (same ? "same" : "other") + " ID)", o.hand.length === (same ? 2 : 1), o.hand.length);
  }

  /* ---- starter decks against protected characters ---- */
  G = reset(); [p, o] = G.p; c = put(o, card("B01006")); put(o, named("江戸川コナン")); c.ap = 9999; c.ap = 1000; p.hand = [plain(1, 1, 1)];
  await T.snipe(p, T.mkChar(Object.assign(plain(8, 7000, 2), { custom: false, enter: "snipe" })));
  check("a starter card cannot choose a character that cannot be chosen", !asked.some(a => a.opts.some(x => x.v === c.uid)));

  /* ---- several Declare abilities: readable choices ---- */
  const seenId = {}, bad0 = [];
  D.forEach(r => { if (seenId[r.card_id]) return; seenId[r.card_id] = 1; const d = F.parse(r).abs.filter(a => a.trig === "decl"); if (d.length > 1) d.forEach(a => { const x = T.abilityDesc(a); if (!x || /undefined|null|\[object/.test(x)) bad0.push(r.card_num + ": " + x); }); });
  check("every card with several Declare abilities names them in words", !bad0.length, bad0.slice(0, 5));

  console.log("Checks passed:", ok, "failed:", bad);
  finish();
  if (bad) { console.log("FAIL"); process.exit(1); }
  console.log("OK");
})();
