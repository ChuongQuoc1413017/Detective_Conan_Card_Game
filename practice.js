
(function(){
var root=document.getElementById("pgame"); if(!root) return;
var OVER={over:true}, G=null, UID=0, OPP="random";
try{var savedOpp=localStorage.getItem("conanOpp");if(savedOpp)OPP=savedOpp}catch(e){}
var BOTS={easy:{name:"Novice",tag:"Easy",desc:"Learning the game: overlooks good moves and misjudges others. Good for your first games."},
  normal:{name:"Sleuth",tag:"Normal",desc:"Knows the basics and plays sensibly, but still makes mistakes."},
  hard:{name:"Master Sleuth",tag:"Hard",desc:"Attacks your evidence when your guards are down and saves Cut-ins for when they matter. Few mistakes."},
  expert:{name:"Detective vs Sleuth",tag:"Expert",desc:"A seasoned player with hundreds of thousands of practice games behind it. Rarely slips. It never looks at your hand or the order of either deck."},
  supreme:{name:"Supreme Detective",tag:"Legend",desc:"The final challenge. Only the very best detectives beat it."}};
var BOT="normal";
try{var savedBot=localStorage.getItem("conanBot");if(BOTS[savedBot])BOT=savedBot}catch(e){}
/* ===== Language (EN / VI) for the practice game ===== */
var LANG=(function(){try{var s=localStorage.getItem("conanLang");if(s==="vi"||s==="en")return s}catch(e){}return String(navigator.language||"en").toLowerCase().indexOf("vi")===0?"vi":"en"})();
var SUBJ={"You":"Bạn","Opponent":"Đối thủ","you":"bạn","opponent":"đối thủ"};
function S(x){return SUBJ[x]||x}
var COL={blue:"xanh dương",black:"đen",green:"xanh lá",white:"trắng",red:"đỏ",yellow:"vàng"};
var NAMES=[
 ["Piano Sonata “Moonlight” Murder Case","Vụ án Sonata “Ánh trăng”"],["Codename: Sherry","Mật danh: Sherry"],["And Then the Mermaid Vanished","Rồi nàng tiên cá biến mất"],["Reunion","Cuộc tái ngộ"],["The Scarlet Return","Sự trở lại của sắc đỏ"],["The Scarlet Suspicion","Nghi vấn sắc đỏ"],
 ["The Detective Who Shrank","Thám tử bị thu nhỏ"],["Ran's Blow","Cú đấm của Ran"],["“Traitors can't hide their scent...”","“Kẻ phản bội không giấu nổi mùi của mình...”"],["Shadow of Renya Karasuma","Bóng dáng Renya Karasuma"],["Omamori (Charm)","Omamori (Bùa hộ mệnh)"],["Heiji's Insight","Trực giác của Heiji"],["“Ladies and... Gentlemen!!”","“Thưa quý ông... quý bà!!”"],["“April Fool...”","“Cá tháng Tư...”"],["The Mysterious Passenger","Hành khách bí ẩn"],["Akai's Shot","Phát bắn của Akai"],["Private Eye","Thám tử tư"],["Amuro's Strike","Đòn đánh của Amuro"],
 ["Black Organization","Tổ chức Áo Đen"],["Kid the Phantom Thief","Siêu đạo chích Kid"],["Detective Boys","Thám tử nhí"],["Dr. Agasa","Tiến sĩ Agasa"]
];
function nmz(s){if(LANG!=="vi")return s;for(var i=0;i<NAMES.length;i++){if(s.indexOf(NAMES[i][0])>-1)s=s.split(NAMES[i][0]).join(NAMES[i][1])}return s}
var EX={
 "The top FILE card of the opponent moves to their hand. This is not a free draw: their FILE area is 1 smaller.":"Lá FILE trên cùng của đối thủ chuyển lên tay họ. Đây không phải rút bài miễn phí: Khu FILE của họ giảm 1 lá.",
 "Use Next Hint?":"Dùng Gợi ý kế tiếp?",
 "This is not a free draw. The top card of your FILE area moves to your hand, so your FILE area gets 1 smaller. Then you may play one card.":"Đây không phải rút bài miễn phí. Lá trên cùng Khu FILE chuyển lên tay bạn, nên Khu FILE giảm 1 lá. Sau đó bạn được đánh một lá.",
 "Use Next Hint":"Dùng Gợi ý kế tiếp",
 "What the opponent is doing":"Đối thủ đang làm gì",
 "What the opponent did last turn":"Đối thủ đã làm gì ở lượt trước",
 /* interface */
 "Scene":"Hiện trường","Partner":"Cộng sự","Case":"Vụ án","Evidence area":"Khu chứng cứ","FILE area":"Khu FILE","Deck":"Bộ bài","Remove area":"Khu loại bỏ","cards left":"lá còn lại",
 "Your turn actions":"Hành động trong lượt của bạn","Back to deck choice":"Quay lại chọn bộ bài","Play again":"Chơi lại","Needed to solve the case":"Cần để phá án","Game log · view":"Nhật ký ván · xem",
 "Revealed by card effect":"Được lật bởi hiệu ứng của lá bài","Finish reveal":"Xong lật bài","Hidden":"Lá bài","card":"ẩn","Hidden until a reveal effect resolves.":"Ẩn cho đến khi một hiệu ứng lật bài được thực hiện.",
 "Case phase":"Giai đoạn vụ án","Solution phase":"Giai đoạn giải đáp","Active":"Hoạt động","Sleeping":"Đang ngủ","Stunned":"Bị choáng","Just arrived":"Vừa vào","In FILE area":"Trong Khu FILE","In hand":"Trên tay",
 "Random":"Ngẫu nhiên","Bot plays":"Bot chơi bộ",
 "Bot level":"Độ khó","Novice":"Tân binh","Sleuth":"Thám tử","Master Sleuth":"Thám tử bậc thầy","Detective vs Sleuth":"Thám tử đối đầu","Expert":"Chuyên gia","Supreme Detective":"Thám tử tối thượng","Legend":"Huyền thoại","The final challenge. Only the very best detectives beat it.":"Thử thách cuối cùng. Chỉ những thám tử giỏi nhất mới thắng được.",
 "A seasoned player with hundreds of thousands of practice games behind it. Rarely slips. It never looks at your hand or the order of either deck.":"Người chơi dày dạn với hàng trăm nghìn ván luyện tập. Hiếm khi sai sót. Bot không bao giờ nhìn bài trên tay bạn hay thứ tự của bộ bài.","Easy":"Dễ","Normal":"Thường","Hard":"Khó","Bot:":"Bot:",
 "Learning the game: overlooks good moves and misjudges others. Good for your first games.":"Đang học chơi: hay bỏ sót nước hay và đánh giá nhầm. Hợp cho những ván đầu tiên.",
 "Knows the basics and plays sensibly, but still makes mistakes.":"Nắm vững cơ bản và chơi hợp lý, nhưng vẫn mắc lỗi.",
 "Attacks your evidence when your guards are down and saves Cut-ins for when they matter. Few mistakes.":"Tấn công chứng cứ khi bạn không có ai đỡ và để dành Cut-in cho lúc quan trọng. Ít mắc lỗi.",
 "Card images were not found. To see them, keep this HTML file next to your":"Không tìm thấy ảnh lá bài. Để xem ảnh, hãy để tệp HTML này cạnh thư mục",
 "folder (with the CT-D01 to CT-D07 subfolders) and open it from there. The game works without them.":"(chứa các thư mục con CT-D01 đến CT-D07) và mở nó từ đó. Trò chơi vẫn chạy được khi không có ảnh.",
 "Choose your deck, and which deck the bot plays. You play first or second by coin toss, start with 5 cards and one redraw, and win by gathering enough evidence and solving the case in its solution phase.":"Chọn bộ bài của bạn và bộ bài mà bot dùng. Bạn đi trước hoặc đi sau bằng tung đồng xu, bắt đầu với 5 lá và một lần rút lại, và thắng bằng cách thu đủ chứng cứ rồi phá án ở giai đoạn giải đáp.",
 "You win.":"Bạn thắng.","You lose.":"Bạn thua.","Opening hand":"Bài khởi đầu","Keep this hand":"Giữ bài này",
 "Tap the cards in your Hand area that you want to put back and redraw, or keep your hand. You may do this once.":"Chạm vào các lá trong vùng Bài trên tay mà bạn muốn trả lại để rút lại, hoặc giữ nguyên bài. Bạn chỉ được làm một lần.",
 "Nothing has been removed yet.":"Chưa có lá nào bị loại bỏ.","Close":"Đóng","Game log":"Nhật ký ván","Opponent":"Đối thủ","You":"Bạn","Enlarge":"Phóng to",
 "Next Hint":"Gợi ý kế tiếp","Assist":"Hỗ trợ","Case Solved":"Phá án","Evidence Destruction":"Tiêu hủy chứng cứ","Deduce":"Suy luận","Action":"Hành động","Ability":"Năng lực","Skip playing":"Bỏ qua việc đánh bài","End turn":"Kết thúc lượt","Greyed out because:":"Bị làm mờ vì:",
 "Level":"Cấp","Current AP":"AP hiện tại","Status":"Trạng thái","Traits":"Đặc điểm","Event":"Sự kiện","Not applicable":"Không áp dụng","None":"Không có","No additional card text.":"Không có nội dung bài bổ sung.","Standard case":"Vụ án thông thường","Alternative win condition":"Điều kiện thắng khác",
 "Details":"Chi tiết","Card":"Lá bài",
 /* traits */
 "Police":"Cảnh sát","Phantom thief":"Siêu trộm","Magistrate":"Quan tòa","Suzuki family":"Gia đình Suzuki","Detective":"Thám tử","Mouri Detective Agency":"Văn phòng thám tử Mouri","High schooler":"Học sinh cấp ba","Karate":"Karate","Inventor":"Nhà phát minh","Scientist":"Nhà khoa học","FBI":"FBI","Akai family":"Gia đình Akai","CIA":"CIA","Shogi player":"Kỳ thủ shogi","Metropolitan Police":"Cảnh sát Thủ đô","Public Security":"Công an",
 /* deck text */
 "Blue. Fast Swift and Assault attackers, many Cut-ins, and big removal effects.":"Xanh dương. Các nhân vật tấn công nhanh với Nhanh nhẹn và Đột kích, nhiều Cut-in và các hiệu ứng loại bỏ mạnh.",
 "Black. Powerful removal, Rum's team boost, and Evidence Destruction to win.":"Đen. Loại bỏ mạnh, tăng sức mạnh cho cả đội của Rum, và Tiêu hủy chứng cứ để thắng.",
 "Green. Heiji and Kazuha put opposing characters to sleep, Heizo blocks Cut-ins, and Shizuka hands out Assault.":"Xanh lá. Heiji và Kazuha cho nhân vật đối phương đi ngủ, Heizo chặn Cut-in, và Shizuka trao Đột kích.",
 "White. Stun effects keep opposing characters down longer, plus Makoto's tough comeback and Hakuba's card draw.":"Trắng. Hiệu ứng làm choáng giữ nhân vật đối phương gục lâu hơn, cùng khả năng lội ngược dòng bền bỉ của Makoto và việc rút bài của Hakuba.",
 "Red (CT-D04). FBI attackers with unguardable Actions, case-hitting bonuses and hand disruption.":"Đỏ (CT-D04). Các nhân vật FBI tấn công bằng Hành động không thể đỡ, thưởng khi đánh vào vụ án và phá bài trên tay đối thủ.",
 "Yellow (CT-D05). Public Security and Metropolitan Police: team AP boosts and bringing characters back from the Remove area.":"Vàng (CT-D05). Công an và Cảnh sát Thủ đô: tăng AP cho cả đội và đưa nhân vật quay lại từ Khu loại bỏ.",
 /* card texts */
 "Evidence needed: 7 if you go first, 6 if you go second.":"Cần có chứng cứ: 7 nếu bạn đi trước, 6 nếu bạn đi sau.",
 "Evidence needed: 7 if you go first, 6 if you go second. Your partner's Case Solved becomes Evidence Destruction: in the solution phase, sleep the partner and remove evidence equal to the case level. The opponent then loses.":"Cần có chứng cứ: 7 nếu bạn đi trước, 6 nếu bạn đi sau. Phá án của cộng sự trở thành Tiêu hủy chứng cứ: ở giai đoạn giải đáp, cho cộng sự ngủ và loại bỏ số chứng cứ bằng cấp của vụ án. Sau đó đối thủ thua.",
 "Swift: can deduce or take Actions the turn it enters.":"Nhanh nhẹn: có thể suy luận hoặc dùng Hành động ngay trong lượt nó vào.",
 "Assault: can take Actions the turn it enters.":"Đột kích: có thể dùng Hành động ngay trong lượt nó vào.",
 "Declare, once per turn: sleep another of your characters to draw 1, remove 1 card from hand, and give this +1 LP this turn. Flash: draw 1.":"Tuyên bố, một lần mỗi lượt: cho một nhân vật khác của bạn ngủ để rút 1 lá, loại bỏ 1 lá từ tay, và cho lá này +1 LP trong lượt này. Linh cảm: rút 1 lá.",
 "On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less.":"Khi vào: bạn có thể loại bỏ 1 lá từ tay. Nếu làm vậy, loại bỏ tối đa 1 nhân vật có AP từ 8000 trở xuống.",
 "Declare, once per turn, and on entry: up to 1 character gets +1000 AP this turn. Flash: draw 1.":"Tuyên bố, một lần mỗi lượt, và khi vào: tối đa 1 nhân vật được +1000 AP trong lượt này. Linh cảm: rút 1 lá.",
 "Cut-in: during a Contact, remove from hand to give +2000 AP.":"Cut-in: trong một Tiếp xúc, loại bỏ từ tay để cộng +2000 AP.",
 "On entry: you may enter a Detective Boys character of level 4 or less from hand, asleep. If you do not, up to 1 character gets +1000 AP this turn.":"Khi vào: bạn có thể cho một nhân vật Thám tử nhí cấp 4 trở xuống từ tay vào Hiện trường, ở trạng thái ngủ. Nếu không, tối đa 1 nhân vật được +1000 AP trong lượt này.",
 "Cut-in: +1000 AP.":"Cut-in: +1000 AP.","Cut-in: +2000 AP.":"Cut-in: +2000 AP.","Misdirect 1. Cut-in: +1000 AP.":"Đánh lạc hướng 1. Cut-in: +1000 AP.",
 "Remove up to 1 character with AP 8000 or less.":"Loại bỏ tối đa 1 nhân vật có AP từ 8000 trở xuống.",
 "Declare: sleep this character and put it on the bottom of your deck. Enter a character of level 5 or less from hand and give it Assault this turn. Flash: sleep up to 1 character.":"Tuyên bố: cho nhân vật này ngủ và đặt nó xuống đáy bộ bài. Cho một nhân vật cấp 5 trở xuống từ tay vào Hiện trường và trao nó Đột kích trong lượt này. Linh cảm: cho tối đa 1 nhân vật ngủ.",
 "When removed from Scene during the opponent's turn: remove up to 1 opposing character of level 4 or less. If you do, the opponent draws 1.":"Khi bị loại bỏ khỏi Hiện trường trong lượt của đối thủ: loại bỏ tối đa 1 nhân vật đối phương cấp 4 trở xuống. Nếu làm vậy, đối thủ rút 1 lá.",
 "During your turn: when this contacts a character of level 6 or less, remove that character. Flash: draw 1.":"Trong lượt của bạn: khi lá này Tiếp xúc với một nhân vật cấp 6 trở xuống, loại bỏ nhân vật đó. Linh cảm: rút 1 lá.",
 "When this takes an Action: it gets +1000 AP until the Action ends for each sleeping or stunned character in the opponent's Scene. Flash: draw 1.":"Khi lá này dùng Hành động: nó được +1000 AP cho đến hết Hành động với mỗi nhân vật đang ngủ hoặc bị choáng ở Hiện trường của đối thủ. Linh cảm: rút 1 lá.",
 "Once per turn: when this or a card named Heiji Hattori enters your Scene, sleep up to 1 character. Flash: sleep up to 1 character.":"Một lần mỗi lượt: khi lá này hoặc một lá tên Heiji Hattori vào Hiện trường của bạn, cho tối đa 1 nhân vật ngủ. Linh cảm: cho tối đa 1 nhân vật ngủ.",
 "When this takes an Action: the opponent cannot use Cut-in until the Action ends. When an opposing character is removed by a Contact with this, draw 1. Flash: draw 1.":"Khi lá này dùng Hành động: đối thủ không thể dùng Cut-in cho đến hết Hành động. Khi một nhân vật đối phương bị loại bỏ bởi Tiếp xúc với lá này, rút 1 lá. Linh cảm: rút 1 lá.",
 "Declare, once per turn, remove 1 card from hand: give another of your characters of level 6 or less Assault until end of turn. Can only be declared while the opponent has 2 or more sleeping or stunned characters in total.":"Tuyên bố, một lần mỗi lượt, loại bỏ 1 lá từ tay: trao Đột kích đến hết lượt cho một nhân vật khác của bạn cấp 6 trở xuống. Chỉ tuyên bố được khi đối thủ có tổng cộng 2 nhân vật trở lên đang ngủ hoặc bị choáng.",
 "On entry: you may remove 1 card from hand. If you do, stun up to 1 character and gain 1 evidence. (Activating a stunned character puts it to sleep instead.)":"Khi vào: bạn có thể loại bỏ 1 lá từ tay. Nếu làm vậy, làm choáng tối đa 1 nhân vật và nhận 1 chứng cứ. (Kích hoạt một nhân vật bị choáng sẽ khiến nó chuyển sang ngủ.)",
 "When removed from Scene during the opponent's turn: stun up to 1 sleeping character of level 5 or less. Flash: draw 1.":"Khi bị loại bỏ khỏi Hiện trường trong lượt của đối thủ: làm choáng tối đa 1 nhân vật đang ngủ cấp 5 trở xuống. Linh cảm: rút 1 lá.",
 "Once per turn: when this deduces or takes an Action, draw 1.":"Một lần mỗi lượt: khi lá này suy luận hoặc dùng Hành động, rút 1 lá.",
 "At the end of your turn: you may remove 1 card from hand. If you do, make this character active. Flash: draw 1.":"Cuối lượt của bạn: bạn có thể loại bỏ 1 lá từ tay. Nếu làm vậy, cho nhân vật này hoạt động. Linh cảm: rút 1 lá.",
 "When removed from Scene during the opponent's turn: draw 1. Flash: sleep up to 1 character.":"Khi bị loại bỏ khỏi Hiện trường trong lượt của đối thủ: rút 1 lá. Linh cảm: cho tối đa 1 nhân vật ngủ.",
 "Bullet: this character's Actions cannot be guarded. Flash: draw 1.":"Đạn: Hành động của nhân vật này không thể bị đỡ. Linh cảm: rút 1 lá.",
 "When a character in your Scene takes an Action against a case: this character gains Assault until end of turn. Flash: draw 1.":"Khi một nhân vật ở Hiện trường của bạn dùng Hành động lên một vụ án: nhân vật này có Đột kích đến hết lượt. Linh cảm: rút 1 lá.",
 "Misdirect 1. Once per turn, when an Action by a character in your Scene against a case gains you evidence: you may remove 1 card from hand. If you do, gain 1 evidence.":"Đánh lạc hướng 1. Một lần mỗi lượt, khi một Hành động của nhân vật ở Hiện trường của bạn lên một vụ án giúp bạn nhận chứng cứ: bạn có thể loại bỏ 1 lá từ tay. Nếu làm vậy, nhận 1 chứng cứ.",
 "When removed from Scene during the opponent's turn: the opponent removes 1 card from hand. Flash: sleep up to 1 character.":"Khi bị loại bỏ khỏi Hiện trường trong lượt của đối thủ: đối thủ loại bỏ 1 lá từ tay. Linh cảm: cho tối đa 1 nhân vật ngủ.",
 "On entry: the opponent reveals their hand (then returns it). Flash: draw 1.":"Khi vào: đối thủ lật bài trên tay của họ (rồi cầm lại). Linh cảm: rút 1 lá.",
 /* prompts */
 "Choose a card from your hand to remove.":"Chọn một lá từ tay để loại bỏ.","Cancel":"Hủy","Do not use":"Không dùng","Do not enter":"Không cho vào","Do not guard":"Không đỡ","Back":"Quay lại","Pass":"Bỏ qua","No":"Không","Remove a card":"Loại bỏ một lá","Activate":"Kích hoạt","Skip":"Bỏ qua","Add nothing":"Không lấy lá nào","Enter nothing":"Không cho lá nào vào",
 "You pass.":"Bạn bỏ qua.","Your Scene is full":"Hiện trường của bạn đã đầy",
 "Kid: stun a sleeping character?":"Kid: làm choáng một nhân vật đang ngủ?","Up to 1 sleeping character of level 5 or less.":"Tối đa 1 nhân vật đang ngủ cấp 5 trở xuống.",
 "Rye: remove an opposing character?":"Rye: loại bỏ một nhân vật đối phương?","Level 4 or less. If you remove one, the opponent draws 1.":"Cấp 4 trở xuống. Nếu bạn loại bỏ một nhân vật, đối thủ rút 1 lá.",
 "If you do, enter a character of level 4 or less from your Remove area, asleep.":"Nếu làm vậy, cho một nhân vật cấp 4 trở xuống từ Khu loại bỏ của bạn vào Hiện trường, ở trạng thái ngủ.",
 "Enter which character from your Remove area?":"Cho nhân vật nào từ Khu loại bỏ vào Hiện trường?","Level 4 or less, entering asleep.":"Cấp 4 trở xuống, vào ở trạng thái ngủ.",
 "Kazuha: sleep a character?":"Kazuha: cho một nhân vật ngủ?","Once per turn, when she or Heiji Hattori enters your Scene. Up to 1 character, either side.":"Một lần mỗi lượt, khi cô ấy hoặc Heiji Hattori vào Hiện trường của bạn. Tối đa 1 nhân vật, bên nào cũng được.",
 "If you do, stun up to 1 character and gain 1 evidence.":"Nếu làm vậy, làm choáng tối đa 1 nhân vật và nhận 1 chứng cứ.",
 "Up to 1 character, either side. Stunned characters become sleeping instead of active in the Auto phase.":"Tối đa 1 nhân vật, bên nào cũng được. Nhân vật bị choáng sẽ chuyển sang ngủ thay vì hoạt động trong giai đoạn Tự động.",
 "If you do, you may then remove one character with AP 8000 or less, from either side.":"Nếu làm vậy, bạn có thể loại bỏ một nhân vật có AP từ 8000 trở xuống, của bên nào cũng được.",
 "Remove which character?":"Loại bỏ nhân vật nào?","AP 8000 or less, either side.":"AP từ 8000 trở xuống, bên nào cũng được.",
 "Up to 1 character, either side, until end of turn.":"Tối đa 1 nhân vật, bên nào cũng được, đến hết lượt.",
 "Dr. Agasa: enter a Detective Boys character?":"Dr. Agasa: cho một nhân vật Thám tử nhí vào Hiện trường?","You may enter one of level 4 or less from your hand, asleep.":"Bạn có thể cho một nhân vật cấp 4 trở xuống từ tay vào Hiện trường, ở trạng thái ngủ.","Do not enter":"Không cho vào",
 "Add up to 1 of them to your hand. The rest go to the bottom of your deck.":"Thêm tối đa 1 lá trong số đó vào tay bạn. Các lá còn lại xuống đáy bộ bài.",
 "Enter up to 1 character of level 4 or less, asleep. The rest go to the bottom of your deck.":"Cho tối đa 1 nhân vật cấp 4 trở xuống vào Hiện trường, ở trạng thái ngủ. Các lá còn lại xuống đáy bộ bài.",
 "This card was removed from your evidence by an Action. Activate it?":"Lá này bị loại bỏ khỏi chứng cứ của bạn bởi một Hành động. Kích hoạt nó?","Flash: sleep which character?":"Linh cảm: cho nhân vật nào ngủ?","Up to 1 character, either side.":"Tối đa 1 nhân vật, bên nào cũng được.",
 "You used Next Hint this turn, so you cannot play from hand.":"Bạn đã dùng Gợi ý kế tiếp trong lượt này, nên không thể đánh bài từ tay.",
 "You already played from hand this turn. It is limited to once per turn.":"Bạn đã đánh bài từ tay trong lượt này. Chỉ được một lần mỗi lượt.",
 "Misdirect?":"Đánh lạc hướng?",
 "Case Solved needs your case in its solution phase. Get there with an Assist while holding 7 or more FILE cards.":"Phá án cần vụ án của bạn ở giai đoạn giải đáp. Hãy đạt được điều đó bằng một lần Hỗ trợ khi giữ 7 lá FILE trở lên.",
 "Case Solved needs an active partner.":"Phá án cần một cộng sự đang hoạt động.",
 "Conan's ability needs another active character to sleep.":"Năng lực của Conan cần một nhân vật khác đang hoạt động để cho ngủ.",
 "Shizuka's ability needs a card in hand to remove.":"Năng lực của Shizuka cần một lá trên tay để loại bỏ.",
 "Shizuka's ability needs 2 or more sleeping or stunned characters in the opponent's Scene.":"Năng lực của Shizuka cần 2 nhân vật trở lên đang ngủ hoặc bị choáng ở Hiện trường của đối thủ.",
 "Shizuka needs another character of level 6 or less in your Scene.":"Shizuka cần một nhân vật khác cấp 6 trở xuống ở Hiện trường của bạn.",
 "Vermouth must be active to use her ability.":"Vermouth phải đang hoạt động để dùng năng lực của mình.",
 "Vermouth's ability needs a level 5 or lower character in your hand.":"Năng lực của Vermouth cần một nhân vật cấp 5 trở xuống trên tay bạn.",
 "Cost: put another of your active characters to sleep.":"Chi phí: cho một nhân vật đang hoạt động khác của bạn ngủ.",
 "Level 6 or less. First remove 1 card from your hand as the cost.":"Cấp 6 trở xuống. Trước tiên hãy loại bỏ 1 lá từ tay bạn làm chi phí.",
 "Level 5 or less. It gets Assault this turn.":"Cấp 5 trở xuống. Nó có Đột kích trong lượt này.",
 "Conan gets +1 LP this turn.":"Conan được +1 LP trong lượt này.",
 "Play one Cut-in from hand or pass. Each player acts at most once per Contact.":"Đánh một lá Cut-in từ tay hoặc bỏ qua. Mỗi người chơi hành động tối đa một lần trong mỗi Tiếp xúc.",
 "Guarding puts the guard to sleep and starts a Contact with it. The guard is removed if the attacker's AP is equal or higher. Any active character can guard, even one that just arrived.":"Đỡ đòn khiến nhân vật đỡ đi ngủ và bắt đầu một Tiếp xúc với nó. Nhân vật đỡ bị loại bỏ nếu AP của bên tấn công bằng hoặc cao hơn. Mọi nhân vật đang hoạt động đều đỡ được, kể cả nhân vật vừa vào.",
 "If you do, gain 1 evidence.":"Nếu làm vậy, nhận 1 chứng cứ.",
 "Opponent uses Next Hint.":"Đối thủ dùng Gợi ý kế tiếp.",
 "You use Next Hint: the top FILE card goes to your hand.":"Bạn dùng Gợi ý kế tiếp: lá FILE trên cùng được đưa vào tay bạn.","You skip the play.":"Bạn bỏ qua việc đánh bài.",
 "Assist: the partner sleeps in the FILE area and counts as a FILE card. With 7 or more FILE cards your case moves to the solution phase.":"Hỗ trợ: cộng sự ngủ trong Khu FILE và được tính là một lá FILE. Khi có 7 lá FILE trở lên, vụ án của bạn chuyển sang giai đoạn giải đáp.",
 "Use which ability?":"Dùng năng lực nào?","Declare abilities can be used once per turn, even the turn the character enters.":"Năng lực Tuyên bố dùng được một lần mỗi lượt, kể cả trong lượt nhân vật vào.",
 "Deduce with which card?":"Suy luận bằng lá nào?","It goes to sleep and you gain evidence equal to its LP, taken from the top of your deck. The opponent may use Misdirect.":"Nó đi ngủ và bạn nhận chứng cứ bằng LP của nó, lấy từ trên cùng bộ bài của bạn. Đối thủ có thể dùng Đánh lạc hướng.",
 "Evidence cards come face down from your deck. Watch your deck size: running out means a refresh.":"Chứng cứ là các lá úp lấy từ bộ bài của bạn. Hãy để ý số lá còn lại: hết bài nghĩa là phải làm mới.",
 "Take an Action with which character?":"Dùng Hành động với nhân vật nào?","The character goes to sleep. The opponent may guard before anything else happens.":"Nhân vật đi ngủ. Đối thủ có thể đỡ đòn trước khi có gì khác xảy ra.",
 "You can only target the opposing case if it has evidence, or an opposing character that is sleeping.":"Bạn chỉ có thể nhắm vào vụ án đối phương nếu nó có chứng cứ, hoặc một nhân vật đối phương đang ngủ.",
 "Main phase: play, deduce, take Actions, or end your turn.":"Giai đoạn Chính: đánh bài, suy luận, dùng Hành động, hoặc kết thúc lượt.",
 "Needs":"Cần",
 "Next Hint needs at least 1 card in your FILE area.":"Gợi ý kế tiếp cần ít nhất 1 lá trong Khu FILE của bạn.","Assist needs an active partner.":"Hỗ trợ cần một cộng sự đang hoạt động.",
 "Deduce needs an active partner, or an active character that did not just arrive unless it has Swift.":"Suy luận cần một cộng sự đang hoạt động, hoặc một nhân vật đang hoạt động không phải vừa vào, trừ khi nó có Nhanh nhẹn.",
 "Action needs an active character that did not just arrive unless it has Swift or Assault.":"Hành động cần một nhân vật đang hoạt động không phải vừa vào, trừ khi nó có Nhanh nhẹn hoặc Đột kích.",
 "There is no target: the opposing case has no evidence and no opposing character is sleeping.":"Không có mục tiêu: vụ án đối phương không có chứng cứ và không có nhân vật đối phương nào đang ngủ.",
 "None of your characters in Scene has a Declare ability.":"Không nhân vật nào của bạn ở Hiện trường có năng lực Tuyên bố."
};
var RULES=[];
function RU(re,fn){RULES.push([re,fn])}
var CW="(blue|black|green|white|red|yellow)";
RU(/^On entry: look at your top 4, add up to 1 (\w+) card to hand, put the rest on the bottom, then remove 1 card from hand if you added one\. Flash: draw 1\.$/,function(m){return "Khi vào: xem 4 lá trên cùng bộ bài, thêm tối đa 1 lá màu "+(COL[m[1]]||m[1])+" vào tay, đặt phần còn lại xuống đáy, rồi loại bỏ 1 lá từ tay nếu bạn đã thêm một lá. Linh cảm: rút 1 lá."});
RU(/^Look at your top 3, add up to 1 (\w+) character to hand, put the rest on the bottom\. Then enter a (\w+) character from hand whose level is at most your FILE count\.$/,function(m){return "Xem 3 lá trên cùng bộ bài, thêm tối đa 1 nhân vật màu "+(COL[m[1]]||m[1])+" vào tay, đặt phần còn lại xuống đáy. Sau đó cho một nhân vật màu "+(COL[m[2]]||m[2])+" từ tay có cấp không cao hơn số lá FILE của bạn vào Hiện trường."});
RU(/^When removed from Scene during the opponent's turn: look at your top 3, enter up to 1 (\w+) character of level 4 or less asleep, put the rest on the bottom\. Flash: sleep up to 1 character\.$/,function(m){return "Khi bị loại bỏ khỏi Hiện trường trong lượt của đối thủ: xem 3 lá trên cùng bộ bài, cho tối đa 1 nhân vật màu "+(COL[m[1]]||m[1])+" cấp 4 trở xuống vào Hiện trường ở trạng thái ngủ, đặt phần còn lại xuống đáy. Linh cảm: cho tối đa 1 nhân vật ngủ."});
RU(/^During your turn: your other (\w+) characters get \+1000 AP\. Flash: draw 1\.$/,function(m){return "Trong lượt của bạn: các nhân vật màu "+(COL[m[1]]||m[1])+" khác của bạn được +1000 AP. Linh cảm: rút 1 lá."});
RU(/^On entry: you may remove 1 card from hand\. If you do, enter a (\w+) character of level 4 or less from your Remove area, asleep\.$/,function(m){return "Khi vào: bạn có thể loại bỏ 1 lá từ tay. Nếu làm vậy, cho một nhân vật màu "+(COL[m[1]]||m[1])+" cấp 4 trở xuống từ Khu loại bỏ của bạn vào Hiện trường, ở trạng thái ngủ."});
/* interface with numbers */
RU(/^(You|Opponent) · (.+)$/,function(m){return S(m[1])+" · "+m[2]});
RU(/^Turn (\d+) · (Your turn|Opponent's turn)$/,function(m){return "Lượt "+m[1]+" · "+(m[2]==="Your turn"?"Lượt của bạn":"Lượt của đối thủ")});
RU(/^Hand \((\d+)\)$/,function(m){return "Bài trên tay ("+m[1]+")"});
RU(/^Opponent hand \((\d+)\)$/,function(m){return "Bài trên tay đối thủ ("+m[1]+")"});
RU(/^(Active|Sleeping|In FILE area) · LP (-?\d+)$/,function(m){return EX[m[1]]+" · LP "+m[2]});
RU(/^Level cap (\d+)( \(partner counts\))?$/,function(m){return "Giới hạn cấp "+m[1]+(m[2]?" (tính cả cộng sự)":"")});
RU(/^(\d+) cards? · view list$/,function(m){return m[1]+" lá · xem danh sách"});
RU(/^Latest: (.+)$/,function(m){return "Mới nhất: "+m[1]});
RU(/^Level (\d+) · AP (-?\d+) · LP (-?\d+)$/,function(m){return "Cấp "+m[1]+" · AP "+m[2]+" · LP "+m[3]});
RU(/^Event · Level (\d+)$/,function(m){return "Sự kiện · Cấp "+m[1]});
RU(/^Partner: (.+)\. Case: (.+)\.$/,function(m){return "Cộng sự: "+m[1]+". Vụ án: "+m[2]+"."});
RU(/^Play (.+)$/,function(m){return "Chơi bộ "+m[1]});
RU(/^Redraw (\d+) cards?$/,function(m){return "Rút lại "+m[1]+" lá"});
RU(/^(Opponent|Your) Remove area$/,function(m){return "Khu loại bỏ của "+(m[1]==="Your"?"bạn":"đối thủ")});
RU(/^· (\d+) cards?, newest first\. The number shows the order they were removed \(1 is the oldest\)\.$/,function(m){return "· "+m[1]+" lá, mới nhất trước. Con số cho biết thứ tự bị loại bỏ (1 là cũ nhất)."});
RU(/^· newest first\.$/,function(){return "· mới nhất trước."});
RU(/^· Level (\d+) · (.*)$/,function(m){return "· Cấp "+m[1]+" · "+m[2]});
RU(/^· Level (\d+)$/,function(m){return "· Cấp "+m[1]});
RU(/^Partner: (.+)$/,function(m){return "Cộng sự: "+m[1]});
RU(/^Case: (.+)$/,function(m){return "Vụ án: "+m[1]});
RU(/^Partner \(LP (\d+)\)\. While active it can deduce, use Assist \(moves to the FILE area\) and declare Case Solved\.$/,function(m){return "Cộng sự (LP "+m[1]+"). Khi đang hoạt động nó có thể suy luận, dùng Hỗ trợ (chuyển vào Khu FILE) và tuyên bố Phá án."});
RU(/^Deduce for LP (\d+)\. Assist moves this card to the FILE area\. Case Solved is available in the solution phase when the evidence requirement is met\.$/,function(m){return "Suy luận với LP "+m[1]+". Hỗ trợ chuyển lá này vào Khu FILE. Phá án dùng được ở giai đoạn giải đáp khi đã đủ chứng cứ."});
RU(/^(Your|Opponent) Remove area$/,function(m){return "Khu loại bỏ của "+(m[1]==="Your"?"bạn":"đối thủ")});
/* messages */
RU(/^(You|Opponent) had to refresh with an empty Remove area\.$/,function(m){return S(m[1])+" phải làm mới khi Khu loại bỏ trống."});
RU(/^(You|Opponent) refresh: the Remove area becomes the new deck, and (the opponent gains|you gain) 1 evidence\.$/,function(m){return S(m[1])+" làm mới: Khu loại bỏ trở thành bộ bài mới, và "+(m[2]==="you gain"?"bạn nhận":"đối thủ nhận")+" 1 chứng cứ."});
RU(/^Auto phase for (you|opponent): activate everything, draw 1, put (\d+) cards? in the FILE area\.$/,function(m){return "Giai đoạn Tự động của "+S(m[1])+": kích hoạt mọi thứ, rút 1 lá, đặt "+m[2]+" lá vào Khu FILE."});
RU(/^(.+) \(Lv (\d+)\)$/,function(m){return m[1]+" (Cấp "+m[2]+")"});
RU(/^(.+) \(event\)$/,function(m){return m[1]+" (sự kiện)"});
RU(/^(.+): remove 1 card from hand$/,function(m){return m[1]+": loại bỏ 1 lá từ tay"});
RU(/^(.+): you must remove 1 card from hand$/,function(m){return m[1]+": bạn phải loại bỏ 1 lá từ tay"});
RU(/^(.+): (you|opponent) must remove 1 card from hand\.$/,function(m){return m[1]+": "+S(m[2])+" phải loại bỏ 1 lá từ tay."});
RU(/^(.+): remove a card from hand\?$/,function(m){return m[1]+": loại bỏ một lá từ tay?"});
RU(/^(You|Opponent) removes? (.+?) from hand( to use (.+))?\.$/,function(m){return S(m[1])+" loại bỏ "+m[2]+" từ tay"+(m[4]?" để dùng "+m[4]:"")+"."});
function why(w){if(w==="switch")return "đổi chỗ";if(w==="lost the Contact")return "thua Tiếp xúc";var e=/^(.+)'s effect$/.exec(w);return e?"hiệu ứng của "+e[1]:w}
RU(/^(.+) is removed from (the opponent's|your) Scene(?: \((.+)\))?\.$/,function(m){return m[1]+" bị loại bỏ khỏi Hiện trường "+(m[2]==="your"?"của bạn":"của đối thủ")+(m[3]?" ("+why(m[3])+")":"")+"."});
RU(/^(You|Opponent) draws? (\d+) cards?(?: \((Jirokichi|Hakuba|Heizo)\))?\.$/,function(m){return S(m[1])+" rút "+m[2]+" lá"+(m[3]?" ("+m[3]+")":"")+"."});
RU(/^(.+) is stunned\.$/,function(m){return m[1]+" bị choáng."});
RU(/^Switch out one character to enter (.+)\.$/,function(m){return "Loại bỏ một nhân vật để cho "+m[1]+" vào Hiện trường."});
RU(/^Remove (.+)$/,function(m){return "Loại bỏ "+m[1]});
RU(/^(You|Opponent) enters? (.+) \(level (\d+)\)( asleep)?\.$/,function(m){return S(m[1])+" cho "+m[2]+" (cấp "+m[3]+") vào Hiện trường"+(m[4]?" ở trạng thái ngủ":"")+"."});
RU(/^(You|Opponent) reveals? (your|their) hand: (.*)\.$/,function(m){return S(m[1])+" lật bài trên tay: "+(m[3]==="no cards"?"không có lá nào":m[3])+"."});
RU(/^(.+) falls asleep(?: \(Kazuha\))?\.$/,function(m){return m[1]+" đi ngủ"+(/\(Kazuha\)/.test(m[0])?" (Kazuha)":"")+"."});
RU(/^(.+): stun which character\?$/,function(m){return m[1]+": làm choáng nhân vật nào?"});
RU(/^(You|Opponent) gains? (\d+) evidence\.$/,function(m){return S(m[1])+" nhận "+m[2]+" chứng cứ."});
RU(/^(You|Opponent) gains? 1 more evidence \((.+)\)\.$/,function(m){return S(m[1])+" nhận thêm 1 chứng cứ ("+m[2]+")."});
RU(/^(.+): \+1000 AP to which character\?$/,function(m){return m[1]+": +1000 AP cho nhân vật nào?"});
RU(/^(.+) gets \+(\d+) AP (this turn|during this Action)\.$/,function(m){return m[1]+" được +"+m[2]+" AP "+(m[3]==="this turn"?"trong lượt này":"trong Hành động này")+"."});
RU(/^Look at your top (\d+) cards$/,function(m){return "Xem "+m[1]+" lá trên cùng bộ bài của bạn"});
RU(/^(You|Opponent) looks? at the top (\d+) cards and adds? (.+) to hand\.$/,function(m){return S(m[1])+" xem "+m[2]+" lá trên cùng và thêm "+m[3]+" vào tay."});
RU(/^(You|Opponent) looks? at the top (\d+) cards and adds? nothing\.$/,function(m){return S(m[1])+" xem "+m[2]+" lá trên cùng và không thêm lá nào."});
RU(/^(.+): remove which character\?$/,function(m){return m[1]+": loại bỏ nhân vật nào?"});
RU(/^(.+): enter a character$/,function(m){return m[1]+": cho một nhân vật vào Hiện trường"});
RU(/^Level (\d+) or less \(your FILE count\)\.$/,function(m){return "Cấp "+m[1]+" trở xuống (số lá FILE của bạn)."});
RU(/^Flash of insight: (.+)$/,function(m){return "Tia linh cảm: "+m[1]});
RU(/^(You|Opponent) activates? the Flash of insight on (.+)\.$/,function(m){return S(m[1])+" kích hoạt Linh cảm của "+m[2]+"."});
RU(/^Level (\d+) needs (\d+) cards in the FILE area\. You have (\d+)\.$/,function(m){return "Cấp "+m[1]+" cần "+m[2]+" lá trong Khu FILE. Bạn có "+m[3]+"."});
RU(/^(You|Opponent) plays? the event (.+)\.$/,function(m){return S(m[1])+" đánh sự kiện "+m[2]+"."});
RU(/^(You|Opponent) deduces? with (.+) \(LP (-?\d+)\)\.$/,function(m){return S(m[1])+" suy luận bằng "+(m[2]==="partner"?"cộng sự":m[2])+" (LP "+m[3]+")."});
RU(/^Sleep a character with Misdirect to give the deducing card LP -(\d+) until the deduction ends\. Current LP: (-?\d+)\.$/,function(m){return "Cho một nhân vật có Đánh lạc hướng ngủ để lá đang suy luận bị LP -"+m[1]+" cho đến hết lần suy luận. LP hiện tại: "+m[2]+"."});
RU(/^(.+) \(Misdirect (\d+)\)$/,function(m){return m[1]+" (Đánh lạc hướng "+m[2]+")"});
RU(/^(You|Opponent) uses? Misdirect with (.+) \(LP now (\d+)\)\.$/,function(m){return S(m[1])+" dùng Đánh lạc hướng với "+m[2]+" (LP hiện còn "+m[3]+")."});
RU(/^(You|Opponent) uses? Assist: the partner moves to the FILE area\.$/,function(m){return S(m[1])+" dùng Hỗ trợ: cộng sự chuyển vào Khu FILE."});
RU(/^(Your|Opponent's) case moves to the solution phase \(7 or more FILE cards\)\.$/,function(m){return "Vụ án của "+(m[1]==="Your"?"bạn":"đối thủ")+" chuyển sang giai đoạn giải đáp (7 lá FILE trở lên)."});
RU(/^(You|Opponent) used Evidence Destruction, removing (\d+) evidence\. (You lose|The opponent loses)\.$/,function(m){return S(m[1])+" đã dùng Tiêu hủy chứng cứ, loại bỏ "+m[2]+" chứng cứ. "+(m[3]==="You lose"?"Bạn thua.":"Đối thủ thua.")});
RU(/^(You|Opponent) solved the case with (\d+) evidence against level (\d+)\.$/,function(m){return S(m[1])+" đã phá án với "+m[2]+" chứng cứ so với cấp "+m[3]+"."});
RU(/^Case Solved declared with only (\d+) evidence\. It needs (\d+), so nothing happens and the partner falls asleep\.$/,function(m){return "Tuyên bố Phá án chỉ với "+m[1]+" chứng cứ. Cần "+m[2]+", nên không có gì xảy ra và cộng sự đi ngủ."});
RU(/^Evidence Destruction needs (\d+) evidence to remove as its cost\. You have (\d+)\.$/,function(m){return "Tiêu hủy chứng cứ cần "+m[1]+" chứng cứ để loại bỏ làm chi phí. Bạn có "+m[2]+"."});
RU(/^(.+) already used its ability this turn\.$/,function(m){return m[1]+" đã dùng năng lực của mình trong lượt này."});
RU(/^(.+): sleep which character\?$/,function(m){return m[1]+": cho nhân vật nào ngủ?"});
RU(/^(You|Opponent) sleeps? (.+) to use Conan's ability\.$/,function(m){return S(m[1])+" cho "+m[2]+" ngủ để dùng năng lực của Conan."});
RU(/^(You|Opponent) uses? Ran's ability\.$/,function(m){return S(m[1])+" dùng năng lực của Ran."});
RU(/^(.+): give Assault to which character\?$/,function(m){return m[1]+": trao Đột kích cho nhân vật nào?"});
RU(/^(.+) gains Assault this turn\.$/,function(m){return m[1]+" có Đột kích trong lượt này."});
RU(/^(You|Opponent) puts? Vermouth on the bottom of the deck\.$/,function(m){return S(m[1])+" đặt Vermouth xuống đáy bộ bài."});
RU(/^Gin's ability triggers: (.+) \(level (\d+)\) is removed on contact\.$/,function(m){return "Năng lực của Gin được kích hoạt: "+m[1]+" (cấp "+m[2]+") bị loại bỏ khi Tiếp xúc."});
RU(/^Contact: (.+) \(AP (\d+)\) vs (.+) \(AP (\d+)\)\. (You|Opponent) can act first because (equal AP puts the non-turn player first|the lower AP goes first)\.$/,function(m){return "Tiếp xúc: "+m[1]+" (AP "+m[2]+") đấu với "+m[3]+" (AP "+m[4]+"). "+S(m[5])+" hành động trước "+(m[6].indexOf("equal")===0?"vì AP bằng nhau nên người không có lượt đi trước.":"vì AP thấp hơn được đi trước.")});
RU(/^(You|Opponent) cannot use Cut-in during this Action\.$/,function(m){return S(m[1])+" không thể dùng Cut-in trong Hành động này."});
RU(/^Contact: your (.+) has AP (\d+) against (\d+)$/,function(m){return "Tiếp xúc: "+m[1]+" của bạn có AP "+m[2]+" so với "+m[3]});
RU(/^(.+) \(Cut-in \+(\d+)\)$/,function(m){return m[1]+" (Cut-in +"+m[2]+")"});
RU(/^(You|Opponent) plays? the Cut-in (.+) \(AP \+(\d+)\)\.$/,function(m){return S(m[1])+" đánh Cut-in "+m[2]+" (AP +"+m[3]+")."});
RU(/^Result: attacker AP (\d+) vs (\d+)\. (.+) is removed\.$/,function(m){return "Kết quả: AP bên tấn công "+m[1]+" so với "+m[2]+". "+m[3]+" bị loại bỏ."});
RU(/^Result: attacker AP (\d+) vs (\d+)\. Nothing happens\.$/,function(m){return "Kết quả: AP bên tấn công "+m[1]+" so với "+m[2]+". Không có gì xảy ra."});
RU(/^Opponent's (.+) \(AP (\d+)\) attacks (your case|your sleeping (.+))\. Guard\?$/,function(m){return m[1]+" của đối thủ (AP "+m[2]+") tấn công "+(m[4]?"nhân vật đang ngủ "+m[4]+" của bạn":"vụ án của bạn")+". Đỡ đòn?"});
RU(/^(You|Opponent) takes? an Action with (.+) against (the opposing case|the sleeping (.+))\.$/,function(m){return S(m[1])+" dùng Hành động với "+m[2]+" nhắm vào "+(m[4]?"nhân vật đang ngủ "+m[4]:"vụ án đối phương")+"."});
RU(/^(.+) has Bullet: this Action cannot be guarded\.$/,function(m){return m[1]+" có Đạn: Hành động này không thể bị đỡ."});
RU(/^(You|Opponent) guards? with (.+)\.$/,function(m){return S(m[1])+" đỡ đòn bằng "+m[2]+"."});
RU(/^Not guarded: the top evidence card of the opposing case is removed, and (you|opponent) gains? 1 evidence\.$/,function(m){return "Không bị đỡ: lá chứng cứ trên cùng của vụ án đối phương bị loại bỏ, và "+S(m[1])+" nhận 1 chứng cứ."});
RU(/^(You|Opponent) declares (Evidence Destruction|Case Solved)\.$/,function(m){return S(m[1])+" tuyên bố "+(m[2]==="Case Solved"?"Phá án":"Tiêu hủy chứng cứ")+"."});
RU(/^(You|Opponent) ends? (the|your) turn\.$/,function(m){return S(m[1])+" kết thúc "+(m[2]==="the"?"lượt":"lượt của mình")+"."});
RU(/^(.+): remove a card to become active\?$/,function(m){return m[1]+": loại bỏ một lá để trở lại hoạt động?"});
RU(/^At the end of your turn you may remove 1 card from hand to make this character active( \(a stunned character becomes sleeping instead\))?\.$/,function(m){return "Cuối lượt của bạn, bạn có thể loại bỏ 1 lá từ tay để cho nhân vật này hoạt động"+(m[1]?" (nhân vật bị choáng sẽ chuyển sang ngủ)":"")+"."});
RU(/^(.+) is (active again|now sleeping)\.$/,function(m){return m[1]+(m[2]==="active again"?" lại hoạt động.":" giờ đang ngủ.")});
RU(/^Played (.+?)\.( It cannot deduce or take Actions this turn(, except it has Swift, so it can\.|, except it has Assault, so it can take Actions\.|, but it can still guard and use abilities\.))?$/,function(m){var t="Đã đánh "+m[1]+".";if(m[2]){t+=" Nó không thể suy luận hay dùng Hành động trong lượt này"+(m[3].indexOf("Swift")>-1?", nhưng nó có Nhanh nhẹn nên làm được.":(m[3].indexOf("Assault")>-1?", nhưng nó có Đột kích nên dùng được Hành động.":", song nó vẫn đỡ đòn và dùng năng lực được."))}return t});
RU(/^Now play one card of level (\d+) or lower, or skip\. The card you just took does not count toward the FILE total, but you may play it\.$/,function(m){return "Bây giờ hãy đánh một lá cấp "+m[1]+" trở xuống, hoặc bỏ qua. Lá bạn vừa lấy không được tính vào tổng số lá FILE, nhưng bạn có thể đánh nó."});
RU(/^Partner (.+) \(LP (\d+)\)$/,function(m){return "Cộng sự "+m[1]+" (LP "+m[2]+")"});
RU(/^Opposing case \((\d+) evidence\)$/,function(m){return "Vụ án đối phương ("+m[1]+" chứng cứ)"});
RU(/^(.+) \(AP (-?\d+), (stunned|sleeping)\)$/,function(m){return m[1]+" (AP "+m[2]+", "+(m[3]==="stunned"?"bị choáng":"đang ngủ")+")"});
RU(/^(.+) \(AP (-?\d+), (sleeping|stunned)$/,function(m){return m[0]});
RU(/^Target of (.+)'s Action$/,function(m){return "Mục tiêu Hành động của "+m[1]});
RU(/^(You|Opponent) redraws? (\d+) cards?\.$/,function(m){return S(m[1])+" rút lại "+m[2]+" lá."});
RU(/^(You go|The opponent goes|Player \d goes) first \(coin toss\)\. Case levels: first player (\d+) evidence, second player (\d+)(?: evidence)?\. Each side draws 5 cards\.$/,function(m){return (m[1]==="You go"?"Bạn đi trước":m[1]==="The opponent goes"?"Đối thủ đi trước":"Người chơi "+m[1].charAt(7)+" đi trước")+" (tung đồng xu). Cấp vụ án: người đi trước cần "+m[2]+" chứng cứ, người đi sau cần "+m[3]+". Mỗi bên rút 5 lá."});
RU(/^Opponent evidence: (\d+) → (\d+)\. Your evidence: (\d+) → (\d+)\.$/,function(m){return "Chứng cứ đối thủ: "+m[1]+" → "+m[2]+". Chứng cứ của bạn: "+m[3]+" → "+m[4]+"."});
function tr(c){
  if(EX.hasOwnProperty(c))return EX[c];
  for(var i=0;i<RULES.length;i++){var m=RULES[i][0].exec(c);if(m)return RULES[i][1](m)}
  return c;
}
function V(s){
  if(LANG!=="vi"||typeof s!=="string")return s;
  var m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s);if(!m[2])return s;
  /* two-player log lines start with a seat tag; translate what follows it */
  var tag=/^(🔵P1 · |🔴P2 · )([\s\S]+)$/.exec(m[2]);if(tag)return m[1]+tag[1]+nmz(tr(tag[2]))+m[3];
  return m[1]+nmz(tr(m[2]))+m[3];
}
function xlate(el){
  if(LANG!=="vi"||!el)return;
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null,false),n,arr=[];
  while(n=w.nextNode())arr.push(n);
  arr.forEach(function(t){var v=V(t.nodeValue);if(v!==t.nodeValue)t.nodeValue=v});
  el.querySelectorAll("[title]").forEach(function(e){e.title=V(e.title)});
}
function setLang(l,fromEvent){
  if(l!=="en"&&l!=="vi")return;LANG=l;
  try{localStorage.setItem("conanLang",l)}catch(e){}
  syncSw();
  if(typeof render==="function")render();
  if(!fromEvent)try{document.dispatchEvent(new CustomEvent("conan-lang",{detail:{lang:l}}))}catch(e){}
}
function syncSw(){var b=document.querySelectorAll("[data-gamelang] button");for(var i=0;i<b.length;i++)b[i].setAttribute("aria-pressed",String(b[i].dataset.l===LANG))}
(function mountSwitch(){
  if(document.querySelector&&document.querySelector("nav [data-langsw]"))return; /* the top bar already has EN / VI */
  if(!document.getElementById("conan-lang-css")){var st=document.createElement("style");st.id="conan-lang-css";st.textContent=".plang{display:flex;justify-content:flex-end;align-items:center;gap:0;margin:10px 0 0}.plang span{font:600 .7rem/1 ui-monospace,Menlo,monospace;letter-spacing:.05em;margin-right:8px;opacity:.7}.plang button{font:inherit;font-weight:700;font-size:.8rem;padding:6px 12px;cursor:pointer;border:2px solid #8a5a3c;background:transparent;color:inherit}.plang button:first-of-type{border-radius:6px 0 0 6px}.plang button:last-of-type{border-radius:0 6px 6px 0;border-left-width:0}.plang button[aria-pressed=true]{background:#8a5a3c;color:#fff}";document.head.appendChild(st)}
  var bar=document.createElement("div");bar.className="plang";bar.setAttribute("data-gamelang","1");bar.setAttribute("role","group");bar.setAttribute("aria-label","Language");
  bar.innerHTML='<span>LANG</span><button type="button" data-l="en" aria-pressed="false">EN</button><button type="button" data-l="vi" aria-pressed="false">VI</button>';
  var host=root.parentNode&&root.parentNode.classList&&root.parentNode.classList.contains("pwide")?root.parentNode:root;
  host.parentNode.insertBefore(bar,host);
  bar.addEventListener("click",function(e){var b=e.target.closest("button[data-l]");if(b)setLang(b.dataset.l)});
  syncSw();
})();
document.addEventListener("conan-lang",function(e){if(e.detail&&e.detail.lang&&e.detail.lang!==LANG)setLang(e.detail.lang,true)});
window.addEventListener("storage",function(e){if(e.key==="conanLang"&&e.newValue&&e.newValue!==LANG)setLang(e.newValue,true)});


/* ---------- Card data (read from the two starter deck images) ---------- */
var DECKS={
 conan:{key:"conan",name:"Conan",color:"blue",
  blurb:"Blue. Fast Swift and Assault attackers, many Cut-ins, and big removal effects.",
  partner:{n:"Conan",lp:1},
  caze:{n:"Piano Sonata “Moonlight” Murder Case",lv:[7,6],alt:0,txt:"Evidence needed: 7 if you go first, 6 if you go second."},
  cards:[
   {k:"c7",n:"Conan",lv:7,ap:6000,lp:1,tr:["det","mouri","boys"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"c4",n:"Conan",lv:4,ap:4000,lp:1,tr:["det","mouri","boys"],x:3,decl:"conan4",hira:"draw1",txt:"Declare, once per turn: sleep another of your characters to draw 1, remove 1 card from hand, and give this +1 LP this turn. Flash: draw 1."},
   {k:"shin",n:"Shinichi Kudo",lv:8,ap:7000,lp:2,tr:["det","hs"],x:3,enter:"snipe",txt:"On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less."},
   {k:"kogoro",n:"Kogoro Mouri",lv:5,ap:5000,lp:0,tr:["det","mouri"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"ran6",n:"Ran Mouri",lv:6,ap:6000,lp:0,tr:["hs","mouri","karate"],x:3,decl:"ran6",enter:"boost",hira:"draw1",txt:"Declare, once per turn, and on entry: up to 1 character gets +1000 AP this turn. Flash: draw 1."},
   {k:"ran3",n:"Ran Mouri",lv:3,ap:2000,lp:1,tr:["hs","mouri","karate"],x:3,cutin:2000,txt:"Cut-in: during a Contact, remove from hand to give +2000 AP."},
   {k:"agasa",n:"Dr. Agasa",lv:6,ap:5000,lp:1,tr:["inv"],x:3,enter:"agasa",txt:"On entry: you may enter a Detective Boys character of level 4 or less from hand, asleep. If you do not, up to 1 character gets +1000 AP this turn."},
   {k:"ayumi",n:"Ayumi Yoshida",lv:4,ap:4000,lp:1,tr:["boys"],x:3,cutin:1000,txt:"Cut-in: +1000 AP."},
   {k:"mitsu",n:"Mitsuhiko Tsuburaya",lv:3,ap:2000,lp:1,tr:["boys"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"genta",n:"Genta Kojima",lv:2,ap:1000,lp:1,tr:["boys"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"ai5",n:"Ai Haibara",lv:5,ap:5000,lp:1,tr:["boys","sci"],x:3,leave:"haibara",hira:"sleep1",txt:"When removed from Scene during the opponent's turn: look at your top 3, enter up to 1 blue character of level 4 or less asleep, put the rest on the bottom. Flash: sleep up to 1 character."},
   {k:"ai4",n:"Ai Haibara",lv:4,ap:4000,lp:1,tr:["boys","sci"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 blue card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"ev1",n:"The Detective Who Shrank",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 blue character to hand, put the rest on the bottom. Then enter a blue character from hand whose level is at most your FILE count."},
   {k:"ev5",n:"Ran's Blow",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."}
  ]},
 org:{key:"org",name:"Black Organization",color:"black",
  blurb:"Black. Powerful removal, Rum's team boost, and Evidence Destruction to win.",
  partner:{n:"Sherry",lp:1},
  caze:{n:"Codename: Sherry",lv:[7,6],alt:1,txt:"Evidence needed: 7 if you go first, 6 if you go second. Your partner's Case Solved becomes Evidence Destruction: in the solution phase, sleep the partner and remove evidence equal to the case level. The opponent then loses."},
  cards:[
   {k:"sh2",n:"Sherry",lv:2,ap:1000,lp:1,tr:["org"],x:3,cutin:2000,txt:"Cut-in: during a Contact, remove from hand to give +2000 AP."},
   {k:"gin8",n:"Gin",lv:8,ap:7000,lp:2,tr:["org"],x:3,enter:"snipe",txt:"On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less."},
   {k:"bourbon",n:"Bourbon",lv:7,ap:6000,lp:1,tr:["org"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"vermouth",n:"Vermouth",lv:6,ap:5000,lp:1,tr:["org"],x:3,decl:"vermouth",hira:"sleep1",txt:"Declare: sleep this character and put it on the bottom of your deck. Enter a character of level 5 or less from hand and give it Assault this turn. Flash: sleep up to 1 character."},
   {k:"rum",n:"Rum",lv:6,ap:6000,lp:1,tr:["org"],x:3,stat:"rum",hira:"draw1",txt:"During your turn: your other black characters get +1000 AP. Flash: draw 1."},
   {k:"vodka",n:"Vodka",lv:5,ap:5000,lp:0,tr:["org"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"rye",n:"Rye",lv:5,ap:5000,lp:1,tr:["org"],x:3,leave:"rye",txt:"When removed from Scene during the opponent's turn: remove up to 1 opposing character of level 4 or less. If you do, the opponent draws 1."},
   {k:"kir",n:"Kir",lv:3,ap:2000,lp:1,tr:["org"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"gin4",n:"Gin",lv:4,ap:4000,lp:1,tr:["org"],x:3,contact:"gin4",hira:"draw1",txt:"During your turn: when this contacts a character of level 6 or less, remove that character. Flash: draw 1."},
   {k:"sh4",n:"Sherry",lv:4,ap:4000,lp:1,tr:["org"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 black card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"chianti",n:"Chianti",lv:2,ap:1000,lp:1,tr:["org"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"korn",n:"Korn",lv:3,ap:2000,lp:1,tr:["org"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"ev5b",n:"“Traitors can't hide their scent...”",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."},
   {k:"ev1b",n:"Shadow of Renya Karasuma",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 black character to hand, put the rest on the bottom. Then enter a black character from hand whose level is at most your FILE count."}
  ]},
 heiji:{key:"heiji",name:"Heiji Hattori",color:"green",
  blurb:"Green. Heiji and Kazuha put opposing characters to sleep, Heizo blocks Cut-ins, and Shizuka hands out Assault.",
  partner:{n:"Heiji Hattori",lp:1},
  caze:{n:"And Then the Mermaid Vanished",lv:[7,6],alt:0,txt:"Evidence needed: 7 if you go first, 6 if you go second."},
  cards:[
   {k:"h8",n:"Heiji Hattori",lv:8,ap:7000,lp:2,tr:["det","hs"],x:3,enter:"snipe",txt:"On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less."},
   {k:"h7",n:"Heiji Hattori",lv:7,ap:6000,lp:1,tr:["det","hs"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"h4",n:"Heiji Hattori",lv:4,ap:4000,lp:1,tr:["det","hs"],x:3,actbonus:1,hira:"draw1",txt:"When this takes an Action: it gets +1000 AP until the Action ends for each sleeping or stunned character in the opponent's Scene. Flash: draw 1."},
   {k:"kaz6",n:"Kazuha Toyama",lv:6,ap:5000,lp:1,tr:["hs"],x:3,kazuha:1,hira:"sleep1",txt:"Once per turn: when this or a card named Heiji Hattori enters your Scene, sleep up to 1 character. Flash: sleep up to 1 character."},
   {k:"kaz3",n:"Kazuha Toyama",lv:3,ap:2000,lp:1,tr:["hs"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"oki",n:"Soji Okita",lv:5,ap:5000,lp:0,tr:["hs"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"heizo",n:"Heizo Hattori",lv:6,ap:6000,lp:1,tr:["police"],x:3,nocut:1,heizodraw:1,hira:"draw1",txt:"When this takes an Action: the opponent cannot use Cut-in until the Action ends. When an opposing character is removed by a Contact with this, draw 1. Flash: draw 1."},
   {k:"ginshiro",n:"Ginshiro Toyama",lv:3,ap:2000,lp:1,tr:["police"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"muga",n:"Muga Iori",lv:4,ap:4000,lp:1,tr:["magistrate"],x:3,cutin:1000,txt:"Cut-in: +1000 AP."},
   {k:"momi4",n:"Momiji Ooka",lv:4,ap:4000,lp:1,tr:["hs"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 green card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"momi2",n:"Momiji Ooka",lv:2,ap:1000,lp:1,tr:["hs"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"shizuka",n:"Shizuka Hattori",lv:5,ap:5000,lp:1,tr:[],x:3,decl:"shizuka",txt:"Declare, once per turn, remove 1 card from hand: give another of your characters of level 6 or less Assault until end of turn. Can only be declared while the opponent has 2 or more sleeping or stunned characters in total."},
   {k:"ev1h",n:"Omamori (Charm)",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 green character to hand, put the rest on the bottom. Then enter a green character from hand whose level is at most your FILE count."},
   {k:"ev5h",n:"Heiji's Insight",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."}
  ]},
 kid:{key:"kid",name:"Kid the Phantom Thief",color:"white",
  blurb:"White. Stun effects keep opposing characters down longer, plus Makoto's tough comeback and Hakuba's card draw.",
  partner:{n:"Kid the Phantom Thief",lp:1},
  caze:{n:"Reunion",lv:[7,6],alt:0,txt:"Evidence needed: 7 if you go first, 6 if you go second."},
  cards:[
   {k:"k8",n:"Kid the Phantom Thief",lv:8,ap:7000,lp:2,tr:["thief"],x:3,enter:"stungain",txt:"On entry: you may remove 1 card from hand. If you do, stun up to 1 character and gain 1 evidence. (Activating a stunned character puts it to sleep instead.)"},
   {k:"k7",n:"Kid the Phantom Thief",lv:7,ap:6000,lp:1,tr:["thief"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"k4",n:"Kid the Phantom Thief",lv:4,ap:4000,lp:1,tr:["thief"],x:3,leave:"kid4",hira:"draw1",txt:"When removed from Scene during the opponent's turn: stun up to 1 sleeping character of level 5 or less. Flash: draw 1."},
   {k:"aoko",n:"Aoko Nakamori",lv:2,ap:1000,lp:1,tr:["hs"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"ginzo",n:"Ginzo Nakamori",lv:5,ap:5000,lp:0,tr:["police"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"saguru6",n:"Saguru Hakuba",lv:6,ap:5000,lp:1,tr:["det","hs"],x:3,hakdraw:1,txt:"Once per turn: when this deduces or takes an Action, draw 1."},
   {k:"saguru3",n:"Saguru Hakuba",lv:3,ap:2000,lp:1,tr:["det","hs"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"son4",n:"Sonoko Suzuki",lv:4,ap:4000,lp:1,tr:["hs","suzuki"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 white card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"son3",n:"Sonoko Suzuki",lv:3,ap:2000,lp:1,tr:["hs","suzuki"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"makoto",n:"Makoto Kyogoku",lv:6,ap:7000,lp:0,tr:["hs","karate"],x:3,endact:1,hira:"draw1",txt:"At the end of your turn: you may remove 1 card from hand. If you do, make this character active. Flash: draw 1."},
   {k:"tomoko",n:"Tomoko Suzuki",lv:4,ap:4000,lp:1,tr:["suzuki"],x:3,cutin:1000,txt:"Cut-in: +1000 AP."},
   {k:"jiro",n:"Jirokichi Suzuki",lv:5,ap:5000,lp:1,tr:["suzuki"],x:3,leave:"jiro",hira:"sleep1",txt:"When removed from Scene during the opponent's turn: draw 1. Flash: sleep up to 1 character."},
   {k:"ev1k",n:"\u201cLadies and... Gentlemen!!\u201d",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 white character to hand, put the rest on the bottom. Then enter a white character from hand whose level is at most your FILE count."},
   {k:"ev5k",n:"\u201cApril Fool...\u201d",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."}
  ]},
 akai:{key:"akai",name:"Akai",color:"red",
  blurb:"Red (CT-D04). FBI attackers with unguardable Actions, case-hitting bonuses and hand disruption.",
  partner:{n:"Shuichi Akai",lp:1},
  caze:{n:"The Scarlet Return",lv:[7,6],alt:0,txt:"Evidence needed: 7 if you go first, 6 if you go second."},
  cards:[
   {k:"a8",n:"Shuichi Akai",lv:8,ap:7000,lp:2,tr:["fbi","akai"],x:3,enter:"snipe",txt:"On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less."},
   {k:"a7",n:"Shuichi Akai",lv:7,ap:6000,lp:1,tr:["fbi","akai"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"a4",n:"Shuichi Akai",lv:4,ap:4000,lp:1,tr:["fbi","akai"],x:3,bullet:1,hira:"draw1",txt:"Bullet: this character's Actions cannot be guarded. Flash: draw 1."},
   {k:"mas6",n:"Masumi Sera",lv:6,ap:5000,lp:1,tr:["det","hs","akai"],x:3,masumi:1,hira:"draw1",txt:"When a character in your Scene takes an Action against a case: this character gains Assault until end of turn. Flash: draw 1."},
   {k:"shu",n:"Shukichi Haneda",lv:3,ap:2000,lp:1,tr:["shogi","akai"],x:3,cutin:2000,txt:"Cut-in: during a Contact, remove from hand to give +2000 AP."},
   {k:"mary",n:"Mary Sera",lv:6,ap:6000,lp:1,tr:["akai"],x:3,md:1,mary:1,txt:"Misdirect 1. Once per turn, when an Action by a character in your Scene against a case gains you evidence: you may remove 1 card from hand. If you do, gain 1 evidence."},
   {k:"mas3",n:"Masumi Sera",lv:3,ap:2000,lp:1,tr:["det","hs","akai"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"hondo",n:"Hidemi Hondo",lv:2,ap:1000,lp:1,tr:["cia"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"jodie5",n:"Jodie Starling",lv:5,ap:5000,lp:1,tr:["fbi"],x:3,leave:"jodie",hira:"sleep1",txt:"When removed from Scene during the opponent's turn: the opponent removes 1 card from hand. Flash: sleep up to 1 character."},
   {k:"jodie4",n:"Jodie Starling",lv:4,ap:4000,lp:1,tr:["fbi"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 red card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"james",n:"James Black",lv:4,ap:4000,lp:1,tr:["fbi"],x:3,cutin:1000,txt:"Cut-in: +1000 AP."},
   {k:"camel",n:"Andre Camel",lv:5,ap:5000,lp:0,tr:["fbi"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"ev1a",n:"The Mysterious Passenger",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 red character to hand, put the rest on the bottom. Then enter a red character from hand whose level is at most your FILE count."},
   {k:"ev5a",n:"Akai's Shot",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."}
  ]},
 amuro:{key:"amuro",name:"Amuro",color:"yellow",
  blurb:"Yellow (CT-D05). Public Security and Metropolitan Police: team AP boosts and bringing characters back from the Remove area.",
  partner:{n:"Toru Amuro",lp:1},
  caze:{n:"The Scarlet Suspicion",lv:[7,6],alt:0,txt:"Evidence needed: 7 if you go first, 6 if you go second."},
  cards:[
   {k:"f8",n:"Rei Furuya",lv:8,ap:7000,lp:2,tr:["police","koan"],x:3,enter:"snipe",txt:"On entry: you may remove 1 card from hand. If you do, remove up to 1 character with AP 8000 or less."},
   {k:"f7",n:"Rei Furuya",lv:7,ap:6000,lp:1,tr:["police","koan"],x:3,swift:1,txt:"Swift: can deduce or take Actions the turn it enters."},
   {k:"f4",n:"Rei Furuya",lv:4,ap:4000,lp:1,tr:["police","koan"],x:3,enter:"reveal",hira:"draw1",txt:"On entry: the opponent reveals their hand (then returns it). Flash: draw 1."},
   {k:"kuroda",n:"Hyoe Kuroda",lv:6,ap:6000,lp:1,tr:["police","mpd"],x:3,stat:"rum",hira:"draw1",txt:"During your turn: your other yellow characters get +1000 AP. Flash: draw 1."},
   {k:"megure",n:"Juzo Megure",lv:6,ap:5000,lp:1,tr:["police","mpd"],x:3,enter:"megure",txt:"On entry: you may remove 1 card from hand. If you do, enter a yellow character of level 4 or less from your Remove area, asleep."},
   {k:"mat5",n:"Jinpei Matsuda",lv:5,ap:5000,lp:1,tr:["police","mpd"],x:3,leave:"haibara",hira:"sleep1",txt:"When removed from Scene during the opponent's turn: look at your top 3, enter up to 1 yellow character of level 4 or less asleep, put the rest on the bottom. Flash: sleep up to 1 character."},
   {k:"mat3",n:"Jinpei Matsuda",lv:3,ap:2000,lp:1,tr:["police","mpd"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"kaz5",n:"Yusuke Kazami",lv:5,ap:5000,lp:0,tr:["police","mpd","koan"],x:3,assault:1,txt:"Assault: can take Actions the turn it enters."},
   {k:"kaz2",n:"Yusuke Kazami",lv:2,ap:1000,lp:1,tr:["police","mpd","koan"],x:3,cutin:2000,txt:"Cut-in: +2000 AP."},
   {k:"shira",n:"Ninzaburo Shiratori",lv:3,ap:2000,lp:1,tr:["police","mpd"],x:3,md:1,cutin:1000,txt:"Misdirect 1. Cut-in: +1000 AP."},
   {k:"sato",n:"Miwako Sato",lv:4,ap:4000,lp:1,tr:["police","mpd"],x:2,enter:"search4",hira:"draw1",txt:"On entry: look at your top 4, add up to 1 yellow card to hand, put the rest on the bottom, then remove 1 card from hand if you added one. Flash: draw 1."},
   {k:"taka",n:"Wataru Takagi",lv:4,ap:4000,lp:1,tr:["police","mpd"],x:3,cutin:1000,txt:"Cut-in: +1000 AP."},
   {k:"ev1y",n:"Private Eye",t:"e",lv:1,x:2,ev:"search3enter",txt:"Look at your top 3, add up to 1 yellow character to hand, put the rest on the bottom. Then enter a yellow character from hand whose level is at most your FILE count."},
   {k:"ev5y",n:"Amuro's Strike",t:"e",lv:5,x:3,ev:"snipeEv",txt:"Remove up to 1 character with AP 8000 or less."}
  ]}
};

/* ---------- card images (optional, from a local Card_List folder) ---------- */
var SETS={conan:["CT-D01","D01",null,16],heiji:["CT-D02","D02",null,16],kid:["CT-D03","D03",null,16],akai:["CT-D04","D04",null,16],amuro:["CT-D05","D05",null,16],org:["CT-D07","D07",[2,4,6,8,10,12,14,16,18,19,20,21,22,23],24]};
Object.keys(DECKS).forEach(function(k){
  var S=SETS[k],d=DECKS[k];
  d.set=S[0];d.cardNo=S[1]+("00"+S[3]).slice(-3);d.partnerNo=S[1]+"001";
  var jc={blue:"青",green:"緑",white:"白",red:"赤",yellow:"黄",black:"黒"}[d.color];d.partner.col=[jc];d.cards.forEach(function(c){c.col=[jc]});
  d.cards.forEach(function(c,i){c.set=S[0];c.img=S[1]+("00"+(S[2]?S[2][i]:i+2)).slice(-3)});
});
var BASES=["Card_List/{s}/","Card_List/","Card_list/{s}/","Card list/{s}/","Card_List/Card list/{s}/","Card_List/Card_List/{s}/"];
var baseOK=-1,SMALLPIC=/^(sl|th|pt|cs|bkf|sayimg|dkp|lp|rm|rvim|fxim)$/;
function imgUrl(set,no,b){return BASES[b].replace("{s}",set)+no+".webp"}
function cimg(set,no,cls,alt){
  if(set==="remote")return no?'<img class="cimg remote '+cls+'" loading="lazy" referrerpolicy="no-referrer" alt="'+String(alt||"").replace(/"/g,"")+'" src="'+no+'">':"";
  if(!no||baseOK===-2)return "";
  var b=baseOK>=0?baseOK:0;
  /* phones get small pictures (tools/small-cards.py) except where one is shown large */
  if(FX&&FX.lite&&baseOK===0&&SMALLPIC.test(cls))return '<img class="cimg '+cls+'" data-b="0" data-small="1" data-s="'+set+'" data-n="'+no+'" alt="'+(alt||"")+'" src="Card_List/small/'+set+'/'+no+'.webp">';
  return '<img class="cimg '+cls+'" data-b="'+b+'" data-s="'+set+'" data-n="'+no+'" alt="'+(alt||"")+'" src="'+imgUrl(set,no,b)+'">';
}
function probe(){
  var i=0;(function t(){
    var im=new Image();
    im.onload=function(){baseOK=i;if(!G)render()};
    im.onerror=function(){i++;if(i<BASES.length)t();else{baseOK=-2;if(!G)render()}};
    im.src=imgUrl("CT-D01","D01002",i);
  })();
}
root.addEventListener("error",function(e){
  var im=e.target;if(!im||im.tagName!=="IMG"||!im.classList.contains("cimg"))return;
  if(im.classList.contains("remote")){im.style.display="none";return}
  if(im.dataset.small){delete im.dataset.small;im.src=imgUrl(im.dataset.s,im.dataset.n,0);return}
  var b=+im.dataset.b+1;
  if(baseOK>=0&&b-1!==baseOK){im.dataset.b=baseOK;im.src=imgUrl(im.dataset.s,im.dataset.n,baseOK);return}
  if(baseOK===-1&&b<BASES.length){im.dataset.b=b;im.src=imgUrl(im.dataset.s,im.dataset.n,b);return}
  if(baseOK===-1)baseOK=-2;
  im.style.display="none";
},true);
root.addEventListener("load",function(e){var im=e.target;if(im&&im.classList&&im.classList.contains("cimg")&&!im.classList.contains("remote")&&baseOK===-1)baseOK=+im.dataset.b},true);

/* ---------- helpers ---------- */
function rnd(n){return Math.floor(Math.random()*n)}
function shuffle(a){for(var i=a.length-1;i>0;i--){var j=rnd(i+1),t=a[i];a[i]=a[j];a[j]=t}return a}
function sleep(ms){return (G&&G.sim)?Promise.resolve():new Promise(function(r){setTimeout(r,ms)})}
function nm(i){return i?"Opponent":"You"}
function isHuman(pi){return !G.sim&&(pi===0||!!G.hot)}
/* bot levels: easy = Novice, normal = Sleuth, hard = Master Sleuth, expert = Detective vs Sleuth, supreme = Supreme Detective.
   All five play from what they learned by self-play (see "learned bots"); none of them sees hidden cards.
   "old-easy" ... "old-supreme" are the earlier fixed-rule bots: kept to measure the learned ones against, for checking the
   daily case, and as the fallback when assets/bot-weights.js is missing. Only old-supreme looks at hidden cards. */
function rawLvl(pi){return (G&&G.bot&&G.bot[pi])||"normal"}
function lvlOf(pi){return rawLvl(pi).replace(/^old-/,"")}
function looksAhead(pi){var l=lvlOf(pi);return l==="expert"||l==="supreme"}
function chance(n){return rnd(100)<n}
function mkDeck(def){var d=[];def.cards.forEach(function(k){for(var i=0;i<k.x;i++)d.push(Object.assign({t:"c"},k,{uid:++UID}))});return shuffle(d)}
function mkP(i,def){return {i:i,def:def,deck:mkDeck(def),hand:[],file:[],ev:[],rem:[],scene:[],pa:[],caseSrc:(def.fx||[]).some(function(a){return a.trig==="decl"})?{n:def.caze.n,fx:def.fx,uid:++UID,decl:"fx",isCase:true,under:[]}:null,partner:"active",phase:"case",lv:7,usedHand:false,usedHint:false}}
function maxScene(p){return (p.def&&(p.def.fx||[]).some(function(a){return a.trig==="static"&&(a.give||[]).some(function(g){return g.kw==="scene4"})}))?4:5}
function cap(p){return p.file.length+(p.partner==="file"?1:0)}
function apOf(c,o){return baseAp(c,o)+(c.battle||0)+(c.state?statics(c).ap:0)}
function baseAp(c,o){
  var b=c.ap+(c.mod||0)+(c.actBonus||0);
  if(G.cur===o.i){var n=o.scene.filter(function(x){return x!==c&&x.stat==="rum"}).length;b+=1000*n}
  return b;
}
function lpOf(c){return Math.max(0,c.lp+(c.lpm||0)+(c.state?statics(c).lp:0))}
function isDown(c){return c.state==="sleep"||c.state==="stun"}
function activate(c){c.state=c.state==="stun"?"sleep":"active"}
function downCount(o){return o.scene.filter(isDown).length}
function canAct(c){return c.state==="active"&&mayAct(c)&&(mayHit(c,"char")||mayHit(c,"case")||has(c,"assaultLow4"))}
function canDeduce(c){return c.state==="active"&&!has(c,"idle")&&!has(c,"noDeduce")&&(!c.fresh||has(c,"swift"))}
function score(c){return c.lp*2+c.ap/2000+(c.swift?1:0)+(c.assault?0.6:0)+(c.cutin?0.8:0)+(c.hira?0.5:0)}
function cardVal(c){if(c.t==="e")return c.ev==="snipeEv"?4:2.5;return score(c)+c.lv*0.1}
function val(c,o){return lpOf(c)*2+apOf(c,o)/2000}
function best(list){return list.slice().sort(function(a,b){return cardVal(b)-cardVal(a)})[0]}
function log(t){if(G.hot&&!G.sim&&G.turn>0)t=seatTag(G.seat)+t;if(G.cur===1&&G.recap)G.recap.push(t);G.log.unshift(t);if(G.log.length>40)G.log.pop();if(!G.sim){pushFrame(t);renderSoon()}}
/* several log lines often come at once: draw the table once for all of them, on the next frame. A direct render() draws at once. */
var SOON=0;
function renderSoon(){
  if(SOON)return;
  SOON=setTimeout(function(){render()},40);
  if(typeof requestAnimationFrame==="function"&&!document.hidden)requestAnimationFrame(function(){if(SOON)render()});
}
function tip(t){G.tip=t;render()}
function mkChar(b){var c=Object.assign({},b);c.base=b;c.state="active";c.fresh=true;c.mod=0;c.lpm=0;c.usedTurn=false;c.tmpAssault=false;return c}
function trName(c){if(c.custom)return c.trTxt||"";var T={police:"Police",thief:"Phantom thief",magistrate:"Magistrate",suzuki:"Suzuki family",det:"Detective",mouri:"Mouri Detective Agency",boys:"Detective Boys",hs:"High schooler",karate:"Karate",inv:"Inventor",sci:"Scientist",org:"Black Organization",fbi:"FBI",akai:"Akai family",cia:"CIA",shogi:"Shogi player",mpd:"Metropolitan Police",koan:"Public Security"};return (c.tr||[]).map(function(x){return V(T[x])}).join(", ")}

/* ---------- game end, deck handling ---------- */
function endGame(w,why){G.over={w:w,why:why};G.act=null;G.ask=null;if(w===0||w===1)say(w===1?"win":"lose");if(fxOn())endFx(w,why);render();throw OVER}
/* Removes up to n cards from the top of the deck into the Remove area and returns how many. The caller refreshes if the deck
   ran out, so the removed cards are in the Remove area when it is shuffled (manual Ver.2.7, page 20). */
function millTop(p,n){var k=0;while(k<n&&p.deck.length){var c=p.deck.pop();delete c.up;p.rem.push(c);hit(c,"remove");k++}return k}
/* the deck can already be empty when an effect took its last cards: refresh first, so nobody draws a card that is not there */
function takeTop(p){if(!p.deck.length)refresh(p);var c=p.deck.pop();if(c)delete c.up;if(!p.deck.length)refresh(p);return c}
function refresh(p){
  if(!p.rem.length){endGame(1-p.i,nm(p.i)+(p.i?" had":" had")+" to refresh with an empty Remove area.")}
  log(nm(p.i)+" refresh: the Remove area becomes the new deck, and "+(p.i?"you gain":"the opponent gains")+" 1 evidence.");
  p.refreshed=true;
  p.deck=shuffle(p.rem.splice(0));
  var o=G.p[1-p.i];
  if(p.scene.some(function(c){return has(c,"noRefreshEv")})){log(TT("No evidence is gained from this refresh.","Không nhận chứng cứ từ lần làm mới này."));return}
  o.ev.push(takeTop(o));
}
function draw(p,n){for(var i=0;i<n;i++)p.hand.push(takeTop(p))}
function setBase(c,k,n){if(!c.orig)c.orig={ap:c.ap,lp:c.lp};c[k]=n}
function cleanup(){G.noCutin=null;G.noHira=null;G.p.forEach(function(p){p.delayed=null;p.allTrait=null;p.jamOnAct=null;p.banName=null;p.nextGale=false;p.noEvents=false;p.scene.forEach(function(c){if(c.orig&&!c.origKeep){c.ap=c.orig.ap;c.lp=c.orig.lp;c.orig=null}});p.noCut=false;p.noDisguise=false;p.noHint=false;if(p.caseSrc){p.caseSrc.used=null;p.caseSrc.botUsed=false}p.scene.forEach(function(c){c.mod=0;c.lpm=0;c.lvm=0;c.battle=0;c.tmpKw=null;c.blank=false;c.koShield=null;c.tmpName=null;c.lostKw=null;if(c.lasting){c.lasting=c.lasting.filter(function(x){return x.until>=G.turn});if(!c.lasting.length)c.lasting=null}c.used=null;c.botUsed=false;c.granted=null;c.tmpTrait=null;c.gale=false;c.tmpAssault=false;c.trig=false});p.pa.forEach(function(c){if(c.mrPA){c.used=null;c.botUsed=false;c.granted=null}})})}
function lockedAsleep(c){return !!c.lockBy&&G.p.some(function(q){return q.scene.some(function(x){return x.uid===c.lockBy})})}
function autoPhase(p){
  p.partner="active";
  p.scene.forEach(function(c){if(!has(c,"noWake")&&!lockedAsleep(c))activate(c);c.fresh=false;c.usedTurn=false});
  paMR(p).forEach(function(c){c.state="active";c.usedTurn=false});
  draw(p,1);
  var n=G.turn===1?1:2;
  for(var i=0;i<n;i++)p.file.push(takeTop(p));
  p.usedHand=false;p.usedHint=false;G.p.forEach(function(q){q.entered=0});
  log("Auto phase for "+nm(p.i).toLowerCase()+": activate everything, draw 1, put "+n+" card"+(n>1?"s":"")+" in the FILE area.");
}

/* ---------- prompts ---------- */
function ask(title,note,opts){if(G.hot&&G.askFor===1)title=''+TT("Player "+(2-G.seat)+" decides: ","Người chơi "+(2-G.seat)+" chọn: ")+title;G.askFor=null;return new Promise(function(r){G.ask={title:title,note:note,opts:opts,r:r};render()})}
async function pick(pi,title,note,opts,pref){
  if(isHuman(pi)){G.askFor=pi;return await ask(title,note,opts)}
  return pref===undefined?opts[0].v:pref;
}
/* the opponent shows their hand: the game waits while you look, then the cards are hidden again. You see the hand as it was
   at that moment, and the log does not list the cards, so nothing stays visible as the game goes on. */
async function seeHand(o){
  log(o.hand.length?TT("The opponent reveals their hand to you.","Đối thủ lật bài trên tay cho bạn xem."):TT("The opponent has no cards in hand to reveal.","Đối thủ không có lá nào trên tay để lật."));
  if(!o.hand.length)return;
  if(fxOn()&&FX.on())await FX.wait(FX.dur(1350)); /* let the Partner finish their call first */
  var cards=o.hand.slice(),shown=ask(TT("The opponent reveals their hand","Đối thủ lật bài trên tay"),TT("The game is paused. The cards are hidden again when you continue.","Ván đấu đang tạm dừng. Bài sẽ được úp lại khi bạn tiếp tục."),[{l:TT("Hide the cards and continue","Úp bài và tiếp tục"),v:true}]);
  G.ask.reveal=cards;render();
  await shown;
}
function waitAct(){return new Promise(function(r){G.act=r;render()})}
function allChars(filter){var r=[];G.p.forEach(function(o){o.scene.forEach(function(c){if(!filter||filter(c,o))r.push({c:c,o:o})})});return r}
/* effects of the starter-deck cards (no card text to read): the same rules as the others for who caused it, "cannot be chosen",
   "when chosen by the opponent" and "cannot be removed / put to sleep by effects" */
async function asEffect(p,src,fn){
  var o0=G.curOwner,s0=G.curSrc;G.curOwner=p.i;G.curSrc=src;
  try{return await fn()}finally{G.curOwner=o0;G.curSrc=s0}
}
/* -> true if the chosen character really got the effect */
async function starterHit(p,src,verb,title,note,filter,mode){
  return await asEffect(p,src,async function(){
    var t=await pickChar(p.i,title,note,filter,mode);
    if(!t||await chosenBy(t,p,src))return false;
    await applyVerbs(p,src,t,[verb]);settleMR();
    return verb.v!=="remove"||t.o.scene.indexOf(t.c)<0;
  });
}
async function pickChar(pi,title,note,filter,mode){
  var cands=allChars(function(c,o){return !untargetable(c,o,G.p[pi])&&(!filter||filter(c,o))});
  if(!cands.length)return null;
  var opts=cands.map(function(x){return {l:(x.o.i===pi?"Your ":"Their ")+x.c.n+" (AP "+apOf(x.c,x.o)+(x.c.state==="sleep"?", sleeping":(x.c.state==="stun"?", stunned":""))+")",v:x.c.uid}});
  opts.push({l:"No target",v:null});
  var pref=null;
  if(!isHuman(pi)){
    var en=cands.filter(function(x){return x.o.i!==pi}),own=cands.filter(function(x){return x.o.i===pi}),pool=[];
    if(mode==="harm")pool=en;
    else if(mode==="sleep")pool=en.filter(function(x){return x.c.state==="active"});
    else if(mode==="boost"){pool=own.filter(function(x){return canAct(x.c)||canDeduce(x.c)});if(!pool.length)pool=own}
    pool.sort(function(a,b){return val(b.c,b.o)-val(a.c,a.o)});
    pref=pool.length?pool[0].c.uid:null;
    if(lvlOf(pi)==="easy"&&pool.length)pref=chance(20)?null:pool[rnd(pool.length)].c.uid;
  }
  var v=await pick(pi,title,note,opts,pref);
  if(v===null||v===undefined)return null;
  return cands.find(function(x){return x.c.uid===v})||null;
}
async function removeHandCard(p,title){
  if(!p.hand.length)return;
  var v=await pick(p.i,title,"Choose a card from your hand to remove.",p.hand.map(function(c){return {l:c.n+(c.t==="c"?" (Lv "+c.lv+")":" (event)"),v:c.uid}}),p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0].uid);
  var c=p.hand.find(function(x){return x.uid===v})||p.hand[0];
  p.hand=p.hand.filter(function(x){return x.uid!==c.uid});p.rem.push(c);hit(c,"remove");
  log(nm(p.i)+" remove"+(p.i?"s":"")+" "+c.n+" from hand.");
}

/* ---------- Scene changes and triggers ---------- */
/* byOwnFx: Rule Manual p.14, what is done as a cost was not done by "your ability or effect" */
async function removeChar(o,c,why){
  if(why!=="switch"&&!G.payingCost&&await keepOnScene(o,c,why==="lost the Contact"?"contact":"fx"))return false;
  if(!leaveScene(o,c))return false;
  o.rem.push(c.base);
  if(talkOK()&&rnd(3)&&!(G.koBy&&fxOn()&&FX.on()))say(o.i===0?"ko":"hurt");
  log(c.n+" is removed from "+(o.i?"the opponent's":"your")+" Scene"+(why?" ("+why+")":"")+".");
  settleMR();
  await onLeave(o,c,why);
  await flushSetGone();
  await allyTriggers(o,c,"allyRemoved",c,{byOwnFx:G.curOwner===o.i&&!G.payingCost&&why!=="lost the Contact"&&why!=="switch",byContact:why==="lost the Contact",gone:c});
  var foe=G.p[1-o.i],fs=foe.scene.slice();
  var rctx={byMyFx:G.curOwner===foe.i&&why!=="lost the Contact",koBy:why==="lost the Contact"?G.koBy:null,gone:c};
  await fireAll(foe,fs,why==="lost the Contact"?"oppKO":"oppRemoved",rctx);
  await paWatch(foe,why==="lost the Contact"?"oppKO":"oppRemoved",rctx);
  if(why==="lost the Contact"){await fireAll(foe,fs,"oppRemoved",{gone:c});await paWatch(foe,"oppRemoved",{gone:c})}
  return true;
}
async function onLeave(o,c,why){
  if(why==="lost the Contact"&&G.p[1-o.i].scene.some(function(x){return has(x,"noFoeLeaveOnKO")})){log(TT(c.n+"'s leave-the-Scene ability does not activate.","Năng lực rời sân của "+c.n+" không kích hoạt."));return}
  if(c.custom){G.leaving={c:c,o:o};try{await trigger(o,c,"leave",{byContact:why==="lost the Contact",byOwnFx:G.curOwner===o.i&&!G.payingCost&&why!=="lost the Contact"&&why!=="switch"})}finally{G.leaving=null}return}
  if(G.cur===o.i)return;
  if(c.leave)abilityFx(o,c,"leave");
  if(c.leave==="jiro"){draw(o,1);log(nm(o.i)+" draw"+(o.i?"s":"")+" 1 card (Jirokichi).")}
  else if(c.leave==="jodie"){
    var op2=G.p[1-o.i];
    if(op2.hand.length){log(c.n+": "+nm(op2.i).toLowerCase()+" must remove 1 card from hand.");await asEffect(o,c,function(){return discardN(op2,c,1)})}
  }
  else if(c.leave==="kid4"){
    await starterHit(o,c,{v:"stun"},"Kid: stun a sleeping character?","Up to 1 sleeping character of level 5 or less.",function(x){return x.state==="sleep"&&lvOf(x)<=5},"harm");
  }
  else if(c.leave==="rye"){
    var opp=G.p[1-o.i];
    var hitRye=await starterHit(o,c,{v:"remove"},"Rye: remove an opposing character?","Level 4 or less. If you remove one, the opponent draws 1.",function(x,ow){return ow.i!==o.i&&lvOf(x)<=4},"harm");
    if(hitRye){draw(opp,1);log(nm(opp.i)+" draw"+(opp.i?"s":"")+" 1 card.")}
  }else if(c.leave==="haibara"){
    var added=await lookEnter(o,3,function(x){return x.t==="c"&&x.lv<=4});
  }
}
async function enterChar(p,b,opts){
  opts=opts||{};
  if(p.scene.length>=maxScene(p)){
    var v=await pick(p.i,"Your Scene is full","Switch out one character to enter "+b.n+".",p.scene.map(function(x){return {l:"Remove "+x.n,v:x.uid}}).concat([{l:"Cancel",v:null}]),p.scene.slice().sort(function(a,c){return val(a,p)-val(c,p)})[0].uid);
    if(v===null||v===undefined)return null;
    var sw=p.scene.find(function(x){return x.uid===v});
    if(!sw)return null;
    await removeChar(p,sw,"switch");
  }
  if(p.banName&&hasName(b,p.banName)){log(b.n+TT(" cannot enter this turn."," không thể vào sân trong lượt này."));return null}
  p.hand=p.hand.filter(function(x){return x.uid!==b.uid});
  var ch=mkChar(b);
  p.entered=(p.entered||0)+1;ch.gale=p.entered===1||!!p.nextGale;p.nextGale=false;
  if(G.curSrc&&!opts.fromHand){ch.byEffect=Math.max(1,G.curSrc.lv||1);ch.bySrc=G.curSrc}
  if(G.inCut)ch.byCut=G.turn;
  if(opts.sleep||(ch.fx||[]).some(function(a){return a.trig==="static"&&a.give.some(function(g){return g.kw==="entersSleep"})}))ch.state="sleep";
  if(opts.assault)ch.tmpAssault=true;
  p.scene.push(ch);
  if(opts.fromHand)partnerCall(p,b);
  log(nm(p.i)+" enter"+(p.i?"s":"")+" "+b.n+" (level "+b.lv+")"+(opts.sleep?" asleep":"")+".");
  if(ch.mr)await mrEnters(p,ch);
  await onEnter(p,ch);
  await kazuhaTrig(p,ch);
  if(p.scene.indexOf(ch)>-1)await allyTriggers(p,ch,"allyEnter");
  if(p.scene.indexOf(ch)>-1){var oq=G.p[1-p.i],os=oq.scene.slice();for(var oe=0;oe<os.length;oe++)if(oq.scene.indexOf(os[oe])>-1)await trigger(oq,os[oe],"oppEnter",{that:{c:ch,o:p}})}
  return ch;
}
/* MR rule: when an MR enters your Scene, MR cards already in your Scene or Partner area are removed */
async function mrEnters(p,ch){
  var old=p.scene.filter(function(x){return x!==ch&&x.mr});
  for(var i=0;i<old.length;i++){old[i].noMRMove=true;await removeChar(p,old[i],TT("MR rule: a new MR entered","luật MR: có MR mới vào sân"))}
  paMR(p).forEach(function(x){p.pa.splice(p.pa.indexOf(x),1);p.rem.push(x.base);log(x.n+TT(" is removed from the Partner area (MR rule: a new MR entered)."," bị loại khỏi khu Cộng sự (luật MR: có MR mới vào sân)."))});
}
async function onEnter(p,ch){
  if(!ch.custom&&ch.enter)abilityFx(p,ch,"enter");
  if(ch.custom)await trigger(p,ch,"enter",{});
  else if(ch.enter==="snipe")await snipe(p,ch);
  else if(ch.enter==="boost")await boost(p,ch);
  else if(ch.enter==="agasa")await agasa(p,ch);
  else if(ch.enter==="stungain")await stunGain(p,ch);
  else if(ch.enter==="reveal"){
    var ro=G.p[1-p.i];
    if(p.i===0&&!G.sim)await seeHand(ro);
    else log(nm(ro.i)+" reveal"+(ro.i?"s":"")+" "+(ro.i?"their":"your")+" hand: "+(ro.hand.length?ro.hand.map(function(x){return x.n}).join(", "):"no cards")+".");
  }
  else if(ch.enter==="megure")await megure(p,ch);
  else if(ch.enter==="search4"){
    var added=await lookAdd(p,4,function(){return true});
    if(added)await removeHandCard(p,ch.n+": remove 1 card from hand");
  }
}
async function megure(p,src){
  var ok=function(c){return c.t==="c"&&c.lv<=4};
  var cands=p.rem.filter(ok);
  if(!p.hand.length||(!cands.length&&!(isHuman(p.i)&&p.hand.some(ok))))return;
  var card=null;
  if(isHuman(p.i)){
    var v=await ask(src.n+": remove a card from hand?","If you do, enter a character of level 4 or less from your Remove area, asleep.",p.hand.map(function(c){return {l:c.n,v:c.uid}}).concat([{l:"Do not use",v:null}]));
    if(v===null)return;
    card=p.hand.find(function(c){return c.uid===v});
  }else{
    var lo=p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0];
    if(cardVal(best(cands))<=cardVal(lo)+0.5)return;
    card=lo;
  }
  p.hand=p.hand.filter(function(c){return c.uid!==card.uid});p.rem.push(card);
  log(nm(p.i)+" remove"+(p.i?"s":"")+" "+card.n+" from hand to use "+src.n+".");
  cands=p.rem.filter(function(c){return c.t==="c"&&c.lv<=4});
  if(!cands.length)return;
  var cv=await pick(p.i,"Enter which character from your Remove area?","Level 4 or less, entering asleep.",cands.map(function(c){return {l:c.n+" (Lv "+c.lv+")",v:c.uid}}).concat([{l:"Do not enter",v:null}]),best(cands).uid);
  if(cv===null)return;
  var b=cands.find(function(c){return c.uid===cv})||cands[0];
  p.rem=p.rem.filter(function(c){return c.uid!==b.uid});
  var e=await enterChar(p,b,{sleep:true});
  if(!e)p.rem.push(b);
}
async function kazuhaTrig(p,ch){
  var ks=p.scene.filter(function(k){return k.kazuha&&!k.trig&&(k===ch||ch.n==="Heiji Hattori")});
  for(var i=0;i<ks.length;i++){
  ks[i].trig=true;
  await starterHit(p,ks[i],{v:"sleep"},"Kazuha: sleep a character?","Once per turn, when she or Heiji Hattori enters your Scene. Up to 1 character, either side.",function(x){return x.state==="active"},"sleep");
  }
}
async function stunGain(p,src){
  if(!p.hand.length)return;
  var yes=await pick(p.i,src.n+": remove a card from hand?","If you do, stun up to 1 character and gain 1 evidence.",[{l:"Remove a card",v:true},{l:"Do not use",v:false}],true);
  if(!yes)return;
  await removeHandCard(p,src.n+": remove 1 card from hand");
  await starterHit(p,src,{v:"stun"},src.n+": stun which character?","Up to 1 character, either side. Stunned characters become sleeping instead of active in the Auto phase.",function(x){return x.state!=="stun"},"sleep");
  p.ev.push(takeTop(p));log(nm(p.i)+" gain"+(p.i?"s":"")+" 1 evidence.");
}
async function snipe(p,src){
  if(!p.hand.length)return;
  var cands=allChars(function(c,o){return apOf(c,o)<=8000&&!untargetable(c,o,p)});
  if(!cands.length)return;
  var card=null;
  if(isHuman(p.i)){
    var v=await ask(src.n+": remove a card from hand?","If you do, you may then remove one character with AP 8000 or less, from either side.",p.hand.map(function(c){return {l:c.n,v:c.uid}}).concat([{l:"Do not use",v:null}]));
    if(v===null)return;
    card=p.hand.find(function(c){return c.uid===v});
  }else{
    if(!cands.some(function(x){return x.o.i!==p.i}))return;
    card=p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0];
  }
  p.hand=p.hand.filter(function(c){return c.uid!==card.uid});p.rem.push(card);
  log(nm(p.i)+" remove"+(p.i?"s":"")+" "+card.n+" from hand to use "+src.n+".");
  await starterHit(p,src,{v:"remove"},"Remove which character?","AP 8000 or less, either side.",function(c,o){return apOf(c,o)<=8000},"harm");
}
async function boost(p,src){
  await starterHit(p,src,{v:"ap",n:1000},src.n+": +1000 AP to which character?","Up to 1 character, either side, until end of turn.",function(){return true},"boost");
}
async function agasa(p,src){
  var opts=p.hand.filter(function(c){return c.t==="c"&&c.lv<=4&&c.tr&&c.tr.indexOf("boys")>-1});
  var entered=false;
  if(opts.length){
    var v=await pick(p.i,"Dr. Agasa: enter a Detective Boys character?","You may enter one of level 4 or less from your hand, asleep.",opts.map(function(c){return {l:c.n+" (Lv "+c.lv+")",v:c.uid}}).concat([{l:"Do not enter",v:null}]),best(opts).uid);
    if(v!==null&&v!==undefined){
      var b=opts.find(function(c){return c.uid===v});
      if(b){var e=await enterChar(p,b,{sleep:true});entered=!!e}
    }
  }
  if(!entered)await boost(p,src);
}
async function lookAdd(p,n,filter){
  var k=Math.min(n,p.deck.length),looked=p.deck.splice(p.deck.length-k,k);
  var cands=looked.filter(filter),chosen=null;
  if(cands.length){
    var v=await pick(p.i,"Look at your top "+k+" cards","Add up to 1 of them to your hand. The rest go to the bottom of your deck.",cands.map(function(c){return {l:c.n+(c.t==="c"?" (Lv "+c.lv+")":" (event)"),v:c.uid}}).concat([{l:"Add nothing",v:null}]),best(cands).uid);
    if(v!==null&&v!==undefined)chosen=cands.find(function(c){return c.uid===v})||null;
  }
  p.deck=looked.filter(function(c){return c!==chosen}).concat(p.deck);
  if(chosen)p.hand.push(chosen);
  log(nm(p.i)+" look"+(p.i?"s":"")+" at the top "+k+" cards"+(chosen?" and add"+(p.i?"s ":" ")+chosen.n+" to hand.":" and add"+(p.i?"s":"")+" nothing."));
  if(!p.deck.length)refresh(p);
  return chosen;
}
async function lookEnter(p,n,filter){
  var k=Math.min(n,p.deck.length),looked=p.deck.splice(p.deck.length-k,k);
  var cands=looked.filter(filter),chosen=null;
  if(cands.length){
    var v=await pick(p.i,"Look at your top "+k+" cards","Enter up to 1 character of level 4 or less, asleep. The rest go to the bottom of your deck.",cands.map(function(c){return {l:c.n+" (Lv "+c.lv+")",v:c.uid}}).concat([{l:"Enter nothing",v:null}]),best(cands).uid);
    if(v!==null&&v!==undefined)chosen=cands.find(function(c){return c.uid===v})||null;
  }
  p.deck=looked.filter(function(c){return c!==chosen}).concat(p.deck);
  if(!p.deck.length&&!chosen)refresh(p);
  if(chosen){
    var e=null;
    if(p.scene.length<maxScene(p)||isHuman(p.i)||true)e=await enterChar(p,chosen,{sleep:true});
    if(!e)p.deck=[chosen].concat(p.deck);
    if(!p.deck.length)refresh(p);
  }
  return chosen;
}
async function resolveEvent(p,c){
  if(c.ev==="fx"){var abs=eventAbility(c),ec={isEvent:true};for(var n=0;n<abs.length;n++)await runAbility(p,c,abs[n],ec);return !!ec.claimed}
  else if(c.ev==="snipeEv"){
    await starterHit(p,c,{v:"remove"},c.n+": remove which character?","AP 8000 or less, either side.",function(x,o){return apOf(x,o)<=8000},"harm");
  }else if(c.ev==="search3enter"){
    await lookAdd(p,3,function(x){return x.t==="c"});
    var opts=p.hand.filter(function(x){return x.t==="c"&&x.lv<=cap(p)});
    if(opts.length){
      var v=await pick(p.i,c.n+": enter a character","Level "+cap(p)+" or less (your FILE count).",opts.map(function(x){return {l:x.n+" (Lv "+x.lv+")",v:x.uid}}).concat([{l:"Do not enter",v:null}]),best(opts).uid);
      if(v!==null&&v!==undefined){var b=opts.find(function(x){return x.uid===v});if(b)await enterChar(p,b,{})}
    }
  }
}
async function hirameki(o,c){
  if(!c.hira)return;
  if(G.p[1-o.i].scene.some(function(x){return has(x,"noFoeHira")})||G.noHira===o.i){log(TT(c.n+": Flash of insight cannot be activated now.",c.n+": không thể kích hoạt Tia linh cảm lúc này."));return}
  var yes=await pick(o.i,"Flash of insight: "+c.n,"This card was removed from your evidence by an Action. Activate it?",[{l:"Activate",v:true},{l:"Skip",v:false}],true);
  if(!yes)return;
  log(nm(o.i)+" activate"+(o.i?"s":"")+" the Flash of insight on "+c.n+".");
  if(c.hira==="fx"){
    var ctx={fromEvidence:true},hs=c.fx.filter(function(a){return a.trig==="hira"});
    for(var h=0;h<hs.length;h++)if(ready(hs[h],o,c))await runSteps(o,c,hs[h].steps,ctx);
    return ctx.claimed;
  }
  if(c.hira==="draw1")draw(o,1);
  else if(c.hira==="sleep1"){
    await starterHit(o,c,{v:"sleep"},"Flash: sleep which character?","Up to 1 character, either side.",function(x){return x.state==="active"},"sleep");
  }
}

/* ---------- custom decks: your deck from the Deck page ----------
   Card abilities are read by assets/card-effects.js. An ability the reader does not
   fully understand does nothing, and the card says so. */
function TT(en,vi){return LANG==="vi"?vi:en}
var CSSCOL={"青":"blue","緑":"green","白":"white","赤":"red","黄":"yellow","黒":"black"};
function colorsOf(c){return String(c.color||"").split("").filter(function(x){return CSSCOL[x]})}
function jn(s){return window.ConanFx?ConanFx.nfkc(s).trim():String(s||"")}
function cardNames(jp){return [jn(jp)].concat(jn(jp).split("&")).map(function(x){return x.trim()})}
function clean(s){return String(s||"").replace(/[<>]/g,"")}
function showName(c){var t=window.ConanTr&&ConanTr.name(c.title,LANG);return clean(t||c.title_romaji||c.title)}
function showText(c,missing){
  var parts=[c.feature,c.hirameki,c.cut_in].filter(Boolean).map(function(x){return window.ConanTr?ConanTr.text(x,LANG):x});
  var s=clean(parts.join(" ").replace(/\n/g," "));
  if(missing)s="⚠️ "+TT("Some text on this card is not automated and does nothing here. ","Một phần chữ trên lá này chưa được tự động hóa và không có tác dụng ở đây. ")+s;
  return s||TT("No card text.","Không có nội dung.");
}
function buildCard(raw,count){
  var fx=ConanFx.parse(raw),c={k:raw.card_num,id:raw.card_id,n:showName(raw),jnames:cardNames(raw.title),col:colorsOf(raw),
    jt:[raw.category1,raw.category_more].filter(Boolean).join(",").split(",").map(jn),
    tr:[],lv:+raw.cost||0,x:count,set:"remote",img:/^https:\/\//.test(raw.image_url||"")?clean(raw.image_url).replace(/"/g,""):"",
    fx:fx.abs,missing:fx.missing.length,custom:true,mr:!!fx.mr};
  c.trTxt=[raw.category1,raw.category_more].filter(Boolean).join(",").split(",").filter(Boolean).map(function(t){return clean((window.ConanTr&&ConanTr.name(t,LANG))||t)}).join(", ");
  if(raw.type==="イベント"){c.t="e";c.ev="fx"}else{c.ap=+raw.ap||0;c.lp=+raw.lp||0}
  c.txt=showText(raw,c.missing);
  fx.abs.forEach(function(a){
    if(a.trig==="disguise")c.disguise=1;
    if(a.trig==="cutin"){c.cut=a;c.cutin=a.ap||(a.alt&&a.alt.ap)||1}
    else if(a.trig==="hira")c.hira="fx";
    else if(a.trig==="decl"&&c.t!=="e")c.decl="fx";
    else if(a.trig==="static"&&a.self&&!a.conds.length&&!a.turn&&!a.per){
      if(a.give.every(function(g){return g.v==="kw"})){a.printed=true;a.give.forEach(function(g){if(g.kw==="md")c.md=g.n;else c[g.kw]=1})}
    }
  });
  return c;
}
/* the deck saved on the Deck page: {deck} or {error} */
/* The Deck page has two save slots: "conanDeck" (your deck) and "conanBotDeck" (a deck for the bot to play). */
function customDeck(bot){
  var data=window.CONAN_CARDS,saved=null;
  try{saved=JSON.parse(localStorage.getItem(bot?"conanBotDeck":"conanDeck"))}catch(e){}
  if(!data||!window.ConanFx||!saved||!saved.list)return {error:""};
  var by={};data.cards.forEach(function(c){by[c.card_num]=c});
  var p=by[saved.partner],k=by[saved.caze];
  var list=Object.keys(saved.list).filter(function(n){return by[n]&&(by[n].type==="キャラ"||by[n].type==="イベント")});
  var total=list.reduce(function(s,n){return s+(+saved.list[n]||0)},0);
  if(!p||p.type!=="パートナー"||!k||k.type!=="事件"||total!==40)return {error:TT("Your deck needs 1 Partner, 1 Case and exactly 40 Character or Event cards. It has "+total+" now.","Bộ bài cần 1 Cộng sự, 1 Vụ án và đúng 40 lá Nhân vật hoặc Sự kiện. Hiện có "+total+" lá.")};
  var cards=list.map(function(n){return buildCard(by[n],+saved.list[n])});
  var kfx=ConanFx.parse(k),cc=colorsOf(k);
  var img=function(c){return /^https:\/\//.test(c.image_url||"")?clean(c.image_url).replace(/"/g,""):""};
  var full=cards.reduce(function(s,c){return s+(c.missing?0:c.x)},0);
  return {full:full,deck:{key:bot?"botdeck":"custom",custom:true,name:bot?TT("Bot's deck","Bộ bài của bot"):TT("My deck","Bộ bài của tôi"),color:CSSCOL[cc[0]]||"blue",set:"remote",cardNo:img(k),partnerNo:img(p),
    blurb:bot?TT("The deck you built for the bot on the Deck page.","Bộ bài bạn xếp cho bot ở trang Bộ bài."):TT("The deck you saved on the Deck page.","Bộ bài bạn đã lưu ở trang Bộ bài."),
    partner:{n:showName(p),lp:+p.lp||1,col:colorsOf(p)},caseColors:cc,
    caseTags:[k.category1,k.category_more,k.title].filter(Boolean).join(",").split(",").map(jn),
    caze:{n:showName(k),j:jn(k.title),lv:[+k.case_first||7,+k.case_second||6],alt:kfx.abs.some(function(a){return a.trig==="destroy"})?1:0,txt:showText(k,kfx.missing.length)},
    fx:kfx.abs,cards:cards}};
}
var BOTDECK={error:""};
function loadCustom(){
  var r=customDeck();if(r.deck)DECKS.custom=r.deck;else delete DECKS.custom;
  BOTDECK=customDeck(true);if(BOTDECK.deck)DECKS.botdeck=BOTDECK.deck;else delete DECKS.botdeck;
  return r;
}
/* decks a player can pick for themselves (the bot's deck is only for the opponent), and the starter decks alone */
function playerKeys(){return Object.keys(DECKS).filter(function(k){return k!=="botdeck"})}
function starterKeys(){return Object.keys(DECKS).filter(function(k){return k!=="custom"&&k!=="botdeck"})}
function setOpp(v){OPP=v;try{localStorage.setItem("conanOpp",v)}catch(e){}}

/* ---------- reading the state ---------- */
var inStatic=false,inGrant=false;
function ownerOf(c){for(var i=0;G&&i<G.p.length;i++)if(G.p[i].scene.indexOf(c)>-1||G.p[i].pa.indexOf(c)>-1)return G.p[i];return null}
/* every ability a card has now: printed, granted, or given by Events set on it.
   Called very often (the look-ahead bot replays whole turns), so the common case returns quickly. */
function fxInfo(fx){
  if(fx._info)return fx._info;
  var self=[],gives=false,st=false;
  fx.forEach(function(a){
    if(a.trig==="static")st=true;
    if(a.trig==="static"&&a.self&&!a.conds.length)a.give.forEach(function(g){if(g.v==="grant")self.push(g.ab)});
    if(a.trig==="static"&&!a.self&&a.f&&a.give.some(function(g){return g.v==="grant"}))gives=true;
  });
  Object.defineProperty(fx,"_info",{value:{self:self,gives:gives,st:st},enumerable:false});
  return fx._info;
}
function grantGiver(s){return !!(s.fx&&s.fx.length&&fxInfo(s.fx).gives)}
var NO_FX=[];
function abilitiesOf(c){
  var fx=c.fx||NO_FX;
  if(!c.blank&&!c.granted&&!c.lasting&&!(c.under&&c.under.length)&&!c.lastUnder&&G&&G._gv===false&&(!fx.length||!(fx._info||fxInfo(fx)).self.length))return fx;
  var info=fx.length?fxInfo(fx):null;
  var under=c.under&&c.under.length?c.under:(c.lastUnder&&c.lastUnder.length&&c.state&&G&&!ownerOf(c)?c.lastUnder:null);
  if(G&&G._gv===undefined)G._gv=G.p.some(function(q){return ((q.def&&q.def.cards)||[]).some(grantGiver)});
  var givers=G&&G._gv&&c.state&&!inGrant&&(G.p[0].scene.some(grantGiver)||G.p[1].scene.some(grantGiver));
  if(!c.blank&&!(c.granted&&c.granted.length)&&!c.lasting&&!under&&!givers&&!(info&&info.self.length))return fx;
  var list=(c.blank?[]:fx).concat(c.granted||[],c.lasting?c.lasting.filter(function(x){return x.ab}).map(function(x){return x.ab}):[]);
  (under||[]).forEach(function(u){
    if(!u.up)return;
    (u.card.fx||[]).forEach(function(a){
      if(a.trig!=="whenSet")return;
      if(a.host){var ho=ownerOf(c)||G.p[0];if(!match(c,ho,Object.assign({},a.host,{side:"any"}),ho,c))return}
      a.give.forEach(function(g){
        if(g.v==="grant")list.push(g.ab);
        else{a.parts=a.parts||[];var i=a.give.indexOf(g);a.parts[i]=a.parts[i]||{trig:"static",self:true,conds:[],give:[g]};list.push(a.parts[i])}
      });
    });
  });
  if(info)info.self.forEach(function(ab){if(list.indexOf(ab)<0)list.push(ab)});
  if(givers){
    var own=ownerOf(c)||(G.leaving&&G.leaving.c===c?G.leaving.o:null);
    if(own){inGrant=true;try{own.scene.forEach(function(s){if(s===c||!grantGiver(s))return;s.fx.forEach(function(a){if(a.trig==="static"&&!a.self&&a.f&&a.give.some(function(g){return g.v==="grant"})&&ready(a,own,s)&&match(c,own,a.f,own,s))a.give.forEach(function(g){if(g.v==="grant"&&list.indexOf(g.ab)<0)list.push(g.ab)})})})}finally{inGrant=false}}
  }
  return list;
}
/* what continuous abilities in play currently give to character c */
function statics(c){
  var r={ap:0,lp:0,lv:0,kw:{},md:0,trait:[],name:[]};
  if(inStatic||!G)return r;
  var o=ownerOf(c);if(!o)return r;
  inStatic=true;
  try{
    /* plain loops: this runs for every AP, LP and keyword check, and most cards have no continuous ability */
    for(var pi=0;pi<G.p.length;pi++){var p=G.p[pi],srcs=p.pa.length?p.scene.concat(paMR(p)):p.scene;for(var si=0;si<srcs.length;si++){
      var abs=abilitiesOf(srcs[si]);
      if(abs.length&&(abs!==srcs[si].fx||fxInfo(abs).st))give(p,srcs[si],abs);
    }}
  }finally{inStatic=false}
  return r;
  function give(p,src,abs){
      var inPA=p.scene.indexOf(src)<0;
      abs.forEach(function(a){
        if(inPA&&(!a.inPA||a.self))return;
        if(a.trig!=="static"||a.printed||a.hand||(!a.self&&!a.f))return;
        if(a.self?src!==c:!match(c,o,a.f,p,src))return;
        if(!ready(a,p,src))return;
        var times=1;
        if(a.per==="set")times=(src.under||[]).length;
        else if(a.per==="stack")times=(src.stack||[]).length;
        else if(a.per&&a.per.pa)times=p.pa.filter(function(x){return match(x,p,Object.assign({},a.per.pa,{side:"any"}),p,src)}).length;
        else if(a.per&&a.per.ev!==undefined)times=p.ev.filter(function(x){return !!x.up===a.per.ev}).length;
        else if(a.per)times=countChars(a.per,p,src);
        a.give.forEach(function(g){
          if(g.v==="kw"){if(g.kw==="md")r.md=g.n;else r.kw[g.kw]=1}
          else if(g.v==="trait")r.trait.push(g.n);
          else if(g.v==="name"&&g.where!=="off")r.name.push(g.n);
          else if(g.v==="ap"||g.v==="lp"||g.v==="lv")r[g.v]+=g.n*times;
        });
      });
  }
}
/* hasIn: the same check with continuous effects already worked out (statics is the slow part) */
function hasIn(c,st,k){return !!((!c.blank&&!(c.lostKw&&c.lostKw[k])&&c[k])||(c.tmpKw&&c.tmpKw[k])||(c.lasting&&lastingKw(c)[k])||st.kw[k]||(k==="assault"&&c.tmpAssault))}
function has(c,k){return hasIn(c,statics(c),k)}
function mdOf(c){return statics(c).md||(c.tmpKw&&c.tmpKw.md)||c.md||0}
function lvOf(c){return c.lv+(c.lvm||0)+(c.state?statics(c).lv:0)}
function hasTrig(c,t){return abilitiesOf(c).some(function(a){return a.trig===t})}
/* o = owner of the target, p = player whose ability is looking, src = that ability's card */
function match(c,o,f,p,src){
  if(f.side==="own"&&o!==p)return false;
  if(f.side==="opp"&&o===p)return false;
  if(f.other&&c===src)return false;
  if(f.kind==="c"&&c.t==="e")return false;
  if(f.kind==="e"&&c.t!=="e")return false;
  var scene=!!c.state,lv=scene?lvOf(c):c.lv;
  if(f.lvMin!==undefined&&!(lv>=f.lvMin))return false;
  if(f.lvMax!==undefined&&!(lv<=f.lvMax))return false;
  if(f.lvFile&&!(lv<=cap(p)))return false;
  var ap=scene?apOf(c,o):c.ap,lp=scene?lpOf(c):c.lp;
  if(f.apSelf&&!(ap<=apOf(src,p)))return false;
  if(f.apMin!==undefined&&!(ap>=f.apMin))return false;
  if(f.apMax!==undefined&&!(ap<=f.apMax))return false;
  if(f.lpMin!==undefined&&!(lp>=f.lpMin))return false;
  if(f.lpMax!==undefined&&!(lp<=f.lpMax))return false;
  if(f.state&&f.state.indexOf(c.state)<0)return false;
  var under=c.under||[];
  if(f.noFaceDown&&under.some(function(u){return !u.up}))return false;
  if(f.hasFaceDown&&!under.some(function(u){return !u.up}))return false;
  if(f.hasSet&&!under.length)return false;
  if(f.has==="cut"&&!c.cutin)return false;
  if(f.has==="hira"&&!c.hira)return false;
  if(f.has==="leave"&&!hasTrig(c,"leave"))return false;
  if(f.has==="disguise"&&!c.disguise)return false;
  if(f.hasKw==="md"&&!(c.state?mdOf(c):c.md))return false;
  if((f.hasKw==="assault"||f.hasKw==="swift")&&!(c.state?has(c,f.hasKw):c[f.hasKw]))return false;
  if(f.has==="gale"&&!(c.fx||[]).some(function(a){return a.conds&&a.conds.some(function(k){return k.c==="gale"})}))return false;
  if(f.vanilla&&!(c.custom&&(c.fx||[]).every(function(a){return a.trig==="cutin"||a.trig==="hira"})&&!c.missing))return false;
  if(f.notOnly&&!(c.col||[]).some(function(x){return x!==f.notOnly}))return false;
  if(f.lvIn&&f.lvIn.indexOf(lv)<0)return false;
  if(f.inContact&&!(G.cc&&G.cc.pair.some(function(x){return x.c===c})))return false;
  var st=scene?statics(c):null,names=namesOf(c,scene).concat(st?st.name:[]);
  if(f.notName&&names.indexOf(f.notName)>-1)return false;
  if(f.alts){
    var traits=(c.jt||[]).concat(st?st.trait:[],c.tmpTrait||[],o&&o.allTrait&&c.t!=="e"?[o.allTrait]:[]);
    return f.alts.some(function(a){
      return (!a.color||(c.col||[]).indexOf(a.color)>-1)&&(!a.trait||traits.indexOf(a.trait)>-1)&&(!a.name||names.indexOf(a.name)>-1)&&(a.lvMax===undefined||lv<=a.lvMax)&&(a.lvMin===undefined||lv>=a.lvMin);
    });
  }
  return true;
}
function countChars(f,p,src){return allChars(function(c,o){return match(c,o,f,p,src)}).length}
function holds(k,p,src,ctx){
  var n,opp=G.p[1-p.i];
  if(k.c==="solution")return p.phase==="solution";
  if(k.c==="casePhase")return p.phase==="case";
  if(k.c==="file")return k.op==="以上"?cap(p)>=k.n:cap(p)<=k.n;
  if(k.c==="partner")return (p.def.fx||[]).some(function(a){return a.trig==="static"&&(a.give||[]).some(function(g){return g.kw==="partnerAll"})})||(p.def.partner.col||[]).some(function(x){return k.colors.indexOf(x)>-1});
  if(k.c==="caseColor")return k.colors.split("").every(function(x){return (p.def.caseColors||[]).indexOf(x)>-1});
  if(k.c==="caseColorAny")return k.colors.split("").some(function(x){return (p.def.caseColors||[]).indexOf(x)>-1});
  if(k.c==="caseOnly"){var cc=p.def.caseColors||[];return cc.length>0&&cc.every(function(x){return k.colors.indexOf(x)>-1})}
  if(k.c==="count"){
    if(k.bond&&src&&src.state&&has(src,"bondFree"))return true;
    if(!k.distinct)return countChars(k.f,p,src)>=k.min;
    var seen={};allChars(function(c,o){return match(c,o,k.f,p,src)}).forEach(function(x){seen[x.c.n]=1});return Object.keys(seen).length>=k.min;
  }
  if(k.c==="any")return k.list.some(function(x){return holds(x,p,src,ctx)});
  if(k.c==="all")return k.list.every(function(x){return holds(x,p,src,ctx)});
  if(k.c==="evLE")return p.ev.length<=opp.ev.length;
  if(k.c==="bothScene")return p.scene.length+opp.scene.length>=k.n;
  if(k.c==="byContact")return !!(ctx&&ctx.byContact);
  if(k.c==="byEffect")return !!src.byEffect&&src.byEffect>=k.lv;
  if(k.c==="entered")return !!(ctx&&ctx.that&&match(ctx.that.c,ctx.that.o,k.f,p,src));
  /* "[N or more]": cards stacked under it, or for one card the number its Investigation found */
  if(k.c==="under")return (src.fx||[]).some(function(a){return (a.steps||[]).some(function(s){return s.id==="traitInv"})})?src.foundTurn===G.turn&&(src.foundN||0)>=k.n:(src.stack||[]).length>=k.n;
  if(k.c==="selfStack")return (src.stack||[]).length>0;
  if(k.c==="not")return !holds(k.x,p,src,ctx);
  if(k.c==="paCount")return p.pa.filter(function(x){return match(x,p,Object.assign({},k.f,{side:"any"}),p,src)}).length>=k.min;
  if(k.c==="selfAp")return apOf(src,p)>=k.n;
  if(k.c==="selfSet")return (src.under||[]).length>0;
  if(k.c==="oppEv")return opp.ev.length>=k.n;
  if(k.c==="oppHand")return opp.hand.length>=k.n;
  if(k.c==="trace")return !!opp.refreshed===k.found;
  if(k.c==="found")return ((ctx&&ctx.found)||[]).some(function(c){return k.op==="以上"?c.lv>=k.n:c.lv<=k.n});
  if(k.c==="caseOther")return (p.def.caseColors||[]).some(function(x){return x!==k.color})===k.has;
  if(k.c==="caseTrait")return (p.def.caseTags||[]).indexOf(k.t)>-1;
  if(k.c==="hand"||k.c==="ev"){n=(k.c==="hand"?p.hand:p.ev).length;return k.op==="以上"?n>=k.n:n<=k.n}
  if(k.c==="evBoth")return G.p[0].ev.length+G.p[1].ev.length>=k.n;
  if(k.c==="remCount")return p.rem.filter(function(c){return match(c,p,Object.assign({},k.f,{zone:"rem"}),p,src)}).length>=k.min;
  if(k.c==="selfState")return k.s.indexOf(src.state)>-1;
  if(k.c==="oppHandMore")return G.p[1-p.i].hand.length>=p.hand.length;
  if(k.c==="alone")return p.scene.every(function(c){return c===src});
  if(k.c==="gale")return !!src.gale;
  if(k.c==="hit"){var hl=(k.cost?G.costHits:G.hits)||[];return hl.filter(function(h){return (k.verb==="remove"?h.verb==="remove":k.verb==="toHand"?h.verb==="toHand":h.verb===k.verb)&&match(h.c,p,Object.assign({},k.f,{side:"any"}),p,src)}).length>=k.min}
  if(k.c==="allOwn")return p.scene.length>0&&p.scene.every(function(c){return match(c,p,k.f,p,src)});
  if(k.c==="gap")return !!(ctx&&ctx.target&&apOf(ctx.target.c,ctx.target.o)<=apOf(src,p)-k.n);
  if(k.c==="byOwnFx")return !!(ctx&&ctx.byOwnFx);
  if(k.c==="byMyFx")return !!(ctx&&ctx.byMyFx);
  if(k.c==="script")return !!(SCOND[k.id]&&SCOND[k.id](p,src,ctx));
  if(k.c==="guardBy")return !!(ctx&&ctx.guard&&match(ctx.guard.c,ctx.guard.o,k.f,p,src));
  if(k.c==="swapIn")return !!(ctx&&ctx.swapIn&&match(ctx.swapIn,p,F2(k.f,{side:"any"}),p,src));
  if(k.c==="setCard")return !!(ctx&&ctx.setCard&&match(ctx.setCard,p,F2(k.f,{side:"any"}),p,src));
  if(k.c==="thatByEffect")return !!(ctx&&ctx.that&&ctx.that.c.byEffect);
  if(k.c==="thatIs")return !!(ctx&&ctx.that&&match(ctx.that.c,ctx.that.o,k.f,p,src));
  if(k.c==="oppRefreshed")return !!G.p[1-p.i].refreshed===k.v;
  if(k.c==="foeIn"){var fi=theirsIn(ctx||{},p);return !!fi&&match(fi.c,fi.o,F2(k.f,{side:"any",zone:"scene",kind:"c"}),p,src)}
  if(k.c==="evBothMax")return G.p[0].ev.length+G.p[1].ev.length<=k.n;
  if(k.c==="koThisTurn")return src.koTurn===G.turn;
  if(k.c==="actedTurn")return src.actedTurn===G.turn;
  if(k.c==="ownDownSet")return p.scene.reduce(function(t,x){return t+(x.under||[]).filter(function(u){return !u.up}).length},0)>=k.n;
  if(k.c==="caseName")return (p.def.caze&&p.def.caze.j)===k.n;
  if(k.c==="byCutTurn")return src.byCut===G.turn;
  if(k.c==="allyGap")return !!(ctx&&ctx.target&&ctx.actor&&apOf(ctx.target.c,ctx.target.o)<=apOf(ctx.actor,p)-k.n);
  if(k.c==="foeHigher"){var fh=theirsIn(ctx||{},p);return !!fh&&apOf(fh.c,fh.o)>apOf(src,p)}
  if(k.c==="oppFileTopChar"){var tf=G.p[1-p.i].file;return tf.length>0&&tf[tf.length-1].t==="c"}
  if(k.c==="paMR2")return paMR(p).some(function(x){return (x.col||[]).length>=2});
  if(k.c==="galeFired")return p.galeFiredTurn===G.turn;
  if(k.c==="noEnterTurn")return !p.entered;
  if(k.c==="shownIs")return !!(ctx&&ctx.shown&&ctx.shown.some(function(x){return match(x,p,k.f,p,src)}));
  if(k.c==="thatAny")return !!(ctx&&ctx.that&&k.list.some(function(f){return match(ctx.that.c,ctx.that.o,f,p,src)}));
  if(k.c==="cutCardIs")return !!(ctx&&ctx.card&&match(ctx.card,p,k.f,p,src));
  if(k.c==="byEventColor")return !!(src.bySrc&&src.bySrc.t==="e"&&(src.bySrc.col||[]).indexOf(k.color)>-1);
  if(k.c==="usedByFx")return !!src.viaEffect;
  if(k.c==="goneIs")return !!(ctx&&ctx.gone&&match(ctx.gone,G.p[1-p.i],k.f,p,src));
  if(k.c==="notMRChosen")return src.mrChosen!==G.turn;
  if(k.c==="fewer")return p.scene.length<G.p[1-p.i].scene.length;
  if(k.c==="evGap")return G.p[1-p.i].ev.length-p.ev.length>=k.n;
  if(k.c==="selfOnScene")return p.scene.indexOf(src)>-1;
  if(k.c==="underF")return (src.under||[]).filter(function(u){return match(u.card,p,F2(k.f,{side:"any",zone:"hand"}),p,src)}).length>=k.min;
  if(k.c==="thatState")return !!(ctx&&ctx.that&&k.s.indexOf(ctx.that.c.state)>-1);
  if(k.c==="koBy")return !!(ctx&&ctx.koBy&&match(ctx.koBy.c,ctx.koBy.o,k.f,p,src));
  if(k.c==="usedIs")return !!(ctx&&ctx.used&&match(ctx.used,p,k.f,p,src));
  return false;
}
function ready(a,p,src,ctx){
  if(a.turnOnce&&src.onceTurn&&src.onceTurn[a.turnOnce]===G.turn)return false;
  if(a.turn==="own"&&G.cur!==p.i)return false;
  if(a.turn==="opp"&&G.cur===p.i)return false;
  return a.conds.every(function(k){return holds(k,p,src,ctx)});
}
/* take a character off the Scene; cards set on it go to the Remove area */
function leaveScene(o,c){
  var i=o.scene.indexOf(c);if(i<0)return false;
  o.scene.splice(i,1);
  (c.under||[]).forEach(function(u){if(u.card.t==="e"&&(u.card.fx||[]).some(function(a){return a.trig==="setGone"}))(G.setGone=G.setGone||[]).push({o:o,card:u.card})});
  /* MR rule: leaving the Scene during the opponent's turn sends it on to the Partner area (see settleMR) */
  if(c.mr&&!c.noMRMove&&G&&G.cur!==o.i)(G.mrOut=G.mrOut||[]).push({o:o,card:c.base,n:c.n});
  var und=c.under||[];c.under=[];if(und.length)c.lastUnder=und;und.forEach(function(u){setToRem(o,c,u)});
  if(c.stack&&c.stack.length){o.rem=o.rem.concat(c.stack);c.stack=[]}
  return true;
}
/* MR rule: the card first lands where it was sent, then moves to its owner's Partner area */
function settleMR(){
  if(!G||!G.mrOut||!G.mrOut.length)return;
  var list=G.mrOut;G.mrOut=[];
  list.forEach(function(x){
    var o=x.o,found=false;
    G.p.forEach(function(q){
      ["rem","deck","hand","ev","file"].forEach(function(z){var i=q[z].indexOf(x.card);if(i>-1&&!found){q[z].splice(i,1);found=true}});
      q.scene.forEach(function(s){(s.under||[]).forEach(function(u,i){if(u.card===x.card&&!found){s.under.splice(i,1);found=true}});var si=(s.stack||[]).indexOf(x.card);if(si>-1&&!found){s.stack.splice(si,1);found=true}});
    });
    if(!found)return;
    delete x.card.up;
    var ch=mkChar(x.card);ch.fresh=false;ch.mrPA=true;
    o.pa.push(ch);
    log(x.n+TT(" is an MR card: it moves to the Partner area."," là lá MR: chuyển vào khu Cộng sự."));
  });
}
/* "when you gain evidence": once per gain, not again while it is resolving */
async function evGained(p){
  if(G.inEvGain)return;G.inEvGain=true;
  try{var s=p.scene.slice();for(var i=0;i<s.length;i++)if(p.scene.indexOf(s[i])>-1)await trigger(p,s[i],"evGain",{});await paWatch(p,"evGain",{})}
  finally{G.inEvGain=false}
}
/* MR cards waiting in the Partner area */
function paMR(p){return p.pa.filter(function(x){return x.mrPA})}
/* abilities of MR cards in the Partner area that also work there */
async function paWatch(p,when,ctx,actor){
  var list=paMR(p);
  for(var i=0;i<list.length;i++){
    var s=list[i],abs=abilitiesOf(s).filter(function(a){return a.inPA&&a.trig===when});
    for(var j=0;j<abs.length;j++){
      if(p.pa.indexOf(s)<0)break;
      if(actor&&abs[j].who&&!match(actor,p,abs[j].who,p,s))continue;
      await runAbility(p,s,abs[j],Object.assign({},ctx));
    }
  }
}
/* "when this event, set on a character, is put into the Remove area" */
async function flushSetGone(){
  while(G&&G.setGone&&G.setGone.length){
    var x=G.setGone.shift();
    if(x.o.rem.indexOf(x.card)<0)continue;
    var abs=(x.card.fx||[]).filter(function(a){return a.trig==="setGone"});
    for(var i=0;i<abs.length;i++)await runAbility(x.o,x.card,abs[i],{});
  }
}
function takeSet(o,c,entry){
  if(entry.card.t==="e"&&(entry.card.fx||[]).some(function(a){return a.trig==="setGone"}))(G.setGone=G.setGone||[]).push({o:o,card:entry.card});c.under.splice(c.under.indexOf(entry),1);setToRem(o,c,entry)}
function putSet(c,card,up){c.under=c.under||[];c.under.push({card:card,up:!!up});if(G)(G.setQ=G.setQ||[]).push({c:c,card:card})}
/* Rule Manual p.23: a card stacked under a character (重ねる) is not "set" on it. Set cards are in c.under, stacked cards in c.stack;
   stacked cards have no information except how many there are, and go to the Remove area when the character leaves. */
function putStack(c,card){delete card.up;(c.stack=c.stack||[]).push(card)}
/* a card set on a character leaves the Scene for the Remove area (or, for some Events, moves to another character instead) */
function setToRem(o,c,u){
  if(G)(G.setLeftQ=G.setLeftQ||[]).push({o:o,up:!!u.up,card:u.card});
  if(u.up&&u.card.t==="e"&&G&&G.cur!==o.i){
    var rs=(u.card.fx||[]).find(function(a){return a.trig==="reSet"});
    if(rs&&!(u.card.reSetTurn===G.turn)){
      var host=o.scene.find(function(x){return x!==c&&match(x,o,rs.who,o,u.card)});
      if(host){u.card.reSetTurn=G.turn;host.under=host.under||[];host.under.push({card:u.card,up:true});log(u.card.n+TT(" moves to "+host.n+" instead."," chuyển sang "+host.n+" thay thế."));return}
    }
  }
  delete u.card.up;o.rem.push(u.card);
}

/* ---------- running effects ---------- */
/* each card an ability (or its cost) removed, sent to hand, entered... so "if this removed a [trait] character" can be checked */
function hit(c,verb){if(!G||!c)return;(G.payingCost?(G.costHits=G.costHits||[]):(G.hits=G.hits||[])).push({c:c,verb:verb})}
function usedCount(src,a){return (src.used||[]).filter(function(x){return x===a}).length}
function markUsed(src,a){(src.used=src.used||[]).push(a)}
async function runAbility(p,src,a,ctx){
  if(!ready(a,p,src,ctx))return;
  if(a.conds.some(function(k){return k.c==="gale"})){src.galeTurn=G.turn;p.galeFiredTurn=G.turn}
  if(a.once&&usedCount(src,a)>=a.once)return;
  if((G.depth||0)>10)return;
  G.depth=(G.depth||0)+1;
  var prevSrc=G.curSrc,prevOwner=G.curOwner,prevHits=G.hits,prevCost=G.costHits;G.curSrc=src;G.curOwner=p.i;G.hits=[];
  if((a.steps||[]).length)abilityFx(p,src,a.trig);
  try{
    var did=await runSteps(p,src,a.steps||[],ctx||{});
    if(did&&a.once)markUsed(src,a);
  }finally{G.depth--;G.curSrc=prevSrc;G.curOwner=prevOwner;G.hits=prevHits;G.costHits=prevCost}
}
async function trigger(p,src,when,ctx){
  var list=abilitiesOf(src).filter(function(a){return a.trig===when||(when==="disguised"&&a.alsoDisguise)||(a.also&&a.also.indexOf(when)>-1)});
  for(var i=0;i<list.length;i++)await runAbility(p,src,list[i],Object.assign({},ctx));
}
async function allyCutin(p,mine,pair){
  var list=p.scene.concat(paMR(p));
  for(var i=0;i<list.length;i++){
    var s=list[i],abs=abilitiesOf(s).filter(function(a){return a.trig==="allyCutin"&&(p.scene.indexOf(s)>-1||a.inPA)});
    for(var j=0;j<abs.length;j++)if(match(mine,p,abs[j].who,p,s))await runAbility(p,s,abs[j],{contact:pair,that:{c:mine,o:p}});
  }
}
/* abilities that watch your other characters */
/* Rule Manual p.21: abilities that trigger at the same moment all go off, and their owner chooses the order.
   A human with two or more is asked which resolves next; the bots keep Scene order. */
async function inOrder(p,items){
  if(items.length<2||!G||G.sim||!isHuman(p.i))return items;
  var left=items.slice(),out=[];
  while(left.length>1){
    var v=await pick(p.i,TT("Order of abilities","Thứ tự năng lực"),TT("These abilities trigger at the same time. Which one resolves next?","Các năng lực này cùng kích hoạt. Năng lực nào được giải quyết trước?"),
      left.map(function(x,i){return {l:x.s.n+": "+(stepsDesc(x.a.steps)||TT("ability","năng lực")),v:i}}),0);
    out.push(left.splice(v,1)[0]||left.shift());
  }
  return out.concat(left);
}
function usable(p,s,a,ctx){return ready(a,p,s,ctx)&&!(a.once&&usedCount(s,a)>=a.once)}
/* run the abilities of several cards that trigger together on `when` */
async function fireAll(p,srcs,when,ctx){
  var items=[];
  srcs.forEach(function(s){if(p.scene.indexOf(s)<0)return;abilitiesOf(s).forEach(function(a){if((a.trig===when||(a.also&&a.also.indexOf(when)>-1))&&usable(p,s,a,Object.assign({},ctx)))items.push({s:s,a:a})})});
  items=await inOrder(p,items);
  for(var i=0;i<items.length;i++)if(p.scene.indexOf(items[i].s)>-1)await runAbility(p,items[i].s,items[i].a,Object.assign({},ctx));
}
async function allyTriggers(p,actor,when,extra,ctx0){
  var base=Object.assign({that:{c:actor,o:p},actor:actor},ctx0||{});
  await paWatch(p,when,base,actor);
  var list=p.scene.slice(),items=[];
  if(extra&&list.indexOf(extra)<0)list.push(extra);
  for(var i=0;i<list.length;i++){
    var s=list[i],abs=abilitiesOf(s).filter(function(a){return a.trig===when});
    for(var j=0;j<abs.length;j++){
      if(p.scene.indexOf(s)<0&&!(s===extra&&abs[j].withSelf))continue;
      if(s===actor&&!abs[j].withSelf)continue;
      if((match(actor,p,abs[j].who,p,s)||(s===actor&&abs[j].withSelf))&&usable(p,s,abs[j],Object.assign({},base)))items.push({s:s,a:abs[j]});
    }
  }
  items=await inOrder(p,items);
  for(i=0;i<items.length;i++){
    var it=items[i];
    if(p.scene.indexOf(it.s)<0&&!(it.s===extra&&it.a.withSelf))continue;
    await runAbility(p,it.s,it.a,Object.assign({},base));
  }
}
async function runSteps(p,src,list,ctx){
  ctx=ctx||{};
  var last=false,any=false,prevRan=true;
  for(var i=0;i<list.length;i++){
    var op=list[i];
    if(op.chain&&!prevRan)continue;
    if(op.ifDid&&!last){prevRan=false;continue}
    if(op.ifNot&&last){prevRan=false;continue}
    if(op.cond&&!holds(op.cond,p,src,ctx)){last=false;prevRan=false;continue}
    prevRan=true;
    ctx.nextIfDid=!!(list[i+1]&&list[i+1].ifDid);
    last=await runOp(p,src,op,ctx);
    settleMR();
    if(G.setGone&&G.setGone.length)await flushSetGone();
    await flushQueues();
    any=any||last;
  }
  return any;
}
async function yesNo(p,src,question,pref){
  return await pick(p.i,src.n,question,[{l:TT("Yes","Có"),v:true},{l:TT("No","Không"),v:false}],pref);
}
function harmful(list){return list.some(function(v){return ["remove","bottom","bounce","stun","sleep","base","blank","toEvUp"].indexOf(v.v)>-1||((v.v==="ap"||v.v==="lp"||v.v==="lv")&&v.n<0)})}
var VERBS={takeMyDown:["move a face-down card to it","chuyển 1 lá úp sang nó"],blank:["cancel its original abilities","vô hiệu năng lực gốc"],toEvUp:["make it face-up evidence for its owner","biến thành chứng cứ ngửa của chủ nó"],base:["set its original AP/LP","đặt AP/LP gốc"],topOrBottom:["put on top or bottom of the deck","đặt lên đầu hoặc đáy bộ bài"],top:["put on top of the deck","đặt lên đầu bộ bài"],toPA:["move to the Partner area","chuyển vào khu Cộng sự"],toSet:["set under this character","gắn vào nhân vật này"],setTop:["set a card on it","gắn 1 lá vào nó"],grant:["give an ability","trao năng lực"],trait:["give a trait","trao đặc điểm"],name:["give a name","trao tên"],battle:["AP","AP"],remove:["remove","loại bỏ"],sleep:["put to sleep","cho ngủ"],stun:["stun","làm choáng"],activate:["make active","cho hoạt động"],bottom:["put on the bottom of the deck","đặt xuống đáy bộ bài"],bounce:["return to hand","đưa về tay"],toHand:["add to hand","đưa lên tay"],enter:["enter into Scene","cho vào Hiện trường"],kw:["give an ability","trao năng lực"]};
var KWN={md:["Misdirect","Đánh lạc hướng"],noDeduce:["cannot deduce","không thể suy luận"],sleepGuard:["can guard while asleep","đỡ đòn được khi ngủ"],mustGuard:["must guard","bắt buộc đỡ đòn"],noWake:["does not wake up","không tỉnh lại"],noContactKO:["not removed by Contact","không bị loại bởi Tiếp xúc"],swift:["Swift","Nhanh nhẹn"],assault:["Assault","Đột kích"],assaultChar:["Assault (characters)","Đột kích (nhân vật)"],assaultCase:["Assault (case)","Đột kích (vụ án)"],bullet:["Bullet","Đạn"],hitActive:["can attack active characters","đánh được nhân vật đang hoạt động"]};
function verbLabel(v){
  if(v.v==="ap"||v.v==="lp"||v.v==="lv")return (v.v==="lv"?TT("level","cấp"):v.v.toUpperCase())+" "+(v.n>0?"+":"")+v.n;
  if(v.v==="kw")return KWN[v.kw]?TT(KWN[v.kw][0],KWN[v.kw][1]):TT("an ability","một năng lực");
  if(v.v==="choose")return v.a.map(verbLabel).join(", ")+TT(" or "," hoặc ")+v.b.map(verbLabel).join(", ");
  if(v.v==="toSet")return v.stack?TT("stack under this character","xếp xuống dưới nhân vật này"):TT("set on this character","gắn vào nhân vật này");
  return TT(VERBS[v.v][0],VERBS[v.v][1]);
}
async function applyVerbs(p,src,t,list){
  for(var i=0;i<list.length;i++){
    var v=list[i],c=t.c,o=t.o;
    if(o.scene.indexOf(c)<0)return;
    if(v.v==="choose"){
      var yes=await pick(p.i,src.n,TT("Choose one for ","Chọn một cho ")+c.n,[{l:v.a.map(verbLabel).join(", "),v:true},{l:v.b.map(verbLabel).join(", "),v:false}],true);
      await applyVerbs(p,src,t,yes?v.a:v.b);
    }
    else if(v.v==="remove"){if(o!==p&&((src.t==="e"&&has(c,"noEventRemove"))||has(c,"noFxRemove"))){log(c.n+TT(" cannot be removed by this."," không thể bị loại bởi hiệu ứng này."));continue}c.apGone=apOf(c,o);hit(c,"remove");await removeChar(o,c,src.n)}
    else if(["topOrBottom","top","bottom","bounce","toEvUp"].indexOf(v.v)>-1&&await keepOnScene(o,c,"fx"))continue;
    else if(v.v==="takeMyDown"){var md0=(src.under||[]).filter(function(u){return !u.up});if(!md0.length||c===src)continue;var mv=md0[md0.length-1];src.under.splice(src.under.indexOf(mv),1);putSet(c,mv.card,false);log(TT("A face-down card moves from "+src.n+" to "+c.n+".","1 lá úp chuyển từ "+src.n+" sang "+c.n+"."))}
    else if(v.v==="blank"){c.blank=true;log(c.n+TT(" loses its original abilities this turn."," mất năng lực gốc trong lượt này."))}
    else if(v.v==="toEvUp"){hit(c,"remove");leaveScene(o,c);c.base.up=true;o.ev.push(c.base);log(c.n+TT(" becomes face-up evidence for its owner."," thành chứng cứ ngửa của chủ nó."));settleMR();await evGained(o)}
    else if(v.v==="topOrBottom"){var under2=await pick(p.i,src.n,c.n+TT(": top or bottom of the deck?",": đặt lên đầu hay xuống đáy bộ bài?"),[{l:TT("Bottom","Xuống đáy"),v:true},{l:TT("Top","Lên đầu"),v:false}],true);leaveScene(o,c);if(under2)o.deck.unshift(c.base);else o.deck.push(c.base);log(c.n+TT(" leaves the Scene for the deck."," rời Hiện trường về bộ bài."))}
    else if(v.v==="top"){leaveScene(o,c);o.deck.push(c.base);log(c.n+TT(" is put on top of the deck."," bị đặt lên đầu bộ bài."))}
    else if(v.v==="setTop"){if(o.deck.length){putSet(c,takeTop(o),false);log(TT("A card is set on "+c.n+".","1 lá được gắn vào "+c.n+"."))}}
    else if(v.lasting&&(v.v==="grant"||v.v==="kw")){lasting(c,1,v.v==="grant"?{ab:v.ab}:{kw:v.kw});log(c.n+TT(" gains an ability until the end of the opponent's turn."," nhận năng lực đến hết lượt đối thủ."))}
    else if(v.v==="grant"){(c.granted=c.granted||[]).push(v.ab);log(c.n+TT(" gains an ability this turn."," nhận một năng lực trong lượt này."))}
    else if(v.v==="trait"){(c.tmpTrait=c.tmpTrait||[]).push(v.n)}
    else if((v.v==="sleep"||v.v==="stun")&&o!==p&&has(c,"noFxSleep")){log(c.n+TT(" is protected."," được bảo vệ."));continue}
    else if(v.v==="sleep"){if(c.state==="active"){c.state="sleep";slept(c);hit(c,"sleep");log(c.n+TT(" falls asleep."," đi ngủ."))}}
    else if(v.v==="stun"){c.state="stun";log(c.n+TT(" is stunned."," bị choáng."))}
    else if(v.v==="activate"){activate(c);log(c.n+(c.state==="active"?TT(" is active."," hoạt động."):TT(" is now sleeping."," chuyển sang ngủ.")))}
    else if(v.v==="bottom"||v.v==="bounce"){
      hit(c,v.v);leaveScene(o,c);
      if(v.v==="bottom"){o.deck.unshift(c.base);log(c.n+TT(" is put on the bottom of the deck."," bị đặt xuống đáy bộ bài."))}
      else{o.hand.push(c.base);log(c.n+TT(" returns to hand."," trở về tay."))}
    }
    else if(v.v==="base"){setBase(c,v.k,v.n);log(c.n+TT(": original "+v.k.toUpperCase()+" becomes "+v.n+" this turn.",": "+v.k.toUpperCase()+" gốc thành "+v.n+" trong lượt này."))}
    else if(v.v==="ap"){c.mod=(c.mod||0)+v.n;log(c.n+" AP "+(v.n>0?"+":"")+v.n+".")}
    else if(v.v==="battle"){c.battle=(c.battle||0)+v.n;log(c.n+" AP +"+v.n+".")}
    else if(v.v==="lp"){c.lpm=(c.lpm||0)+v.n;log(c.n+" LP "+(v.n>0?"+":"")+v.n+".")}
    else if(v.v==="lv"){c.lvm=(c.lvm||0)+v.n;log(c.n+TT(" level "," cấp ")+(v.n>0?"+":"")+v.n+".")}
    else if(v.v==="kw"){c.tmpKw=c.tmpKw||{};c.tmpKw[v.kw]=v.n||1;if(v.kw==="assault")c.tmpAssault=true;log(c.n+": "+verbLabel(v)+".")}
  }
}
function untargetable(c,o,p){return o!==p&&(has(c,"untargetable")||(has(c,"untargetableEv")&&G.curSrc&&G.curSrc.t==="e"))}
async function chooseCard(p,src,cards,question,none){
  if(!cards.length)return null;
  var opts=cards.map(function(c){return {l:c.n+(c.t==="c"?" (Lv "+c.lv+")":""),v:c.uid}});
  /* none===false: a cost or an order, something has to be chosen (the bot gives up its least useful card) */
  if(none!==false)opts.push({l:none||TT("Choose nothing","Không chọn"),v:null});
  var v=await pick(p.i,src.n,question,opts,(none===false?cards.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0]:best(cards)).uid);
  return v===null||v===undefined?null:cards.find(function(c){return c.uid===v})||null;
}
/* choose face-down evidence: nobody may see what it is, so the choices are only numbered from the top */
async function pickHidden(p,src,list,question,none){
  if(!list.length)return null;
  var opts=list.map(function(c,i){return {l:TT("Face-down evidence ","Chứng cứ úp ")+(list.length-i)+(i===list.length-1?TT(" (top)"," (trên cùng)"):""),v:i}}).reverse();
  if(none)opts.push({l:none,v:null});
  var v=await pick(p.i,src.n,question,opts,list.length-1);
  return v===null||v===undefined?null:list[v]||null;
}
async function discardN(p,src,n){
  var done=0;
  for(var i=0;i<n&&p.hand.length;i++){await removeHandCard(p,src.n+TT(": remove 1 card from hand",": loại bỏ 1 lá trên tay"));done++;G.lastDiscard=p.rem[p.rem.length-1];if(G.curOwner!==undefined&&G.curOwner!==p.i)await discardedByFoe(p,p.rem[p.rem.length-1])}
  return done===n;
}
async function discardedByFoe(p,c){
  if(!c||G.cur===p.i)return;
  var abs=(c.fx||[]).filter(function(a){return a.trig==="discardedByFoe"});
  for(var i=0;i<abs.length;i++)await runAbility(p,c,abs[i],{});
}
/* can this part of "you may do A and B" be done completely? */
function canDo(p,src,x){
  if(x.op==="self")return p.scene.indexOf(src)>-1&&(x.list[0].v!=="sleep"||src.state==="active");
  if(x.op==="discard")return p.hand.length>=x.n;
  if(x.op==="discardF"||x.op==="showF")return handMatch(p,src,x.f).length>=x.n;
  if(x.op==="fileRemove")return p.file.length>=(x.n||1);
  if(x.op==="target")return x.f.zone==="rem"?p.rem.filter(function(y){return match(y,p,x.f,p,src)}).length>=x.n:
    allChars(function(y,q){return !untargetable(y,q,p)&&match(y,q,x.f,p,src)&&(x.list[0].v!=="sleep"||y.state==="active")}).length>=x.n;
  return true;
}
async function runOp(p,src,op,ctx){
  var o=G.p[1-p.i],who=op.opp?o:p,i,c,list;
  switch(op.op){
  case "seq":
    if(op.all){
      if(!op.list.every(function(x){return canDo(p,src,x)}))return false;
      if(!await yesNo(p,src,TT("Do this? ","Thực hiện? ")+(stepsDesc(op.list)||""),p.hand.length>1&&(o.scene.length>0||!op.list.some(function(x){return x.op==="target"}))))return false;
      var allDone=true;
      for(i=0;i<op.list.length;i++)allDone=await runOp(p,src,op.list[i],ctx)&&allDone;
      return allDone;
    }
    if(op.needSelfActive&&src.state!=="active")return false;
    if(op.opt){
      var cost=op.list.filter(function(x){return x.op==="discard"}).reduce(function(s,x){return s+x.n},0);
      if(p.hand.length<cost)return false;
      if(!await yesNo(p,src,TT("Pay this cost: sleep this character and remove a card from hand?","Trả chi phí: cho nhân vật này ngủ và loại bỏ 1 lá trên tay?"),p.hand.length>1))return false;
    }
    var ok=false;
    for(i=0;i<op.list.length;i++)ok=await runOp(p,src,op.list[i],ctx)||ok;
    return ok;
  case "draw":if(op.opt&&ctx.nextIfDid&&!await yesNo(p,src,TT("Draw "+op.n+" card(s)?","Rút "+op.n+" lá?"),true))return false;draw(who,op.n);log(nm(who.i)+TT(" draw"+(who.i?"s ":" ")+op.n+" card(s)."," rút "+op.n+" lá."));return true;
  case "discard":
    if(!who.hand.length)return false;
    if(op.opt){
      if(p.hand.length<op.n)return false;
      if(!await yesNo(p,src,TT("Remove "+op.n+" card(s) from your hand?","Loại bỏ "+op.n+" lá trên tay?"),p.hand.length>op.n))return false;
    }
    if(op.random){for(i=0;i<op.n&&who.hand.length;i++){c=who.hand.splice(rnd(who.hand.length),1)[0];who.rem.push(c);hit(c,"remove");log(nm(who.i)+TT(" lose"+(who.i?"s ":" ")+c.n+" at random."," bị loại ngẫu nhiên "+c.n+"."));if(who!==p)await discardedByFoe(who,c)}return true}
    return await discardN(who,src,op.n);
  case "gain":
    var gets=op.opp?o:p;
    if(op.opt&&!await yesNo(p,src,TT("Give or take "+op.n+" evidence?","Thực hiện nhận "+op.n+" chứng cứ?"),!op.opp))return false;
    for(i=0;i<op.n;i++)gets.ev.push(takeTop(gets));
    ctx.gained=true;
    await evGained(gets);
    log(nm(gets.i)+TT(" gain"+(gets.i?"s ":" ")+op.n+" evidence."," nhận "+op.n+" chứng cứ."));return true;
  case "mill":
    /* Manual Ver.2.7, Refresh: "may remove N. If you do, ..." can't be done without N cards in the deck. Otherwise remove
       what is there; if the deck runs out, refresh, and the rest of N is not removed. */
    if(op.opt&&ctx.nextIfDid&&who.deck.length<op.n)return false;
    if(op.opt&&!await yesNo(p,src,TT("Remove "+op.n+" card(s) from the top of "+(op.opp?"the opponent's":"your")+" deck?","Loại bỏ "+op.n+" lá trên cùng bộ bài"+(op.opp?" đối thủ":"")+"?"),!!op.opp||(!!ctx.nextIfDid&&who.deck.length>op.n+8)))return false;
    var milled=millTop(who,op.n);
    log(nm(who.i)+TT(" move"+(who.i?"s ":" ")+milled+" card(s) from the deck to the Remove area."," chuyển "+milled+" lá từ bộ bài vào Khu loại bỏ."));
    if(!who.deck.length)refresh(who);
    return milled>0;
  case "self":
    if(p.scene.indexOf(src)<0)return false;
    if(op.list[0].v==="battle")return await applyVerbs(p,src,{c:src,o:p},op.list),true;
    if(op.opt&&!await yesNo(p,src,op.list.map(verbLabel).join(", ")+"?",false))return false;
    await applyVerbs(p,src,{c:src,o:p},op.list);return true;
  case "takeSelf":
    if(!ctx.fromEvidence)return false;
    p.hand.push(src.base||src);ctx.claimed=true;log(src.n+TT(" is added to hand."," được đưa lên tay."));return true;
  case "selfToEvidence":
    if(p.scene.indexOf(src)>-1){leaveScene(p,src);src.base.up=true;p.ev.push(src.base)}
    else if(ctx.fromEvidence){src.up=true;p.ev.push(src);ctx.claimed=true}
    else return false;
    log(src.n+TT(" becomes evidence."," trở thành chứng cứ."));return true;
  case "fileToHand":
    if(op.opt&&ctx.nextIfDid&&p.file.length<op.n)return false;
    if(!p.file.length||(op.opt&&!await yesNo(p,src,TT("Take the top card of your FILE area into your hand? Your FILE area gets smaller.","Đưa lá trên cùng Khu FILE lên tay? Khu FILE sẽ giảm."),false)))return false;
    for(i=0;i<op.n&&p.file.length;i++)p.hand.push(p.file.pop());await fileTaken(p);return true;
  case "fileRemove":
    if(!p.file.length)return false;for(i=0;i<(op.n||1)&&p.file.length;i++)p.rem.push(p.file.pop());return true;
  case "battle":
    var inC=(ctx.contact||[]).filter(function(x){return x.o.scene.indexOf(x.c)>-1});
    if(!inC.length)return false;
    var t0=op.n>0?inC.find(function(x){return x.o===p}):inC.find(function(x){return x.o!==p});
    if(!t0)return false;
    t0.c.battle=(t0.c.battle||0)+op.n;log(t0.c.n+" AP "+(op.n>0?"+":"")+op.n+".");return true;
  case "target":return await runTarget(p,src,op,ctx);
  case "fromHand":
    c=await chooseCard(p,src,handMatch(p,src,op.f).filter(function(x){return x.t==="c"}),TT("Enter a character from your hand?","Cho một nhân vật từ tay vào sân?"));
    if(!c)return false;
    var came=await enterChar(p,c,{sleep:op.sleep});
    if(came)ctx.that={c:came,o:p};
    return !!came;
  case "useEvent":
    if(p.noEvents)return false;
    c=await chooseCard(p,src,handMatch(p,src,op.f).filter(function(x){return x.t==="e"&&!eventReason(p,x)}),TT("Use an Event from your hand?","Dùng một Sự kiện từ tay?"));
    if(!c)return false;
    p.hand.splice(p.hand.indexOf(c),1);log(nm(p.i)+TT(" use"+(p.i?"s ":" ")+c.n+"."," dùng "+c.n+"."));
    c.viaEffect=true;
    try{if(!await resolveEvent(p,c))p.rem.push(c)}finally{c.viaEffect=false}
    return true;
  case "discardF":case "showF":
    list=handMatch(p,src,op.f);
    if(list.length<op.n)return false;
    var chosen=[];
    for(i=0;i<op.n;i++){
      c=await chooseCard(p,src,list.filter(function(x){return chosen.indexOf(x)<0}),op.op==="showF"?TT("Reveal which card?","Lật lá nào?"):TT("Remove which card from hand?","Loại bỏ lá nào trên tay?"),op.must?false:undefined);
      if(!c)return false;
      chosen.push(c);
    }
    if(op.op==="showF"){chosen.forEach(function(x){hit(x,"show")});G.lastShown=chosen;log(TT("Revealed: ","Lật: ")+chosen.map(function(x){return x.n}).join(", ")+".");await shownFromHand(p,chosen);return true}
    chosen.forEach(function(x){p.hand.splice(p.hand.indexOf(x),1);p.rem.push(x);hit(x,"remove");log(nm(p.i)+TT(" remove"+(p.i?"s ":" ")+x.n+" from hand."," loại bỏ "+x.n+" từ tay."))});
    return true;
  case "handToEv":
    var put=0;
    for(i=0;i<op.n&&p.hand.length;i++){
      c=await chooseCard(p,src,p.hand,TT("Which card becomes evidence?","Lá nào làm chứng cứ?"));
      if(!c)break;
      p.hand.splice(p.hand.indexOf(c),1);delete c.up;p.ev.push(c);put++;
    }
    return put>0;
  case "flip":
    var sides=op.who==="opp"?[o]:op.who==="own"?[p]:[p,o],want=op.to==="up";
    var found2=[];sides.forEach(function(q){q.ev.forEach(function(x){if(!!x.up!==want)found2.push({x:x,q:q})})});
    if(!found2.length||(op.opt&&ctx.nextIfDid&&found2.length<op.n))return false;
    if(op.opt&&!await yesNo(p,src,TT("Turn "+op.n+" evidence face "+op.to+"?",(want?"Lật ngửa ":"Úp ")+op.n+" chứng cứ?"),true))return false;
    found2.slice(-op.n).forEach(function(z){z.x.up=want});
    log(TT(Math.min(op.n,found2.length)+" evidence turned face "+op.to+".",(want?"Lật ngửa ":"Úp ")+Math.min(op.n,found2.length)+" chứng cứ."));
    return true;
  case "evBottom":
    if(!o.ev.length)return false;
    c=o.ev.pop();delete c.up;o.deck.unshift(c);log(TT("1 evidence goes to the bottom of the deck.","1 chứng cứ bị đặt xuống đáy bộ bài."));return true;
  case "flag":
    if(op.f==="noEvidence")G.noEvidence=true;
    else if(op.f==="forceGuard")G.forceGuard=true;
    else if(op.f==="noHint")p.noHint=true;
    else if(op.f==="noDeduceEv")G.noDeduceEv=true;
    else if(op.f==="noEvents"){p.noEvents=true;log(TT("You cannot use Events for the rest of this turn.","Bạn không thể dùng Sự kiện trong phần còn lại của lượt."))}
    else if(op.f==="noCutDis"){o.noCut=true;o.noDisguise=true}
    else if(op.f==="noDis")o.noDisguise=true;
    else if(ctx.inAction)G.noCutin=o.i;
    else o.noCut=true;
    return true;
  case "bottomToHand":
    for(i=0;i<op.n&&p.deck.length;i++){p.hand.push(p.deck.shift());if(!p.deck.length)refresh(p)}
    return true;
  case "investigate":
    var n2=Math.min(op.n,o.deck.length),top=o.deck.splice(o.deck.length-n2,n2);
    ctx.found=top;o.deck=top.concat(o.deck);
    log(TT("Investigate "+op.n+": ","Điều tra "+op.n+": ")+top.map(function(x){return x.n+" (Lv "+x.lv+")"}).join(", ")+".");
    return true;
  case "setTop":
    var on=op.on==="self"?{c:src,o:p}:ctx.that;
    if(!on||on.o.scene.indexOf(on.c)<0)return false;
    for(i=0;i<op.n&&p.deck.length;i++)putSet(on.c,takeTop(p),false);
    log(TT(op.n+" card(s) set on "+on.c.n+".",op.n+" lá được gắn vào "+on.c.n+"."));return true;
  case "attach":
    if(!ctx.isEvent)return false;
    var host=op.that?ctx.that:null;
    if(!op.that){
      var hs=allChars(function(x,q){return match(x,q,op.f,p,src)});
      if(!hs.length)return false;
      var hv=await pick(p.i,src.n,TT("Set this Event on which character?","Gắn Sự kiện này vào nhân vật nào?"),hs.map(function(x){return {l:x.c.n+" (AP "+apOf(x.c,x.o)+")",v:x.c.uid}}),hs.slice().sort(function(a,b){return val(b.c,b.o)-val(a.c,a.o)})[0].c.uid);
      host=hs.find(function(x){return x.c.uid===hv})||hs[0];
    }
    if(!host||host.o.scene.indexOf(host.c)<0)return false;
    await attachEvent(p,src,host);ctx.claimed=true;ctx.that=host;return true;
  case "unset":
    /* "remove 2 in all. If you do, ...": needs 2 */
    var done=0,exact=op.opt&&op.n>1;
    if(exact&&allChars(function(x,q){return op.who==="any"||(op.who==="own")===(q===p)}).reduce(function(s,x){return s+(x.c.under||[]).filter(function(u){return !op.down||!u.up}).length},0)<op.n)return false;
    for(i=0;i<op.n;i++){
      var opts3=allChars(function(x,q){return (op.who==="any"||(op.who==="own")===(q===p))&&(x.under||[]).some(function(u){return !op.down||!u.up})});
      if(!opts3.length)break;
      var mineFirst=opts3.slice().sort(function(a,b){return (a.o===p?0:1)-(b.o===p?0:1)});
      var uv=await pick(p.i,src.n,TT("Remove a set card from which character?","Loại bỏ lá được gắn của nhân vật nào?"),opts3.map(function(x){return {l:(x.o===p?TT("Your ","Của bạn: "):TT("Their ","Đối thủ: "))+x.c.n,v:x.c.uid}}).concat(op.opt&&!(exact&&i)?[{l:TT("None","Không"),v:null}]:[]),mineFirst[0].c.uid);
      if(uv===null||uv===undefined)break;
      var z=opts3.find(function(x){return x.c.uid===uv});if(!z)break;
      var ue=await pickUnder(p,src,z.c,z.c.under.filter(function(u){return !op.down||!u.up}));hit(ue.card,"remove");takeSet(z.o,z.c,ue);done++;
    }
    return done>0;
  case "selfToPA":
    if(ctx.fromEvidence||ctx.isEvent){p.pa.push(src);ctx.claimed=true;log(src.n+TT(" moves to the Partner area."," chuyển vào khu Cộng sự."));return true}
    return false;
  case "paRemove":
    list=p.pa.filter(function(x){return match(x,p,Object.assign({},op.f,{side:"any",zone:"hand"}),p,src)});
    if(list.length<op.n||!await yesNo(p,src,TT("Remove "+op.n+" card(s) from your Partner area?","Loại bỏ "+op.n+" lá ở khu Cộng sự?"),true))return false;
    list.slice(0,op.n).forEach(function(x){p.pa.splice(p.pa.indexOf(x),1);p.rem.push(x)});return true;
  case "unsetSelf":
    var us=(src.under||[]).filter(function(u){return !op.down||!u.up});
    if(p.scene.indexOf(src)<0||!us.length)return false;
    if(op.opt&&!await yesNo(p,src,TT("Remove a card set on "+src.n+"?","Loại 1 lá được gắn trên "+src.n+"?"),true))return false;
    if(op.toHand){var uh=us[us.length-1];src.under.splice(src.under.indexOf(uh),1);(G.setLeftQ=G.setLeftQ||[]).push({o:p,up:false});p.hand.push(uh.card);log(TT("A card set on "+src.n+" goes to hand.","1 lá gắn trên "+src.n+" về tay."));return true}
    takeSet(p,src,us[us.length-1]);return true;
  case "enterSelf":
    var card=src.base||src;
    if(ctx.fromEvidence){var e1=await enterChar(p,card,{keepHand:true,sleep:op.sleep});if(e1)ctx.claimed=true;return !!e1}
    var at=p.rem.indexOf(card);if(at<0)return false;
    p.rem.splice(at,1);remLeft(p,card);
    if(await enterChar(p,card,{keepHand:true,sleep:op.sleep}))return true;
    p.rem.push(card);return false;
  case "that":
    if(!ctx.that||ctx.that.o.scene.indexOf(ctx.that.c)<0)return false;
    if(op.opt&&!await yesNo(p,src,ctx.that.c.n+": "+op.list.map(verbLabel).join(", ")+"?",true))return false;
    await applyVerbs(p,src,ctx.that,op.list);return true;
  case "attacker":
    if(!G.attacker||G.attacker.o.scene.indexOf(G.attacker.c)<0)return false;
    await applyVerbs(p,src,G.attacker,op.list);return true;
  case "startContact":
    if(p.scene.indexOf(src)<0)return false;
    list=allChars(function(x,q){return q!==p&&!untargetable(x,q,p)&&match(x,q,op.f||{side:"opp",zone:"scene",kind:"c"},p,src)});
    if(!list.length)return false;
    var cv=await pick(p.i,src.n,TT("Start a Contact with which character?","Cho Tiếp xúc với nhân vật nào?"),list.map(function(x){return {l:x.c.n+" (AP "+apOf(x.c,x.o)+")",v:x.c.uid}}).concat([{l:TT("No target","Không chọn"),v:null}]),(list.filter(function(x){return apOf(x.c,x.o)<=apOf(src,p)}).sort(function(a,b){return val(b.c,b.o)-val(a.c,a.o)})[0]||{c:{uid:null}}).c.uid);
    var foe=list.find(function(x){return x.c.uid===cv});if(!foe)return false;
    await contact(p.i,src,foe.c);return true;
  case "search":
    var k=Math.min(op.n,p.deck.length),looked=p.deck.splice(p.deck.length-k,k),picks=[];
    for(i=0;i<(op.count||1);i++){
      c=await chooseCard(p,src,looked.filter(function(x){return picks.indexOf(x)<0&&(!op.enter||x.t==="c")&&match(x,p,Object.assign({},op.f,{side:"any"}),p,src)}),op.enter?TT("You look at your top "+k+" cards. Enter one?","Bạn xem "+k+" lá trên cùng. Cho một lá vào sân?"):TT("You look at your top "+k+" cards. Add one to your hand?","Bạn xem "+k+" lá trên cùng. Đưa một lá lên tay?"));
      if(!c)break;picks.push(c);
    }
    var rest=looked.filter(function(x){return picks.indexOf(x)<0});
    if(op.rest==="rem")p.rem=p.rem.concat(rest);else p.deck=rest.concat(p.deck);
    log(nm(p.i)+TT(" look"+(p.i?"s":"")+" at the top "+k+" cards"+(picks.length?" and take"+(p.i?"s ":" ")+picks.map(function(x){return x.n}).join(", ")+".":".")," xem "+k+" lá trên cùng"+(picks.length?" và lấy "+picks.map(function(x){return x.n}).join(", ")+".":".")));
    for(i=0;i<picks.length;i++){
      if(!op.enter){p.hand.push(picks[i]);continue}
      var inn=await enterChar(p,picks[i],{keepHand:true,sleep:op.sleep});
      if(inn)ctx.that={c:inn,o:p};else p.rem.push(picks[i]);
    }
    if(!p.deck.length)refresh(p);
    return picks.length>0;
  case "dig":
    var seen=[],got=null;
    while(p.deck.length&&!got){var x=p.deck.pop();if(match(x,p,Object.assign({},op.f,{side:"any"}),p,src))got=x;else seen.push(x)}
    p.deck=shuffle(seen.concat(p.deck));
    if(got){
      log(nm(p.i)+TT(" reveal"+(p.i?"s":"")+" cards until "+got.n+"."," lật bài đến khi gặp "+got.n+"."));
      if(op.enter){if(!await enterChar(p,got,{keepHand:true}))p.rem.push(got)}else p.hand.push(got);
    }
    if(!p.deck.length)refresh(p);
    return !!got;
  case "revealTop":
    if(!p.deck.length)return false;
    c=p.deck.pop();
    var isHit=match(c,p,Object.assign({},op.f,{side:"any"}),p,src);
    log(TT("Revealed: ","Lật được: ")+c.n+".");
    if(isHit&&op.enter){if(!await enterChar(p,c,{keepHand:true}))p.rem.push(c)}
    else if(isHit||op.elseHand)p.hand.push(c);
    else p.deck.unshift(c);
    if(!p.deck.length)refresh(p);
    return isHit;
  case "reveal":
    if(p.i===0&&!G.sim)await seeHand(o);
    else log(TT("Revealed hand: ","Lật bài trên tay: ")+(o.hand.map(function(x){return x.n}).join(", ")||"-"));return true;
  case "oneOf":
    var opts=op.list.map(function(s,n){return {l:TT("Option ","Lựa chọn ")+(n+1)+": "+label(op.text[n],s),v:n}});
    if(op.bothCost&&await runOp(p,src,op.bothCost,ctx)){var rc0=false;for(var ci0=0;ci0<op.list.length;ci0++)rc0=await runSteps(p,src,op.list[ci0],ctx)||rc0;return true}
    if(op.both&&holds(op.both,p,src,ctx)){var rb=false;for(var bi=0;bi<op.list.length;bi++)rb=await runSteps(p,src,op.list[bi],ctx)||rb;return rb}
    if(op.k>=op.list.length){var ra=false;for(var ai=0;ai<op.list.length;ai++)ra=await runSteps(p,src,op.list[ai],ctx)||ra;return ra}
    if(op.k===2){
      var first=await pick(p.i,src.n,TT("Choose the first of two.","Chọn lựa chọn thứ nhất (trong hai)."),opts,0);
      var rest2=opts.filter(function(x){return x.v!==first});
      var second=await pick(p.i,src.n,TT("Choose the second.","Chọn lựa chọn thứ hai."),rest2,rest2[0].v);
      var r1=await runSteps(p,src,op.list[first]||op.list[0],ctx);
      return await runSteps(p,src,op.list[second]||op.list[1],ctx)||r1;
    }
    var pickN=await pick(p.i,src.n,TT("Choose one.","Chọn một."),opts,0);
    return await runSteps(p,src,op.list[pickN]||op.list[0],ctx);
  case "nothing":return true;
  case "script":
    var fn=SCRIPT[op.id];
    if(!fn)return false;
    return !!(await fn(p,src,ctx,op.parts||[],op.fs||[],op));
  case "selfPer":
    if(p.scene.indexOf(src)<0)return false;
    var per=op.f.zone==="rem"?p.rem.filter(function(x){return match(x,p,op.f,p,src)}).length:countChars(op.f,p,src);
    if(!per)return false;
    await applyVerbs(p,src,{c:src,o:p},[{v:op.battle?"battle":"ap",n:op.n*per}]);return true;
  case "delay":
    (p.delayed=p.delayed||[]).push({when:op.when,steps:op.steps,src:src});return true;
  case "win":endGame(p.i,nm(p.i)+TT(" win"+(p.i?"s":"")+" by a card's ability."," thắng nhờ năng lực lá bài."));return true;
  case "shuffleDeck":p.deck=shuffle(p.deck);log(nm(p.i)+TT(" shuffle"+(p.i?"s":"")+" the deck."," xáo bộ bài."));return true;
  case "selfRemToBottom":
    var rb0=src.base||src,ri0=p.rem.indexOf(rb0);
    if(ri0<0||!await yesNo(p,src,TT("Put "+src.n+" from your Remove area on the bottom of your deck?","Đặt "+src.n+" từ Khu loại bỏ xuống đáy bộ bài?"),true))return false;
    p.rem.splice(ri0,1);remLeft(p,rb0);p.deck.unshift(rb0);return true;
  case "oppEvRemove":
    if(!o.ev.length)return false;
    /* Rule Manual p.19: evidence removed by an ability or effect does not activate Flash of insight */
    for(i=0;i<op.n&&o.ev.length;i++){c=o.ev.pop();delete c.up;log(TT("The opponent's top evidence is removed: ","Chứng cứ trên cùng của đối thủ bị loại: ")+c.n+".");o.rem.push(c)}
    return true;
  case "millPer":
    var mp=(op.count==="opp"?o:p).scene.length*op.n;if(!mp)return false;
    millTop(who,mp);if(!who.deck.length)refresh(who);log(nm(who.i)+TT(" remove"+(who.i?"s ":" ")+mp+" cards from the deck."," loại "+mp+" lá từ bộ bài."));return true;
  case "contactAll":
    var inCon=(ctx.contact||[]).filter(function(x){return x.o.scene.indexOf(x.c)>-1});
    if(!inCon.length)return false;
    for(i=0;i<inCon.length;i++)if(inCon[i].o.scene.indexOf(inCon[i].c)>-1)await removeChar(inCon[i].o,inCon[i].c,src.n);
    return true;
  case "drawTo":
    var want=op.n-p.hand.length;if(want<=0)return false;
    draw(p,want);log(nm(p.i)+TT(" draw"+(p.i?"s ":" ")+want+" card(s)."," rút "+want+" lá."));return true;
  case "oppFileUp":
    var fl=o.file.slice(-op.n);if(!fl.length)return false;
    fl.forEach(function(x){x.up=true});log(TT("The opponent's top FILE card is turned face up: ","Lá FILE trên cùng của đối thủ được lật ngửa: ")+fl.map(function(x){return x.n}).join(", ")+".");return true;
  case "reenterSelf":
    var base=src.base||src,ri=p.rem.indexOf(base);
    if(ri<0||p.scene.length>=maxScene(p))return false;
    if(!await yesNo(p,src,TT("Enter "+src.n+" again from the Remove area, asleep?","Cho "+src.n+" vào sân lại từ Khu loại bỏ, ở trạng thái ngủ?"),true))return false;
    p.rem.splice(ri,1);remLeft(p,base);p.hand.push(base);
    return !!(await enterChar(p,base,{sleep:true}));
  case "remToDeck":
    if(!p.rem.length)return false;
    p.rem.forEach(function(x){remLeft(p,x)});p.deck=shuffle(p.rem.splice(0).concat(p.deck));log(nm(p.i)+TT(" shuffle"+(p.i?"s":"")+" the Remove area into the deck."," xáo Khu loại bỏ vào bộ bài."));return true;
  case "all":
    /* "all" chooses nobody, so "cannot be chosen" does not protect */
    var everyone=allChars(function(x,q){return match(x,q,op.f,p,src)});
    for(i=0;i<everyone.length;i++)await applyVerbs(p,src,everyone[i],op.list);
    return everyone.length>0;
  case "evTake":
    if(p.ev.length<op.n)return false;
    if(op.opt&&!await yesNo(p,src,op.rem?TT("Remove your top evidence?","Loại bỏ chứng cứ trên cùng?"):TT("Take "+op.n+" evidence into your hand?","Đưa "+op.n+" chứng cứ lên tay?"),p.ev.length>=p.lv))return false;
    for(i=0;i<op.n;i++){c=p.ev.pop();delete c.up;if(op.rem)p.rem.push(c);else p.hand.push(c)}
    log(nm(p.i)+TT(op.rem?" remove"+(p.i?"s ":" ")+op.n+" evidence.":" take"+(p.i?"s ":" ")+op.n+" evidence into hand.",op.rem?" loại bỏ "+op.n+" chứng cứ.":" đưa "+op.n+" chứng cứ lên tay."));
    return true;
  case "oppReveal":
    if(!o.deck.length)return false;
    ctx.revealed=o.deck[o.deck.length-1];log(TT("Opponent reveals ","Đối thủ lật ")+ctx.revealed.n+".");return true;
  case "oppTopBottom":
    if(!ctx.revealed||o.deck[o.deck.length-1]!==ctx.revealed)return false;
    var down=await pick(p.i,src.n,ctx.revealed.n+TT(": top or bottom of their deck?",": đặt lên đầu hay xuống đáy bộ bài?"),[{l:TT("Bottom","Xuống đáy"),v:true},{l:TT("Top","Lên đầu"),v:false}],ctx.revealed.lv>=5);
    if(down)o.deck.unshift(o.deck.pop());return true;
  }
  return false;
}
function handMatch(p,src,f){return p.hand.filter(function(x){return match(x,p,Object.assign({},f,{side:"any",zone:"hand"}),p,src)})}
async function runTarget(p,src,op,ctx){
  var f=op.f,v=op.list[0],done=false,picked=[];
  if(f.lvThat){if(!ctx.that)return false;f=F2(f,{lvMax:ctx.that.c.state?lvOf(ctx.that.c):ctx.that.c.lv})}
  if(f.lvHit){var lh=(G.hits||[]).filter(function(h){return h.verb==="remove"}).pop();if(!lh)return false;f=F2(f,{lvMax:lh.c.lv})}
  for(var n=0;n<op.n;n++){
    if(f.zone==="rem"){
      var c=await chooseCard(p,src,p.rem.filter(function(x){return x!==src&&match(x,p,f,p,src)&&(v.v!=="enter"||x.t==="c")&&!(f.distinct&&picked.some(function(y){return y.n===x.n}))}),verbLabel(v)+TT(" (from your Remove area)"," (từ Khu loại bỏ)"));
      if(!c)break;
      picked.push(c);p.rem.splice(p.rem.indexOf(c),1);hit(c,v.v);remLeft(p,c);
      if(v.v==="toHand"){p.hand.push(c);log(c.n+TT(" returns to hand."," được đưa lên tay."))}
      else if(v.v==="bottom")p.deck.unshift(c);
      else if(v.v==="top")p.deck.push(c);
      else if(v.v==="toPA"){p.pa.push(c);log(c.n+TT(" moves to the Partner area."," chuyển vào khu Cộng sự."))}
      else if(v.v==="toSet"){if(p.scene.indexOf(src)<0){p.rem.push(c);break}if(v.stack)putStack(src,c);else putSet(src,c,!v.down)}
      else{
        var e=await enterChar(p,c,{sleep:v.sleep,keepHand:true});
        if(!e){p.rem.push(c);break}
        ctx.that={c:e,o:p};
      }
      done=true;continue;
    }
    var cands=allChars(function(x,o){return picked.indexOf(x)<0&&(!op.skip||op.skip.indexOf(x)<0)&&!untargetable(x,o,p)&&match(x,o,f,p,src)&&!(f.distinct&&picked.some(function(y){return y.n===x.n}))});
    if(v.v==="toSet")cands=cands.filter(function(x){return x.c!==src&&x.o===p});
    var lures=src.t==="e"?cands.filter(function(x){return x.o!==p&&has(x.c,"lure")}):[];
    if(lures.length)cands=lures;
    if(op.list.length===1&&v.v==="activate")cands=cands.filter(function(x){return x.c.state!=="active"});
    if(op.list.length===1&&v.v==="sleep")cands=cands.filter(function(x){return x.c.state==="active"});
    if(!cands.length)break;
    var opts=cands.map(function(x){return {l:(x.o===p?TT("Your ","Của bạn: "):TT("Their ","Đối thủ: "))+x.c.n+" (AP "+apOf(x.c,x.o)+")",v:x.c.uid}});
    if(!lures.length&&!op.must)opts.push({l:TT("No target","Không chọn"),v:null});
    var pool=cands.filter(function(x){return op.own||v.v==="toEvUp"&&f.side==="own"?x.o===p:harmful(op.list)?x.o!==p:x.o===p});
    pool.sort(function(a,b){return op.own?val(a.c,a.o)-val(b.c,b.o):val(b.c,b.o)-val(a.c,a.o)});
    var pref=pool.length?pool[0].c.uid:null;
    if(lvlOf(p.i)==="easy"&&pool.length)pref=chance(20)?null:pool[rnd(pool.length)].c.uid;
    var uid=await pick(p.i,src.n,TT("Choose a character: ","Chọn nhân vật: ")+op.list.map(verbLabel).join(", "),opts,pref);
    if(uid===null||uid===undefined)break;
    var t=cands.find(function(x){return x.c.uid===uid});
    if(!t)break;
    picked.push(t.c);ctx.that=t;
    if(src.mr&&t.o===p)t.c.mrChosen=G.turn;
    if(await chosenBy(t,p,src)){done=true;continue}
    if(v.v==="toSet"){if(p.scene.indexOf(src)<0)break;var card=t.c.base;leaveScene(t.o,t.c);if(v.stack)putStack(src,card);else putSet(src,card,!v.down);log(card.n+(v.stack?TT(" is stacked under "," được xếp dưới "):TT(" is set on "," được gắn vào "))+src.n+".")}
    else await applyVerbs(p,src,t,op.list);
    done=true;
  }
  return done;
}

/* ---------- abilities run as scripts (the entries are in assets/card-scripts.js) ----------
   A script gets (p, src, ctx, P, Fs, op): P are sentences the card reader already read (run them with RS),
   Fs are target descriptions, op.qs conditions, op.texts the printed sentences of P. */
async function RS(p,src,ctx,st){return st?await runSteps(p,src,st,ctx):false}
function F2(f,extra){return Object.assign({},f,extra||{})}
async function tgt(p,src,ctx,f,n,list,own){return await runTarget(p,src,{f:f,n:n,list:list,own:own},ctx)}
function foe(p){return G.p[1-p.i]}
function namesOf(c,scene){
  if(scene&&c.tmpName)return [c.tmpName];
  var n=(c.jnames||[c.n]).slice();
  if(!scene)(c.fx||[]).forEach(function(a){if(a.trig==="static"&&a.give)a.give.forEach(function(g){if(g.v==="name"&&g.where)n.push(g.n)})});
  return n;
}
function hasName(c,name){return namesOf(c,!!c.state).concat(c.state?statics(c).name:[]).indexOf(name)>-1}
function hitsActive(atk,c){return (has(atk,"hitActive7up")&&lvOf(c)>=7)||(has(atk,"hitActive6up")&&lvOf(c)>=6)}
/* one of your characters in the current Contact */
function mineIn(ctx,p){var x=(ctx.contact||(G.cc&&G.cc.pair)||[]).find(function(y){return y.o===p&&y.o.scene.indexOf(y.c)>-1});return x||null}
function theirsIn(ctx,p){var x=(ctx.contact||(G.cc&&G.cc.pair)||[]).find(function(y){return y.o!==p&&y.o.scene.indexOf(y.c)>-1});return x||null}
/* name a card: the choices are the names in the deck the effect looks at */
async function nameCard(p,src,pool,question){
  var count={},label={};
  pool.forEach(function(c){var k=(c.jnames&&c.jnames[0])||c.n;count[k]=(count[k]||0)+1;label[k]=c.n});
  var keys=Object.keys(count);
  if(!keys.length)return null;
  keys.sort(function(a,b){return count[b]-count[a]});
  if(!isHuman(p.i))return keys[0];
  var opts=keys.map(function(k){return {l:label[k],v:k}});opts.push({l:TT("Another card…","Lá khác…"),v:"\u0000other"});
  var v=await pick(p.i,src.n,question||TT("Name a card.","Chọn một tên lá bài."),opts,keys[0]);
  return v==="\u0000other"?await nameAnyCard(p,src,question):v;
}
/* name any card in the game: type part of a name (Japanese, romaji, English or Vietnamese), then choose */
function allCardNames(){
  if(allCardNames.list)return allCardNames.list;
  var seen={},out=[];
  ((window.CONAN_CARDS&&CONAN_CARDS.cards)||[]).forEach(function(raw){
    var k=jn(raw.title);if(!k||seen[k])return;seen[k]=1;
    var en=window.ConanTr&&ConanTr.name(raw.title,"en"),vi=window.ConanTr&&ConanTr.name(raw.title,"vi");
    out.push({k:k,l:showName(raw),find:jn([k,raw.title_romaji||"",en||"",vi||""].join(" ")).toLowerCase()});
  });
  return allCardNames.list=out;
}
async function nameAnyCard(p,src,question){
  var opts=allCardNames().map(function(x){return {l:x.l,v:x.k,find:x.find}});
  opts.push({l:TT("Cancel","Hủy"),v:null});
  G.askFor=p.i;
  var pr=ask(src.n,question||TT("Name a card: type part of its name, then choose it.","Chọn tên lá bài: nhập một phần tên rồi chọn."),opts);
  G.ask.search=true;G.ask.q="";render();
  return await pr;
}
function deckPool(q){return (q.def&&q.def.cards||[]).filter(function(c){return c.jnames||c.n})}
/* the level a card in hand counts as when it is played */
function handLv(p,c){
  var lv=c.lv;
  (c.fx||[]).forEach(function(a){
    if(a.trig!=="static"||!a.give||!ready(a,p,c))return;
    a.give.forEach(function(g){
      if(g.v!=="handLv")return;
      if(g.set!==undefined)lv=g.set;
      else lv+=g.n*(a.handPer?countChars(a.handPer,p,c):1);
    });
  });
  p.scene.forEach(function(s){abilitiesOf(s).forEach(function(a){
    if(a.trig==="static"&&a.hand&&a.give&&ready(a,p,s)&&match(c,p,F2(a.hand,{side:"any",zone:"hand"}),p,s))a.give.forEach(function(g){if(g.v==="handLvAll")lv+=g.n});
  })});
  return Math.max(0,lv);
}
/* Cut-ins that cards in your hand get from your characters ("cards in your hand have [Cut-in] AP+1000") */
function handCut(p,c){
  var best0=null;
  p.scene.forEach(function(s){abilitiesOf(s).forEach(function(a){
    if(a.trig==="static"&&a.hand&&a.handCut&&ready(a,p,s)&&match(c,p,F2(a.hand,{side:"any",zone:"hand"}),p,s)&&(!best0||a.handCut>best0))best0=a.handCut;
  })});
  return best0;
}
/* things that happened during an effect, handled once it is done */
async function fileTaken(p){var l=p.scene.slice();for(var i=0;i<l.length;i++)if(p.scene.indexOf(l[i])>-1)await trigger(p,l[i],"fileToHand",{})}
function remLeft(o,c){if(G)(G.remLeftQ=G.remLeftQ||[]).push({o:o,c:c})}
function slept(c){if(G)(G.sleptQ=G.sleptQ||[]).push(c)}
async function flushQueues(){
  var guard=0;
  while(G&&guard++<20){
    if(G.sleptQ&&G.sleptQ.length){
      var c=G.sleptQ.shift(),o=ownerOf(c);
      if(o)await allyTriggers(o,c,"allySlept");
      continue;
    }
    if(G.setQ&&G.setQ.length){
      var x=G.setQ.shift(),q=ownerOf(x.c);
      if(q&&q.scene.indexOf(x.c)>-1)await trigger(q,x.c,"setOn",{setCard:x.card});
      continue;
    }
    if(G.remLeftQ&&G.remLeftQ.length){
      var z=G.remLeftQ.shift(),zs=z.o.scene.concat(paMR(z.o)),zi;
      for(zi=0;zi<zs.length;zi++){var za=abilitiesOf(zs[zi]).filter(function(a){return a.trig==="remLeft"&&(z.o.scene.indexOf(zs[zi])>-1||a.inPA)});for(var zj=0;zj<za.length;zj++)if(match(z.c,z.o,F2(za[zj].who,{side:"any",zone:"any"}),z.o,zs[zi]))await runAbility(z.o,zs[zi],za[zj],{that:{c:z.c,o:z.o}})}
      continue;
    }
    if(G.setLeftQ&&G.setLeftQ.length){
      var y=G.setLeftQ.shift(),them=G.p[1-y.o.i],ts=them.scene.slice(),i;
      for(i=0;i<ts.length;i++)if(them.scene.indexOf(ts[i])>-1)await trigger(them,ts[i],"oppSetLeft",{});
      if(!y.up){var ms=y.o.scene.slice();for(i=0;i<ms.length;i++)if(y.o.scene.indexOf(ms[i])>-1)await trigger(y.o,ms[i],"ownSetLeftDown",{})}
      else{var mu=y.o.scene.slice();for(i=0;i<mu.length;i++)if(y.o.scene.indexOf(mu[i])>-1)await trigger(y.o,mu[i],"ownSetLeftUp",{setCard:y.card})}
      continue;
    }
    break;
  }
}
async function runDelayed(p,when,ctx){
  var list=(p.delayed||[]).filter(function(x){return x.when===when});
  if(!list.length)return;
  p.delayed=p.delayed.filter(function(x){return x.when!==when});
  for(var i=0;i<list.length;i++)await runSteps(p,list[i].src,list[i].steps,Object.assign({},ctx));
}
/* effects that last until a later turn ends: kept through the end-of-turn cleanup */
function lasting(c,turns,entry){entry.until=G.turn+turns;(c.lasting=c.lasting||[]).push(entry)}
function lastingKw(c){var r={};(c.lasting||[]).forEach(function(x){if(x.kw)r[x.kw]=1});return r}
/* "instead of leaving the Scene": returns true when the character stays (or was moved elsewhere instead) */
async function keepOnScene(o,c,cause){
  if(!G||o.scene.indexOf(c)<0)return false;
  var byFoe=cause==="contact"||(cause==="fx"&&G.curOwner!==undefined&&G.curOwner!==o.i);
  if(!byFoe)return false;
  if(has(c,"eventShield")){
    var e=(c.under||[]).find(function(u){return u.up&&(u.card.fx||[]).some(function(a){return a.trig==="whenSet"&&(a.give||[]).some(function(g){return g.kw==="eventShield"})})});
    if(e){takeSet(o,c,e);log(e.card.n+TT(" is removed instead: "+c.n+" stays."," bị loại thay thế: "+c.n+" ở lại."));return true}
  }
  if(c.under&&c.under.some(function(u){return !u.up})&&has(c,"setToHand")){
    c.under.filter(function(u){return !u.up}).forEach(function(u){c.under.splice(c.under.indexOf(u),1);o.hand.push(u.card)});
    log(c.n+TT(": its face-down set cards go to hand.",": các lá úp được gắn trở về tay."));
  }
  var savers=o.scene.filter(function(w){return w!==c&&has(w,"guardHand")});
  for(var i=0;i<savers.length;i++){
    var w=savers[i];
    if(o.scene.indexOf(w)<0)continue;
    if(!await pick(o.i,w.n,TT("Remove "+w.n+" so that "+c.n+" returns to your hand instead?","Loại "+w.n+" để "+c.n+" về tay thay vì rời sân?"),[{l:TT("Yes","Có"),v:true},{l:TT("No","Không"),v:false}],val(c,o)>val(w,o)))continue;
    await removeChar(o,w,w.n);
    if(o.scene.indexOf(c)<0)return true;
    leaveScene(o,c);o.hand.push(c.base);log(c.n+TT(" returns to hand instead."," trở về tay thay thế."));settleMR();
    return true;
  }
  return false;
}
/* the opponent's effect chose c: abilities may cancel it. Returns true if cancelled */
async function chosenBy(t,p,src){
  if(t.o===p)return false;
  var cc={chosen:t,that:t,by:src,negate:false},own=t.o,list=own.scene.slice();
  var self0=abilitiesOf(t.c).filter(function(a){return a.trig==="chosen"});
  for(var k0=0;k0<self0.length&&!cc.negate;k0++)await runAbility(own,t.c,self0[k0],cc);
  for(var i=0;i<list.length&&!cc.negate;i++){
    var s=list[i];if(own.scene.indexOf(s)<0)continue;
    var abs=abilitiesOf(s).filter(function(a){return a.trig==="allyChosen"});
    for(var j=0;j<abs.length&&!cc.negate;j++){
      if(s===t.c&&!abs[j].withSelf)continue;
      if(abs[j].who&&!match(t.c,own,abs[j].who,own,s))continue;
      await runAbility(own,s,abs[j],cc);
    }
  }
  if(cc.negate)log(TT("The effect on "+t.c.n+" is cancelled.","Hiệu ứng lên "+t.c.n+" bị vô hiệu."));
  return cc.negate;
}
/* the opponent used a Cut-in or Disguise: abilities may react, and some cancel it */
async function foeUsed(me,when,ctx){
  var them=G.p[1-me.i],list=them.scene.slice();
  /* run with the shared ctx, so an ability can cancel what was used (ctx.negate) */
  for(var i=0;i<list.length&&!ctx.negate;i++){if(them.scene.indexOf(list[i])<0)continue;var abs=abilitiesOf(list[i]).filter(function(a){return a.trig===when});for(var j=0;j<abs.length&&!ctx.negate;j++)await runAbility(them,list[i],abs[j],ctx)}
  if(when==="oppDisguise"){var all=G.p[0].scene.concat(G.p[1].scene);for(i=0;i<all.length;i++){var ow=ownerOf(all[i]);if(ow&&all[i]!==ctx.newc)await trigger(ow,all[i],"anyDisguise",{})}}
  return ctx;
}
var SCRIPT={};
var SCOST={},SCOND={};

function shield(c){c.koShield=G.contactNo;log(c.n+TT(" is not removed by this Contact."," không bị loại bởi lần Tiếp xúc này."))}
/* An option's text in the player's language. The translation dictionary is keyed by the printed sentence (with
   full-width brackets and a final 。); when it has no match, the option is described from what the card reader read. */
var JP_LEFT=/[぀-ヿ一-龯]/;
function wideJp(t){return t.replace(/\[/g,"［").replace(/\]/g,"］").replace(/\+/g,"＋").replace(/\(/g,"（").replace(/\)/g,"）").replace(/:/g,"：")}
function translated(t){
  if(!window.ConanTr)return null;
  var w=wideJp(t),tries=[t,t+"。",w,w+"。",w.replace(/［/g,"[").replace(/］/g,"]"),w.replace(/［/g,"[").replace(/］/g,"]")+"。"];
  for(var i=0;i<tries.length;i++){var r=ConanTr.text(tries[i],LANG);if(!JP_LEFT.test(r.replace(/［[^］]*］|\[[^\]]*\]/g,"")))return r}
  return null;
}
function label(t,st){
  t=String(t||"").replace(/^[・•]/,"");
  var r=translated(t);if(r)return clean(r);
  var d=st?stepsDesc(st):null;
  return clean(d||(window.ConanTr?ConanTr.text(t,LANG):t));
}
var COLN={"青":["blue","xanh dương"],"緑":["green","xanh lá"],"白":["white","trắng"],"赤":["red","đỏ"],"黄":["yellow","vàng"],"黒":["black","đen"]};
function nmT(x){var v=window.ConanTr&&ConanTr.name(x,LANG);return clean(v||x)}
function fdesc(f,many){
  f=f||{};
  var vi=LANG==="vi",noun=f.kind==="e"?TT("Event","Sự kiện"):f.kind==="c"?TT("character","nhân vật"):TT("card","lá");
  if(many&&!vi)noun+="s";
  var alt=(f.alts||[]).map(function(a){return [a.color&&COLN[a.color]?TT(COLN[a.color][0],COLN[a.color][1]):"",a.trait?nmT(a.trait):"",a.name?"["+nmT(a.name)+"]":"",a.kw==="md"?TT("Misdirect","Đánh lạc hướng"):""].filter(Boolean).join(" ")}).filter(Boolean).join(TT(" or "," hoặc "));
  var SN={sleep:["sleeping","đang ngủ"],active:["active","hoạt động"],stun:["stunned","bị choáng"]};
  var st=(f.state||[]).map(function(x){return TT(SN[x][0],SN[x][1])}).join(TT(" or "," hoặc "));
  var q=[];
  function range(lab,lo,hi){if(lo!==undefined&&hi!==undefined&&lo===hi)q.push(lab+" "+lo);else{if(hi!==undefined)q.push(lab+" "+hi+TT(" or less"," trở xuống"));if(lo!==undefined)q.push(lab+" "+lo+TT(" or more"," trở lên"))}}
  range(TT("level","cấp"),f.lvMin,f.lvMax);range("AP",f.apMin,f.apMax);range("LP",f.lpMin,f.lpMax);
  if(f.lvIn)q.push(TT("level ","cấp ")+f.lvIn.join("/"));
  if(f.lvThat)q.push(TT("of that character's level or less","cấp không cao hơn nhân vật đó"));
  if(f.lvHit)q.push(TT("of the removed card's level or less","cấp không cao hơn lá đã loại"));
  if(f.lvFile)q.push(TT("of a level up to your FILE count","cấp không quá số lá FILE"));
  if(f.other)q.push(TT("other than this one","khác lá này"));
  if(f.notName)q.push(TT("not ","không phải ")+"["+nmT(f.notName)+"]");
  if(f.has==="cut")q.push(TT("with a Cut-in","có Cut-in"));
  if(f.has==="gale")q.push(TT("with Hasty","có Gió lốc"));
  if(f.vanilla)q.push(TT("with no other original ability","không có năng lực gốc khác"));
  if(f.inContact)q.push(TT("in the Contact","đang Tiếp xúc"));
  if(f.noFaceDown)q.push(TT("with no face-down card set","không có lá úp được gắn"));
  if(f.hasSet)q.push(TT("with a card set on it","có lá được gắn"));
  if(f.distinct)q.push(TT("each with a different name","mỗi lá một tên khác nhau"));
  var side=f.zone==="rem"?TT("in your Remove area","trong Khu loại bỏ của bạn"):f.zone==="hand"?TT("from your hand","trên tay bạn"):f.side==="own"?TT("your","của bạn"):f.side==="opp"?TT("opposing","của đối thủ"):"";
  if(vi)return [noun,alt,st,side].concat(q).filter(Boolean).join(" ");
  var pre=f.zone==="scene"||!f.zone?(side&&many!==undefined&&f.side==="own"?"of your":side):"";
  return [pre,st,alt,noun].filter(Boolean).join(" ")+(q.length?" ("+q.join(", ")+")":"")+(f.zone==="rem"||f.zone==="hand"?" "+side:"");
}
function upTo(n){return n>=9?TT("any number of","bất kỳ số lượng"):TT("up to "+n,"tối đa "+n)}
function cap1(t){return t?t.charAt(0).toUpperCase()+t.slice(1):t}
function vlist(list){return cap1(list.map(function(v){return verbLabel(v)+(v.v==="enter"&&v.sleep?TT(" asleep"," (ngủ)"):"")}).join(", "))}
function sdesc(op){
  var d=null,n=op.n,o=op.opp;
  switch(op.op){
  case "target":d=vlist(op.list)+": "+upTo(n)+" "+fdesc(op.f,n>1);break;
  case "all":d=vlist(op.list)+": "+TT("all ","mọi ")+fdesc(op.f,true);break;
  case "self":d=TT("This character: ","Nhân vật này: ")+vlist(op.list);break;
  case "that":d=TT("That character: ","Nhân vật đó: ")+vlist(op.list);break;
  case "attacker":d=TT("The acting character: ","Nhân vật đang hành động: ")+vlist(op.list);break;
  case "draw":d=o?TT("The opponent draws "+n,"Đối thủ rút "+n+" lá"):TT("Draw "+n,"Rút "+n+" lá");break;
  case "drawTo":d=TT("Draw up to "+n+" cards in hand","Rút đến khi có "+n+" lá trên tay");break;
  case "discard":d=o?TT("The opponent removes "+n+" card(s) from hand","Đối thủ loại "+n+" lá trên tay"):TT("Remove "+n+" card(s) from hand","Loại "+n+" lá trên tay");break;
  case "discardF":d=TT("Remove "+n+" ","Loại "+n+" ")+fdesc(op.f);break;
  case "showF":d=TT("Reveal "+n+" ","Lật "+n+" ")+fdesc(op.f);break;
  case "gain":d=o?TT("Give the opponent "+n+" evidence","Cho đối thủ "+n+" chứng cứ"):TT("Gain "+n+" evidence","Nhận "+n+" chứng cứ");break;
  case "mill":d=TT("Remove the top "+n+" card(s) of "+(o?"the opponent's":"your")+" deck","Loại "+n+" lá trên cùng bộ bài"+(o?" đối thủ":""));break;
  case "millPer":d=TT("Remove cards from the top of a deck for each character","Loại lá trên cùng bộ bài theo số nhân vật");break;
  case "fromHand":d=TT("Enter ","Cho vào sân ")+upTo(1)+" "+fdesc(op.f)+(op.sleep?TT(" asleep"," (ngủ)"):"");break;
  case "useEvent":d=TT("Use ","Dùng ")+upTo(1)+" "+fdesc(op.f);break;
  case "search":d=TT("Look at the top "+n+" cards and take "+(op.count||1)+" ","Xem "+n+" lá trên cùng và lấy "+(op.count||1)+" ")+fdesc(op.f);break;
  case "flip":d=TT("Turn "+n+" evidence face "+op.to,(op.to==="up"?"Lật ngửa ":"Úp ")+n+" chứng cứ");break;
  case "evBottom":d=TT("Put opposing evidence on the bottom of the deck","Đặt chứng cứ của đối thủ xuống đáy bộ bài");break;
  case "oppEvRemove":d=TT("Remove the opponent's top evidence","Loại chứng cứ trên cùng của đối thủ");break;
  case "evTake":d=op.rem?TT("Remove your top evidence","Loại chứng cứ trên cùng của bạn"):TT("Take evidence into your hand","Đưa chứng cứ lên tay");break;
  case "unset":case "unsetSelf":d=TT("Remove a card set on a character","Loại 1 lá được gắn trên nhân vật");break;
  case "setTop":d=TT("Set the top card of your deck on a character","Gắn lá trên cùng bộ bài vào nhân vật");break;
  case "enterSelf":case "reenterSelf":d=TT("Enter this card","Cho lá này vào sân");break;
  case "investigate":d=TT("Investigate "+n,"Điều tra "+n);break;
  case "battle":d=TT("A character in the Contact gets AP "+n,"1 nhân vật đang Tiếp xúc được AP "+n);break;
  case "reveal":d=TT("The opponent reveals their hand","Đối thủ lật bài trên tay");break;
  case "flag":d={noCut:TT("The opponent cannot use Cut-ins","Đối thủ không thể dùng Cut-in"),noCutDis:TT("The opponent cannot use Cut-in or Disguise this turn","Đối thủ không thể dùng Cut-in hay Cải trang trong lượt này"),noDis:TT("The opponent cannot Disguise this turn","Đối thủ không thể Cải trang trong lượt này"),noHint:TT("You cannot use Next Hint this turn","Bạn không thể dùng Gợi ý kế tiếp trong lượt này"),noEvidence:TT("The opponent gains no evidence from this Action","Đối thủ không nhận chứng cứ từ Hành động này")}[op.f]||null;break;
  case "seq":d=stepsDesc(op.list);break;
  case "nothing":return "";
  }
  if(!d)return null;
  if(op.opt)d=TT("You may: ","Có thể: ")+d;
  if(op.ifDid)d=TT("If you do: ","Nếu làm vậy: ")+d;
  if(op.ifNot)d=TT("If you did not: ","Nếu không: ")+d;
  if(op.cond)d=condDesc(op.cond)+d;
  return d;
}
function condDesc(k){
  var m={solution:TT("If your Case is in its solution phase: ","Nếu Vụ án ở giai đoạn phá án: "),trace:k.found?TT("If the trace is found: ","Nếu đã phát hiện dấu vết: "):TT("If the trace is not found: ","Nếu chưa phát hiện dấu vết: "),
    file:TT("With "+k.n+" or more FILE cards: ","Khi có từ "+k.n+" lá FILE: "),count:TT("If you have such characters: ","Nếu bạn có nhân vật như vậy: "),paMR2:TT("If an MR with 2+ colors is in your Partner area: ","Nếu khu Cộng sự có MR từ 2 màu: ")};
  return m[k.c]||TT("If the condition is met: ","Nếu thỏa điều kiện: ");
}
function stepsDesc(list){
  var parts=(list||[]).map(sdesc);
  if(!parts.length||parts.some(function(x){return x===null}))return null;
  return parts.filter(Boolean).join("; ");
}
/* for a choice between abilities: what can be put into words, "…" for a rare part, else where to read it */
function abilityDesc(a){
  var known=(a.steps||[]).map(sdesc);
  return stepsDesc(a.steps)||(known.some(Boolean)?known.map(function(x){return x===null?"…":x}).filter(Boolean).join("; "):TT("see this ability in the card's text","xem năng lực này trong chữ trên lá"));
}
/* which of the cards set on character c (face-up ones can be told apart; face-down ones cannot, so the newest is taken) */
async function pickUnder(p,src,c,list,question){
  if(list.length<2||!list.some(function(u){return u.up}))return list[list.length-1];
  var v=await pick(p.i,src.n,question||TT("Which card set on "+c.n+"?","Lá nào được gắn trên "+c.n+"?"),list.map(function(u,i){return {l:u.up?u.card.n:TT("Face-down card","Lá úp"),v:i}}),list.length-1);
  return list[v]||list[list.length-1];
}
/* look at the top n cards of your deck (top is the end of the array) */
function lookTop(p,n){var k=Math.min(n,p.deck.length);return p.deck.splice(p.deck.length-k,k)}
function toBottom(p,list,shuffled){p.deck=(shuffled?shuffle(list.slice()):list).concat(p.deck);if(!p.deck.length&&p.rem.length)refresh(p)}
function shares(a,b){return (a.col||[]).some(function(x){return (b.col||[]).indexOf(x)>-1})}
SCRIPT.nop=async function(){return true};
SCRIPT.run=async function(p,src,ctx,P){var r=false;for(var i=0;i<P.length;i++)r=await RS(p,src,ctx,P[i])||r;return r};
SCRIPT.negate=async function(p,src,ctx){ctx.negate=true;return true};
SCRIPT.thatVerbs=async function(p,src,ctx,P,Fs,op){if(!ctx.that||ctx.that.o.scene.indexOf(ctx.that.c)<0)return false;await applyVerbs(p,src,ctx.that,op.k);return true};
SCRIPT.choose=async function(p,src,ctx,P,Fs,op){
  if((op.qs||[]).some(function(q){return !holds(q,p,src,ctx)}))return false;
  var n=await pick(p.i,src.n,TT("Choose one.","Chọn một."),op.texts.map(function(t,i){return {l:label(t,P[i]),v:i}}),0);
  return await RS(p,src,ctx,P[n]||P[0]);
};
SCRIPT.lvOfUsed=async function(p,src,ctx,P,Fs,op){
  if(!ctx.used)return false;
  return await tgt(p,src,ctx,F2(Fs[0],{lvMax:ctx.used.lv}),1,[{v:op.k}]);
};
SCRIPT.lockWake=async function(p,src,ctx,P){
  ctx.that=null;var r=await RS(p,src,ctx,P[0]);
  if(ctx.that&&p.scene.indexOf(src)>-1){ctx.that.c.lockBy=src.uid;log(ctx.that.c.n+TT(" will not wake up while "+src.n+" stays."," sẽ không tỉnh lại khi "+src.n+" còn ở sân."))}
  return r;
};
SCRIPT.nameInv=async function(p,src,ctx,P,Fs,op){
  var o=foe(p),name=await nameCard(p,src,deckPool(o),TT("Name a card for the Investigation.","Chọn tên lá cho Điều tra."));
  await runOp(p,src,{op:"investigate",n:op.k},ctx);
  if(name&&(ctx.found||[]).some(function(c){return hasName(c,name)})){log(TT("The named card is found.","Đã phát hiện lá được chọn."));return await RS(p,src,ctx,P[0])}
  return true;
};
SCRIPT.payNegate=async function(p,src,ctx){
  var n=0;p.scene.forEach(function(x){n+=(x.under||[]).length});
  if(n<2||!await yesNo(p,src,TT("Remove 2 cards set on your characters to cancel this Cut-in?","Loại 2 lá được gắn trên nhân vật của bạn để vô hiệu Cut-in này?"),true))return false;
  for(var i=0;i<2;i++)await runOp(p,src,{op:"unset",who:"own",n:1},{});
  ctx.negate=true;return true;
};
SCRIPT.setToEv=async function(p,src,ctx,P){
  var hosts=allChars(function(x){return (x.under||[]).length>0});
  if(!hosts.length)return false;
  var hv=await pick(p.i,src.n,TT("Which character's set card?","Lá được gắn của nhân vật nào?"),hosts.map(function(x){return {l:(x.o===p?TT("Your ","Của bạn: "):TT("Their ","Đối thủ: "))+x.c.n,v:x.c.uid}}),(hosts.find(function(x){return x.o!==p})||hosts[0]).c.uid);
  var h=hosts.find(function(x){return x.c.uid===hv})||hosts[0],u=await pickUnder(p,src,h.c,h.c.under);
  h.c.under.splice(h.c.under.indexOf(u),1);(G.setLeftQ=G.setLeftQ||[]).push({o:h.o,up:!!u.up});
  u.card.up=true;h.o.ev.push(u.card);log(u.card.n+TT(" becomes face-up evidence for its owner."," trở thành chứng cứ ngửa của chủ nó."));
  await evGained(h.o);
  return await RS(p,src,ctx,P[0])||true;
};
SCRIPT.swapShield=async function(p,src,ctx,P,Fs){
  if(!ctx.old||!match(ctx.old.c,p,F2(Fs[0],{side:"any"}),p,src)||p.scene.indexOf(src)<0)return false;
  shield(src);return true;
};
SCRIPT.invX=async function(p,src,ctx,P,Fs){
  var n=countChars(Fs[0],p,src);if(!n)return false;
  await runOp(p,src,{op:"investigate",n:n},ctx);
  var sum=(ctx.found||[]).reduce(function(t,c){return t+(c.lv||0)},0);
  return await tgt(p,src,ctx,F2(Fs[1],{lvMax:sum}),1,[{v:"remove"}]);
};
SCRIPT.drawPerStun=async function(p,src,ctx,P,Fs){
  var n=countChars(Fs[0],p,src);
  if(n){draw(p,n);log(nm(p.i)+TT(" draw"+(p.i?"s ":" ")+n+" card(s)."," rút "+n+" lá."));return true}
  return await RS(p,src,ctx,P[0]);
};
SCRIPT.taxShield=async function(p,src,ctx){
  var o=foe(p);
  if(o.hand.length&&await pick(o.i,src.n,TT("Remove 1 card from your hand? If you do not, "+src.n+" is not removed by this Contact.","Loại 1 lá trên tay? Nếu không, "+src.n+" không bị loại bởi lần Tiếp xúc này."),[{l:TT("Remove a card","Loại 1 lá"),v:true},{l:TT("No","Không"),v:false}],o.hand.length>=3)){await discardN(o,src,1);return true}
  if(p.scene.indexOf(src)>-1)shield(src);return true;
};
SCRIPT.cutEnterSelf=async function(p,src){
  var at=p.rem.indexOf(src);if(at<0||p.scene.length>=maxScene(p))return false;
  p.rem.splice(at,1);remLeft(p,src);
  if(await enterChar(p,src,{sleep:true,keepHand:true}))return true;
  p.rem.push(src);return false;
};
SCRIPT.cutUnsetBoost=async function(p,src,ctx,P,Fs,op){
  var o=foe(p);
  if(!o.scene.some(function(x){return (x.under||[]).some(function(u){return !u.up})}))return false;
  if(!await yesNo(p,src,TT("Remove a face-down card set on an opposing character for a bigger boost?","Loại 1 lá úp gắn trên nhân vật đối thủ để tăng AP nhiều hơn?"),true))return false;
  if(!await runOp(p,src,{op:"unset",who:"opp",down:true,n:1},{}))return false;
  var m=mineIn(ctx,p);if(m){m.c.battle=(m.c.battle||0)+op.k;log(m.c.n+" AP +"+op.k+".")}
  return true;
};
SCRIPT.peekEv=async function(p,src){
  if(!p.ev.length)return false;
  var c=p.ev[p.ev.length-1];
  if(isHuman(p.i))log(TT("Your top evidence is ","Chứng cứ trên cùng của bạn là ")+c.n+".");
  return true;
};
SCRIPT.twoColors=async function(p,src,ctx,P,Fs,op){
  var looked=lookTop(p,op.k),f=F2(Fs[0],{side:"any"}),a=await chooseCard(p,src,looked.filter(function(x){return x.t==="c"&&match(x,p,f,p,src)}),TT("Add a Detective character to your hand?","Đưa 1 nhân vật Thám tử lên tay?")),b=null;
  if(a)b=await chooseCard(p,src,looked.filter(function(x){return x!==a&&x.t==="c"&&match(x,p,f,p,src)&&!shares(x,a)}),TT("Add another one with no color in common?","Đưa thêm 1 lá không chung màu?"));
  [a,b].forEach(function(x){if(x){looked.splice(looked.indexOf(x),1);p.hand.push(x);log(nm(p.i)+TT(" add"+(p.i?"s ":" ")+x.n+" to hand."," đưa "+x.n+" lên tay."))}});
  toBottom(p,looked,true);return !!a;
};
SCRIPT.bottomReveal=async function(p,src,ctx,P,Fs){
  if(!p.deck.length)return false;
  var c=p.deck.shift();log(TT("Revealed from the bottom: ","Lật từ đáy: ")+c.n+".");
  if(c.t==="c"&&match(c,p,F2(Fs[0],{side:"any"}),p,src)){if(!await enterChar(p,c,{keepHand:true}))p.hand.push(c)}
  else p.hand.push(c);
  if(!p.deck.length)refresh(p);
  return true;
};
SCRIPT.swapRemove=async function(p,src,ctx,P,Fs){
  if(!ctx.old||!match(ctx.old.c,p,F2(Fs[0],{side:"any"}),p,src)||p.scene.indexOf(src)<0)return false;
  if(!await yesNo(p,src,TT("Remove "+src.n+"?","Loại "+src.n+"?"),true))return false;
  await removeChar(p,src,src.n);
  return await RS(p,src,ctx,P[0])||true;
};
SCRIPT.sleepAsMany=async function(p,src,ctx,P,Fs){
  var n=countChars(Fs[0],p,src);
  if(n)await tgt(p,src,ctx,Fs[1],n,[{v:"sleep"}]);
  await RS(p,src,ctx,P[0]);return true;
};
SCRIPT.handOrRem=async function(p,src,ctx,P){
  var hf=P[0][0].f,rf=P[1][0].f,opts=[];
  if(handMatch(p,src,hf).some(function(x){return x.t==="c"}))opts.push({l:TT("From your hand","Từ trên tay"),v:0});
  if(p.rem.some(function(x){return x.t==="c"&&match(x,p,rf,p,src)}))opts.push({l:TT("From your Remove area","Từ Khu loại bỏ"),v:1});
  if(!opts.length)return false;
  var w=opts.length>1?await pick(p.i,src.n,TT("Enter a character from where?","Cho nhân vật vào sân từ đâu?"),opts,opts[0].v):opts[0].v;
  ctx.that=null;
  if(!await RS(p,src,ctx,P[w])||!ctx.that)return false;
  if(P[2])await RS(p,src,ctx,P[2]);
  return true;
};
SCRIPT.instead=async function(p,src,ctx,P,Fs,op){return await RS(p,src,ctx,holds(op.qs[0],p,src,ctx)?P[1]:P[0])};
SCRIPT.peelHand=async function(p,src,ctx,P,Fs,op){
  var o=foe(p);
  await runOp(p,src,{op:"reveal"},ctx);
  var c=await chooseCard(p,src,o.hand.filter(function(x){return match(x,o,F2(Fs[0],{side:"any",zone:"hand"}),p,src)}),TT("Choose a card the opponent removes.","Chọn lá đối thủ phải loại bỏ."));
  if(!c)return false;
  o.hand.splice(o.hand.indexOf(c),1);o.rem.push(c);hit(c,"remove");log(nm(o.i)+TT(" remove"+(o.i?"s ":" ")+c.n+" from hand."," loại bỏ "+c.n+" từ tay."));
  await discardedByFoe(o,c);
  if(op.k&&o.hand.length<=op.k){draw(o,1);log(nm(o.i)+TT(" draw"+(o.i?"s":"")+" 1 card."," rút 1 lá."))}
  return true;
};
SCRIPT.taxNegate=async function(p,src,ctx){
  var o=foe(p);if(!ctx.chosen)return false;
  if(o.hand.length&&await pick(o.i,src.n,TT("Remove 1 card from your hand? If you do not, your effect on "+ctx.chosen.c.n+" is cancelled.","Loại 1 lá trên tay? Nếu không, hiệu ứng của bạn lên "+ctx.chosen.c.n+" bị vô hiệu."),[{l:TT("Remove a card","Loại 1 lá"),v:true},{l:TT("No","Không"),v:false}],o.hand.length>=3)){await discardN(o,src,1);return true}
  ctx.negate=true;return true;
};
SCRIPT.kidLook=async function(p,src,ctx,P,Fs){
  var looked=lookTop(p,4),c=await chooseCard(p,src,looked.filter(function(x){return x.t==="c"&&match(x,p,F2(Fs[0],{side:"any"}),p,src)}),TT("Reveal a Kaito Kid character?","Lật 1 nhân vật Kaito Kid?"));
  if(c)looked.splice(looked.indexOf(c),1);
  toBottom(p,looked,false);
  if(!c)return false;
  log(TT("Revealed: ","Lật: ")+c.n+".");
  var enter=p.scene.indexOf(src)>-1&&await pick(p.i,src.n,TT("Add "+c.n+" to hand, or enter it and remove "+src.n+"?","Đưa "+c.n+" lên tay, hay cho vào sân và loại "+src.n+"?"),[{l:TT("Add to hand","Lên tay"),v:false},{l:TT("Enter it","Cho vào sân"),v:true}],score(c)>score(src));
  if(enter){var e=await enterChar(p,c,{keepHand:true});if(!e)p.hand.push(c);else if(p.scene.indexOf(src)>-1)await removeChar(p,src,src.n)}
  else p.hand.push(c);
  return true;
};
SCRIPT.payShieldThat=async function(p,src,ctx,P){
  var t=ctx.that;
  if(!t||!await RS(p,src,ctx,P[0]))return false;
  if(t.o.scene.indexOf(t.c)>-1)shield(t.c);return true;
};
SCRIPT.lvSumPick=async function(p,src,ctx,P,Fs,op){
  var left=op.k,done=false,picked=[];
  for(var i=0;i<2;i++){
    var f=F2(Fs[0],{lvMax:left});ctx.that=null;
    var r=await runTarget(p,src,{f:f,n:1,list:[{v:"stun"}],skip:picked},ctx);
    if(!r||!ctx.that)break;
    picked.push(ctx.that.c);left-=lvOf(ctx.that.c);done=true;
  }
  return done;
};
SCRIPT.drawToBottom=async function(p,src,ctx,P,Fs,op){
  var n=Math.max(0,op.k-p.hand.length);if(!n)return false;
  draw(p,n);log(nm(p.i)+TT(" draw"+(p.i?"s ":" ")+n+" card(s)."," rút "+n+" lá."));
  var back=[];
  for(var i=0;i<n&&p.hand.length;i++){
    var v=await pick(p.i,src.n,TT("Put a card from your hand on the bottom of your deck ("+(i+1)+"/"+n+").","Đặt 1 lá trên tay xuống đáy bộ bài ("+(i+1)+"/"+n+")."),p.hand.map(function(c){return {l:c.n,v:c.uid}}),p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0].uid);
    var c=p.hand.find(function(x){return x.uid===v})||p.hand[0];p.hand.splice(p.hand.indexOf(c),1);back.push(c);
  }
  toBottom(p,back,true);return true;
};
SCRIPT.nameLook=async function(p,src,ctx,P,Fs,op,ab){
  var pool=deckPool(p).filter(function(c){return !op.chars||c.t!=="e"});
  var name=await nameCard(p,src,pool,TT("Name a card to look for.","Chọn tên lá cần tìm."));
  var looked=lookTop(p,op.k);
  var c=await chooseCard(p,src,looked.filter(function(x){return (!op.chars||x.t==="c")&&hasName(x,name)}),TT("Add the named card to your hand?","Đưa lá đã chọn tên lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c);log(nm(p.i)+TT(" reveal"+(p.i?"s":"")+" and add "+c.n+" to hand."," lật và đưa "+c.n+" lên tay."))}
  toBottom(p,looked,false);return !!c;
};
SCRIPT.sameTrait=async function(p,src,ctx){
  if(p.scene.indexOf(src)<0||src.state!=="sleep"||!p.deck.length||!ctx.gone)return false;
  var c=p.deck.pop(),traits=ctx.gone.jt||[];log(TT("Revealed: ","Lật: ")+c.n+".");
  if((c.jt||[]).some(function(t){return traits.indexOf(t)>-1}))p.hand.push(c);else p.deck.unshift(c);
  if(!p.deck.length)refresh(p);return true;
};
SCRIPT.look3Sum=async function(p,src,ctx,P,Fs){
  var looked=lookTop(p,3),c=await chooseCard(p,src,looked,TT("Add a card to your hand?","Đưa 1 lá lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c)}
  var sum=looked.reduce(function(t,x){return t+(x.lv||0)},0);
  p.rem=p.rem.concat(looked);if(!p.deck.length)refresh(p);
  log(nm(p.i)+TT(" move"+(p.i?"s ":" ")+looked.length+" card(s) to the Remove area (levels add up to "+sum+")."," chuyển "+looked.length+" lá vào Khu loại bỏ (tổng cấp "+sum+")."));
  await tgt(p,src,ctx,F2(Fs[0],{lvMax:sum}),1,[{v:"remove"}]);return true;
};
SCRIPT.guardBoost=async function(p,src,ctx){
  if(!ctx.that||ctx.that.o.scene.indexOf(ctx.that.c)<0)return false;
  var n=ctx.guarded&&ctx.guarded.kind==="char"&&hasName(ctx.guarded.c,"三池苗子")?3000:1000;
  await applyVerbs(p,src,ctx.that,[{v:"battle",n:n}]);return true;
};
SCRIPT.invSameLv=async function(p,src,ctx,P,Fs,op){
  await runOp(p,src,{op:"investigate",n:holds(op.qs[0],p,src,ctx)?4:2},ctx);
  var lvs=(ctx.found||[]).map(function(c){return c.lv});
  if(!lvs.length)return false;
  return await tgt(p,src,ctx,F2(Fs[0],{lvIn:lvs}),1,[{v:"remove"}]);
};
SCRIPT.peekBottom=async function(p,src){
  if(!p.deck.length)return false;
  var c=p.deck[p.deck.length-1];
  if(await pick(p.i,src.n,TT("Your top card is "+c.n+". Put it on the bottom of your deck?","Lá trên cùng là "+c.n+". Đặt nó xuống đáy bộ bài?"),[{l:TT("Bottom","Xuống đáy"),v:true},{l:TT("Keep on top","Giữ trên cùng"),v:false}],handLv(p,c)>cap(p)+1)){p.deck.pop();p.deck.unshift(c)}
  return true;
};
SCRIPT.peekMill=async function(p,src){
  if(!p.deck.length)return false;
  var c=p.deck[p.deck.length-1];
  if(await pick(p.i,src.n,TT("Your top card is "+c.n+". Move it to the Remove area?","Lá trên cùng là "+c.n+". Chuyển nó vào Khu loại bỏ?"),[{l:TT("Remove it","Loại bỏ"),v:true},{l:TT("Keep on top","Giữ trên cùng"),v:false}],handLv(p,c)>cap(p)+1)){p.deck.pop();p.rem.push(c);if(!p.deck.length)refresh(p)}
  return true;
};
SCRIPT.twoFromRem=async function(p,src,ctx,P,Fs,op){
  if(!await RS(p,src,ctx,P[0]))return false;
  var left=op.k,chosen=[];
  for(var i=0;i<2;i++){
    var c=await chooseCard(p,src,p.rem.filter(function(x){return x.t==="c"&&chosen.indexOf(x)<0&&match(x,p,F2(Fs[0],{lvMax:Math.min(left,Fs[0].lvMax||99)}),p,src)}),TT("Choose a character from your Remove area ("+(i+1)+"/2).","Chọn 1 nhân vật từ Khu loại bỏ ("+(i+1)+"/2)."));
    if(!c)break;chosen.push(c);left-=c.lv;
  }
  if(!chosen.length)return true;
  var first=chosen[0];
  if(chosen.length>1){var fv=await pick(p.i,src.n,TT("Which one enters active? The other enters asleep.","Lá nào vào sân hoạt động? Lá kia vào sân ở trạng thái ngủ."),chosen.map(function(x){return {l:x.n,v:x.uid}}),best(chosen).uid);first=chosen.find(function(x){return x.uid===fv})||chosen[0]}
  for(i=0;i<chosen.length;i++){var c2=chosen[i];p.rem.splice(p.rem.indexOf(c2),1);remLeft(p,c2);if(!await enterChar(p,c2,{keepHand:true,sleep:c2!==first}))p.rem.push(c2)}
  return true;
};

SCRIPT.jamOnAct=async function(p,src,ctx,P,Fs){p.jamOnAct=Fs[0];log(TT("This turn, the opponent cannot use Cut-ins during those characters' Actions.","Lượt này, đối thủ không thể dùng Cut-in trong Hành động của các nhân vật đó."));return true};
SCRIPT.revealSet=async function(p,src,ctx,P,Fs){
  if(!p.deck.length)return false;
  var c=p.deck.pop();log(TT("Revealed: ","Lật: ")+c.n+".");
  if(match(c,p,F2(Fs[0],{side:"any"}),p,src)&&await yesNo(p,src,TT("Add "+c.n+" to your hand?","Đưa "+c.n+" lên tay?"),true)){p.hand.push(c)}
  else if(p.scene.indexOf(src)>-1)putSet(src,c,false);
  else p.deck.push(c);
  if(!p.deck.length)refresh(p);return true;
};
SCRIPT.cutDiscard=async function(p,src,ctx,P,Fs,op){
  var list=p.hand.filter(function(x){return op.k==="ap"?x.t==="c":true});
  if(!list.length||!await yesNo(p,src,TT("Remove a card from your hand for more AP?","Loại 1 lá trên tay để tăng AP?"),true))return false;
  var c=await chooseCard(p,src,list,TT("Remove which card?","Loại lá nào?"));if(!c)return false;
  p.hand.splice(p.hand.indexOf(c),1);p.rem.push(c);
  var add=op.k==="ap"?Math.floor((c.ap||0)/1000)*1000:(c.lv||0)*1000,m=mineIn(ctx,p);
  log(nm(p.i)+TT(" remove"+(p.i?"s ":" ")+c.n+" from hand."," loại bỏ "+c.n+" từ tay."));
  if(m&&add){m.c.battle=(m.c.battle||0)+add;log(m.c.n+" AP +"+add+".")}
  return true;
};
SCRIPT.fileSwap=async function(p,src){
  if(!p.file.length)return false;
  p.hand.push(p.file.pop());
  var v=await pick(p.i,src.n,TT("Put a card from your hand face up at the bottom of your FILE area.","Đặt 1 lá trên tay ngửa xuống đáy Khu FILE."),p.hand.map(function(c){return {l:c.n,v:c.uid}}),p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0].uid);
  var c=p.hand.find(function(x){return x.uid===v})||p.hand[0];p.hand.splice(p.hand.indexOf(c),1);c.up=true;p.file.unshift(c);
  log(nm(p.i)+TT(" swap"+(p.i?"s":"")+" a FILE card with "+c.n+"."," đổi 1 lá FILE với "+c.n+"."));
  await fileTaken(p);return true;
};
SCRIPT.lookArrange=async function(p,src,ctx,P,Fs,op){
  var looked=lookTop(p,op.k),top=[],bot=[];
  for(var i=0;i<looked.length;i++){var c=looked[i];if(await pick(p.i,src.n,c.n+TT(": top or bottom of your deck?",": đặt lên đầu hay xuống đáy bộ bài?"),[{l:TT("Top","Lên đầu"),v:true},{l:TT("Bottom","Xuống đáy"),v:false}],handLv(p,c)<=cap(p)+1))top.push(c);else bot.push(c)}
  p.deck=bot.concat(p.deck,top);if(!p.deck.length&&p.rem.length)refresh(p);return true;
};
SCRIPT.mulligan=async function(p,src,ctx,P,Fs,op){
  var back=[];
  for(var i=0;i<op.k&&p.hand.length;i++){
    var c=await chooseCard(p,src,p.hand,TT("Put a card from your hand on the bottom of your deck? ("+(i+1)+"/"+op.k+")","Đặt 1 lá trên tay xuống đáy bộ bài? ("+(i+1)+"/"+op.k+")"),TT("Stop","Dừng"));
    if(!c||(!isHuman(p.i)&&cardVal(c)>2.5))break;
    p.hand.splice(p.hand.indexOf(c),1);back.push(c);
  }
  if(!back.length)return false;
  p.deck=shuffle(back.concat(p.deck));draw(p,back.length);
  log(nm(p.i)+TT(" put"+(p.i?"s ":" ")+back.length+" card(s) back and draw"+(p.i?"s":"")+" as many."," trả "+back.length+" lá và rút lại bằng số đó."));
  return true;
};
SCRIPT.foePicks=async function(p,src,ctx,P,Fs,op){
  var o=foe(p),shown=lookTop(p,op.k);
  log(TT("Revealed: ","Lật: ")+shown.map(function(x){return x.n}).join(", ")+".");
  var ok=shown.filter(function(x){return Fs.some(function(f){return match(x,p,F2(f,{side:"any"}),p,src)})}),c=null;
  if(ok.length){var v=await pick(o.i,src.n,TT("Choose the card the opponent adds to their hand.","Chọn lá đối thủ được đưa lên tay."),ok.map(function(x){return {l:x.n,v:x.uid}}),ok.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0].uid);c=ok.find(function(x){return x.uid===v})||ok[0]}
  if(c){shown.splice(shown.indexOf(c),1);p.hand.push(c);log(nm(p.i)+TT(" add"+(p.i?"s ":" ")+c.n+" to hand."," đưa "+c.n+" lên tay."))}
  if(op.rest==="rem"){p.rem=p.rem.concat(shown);if(!p.deck.length)refresh(p)}else toBottom(p,shown,false);
  if(c&&P[0]&&(c.jt||[]).indexOf("喫茶ポアロ")>-1)await tgt(p,src,ctx,F2(P[0][0].f,{lvMax:c.lv}),1,[{v:"remove"}]);
  return !!c;
};
SCRIPT.becomeDetective=async function(p,src){
  if((src.jt||[]).indexOf("警察")<0||p.rem.indexOf(src.base||src)<0)return false;
  if(!await yesNo(p,src,TT("Enter "+src.n+" again asleep and draw 1? It then becomes a Detective.","Cho "+src.n+" vào sân lại (ngủ) và rút 1? Nó sẽ thành Thám tử."),true))return false;
  var b=src.base||src;p.rem.splice(p.rem.indexOf(b),1);remLeft(p,b);
  var ch=await enterChar(p,b,{sleep:true,keepHand:true});
  if(!ch){p.rem.push(b);return false}
  draw(p,1);ch.jt=(ch.jt||[]).filter(function(t){return t!=="警察"&&t!=="警視庁"}).concat(["探偵"]);
  log(ch.n+TT(" is now a Detective instead of Police."," giờ là Thám tử thay vì Cảnh sát."));return true;
};
SCRIPT.enterFromRem=async function(p,src){
  var at=p.rem.indexOf(src);if(at<0||!await yesNo(p,src,TT("Enter "+src.n+" from your Remove area?","Cho "+src.n+" vào sân từ Khu loại bỏ?"),true))return false;
  p.rem.splice(at,1);remLeft(p,src);if(await enterChar(p,src,{keepHand:true}))return true;p.rem.push(src);return false;
};
SCRIPT.stackSum=async function(p,src,ctx,P,Fs){
  if(p.scene.indexOf(src)<0)return false;
  var before=(src.stack||[]).length;await RS(p,src,ctx,P[0]);
  var added=(src.stack||[]).slice(before);if(!added.length)return false;
  var sum=added.reduce(function(t,u){return t+(u.lv||0)},0);
  return await tgt(p,src,ctx,F2(Fs[0],{lvMax:sum}),1,[{v:"remove"}])||true;
};
SCRIPT.passUnder=async function(p,src,ctx,P,Fs,op){
  if(!(src.stack||[]).length)return false;
  ctx.that=null;
  var host=await chooseCard(p,src,p.scene.filter(function(x){return match(x,p,Fs[0],p,src)}),TT("Move cards stacked under "+src.n+" to which character?","Chuyển các lá dưới "+src.n+" sang nhân vật nào?"));
  if(!host)return false;
  for(var i=0;i<op.k&&src.stack.length;i++){
    var u=src.stack[src.stack.length-1];
    if(isHuman(p.i)){var uv=await pick(p.i,src.n,TT("Move which card? ("+(i+1)+"/"+op.k+")","Chuyển lá nào? ("+(i+1)+"/"+op.k+")"),src.stack.map(function(x,j){return {l:x.n,v:j}}).concat([{l:TT("Stop","Dừng"),v:null}]),src.stack.length-1);if(uv===null||uv===undefined)break;u=src.stack[uv]}
    src.stack.splice(src.stack.indexOf(u),1);putStack(host,u);
  }
  log(TT("Cards move under ","Các lá chuyển xuống dưới ")+host.n+".");return true;
};
SCRIPT.stackSelf=async function(p,src,ctx,P,Fs){
  if(p.scene.indexOf(src)<0)return false;
  var list=p.scene.filter(function(x){return x!==src&&match(x,p,Fs[0],p,src)});if(!list.length)return false;
  var v=await pick(p.i,src.n,TT("Stack "+src.n+" under which character?","Đặt "+src.n+" xuống dưới nhân vật nào?"),list.map(function(x){return {l:x.n,v:x.uid}}),list.slice().sort(function(a,b){return val(b,p)-val(a,p)})[0].uid);
  var host=list.find(function(x){return x.uid===v})||list[0],b=src.base;
  leaveScene(p,src);putStack(host,b);settleMR();log(src.n+TT(" is stacked under "," được đặt dưới ")+host.n+".");
  return await RS(p,src,ctx,P[0])||true;
};
SCRIPT.dropSelfSet=async function(p,src,ctx,P){
  var h=ctx.host;if(!h||h.o.scene.indexOf(h.c)<0)return false;
  var e=(h.c.under||[]).find(function(u){return u.card===src});if(!e)return false;
  if(!await yesNo(p,src,TT("Remove "+src.n+" from "+h.c.n+"?","Loại "+src.n+" khỏi "+h.c.n+"?"),p.rem.some(function(x){return hasName(x,"阿笠博士")})))return false;
  takeSet(h.o,h.c,e);return await RS(p,src,ctx,P[0])||true;
};
/* run the Flash of insight of a face-up evidence card (it may leave the evidence) */
async function runHira(p,c,question){
  var hs=(c.fx||[]).filter(function(a){return a.trig==="hira"});
  if(!hs.length||!await yesNo(p,c,question||TT("Activate the Flash of insight of "+c.n+"?","Kích hoạt Tia linh cảm của "+c.n+"?"),true))return false;
  var ctx={fromEvidence:true},at=p.ev.indexOf(c);
  if(at>-1)p.ev.splice(at,1);
  for(var h=0;h<hs.length;h++)if(ready(hs[h],p,c))await runSteps(p,c,hs[h].steps,ctx);
  if(!ctx.claimed&&at>-1)p.ev.splice(Math.min(at,p.ev.length),0,c);
  return true;
}
function hiraOf(list,trait){return list.filter(function(c){return c.hira&&(!trait||(c.jt||[]).indexOf(trait)>-1)})}
SCRIPT.costHira=async function(p,src,ctx,P,Fs,op){
  var list=hiraOf((G.costFlipped||[]).filter(function(c){return p.ev.indexOf(c)>-1}),op.k);
  var c=await chooseCard(p,src,list,TT("Activate the Flash of insight of which card?","Kích hoạt Tia linh cảm của lá nào?"));
  return c?await runHira(p,c):false;
};
SCRIPT.flipHira=async function(p,src,ctx,P,Fs,op){
  var down=p.ev.filter(function(x){return !x.up});if(!down.length)return false;
  var c=await pickHidden(p,src,down,TT("Turn which evidence face up?","Lật ngửa chứng cứ nào?"),TT("None","Không"));if(!c)return false;
  c.up=true;log(c.n+TT(" is turned face up."," được lật ngửa."));
  if(hiraOf([c],op.k).length)await runHira(p,c);
  return true;
};
SCRIPT.sceneHira=async function(p,src,ctx,P,Fs){
  var c=await chooseCard(p,src,p.scene.filter(function(x){return match(x,p,Fs[0],p,src)&&(x.fx||[]).some(function(a){return a.trig==="hira"})}),TT("Activate whose Flash of insight?","Kích hoạt Tia linh cảm của ai?"));
  if(!c)return false;
  var hs=c.fx.filter(function(a){return a.trig==="hira"});for(var i=0;i<hs.length;i++)if(ready(hs[i],p,c))await runSteps(p,c,hs[i].steps,{});
  return true;
};
SCRIPT.noHira=async function(p){G.noHira=1-p.i;return true};
SCRIPT.swapAssault=async function(p,src,ctx,P){
  if(p.scene.indexOf(src)<0||!await RS(p,src,ctx,P[0]))return false;
  activate(src);src.lostKw=Object.assign(src.lostKw||{},{assaultChar:1});(src.tmpKw=src.tmpKw||{}).assaultCase=1;
  log(src.n+TT(" is active and can now attack the Case instead of characters."," hoạt động và giờ có thể tấn công Vụ án thay vì nhân vật."));return true;
};
SCRIPT.yaibaReset=async function(p,src,ctx,P,Fs){
  var n=p.rem.filter(function(x){return match(x,p,F2(Fs[0],{side:"any"}),p,src)}).length;
  if(n<=14)return await RS(p,src,ctx,P[0]);
  for(var i=1;i<P.length;i++)await RS(p,src,ctx,P[i]);
  return true;
};
SCRIPT.fileLater=async function(p,src){(p.delayed=p.delayed||[]).push({when:"end",steps:[{op:"script",id:"fileAdd2"}],src:src});return true};
SCRIPT.fileAdd2=async function(p){if(p.file.length>5)return false;for(var i=0;i<2&&p.deck.length;i++)p.file.push(takeTop(p));log(nm(p.i)+TT(" put"+(p.i?"s":"")+" 2 cards in the FILE area."," đặt 2 lá vào Khu FILE."));return true};
SCRIPT.evPunishMR=async function(p,src,ctx,P){
  await RS(p,src,ctx,P[0]);ctx.that=null;await RS(p,src,ctx,P[1]);
  if(ctx.that&&ctx.that.c.mr){var o=foe(p),c=takeTop(o);if(c){c.up=true;o.ev.push(c);log(nm(o.i)+TT(" gain"+(o.i?"s":"")+" 1 face-up evidence."," nhận 1 chứng cứ ngửa."))}}
  return true;
};
SCRIPT.flipBoth=async function(p,src){
  var o=foe(p),a=p.ev.filter(function(x){return !x.up}),b=o.ev.filter(function(x){return !x.up}),n=0;
  if(a.length){var c=await pickHidden(p,src,a,TT("Turn which of your evidence face up?","Lật ngửa chứng cứ nào của bạn?"))||a[0];c.up=true;n++}
  if(b.length){var d=await pickHidden(p,src,b,TT("Turn which opposing evidence face up?","Lật ngửa chứng cứ nào của đối thủ?"))||b[0];d.up=true;n++}
  if(n)log(TT(n+" evidence turned face up.","Lật ngửa "+n+" chứng cứ."));
  if(n===2&&p.scene.indexOf(src)>-1)await applyVerbs(p,src,{c:src,o:p},[{v:"ap",n:1000}]);
  return n>0;
};
SCRIPT.allTrait=async function(p,src,ctx,P,Fs,op){p.allTrait=op.k;log(TT("This turn, all your characters have a new trait.","Lượt này, mọi nhân vật của bạn có thêm đặc điểm."));return true};
SCRIPT.ginSwap=async function(p,src,ctx,P,Fs){
  if(p.hand.indexOf(src)<0)return false;
  var list=p.scene.filter(function(x){return match(x,p,Fs[0],p,src)});if(!list.length)return false;
  var v=await pick(p.i,src.n,TT("Remove which character?","Loại nhân vật nào?"),list.map(function(x){return {l:x.n,v:x.uid}}),list.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);
  var x=list.find(function(y){return y.uid===v})||list[0];await removeChar(p,x,src.n);
  await enterChar(p,src,{sleep:true});p.banName="ジン";return true;
};
SCRIPT.discardLvDraw=async function(p,src,ctx,P,Fs,op){
  var o=foe(p);if(!o.hand.length)return false;
  await discardN(o,src,1);var c=G.lastDiscard;
  if(c&&c.lv<=op.k){draw(p,1);log(nm(p.i)+TT(" draw"+(p.i?"s":"")+" 1 card."," rút 1 lá."))}
  return true;
};
SCOST.kidToTop={
  list:function(p){return p.hand.filter(function(x){return hasName(x,"怪盗キッド")})},
  can:function(p){return this.list(p).length>0},
  pay:async function(p,c){var x=await chooseCard(p,c,this.list(p),TT("Cost: reveal which card and put it on top of your deck?","Chi phí: lật lá nào và đặt lên đầu bộ bài?"),false)||this.list(p)[0];p.hand.splice(p.hand.indexOf(x),1);p.deck.push(x);G.costShown.push(x);log(TT("Revealed: ","Lật: ")+x.n+".")}
};
function unsetCount(p,down){var n=0;p.scene.forEach(function(x){(x.under||[]).forEach(function(u){if(!down||!u.up)n++})});return n}
function discardOrUnset(down){return {
  can:function(p){return p.hand.length>0||unsetCount(p,down)>0},
  pay:async function(p,c){
    var useSet=!p.hand.length||(unsetCount(p,down)>0&&await pick(p.i,c.n,TT("Cost: which one?","Chi phí: chọn cách nào?"),[{l:TT("Remove a card from hand","Loại 1 lá trên tay"),v:false},{l:TT("Remove a set card","Loại 1 lá được gắn"),v:true}],p.hand.length<3));
    if(useSet)await runOp(p,c,{op:"unset",who:"own",down:down,n:1},{});else await discardN(p,c,1);
  }
}}
SCOST.discardOrUnset=discardOrUnset(false);
SCOST.discardOrUnsetDown=discardOrUnset(true);
SCOST.lpMinus2={can:function(){return true},pay:async function(p,c){c.lpm=(c.lpm||0)-2;log(c.n+" LP -2.")}};
SCOST.flip1={
  can:function(p){return p.ev.some(function(x){return !x.up})},
  pay:async function(p){var x=p.ev.filter(function(y){return !y.up}).pop();x.up=true;G.costFlipped.push(x)}
};
SCOST.sleepSameTrait={
  list:function(p,c){return p.scene.filter(function(x){return x.state==="active"&&(x===c||(x.jt||[]).some(function(t){return (c.jt||[]).indexOf(t)>-1}))})},
  can:function(p,c){return this.list(p,c).length>0},
  pay:async function(p,c){var l=this.list(p,c),v=await pick(p.i,c.n,TT("Cost: sleep which character?","Chi phí: cho nhân vật nào ngủ?"),l.map(function(x){return {l:x.n,v:x.uid}}),l.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);var x=l.find(function(y){return y.uid===v})||l[0];x.state="sleep";slept(x);hit(x,"sleep")}
};
SCOND.lowLp=function(p){return p.scene.length>=3&&p.scene.reduce(function(t,x){return t+lpOf(x)},0)<=2};
SCOND.inHand=function(p,src){return p.hand.indexOf(src)>-1};

async function attachEvent(p,src,host){
  var fit=(src.fx||[]).filter(function(a){return a.trig==="attached"&&match(host.c,host.o,a.who,p,src)});
  putSet(host.c,src,true);log(src.n+TT(" is set on "," được gắn vào ")+host.c.n+".");
  for(var i=0;i<fit.length;i++)await runAbility(p,src,fit[i],{that:host});
}
async function shownFromHand(p,list){var l=p.scene.slice();for(var i=0;i<l.length;i++)if(p.scene.indexOf(l[i])>-1)await trigger(p,l[i],"shown",{shown:list})}
SCRIPT.costPerAp=async function(p,src,ctx,P,Fs,op){
  var n=(G.costHits||[]).filter(function(h){return h.verb==="remove"&&match(h.c,p,F2(Fs[0],{side:"any"}),p,src)}).length;
  if(n&&p.scene.indexOf(src)>-1)await applyVerbs(p,src,{c:src,o:p},[{v:"ap",n:op.k*n}]);
  await RS(p,src,ctx,P[0]);return true;
};
SCRIPT.drawDiscardColors=async function(p,src,ctx,P,Fs){
  draw(p,2);log(nm(p.i)+TT(" draw"+(p.i?"s":"")+" 2 cards."," rút 2 lá."));
  var gone=[];for(var i=0;i<2&&p.hand.length;i++){await removeHandCard(p,src.n+TT(": remove 1 card from hand",": loại bỏ 1 lá trên tay"));gone.push(p.rem[p.rem.length-1])}
  var f=F2(Fs[0],{side:"any"});
  if(gone.length===2&&gone.every(function(x){return x.t==="c"&&match(x,p,f,p,src)})&&!shares(gone[0],gone[1]))return await RS(p,src,ctx,P[0])||true;
  return true;
};
SCRIPT.oppNameBottom=async function(p,src,ctx,P,Fs){
  ctx.that=null;var o=foe(p);
  await tgt(p,src,ctx,Fs[0],1,[{v:"bottom"}]);
  var gone=ctx.that&&ctx.that.c;if(!gone)return false;
  var c=await chooseCard(p,src,o.rem.filter(function(x){return x.t==="c"&&namesOf(gone,false).some(function(n){return hasName(x,n)})}),TT("Also put a card with the same name from their Remove area on the bottom of their deck?","Đặt thêm 1 lá cùng tên từ Khu loại bỏ của đối thủ xuống đáy bộ bài?"));
  if(c){o.rem.splice(o.rem.indexOf(c),1);remLeft(o,c);o.deck.unshift(c);log(c.n+TT(" goes to the bottom of the deck."," xuống đáy bộ bài."))}
  return true;
};
SCRIPT.rps=async function(p,src,ctx,P){
  var H=[TT("Rock","Búa"),TT("Paper","Bao"),TT("Scissors","Kéo")],res=0,guard=0;
  while(!res&&guard++<10){
    var a=isHuman(p.i)?await pick(p.i,src.n,TT("Rock, paper, scissors!","Oẳn tù tì!"),H.map(function(h,i){return {l:h,v:i}}),rnd(3)):rnd(3);
    var b=isHuman(1-p.i)?await pick(1-p.i,src.n,TT("Rock, paper, scissors!","Oẳn tù tì!"),H.map(function(h,i){return {l:h,v:i}}),rnd(3)):rnd(3);
    log(nm(p.i)+": "+H[a]+" — "+nm(1-p.i)+": "+H[b]+".");
    res=a===b?0:((a-b+3)%3===1?1:-1);
  }
  return await RS(p,src,ctx,res>=0?P[0]:P[1]);
};
SCRIPT.sleepDiscard=async function(p,src,ctx,P,Fs){
  var list=p.scene.filter(function(x){return x.state==="active"&&match(x,p,Fs[0],p,src)});
  if(!list.length||!p.hand.length)return false;
  var c=await chooseCard(p,src,list,TT("Sleep a character and remove a card from hand to use this?","Cho 1 nhân vật ngủ và loại 1 lá trên tay để dùng hiệu ứng?"),TT("Do not use","Không dùng"));
  if(!c)return false;
  c.state="sleep";slept(c);hit(c,"sleep");log(c.n+TT(" falls asleep."," đi ngủ."));
  await discardN(p,src,1);
  await RS(p,src,ctx,P[0]);
  if(match(c,p,Fs[1],p,src))await RS(p,src,ctx,P[1]);
  return true;
};
SCRIPT.costRef=async function(p,src,ctx,P,Fs,op){
  var hs=(G.costHits||[]).filter(function(h){return h.verb===op.k.verb});if(!hs.length)return false;
  var x=hs[hs.length-1].c,n=op.k.at==="ap"?apOf(x,p):(x.state?lvOf(x):x.lv);
  var f=F2(Fs[0],op.k.at==="ap"?{apMax:n}:{lvMax:n});
  return await tgt(p,src,ctx,f,1,[{v:op.k.v}]);
};
async function digFor(p,src,ok){
  var seen=[],got=null;
  while(p.deck.length&&!got){var x=p.deck.pop();if(ok(x))got=x;else seen.push(x)}
  p.deck=shuffle(seen.concat(p.deck)); /* "...and shuffle your deck" */
  if(got){log(nm(p.i)+TT(" reveal"+(p.i?"s":"")+" cards until "+got.n+" and take"+(p.i?"s":"")+" it."," lật bài đến khi gặp "+got.n+" và lấy nó."));p.hand.push(got)}
  if(!p.deck.length)refresh(p);
  return got;
}
SCRIPT.digAny=async function(p,src,ctx,P,Fs){
  var got=await digFor(p,src,function(x){return Fs.some(function(f){return match(x,p,F2(f,{side:"any"}),p,src)})});
  if(got)await RS(p,src,ctx,P[0]);return !!got;
};
SCRIPT.digNamed=async function(p,src,ctx,P,Fs,op){
  var name=await pick(p.i,src.n,TT("Name one of these.","Chọn một tên."),op.k.map(function(n){var c=deckPool(p).find(function(x){return hasName(x,n)});return {l:c?c.n:n,v:n}}),op.k[0]);
  return !!await digFor(p,src,function(x){return hasName(x,name)});
};
SCRIPT.remOrPA=async function(p,src,ctx,P,Fs,op){
  var f=F2(Fs[0],{side:"any",zone:"hand"}),pool=p.rem.filter(function(x){return match(x,p,f,p,src)}).concat(p.pa.filter(function(x){return !x.mrPA&&match(x,p,f,p,src)}));
  if(op.k==="enterSelfGone"){if(p.scene.indexOf(src)<0)return false;await removeChar(p,src,src.n);pool=pool.filter(function(x){return x.t!=="e"})}
  var c=await chooseCard(p,src,pool,op.k==="toHand"?TT("Add which card to your hand?","Đưa lá nào lên tay?"):TT("Enter which character?","Cho nhân vật nào vào sân?"));
  if(!c)return false;
  var zone=p.rem.indexOf(c)>-1?p.rem:p.pa;zone.splice(zone.indexOf(c),1);if(zone===p.rem)remLeft(p,c);
  if(op.k==="toHand"){p.hand.push(c.base||c);log(c.n+TT(" is added to hand."," được đưa lên tay."));return true}
  if(!await enterChar(p,c.base||c,{keepHand:true})){p.rem.push(c.base||c);return false}
  return true;
};
SCRIPT.b07076=async function(p,src,ctx,P){
  var w=await pick(p.i,src.n,TT("Choose one.","Chọn một."),[{l:TT("Remove cards until you have 2 in hand, then remove characters whose levels add up to no more than theirs","Loại bài đến khi còn 2 lá trên tay, rồi loại các nhân vật có tổng cấp không quá tổng cấp đã loại"),v:0},{l:TT("Remove your whole hand, draw 4; the opponent cannot use Cut-in or Disguise this turn","Loại cả tay, rút 4; đối thủ không thể dùng Cut-in hay Cải trang trong lượt này"),v:1}],p.hand.length>4?0:1);
  if(w===1){while(p.hand.length)p.rem.push(p.hand.pop());draw(p,4);log(nm(p.i)+TT(" remove"+(p.i?"s":"")+" their hand and draw"+(p.i?"s":"")+" 4."," loại cả tay và rút 4."));await RS(p,src,ctx,P[1]);return true}
  var sum=0;while(p.hand.length>2){await removeHandCard(p,src.n+TT(": remove 1 card from hand",": loại bỏ 1 lá trên tay"));sum+=p.rem[p.rem.length-1].lv||0}
  var left=sum,picked=[];
  for(var i=0;i<2;i++){ctx.that=null;if(!await runTarget(p,src,{f:F2(P[0][0].f,{lvMax:left}),n:1,list:[{v:"remove"}],skip:picked},ctx)||!ctx.that)break;picked.push(ctx.that.c);left-=lvOf(ctx.that.c)}
  return true;
};
SCRIPT.runChoose=async function(p,src,ctx,P,Fs,op){
  await RS(p,src,ctx,P[0]);
  var hasHand=handMatch(p,src,P[1][0].f).some(function(x){return x.t==="c"});
  var w=hasHand?await pick(p.i,src.n,TT("Choose one.","Chọn một."),[{l:label(op.texts[1],P[1]),v:1},{l:label(op.texts[2],P[2]),v:2}],1):2;
  await RS(p,src,ctx,P[w]);return true;
};
SCRIPT.perFlip=async function(p,src,ctx,P,Fs,op){
  var n=(G.costFlipped||[]).length;if(!n)return false;
  return await tgt(p,src,ctx,Fs[0],1,[{v:"ap",n:op.k*n}]);
};
SCRIPT.discardAnyDraw=async function(p,src,ctx,P,Fs){
  var n=0,f=F2(Fs[0],{side:"any",zone:"hand"});
  while(true){
    var l=p.hand.filter(function(x){return match(x,p,f,p,src)});
    if(!isHuman(p.i))l=l.filter(function(x){return cutGuess(x,p,null)<2000});
    var c=await chooseCard(p,src,l,TT("Remove a card to draw a new one?","Loại 1 lá để rút lá mới?"),TT("Stop","Dừng"));
    if(!c)break;p.hand.splice(p.hand.indexOf(c),1);p.rem.push(c);n++;
  }
  if(n){draw(p,n);log(nm(p.i)+TT(" replace"+(p.i?"s ":" ")+n+" card(s)."," đổi "+n+" lá."))}
  return n>0;
};
SCRIPT.millPerChar=async function(p,src,ctx,P,Fs,op){
  await RS(p,src,ctx,P[0]);await RS(p,src,ctx,P[1]);
  var n=op.k*(G.p[0].scene.length+G.p[1].scene.length);
  if(n){millTop(p,n);if(!p.deck.length)refresh(p);log(nm(p.i)+TT(" remove"+(p.i?"s ":" ")+n+" cards from the deck."," loại "+n+" lá từ bộ bài."))}
  return true;
};
SCRIPT.removeMillLv=async function(p,src,ctx,P,Fs){
  ctx.that=null;if(!await tgt(p,src,ctx,Fs[0],1,[{v:"remove"}])||!ctx.that)return false;
  var n=ctx.that.c.lv||0;if(n){millTop(p,n);if(!p.deck.length)refresh(p);log(nm(p.i)+TT(" remove"+(p.i?"s ":" ")+n+" cards from the deck."," loại "+n+" lá từ bộ bài."))}
  return true;
};
SCRIPT.remUnderOwn=async function(p,src,ctx,P,Fs){
  var c=await chooseCard(p,src,p.rem.filter(function(x){return match(x,p,Fs[0],p,src)}),TT("Stack which character from your Remove area?","Chọn nhân vật nào từ Khu loại bỏ để đặt dưới?"));
  if(!c)return false;
  var hosts=p.scene.filter(function(x){return match(x,p,Fs[1],p,src)});if(!hosts.length)return false;
  var hv=await pick(p.i,src.n,TT("Stack it under which character?","Đặt dưới nhân vật nào?"),hosts.map(function(x){return {l:x.n,v:x.uid}}),hosts.slice().sort(function(a,b){return val(b,p)-val(a,p)})[0].uid);
  var h=hosts.find(function(x){return x.uid===hv})||hosts[0];
  p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);putStack(h,c);log(c.n+TT(" is stacked under "," được đặt dưới ")+h.n+".");
  ctx.that={c:h,o:p};
  if(P[0])await RS(p,src,ctx,P[0]);
  return true;
};
SCRIPT.foePickUnder=async function(p,src,ctx,P,Fs){
  var gone=(G.costMoved||[]).filter(function(x){return x.t==="c"&&p.rem.indexOf(x)>-1});if(!gone.length)return false;
  var o=foe(p),v=await pick(o.i,src.n,TT("Choose one of these cards.","Chọn một trong các lá này."),gone.map(function(x){return {l:x.n,v:x.uid}}),gone.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0].uid);
  var c=gone.find(function(x){return x.uid===v})||gone[0];
  if(!match(c,p,F2(Fs[0],{side:"any",zone:"any"}),p,src))return true;
  p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);
  if(!await enterChar(p,c,{keepHand:true})){p.rem.push(c);return true}
  if(p.scene.indexOf(src)>-1)await removeChar(p,src,src.n);
  await discardN(p,src,1);return true;
};
SCRIPT.bothRemToDeck=async function(p,src,ctx,P){
  if(!await RS(p,src,ctx,P[0]))return false;
  G.p.forEach(function(q){q.rem.forEach(function(x){remLeft(q,x)});q.deck=shuffle(q.rem.splice(0).concat(q.deck))});
  log(TT("Both players shuffle their Remove areas into their decks.","Cả hai người chơi xáo Khu loại bỏ vào bộ bài."));return true;
};
SCRIPT.flipMatch=async function(p,src){
  var mine=p.ev.filter(function(x){return !x.up}),n=0;
  for(var i=0;i<mine.length;i++){var c=await pickHidden(p,src,mine.filter(function(x){return !x.up}),TT("Turn one of your evidence face up?","Lật ngửa 1 chứng cứ của bạn?"),TT("Stop","Dừng"));if(!c)break;c.up=true;n++}
  var o=foe(p),theirs=n?o.ev.filter(function(x){return !x.up}).slice(-n):[];
  theirs.forEach(function(x){x.up=true});
  log(TT(n+" of your evidence and "+theirs.length+" opposing evidence turned face up.",n+" chứng cứ của bạn và "+theirs.length+" chứng cứ đối thủ được lật ngửa."));
  return n>0;
};
SCRIPT.setPerChar=async function(p,src){
  if(p.scene.indexOf(src)<0)return false;
  var n=p.scene.length;for(var i=0;i<n&&p.deck.length;i++)putSet(src,takeTop(p),false);
  log(TT(n+" card(s) set on "+src.n+".",n+" lá được gắn vào "+src.n+"."));return true;
};
SCRIPT.pickDown=async function(p,src,ctx){
  ctx.that=null;var o=foe(p);
  var t=await pickChar(p.i,src.n,TT("Choose an opposing character.","Chọn 1 nhân vật đối thủ."),function(x,q){return q===o&&!untargetable(x,q,p)},"harm");
  if(!t||await chosenBy(t,p,src))return false;
  if(t.c.state==="sleep")await applyVerbs(p,src,t,[{v:"stun"}]);else if(t.c.state==="active")await applyVerbs(p,src,t,[{v:"sleep"}]);
  return true;
};
SCRIPT.lpCheck=async function(p,src,ctx){
  var o=foe(p),top=Math.max.apply(null,p.scene.map(function(x){return lpOf(x)}).concat([-1]));
  var t=await pickChar(p.i,src.n,TT("Choose an opposing character. It is removed if its LP is "+top+" or less.","Chọn 1 nhân vật đối thủ. Nó bị loại nếu LP không quá "+top+"."),function(x,q){return q===o&&!untargetable(x,q,p)},"harm");
  if(!t||await chosenBy(t,p,src))return false;
  if(lpOf(t.c)<=top)await applyVerbs(p,src,t,[{v:"remove"}]);
  return true;
};
SCRIPT.lvDownTarget=async function(p,src,ctx){
  var t=ctx.target;if(!t||t.o.scene.indexOf(t.c)<0)return false;
  await applyVerbs(p,src,t,[{v:"lv",n:-1}]);
  if(lvOf(t.c)<=6&&p.scene.indexOf(src)>-1)await applyVerbs(p,src,{c:src,o:p},[{v:"battle",n:3000}]);
  return true;
};
SCRIPT.wakeActed=async function(p,src,ctx,P,Fs){
  var f=F2(Fs[0]);
  var c=await chooseCard(p,src,p.scene.filter(function(x){return x.state!=="active"&&match(x,p,f,p,src)&&(x.actKinds||{})["actionChar"+G.turn]}),TT("Make which character active?","Cho nhân vật nào hoạt động?"));
  if(!c)return false;activate(c);log(c.n+TT(" is active."," hoạt động."));return true;
};
SCRIPT.searchNotNames=async function(p,src,ctx,P,Fs,op){
  var looked=lookTop(p,3),c=await chooseCard(p,src,looked,TT("Add a card to your hand?","Đưa 1 lá lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c);log(nm(p.i)+TT(" add"+(p.i?"s ":" ")+c.n+" to hand."," đưa "+c.n+" lên tay."))}
  p.rem=p.rem.concat(looked);if(!p.deck.length)refresh(p);
  if(c&&!op.k.some(function(n){return hasName(c,n)}))await discardN(p,src,1);
  return !!c;
};
SCRIPT.remPickCount=async function(p,src,ctx,P,Fs,op){
  var before=(G.hits||[]).length;await RS(p,src,ctx,P[0]);
  var moved=(G.hits||[]).slice(before).filter(function(h){return h.verb==="bottom"}).length;
  if(moved>=op.k)await RS(p,src,ctx,P[1]);return true;
};
SCRIPT.showSum=async function(p,src,ctx,P,Fs){
  var n=(G.costShown||[]).length+countChars(Fs[0],p,src);
  return await tgt(p,src,ctx,F2(Fs[1],{lvMax:n}),1,[{v:"remove"}]);
};
SCRIPT.traitInv=async function(p,src,ctx,P,Fs,op){
  var o=foe(p),count={};deckPool(o).forEach(function(c){(c.jt||[]).forEach(function(t){if(t)count[t]=(count[t]||0)+1})});
  var keys=Object.keys(count).sort(function(a,b){return count[b]-count[a]});if(!keys.length)return false;
  var tr=await pick(p.i,src.n,TT("Name a trait.","Chọn một đặc điểm."),keys.map(function(k){return {l:clean((window.ConanTr&&ConanTr.name(k,LANG))||k),v:k}}),keys[0]);
  await runOp(p,src,{op:"investigate",n:op.k},ctx);
  var n=(ctx.found||[]).filter(function(c){return (c.jt||[]).indexOf(tr)>-1}).length;
  src.foundTurn=G.turn;src.foundN=n;log(TT(n+" card(s) with that trait found.","Phát hiện "+n+" lá có đặc điểm đó."));return true;
};
SCRIPT.borrowLeave=async function(p,src,ctx,P){
  if(!await RS(p,src,ctx,P[0]))return false;
  var c=((G.hits||[]).filter(function(h){return h.verb==="remove"}).pop()||{}).c; /* before drawing, which may refresh the deck */
  await RS(p,src,ctx,P[1]);
  var abs=(c&&c.fx||[]).filter(function(a){return a.trig==="leave"});
  if(abs.length&&await yesNo(p,src,TT("Use the leave-the-Scene ability of "+c.n+"?","Dùng năng lực rời sân của "+c.n+"?"),true))for(var i=0;i<abs.length;i++)await runAbility(p,c,abs[i],{});
  return true;
};
SCOST.under3={
  can:function(p,c){return (c.stack||[]).length>=3},
  pay:async function(p,c){for(var i=0;i<3;i++){var u=c.stack.length>3-i?await chooseCard(p,c,c.stack,TT("Cost: remove which card stacked under "+c.n+"? ("+(i+1)+"/3)","Chi phí: loại lá nào dưới "+c.n+"? ("+(i+1)+"/3)"),false)||c.stack[0]:c.stack[0];c.stack.splice(c.stack.indexOf(u),1);G.costMoved.push(u);p.rem.push(u);hit(u,"remove")}}
};
SCOST.showUnderBlue={
  cards:function(p){return p.hand.filter(function(x){return x.t==="c"&&(x.jt||[]).indexOf("少年探偵団")>-1})},
  hosts:function(p){return p.scene.filter(function(x){return (x.col||[]).indexOf("青")>-1})},
  can:function(p){return this.cards(p).length>0&&this.hosts(p).length>0},
  pay:async function(p,c){var x=await chooseCard(p,c,this.cards(p),TT("Cost: reveal which card?","Chi phí: lật lá nào?"),false)||this.cards(p)[0],hs=this.hosts(p),hv=await pick(p.i,c.n,TT("Stack it under which character?","Đặt dưới nhân vật nào?"),hs.map(function(y){return {l:y.n,v:y.uid}}),hs[0].uid),h=hs.find(function(y){return y.uid===hv})||hs[0];p.hand.splice(p.hand.indexOf(x),1);G.costShown.push(x);hit(x,"show");putStack(h,x);log(x.n+TT(" is stacked under "," được đặt dưới ")+h.n+".")}
};
SCOST.discardTo2={can:function(){return true},pay:async function(p,c){while(p.hand.length>2)await removeHandCard(p,c.n+TT(": remove 1 card from hand",": loại bỏ 1 lá trên tay"))}};
SCOST.selfOrKeishicho={
  list:function(p,c){return p.scene.filter(function(x){return x===c||(lvOf(x)<=7&&((x.jt||[]).concat(statics(x).trait).indexOf("警視庁")>-1))})},
  can:function(p,c){return this.list(p,c).length>0},
  pay:async function(p,c){var l=this.list(p,c),v=await pick(p.i,c.n,TT("Cost: put which character on the bottom of your deck?","Chi phí: đặt nhân vật nào xuống đáy bộ bài?"),l.map(function(x){return {l:x.n,v:x.uid}}),l.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid),x=l.find(function(y){return y.uid===v})||l[0];hit(x,"bottom");leaveScene(p,x);p.deck.unshift(x.base)}
};
SCOST.showPoirot={
  can:function(){return true},
  pay:async function(p,c){var l=p.hand.filter(function(x){return x.t==="c"&&(x.jt||[]).indexOf("喫茶ポアロ")>-1});for(var i=0;i<l.length;i++){if(isHuman(p.i)&&!await yesNo(p,c,TT("Reveal "+l[i].n+"?","Lật "+l[i].n+"?"),true))continue;G.costShown.push(l[i]);hit(l[i],"show")}if(G.costShown.length)log(TT("Revealed: ","Lật: ")+G.costShown.map(function(x){return x.n}).join(", ")+".")}
};

SCRIPT.fileSnipe=async function(p,src,ctx,P){
  var o=foe(p);if(!o.file.length)return false;
  var name=await nameCard(p,src,deckPool(o),TT("Name a card.","Chọn một tên lá bài."));
  var c=o.file.pop();delete c.up;o.rem.push(c);log(TT("The opponent's top FILE card is removed: ","Lá FILE trên cùng của đối thủ bị loại: ")+c.n+".");
  if(o.deck.length)o.file.push(takeTop(o));
  if(name&&hasName(c,name))return await RS(p,src,ctx,P[0])||true;
  return true;
};
SCRIPT.baseLpAll=async function(p,src,ctx,P,Fs){
  var l=p.scene.filter(function(x){return (x.orig?x.orig.lp:x.lp)===0&&match(x,p,Fs[0],p,src)});
  l.forEach(function(x){setBase(x,"lp",1)});if(l.length)log(TT(l.length+" character(s) now have an original LP of 1.",l.length+" nhân vật có LP gốc là 1."));
  return l.length>0;
};
SCRIPT.copyName=async function(p,src,ctx,P){
  G.lastShown=null;if(!await RS(p,src,ctx,P[0])||!G.lastShown||p.scene.indexOf(src)<0)return false;
  src.tmpName=namesOf(G.lastShown[0],false)[0];log(src.n+TT(" takes the name of "," mang tên của ")+G.lastShown[0].n+".");return true;
};
SCRIPT.sameNameCount=async function(p,src,ctx,P){
  var nm0=namesOf(src,true)[0],n=p.scene.filter(function(x){return hasName(x,nm0)}).length;
  if(n>=2)await RS(p,src,ctx,P[0]);
  if(n>=5)await RS(p,src,ctx,P[1]);
  return n>=2;
};
SCRIPT.revealRepeat=async function(p,src,ctx,P,Fs,op){
  var shown=lookTop(p,op.k),f=F2(Fs[0],{side:"any"});
  log(TT("Revealed: ","Lật: ")+shown.map(function(x){return x.n}).join(", ")+".");
  async function one(){var c=await chooseCard(p,src,shown.filter(function(x){return x.t==="c"&&match(x,p,f,p,src)}),TT("Enter a character from the revealed cards?","Cho 1 nhân vật trong các lá đã lật vào sân?"));if(!c)return false;shown.splice(shown.indexOf(c),1);if(!await enterChar(p,c,{keepHand:true}))p.rem.push(c);return true}
  await one();
  for(var i=0;i<3&&p.file.length&&shown.some(function(x){return x.t==="c"&&match(x,p,f,p,src)});i++){
    if(!await yesNo(p,src,TT("Remove your top FILE card to enter another revealed character?","Loại lá FILE trên cùng để cho thêm 1 nhân vật đã lật vào sân?"),p.file.length>5))break;
    p.rem.push(p.file.pop());await one();
  }
  toBottom(p,shown,false);return true;
};
SCRIPT.sleepDiscardRef=async function(p,src,ctx,P,Fs){
  var l=handMatch(p,src,Fs[0]).filter(function(x){return x.t==="c"});
  if(src.state!=="active"||p.scene.indexOf(src)<0||!l.length)return false;
  var c=await chooseCard(p,src,l,TT("Sleep "+src.n+" and remove which card from hand?","Cho "+src.n+" ngủ và loại lá nào trên tay?"),TT("Do not use","Không dùng"));
  if(!c)return false;
  src.state="sleep";slept(src);p.hand.splice(p.hand.indexOf(c),1);p.rem.push(c);hit(c,"remove");log(nm(p.i)+TT(" remove"+(p.i?"s ":" ")+c.n+" from hand."," loại bỏ "+c.n+" từ tay."));
  return await tgt(p,src,ctx,F2(Fs[1],{lvMax:c.lv}),1,[{v:"remove"}])||true;
};
SCRIPT.drawEnterRename=async function(p,src,ctx,P){
  await RS(p,src,ctx,P[0]);ctx.that=null;await RS(p,src,ctx,P[1]);
  var t=ctx.that;if(!t||p.scene.indexOf(t.c)<0)return true;
  var others=p.scene.filter(function(x){return x!==t.c&&lvOf(x)<=8});
  var c=await chooseCard(p,src,others,TT("Give "+t.c.n+" the name of which character?","Cho "+t.c.n+" mang tên của nhân vật nào?"),TT("Keep its name","Giữ tên"));
  if(c){t.c.tmpName=namesOf(c,true)[0];log(t.c.n+TT(" takes the name of "," mang tên của ")+c.n+".")}
  return true;
};
SCRIPT.cutNamed=async function(p,src,ctx,P,Fs,op){
  var m=mineIn(ctx,p);if(!m)return false;
  var count={};p.scene.forEach(function(x){namesOf(x,true).forEach(function(n){count[n]=(count[n]||0)+1})});
  var keys=Object.keys(count).sort(function(a,b){return count[b]-count[a]});if(!keys.length)return false;
  var nmx=await pick(p.i,src.n,TT("Name a card.","Chọn một tên lá bài."),keys.map(function(k){var c=p.scene.find(function(x){return hasName(x,k)});return {l:(c?c.n:k)+" ×"+count[k],v:k}}),keys[0]);
  var n=count[nmx]||0;if(n){m.c.battle=(m.c.battle||0)+op.k*n;log(m.c.n+" AP +"+op.k*n+".")}
  return true;
};
SCRIPT.b09056=async function(p,src,ctx,P,Fs,op){
  if(!await RS(p,src,ctx,P[0]))return false;
  await RS(p,src,ctx,P[1]);
  var w=await pick(p.i,src.n,TT("Choose one.","Chọn một."),[{l:label(op.texts[2],P[2]),v:2},{l:label(op.texts[3],P[3]),v:3}],foe(p).refreshed?2:3);
  await RS(p,src,ctx,P[w]);return true;
};
SCRIPT.remPickAny=async function(p,src,ctx,P,Fs,op){
  var c=await chooseCard(p,src,p.rem.filter(function(x){return Fs.some(function(f){return match(x,p,f,p,src)})}),TT("Add which card to your hand?","Đưa lá nào lên tay?"));
  if(!c)return false;p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);p.hand.push(c);log(c.n+TT(" returns to hand."," được đưa lên tay."));return true;
};
SCRIPT.wakeGale=async function(p){var l=p.scene.filter(function(x){return x.galeTurn===G.turn&&x.state!=="active"});l.forEach(activate);if(l.length)log(TT(l.length+" character(s) wake up.",l.length+" nhân vật tỉnh lại."));return l.length>0};
SCRIPT.nextGale=async function(p){p.nextGale=true;log(TT("The next character you enter this turn counts as entering first for Hasty.","Nhân vật tiếp theo bạn cho vào sân lượt này được tính là vào đầu tiên cho Gió lốc."));return true};
SCRIPT.lookTwoKinds=async function(p,src,ctx,P,Fs,op){
  var looked=lookTop(p,op.k),got=[];
  for(var i=0;i<Fs.length;i++){var f=F2(Fs[i],{side:"any"}),c=await chooseCard(p,src,looked.filter(function(x){return got.indexOf(x)<0&&match(x,p,f,p,src)}),TT("Add a card to your hand?","Đưa 1 lá lên tay?"));if(c)got.push(c)}
  got.forEach(function(c){looked.splice(looked.indexOf(c),1);p.hand.push(c)});
  if(got.length)log(TT("Revealed and added: ","Lật và đưa lên tay: ")+got.map(function(x){return x.n}).join(", ")+".");
  p.rem=p.rem.concat(looked);if(!p.deck.length)refresh(p);
  if(got.length>=2)await discardN(p,src,1);
  return got.length>0;
};
SCRIPT.apEqual=async function(p,src,ctx,P,Fs){if(p.scene.indexOf(src)<0)return false;var ap=apOf(src,p);return await runTarget(p,src,{f:F2(Fs[0],{apMin:ap,apMax:ap,other:true}),n:1,list:[{v:"remove"}]},ctx)};
SCRIPT.culprits=async function(p,src,ctx,P,Fs){
  if(p.partner!=="active"||!p.hand.length||p.file.length<2)return false;
  if(!await yesNo(p,src,TT("Sleep your partner, remove a card from hand and 2 FILE cards?","Cho cộng sự ngủ, loại 1 lá trên tay và 2 lá FILE?"),p.rem.filter(function(x){return match(x,p,Fs[0],p,src)}).length>=3))return false;
  p.partner="sleep";await discardN(p,src,1);p.rem.push(p.file.pop());p.rem.push(p.file.pop());
  var lvs=[];
  for(var i=0;i<5&&p.scene.length<maxScene(p);i++){var c=await chooseCard(p,src,p.rem.filter(function(x){return x.t==="c"&&match(x,p,Fs[0],p,src)&&lvs.indexOf(x.lv)<0}),TT("Enter which Culprit?","Cho Hung thủ nào vào sân?"));if(!c)break;lvs.push(c.lv);p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);if(!await enterChar(p,c,{keepHand:true})){p.rem.push(c);break}}
  p.noHint=true;return true;
};
SCRIPT.culpritWin=async function(p,src){
  p.ev.forEach(function(x){x.up=true});
  var n=p.ev.filter(function(x){return (x.jt||[]).indexOf("犯人")>-1}).length;
  log(TT("All your evidence is turned face up: "+n+" Culprit card(s).","Lật ngửa mọi chứng cứ: "+n+" lá Hung thủ."));
  if(n>=8)endGame(p.i,nm(p.i)+TT(" has 8 or more Culprit cards in evidence."," có từ 8 lá Hung thủ trở lên trong chứng cứ."));
  return true;
};
SCRIPT.digTwin=async function(p,src,ctx,P,Fs){
  var t=await chooseCard(p,src,p.scene.filter(function(x){return match(x,p,Fs[0],p,src)}),TT("Choose a character to look for its twin?","Chọn 1 nhân vật để tìm lá giống nó?"),TT("Do not choose","Không chọn"));
  if(!t)return false;
  var nm0=namesOf(t,true)[0],lv=lvOf(t),seen=[],got=null;
  while(p.deck.length&&!got){var x=p.deck.pop();if(x.t==="c"&&x.lv===lv&&hasName(x,nm0))got=x;else seen.push(x)}
  p.deck=shuffle(seen.concat(p.deck)); /* "...and shuffle your deck" */
  if(got){ctx.that=null;var e=await enterChar(p,got,{keepHand:true});if(!e)p.rem.push(got);else{ctx.that={c:e,o:p};await RS(p,src,ctx,P[0])}}
  if(!p.deck.length)refresh(p);return true;
};
SCRIPT.renameToShown=async function(p,src,ctx,P,Fs){
  var sh=(G.costHits||[]).filter(function(h){return h.verb==="show"}).pop();if(!sh)return false;
  var c=await chooseCard(p,src,p.scene.filter(function(x){return match(x,p,Fs[0],p,src)}),TT("Give which character the revealed card's name?","Cho nhân vật nào mang tên lá đã lật?"));
  if(!c)return false;c.tmpName=namesOf(sh.c,false)[0];log(c.n+TT(" takes the name of "," mang tên của ")+sh.c.n+".");return true;
};
SCRIPT.millTwin=async function(p,src,ctx,P,Fs){
  ctx.that=null;if(!await tgt(p,src,ctx,Fs[0],1,[{v:"remove"}])||!ctx.that)return false;
  var o=foe(p),nm0=namesOf(ctx.that.c,false)[0],n=0,stop=false;
  while(o.deck.length&&n<10&&!stop){var c=o.deck.pop();o.rem.push(c);n++;if(c.t==="c"&&hasName(c,nm0))stop=true}
  log(nm(o.i)+TT(" reveal"+(o.i?"s ":" ")+"and remove "+n+" card(s)."," lật và loại "+n+" lá."));
  if(!o.deck.length)refresh(o);return true;
};
SCRIPT.drawThenPay=async function(p,src){
  draw(p,1);log(nm(p.i)+TT(" draw"+(p.i?"s":"")+" 1 card."," rút 1 lá."));
  var onScene=p.scene.indexOf(src)>-1;
  if(!onScene||await pick(p.i,src.n,TT("Remove a card from your hand, or remove "+src.n+"?","Loại 1 lá trên tay, hay loại "+src.n+"?"),[{l:TT("Remove a card from hand","Loại 1 lá trên tay"),v:true},{l:TT("Remove "+src.n,"Loại "+src.n),v:false}],true))await discardN(p,src,1);
  else await removeChar(p,src,src.n);
  return true;
};
SCRIPT.nameCountLook=async function(p,src){
  var count={};p.scene.forEach(function(x){namesOf(x,true).forEach(function(n){count[n]=(count[n]||0)+1})});
  var keys=Object.keys(count).sort(function(a,b){return count[b]-count[a]});if(!keys.length)return false;
  var nmx=await pick(p.i,src.n,TT("Name a card.","Chọn một tên lá bài."),keys.map(function(k){var c=p.scene.find(function(x){return hasName(x,k)});return {l:(c?c.n:k)+" ×"+count[k],v:k}}),keys[0]);
  var looked=lookTop(p,count[nmx]||0),c=await chooseCard(p,src,looked.filter(function(x){return x.t==="c"&&hasName(x,nmx)}),TT("Add it to your hand?","Đưa lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c);log(nm(p.i)+TT(" reveal"+(p.i?"s":"")+" and add "+c.n+" to hand."," lật và đưa "+c.n+" lên tay."))}
  toBottom(p,looked,false);return !!c;
};
SCOST.stackYellowPolice={
  list:function(p,c){return p.scene.filter(function(x){return x!==c&&lvOf(x)>=6&&(x.col||[]).indexOf("黄")>-1&&(x.jt||[]).concat(statics(x).trait).indexOf("警察")>-1})},
  can:function(p,c){return this.list(p,c).length>0},
  pay:async function(p,c){var l=this.list(p,c),v=await pick(p.i,c.n,TT("Cost: stack which character under "+c.n+"?","Chi phí: đặt nhân vật nào dưới "+c.n+"?"),l.map(function(x){return {l:x.n,v:x.uid}}),l.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid),x=l.find(function(y){return y.uid===v})||l[0];leaveScene(p,x);putStack(c,x.base);settleMR()}
};
SCOST.discardKanagawa={
  list:function(p){return p.hand.filter(function(x){return x.t==="c"&&((x.jt||[]).indexOf("神奈川県警")>-1||(x.fx||[]).some(function(a){return a.conds&&a.conds.some(function(k){return k.c==="gale"})}))})},
  can:function(p){return this.list(p).length>0},
  pay:async function(p,c){var x=await chooseCard(p,c,this.list(p),TT("Cost: remove which card from hand?","Chi phí: loại lá nào trên tay?"),false)||this.list(p)[0];p.hand.splice(p.hand.indexOf(x),1);p.rem.push(x);hit(x,"remove")}
};
SCOST.millAll={can:function(p){return p.deck.length>0},pay:async function(p){millTop(p,p.deck.length);refresh(p)}};
SCOND.guardedTurn=function(p,src){return src.guardedTurn===G.turn};

async function paStageCheck(){
  for(var qi=0;qi<2;qi++){
    var q=G.p[qi];if(!q.paStage||!q.paStage.length)continue;
    var due=q.paStage.filter(function(x){return x.turn===G.turn});q.paStage=q.paStage.filter(function(x){return x.turn!==G.turn});
    for(var i=0;i<due.length;i++){
      var c=due[i].card,at=q.pa.indexOf(c);if(at<0)continue;
      q.pa.splice(at,1);
      if(q.scene.length<maxScene(q)&&await pick(q.i,c.n,TT("Enter "+c.n+" from the Partner area? If not, it goes to the Remove area.","Cho "+c.n+" vào sân từ khu Cộng sự? Nếu không, nó vào Khu loại bỏ."),[{l:TT("Enter it","Cho vào sân"),v:true},{l:TT("No","Không"),v:false}],true)){if(!await enterChar(q,c,{keepHand:true}))q.rem.push(c)}
      else{q.rem.push(c);log(c.n+TT(" moves to the Remove area."," chuyển vào Khu loại bỏ."))}
    }
  }
}
SCRIPT.thirdUse=async function(p,src,ctx,P){
  if(src.useTurn!==G.turn){src.useTurn=G.turn;src.useN=0}
  src.useN++;await RS(p,src,ctx,P[0]);
  if(src.useN===3)await RS(p,src,ctx,P[1]);
  return true;
};
SCRIPT.attachFromHand=async function(p,src,ctx,P,Fs){
  if(p.hand.indexOf(src)<0)return false;
  var hs=p.scene.filter(function(x){return match(x,p,Fs[0],p,src)});if(!hs.length)return false;
  var hv=await pick(p.i,src.n,TT("Set this Event on which character?","Gắn Sự kiện này vào nhân vật nào?"),hs.map(function(x){return {l:x.n,v:x.uid}}),hs[0].uid);
  var h=hs.find(function(x){return x.uid===hv})||hs[0];
  p.hand.splice(p.hand.indexOf(src),1);await attachEvent(p,src,{c:h,o:p});return true;
};
SCRIPT.unsetRef=async function(p,src,ctx,P,Fs){
  var before=(G.hits||[]).length;
  if(!await runOp(p,src,{op:"unset",who:"any",down:true,n:1,opt:true},ctx))return false;
  var h=(G.hits||[]).slice(before).filter(function(x){return x.verb==="remove"}).pop();if(!h)return true;
  return await tgt(p,src,ctx,F2(Fs[0],{lvMax:h.c.lv||0}),1,[{v:"remove"}])||true;
};
SCRIPT.contactWith=async function(p,src,ctx,P,Fs){
  var o=foe(p),t=await chooseCard(p,src,o.scene.filter(function(x){return match(x,o,Fs[0],p,src)&&!untargetable(x,o,p)}),TT("Start a Contact with which opposing character?","Cho Tiếp xúc với nhân vật đối thủ nào?"));
  if(!t)return false;
  var m=await chooseCard(p,src,p.scene.filter(function(x){return match(x,p,Fs[1],p,src)}),TT("Which of your sleeping characters takes part?","Nhân vật đang ngủ nào của bạn tham gia?"));
  if(!m)return false;
  await contact(p.i,m,t);return true;
};
SCRIPT.remToPAorHand=async function(p,src,ctx,P,Fs,op){
  if(!holds(op.qs[0],p,src,ctx))return false;
  var c=await chooseCard(p,src,p.rem.filter(function(x){return match(x,p,Fs[0],p,src)}),TT("Choose an Event from your Remove area.","Chọn 1 Sự kiện từ Khu loại bỏ."));
  if(!c)return false;
  p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);
  if(await pick(p.i,src.n,c.n+TT(": move it to the Partner area or your hand?",": chuyển vào khu Cộng sự hay lên tay?"),[{l:TT("Hand","Lên tay"),v:true},{l:TT("Partner area","Khu Cộng sự"),v:false}],true))p.hand.push(c);else p.pa.push(c);
  return true;
};
SCRIPT.cutHandBoost=async function(p,src,ctx,P,Fs,op){
  if(p.hand.length>2)return false;var m=mineIn(ctx,p);if(!m)return false;
  m.c.battle=(m.c.battle||0)+op.k;log(m.c.n+" AP +"+op.k+".");return true;
};
SCRIPT.b10060=async function(p,src,ctx,P,Fs){
  ctx.that=null;await RS(p,src,ctx,P[0]);var t=ctx.that;if(!t||p.scene.indexOf(t.c)<0)return true;
  var w=await pick(p.i,src.n,TT("Choose one.","Chọn một."),[{l:TT("Sleep "+t.c.n+" to remove a character of its level or lower","Cho "+t.c.n+" ngủ để loại 1 nhân vật cấp không cao hơn"),v:0},{l:TT("Give "+t.c.n+" Assault (case) this turn","Cho "+t.c.n+" Đột kích (vụ án) trong lượt này"),v:1}],t.c.state==="active"&&!t.c.fresh?1:0);
  if(w===1){await applyVerbs(p,src,t,[{v:"kw",kw:"assaultCase"}]);return true}
  if(t.c.state!=="active"||!await yesNo(p,src,TT("Sleep "+t.c.n+"?","Cho "+t.c.n+" ngủ?"),true))return true;
  t.c.state="sleep";slept(t.c);
  await tgt(p,src,ctx,F2(Fs[0],{lvMax:lvOf(t.c)}),1,[{v:"remove"}]);return true;
};
SCRIPT.remHandLvMin=async function(p,src,ctx,P,Fs){
  var c=await chooseCard(p,src,p.rem.filter(function(x){return match(x,p,F2(Fs[0],{side:"any"}),p,src)}),TT("Add which card to your hand?","Đưa lá nào lên tay?"));
  if(!c)return false;p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);p.hand.push(c);log(c.n+TT(" returns to hand."," được đưa lên tay."));
  return await tgt(p,src,ctx,F2(Fs[1],{lvMin:c.lv}),1,[{v:"remove"}])||true;
};
SCRIPT.forceBottom=async function(p,src,ctx,P,Fs){
  var l=p.scene.filter(function(x){return match(x,p,Fs[0],p,src)});if(!l.length)return false;
  var v=await pick(p.i,src.n,TT("Put which of your characters on the bottom of your deck?","Đặt nhân vật nào của bạn xuống đáy bộ bài?"),l.map(function(x){return {l:x.n,v:x.uid}}),l.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);
  var x=l.find(function(y){return y.uid===v})||l[0];await applyVerbs(p,src,{c:x,o:p},[{v:"bottom"}]);return true;
};
SCRIPT.cutEnterSelfIf=async function(p,src,ctx,P,Fs){
  var m=ctx.mine;if(!m||!match(m.c,m.o,F2(Fs[0],{side:"any"}),p,src))return false;
  var at=p.rem.indexOf(src);if(at<0||p.scene.length>=maxScene(p))return false;
  p.rem.splice(at,1);remLeft(p,src);var e=await enterChar(p,src,{keepHand:true});if(!e){p.rem.push(src);return false}
  e.byCut=G.turn;return true;
};
SCRIPT.removeFoePA=async function(p,src){
  var o=foe(p),c=await chooseCard(p,src,o.pa.slice(),TT("Remove which card from the opponent's Partner area?","Loại lá nào khỏi khu Cộng sự của đối thủ?"));
  if(!c)return false;o.pa.splice(o.pa.indexOf(c),1);o.rem.push(c.base||c);log(c.n+TT(" is removed from the Partner area."," bị loại khỏi khu Cộng sự."));return true;
};
SCRIPT.b10096=async function(p,src,ctx,P,Fs,op){
  var before=(G.hits||[]).length;
  if(!await RS(p,src,ctx,P[0]))return false;
  var n=(G.hits||[]).slice(before).filter(function(h){return h.verb==="remove"&&match(h.c,p,F2(Fs[0],{side:"any"}),p,src)}).length;
  if(n>=3){await RS(p,src,ctx,P[1]);await RS(p,src,ctx,P[2]);return true}
  if(n>=1){var w=await pick(p.i,src.n,TT("Choose one.","Chọn một."),[{l:label(op.texts[1],P[1]),v:1},{l:label(op.texts[2],P[2]),v:2}],1);await RS(p,src,ctx,P[w])}
  return true;
};
SCRIPT.lookPer=async function(p,src,ctx,P,Fs){
  var n=countChars(Fs[0],p,src);if(!n)return false;
  var looked=lookTop(p,n),c=await chooseCard(p,src,looked,TT("Add a card to your hand?","Đưa 1 lá lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c)}
  toBottom(p,looked,false);return true;
};
SCRIPT.pick3Split=async function(p,src,ctx,P,Fs){
  var chosen=[];
  for(var i=0;i<3;i++){var c=await chooseCard(p,src,p.rem.filter(function(x){return x.t==="c"&&chosen.indexOf(x)<0&&match(x,p,Fs[0],p,src)&&!chosen.some(function(y){return namesOf(y,false)[0]===namesOf(x,false)[0]})}),TT("Choose a character from your Remove area ("+(i+1)+"/3).","Chọn 1 nhân vật từ Khu loại bỏ ("+(i+1)+"/3)."));if(!c)break;chosen.push(c)}
  if(!chosen.length)return false;
  chosen.forEach(function(c){p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c)});
  var left=chosen.slice();
  for(var k=0;k<2&&left.length;k++){
    var e=await chooseCard(p,src,left,k===0?TT("Enter which one (active)?","Cho lá nào vào sân (hoạt động)?"):TT("Enter which one asleep?","Cho lá nào vào sân (ngủ)?"),TT("None","Không"));
    if(!e)continue;left.splice(left.indexOf(e),1);if(!await enterChar(p,e,{keepHand:true,sleep:k===1}))p.hand.push(e);
  }
  left.forEach(function(c){p.hand.push(c)});return true;
};
SCRIPT.reveal3Split=async function(p,src,ctx,P,Fs){
  var shown=lookTop(p,3);if(!shown.length)return false;
  log(TT("Revealed: ","Lật: ")+shown.map(function(x){return x.n}).join(", ")+".");
  var hit0=shown.some(function(x){return x.t==="c"&&match(x,p,F2(Fs[0],{side:"any"}),p,src)});
  var a=await chooseCard(p,src,shown,TT("Add which card to your hand?","Đưa lá nào lên tay?"))||shown[0];shown.splice(shown.indexOf(a),1);p.hand.push(a);
  if(shown.length){var b=await chooseCard(p,src,shown,TT("Move which card to the Remove area?","Chuyển lá nào vào Khu loại bỏ?"))||shown[0];shown.splice(shown.indexOf(b),1);p.rem.push(b)}
  toBottom(p,shown,false);
  if(!hit0)await discardN(p,src,1);
  return true;
};
SCRIPT.setToPAShield=async function(p,src){
  var e=(src.under||[]).find(function(u){return u.up&&(u.card.fx||[]).some(function(a){return a.trig==="whenSet"&&(a.give||[]).some(function(g){return g.v==="grant"&&g.ab&&g.ab.steps&&g.ab.steps[0]&&g.ab.steps[0].id==="setToPAShield"})})});
  if(!e||p.scene.indexOf(src)<0||!await yesNo(p,src,TT("Move "+e.card.n+" to the Partner area so "+src.n+" is not removed by this Contact?","Chuyển "+e.card.n+" vào khu Cộng sự để "+src.n+" không bị loại bởi lần Tiếp xúc này?"),true))return false;
  src.under.splice(src.under.indexOf(e),1);p.pa.push(e.card);shield(src);return true;
};
SCRIPT.gapRemove=async function(p,src,ctx,P,Fs,op){
  ctx.that=null;var my=p.scene.indexOf(src)>-1?apOf(src,p):0;
  var before=(G.hits||[]).length;await RS(p,src,ctx,P[0]);
  var h=(G.hits||[]).slice(before).filter(function(x){return x.verb==="remove"}).pop();
  if(h&&h.c.apGone!==undefined&&h.c.apGone<=my-op.k)await RS(p,src,ctx,P[1]);
  return true;
};
SCRIPT.condChoose=async function(p,src,ctx,P,Fs,op){
  if(!holds(op.qs[0],p,src,ctx))return false;
  var w=await pick(p.i,src.n,TT("Choose one.","Chọn một."),op.texts.map(function(t,i){return {l:label(t,P[i]),v:i}}),p.phase==="solution"?1:0);
  return await RS(p,src,ctx,P[w]);
};
SCRIPT.pickByColors=async function(p,src,ctx,P,Fs,op){
  var cols={};p.scene.forEach(function(x){(x.col||[]).forEach(function(c){cols[c]=1})});
  var k=Object.keys(cols).length,chosen=[];
  for(var i=0;i<k&&chosen.length<P.length;i++){
    var opts=op.texts.map(function(t,j){return {l:label(t,P[j]),v:j}}).filter(function(x){return chosen.indexOf(x.v)<0});
    opts.push({l:TT("Stop","Dừng"),v:null});
    var v=await pick(p.i,src.n,TT("Choose an option ("+(i+1)+"/"+k+").","Chọn một lựa chọn ("+(i+1)+"/"+k+")."),opts,opts[0].v);
    if(v===null||v===undefined)break;chosen.push(v);
  }
  chosen.sort(function(a,b){return a-b});
  for(i=0;i<chosen.length;i++)await RS(p,src,ctx,P[chosen[i]]);
  return chosen.length>0;
};
SCRIPT.grantCostStun=async function(p,src,ctx,P){
  var h=(G.costHits||[]).filter(function(x){return x.verb==="stun"}).pop();if(!h)return false;
  var o=ownerOf(h.c);if(!o)return false;ctx.that={c:h.c,o:o};return await RS(p,src,ctx,P[0]);
};
SCRIPT.stagePA=async function(p,src,ctx,P,Fs,op){
  var pool=op.k==="rem"?p.rem:p.hand,c=await chooseCard(p,src,pool.filter(function(x){return x.t==="c"&&match(x,p,F2(Fs[0],{side:"any",zone:op.k==="rem"?"rem":"hand"}),p,src)}),TT("Move which character to the Partner area?","Chuyển nhân vật nào vào khu Cộng sự?"));
  if(!c)return false;
  pool.splice(pool.indexOf(c),1);if(op.k==="rem")remLeft(p,c);p.pa.push(c);
  (p.paStage=p.paStage||[]).push({card:c,turn:G.turn+1});
  log(c.n+TT(" moves to the Partner area. At the start of the opponent's next main phase it may enter."," chuyển vào khu Cộng sự. Đầu giai đoạn chính kế tiếp của đối thủ, nó có thể vào sân."));
  return true;
};
SCRIPT.wakeFoePartner=async function(p){var o=foe(p);if(o.partner==="active")return false;o.partner="active";log(TT("The opponent's partner becomes active.","Cộng sự của đối thủ hoạt động trở lại."));return true};
SCRIPT.b11098=async function(p,src,ctx,P,Fs){
  if(!await RS(p,src,ctx,P[0]))return false;
  var o=foe(p),t=await pickChar(p.i,src.n,TT("Return which opposing character to hand?","Đưa nhân vật đối thủ nào về tay?"),function(x,q){return q===o&&!x.mr&&match(x,q,Fs[0],p,src)&&!untargetable(x,q,p)},"harm");
  var back=null;if(t&&!await chosenBy(t,p,src)){back=t.c.base;await applyVerbs(p,src,t,[{v:"bounce"}])}
  if(!o.hand.length)return true;
  await discardN(o,src,1);var d=G.lastDiscard;
  if(back&&d&&(d.id||d.k||d.n)!==(back.id||back.k||back.n)&&o.hand.length)await discardN(o,src,1);
  return true;
};
SCRIPT.remCutAp=async function(p,src){
  var c=await chooseCard(p,src,p.rem.filter(function(x){return x.cutin&&(!x.cut||x.cut.ap>0||(x.cut.alt&&x.cut.alt.ap>0))}),TT("Add a card with a Cut-in AP boost to your hand?","Đưa 1 lá có Cut-in tăng AP lên tay?"));
  if(!c)return false;p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);p.hand.push(c);log(c.n+TT(" returns to hand."," được đưa lên tay."));return true;
};
SCRIPT.reveal4Colors=async function(p,src,ctx,P){
  var shown=lookTop(p,4);if(!shown.length)return false;
  log(TT("Revealed: ","Lật: ")+shown.map(function(x){return x.n}).join(", ")+".");
  var g=shown.some(function(x){return (x.col||[]).indexOf("緑")>-1}),w=shown.some(function(x){return (x.col||[]).indexOf("白")>-1});
  toBottom(p,shown,true);
  if(g&&w)await RS(p,src,ctx,P[0]);return true;
};
SCRIPT.cutDrawBlack=async function(p,src,ctx,P,Fs,op){
  draw(p,1);log(nm(p.i)+TT(" draw"+(p.i?"s":"")+" 1 card."," rút 1 lá."));
  var m=mineIn(ctx,p);if(m&&(m.c.col||[]).indexOf("黒")>-1){m.c.battle=(m.c.battle||0)+op.k;log(m.c.n+" AP +"+op.k+".")}
  return true;
};
SCRIPT.apAndRename=async function(p,src,ctx,P){
  await RS(p,src,ctx,P[0]);if(p.scene.indexOf(src)<0)return true;
  var pool=deckPool(p).concat(deckPool(foe(p))).filter(function(c){return c.t!=="e"}),names={};pool.forEach(function(c){var k=(c.jnames&&c.jnames[0])||c.n;names[k]=c.n});
  var opts=Object.keys(names).map(function(k){return {l:names[k],v:k}});opts.unshift({l:TT("Keep its name","Giữ tên"),v:null});
  var v=await pick(p.i,src.n,TT("Rename this character?","Đổi tên nhân vật này?"),opts,null);
  if(v){src.tmpName=v;log(src.n+TT(" is renamed to "," được đổi tên thành ")+names[v]+".")}
  return true;
};
SCRIPT.setRomance=async function(p,src){
  var pool=p.hand.concat(p.rem).filter(function(x){return x.t==="e"&&hasName(x,"シャッフルロマンス")});
  var c=await chooseCard(p,src,pool,TT("Set which Event on a character?","Gắn Sự kiện nào vào nhân vật?"));if(!c)return false;
  var hs=p.scene.slice();if(!hs.length)return false;
  var hv=await pick(p.i,src.n,TT("Set it on which character?","Gắn vào nhân vật nào?"),hs.map(function(x){return {l:x.n,v:x.uid}}),hs[0].uid),h=hs.find(function(x){return x.uid===hv})||hs[0];
  var z=p.hand.indexOf(c)>-1?p.hand:p.rem;z.splice(z.indexOf(c),1);if(z===p.rem)remLeft(p,c);
  await attachEvent(p,c,{c:h,o:p});return true;
};
SCRIPT.takeLeftSet=async function(p,src,ctx){
  var c=ctx.setCard;if(!c||p.rem.indexOf(c)<0||!await yesNo(p,src,TT("Add "+c.n+" to your hand?","Đưa "+c.n+" lên tay?"),true))return false;
  p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);p.hand.push(c);return true;
};
SCRIPT.searchMillLv=async function(p,src,ctx,P,Fs){
  var looked=lookTop(p,1),c=await chooseCard(p,src,looked.filter(function(x){return x.t==="c"&&match(x,p,F2(Fs[0],{side:"any"}),p,src)}),TT("Reveal and add it to your hand?","Lật và đưa lên tay?"));
  if(c){looked.splice(looked.indexOf(c),1);p.hand.push(c);log(nm(p.i)+TT(" add"+(p.i?"s ":" ")+c.n+" to hand."," đưa "+c.n+" lên tay."))}
  toBottom(p,looked,false);
  if(c&&c.lv){millTop(p,c.lv);if(!p.deck.length)refresh(p)}
  return !!c;
};
SCRIPT.twinBottom=async function(p,src,ctx,P){
  await RS(p,src,ctx,P[0]);ctx.that=null;await RS(p,src,ctx,P[1]);
  var t=ctx.that;if(!t)return true;
  var nm0=namesOf(t.c,true)[0],c=await chooseCard(p,src,p.rem.filter(function(x){return x.t==="c"&&hasName(x,nm0)}),TT("Put a card with the same name on the bottom of your deck?","Đặt 1 lá cùng tên xuống đáy bộ bài?"));
  if(c){p.rem.splice(p.rem.indexOf(c),1);remLeft(p,c);p.deck.unshift(c)}
  return true;
};
SCOST.unsetBelt={
  e:function(c){return (c.under||[]).find(function(u){return hasName(u.card,"どこでもボール射出ベルト")})},
  can:function(p,c){return !!this.e(c)},
  pay:async function(p,c){takeSet(p,c,this.e(c))}
};
SCOST.unsetHeijiPolice={
  hosts:function(p){return p.scene.filter(function(x){return (hasName(x,"服部平次")||((x.col||[]).indexOf("緑")>-1&&(x.jt||[]).concat(statics(x).trait).indexOf("警察")>-1))&&(x.under||[]).some(function(u){return !u.up})})},
  n:function(p){return this.hosts(p).reduce(function(t,x){return t+x.under.filter(function(u){return !u.up}).length},0)},
  can:function(p){return this.n(p)>=2},
  pay:async function(p,c){for(var i=0;i<2;i++){var h=this.hosts(p);if(!h.length)break;var x=h.length>1?(await chooseCard(p,c,h,TT("Cost: remove a face-down card from which character?","Chi phí: loại 1 lá úp của nhân vật nào?"))||h[0]):h[0];takeSet(p,x,x.under.filter(function(u){return !u.up}).pop())}}
};
SCOST.unsetAndSoccer={
  list:function(p){return p.hand.filter(function(x){return x.t==="e"||(x.jt||[]).indexOf("サッカー選手")>-1})},
  can:function(p,c){return (c.under||[]).some(function(u){return !u.up})&&this.list(p).length>0},
  pay:async function(p,c){takeSet(p,c,c.under.filter(function(u){return !u.up}).pop());var x=await chooseCard(p,c,this.list(p),TT("Cost: remove which card from hand?","Chi phí: loại lá nào trên tay?"),false)||this.list(p)[0];p.hand.splice(p.hand.indexOf(x),1);p.rem.push(x);hit(x,"remove")}
};
SCOND.b10018=function(p,src){
  if(p.hand.indexOf(src)<0||!p.scene.some(function(x){return hasName(x,"江戸川コナン")}))return false;
  return !p.scene.some(function(x){return (x.jt||[]).indexOf("ガジェット")>-1||(x.under||[]).some(function(u){return u.up&&(u.card.jt||[]).indexOf("ガジェット")>-1})});
};
SCOST.b04019={
  list:function(p,c){return p.scene.filter(function(x){return lvOf(x)>=7&&(hasName(x,"服部平次")||(x!==c&&(x.jt||[]).concat(statics(x).trait).indexOf("警察")>-1))})},
  can:function(p,c){return this.list(p,c).length>0},
  pay:async function(p,c){var l=this.list(p,c);var v=await pick(p.i,c.n,TT("Cost: put which character on the bottom of your deck?","Chi phí: đặt nhân vật nào xuống đáy bộ bài?"),l.map(function(x){return {l:x.n,v:x.uid}}),l.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);var x=l.find(function(y){return y.uid===v})||l[0];hit(x,"bottom");leaveScene(p,x);p.deck.unshift(x.base)}
};
SCOST.millPerFoe={
  n:function(p){return 2*G.p[1-p.i].scene.length},
  can:function(p){return p.deck.length>=this.n(p)},
  pay:async function(p){millTop(p,this.n(p));if(!p.deck.length)refresh(p)}
};

/* ---------- custom events, Declare and Cut-in ---------- */
function eventAbility(c){return (c.fx||[]).filter(function(a){return a.trig==="event"})}
function eventReason(p,c){
  var abs=eventAbility(c);
  if(!abs.length)return c.missing?TT(c.n+": this event is not automated yet.",c.n+": sự kiện này chưa được tự động hóa."):TT(c.n+" can only be used as a Cut-in.",c.n+" chỉ dùng được làm Cut-in.");
  if(!abs.some(function(a){return ready(a,p,c)}))return TT(c.n+": its conditions are not met.",c.n+": chưa thỏa điều kiện.");
  return "";
}
function costMatches(p,c,k){return handMatch(p,c,k.f)}
function costPayable(p,c,k){
  if(k.c==="sleep")return c.state==="active";
  if(k.c==="discard")return p.hand.length>=k.n;
  if(k.c==="mill")return p.deck.length>=k.n; /* Ver.2.7: a cost can be paid only with at least N cards in the deck */
  if(k.c==="sleepOther")return p.scene.some(function(x){return (x!==c||k.self)&&x.state==="active"&&(x===c||match(x,p,k.f,p,c))});
  if(k.c==="flip")return p.ev.filter(function(x){return !x.up}).length>=k.n;
  if(k.c==="fileRemove")return p.file.length>=k.n;
  if(k.c==="unsetSelf")return (c.under||[]).some(function(u){return !k.down||!u.up});
  if(k.c==="unsetAny")return allChars(function(x,q){return q===p}).reduce( /* Rule Manual p.14: a cost is paid with your own cards only */function(s,x){return s+(x.c.under||[]).filter(function(u){return !k.down||!u.up}).length},0)>=(k.n||1);
  if(k.c==="remBottom")return p.rem.filter(function(x){return match(x,p,Object.assign({},k.f,{zone:"rem"}),p,c)}).length>=k.n;
  if(k.c==="bottomOther")return p.scene.filter(function(x){return x!==c&&match(x,p,k.f,p,c)}).length>=k.n;
  if(k.c==="discardF"||k.c==="showF")return costMatches(p,c,k).length>=k.n;
  if(k.c==="paRemove")return p.pa.filter(function(x){return match(x,p,Object.assign({},k.f,{side:"any",zone:"hand"}),p,c)}).length>=k.n;
  if(k.c==="toPASelf")return p.scene.indexOf(c)>-1;
  if(k.c==="stackSelf")return p.scene.some(function(x){return x!==c&&match(x,p,k.f,p,c)});
  if(k.c==="stunSelf")return c.state!=="stun"&&p.scene.indexOf(c)>-1;
  if(k.c==="stunOther")return p.scene.some(function(x){return x.state!=="stun"&&match(x,p,k.f,p,c)});
  if(k.c==="removeOther")return p.scene.filter(function(x){return x!==c&&match(x,p,k.f,p,c)}).length>=k.n;
  if(k.c==="script")return !!(SCOST[k.id]&&SCOST[k.id].can(p,c));
  return true;
}
function declAbilities(p,c){
  var inPA=!!c.mrPA;
  return abilitiesOf(c).filter(function(a){
    if(a.trig!=="decl"||!ready(a,p,c))return false;
    if(!!a.fromHand!==(p.hand.indexOf(c)>-1))return false;
    if((p.ev.indexOf(c)>-1||p.file.indexOf(c)>-1)&&!a.alsoEvFile)return false;
    if(inPA&&(!a.inPA||a.cost.some(function(k){return k.c==="bottomSelf"||k.c==="removeSelf"||k.c==="unsetSelf"})))return false;
    if(a.once?usedCount(c,a)>=a.once:false)return false;
    return a.cost.every(function(k){return costPayable(p,c,k)})||(!!altPayer(p,c,a)&&(isHuman(p.i)||altWorth(a)));
  });
}
/* "your [trait] characters may remove this character instead of paying a Declare cost" */
function altPayer(p,c,a){
  if(!a||!a.cost||!a.cost.length||p.scene.indexOf(c)<0)return null;
  return p.scene.find(function(x){return abilitiesOf(x).some(function(b){return b.trig==="static"&&(b.give||[]).some(function(g){return g.kw==="altDeclCost"})&&ready(b,p,x)&&match(c,p,b.who,p,x)})})||null;
}
function altWorth(a){return (a.steps||[]).some(function(s){return s.op==="target"&&s.f&&s.f.side!=="own"&&harmful(s.list)})}
function hasDecl(c){return !!c.decl||hasTrig(c,"decl")}
/* characters (and your Case) that have a Declare ability */
function handDecl(c){return (c.fx||[]).some(function(a){return a.trig==="decl"&&a.fromHand})}
function evFileDecl(c){return c.up&&(c.fx||[]).some(function(a){return a.trig==="decl"&&a.alsoEvFile})}
function declarers(p){return p.scene.filter(hasDecl).concat(p.hand.filter(handDecl),p.ev.concat(p.file).filter(evFileDecl),paMR(p).filter(function(x){return abilitiesOf(x).some(function(a){return a.trig==="decl"&&a.inPA})}),p.caseSrc?[p.caseSrc]:[])}
async function useCustomDecl(p,c){
  var usable=declAbilities(p,c);if(!usable.length)return;
  var a=usable[0];
  if(usable.length>1&&isHuman(p.i)){
    var w=await ask(c.n,TT("This card has more than one ability. Which one?","Lá này có nhiều năng lực. Dùng cái nào?"),usable.map(function(x,n){return {l:TT("Ability ","Năng lực ")+(n+1)+": "+abilityDesc(x),v:n}}));
    a=usable[w]||a;
  }
  var tired=null,i,k;
  for(i=0;i<a.cost.length&&!altPayer(p,c,a);i++)if(a.cost[i].c==="sleepOther"){
    k=a.cost[i];
    var list=p.scene.filter(function(x){return (x!==c||k.self)&&x.state==="active"&&(x===c||match(x,p,k.f,p,c))});
    var v=await pick(p.i,c.n,TT("Cost: sleep which character?","Chi phí: cho nhân vật nào ngủ?"),list.map(function(x){return {l:x.n,v:x.uid}}).concat(isHuman(p.i)?[{l:TT("Cancel","Hủy"),v:null}]:[]),list.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);
    if(v===null||v===undefined)return;
    tired=list.find(function(x){return x.uid===v});
  }
  var alt=altPayer(p,c,a),payable=a.cost.every(function(k){return costPayable(p,c,k)});
  if(alt&&(!payable||await pick(p.i,c.n,TT("Remove "+alt.n+" instead of paying the cost?","Loại "+alt.n+" thay vì trả chi phí?"),[{l:TT("Pay the cost","Trả chi phí"),v:false},{l:TT("Remove "+alt.n,"Loại "+alt.n),v:true}],false)))payable=false;else alt=null;
  if(a.once)markUsed(c,a);
  c.botUsed=true;
  var keepOwner=G.curOwner,keepSrc=G.curSrc,keepHits=G.hits,keepCost=G.costHits;G.curOwner=p.i;G.curSrc=c;G.hits=[];G.costHits=[];G.payingCost=true;
  try{
  log(nm(p.i)+TT(" use"+(p.i?"s":"")+" "+c.n+"'s ability."," dùng năng lực của "+c.n+"."));
  G.costFlipped=[];G.costShown=[];G.costMoved=[];
  if(alt){await removeChar(p,alt,alt.n+TT(" (instead of the cost)"," (thay cho chi phí)"))}
  for(i=0;i<a.cost.length&&!alt;i++){
    k=a.cost[i];
    if(k.c==="sleep"){c.state="sleep";slept(c)}
    else if(k.c==="discard")await discardN(p,c,k.n);
    else if(k.c==="mill"){millTop(p,k.n);if(!p.deck.length)refresh(p)}
    else if(k.c==="sleepOther"&&tired){tired.state="sleep";slept(tired);hit(tired,"sleep")}
    else if(k.c==="unsetAny"&&k.n>1){for(var un=0;un<k.n;un++)await runOp(p,c,{op:"unset",who:"own",down:k.down,n:1},{})}
    else if(k.c==="remBottom"){for(var rb=0;rb<k.n;rb++){var rc=await chooseCard(p,c,p.rem.filter(function(x){return match(x,p,Object.assign({},k.f,{zone:"rem"}),p,c)}),TT("Cost: put a card from your Remove area on the bottom of your deck","Chi phí: đặt 1 lá từ Khu loại bỏ xuống đáy bộ bài"),false);if(!rc)break;p.rem.splice(p.rem.indexOf(rc),1);p.deck.unshift(rc);hit(rc,"bottom");remLeft(p,rc)}}
    else if(k.c==="bottomOther"){for(var bo=0;bo<k.n;bo++){var bl=p.scene.filter(function(x){return x!==c&&match(x,p,k.f,p,c)});if(!bl.length)break;var bv=await pick(p.i,c.n,TT("Cost: put which character on the bottom of your deck?","Chi phí: đặt nhân vật nào xuống đáy bộ bài?"),bl.map(function(x){return {l:x.n,v:x.uid}}),bl.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);var bc=bl.find(function(x){return x.uid===bv})||bl[0];hit(bc,"bottom");leaveScene(p,bc);p.deck.unshift(bc.base)}}
    else if(k.c==="bottomSelf"){var base=c.base;leaveScene(p,c);p.deck.unshift(base)}
    else if(k.c==="removeSelf"){if(p.scene.indexOf(c)>-1)await removeChar(p,c,c.n);else [p.ev,p.file].forEach(function(z){var zi=z.indexOf(c);if(zi>-1){z.splice(zi,1);delete c.up;p.rem.push(c)}})}
    else if(k.c==="flip"){var fl0=p.ev.filter(function(x){return !x.up}),fn0=k.more&&isHuman(p.i)?await pick(p.i,c.n,TT("Cost: turn how many evidence face up?","Chi phí: lật ngửa bao nhiêu chứng cứ?"),fl0.map(function(x,j){return {l:String(j+1),v:j+1}}).slice(k.n-1),k.n):k.more?Math.max(k.n,Math.min(fl0.length,3)):k.n;fl0.slice(-fn0).forEach(function(x){x.up=true;G.costFlipped.push(x)})}
    else if(k.c==="fileRemove"){for(var f=0;f<k.n;f++)p.rem.push(p.file.pop())}
    else if(k.c==="unsetSelf"){var us0=await pickUnder(p,c,c,c.under.filter(function(u){return !k.down||!u.up}));hit(us0.card,"remove");takeSet(p,c,us0)}
    else if(k.c==="unsetAny"&&!(k.n>1))await runOp(p,c,{op:"unset",who:"own",down:k.down,n:1},{});
    else if(k.c==="discardF"||k.c==="showF")await runOp(p,c,{op:k.c,f:k.f,n:k.n,must:true},{});
    else if(k.c==="removeOther"){for(var ro=0;ro<k.n;ro++){var rl=p.scene.filter(function(x){return x!==c&&match(x,p,k.f,p,c)});if(!rl.length)break;var rv=await pick(p.i,c.n,TT("Cost: remove which character?","Chi phí: loại nhân vật nào?"),rl.map(function(x){return {l:x.n,v:x.uid}}),rl.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid);var rc2=rl.find(function(x){return x.uid===rv})||rl[0];hit(rc2,"remove");await removeChar(p,rc2,c.n)}}
    else if(k.c==="script")await SCOST[k.id].pay(p,c);
    else if(k.c==="stunSelf"){c.state="stun";hit(c,"stun")}
    else if(k.c==="toPASelf"){var pb=c.base;leaveScene(p,c);p.pa.push(pb);log(c.n+TT(" moves to the Partner area."," chuyển vào khu Cộng sự."));settleMR()}
    else if(k.c==="stackSelf"){var sk=p.scene.filter(function(x){return x!==c&&match(x,p,k.f,p,c)}),skv=await pick(p.i,c.n,TT("Cost: stack which character under "+c.n+"?","Chi phí: đặt nhân vật nào dưới "+c.n+"?"),sk.map(function(x){return {l:x.n,v:x.uid}}),sk.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid),skx=sk.find(function(x){return x.uid===skv})||sk[0];leaveScene(p,skx);putStack(c,skx.base);settleMR()}
    else if(k.c==="stunOther"){var sl0=p.scene.filter(function(x){return x.state!=="stun"&&match(x,p,k.f,p,c)}),sv=await pick(p.i,c.n,TT("Cost: stun which character?","Chi phí: làm choáng nhân vật nào?"),sl0.map(function(x){return {l:x.n,v:x.uid}}),sl0.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid),sx=sl0.find(function(x){return x.uid===sv})||sl0[0];sx.state="stun";hit(sx,"stun");log(sx.n+TT(" is stunned."," bị choáng."))}
    else if(k.c==="paRemove")p.pa.filter(function(x){return match(x,p,Object.assign({},k.f,{side:"any",zone:"hand"}),p,c)}).slice(0,k.n).forEach(function(x){p.pa.splice(p.pa.indexOf(x),1);p.rem.push(x.base||x)});
  }
  settleMR();
  G.payingCost=false;
  await runSteps(p,c,a.steps,{});
  if(p.scene.indexOf(c)>-1)await allyTriggers(p,c,"allyDecl");
  }finally{G.payingCost=false;G.curOwner=keepOwner;G.curSrc=keepSrc;G.hits=keepHits;G.costHits=keepCost}
}
/* Disguise: swap a hand card for your character in a Contact */
function canDisguise(card,p){return card.disguise&&(card.fx||[]).some(function(a){return a.trig==="disguise"&&ready(a,p,card)})}
async function disguiseSwap(p,old,card){
  var at=p.scene.indexOf(old);if(at<0)return null;
  p.hand.splice(p.hand.indexOf(card),1);
  var base=old.base,state=old.state,fresh=old.fresh;
  leaveScene(p,old);
  var nc=mkChar(card);nc.state=state;nc.fresh=fresh;
  /* "instead of going to the bottom of the deck, it may be removed" */
  var rep0=abilitiesOf(old).filter(function(a){return a.trig==="swapReplace"&&ready(a,p,old,{swapIn:nc})}),toRem=false;
  if(rep0.length&&await pick(p.i,old.n,TT("Put "+old.n+" in the Remove area instead of the bottom of the deck?","Đưa "+old.n+" vào Khu loại bỏ thay vì xuống đáy bộ bài?"),[{l:TT("Yes","Có"),v:true},{l:TT("No","Không"),v:false}],true))toRem=true;
  p.scene.splice(at,0,nc);if(toRem)p.rem.push(base);else p.deck.unshift(base);settleMR();
  log(nm(p.i)+TT(" disguise"+(p.i?"s ":" ")+base.n+" into "+card.n+"."," cải trang "+base.n+" thành "+card.n+"."));
  if(toRem)for(var ri=0;ri<rep0.length;ri++)await runAbility(p,old,rep0[ri],{swapIn:nc});
  await trigger(p,old,"swappedOut",{swapIn:nc});
  if(!G.p[1-p.i].scene.some(function(x){return has(x,"noFoeDisguiseTrig")}))await trigger(p,nc,"disguised",{old:{c:old,o:p}});
  else log(TT("Its Disguise ability does not activate.","Năng lực Cải trang của nó không kích hoạt."));
  return nc;
}

/* AP a Cut-in card would give to character `mine` right now */
function cutValue(card,p,mine){
  var hc=handCut(p,card);
  if(hc&&(!card.cutin||!card.cut||!ready(card.cut,p,card)))return hc;
  if(!card.cut)return card.cutin||0;
  var a=card.cut;
  if(!ready(a,p,card))return 0;
  if(a.alt&&mine&&match(mine,p,Object.assign({},a.alt.f,{side:"any"}),p,card))return a.alt.ap;
  if(a.perRem)return a.ap*(p.rem.filter(function(x){return match(x,p,F2(a.perRem,{side:"any"}),p,card)}).length+(p.rem.indexOf(card)<0&&match(card,p,F2(a.perRem,{side:"any"}),p,card)?1:0));
  return a.per?a.ap*countChars(a.per,p,card):a.ap;
}
/* For the bot only: what a Cut-in is likely worth, counting the AP its script adds after it is played */
var CUT_EST={
  cutDiscard:function(c,p,m,op){var l=p.hand.filter(function(x){return x!==c&&(op.k!=="ap"||x.t==="c")});return l.length?Math.max.apply(null,l.map(function(x){return op.k==="ap"?Math.floor((x.ap||0)/1000)*1000:(x.lv||0)*1000})):0},
  cutUnsetBoost:function(c,p,m,op){return G.p[1-p.i].scene.some(function(x){return (x.under||[]).some(function(u){return !u.up})})?op.k:0},
  cutHandBoost:function(c,p,m,op){return p.hand.filter(function(x){return x!==c}).length<=2?op.k:0},
  cutNamed:function(c,p,m,op){var n={},b=0;p.scene.forEach(function(x){namesOf(x,true).forEach(function(k){n[k]=(n[k]||0)+1;b=Math.max(b,n[k])})});return b*op.k},
  cutDrawBlack:function(c,p,m,op){return m&&(m.col||[]).indexOf("黒")>-1?op.k:0}
};
/* the opponent of p has an ability ready that would cancel p's Cut-in */
function foeCancelsCut(p){
  var o=G.p[1-p.i];
  return o.scene.some(function(x){return abilitiesOf(x).some(function(a){
    if(a.trig!=="oppCutin"||!a.steps||!a.steps[0]||a.steps[0].id!=="payNegate"||!ready(a,o,x))return false;
    if(a.once&&usedCount(x,a)>=a.once)return false;
    return o.scene.reduce(function(t,y){return t+(y.under||[]).length},0)>=2;
  })});
}
function cutGuess(card,p,mine){
  if(foeCancelsCut(p))return 0;
  var v=cutValue(card,p,mine),a=card.cut,st=a&&a.steps&&a.steps[0];
  if(st&&st.op==="script"&&CUT_EST[st.id]&&(!handCut(p,card)||ready(a,p,card)))v+=CUT_EST[st.id](card,p,mine,st);
  return v;
}
function cutUsable(card,p,mine){
  if(!card.cutin)return !!handCut(p,card);
  if(!card.cut)return card.t==="c";
  return ready(card.cut,p,card)&&(cutValue(card,p,mine)>0||!!card.cut.steps);
}

/* ---------- who can attack and be attacked ---------- */
function mayAct(c){var st=statics(c);return !hasIn(c,st,"noActGuard")&&!hasIn(c,st,"idle")&&!hasIn(c,st,"noAct")}
function canBeTargeted(c){return !has(c,"noTarget")}
function mayHit(atk,kind){
  if(kind==="case"&&has(atk,"noCase"))return false;
  if(!atk.fresh||has(atk,"swift")||has(atk,"assault"))return true;
  return has(atk,kind==="case"?"assaultCase":"assaultChar");
}
function targetsOf(atk,o){
  if(!o.scene.length)return [];
  var sa=statics(atk),hitChar=mayHit(atk,"char"),low4=hasIn(atk,sa,"assaultLow4"),hitAct=hasIn(atk,sa,"hitActive"),hitSet=hasIn(atk,sa,"hitActiveSet"),h7=hasIn(atk,sa,"hitActive7up"),h6=hasIn(atk,sa,"hitActive6up");
  if(!hitChar&&!low4)return [];
  var taunts=[],all=o.scene.filter(function(c){
    var sc=statics(c);
    if(hasIn(c,sc,"noTarget"))return false;
    if(!hitChar&&!(lvOf(c)<=4))return false;
    var ok=isDown(c)||hitAct||(hitSet&&(c.under||[]).length)||(h7&&lvOf(c)>=7)||(h6&&lvOf(c)>=6);
    if(ok&&(hasIn(c,sc,"taunt")||(hasIn(c,sc,"taunt1")&&c.tauntUsed!==G.turn)))taunts.push(c);
    return ok;
  });
  return taunts.length?taunts:all;
}
function caseOpen(atk,o){return o.ev.length>0&&mayHit(atk,"case")&&!targetsOf(atk,o).some(function(c){return has(c,"taunt")||(has(c,"taunt1")&&c.tauntUsed!==G.turn)})}
function guardsOf(o){return o.scene.filter(function(c){return mayAct(c)&&(c.state==="active"||(c.state==="sleep"&&has(c,"sleepGuard")))})}
/* Whether a hand card is worth offering to a bot at all */
function botPlayable(p,c){
  if(handLv(p,c)>cap(p)||colorReason(p,c)||playLock(p,c))return false;
  if(c.t==="c")return true;
  var o=G.p[1-p.i];
  if(c.ev==="snipeEv")return o.scene.some(function(x){return apOf(x,o)<=8000});
  if(c.ev==="fx")return !eventReason(p,c);
  return p.scene.length<maxScene(p);
}
function colorReason(p,c,viaHint){
  if((c.fx||[]).some(function(a){return a.trig==="static"&&a.give.some(function(g){return g.kw==="anyColor"||(viaHint&&g.kw==="anyColorHint")})&&ready(a,p,c)}))return "";
  if(!p.def.caseColors||!p.def.caseColors.length||!(c.col||[]).length)return "";
  if(c.col.some(function(x){return p.def.caseColors.indexOf(x)>-1}))return "";
  return TT(c.n+" does not share a color with your Case.",c.n+" không cùng màu với Vụ án của bạn.");
}
async function caseSolved(p){
  var list=(p.def.fx||[]).filter(function(a){return a.trig==="solved"});
  var src=p.caseSrc||{n:p.def.caze.n,fx:p.def.fx,uid:0};
  for(var i=0;i<list.length;i++)await runAbility(p,src,list[i],{});
}

/* ---------- main-phase actions ---------- */
function playLock(p,c){
  if(c.t!=="c")return "";
  var cl=(p.def.fx||[]).find(function(a){return a.trig==="static"&&a.only});
  if(cl&&!match(c,p,Object.assign({},cl.only,{side:"any",zone:"hand"}),p,p.caseSrc||c))return TT("Your Case lets you play only certain characters from hand.","Vụ án chỉ cho phép chơi một số nhân vật nhất định từ tay.");
  for(var i=0;i<p.scene.length;i++){var s=p.scene[i],abs=abilitiesOf(s);for(var j=0;j<abs.length;j++){var a=abs[j];
    if(a.trig==="static"&&a.only&&ready(a,p,s)&&!match(c,p,Object.assign({},a.only,{side:"any",zone:"hand"}),p,s))return TT(s.n+" lets you play only certain characters from hand.",s.n+" chỉ cho phép chơi một số nhân vật nhất định từ tay.")}}
  return "";
}
function canPlay(p,c,viaHint){
  var lock=playLock(p,c);if(lock)return lock;
  if(p.banName&&hasName(c,p.banName))return TT(c.n+" cannot be used this turn.",c.n+" không thể dùng trong lượt này.");
  if(p.noEvents&&c.t==="e")return TT("You cannot use Events this turn.","Bạn không thể dùng Sự kiện trong lượt này.");
  if(!viaHint){
    if(p.usedHint)return "You used Next Hint this turn, so you cannot play from hand.";
    if(p.usedHand)return "You already played from hand this turn. It is limited to once per turn.";
  }
  var hl=handLv(p,c);if(hl>cap(p))return "Level "+hl+" needs "+hl+" cards in the FILE area. You have "+cap(p)+".";
  var col=colorReason(p,c,viaHint);if(col)return col;
  if(c.ev==="fx"){var er=eventReason(p,c);if(er)return er}
  return "";
}
async function playFromHand(p,c,viaHint){
  var keepSrc=G.curSrc;G.curSrc=null;
  if(c.t==="c"){
    var e=await enterChar(p,c,{fromHand:true});
    G.curSrc=keepSrc;
    if(!e)return false;
  }else{
    G.curSrc=keepSrc;
    p.hand=p.hand.filter(function(x){return x.uid!==c.uid});
    partnerCall(p,c);
    log(nm(p.i)+" play"+(p.i?"s":"")+" the event "+c.n+".");
    if(!await resolveEvent(p,c))p.rem.push(c);
    await allyTriggers(p,c,"allyEvent");
  }
  if(!viaHint)p.usedHand=true;
  else{await fileTaken(p);var hs=p.scene.slice();for(var hi=0;hi<hs.length;hi++)if(p.scene.indexOf(hs[hi])>-1)await trigger(p,hs[hi],"hintUse",{used:c});await paWatch(p,"hintUse",{used:c})}
  return true;
}
async function deduce(p,src){
  var o=G.p[1-p.i],lp,who;G.noDeduceEv=false;
  if(src==="partner"){p.partner="sleep";lp=p.def.partner.lp;who="partner"}
  else{if(src.state==="active")slept(src);src.state="sleep";lp=lpOf(src);who=src.n;await flushQueues()}
  log(nm(p.i)+" deduce"+(p.i?"s":"")+" with "+who+" (LP "+lp+").");
  if(src!=="partner"&&src.hakdraw&&!src.trig){src.trig=true;draw(p,1);log(nm(p.i)+" draw"+(p.i?"s":"")+" 1 card (Hakuba).")}
  if(src!=="partner"){
    await trigger(p,src,"deduce",{});await trigger(p,src,"actded",{});await allyTriggers(p,src,"allyDeduce");await allyTriggers(p,src,"allyActded");
    var ow=o.scene.slice(),dctx={that:{c:src,o:p}};for(var oi=0;oi<ow.length;oi++)if(o.scene.indexOf(ow[oi])>-1){await trigger(o,ow[oi],"oppDeduce",dctx);await trigger(o,ow[oi],"oppActded",dctx)}
    await paWatch(o,"oppDeduce",{});await paWatch(o,"oppActded",{});
    lp=p.scene.indexOf(src)>-1?lpOf(src):lp;
  }
  var md=o.scene.filter(function(c){return c.state==="active"&&mdOf(c)});
  while(md.length&&lp>0){
    var v=await pick(o.i,"Misdirect?","Sleep a character with Misdirect to give the deducing card LP -"+mdOf(md[0])+" until the deduction ends. Current LP: "+lp+".",md.map(function(c){return {l:c.n+" (Misdirect "+mdOf(c)+")",v:c.uid}}).concat([{l:"No",v:null}]),lvlOf(o.i)==="easy"&&chance(60)?null:md[0].uid);
    if(v===null||v===undefined)break;
    var m=md.find(function(c){return c.uid===v});if(!m)break;
    var cut=mdOf(m);slept(m);m.state="sleep";lp-=cut;log(nm(o.i)+" use"+(o.i?"s":"")+" Misdirect with "+m.n+" (LP now "+Math.max(lp,0)+").");
    await flushQueues();await trigger(o,m,"misdirect",{});
    var dw=p.scene.slice();for(var di=0;di<dw.length;di++)if(p.scene.indexOf(dw[di])>-1)await trigger(p,dw[di],"oppMisdirect",{});
    md=o.scene.filter(function(c){return c.state==="active"&&mdOf(c)});
  }
  var g=Math.max(lp,0);
  if(G.noDeduceEv){G.noDeduceEv=false;g=0;log(TT("This deduction gives no evidence.","Lần suy luận này không cho chứng cứ."))}
  for(var i=0;i<g;i++)p.ev.push(takeTop(p));
  log(nm(p.i)+" gain"+(p.i?"s ":" ")+g+" evidence.");
  if(g>0)await evGained(p);
}
async function assist(p){
  p.partner="file";
  log(nm(p.i)+" use"+(p.i?"s":"")+" Assist: the partner moves to the FILE area.");
  if(p.phase==="case"&&cap(p)>=7){p.phase="solution";log(nm(p.i)+(p.i?"'s":"r")+" case moves to the solution phase (7 or more FILE cards).");await caseSolved(p)}
}
function solveCase(p){
  p.partner="sleep";G.solver=p;
  if(p.def.caze.alt){
    for(var i=0;i<p.lv;i++)p.rem.push(p.ev.pop());
    endGame(p.i,nm(p.i)+" used Evidence Destruction, removing "+p.lv+" evidence. "+(p.i?"You lose.":"The opponent loses."));
  }
  if(p.ev.length>=p.lv)endGame(p.i,nm(p.i)+" solved the case with "+p.ev.length+" evidence against level "+p.lv+".");
  log("Case Solved declared with only "+p.ev.length+" evidence. It needs "+p.lv+", so nothing happens and the partner falls asleep.");
}
function caseNoSolve(p){return (p.def.fx||[]).some(function(a){return a.trig==="static"&&(a.give||[]).some(function(g){return g.kw==="noSolve"})})}
function solveReason(p){
  if(caseNoSolve(p))return TT("Your Case cannot be solved with Case Solved.","Vụ án của bạn không thể giải bằng Phá án.");
  if(p.phase!=="solution")return "Case Solved needs your case in its solution phase. Get there with an Assist while holding 7 or more FILE cards.";
  if(p.partner!=="active")return "Case Solved needs an active partner.";
  if(p.def.caze.alt&&p.ev.length<p.lv)return "Evidence Destruction needs "+p.lv+" evidence to remove as its cost. You have "+p.ev.length+".";
  return "";
}
function declReason(p,c){
  if(c.decl==="fx"||!c.decl)return declAbilities(p,c).length?"":TT(c.n+": its ability cannot be used now.",c.n+": hiện không dùng được năng lực.");
  if(c.usedTurn)return c.n+" already used its ability this turn.";
  if(c.decl==="conan4"&&!p.scene.some(function(x){return x!==c&&x.state==="active"}))return "Conan's ability needs another active character to sleep.";
  if(c.decl==="shizuka"){
    if(!p.hand.length)return "Shizuka's ability needs a card in hand to remove.";
    if(downCount(G.p[1-p.i])<2)return "Shizuka's ability needs 2 or more sleeping or stunned characters in the opponent's Scene.";
    if(!p.scene.some(function(x){return x!==c&&lvOf(x)<=6}))return "Shizuka needs another character of level 6 or less in your Scene.";
  }
  if(c.decl==="vermouth"){
    if(c.state!=="active")return "Vermouth must be active to use her ability.";
    if(!p.hand.some(function(x){return x.t==="c"&&x.lv<=5}))return "Vermouth's ability needs a level 5 or lower character in your hand.";
  }
  return "";
}
async function useDecl(p,c){
  if(c.decl==="fx"||!c.decl)return useCustomDecl(p,c);
  c.usedTurn=true;abilityFx(p,c,"decl");
  if(c.decl==="conan4"){
    var others=p.scene.filter(function(x){return x!==c&&x.state==="active"});
    var opts=others.map(function(x){return {l:x.n+" (AP "+apOf(x,p)+")",v:x.uid}});
    if(isHuman(p.i))opts.push({l:"Cancel",v:null});
    var pref=others.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0].uid;
    var v=await pick(p.i,"Conan: sleep which character?","Cost: put another of your active characters to sleep.",opts,pref);
    if(v===null||v===undefined){c.usedTurn=false;return}
    var s=others.find(function(x){return x.uid===v});if(!s){c.usedTurn=false;return}
    s.state="sleep";log(nm(p.i)+" sleep"+(p.i?"s ":" ")+s.n+" to use Conan's ability.");
    draw(p,1);await removeHandCard(p,"Conan: remove 1 card from hand");
    c.lpm=(c.lpm||0)+1;log("Conan gets +1 LP this turn.");
  }else if(c.decl==="ran6"){
    log(nm(p.i)+" use"+(p.i?"s":"")+" Ran's ability.");
    await boost(p,c);
  }else if(c.decl==="shizuka"){
    var tg=p.scene.filter(function(x){return x!==c&&lvOf(x)<=6});
    var sv=await pick(p.i,"Shizuka: give Assault to which character?","Level 6 or less. First remove 1 card from your hand as the cost.",tg.map(function(x){return {l:x.n+" (AP "+apOf(x,p)+")",v:x.uid}}).concat(isHuman(p.i)?[{l:"Cancel",v:null}]:[]),(tg.filter(function(x){return x.fresh&&x.state==="active"}).sort(function(a,b){return val(b,p)-val(a,p)})[0]||tg[0]).uid);
    if(sv===null||sv===undefined){c.usedTurn=false;return}
    await removeHandCard(p,"Shizuka: remove 1 card from hand");
    var tt=tg.find(function(x){return x.uid===sv});
    if(tt){tt.tmpAssault=true;log(tt.n+" gains Assault this turn.")}
  }else if(c.decl==="vermouth"){
    leaveScene(p,c);p.deck=[c.base].concat(p.deck);
    log(nm(p.i)+" put"+(p.i?"s":"")+" Vermouth on the bottom of the deck.");
    var hs=p.hand.filter(function(x){return x.t==="c"&&x.lv<=5});
    var hv=await pick(p.i,"Vermouth: enter a character","Level 5 or less. It gets Assault this turn.",hs.map(function(x){return {l:x.n+" (Lv "+x.lv+")",v:x.uid}}).concat([{l:"Do not enter",v:null}]),best(hs).uid);
    if(hv===null)return;
    var b=hs.find(function(x){return x.uid===hv})||hs[0];
    await enterChar(p,b,{assault:true});
  }
}

/* ---------- Actions and Contact ---------- */
async function contact(pi,atk,def){
  var dpi=1-pi,p=G.p[pi],o=G.p[dpi];
  var pair=[{c:atk,o:p},{c:def,o:o}];
  G.contactNo=(G.contactNo||0)+1;var cno=G.contactNo;
  await trigger(p,atk,"contact",{contact:pair,that:{c:def,o:o}});await trigger(o,def,"contact",{contact:pair,that:{c:atk,o:p}});
  await allyTriggers(p,atk,"allyContact");await allyTriggers(o,def,"allyContact");
  if(p.scene.indexOf(atk)<0||o.scene.indexOf(def)<0)return;
  if(atk.contact==="gin4"&&G.cur===pi&&lvOf(def)<=6){
    log("Gin's ability triggers: "+def.n+" (level "+lvOf(def)+") is removed on contact.");
    await asEffect(p,atk,function(){return applyVerbs(p,atk,{c:def,o:o},[{v:"remove"}])});
    if(o.scene.indexOf(def)<0)return;
  }
  var a0=apOf(atk,p),d0=apOf(def,o);
  var first=a0<d0?pi:dpi;
  log("Contact: "+atk.n+" (AP "+a0+") vs "+def.n+" (AP "+d0+"). "+nm(first)+" can act first"+(a0===d0?" because equal AP puts the non-turn player first.":" because the lower AP goes first."));
  /* the Contact's progress is kept in G, so the look-ahead bot can imagine it from any point */
  var keep=G.cc;
  G.cc={pi:pi,atk:atk,def:def,ba:0,bd:0,pair:pair,first:first,step:0,r1:null,r2:null,no:cno};
  try{await contactRun()}finally{G.cc=keep}
}
async function contactRun(){
  var s=G.cc,pi=s.pi,dpi=1-pi,p=G.p[pi],o=G.p[dpi];
  async function turnOf(pl){
    async function swap(card){
      var side=pl===pi,old=side?s.atk:s.def,nc=await disguiseSwap(G.p[pl],old,card);
      if(!nc)return;
      await foeUsed(G.p[pl],"oppDisguise",{card:card,newc:nc,contact:s.pair,negate:false});
      await foeUsed(G.p[pl],"oppCutinOrDisguise",{card:card,contact:s.pair});
      if(side){s.atk=nc;s.ba=0}else{s.def=nc;s.bd=0}
      s.pair[side?0:1].c=nc;
    }
    var mineA=(pl===pi),mine=mineA?s.atk:s.def,me=G.p[pl];
    var blocked=G.noCutin===pl||me.noCut||G.p[1-pl].scene.some(function(x){return has(x,"jamCut")})||has(mine,"noOwnCut");
    var cis=blocked?[]:me.hand.filter(function(c){return cutUsable(c,me,mine)});
    var dis=me.scene.indexOf(mine)>-1&&!me.noDisguise?me.hand.filter(function(c){return canDisguise(c,me)}):[];
    if(!cis.length&&!dis.length){if(blocked)log(nm(pl)+" cannot use Cut-in during this Action.");return null}
    var a1=apOf(s.atk,p),d1=apOf(s.def,o),my=mineA?a1+s.ba:d1+s.bd,their=mineA?d1+s.bd:a1+s.ba,card=null;
    var CV=function(c){return cutValue(c,me,mine)};
    var forced=G.force&&G.force.kind==="cut"&&G.force.pl===pl?G.force:null;
    if(forced)G.force=null;
    if(forced){
      if(typeof forced.v==="string"){var dc=dis.find(function(c){return "d"+c.uid===forced.v});if(dc){await swap(dc);return true}}
      card=forced.v===null?null:cis.find(function(c){return c.uid===forced.v})||null;
    }else if(isHuman(pl)){
      var opts=cis.map(function(c){return {l:c.n+" (Cut-in +"+CV(c)+")",v:c.uid}});dis.forEach(function(c){opts.push({l:c.n+TT(" (Disguise, AP "+c.ap+")"," (Cải trang, AP "+c.ap+")"),v:"d"+c.uid})});opts.push({l:"Pass",v:null});
      G.askFor=pl;var v=await ask("Contact: your "+(mineA?s.atk:s.def).n+" has AP "+my+" against "+their,"Play one Cut-in from hand or pass. Each player acts at most once per Contact.",opts);
      if(typeof v==="string"&&v.charAt(0)==="d"){await swap(dis.find(function(c){return "d"+c.uid===v}));return true}
      card=v===null?null:cis.find(function(c){return c.uid===v});
    }else if(rlOf(pl)){
      var rc=await rlCutin(pl,cis,dis,my,their,mineA);
      if(typeof rc==="string"){await swap(dis.find(function(c){return "d"+c.uid===rc}));return true}
      card=rc===null?null:cis.find(function(c){return c.uid===rc})||null;
    }else if(looksAhead(pl)&&LOOK.cut&&!G.imagined){
      await sleep(500);
      var choice=await expertCutin(pl,cis,dis,my,their,mineA);
      if(typeof choice==="string"){var dc2=dis.find(function(c){return "d"+c.uid===choice});if(dc2){await swap(dc2);return true}}
      card=choice===null?null:cis.find(function(c){return c.uid===choice})||null;
    }else{
      await sleep(500);
      var need=mineA?their:their+1;
      if(lvlOf(pl)!=="easy"&&my<need){var better=dis.find(function(c){return c.ap>=need});if(better){await swap(better);return true}}
      var CG=function(c){return cutGuess(c,me,mine)};
      card=lvlOf(pl)==="easy"&&chance(70)?null:cis.slice().sort(function(x,y){return CG(x)-CG(y)}).find(function(c){return mineA?(my<their&&my+CG(c)>=their):(their>=my&&my+CG(c)>their)})||null;
    }
    if(card){
      G.p[pl].hand=G.p[pl].hand.filter(function(c){return c.uid!==card.uid});G.p[pl].rem.push(card);
      var gain=CV(card),granted=handCut(me,card)&&gain===handCut(me,card)&&!(card.cut&&ready(card.cut,me,card));
      log(nm(pl)+" play"+(pl?"s":"")+" the Cut-in "+card.n+" (AP +"+gain+").");
      if(fxOn()&&FX.on()&&FX.cutin)await FX.cutin({img:cimg(card.set,card.img,"fxim",""),name:nmz(card.n),gain:"AP +"+gain,side:pl===0?"me":"op",color:(CALLCOL[me.def.color]||CALLCOL.blue)[0]});
      var uc=await foeUsed(me,"oppCutin",{card:card,contact:s.pair,negate:false});
      if(!uc.negate)await foeUsed(me,"oppCutinOrDisguise",{card:card,contact:s.pair});
      if(uc.negate){gain=0;log(TT("The Cut-in's effect is cancelled.","Hiệu ứng Cut-in bị vô hiệu."))}
      if(mineA)s.ba+=gain;else s.bd+=gain;
      if(!uc.negate&&!granted&&card.cut&&card.cut.steps&&(!card.cut.stepsIf||match(mine,me,Object.assign({},card.cut.stepsIf,{side:"any"}),me,card))){G.inCut=true;try{await runSteps(me,card,card.cut.steps,{contact:s.pair,inAction:true,mine:{c:mine,o:me}})}finally{G.inCut=false}}
      await trigger(me,mine,"cutinUsed",{contact:s.pair,card:card});
      await allyCutin(me,mine,s.pair);
    }else if(isHuman(pl)){log("You pass.")}
    return card;
  }
  if(s.step===0){s.r1=await turnOf(s.first);s.step=1}
  if(s.step===1){s.r2=await turnOf(1-s.first);s.step=2}
  if(s.step===2){if(!s.r1&&s.r2)await turnOf(s.first);s.step=3}
  var atk=s.atk,def=s.def;
  if(p.scene.indexOf(atk)<0||o.scene.indexOf(def)<0){log(TT("The Contact ends: a character left the Scene.","Tiếp xúc kết thúc: một nhân vật đã rời Hiện trường."));return}
  var fa=apOf(atk,p)+s.ba,fd=apOf(def,o)+s.bd;
  await strikeFx(atk,def.uid,dpi);
  if(fxOn())await clashFx(atk,def,p,o,s,fa,fd);
  var safe=has(def,"noContactKO")||(def.koShield&&def.koShield===s.no);
  contactCalls(p,o,atk,def,fa>=fd&&!safe);
  if(fa>=fd&&safe)log(def.n+TT(" is not removed by this Contact."," không bị loại bỏ bởi lần Tiếp xúc này."));
  else if(fa>=fd){
    log("Result: attacker AP "+fa+" vs "+fd+". "+def.n+" is removed.");
    G.koBy={c:atk,o:p};atk.koTurn=G.turn;
    try{await removeChar(o,def,"lost the Contact")}finally{G.koBy=null}
    if(p.scene.indexOf(atk)>-1)await trigger(p,atk,"ko",{});
    if(atk.heizodraw){draw(p,1);log(nm(pi)+" draw"+(pi?"s":"")+" 1 card (Heizo).")}
  }else log("Result: attacker AP "+fa+" vs "+fd+". Nothing happens.");
  atk.battle=0;def.battle=0;
  if(fxOn()&&FX.on()&&FX.partnerCall)await FX.wait(FX.dur(1500));
}
async function chooseGuard(dpi,atk,tgt,guards,pi){
  var p=G.p[pi],o=G.p[dpi];
  if(isHuman(dpi)){
    var what=tgt.kind==="case"?"your case":"your sleeping "+tgt.c.n;
    var opts=guards.map(function(c){return {l:c.n+" (AP "+apOf(c,o)+")",v:c.uid}});opts.push({l:"Do not guard",v:null});
    G.askFor=dpi;var v=await ask("Opponent's "+atk.n+" (AP "+apOf(atk,p)+") attacks "+what+". Guard?","Guarding puts the guard to sleep and starts a Contact with it. The guard is removed if the attacker's AP is equal or higher. Any active character can guard, even one that just arrived.",opts);
    return v===null?null:guards.find(function(c){return c.uid===v});
  }
  if(G.force&&G.force.kind==="guard"){var fv=G.force.v;G.force=null;return fv===null?null:guards.find(function(c){return c.uid===fv})||null}
  if(rlOf(dpi))return await rlGuard(dpi,atk,tgt,guards,pi);
  if(lvlOf(dpi)==="easy")return chance(20)?guards[rnd(guards.length)]:null;
  if(looksAhead(dpi)&&!G.imagined&&LOOK.guard)return await expertGuard(dpi,atk,tgt,guards,pi);
  if(lvlOf(dpi)==="hard"||looksAhead(dpi))return hardGuard(p,o,atk,tgt,guards);
  /* "wary" exists only inside Supreme Detective's imagined games: Master Sleuth play that always guards */
  if(lvlOf(dpi)==="wary")return hardGuard(p,o,atk,tgt,guards)||guards.slice().sort(function(a,b){return apOf(b,o)-apOf(a,o)})[0]||null;
  var s=guards.filter(function(c){return apOf(c,o)>apOf(atk,p)}).sort(function(a,b){return apOf(a,o)-apOf(b,o)})[0];
  if(s)return s;
  if(tgt.kind==="case"&&rnd(10)<3)return guards.slice().sort(function(a,b){return val(a,o)-val(b,o)})[0];
  return null;
}
async function doAction(pi,atk,tgt){
  var p=G.p[pi],o=G.p[1-pi];
  if(atk.state==="active")slept(atk);atk.state="sleep";
  if(atk.actbonus){atk.actBonus=1000*downCount(o);if(atk.actBonus)log(atk.n+" gets +"+atk.actBonus+" AP during this Action.")}
  if(atk.nocut)G.noCutin=1-pi;
  if(tgt.kind==="case")p.scene.forEach(function(m){if(m.masumi){m.tmpAssault=true;log(m.n+" gains Assault this turn.")}});
  if(atk.hakdraw&&!atk.trig){atk.trig=true;draw(p,1);log(nm(pi)+" draw"+(pi?"s":"")+" 1 card (Hakuba).")}
  try{
    var kind=tgt.kind==="case"?"actionCase":"actionChar",ac={inAction:true,target:tgt.kind==="char"?{c:tgt.c,o:o}:null};ac.that=ac.target;
    G.noEvidence=false;G.attacker={c:atk,o:p};atk.actedTurn=G.turn;(atk.actKinds=atk.actKinds||{})[kind+G.turn]=1;
    if(p.jamOnAct&&match(atk,p,p.jamOnAct,p,atk))G.noCutin=1-pi;
    await trigger(p,atk,"action",ac);await trigger(p,atk,"actded",ac);await trigger(p,atk,kind,ac);await allyTriggers(p,atk,"allyAction",null,{target:ac.target});await allyTriggers(p,atk,"allyActded");await allyTriggers(p,atk,kind==="actionCase"?"allyActionCase":"allyActionChar");
    var ow=o.scene.slice(),actx={that:{c:atk,o:p},target:ac.target};await fireAll(o,ow,"oppAction",actx);await fireAll(o,ow,"oppActded",actx);await fireAll(o,ow,kind==="actionCase"?"oppActionCase":"oppActionChar",actx);
    await paWatch(o,"oppAction",{});await paWatch(o,"oppActded",{});await paWatch(o,kind==="actionCase"?"oppActionCase":"oppActionChar",{});
    if(tgt.kind==="char"&&o.scene.indexOf(tgt.c)>-1){if(has(tgt.c,"taunt1"))tgt.c.tauntUsed=G.turn;await trigger(o,tgt.c,"targeted",{contact:[{c:atk,o:p},{c:tgt.c,o:o}],that:{c:atk,o:p}});await allyTriggers(o,tgt.c,"allyTargeted",null,{that:{c:atk,o:p},target:{c:tgt.c,o:o}})}
    if(p.scene.indexOf(atk)<0||(tgt.kind==="char"&&o.scene.indexOf(tgt.c)<0))return;
    await doActionInner(pi,atk,tgt);
    if(p.scene.indexOf(atk)>-1)await trigger(p,atk,"actEnd",{});
  }finally{if(!G.sim)G.aim=null;atk.actBonus=0;atk.battle=0;G.noCutin=null;G.attacker=null;G.noEvidence=false;G.forceGuard=false;G.noHira=null}
}
async function doActionInner(pi,atk,tgt){
  var p=G.p[pi],o=G.p[1-pi];
  log(nm(pi)+" take"+(pi?"s":"")+" an Action with "+atk.n+" against "+(tgt.kind==="case"?"the opposing case":"the sleeping "+tgt.c.n)+".");
  await showAim(atk,tgt.kind==="case"?"case":tgt.c.uid,1-pi);
  var guards=guardsOf(o);
  if(has(atk,"bullet")&&guards.length){guards=[];log(atk.n+" has Bullet: this Action cannot be guarded.")}
  var forced=guards.filter(function(c){return has(c,"mustGuard")||(has(c,"mustGuardMakoto")&&hasName(atk,"京極真"))});
  if(!forced.length&&G.forceGuard&&guards.length)forced=guards.slice().sort(function(a,b){return val(a,o)-val(b,o)});
  var g=forced.length?forced[0]:guards.length?await chooseGuard(1-pi,atk,tgt,guards,pi):null;
  if(g){if(g.state==="active")slept(g);g.state="sleep";if(fxOn()){(G.fxq=G.fxq||[]).push({k:"ring",u:g.uid,kind:"guard"});FX.sound("guard")}log(nm(1-pi)+" guard"+(pi?"":"s")+" with "+g.n+".");await showAim(atk,g.uid,1-pi);await flushQueues();await trigger(o,g,"guard",{});atk.guardedTurn=G.turn;await trigger(p,atk,"guarded",{guard:{c:g,o:o},that:{c:g,o:o}});await allyTriggers(o,g,"allyGuard",null,{that:{c:g,o:o},guarded:tgt});if(p.scene.indexOf(atk)>-1&&o.scene.indexOf(g)>-1)await contact(pi,atk,g);return}
  if(tgt.kind==="char"){await contact(pi,atk,tgt.c);return}
  if(o.ev.length){
    await strikeFx(atk,"case",1-pi);
    var c=o.ev.pop();delete c.up;
    var ps=p.scene.slice();for(var pi2=0;pi2<ps.length;pi2++)if(p.scene.indexOf(ps[pi2])>-1)await trigger(p,ps[pi2],"oppEvRemoved",{});
    await runDelayed(p,"oppEvRemoved",{});
    await paWatch(p,"oppEvRemoved",{});
    log("Not guarded: the top evidence card of the opposing case is removed, and "+nm(pi).toLowerCase()+" gain"+(pi?"s":"")+" 1 evidence.");
    var claimed=await hirameki(o,c);
    if(!claimed){G.remBy=pi;try{o.rem.push(c)}finally{G.remBy=null}}
    if(G.noEvidence){log(TT("No evidence is gained from this Action.","Hành động này không nhận được chứng cứ."));return}
    p.ev.push(takeTop(p));
    if(p.scene.indexOf(atk)>-1)await trigger(p,atk,"caseGain",{});
    await allyTriggers(p,atk,"allyCaseGain");
    await evGained(p);
    for(var mi=0;mi<p.scene.length;mi++){
      var mm=p.scene[mi];
      if(mm.mary&&!mm.trig&&p.hand.length){
        var my=await pick(p.i,mm.n+": remove a card from hand?","If you do, gain 1 evidence.",[{l:"Remove a card",v:true},{l:"Do not use",v:false}],p.hand.length>2);
        if(my){mm.trig=true;await removeHandCard(p,mm.n+": remove 1 card from hand");p.ev.push(takeTop(p));log(nm(p.i)+" gain"+(p.i?"s":"")+" 1 more evidence ("+mm.n+").")}
      }
    }
  }
}

/* ---------- bot ---------- */
async function aiPlays(p){
  async function tryPlay(){
    var cands=p.hand.filter(function(c){return botPlayable(p,c)}).sort(function(a,b){return cardVal(b)-cardVal(a)});
    for(var i=0;i<cands.length;i++){
      var c=cands[i];
      if(c.t==="c"&&p.scene.length>=maxScene(p)){
        var w=p.scene.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0];
        if(val(w,p)>=score(c))continue;
      }
      if(await playFromHand(p,c,false))return true;
    }
    return false;
  }
  var played=await tryPlay();
  if(!played&&!p.noHint&&p.file.length>=2&&p.scene.length<3&&p.hand.some(function(c){return c.t==="c"&&handLv(p,c)<=cap(p)-1})){
    p.hand.push(p.file.pop());p.usedHint=true;log("Opponent uses Next Hint.");log("The top FILE card of the opponent moves to their hand. This is not a free draw: their FILE area is 1 smaller.");
    var c2=p.hand.filter(function(c){return c.t==="c"&&botPlayable(p,c)}).sort(function(a,b){return cardVal(b)-cardVal(a)})[0];
    if(c2)await playFromHand(p,c2,true);
  }
}
async function aiSolve(p){
  if(p.phase==="solution"&&p.partner==="active"&&p.ev.length>=p.lv&&!caseNoSolve(p)){
    log(nm(p.i)+" declares "+(p.def.caze.alt?"Evidence Destruction.":"Case Solved."));solveCase(p);
  }
}
async function aiDeclares(p){
  var list=declarers(p);
  for(var i=0;i<list.length;i++){
    var c=list[i];
    if((!c.isCase&&!c.mrPA&&p.scene.indexOf(c)<0&&p.hand.indexOf(c)<0&&p.ev.indexOf(c)<0&&p.file.indexOf(c)<0)||(c.mrPA&&p.pa.indexOf(c)<0)||declReason(p,c))continue;
    if(c.decl==="fx"||!c.decl){if(!c.botUsed&&!declAbilities(p,c)[0].cost.some(function(k){return k.c==="bottomSelf"||k.c==="removeSelf"}))await useDecl(p,c)}
    else if(c.decl==="ran6")await useDecl(p,c);
    else if(c.decl==="conan4"){
      if(p.scene.some(function(x){return x!==c&&x.state==="active"&&!canAct(x)&&!canDeduce(x)}))await useDecl(p,c);
    }else if(c.decl==="vermouth"){
      var hs=p.hand.filter(function(x){return x.t==="c"&&x.lv<=5});
      if(hs.length&&score(best(hs))>score(c))await useDecl(p,c);
    }else if(c.decl==="shizuka"){
      if(p.scene.some(function(x){return x!==c&&lvOf(x)<=6&&x.fresh&&x.state==="active"&&!canAct(x)}))await useDecl(p,c);
    }
    await sleep(400);
  }
}
async function endTurnEffects(p){
  var mine=p.scene.slice();
  await fireAll(p,mine,"end",{});var e;
  await paWatch(p,"end",{});
  var op=G.p[1-p.i],theirs=op.scene.slice();
  await fireAll(op,theirs,"oppEnd",{});
  await paWatch(op,"oppEnd",{});
  for(var ae=0;ae<2;ae++){var q=ae?op:p,qs=q.scene.slice();await fireAll(q,qs,"anyEnd",{});await paWatch(q,"anyEnd",{});var qu=[];q.scene.forEach(function(x){(x.under||[]).forEach(function(u){if(u.up)qu.push({h:x,card:u.card})})});for(e=0;e<qu.length;e++){var ua=(qu[e].card.fx||[]).filter(function(a){return a.trig==="anyEndSet"});for(var uj=0;uj<ua.length;uj++)if((qu[e].h.under||[]).some(function(u){return u.card===qu[e].card}))await runAbility(q,qu[e].card,ua[uj],{host:{c:qu[e].h,o:q}})}}
  await runDelayed(p,"end",{});
  var list=p.scene.filter(function(c){return c.endact&&c.state!=="active"});
  for(var i=0;i<list.length;i++){
    var c=list[i];if(!p.hand.length||p.scene.indexOf(c)<0)continue;
    var low=p.hand.slice().sort(function(a,b){return cardVal(a)-cardVal(b)})[0];
    var yes=await pick(p.i,c.n+": remove a card to become active?","At the end of your turn you may remove 1 card from hand to make this character active"+(c.state==="stun"?" (a stunned character becomes sleeping instead)":"")+".",[{l:"Remove a card",v:true},{l:"No",v:false}],cardVal(low)<3);
    if(yes){await removeHandCard(p,c.n+": remove 1 card from hand");activate(c);log(c.n+" is "+(c.state==="active"?"active again.":"now sleeping."))}
  }
}
/* ---------- Novice: plays at random and misses chances ---------- */
async function easyTurn(pi){
  var p=G.p[pi],o=G.p[1-pi];
  await sleep(700);
  await aiSolve(p);
  var cands=p.hand.filter(function(c){return botPlayable(p,c)&&(c.t!=="c"||p.scene.length<maxScene(p))});
  if(cands.length&&!chance(25)){await playFromHand(p,cands[rnd(cands.length)],false);await sleep(600)}
  var ds=declarers(p).filter(function(c){return c.decl==="ran6"||c.decl==="fx"||!c.decl});
  for(var d=0;d<ds.length;d++){if((ds[d].isCase||p.scene.indexOf(ds[d])>-1||p.hand.indexOf(ds[d])>-1)&&!declReason(p,ds[d])&&chance(35))await useDecl(p,ds[d])}
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6&&chance(55)){await assist(p);await sleep(600)}
  var units=p.scene.filter(function(c){return canAct(c)||canDeduce(c)});
  for(var i=0;i<units.length;i++){
    var c=units[i];
    if(c.state!=="active"||p.scene.indexOf(c)<0||chance(25))continue;
    var sl=targetsOf(c,o);
    if(canAct(c)&&sl.length&&chance(25))await doAction(pi,c,{kind:"char",c:sl[rnd(sl.length)]});
    else if(canAct(c)&&caseOpen(c,o)&&chance(15))await doAction(pi,c,{kind:"case"});
    else if(canDeduce(c))await deduce(p,c);
    await sleep(650);
  }
  await aiSolve(p);
  if(p.partner==="active"&&chance(75)){await deduce(p,"partner");await sleep(500)}
  await endTurnEffects(p);
  log(nm(pi)+" end"+(pi?"s":"")+" the turn.");
}

/* ---------- Master Sleuth: values removal, evidence swings and guarding ---------- */
function hardGuard(p,o,atk,tgt,guards){
  var a=apOf(atk,p),cheap=guards.slice().sort(function(x,y){return val(x,o)-val(y,o)});
  var big=cheap.filter(function(c){return apOf(c,o)>a})[0];
  if(big)return big;
  var cut=Math.max.apply(null,[0].concat(o.hand.filter(function(c){return c.cutin}).map(function(c){return cutGuess(c,o,null)})));
  if(cut&&G.noCutin!==o.i){
    var helped=cheap.filter(function(c){return apOf(c,o)+cut>a})[0];
    if(helped&&(tgt.kind==="case"||val(tgt.c,o)>=val(helped,o)))return helped;
  }
  if(tgt.kind==="case")return (p.ev.length>=p.lv-2||o.ev.length>=o.lv-1)?cheap[0]:null;
  return val(tgt.c,o)>val(cheap[0],o)+2?cheap[0]:null;
}
function playValue(p,c){
  var o=G.p[1-p.i],v=cardVal(c),t=o.scene.filter(function(x){return apOf(x,o)<=8000});
  if((c.enter==="snipe"&&p.hand.length>1)||c.ev==="snipeEv"){
    if(t.length)v+=Math.max.apply(null,t.map(function(x){return val(x,o)}))*0.8;
    else if(c.ev==="snipeEv")v=0;
  }
  return v;
}
async function hardPlay(p,viaHint){
  var o=G.p[1-p.i];
  var cands=p.hand.filter(function(c){return botPlayable(p,c)}).sort(function(a,b){return playValue(p,b)-playValue(p,a)});
  for(var i=0;i<cands.length;i++){
    var c=cands[i];
    if(c.t==="c"&&p.scene.length>=maxScene(p)){
      var w=p.scene.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0];
      if(val(w,p)+1>=score(c))continue;
    }
    if(await playFromHand(p,c,viaHint))return true;
  }
  return false;
}
async function hardPlays(p){
  var played=await hardPlay(p,false);
  var want=(!played&&p.scene.length<3)||(p.phase==="solution"&&p.scene.length<4);
  if(want&&!p.noHint&&p.file.length>=2&&p.hand.some(function(c){return c.t==="c"&&handLv(p,c)<=cap(p)-1})){
    p.hand.push(p.file.pop());p.usedHint=true;log("Opponent uses Next Hint.");log("The top FILE card of the opponent moves to their hand. This is not a free draw: their FILE area is 1 smaller.");
    await hardPlay(p,true);
  }
}
function hardMove(p,o){
  var top=null;
  function offer(v,c,kind,t){if(!top||v>top.v)top={v:v,c:c,kind:kind,t:t}}
  p.scene.forEach(function(c){
    if(c.state!=="active")return;
    var ap=apOf(c,p)+(c.actbonus?1000*downCount(o):0);
    var blockers=has(c,"bullet")?[]:guardsOf(o);
    var walled=blockers.some(function(g){return apOf(g,o)>ap});
    if(canDeduce(c)){
      var lp=lpOf(c),wins=p.phase==="solution"&&p.partner==="active"&&p.ev.length+lp>=p.lv;
      if(lp>0)offer(wins?100:lp+0.1,c,"deduce");
    }
    if(!canAct(c))return;
    if(caseOpen(c,o)){
      var v=2;
      if(o.ev.length>=o.lv)v+=4;else if(o.ev.length>=o.lv-2)v+=1;
      if(walled)v=v*0.3;
      else if(blockers.length)v+=0.2;
      offer(v,c,"case");
    }
    targetsOf(c,o).forEach(function(t){
      if(apOf(t,o)>ap)return;
      var w=val(t,o)*0.7+(t.stat||t.decl||t.md?0.8:0);
      if(walled)w=w*0.5;
      offer(w,c,"char",t);
    });
  });
  return top;
}
async function hardTurn(pi){
  var p=G.p[pi],o=G.p[1-pi];
  await sleep(700);
  await aiSolve(p);
  await hardPlays(p);await sleep(600);
  await aiDeclares(p);
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6){await assist(p);await sleep(600)}
  for(var n=0;n<12;n++){
    await aiSolve(p);
    var m=hardMove(p,o);
    if(!m)break;
    if(m.kind==="deduce")await deduce(p,m.c);
    else await doAction(pi,m.c,m.kind==="case"?{kind:"case"}:{kind:"char",c:m.t});
    await sleep(650);
  }
  await aiSolve(p);
  if(p.partner==="active"){await deduce(p,"partner");await sleep(500)}
  await endTurnEffects(p);
  log(nm(pi)+" end"+(pi?"s":"")+" the turn.");
}

/* ---------- Detective vs Sleuth: looks several moves ahead ----------
   For every move it could make now, it plays the game forward in its head a number of times
   (the rest of its turn, your turn and its next turn, with Master Sleuth play for both sides)
   and keeps the move whose futures turn out best on average.
   It does not peek: before each imagined game it reshuffles what it cannot see
   (your hand together with your deck, and its own deck). */
/* guard: imagine each guard choice on the opponent's turn (on).
   cut: imagine each Cut-in / Disguise choice in a Contact. Off: in 240 paired games it lost slightly more
   often than Master Sleuth's own Cut-in rule (20 games worse, 16 better even with a strict margin). */
var LOOK={tries:24,turns:40,margin:0.06,cutMargin:0.2,guard:true,cut:false},SEEN=6,
  SUP={honest:12,peek:12,styles:["hard","normal"],agg:"min"};
/* Supreme Detective's search (settings above). Measured 2026-11-29 with tests/levels.js-style pairings:
   vs Sleuth 82% (216 games), vs Master Sleuth 61% (216), vs Detective vs Sleuth 52% (432; the same search
   without peeking scored 50%). Peeking in every imagined game, or against a single style, scored 36-43%
   against Detective vs Sleuth: it trusted predictions that fail against a different player. */
/* the look-ahead uses its own dice and never touches the game's, so the game plays out the same whatever it imagines */
var lookCount=0;
function lookSeed(){lookCount++;return (lookCount*2654435761+(G?G.turn*40503:0))>>>0}
/* a repeatable random source, so every move is tried against the same imagined draws */
function seeded(seed){var s=seed>>>0||1;return function(){s=(s+0x6D2B79F5)>>>0;var z=s;z=Math.imul(z^(z>>>15),z|1);z^=z+Math.imul(z^(z>>>7),z|61);return ((z^(z>>>14))>>>0)/4294967296}}
function cloneState(x,memo){
  if(x===null||typeof x!=="object")return x;
  if(memo.has(x))return memo.get(x);
  /* ability data never changes, so it is shared (cards also have a true/false "trig" flag; abilities have a text one) */
  if(!Array.isArray(x)&&typeof x.trig==="string"&&Array.isArray(x.conds))return x;
  var y=Array.isArray(x)?[]:{};memo.set(x,y);
  if(Array.isArray(x)){for(var i=0;i<x.length;i++)y[i]=cloneState(x[i],memo);return y}
  for(var k in x){
    if(!Object.prototype.hasOwnProperty.call(x,k))continue;
    var v=x[k];
    if(k==="def"||k==="fx"||k==="cut"||k==="only"||k==="host"||k==="who")y[k]=v;
    else if(k==="aim"||k==="act"||k==="ask"||k==="mull"||k==="frames"||k==="fxq"||k==="remq"||k==="cover")y[k]=null;
    else y[k]=cloneState(v,memo);
  }
  return y;
}
/* how good the position is for player pi */
function judge(pi){
  if(G.over){if(G.over.w===pi)return 100000-G.turn*10;if(G.over.w===1-pi)return -100000+G.turn*10;return 0}
  function side(p){
    var o=G.p[1-p.i],s=0;
    s+=p.ev.length/p.lv*100+(p.phase==="solution"?25:0)+Math.min(cap(p),8)*2;
    if(p.phase==="solution"&&p.ev.length>=p.lv)s+=60;
    p.scene.forEach(function(c){s+=val(c,p)*3+(c.state==="active"?2:0)});
    s+=p.hand.length*2.5+p.pa.length*4;
    if(p.deck.length<6&&!p.rem.length)s-=40;
    return s;
  }
  return side(G.p[pi])-side(G.p[1-pi]);
}
/* every move the bot could make now */
function expertMoves(p){
  var o=G.p[1-p.i],out=[],seen={};
  if(!solveReason(p)&&(p.ev.length>=p.lv||p.def.caze.alt))return [{t:"solve"}];
  if(!p.usedHand&&!p.usedHint)p.hand.forEach(function(c){
    if(canPlay(p,c,false)||!botPlayable(p,c))return;
    var key=c.k+"|"+c.n;if(seen[key])return;seen[key]=1;
    out.push({t:"play",uid:c.uid});
  });
  if(!p.usedHint&&!p.usedHand&&p.file.length>=2&&!p.noHint)out.push({t:"hint"});
  if(p.phase==="case"&&p.partner==="active"&&cap(p)>=6)out.push({t:"assist"});
  declarers(p).forEach(function(c){if(!declReason(p,c)&&!c.botUsed)out.push({t:"decl",uid:c.uid})});
  p.scene.forEach(function(c){
    if(canDeduce(c)&&lpOf(c)>0)out.push({t:"ded",uid:c.uid});
    if(!canAct(c))return;
    if(caseOpen(c,o))out.push({t:"act",uid:c.uid,to:"case"});
    targetsOf(c,o).forEach(function(x){out.push({t:"act",uid:c.uid,to:x.uid})});
  });
  out.push({t:"end"});
  return out;
}
function findIn(list,uid){return list.find(function(x){return x.uid===uid})}
/* make the move in whichever game G is now (the real one or an imagined one) */
async function doMove(p,m){
  var o=G.p[1-p.i],c;
  if(m.t==="solve"){await aiSolve(p);if(!G.over&&p.def.caze.alt&&!solveReason(p))solveCase(p);return true}
  if(m.t==="play"){c=findIn(p.hand,m.uid);return !!(c&&!canPlay(p,c,false)&&await playFromHand(p,c,false))}
  if(m.t==="hint"){
    if(!p.file.length)return false;
    p.hand.push(p.file.pop());p.usedHint=true;log(nm(p.i)+(p.i?" uses":" use")+" Next Hint.");
    await hardPlay(p,true);return true;
  }
  if(m.t==="assist"){await assist(p);return true}
  if(m.t==="decl"){c=findIn(declarers(p),m.uid);if(!c||declReason(p,c))return false;await useDecl(p,c);return true}
  if(m.t==="ded"){c=findIn(p.scene,m.uid);if(!c||!canDeduce(c))return false;await deduce(p,c);return true}
  if(m.t==="act"){
    c=findIn(p.scene,m.uid);if(!c||!canAct(c))return false;
    if(m.to==="case"){if(!caseOpen(c,o))return false;await doAction(p.i,c,{kind:"case"});return true}
    var t=findIn(o.scene,m.to);if(!t||targetsOf(c,o).indexOf(t)<0)return false;
    await doAction(p.i,c,{kind:"char",c:t});return true;
  }
  return false;
}
/* the rest of a turn, played the Master Sleuth way */
async function finishTurnHard(p){
  var o=G.p[1-p.i];
  await aiSolve(p);
  if(!p.usedHand&&!p.usedHint)await hardPlays(p);
  await aiDeclares(p);
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6)await assist(p);
  for(var n=0;n<12;n++){
    await aiSolve(p);
    var m=hardMove(p,o);if(!m)break;
    if(m.kind==="deduce")await deduce(p,m.c);
    else await doAction(p.i,m.c,m.kind==="case"?{kind:"case"}:{kind:"char",c:m.t});
  }
  await aiSolve(p);
  if(p.partner==="active")await deduce(p,"partner");
  await endTurnEffects(p);
}
/* one more whole turn in an imagined game */
async function imagineTurn(){
  G.turn++;G.cur=1-G.cur;
  if(G.turn>200){G.over={w:-1,why:"turn cap"};throw OVER}
  var p=G.p[G.cur];
  cleanup();autoPhase(p);
  var st=p.scene.slice();for(var s=0;s<st.length;s++)if(p.scene.indexOf(st[s])>-1)await trigger(p,st[s],"main",{});
  await paWatch(p,"main",{});await paStageCheck();
  if(rlOf(G.cur))await rlTurn(G.cur);
  else if(lvlOf(G.cur)==="hard"||lvlOf(G.cur)==="wary")await hardTurn(G.cur);else await aiTurn(G.cur);
  cleanup();
}
/* imagine move m a few times; returns the average result */
/* play one imagined game from now after move m; true if player pi wins it.
   style: how the other side plays in it ("hard" = Master Sleuth, "normal" = Sleuth). peek: use the real hidden cards. */
async function rollout(pi,m,real,peek,style){
  var g=cloneState(real,new Map());
  g.sim=true;g.bot=["old-hard","old-hard"];g.bot[1-pi]="old-"+(style||"hard");g.log=[];g.recap=null;g.imagined=true;
  var me=g.p[pi],op=g.p[1-pi];
  /* honest levels reshuffle what they cannot see: the other hand together with its deck, and their own deck */
  if(!peek){var pool=shuffle(op.hand.concat(op.deck)),hn=op.hand.length;op.hand=pool.slice(0,hn);op.deck=pool.slice(hn);me.deck=shuffle(me.deck.slice())}
  /* supreme uses the real hands and the next SEEN cards of both decks; only the far end of each deck is shuffled */
  else [me,op].forEach(function(q){var k=Math.max(0,q.deck.length-SEEN);q.deck=shuffle(q.deck.slice(0,k)).concat(q.deck.slice(k))});
  G=g;
  try{
    if(m.t==="end")await endTurnEffects(G.p[pi]);
    else if(m.t==="react")await m.run();
    else{await doMove(G.p[pi],m);await finishTurnHard(G.p[pi])}
    for(var k=0;k<LOOK.turns&&!G.over;k++)await imagineTurn();
  }catch(e){if(e!==OVER){G=real;return null}}
  var won=judge(pi)>0;G=real;return won;
}
/* imagine move m many times; returns how often it wins (an imagined game that breaks counts as a heavy loss) */
async function weigh(pi,m,seed){
  var real=G,total=0,keepRandom=Math.random,n;
  try{
    if(lvlOf(pi)==="supreme"){
      var C=SUP,sc=0;n=0;
      /* part 1: honest imagined games, reshuffling hidden cards like Detective vs Sleuth (robust) */
      for(var h=0;h<C.honest;h++){Math.random=seeded(seed+h*7919);var hw=await rollout(pi,m,real,false,"hard");sc+=hw===null?-20:hw?1:0;n++}
      /* part 2: imagined games with the real hidden cards, played against each style; "min" keeps the worse result */
      for(var r=0;r<C.peek;r++){
        var res=[];
        for(var si=0;si<C.styles.length;si++){
          Math.random=seeded(seed+(r+101)*7919);
          var w=await rollout(pi,m,real,true,C.styles[si]);res.push(w===null?-20:w?1:0);
          if(C.agg==="min"&&res[res.length-1]<=0)break;
        }
        sc+=(C.agg==="min"?Math.min.apply(null,res):res.reduce(function(a,b){return a+b},0)/res.length)*(C.peekWeight||1);n+=(C.peekWeight||1);
      }
      total=sc;
    }else{
      n=LOOK.tries;
      for(var r2=0;r2<n;r2++){Math.random=seeded(seed+r2*7919);var w2=await rollout(pi,m,real,false,"hard");total+=w2===null?-500:w2?1:0}
    }
  }finally{Math.random=keepRandom;G=real}
  return total/n;
}
/* what Master Sleuth would do now, in its usual order: the move to beat */
function hardDefault(p,moves){
  var o=G.p[1-p.i],m;
  function find(f){return moves.find(f)}
  if(!p.usedHand&&!p.usedHint){
    var cands=p.hand.filter(function(x){return botPlayable(p,x)&&!canPlay(p,x,false)}).sort(function(a,b){return playValue(p,b)-playValue(p,a)});
    for(var i=0;i<cands.length;i++){
      var c=cands[i];
      if(c.t==="c"&&p.scene.length>=maxScene(p)){var w=p.scene.slice().sort(function(a,b){return val(a,p)-val(b,p)})[0];if(val(w,p)+1>=score(c))continue}
      m=find(function(x){return x.t==="play"&&x.uid===c.uid})||find(function(x){var h=x.t==="play"&&findIn(p.hand,x.uid);return h&&h.k===c.k&&h.n===c.n});
      if(m)return m;
    }
    var want=p.scene.length<3||(p.phase==="solution"&&p.scene.length<4);
    if(want&&!p.noHint&&p.file.length>=2&&p.hand.some(function(x){return x.t==="c"&&handLv(p,x)<=cap(p)-1})){m=find(function(x){return x.t==="hint"});if(m)return m}
  }
  m=find(function(x){
    if(x.t!=="decl")return false;
    var c=findIn(declarers(p),x.uid);if(!c)return false;
    if(c.decl==="fx"||!c.decl){var ab=declAbilities(p,c)[0];return !!ab&&!ab.cost.some(function(k){return k.c==="bottomSelf"||k.c==="removeSelf"})}
    if(c.decl==="ran6")return true;
    if(c.decl==="conan4")return p.scene.some(function(y){return y!==c&&y.state==="active"&&!canAct(y)&&!canDeduce(y)});
    return false;
  });
  if(m)return m;
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6){m=find(function(x){return x.t==="assist"});if(m)return m}
  var h=hardMove(p,o);
  if(h){m=find(function(x){return h.kind==="deduce"?(x.t==="ded"&&x.uid===h.c.uid):(x.t==="act"&&x.uid===h.c.uid&&(h.kind==="case"?x.to==="case":x.to===h.t.uid))});if(m)return m}
  return find(function(x){return x.t==="end"});
}
/* reactions on the opponent's turn (and its own): guard, Cut-in or Disguise, each imagined to the end of the game */
async function afterAction(){
  var a=G.attacker;if(!a)return;
  if(a.o.scene.indexOf(a.c)>-1)await trigger(a.o,a.c,"actEnd",{});
  a.c.actBonus=0;a.c.battle=0;G.noCutin=null;G.attacker=null;G.noEvidence=false;G.forceGuard=false;
}
async function pickReaction(pi,options,def,margin){
  margin=margin===undefined?LOOK.margin:margin;
  var seed=lookSeed(),best=def,bestV=await weigh(pi,{t:"react",run:options[def]},seed);
  for(var k in options){
    if(k===def)continue;
    var v=await weigh(pi,{t:"react",run:options[k]},seed);
    if(v>bestV+margin){bestV=v;best=k}
  }
  return best;
}
async function expertGuard(dpi,atk,tgt,guards,pi){
  var o=G.p[dpi],p=G.p[pi],options={},h=hardGuard(p,o,atk,tgt,guards);
  function plan(v){return async function(){
    G.force={kind:"guard",v:v};
    var a=findIn(G.p[pi].scene,atk.uid);if(!a)return;
    var t2=tgt.kind==="case"?{kind:"case"}:{kind:"char",c:findIn(G.p[dpi].scene,tgt.c.uid)};
    if(t2.kind==="char"&&!t2.c)return;
    await doActionInner(pi,a,t2);await afterAction();
    await finishTurnHard(G.p[G.cur]);
  }}
  options.none=plan(null);guards.forEach(function(g){options["g"+g.uid]=plan(g.uid)});
  var was=G.thinking;if(!G.sim){G.thinking=true;render();await new Promise(function(r){setTimeout(r,60)})}
  var pickK;try{pickK=await pickReaction(dpi,options,h?"g"+h.uid:"none")}finally{G.thinking=was}
  return pickK==="none"?null:guards.find(function(g){return "g"+g.uid===pickK})||null;
}
async function expertCutin(pl,cis,dis,my,their,mineA){
  var me=G.p[pl],mine=mineA?G.cc.atk:G.cc.def,CV=function(c){return cutValue(c,me,mine)},options={},seen={};
  /* the Master Sleuth choice is the one to beat */
  var need=mineA?their:their+1,def="pass";
  var better=my<need?dis.find(function(c){return c.ap>=need}):null;
  if(better)def="d"+better.uid;
  else{var CG=function(c){return cutGuess(c,me,mine)},hc=cis.slice().sort(function(x,y){return CG(x)-CG(y)}).find(function(c){return mineA?(my<their&&my+CG(c)>=their):(their>=my&&my+CG(c)>their)});if(hc)def="c"+hc.uid}
  function plan(v){return async function(){
    G.force={kind:"cut",pl:pl,v:v};
    await contactRun();await afterAction();
    await finishTurnHard(G.p[G.cur]);
  }}
  options.pass=plan(null);
  cis.forEach(function(c){var key=c.k+"|"+CV(c);if(seen[key]&&"c"+c.uid!==def)return;seen[key]=1;options["c"+c.uid]=plan(c.uid)});
  dis.forEach(function(c){options["d"+c.uid]=plan("d"+c.uid)});
  if(!options[def])def="pass";
  var k=await pickReaction(pl,options,def,LOOK.cutMargin);
  return k==="pass"?null:k.charAt(0)==="d"?k:+k.slice(1);
}
async function expertTurn(pi){
  var p=G.p[pi];
  if(!G.sim){G.thinking=true;log(TT("The opponent thinks a few turns ahead…","Đối thủ đang tính trước vài lượt…"))}
  try{
  await sleep(700);
  for(var n=0;n<16;n++){
    await aiSolve(p);
    var moves=expertMoves(p);
    if(moves.length===1&&moves[0].t==="end")break;
    if(moves[0].t==="solve"){await doMove(p,moves[0]);break}
    var seed=lookSeed(),def=hardDefault(p,moves),best=def,bestV=await weigh(pi,def,seed);
    for(var i=0;i<moves.length;i++){
      if(moves[i]===def)continue;
      var v=await weigh(pi,moves[i],seed);
      if(v>bestV+LOOK.margin){bestV=v;best=moves[i]}
    }
    if(!best||best.t==="end")break;
    var did=await doMove(p,best);
    if(!did)break;
    await sleep(650);
  }
  await aiSolve(p);
  if(p.partner==="active"){await deduce(p,"partner");await sleep(500)}
  await endTurnEffects(p);
  }finally{G.thinking=false}
  log(nm(pi)+" end"+(pi?"s":"")+" the turn.");
}

/* ---------- learned bots: trained by playing against themselves (reinforcement learning, tools/train-bots.js) ----------
   A small network (assets/bot-brain.js) scores every move the bot could make from what a player at the table can see:
   both Scenes, evidence, FILE and hand sizes, and the bot's own hand. It never reads your hand or the order of a deck.
   t: how freely the bot strays from its favourite move (its chance of a move falls as the move looks worse, so lower levels
   misjudge rather than play at random). miss: the % of its options it overlooks for a whole turn, as beginners do. look: imagined games shared out between its `top` best
   moves for every decision; cut: also think ahead about Cut-ins; turns: how many turns each imagined game lasts. */
var RLV={easy:{t:10,miss:56},normal:{t:7.5},hard:{t:4.5},
  expert:{t:2.5},supreme:{t:0.2,look:50,top:3,cut:true},
  sim:{t:0.6}};
var RL_TURNS=4,RL_TRUST=0.05;
var RL_T=["play","event","hint","skip","assist","decl","ded","case","char","end","noguard","guard","nocut","cut","disguise"];
var RL_DECKS=starterKeys(),RL_ID={},RL_IDS=0;
RL_DECKS.forEach(function(d){DECKS[d].cards.forEach(function(c){var k=c.set+"|"+c.k;if(RL_ID[k]===undefined)RL_ID[k]=RL_IDS++})});
var RL_S=65+2*RL_DECKS.length+3*RL_IDS,RL_CARD=27,RL_A=RL_T.length+RL_CARD+RL_IDS+9+19,RL_HOOK=null,RL_WATCH=null,RL_DEALT=null;
var BRAIN=window.ConanBrain?ConanBrain.load(window.CONAN_WEIGHTS,"practice",RL_S,RL_A):null;
function rlOf(pi){var l=rawLvl(pi);return (BRAIN||RL_HOOK)&&RLV[l]?RLV[l]:null}
/* the network a player thinks with; a level may bring its own ("net"), which tools/bot-match.js uses to compare two */
function rlNet(pi){return rlOf(pi).net||BRAIN}
function b01(x){return x?1:0}
/* what the card's text does, as 8 yes/no numbers (worked out once per card) */
var RL_FX=new WeakMap();
function rlText(c){
  if(!c.fx)return null;
  var r=RL_FX.get(c.fx);
  if(!r){var t=JSON.stringify(c.fx);r=[/"(remove|bottom)"/,/"(bounce|stun|sleep)"/,/"draw/,/"(ev|gainEv|toEv)/,/"enter"/,/"v":"ap"/,/"trig":"enter"/,/"trig":"leave"/].map(function(x){return b01(x.test(t))});RL_FX.set(c.fx,r)}
  return r;
}
function rlCard(v,at,c,o){
  if(!c)return;
  var on=!!c.state,e=c.t==="e"||!!c.isCase,t=rlText(c),id=RL_ID[c.set+"|"+c.k];
  var f=[(on?lvOf(c):c.lv||0)/8,e?0:(on?apOf(c,o):c.ap)/8000,e?0:(on?lpOf(c):c.lp)/2,b01(on?has(c,"swift"):c.swift),b01(on?has(c,"assault"):c.assault),b01(on?has(c,"bullet"):c.bullet),
    (c.cutin||0)/3000,b01(c.hira),(on?mdOf(c):c.md||0)/2,b01(e),b01(hasDecl(c)),b01(c.enter||c.ev),b01(c.leave),b01(c.stat),b01(c.custom),
    c.isCase?0:cardVal(c.base||c)/6,b01(c.state==="active"),b01(c.state==="stun"),b01(c.fresh)];
  for(var i=0;i<f.length;i++)v[at+i]=f[i];
  if(t)for(i=0;i<8;i++)v[at+19+i]=t[i];
  if(id!==undefined)v[at+RL_CARD+id]=1;
}
/* the position as player p sees it. Of the other player's hand and of both decks, only the number of cards is used. */
function rlState(p){
  var o=G.p[1-p.i],v=new Float32Array(RL_S),n=0;
  function add(x){v[n++]=x}
  function side(q,f){
    var gap=q.lv-q.ev.length,a=[0,0,0],lp=0,lpA=0,ap=0,apA=0,top=0,fresh=0;
    q.scene.forEach(function(c){var l=lpOf(c),w=apOf(c,q)/10000;a[c.state==="active"?0:c.state==="sleep"?1:2]++;lp+=l;ap+=w;if(w>top)top=w;if(c.fresh)fresh++;if(c.state==="active"){apA=Math.max(apA,w);if(canDeduce(c))lpA+=l}});
    add(q.ev.length/7);add(gap/7);add(b01(gap<=0));add(b01(gap<=2));add(b01(gap<=4));
    add(cap(q)/10);add(b01(cap(q)>=6));add(b01(cap(q)>=7));add(b01(q.phase==="solution"));
    add(b01(q.partner==="active"));add(b01(q.partner==="file"));
    add(q.hand.length/7);add(q.deck.length/30);add(b01(q.deck.length<5));add(b01(!q.rem.length));
    add(a[0]/5);add(a[1]/5);add(a[2]/5);add(fresh/3);add(lp/5);add(lpA/5);add(ap/3);add(apA);add(top);add(b01(q.def.caze.alt));
    /* could this side solve its case on its next turn if nobody stops it? */
    add(b01((q.phase==="solution"||cap(q)+2>=7)&&gap-lp<=0));
  }
  side(p);side(o);
  add(Math.min(G.turn,30)/20);add(b01(G.cur===p.i));add(b01(p.usedHand));add(b01(p.usedHint));
  var ch=0,ev=0,ci=0,mx=0,hi=0,pl=0;
  p.hand.forEach(function(c){if(c.t==="c")ch++;else ev++;if(c.cutin){ci++;mx=Math.max(mx,c.cutin)}if(handLv(p,c)>cap(p))hi++;else pl=Math.max(pl,cardVal(c))});
  add(ch/5);add(ev/4);add(ci/4);add(mx/3000);add(hi/5);add(pl/6);
  var t=o.scene.filter(isDown).map(function(c){return apOf(c,o)}),m=p.scene.filter(canAct).map(function(c){return apOf(c,p)}),g=guardsOf(o).length;
  add(g/5);add(b01(t.length&&m.length&&Math.max.apply(null,m)>=Math.min.apply(null,t)));add(b01(p.phase==="solution"&&p.partner==="active"));
  for(var i=0;i<RL_DECKS.length;i++){v[65+i]=b01(p.def.key===RL_DECKS[i]);v[65+RL_DECKS.length+i]=b01(o.def.key===RL_DECKS[i])}
  /* which starter-deck cards are in the bot's hand, in its Scene and in the opposing Scene, so it can learn what works together */
  [p.hand,p.scene,o.scene].forEach(function(list,k){var at=65+2*RL_DECKS.length+k*RL_IDS;list.forEach(function(c){var id=RL_ID[c.set+"|"+c.k];if(id!==undefined)v[at+id]+=k&&c.state!=="active"?0.5:1})});
  if(n!==65)throw new Error("rlState size "+n);
  return v;
}
/* one move: its kind, the card that makes it, its target, and how the two compare */
function rlMove(p,kind,c,t,x){
  var o=G.p[1-p.i],v=new Float32Array(RL_A),C=ConanBrain.clip,at=RL_T.length;
  v[RL_T.indexOf(kind)]=1;rlCard(v,at,c,p);at+=RL_CARD+RL_IDS;
  if(t){var f=[lvOf(t)/8,apOf(t,o)/8000,lpOf(t)/2,val(t,o)/6,b01(t.state==="stun"),b01(mdOf(t)),b01(hasDecl(t)),b01(t.leave||hasTrig(t,"leave")),1];for(var i=0;i<9;i++)v[at+i]=f[i]}
  at+=9;if(x)for(var j=0;j<x.length;j++)v[at+j]=C(x[j],-3,3);
  return v;
}
/* numbers 0-6 of the comparison block: an attack; 7-10: a play or deduction; 11-18: a guard or Cut-in */
function rlFeat(p,m){
  var o=G.p[1-p.i],c=m.uid===undefined?null:findIn(p.scene.concat(p.hand),m.uid)||findIn(declarers(p),m.uid);
  if(m.t==="act"){
    var t=m.to==="case"?null:findIn(o.scene,m.to),ap=apOf(c,p)+(c.actbonus?1000*downCount(o):0),gs=has(c,"bullet")?[]:guardsOf(o),big=gs.filter(function(g){return apOf(g,o)>ap});
    return rlMove(p,t?"char":"case",c,t,[t?(ap-apOf(t,o))/3000:0,b01(t&&ap>=apOf(t,o)),gs.length/4,big.length/3,b01(!gs.length),(gs.length?ap-Math.max.apply(null,gs.map(function(g){return apOf(g,o)})):0)/3000,b01(o.ev.length>=o.lv)]);
  }
  if(m.t==="play"){
    var full=p.scene.length>=maxScene(p)&&c.t==="c",w=full?Math.min.apply(null,p.scene.map(function(y){return val(y,p)})):0;
    return rlMove(p,c.t==="e"?"event":"play",c,null,[0,0,0,0,0,0,0,playValue(p,c)/6,b01(full),full?(score(c)-w)/4:0,0]);
  }
  if(m.t==="ded"){var l=lpOf(c);return rlMove(p,"ded",c,null,[0,0,0,0,0,0,0,l/3,0,0,b01(p.ev.length+l>=p.lv&&p.phase==="solution"&&p.partner==="active")])}
  return rlMove(p,m.t,c,null,null);
}
/* picks one of the moves; returns its number and the chance the bot gave each one */
function rlPick(pi,feats,teach){
  if(feats.length<2)return {i:0,p:[1]};
  var s=rlState(G.p[pi]);
  if(RL_HOOK)return {i:RL_HOOK(pi,s,feats,teach),p:[1]};
  var pr=ConanBrain.probs(ConanBrain.scores(rlNet(pi),s,feats),rlOf(pi).t);
  return {i:ConanBrain.sample(pr),p:pr};
}
/* thinks longer over close decisions, the way people do */
function rlPause(pr){return sleep(G.sim?0:450+900*ConanBrain.doubt(pr)+rnd(350))}
function rlMoves(p){
  if(G.rlHint===p.i){
    var r=p.hand.filter(function(c){return !canPlay(p,c,true)&&botPlayable(p,c)}).map(function(c){return {t:"play",uid:c.uid,via:true}});
    r.push({t:"skip"});return r;
  }
  var ms=expertMoves(p);
  /* Next Hint is also allowed after playing from hand (expertMoves, the old look-ahead bots' list, leaves that out) */
  if(p.usedHand&&!p.usedHint&&!p.noHint&&p.file.length>=2&&ms[0].t!=="solve")ms.splice(ms.length-1,0,{t:"hint"});
  return ms;
}
/* what Master Sleuth's rules would do here: training starts by copying this, then improves on it by self-play */
function rlTeacher(p,ms){
  if(G.rlHint!==p.i){
    var h=ms.findIndex(function(m){return m.t==="hint"});
    if(p.usedHand&&h>-1&&p.phase==="solution"&&p.scene.length<4&&p.hand.some(function(c){return c.t==="c"&&handLv(p,c)<=cap(p)-1}))return h;
    return Math.max(0,ms.indexOf(hardDefault(p,ms)));
  }
  var b=ms.length-1,v=-1;ms.forEach(function(m,i){var c=m.via&&findIn(p.hand,m.uid),x=c?playValue(p,c):-1;if(x>v){v=x;b=i}});return b;
}
async function rlDo(p,m){
  if(m.t==="hint"){if(!p.file.length)return false;p.hand.push(p.file.pop());p.usedHint=true;G.rlHint=p.i;log(nm(p.i)+(p.i?" uses":" use")+" Next Hint.");log("The top FILE card of the opponent moves to their hand. This is not a free draw: their FILE area is 1 smaller.");return true}
  if(m.t==="skip"){G.rlHint=null;return true}
  if(m.via){G.rlHint=null;var c=findIn(p.hand,m.uid);return !!(c&&!canPlay(p,c,true)&&await playFromHand(p,c,true))}
  return await doMove(p,m);
}
/* the rest of a turn. first: a move already chosen (used when imagining) */
async function rlTurn(pi,first){
  var p=G.p[pi],tried={},L=rlOf(pi),deep=L.look&&!G.imagined&&!RL_HOOK;
  if(!first){G.rlHint=null;await sleep(700)}
  try{
    for(var n=0;n<40;n++){
      if(G.rlHint!==pi)await aiSolve(p);
      var m=first,pr=null;first=null;
      if(!m){
        var ms=rlMoves(p).filter(function(x){
          if(x.t==="end"||x.t==="skip"||x.t==="solve")return true;
          var key=x.t+x.uid+x.to;
          if(L.miss&&tried[key]===undefined)tried[key]=b01(chance(L.miss));
          return !tried[key];
        });
        if(ms[0].t==="solve"){await doMove(p,ms[0]);break}
        var k=deep&&ms.length>1?await rlThink(pi,ms):rlPick(pi,ms.map(function(x){return rlFeat(p,x)}),function(){return rlTeacher(p,ms)});
        m=ms[k.i];pr=k.p;
      }
      if(m.t==="end")break;
      if(pr)await rlPause(pr);
      if(!await rlDo(p,m))tried[m.t+m.uid+m.to]=1;
    }
  }finally{if(deep)G.thinking=false}
  await rlFinish(p);
}
async function rlFinish(p){
  G.rlHint=null;
  await aiSolve(p);
  if(p.partner==="active"){await deduce(p,"partner");await sleep(500)}
  await endTurnEffects(p);
  log(nm(p.i)+" end"+(p.i?"s":"")+" the turn.");
}
/* ---- looking ahead (Supreme Detective; measured 2026-12-16: 70% of 576 games against the same network without it): play each promising move out a few turns with learned play on both sides,
   then let the network judge where it ends up. Hidden cards are reshuffled before every imagined game. ---- */
/* reshuffles the cards a player cannot see among the places they are hidden in; FILE and evidence lie face down too */
function rlHide(q,zones){
  var down=function(c){return !c.up},pool=shuffle([].concat.apply([],zones.map(function(z){return q[z].filter(down)})));
  zones.forEach(function(z){q[z]=q[z].map(function(c){return c.up?c:pool.pop()})});
}
async function rlImagine(pi,real,run){
  var g=cloneState(real,new Map()),L=rlOf(pi),was=BRAIN,net=rlNet(pi),v=null;
  g.sim=true;g.bot=["sim","sim"];g.log=[];g.recap=null;g.imagined=true;g.thinking=false;
  if(!L.peek){rlHide(g.p[pi],["deck","file","ev"]);rlHide(g.p[1-pi],["hand","deck","file","ev"])}
  if(RL_DEALT)RL_DEALT(pi,real,g);
  G=g;BRAIN=net;
  try{
    await run();
    for(var k=0;k<(L.turns||RL_TURNS)&&!G.over;k++)await imagineTurn();
    if(!G.over){G.turn++;G.cur=1-G.cur;cleanup();autoPhase(G.p[G.cur]);v=ConanBrain.value(BRAIN,rlState(G.p[G.cur]));if(G.cur!==pi)v=-v}
  }catch(e){if(e!==OVER){G=real;BRAIN=was;return null}}
  if(G.over)v=G.over.w===pi?1:G.over.w<0?0:-1;
  G=real;BRAIN=was;return v;
}
/* options: [{run}], s and f: the position and the moves as the network sees them; z: its first instinct. Shares L.look imagined games between the L.top most promising options by
   sequential halving: everyone gets the same number, the weaker half drops out, and the rest share the next round.
   Every option meets the same imagined shuffles. */
async function rlSearch(pi,options,s,f){
  var L=rlOf(pi),z=ConanBrain.scores(rlNet(pi),s,f),real=G,keep=Math.random,seed=lookSeed(),order=options.map(function(_,i){return i}).sort(function(a,b){return z[b]-z[a]}).slice(0,L.top),first=order[0],sum={},bad={},seen={},done=0,breath=Date.now(),left=false;
  function worth(i){return bad[i]?-99:sum[i]/done+(L.trust||RL_TRUST)*(z[i]-z[first])}
  order.forEach(function(i){sum[i]=0});
  try{
    for(var rounds=Math.max(1,Math.ceil(Math.log2(order.length))),k=0;k<rounds;k++){
      for(var n=Math.max(1,Math.round(L.look/rounds/order.length));n>0;n--,done++){
        for(var q=0;q<order.length;q++){
          /* in a real match, let the page breathe now and then: on a phone this thinking can take seconds */
          if(!real.sim&&Date.now()-breath>40){
            Math.random=keep;await new Promise(function(r){setTimeout(r,0)});breath=Date.now();
            if(G!==real){left=true;return {i:order[0],p:[1]}} /* the match was left meanwhile */
          }
          var i=order[q];Math.random=seeded(seed+done*7919);
          var v=await rlImagine(pi,real,options[i].run);
          if(v===null){bad[i]=1;v=-1}
          sum[i]+=v;
        }
      }
      order.forEach(function(i){seen[i]=bad[i]?-1:sum[i]/done});
      order.sort(function(a,b){return worth(b)-worth(a)});
      if(k<rounds-1)order=order.slice(0,Math.ceil(order.length/2));
    }
  }finally{Math.random=keep;if(!left)G=real}
  if(RL_WATCH)RL_WATCH(pi,s,f,z,seen);
  return {i:order[0],p:ConanBrain.probs(order.map(worth),0.1)};
}
function rlShowThinking(){if(G.sim)return Promise.resolve();if(!G.thinking){G.thinking=true;render()}return new Promise(function(r){setTimeout(r,60)})}
async function rlThink(pi,ms){
  var p=G.p[pi],f=ms.map(function(x){return rlFeat(p,x)}),s=rlState(p);
  await rlShowThinking();
  return rlSearch(pi,ms.map(function(m){return {run:function(){return rlTurn(pi,m)}}}),s,f);
}
async function rlGuard(dpi,atk,tgt,guards,pi){
  var o=G.p[dpi],p=G.p[pi],a=apOf(atk,p),cut=Math.max.apply(null,[0].concat(o.hand.filter(function(c){return c.cutin}).map(function(c){return cutGuess(c,o,null)})));
  if(G.noCutin===dpi)cut=0;
  var tc=tgt.kind==="char"?tgt.c:null,lose=tc?val(tc,o)/6:0,holds=tc&&apOf(tc,o)+cut>a;
  function x(g){var d=g?apOf(g,o):0;return [0,0,0,0,0,0,0,0,0,0,0,b01(!tc),lose,b01(holds),g?(d-a)/3000:0,b01(g&&d>a),b01(g&&d+cut>a),a/8000,b01(p.ev.length+1>=p.lv)]}
  var list=[null].concat(guards),f=list.map(function(g){return rlMove(o,g?"guard":"noguard",g,null,x(g))}),L=rlOf(dpi),k;
  if(L.look&&!G.imagined&&!RL_HOOK){
    var was=G.thinking;await rlShowThinking();
    try{k=await rlSearch(dpi,list.map(function(g){return {run:async function(){
      var g2=G.p,at2=findIn(g2[pi].scene,atk.uid),t2=tc?{kind:"char",c:findIn(g2[dpi].scene,tc.uid)}:{kind:"case"};
      G.force={kind:"guard",v:g?g.uid:null};
      if(at2&&(!tc||t2.c)){await doActionInner(pi,at2,t2);await afterAction()}
      await rlResume(pi);
    }}}),rlState(o),f)}finally{G.thinking=was}
  }else k=rlPick(dpi,f,function(){return Math.max(0,list.indexOf(hardGuard(p,o,atk,tgt,guards)))});
  await rlPause(k.p);
  return list[k.i];
}
/* imagining after a reaction: the player whose turn it is finishes the turn */
async function rlResume(pi){if(G.over)return;await rlTurn(pi,{t:"none"})}
async function rlCutin(pl,cis,dis,my,their,mineA){
  var me=G.p[pl],mine=mineA?G.cc.atk:G.cc.def,foeC=mineA?G.cc.def:G.cc.atk,need=mineA?their:their+1,seen={},keys=[null],f=[];
  function x(gain,at){var d=at===undefined?my+gain:at;return [0,0,0,0,0,0,0,0,0,0,0,b01(mineA),val(mineA?foeC:mine,G.p[mineA?1-pl:pl])/6,b01(my>=need),(d-need)/3000,b01(d>=need),b01(my<need&&d>=need),gain/3000,0]}
  f.push(rlMove(me,"nocut",null,null,x(0)));
  cis.forEach(function(c){var g=cutGuess(c,me,mine),k=c.k+"|"+c.n+"|"+g;if(seen[k])return;seen[k]=1;keys.push(c.uid);f.push(rlMove(me,"cut",c,null,x(g)))});
  dis.forEach(function(c){keys.push("d"+c.uid);f.push(rlMove(me,"disguise",c,null,x(0,c.ap)))});
  var L=rlOf(pl),k;
  if(L.look&&L.cut&&!G.imagined&&!RL_HOOK&&f.length>1){
    var was=G.thinking,turn=G.cc.pi;await rlShowThinking();
    try{k=await rlSearch(pl,keys.map(function(v){return {run:async function(){
      G.force={kind:"cut",pl:pl,v:v};
      await contactRun();await afterAction();
      await rlResume(turn);
    }}}),rlState(me),f)}finally{G.thinking=was}
  }else k=rlPick(pl,f,function(){
    var b=my<need?dis.find(function(c){return c.ap>=need}):null,CG=function(c){return cutGuess(c,me,mine)};if(b)return keys.indexOf("d"+b.uid);
    var h=my<need&&cis.slice().sort(function(x,y){return CG(x)-CG(y)}).find(function(c){return my+CG(c)>=need});
    return h?keys.findIndex(function(u){var c=u!==null&&findIn(cis,u);return c&&c.k===h.k&&c.n===h.n&&CG(c)===CG(h)}):0;
  });await rlPause(k.p);
  return keys[k.i];
}
var RLAPI={S:RL_S,A:RL_A,levels:RLV,ready:function(){return !!BRAIN},hook:function(f){RL_HOOK=f},watch:function(f){RL_WATCH=f},dealt:function(f){RL_DEALT=f},setNet:function(n){BRAIN=n},state:function(pi){return rlState(G.p[pi])},moves:function(pi){var p=G.p[pi];return rlMoves(p).map(function(m){return rlFeat(p,m)})}};

/* ---------- Sleuth ---------- */
async function aiTurn(pi){
  if(rlOf(pi))return rlTurn(pi);
  if(lvlOf(pi)==="easy")return easyTurn(pi);
  if(lvlOf(pi)==="hard")return hardTurn(pi);
  if(looksAhead(pi))return expertTurn(pi);
  var p=G.p[pi],o=G.p[1-pi];
  await sleep(700);
  await aiSolve(p);
  await aiPlays(p);await sleep(600);
  await aiDeclares(p);
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6){await assist(p);await sleep(600)}
  var units=p.scene.filter(function(c){return canAct(c)||canDeduce(c)});
  for(var i=0;i<units.length;i++){
    var c=units[i];
    if(c.state!=="active"||p.scene.indexOf(c)<0)continue;
    var sl=targetsOf(c,o).filter(function(x){return apOf(x,o)<=apOf(c,p)}).sort(function(a,b){return val(b,o)-val(a,o)});
    if(canAct(c)&&sl.length&&rnd(10)<7)await doAction(pi,c,{kind:"char",c:sl[0]});
    else if(canAct(c)&&caseOpen(c,o)&&rnd(10)<4)await doAction(pi,c,{kind:"case"});
    else if(canDeduce(c))await deduce(p,c);
    await sleep(650);
  }
  await aiSolve(p);
  if(p.partner==="active"){await deduce(p,"partner");await sleep(500)}
  await endTurnEffects(p);
  log(nm(pi)+" end"+(pi?"s":"")+" the turn.");
}

/* ---------- human turn ---------- */
async function humanPlay(p,uid,viaHint){
  var c=p.hand.find(function(x){return x.uid===uid});if(!c)return false;
  var r=canPlay(p,c,viaHint);
  if(r){tip(r);return false}
  var ok=await playFromHand(p,c,viaHint);
  if(ok)tip("Played "+c.n+"."+(c.t==="c"?(" It cannot deduce or take Actions this turn"+(c.swift?", except it has Swift, so it can.":(c.assault?", except it has Assault, so it can take Actions.":", but it can still guard and use abilities."))):""));
  return ok;
}
async function humanTurn(){
  var p=G.p[0],o=G.p[1];
  for(;;){
    var a=await waitAct();
    if(a.t==="end"){await endTurnEffects(p);log("You end your turn.");G.tip="";return}
    if(a.t==="hand"){await humanPlay(p,a.v,false)}
    else if(a.t==="hint"){
      var sure=await ask("Use Next Hint?","This is not a free draw. The top card of your FILE area moves to your hand, so your FILE area gets 1 smaller. Then you may play one card.",[{l:"Use Next Hint",v:true},{l:"Back",v:null}]);
      if(!sure)continue;
      p.hand.push(p.file.pop());p.usedHint=true;
      log("You use Next Hint: the top FILE card goes to your hand.");
      G.hintMode=true;tip("Now play one card of level "+cap(p)+" or lower, or skip. The card you just took does not count toward the FILE total, but you may play it.");
      for(;;){
        var b=await waitAct();
        if(b.t==="skip"){log("You skip the play.");break}
        if(b.t==="hand"){var ok=await humanPlay(p,b.v,true);if(ok)break}
      }
      G.hintMode=false;
    }
    else if(a.t==="assist"){await assist(p);tip("Assist: the partner sleeps in the FILE area and counts as a FILE card. With 7 or more FILE cards your case moves to the solution phase.")}
    else if(a.t==="solve"){var sr=solveReason(p);if(sr)tip(sr);else solveCase(p)}
    else if(a.t==="abil"){
      var us=[];
      declarers(p).forEach(function(c){if(!declReason(p,c))us.push({l:c.isCase?TT("Case: ","Vụ án: ")+c.n:p.hand.indexOf(c)>-1?c.n+TT(" (from hand)"," (từ trên tay)"):c.mrPA?c.n+TT(" (MR, Partner area)"," (MR, khu Cộng sự)"):c.n+" (AP "+apOf(c,p)+")",v:c.uid})});
      us.push({l:"Back",v:null});
      var av=a.v!=null&&us.some(function(u){return u.v===a.v})?a.v:await ask("Use which ability?","Declare abilities can be used once per turn, even the turn the character enters.",us);
      if(av!==null){var cc=declarers(p).find(function(c){return c.uid===av});if(cc)await useDecl(p,cc)}
    }
    else if(a.t==="deduce"){
      var uu=[];
      if(p.partner==="active")uu.push({l:"Partner "+p.def.partner.n+" (LP "+p.def.partner.lp+")",v:"partner"});
      p.scene.filter(canDeduce).forEach(function(c){uu.push({l:c.n+" (LP "+lpOf(c)+")",v:c.uid})});
      uu.push({l:"Back",v:null});
      var v=a.v!=null&&uu.some(function(u){return u.v===a.v})?a.v:await ask("Deduce with which card?","It goes to sleep and you gain evidence equal to its LP, taken from the top of your deck. The opponent may use Misdirect.",uu);
      if(v!==null){await deduce(p,v==="partner"?"partner":p.scene.find(function(c){return c.uid===v}));tip("Evidence cards come face down from your deck. Watch your deck size: running out means a refresh.")}
    }
    else if(a.t==="action"){
      var ats=p.scene.filter(canAct).map(function(c){return {l:c.n+" (AP "+apOf(c,p)+")",v:c.uid}});ats.push({l:"Back",v:null});
      var av2=a.v!=null&&ats.some(function(u){return u.v===a.v})?a.v:await ask("Take an Action with which character?","The character goes to sleep. The opponent may guard before anything else happens.",ats);
      if(av2===null)continue;
      var atk=p.scene.find(function(c){return c.uid===av2});
      var ts=[];
      if(caseOpen(atk,o))ts.push({l:"Opposing case ("+o.ev.length+" evidence)",v:"case"});
      targetsOf(atk,o).forEach(function(c){ts.push({l:c.n+" (AP "+apOf(c,o)+(c.state==="stun"?", stunned)":c.state==="sleep"?", sleeping)":")"),v:c.uid})});
      ts.push({l:"Back",v:null});
      var tv=a.tgt!=null&&ts.some(function(u){return u.v===a.tgt})?a.tgt:await ask("Target of "+atk.n+"'s Action","You can only target the opposing case if it has evidence, or an opposing character that is sleeping.",ts);
      if(tv===null)continue;
      await doAction(0,atk,tv==="case"?{kind:"case"}:{kind:"char",c:o.scene.find(function(c){return c.uid===tv})});
    }
  }
}

/* ---------- game setup ---------- */
async function startGame(keyA,keyB,sim,bots,opts){
  if(!sim)loadCustom();
  opts=opts||{};
  G={p:[mkP(0,DECKS[keyA]),mkP(1,DECKS[keyB])],turn:0,cur:0,over:null,log:[],tip:"",act:null,ask:null,mull:null,hintMode:false,info:null,sim:!!sim,bot:bots||["normal",BOT],
     hot:!sim&&!!opts.hot,seat:0,tutor:!sim&&!!opts.tutor,keys:[keyA,keyB],frames:[]};
  if(G.tutor)G.bot=["normal","easy"];
  var first=rnd(2);
  G.p[first].lv=G.p[first].def.caze.lv[0];
  G.p[1-first].lv=G.p[1-first].def.caze.lv[1];
  try{
    log((G.hot?"Player "+(first+1)+" goes":first===0?"You go":"The opponent goes")+" first (coin toss). Case levels: first player "+G.p[first].lv+" evidence, second player "+G.p[1-first].lv+". Each side draws 5 cards.");
    [0,1].forEach(function(i){draw(G.p[i],5)});
    var intro=fxOn()&&FX.on()&&!!FX.versus;
    if(intro){render();await vsIntro(first)}
    var humanMull=!G.sim;
    for(var hm=0;humanMull&&hm<(G.hot?2:1);hm++){
      if(hm===1)await handOff();
      var sel=await new Promise(function(r){G.mull={sel:{},r:r};render()});
      G.mull=null;
      var h=G.p[0];
      if(sel.length){
        var back=h.hand.filter(function(c){return sel.indexOf(c.uid)>-1});
        h.hand=h.hand.filter(function(c){return sel.indexOf(c.uid)<0});
        h.deck=shuffle(h.deck.concat(back));
        draw(h,back.length);
        log("You redraw "+back.length+" card"+(back.length>1?"s":"")+".");
      }
    }
    var mullers=G.sim?[0,1]:G.hot?[]:[1];
    mullers.forEach(function(i){
      if(lvlOf(i)==="easy")return;
      var ai=G.p[i],ab=ai.hand.filter(function(c){return c.t==="c"&&c.lv>=6});
      if(ab.length){
        ai.hand=ai.hand.filter(function(c){return !(c.t==="c"&&c.lv>=6)});ai.deck=shuffle(ai.deck.concat(ab));
        draw(ai,ab.length);
        log(nm(i)+" redraw"+(i?"s ":" ")+ab.length+" card"+(ab.length>1?"s":"")+".");
      }
    });
    if(!intro)say("start");
    for(;;){
      G.turn++;G.cur=(first+G.turn-1)%2;
      if(G.sim&&G.turn>200){G.over={w:-1,why:"turn cap"};throw OVER}
      /* two players: whoever moves now sits at index 0 (the bottom of the screen) */
      if(G.hot){if(G.seat!==G.cur)await handOff();G.cur=0}
      if(fxOn()&&G.cur===1)FX.sound("turn");
      var p=G.p[G.cur];
      if(G.sim){
        G.p.forEach(function(q){
          var n=q.deck.length+q.hand.length+q.file.length+q.ev.length+q.rem.length+q.scene.length+q.pa.length+q.scene.reduce(function(s,c){return s+(c.under||[]).length+(c.stack||[]).length},0);
          if(n!==40)throw new Error("card count "+n+" for player "+q.i+" on turn "+G.turn);
        });
      }
      cleanup();
      if(G.cur===1){G.recap=[];G.recapStart=[G.p[0].ev.length,G.p[1].ev.length];
        var opp=G.p[1];if(opp.phase==="solution"&&opp.lv-opp.ev.length<=2)say("ahead");else if(G.turn<=2||rnd(2))say("turn")}
      autoPhase(p);
      var starters=p.scene.slice();
      await fireAll(p,starters,"main",{});
      await paWatch(p,"main",{});await paStageCheck();
      if(!G.hot&&(G.sim||G.cur===1))await aiTurn(G.cur);
      else{G.tip=G.hot?TT("Player "+(G.seat+1)+": play, deduce, take Actions, or end your turn.","Người chơi "+(G.seat+1)+": đánh bài, suy luận, Hành động hoặc kết thúc lượt."):"Main phase: play, deduce, take Actions, or end your turn.";await humanTurn()}
      cleanup();
    }
  }catch(e){if(e!==OVER)throw e}
  if(!G.sim)gameDone();
  render();
  return G;
}


/* ---------- fan touches: the opposing partner talks during the game (original lines, not quotes) ---------- */
var SAY={
 conan:{start:[["Let's see if you can keep up with me!","Để xem bạn có theo kịp mình không nhé!"]],
  turn:[["Hmm… something doesn't add up.","Hừm… có gì đó không khớp."],["Every clue leads somewhere.","Manh mối nào cũng dẫn tới đâu đó."]],
  ahead:[["Just one more piece and the puzzle is complete.","Chỉ thiếu một mảnh nữa là ghép xong."]],
  ko:[["Sorry! That was the only logical move.","Xin lỗi nhé! Đó là nước đi hợp lý duy nhất."]],
  hurt:[["Ow… I didn't see that coming.","Ui… mình không ngờ tới chiêu đó."]],
  win:[["Case closed. The truth always comes out!","Vụ án khép lại. Sự thật luôn lộ diện!"]],
  lose:[["Well played… you'd make a fine detective.","Hay lắm… bạn sẽ là một thám tử giỏi đấy."]],
  mywin:[["Great deduction, partner!","Suy luận tuyệt lắm, cộng sự!"]]},
 org:{start:[["Don't expect any mercy from the Organization.","Đừng mong Tổ chức nương tay."]],
  turn:[["The shadows are moving…","Bóng tối đang chuyển động…"],["Every move is being watched.","Mọi nước đi đều bị theo dõi."]],
  ahead:[["It's almost time to make the evidence disappear.","Sắp đến lúc xóa sạch chứng cứ rồi."]],
  ko:[["One less problem.","Bớt đi một rắc rối."]],
  hurt:[["Tch. Careless.","Chậc. Bất cẩn quá."]],
  win:[["No traces left behind.","Không để lại dấu vết nào."]],
  lose:[["So the light wins… this time.","Vậy là ánh sáng thắng… lần này thôi."]],
  mywin:[["Hmph. Not bad at all.","Hừm. Không tệ chút nào."]]},
 heiji:{start:[["The detective of the West is here! Ready?","Thám tử miền Tây đến rồi đây! Sẵn sàng chưa?"]],
  turn:[["Leave this one to me!","Cứ để vụ này cho tôi!"],["I'm faster than Kudo, you know.","Tôi nhanh hơn Kudo đấy nhé."]],
  ahead:[["I can almost see the answer!","Tôi gần thấy đáp án rồi!"]],
  ko:[["Ha! Too slow!","Ha! Chậm quá!"]],
  hurt:[["Ouch! Kazuha's gonna laugh at me…","Ui da! Kazuha sẽ cười tôi mất…"]],
  win:[["Told ya! The West wins!","Thấy chưa! Miền Tây thắng!"]],
  lose:[["Argh! Rematch, right now!","Á! Đấu lại ngay!"]],
  mywin:[["Now that's how ya solve a case!","Phá án là phải thế chứ!"]]},
 kid:{start:[["Ladies and gentlemen, the show begins!","Thưa quý vị, màn trình diễn bắt đầu!"]],
  turn:[["Now you see me…","Giờ thì bạn thấy tôi…"],["Watch closely, detective.","Nhìn kỹ nhé, thám tử."]],
  ahead:[["The final trick is almost ready.","Màn ảo thuật cuối sắp sẵn sàng."]],
  ko:[["Poof! Gone, just like magic.","Bùm! Biến mất như ảo thuật."]],
  hurt:[["Oh? A clever trick of your own.","Ồ? Bạn cũng có chiêu hay đấy."]],
  win:[["And for my final trick… victory!","Và màn cuối cùng… chiến thắng!"]],
  lose:[["You caught me this time, detective.","Lần này bạn bắt được tôi rồi, thám tử."]],
  mywin:[["A dazzling finish! Take a bow.","Kết màn rực rỡ! Cúi chào nào."]]},
 akai:{start:[["Let's begin. I'm always aiming.","Bắt đầu thôi. Tôi luôn nhắm sẵn."]],
  turn:[["Patience. The target will move.","Kiên nhẫn. Mục tiêu sẽ cử động."],["I've already read your next step.","Tôi đã đọc được bước tiếp theo của bạn."]],
  ahead:[["One more shot is all I need.","Chỉ cần thêm một phát nữa."]],
  ko:[["Target down.","Đã hạ mục tiêu."]],
  hurt:[["Interesting. You're sharper than I thought.","Thú vị. Bạn sắc sảo hơn tôi nghĩ."]],
  win:[["Checkmate.","Chiếu tướng."]],
  lose:[["Well done. I'll remember that.","Làm tốt lắm. Tôi sẽ nhớ điều đó."]],
  mywin:[["A clean finish. Good work.","Kết thúc gọn gàng. Làm tốt lắm."]]},
 amuro:{start:[["Shall we? I'll be serving up a challenge.","Bắt đầu nhé? Tôi sẽ phục vụ bạn một thử thách."]],
  turn:[["Everything is going according to plan.","Mọi thứ đang theo đúng kế hoạch."],["Public Security never rests.","Công an không bao giờ nghỉ."]],
  ahead:[["The pieces are falling into place.","Các mảnh ghép đang vào đúng chỗ."]],
  ko:[["Sorry, I have a country to protect.","Xin lỗi, tôi còn cả đất nước phải bảo vệ."]],
  hurt:[["Hm. I'll have to adjust the plan.","Hừm. Phải chỉnh lại kế hoạch thôi."]],
  win:[["Plan complete.","Kế hoạch hoàn tất."]],
  lose:[["Impressive. I underestimated you.","Ấn tượng đấy. Tôi đã đánh giá thấp bạn."]],
  mywin:[["Perfect timing. Well done!","Đúng lúc tuyệt vời. Giỏi lắm!"]]},
 any:{start:[["Good luck. You'll need it!","Chúc may mắn. Bạn sẽ cần đấy!"]],
  turn:[["My move. Let's see…","Đến lượt tôi. Để xem nào…"],["I have a plan.","Tôi có kế hoạch rồi."]],
  ahead:[["I'm one step from solving it!","Tôi chỉ còn một bước nữa là phá án!"]],
  ko:[["Got you!","Bắt được rồi!"]],
  hurt:[["Hey, that was mine!","Này, đó là của tôi mà!"]],
  win:[["Case solved!","Phá án rồi!"]],
  lose:[["You win this one!","Ván này bạn thắng!"]],
  mywin:[["We did it, partner!","Mình làm được rồi, cộng sự!"]]}
};
function sayPick(key,ev){var set=SAY[key]||SAY.any,l=set[ev]||SAY.any[ev];return l?l[rnd(l.length)]:null}
function sayLine(key,ev){var x=sayPick(key,ev);return x?TT(x[0],x[1]):""}
function talkOK(){return G&&!G.sim&&!G.hot&&G.puzzle===undefined&&!G.daily}
/* the opponent (player 1) says something; shown above the board, and in the bar on phones */
function say(ev){if(!talkOK())return;var x=sayPick(G.p[1].def.key,ev);if(x)G.say={t:x,ev:ev,at:Date.now()}}
function sayHTML(){
  if(!G||!G.say||!talkOK())return "";
  var age=Date.now()-G.say.at;if(age>7000)return "";
  var d=G.p[1].def,pic=cimg(d.set,d.partnerNo,"sayimg",d.partner.n);
  return '<div class="saybub say-'+G.say.ev+'" style="animation-delay:-'+age+'ms">'+(pic?'<span class="saypic">'+pic+'</span>':'')+'<div><b>'+d.partner.n+'</b><span>“'+TT(G.say.t[0],G.say.t[1])+'”</span></div></div>';
}

/* what a Partner calls out when one of their cards is played, when their character wins or loses a Contact, when a card of
   theirs goes to the Remove area (foe: the opponent did it, own: they did it themselves), and when they solve the case ({n} = the card's name).
   Conan's famous line is quoted; everything else is original. jp: big Japanese lettering. x, y: where the eyes are on the
   Partner card, zoom: how close the picture gets (see paint in assets/fx.js) */
var CALL={
 conan:{x:.5,y:.37,zoom:2.5,re:/Conan|Shinichi/i,jp:"真実はいつもひとつ！",
  play:[["{n}, I need your help!","{n}, giúp mình với!"],["Follow that clue, {n}!","Theo manh mối đó, {n}!"]],event:[["That's it! {n}!","Ra là vậy! {n}!"]],
  won:[["Just as I deduced!","Đúng như mình suy luận!"],["Got you!","Bắt được rồi nhé!"]],lost:[["Damn… I missed something!","Chết tiệt… mình bỏ sót gì đó!"],["No way… think again!","Không thể nào… nghĩ lại xem!"]],
  foe:[["They got one… I won't forget this!","Mất một lá… mình sẽ nhớ đấy!"],["Hey! Give that back!","Này! Trả lại đây!"]],own:[["It's worth it for the truth.","Đáng mà, vì sự thật."],["One step back, two steps forward.","Lùi một bước, tiến hai bước."]],
  solve:[["There is only one truth!","Sự thật luôn chỉ có một!"]]},
 org:{x:.44,y:.362,zoom:2.7,re:/Sherry|Haibara|Shiho|Gin\b|Vodka|Vermouth/i,jp:"事件解決",
  play:[["Your move, {n}.","Tới lượt rồi, {n}."],["{n}. Leave no trace.","{n}. Đừng để lại dấu vết."]],event:[["Just as calculated: {n}.","Đúng như tính toán: {n}."]],
  won:[["As expected.","Đúng như dự đoán."],["You were never a match.","Chưa bao giờ là đối thủ cả."]],lost:[["A miscalculation…","Tính sai rồi…"],["Tch. Fall back.","Chậc. Rút lui."]],
  foe:[["You'll regret that.","Rồi sẽ phải hối hận."],["Noted. And it will be repaid.","Đã ghi nhớ. Sẽ trả đủ."]],own:[["Erase the traces.","Xóa dấu vết đi."],["No longer needed.","Không còn cần nữa."]],
  solve:[["The formula is complete. This case is over.","Công thức đã hoàn tất. Vụ án kết thúc."]],alt:[["No evidence left. It never happened.","Không còn chứng cứ. Chuyện chưa từng xảy ra."]]},
 heiji:{x:.5,y:.285,zoom:2.9,re:/Heiji|Kazuha/i,jp:"事件解決や！",
  play:[["You're up, {n}!","Lên đi, {n}!"],["Let's go, {n}!","Đi nào, {n}!"]],event:[["Got it! {n}!","Hiểu rồi! {n}!"]],
  won:[["How's that, huh?!","Thấy sao hả?!"],["Bull's-eye!","Trúng phóc!"]],lost:[["Argh, not like this!","Á, không thể thế này!"],["Lucky shot… next time!","Ăn may thôi… lần sau nhé!"]],
  foe:[["Hey! That was mine!","Ê! Lá đó của tôi mà!"],["Now you've made me mad!","Chọc giận tôi rồi đấy!"]],own:[["I can spare this one!","Lá này bỏ được!"],["Go big or go home!","Chơi thì phải chơi lớn!"]],
  solve:[["I've cracked it! The West's great detective wins!","Phá được rồi! Thám tử miền Tây thắng!"]]},
 kid:{x:.55,y:.345,zoom:2.7,re:/Kid|Kaito/i,jp:"イッツ・ショータイム！",
  play:[["Presenting… {n}!","Xin giới thiệu… {n}!"],["Your cue, {n}!","Đến lượt diễn rồi, {n}!"]],event:[["Now for a trick: {n}!","Và đây là ảo thuật: {n}!"]],
  won:[["And the crowd goes wild!","Khán giả vỡ òa!"],["Too easy. Did you blink?","Dễ quá. Bạn vừa chớp mắt à?"]],lost:[["Oh my, my trick was exposed.","Ôi chà, trò ảo thuật bị lộ rồi."],["Even magicians slip.","Ảo thuật gia cũng có lúc trượt tay."]],
  foe:[["Stealing from a thief? How bold.","Trộm của kẻ trộm sao? Gan thật."],["Tut-tut. That's my act.","Chậc chậc. Đó là nghề của tôi."]],own:[["Now you see it… now you don't.","Vừa thấy đây… đã biến mất."],["Every trick has a price.","Ảo thuật nào cũng có giá."]],
  solve:[["The mystery vanishes, and so do I!","Bí ẩn tan biến, và tôi cũng vậy!"]]},
 akai:{x:.37,y:.275,zoom:2.9,re:/Akai|Okiya/i,jp:"チェックメイト",
  play:[["Take position, {n}.","Vào vị trí, {n}."],["Cover me, {n}.","Yểm trợ tôi, {n}."]],event:[["Target in sight. {n}.","Đã thấy mục tiêu. {n}."]],
  won:[["Target down.","Đã hạ mục tiêu."],["Right on the mark.","Trúng đích."]],lost:[["Missed… Adjusting aim.","Trượt rồi… Chỉnh lại tầm ngắm."],["Not bad. I felt that.","Khá đấy. Đau thật."]],
  foe:[["You found my position.","Lộ vị trí rồi."],["That shot will be returned.","Phát súng đó sẽ được đáp trả."]],own:[["Spent shell. Next round.","Vỏ đạn thôi. Viên tiếp theo."],["A calculated loss.","Mất mát đã tính trước."]],
  solve:[["One shot, one answer. Case closed.","Một phát súng, một đáp án. Khép lại vụ án."]]},
 amuro:{x:.55,y:.32,zoom:2.7,re:/Amuro|Furuya|Bourbon/i,jp:"事件解決",
  play:[["Right on time, {n}.","Đúng lúc lắm, {n}."],["I'm counting on you, {n}!","Trông cậy cả vào {n}!"]],event:[["All part of the plan: {n}.","Đều nằm trong kế hoạch: {n}."]],
  won:[["Exactly as planned.","Đúng như kế hoạch."],["That's how it's done.","Phải làm như thế chứ."]],lost:[["That wasn't in the plan…","Chuyện này không có trong kế hoạch…"],["You're better than I thought.","Bạn giỏi hơn tôi nghĩ."]],
  foe:[["You shouldn't have done that.","Không nên làm vậy đâu."],["I'll remember that move.","Tôi sẽ nhớ nước đi đó."]],own:[["It served its purpose.","Nó đã xong nhiệm vụ."],["Clearing the table.","Dọn bàn thôi."]],
  solve:[["Every piece fits. The case is solved.","Mọi mảnh ghép đã khớp. Vụ án đã được phá."]]},
 any:{x:.5,y:.33,zoom:2.2,re:null,jp:"事件解決",
  play:[["Go, {n}!","Lên nào, {n}!"],["I'm counting on you, {n}!","Trông cậy vào {n}!"]],event:[["Now! {n}!","Ngay lúc này! {n}!"]],
  won:[["We did it!","Được rồi!"],["Great work!","Làm tốt lắm!"]],lost:[["Oh no…","Ôi không…"],["We'll get them next time!","Lần sau sẽ thắng!"]],
  foe:[["Hey, that hurt!","Này, đau đấy!"],["We'll make up for it!","Ta sẽ gỡ lại!"]],own:[["A small sacrifice.","Một hy sinh nhỏ."],["This is part of the plan.","Nằm trong kế hoạch cả."]],
  solve:[["I've solved the case!","Tôi đã phá được vụ án!"]],alt:[["All the evidence is gone.","Mọi chứng cứ đã biến mất."]]}
};
var CALLCOL={blue:["#1f6fe0","#5ad1ff"],black:["#4a3a78","#a884ff"],green:["#138a4b","#7be36a"],white:["#5f7fa8","#dfeaff"],red:["#c4231f","#ff9a4d"],yellow:["#d18a00","#ffe25a"]};
/* the lines for a deck's Partner; own decks use the Partner's name (the picture's framing is only known for starter cards) */
function callOf(d){
  if(CALL[d.key])return CALL[d.key];
  var k=Object.keys(CALL).find(function(x){return CALL[x].re&&CALL[x].re.test(d.partner.n)});
  return k?Object.assign({},CALL[k],{x:CALL.any.x,y:CALL.any.y,zoom:CALL.any.zoom}):CALL.any;
}
function callLine(list,n){var x=list[rnd2(list.length)],s=TT(x[0],x[1]);return n?s.replace("{n}",nmz(n)):s}
/* decoration has its own dice, so it never changes how a game plays out */
var DICE=0;function rnd2(n){return DICE++%n}
function callFace(d){var c=callOf(d);return {img:cimg(d.set,d.partnerNo,"fxface",""),x:c.x,y:c.y,zoom:c.zoom}}
function partnerCall(p,c){if(fxOn()&&FX.on()&&FX.partnerCall)(G.fxq=G.fxq||[]).push({k:"call",p:p.i,c:c})}
/* ---- cards going to the Remove area ----
   Cards get there from many places in the code, so the Remove area itself is watched. Who caused it: the winner of a Contact or an
   attack on the case (G.koBy, G.remBy), the player whose ability or effect is running (G.curOwner), otherwise the owner
   (costs, used Events and Cut-ins, switching a character out). Imagined games are plain copies and are never watched. */
function remCause(p){
  if(G.koBy)return G.koBy.o===p?"own":"foe";
  if(G.remBy!==undefined&&G.remBy!==null)return G.remBy===p.i?"own":"foe";
  if(G.payingCost||G.curOwner===undefined||G.curOwner===null)return "own";
  return G.curOwner===p.i?"own":"foe";
}
function watchRem(p){
  if(p._watched)return;
  Object.defineProperty(p,"_watched",{value:true});
  function note(cards){if(G&&!G.sim&&!G.over&&G.turn>0&&G.p.indexOf(p)>-1)cards.forEach(function(c){(G.remq=G.remq||[]).push({o:p,c:c,by:remCause(p),ko:!!G.koBy})})}
  function wrap(a){
    if(!Object.prototype.hasOwnProperty.call(a,"push"))Object.defineProperty(a,"push",{value:function(){note([].slice.call(arguments));return Array.prototype.push.apply(this,arguments)}});
    return a;
  }
  var list=wrap(p.rem);
  Object.defineProperty(p,"rem",{enumerable:true,configurable:true,get:function(){return list},set:function(v){var old=list;note(v.filter(function(c){return old.indexOf(c)<0}));list=wrap(v)}});
}
/* one small panel per player and cause; several cards at once are counted */
function showRemoved(){
  var q=(G.remq||[]).splice(0),groups=[];
  if(!FX.partnerRemoved||!FX.on()||G.over)return;
  q.forEach(function(e){var g=groups.find(function(x){return x.o===e.o&&x.by===e.by});if(g)g.n++;else groups.push(Object.assign({n:1},e))});
  groups.forEach(function(e){
    var p=e.o,d=p.def,mat=root.querySelector(p.i===0?".mat-me":".mat-op"),phone=innerWidth<=700;if(!mat)return;
    FX.partnerRemoved({side:p.i===0?"me":"op",by:e.by,n:e.n,card:nmz(e.c.n||""),face:callFace(d),color:(CALLCOL[d.color]||CALLCOL.blue)[0],line:callLine(callOf(d)[e.by]),
      pile:function(){return root.querySelector((p.i===0?".mat-me":".mat-op")+" .c-remove .remp")},spot:function(){return root.querySelector((p.i===0?".mat-me":".mat-op")+" .c-partner .imgbtn")},
      phone:phone,delay:e.ko?1500:0}); /* after a Contact, its own panel goes first */
  });
}
/* a Contact is over: both Partners react. hit: the defending character was removed */
function contactCalls(p,o,atk,def,hit){
  if(!fxOn()||!FX.on()||!FX.partnerCall)return;
  (G.fxq=G.fxq||[]).push({k:"call",p:p.i,c:atk,mood:hit?"won":"lost",stamp:hit?TT("Success!","Thành công!"):TT("Failed!","Thất bại!")},
    {k:"call",p:o.i,c:def,mood:hit?"lost":"won",stamp:hit?TT("Defeated!","Bị hạ!"):TT("Defended!","Thủ vững!")});
}
function showCall(e){
  if(e.mood&&!e.late){e.late=1;var g=G;setTimeout(function(){if(G===g&&!G.over)showCall(e)},FX.dur(260));return} /* the hit itself is seen first */
  var p=G.p[e.p],d=p.def,c=e.c,ev=c.t==="e",mat=root.querySelector(p.i===0?".mat-me":".mat-op");
  FX.partnerCall({spot:mat&&mat.querySelector(".c-partner .imgbtn"),area:zoneRect({p:p.i,z:"scene"}),face:callFace(d),name:nmz(d.partner.n),
    mood:e.mood,stamp:e.stamp,line:callLine(callOf(d)[e.mood||(ev?"event":"play")],c.n),color:(CALLCOL[d.color]||CALLCOL.blue)[0],right:p.i===1,card:ev&&!e.mood?cimg(c.set,c.img,"fxim",""):""});
}
function solveFx(p){
  var d=p.def,c=callOf(d),col=CALLCOL[d.color]||CALLCOL.blue,alt=d.caze.alt;
  return FX.manga({face:callFace(d),color:col[0],color2:col[1],name:nmz(d.partner.n),jp:alt?"":c.jp,quote:callLine(alt&&(c.alt||CALL.any.alt)||c.solve),title:alt?TT("Evidence destroyed!","Đã xóa sạch chứng cứ!"):TT("Case solved!","Phá án!")});
}

/* the start of a match (assets/fx.js, versus) */
async function vsIntro(first){
  function one(p){var d=p.def;return {face:callFace(d),color:(CALLCOL[d.color]||CALLCOL.blue)[0],name:nmz(d.partner.n),line:sayLine(CALL[d.key]?d.key:"any","start"),
    who:G.hot?TT("Player "+(p.i+1),"Người chơi "+(p.i+1)):p.i?TT("Opponent","Đối thủ")+" · "+(LANG==="vi"?V(BOTS[lvlOf(1)].name):BOTS[lvlOf(1)].name):TT("You","Bạn")}}
  await FX.versus({me:one(G.p[0]),op:one(G.p[1]),first:first?"op":"me",result:G.hot?TT("Player "+(first+1)+" goes first!","Người chơi "+(first+1)+" đi trước!"):first?TT("The opponent goes first!","Đối thủ đi trước!"):TT("You go first!","Bạn đi trước!")});
  FX.deal([].slice.call(root.querySelectorAll(".mat-me .pc,.mat-op .card-back")).sort(function(a,b){var i=function(x){return [].indexOf.call(x.parentNode.children,x)};return i(a)-i(b)}),function(el){return zoneRect({p:el.classList.contains("pc")?0:1,z:"deck"})});
}
/* a character's ability goes off: kind is how it started */
var ABKIND={enter:["On entry","Khi vào sân"],decl:["Declared ability","Năng lực tuyên bố"],leave:["On leaving","Khi rời sân"],end:["End of turn","Cuối lượt"],oppEnd:["End of turn","Cuối lượt"],main:["Start of turn","Đầu lượt"],deduce:["When deducing","Khi suy luận"],action:["When attacking","Khi Hành động"],guard:["When guarding","Khi cản"],ko:["After winning a Contact","Sau khi thắng Tiếp xúc"]};
function abilityFx(p,c,kind){
  if(!fxOn()||!FX.on()||!FX.ability||!c||c.t==="e"||c.isCase||!c.n)return;
  var now=Date.now();if(G.abU===c.uid&&now-G.abAt<900)return;G.abU=c.uid;G.abAt=now;
  (G.fxq=G.fxq||[]).push({k:"abil",p:p.i,c:c,kind:kind});
}
function showAbility(e){
  var side=e.p===0?"me":"op",k=ABKIND[e.kind]||["Ability","Năng lực"],box=document.createElement("div");box.innerHTML=String(e.c.txt||"");
  var t=(LANG==="vi"?V(box.textContent):box.textContent).replace(/\s+/g," ").trim();if(t.length>96)t=t.slice(0,94).replace(/\s\S*$/,"")+"…";
  FX.ability({side:side,name:nmz(e.c.n),kind:TT(k[0],k[1]),text:t,el:function(){return root.querySelector('.slot[data-u="'+e.c.uid+'"]')},area:function(){var r=zoneRect({p:e.p,z:"scene"});return r&&{x:r.x+r.w/2-40,y:r.y+r.h/2-10,w:80,h:20}}});
}
/* what the music should be: whoever enters the solution phase first decides the piece (yours is heroic, the opponent's is
   threatening), and it stays until the match ends. tense: someone is one evidence card away from solving the case.
   With two players on one device there is no "opponent", so it is always the heroic one. */
function firstSolution(){
  if(!G.firstSol){var f=G.p.filter(function(p){return p.phase==="solution"});if(f.length){G.firstSol=G.hot||f.indexOf(G.p[0])>-1?"hero":"danger";G.solAt=Date.now()}}
  return G.firstSol||"";
}
function matchMusic(){
  if(!G||!G.p||G.sim)return {style:"calm",tense:false};
  return {style:firstSolution()||"calm",tense:!G.over&&G.p.some(function(p){return p.phase==="solution"&&p.lv-p.ev.length<=1})};
}

/* ---------- hint for the player ---------- */
var SUG=null;
function suggest(){var t=suggest0();return t}
function suggest0(){
  var p=G.p[0],o=G.p[1];SUG={a:"end"};
  if(!solveReason(p)&&p.ev.length>=p.lv){SUG={a:"solve"};return TT("You have enough evidence and an active partner: declare Case Solved now to win!","Bạn đã đủ chứng cứ và Cộng sự đang thức: tuyên bố Phá án ngay để thắng!");}
  var hand=p.hand.filter(function(c){return !canPlay(p,c,false)}).sort(function(a,b){return playValue(p,b)-playValue(p,a)});
  var swift=hand.filter(function(c){return c.t==="c"&&c.swift&&lpOf(c)>0})[0];
  if(p.phase==="solution"&&swift){SUG={a:"hand",v:swift.uid};return TT("Play "+swift.n+" first. It has Swift, so it can deduce this turn.","Hãy chơi "+swift.n+" trước. Lá này có Nhanh nhẹn nên suy luận được ngay lượt này.");}
  if(!swift&&!p.usedHint&&p.file.length&&!p.noHint&&p.phase==="solution"&&p.scene.length<maxScene(p)){
    var top=p.file[p.file.length-1];
    if(top&&top.t==="c"&&top.swift&&top.lv<=cap(p)-1){SUG={a:"hint"};return TT("Nothing in your hand helps. Try Next Hint: the top FILE card ("+top.n+") comes to your hand and you may play it.","Bài trên tay không giúp được. Thử Gợi ý kế tiếp: lá FILE trên cùng ("+top.n+") về tay và bạn có thể chơi nó.");}
  }
  if(hand.length&&p.scene.length<maxScene(p)){SUG={a:"hand",v:hand[0].uid};return TT("Play "+hand[0].n+" from your hand. It is your strongest card you can play now.","Chơi "+hand[0].n+" từ tay. Đây là lá mạnh nhất bạn chơi được lúc này.");}
  if(p.phase==="case"&&p.partner==="active"&&p.file.length>=6){SUG={a:"assist"};return TT("Use Assist: your partner joins the FILE area, you reach 7 FILE cards and your case moves to the solution phase.","Dùng Hỗ trợ: Cộng sự vào khu FILE, bạn có 7 lá FILE và Vụ án chuyển sang giai đoạn phá án.");}
  var m=hardMove(p,o);
  if(m){
    if(m.kind==="deduce"){SUG={a:"deduce"};return TT("Deduce with "+m.c.n+" (LP "+lpOf(m.c)+")."+(p.phase==="solution"?" Keep your partner awake: it must be active to declare Case Solved.":""),"Suy luận với "+m.c.n+" (LP "+lpOf(m.c)+")."+(p.phase==="solution"?" Giữ Cộng sự thức: phải thức mới tuyên bố Phá án được.":""));}
    if(m.kind==="case"){SUG={a:"action"};return TT("Take an Action with "+m.c.n+" against the opposing case to knock away their evidence.","Dùng "+m.c.n+" thực hiện Hành động vào Vụ án của đối thủ để loại chứng cứ của họ.");}
    SUG={a:"action"};return TT("Take an Action with "+m.c.n+" (AP "+apOf(m.c,p)+") against the sleeping "+m.t.n+" (AP "+apOf(m.t,o)+").","Dùng "+m.c.n+" (AP "+apOf(m.c,p)+") thực hiện Hành động vào "+m.t.n+" đang ngủ (AP "+apOf(m.t,o)+").");
  }
  if(p.partner==="active"&&p.phase==="case"){SUG={a:"deduce"};return TT("Deduce with your partner before you end the turn: free evidence.","Suy luận bằng Cộng sự trước khi kết thúc lượt: chứng cứ miễn phí.");}
  return TT("Nothing more to gain this turn. End your turn.","Lượt này không còn gì để làm. Kết thúc lượt.");
}

/* ---------- puzzles: win this turn ---------- */
var PUZZLES=[
 {name:["Partner last","Cộng sự sau cùng"],goal:["You have 6 of 7 evidence in the solution phase. Solve the case this turn.","Bạn có 6/7 chứng cứ ở giai đoạn phá án. Hãy phá án trong lượt này."],
  setup:function(me){me.scene=[onScene(me,"ayumi")];me.ev=takeN(me,6);me.file=takeN(me,7)}},
 {name:["Swift arrival","Đến thật nhanh"],goal:["5 of 7 evidence and one awake character. Which card do you play to win?","5/7 chứng cứ và một nhân vật đang thức. Bạn chơi lá nào để thắng?"],
  setup:function(me){me.scene=[onScene(me,"genta")];me.hand=[take(me,"kogoro"),take(me,"ayumi"),take(me,"c7")];me.ev=takeN(me,5);me.file=takeN(me,7)}},
 {name:["A hint from the FILE","Gợi ý từ FILE"],goal:["5 of 7 evidence, and your hand cannot help. Look at your FILE area and solve the case this turn.","5/7 chứng cứ và bài trên tay không giúp được. Hãy nhìn khu FILE và phá án trong lượt này."],
  setup:function(me){var top=take(me,"c7");me.scene=[onScene(me,"ran3")];me.hand=[take(me,"shin")];me.ev=takeN(me,5);me.file=takeN(me,7).concat([top])}}
];
function take(p,k){var i=p.deck.findIndex(function(c){return c.k===k});return i<0?null:p.deck.splice(i,1)[0]}
function takeN(p,n){var out=[];for(var i=0;i<n;i++){var j=p.deck.findIndex(function(c){return c.t==="c"&&!c.swift&&c.k!=="c4"});out.push(p.deck.splice(j,1)[0])}return out}
function onScene(p,k){var c=mkChar(take(p,k));c.fresh=false;return c}
async function startPuzzle(i){
  var z=PUZZLES[i];
  G={p:[mkP(0,DECKS.conan),mkP(1,DECKS.org)],turn:5,cur:0,over:null,log:[],tip:"",act:null,ask:null,mull:null,hintMode:false,info:null,sim:false,bot:["normal","normal"],puzzle:i};
  var me=G.p[0],op=G.p[1];
  me.hand=[];me.lv=7;me.phase="solution";z.setup(me);
  op.lv=6;op.scene=[onScene(op,"vodka"),onScene(op,"korn")];op.scene.forEach(function(c){c.state="sleep"});op.hand=[take(op,"chianti")];op.ev=takeN(op,2);op.file=takeN(op,5);
  log(TT("Puzzle "+(i+1)+": "+z.name[0]+".","Câu đố "+(i+1)+": "+z.name[1]+"."));
  G.tip=""+TT(z.goal[0],z.goal[1]);
  try{
    await humanTurn();
    G.over={w:1,why:TT("The turn ended before the case was solved. Try again!","Lượt đã hết mà chưa phá được án. Thử lại nhé!")};
  }catch(e){if(e!==OVER)throw e}
  G.act=null;G.ask=null;
  if(G.over&&G.over.w===0){try{var d=puzzlesDone();d[i]=1;localStorage.setItem("conanPuzzles",JSON.stringify(d))}catch(e){}}
  render();
  return G;
}
function puzzlesDone(){var d=null;try{d=JSON.parse(localStorage.getItem("conanPuzzles"))}catch(e){}return d&&typeof d==="object"?d:{}}

/* ---------- deck test: own deck against each starter deck, bot vs bot ---------- */
var TEST=null;
async function deckTest(per){
  per=per||50;
  var ks=starterKeys();
  TEST={running:true,done:0,total:ks.length*per*2,res:{},errors:0};
  render();
  for(var i=0;i<ks.length;i++){
    var r=TEST.res[ks[i]]=[0,0];
    for(var n=0;n<per*2;n++){
      var mineFirst=n%2===0;
      try{
        var g=await startGame(mineFirst?"custom":ks[i],mineFirst?ks[i]:"custom",true,["normal","normal"]);
        var w=g.over&&g.over.w;if(w===(mineFirst?0:1))r[0]++;else if(w===0||w===1)r[1]++;
      }catch(e){TEST.errors++}
      G=null;TEST.done++;
      if(TEST.done%4===0){render();await new Promise(function(res){setTimeout(res,0)})}
    }
  }
  TEST.running=false;render();
}
function testPanel(){
  if(!TEST)return "";
  var h='<div class="note" style="margin:0 0 12px"><b>'+TT("Deck test","Thử bộ bài")+'</b> · '+(TEST.running?TT("Playing "+TEST.done+" of "+TEST.total+" bot-vs-bot games…","Đang chơi "+TEST.done+"/"+TEST.total+" ván bot đấu bot…"):TT("Your deck, played by the Sleuth bot against each starter deck.","Bộ bài của bạn do bot Thám tử chơi, đấu với từng bộ khởi đầu."));
  h+='<table class="ttable"><tr><th>'+TT("Against","Đấu với")+'</th><th>'+TT("Won","Thắng")+'</th><th>'+TT("Win rate","Tỉ lệ thắng")+'</th></tr>';
  Object.keys(TEST.res).forEach(function(k){var r=TEST.res[k],n=r[0]+r[1];h+='<tr><td><span class="dot dk-'+DECKS[k].color+'"></span>'+DECKS[k].name+'</td><td>'+r[0]+' / '+n+'</td><td><span class="tbar"><i style="width:'+(n?Math.round(100*r[0]/n):0)+'%"></i></span> '+(n?Math.round(100*r[0]/n):0)+'%</td></tr>'});
  h+='</table>';
  if(!TEST.running)h+='<p class="why" style="margin:6px 0 0">'+TT("Each match-up is played "+(TEST.total/6)+" times, half going first. Only the abilities the game understands are used, so treat this as a rough guide.","Mỗi cặp đấu chơi "+(TEST.total/6)+" ván, một nửa đi trước. Chỉ những năng lực trò chơi hiểu mới được dùng, nên đây chỉ là gợi ý tham khảo.")+(TEST.errors?" ("+TEST.errors+" errors)":"")+'</p>';
  return h+'</div>';
}

/* ---------- animations and sounds (assets/fx.js; the game runs the same without it) ---------- */
var FX=window.ConanFX||null;
function fxOn(){return !!(FX&&G&&!G.sim)}
var ZONES=["hand","scene","deck","file","ev","rem","pa"],ZCELL={hand:".c-hand",scene:".c-scene",deck:".c-deck",file:".c-file",ev:".c-evidence",rem:".c-remove",pa:".c-partner"};
function zoneMap(){
  var m={};
  G.p.forEach(function(p){ZONES.forEach(function(z){p[z].forEach(function(c){if(c)m[c.uid]={p:p.i,z:z}})});p.scene.forEach(function(c){(c.under||[]).forEach(function(x){if(x)m[x.uid]={p:p.i,z:"scene"}});(c.stack||[]).forEach(function(x){m[x.uid]={p:p.i,z:"scene"}})})});
  return m;
}
function zoneRect(z){if(!z)return null;var mat=root.querySelector(z.p===0?".mat-me":".mat-op");return FX.rectOf(mat&&mat.querySelector(ZCELL[z.z]))}
var PREVZ={},PREVS={},PREVT="";
function charState(){var m={};G.p.forEach(function(p){p.scene.forEach(function(c){m[c.uid]=c.state});m["p"+p.i]=p.partner});return m}
function afterRender(before){
  var now=zoneMap(),st=charState(),known=Object.keys(PREVZ).length>0,turnAngle={sleep:90,stun:180};
  if(before)FX.flip(root,before,{
    from:function(u){return zoneRect(PREVZ[u])},
    to:function(u){return zoneRect(now[u])},
    flipNew:function(u){var z=PREVZ[u];return !!z&&(z.z==="deck"||z.z==="file")}
  });
  if(known&&FX.on()){
    Object.keys(now).forEach(function(u){var a=PREVZ[u],b=now[u];
      if(b.z==="scene"&&(!a||a.z!=="scene")){var el=root.querySelector('.slot[data-u="'+u+'"]');if(el){FX.land(el);var hi=findChar(+u);if(hi&&hi.lv>=7&&FX.holo)FX.holo(function(){return root.querySelector('.slot[data-u="'+u+'"]')},b.p===0?"me":"op")}}
      if(a&&a.z==="scene"&&b.z!=="scene"&&before&&before[u])FX.burst(before[u].r,"ko");
    });
    /* cards turn when they fall asleep or wake up */
    Object.keys(st).forEach(function(u){
      if(PREVS[u]===undefined||PREVS[u]===st[u])return;
      var im=u.charAt(0)==="p"?root.querySelector((u==="p0"?".mat-me":".mat-op")+" .c-partner img.pt"):root.querySelector('.slot[data-u="'+u+'"] .art');
      if(im&&u.charAt(0)==="p"&&st[u]==="file"&&FX.walk){FX.walk(zoneRect({p:+u.slice(1),z:"pa"}),zoneRect({p:+u.slice(1),z:"file"}),im);return}
      if(im)FX.turn(im,turnAngle[PREVS[u]]||0,turnAngle[st[u]]||0);
    });
    var tk=G.turn+":"+G.cur+":"+G.seat;
    if(G.turn>0&&!G.over&&tk!==PREVT)FX.banner(G.hot?TT("Player "+(G.seat+1),"Người chơi "+(G.seat+1)):G.cur===0?TT("Your turn","Lượt của bạn"):TT("Opponent's turn","Lượt đối thủ"),TT("Turn ","Lượt ")+G.turn,G.cur===0?"me":"op");
    PREVT=tk;
  }
  var asleep=Object.keys(st).filter(function(u){return st[u]==="sleep"&&PREVS[u]==="active"});PREVS=st;
  /* one sound for what changed most */
  var snd=null;
  Object.keys(now).forEach(function(u){var a=PREVZ[u],b=now[u];if(!a||a.z===b.z)return;
    if(a.z==="scene"&&b.z!=="scene")snd="remove";
    else if(a.z==="hand"&&(b.z==="scene"||b.z==="rem")&&snd!=="remove")snd="play";
    else if(a.z==="deck"&&b.z==="hand"&&!snd)snd="draw";});
  if(snd&&Object.keys(PREVZ).length)FX.sound(snd);
  PREVZ=now;
  /* evidence counters float +N / -N */
  G.p.forEach(function(p){
    var shown=p._evShown;p._evShown=p.ev.length;
    if(shown===undefined||shown===p.ev.length)return;
    var cell=root.querySelector((p.i===0?".mat-me":".mat-op")+" .c-evidence");
    FX.floatText(FX.rectOf(cell),(p.ev.length>shown?"+":"−")+Math.abs(p.ev.length-shown)+" 🔎",p.ev.length>shown?"good":"bad");
    if(p.ev.length>shown){
      FX.sound("evidence");
      /* the light travels from the card that just deduced, or from the deck */
      var src=asleep.map(function(u){return u==="p"+p.i?root.querySelector((p.i===0?".mat-me":".mat-op")+" .c-partner"):now[u]&&now[u].p===p.i?root.querySelector('.slot[data-u="'+u+'"]'):null}).filter(Boolean)[0];
      FX.orbs(FX.rectOf(src)||zoneRect({p:p.i,z:"deck"}),FX.rectOf(cell),p.ev.length-shown);
    }else FX.shake(cell);
    if(FX.caseScan){var cs=root.querySelector((p.i===0?".mat-me":".mat-op")+" .c-case .imgbtn");FX[p.ev.length>shown?"caseScan":"caseCrack"](cs)}
  });
  /* the case opens its solution phase, or has all the evidence it needs: a moment of its own */
  G.p.forEach(function(p){
    var st=caseReady(p)?2:p.phase==="solution"?1:0,was=p._caseShown;p._caseShown=st;
    if(was===undefined||st<=was||G.over||!FX.caseMoment)return;
    var d=p.def,m=p.i===0?".mat-me":".mat-op",col=CALLCOL[d.color]||CALLCOL.blue;
    FX.caseMoment({side:p.i===0?"me":"op",ready:st===2,img:cimg(d.set,d.cardNo,"fxbig",""),color:col[0],spot:function(){return root.querySelector(m+" .c-case .imgbtn")},area:zoneRect({p:p.i,z:"scene"}),
      title:st===2?TT("All evidence gathered!","Đã đủ chứng cứ!"):TT("Solution phase!","Giai đoạn phá án!"),
      sub:st===2?(d.caze.alt?TT("Evidence Destruction is possible","Có thể Xóa chứng cứ"):TT("The case can be solved","Có thể phá án")):TT("Evidence: ","Chứng cứ: ")+p.ev.length+" / "+p.lv});
  });
  (G.fxq||[]).splice(0).forEach(function(e){
    if(e.k==="ring"){var el=root.querySelector('[data-u="'+e.u+'"]');FX.ring(FX.rectOf(el),e.kind)}
    else if(e.k==="call")showCall(e);
    else if(e.k==="abil")showAbility(e);
  });
  G.p.forEach(watchRem);showRemoved();
}
/* where an Action is heading: kept in G.aim so the arrow survives redraws while someone chooses a guard */
async function showAim(atk,t,dpi){if(G.sim)return;G.aim={a:atk.uid,t:t,d:dpi};render();if(fxOn()&&FX.on())await FX.wait(FX.dur(420))}
function aimEl(t,dpi){return root.querySelector(t==="case"?(dpi===0?".mat-me":".mat-op")+" .c-case":'.slot[data-u="'+t+'"]')}
async function strikeFx(atk,t,dpi){if(!fxOn()||!FX.on())return;G.aim=null;render();var a=root.querySelector('.slot[data-u="'+atk.uid+'"]'),b=aimEl(t,dpi);if(a&&b)await FX.strike(a,b)}
function drawAim(){
  var A=G.aim;if(!A||G.sim||!FX)return;
  var a=root.querySelector('.slot[data-u="'+A.a+'"]'),b=aimEl(A.t,A.d),h=root.querySelector(".arena");
  if(!a||!b||!h)return;a.classList.add("attacking");b.classList.add("targeted");h.appendChild(FX.arrow(mid(a),mid(b)));
}
function mid(el){var r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
async function clashFx(atk,def,p,o,s,fa,fd){
  var ko=fa>=fd&&!has(def,"noContactKO");
  function who(pl){return G.hot?TT("P"+(seatOf(pl)+1),"NC"+(seatOf(pl)+1)):(pl.i===0?TT("You","Bạn"):TT("Opponent","Đối thủ"))}
  await FX.clash({
    a:{name:atk.n+" · "+who(p),img:cimg(atk.set,atk.img,"fxim",atk.n),from:fa-s.ba,ap:fa,bonus:s.ba?"Cut-in +"+s.ba:""},
    d:{name:def.n+" · "+who(o),img:cimg(def.set,def.img,"fxim",def.n),from:fd-s.bd,ap:fd,bonus:s.bd?"Cut-in +"+s.bd:""},
    lose:ko?"d":null,
    result:ko?TT(def.n+" is removed","Loại bỏ "+def.n):TT("The attack is stopped","Đòn tấn công bị chặn")
  });
}
function endFx(w,why){
  var win=G.hot?true:w===0,title;
  if(G.hot)title=TT("Player "+(seatOf(G.p[w])+1)+" wins!","Người chơi "+(seatOf(G.p[w])+1)+" thắng!");
  else if(G.puzzle!==undefined||G.daily)title=w===0?TT("Puzzle solved!","Giải được rồi!"):TT("Not yet","Chưa được");
  else title=w===0?TT("Case solved!","Phá án thành công!"):TT("The other side solved it","Đối thủ đã phá án");
  if(talkOK()){var sp=w===0?G.p[0]:G.p[1],ln=sayLine(sp.def.key,w===0?"mywin":"win");if(ln)why='<span class="fx-say">'+sp.def.partner.n+': “'+ln+'”</span>'+why}
  var end=function(){FX.celebrate({win:win,title:title,sub:why})},g=G;
  /* whoever solved the case gets the big manga panel first */
  if(G.solver&&G.solver.i===w&&FX.on()&&FX.manga)solveFx(G.solver).then(function(){if(G===g)end()});else end();
}

/* ---------- two players on one device ---------- */
function seatOf(p){return p.i===0?G.seat:1-G.seat}
function seatTag(seat){return seat===0?"🔵P1 · ":"🔴P2 · "}
function swapSeats(){G.p.reverse();G.p.forEach(function(q,i){q.i=i});G.seat=1-G.seat;G.cur=1-G.cur;G.remView=null;G.info=null;G.zoom=null;PREVZ={};PREVS={}}
function handOff(){swapSeats();return new Promise(function(r){G.cover={who:G.seat+1,r:r};render()})}
function coverHTML(){
  return '<div class="panel cover"><div class="coverin"><span class="covericon">🔄</span><h3>'+TT("Pass the device to Player "+G.cover.who,"Đưa thiết bị cho Người chơi "+G.cover.who)+'</h3><p>'+
    TT("Player "+(3-G.cover.who)+", please look away. Your hands stay hidden while the device changes hands.","Người chơi "+(3-G.cover.who)+", vui lòng không nhìn. Bài trên tay được che khi đổi người.")+'</p><button class="btn" data-a="uncover">'+
    TT("I am Player "+G.cover.who+": show my cards","Tôi là Người chơi "+G.cover.who+": hiện bài của tôi")+'</button><button class="btn ghost" data-a="menu">'+TT("Quit this game","Thoát ván này")+'</button></div></div>';
}

/* ---------- replay: a small picture of the board after every log line ---------- */
function pushFrame(t){
  if(!G.frames)return;
  var seats=G.hot&&G.seat===1?[G.p[1],G.p[0]]:[G.p[0],G.p[1]];
  try{
    G.frames.push({t:t,turn:G.turn,cur:G.hot?(G.cur===0?G.seat:1-G.seat):G.cur,s:seats.map(function(p){return {d:p.def.name,col:p.def.color,ev:p.ev.length,lv:p.lv,file:cap(p),deck:p.deck.length,hand:p.hand.length,rem:p.rem.length,pt:p.partner,ph:p.phase,
      sc:p.scene.map(function(c){return [c.n,c.set,c.img,c.state,apOf(c,p),lpOf(c)]})}})});
    if(G.frames.length>900)G.frames.splice(1,1);
  }catch(e){}
}
var RVT=null;
function stopReplay(){if(RVT){clearInterval(RVT);RVT=null}}
function replayHTML(){
  var F=G.frames,i=Math.max(0,Math.min(G.rv,F.length-1)),f=F[i];if(!f)return "";
  var names=G.hot?[TT("Player 1","Người chơi 1"),TT("Player 2","Người chơi 2")]:[TT("You","Bạn"),TT("Opponent","Đối thủ")];
  function row(x,k){
    var st={active:TT("awake","thức"),sleep:TT("asleep","ngủ"),file:"FILE"}[x.pt];
    return '<div class="rvrow'+(f.cur===k?' rvturn':'')+'"><div class="rvhead"><b><span class="dot dk-'+x.col+'"></span>'+names[k]+'</b> · '+x.d+'</div><div class="rvstats"><span>🔎 '+x.ev+' / '+x.lv+'</span><span>FILE '+x.file+'</span><span>'+TT("Deck ","Bộ bài ")+x.deck+'</span><span>'+TT("Hand ","Tay ")+x.hand+'</span><span>'+TT("Partner ","Cộng sự ")+st+'</span>'+(x.ph==="solution"?'<span class="hotx">'+TT("Solution phase","Giai đoạn phá án")+'</span>':'')+'</div><div class="rvscene">'+
      (x.sc.length?x.sc.map(function(c){return '<div class="rvc '+c[3]+'">'+cimg(c[1],c[2],"rvim",c[0])+'<small>'+c[0]+'</small><span>'+c[4]+' · LP '+c[5]+'</span></div>'}).join(""):'<span class="why">'+TT("No characters in Scene","Hiện trường trống")+'</span>')+'</div></div>';
  }
  return '<div class="panel replay"><div class="rvtop"><b>'+TT("Replay","Xem lại")+'</b><span class="mono">'+TT("Turn ","Lượt ")+f.turn+' · '+(i+1)+' / '+F.length+'</span><button class="btn ghost" data-a="rvclose">'+TT("Close","Đóng")+'</button></div>'+
    '<div class="rvline">'+f.t+'</div>'+row(f.s[1],1)+row(f.s[0],0)+
    '<div class="pbtns rvctl"><button class="btn ghost" data-a="rvgo" data-v="0" aria-label="First">⏮</button><button class="btn ghost" data-a="rvturn" data-v="-1">'+TT("◀ Turn","◀ Lượt")+'</button><button class="btn ghost" data-a="rvgo" data-v="'+(i-1)+'">◀</button><button class="btn" data-a="rvplay">'+(RVT?"⏸":"▶ "+TT("Play","Chạy"))+'</button><button class="btn ghost" data-a="rvgo" data-v="'+(i+1)+'">▶</button><button class="btn ghost" data-a="rvturn" data-v="1">'+TT("Turn ▶","Lượt ▶")+'</button><button class="btn ghost" data-a="rvgo" data-v="'+(F.length-1)+'" aria-label="Last">⏭</button></div>'+
    '<input type="range" class="rvseek" data-a="rvseek" min="0" max="'+(F.length-1)+'" value="'+i+'" aria-label="'+TT("Position in the game","Vị trí trong ván")+'"></div>';
}

/* ---------- your record and badges (saved in this browser) ---------- */
var REC_KEY="conanRecord";
function recGet(){var r=null;try{r=JSON.parse(localStorage.getItem(REC_KEY)||"null")}catch(e){}if(!r||typeof r!=="object")r={};r.w=r.w||{};r.l=r.l||{};r.deck=r.deck||{};r.badges=r.badges||{};r.daily=r.daily||{streak:0,best:0,last:"",count:0};return r}
function recSave(r){try{localStorage.setItem(REC_KEY,JSON.stringify(r))}catch(e){}}
var BADGES=[
  ["first","🏁",["First case closed","Vụ án đầu tiên"],["Win a game against any bot.","Thắng một ván trước bot bất kỳ."],function(r){return tot(r.w)>=1}],
  ["easy","🐣",["Beat the Novice","Thắng Tân binh"],["Win against Novice.","Thắng bot Tân binh."],function(r){return (r.w.easy||0)>0}],
  ["normal","🕵️",["Beat the Sleuth","Thắng Thám tử"],["Win against Sleuth.","Thắng bot Thám tử."],function(r){return (r.w.normal||0)>0}],
  ["hard","🎓",["Beat the Master Sleuth","Thắng Thám tử bậc thầy"],["Win against Master Sleuth.","Thắng bot Thám tử bậc thầy."],function(r){return (r.w.hard||0)>0}],
  ["expert","🧠",["Out-thought the thinker","Hơn cả người tính trước"],["Win against Detective vs Sleuth.","Thắng bot Thám tử đối đầu."],function(r){return (r.w.expert||0)>0}],
  ["supreme","👑",["Supreme victory","Chiến thắng tối thượng"],["Win against Supreme Detective.","Thắng bot Thám tử tối thượng."],function(r){return (r.w.supreme||0)>0}],
  ["ten","🔟",["Ten cases","Mười vụ án"],["Win 10 games against bots.","Thắng 10 ván trước bot."],function(r){return tot(r.w)>=10}],
  ["colors","🌈",["Every colour","Đủ sắc màu"],["Win with all six starter decks.","Thắng với cả sáu bộ khởi đầu."],function(r){return ["conan","org","heiji","kid","akai","amuro"].every(function(k){return r.deck[k]&&r.deck[k][0]>0})}],
  ["puzzles","🧩",["Puzzle master","Bậc thầy câu đố"],["Solve every puzzle.","Giải hết các câu đố."],function(){var d=puzzlesDone();return PUZZLES.every(function(z,i){return d[i]})}],
  ["daily3","🔥",["Three days running","Ba ngày liên tiếp"],["Solve the daily case 3 days in a row.","Phá vụ án hằng ngày 3 ngày liền."],function(r){return r.daily.best>=3}],
  ["daily7","📅",["A week of cases","Một tuần phá án"],["Solve the daily case 7 days in a row.","Phá vụ án hằng ngày 7 ngày liền."],function(r){return r.daily.best>=7}],
  ["tutor","🎒",["Guided tour","Đã học xong"],["Finish the guided first game.","Chơi xong ván có hướng dẫn."],function(r){return !!r.tutor}],
  ["hot","👥",["Face to face","Mặt đối mặt"],["Finish a two-player game on one device.","Chơi xong một ván hai người trên một thiết bị."],function(r){return !!r.hot}],
  ["school","🔍",["Junior Detective","Thám tử nhí"],["Finish every Detective School lesson.","Học xong mọi bài ở Trường thám tử."],function(){return schoolDone(["mind","observe","ask","clues","notes","facts","logic","codes","explain"])}],
  ["bodylang","🙂",["Body language reader","Người đọc ngôn ngữ cơ thể"],["Finish the Body language section.","Học xong phần Ngôn ngữ cơ thể."],function(){return schoolDone(["faces","gestures","blmyths","mybody"])}],
  ["safety","🛡️",["Safety star","Ngôi sao an toàn"],["Finish the Staying safe section.","Học xong phần Giữ an toàn."],function(){return schoolDone(["realsafe","strangers","lost","online"])}],
  ["polymath","🦉",["Young polymath","Nhà thông thái nhí"],["Finish the Become a polymath section.","Học xong phần Trở thành người đa tài."],function(){return schoolDone(["polywhat","skills","memory","pbody","pmind"])}],
  ["creative","💡",["Creative thinker","Nhà tư duy sáng tạo"],["Finish the Be creative section.","Học xong phần Sáng tạo."],function(){return schoolDone(["crwhat","crview","crconnect","crhabits","crsolve"])}],
  ["quiz","⭐",["Perfect quiz","Đố vui điểm tuyệt đối"],["Answer every quiz question right.","Trả lời đúng mọi câu đố vui."],function(){try{return localStorage.getItem("conanQuizPerfect")==="1"}catch(e){return false}}]
];
function schoolDone(ids){try{var d=JSON.parse(localStorage.getItem("conanSchool")||"{}").done||{};return ids.every(function(k){return d[k]})}catch(e){return false}}
function tot(o){return Object.keys(o).reduce(function(s,k){return s+(o[k]||0)},0)}
function checkBadges(){
  var r=recGet(),got=[];
  BADGES.forEach(function(b){if(!r.badges[b[0]]&&b[4](r)){r.badges[b[0]]=Date.now();got.push(b)}});
  if(got.length){recSave(r);if(FX)got.forEach(function(b,i){setTimeout(function(){FX.toast('<span class="tb">'+b[1]+'</span><div><b>'+TT("Badge unlocked","Mở khóa huy hiệu")+'</b><br>'+(LANG==="vi"?b[2][1]:b[2][0])+'</div>')},900+i*1400+(G&&G.solver&&G.over&&G.solver.i===G.over.w&&FX.on()&&FX.manga?FX.dur(4300):0))})}
}
function gameDone(){
  if(!G.over||G.puzzle!==undefined||G.daily)return;
  var r=recGet(),w=G.over.w;
  if(G.hot)r.hot=1;
  else if(w===0||w===1){
    var lv=lvlOf(1),key=G.keys&&G.keys[0];
    (w===0?r.w:r.l)[lv]=((w===0?r.w:r.l)[lv]||0)+1;
    if(key){r.deck[key]=r.deck[key]||[0,0];r.deck[key][w===0?0:1]++}
    if(G.tutor)r.tutor=1;
  }
  recSave(r);checkBadges();
}
function recordHTML(){
  var r=recGet(),rows="";
  Object.keys(BOTS).forEach(function(k){var w=r.w[k]||0,l=r.l[k]||0,n=w+l;rows+='<tr><td>'+BOTS[k].name+'</td><td>'+w+' – '+l+'</td><td><span class="tbar"><i style="width:'+(n?Math.round(100*w/n):0)+'%"></i></span> '+(n?Math.round(100*w/n)+'%':'–')+'</td></tr>'});
  var got=BADGES.filter(function(b){return r.badges[b[0]]}).length;
  return '<details class="more recbox"><summary>'+TT("Your record and badges","Thành tích và huy hiệu")+' · '+got+' / '+BADGES.length+'</summary><div class="inside">'+
    '<table class="ttable"><tr><th>'+TT("Bot","Bot")+'</th><th>'+TT("Won – lost","Thắng – thua")+'</th><th>'+TT("Win rate","Tỉ lệ thắng")+'</th></tr>'+rows+'</table>'+
    '<div class="badges">'+BADGES.map(function(b){var on=!!r.badges[b[0]];return '<div class="badge'+(on?' on':'')+'" title="'+(LANG==="vi"?b[3][1]:b[3][0])+'"><span>'+(on?b[1]:"🔒")+'</span><b>'+(LANG==="vi"?b[2][1]:b[2][0])+'</b><small>'+(LANG==="vi"?b[3][1]:b[3][0])+'</small></div>'}).join("")+'</div>'+
    '<p class="why">'+TT("Saved in this browser only. Two-player games and puzzles do not count toward the win rate.","Chỉ lưu trong trình duyệt này. Ván hai người và câu đố không tính vào tỉ lệ thắng.")+'</p></div></details>';
}

/* ---------- daily case: the same "win this turn" board for everyone on the same day ---------- */
function dayKey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function hashStr(t){var h=2166136261;for(var i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return h>>>0}
function pullTop(p,n){var out=[];for(var i=0;i<n&&p.deck.length;i++)out.push(p.deck.pop());return out}
function pullChar(p){var ix=[];p.deck.forEach(function(c,i){if(c.t==="c")ix.push(i)});if(!ix.length)return null;var c=p.deck.splice(ix[rnd(ix.length)],1)[0],ch=mkChar(c);ch.fresh=false;return ch}
/* builds a board from Math.random (which the caller seeds); null if it is too easy */
function buildDaily(key){
  var ks=["conan","org","heiji","kid","akai","amuro"].filter(function(k){return DECKS[k]}),a=ks[rnd(ks.length)],b=ks[rnd(ks.length)];
  var g={p:[mkP(0,DECKS[a]),mkP(1,DECKS[b])],turn:7+rnd(6),cur:0,over:null,log:[],tip:"",act:null,ask:null,mull:null,hintMode:false,info:null,sim:false,bot:["normal","old-hard"],daily:key,keys:[a,b],frames:[]};
  var me=g.p[0],op=g.p[1],i;
  me.lv=me.def.caze.lv[rnd(2)];me.phase="solution";me.file=pullTop(me,7);
  var ns=2+rnd(3);for(i=0;i<ns;i++){var c=pullChar(me);if(c){c.state=rnd(10)<7?"active":"sleep";me.scene.push(c)}}
  me.hand=pullTop(me,4+rnd(2));
  var gap=1+rnd(3);me.ev=pullTop(me,Math.max(0,me.lv-gap));
  op.lv=op.def.caze.lv[rnd(2)];op.file=pullTop(op,5+rnd(3));op.phase=op.file.length>=7?"solution":"case";
  var no=2+rnd(3);for(i=0;i<no;i++){var d=pullChar(op);if(d){d.state=rnd(2)?"sleep":"active";op.scene.push(d)}}
  op.hand=pullTop(op,2+rnd(3));op.ev=pullTop(op,Math.max(0,op.lv-3-rnd(3)));
  /* not just "deduce with what is awake" */
  var easy=me.scene.filter(function(x){return x.state==="active"}).reduce(function(s,x){return s+x.lp},0);
  if(easy>=me.lv-me.ev.length)return null;
  return g;
}
/* The daily case keeps the fixed-rule defender: the board is checked to be solvable against exactly that defender, and it
   answers everyone the same way. */
/* tries seeds for the day until Master Sleuth, playing your side, can solve it in this one turn */
async function makeDaily(key){
  var keep=Math.random,real=G,seed=hashStr("conan-daily-"+key);
  try{
    for(var a=0;a<400;a++){
      Math.random=seeded(seed+a*977);
      var g=buildDaily(key);if(!g)continue;
      var c=cloneState(g,new Map());c.sim=true;c.bot=["old-hard","old-hard"];c.imagined=true;c.log=[];
      G=c;
      try{await finishTurnHard(G.p[0])}catch(e){if(e!==OVER){G=real;continue}}
      var won=!!(G.over&&G.over.w===0);G=real;
      if(won){Math.random=seeded(seed+a*977);var out=buildDaily(key);out.tries=a;return out}
    }
  }finally{Math.random=keep;G=real}
  return null;
}
async function startDaily(){
  var key=dayKey();
  var g=await makeDaily(key);
  if(!g){G=null;render();return null}
  G=g;
  log(TT("Daily case for "+key+".","Vụ án ngày "+key+"."));
  G.tip=""+TT("Solve the case this turn. You need "+G.p[0].lv+" evidence and have "+G.p[0].ev.length+". The opponent plays Master Sleuth and will try to stop you. Everyone gets the same board today.","Hãy phá án trong lượt này. Bạn cần "+G.p[0].lv+" chứng cứ và đang có "+G.p[0].ev.length+". Đối thủ là Thám tử bậc thầy và sẽ tìm cách cản bạn. Hôm nay mọi người đều có cùng bàn chơi.");
  try{
    await humanTurn();
    G.over={w:1,why:TT("The turn ended before the case was solved. Try again: today's board stays the same until midnight.","Lượt đã hết mà chưa phá được án. Thử lại nhé: bàn chơi hôm nay giữ nguyên đến nửa đêm.")};
    if(fxOn())FX.celebrate({win:false,title:TT("Not yet","Chưa được"),sub:""});
  }catch(e){if(e!==OVER)throw e}
  G.act=null;G.ask=null;
  if(G.over&&G.over.w===0)markDaily(key);
  render();
  return G;
}
function markDaily(key){
  var r=recGet(),d=r.daily;
  if(d.last===key)return;
  var y=dayKey(new Date(Date.now()-864e5));
  d.streak=d.last===y?d.streak+1:1;d.best=Math.max(d.best||0,d.streak);d.last=key;d.count=(d.count||0)+1;
  recSave(r);checkBadges();
}
function dailyHTML(){
  var r=recGet(),d=r.daily,today=dayKey(),y=dayKey(new Date(Date.now()-864e5));
  var done=d.last===today,streak=(d.last===today||d.last===y)?d.streak:0;
  return '<div class="panel daily"><h3 title="'+TT("A new board every day, the same for everyone.","Mỗi ngày một bàn chơi mới, giống nhau cho mọi người.")+'">'+TT("Daily case: win in one turn","Vụ án hằng ngày: thắng trong một lượt")+'</h3><div class="dailyside"><span class="streak'+(streak?' lit':'')+'"><b>'+streak+'</b> <small>'+TT("day streak · best ","ngày liên tiếp · cao nhất ")+(d.best||0)+'</small></span>'+
    '<button class="btn'+(done?' ghost':'')+'" data-a="daily">'+(done?TT("✅ Solved · play again","✅ Đã giải · chơi lại"):TT("Play today's case","Chơi vụ án hôm nay"))+'</button></div></div>';
}

/* ---------- guided first game: the coach points at the next useful move ---------- */
function coachHTML(){
  if(!G.tutor||G.over||G.cover)return "";
  var t;
  if(G.mull&&G.p[0].def.caze.alt)t=TT("Welcome! You play the Black Organization. You collect evidence like everyone else, but instead of Case Solved your partner declares Evidence Destruction: in the solution phase, give up as much evidence as your case level and the opponent loses. First, your opening hand: tap any high-level card (6 or more) to redraw it, then press the button.","Chào mừng! Bạn chơi Tổ chức Áo Đen. Bạn vẫn gom chứng cứ như mọi người, nhưng thay vì Phá án, cộng sự của bạn tuyên bố Tiêu hủy chứng cứ: ở giai đoạn giải đáp, bỏ đi số chứng cứ bằng cấp vụ án và đối thủ thua. Trước tiên là bài khởi đầu: chạm các lá cấp cao (6 trở lên) để đổi, rồi bấm nút.");
  else if(G.mull)t=TT("Welcome! You win by collecting as much evidence as your case level and then declaring Case Solved. First, your opening hand: tap any high-level card (6 or more) to redraw it, then press the button.","Chào mừng! Bạn thắng khi gom đủ chứng cứ bằng cấp Vụ án rồi tuyên bố Phá án. Trước tiên là bài khởi đầu: chạm các lá cấp cao (6 trở lên) để đổi, rồi bấm nút.");
  else if(G.ask)t=TT("Choose one of the options in the box. Each one says what it does.","Chọn một lựa chọn trong khung. Mỗi lựa chọn đều ghi rõ tác dụng.");
  else if(G.act&&G.cur===0)t=suggest().replace(/^💡\s*/,"");
  else t=TT("The bot is taking its turn. This panel lists what it does, step by step.","Bot đang chơi lượt của nó. Khung này liệt kê từng việc nó làm.");
  return '<div class="coach"><span class="coachico">🎒</span><div><b>'+TT("Coach","Hướng dẫn")+'</b> '+t+'</div></div>';
}
function coachTarget(){
  if(!G||!G.tutor||G.over||G.cover)return;
  var sel=null;
  if(G.mull)sel='[data-a="mullok"]';
  else if(G.ask)sel=".prompt .pbtns";
  else if(G.act&&G.cur===0&&SUG)sel='[data-a="'+SUG.a+'"]'+(SUG.v!==undefined?'[data-v="'+SUG.v+'"]':'');
  var el=sel&&root.querySelector(sel);
  if(el)el.classList.add("coach-target");
}

/* ---------- settings: animations, speed, sound ---------- */
var SET_OPEN=false;
function settingsHTML(){
  if(!FX)return "";
  var S=FX.settings;
  function b(k,v,l){return '<button class="btn '+(S[k]===v?'':'ghost')+'" data-a="fxset" data-v="'+k+':'+v+'" aria-pressed="'+(S[k]===v)+'">'+l+'</button>'}
  var mu=!!window.ConanMusic&&ConanMusic.wanted(S);
  function mb(v,l){return '<button class="btn '+(mu===v?'':'ghost')+'" data-a="fxset" data-v="music:'+v+'" aria-pressed="'+(mu===v)+'">'+l+'</button>'}
  return '<div class="note setbox"><b>'+TT("Settings","Cài đặt")+'</b><div class="pbtns"><span class="mono">'+TT("Animations","Hoạt ảnh")+'</span>'+b("anim",true,TT("On","Bật"))+b("anim",false,TT("Off","Tắt"))+'</div>'+
    '<div class="pbtns"><span class="mono">'+TT("Speed","Tốc độ")+'</span>'+b("speed",1.6,TT("Slow","Chậm"))+b("speed",1,TT("Normal","Vừa"))+b("speed",0.55,TT("Fast","Nhanh"))+'</div>'+
    '<div class="pbtns"><span class="mono">'+TT("Sound","Âm thanh")+'</span>'+b("sound",true,TT("On","Bật"))+b("sound",false,TT("Off","Tắt"))+FX.slider("volSound",TT("Sound volume","Âm lượng âm thanh"),!S.sound)+'</div>'+
    (window.ConanMusic?'<div class="pbtns"><span class="mono">'+TT("Music","Nhạc nền")+'</span>'+mb(true,TT("On","Bật"))+mb(false,TT("Off","Tắt"))+FX.slider("volMusic",TT("Music volume","Âm lượng nhạc nền"),!mu)+(G&&mu?'<small class="song">♪ '+TT(ConanMusic.title()[0],ConanMusic.title()[1])+'</small>':'')+'</div>':'')+'</div>';
}
var OPPKIND="bot";

/* ---------- "Which deck suits me?" quiz on the Play page ---------- */
var DQ=null;
var DQS=[
 {q:["How do you like to win?","Bạn thích thắng theo cách nào?"],a:[
  [["Fast! Rush in and attack.","Nhanh! Xông lên tấn công."],{conan:2,akai:2,heiji:1}],
  [["Trick my opponent.","Đánh lừa đối thủ."],{kid:3}],
  [["Knock out the other side's characters.","Hạ gục nhân vật bên kia."],{org:2,heiji:2}],
  [["Build a strong team that keeps coming back.","Xây một đội mạnh, ngã rồi lại đứng lên."],{amuro:3,kid:1}]]},
 {q:["Which kind of character do you like best?","Bạn thích kiểu nhân vật nào nhất?"],a:[
  [["A brilliant detective","Thám tử thiên tài"],{conan:2,heiji:2}],
  [["A mysterious thief","Siêu trộm bí ẩn"],{kid:3}],
  [["A cool secret agent","Đặc vụ ngầu"],{akai:2,amuro:2}],
  [["A villain in black","Kẻ phản diện áo đen"],{org:3}]]},
 {q:["During a game, you would rather…","Khi chơi, bạn thích…"],a:[
  [["Keep it simple","Chơi đơn giản"],{conan:2}],
  [["Plan every move carefully","Tính kỹ từng nước"],{amuro:2,org:1}],
  [["Take risks and go all in","Liều một phen"],{akai:2,heiji:1}],
  [["Surprise everyone","Làm mọi người bất ngờ"],{kid:2}]]},
 {q:["Pick a colour","Chọn một màu"],a:[
  [["🔵 Blue","🔵 Xanh dương"],{conan:1}],[["⚫ Black","⚫ Đen"],{org:1}],[["🟢 Green","🟢 Xanh lá"],{heiji:1}],
  [["⚪ White","⚪ Trắng"],{kid:1}],[["🔴 Red","🔴 Đỏ"],{akai:1}],[["🟡 Yellow","🟡 Vàng"],{amuro:1}]]}
];
var DQWHY={
 conan:["Fast attackers and surprise Cut-ins. A great first deck, and the one the guided game uses.","Nhân vật tấn công nhanh và Cut-in bất ngờ. Bộ bài đầu tay tuyệt vời, cũng là bộ dùng trong ván có hướng dẫn."],
 org:["You remove the other side's characters and can even win by destroying evidence.","Bạn loại bỏ nhân vật bên kia và còn có thể thắng bằng cách tiêu hủy chứng cứ."],
 heiji:["Heiji and Kazuha put opposing characters to sleep, so you can attack while they rest.","Heiji và Kazuha cho nhân vật đối phương đi ngủ, để bạn tấn công khi chúng còn nghỉ."],
 kid:["Stun tricks keep the other side's characters down, and your team keeps bouncing back.","Chiêu làm choáng giữ nhân vật bên kia gục lâu, còn đội bạn liên tục đứng dậy."],
 akai:["FBI attackers whose Actions are hard to guard. Bold and direct.","Nhân vật FBI có Hành động khó đỡ. Mạnh mẽ và thẳng thắn."],
 amuro:["A team that grows stronger together and brings characters back from the Remove area.","Một đội mạnh dần lên cùng nhau và đưa nhân vật quay lại từ Khu loại bỏ."]
};
function dqResult(){var best=null,bs=-1;["conan","kid","heiji","akai","amuro","org"].forEach(function(k){if(DECKS[k]&&(DQ.sc[k]||0)>bs){bs=DQ.sc[k]||0;best=k}});return best}
function dqHTML(){
  if(!DQ)return '<button type="button" class="btn ghost dqopen" data-a="dqopen">'+TT("Not sure? Take a 4-question quiz","Chưa biết chọn? Làm bài đố 4 câu")+'</button>';
  var h='<div class="panel dkq">';
  if(DQ.i<DQS.length){
    var Q=DQS[DQ.i];
    h+='<div class="dqtop"><span class="mono">'+TT("Question","Câu")+' '+(DQ.i+1)+' / '+DQS.length+'</span><button type="button" class="chip" data-a="dqclose">✕ '+TT("Close","Đóng")+'</button></div>'+
      '<div class="dqbar"><i style="width:'+Math.round(100*DQ.i/DQS.length)+'%"></i></div><h3>'+TT(Q.q[0],Q.q[1])+'</h3><div class="dqopts">'+
      Q.a.map(function(a,i){return '<button type="button" class="btn ghost" data-a="dqans" data-v="'+i+'">'+TT(a[0][0],a[0][1])+'</button>'}).join("")+'</div>';
  }else{
    var k=dqResult(),d=DECKS[k],pic=cimg(d.set,d.partnerNo,"dkp",d.partner.n);
    h+='<div class="dqtop"><span class="mono">'+TT("Your deck","Bộ bài của bạn")+'</span><button type="button" class="chip" data-a="dqclose">✕ '+TT("Close","Đóng")+'</button></div>'+
      '<div class="dqres dk-'+d.color+'">'+(pic?'<button type="button" class="dkpic" data-a="start" data-v="'+k+'" aria-label="'+TT("Play "+d.name,"Chơi bộ "+nmz(d.name))+'">'+pic+'</button>':'')+
      '<div><h3>'+TT("You're a "+d.name+" player!","Bạn hợp với bộ "+d.name+"!")+'</h3><p>'+TT(DQWHY[k][0],DQWHY[k][1])+'</p><p class="why">'+TT("Partner","Cộng sự")+': '+d.partner.n+'</p>'+
      '<div class="pbtns"><button class="btn" data-a="start" data-v="'+k+'">Play '+d.name+'</button><button type="button" class="btn ghost" data-a="tutor" data-v="'+k+'">'+TT("Try it with a coach","Thử với huấn luyện viên")+'</button><button type="button" class="btn ghost" data-a="dqopen">'+TT("Try again","Làm lại")+'</button></div></div></div>';
  }
  return h+'</div>';
}

/* ---------- the Play menu: pick a character on the left, the opponent on the right, press Play; one screen ---------- */
var PICK="conan";
try{PICK=localStorage.getItem("conanPick")||"conan"}catch(e){}
function setPick(k){PICK=k;try{localStorage.setItem("conanPick",k)}catch(e){}}
function menuHTML(){
  var mine=loadCustom(),r=recGet(),newbie=!r.tutor&&!tot(r.w)&&!tot(r.l),hot=OPPKIND==="hot",keys=playerKeys();
  var k=keys.indexOf(PICK)>-1?PICK:"conan",d=DECKS[k],own=k==="custom";
  function opt(v,l,on){return '<option value="'+v+'"'+(on?' selected':'')+'>'+l+'</option>'}
  var h='<div class="pmenu">';
  if(baseOK===-2)h+='<div class="note">Card images were not found. To see them, keep this HTML file next to your <b>Card_List</b> folder (with the CT-D01 to CT-D07 subfolders) and open it from there. The game works without them.</div>';
  /* left: the characters */
  h+='<div class="panel pm-pick"><div class="pm-head"><h2>'+TT("Choose your deck","Chọn bộ bài")+'</h2>'+(DQ?'':dqHTML())+(FX?'<button type="button" class="chip" data-a="settings" aria-expanded="'+SET_OPEN+'">'+TT("Sound & animations","Âm thanh & hoạt ảnh")+'</button>':'')+'</div>'+(FX&&SET_OPEN?settingsHTML():'');
  if(DQ)h+=dqHTML();
  else{
    h+='<div class="pm-tiles" role="group" aria-label="'+TT("Decks","Bộ bài")+'">'+keys.map(function(q){var e=DECKS[q];
      return '<button type="button" class="pm-tile dk-'+e.color+'" data-a="pickdeck" data-v="'+q+'" aria-pressed="'+(q===k)+'"><span class="pm-art">'+cimg(e.set,e.partnerNo,"dkp",e.partner.n)+'</span><b>'+e.name+'</b></button>'}).join("")+
      (mine.deck?'':'<a class="pm-tile pm-build" href="deck.html"><span class="pm-art" aria-hidden="true">+</span><b>'+TT("Build your own","Tự xếp bộ bài")+'</b></a>')+'</div>';
    h+='<div class="pm-about dk-'+d.color+'"><p><b>'+d.name+'</b> · '+TT("Partner","Cộng sự")+': '+d.partner.n+'</p><p>'+d.blurb+'</p><p class="why">Case: '+d.caze.n+'.</p>'+
      (own?'<p class="why">'+(mine.full>=40?TT("All 40 cards are fully automated.","Cả 40 lá đều được tự động hóa đầy đủ."):TT(mine.full+" of 40 cards are fully automated; on the others, some text does nothing.",mine.full+"/40 lá được tự động hóa đầy đủ; ở các lá còn lại, một phần chữ không có tác dụng."))+' <a href="deck.html">'+TT("Edit deck","Sửa bộ bài")+'</a> <button type="button" class="chip" data-a="decktest"'+(TEST&&TEST.running?' disabled':'')+'>'+TT("Test my deck","Thử bộ bài")+'</button></p>':mine.error?'<p class="why">'+TT("Your own deck is not ready: ","Bộ bài của bạn chưa sẵn sàng: ")+mine.error+' <a href="deck.html">'+TT("Finish it","Xếp tiếp")+'</a></p>':'')+'</div>';
  }
  h+=testPanel()+'</div>';
  /* right: the opponent, and Play */
  h+='<div class="panel pm-opp"><h2>'+TT("Opponent","Đối thủ")+'</h2><div class="pm-seg" role="group"><button type="button" data-a="oppkind" data-v="bot" aria-pressed="'+!hot+'">'+TT("A bot","Bot")+'</button><button type="button" data-a="oppkind" data-v="hot" aria-pressed="'+hot+'">'+TT("A friend","Bạn bè")+'</button></div>';
  if(!hot)h+='<label class="pm-field"><span>'+TT("Bot level","Độ khó")+'</span><select data-a="lvsel">'+Object.keys(BOTS).map(function(q){return opt(q,V(BOTS[q].name)+" · "+V(BOTS[q].tag),BOT===q)}).join("")+'</select></label><p class="why">'+BOTS[BOT].desc+'</p>';
  h+='<label class="pm-field"><span>'+(hot?TT("Player 2's deck","Bộ bài của Người chơi 2"):TT("Bot's deck","Bộ bài của bot"))+'</span><select data-a="oppsel">'+opt("random",TT("Random starter deck","Bộ khởi đầu ngẫu nhiên"),!DECKS[OPP])+Object.keys(DECKS).map(function(q){return opt(q,V(DECKS[q].name),OPP===q)}).join("")+'</select></label>';
  h+=hot?'<p class="why">'+TT("Take turns on this device. The screen hides each hand when you pass it over.","Thay phiên trên cùng thiết bị. Màn hình che bài khi đổi người.")+'</p>':
    '<p class="why">'+(BOTDECK.error?TT("The bot's deck is not finished. ","Bộ bài của bot chưa xong. ")+BOTDECK.error+' ':'')+'<a href="deck.html#slot=bot">'+TT("Build a deck for the bot","Xếp bộ bài cho bot")+'</a></p>';
  h+='<div class="pm-go"><button class="btn pm-play" data-a="start" data-v="'+k+'">Play '+d.name+'</button>'+
    '<button type="button" class="btn ghost" data-a="tutor" data-v="'+k+'">'+(newbie?TT("New here? Play with a coach","Mới chơi? Chơi cùng huấn luyện viên"):TT("Guided game with a coach","Ván có huấn luyện viên"))+'</button></div></div>';
  /* below: other ways to play */
  h+=dailyHTML()+puzzleMenu()+recordHTML();
  return h+'</div>';
}

/* ---------- rendering ---------- */
/* While a question is open, a card on the board that is one of its answers can be clicked instead of the button. */
function askIdx(v,name){
  if(!G.ask||G.ask.search)return -1;
  return G.ask.opts.findIndex(function(o){var x=o.v;return (x===v||(x&&typeof x==="object"&&x.uid===v)||(typeof v==="number"&&x==="d"+v))&&(!name||String(o.l).indexOf(name)>-1)});
}
function slot(c,o){
  var st=c.state==="sleep"?"Sleeping":c.state==="stun"?"Stunned":(c.fresh?"Just arrived":"Active"),k=askIdx(c.uid,c.n);
  var ready=o.i===0&&G.act&&!G.hintMode&&(canDeduce(c)||canAct(c));
  return '<button class="slot ch '+c.state+(c.fresh&&c.state==="active"?" fresh":"")+(k>-1?" pickable":"")+(ready?" ready":"")+'" data-a="'+(k>-1?"ask":"info")+'" data-v="'+(k>-1?k:c.uid)+'" data-u="'+c.uid+'"><span class="art"><i class="noart">'+c.n+'</i>'+cimg(c.set,c.img,"sl",c.n)+'</span><span class="plate"><b>'+c.n+'</b><span class="stat"><span>AP '+apOf(c,o)+'</span><span>LP '+lpOf(c)+'</span></span><span class="s2">'+st+((c.under||[]).length?' · <span title="'+TT("Set cards","Lá được gắn")+'">📎'+c.under.length+'</span>':'')+((c.stack||[]).length?' · <span title="'+TT("Cards stacked under it","Lá xếp bên dưới")+'">📚'+c.stack.length+'</span>':'')+'</span></span></button>';
}
/* the strip between the two sides: whose turn it is and how close each player is to solving the case */
function raceHTML(){
  function side(p,cls,who){
    var n=Math.min(p.ev.length,p.lv);
    return '<div class="rc '+cls+(p.ev.length>=p.lv?' full':'')+'"><span class="dot dk-'+p.def.color+'"></span><span class="rcn">'+who+'<span class="rcd"> · '+(p.def.custom?p.def.name:nmz(p.def.name))+'</span></span><b>'+p.ev.length+' / '+p.lv+'</b><i class="rcb"><i style="width:'+(p.lv>0?Math.round(100*n/p.lv):100)+'%"></i></i></div>';
  }
  function nameOf(p,isMe){return G.hot?TT("Player "+(seatOf(p)+1),"Người chơi "+(seatOf(p)+1)):isMe?TT("You","Bạn"):TT("Opponent","Đối thủ")}
  var t=G.over?TT("Game over","Hết ván"):G.turn<=0?TT("Opening hands","Bài mở đầu"):G.cur===0?(G.hot?nameOf(G.p[0],true):TT("Your turn","Lượt của bạn")):TT("Opponent's turn","Lượt đối thủ");
  return '<div class="race">'+side(G.p[1],"rc-op",nameOf(G.p[1],false))+'<div class="rcv">'+t+'</div>'+side(G.p[0],"rc-me",nameOf(G.p[0],true))+'</div>';
}
/* how the Case card glows (assets/arena.css): warmer with every evidence card (--ev), gold in the solution phase, bright when
   it can be solved. --t keeps the glow moving smoothly although the table is redrawn often. */
function caseReady(p){return p.phase==="solution"&&p.ev.length>=p.lv}
function caseMood(p){return G.over?"":caseReady(p)?" case-ready":p.phase==="solution"?" case-solution"+(p.lv-p.ev.length<=2?" case-near":""):p.ev.length?" case-warm":""}
/* FILE and evidence as on the real table: cards lying on their side, each partly covering the one before, with a faint place for
   every card still missing. slots: how many places to show; extra: a face-up card lying after the others (the Partner after an Assist) */
function cardRow(cards,slots,extra){
  var list=cards.map(function(c){return '<i class="bk'+(c.up?" up":"")+'" data-u="'+c.uid+'"'+(c.up?' title="'+String(c.n).replace(/"/g,"")+'"':'')+'>'+(c.up?cimg(c.set,c.img,"bkf",""):"")});
  if(extra)list.push('<i class="bk up pt">'+extra);
  var n=Math.max(slots,list.length);
  while(list.length<n)list.push('<i class="bk ghost">');
  return '<div class="crow" style="--n:'+n+'" aria-hidden="true">'+list.map(function(h,i){return h.replace('<i class=','<i style="--i:'+i+'" class=')+'</i>'}).join("")+'</div>';
}
function mat(p,isMe,panel){
  var d=p.def,pt={active:"Active",sleep:"Sleeping",file:"In FILE area"}[p.partner];
  var last=p.rem[p.rem.length-1],pk=isMe?askIdx("partner"):-1,ck=isMe?-1:askIdx("case"),up=p.ev.filter(function(x){return x.up});
  var h='<div class="mat '+(isMe?"mat-me":"mat-op")+(!G.over&&G.turn>0&&G.p[G.cur]===p?" turn":"")+'">';
  h+='<div class="cell c-scene'+(p.scene.length?" has":"")+'" aria-label="'+TT("Scene","Hiện trường")+'"><div class="slotrow">'+p.scene.map(function(c){return slot(c,p)}).join("")+'</div></div>';
  h+='<div class="wing w-id">';
  h+='<div class="cell c-partner'+(pk>-1?" pickable":"")+'" style="--t:-'+Date.now()%12000+'ms"><div class="mono">Partner</div><button type="button" class="imgbtn pos-'+p.partner+'" data-a="'+(pk>-1?"ask":"zoomp")+'" data-v="'+(pk>-1?pk:p.i)+'" data-side="'+p.i+'" aria-label="'+d.partner.n+'">'+cimg(d.set,d.partnerNo,"pt",d.partner.n)+(p.partner==="sleep"?'<span class="zzz" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>':'')+'</button><span class="cap2"><b>'+d.partner.n+'</b><span>'+pt+' · LP '+d.partner.lp+'</span></span>'+(p.pa.length?'<span class="mrs">+ '+p.pa.map(function(x){return x.n}).join(", ")+'</span>':'')+'</div>';
  h+='<div class="cell c-case'+(ck>-1?" pickable":"")+caseMood(p)+'" style="--ev:'+Math.min(1,p.ev.length/p.lv).toFixed(2)+';--t:-'+Date.now()%12000+'ms"><div class="mono">Case</div><button type="button" class="imgbtn" data-a="'+(ck>-1?"ask":"zoomk")+'" data-v="'+(ck>-1?ck:p.i)+'" data-side="'+p.i+'" aria-label="'+d.caze.n+'">'+cimg(d.set,d.cardNo,"cs",d.caze.n)+'</button><span class="cap2"><span class="'+(p.phase==="solution"?"hotx":"")+'">'+(p.phase==="case"?"Case phase":"Solution phase")+'</span></span></div>';
  h+='<div class="cell c-evidence"'+(up.length?' title="'+TT("Face up: ","Ngửa: ")+up.map(function(x){return x.n}).join(", ").replace(/"/g,"")+'"':'')+'><div class="mono">'+TT("Evidence","Chứng cứ")+'</div><div class="big">'+p.ev.length+' / '+p.lv+'</div>'+cardRow(p.ev,p.lv)+'</div>';
  h+='</div><div class="wing w-piles">';
  /* seven FILE cards, the Partner after an Assist included, open the solution phase */
  h+='<div class="cell c-file" aria-label="FILE '+cap(p)+' / 7"><div class="mono">FILE</div><div class="big">'+p.file.length+(p.partner==="file"?"+1":"")+' / 7</div>'+cardRow(p.file,7,p.partner==="file"?cimg(d.set,d.partnerNo,"bkf",""):"")+'</div>';
  h+='<div class="cell c-deck"><div class="mono">Deck</div><div class="pile'+(p.deck.length?'':' empty')+'" style="--d:'+p.deck.length+'"><div class="big">'+p.deck.length+'</div></div></div>';
  h+='<div class="cell c-remove"><div class="mono">'+TT("Removed","Đã loại")+'</div><button type="button" class="pile remp'+(last?'':' empty')+'" data-a="rem" data-v="'+p.i+'" aria-label="'+TT("Removed cards: ","Bài đã loại: ")+p.rem.length+'">'+(last&&last.img?cimg(last.set,last.img,"lp",""):'')+'<span class="big">'+p.rem.length+'</span></button></div>';
  h+='</div>';
  if(isMe)h+='<div class="cell c-hand" aria-label="Hand ('+p.hand.length+')"><div class="hand" style="--n:'+p.hand.length+'">'+p.hand.map(function(c,i){return handCard(c,p,i)}).join("")+'</div></div>'+panel;
  else {h+='<div class="cell c-hand opp-hand" aria-label="Opponent hand ('+p.hand.length+')"><div class="hand" style="--n:'+p.hand.length+'">'+p.hand.map(function(c,i){return '<div class="card-back" style="--o:'+((i-(p.hand.length-1)/2)*Math.min(1,6/p.hand.length)).toFixed(2)+'" data-u="'+c.uid+'" title="'+TT("Hidden card","Lá úp")+'"></div>'}).join("")+'</div></div>';
    var rv=G.ask&&G.ask.reveal;
    if(rv)h+=sheet('<b>'+G.ask.title+' ('+rv.length+')</b><p class="small">'+G.ask.note+'</p><div class="hand revealed">'+rv.map(opponentHandCard).join("")+'</div><button type="button" class="btn finish-reveal" data-a="ask" data-v="0">'+G.ask.opts[0].l+'</button>',"wide",true); }
  return h+'</div>';
}
/* a window over the table; a click outside it, its button or Esc closes it */
function sheet(html,cls,keep){return '<div class="ar-sheet"'+(keep?'':' data-a="shclose"')+'><div class="ar-box '+(cls||"")+'" role="dialog">'+html+(keep?'':'<div class="ar-foot"><button type="button" class="btn ghost" data-a="shclose">'+TT("Close","Đóng")+'</button></div>')+'</div></div>'}
function sheetOpen(){return G&&(G.info||G.zoom||G.menu||G.recapView||G.logView||(G.remView!==null&&G.remView!==undefined))}
function closeSheets(){G.info=null;G.zoom=null;G.menu=false;G.recapView=false;G.logView=false;G.remView=null}
function opponentHandCard(c){var head=c.t==="c"?'<b>'+c.n+'</b><span>Level '+c.lv+' · AP '+c.ap+' · LP '+c.lp+'</span>':'<b>'+c.n+'</b><span>Event · Level '+c.lv+'</span>';return '<div class="pc opp-card" data-v="'+c.uid+'" data-u="'+c.uid+'">'+cimg(c.set,c.img,"th",c.n)+head+'<small>'+c.txt+'</small></div>';}
function handCard(c,p,i){
  var ok=!canPlay(p,c,G.hintMode),k=askIdx(c.uid,c.n),n=p.hand.length;
  var sel=G.mull&&G.mull.sel[c.uid];
  var cls="pc"+(ok&&G.act?" ok":"")+(sel?" sel":"")+(k>-1?" pickable":"")+(G.act&&!ok?" no":"");
  return '<button class="'+cls+'" style="--o:'+(i-(n-1)/2)+'" data-a="'+(k>-1?"ask":G.mull?"mull":"hand")+'" data-v="'+(k>-1?k:c.uid)+'" data-u="'+c.uid+'"><span class="pcin"><span class="pct"><b>'+c.n+'</b><i>'+c.txt+'</i></span>'+cimg(c.set,c.img,"th",c.n)+'<span class="lvb" title="Level">'+handLv(p,c)+'</span><span class="plate"><b>'+c.n+'</b><span class="stat">'+(c.t==="c"?'<span>AP '+c.ap+'</span><span>LP '+c.lp+'</span>':TT("Event","Sự kiện"))+'</span></span></span></button>';
}
function controls(p){
  var o=G.p[1],live=!!G.act&&!G.over,hm=G.hintMode,R={};
  var atk=p.scene.some(canAct),tg=p.scene.some(function(c){return canAct(c)&&(caseOpen(c,o)||targetsOf(c,o).length>0)});
  var units=p.scene.some(canDeduce)||p.partner==="active";
  var decls=declarers(p);
  var usable=decls.filter(function(c){return !declReason(p,c)});
  if(!p.file.length)R.hint="Next Hint needs at least 1 card in your FILE area.";
  if(p.noHint)R.hint=TT("A card effect stops Next Hint this turn.","Hiệu ứng lá bài chặn Gợi ý kế tiếp trong lượt này.");
  if(p.partner!=="active")R.assist="Assist needs an active partner.";
  var sr=solveReason(p);if(sr)R.solve=sr;
  if(!units)R.deduce="Deduce needs an active partner, or an active character that did not just arrive unless it has Swift.";
  if(!atk)R.action="Action needs an active character that did not just arrive unless it has Swift or Assault.";
  else if(!tg)R.action="There is no target: the opposing case has no evidence and no opposing character is sleeping.";
  if(!decls.length)R.abil="None of your characters in Scene has a Declare ability.";
  else if(!usable.length)R.abil=declReason(p,decls[0]);
  var defs=[["hint","Next Hint"],["assist","Assist"],["solve",p.def.caze.alt?"Evidence Destruction":"Case Solved"],["deduce","Deduce"],["action","Action"],["abil","Ability"]];
  var h='<div class="pbtns">';
  defs.forEach(function(d){h+='<button class="btn ghost" data-a="'+d[0]+'"'+((!live||hm||R[d[0]])?" disabled":"")+'>'+d[1]+'</button>'});
  h+='<button class="btn ghost hintbtn" data-a="hintme"'+(live?"":" disabled")+'>'+TT("Hint","Gợi ý")+'</button>';
  h+=hm?'<button class="btn" data-a="skip"'+(live?"":" disabled")+'>Skip playing</button>':'<button class="btn" data-a="end"'+(live?"":" disabled")+'>End turn</button>';
  h+='</div>';
  if(live&&!hm){
    var w=defs.filter(function(d){return R[d[0]]}).map(function(d){return "<li>"+R[d[0]]+"</li>"}).join("");
    if(w)h+='<details class="why whybox"'+(WHY_OPEN?' open':'')+'><summary>'+TT("Why are some buttons grey?","Vì sao vài nút bị mờ?")+'</summary><ul class="tight">'+w+'</ul></details>';
  }
  return h;
}
function puzzleMenu(){
  var done=puzzlesDone();
  return '<div class="panel pm-puz"><h3>'+TT("Puzzles: win this turn","Câu đố: thắng trong lượt này")+'</h3><div class="pbtns">'+
    PUZZLES.map(function(z,i){return '<button class="btn '+(done[i]?'':'ghost')+'" data-a="puzzle" data-v="'+i+'">'+(done[i]?'✅ ':'')+(i+1)+'. '+(LANG==="vi"?z.name[1]:z.name[0])+'</button>'}).join("")+'</div></div>';
}
function findChar(uid){var r=null;G.p.forEach(function(o){o.scene.forEach(function(c){if(c.uid===uid)r=c})});return r}
function render(){if(SOON){clearTimeout(SOON);SOON=0}if(G&&G.sim)return;
  if(FX&&FX.holding&&FX.holding(render))return; /* someone is dragging a volume slider */
  /* the game redraws often (for example a new line from the opponent); keep typing in a prompt's search field */
  var ae=document.activeElement,typing=!!(ae&&ae.classList&&ae.classList.contains("psearch")),vol=ae&&ae.dataset&&ae.dataset.vol;
  render0();xlate(root);
  if(window.ConanMusic&&FX)ConanMusic.sync(!!G,FX.settings,matchMusic());
  if(vol){var vs=root.querySelector('[data-vol="'+vol+'"]');if(vs)vs.focus({preventScroll:true})}
  if(typing){var ps=root.querySelector(".psearch");if(ps){ps.focus();try{ps.setSelectionRange(ps.value.length,ps.value.length)}catch(e){}}}
}
/* the table fills the window while a game is open; the rest of the page is hidden (assets/arena.css) */
function arenaMode(on){var e=document.documentElement;if(!e||!e.classList)return;if(on!==e.classList.contains("arena-on")){e.classList.toggle("arena-on",on);if(!on&&window.scrollTo)window.scrollTo(0,0)}}
var WHY_OPEN=false;
if(window.addEventListener)window.addEventListener("resize",function(){if(G&&!G.sim&&!DRAG&&G.aim)render()});
if(root.addEventListener)root.addEventListener("toggle",function(e){var c=e.target.classList;if(!c)return;if(c.contains("whybox")){WHY_OPEN=e.target.open}},true);
function render0(){
  if(G&&G.sim)return;
  arenaMode(!!G);
  if(!G){root.innerHTML=menuHTML();return}
  if(G.cover){root.innerHTML='<div class="arena">'+coverHTML()+'</div>';xlate(root);return}
  var me=G.p[0],op=G.p[1],before=(FX&&FX.on())?FX.snap(root):null;
  if(before&&DROP&&before[DROP.u])before[DROP.u].r=DROP.r;DROP=null;
  var h='<div class="arena'+(FX&&FX.on()?" fxon":"")+(G.tutor&&!G.over?" tutor":"")+(G.ask?" asking":"")+(firstSolution()?' sol" style="--sol:-'+Math.min(2000,Date.now()-G.solAt)+'ms':'')+'">';
  h+='<div class="ar-hud"><button type="button" class="ar-menu" data-a="gmenu" aria-expanded="'+!!G.menu+'" aria-label="'+TT("Menu","Trình đơn")+'">☰</button><span class="ar-turn">'+(G.turn>0?TT("Turn ","Lượt ")+G.turn:TT("Opening hands","Bài mở đầu"))+'</span><small>'+(G.hot?TT("Two players","Hai người chơi"):'<span>'+BOTS[lvlOf(1)].name+'</span>')+'</small>'+
    (G.turn>0&&!G.over&&!G.hot&&G.cur===1?'<span class="thinking'+(G.thinking?' deep':'')+'"><i>🔎</i></span>':'')+'</div>';
  h+='<div class="felt">'+mat(op,false)+raceHTML()+mat(me,true,actPanel(me,op))+'</div>'+sayHTML()+sheetsHTML()+'</div>';
  var old=root.querySelector&&root.querySelector(".act-scroll"),keepTop=old&&!G.ask?old.scrollTop:0;
  root.innerHTML=h;lensOff();
  var as=root.querySelector(".act-scroll");if(as)as.scrollTop=G.cur===1&&!G.ask?as.scrollHeight:keepTop;
  coachTarget();
  if(FX)try{afterRender(before)}catch(e){}
  drawAim();
}
/* the panel on the right (above the hand on phones): advice, questions and the turn buttons */
function actPanel(me,op){
  var foot="",listing=G.cur===1&&!G.over&&!G.ask&&G.recap&&G.recap.length;
  var h=G.ask||listing?"":coachHTML(),busy=G.mull||G.ask||G.over||(G.cur===1&&!G.act);
  if(G.over){
    h+='<div class="out '+(G.over.w===0?"good":"bad")+'"><b>'+(G.puzzle!==undefined||G.daily?(G.over.w===0?TT("Puzzle solved!","Giải được câu đố!"):TT("Not yet.","Chưa được.")):G.hot?TT("Player "+(seatOf(G.p[G.over.w]||G.p[0])+1)+" wins.","Người chơi "+(seatOf(G.p[G.over.w]||G.p[0])+1)+" thắng."):(G.over.w===0?"You win.":"You lose."))+'</b> '+G.over.why+'<div class="pbtns">'+
      (G.daily?'<button class="btn ghost" data-a="daily">'+TT("Try again","Thử lại")+'</button>':'')+
      (G.puzzle!==undefined?'<button class="btn ghost" data-a="puzzle" data-v="'+G.puzzle+'">'+TT("Try again","Thử lại")+'</button>'+(G.puzzle+1<PUZZLES.length?'<button class="btn" data-a="puzzle" data-v="'+(G.puzzle+1)+'">'+TT("Next puzzle ▶","Câu đố tiếp ▶")+'</button>':''):'')+
      (G.frames&&G.frames.length>2&&G.puzzle===undefined&&!G.daily?'<button class="btn ghost" data-a="replay">'+TT("Replay this game","Xem lại ván này")+'</button>':'')+
      '<button class="btn" data-a="menu">Play again</button></div></div>';
  }
  if(G.mull){
    var n=Object.keys(G.mull.sel).filter(function(k){return G.mull.sel[k]}).length;
    if(!G.tutor)h+='<div class="prompt"><b>Opening hand</b><p>Tap the cards in your Hand area that you want to put back and redraw, or keep your hand. You may do this once.</p></div>';
    foot='<button class="btn" data-a="mullok">'+(n?"Redraw "+n+" card"+(n>1?"s":""):"Keep this hand")+'</button>';
  }
  if(G.ask){
    h+='<div class="prompt"><b>'+G.ask.title+'</b><p>'+G.ask.note+'</p>';
    if(G.ask.search){
      var q0=G.ask.q||"",shown=0;
      h+='<input class="psearch" type="search" data-a="psearch" value="'+clean(q0).replace(/"/g,"")+'" placeholder="'+TT("Type part of a name…","Nhập một phần tên…")+'" aria-label="'+TT("Search card names","Tìm tên lá bài")+'"><div class="pbtns">'+G.ask.opts.map(function(o,i){var on=o.find===undefined||(q0&&o.find.indexOf(q0)>-1&&shown++<24);return '<button class="btn ghost" data-a="ask" data-v="'+i+'"'+(o.find!==undefined?' data-find="'+clean(o.find).replace(/"/g,"")+'"':'')+(on?'':' hidden')+'>'+o.l+'</button>'}).join("")+'</div></div>';
    }
    else h+='<div class="pbtns">'+G.ask.opts.map(function(o,i){return '<button class="btn ghost" data-a="ask" data-v="'+i+'">'+o.l+'</button>'}).join("")+'</div></div>';
  }
  else if(listing)h+=recapHTML();
  else if(G.tip&&!G.over)h+='<div class="gtip">'+G.tip+'</div>';
  var c=busy?"":controls(me),w=c.indexOf("<details"),why=w>-1?c.slice(w):"";if(w>-1)c=c.slice(0,w);
  if(!busy&&G.recap&&G.recap.length&&G.cur===0)why='<button type="button" class="ar-link" data-a="recap">'+TT("What did the opponent do?","Đối thủ vừa làm gì?")+'</button>'+why;
  return '<div class="cell c-act'+(busy?' busy':'')+(G.ask?' asks':'')+'"><div class="act-scroll" aria-live="polite">'+h+why+'</div>'+c+foot+'</div>';
}
function recapHTML(){return '<div class="recap"><b>'+(G.cur===1?"What the opponent is doing":"What the opponent did last turn")+'</b><ol class="tight">'+G.recap.map(function(l){return "<li>"+l+"</li>"}).join("")+'</ol></div>'}
function sheetsHTML(){
  if(G.rv!==undefined&&G.rv!==null)return sheet(replayHTML(),"wide",true);
  if(G.menu){
    var out=G.act||G.ask||G.mull||G.over;
    return sheet('<b class="ar-h">'+TT("Menu","Trình đơn")+'</b>'+settingsHTML()+'<div class="pbtns"><button class="btn ghost" data-a="log">'+TT("Game log","Nhật ký ván")+'</button><button class="btn ghost" data-a="lang">'+(LANG==="vi"?"English":"Tiếng Việt")+'</button><button class="btn" data-a="menu"'+(out?'':' disabled')+'>'+TT("Leave this game","Rời ván này")+'</button></div>'+(out?'':'<p class="why">'+TT("You can leave once the opponent's move is finished.","Bạn có thể rời ván khi đối thủ đi xong.")+'</p>'));
  }
  if(G.recapView&&G.recap)return sheet(recapHTML()+'<p class="why">'+"Opponent evidence: "+G.recapStart[1]+" → "+G.p[1].ev.length+". Your evidence: "+G.recapStart[0]+" → "+G.p[0].ev.length+"."+'</p>');
  if(G.remView!==null&&G.remView!==undefined){
    var rp=G.p[G.remView];
    return sheet('<b>'+(G.remView?"Opponent":"Your")+' Remove area</b> · '+rp.rem.length+' card'+(rp.rem.length===1?"":"s")+', newest first. The number shows the order they were removed (1 is the oldest).'+
      (rp.rem.length?'<div class="remgrid">'+rp.rem.map(function(c,i){return {c:c,n:i+1}}).reverse().map(function(x){var c=x.c;return '<div class="remc"><span class="rn">'+x.n+'</span>'+cimg(c.set,c.img,"rm",c.n)+'<small>'+c.n+'</small></div>'}).join("")+'</div>':'<div class="why" style="margin-top:6px">Nothing has been removed yet.</div>'),"wide");
  }
  if(G.logView)return sheet('<b>Game log</b> · newest first.<ul class="plog">'+G.log.slice(0,40).map(function(l){return "<li>"+l+"</li>"}).join("")+'</ul>');
  function big(c,body){return sheet('<div class="infoimg">'+cimg(c.set,c.img,"big",c.n)+'<div>'+body+'</div></div>')}
  function b(a,v,l,g){return '<button class="btn'+(g?' ghost':'')+'" data-a="'+a+'" data-v="'+v+'">'+l+'</button>'}
  var p=G.p[0],live=G.act&&!G.hintMode;
  if(G.info){var ic=findChar(G.info);if(ic){
    var ac="";
    if(live&&p.scene.indexOf(ic)>-1){
      if(canDeduce(ic))ac+=b("chdeduce",ic.uid,TT("Deduce","Suy luận")+" (LP "+lpOf(ic)+")");
      if(canAct(ic)&&(caseOpen(ic,G.p[1])||targetsOf(ic,G.p[1]).length))ac+=b("chaction",ic.uid,TT("Action","Hành động")+" (AP "+apOf(ic,p)+")");
      if(declarers(p).indexOf(ic)>-1&&!declReason(p,ic))ac+=b("chabil",ic.uid,TT("Use ability","Dùng năng lực"),1);
    }
    return big(ic,'<b>'+ic.n+'</b> · Level '+ic.lv+' · '+trName(ic)+'<br>'+ic.txt+(ac?'<div class="pbtns">'+ac+'</div>':''));
  }}
  if(G.zoom){
    var z=G.zoom,zb="",inHand=z.uid!==undefined&&p.hand.some(function(c){return c.uid===z.uid});
    if(inHand&&G.act){var no=canPlay(p,z,G.hintMode);zb=no?'<p class="why">'+no+'</p>':'<div class="pbtns">'+b("playcard",z.uid,TT("Play this card","Chơi lá này"))+'</div>'}
    if(z.mine&&live&&p.partner==="active")zb='<div class="pbtns">'+b("chdeduce","partner",TT("Deduce","Suy luận")+" (LP "+p.def.partner.lp+")")+'</div>';
    return big(z,'<b>'+z.n+'</b>'+(z.lv!==undefined?' · Level '+z.lv:'')+'<br>'+z.txt+zb);
  }
  return "";
}

/* ---------- playing straight on the table: drag a card from the hand to play it,
   drag a character onto its target to take an Action, or onto your evidence to deduce ---------- */
var DRAG=null,DROP=null,NOCLICK=0;
function turnOpen(){return G&&!G.sim&&G.act&&G.cur===0&&!sheetOpen()}
function doTurn(a){var f=G.act;if(!f)return;G.act=null;f(a)}
function dragTargets(c){
  var o=G.p[1],m={};
  if(canAct(c)){targetsOf(c,o).forEach(function(t){m[t.uid]=1});if(caseOpen(c,o))m["case"]=1}
  if(canDeduce(c))m.ev=1;
  return m;
}
function dragHit(x,y){
  var e=document.elementFromPoint(x,y);if(!e||!e.closest)return null;
  var s=e.closest(".mat-op .slot.ch");if(s)return +s.dataset.u;
  if(e.closest(".mat-op .c-case,.mat-op .c-evidence"))return "case";
  if(e.closest(".mat-me .c-evidence,.mat-me .c-case"))return "ev";
  return null;
}
root.addEventListener("dragstart",function(e){if(G)e.preventDefault()});
root.addEventListener("pointerdown",function(e){
  if(e.button||!turnOpen())return;
  var el=e.target.closest(".mat-me .pc,.mat-me .slot.ch");if(!el)return;
  var uid=+el.dataset.u,hand=el.classList.contains("pc"),c=(hand?G.p[0].hand:G.p[0].scene).find(function(x){return x.uid===uid});
  if(!c||(!hand&&G.hintMode))return;
  DRAG={c:c,hand:hand,el:el,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,m:hand?null:dragTargets(c)};
});
document.addEventListener("pointermove",function(e){
  var D=DRAG;if(!D||e.pointerId!==D.id)return;
  if(!D.el.isConnected){dragEnd();return}
  if(!D.on){
    if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<10)return;
    if(!D.hand&&!Object.keys(D.m).length){DRAG=null;return}
    D.on=true;lensOff();
    var ar=root.querySelector(".arena");ar.classList.add("dragging");
    if(D.hand){
      if(!canPlay(G.p[0],D.c,G.hintMode))ar.classList.add("dropok");
      var r=D.el.getBoundingClientRect();D.w=r.width;D.h=r.height;
      D.g=D.el.querySelector(".pcin").cloneNode(true);D.g.classList.add("ar-ghost");D.g.style.width=r.width+"px";D.g.style.height=r.height+"px";ar.appendChild(D.g);D.el.classList.add("lifted");
    }else Object.keys(D.m).forEach(function(k){var t=k==="ev"?root.querySelector(".mat-me .c-evidence"):aimEl(k,1);if(t)t.classList.add("pickable")});
  }
  if(D.hand)D.g.style.transform="translate("+(e.clientX-D.w/2)+"px,"+(e.clientY-D.h/2)+"px) rotate("+Math.max(-14,Math.min(14,(e.movementX||0)*1.2))+"deg) scale(1.08)";
  else{if(D.ar)D.ar.remove();D.ar=FX.arrow(mid(D.el),{x:e.clientX,y:e.clientY});var k=dragHit(e.clientX,e.clientY);if(k!==null&&D.m[k])D.ar.classList.add("lock");root.querySelector(".arena").appendChild(D.ar)}
});
function dragEnd(){
  var D=DRAG;DRAG=null;if(!D)return;
  if(D.g)D.g.remove();if(D.ar)D.ar.remove();D.el.classList.remove("lifted");
  var ar=root.querySelector(".arena");if(ar)ar.classList.remove("dragging","dropok");
  if(D.on&&!D.hand)root.querySelectorAll(".pickable").forEach(function(x){x.classList.remove("pickable")});
}
document.addEventListener("pointerup",function(e){
  var D=DRAG;if(!D||e.pointerId!==D.id)return;
  dragEnd();if(!D.on)return;
  NOCLICK=Date.now();if(!turnOpen())return;
  if(D.hand){
    var hz=root.querySelector(".mat-me .c-hand").getBoundingClientRect();if(e.clientY>hz.top)return;
    var no=canPlay(G.p[0],D.c,G.hintMode);if(no){tip(no);return}
    DROP={u:D.c.uid,r:{x:e.clientX-D.w/2,y:e.clientY-D.h/2,w:D.w,h:D.h}};doTurn({t:"hand",v:D.c.uid});return;
  }
  var k=dragHit(e.clientX,e.clientY);if(k===null||!D.m[k])return;
  doTurn(k==="ev"?{t:"deduce",v:D.c.uid}:{t:"action",v:D.c.uid,tgt:k});
});
document.addEventListener("pointercancel",dragEnd);
document.addEventListener("keydown",function(e){if(e.key!=="Escape"||!G||G.sim)return;if(DRAG){dragEnd();return}if(G.rv!=null){stopReplay();G.rv=null;render();return}if(sheetOpen()){closeSheets();render()}});
function lensOff(){clearTimeout(LENS_T);if(lt)lt.classList.remove("lens-target");lt=null;lens.classList.remove("on")}

var lens=document.createElement("aside");lens.className="lens";document.body.appendChild(lens);var lt=null,lx=20,ly=20,lf=0;
function E(v){return String(v==null?"":v).replace(/[&<>\"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function R(k,v){return '<div class="lr"><span class="lk">'+E(k)+'</span><span class="lv">'+E(v)+'</span></div>'}
function B(img,rows){return '<div class="lb">'+img+'<div>'+rows+'</div></div>'}
function cardBody(c,o){var st=c.state?(c.state==="sleep"?"Sleeping":c.state==="stun"?"Stunned":c.fresh?"Just arrived":"Active"):"In hand";return B(cimg(c.set,c.img,"lensimg",c.n),R("Level",c.lv)+R("Current AP",c.ap===undefined?"Not applicable":o?apOf(c,o):c.ap)+R("LP",c.lp===undefined?"Not applicable":o?lpOf(c):c.lp)+R("Status",st)+R("Traits",(c.tr&&c.tr.length)||c.trTxt?trName(c):"None")+R("Ability",c.txt||"No additional card text."))}
function content(t){if(!G)return null;var p,c,o,title="Details",uid=+(t.dataset.u||0);if(t.classList.contains("pc")){var hp=t.classList.contains("opp-card")?G.p[1]:G.p[0];c=hp.hand.find(function(x){return x.uid===uid});if(!c)return null;title=c.n;return [title,cardBody(c,null)]}if(t.classList.contains("slot")){G.p.forEach(function(q){var x=q.scene.find(function(z){return z.uid===uid});if(x){c=x;o=q}});return [c.n,cardBody(c,o)]}if(t.classList.contains("c-partner")){p=G.p[+(t.querySelector(".imgbtn").dataset.side)];var d=p.def,st={active:"Active",sleep:"Sleeping",file:"In FILE area"}[p.partner];return [d.partner.n,B(cimg(d.set,d.partnerNo,"lensimg",d.partner.n),R("Level","Partner")+R("Current AP","Not applicable")+R("LP",d.partner.lp)+R("Status",st)+R("Traits","Partner")+R("Ability","Deduce for LP "+d.partner.lp+". Assist moves this card to the FILE area. Case Solved is available in the solution phase when the evidence requirement is met."))]}if(t.classList.contains("c-case")){p=G.p[+(t.querySelector(".imgbtn").dataset.side)];var d=p.def;return [d.caze.n,B(cimg(d.set,d.cardNo,"lensimg",d.caze.n),R("Level",p.lv)+R("Current AP","Not applicable")+R("LP","Not applicable")+R("Status",p.phase==="case"?"Case phase":"Solution phase")+R("Traits",d.caze.alt?"Alternative win condition":"Standard case")+R("Ability",d.caze.txt))]}if(t.dataset.a==="rem"){p=G.p[+t.dataset.v];return [(p.i?"Opponent":"Your")+" Remove area",'<div>'+p.rem.slice().reverse().slice(0,14).map(function(x){return R(x.t==="e"?"Event":"Card",x.n)}).join("")+'</div>']}if(t.dataset.a==="log")return ["Game log",G.log.slice(0,14).map(function(x){return R("Event",x)}).join("")];return null}
/* on the table: a compact card beside the one pointed at, after a short pause, so it never hides what you point at */
var LENS_T=0;
function pos(){lf=0;
  if(lt&&document.documentElement.classList.contains("arena-on")){
    var q=lt.getBoundingClientRect(),W=lens.offsetWidth,H=lens.offsetHeight,X=q.right+16;if(X+W>innerWidth-8)X=q.left-W-16;
    lens.style.left=Math.max(8,X)+"px";lens.style.top=Math.max(8,Math.min(innerHeight-H-8,q.top+q.height/2-H/2))+"px";return;
  }
  var w=lens.offsetWidth,h=lens.offsetHeight,x=lx+18,y=ly+18;if(x+w>innerWidth-10)x=lx-w-18;if(y+h>innerHeight-10)y=innerHeight-h-10;lens.style.left=Math.max(10,x)+"px";lens.style.top=Math.max(10,y)+"px"}
root.addEventListener("pointerover",function(e){if(e.pointerType==="touch"||(DRAG&&DRAG.on)||sheetOpen())return;var t=e.target.closest('.pc,.slot.ch,.c-partner,.c-case,[data-a="rem"],[data-a="log"]');if(!t||t===lt)return;var z=content(t);if(!z)return;if(lt)lt.classList.remove("lens-target");lt=t;t.classList.add("lens-target");lens.innerHTML='<div class="lh">'+E(z[0])+'</div>'+z[1];xlate(lens);clearTimeout(LENS_T);LENS_T=setTimeout(function(){if(lt&&lt.isConnected&&!(DRAG&&DRAG.on)&&!sheetOpen()){lens.classList.add("on");pos()}},document.documentElement.classList.contains("arena-on")?320:0)});root.addEventListener("pointermove",function(e){lx=e.clientX;ly=e.clientY;if(!lf)lf=requestAnimationFrame(pos)});root.addEventListener("pointerout",function(e){if(!lt)return;if(e.relatedTarget&&lt.contains(e.relatedTarget))return;lt.classList.remove("lens-target");lensOff()});
root.addEventListener("input",function(e){var t=e.target;
  if(t&&t.dataset&&t.dataset.a==="psearch"&&G&&G.ask&&G.ask.search){
    var q=jn(t.value).toLowerCase().trim(),n=0;G.ask.q=q;
    var box=t.parentNode;box.querySelectorAll("button[data-find]").forEach(function(b){var on=!!q&&b.dataset.find.indexOf(q)>-1&&n<24;if(on)n++;b.hidden=!on});
    return;
  }if(t&&t.dataset&&t.dataset.a==="rvseek"&&G&&G.frames){stopReplay();G.rv=+t.value;render();var n=root.querySelector(".rvseek");if(n)n.focus()}});
root.addEventListener("change",function(e){
  var t=e.target,a=t&&t.dataset&&t.dataset.a;
  if(a==="oppsel")setOpp(t.value);
  else if(a==="lvsel"&&BOTS[t.value]){BOT=t.value;try{localStorage.setItem("conanBot",BOT)}catch(x){}}
  else return;
  render();var q=root.querySelector('select[data-a="'+a+'"]');if(q)q.focus({preventScroll:true});
});
root.addEventListener("click",function(e){
  if(Date.now()-NOCLICK<80)return; /* the click that ends a drag */
  var b=e.target.closest("[data-a]");if(!b||b.disabled)return;
  if(b.dataset.a==="shclose"){if(G&&(e.target===b||b.tagName==="BUTTON")){closeSheets();render()}return}
  var a=b.dataset.a,v=b.dataset.v,nv=(v!==undefined&&v!==""&&!isNaN(v))?+v:v;
  if(a==="hintme"&&G&&G.act){tip(suggest());return}
  if(a==="uncover"&&G&&G.cover){var cr=G.cover.r;G.cover=null;render();cr();return}
  if(a==="fxset"&&FX){var kv=String(v).split(":"),val=kv[1]==="true"?true:kv[1]==="false"?false:+kv[1];FX.settings[kv[0]]=val;FX.save();if(kv[0]==="sound"&&val)FX.sound("badge");render();return}
  if(a==="settings"){SET_OPEN=!SET_OPEN;render();return}
  if(a==="gmenu"&&G){lensOff();G.menu=!G.menu;render();return}
  if(a==="recap"&&G){G.recapView=true;render();return}
  if(a==="lang"){setLang(LANG==="vi"?"en":"vi");return}
  if((a==="chdeduce"||a==="chaction"||a==="chabil"||a==="playcard")&&G){closeSheets();if(G.act)doTurn({t:{chdeduce:"deduce",chaction:"action",chabil:"abil",playcard:"hand"}[a],v:nv});return}
  /* a touch reads the card first; a mouse has the hover card for that, so its click plays */
  if(a==="hand"&&G&&(!G.act||e.pointerType==="touch"||canPlay(G.p[0],G.p[0].hand.find(function(c){return c.uid===nv}),G.hintMode))){lensOff();G.zoom=G.p[0].hand.find(function(c){return c.uid===nv})||null;render();return}
  if(a==="dqopen"){DQ={i:0,sc:{}};render();return}
  if(a==="dqclose"){DQ=null;render();return}
  if(a==="dqans"&&DQ&&DQ.i<DQS.length){var w=DQS[DQ.i].a[+v][1];Object.keys(w).forEach(function(k){DQ.sc[k]=(DQ.sc[k]||0)+w[k]});DQ.i++;render();var dq=root.querySelector(".dkq");if(dq&&dq.scrollIntoView)try{dq.scrollIntoView({block:"nearest"})}catch(e){}return}
  if(a==="oppkind"){OPPKIND=v==="hot"?"hot":"bot";render();return}
  if(a==="daily"){if(G&&!G.over)return;if(TEST&&TEST.running)return;stopReplay();startDaily();return}
  if(a==="tutor"){if(TEST&&TEST.running)return;stopReplay();var tk=(v&&starterKeys().indexOf(v)>-1)?v:"conan";startGame(tk,tk==="org"?"conan":"org",false,null,{tutor:true});return}
  if(a==="pickdeck"){setPick(v);render();var pt=root.querySelector('.pm-tile[data-v="'+v+'"]');if(pt)pt.focus({preventScroll:true});return}
  if(a==="replay"&&G&&G.frames){G.rv=0;render();return}
  if(a==="rvclose"&&G){stopReplay();G.rv=null;render();return}
  if(a==="rvgo"&&G&&G.frames){G.rv=Math.max(0,Math.min(G.frames.length-1,nv));render();return}
  if(a==="rvturn"&&G&&G.frames){var F=G.frames,i0=G.rv,t0=F[i0].turn,j=i0;if(nv>0){while(j<F.length-1&&F[j].turn===t0)j++}else{while(j>0&&F[j].turn>=t0)j--;var t1=F[j].turn;while(j>0&&F[j-1].turn===t1)j--}G.rv=j;render();return}
  if(a==="rvplay"&&G&&G.frames){if(RVT)stopReplay();else{if(G.rv>=G.frames.length-1)G.rv=0;RVT=setInterval(function(){if(!G||G.rv===null||G.rv===undefined||G.rv>=G.frames.length-1){stopReplay();render();return}G.rv++;render()},FX?FX.dur(900):900)}render();return}
  if(a==="puzzle"){if(G&&!G.over)return;startPuzzle(+v);return}
  if(a==="decktest"){if(TEST&&TEST.running)return;loadCustom();if(DECKS.custom)deckTest();return}
  if(a==="start"){if(TEST&&TEST.running)return;loadCustom();if(!DECKS[nv]){render();return}if(!DECKS[OPP])OPP="random";var ks=starterKeys(),other=OPP==="random"?ks[rnd(ks.length)]:OPP;stopReplay();if(OPPKIND==="hot")startGame(nv,other,false,null,{hot:true});else startGame(nv,other,false);return}
  if(a==="menu"){stopReplay();G=null;PREVZ={};PREVS={};PREVT="";render();return}
  if(a==="rem"&&G){G.remView=(G.remView===nv?null:nv);render();return}
  if(a==="log"&&G){closeSheets();G.logView=true;render();return}
  if(a==="zoomp"&&G){var d=G.p[nv].def;lensOff();G.zoom={mine:nv===0,n:"Partner: "+d.partner.n,set:d.set,img:d.partnerNo,txt:"Partner (LP "+d.partner.lp+"). While active it can deduce, use Assist (moves to the FILE area) and declare Case Solved."};render();return}
  if(a==="zoomk"&&G){var d2=G.p[nv].def,kc=window.CONAN_CARDS&&CONAN_CARDS.cards.find(function(x){return x.card_num===d2.cardNo}),st=kc&&window.conanStoryHTML?conanStoryHTML(kc.title,LANG==="vi"):"";lensOff();G.zoom={n:"Case: "+d2.caze.n,set:d2.set,img:d2.cardNo,txt:d2.caze.txt+st};render();return}
  if(a==="info"&&G){lensOff();G.info=nv;render();return}
  if(a==="ask"&&G&&G.ask){var q=G.ask;G.ask=null;var val2=q.opts[+v].v;render();q.r(val2);return}
  if(a==="mull"&&G&&G.mull){G.mull.sel[nv]=!G.mull.sel[nv];render();return}
  if(a==="mullok"&&G&&G.mull){var m=G.mull;m.r(Object.keys(m.sel).filter(function(k){return m.sel[k]}).map(Number));return}
  if(G&&G.act){var f=G.act;G.act=null;f({t:a,v:nv===undefined?null:nv})}
});
loadCustom();
try{checkBadges()}catch(e){}
render();
probe();
if(typeof window!=="undefined")window.__practice={look:LOOK,sim:startGame,puzzle:startPuzzle,PUZZLES:PUZZLES,suggest:function(){return suggest()},act:function(a){var f=G&&G.act;if(f){G.act=null;f(a)}return !!f},answer:function(i){var q=G&&G.ask;if(!q)return false;G.ask=null;q.r(q.opts[i].v);return true},loadCustom:loadCustom,DECKS:DECKS,dbg:function(){return G},render:render,rl:RLAPI};
})();

