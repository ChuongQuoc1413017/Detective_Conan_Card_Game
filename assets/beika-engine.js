/* Beika After Dark: the rules. No page code here, so tests and the hint button can play whole campaigns in Node.
   The idea of the shape comes from co-operative investigation card games such as Arkham Horror: The Card Game: a map of places, three
   actions, skill tests against a bag of tokens, a plan that fills up and a campaign that remembers. Names, numbers, words and code are this site's own.
   The game `st` is plain data (it is saved in the browser after every move); effects live in beika-data.js. */
(function (root) {
"use strict";
if (typeof require === "function" && !root.BEIKA) require("./beika-data.js");
var D = root.BEIKA, HAND = 8;

/* ---------- chance: the state of the dice is part of the game, so a saved game goes on the same way ---------- */
function rnd(st) { st.seed = (st.seed + 0x6D2B79F5) | 0; var t = Math.imul(st.seed ^ st.seed >>> 15, 1 | st.seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function mix(st, a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd(st) * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; }

/* ---------- small helpers ---------- */
/* cases from 100 on belong to the campaign in three times (beika-time.js), those from 200 on to the campaign of dreams (beika-dream.js),
   those from 300 on to the one of lost cities (beika-lost.js) */
function caseOf(n) { return n > 299 ? D.LOST.CASES[n - 300] : n > 199 ? D.DREAM.CASES[n - 200] : n > 99 ? D.TIME.CASES[n - 100] : D.CASES[n]; }
function omenOf(k) { return D.OMEN[k] || (D.DREAM && D.DREAM.LAW[k]) || (D.LOST && D.LOST.LAW[k]); }
function aimOf(k) { return D.AIM[k] || (D.DREAM && D.DREAM.AIM[k]) || (D.LOST && D.LOST.AIM[k]); }
/* a law of another campaign may work like one of the first campaign's (as) */
function om(st) { var o = st.omen && omenOf(st.omen); return o && o.as || st.omen; }
/* the neighbors of a place and where it lies on the map. In the lost cities the ruins move, so there the game itself knows (st.to, st.xy) */
function next(st, k) { return st.to ? st.to[k] : cs(st).L[k].to; }
function spot(st, k) { return st.xy ? st.xy[k] : cs(st).L[k]; }
/* dream: does this place lie in a dream? Nobody walks from there into the waking world, or shoots, or is followed: only waking up leads back */
function dream(st, at) { return !!cs(st).L[at].dream; }
function same(st, a, b) { return dream(st, a) === dream(st, b); }
function cs(st) { return caseOf(st.cs); }
function act(st) { return cs(st).acts[st.act]; }
function log(st, en, vi, k) { st.log.push({ r: st.round, en: en, vi: vi, k: k || "" }); if (st.log.length > 160) st.log.shift(); }
function fx(st, o) { st.fx.push(o); }
function name(st, i) { return D.DET[st.T[i].k].n; }
function alive(st) { var a = []; st.T.forEach(function (d, i) { if (!d.out) a.push(i); }); return a; }
function foes(st, at) { return st.F.filter(function (f) { return f.hp > 0 && f.at === at; }); }
function foe(st, id) { return st.F.filter(function (f) { return f.id === id && f.hp > 0; })[0]; }
function near(st, a, b) { return next(st, a).indexOf(b) > -1; }
function open(st, k) { return !cs(st).L[k].shut || st.L[k].open; }
/* steps between two places, or null; stay: without falling asleep or waking up */
function path(st, from, to, stay) {
  if (from === to) return []; var q = [from], was = {}; was[from] = null;
  while (q.length) { var p = q.shift(), t = next(st, p); for (var i = 0; i < t.length; i++) if (!(t[i] in was) && open(st, t[i]) && (!stay || same(st, from, t[i]))) { was[t[i]] = p; if (t[i] === to) { var r = [to]; while (was[r[0]] !== from) r.unshift(was[r[0]]); return r; } q.push(t[i]); } }
  return null;
}
function skill(st, i, sk) { var d = st.T[i], n = D.DET[d.k].sk[sk]; d.play.forEach(function (a) { var u = D.CARDS[a.c].up; if (u && u[sk]) n += u[sk]; }); return n; }
function mystery(st, at) { return Math.max(0, cs(st).L[at].m - (om(st) === "moon" || (st.omen === "tide" && dream(st, at)) ? 1 : 0) + (om(st) === "dark" && st.round < 3 ? 1 : 0) + (st.L[at].dark || 0) - (st.L[at].old || 0)); }

/* ---------- what cards and troubles can do ---------- */
var H = {
  alive: alive, foes: foes,
  cash: function (st, i, n) { st.T[i].cash += n; fx(st, { t: "cash", i: i, n: n }); },
  draw: function (st, i, n) {
    var d = st.T[i];
    while (n-- > 0 && !d.out) {
      if (!d.deck.length) { if (!d.pile.length) return; d.deck = mix(st, d.pile); d.pile = []; H.hurt(st, i, 0, 1); if (d.out) return; }
      var c = d.deck.pop(), C = D.CARDS[c.c];
      if (C.t === "weak") { log(st, name(st, i)[0] + " draws a weakness: " + C.n[0] + ".", name(st, i)[1] + " rút phải điểm yếu: " + C.n[1] + ".", "bad"); fx(st, { t: "weak", i: i, c: c.c }); d.pile.push(c); C.go(st, i, H); }
      else { d.hand.push(c); fx(st, { t: "draw", i: i }); }
    }
  },
  drop: function (st, i, n) { var d = st.T[i]; while (n-- > 0 && d.hand.length) d.pile.push(d.hand.splice(Math.floor(rnd(st) * d.hand.length), 1)[0]); },
  clue: function (st, i, n) {
    var d = st.T[i], l = st.L[d.at], k = Math.min(n, l.clues); if (!k) return 0;
    l.clues -= k; d.clues += k; d.found += k; fx(st, { t: "clue", i: i, n: k, at: d.at });
    log(st, name(st, i)[0] + " finds " + k + " clue" + (k > 1 ? "s" : "") + " at " + cs(st).L[d.at].n[0] + ".", name(st, i)[1] + " tìm được " + k + " manh mối ở " + cs(st).L[d.at].n[1] + ".", "good"); return k;
  },
  lose: function (st, i, n) { var d = st.T[i], k = Math.min(n, d.clues); d.clues -= k; st.L[d.at].clues += k; if (k) fx(st, { t: "lost", i: i, n: k }); },
  heal: function (st, i, hp, nv) { var d = st.T[i], a = Math.min(hp, d.mhp - d.hp), b = Math.min(nv, d.mnv - d.nv); d.hp += a; d.nv += b; if (a || b) fx(st, { t: "heal", i: i, n: a + b }); return a + b; },
  /* cards in play take harm first and leave the table when they can't take any more */
  hurt: function (st, i, hp, nv) {
    var d = st.T[i]; if (d.out) return;
    ["hp", "nv"].forEach(function (k) {
      var n = k === "hp" ? hp : nv;
      d.play.slice().forEach(function (a) { while (n > 0 && a[k] > 0) { a[k]--; n--; if (!a[k]) { d.play.splice(d.play.indexOf(a), 1); d.pile.push({ u: a.u, c: a.c }); log(st, D.CARDS[a.c].n[0] + " took the harm and leaves the table.", D.CARDS[a.c].n[1] + " đã chịu tổn hại thay và rời bàn.", "bad"); break; } } });
      if (n > 0) { d[k] = Math.max(0, d[k] - n); fx(st, { t: k === "hp" ? "hurt" : "fear", i: i, n: n }); }
    });
    if (d.hp <= 0 || d.nv <= 0) {
      d.out = d.hp <= 0 ? "hp" : "nv"; H.lose(st, i, d.clues); st.F.forEach(function (f) { if (f.on === i) f.on = -1; });
      log(st, name(st, i)[0] + (d.out === "hp" ? " is taken to the hospital." : " can't go on tonight."), name(st, i)[1] + (d.out === "hp" ? " được đưa vào bệnh viện." : " không thể tiếp tục đêm nay."), "bad"); fx(st, { t: "out", i: i });
      if (!alive(st).length) end(st, false, "out"); else settle(st);
    }
  },
  hit: function (st, i, f, n) {
    f.hp -= n; fx(st, { t: "hit", f: f.id, n: n });
    if (f.hp > 0) return; f.hp = 0; var F = D.FOE[f.k]; f.on = -1; fx(st, { t: "beat", f: f.id, at: f.at, i: i });
    log(st, name(st, i)[0] + " beats " + F.n[0] + ".", name(st, i)[1] + " hạ " + F.n[1] + ".", "good"); st.F.splice(st.F.indexOf(f), 1);
    if (F.vp) st.vp += F.vp; if (F.mate) caught(st, f.k); st.beaten.push(f.k);
    if (st.T[i].k === "heiji") H.clue(st, i, 1);
    settle(st);
  },
  dodge: function (st, f) { if (!f || f.hp <= 0) return; f.on = -1; f.tired = 1; fx(st, { t: "dodge", f: f.id }); },
  spawn: function (st, k, at) {
    var F = D.FOE[k], hp = F.hp + (F.per || 0) * st.T.length + (om(st) === "fair" && !F.boss ? 1 : 0), f = { id: ++st.ids, k: k, at: at, hp: hp, max: hp, on: -1, tired: 0 };
    st.F.push(f); fx(st, { t: "foe", f: f.id }); log(st, F.n[0] + " appears at " + cs(st).L[at].n[0] + ".", F.n[1] + " xuất hiện ở " + cs(st).L[at].n[1] + ".", "bad"); grab(st, f); return f;
  },
  /* 👁️: how closely It listens. Enough of it, and the ruins move and something comes to whoever was speaking */
  eye: function (st, i, n) {
    if (st.eye === undefined || st.over) return; st.eye = Math.max(0, st.eye + n); fx(st, { t: "eye", i: i, n: n });
    if (st.eye < st.loud) return; st.eye -= st.loud; st.heard++; fx(st, { t: "heard", i: i }); log(st, "It is listening.", "Nó đang lắng nghe.", "bad"); H.shift(st); if (!st.T[i].out) H.spawn(st, cs(st).horror, st.T[i].at);
  },
  /* two places change their positions, with everything and everybody in them */
  shift: function (st) {
    if (!st.to) return; if (st.steady > 0) { st.steady--; log(st, "The compass needle holds: the ruins stay as they are.", "Kim la bàn đứng yên: khu tàn tích giữ nguyên vị trí.", "good"); return; }
    var ks = Object.keys(st.L), a = ks.splice(Math.floor(rnd(st) * ks.length), 1)[0], b = ks[Math.floor(rnd(st) * ks.length)], o = function (k) { return k === a ? b : k === b ? a : k; }, n = {}, w = st.xy[a];
    Object.keys(st.L).forEach(function (k) { n[k] = st.to[o(k)].map(o); }); st.to = n; st.xy[a] = st.xy[b]; st.xy[b] = w; fx(st, { t: "shift", a: a, b: b }); log(st, "The ruins have moved.", "Khu tàn tích đã dịch chuyển.", "bad");
  },
  doom: function (st, n) { st.doom = Math.max(0, st.doom + n); fx(st, { t: "doom", n: n }); }
};
function caught(st, k) { if (st.caught.indexOf(k) < 0) st.caught.push(k); }
/* a foe that is awake and shares a place with a detective takes hold of the one with the fewest foes */
function grab(st, f) {
  if (f.hp <= 0 || f.on > -1 || f.tired) return;
  var a = alive(st).filter(function (i) { return st.T[i].at === f.at; }).sort(function (x, y) { return held(st, x).length - held(st, y).length || x - y; });
  if (a.length) { f.on = a[0]; fx(st, { t: "grab", f: f.id, i: a[0] }); }
}
function held(st, i) { return st.F.filter(function (f) { return f.hp > 0 && f.on === i; }); }
function bite(st, f, i) { var F = D.FOE[f.k]; fx(st, { t: "strike", f: f.id, i: i }); log(st, F.n[0] + " attacks " + name(st, i)[0] + ".", F.n[1] + " tấn công " + name(st, i)[1] + ".", "bad"); H.hurt(st, i, F.dmg, F.fear); }

/* ---------- a campaign and its cases ---------- */
function campaign(team, lvl, seed) { return { v: 1, cs: 0, lvl: lvl || "normal", seed: seed === undefined ? Math.floor(Math.random() * 2147483647) : seed, team: team.map(function (k) { return { k: k, add: [], hp: 0, nv: 0, xp: 0 }; }), marks: {}, res: [] }; }
function deckOf(m) { var d = D.DET[m.k], l = []; d.deck.concat(D.COMMON).forEach(function (c) { l.push(c, c); }); return l.concat(d.sig, d.weak, m.add); }
/* plain: without the night's own rule and extra goal, which only the first campaign has (the chapters of the second one have rules enough) */
function start(C, plain) {
  var S = caseOf(C.cs), st = { v: 1, cs: C.cs, lvl: C.lvl, seed: (C.seed + C.cs * 7919) | 0, round: 1, act: 0, plan: 0, doom: 0, vp: 0, ids: 0, T: [], F: [], L: {}, bag: D.BAG[C.lvl].slice(), enc: [], encPile: [], caught: [], beaten: [], q: [], ask: null, log: [], fx: [], over: null, picked: "" }, n = C.team.length;
  Object.keys(S.L).forEach(function (k) { st.L[k] = { clues: 0, seen: 0, dark: 0, used: 0 }; });
  Object.keys(S.enc).forEach(function (k) { for (var j = 0; j < S.enc[k]; j++) st.enc.push(k); });
  if (C.marks.talk && C.cs === 1) st.bag.push("crow");
  /* whoever got away from the museum is waiting at the park */
  if (C.cs === 2) (C.marks.free || []).forEach(function (k) { st.enc.push(k); });
  mix(st, st.enc);
  C.team.forEach(function (m, i) {
    var T = D.DET[m.k], u = 0, deck = mix(st, deckOf(m).map(function (c) { return { u: i + "-" + (++u), c: c }; })), hand = [], weak = [];
    while (hand.length < 5) { var c = deck.pop(); (D.CARDS[c.c].t === "weak" ? weak : hand).push(c); }
    if (weak.length) mix(st, deck.push.apply(deck, weak) && deck);
    st.T.push({ k: m.k, at: S.start, hp: Math.max(2, T.hp + m.hp), mhp: Math.max(2, T.hp + m.hp), nv: Math.max(2, T.nv + m.nv), mnv: Math.max(2, T.nv + m.nv), cash: 5 + (C.marks.police ? 2 : 0), clues: C.marks.talk && C.cs === 1 ? 1 : 0, found: 0, left: 3, hand: hand, deck: deck, pile: [], play: [], out: "", once: {} });
  });
  see(st, S.start); log(st, "The case begins: " + S.n[0] + ".", "Vụ án bắt đầu: " + S.n[1] + "."); if (n) st.swap = 1;
  if (C.cs > 299) D.LOST.enter(C, st, plain, mix); else if (C.cs > 199) D.DREAM.enter(C, st, plain, mix);
  if (!plain && C.cs < 100) {
    var O = Object.keys(D.OMEN), A = Object.keys(D.AIM), z = Math.abs(C.seed | 0); st.omen = O[(z + C.cs * 5) % O.length]; st.aim = A[((z >> 3) + C.cs) % A.length]; var o = st.omen;
    if (o === "moon") st.doom = 2; if (o === "press") st.doom = 2; if (o === "rain") st.bag.push("crow", "crow"); if (o === "fair") st.T.forEach(function (d) { d.cash += 2; });
  } return st;
}
function see(st, k) { var l = st.L[k]; if (l.seen) return; l.seen = 1; l.clues = cs(st).L[k].c * st.T.length; fx(st, { t: "seen", at: k }); }
/* before the first move: put back any cards of the opening hand and draw new ones, once */
function swap(st, i, us) {
  var d = st.T[i], back = []; if (!st.swap || d.swapped) return; d.swapped = 1;
  d.hand = d.hand.filter(function (c) { if (us.indexOf(c.u) < 0) return true; back.push(c); return false; });
  var n = back.length, weak = []; while (n) { var c = d.deck.pop(); if (D.CARDS[c.c].t === "weak") weak.push(c); else { d.hand.push(c); n--; } }
  d.deck = mix(st, d.deck.concat(back, weak));
}
function reached(st) { var p = aimOf(st.aim).p(st); return p[0] >= p[1]; }
function end(st, won, why) {
  if (st.over) return; st.q = []; st.ask = null;
  Object.keys(st.L).forEach(function (k) { var V = cs(st).L[k].vp; if (V && st.L[k].seen && !st.L[k].clues) st.vp += V; });
  var aim = !!(won && st.aim && reached(st)); st.over = { won: won, why: why || "", xp: st.vp + (won ? 1 + (om(st) === "press" ? 1 : 0) : 0) + (aim ? 1 : 0), aim: aim }; fx(st, { t: "over", won: won });
  log(st, won ? "Case solved!" : "The case slips away.", won ? "Phá được vụ án!" : "Vụ án tuột khỏi tay bạn.", won ? "good" : "bad");
}
/* writes the result of a finished case into the campaign */
function finish(C, st) {
  if (!st.over || (st.cs > 299 ? C.res.some(function (r) { return r.cs === st.cs; }) : C.res.length > (st.cs > 199 ? st.cs - 200 : st.cs))) return; var o = st.over;
  C.res.push({ won: o.won, why: o.why, act: st.act, xp: o.xp, round: st.round, caught: st.caught.slice() }); if (st.cs > 299) C.res[C.res.length - 1].cs = st.cs;
  /* ten nights are long: there, wounds never add up to more than two */
  var low = function (n) { return st.cs > 199 ? Math.max(C.kit && C.kit.indexOf("medicine") > -1 ? -1 : -2, 2 - n) : 2 - n; };
  C.team.forEach(function (m, i) { m.xp += o.xp; var d = st.T[i]; if (d.out === "hp") m.hp = Math.max(m.hp - 1, low(D.DET[m.k].hp)); if (d.out === "nv") m.nv = Math.max(m.nv - 1, low(D.DET[m.k].nv)); });
  if (st.picked) C.marks[st.picked] = 1; if (st.cs === 1) C.marks.free = ["chianti", "korn", "vermouth"].filter(function (k) { return st.caught.indexOf(k) < 0; });
  if (st.cs > 299) D.LOST.leave(C, st); else C.cs++;
}
/* the ending of a finished campaign */
function ending(C) {
  var r = C.res, z = r[2], c = { won: r.filter(function (x) { return x.won; }).length, first: r[0].won, last: z.won, gin: z.won && z.why === "beat", safe: z.won || z.act > 1, caught: r[1].caught.length, talk: !!C.marks.talk };
  return D.ENDS.filter(function (e) { return e.when(c); })[0];
}
function canBuy(C, i, k) { var m = C.team[i], x = (D.CARDS[k] || D.TRAIN[k]).xp; return m.xp < x ? "xp" : D.CARDS[k] && m.add.indexOf(k) > -1 ? "have" : ""; }
function buy(C, i, k) { var e = canBuy(C, i, k), m = C.team[i]; if (e) return e; m.xp -= (D.CARDS[k] || D.TRAIN[k]).xp; if (D.CARDS[k]) m.add.push(k); else m[k] += 2; return ""; }

/* ---------- skill tests ---------- */
/* st.ask = {t: "test", i, sk, base, diff, why: {k, ...}}: the page shows it, answer() gives the committed cards and draws a token */
function icons(c, sk) { var ic = D.CARDS[c].ic || {}; return (ic[sk] || 0) + (ic.any || 0); }
function tokenValue(st, i, t) {
  if (t === "x") return -99; if (t === "star") return D.DET[st.T[i].k].star.v;
  if (t === "crow" || t === "mask" || t === "clock") { var v = cs(st).tok[t].v; return typeof v === "function" ? v(st, i, H) : v; } return +t;
}
/* the cards that may join a test: your own, and one from every partner who stands beside you. [{c: card, i: whose}] */
function pool(st, q) { var l = []; st.T.forEach(function (d, i) { if (!d.out && (i === q.i || d.at === st.T[q.i].at)) d.hand.forEach(function (c) { if (icons(c.c, q.sk)) l.push({ c: c, i: i }); }); }); return l; }
function chosen(st, q, us) { var one = {}; return pool(st, q).filter(function (x) { if ((us || []).indexOf(x.c.u) < 0 || (x.i !== q.i && one[x.i])) return false; one[x.i] = 1; return true; }); }
function total(st, q, us) { return chosen(st, q, us).reduce(function (n, x) { return n + icons(x.c.c, q.sk); }, q.base); }
/* the exact chance to pass, in percent */
function odds(st, q, us) { return chance(st, q, total(st, q, us)); }
function chance(st, q, n) { var ok = st.bag.filter(function (t) { return t !== "x" && Math.max(0, n + tokenValue(st, q.i, t)) >= q.diff; }).length; return Math.round(100 * ok / st.bag.length); }
/* in a dream you are as strong as you believe: courage may take the place of strength. A sleeper listens to courage or to reason */
function fist(st, i) { return dream(st, st.T[i].at) && skill(st, i, "will") > skill(st, i, "arm") ? "will" : "arm"; }
function voice(st, i) { return skill(st, i, "wit") > skill(st, i, "will") ? "wit" : "will"; }
function makeTest(st, i, a, x, u) {
  var d = st.T[i], w = u && d.play.filter(function (p) { return p.u === u; })[0], W = w && D.CARDS[w.c].use;
  if (a === "look") { var b = skill(st, i, "wit"); d.play.forEach(function (p) { b += D.CARDS[p.c].look || 0; }); return { t: "test", i: i, sk: "wit", base: b, diff: Math.max(0, mystery(st, d.at) - (W ? W.ease || 0 : 0)), why: { k: a, u: u || "" } }; }
  var z = dream(st, d.at), lucid = z && st.omen === "lucid" ? 1 : 0;
  if (a === "call") { var c = voice(st, i); return { t: "test", i: i, sk: c, base: skill(st, i, c) + lucid, diff: cs(st).deep || 3, why: { k: a } }; }
  var f = foe(st, x), F = D.FOE[f.k];
  if (a === "fight") { var sk = W && W.sk || fist(st, i); return { t: "test", i: i, sk: sk, base: skill(st, i, sk) + (W ? W.plus || 0 : 0) + lucid, diff: F.f + (om(st) === "fog" || (z && st.omen === "light") ? 1 : 0), why: { k: a, f: x, u: u || "" } }; }
  return { t: "test", i: i, sk: "run", base: skill(st, i, "run"), diff: Math.max(0, F.r - (om(st) === "fog" ? 2 : 0) + (z && st.omen === "mud" ? 1 : 0)), why: { k: a, f: x } };
}
function answer(st, o) {
  var q = st.ask, d; if (!q || st.over) return "none"; o = o || {};
  /* time cracked while this question was open, and its detective is out */
  if (q.i !== undefined && st.T[q.i].out) { st.ask = null; run(st); return ""; }
  if (q.t === "ok") { st.ask = null; if (q.enc) { D.TROUBLE[q.enc].go(st, q.i, H); } run(st); return ""; }
  if (q.t === "pick") { var p = q.o[o.n]; if (!p) return "pick"; st.ask = null; st.picked = p.mark; end(st, true); return ""; }
  if (q.t === "again") {
    d = st.T[q.i]; st.ask = null;
    if (o.yes && !d.grit && d.nv > GRIT) { d.grit = 1; d.nv -= GRIT; fx(st, { t: "fear", i: q.i, n: GRIT }); log(st, name(st, q.i)[0] + " takes a deep breath and thinks again.", name(st, q.i)[1] + " hít một hơi thật sâu và nghĩ lại."); twist(st, q.q, q.com); }
    else settled(st, q.q, q.com, q.r);
    run(st); return "";
  }
  if (o.back) { if (q.why.k === "enc") return "must"; st.ask = null; return ""; }
  st.ask = null; d = st.T[q.i]; var us = o.us || [], w = q.why;
  /* paying for the action comes first; a foe holding you strikes when you Search */
  if (w.k !== "enc") { if (w.k === "evade" && d.k === "kid" && !d.once.slip) d.once.slip = 1; else d.left--; if (w.u) spend(d, w.u); if (w.k === "look" || w.k === "call") { provoke(st, q.i); if (d.out || st.over) { run(st); return ""; } } }
  var com = chosen(st, q, us).map(function (x) { var e = st.T[x.i]; e.hand.splice(e.hand.indexOf(x.c), 1); e.pile.push(x.c); if (x.i !== q.i) fx(st, { t: "help", i: x.i }); return x.c; });
  twist(st, q, com); run(st); return "";
}
/* once a case, a detective whose test has failed may pay some calm to draw another twist: the question stays open with what was drawn (r) */
var GRIT = 2;
function twist(st, q, com) {
  var d = st.T[q.i], w = q.why, n = com.reduce(function (s, c) { return s + icons(c.c, q.sk); }, q.base);
  var t = st.bag[Math.floor(rnd(st) * st.bag.length)], v = tokenValue(st, q.i, t), sum = t === "x" ? 0 : Math.max(0, n + v), ok = t !== "x" && sum >= q.diff, by = ok ? sum - q.diff : q.diff - sum;
  fx(st, { t: "token", i: q.i, tok: t, v: v, sum: sum, diff: q.diff, ok: ok, sk: q.sk });
  st.last = { i: q.i, tok: t, v: v, sum: sum, diff: q.diff, ok: ok, sk: q.sk, k: w.k };
  var S = D.SK[q.sk]; log(st, name(st, q.i)[0] + ": " + S.n[0] + " " + sum + " against " + q.diff + (ok ? ", passed." : ", failed."), name(st, q.i)[1] + ": " + S.n[1] + " " + sum + " đấu với " + q.diff + (ok ? ", thành công." : ", thất bại."), ok ? "good" : "bad");
  var r = { t: t, ok: ok, by: by };
  if (!ok && !d.grit && d.nv > GRIT && chance(st, q, n) > 0) { st.ask = { t: "again", i: q.i, q: q, com: com, r: r, n: n }; return; }
  settled(st, q, com, r);
}
/* what a test does once its twist stands */
function settled(st, q, com, r) {
  var w = q.why, d = st.T[q.i], t = r.t, ok = r.ok, by = r.by;
  if (ok) pass(st, q, by, com); else if (w.k === "enc") D.TROUBLE[w.enc].fail(st, q.i, H, by);
  /* the culprit is beaten and only the decision is left: nothing else can happen any more */
  if (st.ask) return;
  if (!st.over && !d.out) { if (t === "star") { var g = D.DET[d.k].star.go; if (g) g(st, q.i, H); } else if (!ok && cs(st).tok[t] && cs(st).tok[t].fail) cs(st).tok[t].fail(st, q.i, H); }
  if (ok) com.forEach(function (c) { if (D.CARDS[c.c].win === "draw") H.draw(st, q.i, 1); });
}
function pass(st, q, by, com) {
  var w = q.why, d = st.T[q.i], a = w.u && find(d, w.u), W = a && D.CARDS[a].use, plus = function (k) { return com.filter(function (c) { return D.CARDS[c.c].win === k; }).length; };
  if (w.k === "look") { var n = 1 + (W && W.more || 0) + plus("clue"); if (d.k === "conan" && by >= 2 && !d.once.sharp && st.L[d.at].clues > n) { d.once.sharp = 1; n++; fx(st, { t: "own", i: q.i }); } H.clue(st, q.i, n); }
  if (w.k === "fight") { var f = foe(st, w.f), g = (W ? W.dmg : 1) + plus("dmg"); if (d.k === "akai" && by >= 2 && !d.once.sharp && f.hp > g) { d.once.sharp = 1; g++; fx(st, { t: "own", i: q.i }); } H.hit(st, q.i, f, g); }
  if (w.k === "evade") H.dodge(st, foe(st, w.f));
  /* the sleeper hears you: one step towards waking up, two when you are very sure */
  if (w.k === "call") { var s = by > 2 ? 2 : 1, V = cs(st).who; st.sl.n += s; fx(st, { t: "call", i: q.i, n: s }); if (cs(st).seal) log(st, name(st, q.i)[0] + " speaks the old words. The seal takes hold.", name(st, q.i)[1] + " đọc những lời xưa. Phong ấn bắt đầu có tác dụng.", "good"); else log(st, V[0] + (cs(st).many ? " hear " : " hears ") + name(st, q.i)[0] + ".", V[1] + " nghe thấy " + name(st, q.i)[1] + ".", "good"); }
}
/* the kind of a card you played, also when it has just left the table after its last use */
function find(d, u) { var a = d.play.concat(d.pile).filter(function (p) { return p.u === u; })[0]; return a && a.c; }
function spend(d, u) { var a = d.play.filter(function (p) { return p.u === u; })[0], W = a && D.CARDS[a.c].use; if (!a) return; if (a.n !== undefined) { a.n--; if (a.n <= 0) { if (D.CARDS[a.c].t === "ally") return; d.play.splice(d.play.indexOf(a), 1); d.pile.push({ u: a.u, c: a.c }); } } if (!W.act || W.every) a.used = W.every ? 0 : 1; }
function provoke(st, i) { held(st, i).slice().forEach(function (f) { if (!f.tired && !st.over && !st.T[i].out) bite(st, f, i); }); }

/* ---------- moves: can() says why not ("" = fine) ---------- */
function needs(st) { var a = act(st); return a.need ? a.need * st.T.length : 0; }
function clues(st, at) { return alive(st).reduce(function (s, i) { return s + (at && st.T[i].at !== at ? 0 : st.T[i].clues); }, 0); }
function goal(st) {
  var a = act(st), g = a.or || a; if (a.beat && !a.or) return "beat"; if (a.mates) return st.caught.length > 1 ? "" : "mates";
  if (a.msg && (st.msgs || 0) < a.msg) return "msg"; if (a.beaten) return st.beaten.indexOf(a.beaten) < 0 ? "beat" : ""; if (a.wake) return st.sl.n < a.wake * st.T.length ? "asleep" : "";
  if (g.at && alive(st).some(function (i) { return st.T[i].at !== g.at; })) return "at"; return clues(st, g.at) < g.need * st.T.length ? "need" : "";
}
function can(st, i, a, x, y) {
  if (st.over) return "over"; if (st.ask || st.q.length) return "wait"; if (a === "advance") return goal(st);
  if (a === "end") return ""; var d = st.T[i], S = cs(st).L[d.at], f; if (d.out) return "out";
  if (a === "quick") { var Q = D.DET[d.k].quick; return !Q ? "none" : d.once.quick ? "used" : Q === "card" && !d.hand.length ? "cards" : Q === "heal" && !worst(st, i) ? "well" : ""; }
  if (a === "play") {
    var c = d.hand.filter(function (h) { return h.u === x; })[0], C = c && D.CARDS[c.c]; if (!C || C.t === "skill") return "commit"; if (d.cash < C.c) return "cash"; if (!C.fast && d.left < 1) return "left";
    if (C.need === "clue" && !st.L[d.at].clues) return "noclue"; if (C.need === "foe" || C.need === "far") { var l = targets(st, i, C.need); if (!l.length) return "nofoe"; if (y !== undefined && !l.some(function (g) { return g.id === y; })) return "nofoe"; } return "";
  }
  if (a === "use") {
    var p = d.play.filter(function (h) { return h.u === x; })[0], W = p && D.CARDS[p.c].use; if (!W) return "none"; if (p.used) return "used"; if (p.n !== undefined && p.n < 1) return "empty"; if (W.act && d.left < 1) return "left";
    if (W.a === "fight" || W.a === "dodge") { var t = foes(st, d.at).filter(function (g) { return W.a === "fight" || !g.tired; }); if (!t.length || (y !== undefined && !t.some(function (g) { return g.id === y; }))) return "nofoe"; }
    if (W.a === "hush" && !st.eye) return "hush";
    if ((W.a === "look" || W.a === "clue") && !st.L[d.at].clues) return "noclue"; if (W.a === "heal" && !worst(st, i)) return "well";
    if (W.a === "move" && y !== undefined && (y === d.at || !open(st, y) || (W.sleep ? !under(st, d.at, y) : !same(st, d.at, y) || !(W.any ? st.L[y].seen : near(st, d.at, y))))) return "far"; return "";
  }
  if (a === "evade" && d.k === "kid" && !d.once.slip) { f = foe(st, x); return !f || f.at !== d.at || f.tired ? "nofoe" : ""; }
  if (d.left < 1) return "left";
  if (a === "move") return x === d.at || !near(st, d.at, x) ? "far" : open(st, x) ? "" : "shut";
  if (a === "look") return st.L[d.at].clues ? "" : "noclue";
  if (a === "call") return !st.sl || !act(st).wake || st.sl.at !== d.at ? "nobody" : goal(st) ? "" : "awake";
  if (a === "fight" || a === "evade") { f = foe(st, x); return !f || f.at !== d.at || (a === "evade" && f.tired) ? "nofoe" : ""; }
  if (a === "accuse") { f = foe(st, x); return !f || !D.FOE[f.k].acc || f.at !== d.at ? "nofoe" : clues(st, d.at) < D.FOE[f.k].acc * st.T.length ? "need" : ""; }
  if (a === "read") return !S.read ? "none" : st.L[d.at].clues ? "" : "noclue";
  if (a === "place") return !S.go ? "none" : st.L[d.at].used ? "used" : "";
  return "";
}
/* the same spot in the other world */
function under(st, a, b) { var p = cs(st).L[a], q = cs(st).L[b]; return p.x === q.x && !same(st, a, b); }
function targets(st, i, how) { var at = st.T[i].at; return st.F.filter(function (f) { return f.hp > 0 && (f.at === at || (how === "far" && near(st, at, f.at) && same(st, at, f.at))); }); }
function worst(st, i) { var b = null, w = 0; alive(st).forEach(function (k) { var d = st.T[k], n = d.mhp - d.hp + d.mnv - d.nv; if (d.at === st.T[i].at && n > w) { w = n; b = d; } }); return b; }
function pay(st, n) { alive(st).forEach(function (i) { var d = st.T[i], k = Math.min(n, d.clues); d.clues -= k; n -= k; }); }
function go(st, i, to, how) {
  var d = st.T[i], cross = !same(st, d.at, to); if (cross) { how = "fly"; d.deep = 0; }
  if (how !== "fly") held(st, i).forEach(function (f) { if (!f.tired) f.at = to; else f.on = -1; }); else held(st, i).forEach(function (f) { f.on = -1; });
  d.at = to; fx(st, { t: cross ? dream(st, to) ? "sleep" : "wake" : "move", i: i, at: to });
  if (cross) { var Z = dream(st, to); log(st, name(st, i)[0] + (Z ? " falls asleep: " : " wakes up: ") + cs(st).L[to].n[0] + ".", name(st, i)[1] + (Z ? " chìm vào giấc ngủ: " : " tỉnh dậy: ") + cs(st).L[to].n[1] + "."); }
  else log(st, name(st, i)[0] + " goes to " + cs(st).L[to].n[0] + ".", name(st, i)[1] + " tới " + cs(st).L[to].n[1] + "."); see(st, to); foes(st, to).forEach(function (f) { grab(st, f); });
}
/* returns "" when done, or the reason. Tests only open st.ask; answer() finishes them */
function move(st, i, a, x, y) {
  var e = can(st, i, a, x, y), d = st.T[i]; if (e) return e; if (st.swap) st.swap = 0;
  if (a === "advance") { advance(st); run(st); return ""; }
  if (a === "end") { st.q = ["foes", "rest", "doom"].concat(alive(st).map(function (k) { return "enc" + k; }), "go"); run(st); return ""; }
  if (a === "look" || a === "fight" || a === "evade" || a === "call") { st.ask = makeTest(st, i, a, x, y); return ""; }
  if (a === "use") {
    var p = d.play.filter(function (h) { return h.u === x; })[0], W = D.CARDS[p.c].use;
    if (W.a === "look" || W.a === "fight") { st.ask = makeTest(st, i, W.a, W.a === "fight" ? y === undefined ? foes(st, d.at)[0].id : y : 0, x); return ""; }
    if (W.a === "move" && y === undefined) return "far"; if (W.act) { d.left--; provoke(st, i); if (d.out || st.over) { run(st); return ""; } }
    var hurt = worst(st, i); spend(d, x);
    if (W.a === "move") go(st, i, y, W.any ? "fly" : ""); if (W.a === "clue") H.clue(st, i, 1); if (W.a === "hush") H.eye(st, i, -1); if (W.a === "cash") H.cash(st, i, 1); if (W.a === "heal" && hurt) H.heal(st, st.T.indexOf(hurt), W.hp, W.nv);
    if (W.a === "dodge") H.dodge(st, y === undefined ? held(st, i)[0] || foes(st, d.at).filter(function (g) { return !g.tired; })[0] : foe(st, y));
    run(st); return "";
  }
  if (a === "quick") {
    d.once.quick = 1; if (D.DET[d.k].quick === "heal") H.heal(st, st.T.indexOf(worst(st, i)), 1, 1);
    else { var k = d.hand.map(function (h) { return h.u; }).indexOf(x); d.pile.push(d.hand.splice(k < 0 ? 0 : k, 1)[0]); d.left++; } fx(st, { t: "own", i: i }); return "";
  }
  if (a === "play") {
    var n = d.hand.map(function (h) { return h.u; }).indexOf(x), c = d.hand[n], C = D.CARDS[c.c], tg = C.need === "foe" || C.need === "far" ? (y === undefined ? targets(st, i, C.need)[0] : foe(st, y)) : null;
    d.cash -= C.c; d.hand.splice(n, 1); if (!C.fast) { d.left--; if (!C.need || C.need === "clue") provoke(st, i); }
    fx(st, { t: "play", i: i, c: c.c }); log(st, name(st, i)[0] + " plays " + C.n[0] + ".", name(st, i)[1] + " đánh " + C.n[1] + ".");
    if (C.t === "event" || d.out) { d.pile.push(c); if (!d.out && !st.over) C.go(st, i, H, tg); }
    else { put(d, c, C); } run(st); return "";
  }
  if (a === "accuse") { var g = foe(st, x), G = D.FOE[g.k], due = G.acc * st.T.length; d.left--; alive(st).forEach(function (k) { var e2 = st.T[k], m = e2.at === d.at ? Math.min(due, e2.clues) : 0; e2.clues -= m; due -= m; }); st.F.splice(st.F.indexOf(g), 1); st.beaten.push(g.k); if (G.mate) caught(st, g.k); st.vp += G.vp; fx(st, { t: "accuse", f: g.id, i: i, k: g.k }); log(st, "“The culprit is you!” " + G.n[0] + " is unmasked.", "“Thủ phạm chính là ngươi!” " + G.n[1] + " bị lật mặt.", "good"); settle(st); run(st); return ""; }
  d.left--; provoke(st, i); if (d.out || st.over) { run(st); return ""; }
  if (a === "move") { if (same(st, d.at, x) ? d.free && dream(st, x) : st.omen === "bell" && !dream(st, x)) { d.left++; d.free = 0; } go(st, i, x); } if (a === "draw") H.draw(st, i, 1); if (a === "cash") H.cash(st, i, 1);
  /* reading an inscription aloud needs no test, but It hears every word. The phrasebook forgives the first one */
  if (a === "read") { H.clue(st, i, om(st) === "stars" ? 3 : 2); if (st.book) { st.book = 0; fx(st, { t: "own", i: i }); } else H.eye(st, i, 1); }
  if (a === "place") { st.L[d.at].used = 1; cs(st).L[d.at].go.go(st, i, H); }
  run(st); return "";
}
/* one ally and two pieces of gear at a time (small things don't count); a new one takes the place of the oldest */
function put(d, c, C) {
  var max = C.t === "ally" ? 1 : C.free ? 99 : 2, same = d.play.filter(function (p) { return D.CARDS[p.c].t === C.t && !D.CARDS[p.c].free; });
  if (same.length >= max) { d.play.splice(d.play.indexOf(same[0]), 1); d.pile.push({ u: same[0].u, c: same[0].c }); }
  var a = { u: c.u, c: c.c }; if (C.hp) a.hp = C.hp; if (C.nv) a.nv = C.nv; if (C.use && C.use.n) a.n = C.use.n; d.play.push(a);
}

/* ---------- the story moves on ---------- */
function advance(st) {
  var a = act(st), g = a.or || a, S = cs(st); if (g.need) pay(st, g.need * st.T.length); fx(st, { t: "act" });
  if (st.act >= S.acts.length - 1) { if (a.pick) st.ask = { t: "pick", txt: a.pick.t, o: a.pick.o }; else end(st, true, a.or ? "proof" : a.mates ? "two" : ""); return; }
  st.act++; (a.open || []).forEach(function (k) { st.L[k].open = 1; }); if (a.go) a.go(st, H);
  st.ask = { t: "ok", act: 1, n: a.n, txt: a.end };
}
/* goals that are reached by beating somebody */
function settle(st) {
  if (st.over) return; var a = act(st); if (a.beat && st.beaten.indexOf(a.beat) > -1) { if (a.pick) { st.q = []; st.ask = { t: "pick", txt: a.pick.t, o: a.pick.o }; } else end(st, true, "beat"); }
  else if (a.mates && st.caught.length >= a.mates) end(st, true, "all");
}
function run(st) {
  while (!st.over && !st.ask && st.q.length) {
    var s = st.q.shift(), i;
    if (s === "foes") {
      st.F.slice().forEach(function (f) {
        var F = D.FOE[f.k]; if (st.over || f.tired || f.hp <= 0) return;
        if (f.on < 0 && F.hunt && om(st) !== "dark" && !(st.omen === "mud" && dream(st, f.at))) { var best = null; alive(st).forEach(function (k) { var p = path(st, f.at, st.T[k].at, true); if (p && (!best || p.length < best.length)) best = p; }); if (best && best.length) { f.at = best[0]; fx(st, { t: "hunt", f: f.id, at: f.at }); } grab(st, f); }
        if (f.on > -1) bite(st, f, f.on);
        else if (F.far) { var l = alive(st).filter(function (k) { return near(st, f.at, st.T[k].at) && same(st, f.at, st.T[k].at); }); if (l.length) bite(st, f, l[Math.floor(rnd(st) * l.length)]); }
      });
    } else if (s === "rest") {
      st.F.forEach(function (f) { f.tired = 0; grab(st, f); });
      alive(st).forEach(function (k) { var d = st.T[k]; if (d.out || st.over) return; d.once = {}; d.play.forEach(function (p) { p.used = 0; }); if (st.sink) sink(st, k); if (d.out || st.over) return; H.draw(st, k, 1); d.cash++; while (d.hand.length > HAND) H.drop(st, k, 1); });
      Object.keys(st.L).forEach(function (k) { st.L[k].dark = 0; st.L[k].used = 0; });
      if (!st.over) { st.round++; fx(st, { t: "round" }); }
    } else if (s === "doom") { H.doom(st, 1); plan(st); }
    else if (s === "go") alive(st).forEach(function (k) { var d = st.T[k]; d.left = 3 - (d.slow || 0); d.slow = 0; });
    else { i = +s.slice(3); if (!st.T[i].out) trouble(st, i); }
  }
  if (!st.over && !st.ask) plan(st);
}
/* the Organization's plan takes a step when it has enough 🪶 */
function plan(st) {
  var P = cs(st).plan[st.plan]; if (st.over || st.ask || st.doom < P.d) return; st.doom = 0; fx(st, { t: "plan" });
  if (P.lose) { var m = act(st).mates; end(st, !!m && st.caught.length >= 2, "time"); return; }
  st.plan++; if (P.go) P.go(st, H); if (!st.over && !st.ask) st.ask = { t: "ok", plan: 1, n: P.n, txt: P.end };
}
/* every round in a dream takes a detective deeper. Too deep, and their own nightmare finds them */
function sink(st, i) {
  var d = st.T[i]; if (st.omen === "light") d.free = 1; if (!dream(st, d.at)) { d.deep = 0; return; }
  if (++d.deep < st.sink) return; d.deep = 0; st.woken = (st.woken || 0) + 1; fx(st, { t: "mare", i: i }); log(st, name(st, i)[0] + " has slept too deeply: a nightmare!", name(st, i)[1] + " đã ngủ quá sâu: ác mộng!", "bad"); H.spawn(st, "nm_" + d.k, d.at);
}
function trouble(st, i) {
  if (om(st) === "rain" && st.round < 3) return; /* round 2 has just begun: these are the troubles that end round 1 */
  /* sleepers meet other troubles than people who are awake */
  var E1 = dream(st, st.T[i].at) ? "enc2" : "enc", E2 = E1 === "enc" ? "encPile" : "encPile2"; if (!st[E1].length) { st[E1] = mix(st, st[E2]); st[E2] = []; }
  var k = st[E1].pop(), C = D.TROUBLE[k]; if (!C.foe || !D.FOE[C.foe].mate) st[E2].push(k); fx(st, { t: "enc", i: i, k: k });
  if (C.foe) { H.spawn(st, C.foe, st.T[i].at); if (!st.over && !st.ask) st.ask = { t: "ok", i: i, foe: C.foe }; return; }
  if (C.test) st.ask = { t: "test", i: i, sk: C.test[0], base: skill(st, i, C.test[0]), diff: C.test[1], why: { k: "enc", enc: k } }; else st.ask = { t: "ok", i: i, enc: k };
}

/* ---------- a fair player: gives the hints on the page and plays the test campaigns ---------- */
/* the cheapest cards that lift a test to a good chance */
function commit(st, q) {
  var us = [], best = odds(st, q, us), help = {}, l = pool(st, q).map(function (x) { if (x.i !== q.i) help[x.c.u] = 1; return x.c; }).sort(function (a, b) { return (help[a.u] || 0) - (help[b.u] || 0) || (D.CARDS[a.c].t === "skill" ? 0 : 1) - (D.CARDS[b.c].t === "skill" ? 0 : 1) || icons(b.c, q.sk) - icons(a.c, q.sk); });
  l.forEach(function (c) { if (best >= 78 || us.length > 2) return; var s = D.CARDS[c.c].t === "skill", o = odds(st, q, us.concat(c.u)); if (o - best >= (s ? 6 : 11) + (help[c.u] ? 3 : 0)) { us.push(c.u); best = o; } }); return us;
}
function likely(st, q) { return odds(st, q, commit(st, q)); }
/* what ending the round now costs: the foes that hold somebody strike. The page shows it on the button */
function threat(st) { var o = { hp: 0, nv: 0, plan: cs(st).plan[st.plan].d - st.doom <= 1 }; st.F.forEach(function (f) { if (f.hp > 0 && f.on > -1 && !f.tired) { o.hp += D.FOE[f.k].dmg; o.nv += D.FOE[f.k].fear; } }); return o; }
/* returns [i, move, x, y] */
function advice(st) {
  if (st.over || st.ask) return null; if (!can(st, 0, "advance") && (!act(st).mates || st.plan > 1 || alive(st).some(function (i) { return st.T[i].hp < 4 || st.T[i].nv < 4; }))) return [alive(st)[0], "advance"];
  var A = act(st), l = alive(st), n, i, r; for (n = 0; n < l.length; n++) { i = l[n]; r = think(st, i, A); if (r) return [i].concat(r); } return [l[0], "end"];
}
function L0(st, k) { var g = cs(st).L[k].go; return g && g.hush; }
function think(st, i, A) {
  var d = st.T[i], me = held(st, i).filter(function (f) { return !f.tired; }), here = foes(st, d.at), low = d.hp < 3 || d.nv < 3, want, j, c, C;
  if (D.DET[d.k].quick === "heal" && !can(st, i, "quick")) return ["quick"];
  for (j = 0; j < d.play.length; j++) { c = d.play[j]; C = D.CARDS[c.c].use; if (C && !can(st, i, "use", c.u)) { if (C.a === "hush" && st.eye > 1) return ["use", c.u]; if (C.a === "cash") return ["use", c.u]; if (C.a === "heal" && worst(st, i) && (worst(st, i).mhp - worst(st, i).hp > 1 || worst(st, i).mnv - worst(st, i).nv > 1)) return ["use", c.u]; } }
  if (d.left < 1 && D.DET[d.k].quick === "card" && !d.once.quick && d.hand.length > 2) return ["quick", d.hand[0].u];
  if (me.length) for (j = 0; j < d.hand.length; j++) { C = D.CARDS[d.hand[j].c]; if (C.use && C.use.a === "fight" && !can(st, i, "play", d.hand[j].u) && !d.play.some(function (a) { var u = D.CARDS[a.c].use; return u && u.a === "fight"; }) && d.left > 1) return ["play", d.hand[j].u]; }
  /* accuse, or fight whoever has to be beaten */
  for (j = 0; j < here.length; j++) if (!can(st, i, "accuse", here[j].id)) return ["accuse", here[j].id];
  var goalFoe = st.F.filter(function (f) { return f.hp > 0 && ((A.beat || A.beaten) === f.k || (A.mates && D.FOE[f.k].mate)); });
  var fists = Math.max(skill(st, i, fist(st, i)), d.play.some(function (a) { var u = D.CARDS[a.c].use; return u && u.a === "fight"; }) ? 4 : 0);
  var hitme = me.concat(here.filter(function (f) { return me.indexOf(f) < 0 && fists > 2 && (goalFoe.indexOf(f) > -1 || (f.on > -1 && f.on !== i)); }));
  if (hitme.length) {
    var best = null; hitme.forEach(function (f) {
      var F = D.FOE[f.k], q, p, v;
      if (!can(st, i, "fight", f.id)) { p = likely(st, makeTest(st, i, "fight", f.id)) / 100; v = p / Math.max(1, f.hp); if (!best || v > best.v) best = { v: v, p: p, m: ["fight", f.id] }; }
      d.play.forEach(function (a) { var W = D.CARDS[a.c].use; if (W && W.a === "fight" && !can(st, i, "use", a.u, f.id)) { p = likely(st, makeTest(st, i, "fight", f.id, a.u)) / 100; v = p * Math.min(W.dmg, f.hp) / f.hp + .01; if (v > best.v) best = { v: v, p: p, m: ["use", a.u, f.id] }; } });
      d.hand.forEach(function (h) { var K = D.CARDS[h.c]; if ((K.need === "foe" || K.need === "far") && K.t === "event" && !can(st, i, "play", h.u, f.id)) { var g = h.c === "silver" ? 5 : h.c === "snipe" ? 3 : 2; if (K.fast) return; v = Math.min(g, f.hp) / f.hp; if (v > best.v) best = { v: v, p: 1, m: ["play", h.u, f.id] }; } });
    });
    if (me.length) {
      var f0 = me[0], W0 = d.play.filter(function (a) { var u = D.CARDS[a.c].use; return u && u.a === "dodge" && !can(st, i, "use", a.u, f0.id); })[0], weak = !best || best.p < .45 || (low && f0.hp > 2);
      if (weak && W0) return ["use", W0.u, f0.id]; var fast = d.hand.filter(function (h) { return ["april", "doves"].indexOf(h.c) > -1 && !can(st, i, "play", h.u); })[0]; if ((weak || me.length > 1) && fast) return ["play", fast.u];
      var free = d.k === "kid" && !d.once.slip; if (!can(st, i, "evade", f0.id) && (free || weak)) { var pe = likely(st, makeTest(st, i, "evade", f0.id)) / 100; if (free || !best || pe > best.p) return ["evade", f0.id]; }
    }
    if (best && (me.length || !low)) return best.m;
  }
  /* cards worth having early */
  if (!me.length) for (j = 0; j < d.hand.length; j++) {
    c = d.hand[j]; C = D.CARDS[c.c]; if (can(st, i, "play", c.u)) continue;
    if (c.c === "call" && d.cash < 5) return ["play", c.u]; if (c.c === "calm" && worst(st, i) && d.mnv - d.nv > 1) return ["play", c.u];
    if (C.need === "clue" && (!(act(st).need) || clues(st) < needs(st) || true) && st.L[d.at].clues) return ["play", c.u]; if (c.c === "reveal" && st.L[d.at].clues) return ["play", c.u];
    if (C.t === "ally" && !d.play.some(function (p) { return D.CARDS[p.c].t === "ally"; })) return ["play", c.u];
    if (C.t === "gear" && !d.play.some(function (p) { return p.c === c.c; }) && (C.free || d.play.filter(function (p) { return D.CARDS[p.c].t === "gear" && !D.CARDS[p.c].free; }).length < 2)) return ["play", c.u];
  }
  /* reading is quick; the last step before It listens is only worth it when time runs out */
  if (!me.length && !low && !can(st, i, "read") && (A.need || A.beat || A.beaten || A.or) && clues(st) < (A.need ? A.need : 2) * st.T.length && (st.book || st.eye + 1 < st.loud || cs(st).plan[st.plan].d - st.doom < 3)) return ["read"];
  if (st.eye > 1 && !me.length && L0(st, d.at) && !can(st, i, "place")) return ["place"];
  /* a dream that is almost too deep: out, unless the sleeper is nearly awake */
  if (st.sink && dream(st, d.at) && d.deep >= st.sink - 1 && d.left === 1 && !(A.wake && st.sl.at === d.at)) { var dn = next(st, d.at).filter(function (k) { return !dream(st, k); })[0]; if (!can(st, i, "move", dn)) return ["move", dn]; }
  if (A.wake && !can(st, i, "call") && !(me.length && low) && likely(st, makeTest(st, i, "call")) >= 25) return ["call"];
  /* where to be */
  var g = A.or || A, due = g.need ? g.need * st.T.length : A.mates || A.beat || A.beaten ? 2 * st.T.length : 0, have = clues(st), more = have < due || (!g.at && !!due), L = cs(st).L, to = null;
  if (low && L[d.at].go && L[d.at].go.n[0] === "Have a coffee" && !can(st, i, "place") && !me.length) return ["place"];
  if (goalFoe.length && !A.or && have >= due) to = goalFoe.map(function (f) { return f.at; });
  else if (g.at && have >= due) to = [g.at];
  if (A.wake && !goalFoe.length) to = [st.sl.at];
  if (to && !low) { if (to.indexOf(d.at) > -1) to = goalFoe.length ? null : [d.at]; }
  if (!to && st.L[d.at].clues && (more || cs(st).L[d.at].vp)) {
    for (j = 0; j < d.play.length; j++) { c = d.play[j]; C = D.CARDS[c.c].use; if (C && !can(st, i, "use", c.u) && (C.a === "clue" || C.a === "look")) return ["use", c.u]; }
    if (!can(st, i, "look") && likely(st, makeTest(st, i, "look")) >= 40) return ["look"];
  }
  if (!to) { var hard = function (k) { var b = skill(st, i, "wit"); d.play.forEach(function (p) { b += D.CARDS[p.c].look || 0; }); return Math.max(0, L[k].m - b + 1); };
    var r = Object.keys(L).filter(function (k) { return open(st, k) && k !== d.at && (!st.L[k].seen || st.L[k].clues); }).map(function (k) { var p = path(st, d.at, k); return { k: k, v: (p ? p.length : 9) + hard(k) * 1.2 + (st.T.some(function (e, z) { return z !== i && !e.out && e.at === k; }) ? .6 : 0) }; }).sort(function (a, b) { return a.v - b.v; });
    if (more && r.length) to = [r[0].k]; }
  if (to && to[0] !== d.at) {
    var w = to.map(function (k) { return path(st, d.at, k); }).filter(function (p) { return p && p.length; }).sort(function (a, b) { return a.length - b.length; })[0];
    if (w) { for (j = 0; j < d.play.length; j++) { c = d.play[j]; C = D.CARDS[c.c].use; if (C && C.a === "move") { want = C.any && st.L[w[w.length - 1]].seen ? w[w.length - 1] : w[0]; if (!can(st, i, "use", c.u, want)) return ["use", c.u, want]; } } if (!can(st, i, "move", w[0])) return ["move", w[0]]; }
  }
  if (d.left < 1) return null; if (!can(st, i, "look") && likely(st, makeTest(st, i, "look")) >= 30) return ["look"];
  if (me.length) return null; return d.hand.length < 6 ? ["draw"] : ["cash"];
}
/* plays a question the way advice() plays moves */
function reply(st) { var q = st.ask; if (q.t === "again") return { yes: st.T[q.i].nv > 4 && chance(st, q.q, q.n) >= 40 }; return q.t === "test" ? { us: commit(st, q) } : q.t === "pick" ? { n: st.seed & 1 } : {}; }
function autoplay(st) { var n = 0; while (!st.over && n++ < 3000) { if (st.ask) answer(st, reply(st)); else { var a = advice(st), e = move(st, a[0], a[1], a[2], a[3]); if (e) throw new Error("advice gave a bad move: " + JSON.stringify(a) + " " + e); } } return st; }

/* ---------- a saved game may be damaged: only what has the shape of a fresh one, and names only cards, places and people that exist, is played on ---------- */
function kind(x) { return x === null ? "null" : Array.isArray(x) ? "list" : typeof x; }
function like(a, b, but) { return kind(a) === "object" && Object.keys(b).every(function (k) { return but.indexOf(k) > -1 || (kind(a[k]) === kind(b[k]) && (typeof b[k] !== "number" || isFinite(a[k]))); }); }
/* of: which case numbers belong to this campaign */
function saneC(C, of) {
  try {
    return like(C, campaign([], "normal", 1), []) && !!D.BAG[C.lvl] && C.cs % 1 === 0 && of(C.cs) && C.team.length > 0 && C.team.length < 3 && C.res.every(function (r) { return kind(r) === "object" && Array.isArray(r.caught); }) &&
      C.team.every(function (m) { return like(m, { k: "", add: [], hp: 0, nv: 0, xp: 0 }, []) && !!D.DET[m.k] && m.add.every(function (c) { return !!D.CARDS[c]; }); });
  } catch (e) { return false; }
}
/* done: a game that is over may stay (in the campaign in three times the others go on) */
function sane(C, st, done) {
  try {
    var b = start(JSON.parse(JSON.stringify(C))), S = caseOf(C.cs), card = function (c) { return kind(c) === "object" && !!D.CARDS[c.c] && !!c.u; }, int = function (n, m) { return typeof n === "number" && n % 1 === 0 && n >= 0 && n < m; }, test = function (q) { return kind(q) === "object" && !!D.SK[q.sk] && kind(q.why) === "object" && isFinite(q.base) && isFinite(q.diff); };
    return st.cs === C.cs && like(st, b, ["ask", "over", "swap", "last", "omen", "aim"]) && (st.omen === undefined || !!omenOf(st.omen)) && (st.aim === undefined || !!aimOf(st.aim)) && (!st.sl || (!!S.L[st.sl.at] && isFinite(st.sl.n))) && (!st.to || (Object.keys(S.L).every(function (k) { return Array.isArray(st.to[k]) && st.to[k].length > 0 && st.to[k].every(function (z) { return !!S.L[z] && st.to[z].indexOf(k) > -1; }) && kind(st.xy[k]) === "object" && int(st.xy[k].x, 3) && int(st.xy[k].y, 2); }) && st.eye >= 0 && st.loud > 0)) && int(st.act, S.acts.length) && int(st.plan, S.plan.length) && st.T.length === C.team.length && (done || !st.over) &&
      st.T.every(function (d, i) { return like(d, b.T[i], []) && d.k === C.team[i].k && !!S.L[d.at] && [d.hand, d.deck, d.pile, d.play].every(function (l) { return l.every(card); }); }) &&
      st.F.every(function (f) { return like(f, { id: 0, k: "", at: "", hp: 0, max: 0, on: 0, tired: 0 }, []) && !!D.FOE[f.k] && !!S.L[f.at] && int(f.on + 1, st.T.length + 1); }) && Object.keys(b.L).every(function (k) { return like(st.L[k], { clues: 0, seen: 0, dark: 0, used: 0 }, []); }) &&
      st.enc.concat(st.encPile, st.enc2 || [], st.encPile2 || []).every(function (k) { return !!D.TROUBLE[k]; }) && st.bag.length > 0 && st.bag.every(function (t) { return typeof t === "string"; }) && st.log.every(function (l) { return kind(l) === "object" && typeof l.en === "string" && typeof l.vi === "string"; }) && st.q.every(function (x) { return typeof x === "string"; }) && (st.ask === null ? done || !st.q.length : (kind(st.ask) === "object" && ["ok", "pick", "test", "again"].indexOf(st.ask.t) > -1 && (st.ask.i === undefined || int(st.ask.i, st.T.length)) && (st.ask.t !== "test" || test(st.ask)) && (st.ask.t !== "again" || (test(st.ask.q) && st.ask.q.i === st.ask.i && int(st.ask.i, st.T.length) && st.ask.com.every(card) && isFinite(st.ask.n) && kind(st.ask.r) === "object" && typeof st.ask.r.t === "string"))));
  } catch (e) { return false; }
}
var E = { D: D, omenOf: omenOf, aimOf: aimOf, dream: dream, same: same, under: under, voice: voice, om: om, next: next, spot: spot, like: like, saneC: saneC, sane: sane, campaign: campaign, start: start, swap: swap, finish: finish, ending: ending, canBuy: canBuy, buy: buy, deckOf: deckOf, can: can, move: move, answer: answer, odds: odds, chance: chance, pool: pool, threat: threat, reached: reached, GRIT: GRIT, total: total, icons: icons, test: makeTest, tok: tokenValue, skill: skill, mystery: mystery, foe: foe, foes: foes, settle: settle, held: held, alive: alive, act: act, cs: cs, needs: needs, clues: clues, goal: goal, open: open, near: near, path: path, targets: targets, commit: commit, advice: advice, reply: reply, autoplay: autoplay, H: H };
root.BeikaEngine = E; if (typeof module !== "undefined" && module.exports) module.exports = E;
})(typeof window === "undefined" ? globalThis : window);
