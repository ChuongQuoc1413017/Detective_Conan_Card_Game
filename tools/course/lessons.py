"""The eight lessons. Every rule here follows the official Rule Manual Ver.2.7 (page numbers in the comments); the advice in lesson 8
is this site's own. Every text is English first, then Vietnamese, with the same words as the rest of the site."""
from engine import *


class Table:
    """the table as on the Play page, laid out like the official one. You: the case with the evidence going down below it on the left;
    the Scene, then the partner and the FILE row; the deck with the Remove area below it on the right. The opponent: turned around.
    The bottom of the picture stays free for the subtitles."""
    ME, FOE, SAY, HAND = 357, 171, 264, 598                     # heights: your Scene, their Scene, the line between them, your hand
    PARTNER, CASE, DECK, REM = (226, 479), (92, 346), (1188, 346), (1188, 458)
    OPARTNER, OCASE, ODECK, OREM = (1054, 52), (1188, 188), (92, 180), (92, 64)
    EV, OEV, PILE = 72, 54, 58                                   # widths of evidence cards (yours, theirs) and of the piles

    def __init__(self, sc, me="D01001", mycase="D01016", opp="D07001", oppcase="D07024", labels=True, night=False, theirfile=4, sayx=640):
        self.sayx = sayx                                        # beside the middle when an arrow crosses it
        self.sc, k = sc, dict(at=0, anim="none")
        sc.bg = "night" if night else "felt"
        for y in (self.FOE, self.ME):
            sc.add(mat(916, 140, True), 640, y, **k)
        sc.add(mat(620, 90), 788, 479, **k); sc.add(mat(620, 84), 492, 52, **k)
        self.partner = sc.card(me, 62, *self.PARTNER, **k)
        self.case = sc.card(mycase, 122, *self.CASE, **k)
        self.opartner = sc.card(opp, 56, *self.OPARTNER, r=180, **k)
        self.ocase = sc.card(oppcase, 116, *self.OCASE, r=180, **k)
        for i in range(5):                                      # a deck is a stack
            sc.card("back", self.PILE, self.DECK[0], self.DECK[1] + 8 - i * 2, **k)
            sc.card("back", self.PILE, self.ODECK[0], self.ODECK[1] - 8 + i * 2, r=180, **k)
        for x, y in (self.REM, self.OREM):
            sc.add(place(58, 81), x, y, **k)
        for i in range(7):
            sc.add(place(66, 47), 700 - i * 62 - 34, 52, **k)
        for i in range(theirfile):
            sc.card("back", 47, 666 - i * 62, 52, r=270, **k)
        self.steps_file = 58
        if labels:
            for en, vi, x, y in (("Partner", "Cộng sự", 300, 479), ("Case", "Vụ án", 92, 292), ("Deck", "Bộ bài", 1188, 293), ("Removed", "Đã loại", 1188, 408),
                                 ("Partner", "Cộng sự", 985, 52), ("Case", "Vụ án", 1188, 134), ("FILE", "FILE", 766, 52), ("Deck", "Bộ bài", 92, 128), ("Removed", "Đã loại", 92, 14),
                                 ("Evidence", "Chứng cứ", 1188, 14)):
                sc.text(en, vi, x, y, 15, color="#cfd9ee", **k)

    def number(self, x, y, first, steps=(), color="#ffffff", size=22):
        """a counter that changes: steps = (beat, offset, value)"""
        seq = [(0, 0.0, first)] + list(steps)
        for i, (at, off, v) in enumerate(seq):
            e = self.sc.text(str(v), str(v), x, y, size, weight="bold", color=color, box=(9, 18, 30, 225), pad=(11, 3), r=16, at=at, off=off, anim="none" if i == 0 else "pop", z=5, dur=0.25)
            if i + 1 < len(seq):
                e.out(seq[i + 1][0], seq[i + 1][1], 0.12)

    def slot(self, i):
        """where FILE card number i lies"""
        return 622 + i * self.steps_file, 479

    def file(self, first, steps=(), slots=7):
        """the FILE row. steps: (beat, offset, new total); slots: how many places there are"""
        sc = self.sc; slots = max([slots, first] + [v for _, _, v in steps])
        self.steps_file = min(62, 420 / (slots - 1))
        for i in range(slots):
            sc.add(place(92, 66), *self.slot(i), at=0, anim="none")
        self.files = [sc.card("back", 66, *self.slot(i), at=0, anim="none", r=90) for i in range(first)]
        n = first
        for at, off, v in steps:
            for i in range(n, v):
                e = sc.card("back", 66, *self.DECK, at=at, off=max(0, off - 0.5), anim="none", z=4)
                x, y = self.slot(i); e.move(at, max(0, off - 0.5) + 0.03, 0.5, x=x, y=y, r=90); self.files.append(e)
            n = v
        sc.text("FILE", "FILE", 522, 462, 15, color="#cfd9ee", at=0, anim="none")
        self.number(522, 490, "%d / 7" % first, [(at, off, "%d / 7" % v) for at, off, v in steps], color=BLUE, size=20)

    def fly(self, name, a, b, at, off=0.0, w=62, dur=0.5, keep=False, r0=0, r1=0):
        e = self.sc.card(name, w, a[0], a[1], at=at, off=off, anim="none", r=r0, z=4)
        e.move(at, off + 0.03, dur, x=b[0], y=b[1], r=r1)
        if not keep:
            e.out(at, off + dur + 0.05, 0.12)
        return e

    def spot(self, i):
        return 92, 490 + i * 19

    def ospot(self, i):
        return 1188, 100 - i * 11

    def evidence(self, mine, theirs=0, my=(), need=7):
        """your evidence goes down under your case, theirs goes up above theirs. my: (beat, offset, how many more)"""
        sc = self.sc
        for i in range(max(need, mine)):
            sc.add(place(101, 72), *self.spot(i), at=0, anim="none")
        for i in range(max(6, theirs)):
            sc.add(place(75, 54), *self.ospot(i), at=0, anim="none")
        self.mine = [sc.card("back", self.EV, *self.spot(i), at=0, anim="none", r=90) for i in range(mine)]
        n, count = mine, []
        for at, off, k in my:
            for j in range(k):
                e = sc.card("back", self.EV, *self.DECK, at=at, off=off + j * 0.25, anim="none", z=4)
                x, y = self.spot(n); e.move(at, off + j * 0.25 + 0.03, 0.55, x=x, y=y, r=90); self.mine.append(e)
                n += 1; count.append((at, off + j * 0.25 + 0.5, "%d / %d" % (n, need)))
        sc.text("Evidence", "Chứng cứ", 58, 438, 15, color="#cfd9ee", at=0, anim="none")
        self.number(134, 438, "%d / %d" % (mine, need), count, color=BLUE, size=17)
        self.theirs = [sc.card("back", self.OEV, *self.ospot(i), at=0, anim="none", r=270) for i in range(theirs)]
        return n

    def me(self, name, x, **k):
        return self.sc.card(name, 90, x, self.ME, **k)

    def foe(self, name, x, sleeping=False, **k):
        return self.sc.card(name, 90, x, self.FOE, r=270 if sleeping else 180, **k)

    def hand(self, names, at=0, step=0.0, anim="none"):
        x0 = 640 - (len(names) - 1) * 47
        return [self.sc.card(n, 82, x0 + i * 94, self.HAND, at=at, off=i * step, anim=anim) for i, n in enumerate(names)]

    def gone(self, e, at, off):
        """one of the opponent's cards goes to their Remove area"""
        return e.move(at, off, 0.6, x=self.OREM[0], y=self.OREM[1], r=180, s=0.64)

    def say(self, en, vi, at, out=None, color=INK, box=GOLD):
        e = self.sc.pill(en, vi, self.sayx, self.SAY, 22, at=at, color=color, box=box)
        if out is not None:
            e.out(out)
        return e


def opening(n, en, vi, lines, cards):
    s = Scene("wall")
    for l in lines:
        s.say(*l)
    s.text("Lesson %d" % n, "Bài %d" % n, 84, 232, 30, "left", weight="bold", color=GOLD, at=0, anim="left", shadow=True)
    s.text(en, vi, 82, 330, 58, "left", weight="heavy", color="#ffffff", maxw=560, gap=1.12, at=0, off=0.15, anim="left", shadow=True)
    s.text("Detective Conan Card Game · an unofficial course", "Trò chơi bài Conan · khóa học không chính thức", 84, 470, 21, "left", color="#f0dfc6", at=0, off=0.4, anim="fade", shadow=True)
    k = len(cards)
    for j in sorted(range(k), key=lambda j: -abs(j - (k - 1) / 2)):
        i = j - (k - 1) / 2
        s.card(cards[j], 230 if k < 5 else 205, 935 + i * (80 if k < 5 else 62), 350 + abs(i) * 13, r=i * 9, at=0, off=0.2 + 0.1 * j, z=5 - abs(i))
    return s


def ending(points, nxt, line, pic="D01001"):
    s = Scene("wall")
    a = s.say(*line[0])
    s.heading("Remember", "Ghi nhớ", at=0)
    s.bullets([(0, en, vi) for en, vi in points], y=186, step=92, size=30, maxw=980)
    s.card(pic, 210, 1124, 330, at=0, off=0.3, r=5)
    b = s.say(*line[1])
    s.pill(nxt[0], nxt[1], 640, 600, 27, at=b)
    return s


# ------------------------------------------------------------------------------------------------ 1
def lesson1():
    S = [opening(1, "Meet\nDetective Conan", "Làm quen\nvới Conan", [
        ("Welcome! In this course you will learn the Detective Conan Card Game, from your very first card to your first solved case.",
         "Chào mừng bạn! Trong khóa học này, bạn sẽ học trò chơi bài Thám tử lừng danh Conan, từ lá bài đầu tiên đến lần phá án đầu tiên."),
        ("But every card tells a piece of a story. So let's begin with the manga.",
         "Nhưng mỗi lá bài đều kể một phần của câu chuyện. Vì vậy, hãy bắt đầu từ bộ truyện tranh.")],
        ["D02001", "D07001", "D01001", "D03001", "D04001"])]
    s = Scene("wall")
    s.heading("A mystery manga since 1994", "Truyện trinh thám từ năm 1994", at=0)
    a = s.say("Detective Conan is a mystery manga by Gosho Aoyama. It started in the magazine Weekly Shonen Sunday in nineteen ninety-four.",
              "Thám tử lừng danh Conan là bộ truyện trinh thám của Gosho Aoyama, bắt đầu trên tạp chí Weekly Shonen Sunday năm một nghìn chín trăm chín mươi tư.")
    b = s.say("The anime followed in ninety-six, and since ninety-seven there has been a new film almost every spring.",
              "Phim hoạt hình ra mắt năm chín mươi sáu, và từ năm chín mươi bảy, gần như mùa xuân nào cũng có một phim điện ảnh mới.")
    c = s.say("The series has passed one hundred volumes. In some countries you may know it as Case Closed.",
              "Bộ truyện đã vượt mốc một trăm tập. Ở một số nước, truyện có tên là Case Closed.")
    s.bullets([(a, "1994 · the manga begins, by Gosho Aoyama", "1994 · truyện ra mắt, tác giả Gosho Aoyama"), (b, "1996 · the TV anime", "1996 · phim hoạt hình truyền hình"),
               (b, "1997 · the first film", "1997 · phim điện ảnh đầu tiên"), (c, "100+ volumes", "Hơn 100 tập truyện")], y=210, step=84, maxw=600)
    s.card("D01001", 270, 990, 385, at=a, off=0.3, r=5)
    S.append(s)

    s = Scene("wall")
    s.heading("From Shinichi to Conan", "Từ Shinichi thành Conan", at=0)
    a = s.say("Shinichi Kudo is a brilliant high school detective. One day at an amusement park, he follows two men dressed in black.",
              "Shinichi Kudo là một thám tử học sinh trung học tài giỏi. Một ngày nọ ở công viên giải trí, cậu bám theo hai người đàn ông mặc đồ đen.")
    b = s.say("They catch him and make him swallow a new poison. It should have killed him. Instead, he shrinks into the body of a small child.",
              "Bọn chúng bắt được cậu và ép cậu uống một loại thuốc độc mới. Đáng lẽ cậu đã chết. Nhưng thay vào đó, cơ thể cậu teo nhỏ thành một đứa trẻ.")
    c = s.say("To stay safe he hides who he is, and gives himself a new name: Conan Edogawa.",
              "Để an toàn, cậu giấu thân phận và tự đặt cho mình một cái tên mới: Conan Edogawa.")
    e = s.card("D01004", 250, 360, 385, at=a)
    g = s.card("D07004", 230, 930, 385, at=a, off=1.5, r=5)
    s.text("Shinichi Kudo", "Shinichi Kudo", 360, 608, 26, at=a, anim="fade", shadow=True).out(b, 2.0)
    s.text("The Black Organization", "Tổ chức Áo Đen", 930, 598, 26, at=a, off=1.5, anim="fade", shadow=True)
    e.move(b, 2.4, 1.6, s=0.45, y=470).out(c, 0.5, 0.4)
    s.card("D01001", 250, 360, 385, at=c, off=0.6, anim="pop")
    s.text("Conan Edogawa", "Conan Edogawa", 360, 608, 26, at=c, off=0.8, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("A secret life", "Cuộc sống bí mật", at=0)
    a = s.say("He moves in with his friend Ran and her father Kogoro, a private detective who is not very good at his job.",
              "Cậu đến sống cùng cô bạn Ran và bố cô là Kogoro, một thám tử tư không giỏi nghề cho lắm.")
    b = s.say("Doctor Agasa builds him gadgets, like a watch that fires a sleeping dart and a bow tie that changes his voice.",
              "Tiến sĩ Agasa chế tạo cho cậu nhiều món đồ, như đồng hồ bắn kim gây ngủ và nơ đổi giọng nói.")
    c = s.say("At primary school he solves smaller mysteries with the Detective Boys. And all the while, he hunts the people who shrank him.",
              "Ở trường tiểu học, cậu phá những vụ án nhỏ cùng Đội thám tử nhí. Và suốt thời gian đó, cậu truy tìm những kẻ đã làm mình teo nhỏ.")
    for i, (n, at) in enumerate((("D01006", a), ("D01005", a), ("D01008", b), ("D01009", c), ("D01010", c), ("D01011", c))):
        s.card(n, 160, 160 + i * 192, 340, at=at, off=0.3 + 0.35 * (i % 3), r=(-3, 2, -2, 3, -2, 3)[i])
    for x, en, vi, at in ((256, "Ran and Kogoro", "Ran và Kogoro", a), (544, "Dr. Agasa", "Tiến sĩ Agasa", b), (928, "The Detective Boys", "Đội thám tử nhí", c)):
        s.text(en, vi, x, 505, 26, at=at, off=0.5, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("Six sides, six colours", "Sáu phe, sáu màu", at=0)
    a = s.say("In the card game, each side of the story has a colour. Conan and his friends are blue. Heiji Hattori, the great detective of Osaka, is green.",
              "Trong trò chơi bài, mỗi phe của câu chuyện có một màu. Conan và bạn bè là màu xanh dương. Heiji Hattori, thám tử lừng danh vùng Osaka, là màu xanh lá.")
    b = s.say("Kid the Phantom Thief is white. Shuichi Akai and the FBI are red. Toru Amuro and the police are yellow.",
              "Siêu đạo chích Kid là màu trắng. Shuichi Akai và FBI là màu đỏ. Toru Amuro và cảnh sát là màu vàng.")
    c = s.say("And black belongs to the mysterious Black Organization.", "Còn màu đen thuộc về Tổ chức Áo Đen bí ẩn.")
    for i, (n, en, vi, at, off) in enumerate((("D01001", "Blue", "Xanh dương", a, 3.2), ("D02001", "Green", "Xanh lá", a, 5.6), ("D03001", "White", "Trắng", b, 0.2), ("D04001", "Red", "Đỏ", b, 2.2), ("D05001", "Yellow", "Vàng", b, 4.6), ("D07001", "Black", "Đen", c, 0.2))):
        s.card(n, 172, 150 + i * 196, 350, at=at, off=off)
        s.text(en, vi, 150 + i * 196, 515, 26, weight="bold", at=at, off=off + 0.2, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("You are the detective", "Bạn là thám tử", at=0)
    a = s.say("The card game came out in Japan in May twenty twenty-four, made by Takara Tomy.",
              "Trò chơi bài ra mắt tại Nhật vào tháng năm, năm hai nghìn không trăm hai mươi tư, do Takara Tomy phát hành.")
    b = s.say("Two players race to collect evidence. The first to solve their own case wins.",
              "Hai người chơi chạy đua thu thập chứng cứ. Ai phá được vụ án của mình trước thì thắng.")
    c = s.say("In the next lesson we open the box and meet the cards.", "Ở bài tiếp theo, chúng ta sẽ mở hộp và làm quen với các lá bài.")
    s.card("D01016", 420, 640, 330, at=a, r=-2)
    for i in range(7):
        s.card("back", 78, 640 + (i - 3) * 98, 520, at=b, off=0.4 + i * 0.16, r=(i - 3) * 2)
    s.pill("Next: the cards and the table", "Tiếp theo: các lá bài và bàn chơi", 640, 640, 27, at=c)
    S.append(s)
    return S


# ------------------------------------------------------------------------------------------------ 2
def lesson2():
    S = [opening(2, "The cards\nand the table", "Các lá bài\nvà bàn chơi", [
        ("Lesson two. Let's meet the four kinds of card, learn to read them, and see where everything goes.",
         "Bài hai. Hãy cùng làm quen với bốn loại lá bài, học cách đọc chúng, và xem mọi thứ nằm ở đâu.")], ["D01016", "D01002", "D01015"])]
    # manual p.4-5
    s = Scene("wall")
    s.heading("Four kinds of card", "Bốn loại lá bài", at=0)
    a = s.say("You have one Partner: your sidekick for the whole game. And one Case: the mystery you must solve.",
              "Bạn có một lá Cộng sự: người đồng hành suốt ván đấu. Và một lá Vụ án: bí ẩn bạn phải giải.")
    b = s.say("Characters come to your side of the table to find evidence and to attack.", "Nhân vật vào phía bàn của bạn để tìm chứng cứ và tấn công.")
    c = s.say("Events are one-time effects. You use them, and then they are gone.", "Sự kiện là hiệu ứng dùng một lần. Bạn dùng xong là hết.")
    for n, w, x, y, at, off, en, vi in (("D01001", 210, 160, 350, a, 0.4, "Partner", "Cộng sự"), ("D01016", 290, 450, 350, a, 4.0, "Case", "Vụ án"), ("D01004", 210, 800, 350, b, 0.2, "Character", "Nhân vật"), ("D01015", 210, 1100, 350, c, 0.2, "Event", "Sự kiện")):
        s.card(n, w, x, y, at=at, off=off)
        s.text(en, vi, x, 545, 30, weight="bold", color=GOLD, at=at, off=off + 0.2, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("Reading a character", "Đọc một lá Nhân vật", at=0)
    X, Y, w = 780, 98, 390
    hh = w * 1000 / 716
    s.card("D01002", w, X + w / 2, Y + hh / 2, at=0)
    at = lambda fx, fy: (X + fx * w, Y + fy * hh)
    a = s.say("Top left is the level. It tells you how many cards you need in your FILE area before you can play this one.",
              "Góc trên bên trái là cấp. Nó cho biết bạn cần bao nhiêu lá trong Khu FILE mới đánh được lá này.")
    b = s.say("AP is Action Points: the strength in a fight. LP is Logic Points, in the keyhole: how much evidence this character finds.",
              "AP là điểm hành động: sức mạnh khi đối đầu. LP là điểm suy luận, nằm trong lỗ khóa: nhân vật này tìm được bao nhiêu chứng cứ.")
    c = s.say("The colour matters too. To play a card from your hand, it must share a colour with your Case.",
              "Màu sắc cũng quan trọng. Muốn đánh một lá từ tay, lá đó phải có cùng màu với Vụ án của bạn.")
    d = s.say("And the text box holds the card's special ability.", "Còn ô chữ là năng lực đặc biệt của lá bài.")
    for (fx, fy), (rw, rh), q, off, e in (((0.085, 0.066), (46, 46), a, 0.3, b), ((0.675, 0.933), (120, 42), b, 0.3, c), ((0.925, 0.933), (46, 50), b, 5.0, c), ((0.5, 0.852), (350, 40), d, 0.3, None)):
        r = s.ring(rw, rh, *at(fx, fy), at=q, off=off)
        if e is not None:
            r.out(e)
    s.bullets([(a, "Level 7: needs 7 FILE cards", "Cấp 7: cần 7 lá FILE"), (b, "AP 6000: strength", "AP 6000: sức mạnh"), (b, "LP 1: evidence it finds", "LP 1: chứng cứ tìm được"),
               (c, "Colour: must match your Case", "Màu: phải khớp với Vụ án"), (d, "Special ability", "Năng lực đặc biệt")], y=200, step=80)
    S.append(s)

    s = Scene("felt"); t = Table(s)
    a = s.say("This is the table. Your side is at the bottom. The opponent sits across from you, so their side is turned around.",
              "Đây là bàn chơi. Phía của bạn ở dưới. Đối thủ ngồi đối diện, nên phía của họ quay ngược lại.")
    b = s.say("The big area in the middle is the Scene. Up to five characters can stand here.",
              "Khu lớn ở giữa là Hiện trường. Tối đa năm nhân vật có thể đứng ở đây.")
    c = s.say("On the left are your Partner, your Case, and the evidence you collect.", "Bên trái là Cộng sự, Vụ án, và chứng cứ bạn thu thập được.")
    d = s.say("On the right are your FILE area, your deck, and the Remove area, for cards that have been used or knocked out.",
              "Bên phải là Khu FILE, bộ bài, và Khu loại bỏ, dành cho các lá đã dùng hoặc bị hạ gục.")
    t.file(3); t.number(*t.DECK, 32); t.evidence(2)
    for i, n in enumerate(("D01011", "D01009", "D01002")):
        t.me(n, 520 + i * 120, at=b, off=0.6 + i * 0.3)
    s.ring(916, 140, 640, t.ME, at=b, off=0.2).out(c)
    s.ring(180, 90, 268, 479, at=c, off=0.2).out(d); s.ring(140, 380, 92, 474, at=c, off=1.4).out(d)
    s.ring(620, 90, 788, 479, at=d, off=0.2); s.ring(96, 232, 1188, 396, at=d, off=1.6)
    t.hand(["D01005", "D01010", "D01007", "D01015"])
    S.append(s)

    # p.6
    s = Scene("wall")
    s.heading("Awake, asleep, stunned", "Thức, ngủ, choáng", at=0)
    a = s.say("The way a card points shows its state. Upright means active, ready to do something.", "Hướng của lá bài cho biết trạng thái. Thẳng đứng là đang hoạt động, sẵn sàng làm việc.")
    b = s.say("When a card acts, turn it sideways. Now it is asleep. It wakes up at the start of your next turn.",
              "Khi một lá hành động, hãy xoay ngang nó. Giờ nó đang ngủ. Nó sẽ thức dậy vào đầu lượt sau của bạn.")
    c = s.say("Upside down means stunned. A stunned card needs one extra turn: first it goes to sleep, and only then can it wake up.",
              "Lộn ngược là bị choáng. Lá bị choáng cần thêm một lượt: đầu tiên nó chuyển sang ngủ, sau đó mới thức dậy được.")
    for i, (at_, en, vi, r0) in enumerate(((a, "Active", "Hoạt động", 0), (b, "Asleep", "Đang ngủ", 90), (c, "Stunned", "Bị choáng", 180))):
        e = s.card("D01005", 200, 230 + i * 410, 350, at=at_)
        if r0:
            e.move(at_, 0.8, 0.6, r=r0)
        s.text(en, vi, 230 + i * 410, 540, 32, weight="bold", color=GOLD, at=at_, off=0.3, anim="fade", shadow=True)
    S.append(s)
    S.append(ending([("Level: how many FILE cards you need to play it", "Cấp: cần bao nhiêu lá FILE để đánh"), ("AP fights, LP finds evidence", "AP để đối đầu, LP để tìm chứng cứ"),
                     ("Upright is awake, sideways is asleep, upside down is stunned", "Thẳng là thức, ngang là ngủ, ngược là choáng")],
                    ("Next: how a turn works", "Tiếp theo: một lượt chơi diễn ra thế nào"),
                    [("So remember: level tells you when you can play a card, AP is for fighting, and LP is for finding evidence.", "Hãy nhớ: cấp cho biết khi nào đánh được, AP để đối đầu, và LP để tìm chứng cứ."),
                     ("Next, we set up a game and play our first turn.", "Tiếp theo, chúng ta sẽ chuẩn bị ván đấu và chơi lượt đầu tiên.")]))
    return S


# ------------------------------------------------------------------------------------------------ 3
def lesson3():
    S = [opening(3, "Your first turn", "Lượt chơi đầu tiên", [
        ("Lesson three. We will set up a game, and learn the engine that drives it: the FILE area.",
         "Bài ba. Chúng ta sẽ chuẩn bị ván đấu, và tìm hiểu động cơ của trò chơi: Khu FILE.")], ["back", "D01009", "back"])]
    # p.7, p.9
    s = Scene("wall")
    s.heading("Getting ready", "Chuẩn bị", at=0)
    a = s.say("Each player needs one Partner, one Case, and a deck of exactly forty cards.", "Mỗi người cần một lá Cộng sự, một lá Vụ án, và một bộ bài đúng bốn mươi lá.")
    b = s.say("Shuffle, and decide at random who goes first. Then both players draw five cards.", "Xáo bài, rồi chọn ngẫu nhiên người đi trước. Sau đó mỗi người rút năm lá.")
    c = s.say("If you don't like your hand, you may change it once: put back any cards you want, shuffle, and draw the same number.",
              "Nếu không thích bài trên tay, bạn được đổi một lần: trả lại bao nhiêu lá tùy ý, xáo bài, rồi rút lại đúng số đó.")
    s.card("D01001", 150, 170, 270, at=a); s.card("D01016", 210, 400, 270, at=a, off=0.9)
    for i in range(4):
        s.card("back", 150, 640 + i * 3, 270 - i * 3, at=a, off=1.9 + i * 0.08)
    s.text("40 cards", "40 lá", 644, 400, 26, weight="bold", at=a, off=2.2, anim="fade", shadow=True)
    for i, n in enumerate(("D01004", "D01009", "D01011", "D01012", "D01005")):
        e = s.card(n, 128, 320 + i * 160, 545, at=b, off=3.0 + i * 0.18)
        if i in (0, 3):
            e.move(c, 3.0, 0.5, x=640, y=270, s=0.8).out(c, 3.5, 0.15)
            s.card("D01010" if i else "D01007", 128, 320 + i * 160, 545, at=c, off=4.6 + i * 0.1)
    s.pill("Redraw once", "Đổi bài một lần", 1010, 270, at=c)
    S.append(s)

    # p.10
    s = Scene("felt"); t = Table(s)
    a = s.say("A turn has three parts. First comes the Auto phase, and it is always the same.", "Một lượt có ba phần. Đầu tiên là giai đoạn Tự động, lúc nào cũng giống nhau.")
    b = s.say("Wake up your Partner and all your characters. Then draw one card.", "Đánh thức Cộng sự và mọi nhân vật của bạn. Sau đó rút một lá.")
    c = s.say("Next, put the top two cards of your deck into the FILE area, face down. On the very first turn of the game, put only one.",
              "Tiếp theo, đặt úp hai lá trên cùng của bộ bài vào Khu FILE. Riêng lượt đầu tiên của ván, chỉ đặt một lá.")
    t.file(2, [(c, 1.2, 3), (c, 2.0, 4)])
    t.number(*t.DECK, 30, [(b, 3.4, 29), (c, 1.0, 28), (c, 1.8, 27)])
    t.hand(["D01005", "D01010", "D01002"])
    t.partner.base.update(r=90); t.partner.move(b, 0.4, 0.5, r=0)
    x = t.me("D01009", 560, at=0, anim="none", r=90); x.move(b, 0.8, 0.5, r=0)
    y = t.me("D01011", 690, at=0, anim="none", r=90); y.move(b, 1.1, 0.5, r=0)
    t.fly("back", t.DECK, (828, t.HAND), b, 2.9, 82, keep=True).out(b, 3.6, 0.1)
    s.card("D01007", 82, 828, t.HAND, at=b, off=3.5, anim="fade")
    t.say("Auto phase", "Giai đoạn Tự động", a, b); t.say("Wake up · draw 1", "Đánh thức · rút 1 lá", b, c); t.say("2 cards into FILE", "2 lá vào Khu FILE", c)
    S.append(s)

    # p.11
    s = Scene("felt"); t = Table(s); t.file(4); t.number(*t.DECK, 27)
    H1 = t.hand(["D01005", "D01009", "D01002", "D01007"])
    a = s.say("Then comes the Main phase, where you decide what to do. Once per turn, you may play a card from your hand.",
              "Rồi đến giai đoạn Chính, nơi bạn quyết định làm gì. Mỗi lượt một lần, bạn được đánh một lá từ tay.")
    b = s.say("Here is the key rule. Count your FILE cards. With four, you can play a card of level four or lower.",
              "Đây là luật quan trọng nhất. Hãy đếm số lá FILE. Có bốn lá thì đánh được lá cấp bốn trở xuống.")
    c = s.say("So Ayumi, level four, can come to the Scene right now. The big level seven Conan has to wait.",
              "Vậy Ayumi, cấp bốn, có thể vào Hiện trường ngay bây giờ. Còn Conan cấp bảy thì phải chờ.")
    d = s.say("The FILE area grows every turn, so your cards grow stronger as the game goes on.",
              "Khu FILE lớn lên mỗi lượt, nên các lá bạn đánh được sẽ ngày càng mạnh hơn.")
    s.ring(620, 90, 788, 479, at=b).out(d)
    s.ring(82, 114, 593, t.HAND, GREEN, at=b, off=2.2).out(c, 0.5)
    H1[1].move(c, 0.8, 0.7, x=640, y=t.ME, s=1.1)
    s.pill("Level 7: not yet", "Cấp 7: chưa được", 687, 548, 18, "#ffffff", "#8a2f22", at=c, off=3.2).out(d)
    t.say("Main phase", "Giai đoạn Chính", a, b); t.say("4 FILE cards = level 4 or lower", "4 lá FILE = cấp 4 trở xuống", b, d); t.say("FILE grows by 2 each turn", "FILE tăng 2 lá mỗi lượt", d)
    S.append(s)

    # p.12
    s = Scene("felt"); t = Table(s); t.file(6)
    a = s.say("There is a second way to play a card, called Next Hint. Take the top FILE card into your hand. Then you may play one card.",
              "Còn một cách nữa để đánh bài, gọi là Gợi ý kế tiếp. Lấy lá FILE trên cùng lên tay. Sau đó bạn được đánh một lá.")
    b = s.say("But your FILE area is now one card smaller, so think before you use it. And after a Next Hint, you can no longer play from your hand the normal way this turn.",
              "Nhưng Khu FILE của bạn giờ ít đi một lá, nên hãy suy nghĩ trước khi dùng. Và sau Gợi ý kế tiếp, trong lượt này bạn không thể đánh bài từ tay theo cách thường nữa.")
    c = s.say("When you are finished, the End phase ends your turn, and your opponent goes.", "Khi xong việc, giai đoạn Kết thúc khép lại lượt của bạn, và đến lượt đối thủ.")
    t.hand(["D01005", "D01010"])
    t.files[5].move(a, 2.6, 0.6, x=734, y=t.HAND, r=0, s=1.24).out(a, 3.4, 0.1)
    s.card("D01012", 82, 734, t.HAND, at=a, off=3.3, anim="fade").move(a, 6.6, 0.7, x=640, y=t.ME, s=1.1)
    s.pill("5 / 7", "5 / 7", 522, 490, 20, BLUE, (9, 18, 30, 255), at=a, off=3.1, z=6)
    t.say("Next Hint: FILE 6 − 1 = 5", "Gợi ý kế tiếp: FILE 6 − 1 = 5", a, c); t.say("End phase", "Giai đoạn Kết thúc", c)
    S.append(s)
    S.append(ending([("Auto: wake up, draw 1, put 2 in FILE", "Tự động: đánh thức, rút 1, đặt 2 lá vào FILE"), ("Main: play one card from hand, and take your moves", "Chính: đánh một lá từ tay, và ra chiêu"),
                     ("A card's level can't be higher than your FILE count", "Cấp của lá bài không được cao hơn số lá FILE")],
                    ("Next: finding evidence", "Tiếp theo: tìm chứng cứ"),
                    [("Wake up, draw one, two cards into FILE. Then play a card whose level is no higher than your FILE count.", "Đánh thức, rút một, hai lá vào FILE. Rồi đánh một lá có cấp không cao hơn số lá FILE."),
                     ("Now you know how to play cards. Next, we use them to find evidence.", "Giờ bạn đã biết cách đánh bài. Tiếp theo, ta dùng chúng để tìm chứng cứ.")]))
    return S


# ------------------------------------------------------------------------------------------------ 4
def lesson4():
    S = [opening(4, "Finding evidence", "Tìm chứng cứ", [("Lesson four. Evidence is how you win, and the simplest way to get it is to deduce.",
         "Bài bốn. Chứng cứ giúp bạn chiến thắng, và cách đơn giản nhất để có nó là suy luận.")], ["D01002", "D01001", "D01004"])]
    # p.15
    s = Scene("felt"); t = Table(s); t.file(6); t.evidence(1, 2, my=[(1, 4.2, 1), (2, 2.4, 2), (3, 1.5, 1)])
    k = t.me("D01009", 540, at=0, anim="none"); sh = t.me("D01004", 740, at=0, anim="none")
    a = s.say("Evidence cards sit face down in your evidence area. Your Case tells you how many you need: usually seven if you go first, and six if you go second.",
              "Lá chứng cứ nằm úp trong Khu chứng cứ. Vụ án cho biết bạn cần bao nhiêu: thường là bảy nếu đi trước, và sáu nếu đi sau.")
    b = s.say("To deduce, turn an active character sideways, and gain evidence equal to its LP. Ayumi has one LP, so take the top card of your deck as evidence.",
              "Để suy luận, hãy xoay ngang một nhân vật đang hoạt động, và nhận số chứng cứ bằng LP của nhân vật đó. Ayumi có một LP, nên lấy lá trên cùng của bộ bài làm chứng cứ.")
    c = s.say("Shinichi has two LP. One deduction, two pieces of evidence!", "Shinichi có hai LP. Một lần suy luận, hai chứng cứ!")
    d = s.say("Your Partner can deduce as well, every turn, and even on your very first turn.", "Cộng sự của bạn cũng suy luận được, mỗi lượt, kể cả ngay lượt đầu tiên.")
    s.ring(122, 87, *t.CASE, at=a, off=2.6).out(b)
    k.move(b, 2.4, 0.5, r=90); sh.move(c, 0.8, 0.5, r=90)
    t.partner.move(d, 1.0, 0.5, r=90)
    t.say("Goal: 7 going first · 6 going second", "Mục tiêu: 7 nếu đi trước · 6 nếu đi sau", a, b); t.say("Deduce: LP 1 = 1 evidence", "Suy luận: LP 1 = 1 chứng cứ", b, c)
    t.say("LP 2 = 2 evidence", "LP 2 = 2 chứng cứ", c, d); t.say("Your Partner deduces too", "Cộng sự cũng suy luận", d)
    S.append(s)

    s = Scene("felt"); t = Table(s); t.file(7); t.evidence(5, 2, my=[(1, 3.6, 1)])
    a = s.say("There is one catch. A character that has just arrived cannot deduce or attack in the same turn. It has to wait for your next turn.",
              "Có một điều cần nhớ. Nhân vật vừa vào sân không thể suy luận hay tấn công ngay trong lượt đó. Nó phải chờ đến lượt sau của bạn.")
    b = s.say("Unless it has Swift, like this Conan. A Swift character can act at once.", "Trừ khi nó có Nhanh nhẹn, như lá Conan này. Nhân vật Nhanh nhẹn có thể hành động ngay.")
    x = t.me("D01012", 640, at=a, off=0.6).out(b)
    s.pill("Just arrived: wait", "Vừa vào: phải chờ", 640, 432, 18, "#ffffff", "#8a2f22", at=a, off=2.0).out(b)
    y = t.me("D01002", 640, at=b, off=0.4); y.move(b, 3.2, 0.5, r=90)
    s.pill("Swift", "Nhanh nhẹn", 640, 432, 18, at=b, off=1.0)
    S.append(s)

    s = Scene("felt"); t = Table(s); t.file(6); t.evidence(3, 2)
    c0 = t.me("D01002", 640, at=0, anim="none"); m = t.foe("D07016", 640, at=0, anim="none")
    a = s.say("Your opponent has a way to stop you: Misdirect. Kir has Misdirect one.", "Đối thủ có cách để cản bạn: Đánh lạc hướng. Kir có Đánh lạc hướng một.")
    b = s.say("When you deduce, they can put Kir to sleep, and your character counts one LP less. Conan has one LP, so this time he finds nothing.",
              "Khi bạn suy luận, họ có thể cho Kir ngủ, và nhân vật của bạn bị trừ một LP. Conan có một LP, nên lần này cậu không tìm được gì.")
    s.ring(90, 126, 640, t.FOE, RED, at=a, off=1.6).out(b)
    c0.move(b, 0.4, 0.5, r=90); m.move(b, 1.8, 0.5, r=270)
    t.say("Misdirect 1", "Đánh lạc hướng 1", a, b); t.say("LP 1 − 1 = 0 evidence", "LP 1 − 1 = 0 chứng cứ", b)
    S.append(s)
    S.append(ending([("Deduce: sleep a card, gain evidence equal to its LP", "Suy luận: cho một lá ngủ, nhận chứng cứ bằng LP"), ("New characters wait a turn, unless they have Swift", "Nhân vật mới phải chờ một lượt, trừ khi có Nhanh nhẹn"),
                     ("A character that deduced is asleep, and that is dangerous", "Nhân vật vừa suy luận đang ngủ, và điều đó nguy hiểm")],
                    ("Next: attacking", "Tiếp theo: tấn công"),
                    [("Deducing cannot be blocked by a guard. But after it, your character is asleep. And a sleeping character can be attacked.", "Suy luận không thể bị đỡ. Nhưng sau đó, nhân vật của bạn đang ngủ. Và nhân vật đang ngủ có thể bị tấn công."),
                     ("That is what we learn next.", "Đó là điều chúng ta sẽ học tiếp theo.")]))
    return S


# ------------------------------------------------------------------------------------------------ 5
def lesson5():
    S = [opening(5, "Attack\nand defend", "Tấn công\nvà phòng thủ", [("Lesson five. Deducing finds evidence quietly. An Action goes out and fights for it.",
         "Bài năm. Suy luận là lặng lẽ tìm chứng cứ. Còn Hành động là lao ra để giành lấy nó.")], ["D01006", "D07012"])]
    # p.16-17
    s = Scene("felt"); t = Table(s, sayx=330); t.file(6); t.evidence(3, 4)
    r = t.me("D01006", 560, at=0, anim="none"); t.me("D01009", 700, at=0, anim="none")
    v = t.foe("D07012", 560, True, at=0, anim="none"); ki = t.foe("D07016", 740, at=0, anim="none")
    a = s.say("To take an Action, put one of your active characters to sleep and choose a target. There are two kinds: a character, or the opponent's Case.",
              "Để Hành động, hãy cho một nhân vật đang hoạt động ngủ và chọn mục tiêu. Có hai loại: một nhân vật, hoặc Vụ án của đối thủ.")
    b = s.say("Let's attack a character first. You can only choose one that is asleep or stunned. Vodka attacked last turn, so he is asleep.",
              "Hãy tấn công nhân vật trước. Bạn chỉ được chọn nhân vật đang ngủ hoặc bị choáng. Vodka đã tấn công ở lượt trước, nên đang ngủ.")
    c = s.say("Now they meet in a Contact, and you compare AP. Ran has six thousand. Vodka has five thousand. Ran wins, and Vodka is removed.",
              "Giờ hai bên Tiếp xúc, và ta so sánh AP. Ran có sáu nghìn. Vodka có năm nghìn. Ran thắng, và Vodka bị loại bỏ.")
    s.ring(126, 90, 560, t.FOE, RED, at=b, off=2.0).out(c, 2)
    s.arrow(560, 304, 560, 226, at=b, off=4.0, bend=0).out(c, 5.5)
    r.move(b, 4.0, 0.5, r=90)
    t.gone(v, c, 6.6)
    t.say("Action: a character, or the Case", "Hành động: vào nhân vật, hoặc Vụ án", a, b); t.say("Only asleep or stunned targets", "Chỉ nhắm nhân vật ngủ hoặc choáng", b, c); t.say("AP 6000  vs  AP 5000", "AP 6000  đấu  AP 5000", c)
    S.append(s)

    s = Scene("wall")
    s.heading("The attacker's advantage", "Lợi thế của bên tấn công", at=0)
    a = s.say("Two things to remember. If the AP is equal, the attacker still wins.", "Hai điều cần nhớ. Nếu AP bằng nhau, bên tấn công vẫn thắng.")
    b = s.say("And if the attacker is weaker, nothing happens. An attacker is never removed for losing a Contact. So attacking is quite safe.",
              "Và nếu bên tấn công yếu hơn, không có gì xảy ra. Bên tấn công không bao giờ bị loại vì thua Tiếp xúc. Vì vậy tấn công khá an toàn.")
    for i, (at, x, y, en, vi, col) in enumerate(((0, "6000", "5000", "Defender removed", "Bên thủ bị loại", GREEN), (a, "6000", "6000", "Tie: defender removed", "Bằng nhau: bên thủ bị loại", GREEN), (b, "5000", "7000", "Nothing happens", "Không có gì xảy ra", GOLD))):
        yy = 240 + i * 130
        s.add(panel(1060, 104, (20, 10, 4, 170)), 640, yy, at=at, anim="fade")
        s.text("Attacker  " + x, "Tấn công  " + x, 150, yy, 32, "left", weight="bold", at=at, anim="left")
        s.text("Defender  " + y, "Phòng thủ  " + y, 480, yy, 32, "left", weight="bold", at=at, off=0.1, anim="left")
        s.text(en, vi, 810, yy, 27, "left", weight="bold", color=col, at=at, off=0.3, anim="left")
    S.append(s)

    s = Scene("felt"); t = Table(s, sayx=330); t.file(6); t.evidence(3, 4)
    r = t.me("D01002", 560, at=0, anim="none")
    v = t.foe("D07012", 560, True, at=0, anim="none"); ki = t.foe("D07010", 740, at=0, anim="none")
    a = s.say("But your opponent can guard. Any one of their active characters may step in, even one that has just arrived.",
              "Nhưng đối thủ có thể đỡ đòn. Bất kỳ một nhân vật đang hoạt động nào của họ cũng có thể bước ra, kể cả nhân vật vừa vào sân.")
    b = s.say("The guard goes to sleep and takes the place of the target. Now the Contact is with Rum, who also has six thousand AP. A tie, so Rum is removed!",
              "Nhân vật đỡ đòn chuyển sang ngủ và thay chỗ mục tiêu. Giờ Tiếp xúc diễn ra với Rum, cũng có sáu nghìn AP. Bằng nhau, nên Rum bị loại!")
    s.arrow(560, 304, 560, 226, at=a, off=0.3, bend=0).out(b, 0.3)
    r.move(a, 0.3, 0.5, r=90)
    s.ring(90, 126, 740, t.FOE, BLUE, at=a, off=2.6).out(b, 0.4)
    ki.move(b, 0.4, 0.5, r=270)
    s.arrow(600, 308, 718, 228, at=b, off=1.8, bend=0).out(b, 6.4)
    t.gone(ki, b, 8.4)
    t.say("Guard: an active character steps in", "Đỡ đòn: một nhân vật đang thức bước ra", a, b); t.say("AP 6000  =  AP 6000: attacker wins", "AP 6000  =  AP 6000: bên tấn công thắng", b)
    S.append(s)

    # p.19
    s = Scene("felt"); t = Table(s); t.file(7); t.evidence(3, 4, my=[(1, 3.6, 1)])
    r = t.me("D01002", 640, at=0, anim="none")
    a = s.say("The second target is the opponent's Case. If nobody guards, remove their newest piece of evidence, and gain one yourself.",
              "Mục tiêu thứ hai là Vụ án của đối thủ. Nếu không ai đỡ đòn, hãy loại bỏ chứng cứ mới nhất của họ, và bạn nhận một chứng cứ.")
    b = s.say("They lose one, you gain one. That is a swing of two in the race, whatever your character's LP is. You can only attack a Case that has evidence, and if someone guards, it becomes a Contact.",
              "Họ mất một, bạn được một. Đó là chênh lệch hai trong cuộc đua, dù LP của nhân vật là bao nhiêu. Bạn chỉ tấn công được Vụ án có chứng cứ, và nếu có người đỡ đòn, sẽ thành Tiếp xúc.")
    s.arrow(712, 336, 1112, 200, at=a, off=1.0, bend=0.1).out(b, 1)
    r.move(a, 1.0, 0.5, r=90)
    t.theirs[-1].move(b, 0.5, 0.6, x=t.OREM[0], y=t.OREM[1], r=180, s=1.07)
    t.say("Action on the Case", "Hành động vào Vụ án", a, b); t.say("Them −1, you +1", "Họ −1, bạn +1", b)
    S.append(s)
    S.append(ending([("Attack characters that are asleep, or the Case", "Tấn công nhân vật đang ngủ, hoặc Vụ án"), ("Higher AP wins, and the attacker wins ties", "AP cao hơn thắng, bằng nhau thì bên tấn công thắng"),
                     ("Keep someone awake to guard", "Hãy để lại một nhân vật thức để đỡ đòn")],
                    ("Next: surprises from your hand", "Tiếp theo: những bất ngờ từ trên tay"),
                    [("Attack what is asleep, compare AP, and keep someone awake to guard your own side.", "Tấn công kẻ đang ngủ, so sánh AP, và để lại một nhân vật thức để bảo vệ phía mình."),
                     ("But the numbers on the table are not the whole story. Next: tricks from your hand.", "Nhưng những con số trên bàn chưa phải là tất cả. Tiếp theo: các mánh từ trên tay.")]))
    return S


# ------------------------------------------------------------------------------------------------ 6
def lesson6():
    S = [opening(6, "Tricks\nand keywords", "Mánh\nvà từ khóa", [("Lesson six. A fight is not over until the hidden cards have spoken.",
         "Bài sáu. Trận đấu chưa kết thúc khi những lá bài giấu kín chưa lên tiếng.")], ["D01007", "D03001", "D07002"])]
    # p.17-18
    s = Scene("felt"); t = Table(s, sayx=390); t.file(7); t.evidence(4, 4)
    H1 = t.hand(["D01007", "D01010", "D01005"])
    c0 = t.me("D01002", 640, at=0, anim="none", r=90); g = t.foe("D07004", 640, True, at=0, anim="none")
    s.arrow(640, 304, 640, 226, at=0, bend=0)
    a = s.say("Conan, with six thousand AP, attacks Gin, who has seven thousand. It looks like Conan will fail. But each player may do one more thing.",
              "Conan có sáu nghìn AP, tấn công Gin có bảy nghìn. Có vẻ Conan sẽ thất bại. Nhưng mỗi người chơi còn được làm thêm một việc.")
    b = s.say("This is a Cut-in. Remove a card with Cut-in from your hand, and here, add two thousand AP. Conan now has eight thousand!",
              "Đây là Cut-in. Loại một lá có Cut-in trên tay, và ở đây là cộng thêm hai nghìn AP. Conan giờ có tám nghìn!")
    c = s.say("The player with the lower AP goes first. Then the other player may answer with a Cut-in of their own.",
              "Người có AP thấp hơn được làm trước. Sau đó, người kia có thể đáp lại bằng Cut-in của mình.")
    d = s.say("If nobody answers, Gin is removed. Cut-ins work with cards of any colour, so even a weak character can be a strong surprise.",
              "Nếu không ai đáp lại, Gin bị loại. Cut-in dùng được với lá màu bất kỳ, nên ngay cả nhân vật yếu cũng có thể là bất ngờ lớn.")
    H1[0].move(b, 1.4, 0.6, x=850, y=t.ME, s=1.1).move(c, 0.2, 0.5, x=t.REM[0], y=t.REM[1], s=0.7)
    s.pill("+2000", "+2000", 850, 430, 22, at=b, off=2.2).out(c, 0.2)
    t.gone(g, d, 1.2)
    t.say("AP 6000  vs  AP 7000", "AP 6000  đấu  AP 7000", a, b); t.say("6000 + 2000 = 8000", "6000 + 2000 = 8000", b, c); t.say("Lower AP acts first", "AP thấp hơn làm trước", c, d); t.say("Conan wins the Contact", "Conan thắng Tiếp xúc", d)
    S.append(s)

    s = Scene("wall")
    s.heading("Disguise", "Cải trang", at=0)
    a = s.say("The other choice is Disguise, a favourite of Kid the Phantom Thief. Swap your fighting character for one with Disguise from your hand.",
              "Lựa chọn còn lại là Cải trang, sở trường của Siêu đạo chích Kid. Hãy đổi nhân vật đang đấu lấy một nhân vật có Cải trang trên tay.")
    b = s.say("The new one takes over the fight, and the old one goes to the bottom of your deck. In each Contact, you can use one Cut-in or one Disguise, not both.",
              "Nhân vật mới tiếp quản trận đấu, còn nhân vật cũ xuống đáy bộ bài. Trong mỗi lần Tiếp xúc, bạn dùng một Cut-in hoặc một Cải trang, không được cả hai.")
    s.bullets([(a, "Swap the fighting character for one from your hand", "Đổi nhân vật đang đấu lấy một nhân vật trên tay"), (b, "The old one goes to the bottom of the deck", "Nhân vật cũ xuống đáy bộ bài"),
               (b, "One Cut-in or one Disguise per Contact", "Mỗi lần Tiếp xúc: một Cut-in hoặc một Cải trang")], y=230, step=110, maxw=640)
    s.card("D03001", 300, 960, 385, at=a, r=4)
    S.append(s)

    # p.19
    s = Scene("felt"); t = Table(s); t.file(6); t.evidence(4, 3)
    o = t.foe("D07006", 640, at=0, anim="none")
    a = s.say("Evidence can surprise you too. The opponent attacks your Case, and your newest evidence is turned over.",
              "Chứng cứ cũng có thể gây bất ngờ. Đối thủ tấn công Vụ án của bạn, và chứng cứ mới nhất của bạn bị lật lên.")
    b = s.say("If it has a Flash of insight, you may use that effect for free. This one says: draw a card. So attacking a Case always carries a little risk.",
              "Nếu lá đó có Tia linh cảm, bạn được dùng hiệu ứng ấy miễn phí. Lá này ghi: rút một lá. Vì vậy tấn công Vụ án luôn có chút rủi ro.")
    o.move(a, 1.4, 0.5, r=270)
    s.arrow(588, 214, 166, 330, at=a, off=1.4, bend=-0.12).out(b)
    t.mine[3].out(a, 5.0, 0.1)
    f = s.card("D01003", 200, *t.spot(3), at=a, off=5.0, anim="none", s=0.36, r=90, z=9); f.move(a, 5.05, 0.7, x=640, y=352, s=1.3, r=0)
    f.move(b, 7.2, 0.6, x=t.REM[0], y=t.REM[1], s=0.29)
    t.fly("back", t.DECK, (640, t.HAND), b, 5.6, 82, keep=True)
    t.say("They attack your Case", "Họ tấn công Vụ án của bạn", a).out(a, 5.0)
    s.pill("Flash of insight: draw 1 card", "Tia linh cảm: rút 1 lá", 640, 122, 26, at=b, off=0.3).out(b, 7.0)
    S.append(s)

    s = Scene("wall")
    s.heading("Keywords on cards", "Từ khóa trên lá bài", at=0)
    a = s.say("Four short words appear again and again. Swift: deduce or attack on the turn it arrives.", "Có bốn từ ngắn xuất hiện thường xuyên. Nhanh nhẹn: suy luận hoặc tấn công ngay trong lượt vào sân.")
    b = s.say("Assault: attack on the turn it arrives, but not deduce.", "Đột kích: tấn công ngay trong lượt vào sân, nhưng không suy luận được.")
    c = s.say("Bullet: its attacks cannot be guarded.", "Đạn: đòn tấn công của nó không thể bị đỡ.")
    d = s.say("And Misdirect, which you already know: sleep it to lower the LP of someone who deduces.", "Và Đánh lạc hướng mà bạn đã biết: cho nó ngủ để giảm LP của người đang suy luận.")
    for i, (n, at, en, vi, e2, v2) in enumerate((("D01002", a, "Swift", "Nhanh nhẹn", "Deduce or attack\nright away", "Suy luận hoặc\ntấn công ngay"), ("D01005", b, "Assault", "Đột kích", "Attack\nright away", "Tấn công\nngay"),
                                                 ("D04004", c, "Bullet", "Đạn", "Cannot\nbe guarded", "Không thể\nbị đỡ"), ("D07016", d, "Misdirect", "Đánh lạc hướng", "Lowers LP of\na deduction", "Giảm LP khi\nsuy luận"))):
        x = 185 + i * 303
        s.card(n, 190, x, 310, at=at, off=0.2)
        s.text(en, vi, x, 480, 30, weight="bold", color=GOLD, at=at, off=0.4, anim="fade", shadow=True)
        s.text(e2, v2, x, 555, 23, align="center", at=at, off=0.5, anim="fade", shadow=True)
    S.append(s)
    S.append(ending([("Cut-in: remove a hand card for more AP", "Cut-in: loại một lá trên tay để thêm AP"), ("Disguise: swap in the middle of a Contact", "Cải trang: đổi người giữa lúc Tiếp xúc"),
                     ("Flash of insight: evidence that strikes back", "Tia linh cảm: chứng cứ biết phản công")],
                    ("Next: solving the case", "Tiếp theo: phá án"),
                    [("Cut-in, Disguise, and Flash of insight: these keep every fight exciting.", "Cut-in, Cải trang và Tia linh cảm: chúng khiến mọi trận đấu đều kịch tính."),
                     ("Now you have everything you need to win. Let's solve the case.", "Giờ bạn đã có mọi thứ để chiến thắng. Hãy cùng phá án.")]))
    return S


# ------------------------------------------------------------------------------------------------ 7
def lesson7():
    S = [opening(7, "Solving the case", "Phá án", [("Lesson seven. Collecting evidence is not enough. You must also be ready to say: Case Solved!",
         "Bài bảy. Thu thập chứng cứ thôi là chưa đủ. Bạn còn phải sẵn sàng để hô: Phá án!")], ["D01016", "D01001"])]
    # p.13, p.5
    s = Scene("felt"); t = Table(s); t.evidence(5, 3); t.file(7, slots=8)
    a = s.say("Your Case has two phases. It starts in the case phase, and you cannot win yet. You need the solution phase.",
              "Vụ án có hai giai đoạn. Nó bắt đầu ở giai đoạn vụ án, và bạn chưa thể thắng. Bạn cần giai đoạn giải đáp.")
    b = s.say("To get there, use Assist. Your Partner goes to sleep and moves into the FILE area, where it counts as one more card.",
              "Để đến đó, hãy dùng Hỗ trợ. Cộng sự của bạn chuyển sang ngủ và vào Khu FILE, ở đó nó được tính là thêm một lá.")
    c = s.say("If you now have seven or more FILE cards, counting the Partner, your Case flips to the solution phase. And it never flips back.",
              "Nếu bây giờ bạn có từ bảy lá FILE trở lên, tính cả Cộng sự, Vụ án lật sang giai đoạn giải đáp. Và nó không bao giờ lật lại.")
    s.ring(122, 87, *t.CASE, at=a, off=0.4).out(b)
    s.pill("Case phase", "Giai đoạn vụ án", 92, 406, 14, "#ffffff", "#3b4a5c", at=0, anim="none").out(c, 3.6)
    t.partner.move(b, 1.4, 0.4, r=90).move(b, 2.2, 0.8, x=t.slot(7)[0], y=479)
    s.pill("7 + 1 = 8", "7 + 1 = 8", 788, 556, 24, at=b, off=3.4)
    s.pill("Solution phase", "Giai đoạn giải đáp", 92, 406, 14, at=c, off=3.8)
    s.ring(122, 87, *t.CASE, at=c, off=3.8)
    s.add(panel(W, H, (1, 3, 12, 135), 0), 640, 360, at=c, off=3.8, anim="fade", dur=1.2, z=-5)      # the lights go down, as in the game
    t.say("Two phases", "Hai giai đoạn", a, b); t.say("Assist: Partner into FILE", "Hỗ trợ: Cộng sự vào Khu FILE", b, c); t.say("7 or more FILE cards: solution phase", "Từ 7 lá FILE: giai đoạn giải đáp", c)
    S.append(s)

    s = Scene("felt"); t = Table(s, night=True); t.evidence(7, 4); t.file(9, slots=10)
    a = s.say("In your next Auto phase, the Partner comes back and wakes up. Now check three things.",
              "Ở giai đoạn Tự động kế tiếp, Cộng sự quay về và thức dậy. Giờ hãy kiểm tra ba điều.")
    b = s.say("One: your Case is in the solution phase. Two: you have as much evidence as your Case asks for. Three: your Partner is awake.",
              "Một: Vụ án đang ở giai đoạn giải đáp. Hai: bạn có đủ số chứng cứ mà Vụ án yêu cầu. Ba: Cộng sự đang thức.")
    c = s.say("Put your Partner to sleep, and declare Case Solved. You win the game!", "Cho Cộng sự ngủ, và tuyên bố Phá án. Bạn thắng!")
    s.pill("Solution phase", "Giai đoạn giải đáp", 92, 406, 14, at=0, anim="none")
    t.partner.base.update(x=t.slot(9)[0], r=90); t.partner.move(a, 1.4, 0.8, x=t.PARTNER[0], r=0)
    for i, (off, en, vi, x, y, w, h) in enumerate(((0.3, "1. Solution phase", "1. Giai đoạn giải đáp", 92, 346, 122, 87), (3.2, "2. Enough evidence", "2. Đủ chứng cứ", 92, 547, 101, 186), (6.4, "3. Partner awake", "3. Cộng sự đang thức", 226, 479, 62, 87))):
        s.pill(en, vi, 640, 300 + i * 58, 24, at=b, off=off, box=(9, 18, 30, 235), color=GREEN, z=9).out(c, 1.4)
        s.ring(w, h, x, y, GREEN, at=b, off=off)
    t.partner.move(c, 0.4, 0.5, r=90)
    s.add(panel(W, 190, (33, 14, 6, 225), 0), 640, 330, at=c, off=1.6, anim="fade", z=10)
    s.text("Case Solved!", "Phá án!", 640, 330, 92, weight="heavy", color=GOLD, at=c, off=1.8, anim="pop", z=11, shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("The clock", "Nhịp trận đấu", at=0)
    a = s.say("Because FILE grows by two each turn, the timing is easy to plan. The player who goes first has one, three, five, then seven cards. They can Assist on turn four, and win from turn five.",
              "Vì FILE tăng hai lá mỗi lượt, bạn dễ dàng tính trước thời điểm. Người đi trước có một, ba, năm, rồi bảy lá. Họ dùng được Hỗ trợ ở lượt bốn, và có thể thắng từ lượt năm.")
    b = s.say("The second player has two, four, six. The Partner makes seven, so they can Assist on turn three, and win from turn four.",
              "Người đi sau có hai, bốn, sáu lá. Thêm Cộng sự là bảy, nên họ dùng được Hỗ trợ ở lượt ba, và có thể thắng từ lượt bốn.")
    for r0, (at, en, vi, nums, hi) in enumerate(((a, "Going first", "Đi trước", (1, 3, 5, 7, 9), 3), (b, "Going second", "Đi sau", (2, 4, 6, 8, 10), 2))):
        y = 320 + r0 * 150
        s.text(en, vi, 90, y, 32, "left", weight="bold", at=at, anim="left", shadow=True)
        for i, n in enumerate(nums):
            s.add(panel(120, 96, (20, 10, 4, 180)), 460 + i * 160, y, at=at, off=0.3 + i * 0.15, anim="pop")
            s.text(str(n), str(n), 460 + i * 160, y, 44, weight="bold", at=at, off=0.35 + i * 0.15, anim="fade")
        s.ring(120, 96, 460 + hi * 160, y, at=at, off=4.5)
        s.text("Assist", "Hỗ trợ", 460 + hi * 160, y + 68, 21, weight="bold", color=GOLD, at=at, off=4.5, anim="fade", shadow=True)
        s.text("Win", "Thắng", 460 + (hi + 1) * 160, y + 68, 21, weight="bold", color=GREEN, at=at, off=6.5, anim="fade", shadow=True)
    for i in range(5):
        s.text("Turn %d" % (i + 1), "Lượt %d" % (i + 1), 460 + i * 160, 232, 23, color="#e4d0b2", at=0, anim="fade", shadow=True)
    S.append(s)

    # p.20
    s = Scene("felt"); t = Table(s, night=True); t.evidence(5, 5); t.file(8); t.number(*t.DECK, 1, [(0, 3.0, 0), (1, 2.6, 24)])
    a = s.say("One last warning: watch your deck. Every draw, every FILE card, and every piece of evidence comes from it.",
              "Một cảnh báo cuối: hãy để ý bộ bài của bạn. Mỗi lần rút, mỗi lá FILE và mỗi chứng cứ đều lấy từ đó.")
    b = s.say("When it runs out, your Remove area is shuffled into a new deck, and your opponent gains one evidence. And if your Remove area is empty at that moment, you lose.",
              "Khi hết bài, Khu loại bỏ được xáo thành bộ bài mới, và đối thủ nhận một chứng cứ. Còn nếu lúc đó Khu loại bỏ trống, bạn thua.")
    rm = s.card("D01005", 58, *t.REM, at=0, anim="none"); rm.move(b, 1.4, 0.6, y=t.DECK[1]).out(b, 2.1, 0.2)
    s.ring(58, 81, *t.DECK, RED, at=a, off=0.5).out(b, 2)
    n5 = s.card("back", t.OEV, *t.ODECK, at=b, off=4.4, anim="none", z=4); n5.move(b, 4.45, 0.7, x=t.ospot(5)[0], y=t.ospot(5)[1], r=270)
    t.say("Your deck runs out", "Bộ bài đã hết", a, b); t.say("New deck · opponent +1 evidence", "Bộ bài mới · đối thủ +1 chứng cứ", b)
    S.append(s)
    S.append(ending([("Assist with 7 or more FILE cards: solution phase", "Hỗ trợ khi có từ 7 lá FILE: giai đoạn giải đáp"), ("Enough evidence and an active Partner: Case Solved!", "Đủ chứng cứ và Cộng sự đang thức: Phá án!"),
                     ("Don't let your deck run out", "Đừng để hết bộ bài")],
                    ("Next: build a deck and win more", "Tiếp theo: xếp bộ bài và thắng nhiều hơn"),
                    [("Solution phase, enough evidence, Partner awake. Those three things win the game.", "Giai đoạn giải đáp, đủ chứng cứ, Cộng sự đang thức. Ba điều đó mang lại chiến thắng."),
                     ("You know all the rules now. In the last lesson, we learn to win more often.", "Giờ bạn đã biết hết các luật. Ở bài cuối, ta học cách thắng thường xuyên hơn.")]))
    return S


# ------------------------------------------------------------------------------------------------ 8
def lesson8():
    S = [opening(8, "Build a deck,\nwin more", "Xếp bộ bài,\nthắng nhiều hơn", [("Lesson eight, the last one. Let's build a deck and think like an experienced player.",
         "Bài tám, bài cuối cùng. Hãy cùng xếp một bộ bài và suy nghĩ như một người chơi dày dạn.")], ["D02002", "D04002", "D01004", "D03002", "D05002"])]
    # p.7
    s = Scene("wall")
    s.heading("Deck rules", "Luật xếp bộ bài", at=0)
    a = s.say("The rules are short. Exactly forty characters and events, and at most three copies of the same card.",
              "Luật rất ngắn gọn. Đúng bốn mươi lá Nhân vật và Sự kiện, và tối đa ba bản của cùng một lá.")
    b = s.say("Any colours are allowed in the deck. But remember: from your hand, you can only play cards that share a colour with your Case. So start with one colour.",
              "Bộ bài được dùng mọi màu. Nhưng hãy nhớ: từ tay, bạn chỉ đánh được lá cùng màu với Vụ án. Vì vậy hãy bắt đầu với một màu.")
    s.bullets([(a, "Exactly 40 cards", "Đúng 40 lá"), (a, "At most 3 of the same card", "Tối đa 3 bản mỗi lá"), (b, "Start with one colour", "Bắt đầu với một màu")], y=230, step=110)
    for i in range(3):
        s.card("D01002", 215, 850 + i * 105, 380, at=a, off=4.2 + i * 0.3, r=(i - 1) * 6)
    S.append(s)

    s = Scene("wall")
    s.heading("A good spread of levels", "Phân bổ cấp hợp lý", at=0)
    a = s.say("You can only play what your FILE area allows, so you need cards for every stage of the game. Here is a starting point. It is our advice, not an official recipe.",
              "Bạn chỉ đánh được những gì Khu FILE cho phép, nên cần có bài cho mọi giai đoạn. Đây là một gợi ý để bắt đầu. Đây là lời khuyên của chúng tôi, không phải công thức chính thức.")
    b = s.say("About eleven small cards for the first turns. Thirteen in the middle, the heart of your deck. Ten strong ones. And six big finishers.",
              "Khoảng mười một lá nhỏ cho những lượt đầu. Mười ba lá tầm trung, trái tim của bộ bài. Mười lá mạnh. Và sáu lá lớn để kết thúc.")
    for i, (n, l, en, vi) in enumerate(((11, "1–3", "Early turns", "Lượt đầu"), (13, "4–5", "The heart", "Trái tim"), (10, "6–7", "Strong", "Mạnh"), (6, "8–9", "Finishers", "Kết thúc"))):
        x = 230 + i * 273; h = n * 22
        s.add(lambda lg, h=h: rounded((150, h), 10, rgba("#c1522d")), x, 545 - h / 2, at=b, off=0.3 + i * 1.8)
        s.text(str(n), str(n), x, 545 - h - 28, 38, weight="bold", at=b, off=0.5 + i * 1.8, anim="fade", shadow=True)
        s.text("Level " + l, "Cấp " + l, x, 575, 26, weight="bold", color=GOLD, at=a, off=1.0 + i * 0.2, anim="fade", shadow=True)
        s.text(en, vi, x, 612, 22, at=a, off=1.0 + i * 0.2, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("What each colour likes", "Mỗi màu mạnh về gì", at=0)
    a = s.say("Every colour can win, but each has its own style. Blue has the most characters to choose from. Green and yellow hide the most Flashes of insight.",
              "Màu nào cũng có thể thắng, nhưng mỗi màu có phong cách riêng. Xanh dương có nhiều nhân vật để chọn nhất. Xanh lá và vàng giấu nhiều Tia linh cảm nhất.")
    b = s.say("White is the home of Disguise. Red has the highest average strength. And black loves the Cut-in: almost one character in three has it.",
              "Trắng là quê hương của Cải trang. Đỏ có sức mạnh trung bình cao nhất. Còn đen mê Cut-in: gần một phần ba nhân vật có nó.")
    for i, (n, en, vi, at, off) in enumerate((("D01001", "Most choices", "Nhiều lựa chọn", a, 3.4), ("D02001", "Flash of insight", "Tia linh cảm", a, 6.2), ("D05001", "Flash of insight", "Tia linh cảm", a, 6.8), ("D03001", "Disguise", "Cải trang", b, 0.2), ("D04001", "Highest AP", "AP cao nhất", b, 2.4), ("D07001", "Cut-in", "Cut-in", b, 5.4))):
        s.card(n, 170, 150 + i * 196, 350, at=at, off=off)
        s.text(en, vi, 150 + i * 196, 515, 23, weight="bold", color=GOLD, at=at, off=off + 0.2, anim="fade", shadow=True)
    S.append(s)

    s = Scene("wall")
    s.heading("Before you end your turn", "Trước khi kết thúc lượt", at=0)
    a = s.say("Here is a checklist for every turn. First: can I win right now? And can my opponent win next turn? If they can, attack their Case.",
              "Đây là danh sách kiểm tra cho mỗi lượt. Đầu tiên: mình có thể thắng ngay không? Và đối thủ có thể thắng ở lượt sau không? Nếu có, hãy tấn công Vụ án của họ.")
    b = s.say("Next, play your card early, because its ability may change your plan. Then attack sleeping characters while few guards are awake.",
              "Tiếp theo, hãy đánh bài sớm, vì năng lực của nó có thể thay đổi kế hoạch. Rồi tấn công các nhân vật đang ngủ khi ít kẻ đỡ đòn còn thức.")
    c = s.say("Deduce last, and always ask: who stays awake to guard? One guard is often worth more than one more piece of evidence.",
              "Suy luận sau cùng, và luôn tự hỏi: ai sẽ thức để đỡ đòn? Một người gác thường đáng giá hơn thêm một chứng cứ.")
    s.bullets([(a, "1. Can I win now? Can they win next turn?", "1. Mình thắng được chưa? Họ sắp thắng chưa?"), (b, "2. Play your card early", "2. Đánh bài sớm"), (b, "3. Attack what is asleep", "3. Tấn công kẻ đang ngủ"),
               (c, "4. Deduce last", "4. Suy luận sau cùng"), (c, "5. Keep one guard awake", "5. Để lại một người thức đỡ đòn")], y=190, step=88, size=31, maxw=760)
    s.card("D01001", 260, 1060, 390, at=a, off=0.5, r=4)
    S.append(s)

    s = Scene("wall")
    a = s.say("And that is the whole course. Congratulations, detective!", "Và đó là toàn bộ khóa học. Chúc mừng bạn, thám tử!")
    b = s.say("The best way to learn is to play. On this site you can play a guided first game with a coach, try the daily case, and build your own deck, all for free.",
              "Cách học tốt nhất là chơi. Trên trang này, bạn có thể chơi ván đầu tiên có người hướng dẫn, thử vụ án hằng ngày, và tự xếp bộ bài, tất cả đều miễn phí.")
    c = s.say("As Conan always says: there is only one truth. Now go and find it.", "Như Conan vẫn thường nói: sự thật chỉ có một. Giờ hãy đi tìm nó nhé.")
    for j in (0, 4, 1, 3, 2):
        i = j - 2
        s.card(("D02002", "D04002", "D01004", "D03002", "D05002")[j], 200, 640 + i * 120, 285 + abs(i) * 14, r=i * 8, at=a, off=0.1 * j, z=5 - abs(i))
    s.text("Congratulations, detective!", "Chúc mừng bạn, thám tử!", 640, 505, 46, weight="heavy", color=GOLD, at=a, off=0.6, shadow=True, z=9)
    s.text("Play · Daily case · Deck builder", "Chơi · Vụ án hằng ngày · Xếp bộ bài", 640, 570, 28, at=b, anim="fade", shadow=True)
    s.text("Unofficial fan course. Card pictures © Gosho Aoyama / Shogakukan © TOMY", "Khóa học của người hâm mộ, không chính thức. Hình lá bài © Gosho Aoyama / Shogakukan © TOMY", 640, 676, 17, color="#dcc6a6", at=0, anim="fade", shadow=True)
    S.append(s)
    return S


COURSE = [
    dict(n=1, id="1-conan", title=("Meet Detective Conan", "Làm quen với Conan"), make=lesson1),
    dict(n=2, id="2-cards", title=("The cards and the table", "Các lá bài và bàn chơi"), make=lesson2),
    dict(n=3, id="3-turn", title=("Your first turn", "Lượt chơi đầu tiên"), make=lesson3),
    dict(n=4, id="4-evidence", title=("Finding evidence", "Tìm chứng cứ"), make=lesson4),
    dict(n=5, id="5-attack", title=("Attack and defend", "Tấn công và phòng thủ"), make=lesson5),
    dict(n=6, id="6-tricks", title=("Tricks and keywords", "Mánh và từ khóa"), make=lesson6),
    dict(n=7, id="7-solve", title=("Solving the case", "Phá án"), make=lesson7),
    dict(n=8, id="8-deck", title=("Build a deck, win more", "Xếp bộ bài, thắng nhiều hơn"), make=lesson8),
]
