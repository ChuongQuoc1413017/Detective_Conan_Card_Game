/* Beika After Dark: the cards, detectives, foes, troubles and the three cases. All words are [English, Vietnamese].
   The engine and the page are in beika.js. Effects get (st, i, H): the game, the detective's number, and the engine's helpers. */
(function (root) {
"use strict";
/* the four skills */
var SK = { wit: { e: "🧠", n: ["Reasoning", "Suy luận"] }, will: { e: "🔥", n: ["Courage", "Dũng khí"] }, arm: { e: "👊", n: ["Strength", "Sức mạnh"] }, run: { e: "👟", n: ["Agility", "Nhanh nhẹn"] } };

/* ---- detectives. sk: skills; hp ❤️; nv 💙 calm; me: own ability; star: what 💡 does for them; deck: two of each, sig: own card, weak: own weakness ---- */
var DET = {
  conan: { n: ["Conan Edogawa", "Conan Edogawa"], im: "CT-D01/D01002", col: "blue", hp: 7, nv: 9, sk: { wit: 5, will: 3, arm: 1, run: 4 },
    me: ["Once a round, when you pass a Search by 2 or more, find 1 more clue.", "Mỗi vòng một lần, khi Tìm kiếm thành công dư từ 2, tìm thêm 1 manh mối."], star: { v: 1, t: ["+1, and draw 1 card.", "+1, và rút 1 lá."], go: function (st, i, H) { H.draw(st, i, 1); } },
    deck: ["agasa", "glasses", "watch", "kids", "shrank", "truth", "ranhit"], sig: "bowtie", weak: "wears" },
  heiji: { n: ["Heiji Hattori", "Heiji Hattori"], im: "CT-D02/D02002", col: "green", hp: 9, nv: 7, sk: { wit: 3, will: 3, arm: 4, run: 2 },
    me: ["When you beat a foe, find 1 clue where you are.", "Khi hạ một đối thủ, tìm 1 manh mối tại chỗ."], star: { v: 2, t: ["+2.", "+2."] },
    deck: ["kazuha", "bokken", "charm", "insight", "okita", "spirit", "bike"], sig: "cap", weak: "hothead" },
  kid: { n: ["Kid the Phantom Thief", "Siêu đạo chích Kid"], im: "CT-D03/D03002", col: "white", hp: 7, nv: 8, sk: { wit: 3, will: 2, arm: 2, run: 5 },
    me: ["Your first Slip away each round costs no action.", "Lần Lẩn tránh đầu tiên mỗi vòng không tốn hành động."], star: { v: 2, t: ["+2, and gain 1 🪙.", "+2, và nhận 1 🪙."], go: function (st, i, H) { H.cash(st, i, 1); } },
    deck: ["hakuba", "cardgun", "glider", "april", "ladies", "sleight", "makoto"], sig: "doves", weak: "nakamori" },
  akai: { n: ["Shuichi Akai", "Shuichi Akai"], im: "CT-D04/D04002", col: "red", hp: 9, nv: 8, sk: { wit: 2, will: 3, arm: 5, run: 2 },
    me: ["Once a round, when you pass a Fight by 2 or more, deal 1 more damage.", "Mỗi vòng một lần, khi Đối đầu thành công dư từ 2, gây thêm 1 sát thương."], star: { v: 2, t: ["+2.", "+2."] },
    deck: ["rifle", "jodie", "camel", "snipe", "passenger", "jeet", "dossier"], sig: "silver", weak: "akemi" },
  furuya: { n: ["Rei Furuya", "Rei Furuya"], im: "CT-D05/D05002", col: "yellow", hp: 8, nv: 8, sk: { wit: 4, will: 3, arm: 4, run: 3 },
    me: ["Once a round, discard a card from your hand to get 1 more action.", "Mỗi vòng một lần, bỏ một lá trên tay để có thêm 1 hành động."], quick: "card", star: { v: 1, t: ["+1, and draw 1 card.", "+1, và rút 1 lá."], go: function (st, i, H) { H.draw(st, i, 1); } },
    deck: ["kazami", "pistol", "private", "amurohit", "faces", "car", "sandwich"], sig: "badge", weak: "double" },
  haibara: { n: ["Ai Haibara", "Ai Haibara"], im: "CT-D01/D01012", col: "black", hp: 7, nv: 8, sk: { wit: 5, will: 4, arm: 1, run: 4 },
    me: ["Once a round, a detective in your place heals 1 ❤️ and 1 💙.", "Mỗi vòng một lần, một thám tử ở cùng chỗ hồi 1 ❤️ và 1 💙."], quick: "heal", star: { v: 2, t: ["+2.", "+2."] },
    deck: ["agasa", "watch", "dossier", "shrank", "calm", "truth", "spray"], sig: "antidote", weak: "scent" }
};
/* in every deck, two of each */
var COMMON = ["torch", "call", "nerve"];

/* ---- cards. t: ally / gear / event / skill / weak; c: cost; ic: skill icons (any = wild); up: always on; look: bonus to every Search;
   use: {a: fight / look / move / heal / dodge / cash / draw, act: 1 if it takes an action, n: how often, plus, dmg, sk, ease}; without n it works once a round; fast: takes no action ---- */
var CARDS = {
  /* everyone */
  torch: { n: ["Flashlight", "Đèn pin"], e: "🔦", t: "gear", c: 2, ic: { wit: 1 }, use: { a: "look", act: 1, n: 3, ease: 2 }, d: ["Search here with mystery 2 lower. 3 uses.", "Tìm kiếm với độ bí ẩn giảm 2. Dùng 3 lần."] },
  call: { n: ["A useful phone call", "Cuộc gọi hữu ích"], e: "📱", t: "event", c: 0, ic: {}, go: function (st, i, H) { H.cash(st, i, 3); }, d: ["Gain 3 🪙.", "Nhận 3 🪙."] },
  nerve: { n: ["Nerves of steel", "Tinh thần thép"], e: "🧊", t: "skill", ic: { will: 2, run: 1 }, win: "draw", d: ["If the test passes, draw 1 card.", "Nếu vượt qua thử thách, rút 1 lá."] },
  /* blue */
  agasa: { n: ["Hiroshi Agasa", "Tiến sĩ Agasa"], im: "CT-D01/D01008", t: "ally", c: 3, ic: { wit: 1 }, up: { wit: 1 }, hp: 1, nv: 2, d: ["+1 🧠.", "+1 🧠."] },
  glasses: { n: ["Tracking glasses", "Kính theo dõi"], e: "👓", t: "gear", c: 2, ic: { wit: 1, run: 1 }, look: 1, d: ["+1 on every Search.", "+1 cho mọi lần Tìm kiếm."] },
  watch: { n: ["Stun-gun wristwatch", "Đồng hồ gây mê"], e: "⌚", t: "gear", c: 2, ic: { wit: 1, arm: 1 }, use: { a: "fight", act: 1, n: 4, sk: "wit", plus: 0, dmg: 2 }, d: ["Fight with 🧠 instead of 👊, for 2 damage. 4 darts.", "Đối đầu bằng 🧠 thay cho 👊, gây 2 sát thương. Có 4 mũi kim."] },
  kids: { n: ["Ayumi Yoshida", "Ayumi Yoshida"], im: "CT-D01/D01009", t: "ally", c: 3, ic: { wit: 1, will: 1 }, hp: 1, nv: 2, use: { a: "clue", act: 1, n: 3 }, d: ["The Detective Boys help: find 1 clue here without a test. 3 uses.", "Đội thám tử nhí giúp sức: tìm 1 manh mối tại chỗ, không cần thử thách. Dùng 3 lần."] },
  shrank: { n: ["The great detective who shrank", "Đại thám tử bị teo nhỏ"], im: "CT-D01/D01014", t: "event", c: 1, ic: { wit: 2 }, need: "clue", go: function (st, i, H) { H.clue(st, i, 1); }, d: ["Find 1 clue here.", "Tìm 1 manh mối tại chỗ."] },
  truth: { n: ["Only one truth", "Sự thật chỉ có một"], im: "CT-D01/D01004", t: "skill", ic: { wit: 2 }, win: "clue", d: ["If a Search passes, find 1 more clue.", "Nếu Tìm kiếm thành công, tìm thêm 1 manh mối."] },
  ranhit: { n: ["Ran's strike", "Cú đánh của Ran"], im: "CT-D01/D01015", t: "event", c: 2, ic: { arm: 2 }, need: "foe", go: function (st, i, H, f) { H.hit(st, i, f, 2); }, d: ["Deal 2 damage to a foe here.", "Gây 2 sát thương lên một đối thủ tại chỗ."] },
  bowtie: { n: ["Voice-changing bow tie", "Nơ đổi giọng"], e: "🎀", t: "gear", c: 1, ic: { any: 2 }, use: { a: "dodge", n: 3 }, d: ["Free: a foe here lets go and loses its next attack. 3 uses.", "Miễn phí: một đối thủ tại chỗ buông bạn ra và mất đòn kế tiếp. Dùng 3 lần."] },
  spray: { n: ["Knockout spray", "Bình xịt gây ngủ"], e: "🧪", t: "gear", c: 2, ic: { run: 1, wit: 1 }, use: { a: "dodge", n: 2 }, d: ["Free: a foe here lets go and loses its next attack. 2 uses.", "Miễn phí: một đối thủ tại chỗ buông bạn ra và mất đòn kế tiếp. Dùng 2 lần."] },
  calm: { n: ["A calm voice", "Giọng nói điềm tĩnh"], im: "CT-D01/D01013", t: "event", c: 1, ic: { will: 2 }, fast: 1, go: function (st, i, H) { st.T.forEach(function (d, k) { if (!d.out && d.at === st.T[i].at) H.heal(st, k, 1, 2); }); }, d: ["Free: every detective here heals 1 ❤️ and 2 💙.", "Miễn phí: mọi thám tử tại chỗ hồi 1 ❤️ và 2 💙."] },
  antidote: { n: ["Prototype antidote", "Thuốc giải thử nghiệm"], e: "💊", t: "gear", c: 1, ic: { any: 2 }, use: { a: "heal", n: 3, hp: 2, nv: 1 }, d: ["Free, once a round: the most hurt detective here heals 2 ❤️ and 1 💙. 3 uses.", "Miễn phí, mỗi vòng một lần: thám tử bị thương nặng nhất tại chỗ hồi 2 ❤️ và 1 💙. Dùng 3 lần."] },
  /* green */
  kazuha: { n: ["Kazuha Toyama", "Kazuha Toyama"], im: "CT-D02/D02005", t: "ally", c: 3, ic: { will: 1 }, up: { will: 1, run: 1 }, hp: 2, nv: 2, d: ["+1 🔥 and +1 👟.", "+1 🔥 và +1 👟."] },
  bokken: { n: ["Wooden sword", "Kiếm gỗ"], e: "🗡️", t: "gear", c: 3, ic: { arm: 1 }, use: { a: "fight", act: 1, plus: 1, dmg: 2, every: 1 }, d: ["Fight with +1 👊, for 2 damage.", "Đối đầu với +1 👊, gây 2 sát thương."] },
  charm: { n: ["Lucky charm", "Bùa may mắn"], im: "CT-D02/D02014", t: "gear", free: 1, c: 1, ic: { will: 1 }, hp: 1, nv: 3, d: ["Takes harm in your place.", "Chịu tổn hại thay cho bạn."] },
  insight: { n: ["Heiji's insight", "Trực giác của Heiji"], im: "CT-D02/D02015", t: "event", c: 1, ic: { wit: 2 }, fast: 1, need: "clue", go: function (st, i, H) { H.clue(st, i, 1); }, d: ["Free: find 1 clue here.", "Miễn phí: tìm 1 manh mối tại chỗ."] },
  okita: { n: ["Soshi Okita", "Soshi Okita"], im: "CT-D02/D02007", t: "ally", c: 4, ic: { arm: 1 }, up: { arm: 1, wit: 1 }, hp: 2, nv: 1, d: ["+1 👊 and +1 🧠.", "+1 👊 và +1 🧠."] },
  spirit: { n: ["Naniwa spirit", "Khí phách Naniwa"], im: "CT-D02/D02003", t: "skill", ic: { arm: 2 }, win: "dmg", d: ["If a Fight passes, deal 1 more damage.", "Nếu Đối đầu thành công, gây thêm 1 sát thương."] },
  bike: { n: ["Motorbike", "Xe mô tô"], e: "🏍️", t: "gear", free: 1, c: 2, ic: { run: 1 }, use: { a: "move" }, d: ["Free, once a round: move to a neighboring place without being hit.", "Miễn phí, mỗi vòng một lần: di chuyển sang nơi kề bên mà không bị đánh."] },
  cap: { n: ["Heiji's cap", "Mũ của Heiji"], e: "🧢", t: "gear", free: 1, c: 2, ic: { any: 2 }, up: { wit: 1, arm: 1 }, d: ["Turn it around and get serious: +1 🧠 and +1 👊.", "Xoay mũ lại và nghiêm túc: +1 🧠 và +1 👊."] },
  /* white */
  hakuba: { n: ["Saguru Hakuba", "Saguru Hakuba"], im: "CT-D03/D03007", t: "ally", c: 3, ic: { wit: 1 }, up: { wit: 1 }, look: 1, hp: 1, nv: 2, d: ["+1 🧠, and +1 more on every Search.", "+1 🧠, và thêm +1 cho mọi lần Tìm kiếm."] },
  cardgun: { n: ["Card gun", "Súng bắn bài"], e: "🃏", t: "gear", c: 3, ic: { run: 1 }, use: { a: "fight", act: 1, n: 4, sk: "run", plus: 0, dmg: 2 }, d: ["Fight with 👟 instead of 👊, for 2 damage. 4 shots.", "Đối đầu bằng 👟 thay cho 👊, gây 2 sát thương. Bắn 4 lần."] },
  glider: { n: ["Hang glider", "Tàu lượn"], e: "🪂", t: "gear", free: 1, c: 2, ic: { run: 1 }, use: { a: "move", any: 1 }, d: ["Free, once a round: fly to any place you have seen. Foes here lose you.", "Miễn phí, mỗi vòng một lần: bay tới nơi bất kỳ đã khám phá. Đối thủ tại chỗ mất dấu bạn."] },
  april: { n: ["April Fool, you know...", "Cá tháng Tư mà..."], im: "CT-D03/D03015", t: "event", c: 1, ic: { run: 2 }, fast: 1, need: "foe", go: function (st, i, H) { H.foes(st, st.T[i].at).forEach(function (f) { H.dodge(st, f); }); }, d: ["Free: every foe here lets go and loses its next attack.", "Miễn phí: mọi đối thủ tại chỗ buông ra và mất đòn kế tiếp."] },
  ladies: { n: ["Ladies and gentlemen!", "Thưa quý bà, quý ông!"], im: "CT-D03/D03014", t: "event", c: 2, ic: { wit: 1, will: 1 }, need: "clue", go: function (st, i, H) { H.clue(st, i, 2); }, d: ["All eyes on you: find 2 clues here.", "Mọi ánh mắt đổ dồn: tìm 2 manh mối tại chỗ."] },
  sleight: { n: ["Sleight of hand", "Khéo tay"], im: "CT-D03/D03004", t: "skill", ic: { run: 1, wit: 1 }, win: "clue", d: ["If a Search passes, find 1 more clue.", "Nếu Tìm kiếm thành công, tìm thêm 1 manh mối."] },
  makoto: { n: ["Makoto Kyogoku", "Makoto Kyogoku"], im: "CT-D03/D03011", t: "ally", c: 4, ic: { arm: 2 }, up: { arm: 2 }, hp: 3, nv: 1, d: ["+2 👊.", "+2 👊."] },
  doves: { n: ["Doves and smoke", "Bồ câu và khói"], e: "🕊️", t: "event", c: 0, ic: { any: 2 }, fast: 1, go: function (st, i, H) { H.foes(st, st.T[i].at).forEach(function (f) { H.dodge(st, f); }); H.clue(st, i, 1); }, d: ["Free: every foe here lets go, and you find 1 clue.", "Miễn phí: mọi đối thủ tại chỗ buông ra, và bạn tìm 1 manh mối."] },
  /* red */
  rifle: { n: ["Sniper rifle", "Súng bắn tỉa"], e: "🎯", t: "gear", c: 4, ic: { arm: 1 }, use: { a: "fight", act: 1, n: 3, plus: 2, dmg: 3 }, d: ["Fight with +2 👊, for 3 damage. 3 shots.", "Đối đầu với +2 👊, gây 3 sát thương. Bắn 3 lần."] },
  jodie: { n: ["Jodie Starling", "Jodie Starling"], im: "CT-D04/D04010", t: "ally", c: 3, ic: { wit: 1 }, up: { wit: 1, will: 1 }, hp: 2, nv: 2, d: ["+1 🧠 and +1 🔥.", "+1 🧠 và +1 🔥."] },
  camel: { n: ["Andre Camel", "Andre Camel"], im: "CT-D04/D04013", t: "ally", c: 3, ic: { run: 1 }, up: { run: 1 }, hp: 4, nv: 1, d: ["+1 👟, and a very broad back.", "+1 👟, và tấm lưng rất rộng."] },
  snipe: { n: ["Akai's sniper shot", "Phát bắn của Akai"], im: "CT-D04/D04015", t: "event", c: 3, ic: { arm: 2 }, need: "far", go: function (st, i, H, f) { H.hit(st, i, f, 3); }, d: ["Deal 3 damage to a foe here or in a neighboring place.", "Gây 3 sát thương lên một đối thủ tại chỗ hoặc ở nơi kề bên."] },
  passenger: { n: ["The mysterious passenger", "Hành khách bí ẩn"], im: "CT-D04/D04014", t: "event", c: 1, ic: { run: 1, will: 1 }, fast: 1, go: function (st, i, H) { H.foes(st, st.T[i].at).filter(function (f) { return f.on === i; }).slice(0, 1).forEach(function (f) { H.dodge(st, f); }); H.draw(st, i, 1); }, d: ["Free: one foe lets go of you, and you draw 1 card.", "Miễn phí: một đối thủ buông bạn ra, và bạn rút 1 lá."] },
  jeet: { n: ["Jeet Kune Do", "Triệt quyền đạo"], im: "CT-D04/D04005", t: "skill", ic: { arm: 1, run: 1 }, win: "dmg", d: ["If a Fight passes, deal 1 more damage.", "Nếu Đối đầu thành công, gây thêm 1 sát thương."] },
  dossier: { n: ["Secret dossier", "Hồ sơ mật"], e: "📁", t: "gear", c: 2, ic: { wit: 1 }, use: { a: "look", act: 1, n: 3, ease: 1, more: 1 }, d: ["Search with mystery 1 lower and find 1 more clue. 3 uses.", "Tìm kiếm với độ bí ẩn giảm 1 và tìm thêm 1 manh mối. Dùng 3 lần."] },
  silver: { n: ["Silver bullet", "Viên đạn bạc"], e: "🥈", t: "event", c: 2, ic: { any: 2 }, need: "far", go: function (st, i, H, f) { H.hit(st, i, f, 5); }, d: ["Deal 5 damage to a foe here or in a neighboring place.", "Gây 5 sát thương lên một đối thủ tại chỗ hoặc ở nơi kề bên."] },
  /* yellow */
  kazami: { n: ["Yuya Kazami", "Yuya Kazami"], im: "CT-D05/D05009", t: "ally", c: 3, ic: { wit: 1 }, up: { wit: 1 }, hp: 2, nv: 1, use: { a: "cash" }, d: ["+1 🧠. Free, once a round: gain 1 🪙.", "+1 🧠. Miễn phí, mỗi vòng một lần: nhận 1 🪙."] },
  pistol: { n: ["Service pistol", "Súng công vụ"], e: "🔫", t: "gear", c: 3, ic: { arm: 1 }, use: { a: "fight", act: 1, n: 4, plus: 1, dmg: 2 }, d: ["Fight with +1 👊, for 2 damage. 4 shots.", "Đối đầu với +1 👊, gây 2 sát thương. Bắn 4 lần."] },
  "private": { n: ["Private Eye", "Thám tử tư"], im: "CT-D05/D05014", t: "event", c: 1, ic: { wit: 2 }, need: "clue", go: function (st, i, H) { H.clue(st, i, 1); H.draw(st, i, 1); }, d: ["Find 1 clue here and draw 1 card.", "Tìm 1 manh mối tại chỗ và rút 1 lá."] },
  amurohit: { n: ["Amuro's strike", "Cú đấm của Amuro"], im: "CT-D05/D05015", t: "event", c: 2, ic: { arm: 2 }, need: "foe", go: function (st, i, H, f) { H.hit(st, i, f, 2); if (f.hp > 0) H.dodge(st, f); }, d: ["Deal 2 damage to a foe here; it lets go of you.", "Gây 2 sát thương lên một đối thủ tại chỗ; hắn buông bạn ra."] },
  faces: { n: ["Three faces", "Ba khuôn mặt"], im: "CT-D05/D05004", t: "skill", ic: { any: 2 }, win: "", d: ["Fits any test.", "Hợp với mọi thử thách."] },
  car: { n: ["White sports car", "Xe thể thao trắng"], e: "🚗", t: "gear", free: 1, c: 2, ic: { run: 1 }, use: { a: "move" }, d: ["Free, once a round: move to a neighboring place without being hit.", "Miễn phí, mỗi vòng một lần: di chuyển sang nơi kề bên mà không bị đánh."] },
  sandwich: { n: ["Poirot's ham sandwiches", "Sandwich của Poirot"], e: "🥪", t: "gear", free: 1, c: 1, ic: { will: 1 }, use: { a: "heal", n: 3, hp: 1, nv: 1 }, d: ["Free, once a round: the most hurt detective here heals 1 ❤️ and 1 💙. 3 uses.", "Miễn phí, mỗi vòng một lần: thám tử bị thương nặng nhất tại chỗ hồi 1 ❤️ và 1 💙. Dùng 3 lần."] },
  badge: { n: ["Zero's orders", "Mệnh lệnh của Zero"], e: "🎖️", t: "gear", free: 1, c: 1, ic: { any: 2 }, up: { arm: 1, run: 1 }, look: 1, d: ["+1 👊, +1 👟, and +1 on every Search.", "+1 👊, +1 👟, và +1 cho mọi lần Tìm kiếm."] },
  /* bought with experience between cases */
  skate: { xp: 3, n: ["Turbo skateboard", "Ván trượt tăng tốc"], e: "🛹", t: "gear", free: 1, c: 1, ic: { run: 2 }, up: { run: 1 }, use: { a: "move" }, d: ["+1 👟. Free, once a round: move to a neighboring place without being hit.", "+1 👟. Miễn phí, mỗi vòng một lần: di chuyển sang nơi kề bên mà không bị đánh."] },
  ball: { xp: 3, n: ["Power shoes and a ball", "Giày tăng lực và quả bóng"], e: "⚽", t: "gear", c: 3, ic: { run: 1, arm: 1 }, use: { a: "fight", act: 1, n: 3, sk: "run", plus: 2, dmg: 3 }, d: ["Fight with 👟 +2, for 3 damage. 3 shots.", "Đối đầu bằng 👟 +2, gây 3 sát thương. Sút 3 lần."] },
  kuroda: { xp: 3, n: ["Hyoue Kuroda", "Hyoue Kuroda"], im: "CT-D05/D05005", t: "ally", c: 3, ic: { will: 1, arm: 1 }, up: { will: 1, arm: 1, wit: 1 }, hp: 3, nv: 3, d: ["+1 🧠, +1 🔥 and +1 👊.", "+1 🧠, +1 🔥 và +1 👊."] },
  vest: { xp: 2, n: ["Bulletproof vest", "Áo chống đạn"], e: "🦺", t: "gear", free: 1, c: 1, ic: { will: 1 }, hp: 4, nv: 0, d: ["Takes 4 ❤️ of harm in your place.", "Chịu thay bạn 4 ❤️ sát thương."] },
  solved: { xp: 2, n: ["The pieces fall into place", "Mọi mảnh ghép khớp lại"], e: "🧩", t: "skill", ic: { any: 3 }, win: "draw", d: ["Fits any test. If it passes, draw 1 card.", "Hợp với mọi thử thách. Nếu vượt qua, rút 1 lá."] },
  reveal: { xp: 3, n: ["The culprit is among us", "Thủ phạm ở ngay đây"], e: "👉", t: "event", c: 2, ic: { wit: 2 }, fast: 1, go: function (st, i, H) { H.clue(st, i, 2); H.doom(st, -1); }, d: ["Free: find 2 clues here and take 1 🪶 off the plan.", "Miễn phí: tìm 2 manh mối tại chỗ và bỏ 1 🪶 khỏi kế hoạch."] },
  /* weaknesses: they happen as soon as they are drawn */
  wears: { n: ["The antidote wears off", "Thuốc giải hết tác dụng"], e: "🥵", t: "weak", ic: {}, go: function (st, i, H) { H.hurt(st, i, 2, 0); }, d: ["Lose 2 ❤️.", "Mất 2 ❤️."] },
  hothead: { n: ["Hot-headed", "Nóng tính"], e: "💢", t: "weak", ic: {}, go: function (st, i, H) { H.drop(st, i, 2); }, d: ["Discard 2 cards at random.", "Bỏ ngẫu nhiên 2 lá trên tay."] },
  nakamori: { n: ["“Kid! You're under arrest!”", "“Kid! Ngươi đã bị bắt!”"], im: "CT-D03/D03006", t: "weak", ic: {}, go: function (st, i, H) { H.spawn(st, "ginzo", st.T[i].at); }, d: ["Inspector Nakamori appears in your place.", "Thanh tra Nakamori xuất hiện tại chỗ bạn."] },
  akemi: { n: ["Memory of Akemi", "Ký ức về Akemi"], e: "🥀", t: "weak", ic: {}, go: function (st, i, H) { H.hurt(st, i, 0, 2); }, d: ["Lose 2 💙.", "Mất 2 💙."] },
  "double": { n: ["A double life", "Cuộc sống hai mặt"], e: "🎭", t: "weak", ic: {}, go: function (st, i) { st.T[i].cash = 0; }, d: ["Lose all your 🪙.", "Mất toàn bộ 🪙."] },
  scent: { n: ["A traitor can't hide their scent", "Kẻ phản bội không giấu được mùi"], im: "CT-D07/D07022", t: "weak", ic: {}, go: function (st, i, H) { H.hurt(st, i, 0, 1); H.doom(st, 1); }, d: ["Lose 1 💙 and add 1 🪶 to the plan.", "Mất 1 💙 và thêm 1 🪶 vào kế hoạch."] }
};
/* bought with experience, but not a card */
var TRAIN = { hp: { xp: 2, e: "❤️", n: ["Karate lessons with Ran", "Học karate với Ran"], d: ["+2 ❤️ for the rest of the campaign.", "+2 ❤️ cho tới hết chiến dịch."] }, nv: { xp: 2, e: "💙", n: ["Tea at Café Poirot", "Trà ở quán Poirot"], d: ["+2 💙 for the rest of the campaign.", "+2 💙 cho tới hết chiến dịch."] } };

/* ---- foes. f: how hard to Fight; r: how hard to Slip away; hp (+per more for every detective); dmg ❤️; fear 💙; hunt: comes after you; far: shoots at neighboring places; acc: clues per detective to Accuse it ---- */
var FOE = {
  lookout: { n: ["Lookout in black", "Kẻ canh chừng áo đen"], e: "🕴️", f: 2, r: 2, hp: 2, dmg: 1, fear: 0, hunt: 1 },
  muscle: { n: ["Hired muscle", "Tay chân được thuê"], e: "🥷", f: 3, r: 2, hp: 3, dmg: 1, fear: 1 },
  hound: { n: ["Guard dog", "Chó canh"], e: "🐕", f: 2, r: 4, hp: 2, dmg: 1, fear: 1, hunt: 1 },
  ginzo: { n: ["Ginzo Nakamori", "Ginzo Nakamori"], im: "CT-D03/D03006", f: 3, r: 2, hp: 3, dmg: 0, fear: 1, hunt: 1 },
  culprit: { n: ["The hooded culprit", "Thủ phạm trùm đầu"], e: "👤", f: 3, r: 3, hp: 3, per: 2, dmg: 1, fear: 1, hunt: 1, vp: 1, boss: 1, acc: 2 },
  chianti: { n: ["Chianti", "Chianti"], im: "CT-D07/D07020", f: 3, r: 2, hp: 3, per: 1, dmg: 1, fear: 0, far: 1, vp: 1, mate: 1, acc: 2 },
  korn: { n: ["Korn", "Korn"], im: "CT-D07/D07021", f: 3, r: 3, hp: 3, per: 1, dmg: 1, fear: 0, far: 1, vp: 1, mate: 1, acc: 2 },
  vermouth: { n: ["Vermouth", "Vermouth"], im: "CT-D07/D07008", f: 3, r: 4, hp: 3, per: 1, dmg: 0, fear: 1, vp: 1, mate: 1, acc: 2 },
  vodka: { n: ["Vodka", "Vodka"], im: "CT-D07/D07012", f: 4, r: 2, hp: 4, dmg: 2, fear: 0, hunt: 1, vp: 1 },
  gin: { n: ["Gin", "Gin"], im: "CT-D07/D07004", f: 4, r: 4, hp: 4, per: 3, dmg: 2, fear: 1, hunt: 1, vp: 2, boss: 1 }
};

/* ---- troubles: one for every detective, every round. test: [skill, how hard]; fail(st, i, H, by how much) or go(st, i, H); foe: it is a person ---- */
var TROUBLE = {
  shot: { n: ["A shot from the dark", "Phát súng trong bóng tối"], e: "💥", test: ["run", 3], fail: function (st, i, H) { H.hurt(st, i, 2, 0); }, d: ["If you fail, lose 2 ❤️.", "Nếu thất bại, mất 2 ❤️."] },
  letter: { n: ["A chilling letter", "Bức thư lạnh gáy"], e: "✉️", test: ["will", 3], fail: function (st, i, H, by) { H.hurt(st, i, 0, Math.min(3, by)); }, d: ["Lose 1 💙 for each point you fail by, up to 3.", "Mất 1 💙 cho mỗi điểm bị thiếu, tối đa 3."] },
  trail: { n: ["A false trail", "Dấu vết giả"], e: "👣", test: ["wit", 3], fail: function (st, i, H) { if (st.T[i].clues) H.lose(st, i, 1); else H.hurt(st, i, 0, 1); }, d: ["If you fail, put 1 of your clues back here. No clues? Lose 1 💙.", "Nếu thất bại, trả lại 1 manh mối tại chỗ. Không có manh mối thì mất 1 💙."] },
  feather: { n: ["A black feather", "Chiếc lông vũ đen"], e: "🪶", go: function (st, i, H) { H.doom(st, 1); }, d: ["Add 1 🪶 to the plan.", "Thêm 1 🪶 vào kế hoạch."] },
  thief: { n: ["Pickpocket", "Kẻ móc túi"], e: "👛", go: function (st, i, H) { if (st.T[i].cash) st.T[i].cash = Math.max(0, st.T[i].cash - 2); else H.drop(st, i, 1); }, d: ["Lose 2 🪙. If you have none, discard a card at random.", "Mất 2 🪙. Nếu không có, bỏ ngẫu nhiên một lá."] },
  locked: { n: ["Locked in!", "Bị nhốt!"], e: "🔒", go: function (st, i) { st.T[i].slow = 1; }, d: ["You have 1 action less this round.", "Vòng này bạn ít hơn 1 hành động."] },
  blackout: { n: ["Blackout", "Mất điện"], e: "🔌", go: function (st, i) { st.L[st.T[i].at].dark = 2; }, d: ["This round, the mystery of your place is 2 higher.", "Vòng này, độ bí ẩn tại chỗ bạn tăng 2."] },
  crows: { n: ["The crows gather", "Đàn quạ tụ lại"], e: "🐦‍⬛", test: ["will", 4], fail: function (st, i, H) { H.hurt(st, i, 1, 1); }, d: ["If you fail, lose 1 ❤️ and 1 💙.", "Nếu thất bại, mất 1 ❤️ và 1 💙."] },
  lookout: { foe: "lookout" }, muscle: { foe: "muscle" }, hound: { foe: "hound" }, vodka: { foe: "vodka" }, chianti: { foe: "chianti" }, korn: { foe: "korn" }, vermouth: { foe: "vermouth" }
};

/* ---- twist bags ---- */
var BAG = {
  easy: ["1", "1", "0", "0", "0", "-1", "-1", "-1", "-2", "-2", "crow", "mask", "clock", "x", "star"],
  normal: ["1", "0", "0", "-1", "-1", "-1", "-2", "-2", "-3", "crow", "crow", "mask", "clock", "x", "star"],
  hard: ["0", "0", "-1", "-1", "-2", "-2", "-3", "-3", "-4", "crow", "crow", "mask", "mask", "clock", "clock", "x", "star"]
};
var hurtBy = function (d, f) { return function (st, i, H) { H.hurt(st, i, d, f); }; };

/* ---- places. art: a picture in assets/clues, or e; x, y: where it lies on the map (3 by 3); m: mystery; c: clues for every detective; to: neighbors;
   shut: opens later; vp: experience once it has no clues left; go: something to do there, once a round, for an action ---- */
var CAFE = { n: ["Have a coffee", "Uống cà phê"], d: ["Heal 1 ❤️ and 2 💙.", "Hồi 1 ❤️ và 2 💙."], go: function (st, i, H) { H.heal(st, i, 1, 2); } };
/* ---- cases. acts: need (clues for every detective), at (everyone must be there), beat (a foe), mates (catch the accomplices);
   plan: how many 🪶 each step takes; tok: what 🐦‍⬛, 🎭 and ⏰ do ---- */
var CASES = [
  { id: "message", ic: "📞", n: ["The midnight message", "Tin nhắn nửa đêm"],
    sum: ["Someone called the Mouri Agency at midnight and hung up after one word: “crow.” Find out who called, and who is after them.", "Ai đó gọi tới văn phòng Mouri lúc nửa đêm rồi cúp máy sau một từ: “quạ”. Hãy tìm ra ai đã gọi, và ai đang săn đuổi họ."],
    pages: [["At midnight the phone rings at the Mouri Agency. A frightened voice says one word, “crow”, and the line goes dead.", "Nửa đêm, điện thoại ở văn phòng Mouri reo. Một giọng hoảng sợ nói đúng một từ, “quạ”, rồi tắt ngấm."],
      ["The call came from a phone booth in Beika. Whoever made it is still out there, and somebody is following them. You have until dawn.", "Cuộc gọi đến từ một buồng điện thoại ở Beika. Người gọi vẫn còn ngoài kia, và có kẻ đang bám theo. Bạn có thời gian tới bình minh."]],
    L: {
      mouri: { n: ["Mouri Agency", "Văn phòng Mouri"], art: "mouri", x: 0, y: 1, m: 1, c: 1, to: ["poirot", "teitan"] },
      poirot: { n: ["Café Poirot", "Quán Poirot"], art: "poirot", x: 0, y: 0, m: 2, c: 1, to: ["mouri", "haido"], go: CAFE },
      teitan: { n: ["Teitan School", "Trường Teitan"], art: "teitan", x: 1, y: 1, m: 2, c: 2, to: ["mouri", "kudo", "haido"], vp: 1 },
      kudo: { n: ["Kudo residence", "Nhà Kudo"], art: "kudo", x: 2, y: 1, m: 4, c: 2, to: ["teitan", "agasa"], vp: 1 },
      agasa: { n: ["Agasa's house", "Nhà tiến sĩ Agasa"], art: "agasa", x: 2, y: 0, m: 2, c: 1, to: ["kudo", "haido"], go: { n: ["Borrow a gadget", "Mượn đồ nghề"], d: ["Draw 2 cards.", "Rút 2 lá."], go: function (st, i, H) { H.draw(st, i, 2); } } },
      haido: { n: ["Haido City Hotel", "Khách sạn Haido"], art: "haido", x: 1, y: 0, m: 3, c: 2, to: ["poirot", "teitan", "agasa"], vp: 1 }
    }, start: "mouri",
    acts: [
      { n: ["Who made the call?", "Ai đã gọi?"], need: 3, t: ["Collect clues about the caller.", "Thu thập manh mối về người gọi."], end: ["The caller is a bank clerk who saw something at the harbor. A hooded figure has been following them since yesterday.", "Người gọi là một nhân viên ngân hàng đã chứng kiến điều gì đó ở bến cảng. Một bóng người trùm đầu bám theo họ từ hôm qua."] },
      { n: ["The hiding place", "Nơi ẩn náu"], need: 2, t: ["Find out where the clerk is hiding.", "Tìm nơi người nhân viên đang trốn."], end: ["The clerk is at the Haido City Hotel, and so is the hooded figure!", "Người nhân viên đang ở khách sạn Haido, và kẻ trùm đầu cũng vậy!"], go: function (st, H) { H.spawn(st, "culprit", "haido"); } },
      { n: ["Unmask the culprit", "Lật mặt thủ phạm"], beat: "culprit", t: ["Beat the hooded culprit, or Accuse them with 2 clues per detective.", "Hạ thủ phạm trùm đầu, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."],
        pick: { t: ["Under the hood is a small-time crook, shaking with fear. “They'll kill me if I talk,” they whisper.", "Dưới lớp mũ là một tên trộm vặt đang run rẩy. “Chúng sẽ giết tôi nếu tôi khai,” hắn thì thầm."], o: [
          { n: ["Hand them to the police", "Giao cho cảnh sát"], d: ["Inspector Megure will remember this: everyone starts the next cases with 2 🪙 more.", "Thanh tra Megure sẽ ghi nhớ: mọi người bắt đầu các vụ sau với thêm 2 🪙."], mark: "police" },
          { n: ["Promise protection for a name", "Hứa bảo vệ để đổi lấy một cái tên"], d: ["Everyone starts the next case with 1 clue, but a 🐦‍⬛ joins your bag.", "Mọi người bắt đầu vụ sau với 1 manh mối, nhưng một 🐦‍⬛ vào túi của bạn."], mark: "talk" }] } }],
    plan: [
      { n: ["Footsteps behind you", "Tiếng bước chân sau lưng"], d: 6, end: ["Someone cut the phone lines. A man in black steps out of an alley.", "Có kẻ đã cắt dây điện thoại. Một người áo đen bước ra từ con hẻm."], go: function (st, H) { H.alive(st).forEach(function (i) { H.hurt(st, i, 0, 1); }); var a = H.alive(st)[0]; if (a !== undefined) H.spawn(st, "muscle", st.T[a].at); } },
      { n: ["Before the sun comes up", "Trước khi mặt trời mọc"], d: 7, lose: 1 }],
    enc: { shot: 2, letter: 2, trail: 2, feather: 2, thief: 2, locked: 1, blackout: 2, lookout: 3, muscle: 1, hound: 1 },
    tok: { crow: { v: function (st, i, H) { return -Math.max(1, H.foes(st, st.T[i].at).length); }, t: ["−1 for each foe here (at least −1).", "−1 cho mỗi đối thủ tại chỗ (ít nhất −1)."] }, mask: { v: -2, t: ["−2. If you fail, lose 1 💙.", "−2. Nếu thất bại, mất 1 💙."], fail: hurtBy(0, 1) }, clock: { v: -3, t: ["−3.", "−3."] } },
    win: ["The clerk is safe, and one thing is clear: the crook worked for people who call themselves by the names of drinks.", "Người nhân viên đã an toàn, và một điều rõ ràng: tên trộm làm việc cho những kẻ gọi nhau bằng tên các loại rượu."],
    lose: ["By morning the hotel room is empty. All that is left is a black feather on the pillow. But you know they were here.", "Sáng ra, căn phòng khách sạn trống không. Chỉ còn một chiếc lông vũ đen trên gối. Nhưng bạn biết chúng đã ở đây."] },

  { id: "masks", ic: "🎭", n: ["Three masks at the museum", "Ba mặt nạ ở bảo tàng"],
    sum: ["Three members of the Organization hide among the guests of a masked ball. Catch as many as you can before the last dance.", "Ba thành viên Tổ chức lẩn trong đám khách của vũ hội hóa trang. Hãy bắt càng nhiều càng tốt trước điệu nhảy cuối."],
    pages: [["The trail leads to a masked ball at the Beika Museum. Three of the guests are members of the Black Organization, here to steal a list of names.", "Dấu vết dẫn tới một vũ hội hóa trang ở bảo tàng Beika. Ba vị khách là người của Tổ chức Áo đen, tới để đánh cắp một danh sách."],
      ["You don't need to catch all three tonight. But everyone who gets away will be waiting for you later.", "Bạn không cần bắt cả ba trong đêm nay. Nhưng kẻ nào thoát được sẽ chờ bạn về sau."]],
    L: {
      hall: { n: ["Museum hall", "Sảnh bảo tàng"], art: "museum", x: 1, y: 1, m: 2, c: 1, to: ["gem", "garden", "passage", "street"] },
      gem: { n: ["Gem room", "Phòng đá quý"], e: "💎", x: 1, y: 0, m: 4, c: 2, to: ["hall", "roof"], vp: 1 },
      roof: { n: ["Rooftop", "Sân thượng"], e: "🌙", x: 2, y: 0, m: 3, c: 1, to: ["gem", "garden"], vp: 1 },
      garden: { n: ["Statue garden", "Vườn tượng"], e: "🗿", x: 2, y: 1, m: 2, c: 2, to: ["hall", "roof"] },
      passage: { n: ["Secret passage", "Lối đi bí mật"], art: "passage", x: 0, y: 0, m: 3, c: 2, to: ["hall", "street"], vp: 1 },
      street: { n: ["Café across the street", "Quán cà phê đối diện"], art: "poirot", x: 0, y: 1, m: 1, c: 1, to: ["hall", "passage"], go: CAFE }
    }, start: "hall",
    acts: [
      { n: ["Behind the masks", "Sau những chiếc mặt nạ"], need: 3, t: ["Find out who the three guests are.", "Tìm ra ba vị khách đó là ai."], end: ["Chianti is in the garden, Korn is on the roof, and the lady by the gems has a very familiar smile: Vermouth.", "Chianti ở trong vườn, Korn trên sân thượng, và quý cô cạnh những viên đá quý có nụ cười rất quen: Vermouth."], go: function (st, H) { H.spawn(st, "chianti", "garden"); H.spawn(st, "korn", "roof"); H.spawn(st, "vermouth", "gem"); } },
      { n: ["The last dance", "Điệu nhảy cuối"], mates: 3, t: ["Catch all three: beat them, or Accuse them with 2 clues per detective. With two, you may already leave as winners.", "Bắt cả ba: hạ gục, hoặc Tố cáo bằng 2 manh mối mỗi thám tử. Bắt được hai là đã có thể ra về với chiến thắng."] }],
    plan: [
      { n: ["The first waltz", "Điệu waltz đầu tiên"], d: 6, end: ["The lights flicker. The guards at the doors are not museum guards.", "Đèn nhấp nháy. Những người gác cửa không phải bảo vệ bảo tàng."], go: function (st, H) { H.spawn(st, "lookout", "hall"); H.spawn(st, "muscle", "street"); } },
      { n: ["Midnight bells", "Chuông nửa đêm"], d: 6, end: ["Midnight. The guests take off their masks, except for a few.", "Nửa đêm. Khách khứa tháo mặt nạ, trừ một vài người."], go: function (st, H) { H.alive(st).forEach(function (i) { H.hurt(st, i, 0, 1); }); } },
      { n: ["Cars are waiting", "Xe đang chờ"], d: 5, lose: 1 }],
    enc: { shot: 2, letter: 2, trail: 3, feather: 2, thief: 2, blackout: 2, locked: 1, crows: 1, lookout: 2, muscle: 1 },
    tok: { crow: { v: function (st) { return -Math.max(1, 3 - st.caught.length); }, t: ["−1 for each accomplice still free.", "−1 cho mỗi đồng bọn còn tự do."] }, mask: { v: -2, t: ["−2. If you fail, put 1 of your clues back here.", "−2. Nếu thất bại, trả lại 1 manh mối tại chỗ."], fail: function (st, i, H) { H.lose(st, i, 1); } }, clock: { v: -3, t: ["−3. If you fail, lose 1 ❤️.", "−3. Nếu thất bại, mất 1 ❤️."], fail: hurtBy(1, 0) } },
    win: ["The list of names is safe. In a lining of a coat you find a ticket: Tropical Land, tomorrow night, signed “G”.", "Danh sách đã an toàn. Trong lớp lót một chiếc áo khoác, bạn tìm thấy tấm vé: Tropical Land, tối mai, ký tên “G”."],
    lose: ["The black cars drive off with the list. Someone dropped a ticket on the steps: Tropical Land, tomorrow night, signed “G”.", "Những chiếc xe đen chở danh sách đi mất. Ai đó đánh rơi một tấm vé trên bậc thềm: Tropical Land, tối mai, ký tên “G”."] },

  { id: "wheel", ic: "🎡", n: ["The last ride at Tropical Land", "Chuyến cuối ở Tropical Land"],
    sum: ["There is a bomb in the park where it all began, and Gin is here to see it go off.", "Có một quả bom trong công viên nơi mọi chuyện bắt đầu, và Gin ở đây để xem nó nổ."],
    pages: [["Tropical Land, after closing time. This is where a high-school detective once followed a man in black, and woke up as a child.", "Tropical Land, sau giờ đóng cửa. Đây là nơi một thám tử trung học từng bám theo một người áo đen, rồi tỉnh dậy trong hình hài đứa trẻ."],
      ["Somewhere in the dark, a bomb is ticking. And somewhere in the dark, Gin lights a cigarette and waits.", "Đâu đó trong bóng tối, một quả bom đang đếm giờ. Và đâu đó trong bóng tối, Gin châm một điếu thuốc rồi chờ đợi."]],
    L: {
      gate: { n: ["Park gate", "Cổng công viên"], art: "tropical", x: 0, y: 1, m: 1, c: 1, to: ["carousel", "maze"] },
      carousel: { n: ["Carousel", "Vòng quay ngựa gỗ"], e: "🎠", x: 0, y: 0, m: 2, c: 2, to: ["gate", "coaster"] },
      maze: { n: ["Mirror maze", "Mê cung gương"], e: "🪞", x: 1, y: 1, m: 4, c: 2, to: ["gate", "coaster", "wheel"], vp: 1 },
      coaster: { n: ["Mystery Coaster", "Tàu lượn Bí ẩn"], e: "🎢", x: 1, y: 0, m: 3, c: 2, to: ["carousel", "maze", "tunnel"], vp: 1 },
      tunnel: { n: ["Service tunnel", "Đường hầm kỹ thuật"], art: "passage", x: 2, y: 0, m: 3, c: 1, to: ["coaster", "wheel"], vp: 1 },
      wheel: { n: ["Ferris wheel", "Vòng đu quay"], e: "🎡", x: 2, y: 1, m: 3, c: 1, to: ["maze", "tunnel"], shut: 1 }
    }, start: "gate",
    acts: [
      { n: ["Tick, tock", "Tích, tắc"], need: 3, t: ["Find out where the bomb is.", "Tìm ra vị trí quả bom."], end: ["The bomb is in the top cabin of the Ferris wheel. The way there is open.", "Quả bom ở cabin cao nhất của vòng đu quay. Đường tới đó đã mở."], open: ["wheel"] },
      { n: ["Red wire, blue wire", "Dây đỏ, dây xanh"], need: 1, at: "wheel", t: ["Bring the clues to the Ferris wheel and defuse the bomb.", "Mang manh mối tới vòng đu quay và gỡ bom."], end: ["The clock stops with four seconds left. Slow applause comes from the dark: Gin.", "Đồng hồ dừng khi còn bốn giây. Tiếng vỗ tay chậm rãi vang lên từ bóng tối: Gin."], go: function (st, H) { H.spawn(st, "gin", "maze"); },
        },
      { n: ["Face to face with Gin", "Mặt đối mặt với Gin"], beat: "gin", or: { need: 2, at: "gate" }, t: ["Beat Gin, or get everyone to the park gate with 2 clues per detective as proof.", "Hạ Gin, hoặc đưa mọi người ra cổng cùng 2 manh mối mỗi thám tử làm bằng chứng."] }],
    plan: [
      { n: ["The park is closed", "Công viên đã đóng cửa"], d: 6, end: ["All the rides start at once, without a single visitor.", "Mọi trò chơi cùng khởi động, dù không có một vị khách nào."], go: function (st, H) { H.alive(st).forEach(function (i) { H.hurt(st, i, 0, 1); }); H.spawn(st, "lookout", "carousel"); } },
      { n: ["Fireworks", "Pháo hoa"], d: 6, end: ["A black Porsche rolls through the gate. Vodka gets out.", "Một chiếc Porsche đen lăn qua cổng. Vodka bước xuống."], go: function (st, H) { H.spawn(st, "vodka", "gate"); } },
      { n: ["Four seconds left", "Còn bốn giây"], d: 7, lose: 1 }],
    enc: { shot: 3, letter: 2, trail: 1, feather: 2, thief: 1, blackout: 2, locked: 1, crows: 2, lookout: 2, hound: 1, muscle: 1 },
    tok: { crow: { v: -2, t: ["−2. If you fail, lose 1 💙.", "−2. Nếu thất bại, mất 1 💙."], fail: hurtBy(0, 1) }, mask: { v: -2, t: ["−2.", "−2."] }, clock: { v: function (st) { return -(st.plan + 2); }, t: ["−2, and 1 more for each step of the plan behind you.", "−2, thêm −1 cho mỗi bước kế hoạch đã qua."] } },
    win: ["The sun comes up over Beika. The children will ride the Ferris wheel this morning and never know.", "Mặt trời lên trên Beika. Sáng nay bọn trẻ sẽ lên vòng đu quay mà chẳng hề hay biết."],
    safe: ["The bomb is silent, but you can't stop Gin. When help arrives, there is only an empty path and the sound of a car driving away.", "Quả bom đã im lặng, nhưng bạn không cản được Gin. Khi cứu viện tới, chỉ còn con đường vắng và tiếng xe xa dần."],
    lose: ["You get out of the park just before the flash. Gin is gone. But so is his secret: now you know his face, and he knows it.", "Bạn thoát khỏi công viên ngay trước ánh chớp. Gin đã biến mất. Nhưng bí mật của hắn cũng vậy: giờ bạn biết mặt hắn, và hắn biết điều đó."] }
];
/* the last page of a campaign. The first one whose when() fits is the ending. c: what the campaign was like:
   won (cases solved), last (the last case was solved), gin (beaten), safe (the bomb was defused), caught (accomplices), first (case one solved), talk (the crook was protected);
   mood: best / good / mixed / bad; hint: shown until the ending has been found */
var ENDS = [
  { id: "truth", ic: "🌟", mood: "best", when: function (c) { return c.last && c.gin && c.caught === 3 && c.first; }, n: ["Only one truth", "Sự thật chỉ có một"], hint: ["A secret ending: leave nobody free.", "Kết thúc bí mật: không để ai thoát."],
    t: ["Chianti, Korn, Vermouth and now Gin: not one of them got away. Somewhere a man they call “that person” crosses Beika off the map, and at the Mouri Agency a small detective finally sleeps until noon.", "Chianti, Korn, Vermouth và giờ là Gin: không một ai trốn thoát. Ở đâu đó, kẻ được gọi là “người đó” gạch Beika khỏi bản đồ, còn ở văn phòng Mouri, một thám tử nhí cuối cùng cũng được ngủ tới trưa."] },
  { id: "witness", ic: "🤝", mood: "good", when: function (c) { return c.last && !c.gin && c.talk; }, n: ["A promise kept", "Lời hứa được giữ"], hint: ["Protect someone, then bring back proof.", "Hãy bảo vệ một người, rồi mang bằng chứng về."],
    t: ["Proof alone was not enough. Then the crook you protected walks into the police station, still shaking, and tells everything. By evening Gin's face is on every screen in the country.", "Chỉ bằng chứng thôi thì chưa đủ. Rồi tên trộm mà bạn từng bảo vệ bước vào đồn cảnh sát, vẫn còn run rẩy, và khai hết mọi chuyện. Tới tối, gương mặt Gin hiện trên mọi màn hình cả nước."] },
  { id: "gin", ic: "🚬", mood: "good", when: function (c) { return c.last && c.gin; }, n: ["The last cigarette", "Điếu thuốc cuối cùng"], hint: ["Beat Gin.", "Hãy hạ Gin."],
    t: ["Gin says nothing in the police car. He only looks at the Ferris wheel and smiles, because some of his friends are still out there. But tonight Beika is safe, and Megure buys everyone coffee at Poirot.", "Trong xe cảnh sát, Gin không nói lời nào. Hắn chỉ nhìn vòng đu quay và mỉm cười, vì vài đồng bọn vẫn còn ngoài kia. Nhưng đêm nay Beika bình yên, và Megure mời mọi người cà phê ở Poirot."] },
  { id: "proof", ic: "📸", mood: "good", when: function (c) { return c.last; }, n: ["The photograph", "Tấm ảnh"], hint: ["Get out of the park with proof.", "Hãy rời công viên cùng bằng chứng."],
    t: ["You ran, and you were right to run. In your pocket is the first clear photograph of Gin that anyone has ever taken. He got away, but he can never again walk down a street without looking back.", "Bạn đã bỏ chạy, và làm thế là đúng. Trong túi bạn là tấm ảnh rõ nét đầu tiên từng có về Gin. Hắn đã thoát, nhưng từ nay không thể bước ra phố mà không ngoái nhìn."] },
  { id: "gone", ic: "🌫️", mood: "mixed", when: function (c) { return c.safe; }, n: ["Smoke in the wind", "Khói tan trong gió"], hint: ["Save the park, but lose Gin.", "Cứu được công viên, nhưng để mất Gin."],
    t: ["The bomb never went off, and nobody will ever know how close it was. Gin is gone. All that is left is a cigarette, still warm, on the edge of a bench.", "Quả bom không nổ, và sẽ chẳng ai biết nó đã gần tới mức nào. Gin biến mất. Chỉ còn lại một điếu thuốc vẫn còn ấm trên mép ghế."] },
  { id: "ring", ic: "⛓️", mood: "mixed", when: function (c) { return c.caught > 1; }, n: ["The price of a night", "Cái giá của một đêm"], hint: ["Catch accomplices, but lose the park.", "Bắt được đồng bọn, nhưng để mất công viên."],
    t: ["The Ferris wheel burns above the empty park. Nobody was hurt, but nobody cheers. At least the people you caught at the museum will not be there the next time.", "Vòng đu quay bốc cháy phía trên công viên vắng người. Không ai bị thương, nhưng cũng chẳng ai reo mừng. Ít nhất những kẻ bạn bắt ở bảo tàng sẽ không có mặt vào lần tới."] },
  { id: "fire", ic: "🔥", mood: "bad", when: function (c) { return c.won > 0; }, n: ["Fire over Tropical Land", "Lửa trên Tropical Land"], hint: ["The bomb goes off.", "Quả bom phát nổ."],
    t: ["The whole city sees the flash. The park was empty, the news says, and it was an accident, the news says. You know better, and so does the man in the black Porsche.", "Cả thành phố nhìn thấy ánh chớp. Bản tin nói công viên không có người, bản tin nói đó là tai nạn. Bạn biết không phải vậy, và người đàn ông trong chiếc Porsche đen cũng biết."] },
  { id: "crows", ic: "🐦‍⬛", mood: "bad", when: function () { return true; }, n: ["The city of crows", "Thành phố của quạ"], hint: ["Lose everything.", "Mất tất cả."],
    t: ["Three nights, and three times they were faster. Black feathers lie on the steps of the Mouri Agency every morning now. Conan picks up the first one and puts it in an envelope. This is not over.", "Ba đêm, và cả ba lần chúng đều nhanh hơn. Giờ đây sáng nào cũng có lông vũ đen trên bậc thềm văn phòng Mouri. Conan nhặt chiếc đầu tiên và bỏ vào phong bì. Chuyện này chưa kết thúc."] }
];
/* ---- no two nights are alike: each case of the first campaign has one of these, something good and something bad. What they do is in beika-engine.js (st.omen) ---- */
var OMEN = {
  fog: { e: "🌫️", sc: "mist", n: ["Thick fog", "Sương mù dày đặc"], d: ["Tonight 👟 Slip away is 2 easier, but 👊 Fight is 1 harder.", "Đêm nay 👟 Lẩn tránh dễ hơn 2, nhưng 👊 Đối đầu khó hơn 1."] },
  moon: { e: "🌕", sc: "moon", n: ["Full moon", "Đêm trăng tròn"], d: ["Every place has 1 less mystery 🌫️, but the plan starts with 2 🪶.", "Mọi địa điểm bớt 1 độ bí ẩn 🌫️, nhưng kế hoạch bắt đầu với 2 🪶."] },
  fair: { e: "🏮", sc: "fair", n: ["Night market", "Chợ đêm"], d: ["Every detective starts with 2 more 🪙, but ordinary foes have 1 more ❤️ in the crowd.", "Mỗi thám tử bắt đầu với thêm 2 🪙, nhưng đối thủ thường có thêm 1 ❤️ giữa đám đông."] },
  press: { e: "📰", sc: "night", n: ["Reporters everywhere", "Phóng viên khắp nơi"], d: ["Solving the case gives 1 more ⭐, but the plan starts with 2 🪶.", "Phá được vụ án nhận thêm 1 ⭐, nhưng kế hoạch bắt đầu với 2 🪶."] },
  dark: { e: "🔦", sc: "dark", n: ["Power cut", "Mất điện"], d: ["Foes with 👁️ can't find you all night, but every place has 1 more mystery 🌫️ for 2 rounds.", "Đối thủ có 👁️ không tìm được bạn suốt đêm, nhưng mọi địa điểm thêm 1 độ bí ẩn 🌫️ trong 2 vòng đầu."] },
  rain: { e: "🌧️", sc: "rain", n: ["Quiet before the storm", "Yên lặng trước cơn bão"], d: ["The first round brings no troubles, but two more 🐦‍⬛ are in the bag.", "Vòng đầu tiên không có rắc rối, nhưng trong túi có thêm hai 🐦‍⬛."] }
};
/* ---- an extra goal for each of those cases: 1 ⭐ more if the case is solved as well. p: [how far, how much] ---- */
var AIM = {
  whole: { e: "🤝", n: ["Nobody left behind", "Không ai bị bỏ lại"], d: ["Solve the case with every detective still on their feet and calm: at least 4 ❤️ and 4 💙 each.", "Phá án khi mọi thám tử vẫn vững vàng: mỗi người còn ít nhất 4 ❤️ và 4 💙."], p: function (st) { return [st.T.filter(function (d) { return !d.out && d.hp > 3 && d.nv > 3; }).length, st.T.length]; } },
  clean: { e: "🔎", n: ["No stone unturned", "Không bỏ sót điều gì"], d: ["Find every clue in 4 places.", "Tìm hết manh mối ở 4 địa điểm."], p: function (st) { return [Math.min(4, Object.keys(st.L).filter(function (k) { return st.L[k].seen && !st.L[k].clues; }).length), 4]; } },
  brave: { e: "👊", n: ["A lesson for the crows", "Bài học cho lũ quạ"], d: ["Beat or accuse 2 foes, and 1 more for each detective.", "Hạ hoặc tố cáo 2 đối thủ, thêm 1 cho mỗi thám tử."], p: function (st) { var n = 2 + st.T.length; return [Math.min(n, st.beaten.length), n]; } },
  ahead: { e: "⏱️", n: ["One step ahead", "Nhanh hơn một bước"], d: ["Solve the case within 8 rounds.", "Phá án trong 8 vòng chơi."], p: function (st) { return [st.round < 9 ? 1 : 0, 1]; } }
};
root.BEIKA = { OMEN: OMEN, AIM: AIM, SK: SK, DET: DET, COMMON: COMMON, CARDS: CARDS, TRAIN: TRAIN, FOE: FOE, TROUBLE: TROUBLE, BAG: BAG, CASES: CASES, ENDS: ENDS };
})(typeof window === "undefined" ? globalThis : window);
