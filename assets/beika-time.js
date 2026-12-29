/* One Case, Three Times: the second campaign of Beika After Dark. Three groups of detectives work on the same case in the same places, ten years
   ago, today and ten years from now. Every time is an ordinary game of beika-engine.js; this file holds the story, the maps, and the rules that join
   the three games: ripples from the past, the time radio from the future, capsules, paradoxes, and the accusation at the end. No page code here. */
(function (root) {
"use strict";
if (typeof require === "function" && !root.BeikaEngine) require("./beika-engine.js");
var E = root.BeikaEngine, D = E.D, H = E.H, LIMIT = 3;

/* ---------- people and things of this story ---------- */
/* the people who get in the way here are not the first campaign's */
D.FOE.watcher = { n: ["Watcher in a gray raincoat", "Kẻ theo dõi áo mưa xám"], e: "🧥", f: 2, r: 2, hp: 2, dmg: 1, fear: 0, hunt: 1 };
D.FOE.smuggler = { n: ["Smuggler", "Kẻ buôn lậu"], e: "🏴‍☠️", f: 3, r: 2, hp: 3, dmg: 1, fear: 1 };
D.TROUBLE.watcher = { foe: "watcher" }; D.TROUBLE.smuggler = { foe: "smuggler" };
D.TROUBLE.tick = { n: ["The clock ticks louder", "Tiếng tích tắc to dần"], e: "⏰", go: D.TROUBLE.feather.go, d: ["Add 1 🪶 to the plan.", "Thêm 1 🪶 vào kế hoạch."] };
D.FOE.shadow = { n: ["Shadow out of time", "Bóng ma thời gian"], e: "🌀", f: 3, r: 3, hp: 2, dmg: 0, fear: 1, hunt: 1 };
D.FOE.drone = { n: ["Patrol drone", "Máy bay tuần tra"], e: "🛸", f: 2, r: 3, hp: 2, dmg: 1, fear: 0, hunt: 1 };
D.FOE.robot = { n: ["Security robot", "Người máy bảo vệ"], e: "🤖", f: 3, r: 2, hp: 3, dmg: 1, fear: 1 };
D.FOE.courier = { n: ["The courier", "Kẻ đưa thư"], e: "🧳", f: 3, r: 3, hp: 3, per: 1, dmg: 1, fear: 0, hunt: 1, vp: 1, boss: 1, acc: 2 };
D.FOE.abductor = { n: ["The abductor", "Kẻ bắt cóc"], e: "👤", f: 3, r: 3, hp: 3, per: 2, dmg: 1, fear: 1, hunt: 1, vp: 1, boss: 1, acc: 2 };
D.FOE.masked = { n: ["The culprit in the clock mask", "Thủ phạm đeo mặt nạ đồng hồ"], e: "🕰️", f: 3, r: 3, hp: 4, per: 2, dmg: 1, fear: 1, hunt: 1, vp: 2, boss: 1, acc: 2 };
D.FOE.sentry = { n: ["The Sentry", "Lính canh máy"], e: "🗿", f: 3, r: 2, hp: 3, per: 1, dmg: 1, fear: 1, hunt: 1, vp: 1, boss: 1, acc: 2 };
D.FOE.impostor = { n: ["The false conductor", "Người soát vé giả"], e: "🧢", f: 3, r: 3, hp: 3, per: 1, dmg: 1, fear: 1, hunt: 1, vp: 1, boss: 1, acc: 2 };
D.FOE.warden = { n: ["The Warden machine", "Cỗ máy Cai ngục"], e: "🦾", f: 4, r: 2, hp: 3, per: 1, dmg: 2, fear: 0, hunt: 1, vp: 1, boss: 1, acc: 2 };
D.TROUBLE.drone = { foe: "drone" }; D.TROUBLE.robot = { foe: "robot" }; D.TROUBLE.shadow = { foe: "shadow" };
D.TROUBLE.echo = { n: ["Déjà vu", "Ngỡ như đã từng"], e: "🌀", go: function (st) { st.ripple = (st.ripple || 0) + 1; }, d: ["You have lived this moment before. Add 1 🌀 paradox.", "Bạn đã từng sống qua khoảnh khắc này. Thêm 1 🌀 nghịch lý."] };
D.TROUBLE.skip = { n: ["A skipped minute", "Một phút bị nhảy"], e: "⏱️", test: ["wit", 3], fail: function (st, i) { st.T[i].slow = 1; }, d: ["If you fail, you have 1 action less this round.", "Nếu thất bại, vòng này bạn ít hơn 1 hành động."] };

var ERAS = [
  { id: "past", ic: "📜", n: ["Past", "Quá khứ"], when: ["ten years ago", "mười năm trước"] },
  { id: "now", ic: "🏙️", n: ["Present", "Hiện tại"], when: ["today", "hôm nay"] },
  { id: "future", ic: "🛰️", n: ["Future", "Tương lai"], when: ["ten years from now", "mười năm sau"] }];
/* twelve suspects in six pairs: the first three traces (hand, shoes, scent) fit one pair, and one of the last three (glasses, voice, blood) tells
   the two apart, so nobody can be sure before the fourth chapter */
var SUSPECTS = [
  { n: ["Kaoru Hayami", "Kaoru Hayami"], e: "🧹", job: ["tower caretaker", "người trông tháp"], t: [0, 0, 0, 0, 1, 0] },
  { n: ["Mina Shiraishi", "Mina Shiraishi"], e: "🖼️", job: ["museum curator", "giám tuyển bảo tàng"], t: [1, 1, 1, 0, 1, 1] },
  { n: ["Osamu Kuze", "Osamu Kuze"], e: "🩺", job: ["doctor", "bác sĩ"], t: [0, 1, 0, 0, 0, 1] },
  { n: ["Yuto Arima", "Yuto Arima"], e: "🔧", job: ["the apprentice", "người học việc"], t: [1, 0, 0, 1, 1, 0] },
  { n: ["Reika Sonobe", "Reika Sonobe"], e: "💍", job: ["antiques dealer", "người buôn đồ cổ"], t: [0, 1, 1, 1, 1, 0] },
  { n: ["Tetsuo Banba", "Tetsuo Banba"], e: "🎩", job: ["city councilor", "ủy viên hội đồng"], t: [1, 0, 1, 0, 0, 1] },
  { n: ["Jiro Akutsu", "Jiro Akutsu"], e: "🚂", job: ["train driver", "người lái tàu"], t: [0, 0, 0, 1, 1, 0] },
  { n: ["Saki Tendo", "Saki Tendo"], e: "🎻", job: ["violinist", "nghệ sĩ vĩ cầm"], t: [1, 1, 1, 0, 0, 1] },
  { n: ["Haruko Mizuno", "Haruko Mizuno"], e: "📚", job: ["librarian", "thủ thư"], t: [0, 1, 0, 0, 0, 0] },
  { n: ["Goichi Nemoto", "Goichi Nemoto"], e: "🎣", job: ["fisherman", "ngư dân"], t: [1, 0, 0, 0, 1, 0] },
  { n: ["Emi Kurata", "Emi Kurata"], e: "🎤", job: ["news reporter", "phóng viên"], t: [0, 1, 1, 1, 0, 0] },
  { n: ["Shun Igarashi", "Shun Igarashi"], e: "📷", job: ["photographer", "nhiếp ảnh gia"], t: [1, 0, 1, 0, 0, 0] }];
var TRAITS = [
  { e: "✋", n: ["Hand", "Tay thuận"], v: [["left-handed", "thuận tay trái"], ["right-handed", "thuận tay phải"]] },
  { e: "👞", n: ["Shoes", "Cỡ giày"], v: [["large shoes", "giày cỡ lớn"], ["small shoes", "giày cỡ nhỏ"]] },
  { e: "👃", n: ["Scent", "Mùi"], v: [["pipe tobacco", "thuốc lá tẩu"], ["perfume", "nước hoa"]] },
  { e: "👓", n: ["Glasses", "Kính"], v: [["wears glasses", "đeo kính"], ["no glasses", "không đeo kính"]] },
  { e: "🗣️", n: ["Voice", "Giọng"], v: [["deep voice", "giọng trầm"], ["high voice", "giọng cao"]] },
  { e: "🩸", n: ["Blood", "Nhóm máu"], v: [["blood type A", "nhóm máu A"], ["blood type B", "nhóm máu B"]] }];
/* what the three times can find in each chapter: a trait, somebody's alibi, or a trace that was missed before */
var FINDS = [["t", 0], ["a", 0], ["a", 3], ["t", 3], ["lost"], null];

/* ---------- the same places in three times. n: names in the past, today and in the future (one name = always the same); m, c: mystery and clues in each ---------- */
var P = function (x, y, pic, n, m, c, to, more) { var o = { x: x, y: y, n: n, m: m, c: c, to: to }; if (/^\w+$/.test(pic)) o.art = pic; else o.e = pic; for (var k in more || {}) o[k] = more[k]; return o; };
var REST = function (n) { return { n: n, d: ["Heal 1 ❤️ and 2 💙.", "Hồi 1 ❤️ và 2 💙."], go: function (st, i, h) { h.heal(st, i, 1, 2); } }; }, COFFEE = REST(["Have a coffee", "Uống cà phê"]);
var MAPS = [
  { start: "square", L: {
    shop: P(0, 0, "clock", [["Clockmaker's workshop", "Xưởng đồng hồ"], ["Empty workshop", "Xưởng bỏ hoang"], ["Workshop museum", "Bảo tàng xưởng cũ"]], [2, 3, 2], [2, 1, 2], ["cafe", "tower"], { vp: 1 }),
    tower: P(1, 0, "🕰️", [["Clock tower", "Tháp đồng hồ"]], [3, 3, 3], [2, 2, 2], ["shop", "square", "library"], { vp: 1 }),
    library: P(2, 0, "📚", [["City library", "Thư viện thành phố"], ["City library", "Thư viện thành phố"], ["Data vault", "Kho dữ liệu"]], [2, 2, 2], [2, 1, 3], ["tower", "station"]),
    cafe: P(0, 1, "poirot", [["Coffee stand", "Quầy cà phê"], ["Café Poirot", "Quán Poirot"], ["Poirot's old counter", "Quầy cũ của Poirot"]], [1, 1, 2], [1, 1, 1], ["shop", "square"], { go: COFFEE }),
    square: P(1, 1, "🏛️", [["Beika Square", "Quảng trường Beika"]], [1, 1, 1], [1, 1, 1], ["cafe", "tower", "station"]),
    station: P(2, 1, "🚉", [["Beika Station", "Ga Beika"]], [2, 2, 3], [1, 2, 2], ["square", "library"]) } },
  { start: "bridge", L: {
    observatory: P(0, 0, "🔭", [["Observatory", "Đài thiên văn"]], [3, 3, 3], [2, 1, 2], ["hospital", "bridge"], { vp: 1 }),
    hospital: P(1, 0, "🏥", [["Beika Hospital", "Bệnh viện Beika"]], [2, 2, 2], [1, 1, 2], ["observatory", "warehouse", "bridge"], { go: REST(["See a nurse", "Gặp y tá"]) }),
    warehouse: P(2, 0, "📦", [["Warehouse 13", "Nhà kho số 13"]], [2, 3, 3], [2, 2, 2], ["hospital", "pier", "vault"], { vp: 1 }),
    bridge: P(0, 1, "🌉", [["Teimuzu Bridge", "Cầu Teimuzu"]], [1, 1, 1], [1, 2, 1], ["observatory", "hospital", "pier"]),
    pier: P(1, 1, "⚓", [["Old pier", "Bến tàu cũ"], ["Haido Pier", "Bến Haido"], ["Sunken pier", "Bến tàu ngập nước"]], [2, 2, 3], [2, 2, 2], ["bridge", "warehouse", "vault"]),
    vault: P(2, 1, "passage", [["Smugglers' cellar", "Hầm của bọn buôn lậu"], ["Sealed cellar", "Căn hầm bị bịt kín"], ["Flooded cellar", "Căn hầm ngập nước"]], [3, 2, 3], [1, 1, 1], ["warehouse", "pier"], { shut: [0, 1, 0] }) } },
  { start: "hall", L: {
    office: P(0, 0, "🗝️", [["Curator's office", "Phòng giám tuyển"]], [3, 2, 2], [1, 1, 2], ["gallery", "hall"], { shut: [0, 1, 0] }),
    gallery: P(1, 0, "🖼️", [["Clock gallery", "Phòng trưng bày đồng hồ"]], [2, 3, 3], [2, 2, 2], ["office", "hall", "store"], { vp: 1 }),
    store: P(2, 0, "📦", [["Storeroom", "Nhà kho"], ["Storeroom", "Nhà kho"], ["Hall of copies", "Phòng bản sao"]], [3, 3, 3], [2, 2, 2], ["gallery", "garden"], { vp: 1 }),
    tea: P(0, 1, "poirot", [["Museum tea room", "Phòng trà bảo tàng"]], [1, 1, 1], [1, 1, 1], ["hall"], { go: REST(["Have some tea", "Uống trà"]) }),
    hall: P(1, 1, "museum", [["Museum of Time", "Bảo tàng Thời gian"]], [1, 1, 2], [1, 2, 2], ["tea", "office", "gallery", "garden"]),
    garden: P(2, 1, "🗿", [["Statue garden", "Vườn tượng"]], [2, 2, 2], [2, 2, 1], ["hall", "store"]) } },
  { start: "platform", L: {
    sleeper: P(0, 0, "🛏️", [["Sleeping car", "Toa giường nằm"]], [2, 3, 2], [2, 2, 2], ["platform", "dining"], { vp: 1 }),
    dining: P(1, 0, "🍽️", [["Dining car", "Toa ăn"]], [1, 1, 2], [1, 1, 1], ["sleeper", "engine", "lounge"], { go: REST(["Eat something", "Ăn chút gì đó"]) }),
    engine: P(2, 0, "🚂", [["Steam engine", "Đầu máy hơi nước"], ["Diesel engine", "Đầu máy diesel"], ["Rusty engine", "Đầu máy hoen gỉ"]], [3, 3, 3], [2, 2, 2], ["dining", "freight"], { vp: 1 }),
    platform: P(0, 1, "🚉", [["Platform 13", "Sân ga số 13"]], [1, 1, 1], [1, 2, 1], ["sleeper", "lounge"]),
    lounge: P(1, 1, "🛋️", [["Lounge car", "Toa ngắm cảnh"]], [2, 2, 2], [2, 1, 2], ["platform", "dining", "freight"]),
    freight: P(2, 1, "📮", [["Mail car", "Toa bưu phẩm"]], [3, 2, 3], [1, 1, 2], ["lounge", "engine"], { shut: [0, 1, 0] }) } },
  { start: "porch", L: {
    study: P(0, 0, "🕯️", [["Study", "Phòng làm việc"]], [2, 3, 3], [2, 2, 2], ["porch", "attic"], { vp: 1 }),
    attic: P(1, 0, "🧸", [["Child's room", "Phòng trẻ em"], ["Dusty attic", "Gác mái phủ bụi"], ["Open roof", "Mái nhà sập"]], [2, 2, 3], [2, 2, 2], ["study", "kitchen", "glass"]),
    glass: P(2, 0, "🌿", [["Greenhouse", "Nhà kính"], ["Frozen greenhouse", "Nhà kính đóng băng"], ["Wild greenhouse", "Nhà kính hoang dại"]], [3, 3, 2], [2, 2, 2], ["attic", "well"], { vp: 1 }),
    porch: P(0, 1, "🏔️", [["Snowy porch", "Hiên nhà đầy tuyết"]], [1, 1, 1], [1, 1, 1], ["study", "kitchen"]),
    kitchen: P(1, 1, "🔥", [["Warm kitchen", "Căn bếp ấm"], ["Old kitchen", "Căn bếp cũ"]], [1, 2, 2], [1, 2, 2], ["porch", "attic", "well"], { go: REST(["Sit by the fire", "Ngồi bên lửa"]) }),
    well: P(2, 1, "passage", [["Under the well", "Dưới giếng"]], [3, 2, 3], [1, 1, 2], ["kitchen", "glass"], { shut: [0, 1, 0] }) } },
  { start: "door", L: {
    archive: P(0, 0, "🗄️", [["Archive room", "Phòng lưu trữ"]], [2, 3, 2], [2, 2, 2], ["door", "gears"], { vp: 1 }),
    gears: P(1, 0, "⚙️", [["Hall of gears", "Sảnh bánh răng"]], [2, 2, 2], [2, 2, 2], ["archive", "cellar", "bell"]),
    bell: P(2, 0, "🔔", [["Bell room", "Phòng chuông"]], [3, 2, 3], [1, 1, 1], ["gears", "roof"], { shut: [0, 1, 0] }),
    door: P(0, 1, "🚪", [["Tower door", "Cửa tháp"]], [1, 1, 1], [1, 1, 1], ["archive", "cellar"], { go: REST(["Catch your breath", "Nghỉ lấy hơi"]) }),
    cellar: P(1, 1, "ladder", [["Cellar stairs", "Cầu thang hầm"]], [2, 2, 3], [2, 2, 2], ["door", "gears", "roof"]),
    roof: P(2, 1, "🌕", [["Behind the clock face", "Sau mặt đồng hồ"]], [3, 3, 3], [1, 2, 2], ["bell", "cellar"], { vp: 1 }) } }];

/* what every time is like: its troubles and what its tokens do */
var ENC = [
  { shot: 1, letter: 2, trail: 2, tick: 2, thief: 2, locked: 1, blackout: 1, echo: 1, watcher: 3, smuggler: 2, hound: 2 },
  { shot: 2, letter: 2, trail: 2, tick: 2, thief: 1, blackout: 2, skip: 1, echo: 1, watcher: 3, smuggler: 2 },
  { shot: 1, letter: 1, trail: 1, tick: 2, blackout: 2, skip: 2, echo: 2, locked: 1, drone: 4, robot: 2 }];
var hurt = function (d, f) { return function (st, i, h) { h.hurt(st, i, d, f); }; };
var TOK = [
  { crow: { v: function (st, i, h) { return -Math.max(1, h.foes(st, st.T[i].at).length); }, t: ["−1 for each foe here (at least −1).", "−1 cho mỗi đối thủ tại chỗ (ít nhất −1)."] }, mask: { v: -2, t: ["−2. If you fail, lose 1 💙.", "−2. Nếu thất bại, mất 1 💙."], fail: hurt(0, 1) }, clock: { v: -2, t: ["−2.", "−2."] } },
  { crow: { v: -2, t: ["−2.", "−2."] }, mask: { v: -2, t: ["−2. If you fail, lose 1 💙.", "−2. Nếu thất bại, mất 1 💙."], fail: hurt(0, 1) }, clock: { v: -3, t: ["−3.", "−3."] } },
  { crow: { v: -1, t: ["−1. If you fail, lose 1 ❤️.", "−1. Nếu thất bại, mất 1 ❤️."], fail: hurt(1, 0) }, mask: { v: -2, t: ["−2.", "−2."] }, clock: { v: function (st) { return -1 - (st.px || 0); }, t: ["−1, and 1 more for each 🌀 paradox.", "−1, thêm −1 cho mỗi 🌀 nghịch lý."] } }];
var frighten = function (foe, at) { return function (st, h) { h.alive(st).forEach(function (i) { h.hurt(st, i, 0, 1); }); var a = h.alive(st)[0]; if (a !== undefined) h.spawn(st, foe, at || st.T[a].at); }; };
var call = function (foe, at) { return function (st, h) { h.spawn(st, foe, at); }; };

/* ---------- three chapters. eras: past, present, future. acts as in beika-data.js, and msg: how many messages from the future the present needs;
   opens: a place that this step of the past opens in the present ---------- */
var CHAPTERS = [
  { ic: "🕛", n: ["The clock that stopped", "Chiếc đồng hồ ngừng chạy"],
    sum: ["Ten years ago the clockmaker Seiji Tokita vanished at midnight, and the tower clock stopped. Last night it began to run again.", "Mười năm trước, thợ đồng hồ Seiji Tokita biến mất lúc nửa đêm và đồng hồ trên tháp ngừng chạy. Đêm qua, nó bỗng chạy lại."],
    pages: [["The tower clock of Beika has shown midnight for ten years. Last night it struck once, and the radio in Agasa's laboratory began to speak: “Can you hear us? This is the future.”", "Suốt mười năm, đồng hồ trên tháp Beika chỉ đúng nửa đêm. Đêm qua nó điểm một tiếng, và chiếc radio trong phòng thí nghiệm của tiến sĩ Agasa cất tiếng: “Có nghe thấy không? Đây là tương lai.”"],
      ["Three groups, three times, one case: who made Seiji Tokita disappear? Each group can find a trace of the culprit. With every trace, fewer people fit.", "Ba nhóm, ba thời đại, một vụ án: ai đã khiến Seiji Tokita biến mất? Mỗi nhóm có thể tìm ra một dấu vết của thủ phạm. Càng nhiều dấu vết, càng ít người phù hợp."]],
    eras: [
      { acts: [{ n: ["The last customer", "Vị khách cuối cùng"], need: 3, t: ["Find out who visited the clockmaker.", "Tìm hiểu ai đã đến gặp thợ đồng hồ."], end: ["Twelve people came to the workshop that day. One of them came back at night.", "Hôm đó có mười hai người tới xưởng. Một người đã quay lại vào ban đêm."] },
          { n: ["The unfinished letter", "Lá thư viết dở"], need: 3, at: "shop", t: ["Meet at the workshop with the clues and read the letter.", "Gặp nhau ở xưởng cùng các manh mối và đọc lá thư."] }],
        plan: [{ n: ["Someone is packing", "Có kẻ đang thu dọn"], d: 5, end: ["A van stops behind the workshop. Its driver has seen you.", "Một chiếc xe tải dừng sau xưởng. Người lái đã thấy bạn."], go: frighten("smuggler", "shop") }, { n: ["Midnight, ten years ago", "Nửa đêm, mười năm trước"], d: 6, lose: 1 }],
        win: ["The letter was torn by the culprit's own hand, and now you know which hand.", "Lá thư bị chính tay thủ phạm xé, và giờ bạn biết đó là tay nào."], lose: ["At midnight the clock stops, and the workshop is empty. History went the way it always did.", "Nửa đêm, đồng hồ ngừng chạy, và xưởng trống không. Lịch sử vẫn diễn ra như cũ."] },
      { acts: [{ n: ["One stroke at midnight", "Một tiếng chuông nửa đêm"], need: 3, t: ["Find out why the clock runs again.", "Tìm hiểu vì sao đồng hồ chạy lại."], end: ["Somebody wound the clock by hand. There are fresh footprints in ten years of dust.", "Có người đã lên dây cót bằng tay. Trên lớp bụi mười năm có dấu chân còn mới."] },
          { n: ["A voice on the radio", "Giọng nói trên radio"], need: 3, msg: 1, t: ["Collect clues, and wait for a message from the future.", "Thu thập manh mối và chờ một tin nhắn từ tương lai."] }],
        plan: [{ n: ["The second midnight", "Nửa đêm thứ hai"], d: 5, end: ["Every clock in the square stops for a second. Somebody is watching from the tower.", "Mọi đồng hồ ở quảng trường dừng lại một giây. Có kẻ đang nhìn từ trên tháp."], go: frighten("watcher") }, { n: ["The dust settles", "Bụi lắng xuống"], d: 6, lose: 1 }],
        win: ["The footprints lead to the tower and back. You measure them twice: now you know the culprit's shoes.", "Dấu chân dẫn tới tháp rồi quay lại. Bạn đo hai lần: giờ bạn đã biết cỡ giày của thủ phạm."], lose: ["By morning the tower has been swept clean. No dust, no footprints.", "Sáng ra, tháp đã được quét sạch. Không bụi, không dấu chân."] },
      { acts: [{ n: ["The city that forgot", "Thành phố bị lãng quên"], need: 3, t: ["Learn what happened to Beika.", "Tìm hiểu chuyện gì đã xảy ra với Beika."], end: ["A company with a clock without hands on its flag runs the city now. Its first patent was a clock with thirteen hours.", "Một công ty có hình chiếc đồng hồ không kim trên cờ đang điều hành thành phố. Bằng sáng chế đầu tiên của nó là chiếc đồng hồ mười ba giờ."] },
          { n: ["The radio tower", "Tháp phát sóng"], need: 3, at: "tower", t: ["Bring clues to the clock tower and keep the time radio alive.", "Mang manh mối tới tháp đồng hồ và giữ cho radio thời gian hoạt động."] }],
        plan: [{ n: ["Signal found", "Phát hiện tín hiệu"], d: 5, end: ["The company has noticed your radio. Something heavy is coming up the street.", "Công ty đã phát hiện chiếc radio. Có thứ gì đó nặng nề đang tiến tới."], go: frighten("robot", "square") }, { n: ["Curfew", "Giờ giới nghiêm"], d: 6, lose: 1 }],
        win: ["The laboratory of the future can still smell what is on a letter twenty years old. The culprit left a scent.", "Phòng thí nghiệm tương lai vẫn ngửi được mùi trên lá thư hai mươi năm tuổi. Thủ phạm đã để lại mùi hương."], lose: ["The signal is jammed. You save the radio, but the letter is lost.", "Tín hiệu bị phá. Bạn giữ được radio, nhưng lá thư đã mất."] }] },

  { ic: "⏳", n: ["The missing hour", "Một giờ bị đánh mất"],
    sum: ["Between midnight and one, twelve people have no witness. Three groups check their stories, with ten years between each.", "Từ nửa đêm tới một giờ, mười hai người không ai làm chứng. Ba nhóm kiểm tra lời khai, mỗi nhóm cách nhau mười năm."],
    pages: [["Every suspect says the same: “I was at the harbor.” They can't all be telling the truth, but some of them are.", "Nghi phạm nào cũng nói: “Tôi ở bến cảng.” Không thể tất cả đều nói thật, nhưng vài người thì có."],
      ["An alibi is easy to check while it happens, hard ten years later, and in the future only machines remember. Whoever succeeds can cross one name off the list. The cellar is sealed today, unless the past does something about it.", "Chứng cứ ngoại phạm dễ kiểm tra khi nó đang diễn ra, khó hơn sau mười năm, còn ở tương lai chỉ máy móc còn nhớ. Nhóm nào thành công sẽ gạch được một cái tên. Hôm nay căn hầm bị bịt kín, trừ khi quá khứ làm gì đó."]],
    eras: [
      { acts: [{ n: ["A key for the future", "Chìa khóa cho tương lai"], need: 3, opens: "vault", t: ["Find the smugglers' key and hide it where only a detective would look. It opens the cellar in the present.", "Tìm chìa khóa của bọn buôn lậu và giấu nó ở nơi chỉ thám tử mới tìm. Nó mở căn hầm ở hiện tại."], end: ["The key is behind the third brick of the bridge. It will wait there for ten years.", "Chìa khóa nằm sau viên gạch thứ ba của cây cầu. Nó sẽ chờ ở đó mười năm."], go: call("courier", "warehouse") },
          { n: ["Stop the courier", "Chặn kẻ đưa thư"], beat: "courier", t: ["Beat the courier, or Accuse them with 2 clues per detective.", "Hạ kẻ đưa thư, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["The tide goes out", "Thủy triều rút"], d: 5, end: ["Lanterns move along the pier. The smugglers are early tonight.", "Những ngọn đèn lồng di chuyển dọc bến tàu. Đêm nay bọn buôn lậu tới sớm."], go: frighten("watcher", "pier") }, { n: ["The boat leaves", "Con thuyền rời bến"], d: 6, lose: 1 }],
        win: ["The courier's notebook lists everyone who was on the pier that night. One suspect tells the truth.", "Cuốn sổ của kẻ đưa thư ghi lại mọi người có mặt trên bến đêm đó. Một nghi phạm đã nói thật."], lose: ["The boat leaves with the courier on board, and with them the only list of names.", "Con thuyền chở kẻ đưa thư đi mất, cùng danh sách duy nhất."] },
      { acts: [{ n: ["Old alibis", "Những lời khai cũ"], need: 4, t: ["Check the stories of the twelve suspects.", "Kiểm tra lời khai của mười hai nghi phạm."], end: ["All the stories lead to the cellar behind the warehouse.", "Mọi lời khai đều dẫn tới căn hầm sau nhà kho."] },
          { n: ["Behind the third brick", "Sau viên gạch thứ ba"], need: 2, msg: 2, at: "vault", t: ["Open the cellar with the key from the past, and get 2 messages from the future.", "Mở căn hầm bằng chìa khóa từ quá khứ, và nhận 2 tin nhắn từ tương lai."] }],
        plan: [{ n: ["Fog over the harbor", "Sương mù trên cảng"], d: 5, end: ["A rifle is loaded somewhere in the fog.", "Đâu đó trong sương, một khẩu súng vừa lên đạn."], go: frighten("watcher", "pier") }, { n: ["The cellar floods", "Căn hầm ngập nước"], d: 7, lose: 1 }],
        win: ["On the cellar wall somebody scratched the date and a name. One suspect was locked in here all night.", "Trên tường hầm, ai đó đã khắc ngày tháng và một cái tên. Một nghi phạm đã bị nhốt ở đây suốt đêm."], lose: ["The water comes first. Whatever was written on the wall is gone.", "Nước tràn vào trước. Những gì viết trên tường đã biến mất."] },
      { acts: [{ n: ["What machines remember", "Điều máy móc còn nhớ"], need: 3, t: ["Find an archive that the company forgot to delete.", "Tìm một kho lưu trữ mà công ty quên xóa."], end: ["The hospital's old computer still answers. It wants a password, and time.", "Chiếc máy tính cũ của bệnh viện vẫn trả lời. Nó cần mật khẩu, và thời gian."] },
          { n: ["The night shift", "Ca trực đêm"], need: 3, at: "hospital", t: ["Bring the clues to the hospital and read the records.", "Mang manh mối tới bệnh viện và đọc hồ sơ."] }],
        plan: [{ n: ["Search lights", "Đèn dò tìm"], d: 5, end: ["White light sweeps over the water, and stops at you.", "Ánh sáng trắng quét qua mặt nước, rồi dừng ở bạn."], go: frighten("drone") }, { n: ["Memory wiped", "Bộ nhớ bị xóa"], d: 6, lose: 1 }],
        win: ["The records are clear: one suspect was in the hospital until morning.", "Hồ sơ ghi rõ: một nghi phạm đã ở bệnh viện tới sáng."], lose: ["The screen goes dark in front of you. The company has remembered to forget.", "Màn hình tắt ngay trước mắt bạn. Công ty đã nhớ ra việc phải quên."] }] },

  { ic: "⚙️", n: ["The thirteenth gear", "Bánh răng thứ mười ba"],
    sum: ["One small gear is missing from Tokita's clock. It has been stolen from the museum in three different years.", "Đồng hồ của Tokita thiếu một bánh răng nhỏ. Nó đã bị đánh cắp khỏi bảo tàng trong ba năm khác nhau."],
    pages: [["A clock has twelve hours. Tokita built one more gear, no bigger than a coin, and gave it to the museum for safekeeping.", "Đồng hồ có mười hai giờ. Tokita đã làm thêm một bánh răng nữa, không lớn hơn đồng xu, và gửi nó cho bảo tàng cất giữ."],
      ["It was stolen ten years ago. It is being stolen today. And ten years from now, what lies in the glass case is only a copy. Whoever stands guard with you that night can't be the thief.", "Mười năm trước nó bị trộm. Hôm nay nó đang bị trộm. Và mười năm nữa, thứ nằm trong tủ kính chỉ là bản sao. Ai canh gác cùng bạn đêm đó thì không thể là tên trộm."]],
    eras: [
      { acts: [{ n: ["Opening night", "Đêm khai mạc"], need: 3, opens: "office", t: ["Copy the key of the curator's office and leave it for the present.", "Sao chép chìa khóa phòng giám tuyển và để lại cho hiện tại."], end: ["The copy goes into the hollow leg of a statue. Nobody ever looks at that statue.", "Bản sao được giấu trong chân rỗng của một pho tượng. Chẳng ai để ý tới pho tượng ấy."] },
          { n: ["Twelve guests", "Mười hai vị khách"], need: 3, at: "gallery", t: ["Meet in the clock gallery with the clues and count the guests.", "Gặp nhau ở phòng trưng bày cùng các manh mối và đếm khách."] }],
        plan: [{ n: ["The speeches begin", "Bài phát biểu bắt đầu"], d: 5, end: ["During the applause somebody cuts the wire of the alarm.", "Giữa tiếng vỗ tay, có kẻ cắt dây chuông báo động."], go: frighten("smuggler", "store") }, { n: ["The lights go out", "Đèn tắt"], d: 6, lose: 1 }],
        win: ["When the lights came back, one guest was still holding your hand in fear. That one is no thief.", "Khi đèn sáng lại, một vị khách vẫn đang nắm chặt tay bạn vì sợ. Người đó không phải kẻ trộm."], lose: ["When the lights come back, the glass case is empty and all the guests are gone.", "Khi đèn sáng lại, tủ kính trống không và khách khứa đã về hết."] },
      { acts: [{ n: ["The second theft", "Vụ trộm thứ hai"], need: 4, t: ["Find out how the thief got in.", "Tìm hiểu tên trộm đã vào bằng cách nào."], end: ["No window is broken. The thief came through the curator's office, with a key.", "Không cửa sổ nào bị vỡ. Tên trộm đi qua phòng giám tuyển, bằng chìa khóa."] },
          { n: ["The curator's diary", "Nhật ký giám tuyển"], need: 2, msg: 2, at: "office", t: ["Enter the office with the key from the past, and get 2 messages from the future.", "Vào văn phòng bằng chìa khóa từ quá khứ, và nhận 2 tin nhắn từ tương lai."] }],
        plan: [{ n: ["Guards change", "Đổi ca gác"], d: 5, end: ["The new guards don't know the way to the toilets. They are not guards.", "Lính gác mới không biết cả đường tới nhà vệ sinh. Họ không phải lính gác."], go: frighten("watcher", "hall") }, { n: ["Closing time", "Giờ đóng cửa"], d: 7, lose: 1 }],
        win: ["The diary names somebody who sat in this office all night, drinking tea with the curator.", "Cuốn nhật ký nhắc tới một người đã ngồi trong phòng này cả đêm, uống trà với giám tuyển."], lose: ["The pages for that night have been cut out with a very sharp knife.", "Những trang của đêm đó đã bị cắt bằng một con dao rất sắc."] },
      { acts: [{ n: ["A perfect copy", "Bản sao hoàn hảo"], need: 3, t: ["Prove that the gear in the glass case is a copy.", "Chứng minh bánh răng trong tủ kính là bản sao."], end: ["It is too clean. A real gear remembers the oil. Behind you, something wakes up.", "Nó quá sạch. Bánh răng thật luôn nhớ mùi dầu. Sau lưng bạn, có thứ gì đó thức dậy."], go: call("sentry", "gallery") },
          { n: ["The guard that never sleeps", "Lính gác không bao giờ ngủ"], beat: "sentry", t: ["Beat the Sentry, or Accuse it with 2 clues per detective.", "Hạ Lính canh máy, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["Visitors are counted", "Đếm khách tham quan"], d: 5, end: ["“Three visitors too many,” says the ceiling.", "“Thừa ba vị khách,” trần nhà lên tiếng."], go: frighten("drone", "hall") }, { n: ["The museum locks itself", "Bảo tàng tự khóa cửa"], d: 7, lose: 1 }],
        win: ["The Sentry kept a list of every face for twenty years. One suspect was on the other side of the city.", "Lính canh máy lưu mọi gương mặt suốt hai mươi năm. Một nghi phạm khi đó ở tận bên kia thành phố."], lose: ["The doors open only when you promise to forget. The list is wiped.", "Cửa chỉ mở khi bạn hứa sẽ quên. Danh sách bị xóa sạch."] }] },

  { ic: "🚂", n: ["The train that left twice", "Chuyến tàu khởi hành hai lần"],
    sum: ["The night train to Osaka left Platform 13 ten years ago with the culprit on board. Tonight it leaves again.", "Mười năm trước, chuyến tàu đêm đi Osaka rời sân ga số 13 cùng thủ phạm. Đêm nay nó lại khởi hành."],
    pages: [["The gear left the city by train. An old timetable shows a stop that does not exist: thirteen minutes past one, at no station at all.", "Bánh răng rời thành phố bằng tàu hỏa. Bảng giờ cũ ghi một điểm dừng không tồn tại: một giờ mười ba phút, ở chẳng nhà ga nào."],
      ["Whoever got off there was seen, heard, or left a drop of blood on the door. A photograph from the past, a voice from the present, a laboratory in the future: this time every trace counts.", "Kẻ xuống tàu ở đó đã bị nhìn thấy, bị nghe thấy, hoặc để lại một giọt máu trên cửa. Một tấm ảnh từ quá khứ, một giọng nói ở hiện tại, một phòng thí nghiệm ở tương lai: lần này mọi dấu vết đều quan trọng."]],
    eras: [
      { acts: [{ n: ["All aboard", "Mời lên tàu"], need: 3, opens: "freight", t: ["Search the train and leave the mail car unlocked for the present.", "Lục soát tàu và để ngỏ toa bưu phẩm cho hiện tại."], end: ["The lock will never close again. Then the conductor asks for your ticket, and his cap is on backwards.", "Ổ khóa sẽ không bao giờ đóng lại được nữa. Rồi người soát vé hỏi vé của bạn, và mũ của hắn đội ngược."], go: call("impostor", "sleeper") },
          { n: ["The false conductor", "Người soát vé giả"], beat: "impostor", t: ["Beat the false conductor, or Accuse him with 2 clues per detective.", "Hạ người soát vé giả, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["Full steam", "Hết tốc lực"], d: 5, end: ["The train goes faster than it should. Nobody is in the engine.", "Con tàu chạy nhanh hơn mức cho phép. Không có ai ở đầu máy."], go: frighten("watcher", "engine") }, { n: ["The stop that does not exist", "Điểm dừng không tồn tại"], d: 7, lose: 1 }],
        win: ["In the false conductor's bag is a photograph, taken in secret. The face is blurred, but the eyes are not.", "Trong túi người soát vé giả có một tấm ảnh chụp lén. Gương mặt bị nhòe, nhưng đôi mắt thì không."], lose: ["The train stops in the dark for one minute. A door opens and closes. You are too far away.", "Con tàu dừng trong bóng tối một phút. Một cánh cửa mở ra rồi khép lại. Bạn ở quá xa."] },
      { acts: [{ n: ["The same timetable", "Cùng một bảng giờ"], need: 3, msg: 1, t: ["Find out where the train will stop. The future already knows.", "Tìm hiểu tàu sẽ dừng ở đâu. Tương lai đã biết rồi."], end: ["Thirteen minutes past one. The old mail car still has its telephone, and the line is open.", "Một giờ mười ba phút. Toa bưu phẩm cũ vẫn còn điện thoại, và đường dây đang mở."] },
          { n: ["A call from the mail car", "Cuộc gọi từ toa bưu phẩm"], need: 2, msg: 2, at: "freight", t: ["Reach the mail car that the past left open, with 2 messages from the future.", "Tới toa bưu phẩm mà quá khứ đã để ngỏ, cùng 2 tin nhắn từ tương lai."] }],
        plan: [{ n: ["Tunnel ahead", "Phía trước là đường hầm"], d: 5, end: ["In the tunnel the lamps go out, and somebody walks along the roof.", "Trong hầm, đèn vụt tắt, và có kẻ đi trên nóc tàu."], go: frighten("smuggler") }, { n: ["Thirteen past one", "Một giờ mười ba"], d: 8, lose: 1 }],
        win: ["You hear the culprit order a taxi. Only eleven words, but you will know this voice again.", "Bạn nghe thủ phạm gọi taxi. Chỉ mười một từ, nhưng bạn sẽ nhận ra giọng này."], lose: ["The line crackles and goes dead. The train arrives in Osaka with one passenger less.", "Đường dây rè rè rồi tắt hẳn. Tàu tới Osaka, thiếu một hành khách."] },
      { acts: [{ n: ["The train cemetery", "Nghĩa địa tàu hỏa"], need: 3, t: ["Find the right car among a thousand.", "Tìm đúng toa tàu giữa cả ngàn toa."], end: ["Car thirteen. Its door still has the mark of a hand that was in a hurry.", "Toa số mười ba. Trên cửa vẫn còn dấu một bàn tay vội vã."] },
          { n: ["One brown spot", "Một vết màu nâu"], need: 3, at: "engine", t: ["Bring the clues to the old engine; its battery can run the laboratory.", "Mang manh mối tới đầu máy cũ; bình điện của nó đủ chạy phòng thí nghiệm."] }],
        plan: [{ n: ["Scrap collectors", "Những kẻ nhặt phế liệu"], d: 5, end: ["The scrap collectors have wheels, and no drivers.", "Đám nhặt phế liệu có bánh xe, và không có người lái."], go: frighten("robot", "freight") }, { n: ["The press starts", "Máy ép khởi động"], d: 7, lose: 1 }],
        win: ["The spot on the door is blood, and blood has a type, even after twenty years.", "Vết trên cửa là máu, và máu thì có nhóm, dù đã hai mươi năm."], lose: ["Car thirteen becomes a cube of iron. You watch from the fence.", "Toa số mười ba biến thành một khối sắt. Bạn đứng nhìn từ hàng rào."] }] },

  { ic: "❄️", n: ["The house in the snow", "Ngôi nhà trong tuyết"],
    sum: ["Tokita had a daughter. In a house in the mountains she kept everything that anyone ever missed.", "Tokita có một người con gái. Trong ngôi nhà trên núi, cô giữ lại mọi thứ mà người khác từng bỏ sót."],
    pages: [["The taxi went to a house in the mountains. A girl lived there once, the clockmaker's daughter, who wrote down everything she saw.", "Chiếc taxi đã tới một ngôi nhà trên núi. Từng có một cô bé sống ở đó, con gái người thợ đồng hồ, cô ghi lại mọi điều mình thấy."],
      ["Her notebooks may hold the traces you have missed. Each group that wins here brings back one of them. If nothing is missing, the experience is yours to keep.", "Những cuốn sổ của cô có thể giữ các dấu vết bạn đã bỏ lỡ. Mỗi nhóm thắng ở đây sẽ mang về một dấu vết. Nếu không thiếu gì, bạn nhận thêm kinh nghiệm."]],
    eras: [
      { acts: [{ n: ["A girl who writes", "Cô bé hay viết"], need: 3, opens: "well", t: ["Win the girl's trust and dig a way under the well for the present.", "Giành lấy lòng tin của cô bé và đào lối xuống giếng cho hiện tại."], end: ["She shows you her secret place under the well, and promises to keep it dry.", "Cô bé cho bạn xem chỗ bí mật dưới giếng, và hứa sẽ giữ nó khô ráo."] },
          { n: ["Snowed in", "Kẹt giữa tuyết"], need: 3, at: "study", t: ["Meet in the study with the clues before the visitor finds the notebooks.", "Gặp nhau ở phòng làm việc cùng các manh mối trước khi vị khách tìm thấy những cuốn sổ."] }],
        plan: [{ n: ["Headlights on the road", "Ánh đèn pha trên đường"], d: 5, end: ["A car stops in the snow. The driver does not ring the bell.", "Một chiếc xe dừng giữa tuyết. Người lái không bấm chuông."], go: frighten("smuggler", "porch") }, { n: ["The visitor goes upstairs", "Vị khách lên lầu"], d: 6, lose: 1 }],
        win: ["“You can have this one,” says the girl. “I wrote it down twice.”", "“Anh chị cầm cuốn này đi,” cô bé nói. “Em đã chép thành hai bản.”"], lose: ["The fireplace is full of ashes that were notebooks an hour ago.", "Lò sưởi đầy tro, một giờ trước chúng còn là những cuốn sổ."] },
      { acts: [{ n: ["Nobody lives here", "Không ai sống ở đây"], need: 3, t: ["Find out where the daughter hid her notebooks.", "Tìm hiểu cô con gái đã giấu những cuốn sổ ở đâu."], end: ["Her last page says: “Under the water, where it is dry.”", "Trang cuối của cô viết: “Dưới làn nước, nơi khô ráo.”"] },
          { n: ["Under the water, where it is dry", "Dưới làn nước, nơi khô ráo"], need: 2, msg: 2, at: "well", t: ["Go under the well by the way from the past, with 2 messages from the future.", "Xuống giếng bằng lối đi từ quá khứ, cùng 2 tin nhắn từ tương lai."] }],
        plan: [{ n: ["Ice on the wires", "Băng trên dây điện"], d: 5, end: ["The power fails. In the snow outside there are more footprints than before.", "Mất điện. Ngoài tuyết có nhiều dấu chân hơn lúc trước."], go: frighten("watcher", "kitchen") }, { n: ["The storm closes the road", "Bão tuyết chặn đường"], d: 8, lose: 1 }],
        win: ["The box under the well is dry. Inside is a notebook, and a drawing of three groups of people on one staircase.", "Chiếc hộp dưới giếng vẫn khô. Bên trong là một cuốn sổ, và bức vẽ ba nhóm người trên cùng một cầu thang."], lose: ["You have to leave before the pass closes. The well keeps its secret.", "Bạn phải rời đi trước khi đèo bị chặn. Cái giếng giữ lại bí mật."] },
      { acts: [{ n: ["A garden in the ruins", "Khu vườn giữa đống đổ nát"], need: 3, t: ["Somebody still waters the plants. Find out who.", "Vẫn có người tưới cây. Hãy tìm hiểu đó là ai."], end: ["A woman with the first gray in her hair puts down her watering can. “You are late,” she says. “I have waited twenty years.”", "Một người phụ nữ tóc vừa điểm sợi bạc đặt bình tưới xuống. “Các vị tới trễ,” cô nói. “Tôi đã chờ hai mươi năm.”"] },
          { n: ["The last notebook", "Cuốn sổ cuối cùng"], need: 4, t: ["Help Tokita's daughter put the last notebook together.", "Giúp con gái Tokita ghép lại cuốn sổ cuối cùng."] }],
        plan: [{ n: ["Smoke is visible from far away", "Khói bốc lên thấy từ xa"], d: 5, end: ["Three lights come over the mountain, much too straight for birds.", "Ba đốm sáng bay qua núi, quá thẳng để là chim."], go: frighten("drone") }, { n: ["The company buys the mountain", "Công ty mua cả ngọn núi"], d: 7, lose: 1 }],
        win: ["“Give my father my regards,” she says, and hands you the notebook. “He should be home soon.”", "“Gửi lời chào tới cha tôi nhé,” cô nói và trao cuốn sổ. “Ông ấy sắp về nhà rồi.”"], lose: ["She sends you away through the greenhouse, and stays behind to slow them down.", "Bà đưa bạn thoát qua nhà kính, còn mình ở lại cầm chân chúng."] }] },

  { ic: "🕐", n: ["Thirteen o'clock", "Mười ba giờ"],
    sum: ["All three times meet inside the tower. Save the clockmaker, catch the masked culprit, switch off the machine, and then name the culprit.", "Cả ba thời đại gặp nhau trong tòa tháp. Hãy cứu thợ đồng hồ, bắt thủ phạm đeo mặt nạ, tắt cỗ máy, rồi gọi tên thủ phạm."],
    pages: [["The clock strikes twelve. And then, in the past, in the present and in the future, it strikes once more.", "Đồng hồ điểm mười hai tiếng. Rồi trong quá khứ, hiện tại và tương lai, nó điểm thêm một tiếng nữa."],
      ["Three doors open on the same stairs. This is the only hour in which you can hear each other's footsteps. When it is over, you must say one name.", "Ba cánh cửa mở ra cùng một cầu thang. Đây là giờ duy nhất các bạn nghe được bước chân của nhau. Khi nó kết thúc, bạn phải nói ra một cái tên."]],
    eras: [
      { acts: [{ n: ["The locked bell room", "Phòng chuông bị khóa"], need: 3, opens: "bell", t: ["Find a way to the bell room and leave it open for the present.", "Tìm đường tới phòng chuông và để ngỏ nó cho hiện tại."], end: ["You wedge the door with a wooden sword. Nobody will move it for ten years. Then you hear Tokita call for help.", "Bạn chèn cửa bằng một thanh kiếm gỗ. Mười năm sẽ không ai động tới. Rồi bạn nghe tiếng Tokita kêu cứu."], go: call("abductor", "cellar") },
          { n: ["Save the clockmaker", "Cứu thợ đồng hồ"], beat: "abductor", t: ["Beat the abductor, or Accuse them with 2 clues per detective.", "Hạ kẻ bắt cóc, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["Footsteps on the stairs", "Tiếng chân trên cầu thang"], d: 5, end: ["The door below slams shut. You are not alone in here.", "Cánh cửa bên dưới đóng sầm. Bạn không ở đây một mình."], go: frighten("smuggler", "door") }, { n: ["The clock stops", "Đồng hồ ngừng chạy"], d: 6, lose: 1 }],
        win: ["Seiji Tokita breathes the night air. The abductor escaped without the mask slipping, but the clockmaker lives.", "Seiji Tokita hít thở không khí đêm. Kẻ bắt cóc trốn thoát mà chưa lộ mặt, nhưng người thợ đồng hồ còn sống."], lose: ["The clock stops at midnight. The clockmaker is gone, as he always was.", "Đồng hồ dừng lúc nửa đêm. Người thợ đã biến mất, như vẫn luôn là vậy."] },
      { acts: [{ n: ["Inside the clock", "Bên trong đồng hồ"], need: 3, t: ["Find out what the clock is really for.", "Tìm hiểu chiếc đồng hồ thật ra dùng để làm gì."], end: ["It is a machine for sending words through time, and tonight somebody wants to sell it.", "Nó là cỗ máy gửi lời nói xuyên thời gian, và đêm nay có kẻ muốn bán nó."] },
          { n: ["The thirteenth stroke", "Tiếng chuông thứ mười ba"], need: 2, msg: 2, at: "bell", t: ["Reach the bell room that the past left open, with 2 messages from the future.", "Tới phòng chuông mà quá khứ đã để ngỏ, cùng 2 tin nhắn từ tương lai."], end: ["The bell rings by itself. Out of its shadow steps a figure with a clock for a face.", "Chuông tự ngân vang. Từ bóng chuông bước ra một người có gương mặt là chiếc đồng hồ."], go: call("masked", "roof") },
          { n: ["The face behind the clock", "Gương mặt sau đồng hồ"], beat: "masked", t: ["Beat the masked culprit, or Accuse them with 2 clues per detective.", "Hạ thủ phạm đeo mặt nạ, hoặc Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["Quarter past twelve", "Mười hai giờ mười lăm"], d: 6, end: ["The gears turn faster. Something moves between them.", "Bánh răng quay nhanh hơn. Có thứ gì đó di chuyển giữa chúng."], go: frighten("shadow") }, { n: ["Half past twelve", "Mười hai giờ rưỡi"], d: 5, end: ["Strangers in gray raincoats come up the stairs. The buyers are here.", "Những người lạ mặc áo mưa xám lên cầu thang. Bên mua đã tới."], go: frighten("watcher", "door") }, { n: ["One minute left", "Còn một phút"], d: 5, lose: 1 }],
        win: ["The mask breaks on the floor. The figure turns away from the light, but the way out is blocked.", "Chiếc mặt nạ vỡ trên sàn. Kẻ đó quay mặt khỏi ánh sáng, nhưng lối thoát đã bị chặn."], lose: ["The figure in the mask bows and is gone between two ticks of the clock.", "Kẻ đeo mặt nạ cúi chào rồi biến mất giữa hai tiếng tích tắc."] },
      { acts: [{ n: ["The heart of the machine", "Trái tim cỗ máy"], need: 4, t: ["Find the switch that the company guards.", "Tìm công tắc mà công ty đang canh giữ."], end: ["The switch is in the hall of gears. So is the thing that protects it.", "Công tắc ở sảnh bánh răng. Thứ canh giữ nó cũng vậy."], go: call("warden", "gears") },
          { n: ["Switch it off", "Tắt nó đi"], beat: "warden", t: ["Beat the Warden machine, or outwit it: Accuse with 2 clues per detective.", "Hạ cỗ máy Cai ngục, hoặc dùng mưu: Tố cáo bằng 2 manh mối mỗi thám tử."] }],
        plan: [{ n: ["Alarm", "Báo động"], d: 5, end: ["Red light fills the tower. Everything with wheels is on its way.", "Ánh đèn đỏ tràn ngập tòa tháp. Mọi thứ có bánh xe đang kéo tới."], go: frighten("drone") }, { n: ["The company arrives", "Công ty tới nơi"], d: 6, lose: 1 }],
        win: ["The machine goes quiet, and for the first time in ten years you can see stars over Beika.", "Cỗ máy im lặng, và lần đầu sau mười năm, bạn nhìn thấy sao trên bầu trời Beika."], lose: ["You get out through the cellar. Behind you the machine keeps counting.", "Bạn thoát ra qua căn hầm. Sau lưng, cỗ máy vẫn tiếp tục đếm."] }] }];
/* the eighteen games, in the form beika-engine.js knows */
var CASES = []; CHAPTERS.forEach(function (c, n) { c.eras.forEach(function (e, k) {
  var L = {}; Object.keys(MAPS[n].L).forEach(function (p) { var o = MAPS[n].L[p], q = {}; for (var x in o) q[x] = o[x]; q.n = o.n[k] || o.n[0]; q.m = o.m[k]; q.c = o.c[k]; q.shut = o.shut ? o.shut[k] : 0; L[p] = q; });
  CASES.push({ id: ERAS[k].id + n, ic: ERAS[k].ic, era: k, n: c.n, sum: c.sum, pages: c.pages, L: L, start: MAPS[n].start, acts: e.acts, plan: e.plan, enc: ENC[k], tok: TOK[k], win: e.win, lose: e.lose });
}); });

var ENDS = [
  { id: "eternal", ic: "🌟", mood: "best", when: function (c) { return c.right && c.past && c.now && c.future; }, n: ["The hour that belongs to everyone", "Giờ khắc thuộc về mọi người"], hint: ["Win the last hour in all three times and name the right person.", "Thắng giờ cuối ở cả ba thời đại và gọi đúng tên."], t: ["The tower strikes one, and three rooms full of detectives hear it at the same time. Tokita winds the clock himself now. In the future there is no company, only a city with too many good cafés.", "Tháp điểm một giờ, và ba căn phòng đầy thám tử cùng nghe thấy. Giờ Tokita tự tay lên dây cót. Ở tương lai không có công ty nào, chỉ có một thành phố quá nhiều quán cà phê ngon."] },
  { id: "saved", ic: "🕰️", mood: "good", when: function (c) { return c.right && c.past; }, n: ["The clockmaker comes home", "Người thợ đồng hồ trở về"], hint: ["Name the right person and save the clockmaker.", "Gọi đúng tên và cứu người thợ đồng hồ."], t: ["An old man opens a workshop that has been closed for ten years, and cannot understand why everybody is crying. He repairs watches for detectives free of charge.", "Một ông lão mở cửa căn xưởng đóng suốt mười năm, và không hiểu vì sao mọi người đều khóc. Ông sửa đồng hồ miễn phí cho các thám tử."] },
  { id: "stars", ic: "✨", mood: "good", when: function (c) { return c.right && c.future; }, n: ["Stars over Beika", "Sao trên bầu trời Beika"], hint: ["Name the right person and free the future.", "Gọi đúng tên và giải phóng tương lai."], t: ["The clockmaker is still missing, but the one who took him is behind bars, and the future is quiet. A last message comes through the radio: “Thank you. You won't hear from us again. That's a good sign.”", "Người thợ vẫn mất tích, nhưng kẻ bắt ông đã ngồi tù, và tương lai yên bình. Tin nhắn cuối vang lên từ radio: “Cảm ơn. Các bạn sẽ không nghe tin chúng tôi nữa. Đó là dấu hiệu tốt.”"] },
  { id: "late", ic: "⌛", mood: "mixed", when: function (c) { return c.right; }, n: ["The right name, too late", "Đúng tên, nhưng quá muộn"], hint: ["Name the right person when most is lost.", "Gọi đúng tên khi gần như đã mất tất cả."], t: ["You were right, and everybody knows it. But the past did not change, and the future does not answer. Some cases are solved without being won.", "Bạn đã đúng, và ai cũng biết điều đó. Nhưng quá khứ không đổi, và tương lai không trả lời. Có những vụ án được phá mà không ai thắng."] },
  { id: "wrong", ic: "🥀", mood: "bad", when: function (c) { return c.past + c.now + c.future > 1; }, n: ["The wrong name", "Gọi nhầm tên"], hint: ["Win the tower, but name the wrong person.", "Thắng ở tòa tháp, nhưng gọi nhầm tên."], t: ["The person you named goes pale and says nothing. Weeks later a postcard arrives without a sender. It shows a clock, and the clock is smiling. It was {s}.", "Người bị bạn gọi tên tái mặt, không nói gì. Vài tuần sau, một tấm bưu thiếp không tên người gửi được chuyển tới. Trên đó là chiếc đồng hồ đang mỉm cười. Đó là {s}."] },
  { id: "broken", ic: "🌀", mood: "bad", when: function () { return true; }, n: ["Broken time", "Thời gian vỡ vụn"], hint: ["Lose most of the tower and name the wrong person.", "Thua gần hết ở tòa tháp và gọi nhầm tên."], t: ["Almost everywhere in time the clock stops at midnight. If you listen closely, you can still hear three groups of detectives on the stairs, looking for {s}.", "Gần như ở mọi thời đại, đồng hồ dừng lại lúc nửa đêm. Nếu lắng nghe, bạn vẫn nghe tiếng ba nhóm thám tử trên cầu thang, tìm kiếm {s}."] }];
D.TIME = { ERAS: ERAS, SUSPECTS: SUSPECTS, TRAITS: TRAITS, CHAPTERS: CHAPTERS, CASES: CASES, ENDS: ENDS, LIMIT: LIMIT };

/* ============================== THE RULES BETWEEN THE TIMES ============================== */
/* X: the campaign (plain data): eras: three campaigns of beika-engine.js; w: the chapter being played, with its three games st[0..2] */
function campaign(teams, lvl, seed) {
  if (seed === undefined) seed = Math.floor(Math.random() * 2147483647); var x = Math.imul(seed ^ 0x5bd1e995, 0x27d4eb2d) >>> 8, who = x % 12, l = SUSPECTS.map(function (z, k) { return k; }).filter(function (k) { return [0, 1, 2].some(function (j) { return SUSPECTS[k].t[j] !== SUSPECTS[who].t[j]; }); }), clear = [];
  while (clear.length < 6) { x = Math.imul(x + 7, 48271) >>> 4; clear.push(l.splice(x % l.length, 1)[0]); }
  return { v: 1, ch: 0, lvl: lvl || "normal", seed: seed, eras: teams.map(function (t, e) { return E.campaign(t, lvl, seed + e * 101); }), who: who, clear: clear, facts: [], res: [], w: null, named: -1 };
}
function begin(X) { X.w = { st: X.eras.map(function (C, e) { C.cs = 100 + X.ch * 3 + e; return E.start(C); }), px: 0, seen: [0, 1, 2].map(function () { return { act: 0, beat: 0, over: 0, clear: [] }; }), cap: 0, ids: 0, news: [] }; return X.w; }
function news(w, t, en, vi) { w.news.push({ t: t, en: en, vi: vi }); }
function note(st, en, vi, k) { st.log.push({ r: st.round, en: en, vi: vi, k: k || "" }); }
function live(w) { return [0, 1, 2].filter(function (e) { return !w.st[e].over; }); }
/* no time runs more than one round ahead of the others */
function ahead(w, e) { return live(w).some(function (k) { return w.st[k].round < w.st[e].round; }); }
/* the hand card x can go into the capsule for detective y = "era:number" */
function heir(w, y) { var p = String(y).split(":"), st = w.st[+p[0]], d = st && +p[0] > 0 && !st.over && st.T[+p[1]]; return d && !d.out ? d : null; }
function can(X, e, i, a, x, y) {
  var w = X.w, st = w.st[e], d = st.T[i];
  if (a === "end" && !st.over && !st.ask && ahead(w, e)) return "ahead";
  if (a !== "send" && a !== "capsule") return E.can(st, i, a, x, y);
  if (st.over) return "over"; if (st.ask || st.q.length) return "wait"; if (d.out) return "out"; if (d.left < 1) return "left";
  if (a === "send") return e !== 2 ? "none" : w.st[1].over ? "silent" : d.clues < 1 ? "need" : "";
  if (e) return "none"; if (w.cap === st.round) return "used"; var c = d.hand.filter(function (h) { return h.u === x; })[0]; if (!c) return "cards";
  return y === undefined ? live(w).some(function (k) { return k > 0; }) ? "" : "silent" : heir(w, y) ? "" : "silent";
}
function move(X, e, i, a, x, y) {
  var w = X.w, st = w.st[e], d = st.T[i], er = can(X, e, i, a, x, y), t; if (er) return er; st.swap = a === "end" ? 0 : st.swap;
  if (a === "send") {
    d.left--; d.clues--; var n = w.st[1], who = E.alive(n).sort(function (p, q) { return n.T[p].clues - n.T[q].clues; })[0]; n.msgs = (n.msgs || 0) + 1; n.T[who].clues++; w.px++;
    news(w, "radio", "📻 The present has received a clue from the future.", "📻 Hiện tại vừa nhận một manh mối từ tương lai."); note(st, D.DET[d.k].n[0] + " sends a clue to the present.", D.DET[d.k].n[1] + " gửi một manh mối về hiện tại.", "good"); note(n, "A voice on the radio: " + D.DET[n.T[who].k].n[0] + " gets a clue from the future.", "Giọng nói trên radio: " + D.DET[n.T[who].k].n[1] + " nhận một manh mối từ tương lai.", "good");
  } else if (a === "capsule") {
    var k = d.hand.map(function (h) { return h.u; }).indexOf(x), c = d.hand.splice(k, 1)[0], g = y === undefined ? null : heir(w, y); if (!g) { t = live(w).filter(function (z) { return z; })[0]; g = w.st[t].T[E.alive(w.st[t])[0]]; }
    d.left--; w.cap = st.round; g.hand.push({ u: "t" + (++w.ids), c: c.c }); t = D.CARDS[c.c].n;
    news(w, "capsule", "🏺 " + D.DET[g.k].n[0] + " digs up a capsule: " + t[0] + ".", "🏺 " + D.DET[g.k].n[1] + " đào được chiếc hộp thời gian: " + t[1] + "."); note(st, D.DET[d.k].n[0] + " buries " + t[0] + " for " + D.DET[g.k].n[0] + ".", D.DET[d.k].n[1] + " chôn " + t[1] + " cho " + D.DET[g.k].n[1] + ".", "good");
    w.st.forEach(function (s) { if (s.T.indexOf(g) > -1) note(s, D.DET[g.k].n[0] + " finds a capsule from the past: " + t[0] + ".", D.DET[g.k].n[1] + " tìm thấy hộp thời gian từ quá khứ: " + t[1] + ".", "good"); });
  } else { er = E.move(st, i, a, x, y); if (er) return er; }
  sync(X); return "";
}
function answer(X, e, o) { var r = E.answer(X.w.st[e], o); sync(X); return r; }
/* carries everything that has just happened in one time over to the others */
function sync(X) {
  var w = X.w, st = w.st, go = true, n = 0;
  while (go && n++ < 20) {
    go = false;
    st.forEach(function (s, e) {
      var z = w.seen[e]; if (s.ripple) { w.px += s.ripple; s.ripple = 0; go = true; }
      /* the past: a place without clues is better known later; every foe beaten weakens the company of the future; doors stay open */
      if (e === 0) {
        Object.keys(s.L).forEach(function (k) { if (s.L[k].seen && !s.L[k].clues && z.clear.indexOf(k) < 0) { z.clear.push(k); st[1].L[k].old = st[2].L[k].old = 1; news(w, "ripple", "📜 The past knows everything about " + E.cs(s).L[k].n[0] + ": its mystery is 1 lower later on.", "📜 Quá khứ đã hiểu rõ " + E.cs(s).L[k].n[1] + ": về sau độ bí ẩn ở đó giảm 1."); go = true; } });
        while (z.beat < s.beaten.length) { z.beat++; go = true; if (!st[2].over && st[2].doom > 0) { st[2].doom--; news(w, "ripple", "📜 A foe beaten in the past: the future's plan loses 1 🪶.", "📜 Hạ một đối thủ ở quá khứ: kế hoạch ở tương lai mất 1 🪶."); } }
        while (z.act < s.act) { unlock(w, E.cs(s).acts[z.act].opens, true); z.act++; go = true; }
      }
      /* the present: every goal reached gives the future hope */
      if (e === 1) while (z.act < s.act) { z.act++; go = true; if (!st[2].over) { E.alive(st[2]).forEach(function (i) { H.heal(st[2], i, 0, 2); }); news(w, "ripple", "🏙️ The present moves on: everyone in the future gets 2 💙 back.", "🏙️ Hiện tại tiến triển: mọi người ở tương lai hồi 2 💙."); } }
      if (s.over && !z.over) {
        z.over = 1; go = true; if (!s.over.won) w.px += 2;
        /* nobody waits for a door or a voice that can't come any more */
        if (e === 0) E.cs(s).acts.forEach(function (a) { unlock(w, a.opens, s.over.won); });
        if (e === 2 && !st[1].over) { st[1].msgs = 99; if (s.over.won) news(w, "radio", "📻 The future sends everything it knows.", "📻 Tương lai gửi về mọi điều họ biết."); else { H.doom(st[1], 2); news(w, "radio", "📻 The radio goes silent. The present must manage alone, and its plan gets 2 🪶.", "📻 Radio im bặt. Hiện tại phải tự lo, và kế hoạch ở đó thêm 2 🪶."); } }
      }
    });
    if (w.px >= LIMIT) {
      w.px -= LIMIT; go = true; news(w, "paradox", "🌀 Paradox! Everyone loses 1 💙, and a shadow appears in every time.", "🌀 Nghịch lý! Mọi người mất 1 💙, và một bóng ma xuất hiện ở mỗi thời đại.");
      live(w).forEach(function (e) { var s = st[e]; note(s, "Paradox! Time cracks.", "Nghịch lý! Thời gian rạn nứt.", "bad"); E.alive(s).forEach(function (i) { H.hurt(s, i, 0, 1); }); var a = E.alive(s)[0]; if (!s.over && a !== undefined) H.spawn(s, "shadow", s.T[a].at); });
    }
  }
  st.forEach(function (s) { s.px = w.px; });
}
function unlock(w, k, kind) {
  var L = k && w.st[1].L[k]; if (!L || L.open) return; L.open = 1; if (w.st[1].over) return; var n = E.cs(w.st[1]).L[k].n;
  if (kind) news(w, "ripple", "📜 The past has opened a door: " + n[0] + " can be reached in the present.", "📜 Quá khứ đã mở một cánh cửa: " + n[1] + " ở hiện tại đã vào được."); else { H.doom(w.st[1], 2); news(w, "ripple", "🏙️ No help from the past: the present breaks into " + n[0] + ", and its plan gets 2 🪶.", "🏙️ Quá khứ không giúp được: hiện tại tự phá cửa " + n[1] + ", và kế hoạch ở đó thêm 2 🪶."); }
}
/* the trace that time e has found in this chapter. Missed ones come back in the snow house: traits first, then alibis */
function fact(X, kind, n, e) { return kind === "t" ? { trait: n, v: SUSPECTS[X.who].t[n], e: e } : { clear: X.clear[n], e: e }; }
function has(X, f) { return X.facts.some(function (g) { return f.trait === undefined ? g.clear === f.clear : g.trait === f.trait; }); }
function find(X, e) {
  var F = FINDS[X.ch]; if (!F) return; if (F[0] !== "lost") { X.facts.push(fact(X, F[0], F[1] + e, e)); return; }
  var l = [5, 4, 3, 0, 1, 2].map(function (n) { return fact(X, "t", n, e); }).concat([0, 1, 2, 3, 4, 5].map(function (n) { return fact(X, "a", n, e); })).filter(function (f) { return !has(X, f); });
  if (l.length) X.facts.push(l[0]); else X.eras[e].team.forEach(function (m) { m.xp++; });
}
/* a finished chapter: traces, experience and wounds go into the campaign */
function finish(X) {
  var w = X.w; if (!w || live(w).length) return false; var won = w.st.map(function (s) { return !!s.over.won; });
  w.st.forEach(function (s, e) { E.finish(X.eras[e], s); if (won[e]) find(X, e); });
  X.res.push({ won: won, xp: w.st.map(function (s) { return s.over.xp; }), round: Math.max.apply(null, w.st.map(function (s) { return s.round; })) }); X.ch++; X.w = null; return true;
}
/* who still fits every trace */
function fits(X, s) { return X.facts.every(function (f) { return f.clear !== undefined ? f.clear !== s : SUSPECTS[s].t[f.trait] === f.v; }); }
function name(X, s) { if (X.ch < CHAPTERS.length || X.named > -1 || !SUSPECTS[s]) return "none"; X.named = s; return ""; }
/* is a saved campaign sound? If only the open chapter is damaged, the chapter begins again */
function sane(X) {
  try {
    var b = campaign([["conan"], ["conan"], ["conan"]], "normal", 1), n = SUSPECTS.length, no = function (k) { return typeof k === "number" && k % 1 === 0 && k >= 0; };
    if (!E.like(X, b, ["w"]) || !no(X.ch) || X.ch > CHAPTERS.length || !no(X.who) || X.who >= n || X.named >= n || X.eras.length !== 3 || !X.eras.every(function (C) { return E.saneC(C, function (c) { return no(c) && (c < 7 || (c > 99 && c < 100 + CHAPTERS.length * 3 + 1)); }); }) || !X.res.every(function (r) { return r && Array.isArray(r.won); })) return false;
    if (X.w) { var f = begin(JSON.parse(JSON.stringify(X))); if (X.ch >= CHAPTERS.length || !E.like(X.w, f, []) || X.w.st.length !== 3 || !X.w.st.every(function (s, e) { return E.sane(X.eras[e], s, true); }) || !X.w.seen.every(function (s) { return E.like(s, f.seen[0], []); })) X.w = null; }
    return true;
  } catch (e) { return false; }
}
function ending(X) { var r = X.res[CHAPTERS.length - 1].won, c = { right: X.named === X.who, past: r[0], now: r[1], future: r[2] }; return ENDS.filter(function (x) { return x.when(c); })[0]; }

/* ---------- hints, and a player for the tests ---------- */
function advice(X, e) {
  var w = X.w, st = w.st[e]; if (st.over || st.ask) return null; var n = w.st[1], a = E.advice(st);
  if (e === 2 && !n.over) { var A = n.act < E.cs(n).acts.length && E.act(n), due = E.cs(n).acts.slice(n.act).reduce(function (s, x) { return Math.max(s, x.msg || 0); }, 0) - (n.msgs || 0), i = E.alive(st).filter(function (k) { return !can(X, 2, k, "send"); })[0]; if (due > 0 && i !== undefined && (w.px < LIMIT - 1 || (A && A.msg)) && !E.held(st, i).length) return [i, "send"]; }
  if (a[1] === "end" && ahead(w, e)) return [a[0], "other"]; return a;
}
function autoplay(X) {
  var w = X.w, n = 0; while (live(w).length) { if (n++ > 9000) throw new Error("a chapter that never ends"); live(w).forEach(function (e) { var k = 0, st = w.st[e]; while (!st.over && k++ < 400) { if (st.ask) { answer(X, e, E.reply(st)); continue; } var a = advice(X, e); if (a[1] === "other") return; var r = move(X, e, a[0], a[1], a[2], a[3]); if (r) throw new Error("bad advice " + a + " " + r); if (a[1] === "end") { while (st.ask && !st.over) answer(X, e, E.reply(st)); return; } } }); w.news = []; }
  return X;
}
function guess(X) { var l = SUSPECTS.map(function (z, k) { return k; }).filter(function (s) { return fits(X, s); }); return l[X.seed % l.length]; }

var TE = { sane: sane, campaign: campaign, begin: begin, can: can, move: move, answer: answer, sync: sync, finish: finish, fits: fits, name: name, ending: ending, advice: advice, autoplay: autoplay, guess: guess, live: live, ahead: ahead, heir: heir };
root.BeikaTime = TE; if (typeof module !== "undefined" && module.exports) module.exports = TE;
})(typeof window === "undefined" ? globalThis : window);
