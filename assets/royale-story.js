/* The story and the narrator of Detectives Club: Battle Royale (used by royale.js). Original text, English and Vietnamese.
   STORY: five chapters. foes: who you face; pages: told before the battle; mid: said in round 3; win, lose: told afterwards.
   SAY: what the narrator says about the battle. {d} a detective, {f} a villain, {s} a scene. */
(function (g) {
var STORY = {
  title: ["The Night of the Closing Net", "Đêm vòng vây khép lại"],
  ch: [
    { foes: ["vodka", "chianti", "korn"], n: ["The Black Envelope", "Phong bì đen"],
      blurb: ["Three criminals break into the Detectives Club.", "Ba tên tội phạm đột nhập Câu lạc bộ Thám tử."],
      pages: [
        ["High above Beika Town stands the Detectives Club. Its members agree on almost nothing. Each of them solves cases in a way nobody else can copy.", "Trên ngọn đồi nhìn xuống phố Beika là Câu lạc bộ Thám tử. Các thành viên gần như chẳng bao giờ đồng ý với nhau. Mỗi người phá án theo một cách không ai bắt chước được."],
        ["All those methods are written down in one place: the Book of Methods. It lists what every detective can do, and where it stops working.", "Mọi ngón nghề ấy được ghi lại ở một nơi duy nhất: Cuốn sách Ngón nghề. Trong đó viết rõ mỗi thám tử làm được gì, và khi nào thì không làm được."],
        ["Tonight a black envelope lies on the table. “We have come for the Book.” Then the lights go out, and three shadows are already inside.", "Tối nay, trên bàn có một phong bì đen. “Chúng tôi đến lấy cuốn sách.” Rồi đèn vụt tắt, và ba cái bóng đã ở sẵn bên trong."]
      ],
      mid: ["The three are not trying to win. They are playing for time.", "Ba tên này không cố thắng. Chúng đang câu giờ."],
      win: ["The three are caught, but the shelf is empty. While everyone was fighting, a fourth guest walked out through the front door with the Book.", "Ba tên bị bắt, nhưng kệ sách trống trơn. Trong lúc mọi người giao đấu, vị khách thứ tư đã ung dung mang cuốn sách ra bằng cửa chính."],
      lose: ["The shadows melt back into the night. The envelope is still on the table. It is not too late to try again.", "Những cái bóng tan vào màn đêm. Phong bì vẫn nằm trên bàn. Vẫn chưa muộn để thử lại."] },
    { foes: ["vermouth"], n: ["A Guest Without a Face", "Vị khách không gương mặt"],
      blurb: ["The thief is hiding at a party, and could be anyone.", "Kẻ trộm đang trốn trong một bữa tiệc, và có thể là bất kỳ ai."],
      pages: [
        ["The trail leads to a party at the Beika Museum. Two hundred guests, two hundred masks. One of them is carrying the Book.", "Dấu vết dẫn tới bữa tiệc ở Bảo tàng Beika. Hai trăm vị khách, hai trăm chiếc mặt nạ. Một người trong số đó đang giữ cuốn sách."],
        ["Strange things happen. A detective says hello to a friend, and meets the same friend again on the stairs, who has only just arrived.", "Chuyện lạ bắt đầu xảy ra. Một thám tử chào người bạn của mình, rồi lại gặp đúng người bạn ấy trên cầu thang, vừa mới tới nơi."],
        ["Then someone laughs softly behind you. “You detectives never like secrets, do you? A pity. I have so many.”", "Rồi có tiếng cười khẽ sau lưng bạn. “Thám tử các người chẳng bao giờ thích bí mật, đúng không? Tiếc thật. Ta thì có rất nhiều.”"]
      ],
      mid: ["She has already read the first pages. She knows where your methods stop working.", "Ả đã đọc những trang đầu tiên. Ả biết ngón nghề của bạn dừng lại ở đâu."],
      win: ["The mask falls, but her hands are empty. “I only borrowed it,” says Vermouth. “Someone very impatient has it now.”", "Chiếc mặt nạ rơi xuống, nhưng đôi tay ả trống không. “Ta chỉ mượn thôi,” Vermouth nói. “Giờ nó nằm trong tay một kẻ rất nóng vội.”"],
      lose: ["When the music stops, two hundred guests take off their masks. She is not one of them. Look again.", "Khi nhạc dừng, hai trăm vị khách tháo mặt nạ. Không ai là ả cả. Hãy tìm lại lần nữa."] },
    { foes: ["rum"], n: ["The Man in a Hurry", "Kẻ nóng vội"],
      blurb: ["Rum wants the evidence against him gone before dawn.", "Rum muốn mọi chứng cứ biến mất trước bình minh."],
      pages: [
        ["Rum has the Book, and he reads fast. By midnight, evidence is vanishing from every drawer in the city.", "Rum đang giữ cuốn sách, và hắn đọc rất nhanh. Đến nửa đêm, chứng cứ biến mất khỏi mọi ngăn kéo trong thành phố."],
        ["He leaves a message at each empty place, always the same three words: “Time is money.”", "Ở mỗi chỗ trống, hắn để lại cùng một lời nhắn: “Thời gian là tiền bạc.”"],
        ["But a man in a hurry makes mistakes. He has told a taxi driver where to wait, and the driver happens to like detectives.", "Nhưng kẻ vội vàng thì hay mắc lỗi. Hắn đã dặn một tài xế taxi chờ ở đâu, và người tài xế ấy lại rất mến thám tử."]
      ],
      mid: ["Hold on to your evidence. He is not after you. He is after what you can prove.", "Hãy giữ chặt chứng cứ. Hắn không nhắm vào bạn. Hắn nhắm vào những gì bạn chứng minh được."],
      win: ["Rum is caught, one page short of the end. He laughs. “Then you have not heard. Gin was told to clean up. All of it. All of you.”", "Rum bị bắt khi chỉ còn một trang nữa là đọc xong. Hắn cười. “Vậy là các ngươi chưa biết. Gin được lệnh dọn sạch. Tất cả. Cả các ngươi nữa.”"],
      lose: ["The taxi leaves without him, and without you. But he will need another ride, and there are not many drivers at this hour.", "Chiếc taxi rời đi, không có hắn, cũng không có bạn. Nhưng hắn sẽ cần một chuyến khác, mà giờ này chẳng còn mấy tài xế."] },
    { foes: ["gin"], n: ["No Loose Ends", "Không để lại dấu vết"],
      blurb: ["Gin is sent after everyone who has seen the Book.", "Gin được cử đi tìm mọi người đã thấy cuốn sách."],
      pages: [
        ["Snow starts to fall. In the harbour an old black car stops, and its lights go out one after the other.", "Tuyết bắt đầu rơi. Ở bến cảng, một chiếc xe cũ màu đen dừng lại, hai đèn pha lần lượt tắt."],
        ["Gin does not care about methods, or books. He has a list of names. Yours are on it.", "Gin không quan tâm đến ngón nghề hay sách vở. Hắn có một danh sách những cái tên. Tên các bạn nằm trong đó."],
        ["He will go for the weakest of you first. So the question tonight is simple: who will stand in front of whom?", "Hắn sẽ nhắm vào người yếu nhất trước. Vì vậy câu hỏi tối nay rất đơn giản: ai sẽ đứng ra che chở cho ai?"]
      ],
      mid: ["Watch the weakest of your team. He already is.", "Hãy để mắt tới người yếu nhất trong đội. Hắn đã làm thế rồi."],
      win: ["Gin drops his list into the snow. Under the names is a place and a time: the old clock tower, before sunrise. All of them will be there.", "Gin đánh rơi danh sách xuống tuyết. Dưới những cái tên là một địa điểm và giờ hẹn: tháp đồng hồ cũ, trước bình minh. Tất cả bọn chúng sẽ có mặt."],
      lose: ["The black car drives off slowly. He is sure that you will come after him. He is right.", "Chiếc xe đen chầm chậm lăn bánh. Hắn tin chắc bạn sẽ đuổi theo. Và hắn đúng."] },
    { five: 1, n: ["The Clock Tower", "Tháp đồng hồ"],
      blurb: ["Five against five, for the Book of Methods.", "Năm đấu năm, vì Cuốn sách Ngón nghề."],
      pages: [
        ["They have slipped out of every cell in the city. Now five of them wait at the top of the clock tower, with the Book open between them.", "Chúng đã trốn khỏi mọi phòng giam trong thành phố. Giờ đây năm tên chờ trên đỉnh tháp đồng hồ, cuốn sách mở ra ở giữa."],
        ["This time the Club sends five. They still agree on almost nothing. But for once, they climb the stairs together.", "Lần này câu lạc bộ cử đi năm người. Họ vẫn gần như chẳng đồng ý với nhau điều gì. Nhưng lần đầu tiên, họ cùng nhau bước lên cầu thang."],
        ["Below, a net of light is closing around the tower, street by street. When the bell rings, only one side will walk out.", "Phía dưới, một vòng vây ánh sáng đang khép quanh tòa tháp, từng con phố một. Khi chuông ngân, chỉ một phe được bước ra."]
      ],
      mid: ["They know every method in the Book. What they don't know is which of you will use it for someone else.", "Chúng thuộc lòng mọi ngón nghề trong sách. Điều chúng không biết là ai trong các bạn sẽ dùng nó vì người khác."],
      win: ["The bell rings, and it is morning. The last page of the Book turns out to be empty, except for one line: “A method only works for the one who lives it.” Nobody will ever need to steal it again.", "Chuông ngân, trời đã sáng. Trang cuối của cuốn sách hóa ra trống trơn, chỉ có một dòng: “Ngón nghề chỉ có tác dụng với người đã sống cùng nó.” Sẽ chẳng còn ai cần đánh cắp cuốn sách này nữa."],
      lose: ["The bell rings, and the tower is silent. But somewhere in the dark, someone is already counting: one method, two methods, five. Go back up.", "Chuông ngân, tòa tháp chìm trong im lặng. Nhưng đâu đó trong bóng tối, có người đang đếm: một ngón nghề, hai ngón nghề, rồi năm. Hãy trở lên lần nữa."] }
  ]
};
var SAY = {
  start: {
    rum: [["Rum checks his watch. He wants this over quickly.", "Rum liếc nhìn đồng hồ. Hắn muốn kết thúc thật nhanh."]],
    gin: [["Gin says nothing. He is already choosing who goes first.", "Gin không nói gì. Hắn đang chọn xem ai sẽ là người đầu tiên."]],
    vermouth: [["Which face is the real one? Vermouth smiles with all of them.", "Đâu mới là gương mặt thật? Vermouth mỉm cười bằng tất cả."]],
    gang: [["Three of them, and each one covers another.", "Có ba tên, và tên nào cũng che chở cho tên khác."]],
    five: [["Five against five. The stairs are behind you. There is no way but forward.", "Năm đấu năm. Cầu thang đã ở sau lưng. Chỉ còn một đường là tiến lên."]]
  },
  scene: {
    night: [["The moon comes out. Good light for a thief, and for a marksman.", "Trăng ló ra. Ánh sáng tốt cho kẻ trộm, và cho cả xạ thủ."], ["Under the moon every shadow looks like somebody.", "Dưới ánh trăng, cái bóng nào cũng giống một con người."]],
    locked: [["The door falls shut, and the key is on the inside.", "Cánh cửa sập lại, và chìa khóa nằm ở bên trong."], ["A locked room. Every answer is in here somewhere.", "Một phòng kín. Mọi câu trả lời đều ở đâu đó trong này."]],
    crowd: [["A crowd fills the street. A thousand witnesses, and a thousand pockets.", "Đám đông tràn ra phố. Cả nghìn nhân chứng, và cả nghìn chiếc túi."], ["Nobody dares to strike hard with so many people watching.", "Không ai dám ra tay mạnh khi có bao nhiêu người đang nhìn."]],
    storm: [["Thunder rolls in. Nobody can aim in rain like this.", "Sấm rền kéo tới. Không ai ngắm bắn nổi trong cơn mưa này."], ["Rain hides the footprints, and the people who made them.", "Mưa xóa dấu chân, và che cả người để lại chúng."]],
    masks: [["The masks go on. Now nobody knows what anybody is planning.", "Mặt nạ được đeo lên. Giờ chẳng ai biết ai đang tính toán gì."], ["Behind a mask, an alibi is worth nothing.", "Sau lớp mặt nạ, chứng cứ ngoại phạm chẳng còn giá trị."]],
    chase: [["Engines roar. Whoever slows down gets away with nothing.", "Động cơ gầm lên. Ai chậm lại thì chẳng thoát được gì."], ["The chase is on. Don't take your eyes off any of them.", "Cuộc rượt đuổi bắt đầu. Đừng rời mắt khỏi tên nào."]]
  },
  method: {
    conan: [["A tiny click from a wristwatch. Somebody suddenly feels very sleepy.", "Một tiếng tách khẽ từ chiếc đồng hồ. Có người bỗng thấy buồn ngủ vô cùng."]],
    heiji: [["Heiji turns his cap around. That is never a good sign for the other side.", "Heiji xoay ngược chiếc mũ. Với phe bên kia, đó chưa bao giờ là điềm lành."]],
    hakuba: [["Hakuba opens his pocket watch and reads out the time, to the hundredth of a second.", "Hakuba mở đồng hồ quả quýt và đọc giờ, chính xác đến phần trăm giây."]],
    kogoro: [["Kogoro sinks into a chair, chin on his chest. The Sleeping Kogoro has begun.", "Kogoro gục xuống ghế, cằm chạm ngực. Kogoro ngủ gật đã bắt đầu."]],
    ran: [["Somebody hurt Ran's friend. Somebody is about to regret it.", "Có kẻ đã làm đau bạn của Ran. Và kẻ đó sắp hối hận."]],
    haibara: [["Haibara holds out a small capsule. “Don't ask what is in it.”", "Haibara chìa ra một viên thuốc nhỏ. “Đừng hỏi trong đó có gì.”"]],
    kid: [["Ladies and gentlemen, please watch the smoke. Not the doves.", "Thưa quý vị, xin hãy nhìn làn khói. Đừng nhìn mấy con bồ câu."]],
    makoto: [["Makoto bows politely. It is the last polite thing he does.", "Makoto cúi chào lịch sự. Đó là điều lịch sự cuối cùng anh làm."]],
    akai: [["One breath, one finger, one bullet. Akai does not need a second one.", "Một hơi thở, một ngón tay, một viên đạn. Akai không cần tới viên thứ hai."]],
    sera: [["Sera waits with a grin. Go on, hit her. She is hoping you will.", "Sera nhe răng cười chờ đợi. Cứ đánh đi. Cô ấy đang mong thế đấy."]],
    amuro: [["Waiter, detective, or police? By the time they decide, it is too late.", "Bồi bàn, thám tử, hay cảnh sát? Khi chúng đoán ra thì đã quá muộn."]],
    sato: [["Sato speaks one sentence into the radio, and every siren in Beika answers.", "Sato nói một câu vào bộ đàm, và mọi hồi còi ở Beika đáp lại."]]
  },
  deduce: [["The pieces fall into place. {f}'s alibi was a lie from the start.", "Các mảnh ghép khớp vào nhau. Chứng cứ ngoại phạm của {f} là dối trá ngay từ đầu."], ["Everyone is silent while the truth is laid out, one piece at a time.", "Mọi người im lặng khi sự thật được bày ra, từng mảnh một."]],
  solved: [["{d} closes the notebook. That case is solved.", "{d} gập sổ tay lại. Vụ án ấy đã được phá."], ["A long case ends here, and {d} is stronger for it.", "Một vụ án dài khép lại ở đây, và {d} mạnh mẽ hơn nhờ nó."]],
  crime: [["{f} has done what they came to do. This will get harder.", "{f} đã làm xong việc cần làm. Mọi thứ sẽ khó khăn hơn."], ["Too late. {f}'s plan is complete.", "Quá muộn. Kế hoạch của {f} đã hoàn tất."]],
  out: [["{d} is down. The others close the gap without a word.", "{d} gục xuống. Những người còn lại lặng lẽ lấp vào chỗ trống."], ["{d} can go no further. Somebody has to finish this.", "{d} không thể đi tiếp. Phải có ai đó kết thúc chuyện này."]],
  caught: [["{f} looks for a way out, and finds only handcuffs.", "{f} tìm đường thoát, và chỉ thấy còng số tám."], ["One less. {f} will not be running tonight.", "Bớt đi một tên. Đêm nay {f} sẽ không chạy được nữa."]],
  drag: [["{f} has had enough of this place, and drags everyone along.", "{f} đã chán nơi này, và lôi tất cả đi theo."], ["The ground moves. {f} chooses where this will continue.", "Mặt đất chuyển động. {f} chọn nơi cuộc chiến sẽ tiếp tục."]],
  net: [["The net closes. There is less room to breathe.", "Vòng vây khép lại. Chỗ để thở ngày càng ít."], ["The lights come one street closer.", "Ánh đèn tiến gần thêm một con phố."]],
  foelow: [["{f} is breathing hard. One more push.", "{f} thở dốc. Thêm một chút nữa thôi."], ["For the first time, {f} looks worried.", "Lần đầu tiên, {f} lộ vẻ lo lắng."]],
  low: [["{d} is still standing, but only just.", "{d} vẫn đứng vững, nhưng chỉ vừa đủ."], ["Somebody should look after {d}.", "Ai đó nên để mắt tới {d}."]],
  win: [["And so the case is closed. There is always only one truth.", "Và thế là vụ án khép lại. Sự thật luôn chỉ có một."]],
  lose: [["Tonight the shadows win. But a detective always comes back.", "Đêm nay bóng tối đã thắng. Nhưng thám tử thì luôn quay lại."]]
};
g.BR_STORY = { STORY: STORY, SAY: SAY };
if (typeof module !== "undefined" && module.exports) module.exports = g.BR_STORY;
})(typeof window !== "undefined" ? window : globalThis);
