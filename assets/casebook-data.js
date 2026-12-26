/* The Beika Casebook: the town, the list of cases and the rules, in English and Vietnamese (no page code here).
   The newspapers and the stories are in casebook-cases.js.
   Every text is original. An idea borrowed from "open case" detective games: nobody tells you where to go; you read, you choose, you conclude.
   To add a case: give it an entry in CASES here, its story in casebook-cases.js (or casebook-away.js for a case outside Beika, which also brings its own map), and run node tests/casebook.js, which checks that the trail really leads to the answers. */
(function (root) {
"use strict";

/* ---------- the town: x, y on a map of 8 by 4; public places say what they are good for (d) and what they say when they know nothing (m) ---------- */
var PLACES = {
  police: { x: 3, y: 1, e: "🚓", im: "CT-D05/D05013", n: ["Police HQ", "Sở cảnh sát"], d: ["Detective Takagi shares official findings: fingerprints, statements, records.", "Thanh tra Takagi chia sẻ kết quả chính thức: dấu vân tay, lời khai, hồ sơ."], m: ["“Nothing on that in our files, I am afraid,” says Takagi. “But call me if you find something!”", "“Hồ sơ bên tôi không có gì về chuyện đó,” Takagi nói. “Nhưng tìm được gì thì gọi tôi nhé!”"] },
  poirot: { x: 1, y: 1, e: "☕", im: "CT-D05/D05002", n: ["Café Poirot", "Quán cà phê Poirot"], d: ["Amuro serves coffee and hears everything that is said over it.", "Amuro pha cà phê và nghe được mọi chuyện người ta nói bên tách cà phê."], m: ["“Quiet day,” says Amuro and polishes a cup. “The ham sandwich is excellent, though.”", "“Hôm nay yên tĩnh lắm,” Amuro vừa lau tách vừa nói. “Nhưng bánh mì giăm bông thì tuyệt vời.”"] },
  agasa: { x: 0, y: 0, e: "🔬", im: "CT-D01/D01008", n: ["Agasa's house", "Nhà tiến sĩ Agasa"], d: ["Agasa and Haibara know gadgets, materials and chemicals.", "Agasa và Haibara am hiểu máy móc, vật liệu và hóa chất."], m: ["Something in the laboratory explodes softly. “Not now!” calls Agasa. He cannot help you today.", "Có thứ gì đó nổ nhẹ trong phòng thí nghiệm. “Để lúc khác nhé!” Agasa gọi với ra. Hôm nay ông không giúp được."] },
  library: { x: 2, y: 0, e: "📚", n: ["Beika Library", "Thư viện Beika"], d: ["Books, maps and old records.", "Sách, bản đồ và tư liệu cũ."], m: ["You turn pages for an hour and learn a great deal, but nothing about this case.", "Bạn lật sách cả tiếng và học được rất nhiều, nhưng không có gì về vụ này."] },
  teitan: { x: 1, y: 2, e: "🏫", im: "CT-D01/D01009", n: ["Teitan School", "Trường Teitan"], d: ["The elementary school. The Detective Boys see things that grown-ups walk past.", "Trường tiểu học. Đội thám tử nhí thấy những điều người lớn bước qua mà không để ý."], m: ["“We did not see anything,” Ayumi admits. “But we can look for it right after school!”", "“Bọn tớ không thấy gì cả,” Ayumi thú nhận. “Nhưng tan học là bọn tớ đi tìm ngay!”"] },
  suzuki: { x: 5, y: 0, e: "💎", n: ["Suzuki residence", "Dinh thự nhà Suzuki"], d: ["Sonoko knows who is rich, who is engaged and who only pretends to be.", "Sonoko biết ai giàu, ai đính hôn và ai chỉ giả vờ."], m: ["Sonoko talks for forty minutes. None of it has anything to do with your case.", "Sonoko nói suốt bốn mươi phút. Không câu nào liên quan đến vụ của bạn."] },
  museum: { x: 4, y: 0, e: "🖼️", n: ["Art Museum", "Bảo tàng nghệ thuật"], d: ["The curator knows art, its price and its thieves.", "Giám tuyển biết về nghệ thuật, giá của nó và những kẻ trộm nó."], m: ["The curator shows you a very fine vase. It has nothing to do with your case.", "Giám tuyển cho bạn xem một chiếc bình rất đẹp. Nó chẳng liên quan gì đến vụ này."] },
  hospital: { x: 2, y: 2, e: "🏥", n: ["Beika Hospital", "Bệnh viện Beika"], d: ["Dr. Araide explains wounds, medicine and poison.", "Bác sĩ Araide giải thích vết thương, thuốc và chất độc."], m: ["“Nobody connected with that was brought here,” says Dr. Araide.", "“Không có ai liên quan được đưa đến đây,” bác sĩ Araide nói."] },
  station: { x: 3, y: 2, e: "🚉", n: ["Beika Station", "Ga Beika"], d: ["Timetables, tickets and the left-luggage office.", "Giờ tàu, vé và quầy gửi hành lý."], m: ["The clerk shakes his head. Thousands of people pass here every day.", "Nhân viên lắc đầu. Mỗi ngày có hàng nghìn người đi qua đây."] },
  harbor: { x: 6, y: 3, e: "⚓", n: ["Harbor", "Bến cảng"], d: ["Ferries, warehouses, and people who work at night.", "Phà, nhà kho và những người làm việc ban đêm."], m: ["Gulls, cranes, fog. Nobody here has noticed anything.", "Hải âu, cần cẩu, sương mù. Không ai ở đây để ý thấy gì."] },
  hotel: { x: 5, y: 1, e: "🏨", n: ["Haido City Hotel", "Khách sạn Haido City"], d: ["The front desk keeps names, keys and letters.", "Quầy lễ tân giữ tên khách, chìa khóa và thư từ."], m: ["“We cannot discuss our guests,” says the porter, “and there is nothing to discuss.”", "“Chúng tôi không thể nói về khách,” người trực nói, “mà cũng chẳng có gì để nói.”"] },
  bank: { x: 4, y: 1, e: "🏦", n: ["Touto Bank", "Ngân hàng Touto"], d: ["Money leaves a trail, and somebody here can read it.", "Tiền luôn để lại dấu vết, và ở đây có người đọc được."], m: ["No unusual payments. The queue behind you is getting restless.", "Không có khoản tiền nào bất thường. Hàng người sau lưng bạn bắt đầu sốt ruột."] },
  market: { x: 2, y: 3, e: "🛍️", n: ["Shopping street", "Phố mua sắm"], d: ["Shopkeepers remember what they sold, and to whom.", "Chủ tiệm nhớ mình đã bán gì, và bán cho ai."], m: ["You leave with a bag of croquettes, but without a clue.", "Bạn ra về với một túi bánh khoai chiên, nhưng không có manh mối nào."] },
  theater: { x: 4, y: 2, e: "🎭", n: ["Beika Theater", "Nhà hát Beika"], d: ["Plays, concerts, and everything behind the curtain.", "Kịch, hòa nhạc, và mọi thứ sau cánh màn."], m: ["The stage is dark and the stage manager is asleep in row three.", "Sân khấu tối om và quản lý sân khấu đang ngủ ở hàng ghế thứ ba."] },
  post: { x: 1, y: 3, e: "📮", n: ["Post office", "Bưu điện"], d: ["The postmen know every mailbox and every handwriting.", "Người đưa thư thuộc từng hòm thư và từng nét chữ."], m: ["Letters, parcels, more letters. Nothing for you.", "Thư, bưu kiện, rồi lại thư. Không có gì cho bạn."] },
  toda: { x: 0, y: 2, who: ["Genzo Toda", "Genzo Toda"] }, maki: { x: 3, y: 0, who: ["Shiori Maki", "Shiori Maki"] }, kuse: { x: 5, y: 2, who: ["Daigo Kuse", "Daigo Kuse"] }, hoshi: { x: 4, y: 3, who: ["Renji Hoshi", "Renji Hoshi"] },
  kirishima: { x: 6, y: 0, who: ["Souta Kirishima", "Souta Kirishima"] }, tachibana: { x: 3, y: 3, who: ["Mio Tachibana", "Mio Tachibana"] }, onda: { x: 6, y: 1, who: ["Gaku Onda", "Gaku Onda"] }, saji: { x: 0, y: 3, who: ["Tomoe Saji", "Tomoe Saji"] },
  kanzaki: { x: 2, y: 1, who: ["Ryuji Kanzaki", "Ryuji Kanzaki"] }, fujimi: { x: 0, y: 1, who: ["Nao Fujimi", "Nao Fujimi"] }, enomoto: { x: 6, y: 2, who: ["Toru Enomoto", "Toru Enomoto"] }, kurata: { x: 5, y: 3, who: ["Isao Kurata", "Isao Kurata"] },
  mizuno: { x: 7, y: 0, who: ["Hideo Mizuno", "Hideo Mizuno"] }, tani: { x: 7, y: 1, who: ["Goro Tani", "Goro Tani"] }, takamori: { x: 7, y: 2, who: ["Jun Takamori", "Jun Takamori"] }, minase: { x: 7, y: 3, who: ["Sayo Minase", "Sayo Minase"] },
  shirase: { x: 1, y: 0, who: ["Akane Shirase", "Akane Shirase"] }
};
var NOBODY = ["Nobody opens the door, and the neighbors have nothing to tell. This person seems to have no part in your case.", "Không ai mở cửa, và hàng xóm cũng chẳng có gì để kể. Có vẻ người này không liên quan đến vụ của bạn."];

/* ---------- the detective at your side: one skill, once in each case ---------- */
var HELPERS = {
  conan: { im: "CT-D01/D01002", n: ["Conan", "Conan"], s: ["A hunch", "Linh cảm"], d: ["Names one place that really matters.", "Chỉ ra một nơi thật sự quan trọng."] },
  heiji: { im: "CT-D02/D02002", n: ["Heiji", "Heiji"], s: ["By motorbike", "Phóng xe máy"], d: ["Your next visit does not count as a lead.", "Lần ghé thăm kế tiếp không bị tính."] },
  kid: { im: "CT-D03/D03002", n: ["Kid", "Kid"], s: ["Never been here", "Chưa từng đến đây"], d: ["Your last visit no longer counts. You keep what you learned.", "Lần ghé vừa rồi không còn bị tính. Bạn vẫn giữ điều đã biết."] },
  akai: { im: "CT-D04/D04002", n: ["Akai", "Akai"], s: ["Clear shot", "Tầm ngắm rõ"], d: ["At the end: removes two wrong answers from one question.", "Lúc trả lời: loại hai đáp án sai của một câu hỏi."] },
  furuya: { im: "CT-D05/D05002", n: ["Furuya", "Furuya"], s: ["Cross-check", "Đối chiếu"], d: ["Shows two of your clues that belong together.", "Cho thấy hai manh mối của bạn khớp với nhau."] },
  haibara: { im: "CT-D01/D01012", n: ["Haibara", "Haibara"], s: ["Analysis", "Phân tích"], d: ["Marks which of your clues so far belong to a deduction.", "Đánh dấu manh mối nào bạn đang có thuộc về một suy luận."] }
};

/* scene: the living backdrop of a Beika case (assets/scenery.js); the trips have one for their area */
/* ---------- what the menu shows; the articles and the stories themselves are in casebook-cases.js, which loads after the menu is on the page ---------- */
var PAPERS = [{ date: ["Wednesday, 4 June", "Thứ Tư, 4 tháng 6"] }, { date: ["Thursday, 12 June", "Thứ Năm, 12 tháng 6"] }, { date: ["Saturday, 21 June", "Thứ Bảy, 21 tháng 6"] }, { date: ["Friday, 4 July", "Thứ Sáu, 4 tháng 7"] }, { date: ["Monday, 14 July", "Thứ Hai, 14 tháng 7"] }, { date: ["Tuesday, 22 July", "Thứ Ba, 22 tháng 7"] }, { date: ["Friday, 1 August", "Thứ Sáu, 1 tháng 8"] }, { date: ["Sunday, 10 August", "Chủ nhật, 10 tháng 8"] },
  /* one issue for each trip; it is the only paper on the table there */
  { area: "kyoto", date: ["Saturday, 23 August", "Thứ Bảy, 23 tháng 8"] }, { area: "london", date: ["Friday, 5 September", "Thứ Sáu, 5 tháng 9"] }, { area: "yacht", date: ["Sunday, 14 September", "Chủ nhật, 14 tháng 9"] }, { area: "train", date: ["Saturday, 1 November", "Thứ Bảy, 1 tháng 11"] }, { area: "deep", date: ["Thursday, 20 November", "Thứ Năm, 20 tháng 11"] }, { area: "vietnam", date: ["Friday, 19 December", "Thứ Sáu, 19 tháng 12"] },
  /* the winter of the Meridian Club: three issues of one paper, and the old ones stay on the table */
  { area: "world", date: ["Thursday, 1 January", "Thứ Năm, 1 tháng 1"] }, { area: "world", date: ["Monday, 19 January", "Thứ Hai, 19 tháng 1"] }, { area: "world", date: ["Monday, 2 February", "Thứ Hai, 2 tháng 2"] },
  { area: "atlas", date: ["Monday, 2 March", "Thứ Hai, 2 tháng 3"] }, { area: "atlas", date: ["Friday, 10 April", "Thứ Sáu, 10 tháng 4"] }, { area: "atlas", date: ["Sunday, 17 May", "Chủ nhật, 17 tháng 5"] },
  { area: "yuki", date: ["Saturday, 7 February", "Thứ Bảy, 7 tháng 2"] }, { area: "island", date: ["Saturday, 4 July", "Thứ Bảy, 4 tháng 7"] }, { area: "orbit", date: ["Monday, 8 June", "Thứ Hai, 8 tháng 6"] }, { area: "orbit", date: ["Friday, 18 September", "Thứ Sáu, 18 tháng 9"] }];
/* where a case takes place. w, h: the size of its map; post: the newspaper; the places of the trips come with their stories in casebook-away.js.
   music: the piece while you investigate */
var AREAS = {
  beika: { w: 8, h: 4, n: ["Beika", "Beika"], post: ["The Beika Morning Post", "Nhật báo Beika"], music: "casebook", places: PLACES },
  kyoto: { w: 5, h: 3, n: ["Kyoto", "Kyoto"], post: ["The Kamo River Gazette", "Nhật báo Sông Kamo"], music: "calm" },
  london: { w: 5, h: 3, n: ["London", "London"], post: ["The Marylebone Courier", "Tin nhanh Marylebone"], music: "casebook" },
  yacht: { w: 5, h: 3, n: ["At sea", "Trên biển"], post: ["The Aurora Daily, printed on board", "Bản tin Aurora, in trên tàu"], music: "manor" },
  train: { w: 5, h: 3, n: ["Night train", "Tàu đêm"], post: ["The Northern Evening News", "Tin chiều Phương Bắc"], music: "noir" },
  deep: { w: 5, h: 3, n: ["Yomihama", "Yomihama"], post: ["The North Coast Herald", "Tin tức Bờ Bắc"], music: "deep" },
  /* maps: several maps for one case; each of its places says on which it lies (map) */
  vietnam: { w: 3, h: 3, n: ["Vietnam", "Việt Nam"], post: ["The North–South Express", "Tin nhanh Bắc Nam"], music: "past", maps: [
    { id: "hn", e: "🏮", n: ["Hà Nội", "Hà Nội"] }, { id: "hue", e: "🪷", n: ["Huế", "Huế"] }, { id: "dl", e: "🌲", n: ["Đà Lạt", "Đà Lạt"] }, { id: "ct", e: "🛶", n: ["Cần Thơ", "Cần Thơ"] }] },
  /* six cities for three cases (casebook-world.js) */
  world: { w: 3, h: 2, n: ["Six cities", "Sáu thành phố"], post: ["The Meridian Times", "Thời báo Kinh Tuyến"], music: "noir", maps: [
    { id: "pa", e: "🗼", n: ["Paris", "Paris"] }, { id: "ca", e: "🐪", n: ["Cairo", "Cairo"] }, { id: "ny", e: "🗽", n: ["New York", "New York"] }, { id: "ri", e: "🌴", n: ["Rio", "Rio"] }, { id: "si", e: "🌺", n: ["Singapore", "Singapore"] }, { id: "re", e: "❄️", n: ["Reykjavík", "Reykjavík"] }] },
  /* the second journey, six more (casebook-atlas.js) */
  atlas: { w: 3, h: 2, n: ["Six more cities", "Sáu thành phố khác"], post: ["The Meridian Times", "Thời báo Kinh Tuyến"], music: "manor", maps: [
    { id: "is", e: "🕌", n: ["Istanbul", "Istanbul"] }, { id: "ve", e: "🛶", n: ["Venice", "Venice"] }, { id: "mu", e: "🐘", n: ["Mumbai", "Mumbai"] }, { id: "cp", e: "⛰️", n: ["Cape Town", "Cape Town"] }, { id: "sd", e: "🐚", n: ["Sydney", "Sydney"] }, { id: "mx", e: "🌵", n: ["Mexico", "Mexico"] }] },
  /* two more trips (casebook-trips.js), and the third journey: six cities with four places each (casebook-orbit.js) */
  yuki: { w: 5, h: 3, n: ["Yukimori", "Yukimori"], post: ["The Gorge Messenger", "Tin tức Hẻm Núi"], music: "calm" },
  island: { w: 5, h: 3, n: ["Minakuri Island", "Đảo Minakuri"], post: ["The Island Times", "Thời báo Hải Đảo"], music: "deep" },
  orbit: { w: 2, h: 2, n: ["The third journey", "Hành trình thứ ba"], post: ["The Meridian Times", "Thời báo Kinh Tuyến"], music: "noir", maps: [
    { id: "at", e: "🏛️", n: ["Athens", "Athens"] }, { id: "mk", e: "🐫", n: ["Marrakesh", "Marrakesh"] }, { id: "ba", e: "💃", n: ["Buenos Aires", "Buenos Aires"] }, { id: "bk", e: "🛕", n: ["Bangkok", "Bangkok"] }, { id: "ed", e: "🏰", n: ["Edinburgh", "Edinburgh"] }, { id: "ho", e: "🌋", n: ["Honolulu", "Honolulu"] }] }
};
/* what kind of story it is */
var MOODS = { drama: ["🎬", ["Dramatic", "Kịch tính"]], mystery: ["🔮", ["Mysterious", "Bí ẩn"]], horror: ["🐙", ["A little horror", "Hơi rùng rợn"]], extreme: ["👑", ["Four maps, extremely hard", "Bốn bản đồ, cực khó"]], world: ["🌍", ["Worldwide", "Toàn cầu"]] };
var CASES = [
  { id: "sparrow", ic: "✉️", paper: 0, lvl: 1, scene: "rain", n: ["The Red Sparrow", "Con chim sẻ đỏ"],
    sum: ["A stamp worth a house disappears from a locked room during a dinner for three guests. Everybody is searched, and nobody has it.", "Một con tem đáng giá cả căn nhà biến mất khỏi phòng khóa kín giữa bữa tối có ba vị khách. Ai cũng bị khám, và không ai giữ nó."] },
  { id: "balloons", ic: "🎈", paper: 1, lvl: 2, scene: "balloons", n: ["Seven Red Balloons", "Bảy quả bóng đỏ"],
    sum: ["Every morning a red balloon hangs on the toymaker's gate, and the number on it grows smaller. What happens at zero?", "Mỗi sáng có một quả bóng đỏ treo trước cổng nhà vua đồ chơi, và con số trên đó cứ nhỏ dần. Điều gì xảy ra khi về không?"] },
  { id: "notes", ic: "🎹", paper: 2, lvl: 3, scene: "recital", n: ["Seven Notes in the Dark", "Bảy nốt nhạc trong bóng tối"],
    sum: ["At the last rehearsal a pianist collapses. Before her eyes close, she plays seven notes that belong to no piece of music.", "Trong buổi tập cuối, nữ nghệ sĩ piano gục xuống. Trước khi nhắm mắt, cô đàn bảy nốt không thuộc bản nhạc nào."] },
  { id: "twice", ic: "🪞", paper: 3, lvl: 4, scene: "present", n: ["The Man Who Was Seen Twice", "Người đàn ông ở hai nơi"],
    sum: ["At eight in the evening a man opens his box at the bank. At eight in the evening the same man gives a speech at the hotel. A necklace is gone.", "Tám giờ tối, một người đàn ông mở két của mình ở ngân hàng. Cũng tám giờ tối, chính ông ta đang phát biểu ở khách sạn. Và một sợi dây chuyền biến mất."] },
  { id: "feathers", ic: "🪶", paper: 4, lvl: 5, scene: "feathers", n: ["Three Black Feathers", "Ba chiếc lông vũ đen"],
    sum: ["Three houses, three nights, three worthless things gone. Behind them waits a crime that is thirty years old, and it ends tonight at twelve.", "Ba ngôi nhà, ba đêm, ba món đồ vô giá trị biến mất. Đằng sau là một tội ác đã ba mươi năm, và nó sẽ khép lại lúc mười hai giờ đêm nay."] },
  { id: "watson", ic: "🐕", paper: 5, lvl: 2, scene: "morning", n: ["The Dog Who Went to Osaka", "Chú chó đi Osaka"],
    sum: ["Every Monday a brown dog disappears, and every Monday night he comes home, washed and happy. Last night a burglar came, and stole only his collar.", "Thứ Hai nào chú chó nâu cũng biến mất, và tối thứ Hai nào chú cũng về nhà, sạch sẽ và vui vẻ. Đêm qua có kẻ trộm lẻn vào, và chỉ lấy đi cái vòng cổ."] },
  { id: "room", ic: "🗝️", paper: 6, lvl: 3, scene: "hotel", n: ["The Room That Was Not There", "Căn phòng biến mất"],
    sum: ["At midnight a woman leaves her brother in room 512. At one she comes back. It is another room, a stranger is asleep in it, and nobody has ever seen her brother.", "Nửa đêm, một cô gái để anh trai ở lại phòng 512. Một giờ sáng cô quay về. Đó là một căn phòng khác, có người lạ đang ngủ, và chưa ai từng thấy anh trai cô."] },
  { id: "snow", ic: "❄️", paper: 7, lvl: 4, scene: "snow", n: ["Snow in August", "Tuyết tháng Tám"],
    sum: ["On the hottest night of the year it snows on the Suzukis' garden party for three minutes. When the lights come on again, a famous pearl is gone.", "Vào đêm nóng nhất trong năm, tuyết rơi ba phút xuống tiệc vườn nhà Suzuki. Khi đèn sáng trở lại, viên ngọc trai nổi tiếng đã biến mất."] },
  { id: "mask", ic: "👺", paper: 8, lvl: 2, area: "kyoto", mood: "mystery", n: ["The Mask That Weeps", "Chiếc mặt nạ biết khóc"],
    sum: ["Kyoto, late summer. For three mornings a wooden mask, four hundred years old, has wept real tears. Tomorrow it is to be sold.", "Kyoto, cuối hè. Ba buổi sáng liền, một chiếc mặt nạ gỗ bốn trăm năm tuổi nhỏ những giọt nước mắt thật. Ngày mai nó sẽ được bán."] },
  { id: "london", ic: "🎻", paper: 9, lvl: 3, area: "london", mood: "mystery", n: ["The Last Client of Baker Street", "Vị khách cuối cùng của phố Baker"],
    sum: ["A letter to Sherlock Holmes, unopened since 1895. The man who opened it is gone from a locked room in which a violin was still playing.", "Một lá thư gửi Sherlock Holmes, chưa ai mở từ năm 1895. Người mở nó đã biến mất khỏi căn phòng khóa kín, nơi tiếng vĩ cầm vẫn còn vang."] },
  { id: "yacht", ic: "🛥️", paper: 10, lvl: 3, area: "yacht", mood: "drama", n: ["The Toast at Nine", "Lời nâng ly lúc chín giờ"],
    sum: ["A yacht in a storm. “One of you sank the Hotaru,” says the owner, “and at midnight I will say who.” At eleven there is a splash.", "Một du thuyền giữa cơn bão. “Một người trong các vị đã đánh chìm tàu Hotaru,” chủ tàu nói, “và nửa đêm tôi sẽ nói tên.” Mười một giờ, có tiếng rơi xuống nước."] },
  { id: "train", ic: "🚆", paper: 11, lvl: 4, area: "train", mood: "drama", n: ["Eleven Minutes in the Dark", "Mười một phút trong bóng tối"],
    sum: ["The night train is deep under the sea when the lights go out. When they return, the most important witness in Japan has left a guarded compartment.", "Tàu đêm đang ở sâu dưới đáy biển thì đèn vụt tắt. Khi đèn sáng lại, nhân chứng quan trọng nhất nước Nhật đã biến mất khỏi khoang có người canh."] },
  { id: "deep", ic: "🐙", paper: 12, lvl: 5, area: "deep", mood: "horror", n: ["What the Tide Sings", "Khúc hát của thủy triều"],
    sum: ["In a fishing village at the end of the road, everybody dreams the same dream. The well sings at night. And the professor who came to listen has gone down the stairs.", "Ở một làng chài nơi con đường kết thúc, ai cũng mơ cùng một giấc mơ. Đêm đêm, giếng nước cất tiếng hát. Và vị giáo sư đến để lắng nghe đã bước xuống những bậc thang."] },
  { id: "steps", ic: "👣", paper: 20, lvl: 3, area: "yuki", mood: "drama", n: ["Where the Footprints End", "Nơi dấu chân kết thúc"],
    sum: ["A village cut off by snow. An old man's footprints lead eighty steps out into a white field, and stop. No hole, no second track, no way back.", "Một ngôi làng bị tuyết cô lập. Dấu chân của một cụ già dẫn tám mươi bước ra cánh đồng trắng, rồi dừng lại. Không hố, không dấu chân thứ hai, không lối về."] },
  { id: "thirteen", ic: "🕯️", paper: 21, lvl: 4, area: "island", mood: "horror", n: ["The Thirteenth Guest", "Vị khách thứ mười ba"],
    sum: ["Twelve people live on the island. On the night of the typhoon, thirteen were sitting in the shelter. Everybody knew every face. In the morning they were twelve again.", "Trên đảo có mười hai người. Đêm bão, mười ba người ngồi trong nhà trú. Khuôn mặt nào ai cũng quen. Sáng ra, họ lại là mười hai."] },
  { id: "vietnam", ic: "🏚️", paper: 13, lvl: 6, area: "vietnam", mood: "extreme", n: ["The Lady of Four Houses", "Người đàn bà của bốn ngôi nhà"],
    sum: ["Four old mansions, from Hà Nội to Cần Thơ. Every night at nine the same woman in white stands at a window in all four of them. Now one of the heirs has walked into her house, and has not come out.", "Bốn dinh thự cổ, từ Hà Nội đến Cần Thơ. Chín giờ mỗi tối, cùng một người đàn bà áo trắng đứng bên cửa sổ ở cả bốn ngôi nhà. Và giờ đây, một người thừa kế đã bước vào nhà mình rồi không trở ra."] },
  { id: "midnights", ic: "🎆", paper: 14, lvl: 4, area: "world", mood: "world", scene: "w1", n: ["Six Midnights", "Sáu lần nửa đêm"],
    sum: ["On New Year's Eve six silver animals vanish from six locked cases, in six cities, each at the stroke of midnight. Between Cairo and Paris the thief had one hour.", "Đêm giao thừa, sáu con thú bạc biến mất khỏi sáu tủ khóa kín, ở sáu thành phố, đều đúng nửa đêm. Từ Cairo đến Paris, tên trộm chỉ có một tiếng."] },
  { id: "novel", ic: "📖", paper: 15, lvl: 5, area: "world", mood: "world", scene: "w2", n: ["The Book That Writes Itself", "Cuốn sách tự viết"],
    sum: ["In ten thousand copies all over the world, new chapters appear on blank pages by themselves. Each of them tells of a theft that happened the night before. One chapter is still missing.", "Trong mười nghìn cuốn sách khắp thế giới, những chương mới tự hiện ra trên trang trắng. Chương nào cũng kể một vụ trộm vừa xảy ra đêm trước. Vẫn còn thiếu một chương."] },
  { id: "zero", ic: "0️⃣", paper: 16, lvl: 6, area: "world", mood: "world", scene: "w3", n: ["Everybody Killed Zero", "Ai cũng đã giết Zero"],
    sum: ["Nobody has ever seen the founder of the greatest detective club in the world. This morning, at the same minute, six people in six cities confess to the same murder. Each of them did it alone.", "Chưa ai từng thấy người sáng lập câu lạc bộ thám tử lớn nhất thế giới. Sáng nay, cùng một phút, sáu người ở sáu thành phố nhận tội cho cùng một vụ giết người. Ai cũng nói mình làm một mình."] },
  { id: "sailor", ic: "⚰️", paper: 17, lvl: 4, area: "atlas", mood: "world", scene: "a1", n: ["The Man Who Died Six Times", "Người chết sáu lần"],
    sum: ["From Monday to Saturday the same famous sailor dies in six cities, each time before a crowd, each time with a certificate. And each morning his body is gone.", "Từ thứ Hai đến thứ Bảy, cùng một nhà hàng hải lừng danh chết ở sáu thành phố, lần nào cũng trước đám đông, lần nào cũng có giấy chứng tử. Và sáng nào thi thể cũng biến mất."] },
  { id: "statues", ic: "🗿", paper: 18, lvl: 5, area: "atlas", mood: "world", scene: "a2", n: ["The Night the Statues Turned", "Đêm những bức tượng xoay mình"],
    sum: ["In a single night six bronze statues on five continents have turned round. All of them are staring at the same place, and half the world is on its way there.", "Chỉ trong một đêm, sáu bức tượng đồng trên khắp các châu lục đã xoay mình. Tất cả cùng nhìn về một nơi, và nửa thế giới đang đổ về đó."] },
  { id: "ring", ic: "⭕", paper: 19, lvl: 6, area: "atlas", mood: "world", scene: "a3", n: ["The Ring of Six", "Vòng tròn sáu người"],
    sum: ["Six perfect crimes in six cities. Each time everybody knows who wanted it, and each time that person was at home, among a hundred witnesses. The best detectives in the world have given up.", "Sáu tội ác hoàn hảo ở sáu thành phố. Vụ nào ai cũng biết kẻ nào muốn thế, và vụ nào kẻ ấy cũng đang ở nhà, giữa trăm nhân chứng. Những thám tử giỏi nhất thế giới đã bỏ cuộc."] },
  { id: "doors", ic: "🚪", paper: 22, lvl: 5, area: "orbit", mood: "horror", scene: "o1", n: ["The Thief of Doors", "Kẻ trộm những cánh cửa"],
    sum: ["In five cities somebody steals one old door, and hangs a new one in its place. Every night at three, something knocks on the new doors. From the inside.", "Ở năm thành phố, có kẻ trộm một cánh cửa cũ rồi lắp cửa mới vào chỗ đó. Đêm nào cũng vậy, lúc ba giờ, có thứ gì gõ vào những cánh cửa mới. Từ bên trong."] },
  { id: "witness", ic: "🎥", paper: 23, lvl: 6, area: "orbit", mood: "world", scene: "o2", n: ["Six Thieves, One Violin", "Sáu tên trộm, một cây đàn"],
    sum: ["Two hundred million people watch live as the most famous violin in the world is stolen. In each of six cities they saw a different thief.", "Hai trăm triệu người xem trực tiếp cây vĩ cầm nổi tiếng nhất thế giới bị đánh cắp. Ở mỗi thành phố trong sáu nơi, họ thấy một tên trộm khác nhau."] }];
/* puts the stories in: papers: the articles of each issue, cases: {id: the rest of the case} */
/* from: the number of the first issue */
function fill(papers, cases, from) { papers.forEach(function (a, i) { PAPERS[i + (from || 0)].a = a; }); CASES.forEach(function (c) { var x = cases[c.id]; for (var k in x) c[k] = x[k]; }); }

/* ---------- the rules ---------- */
var MAIN = 20, BONUS = 10, LEAD = 5, MISS = 2;
function def(id) { return CASES.filter(function (c) { return c.id === id; })[0]; }
/* the map of a case; the places of all maps have different keys, so place() needs only the key */
function area(id) { return AREAS[def(id).area || "beika"]; }
function town(id) { return area(id).places; }
function place(k) { for (var a in AREAS) if (AREAS[a].places && AREAS[a].places[k]) return AREAS[a].places[k]; return null; }
function name(k) { var p = place(k); return p.n || p.who; }
/* st: everything about one attempt; plain data, so it can be saved. seen: visits in order, {k, free}; got: clues; links: which deductions; miss: wrong links */
function start(id, helper) { return { id: id, helper: helper, used: 0, bike: 0, seen: [], got: def(id).start.slice(), links: [], miss: 0, tried: [], cut: [], ans: [], out: [], mark: [], done: 0, ev: [], hp: 0 }; }
function been(st, k) { return st.seen.some(function (v) { return v.k === k; }); }
function leads(st) { return st.seen.filter(function (v) { return !v.free; }).length; }
function take(st, l) { var n = (l || []).filter(function (c) { return st.got.indexOf(c) < 0; }); st.got = st.got.concat(n); return n; }
var LATE = ["You are too late. Whoever could have told you something is no longer here.", "Bạn đến quá muộn. Người có thể kể cho bạn điều gì đó không còn ở đây nữa."];
/* what a place says; the clues it holds */
function entry(st, k) { if (st.gone && st.gone.indexOf(k) > -1) return { t: LATE, c: [], hit: 0 }; var C = def(st.id), a = C.at[k], p = place(k); return a ? { t: a.t, c: a.c || [], hit: 1 } : { t: p.m || NOBODY, c: [], hit: 0 }; }
function visit(st, k) { if (st.done || !town(st.id)[k] || been(st, k)) return null; var e = entry(st, k); st.seen.push({ k: k, free: st.bike }); st.bike = 0; return { t: e.t, hit: e.hit, c: take(st, e.c) }; }
function article(id) { for (var i = 0; i < PAPERS.length; i++) if (PAPERS[i].a) for (var j = 0; j < PAPERS[i].a.length; j++) if (PAPERS[i].a[j].id === id) return PAPERS[i].a[j]; return null; }
function clue(st, id) { var a = article(id); return a ? { e: "📰", n: a.h, d: a.t, paper: 1 } : def(st.id).clues[id]; }
/* the issues on the table: this case's and the older ones */
function papers(st) { var C = def(st.id); return PAPERS.slice(0, C.paper + 1).filter(function (p) { return p.area === C.area; }); }
function cut(st, id) { if (st.done || !papers(st).some(function (p) { return p.a.some(function (a) { return a.id === id; }); })) return []; return take(st, [id]); }
function linkOf(st, a, b) { return def(st.id).links.findIndex(function (l) { return (l.a === a && l.b === b) || (l.a === b && l.b === a); }); }
/* two clues: "same" (the same one), "known", "again" (tried before, costs nothing), -1 wrong, or the number of the deduction */
/* two clues of the same trail that prove nothing by themselves: no conclusion, but no mistake either. Those that prove one answer together always count */
function near(st, a, b) {
  var C = def(st.id), w = (C.near || "").split(" "); return w.indexOf(a + "+" + b) > -1 || w.indexOf(b + "+" + a) > -1 || C.q.some(function (q) { return q.why.indexOf(a) > -1 && q.why.indexOf(b) > -1; });
}
/* gives points back for pairs that an earlier version of the game counted as wrong */
function mend(st) { st.tried = st.tried.filter(function (id) { var p = id.split(","), ok = linkOf(st, p[0], p[1]) > -1 || near(st, p[0], p[1]); if (ok) st.miss--; return !ok; }); st.miss = Math.max(0, st.miss); return st; }
function link(st, a, b) {
  if (st.done || a === b || st.got.indexOf(a) < 0 || st.got.indexOf(b) < 0) return "same"; var i = linkOf(st, a, b), id = [a, b].sort().join();
  if (i > -1) { if (st.links.indexOf(i) > -1) return "known"; st.links.push(i); take(st, [def(st.id).links[i].gives].filter(Boolean)); return i; }
  if (near(st, a, b)) return "near"; if (st.tried.indexOf(id) > -1) return "again"; st.tried.push(id); st.miss++; return -1;
}
/* the detective's skill. Answers null when it cannot help now, and is then not used up. q: the question (Akai) */
function help(st, q) {
  if (st.used || st.done) return null; var C = def(st.id), h = st.helper, r = null;
  if (h === "conan") { var k = C.path.filter(function (x) { return !been(st, x); })[0]; if (k) r = { place: k }; }
  if (h === "heiji" && !st.bike) { st.bike = 1; r = { bike: 1 }; }
  if (h === "kid") { var v = st.seen[st.seen.length - 1]; if (v && !v.free) { v.free = 1; r = { place: v.k }; } }
  if (h === "akai" && C.q[q] && !st.out.length) { st.out = [q].concat(C.q[q].o.map(function (x, i) { return i; }).slice(-2)); r = { q: q }; }
  if (h === "furuya") { var l = C.links.filter(function (x, i) { return st.links.indexOf(i) < 0 && st.got.indexOf(x.a) > -1 && st.got.indexOf(x.b) > -1; })[0]; if (l) r = { pair: [l.a, l.b] }; }
  if (h === "haibara") { var m = st.got.filter(function (c) { return C.links.some(function (x) { return x.a === c || x.b === c; }); }); if (m.length) { st.mark = m; r = { mark: m }; } }
  if (r) st.used = 1; return r;
}
/* order in which the answers are shown: mixed, but always the same for a question */
function order(id, q) {
  var l = def(id).q[q].o.map(function (x, i) { return i; }), s = 2166136261, i, j, t, k = id + ":" + q; for (i = 0; i < k.length; i++) s = Math.imul(s ^ k.charCodeAt(i), 16777619);
  function next() { s = (s + 0x6D2B79F5) | 0; var x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return (x ^ (x >>> 14)) >>> 0; }
  for (i = l.length - 1; i > 0; i--) { j = next() % (i + 1); t = l[i]; l[i] = l[j]; l[j] = t; }
  return l;
}
/* answers are the numbers of the options in the data, so 0 is always right */
function score(st) {
  var C = def(st.id), right = 0, pts = 0, guess = 0, miss = (st.miss + (st.face ? st.face.miss : 0)) * MISS, hint = st.hp || 0; C.q.forEach(function (q, i) { if (st.ans[i] === 0) { right++; if (q.bonus) pts += BONUS; else if (st.proof && !fits(st.id, i, st.proof[i])) { pts += MAIN / 2; guess++; } else pts += MAIN; } });
  var over = leads(st) - C.path.length, walk = over > 0 ? -over * LEAD : Math.min(-over, 2) * (C.q.every(function (q, i) { return q.bonus || st.ans[i] === 0; }) ? LEAD : 0), total = Math.max(0, pts + walk - miss - hint);
  return { right: right, of: C.q.length, pts: pts, walk: walk, miss: -miss, hint: -hint, guess: guess, total: total, main: C.q.every(function (q, i) { return q.bonus || st.ans[i] === 0; }) };
}
/* ---------- your theory: a clue as proof for each main question. It fits if it proves the answer, or belongs to a clue that does, or is named in ok (casebook-play.js). A right answer without proof is a guess: half the points ---------- */
function fits(id, q, c) { var C = def(id), w = C.q[q].why, p = root.Casebook.PLAY && root.Casebook.PLAY[id]; return !!c && (w.indexOf(c) > -1 || (!!p && !!p.ok && (p.ok[q] || "").split(" ").indexOf(c) > -1) || C.links.some(function (l) { return (l.gives === c && (w.indexOf(l.a) > -1 || w.indexOf(l.b) > -1)) || (l.a === c && w.indexOf(l.b) > -1) || (l.b === c && w.indexOf(l.a) > -1); })); }
/* ---------- the case goes on without you: a warning, and later the event itself, which closes one place. That place is never on Conan's way (casebook-play.js) ---------- */
function when(id) { var n = def(id).path.length; return n > 6 ? [3, 6] : [2, 4]; }
function play(st) { return root.Casebook.PLAY && root.Casebook.PLAY[st.id]; }
/* what happens after this visit; at: the visit during which it happened */
function tick(st) {
  var p = play(st), n = leads(st), T = when(st.id); if (!p || !st.ev || st.done) return []; return p.ev.map(function (e, i) { return i; }).filter(function (i) { return n >= T[i] && !st.ev.some(function (x) { return x.i === i; }); }).map(function (i) {
    st.ev.push({ i: i, at: st.seen.length - 1 }); var k = p.ev[i].k; if (k && !been(st, k)) (st.gone = st.gone || []).push(k); return i; });
}
/* ---------- the scene: one thing is odd. Two tries; whoever sees it gets the next hint for nothing ---------- */
function look(st, x) { var p = play(st); if (!p || st.eye || st.done || !been(st, p.look.k) || p.look.o.indexOf(x) < 0) return null; if (x === p.look.odd) { st.eye = 1; st.free = 1; return 1; } st.off = (st.off || []).concat(x); if (st.off.length > 1) st.eye = -1; return 0; }
/* ---------- hints: three steps for the same thing, each clearer and dearer. First what you could join, then what you should read, then where to go ---------- */
var HINT = [1, 2, 3], HINTS = 40;
function aim(st) {
  var C = def(st.id), need = [], has = function (c) { return st.got.indexOf(c) > -1; }, i;
  for (i = 0; i < C.links.length; i++) if (!C.links[i].more && st.links.indexOf(i) < 0 && has(C.links[i].a) && has(C.links[i].b)) return { kind: "pair", id: "pair" + i, pair: [C.links[i].a, C.links[i].b] };
  C.links.forEach(function (l) { if (!l.more) [[l.a, l.b], [l.b, l.a]].forEach(function (x) { if (article(x[0]) && !has(x[0]) && has(x[1])) need.push(x[0]); }); });
  if (need.length) return { kind: "paper", id: need[0], art: need[0] };
  var k = C.path.filter(function (x) { return !been(st, x); })[0]; if (k) { var q = C.q.findIndex(function (q) { return !q.bonus && q.why.some(function (w) { return (C.at[k].c || []).indexOf(w) > -1; }); }); return { kind: "place", id: k, place: k, q: q }; }
  C.q.forEach(function (q) { if (!q.bonus) q.why.forEach(function (w) { if (article(w) && !has(w)) need.push(w); }); }); return need.length ? { kind: "paper", id: need[0], art: need[0] } : { kind: "solve", id: "solve" };
}
/* what the next hint would cost. All hints of a case together never cost more than HINTS, so whoever is stuck can still finish with a score */
function price(st) { var a = aim(st), h = st.hl; if (a.kind === "solve" || st.free) return 0; return Math.min(HINTS - (st.hp || 0), h && h.id === a.id ? (h.lvl > 2 ? 0 : HINT[h.lvl]) : HINT[0]); }
function hint(st) { if (st.done) return null; var a = aim(st), c = price(st), h = st.hl; if (a.kind !== "solve") { var again = h && h.id === a.id; if (!(again && h.lvl > 2)) { if (st.free) st.free = 0; else st.hp = (st.hp || 0) + c; } st.hl = { id: a.id, lvl: again ? Math.min(3, h.lvl + 1) : 1 }; a.lvl = st.hl.lvl; } a.cost = c; return a; }
/* ---------- the confrontation: only if all main answers are right. Whoever has the culprit but not the whole truth gets no confession: that is what the bittersweet endings tell. Three lies; show the clue that breaks each. A wrong clue costs as much as a wrong pair ---------- */
function face(st) { var p = play(st); if (!p || !st.done || !st.proof || !score(st).main) return null; return st.face || (st.face = { i: 0, miss: 0, off: [], end: 0 }); }
/* 1: that breaks it; 0: it does not; c null: you give up, and the rest stays unsaid */
function show(st, c) { var f = face(st), l; if (!f || f.end) return null; if (!c) { f.end = -1; return null; } l = play(st).face.lies[f.i]; if (st.got.indexOf(c) < 0 || f.off.indexOf(c) > -1) return null; if (l.by.indexOf(c) < 0) { f.miss++; f.off.push(c); return 0; } f.i++; f.off = []; if (f.i === 3) f.end = 1; return 1; }
/* ---------- what your partner says about a visit; always the same for the same place ---------- */
function word(st, i) {
  var S = root.Casebook.SAY && root.Casebook.SAY[st.helper], v = st.seen[i], e, l, n = 0, j; if (!S || !v) return null; if (i === 0 && S.at[st.id]) return S.at[st.id]; e = entry(st, v.k); l = e.c.length ? S.clue : e.hit ? S.talk : S.none; for (j = 0; j < v.k.length; j++) n += v.k.charCodeAt(j); return l[(n + i) % l.length];
}
/* the four endings, best first, and what each of them asks for */
var ENDS = [
  { id: "best", ic: "🌟", n: ["Best", "Trọn vẹn"], d: ["All six answers are right.", "Trả lời đúng cả sáu câu."] },
  { id: "good", ic: "🙂", n: ["Good", "Tốt đẹp"], d: ["All four main answers are right.", "Trả lời đúng cả bốn câu chính."] },
  { id: "sad", ic: "🌧️", n: ["Bittersweet", "Dang dở"], d: ["You find the culprit, but not the whole truth.", "Tìm ra thủ phạm, nhưng chưa thấy hết sự thật."] },
  { id: "bad", ic: "🌑", n: ["Bad", "Tăm tối"], d: ["The culprit gets away.", "Thủ phạm thoát tội."] }];
function ending(st) { var C = def(st.id), s = score(st); return ENDS[s.right === s.of ? 0 : s.main ? 1 : st.ans[C.key] === 0 ? 2 : 3]; }
function finish(st, ans, proof) { if (st.done) return score(st); st.ans = ans.slice(); if (proof) st.proof = proof.slice(); st.done = 1; return score(st); }
var RANKS = [[101, ["You have beaten Conan", "Bạn đã vượt qua Conan"]], [100, ["Conan's equal", "Ngang tài với Conan"]], [80, ["Great detective of the East", "Thám tử lừng danh miền Đông"]], [60, ["Real detective", "Thám tử thực thụ"]], [40, ["Good nose", "Có khiếu đánh hơi"]], [20, ["Detective Boys, junior rank", "Đội thám tử nhí, tập sự"]], [0, ["Sleeping Kogoro, without the needle", "Kogoro ngủ gật, thiếu cây kim"]]];
function rank(n) { return RANKS.filter(function (r) { return n >= r[0]; })[0][1]; }

/* the cases of the Meridian Club, around the world */
function wide(c) { return ["world", "atlas", "orbit"].indexOf(c.area) > -1; }
/* ---------- a career: all best scores together, and stamps. m: best: {case: score}, ends: {case: [endings]}, log: {case: {face, eye, clean, help}}, duels ---------- */
var CAREER = [[0, ["Newcomer", "Tân binh"]], [100, ["Junior detective", "Thám tử tập sự"]], [400, ["Detective", "Thám tử"]], [800, ["Kogoro's secret weapon", "Vũ khí bí mật của Kogoro"]], [1300, ["Great detective", "Đại thám tử"]], [2000, ["Legend of Beika", "Huyền thoại Beika"]]];
function count(o, f) { return Object.keys(o || {}).filter(function (k) { return def(k) && f(o[k], k); }).length; }
function solved(m, f) { return count(m.ends, function (l, k) { return (l.indexOf("best") > -1 || l.indexOf("good") > -1) && (!f || f(def(k))); }); }
/* how many cases there are of a kind: counted, so that a new case changes the stamps by itself. The number word in the text is checked by the test */
function many(f) { return CASES.filter(f).length; }
function home(c) { return !c.area; }
function trip(c) { return !!c.area && !wide(c); }
function ghost(c) { return c.mood === "horror"; }
function six(c) { return c.lvl > 5; }
var STAMPS = [
  ["🔎", ["First case", "Vụ đầu tiên"], ["Solve one case", "Phá một vụ án"], 1, function (m) { return solved(m); }],
  ["🏘️", ["Hero of Beika", "Người hùng Beika"], ["Solve all eight cases in Beika", "Phá cả tám vụ ở Beika"], many(home), function (m) { return solved(m, home); }],
  ["🧳", ["Far from home", "Xa nhà"], ["Solve all eight cases away from Tokyo", "Phá cả tám vụ bên ngoài Tokyo"], many(trip), function (m) { return solved(m, trip); }],
  ["🌍", ["Citizen of the world", "Công dân thế giới"], ["Solve all eight worldwide cases", "Phá cả tám vụ toàn cầu"], many(wide), function (m) { return solved(m, wide); }],
  ["👑", ["Extreme", "Cực hạn"], ["Solve all four six-star cases", "Phá cả bốn vụ sáu sao"], many(six), function (m) { return solved(m, six); }],
  ["👻", ["Not afraid of the dark", "Không sợ bóng tối"], ["Solve all three horror cases", "Phá cả ba vụ rùng rợn"], many(ghost), function (m) { return solved(m, ghost); }],
  ["🏅", ["Conan's equal", "Ngang tài Conan"], ["Score 100 or more in five cases", "Đạt từ 100 điểm trong năm vụ"], 5, function (m) { return count(m.best, function (b) { return b >= 100; }); }],
  ["🚀", ["Faster than Conan", "Nhanh hơn Conan"], ["Score more than 100 in three cases", "Đạt trên 100 điểm trong ba vụ"], 3, function (m) { return count(m.best, function (b) { return b > 100; }); }],
  ["🗣️", ["They all confess", "Ai cũng thú tội"], ["Break all three lies without a mistake, in five cases", "Lật tẩy cả ba lời nói dối không sai lần nào, trong năm vụ"], 5, function (m) { return count(m.log, function (l) { return l.face; }); }],
  ["👁️", ["Sharp eye", "Mắt tinh"], ["Find the odd thing in ten scenes", "Tìm ra điểm lạ ở mười hiện trường"], 10, function (m) { return count(m.log, function (l) { return l.eye; }); }],
  ["🧠", ["On my own", "Tự lực"], ["Solve five cases without a hint", "Phá năm vụ không cần gợi ý"], 5, function (m) { return count(m.log, function (l) { return l.clean; }); }],
  ["🤝", ["Six friends", "Sáu người bạn"], ["Close a case with each of the six partners", "Khép lại một vụ cùng mỗi người trong sáu cộng sự"], 6, function (m) { var h = {}; Object.keys(m.log || {}).forEach(function (k) { (m.log[k].help || []).forEach(function (x) { h[x] = 1; }); }); return Object.keys(h).length; }],
  ["🎭", ["Four fates", "Bốn số phận"], ["See all four endings of one case", "Xem đủ bốn kết thúc của một vụ"], 4, function (m) { return Math.max.apply(null, [0].concat(Object.keys(m.ends || {}).map(function (k) { return m.ends[k].length; }))); }],
  ["🎬", ["Every story told", "Trọn mọi câu chuyện"], ["See every ending of every case", "Xem mọi kết thúc của mọi vụ"], CASES.length * ENDS.length, function (m) { return Object.keys(m.ends || {}).reduce(function (n, k) { return n + (def(k) ? m.ends[k].length : 0); }, 0); }],
  ["⚔️", ["Rivals", "Kỳ phùng địch thủ"], ["Play a case as two detectives", "Chơi một vụ với hai thám tử"], 1, function (m) { return m.duels || 0; }],
  ["📚", ["The whole casebook", "Trọn bộ sổ vụ án"], ["Solve every case", "Phá mọi vụ án"], CASES.length, function (m) { return solved(m); }]];
function career(m) { var p = Object.keys(m.best || {}).reduce(function (n, k) { return n + (def(k) ? m.best[k] : 0); }, 0), i = CAREER.filter(function (r) { return p >= r[0]; }).length - 1; return { pts: p, rank: CAREER[i][1], from: CAREER[i][0], next: CAREER[i + 1] ? CAREER[i + 1][0] : 0, stamps: STAMPS.map(function (s) { var n = Math.min(s[3], s[4](m)); return { e: s[0], n: s[1], d: s[2], of: s[3], has: n, on: n >= s[3] }; }) }; }
/* ---------- a saved attempt may be damaged. whole: can it be used at all; known: does everything in it still exist (the story has to be loaded) ---------- */
function whole(st, id) { return !!st && typeof st === "object" && st.id === id && !!def(id) && !!HELPERS[st.helper] && ["seen", "got", "links", "tried", "ans", "out", "mark"].every(function (k) { return Array.isArray(st[k]); }) && typeof st.miss === "number"; }
function known(st) {
  var C = def(st.id), T = town(st.id); return st.seen.every(function (v) { return !!v && !!T[v.k]; }) && st.got.every(function (c) { return !!C.clues[c] || !!article(c); }) && st.links.every(function (i) { return !!C.links[i]; }) && (st.ev || []).every(function (x) { return !!x && x.i >= 0 && x.i < 2; });
}
/* the saved game m, with everything that is sound; what is broken is left out */
function sound(m) {
  function obj(x) { return x && typeof x === "object" && !Array.isArray(x) ? x : {}; } function only(o, ok) { o = obj(o); Object.keys(o).forEach(function (k) { if (!def(k) || !ok(o[k], k)) delete o[k]; }); return o; }
  m.open = only(m.open, whole); m.best = only(m.best, function (n) { return typeof n === "number"; }); m.ends = only(m.ends, Array.isArray); m.log = only(m.log, function (l) { return !!l && typeof l === "object"; }); Object.keys(m.log).forEach(function (k) { if (!Array.isArray(m.log[k].help)) m.log[k].help = []; });
  m.duel = only(m.duel, function (d, k) { return !!d && Array.isArray(d.st) && d.st.length === 2 && d.st.every(function (s) { return whole(s, k); }) && (d.turn === 0 || d.turn === 1); });
  if (!HELPERS[m.helper2] || m.helper2 === m.helper) m.helper2 = m.helper === "heiji" ? "conan" : "heiji"; return m;
}
/* ---------- two detectives, one device: two attempts at the same case; a turn is one lead ---------- */
function duel(id, a, b) { return { id: id, turn: 0, went: 0, st: [start(id, a), start(id, b)] }; }
/* may the one whose turn it is still go somewhere? If the other has already answered, there is nobody to wait for */
function canGo(D) { return !D.st[D.turn].done && (!D.went || !!D.st[1 - D.turn].done); }
function walk(D, k) { if (!canGo(D)) return null; var st = D.st[D.turn], r = visit(st, k); if (r && !st.seen[st.seen.length - 1].free) D.went = 1; return r; }
/* hands over; false if the other has already answered */
function pass(D) { D.went = 0; if (D.st[1 - D.turn].done) return false; D.turn = 1 - D.turn; return true; }
/* 0 or 1: who won; -1: nobody. The same points: whoever needed fewer leads */
function winner(D) { var a = score(D.st[0]).total, b = score(D.st[1]).total, x = leads(D.st[1]) - leads(D.st[0]); return a !== b ? (a > b ? 0 : 1) : x ? (x > 0 ? 0 : 1) : -1; }

root.Casebook = { wide: wide, whole: whole, known: known, sound: sound, fits: fits, when: when, tick: tick, look: look, aim: aim, price: price, hint: hint, HINT: HINT, HINTS: HINTS, face: face, show: show, word: word, career: career, CAREER: CAREER, STAMPS: STAMPS, duel: duel, canGo: canGo, walk: walk, pass: pass, winner: winner, fill: fill, AREAS: AREAS, MOODS: MOODS, area: area, town: town, place: place, PLACES: PLACES, HELPERS: HELPERS, PAPERS: PAPERS, CASES: CASES, NOBODY: NOBODY, PTS: { main: MAIN, bonus: BONUS, lead: LEAD, miss: MISS }, def: def, name: name, start: start, been: been, leads: leads, entry: entry, visit: visit, article: article, clue: clue, papers: papers, cut: cut, link: link, near: near, mend: mend, help: help, order: order, score: score, finish: finish, ENDS: ENDS, ending: ending, rank: rank, RANKS: RANKS };
if (typeof module !== "undefined") module.exports = root.Casebook;
})(typeof window !== "undefined" ? window : globalThis);
