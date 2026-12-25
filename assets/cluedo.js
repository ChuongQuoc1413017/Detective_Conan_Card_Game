/* Detective Conan: Cluedo Edition. A four-player variant: the Conan card game played around a Beika Town board,
   with a Cluedo-style mystery on top (inspired by how Ravnica: Clue Edition mixes a card game with Cluedo).
   You (South) play against three bots (West, North, East). Win by naming the hidden Suspect, Trick and Place at the
   Police HQ, by solving your own Case in the card game, or by being the last detective with cards left.
   The engine (top) has no DOM code, so tests can load it in Node. The page UI (bottom) draws the table. */
(function () {
"use strict";

/* ============================== ENGINE ============================== */
var E = (function () {
  var UID = 0;
  function rnd(n) { return Math.floor(Math.random() * n); }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rnd(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---- the mystery: 6 suspects, 6 tricks, 8 places = 20 clue cards; one of each goes in the case file ---- */
  var SUSPECTS = ["conan", "org", "heiji", "kid", "akai", "amuro"];
  var SUS = {
    conan: { e: "👓", n: ["Conan", "Conan"] }, org: { e: "🧪", n: ["Sherry", "Sherry"] },
    heiji: { e: "🧢", n: ["Heiji Hattori", "Heiji Hattori"] }, kid: { e: "🎩", n: ["Kid the Phantom Thief", "Siêu đạo chích Kid"] },
    akai: { e: "🧶", n: ["Shuichi Akai", "Shuichi Akai"] }, amuro: { e: "🏎️", n: ["Toru Amuro", "Toru Amuro"] }
  };
  var TRICKS = [
    { e: "🎭", n: ["Disguise mask", "Mặt nạ cải trang"] }, { e: "🎙️", n: ["Voice changer", "Máy đổi giọng"] },
    { e: "🕰️", n: ["Fake alibi clock", "Đồng hồ ngoại phạm giả"] }, { e: "🚪", n: ["Secret passage", "Lối đi bí mật"] },
    { e: "🪢", n: ["Rope ladder", "Thang dây"] }, { e: "💨", n: ["Smoke bomb", "Bom khói"] }
  ];
  /* Rooms opposite each other share an effect, so no seat starts closer to a better room:
     Mouri Agency and Beika Museum (FILE), Teitan High and Café Poirot (evidence), Kudo Mansion and Haido Hotel (partner),
     Agasa's House and Tropical Land (help in Contacts). */
  var ROOMS = [
    { e: "📚", fx: "rest", s: ["🤝 wake partner", "🤝 gọi cộng sự"], n: ["Kudo Mansion", "Biệt thự Kudo"], d: ["Rest in the library: wake your partner, or draw 1 if it is awake.", "Nghỉ trong thư viện: đánh thức cộng sự, hoặc rút 1 lá nếu đã thức."] },
    { e: "🏫", fx: "ev", s: ["🔎 +1 evidence", "🔎 +1 chứng cứ"], n: ["Teitan High", "Trường Teitan"], d: ["Ask your classmates: gain 1 evidence.", "Hỏi các bạn cùng lớp: nhận 1 chứng cứ."] },
    { e: "🎡", fx: "ride", s: ["⚡ act at once", "⚡ hành động ngay"], n: ["Tropical Land", "Tropical Land"], d: ["Characters that just entered can act this turn.", "Nhân vật vừa vào sân được hành động ngay lượt này."] },
    { e: "🗄️", fx: "file", s: ["📂 +1 FILE", "📂 +1 FILE"], n: ["Mouri Agency", "Văn phòng Mouri"], d: ["Read the old case files: put the top card of your deck into FILE.", "Đọc hồ sơ cũ: đặt lá trên cùng bộ bài vào FILE."] },
    { e: "🏛️", fx: "file", s: ["📂 +1 FILE", "📂 +1 FILE"], n: ["Beika Museum", "Bảo tàng Beika"], d: ["Study the exhibits: put the top card of your deck into FILE.", "Xem kỹ hiện vật: đặt lá trên cùng bộ bài vào FILE."] },
    { e: "🔧", fx: "gadget", s: ["🔧 +1000 AP", "🔧 +1000 AP"], n: ["Agasa's House", "Nhà tiến sĩ Agasa"], d: ["Gadgets: your characters get +1000 AP this turn.", "Bảo bối: nhân vật của bạn +1000 AP trong lượt này."] },
    { e: "☕", fx: "ev", s: ["🔎 +1 evidence", "🔎 +1 chứng cứ"], n: ["Café Poirot", "Quán Poirot"], d: ["Overhear the gossip: gain 1 evidence.", "Nghe lỏm chuyện: nhận 1 chứng cứ."] },
    { e: "🏨", fx: "rest", s: ["🤝 wake partner", "🤝 gọi cộng sự"], n: ["Haido Hotel", "Khách sạn Haido"], d: ["Wake your partner, or draw 1 if it is awake.", "Đánh thức cộng sự, hoặc rút 1 lá nếu đã thức."] }
  ];
  /* Pacing for four players. With the two-player numbers (2 FILE a turn, Assist at 7) a game ended in about 5 rounds,
     too soon to crack a mystery. Here 1 card goes to FILE each turn, Assist needs 10 FILE, each case needs 3 more
     evidence, you suggest at most once a turn, and questioning is private (only the asker hears who answered).
     In 4-bot test games with the learned Normal bots this gives about 7 rounds; about a quarter end with an accusation (42% with the old fixed-rule bots).
     solFile: FILE cards needed to Assist into the solution phase · evPlus: extra evidence each case needs ·
     maxSug: suggestions a turn · filePer: cards to FILE in each Auto phase · peek: Kudo Mansion peeks (else draws) ·
     roomLead: entering a room gives a lead · anyPlace: a suggestion may name any place, not only the room you stand in · cons: Normal bots reason about who showed whom · secret: private questioning */
  var RULES = { solFile: 10, evPlus: 3, maxSug: 1, filePer: 1, peek: true, roomLead: true, cons: true, secret: true, anyPlace: true };
  var NC = 20;
  function cat(id) { return id < 6 ? 0 : id < 12 ? 1 : 2; }
  function clueInfo(id) { return id < 6 ? SUS[SUSPECTS[id]] : id < 12 ? TRICKS[id - 6] : ROOMS[id - 12]; }
  function clueName(id, li) { var c = clueInfo(id); return c.e + " " + c.n[li]; }

  /* ---- the board: 3×3 rooms of Beika Town, the Police HQ in the middle ---- */
  var GRID = [0, 1, 2, 3, -1, 4, 5, 6, 7], HQ = 4;
  var START = [7, 3, 1, 5]; /* South starts at Café Poirot, West at Mouri Agency, North at Teitan High, East at the Museum */
  function placeAt(cell) { return GRID[cell] < 0 ? -1 : 12 + GRID[cell]; }
  function adj(cell) {
    var r = Math.floor(cell / 3), c = cell % 3, o = [];
    if (r > 0) o.push(cell - 3); if (r < 2) o.push(cell + 3); if (c > 0) o.push(cell - 1); if (c < 2) o.push(cell + 1);
    return o;
  }
  function dist(a, b) { return Math.abs(Math.floor(a / 3) - Math.floor(b / 3)) + Math.abs(a % 3 - b % 3); }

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
  function mkP(def, key, lv, level) {
    return { key: key, deck: mkDeck(def), hand: [], file: [], ev: [], rem: [], scene: [], pt: "active", plp: def.partner.lp,
      ph: "case", lv: lv, level: level, uh: false, moved: false, leads: 0, buff: 0, ride: false, accused: false, out: false, sug: 0,
      clues: [], shown: {} };
  }

  /* decks: the deck list; keys: four deck keys, seat 0 (South) to 3 (East); levels: null for a human, else "easy"/"normal" */
  function newGame(decks, keys, first, levels) {
    var st = { P: [], first: first, turn: first, round: 1, pos: START.slice(), cf: [], know: [], cons: [], over: null, log: [], seq: 0 };
    keys.forEach(function (k, i) { st.P.push(mkP(decks[k], k, decks[k].caze.lv[i === first ? 0 : 1] + RULES.evPlus, levels[i])); });
    var s = shuffle([0, 1, 2, 3, 4, 5]), t = shuffle([6, 7, 8, 9, 10, 11]), p = shuffle([12, 13, 14, 15, 16, 17, 18, 19]);
    st.cf = [s.pop(), t.pop(), p.pop()];
    var rest = shuffle(s.concat(t, p));
    rest.forEach(function (c, i) { st.P[(first + i) % 4].clues.push(c); });
    st.P.forEach(function (P) { P.clues.sort(function (a, b) { return a - b; }); });
    for (var pi = 0; pi < 4; pi++) {
      var K = [];
      for (var c = 0; c < NC; c++) { var row = [0, 0, 0, 0, 0]; if (st.P[pi].clues.indexOf(c) > -1) { row = [-1, -1, -1, -1, -1]; row[pi] = 1; } else row[pi] = -1; K.push(row); }
      st.know.push(K); st.cons.push([]);
    }
    for (var i = 0; i < 4; i++) deduce(st, i);
    for (var j = 0; j < 5; j++) for (var q = 0; q < 4; q++) draw(st, q);
    autoPhase(st, first, true);
    say(st, "🕵️ The Crystal Moon jewel has vanished! Who took it, with which trick, and where?", "🕵️ Viên ngọc Trăng Pha Lê đã biến mất! Ai lấy, bằng mánh nào, và ở đâu?");
    return st;
  }

  /* ---- what each player knows: K[card][holder], holder 0–3 is a player and 4 is the case file; 1 yes, −1 no, 0 unknown ---- */
  function deduce(st, pi, useCons) {
    if (useCons === undefined) useCons = st.P[pi].level === "hard" || (RULES.cons && st.P[pi].level === "normal");
    var K = st.know[pi], sizes = st.P.map(function (P) { return P.clues.length; }), ch = true, guard = 0;
    function set(c, h, v) { if (K[c][h] === 0) { K[c][h] = v; ch = true; } }
    while (ch && guard++ < 50) {
      ch = false;
      for (var c = 0; c < NC; c++) {
        var yes = -1, unk = [];
        for (var h = 0; h < 5; h++) { if (K[c][h] === 1) yes = h; else if (K[c][h] === 0) unk.push(h); }
        if (yes >= 0) unk.forEach(function (h) { set(c, h, -1); });
        else if (unk.length === 1) set(c, unk[0], 1);
      }
      for (var j = 0; j < 4; j++) {
        var y = 0, u = [];
        for (var c2 = 0; c2 < NC; c2++) { if (K[c2][j] === 1) y++; else if (K[c2][j] === 0) u.push(c2); }
        if (y === sizes[j]) u.forEach(function (x) { set(x, j, -1); });
        else if (y + u.length === sizes[j]) u.forEach(function (x) { set(x, j, 1); });
      }
      [[0, 6], [6, 12], [12, 20]].forEach(function (r) {
        var f = -1, u2 = [];
        for (var x = r[0]; x < r[1]; x++) { if (K[x][4] === 1) f = x; else if (K[x][4] === 0) u2.push(x); }
        if (f >= 0) u2.forEach(function (x) { set(x, 4, -1); });
        else if (u2.length === 1) set(u2[0], 4, 1);
      });
      if (useCons) st.cons[pi].forEach(function (k) {
        if (k.cards.some(function (x) { return K[x][k.p] === 1; })) return;
        var u3 = k.cards.filter(function (x) { return K[x][k.p] === 0; });
        if (u3.length === 1) set(u3[0], k.p, 1);
      });
    }
  }
  /* the three case-file cards this player is sure of, or null */
  function solution(st, pi) {
    var K = st.know[pi], r = [];
    [[0, 6], [6, 12], [12, 20]].forEach(function (g) { for (var x = g[0]; x < g[1]; x++) if (K[x][4] === 1) r.push(x); });
    return r.length === 3 ? r : null;
  }
  function fileStatus(st, pi, c) { return st.know[pi][c][4]; }

  /* ---- card game, for four players (core rules as in Detective of the Multiverse) ---- */
  function say(st, en, vi, to) { st.log.push({ n: ++st.seq, pi: st.turn, en: en, vi: vi, to: to === undefined ? -1 : to }); if (st.log.length > 400) st.log.shift(); }
  function nm(st, pi) { return ["South", "West", "North", "East"][pi]; }
  function nmv(st, pi) { return ["Nam", "Tây", "Bắc", "Đông"][pi]; }
  function fileCount(P) { return P.file.length + (P.pt === "file" ? 1 : 0); }
  function apOf(P, c) { return c.ap + (P.buff || 0); }
  function refresh(st, pi) {
    var P = st.P[pi];
    if (!P.rem.length) {
      if (!P.out) { P.out = true; say(st, "📭 " + nm(st, pi) + "'s deck ran out: they are out of the card game (they still show clue cards).", "📭 Bộ bài của " + nmv(st, pi) + " đã hết: họ rời phần chơi bài (vẫn đưa lá manh mối)."); }
      return;
    }
    P.deck = shuffle(P.rem.splice(0));
    say(st, "🔄 " + nm(st, pi) + " refreshes their deck.", "🔄 " + nmv(st, pi) + " làm mới bộ bài.");
  }
  function takeTop(st, pi) { var P = st.P[pi]; if (!P.deck.length) return null; var c = P.deck.pop(); if (!P.deck.length) refresh(st, pi); return c; }
  function draw(st, pi) { var c = takeTop(st, pi); if (c) st.P[pi].hand.push(c); }
  function gainEv(st, pi, n) { for (var i = 0; i < n; i++) { var c = takeTop(st, pi); if (!c) return; st.P[pi].ev.push(c); } }
  function autoPhase(st, pi, firstTurn) {
    var P = st.P[pi];
    P.pt = "active";
    P.scene.forEach(function (c) { c.st = "active"; c.fr = false; });
    draw(st, pi);
    for (var i = 0; i < (firstTurn ? 1 : RULES.filePer); i++) { var c = takeTop(st, pi); if (c) P.file.push(c); }
    P.uh = false; P.moved = false; P.leads = 0; P.sug = 0; P.buff = 0; P.ride = false;
  }
  function canAct(P, c) { return c.st === "active" && (!c.fr || !!c.sw || !!c.as); }
  function canDeduce(P, c) { return c.st === "active" && (!c.fr || !!c.sw); }
  function maxCut(P) { var m = 0; P.hand.forEach(function (c) { if (c.ci && c.ci > m) m = c.ci; }); return m; }
  function useCut(st, pi, need) {
    var P = st.P[pi], best = -1;
    P.hand.forEach(function (c, i) { if (c.ci && c.ci >= need && (best < 0 || c.ci < P.hand[best].ci)) best = i; });
    if (best < 0) return 0;
    var c = P.hand.splice(best, 1)[0]; P.rem.push(c);
    say(st, "✂️ " + nm(st, pi) + " cuts in with " + c.n + " (+" + c.ci + " AP).", "✂️ " + nmv(st, pi) + " Cut-in bằng " + c.n + " (+" + c.ci + " AP).");
    return c.ci;
  }
  function strip(c) { var r = copy(c); delete r.st; delete r.fr; return r; }
  function removeChar(st, pi, c) { var P = st.P[pi], i = P.scene.indexOf(c); if (i > -1) { P.scene.splice(i, 1); P.rem.push(strip(c)); } }
  function contact(st, pi, oi, atk, def) {
    var P = st.P[pi], O = st.P[oi], a = apOf(P, atk), d = apOf(O, def);
    if (a >= d) d += useCut(st, oi, a - d + 1);
    if (a < d) a += useCut(st, pi, d - a);
    var win = a >= d;
    say(st, "⚔️ Contact: " + atk.n + " (" + a + ") vs " + def.n + " (" + d + ") · " + (win ? def.n + " is removed" : atk.n + " is stopped"),
      "⚔️ Giao tranh: " + atk.n + " (" + a + ") đấu " + def.n + " (" + d + ") · " + (win ? def.n + " bị loại" : atk.n + " bị chặn"));
    if (win) removeChar(st, oi, def);
    return win;
  }
  function pickGuard(st, oi, atkAP) {
    var o = st.P[oi], cut = maxCut(o), best = null;
    o.scene.forEach(function (c) { if (c.st === "active" && apOf(o, c) + cut > atkAP && (!best || c.ap < best.ap)) best = c; });
    return best;
  }
  function roomFx(st, pi, cell) {
    var P = st.P[pi], R = ROOMS[GRID[cell]];
    switch (R.fx) {
      case "peek": {
        if (!RULES.peek) { draw(st, pi); return; }
        var bestJ = -1, bestU = [];
        for (var j = 0; j < 4; j++) {
          if (j === pi) continue;
          var u = st.P[j].clues.filter(function (c) { return st.know[pi][c][j] !== 1; });
          if (u.length > bestU.length) { bestJ = j; bestU = u; }
        }
        if (bestJ < 0) return;
        var c = bestU[rnd(bestU.length)];
        st.know[pi][c][bestJ] = 1; deduce(st, pi);
        say(st, "📚 " + nm(st, pi) + " peeks at one of " + nm(st, bestJ) + "'s clue cards.", "📚 " + nmv(st, pi) + " xem lén một lá manh mối của " + nmv(st, bestJ) + ".");
        say(st, "🔒 You peeked: " + nm(st, bestJ) + " holds " + clueName(c, 0) + ".", "🔒 Bạn xem lén: " + nmv(st, bestJ) + " giữ " + clueName(c, 1) + ".", pi);
        return;
      }
      case "wake": {
        var w = null; P.scene.forEach(function (c) { if (c.st !== "active" && (!w || c.ap > w.ap)) w = c; });
        if (w) { w.st = "active"; say(st, "🏫 " + w.n + " wakes up.", "🏫 " + w.n + " thức dậy."); }
        return;
      }
      case "ride": P.ride = true; P.scene.forEach(function (c) { c.fr = false; }); return;
      case "file": { var f = takeTop(st, pi); if (f) P.file.push(f); return; }
      case "ev": gainEv(st, pi, 1); return;
      case "gadget": P.buff = 1000; return;
      case "draw": draw(st, pi); return;
      case "rest": if (P.pt === "sleep") P.pt = "active"; else draw(st, pi); return;
    }
  }

  /* Each action checks itself and returns an error code (a reason the page can show), or "" when it is allowed. */
  var A = {
    move: function (st, pi, a, dry) {
      var P = st.P[pi];
      if (P.moved) return "moved";
      if (adj(st.pos[pi]).indexOf(a.cell) < 0) return "far";
      if (dry) return "";
      P.moved = true; st.pos[pi] = a.cell;
      if (a.cell === HQ) { say(st, "🚓 " + nm(st, pi) + " walks into the Police HQ.", "🚓 " + nmv(st, pi) + " vào Sở cảnh sát."); return ""; }
      var R = ROOMS[GRID[a.cell]];
      say(st, "🚶 " + nm(st, pi) + " goes to " + R.e + " " + R.n[0] + ".", "🚶 " + nmv(st, pi) + " đến " + R.e + " " + R.n[1] + ".");
      if (!P.accused && RULES.roomLead) P.leads++;
      roomFx(st, pi, a.cell);
      return "";
    },
    play: function (st, pi, a, dry) {
      var P = st.P[pi], c = P.hand[a.h]; if (!c) return "nocard";
      if (P.uh) return "usedhand";
      if (c.lv > fileCount(P)) return "level";
      if (c.t === "c" && P.scene.length >= 5 && !(a.sw >= 0 && P.scene[a.sw])) return "full";
      if (c.t === "e" && c.ef === "snipe" && !snipeTarget(st, pi)) return "nosnipe";
      if (dry) return "";
      P.hand.splice(a.h, 1); P.uh = true;
      if (c.t === "c") {
        if (P.scene.length >= 5) removeChar(st, pi, P.scene[a.sw]);
        var ch = copy(c); ch.st = "active"; ch.fr = !P.ride; P.scene.push(ch);
        say(st, "🃏 " + nm(st, pi) + " plays " + c.n + ".", "🃏 " + nmv(st, pi) + " đánh " + c.n + ".");
      } else {
        if (c.ef === "draw") { draw(st, pi); draw(st, pi); say(st, "📰 " + nm(st, pi) + " plays " + c.n + ": draws 2.", "📰 " + nmv(st, pi) + " dùng " + c.n + ": rút 2 lá."); }
        else {
          var t = snipeTarget(st, pi);
          say(st, "💥 " + nm(st, pi) + " plays " + c.n + ": " + t.c.n + " (" + nm(st, t.o) + ") is removed.", "💥 " + nmv(st, pi) + " dùng " + c.n + ": " + t.c.n + " (" + nmv(st, t.o) + ") bị loại.");
          removeChar(st, t.o, t.c);
        }
        P.rem.push(c);
      }
      return "";
    },
    deduce: function (st, pi, a, dry) {
      var P = st.P[pi];
      if (a.c === "pt") {
        if (P.pt !== "active") return "ptbusy";
        if (dry) return "";
        P.pt = "sleep"; gainEv(st, pi, P.plp);
        say(st, "🧠 " + nm(st, pi) + "'s partner deduces (+" + P.plp + " 🔎).", "🧠 Cộng sự của " + nmv(st, pi) + " suy luận (+" + P.plp + " 🔎).");
        return "";
      }
      var c = P.scene[a.c]; if (!c) return "nocard";
      if (c.st !== "active") return "asleep"; if (!canDeduce(P, c)) return "fresh";
      if (dry) return "";
      c.st = "sleep"; gainEv(st, pi, Math.max(0, c.lp));
      say(st, "🧠 " + c.n + " deduces (+" + Math.max(0, c.lp) + " 🔎).", "🧠 " + c.n + " suy luận (+" + Math.max(0, c.lp) + " 🔎).");
      return "";
    },
    attack: function (st, pi, a, dry) {
      var P = st.P[pi], c = P.scene[a.c]; if (!c) return "nocard";
      if (c.st !== "active") return "asleep"; if (!canAct(P, c)) return "freshact";
      if (a.o === undefined) {
        for (var k = 0; k < 4; k++) if (k !== pi && !st.P[k].out && (st.P[k].ev.length || st.P[k].scene.some(function (x) { return x.st !== "active"; }))) return "";
        return "notarget";
      }
      var oi = a.o, O = st.P[oi]; if (oi === pi || !O || O.out) return "nocard";
      var tgt = null;
      if (a.t === "case") { if (!O.ev.length) return "noev"; }
      else { tgt = O.scene[a.t]; if (!tgt) return "nocard"; if (tgt.st === "active") return "tgtactive"; }
      if (dry) return "";
      c.st = "sleep";
      var g = pickGuard(st, oi, apOf(P, c));
      if (st.fx) st.fx.push({ a: c.u, pi: pi, o: oi, t: g ? g.u : tgt ? tgt.u : "case" });
      say(st, "🎯 " + c.n + " (" + nm(st, pi) + ") goes after " + (tgt ? tgt.n : nm(st, oi) + "'s evidence") + (g ? " · " + g.n + " guards!" : "."),
        "🎯 " + c.n + " (" + nmv(st, pi) + ") nhắm vào " + (tgt ? tgt.n : "chứng cứ của " + nmv(st, oi)) + (g ? " · " + g.n + " đỡ đòn!" : "."));
      if (g) { g.st = "sleep"; contact(st, pi, oi, c, g); return ""; }
      if (tgt) { contact(st, pi, oi, c, tgt); return ""; }
      O.rem.push(O.ev.pop()); gainEv(st, pi, 1);
      if (!P.accused) P.leads++;
      say(st, "🔎 " + nm(st, pi) + " takes 1 evidence from " + nm(st, oi) + (P.accused ? "." : " and gets a lead for a suggestion."),
        "🔎 " + nmv(st, pi) + " lấy 1 chứng cứ của " + nmv(st, oi) + (P.accused ? "." : " và có thêm một manh mối để đưa giả thuyết."));
      return "";
    },
    assist: function (st, pi, a, dry) {
      var P = st.P[pi];
      if (P.pt !== "active") return "ptbusy";
      if (dry) return "";
      P.pt = "file";
      say(st, "🤝 " + nm(st, pi) + "'s partner assists (goes to FILE).", "🤝 Cộng sự của " + nmv(st, pi) + " hỗ trợ (vào FILE).");
      if (P.ph === "case" && fileCount(P) >= RULES.solFile) { P.ph = "solution"; say(st, "🔓 " + nm(st, pi) + "'s case reaches the solution phase!", "🔓 Vụ án của " + nmv(st, pi) + " sang giai đoạn giải đáp!"); }
      return "";
    },
    solve: function (st, pi, a, dry) {
      var P = st.P[pi];
      if (P.ph !== "solution") return "notsol"; if (P.pt !== "active") return "ptbusy"; if (P.ev.length < P.lv) return "fewev";
      if (dry) return "";
      P.pt = "sleep"; st.over = { w: pi, why: "solved" };
      say(st, "🏆 " + nm(st, pi) + " solves their case!", "🏆 " + nmv(st, pi) + " phá được vụ án của mình!");
      return "";
    },
    accuse: function (st, pi, a, dry) {
      var P = st.P[pi];
      if (P.accused) return "accused";
      if (st.pos[pi] !== HQ) return "nothq";
      if (!(a.s >= 0 && a.s < 6 && a.t >= 6 && a.t < 12 && a.p >= 12 && a.p < 20)) return "pick";
      if (dry) return "";
      var txt = [clueName(a.s, 0) + " · " + clueName(a.t, 0) + " · " + clueName(a.p, 0), clueName(a.s, 1) + " · " + clueName(a.t, 1) + " · " + clueName(a.p, 1)];
      say(st, "📣 " + nm(st, pi) + " accuses: " + txt[0] + "!", "📣 " + nmv(st, pi) + " buộc tội: " + txt[1] + "!");
      st.acc = { pi: pi, a: [a.s, a.t, a.p], ok: a.s === st.cf[0] && a.t === st.cf[1] && a.p === st.cf[2] };
      if (st.acc.ok) {
        st.over = { w: pi, why: "accuse" };
        say(st, "🏆 Correct! " + nm(st, pi) + " cracked the mystery.", "🏆 Chính xác! " + nmv(st, pi) + " đã giải được bí ẩn.");
      } else {
        P.accused = true; P.leads = 0;
        say(st, "❌ Wrong! " + nm(st, pi) + " can no longer suggest or accuse, but keeps playing.", "❌ Sai rồi! " + nmv(st, pi) + " không được đưa giả thuyết hay buộc tội nữa, nhưng vẫn chơi tiếp.");
      }
      return "";
    }
  };
  function snipeTarget(st, pi) {
    /* ties go to a random rival, so no seat is picked on more often than another */
    var best = null, ties = 0;
    for (var o = 0; o < 4; o++) if (o !== pi && !st.P[o].out) st.P[o].scene.forEach(function (x) {
      if (x.ap > 6000) return;
      if (!best || x.ap > best.c.ap) { best = { o: o, c: x }; ties = 1; }
      else if (x.ap === best.c.ap && Math.random() < 1 / ++ties) best = { o: o, c: x };
    });
    return best;
  }
  function act(st, pi, name, a, dry) {
    if (st.over) return "over";
    if (pi !== st.turn) return "notturn";
    /* a deck that ran out ends the card game for its player at once; walking, suggesting and accusing go on until the end of the turn */
    if (st.P[pi].out && name !== "move" && name !== "accuse") return "out";
    var err = A[name](st, pi, a || {}, !!dry);
    if (!dry && !err) checkOver(st);
    return err;
  }
  function alive(st) { var r = []; for (var i = 0; i < 4; i++) if (!st.P[i].out) r.push(i); return r; }
  function checkOver(st) {
    if (st.over) return;
    var a = alive(st);
    if (a.length === 1) { st.over = { w: a[0], why: "last" }; say(st, "🏆 " + nm(st, a[0]) + " is the last detective with cards left!", "🏆 " + nmv(st, a[0]) + " là thám tử cuối cùng còn bài!"); }
  }
  function endTurn(st) {
    if (st.over) return "over";
    var P = st.P[st.turn]; P.buff = 0; P.ride = false; P.leads = 0;
    var n = st.turn;
    /* somebody whose deck runs out in their Auto phase is out, so the turn passes on */
    do {
      var wrapped = false;
      for (var k = 0; k < 4; k++) { n = (n + 1) % 4; if (n === st.first) wrapped = true; if (!st.P[n].out) break; }
      if (wrapped) st.round++;
      st.turn = n;
      autoPhase(st, n, false);
      checkOver(st);
    } while (!st.over && st.P[n].out);
    return "";
  }

  /* ---- suggestions: name a suspect and a trick for the place you stand in; the next players in turn order try to disprove it ---- */
  function canSuggest(st, pi) {
    var P = st.P[pi];
    if (st.over) return "over"; if (pi !== st.turn) return "notturn"; if (P.accused) return "accused";
    if (st.pos[pi] === HQ && !RULES.anyPlace) return "athq"; if (P.leads < 1) return "nolead"; if (P.sug >= RULES.maxSug) return "sugdone";
    return "";
  }
  /* returns {pi, cards, j (the player who must show, or −1), matches} after logging the players who could not disprove it */
  /* p: the place to name; without anyPlace (or when left out) it is the room you stand in */
  function startSuggest(st, pi, s, t, p) {
    var err = canSuggest(st, pi); if (err) return { err: err };
    if (!RULES.anyPlace || p === undefined || p === null) p = placeAt(st.pos[pi]);
    if (!(s >= 0 && s < 6 && t >= 6 && t < 12 && p >= 12 && p < 20)) return { err: "pick" };
    var P = st.P[pi], cards = [s, t, p], here = st.pos[pi] === HQ ? ["🚓 Police HQ", "🚓 Sở cảnh sát"] : [clueName(placeAt(st.pos[pi]), 0), clueName(placeAt(st.pos[pi]), 1)];
    P.leads--; P.sug++;
    say(st, "🗣️ " + nm(st, pi) + " suggests: " + clueName(s, 0) + " with the " + clueName(t, 0) + " in " + clueName(p, 0) + ".",
      "🗣️ " + nmv(st, pi) + " đưa giả thuyết: " + clueName(s, 1) + " dùng " + clueName(t, 1) + " ở " + clueName(p, 1) + ".");
    if (RULES.secret) say(st, "🚪 The others are questioned in private: only " + nm(st, pi) + " hears the answers.", "🚪 Những người khác bị hỏi riêng: chỉ " + nmv(st, pi) + " nghe câu trả lời.");
    /* as in Cluedo, the named suspect is called into the room */
    for (var q = 0; q < 4; q++) if (q !== pi && st.P[q].key === SUSPECTS[s] && st.pos[q] !== st.pos[pi]) {
      st.pos[q] = st.pos[pi];
      say(st, "📢 " + nm(st, q) + " is called to " + here[0] + ".", "📢 " + nmv(st, q) + " bị gọi đến " + here[1] + ".");
    }
    for (var k = 1; k < 4; k++) {
      var j = (pi + k) % 4, m = st.P[j].clues.filter(function (c) { return cards.indexOf(c) > -1; });
      if (m.length) return { pi: pi, cards: cards, j: j, matches: m };
      for (var x = 0; x < 4; x++) if (!RULES.secret || x === pi) cards.forEach(function (c) { if (st.know[x][c][j] === 0) st.know[x][c][j] = -1; });
      say(st, "🙅 " + nm(st, j) + " can't disprove it.", "🙅 " + nmv(st, j) + " không bác bỏ được.", RULES.secret ? pi : -1);
    }
    for (var y = 0; y < 4; y++) deduce(st, y);
    say(st, "😮 Nobody could disprove it!", "😮 Không ai bác bỏ được!", RULES.secret ? pi : -1);
    return { pi: pi, cards: cards, j: -1, matches: [] };
  }
  function finishSuggest(st, sg, shown) {
    if (sg.j < 0) return;
    if (sg.matches.indexOf(shown) < 0) shown = sg.matches[0];
    st.know[sg.pi][shown][sg.j] = 1;
    st.P[sg.j].shown[sg.pi] = st.P[sg.j].shown[sg.pi] || [];
    if (st.P[sg.j].shown[sg.pi].indexOf(shown) < 0) st.P[sg.j].shown[sg.pi].push(shown);
    if (!RULES.secret) for (var x = 0; x < 4; x++) if (x !== sg.pi && x !== sg.j) st.cons[x].push({ p: sg.j, cards: sg.cards.slice() });
    for (var y = 0; y < 4; y++) deduce(st, y);
    if (!RULES.secret) say(st, "🤫 " + nm(st, sg.j) + " secretly shows " + nm(st, sg.pi) + " a card.", "🤫 " + nmv(st, sg.j) + " bí mật cho " + nmv(st, sg.pi) + " xem một lá.");
    say(st, "🔒 " + nm(st, sg.j) + " showed you " + clueName(shown, 0) + ".", "🔒 " + nmv(st, sg.j) + " cho bạn xem " + clueName(shown, 1) + ".", sg.pi);
    say(st, "🔒 You showed " + nm(st, sg.pi) + " " + clueName(shown, 0) + ".", "🔒 Bạn cho " + nmv(st, sg.pi) + " xem " + clueName(shown, 1) + ".", sg.j);
  }
  /* a bot picks which card to show: one it showed that player before, else a random one */
  function botShow(st, j, sg) {
    if (sg.matches.length > 1 && rlOn(st, j)) return sg.matches[rlPick(st, j, sg.matches.map(function (c) {
      var others = 0; for (var q = 0; q < 4; q++) if (q !== sg.pi && (st.P[j].shown[q] || []).indexOf(c) > -1) others++;
      return rlMove("show", [b01((st.P[j].shown[sg.pi] || []).indexOf(c) > -1), others / 3, b01(cat(c) === 0), b01(cat(c) === 1), b01(cat(c) === 2)]);
    }))];
    var prev = (st.P[j].shown[sg.pi] || []).filter(function (c) { return sg.matches.indexOf(c) > -1; });
    return prev.length ? prev[0] : sg.matches[rnd(sg.matches.length)];
  }

  /* ============================== BOTS ============================== */
  function cardScore(c) { return c.t === "e" ? (c.ef === "snipe" ? 5 : 3) : c.lp * 2.2 + c.ap / 2000 + (c.sw ? 1.2 : 0) + (c.as ? 0.6 : 0) + c.lv * 0.05; }
  function ACT(st, pi, name, a) { return !act(st, pi, name, a); }
  /* levels: "easy" / "normal" play from what they learned by self-play; "old-easy" / "old-normal" are the earlier fixed
     rules, kept to measure against and as the fallback when assets/bot-weights.js is missing */
  function lvl(st, pi) { return String(st.P[pi].level).replace(/^old-/, ""); }

  /* ---- the learned bots: a small network (assets/bot-brain.js) scores every choice from what that seat knows: the table,
     its own hand and clue cards, and its own notebook. It is never given a rival's hand, clue cards or notebook, the case
     file, or any deck's order. Trained by four-seat self-play with tools/train-bots.js.
     t: how freely a level strays from its favourite choice; worse-looking choices stay rarer at every level. ---- */
  var NODE = typeof module !== "undefined" && module.exports;
  var BR = NODE ? require("./bot-brain.js") : typeof ConanBrain !== "undefined" ? ConanBrain : null;
  var WEIGHTS = NODE ? require("./bot-weights.js") : typeof CONAN_WEIGHTS !== "undefined" ? CONAN_WEIGHTS : null;
  var RLV = { easy: { t: 5 }, normal: { t: 2 } }, HOOK = null;
  var KIND = ["walk", "stay", "play", "event", "ded", "pt", "case", "char", "assist", "endcards", "name", "accuse", "wait", "show"];
  var FX = ["rest", "ev", "ride", "file", "gadget"], RL_S = 85, RL_X = 12, RL_A = KIND.length + RL_X + 9 + 4;
  var NET = BR ? BR.load(WEIGHTS, "cluedo", RL_S, RL_A) : null;
  function b01(x) { return x ? 1 : 0; }
  function rlOn(st, pi) { return (NET || HOOK) && !!RLV[st.P[pi].level]; }
  /* answers still possible in each part of the mystery, from this seat's notebook */
  function open3(st, pi) {
    return [[0, 6], [6, 12], [12, 20]].map(function (g) { var r = []; for (var x = g[0]; x < g[1]; x++) { var k = st.know[pi][x][4]; if (k === 1) return [x]; if (k === 0) r.push(x); } return r; });
  }
  function rlState(st, pi) {
    var v = [], Me = st.P[pi], op = open3(st, pi), ch = 0, ci = 0, hi = 0, best = 0;
    for (var k = 0; k < 4; k++) {
      var P = st.P[(pi + k) % 4], gap = P.lv - P.ev.length, up = 0, down = 0, lp = 0, top = 0, fc = fileCount(P);
      P.scene.forEach(function (c) { lp += c.lp; if (c.st === "active") { up++; top = Math.max(top, apOf(P, c)); } else down++; });
      v.push(P.ev.length / 10, gap / 10, b01(gap <= 0), b01(gap <= 3), fc / 10, b01(fc >= RULES.solFile - 1), b01(P.ph === "solution"), b01(P.pt === "active"), P.hand.length / 7, P.deck.length / 30,
        up / 5, down / 5, lp / 5, top / 8000, b01(P.accused), b01(P.out));
    }
    var fc0 = fileCount(Me);
    Me.hand.forEach(function (c) { if (c.t === "c") ch++; if (c.ci) ci++; if (c.lv > fc0) hi++; else best = Math.max(best, cardScore(c)); });
    v.push(op[0].length / 6, op[1].length / 6, op[2].length / 8, b01(op[0].length === 1), b01(op[1].length === 1), b01(op[2].length === 1), 1 / (op[0].length * op[1].length * op[2].length),
      b01(st.pos[pi] === HQ), dist(st.pos[pi], HQ) / 2, b01(Me.moved), b01(Me.leads > 0), b01(Me.sug >= RULES.maxSug), b01(Me.uh), b01(Me.buff), Math.min(st.round, 20) / 10,
      ch / 5, ci / 4, hi / 5, best / 6, maxCut(Me) / 3000, b01(st.turn === pi));
    if (v.length !== RL_S) throw new Error("cluedo state size " + v.length);
    return Float32Array.from(v);
  }
  function rlMove(kind, x, c, t) {
    var v = new Float32Array(RL_A), at = KIND.length, i;
    v[KIND.indexOf(kind)] = 1;
    if (x) for (i = 0; i < x.length; i++) v[at + i] = x[i];
    at += RL_X; if (c) [c.lv / 8, (c.ap || 0) / 8000, (c.lp || 0) / 2, b01(c.sw), b01(c.as), (c.ci || 0) / 3000, b01(c.t === "e"), b01(c.ef === "snipe"), cardScore(c) / 6].forEach(function (y, j) { v[at + j] = y; });
    at += 9; if (t) [t.lv / 8, t.ap / 8000, t.lp / 2, cardScore(t) / 6].forEach(function (y, j) { v[at + j] = y; });
    return v;
  }
  function rlPick(st, pi, f) {
    if (f.length < 2) return 0;
    var s = rlState(st, pi); return HOOK ? HOOK(pi, s, f) : BR.choose(NET, s, f, RLV[st.P[pi].level].t);
  }
  function rlWalk(st, pi) {
    var P = st.P[pi], opts = adj(st.pos[pi]), f = opts.map(function (c) {
      var R = c === HQ ? null : ROOMS[GRID[c]], k = R ? st.know[pi][placeAt(c)][4] : -1;
      return rlMove("walk", FX.map(function (x) { return b01(R && R.fx === x); }).concat([b01(c === HQ), b01(k === 0), b01(k === 1), dist(c, HQ) / 2,
        b01(R && R.fx === "rest" && P.pt === "sleep"), b01(R && R.fx === "gadget" && P.scene.some(function (x) { return canAct(P, x); })), b01(R && R.fx === "file" && fileCount(P) < RULES.solFile)]));
    });
    f.push(rlMove("stay")); var i = rlPick(st, pi, f);
    if (i < opts.length) ACT(st, pi, "move", { cell: opts[i] });
  }
  function rlCards(st, pi) {
    for (var n = 0; n < 40 && !st.over; n++) {
      ACT(st, pi, "solve", {}); if (st.over) return;
      var ms = rlMoves(st, pi), m = ms[rlPick(st, pi, ms.map(function (x) { return x.f; }))];
      if (!m.name || !ACT(st, pi, m.name, m.a)) break;
    }
    /* an awake partner deduces at the end: it costs nothing, since it wakes up again next turn */
    if (!st.over) ACT(st, pi, "deduce", { c: "pt" });
  }
  function rlMoves(st, pi) {
    var P = st.P[pi], out = [], seen = {};
    function add(name, a, f) { out.push({ name: name, a: a, f: f }); }
    P.hand.forEach(function (c, i) {
      if (P.uh || seen[c.k] || c.lv > fileCount(P)) return;
      var a = { h: i }, full = c.t === "c" && P.scene.length >= 5, w = 0, tg = null;
      if (full) { P.scene.forEach(function (x, j) { if (cardScore(x) < cardScore(P.scene[w])) w = j; }); a.sw = w; }
      if (c.ef === "snipe") { tg = snipeTarget(st, pi); if (!tg) return; }
      seen[c.k] = 1;
      add("play", a, rlMove(c.t === "e" ? "event" : "play", [b01(full), full ? (cardScore(c) - cardScore(P.scene[w])) / 4 : 0], c, tg && tg.c));
    });
    P.scene.forEach(function (c, i) {
      if (c.lp > 0 && canDeduce(P, c)) add("deduce", { c: i }, rlMove("ded", [b01(P.ph === "solution" && P.pt === "active" && P.ev.length + c.lp >= P.lv)], c));
      if (!canAct(P, c)) return;
      var ap = apOf(P, c);
      for (var o = 0; o < 4; o++) {
        var O = st.P[o]; if (o === pi || O.out) continue;
        var gs = O.scene.filter(function (x) { return x.st === "active"; }), mg = gs.reduce(function (m, x) { return Math.max(m, apOf(O, x)); }, 0), gap = O.lv - O.ev.length;
        var cmp = function (t) { return [t ? (ap - t.ap) / 3000 : 0, b01(t && ap >= t.ap), gs.length / 4, gs.length ? (ap - mg) / 3000 : 0, b01(!gs.length), b01(gs.length && mg > ap), gap / 10, b01(gap <= 0), b01(O.ph === "solution"), b01(!P.accused && P.leads < 1 && P.sug < RULES.maxSug), O.hand.length / 7]; };
        if (O.ev.length) add("attack", { c: i, o: o, t: "case" }, rlMove("case", cmp(null), c));
        O.scene.forEach(function (x, j) { if (x.st !== "active") add("attack", { c: i, o: o, t: j }, rlMove("char", cmp(x), c, x)); });
      }
    });
    if (P.pt === "active") {
      add("deduce", { c: "pt" }, rlMove("pt", [b01(P.ph === "solution")]));
      if (P.ph === "case" && fileCount(P) + 1 >= RULES.solFile) add("assist", {}, rlMove("assist"));
    }
    add(null, null, rlMove("endcards"));
    return out;
  }
  /* names one suspect, one trick and one place, one after the other */
  function rlName(st, pi) {
    var K = st.know[pi], here = placeAt(st.pos[pi]), r = [[0, 6], [6, 12], [12, 20]].map(function (g, n) {
      var ids = [], op = open3(st, pi)[n].length; for (var x = g[0]; x < g[1]; x++) ids.push(x);
      /* Normal doesn't waste a question on something it has already ruled out */
      if (op > 1 && st.P[pi].level !== "easy") ids = open3(st, pi)[n];
      if (n === 2 && !RULES.anyPlace) return here;
      return ids[rlPick(st, pi, ids.map(function (x) {
        var maybe = 0, held = 0; for (var h = 0; h < 4; h++) if (h !== pi) { if (K[x][h] === 0) maybe++; if (K[x][h] === 1) held = 1; }
        return rlMove("name", [b01(K[x][4] === 0), b01(K[x][4] === 1), b01(K[x][pi] === 1), held, maybe / 3, b01(x === here), op / 8, b01(op === 1), b01(n === 0), b01(n === 1), b01(n === 2)]);
      }))];
    });
    return { s: r[0], t: r[1], p: r[2] };
  }
  /* at the HQ: accuse when sure; with 4 or fewer answers left it may also take a chance, as people do */
  function rlAccuse(st, pi) {
    if (st.over || st.pos[pi] !== HQ || st.P[pi].accused) return;
    var op = open3(st, pi), p = 1 / (op[0].length * op[1].length * op[2].length);
    if (p < 0.25) return;
    if (p < 1 && !rlPick(st, pi, [rlMove("wait", [p]), rlMove("accuse", [p, b01(p >= 0.5)])])) return;
    ACT(st, pi, "accuse", { s: op[0][rnd(op[0].length)], t: op[1][rnd(op[1].length)], p: op[2][rnd(op[2].length)] });
  }

  /* where to walk: to the HQ when the bot knows the answer, else to a room whose place it has not ruled out */
  function botMove(st, pi) {
    var P = st.P[pi], here = st.pos[pi], opts = adj(here);
    if (P.moved) return;
    var sol = !P.accused && solution(st, pi);
    if (!sol && rlOn(st, pi)) return rlWalk(st, pi); /* once it knows the answer, every bot heads for the HQ */
    if (sol) {
      if (here === HQ) return;
      var to = opts.filter(function (c) { return dist(c, HQ) < dist(here, HQ); });
      ACT(st, pi, "move", { cell: to[rnd(to.length)] }); return;
    }
    var rooms = opts.filter(function (c) { return c !== HQ; });
    if (lvl(st, pi) === "easy") { ACT(st, pi, "move", { cell: rooms[rnd(rooms.length)] }); return; }
    var sc = rooms.map(function (c) {
      var s = fileStatus(st, pi, placeAt(c)) === 0 ? 3 : fileStatus(st, pi, placeAt(c)) === 1 ? 1.5 : 0;
      var fx = ROOMS[GRID[c]].fx;
      if (fx === "ev" || fx === "draw" || fx === "file") s += 0.6;
      if (fx === "peek") s += 1;
      if (fx === "rest" && P.pt === "sleep") s += 0.8;
      if (fx === "gadget" && P.scene.some(function (x) { return canAct(P, x); })) s += 0.5;
      return s + Math.random();
    });
    var bi = 0; sc.forEach(function (s, i) { if (s > sc[bi]) bi = i; });
    ACT(st, pi, "move", { cell: rooms[bi] });
  }
  /* which suspect and trick to name */
  function botPick(st, pi) {
    if (rlOn(st, pi)) return rlName(st, pi);
    var P = st.P[pi], K = st.know[pi];
    function pickIn(lo, hi) {
      var ids = []; for (var x = lo; x < hi; x++) ids.push(x);
      if (lvl(st, pi) === "easy") return ids[rnd(ids.length)];
      var unk = ids.filter(function (x) { return K[x][4] === 0; });
      if (unk.length) return unk[rnd(unk.length)];
      var own = ids.filter(function (x) { return P.clues.indexOf(x) > -1; });
      if (own.length) return own[rnd(own.length)];
      return ids.filter(function (x) { return K[x][4] === 1; })[0];
    }
    /* the place: the room it stands in while that place is still open, else any place it has not ruled out */
    var here = placeAt(st.pos[pi]), p;
    if (!RULES.anyPlace || (here >= 0 && (lvl(st, pi) === "easy" ? Math.random() < 0.7 : K[here][4] === 0))) p = here;
    if (p === undefined || p < 0) p = pickIn(12, 20);
    return { s: pickIn(0, 6), t: pickIn(6, 12), p: p };
  }
  function botAccuse(st, pi) {
    if (rlOn(st, pi)) return rlAccuse(st, pi);
    var sol = solution(st, pi);
    if (sol && st.pos[pi] === HQ && !st.P[pi].accused) ACT(st, pi, "accuse", { s: sol[0], t: sol[1], p: sol[2] });
  }
  /* threat: how close an opponent is to winning the card game */
  function threat(st, o) { var O = st.P[o]; return O.ev.length - O.lv + (O.ph === "solution" ? 2 : 0); }
  function botCards(st, pi) {
    if (rlOn(st, pi)) return rlCards(st, pi);
    var easy = lvl(st, pi) === "easy";
    function me() { return st.P[pi]; }
    ACT(st, pi, "solve", {}); if (st.over) return;
    (function bestPlay() {
      var P = me(), hi = -1, sc = -1;
      if (P.uh) return;
      P.hand.forEach(function (c, i) {
        if (c.lv > fileCount(P)) return;
        if (c.t === "e" && c.ef === "snipe" && !snipeTarget(st, pi)) return;
        var s = cardScore(c) + (easy ? Math.random() * 4 : 0); if (s > sc) { sc = s; hi = i; }
      });
      if (hi < 0) return;
      var a = { h: hi };
      if (P.hand[hi].t === "c" && P.scene.length >= 5) {
        var w = 0; P.scene.forEach(function (c, i) { if (cardScore(c) < cardScore(P.scene[w])) w = i; });
        if (cardScore(P.scene[w]) >= cardScore(P.hand[hi])) return;
        a.sw = w;
      }
      ACT(st, pi, "play", a);
    })();
    if (st.over) return;
    for (var i = 0; i < me().scene.length; i++) {
      var cur = me().scene[i]; if (!canAct(me(), cur)) continue;
      var myAP = apOf(me(), cur), pick = null, ties = 0;
      for (var o = 0; o < 4; o++) {
        if (o === pi || st.P[o].out) continue;
        st.P[o].scene.forEach(function (x, j) {
          if (x.st === "active" || x.ap > myAP) return;
          if (!pick || x.ap > pick.ap) { pick = { o: o, t: j, ap: x.ap }; ties = 1; }
          else if (x.ap === pick.ap && Math.random() < 1 / ++ties) pick = { o: o, t: j, ap: x.ap };
        });
      }
      if (pick && (!easy || Math.random() < 0.5)) { ACT(st, pi, "attack", { c: i, o: pick.o, t: pick.t }); continue; }
      /* go for the evidence of the rival closest to winning, if no guard there can stop this character */
      var tgt = -1, best = -99;
      for (var o2 = 0; o2 < 4; o2++) {
        if (o2 === pi || st.P[o2].out || !st.P[o2].ev.length) continue;
        if (!easy && pickGuard(st, o2, myAP)) continue;
        var th = threat(st, o2) + Math.random() * 0.5; if (th > best) { best = th; tgt = o2; }
      }
      var wantLead = !me().accused && st.pos[pi] !== HQ;
      if (tgt >= 0 && (cur.lp <= 0 || best >= -2 || (wantLead && Math.random() < 0.4)) && (!easy || Math.random() < 0.5)) ACT(st, pi, "attack", { c: i, o: tgt, t: "case" });
      if (st.over) return;
    }
    me().scene.forEach(function (c, j) { if (canDeduce(me(), c) && c.lp > 0) ACT(st, pi, "deduce", { c: j }); });
    ACT(st, pi, "solve", {}); if (st.over) return;
    var P = me();
    if (P.ph === "case" && P.pt === "active" && fileCount(P) + 1 >= RULES.solFile) ACT(st, pi, "assist", {});
    else if (P.pt === "active" && !(P.ph === "solution" && P.ev.length + P.plp >= P.lv)) ACT(st, pi, "deduce", { c: "pt" });
    ACT(st, pi, "solve", {});
  }
  /* A whole bot turn without pauses. chooser(j, sg) picks the card a human shows; bots choose for themselves. */
  function botTurn(st, pi, chooser) {
    var sol = solution(st, pi);
    botMove(st, pi);
    if (sol || rlOn(st, pi)) { botAccuse(st, pi); if (st.over) return; }
    botCards(st, pi); if (st.over) return;
    while (!canSuggest(st, pi)) {
      var pk = botPick(st, pi), sg = startSuggest(st, pi, pk.s, pk.t, pk.p);
      if (sg.j >= 0) finishSuggest(st, sg, st.P[sg.j].level || !chooser ? botShow(st, sg.j, sg) : chooser(sg.j, sg));
    }
    botAccuse(st, pi); if (st.over) return;
    endTurn(st);
  }

  return {
    RULES: RULES, SUSPECTS: SUSPECTS, SUS: SUS, TRICKS: TRICKS, ROOMS: ROOMS, GRID: GRID, HQ: HQ, NC: NC,
    cat: cat, clueInfo: clueInfo, clueName: clueName, placeAt: placeAt, adj: adj,
    newGame: newGame, act: act, endTurn: endTurn, canSuggest: canSuggest, startSuggest: startSuggest, finishSuggest: finishSuggest,
    botShow: botShow, botMove: botMove, botPick: botPick, botAccuse: botAccuse, botCards: botCards, botTurn: botTurn,
    solution: solution, open3: open3, deduce: deduce, fileCount: fileCount, canAct: canAct, canDeduce: canDeduce, apOf: apOf, snipeTarget: snipeTarget,
    rl: { S: RL_S, A: RL_A, levels: RLV, on: rlOn, ready: function () { return !!NET; }, hook: function (f) { HOOK = f; }, setNet: function (n) { NET = n; }, state: rlState, moves: rlMoves }
  };
})();

if (typeof module !== "undefined" && module.exports) { module.exports = E; return; }
if (typeof document === "undefined" || !document.getElementById("clTable")) return;

/* ============================== PAGE UI ============================== */
var DECKS = window.MV_DECKS;
var LANG = (function () { try { var s = localStorage.getItem("conanLang"); if (s === "vi" || s === "en") return s; } catch (e) {} return String(navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en"; })();
function L(en, vi) { return LANG === "vi" ? vi : en; }
function li() { return LANG === "vi" ? 1 : 0; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
var $ = function (id) { return document.getElementById(id); };

var DECK_VI = { conan: "Conan", org: "Tổ chức Áo Đen", heiji: "Heiji Hattori", kid: "Siêu đạo chích Kid", akai: "Akai", amuro: "Amuro" };
var CARD_COL = { blue: "#3f7fe8", black: "#4a4458", green: "#2f9d5b", white: "#b9bccb", red: "#d6453d", yellow: "#d9a516" };
var SEAT_COL = ["#58c4ff", "#3ecf8e", "#ff8a66", "#c9a4ff"]; /* you are blue and the rival across from you orange, as on the Play table */
var SEAT = [["South", "Nam"], ["West", "Tây"], ["North", "Bắc"], ["East", "Đông"]];
var ERR = {
  nocard: ["That card is not there.", "Không có lá đó."], usedhand: ["You already played a card from hand this turn.", "Bạn đã đánh một lá từ tay trong lượt này."],
  level: ["Its level is higher than your FILE count.", "Cấp của lá cao hơn số lá FILE."], full: ["Scene is full: pick a character to switch out.", "Hiện trường đã đầy: chọn một nhân vật để đổi."],
  nosnipe: ["No rival character has 6000 AP or less.", "Không có nhân vật đối thủ nào có AP ≤ 6000."],
  ptbusy: ["Your partner is not active.", "Cộng sự của bạn không ở trạng thái hoạt động."], asleep: ["That character is asleep.", "Nhân vật đó đang ngủ."],
  fresh: ["It just entered: it can't deduce this turn (no Swift).", "Vừa vào sân: không thể suy luận lượt này (không có Nhanh nhẹn)."],
  freshact: ["It just entered: no Actions this turn (no Swift or Assault).", "Vừa vào sân: không thể Hành động lượt này (không có Nhanh nhẹn hay Đột kích)."],
  noev: ["Their case has no evidence to take.", "Vụ án của họ không có chứng cứ để lấy."], tgtactive: ["Only sleeping characters can be attacked.", "Chỉ tấn công được nhân vật đang ngủ."],
  notarget: ["Nothing to go after: no rival has evidence or a sleeping character.", "Không có mục tiêu: không đối thủ nào có chứng cứ hay nhân vật đang ngủ."],
  notsol: ["Your case is still in its case phase: Assist with " + E.RULES.solFile + " FILE cards first.", "Vụ án vẫn ở giai đoạn vụ án: hãy Hỗ trợ khi có " + E.RULES.solFile + " lá FILE trước."],
  fewev: ["Not enough evidence yet.", "Chưa đủ chứng cứ."], over: ["The game is over.", "Ván đã kết thúc."], notturn: ["It is not your turn.", "Chưa đến lượt bạn."],
  moved: ["You already moved this turn.", "Bạn đã di chuyển trong lượt này."], far: ["You can only move to a room next to yours.", "Chỉ đi được tới phòng kề bên."],
  out: ["Your deck ran out, so you are out of the card game. You still show clue cards.", "Bộ bài của bạn đã hết nên bạn rời phần chơi bài. Bạn vẫn đưa lá manh mối."],
  accused: ["You made a wrong accusation, so you can't suggest or accuse any more.", "Bạn đã buộc tội sai nên không được đưa giả thuyết hay buộc tội nữa."],
  nothq: ["Accusations are made at the 🚓 Police HQ in the middle of the board.", "Chỉ buộc tội được ở 🚓 Sở cảnh sát giữa bàn."],
  athq: ["You can't suggest at the Police HQ: it is not a place in the mystery.", "Không đưa giả thuyết ở Sở cảnh sát: nơi này không nằm trong bí ẩn."],
  nolead: ["No lead yet: move into a room, or take a rival's evidence with an Action.", "Chưa có manh mối: hãy vào một phòng, hoặc lấy chứng cứ của đối thủ bằng Hành động."],
  pick: ["Pick one of each: who, which trick and where.", "Hãy chọn mỗi loại một lá: ai, mánh gì và ở đâu."],
  sugdone: ["You already made a suggestion this turn.", "Bạn đã đưa giả thuyết trong lượt này rồi."]
};
function errText(e) { var x = ERR[e] || [e, e]; return L(x[0], x[1]); }

var FX = window.ConanFX, K = window.ArenaKit, SY = window.ConanScenery;
function noUi() { return { attackFrom: null, switchFor: null, sel: null }; }
var G = null, ui = noUi(), notes = {};
var HUMAN = 0;
function seatName(pi) { return SEAT[pi][li()]; }
function pLabel(pi) { return pi === HUMAN ? L("You", "Bạn") : "🤖 " + seatName(pi); }
function deckName(k) { return LANG === "vi" ? DECK_VI[k] || DECKS[k].name : DECKS[k].name; }
function cname(id) { return E.clueName(id, li()); }
/* Portraits (assets/faces): the head of each detective, cut from the character art of their starter deck. */
function face(key, cls, col, label) {
  var nm = label || E.SUS[key].n[li()];
  return '<span class="cl-pawn face ' + (cls || "") + '" role="img" aria-label="' + esc(nm) + '" title="' + esc(nm) + '" style="--sc:' + (col || "#c9b48e") +
    ";background-image:url(assets/faces/" + key + '.webp)"><i class="cl-sym" aria-hidden="true">' + E.SUS[key].e + "</i></span>";
}
/* The 20 clue cards are proxies laid out like the real cards: a suspect like a Partner (brick wall, black ribbon, keyhole), a trick
   like an Event (light header and text box), a place like a Character (tags, a big value and a keyhole at the bottom).
   Pictures: assets/clues (tools/clue-art.py) and assets/faces. Styles: "clue cards" in cluedo.css, all sized from --w. */
var CLUE_ART = ["mask", "voice", "clock", "passage", "ladder", "smoke", "kudo", "teitan", "tropical", "mouri", "museum", "agasa", "poirot", "haido"];
var CLUE_TEXT = [
  ["A child who asks far too many questions.", "Một cậu bé hỏi quá nhiều câu hỏi."], ["A scientist with a secret past.", "Nhà khoa học có quá khứ bí mật."],
  ["Osaka's hot-blooded detective.", "Thám tử nóng tính của Osaka."], ["A thief who loves a full moon.", "Tên trộm mê những đêm trăng tròn."],
  ["A sharpshooter who misses nothing.", "Tay thiện xạ không bỏ sót điều gì."], ["A waiter with more than one name.", "Anh bồi bàn có nhiều cái tên."],
  ["Wear another face and walk right past the guards.", "Mang gương mặt khác và đi thẳng qua lính gác."], ["Speak from the dark in anyone's voice.", "Nói từ bóng tối bằng giọng của bất kỳ ai."],
  ["Turn the hands back and be somewhere else.", "Vặn ngược kim giờ để có chứng cứ ngoại phạm."], ["Leave a locked room without the key.", "Rời phòng khóa kín mà không cần chìa."],
  ["In by the window, out over the wall.", "Vào bằng cửa sổ, ra bằng lối tường."], ["One bang, a white cloud, and gone.", "Một tiếng nổ, làn khói trắng, rồi biến mất."]
];
var PLACE_TAG = [["Home", "Nhà"], ["School", "Trường học"], ["Theme park", "Công viên"], ["Office", "Văn phòng"], ["Museum", "Bảo tàng"], ["Laboratory", "Thí nghiệm"], ["Café", "Quán cà phê"], ["Hotel", "Khách sạn"]];
function noEmoji(t) { return t.replace(/^[^\w+À-ỹ]+/, ""); }
/* tag: "span", or "button" with extra attributes; mini: only the picture in its brick frame */
function clueCard(c, o) {
  o = o || {};
  var k = E.cat(c), info = E.clueInfo(c), name = info.n[li()], key = k === 0 ? E.SUSPECTS[c] : "", id = "C" + String(c + 1).padStart(2, "0"), tag = o.tag || "span";
  var art = '<span class="clc-art"><img src="assets/' + (k ? "clues/" + CLUE_ART[c - 6] + ".svg" : "faces/" + key + ".webp") + '" alt="" draggable="false"></span>';
  var open = "<" + tag + (tag === "button" ? ' type="button"' : "") + ' class="clc clc' + k + (o.mini ? " mini" : "") + " cc-" + (k === 0 ? DECKS[key].color : k === 1 ? "red" : "green") + '"' + (o.attrs || "") + ' title="' + esc(catName(c) + ": " + name) + '"';
  if (o.mini) return open + ' role="img" aria-label="' + esc(name) + '">' + art + "</" + tag + ">";
  var room = k === 2 ? info.d[li()] : "", fit = Math.min(k === 0 ? 7 : 7.4, (k === 0 ? 62 : k === 1 ? 69 : 56) / (name.length * 0.56));
  return open + '><span class="clc-type">' + [L("SUSPECT", "NGHI PHẠM"), L("TRICK", "MÁNH KHÓE"), L("PLACE", "ĐỊA ĐIỂM")][k] + '</span><span class="clc-lv">' + (k === 0 ? "S" : k === 1 ? c - 5 : c - 11) + "</span>" +
    '<b class="clc-name" style="--f:' + fit.toFixed(2) + '">' + esc(name) + "</b>" +
    (k === 1 ? '<i class="clc-q">?</i>' : k === 2 ? '<span class="clc-tags"><i>' + L("Beika Town", "Phố Beika") + "</i><i>" + esc(L(PLACE_TAG[c - 12][0], PLACE_TAG[c - 12][1])) + "</i></span>" : "") + art +
    '<span class="clc-txt"><em>' + (k === 0 ? L("Who?", "Ai?") : k === 1 ? L("How?", "Mánh gì?") : L("Where?", "Ở đâu?")) + "</em> " + esc(k === 2 ? room : L(CLUE_TEXT[c][0], CLUE_TEXT[c][1])) + "</span>" +
    (k === 2 ? '<span class="clc-val">' + esc(noEmoji(info.s[li()])) + "</span>" : "") + '<span class="clc-key">?</span><span class="clc-id"><i>C</i> ID[' + id + ']</span><span class="clc-cr">' + id + " · FAN-MADE PROXY</span></" + tag + ">";
}

/* ---------- setup ---------- */
function fillSelects() {
  var sel = $("clDeck"), cur = sel.value || "conan";
  sel.innerHTML = Object.keys(DECKS).map(function (k) { return '<option value="' + k + '">' + E.SUS[k].e + " " + esc(deckName(k)) + "</option>"; }).join("");
  sel.value = cur;
}
function newGame() {
  openTable(); K.forget();
  var mine = $("clDeck").value, rest = Object.keys(DECKS).filter(function (k) { return k !== mine; });
  for (var i = rest.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = rest[i]; rest[i] = rest[j]; rest[j] = t; }
  var f = $("clFirst").value, first = f === "me" ? 0 : Math.floor(Math.random() * 4), lv = $("clLevel").value;
  var st = E.newGame(DECKS, [mine, rest[0], rest[1], rest[2]], first, [null, lv, lv, lv]);
  G = { s: st, busy: false, pending: null, seen: 0 };
  notes = {}; ui = noUi(); showResolve = null;
  closeModal(); $("clOver").hidden = true;
  render(); if (!FX.on()) { nextTurn(); return; }
  /* the case file is opened first; nobody moves before that */
  var me = G; G.busy = true; render(); SY.file({ title: L("The Crystal Moon", "Viên Trăng Pha Lê"), sub: L("Who? With which trick? Where?", "Ai? Mánh gì? Ở đâu?"), ic: "🌕", stamp: L("Open", "Chưa phá") });
  setTimeout(function () { if (G === me) nextTurn(); }, FX.dur(1500));
}
function openTable() { $("clStage").classList.remove("idle"); SY.set($("clStage"), "town"); K.enter($("clStage"), { pages: pages, music: function () { return "manor"; }, onLeave: function () { SY.clear(); $("clStage").classList.add("idle"); $("clResume").hidden = !G || !!G.s.over; } }); AWAY.splice(0).forEach(function (r) { r(); }); }
/* the pages the ☰ menu offers during a game */
function pages() {
  return [{ l: L("Case log", "Nhật ký vụ án"), h: function () { return '<ol class="cl-log">' + logRows().slice(-80).reverse().map(logLi).join("") + "</ol>"; } },
    { l: L("Your clue cards", "Lá manh mối của bạn"), h: function () { return cluesHtml(); } },
    { l: L("How to play", "Cách chơi"), h: function () { return document.querySelector(".cl-rules").outerHTML; } }];
}
/* plays the attacks that just happened on the table still on screen, then the redraw shows the result */
async function strikes() {
  var list = (G.s.fx || []).splice(0), me = G;
  for (var i = 0; i < list.length && i < 4; i++) {
    var x = list[i], T = $("clTable"), a = T.querySelector('[data-u="' + x.a + '"]'), b = x.t === "case" ? T.querySelector('[data-n="' + x.o + '"]') : T.querySelector('[data-u="' + x.t + '"]');
    if (a && b && K.on()) await FX.strike(a, b);
    if (G !== me) return;
  }
}
function nextTurn() {
  G.s.fx = [];
  render();
  if (G.s.over) return finish();
  if (G.s.turn === HUMAN) FX.banner(L("Your turn", "Lượt của bạn"), L("Round ", "Vòng ") + G.s.round, "me");
  if (G.s.turn !== HUMAN) { G.busy = true; render(); setTimeout(runBot, 700); }
  else { G.busy = false; render(); }
}
/* the last accusation, played out before the table shows what came of it */
async function accuseScene() {
  var x = G.s.acc; if (!x || x === G.accSeen) return; G.accSeen = x;
  if (!FX.accuse || !FX.on() || !K.on()) return;
  await FX.accuse({ face: face(G.s.P[x.pi].key, "big", null, seatName(x.pi)), name: x.pi === HUMAN ? L("You", "Bạn") : seatName(x.pi), says: x.pi === HUMAN ? L("accuse…", "buộc tội…") : L("accuses…", "buộc tội…"), ok: x.ok,
    cards: x.a.map(function (c) { return { card: clueCard(c), name: E.clueInfo(c).n[li()] }; }), verdict: x.ok ? L("Correct!", "Chính xác!") : L("Wrong!", "Sai rồi!") });
}
/* the bots wait while you are away from the table, so a "Show a card" window never opens over the rest of the page */
var AWAY = [];
function sleep(ms) { return new Promise(function (r) { setTimeout(function () { if (K.on()) r(); else AWAY.push(r); }, ms); }); }
async function runBot() {
  var st = G.s, pi = st.turn, me = G;
  function alive() { return G === me && !st.over; }
  var sol = E.solution(st, pi);
  E.botMove(st, pi); render(); await sleep(650); if (G !== me) return;
  if (sol || E.rl.on(st, pi)) { E.botAccuse(st, pi); await accuseScene(); if (G !== me) return; render(); if (st.over) return finish(); }
  E.botCards(st, pi); await strikes(); if (G !== me) return; render(); await sleep(650); if (!alive()) return st.over && G === me ? finish() : void 0;
  while (!E.canSuggest(st, pi)) {
    var pk = E.botPick(st, pi), sg = E.startSuggest(st, pi, pk.s, pk.t, pk.p); render(); await sleep(700); if (G !== me) return;
    if (sg.j === HUMAN) {
      var card = sg.matches.length === 1 ? sg.matches[0] : await askShow(sg);
      if (G !== me) return;
      E.finishSuggest(st, sg, card);
      flash(L("You showed ", "Bạn đã cho ") + seatName(pi) + L(": ", " xem: ") + cname(card), true);
    } else if (sg.j >= 0) E.finishSuggest(st, sg, E.botShow(st, sg.j, sg));
    render(); await sleep(600); if (G !== me) return;
  }
  E.botAccuse(st, pi); await accuseScene(); if (G !== me) return; render();
  if (st.over) return finish();
  await sleep(350); if (G !== me) return;
  E.endTurn(st);
  nextTurn();
}

/* ---------- human actions ---------- */
async function doAct(name, a) {
  if (!G || G.busy || G.s.turn !== HUMAN) return;
  var n = G.s.log.length ? G.s.log[G.s.log.length - 1].n : 0, me = G, err = E.act(G.s, HUMAN, name, a);
  if (err) { flash(errText(err)); return; }
  if (name === "accuse") { G.busy = true; await accuseScene(); if (G !== me) return; G.busy = false; }
  if (name === "attack") {
    G.busy = true; await strikes(); if (G !== me) return; G.busy = false;
    /* guards and Cut-ins are automatic: say how it went */
    var won = G.s.log.filter(function (x) { return x.n > n && x.to < 0; }).slice(-1)[0]; if (won) flash(LANG === "vi" ? won.vi : won.en, true);
  }
  ui = noUi();
  render();
  if (G.s.over) finish();
}
function doEnd() {
  if (!G || G.busy || G.s.turn !== HUMAN || G.s.over) return;
  ui = noUi();
  E.endTurn(G.s); nextTurn();
}

/* ---------- modals: suggest, accuse, show a card ---------- */
function openModal(html) { var m = $("clModal"); sheet = null; m.classList.remove("sheet"); m.querySelector(".cl-mbox").innerHTML = html; m.hidden = false; var f = m.querySelector("button"); if (f) f.focus(); }
function closeModal() { $("clModal").hidden = true; sheet = null; $("clModal").classList.remove("sheet"); }
function noteMark(id) {
  var K = G.s.know[HUMAN][id];
  if (K[4] === 1) return '<span class="cl-nm file" title="' + esc(L("In the case file!", "Nằm trong hồ sơ vụ án!")) + '">⭐</span>';
  for (var h = 0; h < 4; h++) if (K[h] === 1) return '<span class="cl-nm held" title="' + esc(L("Held by ", "Do ") + pLabel(h) + L("", " giữ")) + '">✔</span>';
  return "";
}
/* a missing choice is said inside the dialog, where it can be seen */
function modalErr() {
  var box = $("clModal").querySelector(".cl-mbox"), e = box.querySelector(".cl-merr");
  if (!e) { e = document.createElement("p"); e.className = "cl-merr"; e.setAttribute("role", "alert"); box.querySelector(".cl-mbar").before(e); }
  e.textContent = "⚠️ " + errText("pick");
  ["s", "t", "p"].forEach(function (n) { var g = box.querySelector('input[name="' + n + '"]'); if (g && !box.querySelector('input[name="' + n + '"]:checked')) g.closest(".cl-pick").classList.add("need"); });
}
function pickGrid(name, lo, hi, cur) {
  var h = '<div class="cl-pick" role="radiogroup">';
  for (var x = lo; x < hi; x++) h += '<label class="cl-opt' + (x === cur ? " on" : "") + '"><input type="radio" name="' + name + '" value="' + x + '"' + (x === cur ? " checked" : "") + "><span>" + esc(cname(x)) + "</span>" + noteMark(x) + "</label>";
  return h + "</div>";
}
function openSuggest() {
  var err = E.canSuggest(G.s, HUMAN); if (err) { flash(errText(err)); return; }
  var here = E.placeAt(G.s.pos[HUMAN]);
  openModal('<h3>🗣️ ' + L("Make a suggestion", "Đưa ra giả thuyết") + "</h3><p>" + L("Name who took the jewel, with which trick, and where. Rivals, in turn order, must secretly show you one of the cards if they have it.", "Hãy nêu ai lấy viên ngọc, bằng mánh gì, và ở đâu. Các đối thủ, theo thứ tự lượt, phải bí mật cho bạn xem một lá nếu họ có.") + "</p>" +
    "<h4>" + L("Who?", "Ai?") + "</h4>" + pickGrid("s", 0, 6) + "<h4>" + L("Which trick?", "Mánh gì?") + "</h4>" + pickGrid("t", 6, 12) +
    "<h4>" + L("Where?", "Ở đâu?") + (here >= 0 ? ' <small class="cl-mh">' + L("(your room is picked for you; you can change it)", "(phòng bạn đang đứng đã được chọn sẵn; bạn có thể đổi)") + "</small>" : "") + "</h4>" + pickGrid("p", 12, 20, here) +
    '<p class="cl-mnote">✔ ' + L("you know who holds it", "bạn biết ai giữ") + " · ⭐ " + L("in the case file", "trong hồ sơ vụ án") + '</p>' +
    '<div class="cl-mbar"><button type="button" class="cl-b ghost" data-m="close">' + L("Cancel", "Hủy") + '</button><button type="button" class="cl-b go" data-m="suggest">🗣️ ' + L("Suggest", "Đưa giả thuyết") + "</button></div>");
}
function openAccuse() {
  var e = E.act(G.s, HUMAN, "accuse", { s: 0, t: 6, p: 12 }, true); if (e) { flash(errText(e)); return; }
  openModal('<h3>📣 ' + L("Make an accusation", "Buộc tội") + "</h3><p>" + L("Name the Suspect, the Trick and the Place. If all three are right, you win! If not, you can't suggest or accuse again (you keep playing the card game).", "Hãy gọi tên Nghi phạm, Mánh khóe và Địa điểm. Đúng cả ba là bạn thắng! Sai thì bạn không được đưa giả thuyết hay buộc tội nữa (vẫn chơi bài tiếp).") + "</p>" +
    "<h4>" + L("Who?", "Ai?") + "</h4>" + pickGrid("s", 0, 6) + "<h4>" + L("Which trick?", "Mánh gì?") + "</h4>" + pickGrid("t", 6, 12) + "<h4>" + L("Where?", "Ở đâu?") + "</h4>" + pickGrid("p", 12, 20) +
    '<div class="cl-mbar"><button type="button" class="cl-b ghost" data-m="close">' + L("Cancel", "Hủy") + '</button><button type="button" class="cl-b warn" data-m="accuse">📣 ' + L("Accuse!", "Buộc tội!") + "</button></div>");
}
var showResolve = null;
function askShow(sg) {
  return new Promise(function (res) {
    showResolve = res;
    openModal('<h3>🤫 ' + L("Show a card", "Cho xem một lá") + "</h3><p>" + esc(seatName(sg.pi)) + L(" suggested ", " đưa giả thuyết ") + sg.cards.map(function (c) { return "<b>" + esc(cname(c)) + "</b>"; }).join(" · ") +
      ". " + L("You hold more than one of them. Which one will you show? (Only they will see it.)", "Bạn giữ nhiều hơn một lá trong số đó. Bạn sẽ cho xem lá nào? (Chỉ họ thấy.)") + '</p><div class="cl-reveal pick">' +
      sg.matches.map(function (c) { return clueCard(c, { tag: "button", attrs: ' data-m="show" data-c="' + c + '"' }); }).join("") + "</div>");
  });
}
$("clModal").addEventListener("click", function (e) {
  var nb = e.target.closest("[data-note]");
  if (nb) { if (!nb.disabled) { toggleNote(nb.getAttribute("data-note")); renderSheet(); } return; }
  var b = e.target.closest("[data-m]");
  if (e.target === $("clModal") && !showResolve) { closeModal(); return; }
  if (!b) { var o = e.target.closest(".cl-opt"); if (o) { o.parentNode.classList.remove("need"); o.parentNode.querySelectorAll(".cl-opt").forEach(function (x) { x.classList.toggle("on", x === o); }); } return; }
  var m = b.getAttribute("data-m"), box = $("clModal");
  function val(n) { var r = box.querySelector('input[name="' + n + '"]:checked'); return r ? +r.value : -1; }
  if (m === "close") closeModal();
  else if (m === "show") { var r = showResolve; showResolve = null; closeModal(); if (r) r(+b.getAttribute("data-c")); }
  else if (m === "suggest") {
    var s = val("s"), t = val("t"), pl = val("p"); if (s < 0 || t < 0 || pl < 0) { modalErr(); return; }
    closeModal();
    var sg = E.startSuggest(G.s, HUMAN, s, t, pl);
    if (sg.err) { flash(errText(sg.err)); return; }
    if (sg.j >= 0) { var card = E.botShow(G.s, sg.j, sg); E.finishSuggest(G.s, sg, card); reveal(sg.j, card); }
    else flash(L("Nobody could disprove it! The cards you don't hold may be in the case file…", "Không ai bác bỏ được! Những lá bạn không giữ có thể nằm trong hồ sơ vụ án…"), true);
    render();
  } else if (m === "accuse") {
    var a = { s: val("s"), t: val("t"), p: val("p") }; if (a.s < 0 || a.t < 0 || a.p < 0) { modalErr(); return; }
    closeModal(); var g0 = G;
    doAct("accuse", a).then(function () { if (G === g0 && G.s.acc && G.s.acc.pi === HUMAN && !G.s.over) openModal('<h3>❌ ' + L("Not quite!", "Chưa đúng!") + "</h3><p>" + L("At least one of those is wrong. You can't suggest or accuse any more, but you can still win by solving your own case in the card game.", "Ít nhất một lá sai. Bạn không được đưa giả thuyết hay buộc tội nữa, nhưng vẫn có thể thắng bằng cách phá vụ án của mình trong phần chơi bài.") + '</p><div class="cl-mbar"><button type="button" class="cl-b go" data-m="close">OK</button></div>'); });
  }
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !$("clModal").hidden && !showResolve) closeModal(); });
function reveal(j, card) {
  openModal('<h3>🤫 ' + esc(seatName(j)) + L(" shows you…", " cho bạn xem…") + '</h3><div class="cl-reveal">' + clueCard(card) + "</div><p>" +
    L("So it is <b>not</b> in the case file. Your notebook is updated.", "Vậy lá này <b>không</b> nằm trong hồ sơ vụ án. Sổ tay đã được cập nhật.") + '</p><div class="cl-mbar"><button type="button" class="cl-b go" data-m="close">OK</button></div>');
  SY.reveal($("clModal").querySelector(".cl-reveal .clc"));
}
function catName(id) { return [L("Suspect", "Nghi phạm"), L("Trick", "Mánh khóe"), L("Place", "Địa điểm")][E.cat(id)]; }

/* ---------- drawing ---------- */
function picOf(c, deckKey) { var f = DECKS[deckKey].cards.find(function (x) { return x.k === c.k; }); return f && f.im; }
function cardText(c, P) {
  return L("Level ", "Cấp ") + c.lv + " · " + (c.t === "e" ? L("Event: ", "Sự kiện: ") + (c.ef === "draw" ? L("draw 2 cards", "rút 2 lá") : L("remove a rival's strongest character with AP 6000 or less", "loại nhân vật đối thủ mạnh nhất có AP từ 6000 trở xuống")) : "AP " + (c.ap + (P && c.st ? P.buff || 0 : 0)) + " · LP " + c.lp) +
    (c.sw ? " · ⚡ " + L("Swift", "Nhanh nhẹn") : "") + (c.as ? " · 💥 " + L("Assault", "Đột kích") : "") + (c.ci ? " · ✂️ Cut-in +" + c.ci : "");
}
function tagOf(c) { return (c.st !== "active" ? "💤" : c.fr ? "✨" : "") + (c.sw ? "⚡" : "") + (c.as ? "💥" : ""); }
function btn(label, data, err, cls) {
  /* an unavailable button stays tappable and says why (phones have no hover tooltips) */
  return '<button type="button" class="btn ' + (cls || "ghost") + (err ? " off" : "") + '" data-a="' + data + '"' + (err ? ' aria-disabled="true" title="' + esc(errText(err)) + '"' : "") + ">" + label + "</button>";
}
function myTurn() { return G && !G.s.over && !G.busy && G.s.turn === HUMAN; }
function dry(name, a) { return myTurn() ? E.act(G.s, HUMAN, name, a, true) : "notturn"; }
function statLine(pi) {
  var P = G.s.P[pi], pt = P.pt === "active" ? "🤝" : P.pt === "file" ? "📁" : "😴";
  return '<span title="' + L("evidence / needed", "chứng cứ / cần") + '">🔎 <b>' + P.ev.length + "/" + P.lv + "</b></span>" +
    '<span title="' + (P.ph === "case" ? L("case phase", "giai đoạn vụ án") : L("solution phase: Case Solved allowed", "giai đoạn giải đáp: được Phá án")) + '">' + (P.ph === "case" ? "🔒" : "🔓") + "</span>" +
    '<span title="' + L("partner", "cộng sự") + '">' + pt + "</span>" +
    '<span title="FILE">📂 ' + E.fileCount(P) + "</span>" + '<span title="' + L("hand", "bài trên tay") + '">✋ ' + P.hand.length + "</span>" +
    '<span title="' + L("deck", "bộ bài") + '">🂠 ' + P.deck.length + "</span>" + '<span title="' + L("clue cards", "lá manh mối") + '">🗂️ ' + P.clues.length + "</span>" +
    (P.buff ? '<span title="' + L("Agasa's gadgets", "Bảo bối Agasa") + '">🔧+1k</span>' : "") +
    (P.accused ? '<span class="cl-flag" title="' + L("wrong accusation", "đã buộc tội sai") + '">❌</span>' : "") + (P.out ? '<span class="cl-flag">📭 ' + L("out", "đã rời") + "</span>" : "");
}
/* face, name and evidence of one player */
function seatHead(pi) {
  var P = G.s.P[pi], on = G.s.turn === pi && !G.s.over, c = ui.attackFrom, hit = pi !== HUMAN && c !== null && !P.out && !dry("attack", { c: c, o: pi, t: "case" });
  return '<div class="cl-shead">' + face(P.key, "big", SEAT_COL[pi], pLabel(pi)) + "<div><b>" + esc(pi === HUMAN ? pLabel(pi) : seatName(pi)) + '</b><span class="cl-dk"> · ' + esc(deckName(P.key)) + "</span>" +
    (on && pi !== HUMAN ? ' <span class="cl-now">…</span>' : "") + "</div></div>" +
    '<div class="cl-evi' + (hit ? " pickable" : "") + '"' + (hit ? ' data-a="atk:' + pi + ':case" role="button" tabindex="0"' : "") + '><b class="big" data-n="' + pi + '" data-c="' + P.ev.length + '">' + P.ev.length + " / " + P.lv + "</b>" + K.crow(P.ev.length, P.lv) + "</div>" +
    '<div class="cl-stats" data-zone="deck' + pi + '">' + statLine(pi) + "</div>";
}
function renderRival(pi) {
  var P = G.s.P[pi], box = $(["", "clW", "clN", "clE"][pi]), c0 = ui.attackFrom;
  box.style.setProperty("--sc", SEAT_COL[pi]); box.style.setProperty("--side-c", SEAT_COL[pi]);
  box.classList.toggle("on", G.s.turn === pi && !G.s.over);
  box.innerHTML = '<div class="cl-who" data-zone="hand' + pi + '">' + seatHead(pi) + "</div>" + '<div class="cl-rs5">' + P.scene.map(function (c, j) {
    var pick = c0 !== null && !dry("attack", { c: c0, o: pi, t: j });
    return K.card({ u: c.u, z: "s" + pi, from: "hand" + pi, a: pick ? "atk:" + pi + ":" + j : "look:" + pi + ":" + j, pick: pick, title: c.n + " · " + cardText(c, P), name: c.n, im: picOf(c, P.key), ap: c.ap + (P.buff || 0), lp: c.lp, sleep: c.st !== "active", fresh: c.fr });
  }).join("") + "</div>";
}
function renderBoard() {
  var st = G.s, here = st.pos[HUMAN], can = myTurn() && !st.P[HUMAN].moved, h = "";
  for (var cell = 0; cell < 9; cell++) {
    var hq = cell === E.HQ, R = hq ? null : E.ROOMS[E.GRID[cell]], go = can && E.adj(here).indexOf(cell) > -1;
    var pawns = "";
    for (var pi = 0; pi < 4; pi++) if (st.pos[pi] === cell) pawns += '<span class="cl-pw" data-u="w' + pi + '" data-z="b">' + face(st.P[pi].key, "sm" + (st.turn === pi ? " turn" : ""), SEAT_COL[pi], pLabel(pi)) + "</span>";
    var mark = hq ? "" : noteMark(E.placeAt(cell));
    h += '<div class="cl-room' + (hq ? " hq" : " r-" + CLUE_ART[6 + E.GRID[cell]]) + (go ? " go" : "") + (cell === here ? " here" : "") + '" data-room="' + cell + '" title="' + esc(hq ? L("Accuse here", "Buộc tội ở đây") : R.d[li()]) + '"' + (go ? ' role="button" tabindex="0" data-move="' + cell + '" aria-label="' + esc(L("Move to ", "Đi tới ") + (hq ? L("Police HQ", "Sở cảnh sát") : R.n[li()])) + '"' : "") + ">" +
      '<div class="cl-rt"><span class="cl-re">' + (hq ? "🚓" : R.e) + "</span><b>" + (hq ? L("Police HQ", "Sở cảnh sát") : esc(R.n[li()])) + "</b>" + mark + "</div>" +
      '<p class="cl-rs">' + (hq ? L("📣 accuse", "📣 buộc tội") : esc(R.s[li()])) + "</p>" +
      (hq ? '<div class="cl-env" title="' + esc(L("Case file: 1 suspect, 1 trick, 1 place", "Hồ sơ vụ án: 1 nghi phạm, 1 mánh, 1 địa điểm")) + '">✉️ ❓❓❓</div>' : "") +
      '<div class="cl-pawns">' + pawns + "</div></div>";
  }
  K.put($("clBoard"), h); /* only what has changed: the pictures of the rooms stay */
}
function cluesHtml() {
  return '<p>' + L("You hold these, so they are not in the case file.", "Bạn giữ các lá này, nên chúng không nằm trong hồ sơ vụ án.") + '</p><div class="cl-reveal">' + G.s.P[HUMAN].clues.map(function (c) {
    return clueCard(c);
  }).join("") + "</div>";
}
/* your seat, your Scene and your hand */
function renderMe() {
  var st = G.s, P = st.P[HUMAN], mine = myTurn(), n = P.hand.length, sw = mine && ui.switchFor !== null;
  var h = '<div class="cl-seat cl-me' + (st.turn === HUMAN && !st.over ? " on" : "") + '" style="--sc:' + SEAT_COL[HUMAN] + ';--side-c:' + SEAT_COL[HUMAN] + '">' + seatHead(HUMAN) +
    '<button type="button" class="cl-mine" data-a="clues" title="' + L("Your clue cards", "Lá manh mối của bạn") + '">' + P.clues.map(function (c) { return clueCard(c, { mini: true }); }).join("") + "</button></div>";
  h += K.scene(P.scene.map(function (c, i) {
    var can = mine && (!dry("deduce", { c: i }) || !dry("attack", { c: i }));
    return K.card({ u: c.u, z: "s" + HUMAN, a: sw ? "sw:" + i : "look:0:" + i, pick: sw, sel: ui.sel === "s" + i || ui.attackFrom === i, ready: can && ui.attackFrom === null, title: c.n + " · " + cardText(c, P), name: c.n, im: picOf(c, P.key), ap: c.ap + (P.buff || 0), lp: c.lp, sleep: c.st !== "active", fresh: c.fr, big: true, tag: tagOf(c) });
  }));
  h += K.hand(P.hand.map(function (c, i) {
    var e = playErr(i);
    return K.handCard({ u: c.u, z: "h", from: "deck" + HUMAN, a: "hand:" + i, title: c.n + " · " + cardText(c), name: c.n, im: picOf(c, P.key), ap: c.ap, lp: c.lp, lv: c.lv, ev: c.t === "e" ? (c.ef === "draw" ? L("Draw 2", "Rút 2") : L("Remove ≤6000", "Loại ≤6000")) : "", i: i, n: n, ok: !e, no: mine && !!e, sel: ui.sel === "h" + i || ui.switchFor === i });
  }));
  $("clS").innerHTML = h;
  $("clS").classList.toggle("turn", st.turn === HUMAN && !st.over);
}
function playErr(i) { var P = G.s.P[HUMAN], c = P.hand[i]; return dry("play", c && c.t === "c" && P.scene.length >= 5 ? { h: i, sw: 0 } : { h: i }); }
/* the panel: an open question or the card you picked, otherwise your notebook; the turn buttons below */
function renderActs() {
  var st = G.s, P = st.P[HUMAN], mine = myTurn(), cancel = btn(L("Cancel", "Hủy"), "cancel"), h = "";
  function ask(t, x, p) { return '<div class="prompt tb-ask"><b>' + t + "</b>" + (p ? "<p>" + p + "</p>" : "") + '<div class="pbtns">' + x + "</div></div>"; }
  if (mine && ui.attackFrom !== null) {
    var x = "";
    [1, 2, 3].forEach(function (o) {
      if (!dry("attack", { c: ui.attackFrom, o: o, t: "case" })) x += btn(seatName(o) + ": " + L("1 evidence", "1 chứng cứ"), "atk:" + o + ":case");
      st.P[o].scene.forEach(function (c, j) { if (!dry("attack", { c: ui.attackFrom, o: o, t: j })) x += btn(seatName(o) + ": " + esc(c.n) + " (AP " + (c.ap + (st.P[o].buff || 0)) + ")", "atk:" + o + ":" + j); });
    });
    h = ask(esc(P.scene[ui.attackFrom].n) + L(": go after what?", ": nhắm vào gì?"), cancel + x);
  } else if (mine && ui.switchFor !== null) h = ask(L("Your Scene is full: who leaves?", "Hiện trường đã đầy: ai rời đi?"), P.scene.map(function (c, i) { return btn(esc(c.n) + " (AP " + c.ap + ")", "sw:" + i); }).join("") + cancel);
  else if (ui.sel) {
    var z = ui.sel.charAt(0), a = ui.sel.slice(1).split(":"), Q = z === "o" ? st.P[+a[0]] : P, i = +a[a.length - 1], c = z === "h" ? P.hand[i] : Q.scene[i], y = "";
    if (!c) ui.sel = null;
    else {
      if (mine && z === "h") { var e = playErr(i); y = e ? '<p class="why">' + esc(errText(e)) + "</p>" : btn(L("Play this card", "Đánh lá này"), "play:" + i, "", "gold"); }
      if (mine && z === "s") y = btn(L("Deduce", "Suy luận") + " +" + Math.max(0, c.lp), "ded:" + i, dry("deduce", { c: i })) + btn(L("Attack", "Tấn công"), "atkfrom:" + i, dry("attack", { c: i }));
      h = ask(esc(c.n), y + btn(L("Close", "Đóng"), "cancel"), cardText(c, Q));
    }
  }
  var top = $("clActs").scrollTop, was = $("clActs").querySelector(".tb-ask");
  $("clActs").innerHTML = h || '<div class="cl-pnotes">' + notesHtml() + "</div>";
  $("clActs").scrollTop = !h && !was ? top : 0;
  $("clPanel").classList.toggle("asks", !!h);
  var sg = mine ? E.canSuggest(st, HUMAN) : "notturn", so = dry("solve", {}), ac = dry("accuse", { s: 0, t: 6, p: 12 });
  $("clBtns").innerHTML = st.over ? btn(L("Play again", "Chơi lại"), "again", "", "gold") :
    btn(L("Partner", "Cộng sự") + " +" + P.plp, "ded:pt", dry("deduce", { c: "pt" })) + btn(L("Assist", "Hỗ trợ"), "assist", dry("assist", {})) + btn(L("Case Solved", "Phá án"), "solve", so, so ? "ghost" : "gold") +
    btn(L("Suggest", "Giả thuyết"), "suggest", sg, sg ? "ghost" : "gold") + btn(L("Accuse", "Buộc tội"), "accuse", ac) + btn(L("Log", "Nhật ký"), "sheet:log") + btn(L("Notebook", "Sổ tay"), "sheet:notes", "", "ghost cl-onlyphone") +
    btn(L("End turn", "Hết lượt"), "end", mine ? "" : "notturn", "gold");
}
function statusText() {
  var st = G.s, P = st.P[HUMAN];
  if (st.over) return "🏁 " + L("Game over.", "Ván đã kết thúc.");
  if (st.turn !== HUMAN) { var last = logRows().slice(-1)[0]; return last && last.pi === st.turn ? (LANG === "vi" ? last.vi : last.en) : "⏳ " + seatName(st.turn) + L(" is playing…", " đang chơi…"); }
  if (!P.moved) return "🚶 " + L("Your turn: move to a glowing room (or skip moving and play cards).", "Lượt bạn: đi tới một phòng đang sáng (hoặc ở yên và đánh bài).");
  if (P.leads > 0 && !E.canSuggest(st, HUMAN)) return "🗣️ " + L("You have a lead: press Suggest to question your rivals.", "Bạn có manh mối: bấm Đưa giả thuyết để hỏi các đối thủ.");
  if (st.pos[HUMAN] === E.HQ && !P.accused) return "📣 " + L("You're at the Police HQ: accuse when you're sure!", "Bạn đang ở Sở cảnh sát: buộc tội khi đã chắc chắn!");
  return "🃏 " + L("Play cards, deduce, take Actions, then End turn.", "Đánh bài, suy luận, Hành động, rồi Kết thúc lượt.");
}
function notesHtml() {
  var st = G.s, K = st.know[HUMAN], h = '<table class="cl-notes"><thead><tr><th>' + L("Clue", "Manh mối") + "</th>";
  for (var pi = 0; pi < 4; pi++) h += '<th>' + face(st.P[pi].key, "xs", SEAT_COL[pi], pLabel(pi)) + "<span class=\"cl-th\">" + esc(pi === HUMAN ? L("You", "Bạn") : seatName(pi)) + "</span></th>";
  h += "<th>✉️</th></tr></thead><tbody>";
  for (var c = 0; c < E.NC; c++) {
    if (c === 0 || c === 6 || c === 12) h += '<tr class="cl-nsec"><td colspan="6">' + [L("🕵️ Suspects", "🕵️ Nghi phạm"), L("🎩 Tricks", "🎩 Mánh khóe"), L("📍 Places", "📍 Địa điểm")][E.cat(c)] + "</td></tr>";
    var inFile = K[c][4] === 1, held = false;
    for (var q = 0; q < 4; q++) if (K[c][q] === 1) held = true;
    h += '<tr class="' + (inFile ? "file" : held ? "held" : "") + '"><td>' + esc(cname(c)) + "</td>";
    for (var j = 0; j < 4; j++) {
      var v = K[c][j], my = notes[c + ":" + j] || "";
      h += '<td><button type="button" class="cl-nc" data-note="' + c + ":" + j + '"' + (v ? " disabled" : "") + ">" + (v === 1 ? "✔" : v === -1 ? "✗" : my) + "</button></td>";
    }
    h += "<td>" + (inFile ? "⭐" : K[c][4] === -1 ? "✗" : "") + "</td></tr>";
  }
  return h + "</tbody></table>";
}
function renderNotes() { $("clNotes").innerHTML = notesHtml(); }
function logRows() { return G.s.log.filter(function (x) { return x.to < 0 || x.to === HUMAN; }); }
function logLi(x) { return '<li style="--tc:' + SEAT_COL[x.pi] + '"' + (x.to === HUMAN ? ' class="priv"' : "") + ">" + esc(LANG === "vi" ? x.vi : x.en) + "</li>"; }
function renderLog() {
  var box = $("clLog"), rows = logRows();
  box.innerHTML = rows.slice(-120).map(logLi).join("");
  if (rows.length !== G.seen) { box.scrollTop = box.scrollHeight; G.seen = rows.length; }
}
function render() {
  if (!G) return;
  K.mood(G, G.s.P.map(function (P, pi) { return { sol: P.ph === "solution", near: !G.s.over && P.lv - P.ev.length <= 1, mine: pi === HUMAN }; }));
  K.redraw($("clTable"), "table", function () { [1, 2, 3].forEach(renderRival); renderBoard(); renderMe(); });
  /* whoever has moved leaves footprints on the board */
  if (G.at && K.on()) G.s.pos.forEach(function (c, i) { if (G.at[i] !== c) SY.walk($("clBoard").querySelector('[data-room="' + G.at[i] + '"]'), $("clBoard").querySelector('[data-room="' + c + '"]')); });
  G.at = G.s.pos.slice();
  renderActs(); renderNotes(); renderLog(); renderSheet();
  $("clStatus").textContent = statusText();
  var t = G.s.turn; $("clTurn").innerHTML = face(G.s.P[t].key, "xs", SEAT_COL[t], pLabel(t)) + " " + esc(t === HUMAN ? L("Your turn", "Lượt của bạn") : seatName(t)) + " · " + L("Round ", "Vòng ") + G.s.round;
}
/* ---------- the notebook and log as windows ---------- */
var sheet = null;
function openSheet(kind) { sheet = kind; renderSheet(true); }
function renderSheet(first) {
  if (!sheet || !G) return;
  if (!first && $("clModal").hidden) { sheet = null; return; }
  var h = '<div class="cl-shtop"><h3>' + (sheet === "notes" ? "📓 " + L("Detective notebook", "Sổ tay thám tử") : "📜 " + L("Case log", "Nhật ký vụ án")) + '</h3><button type="button" class="cl-b ghost" data-m="close">✖</button></div>';
  if (sheet === "notes") h += '<p class="cl-mnote">✔ ' + L("holds it", "giữ lá này") + " · ✗ " + L("doesn't", "không giữ") + " · ⭐ " + L("in the case file", "trong hồ sơ vụ án") + " · " + L("tap a box for your own note", "chạm ô để tự ghi chú") + '</p><div class="cl-nwrap">' + notesHtml() + "</div>";
  else h += '<ol class="cl-log">' + logRows().slice(-60).reverse().map(logLi).join("") + "</ol>";
  var box = $("clModal").querySelector(".cl-mbox"), top = first ? 0 : box.scrollTop;
  box.innerHTML = h; $("clModal").hidden = false; $("clModal").classList.add("sheet"); box.scrollTop = top;
}
function finish() {
  G.busy = false; render();
  var o = G.s.over, cf = G.s.cf, box = $("clOver"), me = o.w === HUMAN;
  var why = o.why === "accuse" ? L("by cracking the mystery", "nhờ giải được bí ẩn") : o.why === "solved" ? L("by solving their own case in the card game", "nhờ phá vụ án của mình trong phần chơi bài") : L("as the last detective with cards left", "vì là thám tử cuối cùng còn bài");
  box.querySelector("h3").textContent = me ? L("🏆 You win!", "🏆 Bạn thắng!") : "🕵️ " + seatName(o.w) + L(" wins", " thắng");
  box.querySelector("p").innerHTML = esc((me ? L("You won ", "Bạn thắng ") : seatName(o.w) + L(" won ", " thắng ")) + why + ".") + "<br>" + L("The case file held:", "Hồ sơ vụ án gồm:") +
    '<span class="cl-reveal">' + cf.map(function (c) { return clueCard(c); }).join("") + "</span>";
  box.hidden = false; $("clFlash").hidden = true;
  if (K.on()) { FX.sound(me ? "win" : "lose"); SY.stamp(box.querySelector(".cl-overbox"), me ? L("Case closed", "Đã phá án") : L("Too late", "Quá muộn"), me ? "good" : "sad"); }
}
var flashT = null;
function flash(msg, good) { var f = $("clFlash"); f.textContent = msg; f.className = "cl-flash" + (good ? " ok" : ""); f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, 3200); }

/* ---------- events ---------- */
function playHand(i) {
  var P = G.s.P[HUMAN], c = P.hand[i], e = playErr(i); if (e) { flash(errText(e)); return; }
  if (c.t === "c" && P.scene.length >= 5) { ui = noUi(); ui.switchFor = i; render(); }
  else doAct("play", { h: i });
}
function onTableClick(e) {
  var mv = e.target.closest("[data-move]");
  if (mv) { doAct("move", { cell: +mv.getAttribute("data-move") }); return; }
  var b = e.target.closest("[data-a]");
  if (!b) {
    /* tapping a room you can't walk to tells you what it does */
    var rm = e.target.closest("[data-room]");
    if (rm && G) { var cell = +rm.getAttribute("data-room"), R0 = cell === E.HQ ? null : E.ROOMS[E.GRID[cell]];
      flash(R0 ? R0.e + " " + R0.n[li()] + ": " + R0.d[li()] : "🚓 " + L("Police HQ: the only place to accuse. It is not part of the mystery.", "Sở cảnh sát: nơi duy nhất được buộc tội. Không nằm trong bí ẩn."), true); }
    return;
  }
  if (b.getAttribute("aria-disabled") === "true") { if (b.title && !(G && G.busy)) flash(b.title); return; }
  if (!G) return;
  var a = b.getAttribute("data-a").split(":"), k = a[0];
  if (k === "cancel") { ui = noUi(); render(); }
  else if (k === "ded") doAct("deduce", { c: a[1] === "pt" ? "pt" : +a[1] });
  else if (k === "assist") doAct("assist", {});
  else if (k === "solve") doAct("solve", {});
  else if (k === "atkfrom") { ui = noUi(); ui.attackFrom = +a[1]; render(); }
  else if (k === "look") { var id = +a[1] === HUMAN ? "s" + a[2] : "o" + a[1] + ":" + a[2], was = ui.sel; ui = noUi(); ui.sel = was === id ? null : id; render(); }
  /* a touch reads the card first; a mouse click plays it (its tooltip has the details) */
  else if (k === "hand") { if (e.pointerType === "touch" || playErr(+a[1])) { var w = ui.sel; ui = noUi(); ui.sel = w === "h" + a[1] ? null : "h" + a[1]; render(); } else playHand(+a[1]); }
  else if (k === "clues") K.sheet('<b class="ar-h">' + L("Your clue cards", "Lá manh mối của bạn") + "</b>" + cluesHtml());
  else if (k === "again") startPlay();
  else if (k === "sheet") openSheet(a[1]);
  else if (k === "atk") doAct("attack", { c: ui.attackFrom, o: +a[1], t: a[2] === "case" ? "case" : +a[2] });
  else if (k === "play") playHand(+a[1]);
  else if (k === "sw") doAct("play", { h: ui.switchFor, sw: +a[1] });
  else if (k === "suggest") openSuggest();
  else if (k === "accuse") openAccuse();
  else if (k === "end") doEnd();
}
$("clTable").addEventListener("click", onTableClick);
$("clTable").addEventListener("keydown", function (e) {
  var mv = e.target.closest && e.target.closest("[data-move]");
  if (mv && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); doAct("move", { cell: +mv.getAttribute("data-move") }); }
  else if ((e.key === "Enter" || e.key === " ") && e.target.matches(".cl-evi[data-a]")) { e.preventDefault(); e.target.click(); }
});
K.drag($("clTable"), function (el) {
  if (!myTurn()) return null;
  var u = +el.dataset.u, st = G.s, P = st.P[HUMAN], T = $("clTable");
  if (el.classList.contains("pc")) {
    var h = P.hand.findIndex(function (c) { return c.u === u; });
    return { hand: true, ok: !playErr(h), zone: T.querySelector(".mat-me .c-scene"), drop: function () { playHand(h); } };
  }
  var i = P.scene.findIndex(function (c) { return c.u === u; }), t = [];
  function go(o, x) { return function () { ui = noUi(); doAct("attack", { c: i, o: o, t: x }); }; }
  [1, 2, 3].forEach(function (o) {
    if (!dry("attack", { c: i, o: o, t: "case" })) t.push({ el: T.querySelector('[data-n="' + o + '"]').parentNode, run: go(o, "case") });
    st.P[o].scene.forEach(function (c, j) { if (!dry("attack", { c: i, o: o, t: j })) t.push({ el: T.querySelector('[data-u="' + c.u + '"]'), run: go(o, j) }); });
  });
  if (!dry("deduce", { c: i })) t.push({ el: T.querySelector(".cl-me"), run: function () { ui = noUi(); doAct("deduce", { c: i }); } });
  return { targets: t };
});
function toggleNote(k) { var cyc = ["", "?", "✗", "✔"], cur = cyc.indexOf(notes[k] || ""); notes[k] = cyc[(cur + 1) % cyc.length]; renderNotes(); if (G) renderActs(); }
["clNotes", "clActs"].forEach(function (id) {
  $(id).addEventListener("click", function (e) {
    var b = e.target.closest("[data-note]"); if (!b || b.disabled) return;
    toggleNote(b.getAttribute("data-note"));
  });
});
function startPlay() { G = null; newGame(); }
$("clResume").addEventListener("click", function () { openTable(); render(); });
$("clLook").addEventListener("click", function () { $("clOver").hidden = true; });
$("clPlay").addEventListener("click", startPlay);
/* the start menu, laid out like the Play page's; the game begins only when you press Play */
var DECK_COLOR = { conan: ["Blue deck", "Bộ bài xanh dương"], org: ["Black deck", "Bộ bài đen"], heiji: ["Green deck", "Bộ bài xanh lá"],
  kid: ["White deck", "Bộ bài trắng"], akai: ["Red deck", "Bộ bài đỏ"], amuro: ["Yellow deck", "Bộ bài vàng"] };
function renderPicks() {
  var k = $("clDeck").value, nm = E.SUS[k].n[li()];
  SY.hero($("clHero"), "town", L("Beika Town · four detectives, one thief", "Phố Beika · bốn thám tử, một tên trộm"), L("The Crystal Moon is gone!", "Viên Trăng Pha Lê đã biến mất!"));
  $("clPicks").innerHTML = K.tiles(Object.keys(DECKS).map(function (q) { return { k: q, name: E.SUS[q].n[li()], color: DECKS[q].color }; }), k);
  $("clAbout").className = "pm-about dk-" + DECKS[k].color;
  $("clAbout").innerHTML = "<p><b>" + esc(nm) + "</b> · " + esc(L(DECK_COLOR[k][0], DECK_COLOR[k][1])) + "</p><p>" + L("You play this character's deck, and they are also one of the suspects. The three bots take three of the others.", "Bạn chơi bộ bài của nhân vật này, và họ cũng là một nghi phạm. Ba bot lấy ba nhân vật khác.") + "</p>";
  $("clPlay").textContent = L("Play ", "Chơi ") + nm;
}
$("clPicks").addEventListener("click", function (e) {
  var b = e.target.closest("[data-pick]"); if (!b) return;
  $("clDeck").value = b.getAttribute("data-pick"); renderPicks(); $("clPicks").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
});
$("clDeck").addEventListener("change", renderPicks);
$("clAgain").addEventListener("click", function () { G = null; newGame(); });
document.addEventListener("conan-lang", function (e) { if (e.detail && e.detail.lang) LANG = e.detail.lang; fillSelects(); renderPicks(); if (G) render(); });
fillSelects();
renderPicks();
/* for checking from the browser console: CL.game() is the live game */
window.CL = { E: E, game: function () { return G; }, card: clueCard };
})();
