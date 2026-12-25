/* Detective of the Multiverse: the Conan card game with multiverse time travel.
   Every board in the grid is a whole card-game table. Playing a board is one Main phase on that table; ending the turn
   there makes the next table to its right. A character can travel to another table where it is your turn, and a trip
   into the past splits off a new timeline. Solve your case on any table to win.
   The engine (top) has no DOM code, so tests can load it in Node. The page UI (bottom) draws the grid on a canvas. */
(function () {
"use strict";

/* ============================== ENGINE ============================== */
var E = (function () {
  var UID = 0;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  /* Copies a table for the next change. Cards outside Scene never change, so tables share them;
     Scene characters change state (asleep, just entered), so each table gets its own copies. */
  function copyBoard(b) {
    return { P: b.P.map(function (P) {
      var q = {}; for (var k in P) q[k] = P[k];
      q.deck = P.deck.slice(); q.hand = P.hand.slice(); q.file = P.file.slice(); q.ev = P.ev.slice(); q.rem = P.rem.slice();
      q.scene = P.scene.map(function (c) { var r = {}; for (var k2 in c) r[k2] = c[k2]; return r; });
      return q;
    }), log: b.log.slice(), won: b.won, lost: b.lost };
  }

  function mkDeck(def) {
    var d = [];
    def.cards.forEach(function (k) {
      for (var i = 0; i < k.x; i++) {
        var c = { u: ++UID, k: k.k, n: k.n, lv: k.lv, t: k.t || "c" };
        if (c.t === "c") { c.ap = k.ap; c.lp = k.lp; if (k.sw) c.sw = 1; if (k.as) c.as = 1; if (k.ci) c.ci = k.ci; }
        else c.ef = k.lv <= 2 ? "draw" : "snipe";
        d.push(c);
      }
    });
    return shuffle(d);
  }
  function mkP(def, key, lv) {
    return { key: key, deck: mkDeck(def), hand: [], file: [], ev: [], rem: [], scene: [],
      pt: "active", plp: def.partner.lp, ph: "case", lv: lv, uh: false, ui: false, hint: false };
  }
  /* who is to move on a board at this ply: the first player on even plies */
  function who(st, ply) { return ((ply % 2) + 2) % 2 === 0 ? st.first : 1 - st.first; }

  function newGame(decks, keyA, keyB, first) {
    var b = { P: [mkP(decks[keyA], keyA, decks[keyA].caze.lv[first === 0 ? 0 : 1]), mkP(decks[keyB], keyB, decks[keyB].caze.lv[first === 1 ? 0 : 1])], log: [], won: null, lost: null };
    for (var i = 0; i < 5; i++) { draw(b, 0); draw(b, 1); }
    autoPhase(b, first, true);
    return { first: first, minL: 0, maxL: 0, over: null, tl: { 0: { start: 0, boards: [{ s0: b, s: b }], parent: null } } };
  }

  /* ---- multiverse bookkeeping (the same shape as 5D chess) ----
     Each table record is {s0, s}: s0 is the table at the start of its Main phase, s is how it looks now.
     A table is never changed in place (every change makes a copy), so a fresh record can use one object for both. */
  function endPly(t) { return t.start + t.boards.length - 1; }
  function rec(st, l, p) { var t = st.tl[l]; if (!t) return null; var k = p - t.start; return k >= 0 && k < t.boards.length ? t.boards[k] : null; }
  /* a player's extra timelines only count while the other player has made nearly as many (one ahead at most) */
  function isActive(st, l) {
    var a = st.maxL, b = -st.minL;
    if (l > 0) return l <= Math.min(a, b + 1);
    if (l < 0) return -l <= Math.min(b, a + 1);
    return true;
  }
  /* the present is the earliest last table among the active timelines */
  function present(st) {
    var m = Infinity;
    for (var l = st.minL; l <= st.maxL; l++) if (isActive(st, l)) { var e = endPly(st.tl[l]); if (e < m) m = e; }
    return m;
  }
  function toMove(st) { return who(st, present(st)); }
  function playable(st, pi) {
    var r = [];
    for (var l = st.minL; l <= st.maxL; l++) { var e = endPly(st.tl[l]); if (who(st, e) === pi) r.push({ l: l, p: e }); }
    return r;
  }
  function required(st, pi) {
    var pr = present(st); if (who(st, pr) !== pi) return [];
    var r = [];
    for (var l = st.minL; l <= st.maxL; l++) if (isActive(st, l) && endPly(st.tl[l]) === pr) r.push({ l: l, p: pr });
    return r;
  }
  function cloneSt(st) {
    var t = { first: st.first, minL: st.minL, maxL: st.maxL, over: st.over, tl: {} };
    for (var l = st.minL; l <= st.maxL; l++) { var o = st.tl[l]; t.tl[l] = { start: o.start, boards: o.boards.slice(), parent: o.parent }; }
    return t;
  }

  /* ---- one table ---- */
  function fileCount(P) { return P.file.length + (P.pt === "file" ? 1 : 0); }
  function say(b, t) { b.log.push(t); if (b.log.length > 30) b.log.shift(); }
  /* Refresh (manual page 20): the moment a deck runs out, the Remove area is shuffled into a new deck and the other
     player gains 1 evidence. An empty Remove area at that moment loses the game. */
  function refresh(b, pi) {
    var P = b.P[pi];
    if (!P.rem.length) { if (b.lost === null || b.lost === undefined) b.lost = pi; return; }
    P.deck = shuffle(P.rem.splice(0));
    say(b, "P" + pi + ":refresh");
    gainEv(b, 1 - pi, 1);
  }
  function takeTop(b, pi) {
    var P = b.P[pi];
    if (!P.deck.length) return null;
    var c = P.deck.pop();
    if (!P.deck.length) refresh(b, pi);
    return c;
  }
  function draw(b, pi) { var c = takeTop(b, pi); if (c) b.P[pi].hand.push(c); }
  function gainEv(b, pi, n) { for (var i = 0; i < n; i++) { var c = takeTop(b, pi); if (!c) return; b.P[pi].ev.push(c); } }
  function autoPhase(b, pi, firstTurn) {
    var P = b.P[pi];
    P.pt = "active";
    P.scene.forEach(function (c) { c.st = c.st === "stun" ? "sleep" : "active"; c.fr = false; });
    draw(b, pi);
    for (var i = 0; i < (firstTurn ? 1 : 2); i++) { var c = takeTop(b, pi); if (c) P.file.push(c); }
    P.uh = false; P.ui = false; P.hint = false;
  }
  function canAct(c) { return c.st === "active" && (!c.fr || !!c.sw || !!c.as); }
  function canDeduce(c) { return c.st === "active" && (!c.fr || !!c.sw); }
  function maxCut(P) { var m = 0; P.hand.forEach(function (c) { if (c.ci && c.ci > m) m = c.ci; }); return m; }
  /* plays the smallest Cut-in in hand that covers the gap; returns the AP it adds */
  function useCut(b, pi, need) {
    var P = b.P[pi], best = -1;
    P.hand.forEach(function (c, i) { if (c.ci && c.ci >= need && (best < 0 || c.ci < P.hand[best].ci)) best = i; });
    if (best < 0) return 0;
    var c = P.hand.splice(best, 1)[0]; P.rem.push(c); say(b, "P" + pi + ":cutin:" + c.n + ":" + c.ci); return c.ci;
  }
  function strip(c) { var r = copy(c); delete r.st; delete r.fr; delete r.tr; return r; }
  function removeChar(b, pi, c) { var P = b.P[pi], i = P.scene.indexOf(c); if (i > -1) { P.scene.splice(i, 1); P.rem.push(strip(c)); } }
  /* Contact: the defender is removed if the attacker's AP is equal or higher. Each side may add one Cut-in. */
  function contact(b, pi, atk, def) {
    var a = atk.ap, d = def.ap;
    if (a >= d) d += useCut(b, 1 - pi, a - d + 1);
    if (a < d) a += useCut(b, pi, d - a);
    var win = a >= d;
    say(b, "P" + pi + ":contact:" + atk.n + ":" + a + ":" + def.n + ":" + d + ":" + (win ? "ko" : "safe"));
    if (win) removeChar(b, 1 - pi, def);
  }
  /* guards are chosen for the defender: the weakest active character that can win the Contact */
  function pickGuard(b, pi, atk) {
    var o = b.P[1 - pi], cut = maxCut(o), best = null;
    o.scene.forEach(function (c) { if (c.st === "active" && c.ap + cut > atk.ap && (!best || c.ap < best.ap)) best = c; });
    return best;
  }

  /* Each action checks itself and returns an error code (a reason the page can show), or "" when it is allowed. */
  var A = {
    play: function (b, pi, a, dry) {
      var P = b.P[pi], c = P.hand[a.h]; if (!c) return "nocard";
      if (P.uh && !P.hint) return "usedhand";
      if (c.lv > fileCount(P)) return "level";
      if (c.t === "c" && P.scene.length >= 5 && !(a.sw >= 0 && P.scene[a.sw])) return "full";
      if (dry) return "";
      P.hand.splice(a.h, 1); P.uh = true; P.hint = false;
      if (c.t === "c") {
        if (P.scene.length >= 5) removeChar(b, pi, P.scene[a.sw]);
        var ch = copy(c); ch.st = "active"; ch.fr = true; P.scene.push(ch); say(b, "P" + pi + ":play:" + c.n);
      } else {
        say(b, "P" + pi + ":event:" + c.n + ":" + c.ef);
        if (c.ef === "draw") { draw(b, pi); draw(b, pi); }
        else {
          var o = b.P[1 - pi], tgt = null;
          o.scene.forEach(function (x) { if (x.ap <= 6000 && (!tgt || x.ap > tgt.ap)) tgt = x; });
          if (tgt) { say(b, "P" + pi + ":snipe:" + tgt.n); removeChar(b, 1 - pi, tgt); }
        }
        P.rem.push(c);
      }
      return "";
    },
    hint: function (b, pi, a, dry) {
      var P = b.P[pi];
      if (P.hint) return "hinting"; if (P.uh) return "usedhand"; if (P.ui) return "usedhint"; if (!P.file.length) return "nofile";
      if (dry) return "";
      P.hand.push(P.file.pop()); P.ui = true; P.hint = true; say(b, "P" + pi + ":hint"); return "";
    },
    skip: function (b, pi, a, dry) { var P = b.P[pi]; if (!P.hint) return "nohint"; if (dry) return ""; P.hint = false; P.uh = true; return ""; },
    deduce: function (b, pi, a, dry) {
      var P = b.P[pi];
      if (P.hint) return "hinting";
      if (a.c === "pt") {
        if (P.pt !== "active") return "ptbusy";
        if (dry) return "";
        P.pt = "sleep"; say(b, "P" + pi + ":deduce:pt:" + P.plp); gainEv(b, pi, P.plp); return "";
      }
      var c = P.scene[a.c]; if (!c) return "nocard";
      if (c.st !== "active") return "asleep"; if (!canDeduce(c)) return "fresh";
      if (dry) return "";
      c.st = "sleep"; say(b, "P" + pi + ":deduce:" + c.n + ":" + Math.max(0, c.lp)); gainEv(b, pi, Math.max(0, c.lp)); return "";
    },
    attack: function (b, pi, a, dry) {
      var P = b.P[pi], o = b.P[1 - pi], c = P.scene[a.c]; if (!c) return "nocard";
      if (P.hint) return "hinting";
      if (c.st !== "active") return "asleep"; if (!canAct(c)) return "freshact";
      var tgt = null;
      if (a.t === "case") { if (!o.ev.length) return "noev"; }
      else { tgt = o.scene[a.t]; if (!tgt) return "nocard"; if (tgt.st === "active") return "tgtactive"; }
      if (dry) return "";
      c.st = "sleep";
      var g = pickGuard(b, pi, c);
      say(b, "P" + pi + ":attack:" + c.n + ":" + (tgt ? tgt.n : "case") + (g ? ":guard:" + g.n : ""));
      if (g) { g.st = "sleep"; contact(b, pi, c, g); return ""; }
      if (tgt) { contact(b, pi, c, tgt); return ""; }
      o.rem.push(o.ev.pop()); gainEv(b, pi, 1); say(b, "P" + pi + ":steal"); return "";
    },
    assist: function (b, pi, a, dry) {
      var P = b.P[pi];
      if (P.hint) return "hinting"; if (P.pt !== "active") return "ptbusy";
      if (dry) return "";
      P.pt = "file"; say(b, "P" + pi + ":assist");
      if (P.ph === "case" && fileCount(P) >= 7) { P.ph = "solution"; say(b, "P" + pi + ":solution"); }
      return "";
    },
    solve: function (b, pi, a, dry) {
      var P = b.P[pi];
      if (P.hint) return "hinting"; if (P.ph !== "solution") return "notsol"; if (P.pt !== "active") return "ptbusy"; if (P.ev.length < P.lv) return "fewev";
      if (dry) return "";
      P.pt = "sleep"; b.won = pi; say(b, "P" + pi + ":solved"); return "";
    }
  };

  function checkOver(n, l, p, b) {
    if (b.won !== null && b.won !== undefined) n.over = { w: b.won, l: l, p: p, why: "solved" };
    else if (b.lost !== null && b.lost !== undefined) n.over = { w: 1 - b.lost, l: l, p: p, why: "deckout" };
  }
  /* Runs a table action on the last table of timeline l. Returns {st, err}; the state passed in is never changed. */
  function act(st, l, name, a, dry) {
    var t = st.tl[l]; if (!t || st.over) return { st: st, err: "over" };
    var p = endPly(t), pi = who(st, p), r = t.boards[t.boards.length - 1];
    if (dry) return { st: st, err: A[name](r.s, pi, a || {}, true) };
    var b = copyBoard(r.s), err = A[name](b, pi, a || {}, false);
    if (err) return { st: st, err: err };
    var n = cloneSt(st); n.tl[l].boards[n.tl[l].boards.length - 1] = { s0: r.s0, s: b };
    checkOver(n, l, p, b);
    return { st: n, err: "" };
  }
  /* ends the Main phase on timeline l: the next table appears with the other player's Auto phase done */
  function endTurn(st, l) {
    var t = st.tl[l], p = endPly(t), pi = who(st, p), r = t.boards[t.boards.length - 1];
    if (st.over) return { st: st, err: "over" };
    if (r.s.P[pi].hint) return { st: st, err: "hinting" };
    var b = copyBoard(r.s); b.log = [];
    autoPhase(b, 1 - pi, false);
    var n = cloneSt(st); n.tl[l].boards.push({ s0: b, s: b });
    checkOver(n, l, p + 1, b);
    return { st: n, err: "" };
  }
  /* Where can Scene character ci on timeline l travel? Any table where it is your turn, other than its own:
     another timeline's last table (it joins in), or a past table (a new timeline starts from the beginning of that turn). */
  function travelTargets(st, l, ci) {
    var t = st.tl[l], p = endPly(t), pi = who(st, p), cur = t.boards[t.boards.length - 1].s, c = cur.P[pi].scene[ci], out = [];
    if (!c || !canAct(c) || cur.P[pi].hint || st.over) return out;
    for (var l2 = st.minL; l2 <= st.maxL; l2++) {
      var t2 = st.tl[l2], e2 = endPly(t2);
      for (var p2 = t2.start; p2 <= e2; p2++) {
        if (who(st, p2) !== pi || (l2 === l && p2 === p)) continue;
        var isEnd = p2 === e2, base = isEnd ? t2.boards[p2 - t2.start].s : t2.boards[p2 - t2.start].s0;
        if (base.P[pi].scene.length >= 5) continue;
        out.push({ l: l2, p: p2, branch: !isEnd });
      }
    }
    return out;
  }
  function travel(st, l, ci, l2, p2) {
    var ok = travelTargets(st, l, ci).filter(function (d) { return d.l === l2 && d.p === p2; })[0];
    if (!ok) return { st: st, err: "notravel" };
    var t = st.tl[l], pi = who(st, endPly(t)), last = t.boards[t.boards.length - 1], src = copyBoard(last.s);
    var c = src.P[pi].scene.splice(ci, 1)[0];
    var arrive = copy(c); arrive.st = "active"; arrive.fr = false; arrive.tr = 1;
    say(src, "P" + pi + ":leave:" + c.n);
    var n = cloneSt(st), newL = null;
    n.tl[l].boards[n.tl[l].boards.length - 1] = { s0: last.s0, s: src };
    if (!ok.branch) {
      var t2 = n.tl[l2], r2 = t2.boards[t2.boards.length - 1], b2 = copyBoard(r2.s);
      b2.P[pi].scene.push(arrive); say(b2, "P" + pi + ":arrive:" + c.n);
      t2.boards[t2.boards.length - 1] = { s0: r2.s0, s: b2 };
    } else {
      var base = copyBoard(rec(st, l2, p2).s0); base.log = [];
      base.P[pi].scene.push(arrive); say(base, "P" + pi + ":arrive:" + c.n);
      newL = pi === n.first ? ++n.maxL : --n.minL;
      n.tl[newL] = { start: p2, boards: [{ s0: base, s: base }], parent: { l: l2, p: p2 } };
    }
    /* leaving ends your turn on the table it left */
    var r = endTurn(n, l);
    return { st: r.st, err: r.err, newL: newL };
  }

  /* ---- the bot: plays one table it must play ---- */
  function cardScore(c) { return c.t === "e" ? (c.ef === "snipe" ? 5 : 3) : c.lp * 2.2 + c.ap / 2000 + (c.sw ? 1.2 : 0) + (c.as ? 0.6 : 0) + c.lv * 0.05; }
  /* level: "easy" / "normal" play from what they learned by self-play (below); "old-easy" / "old-normal" are the earlier
     fixed rules, kept to measure against and as the fallback when assets/bot-weights.js is missing. */
  function botBoard(st, l, level, allowBranch) {
    /* with this many timelines open, learned bots stop splitting off more, so a turn stays short enough to follow */
    if ((NET || HOOK) && RLV[level]) return rlBoard(st, l, level, allowBranch && st.maxL - st.minL < 5);
    level = level.replace(/^old-/, "");
    var steps = [], easy = level === "easy", pi = who(st, endPly(st.tl[l]));
    function run(name, a) { var r = act(st, l, name, a); if (!r.err) { st = r.st; steps.push({ k: "act", name: name, a: a }); } return !r.err; }
    function B() { var t = st.tl[l]; return t.boards[t.boards.length - 1].s; }
    function me() { return B().P[pi]; }
    function op() { return B().P[1 - pi]; }
    if (st.over) return { st: st, steps: steps };
    run("solve", {});
    if (st.over) return { st: st, steps: steps };
    function bestPlay() {
      var P = me(), hi = -1, sc = -1;
      P.hand.forEach(function (c, i) {
        if (c.lv > fileCount(P)) return;
        if (c.t === "e" && c.ef === "snipe" && !op().scene.some(function (x) { return x.ap <= 6000; })) return;
        var s = cardScore(c) + (easy ? Math.random() * 4 : 0); if (s > sc) { sc = s; hi = i; }
      });
      if (hi < 0) return false;
      var a = { h: hi };
      if (P.hand[hi].t === "c" && P.scene.length >= 5) {
        var w = 0; P.scene.forEach(function (c, i) { if (cardScore(c) < cardScore(P.scene[w])) w = i; });
        if (cardScore(P.scene[w]) >= cardScore(P.hand[hi])) return false;
        a.sw = w;
      }
      return run("play", a);
    }
    if (!me().uh && !bestPlay() && !easy && me().file.length >= 3) { if (run("hint", {}) && !bestPlay()) run("skip", {}); }
    /* attack sleeping characters it can beat, and the case when the other player is close to winning */
    var oppClose = op().ev.length >= op().lv - 2;
    for (var i = 0; i < me().scene.length; i++) {
      var cur = me().scene[i]; if (!canAct(cur)) continue;
      var o = op(), ti = -1;
      o.scene.forEach(function (x, j) { if (x.st !== "active" && x.ap <= cur.ap && (ti < 0 || x.ap > o.scene[ti].ap)) ti = j; });
      if (ti >= 0 && (!easy || Math.random() < 0.5)) { run("attack", { c: i, t: ti }); continue; }
      if (o.ev.length && (cur.lp <= 0 || oppClose) && (!easy || Math.random() < 0.5)) run("attack", { c: i, t: "case" });
    }
    /* Normal sometimes keeps a character back to send through time. Tested against bots that never travel and bots that
       plan their trips: these random trips to a present table or the recent past did as well as or better than any of them. */
    var spare = -1;
    if (allowBranch && !easy && Math.random() < 0.3) me().scene.forEach(function (c, j) { if (spare < 0 && canAct(c) && E_hasTargets(st, l, j)) spare = j; });
    me().scene.forEach(function (c, j) { if (j !== spare && canDeduce(c) && c.lp > 0) run("deduce", { c: j }); });
    run("solve", {});
    if (st.over) return { st: st, steps: steps };
    var P = me();
    if (P.ph === "case" && P.pt === "active" && fileCount(P) + 1 >= 7) run("assist", {});
    else if (P.pt === "active" && !(P.ph === "solution" && P.ev.length + P.plp >= P.lv)) run("deduce", { c: "pt" });
    if (spare >= 0 && me().scene[spare] && canAct(me().scene[spare])) {
      var tg = travelTargets(st, l, spare), pres = tg.filter(function (d) { return !d.branch; }),
        past = tg.filter(function (d) { return d.branch && d.p >= endPly(st.tl[l]) - 4; });
      var pk = pres.length ? pres[rnd(pres.length)] : past.length ? past[rnd(past.length)] : null;
      if (pk) {
        var tr = travel(st, l, spare, pk.l, pk.p);
        if (!tr.err) { steps.push({ k: "travel", c: spare, l2: tr.newL !== null ? tr.newL : pk.l, p2: pk.p, branch: pk.branch }); return { st: tr.st, steps: steps }; }
      }
    }
    var e = endTurn(st, l); if (!e.err) { st = e.st; steps.push({ k: "end" }); }
    return { st: st, steps: steps };
  }
  function E_hasTargets(st, l, j) { return travelTargets(st, l, j).length > 0; }

  /* ---- the learned bots: a small network (assets/bot-brain.js) scores every move from what the player can see. It is
     never given the other player's hand or any deck's order. Trained by self-play with tools/train-bots.js.
     t: how freely a level strays from its favourite move; worse-looking moves stay rarer at every level. ---- */
  var NODE = typeof module !== "undefined" && module.exports;
  var BR = NODE ? require("./bot-brain.js") : typeof ConanBrain !== "undefined" ? ConanBrain : null;
  var WEIGHTS = NODE ? require("./bot-weights.js") : typeof CONAN_WEIGHTS !== "undefined" ? CONAN_WEIGHTS : null;
  var RLV = { easy: { t: 4 }, normal: { t: 2 } }, HOOK = null;
  var KIND = ["play", "event", "hint", "skip", "ded", "pt", "case", "char", "assist", "travel", "branch", "end"];
  var RL_S = 58, RL_A = KIND.length + 10 + 5 + 8 + 10;
  var NET = BR ? BR.load(WEIGHTS, "multiverse", RL_S, RL_A) : null;
  function b01(x) { return x ? 1 : 0; }
  function sideNums(P, v) {
    var gap = P.lv - P.ev.length, up = 0, down = 0, lp = 0, lpUp = 0, top = 0, topUp = 0, fc = fileCount(P);
    P.scene.forEach(function (c) { lp += c.lp; top = Math.max(top, c.ap); if (c.st === "active") { up++; topUp = Math.max(topUp, c.ap); if (canDeduce(c)) lpUp += c.lp; } else down++; });
    v.push(P.ev.length / 7, gap / 7, b01(gap <= 0), b01(gap <= 2), b01(gap <= 4), fc / 10, b01(fc >= 6), b01(fc >= 7), b01(P.ph === "solution"),
      b01(P.pt === "active"), b01(P.pt === "file"), P.hand.length / 7, P.deck.length / 30, b01(P.deck.length < 5), b01(!P.rem.length), up / 5, down / 5, lp / 5, lpUp / 5, top / 8000, topUp / 8000,
      b01((P.ph === "solution" || fc + 2 >= 7) && gap - lp <= 0));
  }
  function rlState(st, l, pi, allowBranch) {
    var t = st.tl[l], b = t.boards[t.boards.length - 1].s, P = b.P[pi], v = [], ch = 0, ci = 0, hi = 0, best = 0;
    sideNums(P, v); sideNums(b.P[1 - pi], v);
    P.hand.forEach(function (c) { if (c.t === "c") ch++; if (c.ci) ci++; if (c.lv > fileCount(P)) hi++; else best = Math.max(best, cardScore(c)); });
    /* the other live tables: how close either side is to solving there */
    var mine = 9, theirs = 9, n = 0;
    for (var k = st.minL; k <= st.maxL; k++) { n++; if (k === l) continue; var q = st.tl[k], z = q.boards[q.boards.length - 1].s; mine = Math.min(mine, z.P[pi].lv - z.P[pi].ev.length); theirs = Math.min(theirs, z.P[1 - pi].lv - z.P[1 - pi].ev.length); }
    v.push(ch / 5, ci / 4, hi / 5, best / 6, maxCut(P) / 3000, b01(P.uh), b01(P.ui), b01(P.hint), Math.min(endPly(t), 30) / 20, Math.min(n, 8) / 8, mine / 9, theirs / 9, b01(allowBranch), b01(isActive(st, l)));
    if (v.length !== RL_S) throw new Error("multiverse state size " + v.length);
    return Float32Array.from(v);
  }
  function rlMove(kind, c, t, cmp, dest) {
    var v = new Float32Array(RL_A), at = KIND.length, i;
    v[KIND.indexOf(kind)] = 1;
    if (c) [c.lv / 8, (c.ap || 0) / 8000, (c.lp || 0) / 2, b01(c.sw), b01(c.as), (c.ci || 0) / 3000, b01(c.t === "e"), b01(c.ef === "snipe"), b01(c.fr), cardScore(c) / 6].forEach(function (y, j) { v[at + j] = y; });
    at += 10; if (t) [t.lv / 8, t.ap / 8000, t.lp / 2, b01(t.sw), cardScore(t) / 6].forEach(function (y, j) { v[at + j] = y; });
    at += 5; if (cmp) for (i = 0; i < cmp.length; i++) v[at + i] = cmp[i];
    at += 8; if (dest) for (i = 0; i < dest.length; i++) v[at + i] = dest[i];
    return v;
  }
  /* every move on this table, as {name, a, f: its numbers} */
  function rlMoves(st, l, pi, allowBranch) {
    var t = st.tl[l], b = t.boards[t.boards.length - 1].s, P = b.P[pi], o = b.P[1 - pi], out = [], seen = {};
    function ok(name, a) { return !A[name](b, pi, a, true); }
    function add(name, a, f) { out.push({ name: name, a: a, f: f }); }
    P.hand.forEach(function (c, i) {
      var a = { h: i }, full = c.t === "c" && P.scene.length >= 5, w = 0;
      if (seen[c.k]) return;
      if (full) { P.scene.forEach(function (x, j) { if (cardScore(x) < cardScore(P.scene[w])) w = j; }); a.sw = w; }
      if (c.ef === "snipe" && !o.scene.some(function (x) { return x.ap <= 6000; })) return;
      if (!ok("play", a)) return;
      seen[c.k] = 1;
      var best = 0; if (c.ef === "snipe") o.scene.forEach(function (x) { if (x.ap <= 6000) best = Math.max(best, cardScore(x)); });
      add("play", a, rlMove(c.t === "e" ? "event" : "play", c, null, [0, 0, 0, 0, 0, b01(full), full ? (cardScore(c) - cardScore(P.scene[w])) / 4 : 0, best / 6]));
    });
    if (P.hint) { add("skip", {}, rlMove("skip")); return out; }
    if (P.file.length >= 2 && ok("hint", {})) add("hint", {}, rlMove("hint")); /* FILE cards are face down: it does not know what it will get */
    var gs = o.scene.filter(function (x) { return x.st === "active"; }), mg = gs.reduce(function (m, x) { return Math.max(m, x.ap); }, 0);
    function cmp(c, tg) { return [tg ? (c.ap - tg.ap) / 3000 : 0, b01(tg && c.ap >= tg.ap), gs.length / 4, gs.filter(function (g) { return g.ap > c.ap; }).length / 3, gs.length ? (c.ap - mg) / 3000 : 0, b01(!gs.length), b01(o.ev.length >= o.lv), 0]; }
    P.scene.forEach(function (c, i) {
      if (c.lp > 0 && canDeduce(c)) add("deduce", { c: i }, rlMove("ded", c, null, [0, 0, 0, 0, 0, 0, 0, b01(P.ph === "solution" && P.pt === "active" && P.ev.length + c.lp >= P.lv)]));
      if (!canAct(c)) return;
      if (o.ev.length) add("attack", { c: i, t: "case" }, rlMove("case", c, null, cmp(c)));
      o.scene.forEach(function (x, j) { if (x.st !== "active") add("attack", { c: i, t: j }, rlMove("char", c, x, cmp(c, x))); });
      /* trips: any present table, or one of the last few turns (that splits off a new timeline) */
      var e = endPly(t);
      travelTargets(st, l, i).forEach(function (d) {
        if (d.branch && (!allowBranch || d.p < e - 4)) return;
        var z = d.branch ? rec(st, d.l, d.p).s0 : rec(st, d.l, d.p).s, M = z.P[pi], O = z.P[1 - pi], mg2 = M.lv - M.ev.length, og = O.lv - O.ev.length;
        add("travel", { c: i, l: d.l, p: d.p, branch: d.branch }, rlMove(d.branch ? "branch" : "travel", c, null, null,
          [mg2 / 7, og / 7, b01(M.ph === "solution"), b01(O.ph === "solution"), b01(M.ph === "solution" && M.pt === "active" && mg2 <= c.lp), M.scene.length / 5, O.scene.length / 5, fileCount(M) / 10, (e - d.p) / 6, b01(d.l === l)]));
      });
    });
    if (P.pt === "active") { add("deduce", { c: "pt" }, rlMove("pt", null, null, [0, 0, 0, 0, 0, 0, 0, b01(P.ph === "solution")])); if (P.ph === "case" && fileCount(P) >= 6) add("assist", {}, rlMove("assist")); }
    add("end", {}, rlMove("end"));
    return out;
  }
  function rlBoard(st, l, level, allowBranch) {
    var steps = [], pi = who(st, endPly(st.tl[l]));
    for (var n = 0; n < 40 && !st.over; n++) {
      var r = act(st, l, "solve", {});
      if (!r.err) { st = r.st; steps.push({ k: "act", name: "solve", a: {} }); break; }
      var ms = rlMoves(st, l, pi, allowBranch), i = 0;
      if (ms.length > 1) { var s = rlState(st, l, pi, allowBranch), f = ms.map(function (m) { return m.f; }); i = HOOK ? HOOK(pi, s, f) : BR.choose(NET, s, f, RLV[level].t); }
      var m = ms[i];
      if (m.name === "end") break;
      if (m.name === "travel") {
        var tr = travel(st, l, m.a.c, m.a.l, m.a.p);
        if (tr.err) break;
        steps.push({ k: "travel", c: m.a.c, l2: tr.newL !== null ? tr.newL : m.a.l, p2: m.a.p, branch: m.a.branch });
        return { st: tr.st, steps: steps };
      }
      r = act(st, l, m.name, m.a); if (r.err) break;
      st = r.st; steps.push({ k: "act", name: m.name, a: m.a });
    }
    if (st.over) return { st: st, steps: steps };
    /* an awake partner deduces before the turn ends: it costs nothing, since it wakes up again next turn */
    var d = act(st, l, "deduce", { c: "pt" }); if (!d.err) { st = d.st; steps.push({ k: "act", name: "deduce", a: { c: "pt" } }); if (st.over) return { st: st, steps: steps }; }
    var e = endTurn(st, l); if (!e.err) { st = e.st; steps.push({ k: "end" }); }
    return { st: st, steps: steps };
  }

  return {
    newGame: newGame, who: who, endPly: endPly, rec: rec, isActive: isActive, present: present, toMove: toMove,
    playable: playable, required: required, act: act, endTurn: endTurn, travel: travel, travelTargets: travelTargets,
    fileCount: fileCount, canAct: canAct, canDeduce: canDeduce, botBoard: botBoard,
    rl: { S: RL_S, A: RL_A, levels: RLV, ready: function () { return !!NET; }, hook: function (f) { HOOK = f; }, setNet: function (n) { NET = n; }, state: rlState, moves: rlMoves }
  };
})();

if (typeof module !== "undefined" && module.exports) { module.exports = E; return; }
if (typeof document === "undefined" || !document.getElementById("mvStage")) return;

/* ============================== PAGE UI ============================== */
var DECKS = window.MV_DECKS, FX = window.ConanFX, K = window.ArenaKit, SY = window.ConanScenery;
var LANG = (function () { try { var s = localStorage.getItem("conanLang"); if (s === "vi" || s === "en") return s; } catch (e) {} return String(navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en"; })();
function L(en, vi) { return LANG === "vi" ? vi : en; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
var $ = function (id) { return document.getElementById(id); };

var DECK_VI = { conan: "Conan", org: "Tổ chức Áo Đen", heiji: "Heiji Hattori", kid: "Siêu đạo chích Kid", akai: "Akai", amuro: "Amuro" };
var CARD_COL = { blue: "#3f7fe8", black: "#4a4458", green: "#2f9d5b", white: "#c9ccd9", red: "#d6453d", yellow: "#d9a516" };
var SIDE_COL = ["#58c4ff", "#ff8a66"]; /* yours and the opponent's, as on the Play table */
var ERR = {
  nocard: ["That card is not there.", "Không có lá đó."], usedhand: ["You already played from hand this turn.", "Bạn đã đánh bài từ tay trong lượt này."],
  level: ["Its level is higher than your FILE count.", "Cấp của lá cao hơn số lá FILE."], full: ["Scene is full: pick a character to switch out.", "Hiện trường đã đầy: chọn một nhân vật để đổi."],
  hinting: ["Finish Next Hint first: play a card or skip.", "Hãy xong Gợi ý kế tiếp trước: đánh một lá hoặc bỏ qua."], usedhint: ["Next Hint was already used this turn.", "Đã dùng Gợi ý kế tiếp trong lượt này."],
  nofile: ["Your FILE area is empty.", "Khu FILE trống."], nohint: ["No Next Hint in progress.", "Không có Gợi ý kế tiếp nào đang chờ."],
  ptbusy: ["Your partner is not active.", "Cộng sự của bạn không ở trạng thái hoạt động."], asleep: ["That character is asleep.", "Nhân vật đó đang ngủ."],
  fresh: ["It just entered: it can't deduce this turn (no Swift).", "Vừa vào sân: không thể suy luận lượt này (không có Nhanh nhẹn)."],
  freshact: ["It just entered: no Actions or travel this turn (no Swift or Assault).", "Vừa vào sân: không thể Hành động hay du hành lượt này (không có Nhanh nhẹn hay Đột kích)."],
  noev: ["Their case has no evidence to take.", "Vụ án của họ không có chứng cứ để lấy."], tgtactive: ["Only sleeping characters can be attacked.", "Chỉ tấn công được nhân vật đang ngủ."],
  notsol: ["Your case is still in its case phase: Assist with 7 FILE cards first.", "Vụ án vẫn ở giai đoạn vụ án: hãy Hỗ trợ khi có 7 lá FILE trước."],
  fewev: ["Not enough evidence yet.", "Chưa đủ chứng cứ."], notarget: ["Nothing to attack: they have no sleeping characters and no evidence.", "Không có gì để tấn công: họ không có nhân vật đang ngủ và không có chứng cứ."], notravel: ["There is no table it can travel to.", "Không có bàn nào để du hành tới."], over: ["The game is over.", "Ván đã kết thúc."]
};
function errText(e) { var x = ERR[e] || [e, e]; return L(x[0], x[1]); }

var cv = $("mvCanvas"), ctx = cv.getContext("2d"), stage = $("mvStage");
var G = null, cam = { x: 0, y: 0, z: 1 }, camT = null, dirty = true, DPR = 1, VW = 0, VH = 0;
var focus = null, ui = { attackFrom: null, travelFrom: null, travelT: [], switchFor: null, sel: null };
var BW = 300, BH = 214, GX = 130, GY = 96, CW = BW + GX, RH = BH + GY;

function deckName(k) { return LANG === "vi" ? DECK_VI[k] || DECKS[k].name : DECKS[k].name; }
function pName(pi) {
  if (!G) return "";
  if (G.mode === "bot") return pi === G.human ? L("You", "Bạn") : "Bot";
  return L("Player ", "Người chơi ") + (pi + 1);
}
function lName(l) { return "L" + (l > 0 ? "+" + l : l < 0 ? "−" + (-l) : "0"); }
function turnOf(p) { return Math.floor(p / 2) + 1; }
function where(l, p) { return "(" + lName(l) + " " + L("T", "L") + turnOf(p) + ")"; }
function owner() { return G.log.length ? G.log[G.log.length - 1].pi : E.toMove(G.s); }
function viewer() { return G.mode === "bot" ? G.human : owner(); }
function isHumanTurn() { return !G.s.over && (G.mode === "duo" || owner() === G.human); }

/* ---------- game flow ---------- */
/* opened: the game made when the page loads is only a picture of the map; nobody moves until you press Play */
function newGame(opened) {
  var mode = $("mvMode").value, mine = $("mvDeck").value, theirs = $("mvOpp").value;
  if (theirs === "random") { var ks = Object.keys(DECKS).filter(function (k) { return k !== mine; }); theirs = ks[Math.floor(Math.random() * ks.length)]; }
  var f = $("mvFirst").value, first = f === "me" ? 0 : f === "them" ? 1 : Math.floor(Math.random() * 2);
  G = { s: E.newGame(DECKS, mine, theirs, first), mode: mode, human: 0, level: $("mvLevel").value, undo: [], moves: [], prevMoves: [], log: [], busy: false, branched: false };
  $("mvOver").hidden = true; clearUi(); focus = null; K.forget();
  if (opened === true || !FX.on()) { startTurn(true, opened !== true); return; }
  /* the case file is opened first; nobody moves before that */
  var me = G; startTurn(true, false); SY.file({ title: L("Detective of the Multiverse", "Thám tử Đa vũ trụ"), sub: deckName(mine) + " – " + deckName(theirs), ic: "🌌", stamp: "L0" }); setTimeout(function () { if (G === me) startTurn(true, true); }, FX.dur(1500));
}
function openTable() { $("mvPlay").classList.remove("idle"); SY.set($("mvPlay"), "cosmos"); K.enter($("mvPlay"), { pages: pages, music: function () { return "worlds"; }, onLeave: function () { SY.clear(); $("mvPlay").classList.add("idle"); PICS = {}; $("mvResume").hidden = !G || !!G.s.over; setTimeout(resize, 0); } }); resize(); wake(); }
/* the pages the ☰ menu offers during a game */
function pages() {
  function part(sel) { return function () { return document.querySelector(sel).outerHTML; }; }
  return [{ l: L("Case log", "Nhật ký vụ án"), h: part("#mvLog") }, { l: L("Symbols", "Ký hiệu"), h: part(".mv-legend") }, { l: L("How to play", "Cách chơi"), h: part(".mv-rules") }];
}
function clearUi() { ui = { attackFrom: null, travelFrom: null, travelT: [], switchFor: null, sel: null }; }
function startTurn(first, live) {
  var pi = E.toMove(G.s);
  G.undo = []; G.moves = []; G.branched = false; clearUi();
  G.busy = G.mode === "bot" && pi !== G.human;
  G.log.push({ pi: pi, n: turnOf(E.present(G.s)), lines: [] });
  var req = E.required(G.s, pi);
  focus = req.length ? { l: req[0].l, p: req[0].p } : null;
  focusPlayable(!first && !(K.on() && isHumanTurn())); if (first) snapCam();
  render();
  if (G.mode === "duo" && !first) flash(L("Pass the device to ", "Đưa máy cho ") + pName(pi) + " 🔁", true);
  if (first && !live) { G.busy = true; return; }
  if (K.on()) FX.banner(G.mode === "duo" || pi !== G.human ? esc(pName(pi)) : L("Your turn", "Lượt của bạn"), L("Turn ", "Lượt ") + turnOf(E.present(G.s)), pi === viewer() ? "me" : "op");
  if (!isHumanTurn()) setTimeout(runBot, FX.on() ? FX.dur(1000) : 650);
}
function commit(st, line, mv) {
  G.undo.push({ s: G.s, moves: G.moves.slice(), lines: G.log[G.log.length - 1].lines.slice(), focus: focus, branched: G.branched });
  G.s = st;
  if (line) G.log[G.log.length - 1].lines.push(line);
  if (mv) G.moves.push(mv);
  clearUi();
  if (G.s.over) return finish();
  /* stay on a table that is still yours, otherwise move to the next one you must play */
  var pi = owner(), t = focus && G.s.tl[focus.l];
  if (!t || E.endPly(t) !== focus.p || E.who(G.s, focus.p) !== pi) {
    var nx = nextTable();
    if (nx) { focus = nx; focusBoard(nx.l, nx.p); }
    else if (t) focus = { l: focus.l, p: E.endPly(t) };
  }
  render();
}
async function doAct(name, a) {
  if (!focus || !isHumanTurn() || G.busy) return;
  var me = G, before = E.rec(G.s, focus.l, focus.p).s.log.length, r = E.act(G.s, focus.l, name, a);
  if (r.err) { flash(errText(r.err)); return; }
  var added = E.rec(r.st, focus.l, focus.p).s.log.slice(before);
  if (name === "attack") { G.busy = true; await strikeFor(added, owner()); if (G !== me) return; G.busy = false; }
  commit(r.st, where(focus.l, focus.p) + " " + added.map(logText).join(" · "));
  tellContact(added);
}
/* shows an attack on the table that is on screen: the attacker rushes at its target, or at the guard who steps in */
async function strikeFor(added, pi) {
  var x = added.filter(function (q) { return q.split(":")[1] === "attack"; })[0]; if (!x || !FX.on() || !K.on()) return;
  var p = x.split(":"), side = pi === viewer() ? "me" : "op", foe = side === "me" ? "op" : "me";
  function find(sd, n, asleep) { return [].filter.call($("mvTable").querySelectorAll(".mat-" + sd + " .slot.ch"), function (e) { return e.querySelector("b").textContent === n && e.classList.contains("sleep") === asleep; })[0]; }
  var a = find(side, p[2], false), b = p[4] === "guard" ? find(foe, p[5], false) : p[3] === "case" ? $("mvTable").querySelector(".mat-" + foe + " .tstrip") : find(foe, p[3], true);
  if (a && b) await FX.strike(a, b);
}
/* guards and Cut-ins are chosen automatically, so say how the Contact went */
function tellContact(added) {
  var c = added.filter(function (x) { return /^(cutin|contact)$/.test(x.split(":")[1]); });
  if (c.length) flash(c.map(logText).join(" · "), /:ko$/.test(c[c.length - 1]) === (+c[c.length - 1].charAt(1) === viewer()));
}
function doEnd() {
  if (!focus || !isHumanTurn() || G.busy) return;
  var l = focus.l, p = focus.p, r = E.endTurn(G.s, l);
  if (r.err) { flash(errText(r.err)); return; }
  commit(r.st, where(l, p) + " ⏭ " + L("turn ended", "kết thúc lượt"), { k: "end", l: l, p: p });
}
function doTravel(dest) {
  var l = focus.l, p = focus.p, ci = ui.travelFrom, c = E.rec(G.s, l, p).s.P[owner()].scene[ci];
  var r = E.travel(G.s, l, ci, dest.l, dest.p);
  if (r.err) { flash(errText(r.err)); return; }
  var l2 = r.newL !== null ? r.newL : dest.l;
  var line = where(l, p) + " 🌌 " + c.n + " → " + where(dest.l, dest.p) + (r.newL !== null ? " · " + L("new timeline ", "dòng thời gian mới ") + lName(r.newL) : "");
  focus = { l: l2, p: dest.p };
  fxAt(l2, dest.p, r.newL !== null);
  commit(r.st, line, { k: "travel", l: l, p: p, l2: l2, p2: dest.p });
  focusBoard(l2, dest.p);
}
function undo() {
  if (!G || !G.undo.length || G.busy || !isHumanTurn()) return;
  var u = G.undo.pop(); G.s = u.s; G.moves = u.moves; G.log[G.log.length - 1].lines = u.lines; focus = u.focus; G.branched = u.branched; clearUi(); render();
}
/* the table the player whose turn it is should play next: one at the present first, then any other of theirs */
function nextTable() {
  var pi = owner(), nx = E.required(G.s, pi)[0] || E.playable(G.s, pi).filter(function (b) { return E.isActive(G.s, b.l); })[0];
  return nx && E.who(G.s, E.present(G.s)) === pi ? { l: nx.l, p: nx.p } : null;
}
function canSubmit() { return !G.s.over && G.moves.length > 0 && E.who(G.s, E.present(G.s)) !== owner(); }
function submit() {
  if (!G || !isHumanTurn() || G.busy) return;
  if (!canSubmit()) { flash(L("First end your turn on every glowing table at the present line.", "Hãy kết thúc lượt trên mọi bàn sáng ở vạch hiện tại trước.")); return; }
  G.prevMoves = G.moves.slice(); startTurn(false);
}
async function runBot() {
  if (G.s.over || isHumanTurn()) { G.busy = false; render(); return; }
  G.busy = true; render();
  var me = G, pi = owner(), guard = 0;
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  while (!G.s.over) {
    var req = E.required(G.s, pi);
    if (!req.length || guard++ > 20) { G.busy = false; G.prevMoves = G.moves.slice(); startTurn(false); return; }
    var l = req[0].l, p = req[0].p, before = E.rec(G.s, l, p).s.log.length;
    focus = { l: l, p: p }; focusBoard(l, p); render(); await wait(req.length > 2 ? 250 : 500); if (G !== me) return;
    var r = E.botBoard(G.s, l, G.level, !G.branched);
    /* play its moves out one at a time (a reshuffled deck may differ for a moment; the real result follows) */
    var acts = r.steps.filter(function (x) { return x.k === "act"; }), pause = Math.min(480, 2600 / Math.max(1, acts.length * req.length));
    for (var i = 0; i < acts.length; i++) {
      var n0 = E.rec(G.s, l, p).s.log.length, q = E.act(G.s, l, acts[i].name, acts[i].a); if (q.err) break;
      var ad = E.rec(q.st, l, p).s.log.slice(n0);
      await strikeFor(ad, pi); if (G !== me) return;
      if (q.st.over) break;
      G.s = q.st; render(); tellContact(ad); await wait(pause); if (G !== me) return;
    }
    var added = E.rec(r.st, l, p).s.log.slice(before);
    G.s = r.st;
    var tr = r.steps.filter(function (x) { return x.k === "travel"; })[0];
    var line = where(l, p) + " " + (added.length ? added.map(logText).join(" · ") : L("ended the turn", "kết thúc lượt"));
    if (tr) {
      G.branched = G.branched || tr.branch;
      line += " → " + where(tr.l2, tr.p2) + (tr.branch ? " · " + L("new timeline ", "dòng thời gian mới ") + lName(tr.l2) : "");
      G.moves.push({ k: "travel", l: l, p: p, l2: tr.l2, p2: tr.p2 });
      fxAt(tr.l2, tr.p2, tr.branch);
    } else G.moves.push({ k: "end", l: l, p: p });
    G.log[G.log.length - 1].lines.push(line);
    if (G.s.over) { finish(); return; }
    focusBoard(l, p + 1);
    render();
    await wait(450); if (G !== me) return;
  }
}
function finish() {
  G.busy = false; clearUi();
  var o = G.s.over, box = $("mvOver");
  var meWon = G.mode === "duo" || o.w === G.human;
  var title = G.mode === "duo" ? "🏆 " + pName(o.w) + L(" wins!", " thắng!") : meWon ? L("🏆 Case solved!", "🏆 Phá án thành công!") : L("🕵️ The bot solved its case first", "🕵️ Bot đã phá án trước");
  var text = o.why === "solved"
    ? L("Solved on timeline ", "Phá án trên dòng thời gian ") + lName(o.l) + L(", turn ", ", lượt ") + turnOf(o.p) + L(". One solved case anywhere in the multiverse is enough!", ". Chỉ cần phá án ở một nơi bất kỳ trong đa vũ trụ!")
    : L("A deck ran out with an empty Remove area.", "Một bộ bài đã hết khi Khu loại bỏ trống.");
  box.querySelector("h3").textContent = title; box.querySelector("p").textContent = text; box.hidden = false;
  focus = { l: o.l, p: o.p }; focusBoard(o.l, o.p);
  render();
  if (K.on()) { FX.sound(meWon ? "win" : "lose"); SY.stamp(box.querySelector(".mv-card-over"), meWon ? L("Case closed", "Đã phá án") : L("Too late", "Quá muộn"), meWon ? "good" : "sad"); }
}

/* turns an engine log code into words */
function logText(code) {
  var a = code.split(":"), who = pName(+a[0].slice(1));
  switch (a[1]) {
    case "play": return who + L(" played ", " đánh ") + a[2];
    case "event": return who + L(" used ", " dùng ") + a[2] + (a[3] === "draw" ? L(" (draw 2)", " (rút 2)") : "");
    case "snipe": return L("removed ", "loại bỏ ") + a[2];
    case "hint": return who + L(": Next Hint", ": Gợi ý kế tiếp");
    case "deduce": return (a[2] === "pt" ? L("partner", "cộng sự") : a[2]) + L(" deduced +", " suy luận +") + a[a.length - 1];
    case "attack": return a[2] + " ⚔ " + (a[3] === "case" ? L("case", "vụ án") : a[3]) + (a[4] === "guard" ? " (" + a[5] + L(" guards)", " đỡ đòn)") : "");
    case "contact": return a[2] + " " + a[3] / 1000 + "k vs " + a[4] + " " + a[5] / 1000 + "k" + (a[6] === "ko" ? L(": removed ", ": loại ") + a[4] : L(": no effect", ": không tác dụng"));
    case "cutin": return "✂️ Cut-in " + a[2] + " +" + a[3] / 1000 + "k";
    case "steal": return L("took 1 evidence", "lấy 1 chứng cứ");
    case "assist": return who + L(": Assist", ": Hỗ trợ");
    case "solution": return L("case → solution phase", "vụ án → giai đoạn giải đáp");
    case "solved": return "🏆 " + who + L(": Case Solved!", ": Phá án!");
    case "refresh": return who + L(" refreshed the deck", " làm mới bộ bài");
    case "leave": return "🌌 " + a[2] + L(" left through time", " rời đi xuyên thời gian");
    case "arrive": return "🌌 " + a[2] + L(" arrived from another time", " tới từ thời điểm khác");
  }
  return code;
}

/* ---------- the selected table and the panel with your moves ---------- */
function picOf(c, deckKey) { var f = DECKS[deckKey].cards.find(function (x) { return x.k === c.k; }); return f && f.im; }
function evText(c) { return c.ef === "draw" ? L("Draw 2", "Rút 2") : L("Remove ≤6000", "Loại ≤6000"); }
function cardText(c) {
  return L("Level ", "Cấp ") + c.lv + " · " + (c.t === "e" ? L("Event: ", "Sự kiện: ") + (c.ef === "draw" ? L("draw 2 cards", "rút 2 lá") : L("remove their strongest character with AP 6000 or less", "loại nhân vật mạnh nhất của họ có AP từ 6000 trở xuống")) : "AP " + c.ap + " · LP " + c.lp) +
    (c.sw ? " · ⚡ " + L("Swift", "Nhanh nhẹn") : "") + (c.as ? " · 💥 " + L("Assault", "Đột kích") : "") + (c.ci ? " · ✂️ Cut-in +" + c.ci : "") + (c.tr ? " · 🌌 " + L("time traveller", "người du hành thời gian") : "");
}
function tagOf(c) { return (c.st !== "active" ? "💤" : c.fr ? "✨" : "") + (c.sw ? "⚡" : "") + (c.as ? "💥" : "") + (c.tr ? "🌌" : ""); }
function btn(label, data, err, cls) {
  /* an unavailable button stays tappable and says why */
  return '<button type="button" class="btn ' + (cls || "ghost") + (err ? " off" : "") + '" data-a="' + esc(data) + '"' + (err ? ' aria-disabled="true" title="' + esc(errText(err)) + '"' : "") + ">" + label + "</button>";
}
function dryErr(name, a) { return E.act(G.s, focus.l, name, a, true).err; }
/* one player's strip: partner, evidence, FILE, deck and hand */
function strip(P, pi, side, pick) {
  var pt = P.pt === "active" ? L("partner ready", "cộng sự sẵn sàng") : P.pt === "file" ? L("partner in FILE", "cộng sự ở FILE") : L("partner asleep", "cộng sự ngủ");
  return '<div class="tstrip' + (pick ? " pickable" : "") + '"' + (pick ? ' data-a="atk:case" role="button" tabindex="0"' : "") + '><span class="tpt pos-' + P.pt + '" title="' + esc(DECKS[P.key].partner.n + " · " + pt) + '">' + K.pic(K.PARTNER[P.key]) + "</span>" +
    '<span class="tname"><b>' + esc(pName(pi)) + "</b><small>" + esc(deckName(P.key)) + " · " + pt + "</small></span>" +
    '<span class="tev"><b class="big" data-n="' + pi + '" data-c="' + P.ev.length + '">' + P.ev.length + " / " + P.lv + "</b>" + K.crow(P.ev.length, P.lv) + "</span>" +
    '<span class="tnum" title="FILE"><b>' + E.fileCount(P) + "</b>FILE</span>" + '<span class="tnum" data-zone="deck' + pi + '"><b>' + P.deck.length + "</b>" + L("Deck", "Bộ bài") + "</span>" +
    (side === "op" ? '<span class="tnum" data-zone="hand' + pi + '"><b>' + P.hand.length + "</b>" + L("Hand", "Tay") + "</span>" : "") +
    '<span class="tph' + (P.ph === "solution" ? " hotx" : "") + '">' + (P.ph === "solution" ? L("Solution phase", "Giai đoạn giải đáp") : L("Case phase", "Giai đoạn vụ án")) + "</span></div>";
}
function tableState() {
  var r = G && focus && E.rec(G.s, focus.l, focus.p); if (!r) return null;
  var isEnd = E.endPly(G.s.tl[focus.l]) === focus.p, mover = E.who(G.s, focus.p), vw = viewer();
  return { b: r.s, isEnd: isEnd, mover: mover, vw: vw, me: r.s.P[vw], op: r.s.P[1 - vw], mine: isHumanTurn() && !G.busy && isEnd && mover === owner() && !G.s.over };
}
function renderPanel() {
  var box = $("mvTable"), T = tableState();
  if (!T) { box.innerHTML = ""; return; }
  K.redraw(box, focus.l + ":" + T.vw, function () { box.innerHTML = tableHtml(T); });
  $("mvActs").innerHTML = actsHtml(T);
  $("mvBtns").innerHTML = T.mine ?
    (T.me.hint ? btn(L("Skip this play", "Bỏ qua"), "skip", "") : btn(L("Next Hint", "Gợi ý kế tiếp"), "hint", dryErr("hint", {}))) +
    btn(L("Partner", "Cộng sự") + " +" + T.me.plp, "ded:pt", dryErr("deduce", { c: "pt" })) + btn(L("Assist", "Hỗ trợ"), "assist", dryErr("assist", {})) +
    btn(L("Case Solved", "Phá án"), "solve", dryErr("solve", {}), dryErr("solve", {}) ? "ghost" : "gold") + btn(L("End turn here", "Hết lượt ở bàn này"), "end", T.me.hint ? "hinting" : "", canSubmit() ? "ghost" : "gold")
    : isHumanTurn() && !G.busy && nextTable() ? btn(L("Go to a table you can play", "Tới bàn bạn chơi được"), "goto", "", "gold") : G.s.over ? btn(L("Play again", "Chơi lại"), "again", "", "gold") : "";
}
function tableHtml(T) {
  var me = T.me, op = T.op, vw = T.vw, mine = T.mine, atk = mine && ui.attackFrom !== null, turn = T.isEnd && !G.s.over ? T.mover : -1, n = me.hand.length;
  return '<div class="mat mat-op' + (turn === 1 - vw ? " turn" : "") + '">' + strip(op, 1 - vw, "op", atk && !dryErr("attack", { c: ui.attackFrom, t: "case" })) +
    K.scene(op.scene.map(function (c, j) {
      return K.card({ u: c.u, z: "s" + (1 - vw), from: "hand" + (1 - vw), a: atk && !dryErr("attack", { c: ui.attackFrom, t: j }) ? "atk:" + j : "look:o" + j, pick: atk && !dryErr("attack", { c: ui.attackFrom, t: j }), title: cardText(c), name: c.n, im: picOf(c, op.key), ap: c.ap, lp: c.lp, sleep: c.st !== "active", fresh: c.fr, big: true, tag: tagOf(c) });
    })) + "</div>" +
    '<div class="race"><span class="mv-where" style="--tc:' + SIDE_COL[T.mover] + '">' + lName(focus.l) + " · " + L("Turn ", "Lượt ") + turnOf(focus.p) + "</span>" + '<span class="rcv">' + (T.isEnd ? esc(pName(T.mover)) + L(" to move", " đi") : L("The past", "Quá khứ")) + "</span></div>" +
    '<div class="mat mat-me' + (turn === vw ? " turn" : "") + '">' +
    K.scene(me.scene.map(function (c, i) {
      var sw = mine && ui.switchFor !== null, can = mine && !me.hint && (E.canAct(c) || !dryErr("deduce", { c: i }));
      return K.card({ u: c.u, z: "s" + vw, a: sw ? "sw:" + i : "look:s" + i, pick: sw, sel: ui.sel === "s" + i || ui.attackFrom === i || ui.travelFrom === i, ready: can && ui.attackFrom === null, title: cardText(c), name: c.n, im: picOf(c, me.key), ap: c.ap, lp: c.lp, sleep: c.st !== "active", fresh: c.fr, big: true, tag: tagOf(c) });
    })) + strip(me, vw, "me") +
    K.hand(me.hand.map(function (c, i) {
      var e = mine ? dryErr("play", { h: i }) : "x"; if (e === "full") e = "";
      return K.handCard({ u: c.u, z: "h" + vw, from: "deck" + vw, a: "hand:" + i, title: cardText(c), name: c.n, im: picOf(c, me.key), ap: c.ap, lp: c.lp, lv: c.lv, ev: c.t === "e" ? evText(c) : "", i: i, n: n, ok: mine && !e, no: mine && !!e, sel: ui.sel === "h" + i || ui.switchFor === i });
    })) + "</div>";
}
/* what the panel says: the question that is open, the card you picked, or this table's last moves */
function actsHtml(T) {
  var me = T.me, op = T.op, cancel = btn(L("Cancel", "Hủy"), "cancel");
  function ask(t, x) { return '<div class="prompt tb-ask"><b>' + t + '</b><div class="pbtns">' + x + "</div></div>"; }
  if (T.mine && ui.attackFrom !== null) return ask(esc(me.scene[ui.attackFrom].n) + L(": attack what?", ": tấn công gì?"),
    cancel + btn(L("Their case: take 1 evidence", "Vụ án của họ: lấy 1 chứng cứ"), "atk:case", dryErr("attack", { c: ui.attackFrom, t: "case" })) +
    op.scene.map(function (c, j) { return c.st === "active" ? "" : btn(esc(c.n) + " (AP " + c.ap + ")", "atk:" + j, dryErr("attack", { c: ui.attackFrom, t: j })); }).join(""));
  if (T.mine && ui.travelFrom !== null) return ask(L("Pick a table on the map", "Chọn một bàn trên bản đồ"), "</div><p>" + L("🟢 another present table: it joins you there. 🟣 a past table: a new timeline starts from that turn. Leaving ends your turn on this table.", "🟢 bàn hiện tại khác: nhân vật tham gia ở đó. 🟣 bàn quá khứ: dòng thời gian mới bắt đầu từ lượt đó. Rời đi sẽ kết thúc lượt ở bàn này.") + '</p><div class="pbtns">' + cancel);
  if (T.mine && ui.switchFor !== null) return ask(L("Your Scene is full: who leaves?", "Hiện trường đã đầy: ai rời đi?"), me.scene.map(function (c, i) { return btn(esc(c.n) + " (AP " + c.ap + ")", "sw:" + i, ""); }).join("") + cancel);
  var z = ui.sel && ui.sel.charAt(0), i = ui.sel && +ui.sel.slice(1), c = z === "s" ? me.scene[i] : z === "h" ? me.hand[i] : z === "o" ? op.scene[i] : null;
  if (c) {
    var x = "";
    if (T.mine && z === "h") { var e = dryErr("play", { h: i }); x = e && e !== "full" ? "" : btn(L("Play this card", "Đánh lá này"), "play:" + i, "", "gold"); if (!x) x = '<p class="why">' + esc(errText(e)) + "</p>"; }
    if (T.mine && z === "s") {
      var aErr = c.st !== "active" ? "asleep" : !E.canAct(c) ? "freshact" : me.hint ? "hinting" : "", none = !op.ev.length && !op.scene.some(function (y) { return y.st !== "active"; });
      x = btn(L("Deduce", "Suy luận") + " +" + Math.max(0, c.lp), "ded:" + i, dryErr("deduce", { c: i })) + btn(L("Attack", "Tấn công"), "atkfrom:" + i, aErr || (none ? "notarget" : "")) + btn("🌌 " + L("Travel", "Du hành"), "trv:" + i, aErr || (E.travelTargets(G.s, focus.l, i).length ? "" : "notravel"));
    }
    return '<div class="prompt tb-ask"><b>' + esc(c.n) + "</b><p>" + cardText(c) + '</p><div class="pbtns">' + x + btn(L("Close", "Đóng"), "cancel") + "</div></div>";
  }
  var h = !T.isEnd ? '<p class="why">' + L("The past: you can look, not touch. A character can travel back to the start of this turn to split off a new timeline.", "Quá khứ: chỉ xem, không chạm. Một nhân vật có thể quay về đầu lượt này để tách ra dòng thời gian mới.") + "</p>" : "";
  if (me.hint) h += "<p>💡 " + L("Next Hint: play a card of level " + E.fileCount(me) + " or lower, or skip.", "Gợi ý kế tiếp: đánh một lá cấp " + E.fileCount(me) + " trở xuống, hoặc bỏ qua.") + "</p>";
  if (T.b.log.length) h += '<div class="recap"><b>' + L("On this table", "Ở bàn này") + '</b><ol class="tight">' + T.b.log.slice(-6).map(function (q) { return "<li>" + esc(logText(q)) + "</li>"; }).join("") + "</ol></div>";
  return h;
}
$("mvPlay").addEventListener("click", function (e) {
  var bt = e.target.closest("[data-a]"); if (!bt || !G || bt.closest(".ar-sheet")) return;
  if (bt.getAttribute("aria-disabled") === "true") { flash(bt.title); return; }
  var a = bt.getAttribute("data-a"), k = a.split(":")[0], v = a.split(":")[1], T = tableState();
  if (!T) return;
  if (k === "again") { $("mvAgain").click(); return; }
  if (k === "cancel") { var back = ui.travelFrom !== null; clearUi(); render(); if (back) focusPlayable(false); return; }
  if (k === "goto") { var nt = nextTable(); if (nt) { clearUi(); focus = nt; focusBoard(nt.l, nt.p); render(); } return; }
  if (k === "look") { var was = ui.sel; clearUi(); ui.sel = was === v ? null : v; render(); return; }
  /* a touch reads the card first; a mouse click plays it (its tooltip has the details) */
  if (k === "hand") { var er = T.mine ? dryErr("play", { h: +v }) : "x"; if (e.pointerType === "touch" || (er && er !== "full")) { var w2 = ui.sel; clearUi(); ui.sel = w2 === "h" + v ? null : "h" + v; render(); } else playHand(+v); return; }
  if (k === "play") { playHand(+v); return; }
  if (k === "sw") { var hh = ui.switchFor; clearUi(); doAct("play", { h: hh, sw: +v }); return; }
  if (k === "ded") { doAct("deduce", { c: v === "pt" ? "pt" : +v }); return; }
  if (k === "atkfrom") { clearUi(); ui.attackFrom = +v; render(); return; }
  if (k === "atk") { var f = ui.attackFrom; clearUi(); doAct("attack", { c: f, t: v === "case" ? "case" : +v }); return; }
  if (k === "trv") { clearUi(); ui.travelFrom = +v; ui.travelT = E.travelTargets(G.s, focus.l, +v); render(); fitTrip(); return; }
  if (k === "hint" || k === "skip" || k === "assist" || k === "solve") { doAct(k, {}); return; }
  if (k === "end") doEnd();
});
function fitTrip() { fitTo(bbox(ui.travelT.concat([focus])), 60, 1.2); }
function playHand(i) {
  var T = tableState(), c = T && T.me.hand[i]; if (!c || !T.mine) return;
  clearUi();
  if (c.t === "c" && T.me.scene.length >= 5 && !(dryErr("play", { h: i }) && dryErr("play", { h: i }) !== "full")) { ui.switchFor = i; render(); return; }
  doAct("play", { h: i });
}
K.drag($("mvPlay"), function (el) {
  var T = tableState(); if (!T || !T.mine || ui.travelFrom !== null) return null;
  var u = +el.dataset.u, box = $("mvTable");
  if (el.classList.contains("pc")) {
    var h = T.me.hand.findIndex(function (c) { return c.u === u; }), e = dryErr("play", { h: h });
    return { hand: true, ok: !e || e === "full", zone: box.querySelector(".mat-me .c-scene"), drop: function () { playHand(h); } };
  }
  var i = T.me.scene.findIndex(function (c) { return c.u === u; }), t = [];
  function go(x) { return function () { clearUi(); doAct("attack", { c: i, t: x }); }; }
  T.op.scene.forEach(function (c, j) { if (!dryErr("attack", { c: i, t: j })) t.push({ el: box.querySelector('.mat-op [data-u="' + c.u + '"]'), run: go(j) }); });
  if (!dryErr("attack", { c: i, t: "case" })) t.push({ el: box.querySelector(".mat-op .tstrip"), run: go("case") });
  if (!dryErr("deduce", { c: i })) t.push({ el: box.querySelector(".mat-me .tstrip"), run: function () { clearUi(); doAct("deduce", { c: i }); } });
  return { targets: t };
});

/* ---------- HUD ---------- */
var flashT = null;
function flash(msg, good) { var f = $("mvFlash"); f.textContent = msg; f.className = "mv-flash" + (good ? " ok" : ""); f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, 3000); }
/* a case in its solution phase on any newest table darkens the wall */
function mood() {
  var out = [];
  for (var l = G.s.minL; l <= G.s.maxL; l++) { var r = E.rec(G.s, l, E.endPly(G.s.tl[l])); r.s.P.forEach(function (P, pi) { out.push({ sol: P.ph === "solution", near: !G.s.over && P.lv - P.ev.length <= 1, mine: G.mode === "duo" || pi === G.human }); }); }
  K.mood(G, out);
}
function render() { $("mvPlay").classList.toggle("trip", ui.travelFrom !== null); if (G) mood(); hud(); renderPanel(); renderLog(); dirty = true; }
function hud() {
  if (!G) return;
  var pi = owner(), chip = $("mvTurn");
  chip.style.setProperty("--tc", SIDE_COL[pi]);
  chip.innerHTML = '<span class="mv-dot"></span><b>' + esc(pName(pi)) + "</b> " + '<span class="mv-sub">' + L("Present: Turn ", "Hiện tại: Lượt ") + G.log[G.log.length - 1].n + " · " + L("Timelines: ", "Dòng thời gian: ") + (G.s.maxL - G.s.minL + 1) + "</span>";
  var st = $("mvStatus"), msg, cls = "", req = G.s.over ? [] : E.required(G.s, pi);
  if (G.s.over) msg = L("Game over. Look around the map, or play again.", "Hết ván. Xem lại bản đồ, hoặc chơi ván mới.");
  else if (G.busy || !isHumanTurn()) msg = L("🤖 The bot is playing its tables…", "🤖 Bot đang chơi các bàn của nó…");
  else if (ui.travelFrom !== null) msg = L("🌌 Tap where to travel: 🟢 another present table · 🟣 a past table (splits a new timeline).", "🌌 Chạm nơi muốn du hành: 🟢 bàn hiện tại khác · 🟣 bàn quá khứ (tách dòng thời gian mới).");
  else if (canSubmit()) { msg = L("✔ The present has moved on. Press Submit, or keep playing other glowing tables.", "✔ Hiện tại đã qua. Bấm Nộp lượt, hoặc chơi tiếp các bàn sáng khác."); cls = "good"; }
  else msg = L("Play your turn on every glowing table at the present line, and end the turn there (" + req.length + " left).", "Chơi lượt của bạn trên mọi bàn sáng ở vạch hiện tại và kết thúc lượt ở đó (còn " + req.length + ").");
  st.textContent = msg; st.className = "mv-status " + cls;
  var human = isHumanTurn() && !G.busy;
  $("mvSubmit").disabled = !(human && canSubmit());
  $("mvUndo").disabled = !(human && G.undo.length);
}
function renderLog() {
  var box = $("mvLog"); if (!G) return;
  var h = "";
  G.log.forEach(function (t) {
    if (!t.lines.length) return;
    h += '<li><span class="mv-lt" style="--tc:' + SIDE_COL[t.pi] + '">' + esc(pName(t.pi)) + " · " + L("Turn ", "Lượt ") + t.n + "</span>" + t.lines.map(function (x) { return "<span>" + esc(x) + "</span>"; }).join("") + "</li>";
  });
  box.innerHTML = h || '<li class="mv-empty">' + L("No moves yet.", "Chưa có nước đi nào.") + "</li>";
  box.scrollTop = box.scrollHeight;
}

/* ---------- camera ---------- */
function boardPos(l, p) { return { x: p * CW, y: l * RH }; }
function bbox(list) {
  var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  list.forEach(function (b) { var p = boardPos(b.l, b.p); x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x + BW); y1 = Math.max(y1, p.y + BH); });
  return { x0: x0, y0: y0, x1: x1, y1: y1 };
}
function fitTo(r, pad, maxZ) {
  var w = r.x1 - r.x0 + pad * 2, h = r.y1 - r.y0 + pad * 2;
  var z = Math.max(0.12, Math.min(VW / w, VH / h, maxZ || 1.6));
  camT = { x: (r.x0 + r.x1) / 2, y: (r.y0 + r.y1) / 2, z: z }; dirty = true;
}
function snapCam() { if (camT) { cam = { x: camT.x, y: camT.y, z: camT.z }; camT = null; } dirty = true; }
function inView(r) {
  var c = camT || cam, vx0 = c.x - VW / 2 / c.z, vx1 = c.x + VW / 2 / c.z, vy0 = c.y - VH / 2 / c.z, vy1 = c.y + VH / 2 / c.z;
  return r.x0 >= vx0 && r.x1 <= vx1 && r.y0 >= vy0 && r.y1 <= vy1;
}
function focusPlayable(soft) {
  if (!G) return;
  var pi = E.toMove(G.s), list = E.playable(G.s, pi).filter(function (b) { return E.isActive(G.s, b.l); });
  if (!list.length) list = E.playable(G.s, pi);
  var r = bbox(list); r.x0 = Math.max(0, r.x0 - CW);
  if (soft && inView(r) && cam.z > 0.4) return;
  fitTo(r, 50, 1.3);
}
function focusBoard(l, p) {
  var r = bbox([{ l: l, p: p }]); if (inView(r)) return;
  var c = camT || cam, vx0 = c.x - VW / 2 / c.z, vx1 = c.x + VW / 2 / c.z, vy0 = c.y - VH / 2 / c.z, vy1 = c.y + VH / 2 / c.z;
  fitTo({ x0: Math.min(vx0, r.x0), y0: Math.min(vy0, r.y0), x1: Math.max(vx1, r.x1), y1: Math.max(vy1, r.y1) }, 30, c.z);
}
function fitAll() {
  var list = [{ l: 0, p: 0 }];
  for (var l = G.s.minL; l <= G.s.maxL; l++) { var t = G.s.tl[l]; list.push({ l: l, p: t.start }, { l: l, p: E.endPly(t) }); }
  var r = bbox(list); r.x0 -= 110; r.y0 -= 60;
  fitTo(r, 60, 1.3);
}
function toWorld(sx, sy) { return { x: (sx - VW / 2) / cam.z + cam.x, y: (sy - VH / 2) / cam.z + cam.y }; }
function pickBoard(sx, sy) {
  var w = toWorld(sx, sy), p = Math.floor((w.x + 10) / CW), l = Math.floor((w.y + 10) / RH);
  var lx = w.x - p * CW, ly = w.y - l * RH;
  if (lx < -10 || ly < -10 || lx > BW + 10 || ly > BH + 10) return null;
  return E.rec(G.s, l, p) ? { l: l, p: p } : null;
}

/* ---------- drawing ---------- */
/* the map floats in front of the galaxy (assets/scenery.js), so only the tables are painted here; each is a dark mat with police tape */
var TAPE = null;
function pattern(w, h, paint) { var c = document.createElement("canvas"); c.width = w; c.height = h; paint(c.getContext("2d")); return ctx.createPattern(c, "repeat"); }
function tapes() {
  return pattern(16, 16, function (g) {
    g.fillStyle = "#14130c"; g.fillRect(0, 0, 16, 16); g.fillStyle = "#a3891d";
    [-16, 0, 16].forEach(function (x) { g.beginPath(); g.moveTo(x, 16); g.lineTo(x + 8, 16); g.lineTo(x + 24, 0); g.lineTo(x + 16, 0); g.fill(); });
  });
}
var fxList = [];
function fxAt(l, p, big) { var o = boardPos(l, p); fxList.push({ x: o.x + BW / 2, y: o.y + BH / 2, t0: performance.now(), big: big }); dirty = true; if (big && FX.rift && K.on()) FX.rift(L("New timeline!", "Dòng thời gian mới!"), L("The past has changed", "Quá khứ đã thay đổi")); }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function hexA(hex, a) { var v = parseInt(hex.slice(1), 16); return "rgba(" + (v >> 16 & 255) + "," + (v >> 8 & 255) + "," + (v & 255) + "," + a + ")"; }
function arrow(a, b, col, w) {
  var dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy); if (len < 1) return;
  var k = Math.min(len * 0.25, 160), cx = (a.x + b.x) / 2 - dy / len * k, cy = (a.y + b.y) / 2 + dx / len * k;
  ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = w; ctx.lineCap = "round"; ctx.globalAlpha *= 0.9; ctx.shadowColor = col; ctx.shadowBlur = w * 2;
  var ang = Math.atan2(b.y - cy, b.x - cx), hs = w * 3.4;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cx, cy, b.x - Math.cos(ang) * hs * 0.8, b.y - Math.sin(ang) * hs * 0.8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x - hs * Math.cos(ang - 0.45), b.y - hs * Math.sin(ang - 0.45)); ctx.lineTo(b.x - hs * Math.cos(ang + 0.45), b.y - hs * Math.sin(ang + 0.45)); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function shortName(n) { if (n.length <= 11) return n; var w = n.split(" "); return w[0].length > 3 && w[0].length <= 11 ? w[0] : n.slice(0, 10) + "…"; }
var PICS = {};
/* the picture for a card on the map: null until it has loaded */
function mapPic(c, deckKey) {
  var id = deckKey + c.k, p = PICS[id];
  if (p === undefined) {
    var f = DECKS[deckKey].cards.find(function (q) { return q.k === c.k; });
    p = PICS[id] = f && f.im && typeof Image === "function" ? new Image() : null;
    if (p) { p.onload = function () { dirty = true; }; p.src = "Card_List/small/" + f.im + ".webp"; }
  }
  return p && p.complete && p.naturalWidth ? p : null;
}
function drawCard(c, x, y, w, h, deckKey) {
  var pic = mapPic(c, deckKey);
  if (pic) {
    var asleep = c.st !== "active", iw = pic.naturalWidth, ih = pic.naturalHeight, sh = Math.min(ih, iw * (h - 13) / w);
    ctx.save(); ctx.globalAlpha *= asleep ? 0.6 : 1;
    rr(x, y, w, h, 5); ctx.save(); ctx.clip();
    ctx.drawImage(pic, 0, ih * 0.1, iw, Math.min(sh, ih * 0.9), x, y, w, h - 13);
    ctx.fillStyle = "#101c33"; ctx.fillRect(x, y + h - 13, w, 13); ctx.restore();
    ctx.lineWidth = c.tr ? 2.5 : 1.5; ctx.strokeStyle = c.tr ? "#c08bff" : "rgba(255,255,255,.55)"; rr(x, y, w, h, 5); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 9px 'Nunito',system-ui,sans-serif";
    ctx.fillText(c.ap / 1000 + "k · " + c.lp, x + w / 2, y + h - 6);
    if (asleep) { ctx.font = "13px sans-serif"; ctx.fillText("💤", x + w - 10, y + 10); }
    if (c.fr) { ctx.font = "11px sans-serif"; ctx.fillText("✨", x + 9, y + 10); }
    ctx.restore(); return;
  }
  var col = CARD_COL[DECKS[deckKey].color] || "#888", sleep = c.st !== "active";
  ctx.save();
  ctx.globalAlpha *= sleep ? 0.55 : 1;
  rr(x, y, w, h, 5); ctx.fillStyle = "#fbf6ea"; ctx.fill();
  ctx.save(); rr(x, y, w, h, 5); ctx.clip(); ctx.fillStyle = col; ctx.fillRect(x, y, w, 8); ctx.restore();
  ctx.lineWidth = c.tr ? 2.5 : 1.2; ctx.strokeStyle = c.tr ? "#c08bff" : "rgba(0,0,0,.35)"; rr(x, y, w, h, 5); ctx.stroke();
  ctx.fillStyle = "#1b1530"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.font = "700 9px 'Nunito',system-ui,sans-serif"; ctx.fillText(shortName(c.n), x + w / 2, y + 18);
  ctx.font = "800 14px 'Bricolage Grotesque',system-ui,sans-serif"; ctx.fillText(c.ap / 1000 + "k", x + w / 2, y + 34);
  ctx.font = "700 9px 'Nunito',system-ui,sans-serif"; ctx.fillText("🔑" + c.lp + (c.sw ? " ⚡" : "") + (c.as ? " 💥" : ""), x + w / 2, y + 48);
  if (sleep) { ctx.font = "12px sans-serif"; ctx.fillText("💤", x + w - 9, y + h - 8); }
  if (c.fr) { ctx.font = "10px sans-serif"; ctx.fillText("✨", x + 9, y + h - 8); }
  ctx.restore();
}
function drawSide(b, pi, top, x, y) {
  var P = b.P[pi], cw = 50, ch = 60, gap = 6, sx = x + (BW - (5 * cw + 4 * gap)) / 2;
  var rowY = top ? y + 10 : y + BH - 10 - ch, statY = top ? y + 10 + ch + 13 : y + BH - 10 - ch - 13;
  for (var i = 0; i < 5; i++) {
    var cx = sx + i * (cw + gap), c = P.scene[i];
    if (c) drawCard(c, cx, rowY, cw, ch, P.key);
    else { ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 1; rr(cx, rowY, cw, ch, 5); ctx.stroke(); ctx.restore(); }
  }
  ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.font = "800 11px 'Nunito',system-ui,sans-serif";
  ctx.fillStyle = SIDE_COL[pi]; var label = pName(pi) + "  "; ctx.fillText(label, x + 12, statY);
  var lw = ctx.measureText(label).width;
  ctx.font = "700 11px 'Nunito',system-ui,sans-serif";
  ctx.fillStyle = P.ev.length >= P.lv ? "#8dffb5" : "#eef3ff"; ctx.fillText("🔎" + P.ev.length + "/" + P.lv, x + 12 + lw, statY);
  ctx.fillStyle = "#eef3ff"; ctx.fillText("📂" + E.fileCount(P) + "  ✋" + P.hand.length + "  🂠" + P.deck.length, x + 12 + lw + 50, statY);
  ctx.textAlign = "right"; ctx.fillText((P.pt === "active" ? "🤝" : P.pt === "file" ? "📁" : "😴") + (P.ph === "solution" ? " 🔓" : " 🔒"), x + BW - 12, statY);
}
function draw(now) {
  dirty = false;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!TAPE) TAPE = tapes();
  ctx.clearRect(0, 0, VW, VH);
  ctx.globalAlpha = 1;
  if (!G) return;
  var st = G.s, z = cam.z, vw = viewer(), l, k;
  ctx.setTransform(DPR * z, 0, 0, DPR * z, DPR * (VW / 2 - cam.x * z), DPR * (VH / 2 - cam.y * z));
  var vx0 = cam.x - VW / 2 / z, vx1 = cam.x + VW / 2 / z, vy0 = cam.y - VH / 2 / z, vy1 = cam.y + VH / 2 / z;
  var pi = owner(), tcol = SIDE_COL[pi], pr = E.present(st), maxP = 0;
  for (l = st.minL; l <= st.maxL; l++) maxP = Math.max(maxP, E.endPly(st.tl[l]));

  /* present band */
  var px = pr * CW - GX * 0.3, py0 = st.minL * RH - GY * 0.55, py1 = st.maxL * RH + BH + GY * 0.55;
  var pg = ctx.createLinearGradient(px, 0, px + BW + GX * 0.6, 0);
  pg.addColorStop(0, "rgba(255,255,255,0)"); pg.addColorStop(0.5, hexA(tcol, st.over ? 0.05 : 0.16)); pg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = pg; ctx.fillRect(px, py0, BW + GX * 0.6, py1 - py0);
  ctx.strokeStyle = hexA(tcol, 0.5); ctx.lineWidth = 2 / z; ctx.setLineDash([10 / z, 8 / z]);
  ctx.beginPath(); ctx.moveTo(pr * CW + BW / 2, py0); ctx.lineTo(pr * CW + BW / 2, py1); ctx.stroke(); ctx.setLineDash([]);

  /* turn labels: each turn is two tables, one per player */
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 30px 'Bricolage Grotesque',system-ui,sans-serif";
  for (var p = 0; p <= maxP; p += 2) {
    var lx = p * CW + (CW + BW) / 2;
    if (lx < vx0 - CW || lx > vx1 + CW) continue;
    ctx.fillStyle = (p === pr || p + 1 === pr) ? tcol : "rgba(205,220,250,.6)";
    ctx.fillText(L("Turn ", "Lượt ") + (p / 2 + 1), lx, st.minL * RH - GY * 0.62);
  }

  /* timelines: connectors and labels */
  for (l = st.minL; l <= st.maxL; l++) {
    var t = st.tl[l], act = E.isActive(st, l), rowY = l * RH + BH / 2, own = l === 0 ? null : (l > 0 ? st.first : 1 - st.first);
    ctx.globalAlpha = act ? 1 : 0.4;
    ctx.strokeStyle = own === null ? "rgba(160,188,240,.45)" : hexA(SIDE_COL[own], 0.6); ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(t.start * CW + BW / 2, rowY); ctx.lineTo(E.endPly(t) * CW + BW / 2, rowY); ctx.stroke();
    if (t.parent) {
      var a = boardPos(t.parent.l, t.parent.p);
      ctx.beginPath(); ctx.moveTo(a.x + BW / 2, a.y + (l > t.parent.l ? BH : 0)); ctx.bezierCurveTo(a.x + BW / 2, rowY, a.x + BW / 2, rowY, t.start * CW + BW / 2, rowY); ctx.stroke();
    }
    ctx.globalAlpha = act ? 1 : 0.45;
    ctx.textAlign = "right"; ctx.font = "800 34px 'Bricolage Grotesque',system-ui,sans-serif";
    ctx.fillStyle = own === null ? "#e3ebff" : SIDE_COL[own];
    ctx.fillText(lName(l), t.start * CW - 24, rowY - (act ? 0 : 12));
    if (!act) { ctx.font = "700 15px 'Nunito',system-ui,sans-serif"; ctx.fillText(L("resting", "tạm nghỉ"), t.start * CW - 24, rowY + 18); }
    ctx.globalAlpha = 1;
  }

  /* tables */
  var play = {}, req = {}, tgt = {};
  if (!st.over && isHumanTurn() && !G.busy) E.playable(st, pi).forEach(function (b) { play[b.l + ":" + b.p] = 1; });
  if (!st.over) E.required(st, pi).forEach(function (b) { req[b.l + ":" + b.p] = 1; });
  ui.travelT.forEach(function (d) { tgt[d.l + ":" + d.p] = d; });
  for (l = st.minL; l <= st.maxL; l++) {
    var tt = st.tl[l], active = E.isActive(st, l);
    for (k = 0; k < tt.boards.length; k++) {
      var bp = tt.start + k, r = tt.boards[k], o = boardPos(l, bp), key = l + ":" + bp, mover = E.who(st, bp);
      if (o.x > vx1 || o.x + BW < vx0 || o.y > vy1 || o.y + BH < vy0) continue;
      var isPlay = play[key], isFocus = focus && focus.l === l && focus.p === bp, tg = tgt[key], won = st.over && st.over.l === l && st.over.p === bp;
      var glow = won ? "#ffd770" : tg ? (tg.branch ? "#c08bff" : "#3ee089") : isPlay ? tcol : null;
      ctx.globalAlpha = active ? 1 : 0.5;
      ctx.save();
      if (glow) { ctx.shadowColor = glow; ctx.shadowBlur = req[key] || tg || won ? 36 : 18; }
      ctx.fillStyle = "#0b1120"; rr(o.x - 8, o.y - 8, BW + 16, BH + 16, 14); ctx.fill();
      ctx.restore();
      ctx.save(); rr(o.x - 8, o.y - 8, BW + 16, BH + 16, 14); ctx.clip(); ctx.fillStyle = TAPE; ctx.fillRect(o.x - 8, o.y - 8, 84, 8); ctx.fillRect(o.x + BW - 76, o.y + BH, 84, 8); ctx.restore();
      ctx.globalAlpha = active ? 1 : 0.5;
      ctx.lineWidth = glow || isFocus ? 5 : 3;
      ctx.strokeStyle = isFocus && !tg ? "#ffffff" : glow || hexA(SIDE_COL[mover], 0.5);
      rr(o.x - 8, o.y - 8, BW + 16, BH + 16, 14); ctx.stroke();
      if (z * BW > 60) {
        drawSide(r.s, 1 - vw, true, o.x, o.y);
        drawSide(r.s, vw, false, o.x, o.y);
        ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 11px 'Nunito',system-ui,sans-serif"; ctx.fillStyle = hexA(SIDE_COL[mover], 0.95);
        ctx.fillText("— " + pName(mover) + L(" to move", " đi") + " —", o.x + BW / 2, o.y + BH / 2);
      } else {
        ctx.fillStyle = SIDE_COL[mover]; ctx.font = "800 60px 'Bricolage Grotesque',system-ui,sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(r.s.P[vw].ev.length + "–" + r.s.P[1 - vw].ev.length, o.x + BW / 2, o.y + BH / 2);
      }
      ctx.textBaseline = "middle"; ctx.textAlign = "center";
      if (req[key] && !st.over) { ctx.fillStyle = tcol; ctx.font = "800 16px 'Nunito',system-ui,sans-serif"; ctx.fillText(isPlay ? L("▲ PLAY HERE", "▲ CHƠI Ở ĐÂY") : L("THEIR MOVE", "LƯỢT HỌ"), o.x + BW / 2, o.y + BH + 24); }
      if (tg) { ctx.fillStyle = tg.branch ? "#c08bff" : "#3ee089"; ctx.font = "800 16px 'Nunito',system-ui,sans-serif"; ctx.fillText(tg.branch ? L("🟣 NEW TIMELINE", "🟣 DÒNG THỜI GIAN MỚI") : L("🟢 JOIN HERE", "🟢 THAM GIA"), o.x + BW / 2, o.y - 22); }
      if (won) { ctx.font = "64px sans-serif"; ctx.fillText("🏆", o.x + BW / 2, o.y + BH / 2); }
      ctx.globalAlpha = 1;
    }
  }
  /* time-travel arrows: last turn faded, this turn bright */
  function travelArrow(m, alpha) {
    if (m.k !== "travel") return;
    var a = boardPos(m.l, m.p), b = boardPos(m.l2, m.p2);
    ctx.save(); ctx.globalAlpha = alpha; arrow({ x: a.x + BW / 2, y: a.y + BH * 0.72 }, { x: b.x + BW / 2, y: b.y + BH * 0.72 }, "#c08bff", 6); ctx.restore();
  }
  G.prevMoves.forEach(function (m) { travelArrow(m, 0.45); });
  G.moves.forEach(function (m) { travelArrow(m, 1); });

  var tnow = now || performance.now();
  fxList = fxList.filter(function (f) { return tnow - f.t0 < 1000; });
  fxList.forEach(function (f) {
    var q = (tnow - f.t0) / 1000;
    ctx.save(); ctx.globalAlpha = 1 - q; ctx.strokeStyle = f.big ? "#c08bff" : "#ffd770"; ctx.lineWidth = 8 * (1 - q) + 1;
    ctx.beginPath(); ctx.arc(f.x, f.y, 60 + q * (f.big ? 340 : 160), 0, 6.283); ctx.stroke(); ctx.restore();
  });
  if (fxList.length) dirty = true;
}

/* ---------- loop, resize, input ---------- */
function resize() {
  var r = cv.getBoundingClientRect(); DPR = Math.min(window.devicePixelRatio || 1, 2);
  var oldW = VW;
  VW = r.width; VH = r.height; cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR); dirty = true;
  if (G && oldW && Math.abs(VW - oldW) > 40) { if (ui.travelFrom !== null) fitTrip(); else focusPlayable(false); snapCam(); }
}
/* it runs only while the table is open */
var awake = false;
function wake() { if (!awake) { awake = true; requestAnimationFrame(loop); } }
function loop(now) {
  if (!K.on()) { awake = false; return; }
  if (camT) {
    cam.x += (camT.x - cam.x) * 0.18; cam.y += (camT.y - cam.y) * 0.18; cam.z += (camT.z - cam.z) * 0.18;
    if (Math.abs(camT.x - cam.x) < 0.5 && Math.abs(camT.y - cam.y) < 0.5 && Math.abs(camT.z - cam.z) < 0.002) { cam = { x: camT.x, y: camT.y, z: camT.z }; camT = null; }
    dirty = true;
  }
  if (dirty && VW) draw(now);
  requestAnimationFrame(loop);
}
var ptrs = {}, drag = null, pinch = null;
function local(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener("pointerdown", function (e) {
  cv.setPointerCapture(e.pointerId); var p = local(e); ptrs[e.pointerId] = p; camT = null;
  var ids = Object.keys(ptrs);
  if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.z, w: toWorld((a.x + b.x) / 2, (a.y + b.y) / 2) }; drag = null; }
  else drag = { x: p.x, y: p.y, cx: cam.x, cy: cam.y, moved: false };
});
cv.addEventListener("pointermove", function (e) {
  var p = local(e);
  if (ptrs[e.pointerId]) ptrs[e.pointerId] = p;
  if (pinch && Object.keys(ptrs).length === 2) {
    var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    cam.z = Math.max(0.12, Math.min(3, pinch.z * d / pinch.d)); cam.x = pinch.w.x - (mx - VW / 2) / cam.z; cam.y = pinch.w.y - (my - VH / 2) / cam.z; dirty = true; return;
  }
  if (drag) {
    var dx = p.x - drag.x, dy = p.y - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) > 6) { drag.moved = true; cv.classList.add("grabbing"); }
    if (drag.moved) { cam.x = drag.cx - dx / cam.z; cam.y = drag.cy - dy / cam.z; dirty = true; }
    return;
  }
  if (!G) return;
  var h = pickBoard(p.x, p.y), tip = $("mvTip");
  if (h) {
    var r = E.rec(G.s, h.l, h.p), end = E.endPly(G.s.tl[h.l]) === h.p, d = ui.travelT.filter(function (x) { return x.l === h.l && x.p === h.p; })[0], vw = viewer();
    tip.textContent = d ? (d.branch ? L("🟣 Travel back to the start of this turn: a new timeline splits off.", "🟣 Quay về đầu lượt này: một dòng thời gian mới tách ra.") : L("🟢 Join this present table.", "🟢 Tham gia bàn hiện tại này."))
      : lName(h.l) + " · " + L("Turn ", "Lượt ") + turnOf(h.p) + " · " + pName(E.who(G.s, h.p)) + L(" to move", " đi") + (end ? "" : L(" · the past", " · quá khứ")) + " · 🔎 " + pName(vw) + " " + r.s.P[vw].ev.length + ", " + pName(1 - vw) + " " + r.s.P[1 - vw].ev.length;
    tip.style.left = Math.min(VW - 280, p.x + 14) + "px"; tip.style.top = (p.y + 16) + "px"; tip.hidden = false;
  } else tip.hidden = true;
  cv.style.cursor = h ? "pointer" : "grab";
});
cv.addEventListener("pointerup", function (e) {
  var p = local(e); delete ptrs[e.pointerId];
  if (pinch) { if (Object.keys(ptrs).length < 2) pinch = null; drag = null; return; }
  if (drag && !drag.moved && G) {
    var h = pickBoard(p.x, p.y);
    if (h && ui.travelFrom !== null) {
      var d = ui.travelT.filter(function (x) { return x.l === h.l && x.p === h.p; })[0];
      if (d) doTravel(d); else flash(L("It can't travel there. Pick a 🟢 or 🟣 table.", "Không du hành tới đó được. Chọn bàn 🟢 hoặc 🟣."));
    } else if (h) { clearUi(); focus = h; render(); }
  }
  drag = null; cv.classList.remove("grabbing");
});
cv.addEventListener("pointercancel", function (e) { delete ptrs[e.pointerId]; drag = null; pinch = null; });
cv.addEventListener("pointerleave", function () { $("mvTip").hidden = true; });
cv.addEventListener("wheel", function (e) {
  e.preventDefault(); camT = null;
  var p = local(e), w = toWorld(p.x, p.y), f = Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016));
  cam.z = Math.max(0.12, Math.min(3, cam.z * f)); cam.x = w.x - (p.x - VW / 2) / cam.z; cam.y = w.y - (p.y - VH / 2) / cam.z; dirty = true;
}, { passive: false });
document.addEventListener("keydown", function (e) {
  if (!G || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  if (e.key === "z" && (e.ctrlKey || e.metaKey)) { undo(); e.preventDefault(); }
  else if (e.key === "Escape") { clearUi(); render(); }
  else if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches('.tstrip[data-a]')) { e.preventDefault(); e.target.click(); }
});

$("mvSubmit").addEventListener("click", submit);
$("mvUndo").addEventListener("click", undo);
$("mvPresent").addEventListener("click", function () { focusPlayable(false); });
$("mvFit").addEventListener("click", function () { if (G) fitAll(); });
$("mvZoomIn").addEventListener("click", function () { camT = { x: cam.x, y: cam.y, z: Math.min(3, cam.z * 1.35) }; });
$("mvZoomOut").addEventListener("click", function () { camT = { x: cam.x, y: cam.y, z: Math.max(0.12, cam.z / 1.35) }; });
function play() { openTable(); newGame(); snapCam(); }
$("mvNew").addEventListener("click", play);
$("mvAgain").addEventListener("click", play);
$("mvResume").addEventListener("click", function () { openTable(); focusPlayable(false); snapCam(); render(); });
$("mvLook").addEventListener("click", function () { $("mvOver").hidden = true; });
$("mvFull").addEventListener("click", function () { var d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(function () {}); });
document.addEventListener("fullscreenchange", function () { setTimeout(function () { resize(); focusPlayable(false); }, 60); });
/* the start menu, laid out like the Play page's: tap a deck on the left, choose the opponent on the right */
var DECK_ABOUT = { conan: ["Blue. Fast Swift and Assault attackers and many Cut-ins.", "Xanh dương. Nhiều nhân vật Nhanh nhẹn, Đột kích và Cut-in."], org: ["Black. Strong characters who hit hard.", "Đen. Các nhân vật mạnh, ra đòn nặng."],
  heiji: ["Green. Heiji, Kazuha and the Osaka police.", "Xanh lá. Heiji, Kazuha và cảnh sát Osaka."], kid: ["White. Kid, Makoto and Hakuba.", "Trắng. Kid, Makoto và Hakuba."], akai: ["Red. Akai and the FBI.", "Đỏ. Akai và FBI."], amuro: ["Yellow. Amuro, Public Security and the Tokyo police.", "Vàng. Amuro, Công an và cảnh sát Tokyo."] };
function menu() {
  var k = $("mvDeck").value, duo = $("mvMode").value === "duo";
  SY.hero($("mvHero"), "cosmos", L("Every table is a moment in time", "Mỗi bàn chơi là một khoảnh khắc thời gian"), L("Change the past, open a new timeline", "Đổi quá khứ, mở dòng thời gian mới"));
  $("mvPicks").innerHTML = K.tiles(Object.keys(DECKS).map(function (q) { return { k: q, name: deckName(q), color: DECKS[q].color }; }), k);
  $("mvAbout").className = "pm-about dk-" + DECKS[k].color;
  $("mvAbout").innerHTML = "<p><b>" + esc(deckName(k)) + "</b> · " + L("Partner", "Cộng sự") + ": " + esc(DECKS[k].partner.n) + "</p><p>" + esc(L(DECK_ABOUT[k][0], DECK_ABOUT[k][1])) + "</p>";
  document.querySelectorAll("#mvSeg button").forEach(function (b) { b.setAttribute("aria-pressed", String((b.dataset.v === "duo") === duo)); });
  $("mvLevelWrap").hidden = duo; $("mvPass").hidden = !duo;
  $("mvNew").textContent = L("Play ", "Chơi ") + deckName(k);
}
$("mvPicks").addEventListener("click", function (e) {
  var b = e.target.closest("[data-pick]"); if (!b) return;
  $("mvDeck").value = b.dataset.pick; menu(); $("mvPicks").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});
$("mvSeg").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { $("mvMode").value = b.dataset.v; menu(); } });
$("mvMode").addEventListener("change", menu);
document.addEventListener("conan-lang", function (e) { if (e.detail && e.detail.lang) LANG = e.detail.lang; fillDeckSelects(); menu(); if (G) render(); });

function fillDeckSelects() {
  ["mvDeck", "mvOpp"].forEach(function (id) {
    var s = $(id), v = s.value, h = id === "mvOpp" ? '<option value="random">' + L("Random", "Ngẫu nhiên") + "</option>" : "";
    Object.keys(DECKS).forEach(function (k) { h += '<option value="' + k + '">' + esc(deckName(k)) + "</option>"; });
    s.innerHTML = h; if (v) s.value = v;
  });
}
fillDeckSelects(); $("mvDeck").value = "conan"; $("mvOpp").value = "random"; menu();
if (window.ResizeObserver) new ResizeObserver(resize).observe(cv); else window.addEventListener("resize", resize);
resize();
newGame(true);
/* for checking from the browser console: MV.game() is the live game, MV.redraw() draws once and returns the time it took in ms */
window.MV = { E: E, game: function () { return G; }, redraw: function () { var t0 = performance.now(); draw(); return performance.now() - t0; } };
})();
