/* Detectives Club: Battle Royale. Three detectives against one super boss or a team of criminals (five against five on the
   Ultimate level); the last side standing wins.
   Two ideas behind it: a club where every detective has a reasoning method of their own (the Japan Detectives Club of Ryūsui Seiryōin's
   novels), and Case cards with three parts: something now, "To solve", and a stronger "Solved" part (Magic: The Gathering).
   The engine (top) has no DOM code, so tests can load it in Node. The page UI (bottom) draws the table. */
(function () {
"use strict";

/* ============================== ENGINE ============================== */
var E = (function () {
  /* ---- the scenes: every round is fought in one of them. Most methods only work in some, and each scene changes the rules
     for both teams in a different way. d: for the detectives, v: for the villains ---- */
  var SCENES = {
    night: { e: "🌙", n: ["Moonlit night", "Đêm trăng"], d: ["Protect blocks 1 more.", "Bảo vệ chặn thêm 1."], v: ["They hit 1 harder.", "Đánh mạnh hơn 1."] },
    locked: { e: "🚪", n: ["Locked room", "Phòng kín"], d: ["Investigate finds 1 more evidence.", "Điều tra tìm thêm 1 chứng cứ."], v: ["Their alibis are 1 stronger.", "Chứng cứ ngoại phạm mạnh hơn 1."] },
    crowd: { e: "👥", n: ["Crowded street", "Phố đông"], d: ["A Deduction costs 1 less.", "Suy luận chung tốn ít hơn 1."], v: ["They hit 1 weaker but steal 1 more.", "Đánh yếu hơn 1 nhưng trộm thêm 1."] },
    storm: { e: "⛈️", n: ["Thunderstorm", "Giông bão"], d: ["Protect blocks only 1.", "Bảo vệ chỉ chặn 1."], v: ["Their aimed shots 💥 miss.", "Phát bắn đã ngắm 💥 bị trượt."] },
    masks: { e: "🎭", n: ["Masquerade", "Vũ hội hóa trang"], d: ["Confronts go through any alibi.", "Đối đầu xuyên mọi chứng cứ ngoại phạm."], v: ["Their plans are hidden.", "Kế hoạch của chúng bị giấu."] },
    chase: { e: "🚗", n: ["Car chase", "Rượt đuổi"], d: ["Confront 1 harder.", "Đối đầu mạnh hơn 1."], v: ["A villain nobody hit heals 2.", "Kẻ nào không bị đánh trúng hồi 2 máu."] }
  };
  var SKEYS = Object.keys(SCENES);
  function low(st, n) { return alive(st).some(function (i) { return st.T[i].hp <= n; }); }

  /* ---- the detectives. hp: health, at: Confront, wit: evidence per Investigate, col: frame color, im: card picture.
     in: scenes where the method works, or when(st, i) for another circumstance; aim: what the method points at (foe, ally or nothing);
     solve(st, i): [now, needed] of the "To solve" line ---- */
  var DET = {
    conan: { n: ["Conan Edogawa", "Conan Edogawa"], im: "CT-D01/D01002", col: "blue", hp: 9, at: 2, wit: 3, in: ["locked", "crowd"], aim: "foe",
      m: ["Sleeping-dart deduction", "Suy luận kim gây mê"], c: ["In a Locked room or a Crowded street", "Trong Phòng kín hoặc Phố đông"], d: ["Stun a villain: it loses its next move.", "Làm choáng một kẻ xấu: nó mất nước đi kế tiếp."],
      s: ["The team holds 6 or more evidence.", "Đội có từ 6 chứng cứ."], w: ["Your Deductions cost 2 less.", "Suy luận chung tốn ít hơn 2."], solve: function (st) { return [st.ev, 6]; },
      go: function (st, i, t) { stunFoe(st, t); } },
    heiji: { n: ["Heiji Hattori", "Heiji Hattori"], im: "CT-D02/D02002", col: "green", hp: 11, at: 3, wit: 2, in: ["storm", "chase"], aim: "foe",
      m: ["Hot-blooded rush", "Xông pha nhiệt huyết"], c: ["In a Thunderstorm or a Car chase", "Trong Giông bão hoặc Rượt đuổi"], d: ["Hit a villain for 4.", "Đánh một kẻ xấu 4 sát thương."],
      s: ["Heiji has Confronted 3 times.", "Heiji đã Đối đầu 3 lần."], w: ["His Confronts also find 1 evidence.", "Mỗi lần Đối đầu của Heiji còn tìm được 1 chứng cứ."], solve: function (st, i) { return [st.T[i].fought, 3]; },
      go: function (st, i, t) { hitFoe(st, t, 4, i); } },
    hakuba: { n: ["Saguru Hakuba", "Saguru Hakuba"], im: "CT-D03/D03007", col: "white", hp: 9, at: 2, wit: 3, in: ["locked", "night"], aim: "",
      m: ["To the hundredth of a second", "Chính xác đến phần trăm giây"], c: ["In a Locked room or on a Moonlit night", "Trong Phòng kín hoặc Đêm trăng"], d: ["Find 3 evidence.", "Tìm 3 chứng cứ."],
      s: ["The team has been in 4 different scenes.", "Đội đã qua 4 hiện trường khác nhau."], w: ["Changing the scene is free.", "Đổi hiện trường không tốn chứng cứ."], solve: function (st) { return [Object.keys(st.seen).length, 4]; },
      go: function (st, i) { gain(st, 3); } },
    kogoro: { n: ["Kogoro Mouri", "Kogoro Mouri"], im: "CT-D01/D01005", col: "blue", hp: 13, at: 3, wit: 1, aim: "",
      when: function (st, i) { return st.T[i].stun > 0 || st.T[i].hp <= 7; },
      m: ["The Sleeping Kogoro", "Kogoro ngủ gật"], c: ["While he is stunned or has 7 or less health", "Khi bị choáng hoặc còn từ 7 máu trở xuống"], d: ["Find 3 evidence and wake up.", "Tìm 3 chứng cứ và tỉnh lại."],
      s: ["Kogoro has been hit 3 times.", "Kogoro đã trúng đòn 3 lần."], w: ["Every hit he takes is 1 weaker and finds 1 evidence.", "Mỗi đòn trúng Kogoro yếu hơn 1 và cho 1 chứng cứ."], solve: function (st, i) { return [st.T[i].hits, 3]; },
      go: function (st, i) { gain(st, 3); st.T[i].stun = 0; } },
    ran: { n: ["Ran Mouri", "Ran Mouri"], im: "CT-D01/D01006", col: "blue", hp: 12, at: 4, wit: 1, aim: "foe",
      when: function (st, i) { return st.T.some(function (d, k) { return k !== i && d.hurt === st.round - 1; }); },
      m: ["Karate of the heart", "Karate từ trái tim"], c: ["When a teammate was hurt last round", "Khi một đồng đội bị thương ở vòng trước"], d: ["Hit a villain for 3.", "Đánh một kẻ xấu 3 sát thương."],
      s: ["A teammate has 4 or less health.", "Một đồng đội còn từ 4 máu trở xuống."], w: ["Ran Confronts 2 harder.", "Ran Đối đầu mạnh hơn 2."], solve: function (st, i) { return [st.T.some(function (d, k) { return k !== i && d.hp <= 4; }) ? 1 : 0, 1]; },
      go: function (st, i, t) { hitFoe(st, t, 3, i); } },
    haibara: { n: ["Ai Haibara", "Ai Haibara"], im: "CT-D01/D01012", col: "blue", hp: 8, at: 1, wit: 3, aim: "ally",
      when: function (st) { return low(st, 6); },
      m: ["Prototype antidote", "Thuốc giải thử nghiệm"], c: ["When a detective has 6 or less health", "Khi một thám tử còn từ 6 máu trở xuống"], d: ["A detective heals 4.", "Một thám tử hồi 4 máu."],
      s: ["Haibara has healed 10 health.", "Haibara đã hồi được 10 máu."], w: ["Every detective heals 1 each round.", "Mỗi vòng mọi thám tử hồi 1 máu."], solve: function (st, i) { return [st.T[i].healed, 10]; },
      go: function (st, i, t) { st.T[i].healed += heal(st, t, 4); } },
    kid: { n: ["Kid the Phantom Thief", "Siêu đạo chích Kid"], im: "CT-D03/D03002", col: "white", hp: 8, at: 2, wit: 2, in: ["night", "masks"], aim: "",
      m: ["Smoke, mirrors and doves", "Khói, gương và bồ câu"], c: ["On a Moonlit night or at a Masquerade", "Trong Đêm trăng hoặc Vũ hội hóa trang"], d: ["This round villains hit 2 weaker.", "Vòng này kẻ xấu đánh yếu hơn 2."],
      s: ["Kid has used his method twice.", "Kid đã dùng ngón nghề 2 lần."], w: ["The first hit of each round misses.", "Đòn đầu tiên mỗi vòng bị trượt."], solve: function (st, i) { return [st.T[i].uses, 2]; },
      go: function (st) { st.smoke = 2; } },
    makoto: { n: ["Makoto Kyogoku", "Makoto Kyogoku"], im: "CT-D03/D03011", col: "white", hp: 13, at: 4, wit: 0, aim: "foe",
      when: function (st, i) { return st.T[i].hurt < st.round - 1; },
      m: ["Four hundred wins in a row", "Bốn trăm trận bất bại"], c: ["When he was not hurt last round", "Khi không bị thương ở vòng trước"], d: ["Hit a villain for 3.", "Đánh một kẻ xấu 3 sát thương."],
      s: ["Makoto has dealt 15 damage.", "Makoto đã gây 15 sát thương."], w: ["He takes 1 less from every hit and can't be stunned.", "Mỗi đòn trúng anh yếu hơn 1 và anh không bị choáng."], solve: function (st, i) { return [st.T[i].dealt, 15]; },
      go: function (st, i, t) { hitFoe(st, t, 3, i); } },
    akai: { n: ["Shuichi Akai", "Shuichi Akai"], im: "CT-D04/D04002", col: "red", hp: 9, at: 4, wit: 1, in: ["night", "chase"], aim: "foe",
      m: ["Silver bullet", "Viên đạn bạc"], c: ["On a Moonlit night or in a Car chase", "Trong Đêm trăng hoặc Rượt đuổi"], d: ["Hit a villain for 4, through any alibi.", "Đánh một kẻ xấu 4 sát thương, xuyên mọi chứng cứ ngoại phạm."],
      s: ["Akai has Investigated twice.", "Akai đã Điều tra 2 lần."], w: ["His Confronts go through any alibi.", "Đối đầu của Akai xuyên mọi chứng cứ ngoại phạm."], solve: function (st, i) { return [st.T[i].looked, 2]; },
      go: function (st, i, t) { hitFoe(st, t, 4, i, true); } },
    sera: { n: ["Masumi Sera", "Masumi Sera"], im: "CT-D04/D04005", col: "red", hp: 11, at: 3, wit: 2, in: ["crowd", "storm"], aim: "",
      m: ["Jeet Kune Do counter", "Phản đòn Triệt quyền đạo"], c: ["In a Crowded street or a Thunderstorm", "Trong Phố đông hoặc Giông bão"], d: ["This round, whoever hits a detective takes 3.", "Vòng này, kẻ nào đánh trúng thám tử sẽ chịu 3 sát thương."],
      s: ["Sera has Protected twice.", "Sera đã Bảo vệ 2 lần."], w: ["When Sera Protects, she also hits a villain for 2.", "Khi Bảo vệ, Sera còn đánh một kẻ xấu 2 sát thương."], solve: function (st, i) { return [st.T[i].shielded, 2]; },
      go: function (st, i) { st.counter = i; } },
    amuro: { n: ["Rei Furuya", "Rei Furuya"], im: "CT-D05/D05002", col: "yellow", hp: 10, at: 3, wit: 2, in: ["masks", "crowd"], aim: "foe",
      m: ["Triple face", "Ba khuôn mặt"], c: ["At a Masquerade or in a Crowded street", "Trong Vũ hội hóa trang hoặc Phố đông"], d: ["A villain's next attack this round hits itself instead.", "Đòn kế tiếp trong vòng này của một kẻ xấu quay lại đánh chính nó."],
      s: ["Investigate, Confront and Protect in one round.", "Trong một vòng có đủ Điều tra, Đối đầu và Bảo vệ."], w: ["Rei acts twice each round.", "Rei hành động hai lần mỗi vòng."], solve: function (st, i) { return [Math.max(st.T[i].trio, Object.keys(st.kinds).length), 3]; },
      go: function (st, i, t) { st.F[t].turned = 1; } },
    sato: { n: ["Miwako Sato", "Miwako Sato"], im: "CT-D05/D05012", col: "yellow", hp: 12, at: 3, wit: 2, aim: "", in: ["chase"],
      when: function (st) { return st.F.some(function (f) { return f.hp > 0 && f.stun; }); },
      m: ["All units, move in!", "Toàn đội, tiến vào!"], c: ["In a Car chase, or when a villain is stunned", "Trong Rượt đuổi, hoặc khi một kẻ xấu bị choáng"], d: ["Hit every villain for 2.", "Đánh mọi kẻ xấu 2 sát thương."],
      s: ["Villains lose 12 health in one round.", "Kẻ xấu mất 12 máu trong một vòng."], w: ["Every detective Confronts 1 harder.", "Mọi thám tử Đối đầu mạnh hơn 1."], solve: function (st, i) { return [Math.max(st.lost, st.T[i].best || 0), 12]; },
      go: function (st, i) { st.F.forEach(function (f, j) { if (f.hp > 0) hitFoe(st, j, 2, i); }); } }
  };

  /* ---- the villains: a crime card with the same three parts. bosses act twice a round. al: alibi, how much every hit is weakened ---- */
  var FOE = {
    rum: { n: ["Rum", "Rum"], im: "CT-D07/D07010", boss: 1, hp: 60, at: 4, al: 1, plan: { hit: 3, sweep: 2, steal: 4, charge: 1 },
      m: ["The impatient second", "Kẻ thứ hai nóng vội"], d: ["Steals evidence more than anyone.", "Đánh cắp chứng cứ nhiều hơn bất kỳ ai."],
      s: ["Rum has stolen 6 evidence.", "Rum đã đánh cắp 6 chứng cứ."], w: ["His alibi grows by 1.", "Chứng cứ ngoại phạm của hắn tăng 1."], solve: function (st, j) { return [st.F[j].stole, 6]; }, done: function (st, j) { st.F[j].al++; } },
    gin: { n: ["Gin", "Gin"], im: "CT-D07/D07004", boss: 1, hp: 63, at: 4, al: 0, plan: { hit: 5, sweep: 1, stun: 2, charge: 2 },
      m: ["No loose ends", "Không để lại dấu vết"], d: ["Always aims at the weakest detective.", "Luôn nhắm vào thám tử yếu nhất."],
      s: ["A detective is out.", "Một thám tử bị loại."], w: ["Gin hits 1 harder.", "Gin đánh mạnh hơn 1."], solve: function (st) { return [st.T.some(function (d) { return d.hp <= 0; }) ? 1 : 0, 1]; }, done: function (st, j) { st.F[j].at++; } },
    vermouth: { n: ["Vermouth", "Vermouth"], im: "CT-D07/D07008", boss: 1, hp: 53, at: 4, al: 0, plan: { hit: 3, sweep: 2, stun: 3, steal: 2 },
      m: ["A thousand faces", "Ngàn khuôn mặt"], d: ["Her plans are hidden until you hold 4 evidence.", "Kế hoạch bị giấu cho tới khi bạn có 4 chứng cứ."],
      s: ["She has stunned 3 detectives.", "Ả đã làm choáng 3 thám tử."], w: ["She heals 2 every round.", "Ả hồi 2 máu mỗi vòng."], solve: function (st, j) { return [st.F[j].stuns, 3]; }, done: function () {} },
    vodka: { n: ["Vodka", "Vodka"], im: "CT-D07/D07012", hp: 26, at: 3, al: 0, plan: { hit: 4, charge: 2, steal: 1 },
      m: ["Loyal bodyguard", "Vệ sĩ trung thành"], d: ["Hits on other villains are 1 weaker while he stands.", "Khi hắn còn đứng, đòn đánh vào kẻ xấu khác yếu hơn 1."],
      s: ["Another villain is out.", "Một kẻ xấu khác bị loại."], w: ["Vodka hits 2 harder.", "Vodka đánh mạnh hơn 2."], solve: function (st, j) { return [st.F.some(function (f, k) { return k !== j && f.hp <= 0; }) ? 1 : 0, 1]; }, done: function (st, j) { st.F[j].at += 2; } },
    chianti: { n: ["Chianti", "Chianti"], im: "CT-D07/D07020", hp: 19, at: 3, al: 0, plan: { hit: 5, sweep: 1 }, pierce: 1,
      m: ["Trigger-happy sniper", "Tay bắn tỉa ngứa ngáy"], d: ["Her shots can't be blocked by Protect.", "Bảo vệ không chặn được đạn của cô ta."],
      s: ["A whole round without being hit.", "Trọn một vòng không bị trúng đòn."], w: ["Chianti hits 2 harder.", "Chianti đánh mạnh hơn 2."], solve: function (st, j) { return [Math.max(0, st.F[j].calm + 1), 1]; }, done: function (st, j) { st.F[j].at += 2; } },
    korn: { n: ["Korn", "Korn"], im: "CT-D07/D07021", hp: 22, at: 3, al: 0, plan: { hit: 3, stun: 2, charge: 2 },
      m: ["Patient marksman", "Xạ thủ kiên nhẫn"], d: ["Always aims at the weakest detective.", "Luôn nhắm vào thám tử yếu nhất."],
      s: ["A detective has 4 or less health.", "Một thám tử còn từ 4 máu trở xuống."], w: ["His alibi grows by 1.", "Chứng cứ ngoại phạm của hắn tăng 1."], solve: function (st) { return [st.T.some(function (d) { return d.hp <= 4; }) ? 1 : 0, 1]; }, done: function (st, j) { st.F[j].al++; } }
  };
  var BOSSES = ["rum", "gin", "vermouth"], GANG = ["vodka", "chianti", "korn"];

  /* net: from this round on, everyone still in the battle loses health, one more each round · drag: how often in 100 rounds a super
     boss spends a move on choosing the next scene · deduce: evidence a Deduction costs, and its damage ·
     level: how much health the villains have */
  var RULES = { start: 2, deduce: 5, deduceDmg: 5, shift: 2, guard: 3, net: 8, drag: 25, level: { easy: 0.75, normal: 1, hard: 1.25, ultimate: 0.93 },
    /* ultimate: five against five. A super boss leads and acts twice; a second boss is the right hand, with less health and one move.
       aide: the right hand's share of health · lead: the leader's · sweep: how much weaker a hit on all five is ·
       story: health in the last chapter of the story, where Easy, Normal and Hard also apply */
    five: { lead: 0.75, aide: 0.4, sweep: 1, story: 0.7 } };

  /* ---- helpers ---- */
  function rnd(st, n) { st.seed = (st.seed * 48271) % 2147483647; return st.seed % n; }
  function say(st, en, vi, who) { st.log.push({ r: st.round, w: who || "", en: en, vi: vi }); }
  function fx(st, o) { st.fx.push(o); }
  function alive(st) { return st.T.map(function (d, i) { return i; }).filter(function (i) { return st.T[i].hp > 0; }); }
  function foes(st) { return st.F.map(function (f, j) { return j; }).filter(function (j) { return st.F[j].hp > 0; }); }
  function dn(st, i, v) { return DET[st.T[i].k].n[v]; }
  function fn(st, j, v) { return FOE[st.F[j].k].n[v]; }
  function solved(st, k) { return st.T.some(function (d) { return d.k === k && d.hp > 0 && d.solved; }); }
  function gain(st, n) { st.ev += n; fx(st, { t: "ev", n: n }); }
  function heal(st, i, n) { var d = st.T[i], h = Math.min(n, d.max - d.hp); if (d.hp <= 0) return 0; d.hp += h; if (h) fx(st, { t: "heal", i: i, n: h }); return h; }
  /* the next scene from a shuffled set of all six; never the one you are in, nor one already on offer */
  function bag(st) {
    for (;;) {
      for (var i = st.bag.length - 1; i >= 0; i--) if (st.bag[i] !== st.scene && st.opts.indexOf(st.bag[i]) < 0) return st.bag.splice(i, 1)[0];
      st.bag = SKEYS.slice(); for (i = st.bag.length - 1; i > 0; i--) { var j = rnd(st, i + 1), t = st.bag[i]; st.bag[i] = st.bag[j]; st.bag[j] = t; }
    }
  }
  /* opts: the two scenes you can move to; the first one comes by itself next round */
  function offer(st) { while (st.opts.length < 2) st.opts.push(bag(st)); }
  function stunFoe(st, j) { st.F[j].stun = 1; fx(st, { t: "stun", f: j }); say(st, fn(st, j, 0) + " is stunned.", fn(st, j, 1) + " bị choáng."); }

  /* how much an alibi weakens every hit here and now */
  function alibi(st, j) { return st.F[j].open ? 0 : st.F[j].al + (st.scene === "locked" ? 1 : 0); }
  function hitFoe(st, j, n, i, pierce) {
    var f = st.F[j]; if (f.hp <= 0) return 0;
    var d = n;
    if (!pierce && !f.open) { d -= alibi(st, j); if (st.F.some(function (g, k) { return k !== j && g.k === "vodka" && g.hp > 0; })) d--; }
    d = Math.max(0, Math.min(f.hp, d)); f.hp -= d; f.calm = d ? -2 : f.calm; st.lost += d;
    if (i !== undefined && st.T[i]) st.T[i].dealt += d;
    fx(st, { t: "hitf", f: j, n: d, i: i });
    say(st, fn(st, j, 0) + " takes " + d + ".", fn(st, j, 1) + " chịu " + d + ".");
    if (f.hp <= 0) { say(st, "🚨 " + fn(st, j, 0) + " is caught!", "🚨 " + fn(st, j, 1) + " bị bắt!"); fx(st, { t: "ko", f: j }); }
    end(st); return d;
  }
  /* a villain's hit in this scene, before anyone protects */
  function hits(st, n) { return Math.max(0, n + (st.scene === "night" ? 1 : 0) - (st.scene === "crowd" ? 1 : 0) - st.smoke); }
  /* the number of a plan in this scene: damage, or evidence stolen */
  function eff(st, p) { return p.t === "steal" ? p.n + (st.scene === "crowd" ? 1 : 0) : p.t === "blast" && st.scene === "storm" ? 0 : p.n ? hits(st, p.n) : 0; }
  function hitDet(st, i, n, j) {
    var d = st.T[i], f = st.F[j]; if (d.hp <= 0) return 0;
    if (!st.missed && solved(st, "kid")) { st.missed = 1; fx(st, { t: "miss", i: i }); say(st, "The first hit misses " + dn(st, i, 0) + ".", "Đòn đầu tiên trượt " + dn(st, i, 1) + "."); return 0; }
    var x = hits(st, n);
    if (!FOE[f.k].pierce) x -= d.guard;
    if (d.solved && (d.k === "makoto" || d.k === "kogoro")) x--;
    x = Math.max(0, Math.min(d.hp, x)); d.hp -= x; fx(st, { t: "hitd", i: i, n: x, f: j });
    say(st, fn(st, j, 0) + " hits " + dn(st, i, 0) + " for " + x + ".", fn(st, j, 1) + " đánh " + dn(st, i, 1) + " " + x + ".");
    d.hits++; if (x) d.hurt = st.round;
    if (d.solved && d.k === "kogoro") gain(st, 1);
    if (d.hp <= 0) { say(st, "💫 " + dn(st, i, 0) + " is out!", "💫 " + dn(st, i, 1) + " bị loại!"); fx(st, { t: "ko", i: i }); }
    if (st.counter >= 0 && st.T[st.counter].hp > 0) hitFoe(st, j, 3, st.counter);
    end(st); return x;
  }
  function end(st) {
    if (st.over) return;
    if (!foes(st).length) st.over = { win: true }; else if (!alive(st).length) st.over = { win: false };
  }

  /* ---- plans: what each villain will do after your turn ---- */
  function target(st, j) {
    var a = alive(st), k = st.F[j].k; if (!a.length) return -1;
    if (k === "gin" || k === "korn") return a.reduce(function (b, i) { return st.T[i].hp < st.T[b].hp ? i : b; }, a[0]);
    return a[rnd(st, a.length)];
  }
  /* the scene that suits the villains best: few of your methods work there, and it helps their side */
  function suits(st) {
    var plus = { night: 1.5, locked: 1, masks: 0.5, chase: 0.5, storm: 0, crowd: 0 };
    return SKEYS.filter(function (k) { return k !== st.scene; }).map(function (k) { return { k: k, v: plus[k] - 2 * alive(st).filter(function (i) { var I = DET[st.T[i].k].in; return I && I.indexOf(k) > -1; }).length }; }).sort(function (a, b) { return b.v - a.v; })[0].k;
  }
  function plan(st, j) {
    var f = st.F[j], K = FOE[f.k];
    if (f.boss && !f.charged && !f.plan.length && rnd(st, 100) < RULES.drag) return { t: "drag", k: suits(st), n: 1 };
    if (f.charged) { f.charged = 0; return { t: "blast", i: target(st, j), n: f.at * 2 }; }
    var bagp = []; Object.keys(K.plan).forEach(function (k) { for (var x = 0; x < K.plan[k]; x++) bagp.push(k); });
    var t = bagp[rnd(st, bagp.length)]; if (t === "steal" && st.ev < 1) t = "hit";
    return t === "hit" ? { t: t, i: target(st, j), n: f.at } : t === "stun" ? { t: t, i: target(st, j), n: Math.max(1, f.at - 2) } : t === "sweep" ? { t: t, n: Math.max(1, f.at - 1 - (st.five ? RULES.five.sweep : 0)) } : t === "steal" ? { t: t, n: 2 } : { t: "charge" };
  }
  function plans(st) { st.F.forEach(function (f, j) { f.plan = []; if (f.hp > 0) for (var x = 0; x < (f.boss ? 2 : 1); x++) f.plan.push(plan(st, j)); }); }
  function hidden(st, j) { return st.scene === "masks" || (st.F[j].k === "vermouth" && st.ev < 4); }

  /* the five villains of an ultimate battle: the leader first, then the right hand and the three criminals */
  function five(lead, aide) { return [{ k: lead, lead: 1 }, { k: aide, aide: 1 }].concat(GANG); }
  /* opt (story chapters): scene: where it starts, net: when the net closes, hp: health of all villains */
  function newGame(team, foesK, level, seed, opt) {
    opt = opt || {};
    var L = (RULES.level[level] || RULES.level.normal) * (team.length > 3 && level !== "ultimate" ? RULES.five.story : 1) * (opt.hp || 1);
    var st = { net: opt.net || RULES.net, seed: seed || 1 + Math.floor(Math.random() * 2147483000), level: level, round: 1, ev: RULES.start, bag: [], opts: [], forced: "", by: "", seen: {}, T: [], F: [], log: [], fx: [], over: null, lost: 0, smoke: 0, counter: -1, missed: 0, shifted: 0, kinds: {}, q: null, five: team.length > 3 ? 1 : 0 };
    team.forEach(function (k) { var d = DET[k]; st.T.push({ k: k, hp: d.hp, max: d.hp, at: d.at, wit: d.wit, left: 1, used: 0, stun: 0, guard: 0, solved: 0, hurt: -1, hits: 0, fought: 0, looked: 0, shielded: 0, healed: 0, dealt: 0, uses: 0, trio: 0 }); });
    foesK.forEach(function (x) { var k = x.k || x, f = FOE[k], V = RULES.five, hp = Math.round(f.hp * L * (x.aide ? V.aide : x.lead ? V.lead : 1)); st.F.push({ k: k, boss: f.boss && !x.aide ? 1 : 0, hp: hp, max: hp, at: f.at, al: f.al, open: 0, stun: 0, turned: 0, charged: 0, solved: 0, stole: 0, stuns: 0, calm: -1, plan: [] }); });
    if (opt.scene) { st.scene = opt.scene; st.bag = []; } else st.scene = bag(st); offer(st); st.seen[st.scene] = 1; plans(st);
    say(st, "Round 1: " + SCENES[st.scene].n[0] + ".", "Vòng 1: " + SCENES[st.scene].n[1] + ".");
    return st;
  }

  /* ---- your turn. can() returns "" or the reason why not; act() does it ---- */
  function circumstance(st, i) { var K = DET[st.T[i].k]; return !!((K.in && K.in.indexOf(st.scene) > -1) || (K.when && K.when(st, i))); }
  function cost(st) { return RULES.deduce - (solved(st, "conan") ? 2 : 0) - (st.scene === "crowd" ? 1 : 0); }
  function shiftCost(st) { return solved(st, "hakuba") ? 0 : RULES.shift; }
  function can(st, i, a, t) {
    if (st.over) return "over"; if (st.q) return "wait";
    if (a === "deduce") return st.ev < cost(st) ? "noev" : t !== undefined && !(st.F[t] && st.F[t].hp > 0) ? "target" : "";
    if (a === "shift") return st.shifted ? "shifted" : st.ev < shiftCost(st) ? "noev" : "";
    var d = st.T[i]; if (!d || d.hp <= 0) return "out";
    if (a === "method") {
      if (d.used) return "used"; if (d.stun && d.k !== "kogoro") return "stunned"; if (!circumstance(st, i)) return "circ";
      var aim = DET[d.k].aim; return t === undefined || !aim ? "" : aim === "foe" ? (st.F[t] && st.F[t].hp > 0 ? "" : "target") : st.T[t] && st.T[t].hp > 0 && st.T[t].hp < st.T[t].max ? "" : "target";
    }
    if (d.stun) return "stunned"; if (d.left < 1) return "acted";
    if (a === "look") return d.wit + (st.scene === "locked" ? 1 : 0) < 1 ? "nowit" : "";
    if (a === "fight") return t !== undefined && !(st.F[t] && st.F[t].hp > 0) ? "target" : "";
    if (a === "guard") return t !== undefined && !(st.T[t] && st.T[t].hp > 0) ? "target" : "";
    return "what";
  }
  function power(st, i) { var d = st.T[i]; return d.at + (st.scene === "chase" ? 1 : 0) + (solved(st, "sato") ? 1 : 0) + (d.k === "ran" && d.solved ? 2 : 0); }
  function guardOf(st) { return st.scene === "storm" ? 1 : RULES.guard + (st.scene === "night" ? 1 : 0); }
  function act(st, i, a, t) {
    var e = can(st, i, a, t); if (e) return e;
    if (a === "deduce") {
      st.ev -= cost(st); st.F[t].open = 1; fx(st, { t: "deduce", f: t });
      say(st, "🔎 The team lays out its Deduction: " + fn(st, t, 0) + "'s alibi breaks!", "🔎 Cả đội trình bày Suy luận chung: chứng cứ ngoại phạm của " + fn(st, t, 1) + " sụp đổ!"); hitFoe(st, t, RULES.deduceDmg); return "";
    }
    if (a === "shift") { st.ev -= shiftCost(st); st.shifted = 1; st.scene = st.opts.splice(t ? 1 : 0, 1)[0]; st.by = "";
      /* a boss that wanted to drag you here picks another place */
      st.F.forEach(function (f) { f.plan.forEach(function (p) { if (p.t === "drag" && p.k === st.scene) p.k = suits(st); }); });
      offer(st); st.seen[st.scene] = 1; fx(st, { t: "scene" }); say(st, "The scene changes: " + SCENES[st.scene].n[0] + ".", "Đổi hiện trường: " + SCENES[st.scene].n[1] + "."); return ""; }
    var d = st.T[i], K = DET[d.k];
    if (a === "method") { d.used = 1; d.uses++; fx(st, { t: "method", i: i }); say(st, "✨ " + K.n[0] + ": " + K.m[0] + "!", "✨ " + K.n[1] + ": " + K.m[1] + "!", d.k); K.go(st, i, t); return ""; }
    d.left--; st.kinds[a] = 1;
    if (a === "look") { d.looked++; var n = d.wit + (st.scene === "locked" ? 1 : 0); say(st, K.n[0] + " investigates: +" + n + " evidence.", K.n[1] + " điều tra: +" + n + " chứng cứ."); fx(st, { t: "look", i: i }); gain(st, n); }
    if (a === "fight") { d.fought++; fx(st, { t: "fight", i: i, f: t }); say(st, K.n[0] + " confronts " + fn(st, t, 0) + ".", K.n[1] + " đối đầu " + fn(st, t, 1) + "."); hitFoe(st, t, power(st, i), i, st.scene === "masks" || (d.k === "akai" && d.solved)); if (d.k === "heiji" && d.solved) gain(st, 1); }
    if (a === "guard") {
      d.shielded++; st.T[t].guard += guardOf(st); fx(st, { t: "guard", i: t, by: i });
      say(st, K.n[0] + " protects " + (t === i ? "themself" : dn(st, t, 0)) + ".", K.n[1] + " bảo vệ " + (t === i ? "chính mình" : dn(st, t, 1)) + ".");
      if (d.k === "sera" && d.solved && !st.over) { var a2 = foes(st); hitFoe(st, a2.reduce(function (b, j) { return st.F[j].hp < st.F[b].hp ? j : b; }, a2[0]), 2, i); }
    }
    return "";
  }

  /* ---- the end of your turn: Cases are checked, then every villain carries out its plan (one step at a time), then a new round ---- */
  function checkCases(st) {
    st.T.forEach(function (d, i) { if (d.k === "amuro") d.trio = Math.max(d.trio, Object.keys(st.kinds).length); if (d.hp > 0 && !d.solved) { var p = DET[d.k].solve(st, i); if (p[0] >= p[1]) { d.solved = 1; if (d.k === "amuro") d.left = 0; fx(st, { t: "solved", i: i }); say(st, "⭐ " + dn(st, i, 0) + " solves their Case! " + DET[d.k].w[0], "⭐ " + dn(st, i, 1) + " phá được Vụ án! " + DET[d.k].w[1], d.k); } } });
  }
  function checkCrimes(st) {
    st.F.forEach(function (f) { f.calm = f.calm === -2 ? -1 : 0; });
    st.F.forEach(function (f, j) { if (f.hp > 0 && !f.solved) { var K = FOE[f.k], p = K.solve(st, j); if (p[0] >= p[1]) { f.solved = 1; K.done(st, j); fx(st, { t: "crime", f: j }); say(st, "⚠️ " + K.n[0] + "'s crime is complete! " + K.w[0], "⚠️ Tội ác của " + K.n[1] + " đã hoàn thành! " + K.w[1]); } } });
  }
  function endTurn(st) {
    if (st.over || st.q) return;
    checkCases(st); st.q = []; st.F.forEach(function (f, j) { if (f.hp > 0) f.plan.forEach(function (p) { st.q.push({ j: j, p: p }); }); });
  }
  /* carries out the next plan; false when none are left */
  function foeStep(st) {
    var x; while (st.q && st.q.length && !st.over) {
      x = st.q.shift(); var f = st.F[x.j], p = x.p; if (f.hp <= 0) continue;
      if (f.stun) { f.stun = 0; f.skip = 1; f.charged = 0; fx(st, { t: "skip", f: x.j }); say(st, fn(st, x.j, 0) + " is stunned and loses a move.", fn(st, x.j, 1) + " bị choáng và mất một nước đi."); return x; }
      if (p.t === "drag") { st.forced = p.k; st.by = f.k; fx(st, { t: "drag", f: x.j, k: p.k }); say(st, "🌀 " + fn(st, x.j, 0) + " drags the battle to another scene: " + SCENES[p.k].n[0] + ".", "🌀 " + fn(st, x.j, 1) + " kéo trận đấu sang hiện trường khác: " + SCENES[p.k].n[1] + "."); alive(st).forEach(function (i) { if (!st.over && f.hp > 0) hitDet(st, i, p.n, x.j); }); return x; }
      if (p.t === "charge") { f.charged = 1; fx(st, { t: "charge", f: x.j }); say(st, fn(st, x.j, 0) + " takes careful aim…", fn(st, x.j, 1) + " đang ngắm kỹ…"); return x; }
      if (p.t === "steal") { var n = Math.min(st.ev, eff(st, p)); st.ev -= n; f.stole += n; fx(st, { t: "steal", f: x.j, n: n }); say(st, fn(st, x.j, 0) + " steals " + n + " evidence.", fn(st, x.j, 1) + " đánh cắp " + n + " chứng cứ."); return x; }
      if (p.t === "blast" && st.scene === "storm") { fx(st, { t: "wide", f: x.j }); say(st, fn(st, x.j, 0) + "'s aimed shot misses in the storm.", "Phát bắn đã ngắm của " + fn(st, x.j, 1) + " trượt trong giông bão."); return x; }
      if (f.turned) { f.turned = 0; fx(st, { t: "turned", f: x.j }); say(st, fn(st, x.j, 0) + "'s attack is turned against them!", "Đòn của " + fn(st, x.j, 1) + " quay lại chính mình!"); hitFoe(st, x.j, p.n + 1, undefined, true); return x; }
      var list = p.t === "sweep" ? alive(st) : [st.T[p.i] && st.T[p.i].hp > 0 ? p.i : target(st, x.j)];
      fx(st, { t: "attack", f: x.j, i: list[0], all: p.t === "sweep" });
      list.forEach(function (i) { if (st.over || i < 0 || f.hp <= 0) return; /* caught by a counter: the attack stops */ var got = hitDet(st, i, p.n, x.j); var d = st.T[i]; if (p.t === "stun" && got && d.hp > 0 && !(d.k === "makoto" && d.solved)) { d.stun = 2; f.stuns++; fx(st, { t: "stund", i: i }); say(st, dn(st, i, 0) + " is stunned.", dn(st, i, 1) + " bị choáng."); } });
      return x;
    }
    return false;
  }
  function nextRound(st) {
    st.q = null; if (!st.forced) st.by = ""; if (st.over) return;
    checkCrimes(st);
    if (st.scene === "chase") foes(st).forEach(function (j) { var f = st.F[j], h = Math.min(2, f.max - f.hp); if (f.calm === 0 && h > 0) { f.hp += h; fx(st, { t: "healf", f: j, n: h }); say(st, fn(st, j, 0) + " gets away for now and heals " + h + ".", fn(st, j, 1) + " tạm thoát và hồi " + h + " máu."); } });
    if (st.round >= st.net) {
      var n = st.round - st.net + 1; fx(st, { t: "net", n: n }); say(st, "🕸️ The net closes: everyone loses " + n + ".", "🕸️ Vòng vây khép lại: mọi người mất " + n + ".");
      /* villains first: if both sides fall together, the detectives win */
      foes(st).forEach(function (j) { var f = st.F[j]; f.hp = Math.max(0, f.hp - n * (f.boss ? 2 : 1)); }); end(st); if (st.over) return;
      alive(st).forEach(function (i) { st.T[i].hp = Math.max(0, st.T[i].hp - n); }); end(st); if (st.over) return;
    }
    if (solved(st, "haibara")) alive(st).forEach(function (i) { heal(st, i, 1); });
    st.F.forEach(function (f) { if (f.hp > 0 && f.k === "vermouth" && f.solved) f.hp = Math.min(f.max, f.hp + 2); f.calm = -1; f.open = 0; f.turned = 0; });
    st.T.forEach(function (d) { d.best = Math.max(d.best || 0, st.lost); }); /* what counters did in the villains' part of the round counts too */
    st.round++; st.lost = 0; st.smoke = 0; st.counter = -1; st.missed = 0; st.shifted = 0; st.kinds = {};
    st.T.forEach(function (d) { d.left = d.k === "amuro" && d.solved ? 2 : 1; d.used = 0; d.guard = 0; if (d.stun) d.stun--; });
    /* where the boss dragged the battle, or the first scene on offer */
    var to = st.forced || st.opts[0], had = st.opts.indexOf(to); if (had > -1) st.opts.splice(had, 1);
    st.scene = to; st.forced = ""; offer(st); st.seen[st.scene] = 1; plans(st); fx(st, { t: "scene" });
    say(st, "Round " + st.round + ": " + SCENES[st.scene].n[0] + ".", "Vòng " + st.round + ": " + SCENES[st.scene].n[1] + ".");
  }

  /* ---- a sensible player, for tests and for the Advice button: returns {i, a, t} or null to end the turn ---- */
  function advice(st) {
    var F = foes(st), T = alive(st), best = null, top = 0; if (!F.length || st.q || st.over) return null;
    var weak = F.reduce(function (b, j) { return st.F[j].hp + st.F[j].al * 4 < st.F[b].hp + st.F[b].al * 4 ? j : b; }, F[0]);
    var strong = F.reduce(function (b, j) { return threat(j) > threat(b) ? j : b; }, F[0]);
    function threat(j) { return hidden(st, j) ? 3 : st.F[j].stun ? 0 : st.F[j].plan.reduce(function (s, p) { return s + (p.t === "charge" ? 3 : p.t === "steal" ? 1.5 : p.t === "sweep" || p.t === "drag" ? eff(st, p) * T.length : eff(st, p)); }, 0); }
    var inc = st.T.map(function (d, i) { return F.reduce(function (s, j) { return s + (hidden(st, j) || st.F[j].stun ? 0 : st.F[j].plan.reduce(function (q, p) { return q + (p.t === "sweep" || p.t === "drag" || p.i === i ? eff(st, p) : 0); }, 0)); }, 0); });
    function c(i, a, t, v) { if (v > top && !can(st, i, a, t)) { top = v; best = { i: i, a: a, t: t }; } }
    function dmg(j, n, p) { return Math.min(st.F[j].hp, Math.max(0, n - (p || st.scene === "masks" || st.F[j].open ? 0 : alibi(st, j) + (j !== -1 && st.F.some(function (g, k) { return k !== j && g.k === "vodka" && g.hp > 0; }) ? 1 : 0)))); }
    /* save up for Conan's Case first */
    if (!st.T.some(function (d) { return d.k === "conan" && d.hp > 0 && !d.solved; }) || st.ev >= cost(st) + 6 || st.round > 5) c(0, "deduce", weak, 9 + (st.F[weak].al ? 1 : 0));
    T.forEach(function (i) {
      var d = st.T[i], K = DET[d.k], need = T.reduce(function (b, k) { return st.T[k].hp - inc[k] < st.T[b].hp - inc[b] ? k : b; }, T[0]);
      if (K.aim === "ally") c(i, "method", T.reduce(function (b, k) { return st.T[k].max - st.T[k].hp > st.T[b].max - st.T[b].hp ? k : b; }, T[0]), 20);
      else c(i, "method", K.aim === "foe" ? (d.k === "conan" || d.k === "amuro" ? strong : weak) : undefined, 20);
      c(i, "fight", weak, 1 + dmg(weak, power(st, i), d.k === "akai" && d.solved) * 1.25 + (st.F[weak].hp <= power(st, i) ? 4 : 0));
      c(i, "look", undefined, 1 + (d.wit + (st.scene === "locked" ? 1 : 0)) * 1.2 + (d.k === "akai" && !d.solved ? 4 : 0));
      if (inc[need] >= 3) c(i, "guard", need, 1 + Math.min(guardOf(st), inc[need]) * 0.9 + (inc[need] >= st.T[need].hp ? 5 : 0));
    });
    if (best && best.a !== "method" && !can(st, 0, "shift") && st.ev >= shiftCost(st) + 1) {
      var works = function (k) { return T.filter(function (i) { var I = DET[st.T[i].k].in; return !st.T[i].used && !st.T[i].stun && I && I.indexOf(k) > -1; }).length; };
      var now = T.filter(function (i) { return circumstance(st, i) && !st.T[i].used; }).length, o = works(st.opts[1]) > works(st.opts[0]) ? 1 : 0, then = works(st.opts[o]);
      if (then > now && then >= 1 + (shiftCost(st) ? 1 : 0)) return { i: 0, a: "shift", t: o };
    }
    return best;
  }
  return { SCENES: SCENES, SKEYS: SKEYS, DET: DET, FOE: FOE, BOSSES: BOSSES, GANG: GANG, RULES: RULES, newGame: newGame, five: five, can: can, act: act, endTurn: endTurn, foeStep: foeStep, nextRound: nextRound,
    alive: alive, foes: foes, circumstance: circumstance, cost: cost, shiftCost: shiftCost, power: power, guardOf: guardOf, hits: hits, eff: eff, alibi: alibi, hidden: hidden, advice: advice, solved: solved };
})();

if (typeof module !== "undefined" && module.exports) { module.exports = E; return; }
if (typeof document === "undefined" || !document.getElementById("brStage")) return;

/* ============================== PAGE UI ============================== */
var LANG = (function () { try { var s = localStorage.getItem("conanLang"); if (s === "vi" || s === "en") return s; } catch (e) {} return String(navigator.language || "en").toLowerCase().indexOf("vi") === 0 ? "vi" : "en"; })();
function L(en, vi) { return LANG === "vi" ? vi : en; }
function T(p) { return p[LANG === "vi" ? 1 : 0]; }
function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
var $ = function (id) { return document.getElementById(id); }, FX = window.ConanFX, K = window.ArenaKit, SY = window.ConanScenery;
/* the scenes of a battle as living backdrops */
var SKY = { night: "moon", locked: "locked", crowd: "crowd", storm: "storm", masks: "ball", chase: "chase" };
var ERR = {
  noev: ["Not enough evidence yet.", "Chưa đủ chứng cứ."], shifted: ["You already changed the scene this round.", "Bạn đã đổi hiện trường trong vòng này rồi."], out: ["This detective is out.", "Thám tử này đã bị loại."],
  used: ["This method was already used this round.", "Ngón nghề này đã dùng trong vòng này."], stunned: ["Stunned: no moves this round.", "Đang bị choáng: không thể hành động vòng này."], circ: ["The circumstance isn't right for this method.", "Chưa đúng hoàn cảnh để dùng ngón nghề này."],
  target: ["Not a possible target.", "Không thể chọn mục tiêu này."], acted: ["This detective has already acted this round.", "Thám tử này đã hành động trong vòng này."], nowit: ["Makoto finds nothing outside a Locked room: he solves things with his fists.", "Ngoài Phòng kín, Makoto không tìm được gì: anh giải quyết bằng nắm đấm."],
  wait: ["The villains are moving…", "Kẻ xấu đang hành động…"], over: ["The battle is over.", "Trận đấu đã kết thúc."]
};
function errText(e) { return T(ERR[e] || [e, e]); }
var COL = { blue: "#1f5fbf", green: "#1f8a3b", white: "#8f98ac", red: "#c62828", yellow: "#c99700", black: "#3a3a46" };
var G = null, busy = false, ui = { sel: "d0", ask: null }, foeTurn = false, hurry = false, TEAM = ["conan", "heiji", "ran"], LAST = "conan", MODE = "story";
var STORIES = window.BR_STORY.STORIES, SAY = window.BR_STORY.SAY, SI = 0, CH = 0, DONE = {};
/* finished chapters of each story, kept in this browser; a chapter opens when the one before it is won. Every story is open from the start */
(function () {
  var o = null; try { o = JSON.parse(localStorage.getItem("conanRoyale")); } catch (e) {} if (!o || typeof o !== "object") o = {};
  var d = o.d && typeof o.d === "object" ? o.d : { net: o.done }; /* the first version had one story and saved only a number */
  STORIES.forEach(function (S, i) { DONE[S.id] = Math.max(0, Math.min(S.ch.length, Math.floor(+d[S.id]) || 0)); if (S.id === o.at) SI = i; });
})();
function keep() { try { localStorage.setItem("conanRoyale", JSON.stringify({ d: DONE, at: STORIES[SI].id })); } catch (e) {} }
function toStory(i) { SI = i; var S = STORIES[i], n = DONE[S.id]; CH = n < S.ch.length ? n : 0; }
toStory(SI);
function told() { return MODE === "story" ? STORIES[SI].ch[CH] : null; }
function pic(im, cls) { return '<img class="' + (cls || "") + '" src="Card_List/small/' + im + '.webp" alt="" decoding="async" draggable="false" onerror="this.onerror=function(){this.remove()};this.src=this.src.replace(\'/small/\',\'/\')">'; }
function first(n) { return n === "Kid the Phantom Thief" || n === "Siêu đạo chích Kid" ? "Kid" : n.split(" ")[0]; }

var put = K.put;

/* ---------- the Case card: three parts, like the cards that gave the idea; live: {i} or {j} for one on the table ---------- */
function caseCard(kind, k, live) {
  var D = kind === "d" ? E.DET[k] : E.FOE[k], x = live && G ? (kind === "d" ? G.T[live.at] : G.F[live.at]) : null, p = x ? D.solve(G, live.at) : null, foe = kind === "f";
  var ok = x && !foe && x.hp > 0 && !x.solved && E.circumstance(G, live.at), lit = x && !foe && x.hp > 0 && E.circumstance(G, live.at), icons = (D.in || []).map(function (s) { return E.SCENES[s].e; }).join("");
  return '<div class="cs cs-' + (foe ? "black" : D.col) + (x && x.solved ? " is-solved" : "") + (x && x.hp <= 0 ? " is-out" : "") + '"><div class="cs-head"><i class="cs-orb"></i><b>' + esc(T(D.n)) + "</b><small>" + (foe ? (x && D.boss && !x.boss ? L("RIGHT HAND", "CÁNH TAY PHẢI") : D.boss ? L("SUPER BOSS", "TRÙM") : L("CRIMINAL", "TỘI PHẠM")) : L("DETECTIVE", "THÁM TỬ")) + "</small></div>" +
    '<div class="cs-body"><div class="cs-art">' + pic(D.im) + '</div><div class="cs-txt">' +
    '<div class="cs-1' + (lit ? " lit" : "") + '"><b>' + esc(T(D.m)) + "</b>" + (foe ? "" : '<em>' + (icons ? icons + " " : "") + esc(T(D.c)) + "</em>") + "<span>" + esc(T(D.d)) + "</span></div>" +
    '<div class="cs-2"><b>' + (foe ? L("To complete", "Để hoàn thành") : L("To solve", "Để phá án")) + " —</b> " + esc(T(D.s)) + (p && !x.solved ? ' <i class="cs-n">' + Math.min(p[0], p[1]) + " / " + p[1] + "</i>" : "") + "</div>" +
    '<div class="cs-3' + (x && x.solved ? " lit" : "") + '"><b>' + (foe ? L("Completed", "Đã hoàn thành") : L("Solved", "Đã phá án")) + " —</b> " + esc(T(D.w)) + "</div></div></div>" +
    '<div class="cs-foot"><b>' + (foe ? L("Villain — Crime", "Kẻ xấu — Tội ác") : L("Detective — Case", "Thám tử — Vụ án")) + "</b><span>❤️ " + (x ? x.hp + "/" + x.max : D.hp) + " · ⚔️ " + (x ? x.at : D.at) + (foe ? ((x ? E.alibi(G, live.at) : D.al) ? " · 🛡️ " + (x ? E.alibi(G, live.at) : D.al) : "") : " · 🔎 " + D.wit) + "</span></div></div>";
}

/* ---------- the start menu, laid out like the Play page's ---------- */
/* fetches the villains' pictures for the chosen battle while you are still in the menu, so Play opens at once; each only once */
var READY = {}, readyT = 0;
function ahead() {
  clearTimeout(readyT); readyT = setTimeout(function () {
    if (navigator.connection && navigator.connection.saveData) return;
    var c = told(), v = $("brBoss").value, l = c ? (c.five ? [c.lead, c.aide].concat(E.GANG) : c.foes.map(function (x) { return x.k || x; })) : need() === 5 ? E.BOSSES.concat(E.GANG) : MODE === "gang" ? E.GANG : v === "random" ? E.BOSSES : [v];
    l.forEach(function (k) { if (!READY[k]) { READY[k] = 1; new Image().src = "Card_List/small/" + E.FOE[k].im + ".webp"; } });
  }, 350);
}
function need() { return MODE === "story" ? (told().five ? 5 : 3) : $("brLevel").value === "ultimate" ? 5 : 3; }
function menu() {
  var st = told(), N = need(), ult = N === 5; $("brUlt").hidden = $("brUlt").disabled = !!st; if (st && $("brLevel").value === "ultimate") $("brLevel").value = "normal";
  if (TEAM.length > N) TEAM.length = N;
  if (st) SY.hero($("brHero"), SKY[st.scene] || "moon", STORIES[SI].ic + " " + T(STORIES[SI].title) + " · " + L("Chapter ", "Chương ") + (CH + 1), T(st.n)); else SY.hero($("brHero"), MODE === "gang" ? "chase" : "ball", L("Detectives Club", "Câu lạc bộ Thám tử"), MODE === "gang" ? L("Three criminals, one city", "Ba tội phạm, một thành phố") : L("Bring down the super boss", "Hạ gục siêu trùm"));
  $("brPickH").textContent = ult ? L("Choose five detectives", "Chọn năm thám tử") : L("Choose three detectives", "Chọn ba thám tử");
  $("brChap").hidden = !st;
  /* the stories, one under the other; the chosen one is open: its summary, then its chapters */
  put($("brChap"), st ? STORIES.map(function (S, n) {
    var open = n === SI, all = S.ch.length, d = DONE[S.id];
    return '<div class="br-tl' + (open ? " open" : "") + '"><button type="button" class="br-st" data-st="' + n + '" aria-expanded="' + open + '"><i>' + S.ic + "</i><b>" + esc(T(S.title)) + '</b><small>' + (d >= all ? "✓ " : "") + d + " / " + all + "</small></button>" + (open ? '<p class="br-sum">' + esc(T(S.sum)) + '</p><div class="br-chs">' + S.ch.map(function (c, i) {
      var lock = i > d; return '<button type="button" class="br-ch" data-ch="' + i + '" aria-pressed="' + (i === CH) + '"' + (lock ? " disabled" : "") + "><i>" + (i < d ? "✓" : lock ? "🔒" : i + 1) + "</i><span><b>" + esc(T(c.n)) + "</b><small>" + (lock ? L("Finish the chapter before it", "Hãy hoàn thành chương trước") : esc(T(c.blurb))) + "</small></span></button>";
    }).join("") + "</div>" : "") + "</div>";
  }).join("") : "");
  $("brBossL").textContent = ult ? L("Their leader", "Kẻ cầm đầu") : L("Super boss", "Siêu trùm");
  put($("brPicks"), Object.keys(E.DET).map(function (k) {
    var D = E.DET[k], at = TEAM.indexOf(k);
    return '<button type="button" class="pm-tile dk-' + D.col + '" data-pick="' + k + '" aria-pressed="' + (at > -1) + '"><span class="pm-art">' + pic(D.im) + (at > -1 ? '<i class="br-no">' + (at + 1) + "</i>" : "") + "</span><b>" + esc(T(D.n)) + "</b></button>";
  }).join(""));
  put($("brAbout"), caseCard("d", LAST));
  document.querySelectorAll("#brSeg button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === MODE)); });
  $("brBossWrap").hidden = !!st || (MODE !== "boss" && !ult); $("brWho").hidden = !!st;
  var s = $("brBoss"), v = s.value || "random";
  s.innerHTML = '<option value="random">' + L("Random", "Ngẫu nhiên") + "</option>" + E.BOSSES.map(function (k) { return '<option value="' + k + '">' + esc(T(E.FOE[k].n)) + " · " + esc(T(E.FOE[k].m)) + "</option>"; }).join(""); s.value = v;
  $("brWho").textContent = ult ? L("Five against five: a super boss, a second boss as the right hand, Vodka, Chianti and Korn.", "Năm đấu năm: một siêu trùm, một trùm khác làm cánh tay phải, Vodka, Chianti và Korn.") : MODE === "boss" ? (v === "random" ? L("Rum, Gin or Vermouth: a boss has a lot of health and acts twice a round.", "Rum, Gin hoặc Vermouth: trùm có rất nhiều máu và hành động hai lần mỗi vòng.") : T(E.FOE[v].d) + " " + L("Acts twice a round.", "Hành động hai lần mỗi vòng.")) : L("Vodka, Chianti and Korn: three criminals who cover for each other.", "Vodka, Chianti và Korn: ba tên tội phạm che chắn cho nhau.");
  $("brPlay").textContent = TEAM.length < N ? L("Pick " + (N - TEAM.length) + " more", "Chọn thêm " + (N - TEAM.length)) : st ? L("Play chapter ", "Chơi chương ") + (CH + 1) : L("Start the battle", "Vào trận"); $("brPlay").disabled = TEAM.length < N; ahead();
}
$("brPicks").addEventListener("click", function (e) {
  var b = e.target.closest("[data-pick]"); if (!b) return;
  var k = b.dataset.pick, at = TEAM.indexOf(k); LAST = k;
  if (at > -1) TEAM.splice(at, 1); else { if (TEAM.length === need()) TEAM.shift(); TEAM.push(k); }
  menu(); $("brPicks").querySelector('[data-pick="' + k + '"]').focus({ preventScroll: true });
});
$("brRandom").addEventListener("click", function () { var a = Object.keys(E.DET); TEAM = []; while (TEAM.length < need()) TEAM.push(a.splice(Math.floor(Math.random() * a.length), 1)[0]); LAST = TEAM[0]; menu(); });
$("brSeg").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { MODE = b.dataset.v; menu(); } });
$("brChap").addEventListener("click", function (e) {
  var c = e.target.closest("[data-ch]"), t = e.target.closest("[data-st]");
  if (c && !c.disabled) { CH = +c.dataset.ch; menu(); } else if (t && +t.dataset.st !== SI) { toStory(+t.dataset.st); keep(); menu(); $("brChap").querySelector('[data-st="' + SI + '"]').focus({ preventScroll: true }); }
});
$("brBoss").addEventListener("change", menu); $("brLevel").addEventListener("change", menu);

/* ---------- game flow ---------- */
/* the battle waits while you are away from the table */
var AWAY = [];
function sleep(ms) { return new Promise(function (r) { setTimeout(function () { if (K.on()) r(); else AWAY.push(r); }, ms); }); }
/* five against five has its own piece; in a story, Kid's chapters keep his theme and the locked inn borrows the manor's waltz */
function tune() { return G && G.T.length > 3 ? "ultimate" : G && G.tale && { framed: "calm", inn: "manor" }[G.tale.id] || "duel"; }
function openTable() { $("brStage").classList.remove("idle"); K.enter($("brStage"), { pages: pages, voice: true, music: tune, changed: function () { hush(); render(); }, onLeave: function () { hush(); SY.clear(); $("brStage").classList.add("idle"); menu(); $("brResume").hidden = !G || !!G.over; } }); AWAY.splice(0).forEach(function (r) { r(); }); }
function pages() {
  return (G && G.ch !== undefined ? [{ l: L("The story so far", "Câu chuyện đến giờ"), h: function () { var c = G.tale.ch[G.ch]; return "<p><b>" + esc(T(G.tale.title)) + "</b><br>" + esc(T(G.tale.sum)) + "</p><p><b>" + esc(T(c.n)) + "</b></p>" + c.pages.map(function (p) { return "<p>" + esc(T(p)) + "</p>"; }).join(""); } }] : []).concat([{ l: L("Battle log", "Nhật ký trận đấu"), h: function () { return '<ol class="br-log">' + G.log.slice(-90).reverse().map(function (x) { return "<li><small>" + x.r + "</small> " + esc(LANG === "vi" ? x.vi : x.en) + "</li>"; }).join("") + "</ol>"; } },
    { l: L("Scenes", "Hiện trường"), h: scenesHtml }, { l: L("How to play", "Cách chơi"), h: function () { return document.querySelector(".br-rules").outerHTML; } }]);
}
/* what a scene does to each team: yours in blue, theirs in orange */
function sides(S) { return '<span class="br-side me"><i>🕵️</i>' + T(S.d) + '</span><span class="br-side op"><i>🎩</i>' + T(S.v) + "</span>"; }
function scenesHtml() { return '<ul class="br-scenes">' + E.SKEYS.map(function (k) { var S = E.SCENES[k]; return "<li><i>" + S.e + "</i><div><b>" + T(S.n) + "</b>" + sides(S) + "</div></li>"; }).join("") + "</ul>"; }
function newGame() {
  openTable(); K.forget();
  var v = $("brBoss").value, b = v === "random" ? E.BOSSES[Math.floor(Math.random() * 3)] : v, o = E.BOSSES.filter(function (k) { return k !== b; });
  var ch = told(), f = need() === 5 ? E.five(ch ? ch.lead : b, ch ? ch.aide : o[Math.floor(Math.random() * 2)]) : ch ? ch.foes : MODE === "gang" ? E.GANG : [b];
  G = E.newGame(TEAM, f, $("brLevel").value, 0, ch ? { scene: ch.scene, net: ch.net, hp: ch.hp } : null); G.fx.length = 0; G.low = {}; if (ch) { G.ch = CH; G.tale = STORIES[SI]; } busy = foeTurn = hurry = false; ui = { sel: "d0", ask: null }; $("brOver").hidden = true; line = null; render();
  if (ch) { pageUp(0); SY.file({ title: T(ch.n), sub: T(G.tale.title), ic: G.tale.ic, stamp: L("Chapter ", "Chương ") + (G.ch + 1) }); }
  else if (!FX.on()) opening(); else { var me = G; SY.file({ title: L("Battle Royale", "Battle Royale"), sub: G.F.map(function (x) { return T(E.FOE[x.k].n); }).join(", "), ic: "⚔️", stamp: $("brLevel").selectedOptions[0].textContent }); setTimeout(function () { if (G === me && K.on()) opening(); }, FX.dur(1700)); }
}
function opening() {
  var s = E.SCENES[G.scene]; SY.sweep({ ic: s.e, title: T(s.n) });
  say(SAY.start[G.T.length > 3 ? "five" : G.F.length > 1 ? (G.F[0].boss ? G.F[0].k : G.F.length > 2 ? "gang" : "pair") : G.F[0].k], 2); render();
}
/* with ten cards on the table the villains move quicker, and "Speed up" plays the rest of their moves without waiting */
function many() { return G && G.T.length > 3; }
function pause(ms) { return sleep(hurry ? 40 : FX.on() ? FX.dur(ms) : Math.min(ms, 200)); }
function el(x) { return $("brTable").querySelector('[data-u="' + x + '"]'); }
/* ---------- the story: the pages before a chapter's battle ---------- */
var PG = -1;
function pageUp(n) {
  var c = G.tale.ch[G.ch], b = $("brStory"); PG = n;
  if (n >= c.pages.length) { closeStory(); return; }
  var art = c.five ? [c.aide, c.lead, "vodka"] : c.foes.map(function (x) { return x.k || x; });
  put(b, '<div class="br-page" role="dialog" aria-modal="true" aria-label="' + esc(T(c.n)) + '"><div class="br-pics">' + art.map(function (k) { return pic(E.FOE[k].im); }).join("") + '</div><div class="br-words"><small>' + G.tale.ic + " " + esc(T(G.tale.title)) + " · " + L("Chapter ", "Chương ") + (G.ch + 1) + "</small><h3>" + esc(T(c.n)) + "</h3><p>" + esc(T(c.pages[n])) + '</p><div class="br-dots" aria-hidden="true">' + c.pages.map(function (x, i) { return "<i" + (i <= n ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="pbtns"><button type="button" class="btn ghost" data-a="skipstory">' + L("Skip", "Bỏ qua") + '</button><button type="button" class="btn gold" data-a="nextpage">' + (n === c.pages.length - 1 ? L("To the battle", "Vào trận") : L("Next", "Tiếp")) + "</button></div></div></div>");
  b.hidden = false; speak(T(c.pages[n]), true); var x = b.querySelector('[data-a="nextpage"]'); if (x) x.focus({ preventScroll: true });
}
function closeStory() { PG = -1; $("brStory").hidden = true; put($("brStory"), ""); /* lets go of its pictures */ hush(); if (G) opening(); }

/* ---------- the narrator: one line at a time beside the Case card, spoken if this device has a voice for the language ---------- */
var line = null, turnOf = {}, VOICES = [], canSpeak = !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
var PICKED = {}, SAID = null;
function voices() { PICKED = {}; try { VOICES = speechSynthesis.getVoices() || []; } catch (e) { VOICES = []; } }
if (canSpeak) { voices(); if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", function () { voices(); if (G && K.on()) panel(); }); }
/* the most natural voice for the language; joke voices (macOS has many) never, and none at all means text only */
var JOKE = /albert|bad news|bahh|bells|boing|bubbles|cellos|wobble|fred|good news|jester|junior|kathy|organ|superstar|ralph|trinoids|whisper|zarvox|eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley/i;
/* looked up once per language; some phones hand over their list late and without saying so, so an empty list is asked for again */
function voice() {
  if (!VOICES.length && canSpeak) voices();
  if (PICKED[LANG]) return PICKED[LANG];
  var best = null, top = 0;
  VOICES.forEach(function (x) {
    if (!x.lang || x.lang.toLowerCase().replace("_", "-").indexOf(LANG) !== 0 || JOKE.test(x.name)) return;
    var v = 1 + (/natural|neural|premium|enhanced/i.test(x.name) ? 8 : 0) + (/google|siri|samantha|daniel|linh|hoaimy|namminh/i.test(x.name) ? 4 : 0) + (/en[-_](us|gb)|vi/i.test(x.lang) ? 2 : 0) + (x.localService ? 1 : 0);
    if (v > top) { top = v; best = x; }
  });
  return PICKED[LANG] = best;
}
function speaks() { return canSpeak && FX.settings.voice && FX.settings.sound && FX.settings.volVoice > 0; }
function hush() { if (canSpeak) try { speechSynthesis.cancel(); } catch (e) {} }
function speak(text, now) {
  if (!speaks() || !K.on() || document.hidden) return; var v = voice(); if (!v) return;
  try { if (speechSynthesis.speaking || speechSynthesis.pending) { if (!now) return; speechSynthesis.cancel(); } var u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = 1.03; u.volume = FX.settings.volVoice / 100; SAID = u; /* kept, or some browsers drop it before it is spoken */ speechSynthesis.speak(u); } catch (e) {}
}
document.addEventListener("visibilitychange", function () { if (document.hidden) hush(); });
/* pr: how important it is. A line stays long enough to be read; only a more important one may take its place sooner */
function say(pair, pr, who) {
  if (!pair || !G) return; var t = Date.now(); if (line && t < line.until && pr <= line.pr) return;
  var n = turnOf[pair[0][0]] = (turnOf[pair[0][0]] || 0) + 1, p = pair[(n - 1) % pair.length], f = function (i) { return p[i].replace(/\{[df]\}/g, who ? who.n[i] : ""); };
  line = { t: [f(0), f(1)], pr: pr, until: t + (hurry ? 500 : speaks() && voice() ? 700 + f(LANG === "vi" ? 1 : 0).length * 65 : 1500 + p[0].length * 28) };
  put($("brNarr"), narrHtml()); speak(T(line.t), true);
}
function narrHtml() { return '<i aria-hidden="true">🎙️</i><p>' + (line ? esc(T(line.t)) : "") + "</p>" + (canSpeak && voice() ? '<button type="button" data-a="voice" aria-pressed="' + !!speaks() + '" aria-label="' + L("Narrator's voice", "Giọng kể") + '" title="' + L("Narrator's voice", "Giọng kể") + '">' + (speaks() ? "🔊" : "🔇") + "</button>" : ""); }
/* picks the most important thing that just happened */
function tell(list) {
  var best = null, S = SAY; function b(p, pr, who) { if (p && (!best || pr > best.pr)) best = { p: p, pr: pr, who: who }; }
  list.forEach(function (x) {
    var d = x.i !== undefined && G.T[x.i] ? E.DET[G.T[x.i].k] : null, f = x.f !== undefined && G.F[x.f] ? E.FOE[G.F[x.f].k] : null;
    if (x.t === "method") b(S.method[G.T[x.i].k], 3); else if (x.t === "deduce") b(S.deduce, 3, f); else if (x.t === "solved") b(S.solved, 5, d); else if (x.t === "crime") b(S.crime, 5, f);
    else if (x.t === "ko") b(x.i !== undefined ? S.out : S.caught, 6, d || f); else if (x.t === "drag") b(S.drag, 4, f); else if (x.t === "net") b(S.net, 4); else if (x.t === "scene") b(S.scene[G.scene], 1);
  });
  G.F.forEach(function (f, j) { if (f.boss && f.hp > 0 && f.hp * 3 <= f.max && !G.low["f" + j]) { G.low["f" + j] = 1; b(S.foelow, 4, E.FOE[f.k]); } });
  G.T.forEach(function (d, i) { if (d.hp > 0 && d.hp <= 3 && !G.low["d" + i]) { G.low["d" + i] = 1; b(S.low, 2, E.DET[d.k]); } });
  if (G.ch !== undefined && G.round === 3 && !G.mid && list.some(function (x) { return x.t === "scene"; })) { G.mid = 1; b([G.tale.ch[G.ch].mid], 5); }
  if (best && !G.over) say(best.p, best.pr, best.who);
}

/* what just happened, shown on the table that is still on screen; then the redraw, then the numbers */
async function show(me) {
  var list = G.fx.splice(0), i, x, early = function (x) { return x.t === "method" || x.t === "deduce"; };
  if (list.some(early)) tell(list.filter(early));
  for (i = 0; i < list.length; i++) {
    x = list[i]; if (!K.on() || !FX.on() || hurry) break;
    if (x.t === "method") { var D = E.DET[G.T[x.i].k]; await FX.cutin({ side: "me", color: COL[D.col], img: pic(D.im), name: T(D.m), gain: "", label: T(D.n).toUpperCase() }); }
    else if (x.t === "fight" || x.t === "attack") { var a = x.t === "fight" ? el("d" + x.i) : el("f" + x.f), b = x.t === "fight" ? el("f" + x.f) : el("d" + x.i); if (a && b) await FX.strike(a, b, many() && x.t === "attack" ? 400 : 0); }
    else if (x.t === "deduce") { FX.sound("clash"); await FX.cutin({ side: "me", color: "#c99700", img: pic(E.DET[G.T[E.alive(G)[0]].k].im), name: L("There is only one truth!", "Sự thật luôn chỉ có một!"), gain: "", label: L("DEDUCTION", "SUY LUẬN CHUNG") }); }
    if (G !== me) return false;
  }
  /* another scene: the bands sweep over the table, and behind them the place changes */
  if (list.some(function (x) { return x.t === "scene"; }) && K.on() && FX.on()) { var P = E.SCENES[G.scene]; SY.sweep({ ic: P.e, title: (foeTurn ? L("Round ", "Vòng ") + G.round + (G.round >= G.net ? " 🕸️" : "") + " · " : "") + T(P.n) }); await pause(400); if (G !== me) return false; }
  render(); tell(list.filter(function (x) { return !early(x); }));
  list.forEach(function (x, n) {
    var t = null, o = null, cls = "bad";
    if (x.t === "hitf") { o = el("f" + x.f); t = x.n ? "−" + x.n : L("no effect", "vô hiệu"); cls = x.n ? "good" : "bad"; } else if (x.t === "hitd") { o = el("d" + x.i); t = x.n ? "−" + x.n : L("blocked", "đỡ được"); cls = x.n ? "bad" : "good"; }
    else if (x.t === "heal") { o = el("d" + x.i); t = "+" + x.n + " ❤️"; cls = "good"; } else if (x.t === "healf") { o = el("f" + x.f); t = "+" + x.n + " ❤️"; } else if (x.t === "drag") { o = el("f" + x.f); t = "🌀 " + E.SCENES[x.k].e; } else if (x.t === "wide") { o = el("f" + x.f); t = "💥 " + L("missed!", "trượt!"); cls = "good"; } else if (x.t === "miss") { o = el("d" + x.i); t = L("missed!", "trượt!"); cls = "good"; }
    else if (x.t === "stun" || x.t === "skip") { o = el("f" + x.f); t = "💫"; cls = "good"; } else if (x.t === "stund") { o = el("d" + x.i); t = "💫"; } else if (x.t === "charge") { o = el("f" + x.f); t = "🎯"; }
    else if (x.t === "steal") { o = el("f" + x.f); t = "−" + x.n + " 🔎"; } else if (x.t === "guard") { o = el("d" + x.i); t = "🛡️"; cls = "good"; }
    if (o && t && K.on()) setTimeout(function () { FX.floatText(FX.rectOf(o.isConnected ? o : null) || null, t, cls); }, n * 90);
    if (x.t === "ko" && K.on()) { var r = FX.rectOf(el(x.i !== undefined ? "d" + x.i : "f" + x.f)); FX.burst(r, "ko"); FX.sound("remove"); if (x.f !== undefined && x.i === undefined) SY.mark(r, L("Caught!", "Bị bắt!"), "good"); else SY.mark(r, L("Out", "Bị loại"), "bad"); }
    if (x.t === "heal") FX.sound("play"); if (x.t === "guard") FX.sound("guard");
  });
  /* Cases solved together share one announcement, and so do crimes */
  for (var kind of ["solved", "crime"]) {
    var s = list.filter(function (x) { return x.t === kind; }), mine = kind === "solved"; if (!s.length) continue;
    if (K.on()) {
      var C = s.map(function (x) { return mine ? E.DET[G.T[x.i].k] : E.FOE[G.F[x.f].k]; });
      FX.sound(mine ? "badge" : "lose");
      FX.banner(mine ? (s.length > 1 ? L("Cases solved!", "Phá được " + s.length + " Vụ án!") : L("Case solved!", "Phá được Vụ án!")) : s.length > 1 ? L("Crimes complete!", "Các tội ác hoàn thành!") : L("Crime complete!", "Tội ác hoàn thành!"), C.length > 1 ? C.map(function (c) { return esc(T(c.n)); }).join(" · ") : esc(T(C[0].n)) + ": " + esc(T(C[0].w)), mine ? "me" : "op");
    }
    await pause(many() ? 950 : 1300); if (G !== me) return false;
  }
  return G === me;
}
async function doAct(i, a, t) {
  if (!G || busy) return; var me = G, e = E.act(G, i, a, t);
  if (e) { flash(errText(e)); return; }
  busy = true; ui.ask = null; var ok = await show(me); if (!ok) return; busy = false;
  if (G.over) return finish();
  /* go on with the next detective who can still act */
  if ((a === "look" || a === "fight" || a === "guard") && !can(i)) { var nx = E.alive(G).filter(can)[0]; if (nx !== undefined) ui.sel = "d" + nx; }
  render();
}
function can(i) { return !E.can(G, i, "fight") || !E.can(G, i, "method"); }
async function endRound() {
  if (!G || busy || G.over) return; var me = G; busy = true; foeTurn = true; hurry = false; ui.ask = null;
  E.endTurn(G); if (!(await show(me))) return;
  await pause(180); if (G !== me) return;
  while (E.foeStep(G)) { if (!(await show(me))) return; await pause(many() ? 130 : 280); if (G !== me) return; if (G.over) return finish(); }
  E.nextRound(G); if (!(await show(me))) return; busy = foeTurn = hurry = false;
  if (G.over) return finish();
  if (ui.sel.charAt(0) === "d" && G.T[+ui.sel.slice(1)].hp <= 0) ui.sel = "d" + E.alive(G)[0];
  render(); if (K.on() && G.by) FX.banner(L("Round ", "Vòng ") + G.round, (G.by ? "🌀 " + esc(T(E.FOE[G.by].n)) + ": " : "") + E.SCENES[G.scene].e + " " + T(E.SCENES[G.scene].n) + (G.round >= G.net ? " · 🕸️" : ""), "me");
}
function finish() {
  busy = foeTurn = hurry = false; ui.ask = null; render();
  var w = G.over.win, b = $("brOver"), names = G.F.map(function (f) { return T(E.FOE[f.k].n); }).join(", "), cs = G.T.filter(function (d) { return d.solved; }).length;
  b.querySelector("h3").textContent = w ? L("🏆 Case closed!", "🏆 Khép lại vụ án!") : L("The villains got away", "Kẻ xấu đã trốn thoát");
  b.querySelector("p").textContent = (w ? L("You caught ", "Bạn đã bắt được ") + names + L(" in round ", " ở vòng ") + G.round + "." : L("All your detectives are out in round ", "Cả đội thám tử bị loại ở vòng ") + G.round + ".") + " " + L("Cases solved: ", "Số Vụ án phá được: ") + cs + " / " + G.T.length + ".";
  var c = G.ch !== undefined ? G.tale.ch[G.ch] : null, last = c && G.ch === G.tale.ch.length - 1;
  if (c && w && DONE[G.tale.id] < G.ch + 1) { DONE[G.tale.id] = G.ch + 1; keep(); }
  $("brTale").hidden = !c; $("brTale").textContent = c ? T(w ? c.win : c.lose) : "";
  if (c && w) b.querySelector("h3").textContent = last ? L("🏆 The end: ", "🏆 Hết truyện: ") + T(G.tale.title) : L("🏆 Chapter ", "🏆 Hoàn thành chương ") + (G.ch + 1) + L(" complete!", "!");
  $("brNext").hidden = !(c && w && !last); $("brAgain").className = "btn" + (c && w && !last ? " ghost" : "");
  line = null; if (c) { put($("brNarr"), narrHtml()); speak(T(w ? c.win : c.lose), true); } else say(w ? SAY.win : SAY.lose, 9);
  if (K.on()) FX.celebrate({ win: w, title: w ? L("Case closed!", "Phá án!") : L("They escaped…", "Chúng thoát rồi…"), sub: esc(names) });
  setTimeout(function () { b.hidden = false; }, FX.on() && K.on() ? FX.dur(w ? 2600 : 1900) : 0);
}
var flashT = null;
function flash(m) { var f = $("brFlash"); f.textContent = m; f.hidden = false; clearTimeout(flashT); flashT = setTimeout(function () { f.hidden = true; }, 2800); }

/* ---------- drawing ---------- */
function btn(label, a, err, cls) { return '<button type="button" class="btn ' + (cls || "ghost") + (err ? " off" : "") + '" data-a="' + a + '"' + (err ? ' aria-disabled="true" title="' + esc(errText(err)) + '"' : "") + ">" + label + "</button>"; }
/* a villain's plan as small chips: what it will do and to whom */
function planHtml(j) {
  var f = G.F[j]; if (f.hp <= 0 || G.over) return "";
  if (f.stun) return '<span class="br-plan"><i>💫</i></span>';
  if (E.hidden(G, j)) return '<span class="br-plan">' + f.plan.map(function () { return "<i>❓</i>"; }).join("") + "</span>";
  return '<span class="br-plan">' + f.plan.map(function (p) {
    var n = E.eff(G, p), who = p.i >= 0 && G.T[p.i] ? " <u>→ " + esc(first(T(E.DET[G.T[p.i].k].n))) + "</u>" : "";
    return "<i" + (p.t === "blast" ? ' class="big"' : "") + ">" + (p.t === "hit" ? "⚔️" + n + who : p.t === "blast" ? (n ? "💥" + n + who : "💥 " + L("will miss", "sẽ trượt")) : p.t === "stun" ? "💫" + n + who : p.t === "sweep" ? "⚔️" + n + " <u>→ " + L("all", "cả đội") + "</u>" : p.t === "steal" ? "🖐️ −" + n + "🔎" : p.t === "drag" ? "🌀 → " + E.SCENES[p.k].e + " ⚔️" + n : "🎯 " + L("aims", "ngắm")) + "</i>";
  }).join("") + "</span>";
}
function incoming(i) {
  return G.F.reduce(function (s, f, j) { return s + (f.hp <= 0 || f.stun || E.hidden(G, j) ? 0 : f.plan.reduce(function (q, p) { return q + (p.t === "sweep" || p.t === "drag" || p.i === i ? (p.t === "steal" ? 0 : E.eff(G, p)) : 0); }, 0)); }, 0);
}
function slot(kind, at, x, D) {
  var foe = kind === "f", ask = ui.ask, pick = ask && !E.can(G, ask.i, ask.a, at) && (foe ? ask.on === "foe" : ask.on === "ally"), out = x.hp <= 0, id = kind + at;
  var ready = !foe && !busy && !G.over && !out && can(at), inc = foe || out || G.over ? 0 : incoming(at);
  return '<button type="button" class="slot ch active' + (pick ? " pickable" : "") + (ui.sel === id ? " chosen" : "") + (ready ? " ready" : "") + (out ? " br-out" : !foe && !can(at) && !busy ? " br-done" : "") + (x.solved ? " br-solved" : "") + '" data-a="' + (pick ? "t:" + at : "sel:" + id) + '" data-u="' + id + '" data-z="s' + kind + '" data-s="0" aria-label="' + esc(T(D.n)) + ", " + x.hp + " / " + x.max + '"><span class="art"><i class="noart">' + esc(T(D.n)) + "</i>" + pic(D.im) + "</span>" +
    '<span class="plate"><b>' + esc(T(D.n)) + '</b><span class="br-hp' + (x.hp * 3 <= x.max ? " low" : "") + '"><i style="width:' + Math.round(100 * x.hp / x.max) + '%"></i><em>' + x.hp + " / " + x.max + "</em></span></span>" +
    (foe ? planHtml(at) : '<span class="br-tags">' + (x.solved ? "<i>⭐</i>" : "") + (x.stun ? "<i>💫</i>" : "") + (x.guard ? "<i>🛡️" + x.guard + "</i>" : "") + (!out && !E.can(G, at, "method") && !busy ? '<i class="on">✨</i>' : "") + "</span>" + (inc ? '<span class="br-inc">⚔️' + inc + "</span>" : "")) +
    (foe && (E.alibi(G, at) || x.solved || x.open) ? '<span class="br-tags">' + (x.open ? "<i>🔓</i>" : E.alibi(G, at) ? "<i>🛡️" + E.alibi(G, at) + "</i>" : "") + (x.solved ? "<i>⚠️</i>" : "") + "</span>" : "") + "</button>";
}
function render() {
  if (!G) return;
  var st = G, S = E.SCENES[st.scene], O = st.opts.map(function (k) { return E.SCENES[k]; }), dc = E.can(st, 0, "deduce"), sc = E.can(st, 0, "shift"), F = E.foes(st);
  K.mood(G, [{ sol: st.T.some(function (d) { return d.solved; }), mine: true, near: !st.over && F.length === 1 && st.F[F[0]].hp * 4 <= st.F[F[0]].max }, { sol: st.F.some(function (f) { return f.solved; }), mine: false, near: false }]);
  if (K.on()) SY.set($("brStage"), SKY[st.scene] || "moon");
  K.redraw($("brTable"), "royale", function () {
    put($("brFoes"), K.scene(st.F.map(function (f, j) { return slot("f", j, f, E.FOE[f.k]); })));
    put($("brTeam"), K.scene(st.T.map(function (d, i) { return slot("d", i, d, E.DET[d.k]); })));
    put($("brMid"), '<button type="button" class="br-scene" data-a="scenes" title="' + esc(T(S.n) + ". " + L("Detectives: ", "Thám tử: ") + T(S.d) + " " + L("Villains: ", "Kẻ xấu: ") + T(S.v)) + '"><i class="ic">' + S.e + "</i><div><b>" + T(S.n) + (st.by ? ' <em>🌀 ' + esc(T(E.FOE[st.by].n)) + "</em>" : "") + "</b>" + sides(S) + "</div></button>" +
      '<button type="button" class="btn ghost br-next' + (sc || busy ? " off" : "") + '" data-a="shift"' + (sc || busy ? ' aria-disabled="true" title="' + esc(errText(sc || "wait")) + '"' : "") + "><span>" + L("Change scene", "Đổi hiện trường") + "</span><small>" + "🔎" + E.shiftCost(st) + " · " + O[0].e + " " + L("or", "hoặc") + " " + O[1].e + "</small></button>" +
      '<div class="br-ev"><span class="mono">' + L("Evidence", "Chứng cứ") + '</span><b class="big" data-n="ev" data-c="' + st.ev + '">' + st.ev + "</b>" + K.crow(Math.min(st.ev, 12), Math.max(E.cost(st), Math.min(st.ev, 12))) + "</div>" +
      '<button type="button" class="btn ' + (dc || busy ? "ghost off" : "gold") + ' br-ded" data-a="deduce"' + (dc || busy ? ' aria-disabled="true" title="' + esc(errText(dc || "wait")) + '"' : "") + "><span>" + L("Deduction", "Suy luận chung") + "</span><small>🔎" + E.cost(st) + " → −" + E.RULES.deduceDmg + "</small></button>");
  });
  $("brStage").classList.toggle("five", st.T.length > 3);
  panel();
}
function panel() {
  var st = G, kind = ui.sel.charAt(0), at = +ui.sel.slice(1), x = (kind === "d" ? st.T : st.F)[at], net = st.net - st.round, h, b = "";
  put($("brTurn"), L("Round ", "Vòng ") + st.round + ' <small class="' + (net <= 0 ? "hot" : "") + '">🕸️ ' + (net > 0 ? L("net in ", "vây sau ") + net : L("closing: −", "đang siết: −") + (1 - net)) + "</small>");
  put($("brCard"), caseCard(kind, x.k, { at: at }));
  if (ui.ask) h = ui.ask.a === "shift" ? L("Where to?", "Đi đâu?") + (st.F.some(function (f, j) { return f.hp > 0 && f.plan.some(function (p) { return p.t === "drag"; }) && !E.hidden(st, j); }) ? "" : L(" The other scene comes next round.", " Hiện trường còn lại sẽ đến ở vòng sau.")) : L("Choose a target on the table.", "Chọn mục tiêu trên bàn.");
  else if (st.over) h = st.over.win ? L("Case closed!", "Khép lại vụ án!") : L("The villains got away.", "Kẻ xấu đã trốn thoát.");
  else if (busy) { var l = st.log[st.log.length - 1]; h = LANG === "vi" ? l.vi : l.en; }
  else h = E.alive(st).some(can) ? L("Each detective acts once a round. A lit method is free on top.", "Mỗi thám tử hành động một lần mỗi vòng. Ngón nghề đang sáng được dùng thêm miễn phí.") : L("Everyone has acted: end the round.", "Mọi người đã hành động: kết thúc vòng.");
  $("brStatus").textContent = h; put($("brNarr"), narrHtml());
  if (st.over) b = btn(L("Play again", "Chơi lại"), "again", "", "gold wide");
  else if (foeTurn) b = btn("⏩ " + L("Speed up", "Tua nhanh"), "hurry", hurry ? "wait" : "", "ghost wide");
  else if (ui.ask && ui.ask.a === "shift") b = st.opts.map(function (k, t) { var O = E.SCENES[k]; return '<button type="button" class="btn ghost wide br-go" data-a="go:' + t + '"><i>' + O.e + "</i><span><b>" + T(O.n) + "</b>" + sides(O) + "</span></button>"; }).join("") + btn(L("Cancel", "Hủy"), "cancel", "", "ghost wide");
  else if (ui.ask) b = btn(L("Cancel", "Hủy"), "cancel", "", "ghost wide");
  else {
    if (kind === "d") {
      var d = E.DET[x.k], w = busy ? "wait" : "", me = w || E.can(st, at, "method") || (d.aim === "ally" && !E.alive(st).some(function (i) { return !E.can(st, at, "method", i); }) ? "target" : "");
      b = btn("✨ " + L("Method", "Ngón nghề"), "method", me, me ? "ghost wide" : "gold wide") + btn("🔎 " + L("Investigate", "Điều tra") + " +" + (d.wit + (st.scene === "locked" ? 1 : 0)), "look", w || E.can(st, at, "look")) + btn("⚔️ " + L("Confront", "Đối đầu") + " " + E.power(st, at), "fight", w || E.can(st, at, "fight")) + btn("🛡️ " + L("Protect", "Bảo vệ") + " " + E.guardOf(st), "guard", w || E.can(st, at, "guard"));
    }
    b += btn("💡 " + L("Advice", "Gợi ý"), "advice", busy ? "wait" : "", "ghost adv") + btn(L("End round", "Kết thúc vòng"), "end", busy ? "wait" : "", E.alive(st).some(can) ? "ghost end" : "gold end");
  }
  put($("brBtns"), b); $("brPanel").classList.toggle("foe", kind === "f"); $("brPanel").classList.toggle("going", !!ui.ask && ui.ask.a === "shift");
}

/* ---------- events ---------- */
function start(i, a) {
  var aim = a === "fight" || a === "deduce" ? "foe" : a === "guard" ? "ally" : a === "method" ? E.DET[G.T[i].k].aim : "";
  if (!aim) { doAct(i, a); return; }
  var list = (aim === "foe" ? G.F : G.T).map(function (x, n) { return n; }).filter(function (n) { return !E.can(G, i, a, n); });
  if (aim === "foe" && list.length === 1) { doAct(i, a, list[0]); return; }
  if (!list.length) { flash(errText("target")); return; }
  ui.ask = { i: i, a: a, on: aim }; render();
}
$("brStage").addEventListener("click", function (e) {
  var b = e.target.closest("[data-a]"); if (!b || !G || b.closest(".ar-sheet")) return;
  if (b.getAttribute("aria-disabled") === "true") { if (b.title) flash(b.title); return; }
  var p = b.dataset.a.split(":"), a = p[0], at = +ui.sel.slice(1);
  if (a === "nextpage") { pageUp(PG + 1); return; } if (a === "skipstory") { closeStory(); return; }
  if (a === "voice") { FX.settings.voice = !speaks(); if (FX.settings.voice) FX.settings.sound = true; FX.save(); hush(); put($("brNarr"), narrHtml()); if (line) speak(T(line.t), true); return; }
  if (a === "sel") { ui.sel = p[1]; ui.ask = null; render(); }
  else if (a === "t") { var q = ui.ask; if (q) doAct(q.i, q.a, +p[1]); }
  else if (a === "scenes") K.sheet('<b class="ar-h">' + L("Scenes", "Hiện trường") + "</b>" + scenesHtml(), "wide");
  else if (a === "hurry") { hurry = true; render(); }
  else if (a === "cancel") { ui.ask = null; render(); }
  else if (a === "method" || a === "look" || a === "fight" || a === "guard") start(at, a);
  else if (a === "shift") { ui.ask = { i: 0, a: "shift", on: "" }; render(); }
  else if (a === "go") doAct(0, "shift", +p[1]);
  else if (a === "deduce") start(0, a);
  else if (a === "end") endRound();
  else if (a === "again") newGame();
  else if (a === "advice") {
    var v = E.advice(G); if (!v) { flash(L("Nothing better to do: end the round.", "Không còn nước nào tốt hơn: hãy kết thúc vòng.")); return; }
    var who = v.a === "deduce" || v.a === "shift" ? "" : T(E.DET[G.T[v.i].k].n) + ": ", what = { look: L("Investigate", "Điều tra"), fight: L("Confront", "Đối đầu"), guard: L("Protect", "Bảo vệ"), method: L("use the method", "dùng ngón nghề"), deduce: L("Lay out a Deduction", "Trình bày Suy luận chung"), shift: L("Change the scene", "Đổi hiện trường") }[v.a];
    var on = v.t === undefined ? "" : " → " + T(v.a === "shift" ? E.SCENES[G.opts[v.t]].n : v.a === "guard" || (v.a === "method" && E.DET[G.T[v.i].k].aim === "ally") ? E.DET[G.T[v.t].k].n : E.FOE[G.F[v.t].k].n);
    if (who) { ui.sel = "d" + v.i; render(); } flash("💡 " + who + what + on);
  }
});
document.addEventListener("keydown", function (e) { if (e.key === "Escape" && PG > -1) closeStory(); else if (e.key === "Escape" && ui.ask) { ui.ask = null; render(); } });
/* drag a detective onto a villain to Confront it, or onto a teammate to Protect them */
K.drag($("brTable"), function (n) {
  if (!G || busy || G.over) return null; var i = +n.dataset.u.slice(1), t = [];
  G.F.forEach(function (f, j) { if (!E.can(G, i, "fight", j)) t.push({ el: el("f" + j), run: function () { doAct(i, "fight", j); } }); });
  G.T.forEach(function (d, k) { if (k !== i && !E.can(G, i, "guard", k)) t.push({ el: el("d" + k), run: function () { doAct(i, "guard", k); } }); });
  return { targets: t };
});
$("brPlay").addEventListener("click", newGame);
$("brAgain").addEventListener("click", newGame);
$("brNext").addEventListener("click", function () {
  /* the last chapter needs two more detectives: back to the menu to choose them */
  CH = Math.min(G.tale.ch.length - 1, G.ch + 1); hush(); if (need() > TEAM.length) { G = null; K.leave(); menu(); $("brResume").hidden = true; $("brSetup").scrollIntoView({ block: "start" }); } else newGame();
});
$("brLook").addEventListener("click", function () { $("brOver").hidden = true; hush(); });
$("brResume").addEventListener("click", function () { openTable(); render(); if (PG > -1) pageUp(PG); });
document.addEventListener("conan-lang", function (e) { if (e.detail && e.detail.lang) LANG = e.detail.lang; hush(); menu(); if (PG > -1 && K.on()) pageUp(PG); $("brSceneList").innerHTML = scenesHtml(); if (G) render(); });
menu(); $("brSceneList").innerHTML = scenesHtml();
/* for checking from the browser console: BR.game() is the live battle */
window.BR = { E: E, voice: voice, game: function () { return G; }, busy: function () { return busy; } };
})();
