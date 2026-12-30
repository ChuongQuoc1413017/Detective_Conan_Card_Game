/* Cyber Sleuth: the last attack. When the culprit is named he strikes once more, and the player answers each attack with the right protection.
   Loaded only when a case is opened. A clock is running, except in the calm mode; the duel gives no points, but a medal.
   ATT: [icon, [what happens], the right protection, two that are certainly wrong, the cases it comes from, [why]] */
(function () {
"use strict";
var DEF = {
  own: ["🏠", ["Open the real page myself", "Tự mở trang thật"]], call: ["☎️", ["Hang up and call back", "Cúp máy, gọi lại số cũ"]], deny: ["🚫", ["Say no, change the password", "Bấm không, đổi mật khẩu"]], keep: ["🗂️", ["Save proof, tell someone", "Lưu bằng chứng, báo người lớn"]],
  old: ["🔄", ["Find the oldest copy", "Tìm bản cũ nhất"]], back: ["💾", ["Unplug, then restore the copy", "Ngắt mạng, khôi phục bản sao"]], hash: ["🧬", ["Compare the fingerprint", "So dấu vân tay tệp"]], strip: ["📍", ["Remove the place, post later", "Xóa vị trí, đăng sau"]],
  two: ["👥", ["Ask a second person", "Hỏi thêm người thứ hai"]], code: ["🤐", ["Give the code to nobody", "Không đưa mã cho ai"]], uniq: ["🔑", ["A password of its own", "Mật khẩu riêng cho mỗi nơi"]], rule: ["📤", ["Search the mail for strange rules", "Tìm quy tắc lạ trong hộp thư"]]
};
var ATT = [
  ["📦", ["“Your parcel is stuck! Pay here:” post-help.example", "“Bưu kiện bị kẹt! Trả tiền ở đây:” post-help.example"], "own", ["strip", "back"], ["prize", "voice"], ["Whoever opens the real page himself never lands on a false one.", "Ai tự mở trang thật thì không bao giờ rơi vào trang giả."]],
  ["🎁", ["“You have won!” The button shows the club’s address, but opens another one", "“Bạn đã trúng!” Nút bấm ghi địa chỉ câu lạc bộ, nhưng mở địa chỉ khác"], "own", ["rule", "hash"], ["prize"], ["What you read on a button is only paint.", "Chữ trên nút bấm chỉ là lớp sơn."]],
  ["🔢", ["A friend writes: “My code went to your phone, send it to me!”", "Một người bạn nhắn: “Mã của mình bị gửi vào máy cậu, gửi lại nhé!”"], "code", ["old", "back"], ["prize", "poirot"], ["The code opens your own account. Your friend’s has probably been stolen.", "Mã đó mở tài khoản của bạn. Tài khoản bạn kia có lẽ đã bị cướp."]],
  ["🏦", ["“This is your bank. Read me the number in your text message.”", "“Ngân hàng đây. Hãy đọc số trong tin nhắn cho tôi.”"], "code", ["strip", "old"], ["prize", "voice"], ["No bank ever asks for this code.", "Không ngân hàng nào hỏi mã này."]],
  ["🌇", ["You are about to post tonight’s view from your window, live", "Bạn sắp đăng trực tiếp cảnh nhìn từ cửa sổ nhà mình tối nay"], "strip", ["two", "hash"], ["sky"], ["A place and a time together lead to a door.", "Địa điểm cộng với thời gian sẽ dẫn đến một cánh cửa."]],
  ["📷", ["A stranger asks for the original file of your photo", "Người lạ xin tệp gốc bức ảnh của bạn"], "strip", ["back", "uniq"], ["sky"], ["The original may know where it was taken.", "Tệp gốc có thể biết nó được chụp ở đâu."]],
  ["💌", ["“I know where you live.” The third message this week", "“Tôi biết em sống ở đâu.” Tin nhắn thứ ba trong tuần"], "keep", ["strip", "hash"], ["sky", "photo"], ["Nobody has to carry a threat alone. Save it first.", "Không ai phải chịu đựng lời đe dọa một mình. Hãy lưu lại trước."]],
  ["😈", ["“Pay, or I’ll show everybody your chat.”", "“Trả tiền đi, nếu không tôi cho mọi người xem tin nhắn của bạn.”"], "keep", ["own", "old"], ["sky", "photo"], ["Blackmailers come back after each payment. Tell somebody; it is not your shame.", "Kẻ tống tiền sẽ quay lại sau mỗi lần trả. Hãy kể với ai đó; đó không phải lỗi của bạn."]],
  ["📳", ["2 a.m.: “Is this you?” for the fourth time", "2 giờ sáng: “Có phải bạn không?” lần thứ tư"], "deny", ["strip", "old"], ["poirot", "voice"], ["He already has the password. Take it away from him.", "Hắn đã có mật khẩu. Hãy làm cho nó vô dụng."]],
  ["💧", ["A shop where you have an account loses its password list. You use that password for your mail, too", "Cửa hàng bạn có tài khoản làm lộ danh sách mật khẩu. Bạn dùng chính mật khẩu đó cho hộp thư"], "uniq", ["old", "call"], ["poirot"], ["One leak then opens one door only.", "Khi đó một vụ lộ chỉ mở một cánh cửa."]],
  ["🔐", ["The first files on this computer turn into .locked, one after another", "Các tệp trên máy này lần lượt biến thành .locked"], "back", ["code", "old"], ["poirot"], ["Out of the network at once; the clean copy waits in the drawer.", "Rời mạng ngay lập tức; bản sao sạch đang chờ trong ngăn kéo."]],
  ["📞", ["Your boss’s voice: “Transfer it now, I’m in a meeting!”", "Giọng của sếp: “Chuyển ngay đi, tôi đang họp!”"], "call", ["strip", "hash"], ["voice"], ["A voice can be copied. His own number cannot be called by accident.", "Giọng nói có thể bị sao chép. Hãy gọi vào số thật của sếp."]],
  ["👵", ["“Grandma, I’ve had an accident!” The voice is right, the number is not", "“Bà ơi, cháu bị tai nạn!” Giọng thì đúng, số thì lạ"], "call", ["hash", "rule"], ["voice"], ["Call the grandchild on the number that you have always had.", "Hãy gọi cháu vào số vẫn dùng từ trước."]],
  ["🏷️", ["An old partner has a new bank account, says a letter", "Một lá thư nói đối tác cũ có tài khoản ngân hàng mới"], "two", ["strip", "hash"], ["voice"], ["Two pairs of eyes, and one call to the partner.", "Hai đôi mắt, và một cuộc gọi cho đối tác."]],
  ["👻", ["You changed the password, but the stranger still reads your letters", "Bạn đã đổi mật khẩu, nhưng kẻ lạ vẫn đọc được thư của bạn"], "rule", ["old", "strip"], ["voice"], ["A forwarding rule survives a new password.", "Quy tắc chuyển tiếp vẫn sống khi đổi mật khẩu."]],
  ["🖼️", ["“This happened TODAY!” A terrible picture, 9,000 shares", "“Vừa xảy ra HÔM NAY!” Một bức ảnh kinh khủng, 9.000 lượt chia sẻ"], "old", ["code", "uniq"], ["photo"], ["Old pictures with new captions are the most common lie.", "Ảnh cũ với chú thích mới là kiểu nói dối phổ biến nhất."]],
  ["🎭", ["Forty new accounts write the same angry sentence about a neighbour, with a photo", "Bốn mươi tài khoản mới viết cùng một câu giận dữ về người hàng xóm, kèm ảnh"], "old", ["uniq", "back"], ["photo"], ["Where was the photo first? The crowd is rented.", "Bức ảnh xuất hiện đầu tiên ở đâu? Đám đông này là đi thuê."]],
  ["📥", ["A friend sends you a useful program, “newer than the official one”", "Một người bạn gửi cho bạn chương trình hữu ích, “mới hơn bản chính thức”"], "hash", ["strip", "call"], ["magpie"], ["Only the same fingerprint is the same file.", "Chỉ cùng dấu vân tay mới là cùng một tệp."]],
  ["🔧", ["An update changes one line that nobody can read", "Một bản cập nhật sửa một dòng không ai đọc được"], "two", ["strip", "old"], ["magpie"], ["“Checked by: nobody” is an open window.", "“Người kiểm tra: không ai” là một cửa sổ mở."]],
  ["🧩", ["The download page shows “SHA-256 41c9…”. Your file is ready to be opened", "Trang tải ghi “SHA-256 41c9…”. Tệp của bạn đã sẵn sàng để mở"], "hash", ["own", "strip"], ["magpie"], ["That row of signs is there for you: if your file gives another one, throw it away.", "Dãy ký tự đó để dành cho bạn: nếu tệp của bạn ra dãy khác, hãy vứt nó đi."]]
];
var HP = 6, HEARTS = 3, TIME = [0, 18, 16, 14, 13];
/* eight attacks: first those of this case, then others (six hits and two misses are the longest duel) */
function draw(id, rnd) {
  var mix = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }, own = [], rest = [];
  ATT.forEach(function (a, i) { (a[4].indexOf(id) > -1 ? own : rest).push(i); }); return mix(own).concat(mix(rest)).slice(0, HP + HEARTS - 1).map(function (i) { return { i: i, o: mix([ATT[i][2]].concat(ATT[i][3])) }; });
}
var DATA = { DEF: DEF, ATT: ATT, HP: HP, HEARTS: HEARTS, TIME: TIME, draw: draw };
if (typeof module !== "undefined" && module.exports) { module.exports = DATA; return; }

/* o: box, lvl, id, name, foe and me (pictures), calm, FX, L, T, again (language changed: draw anew), done(hearts) with -1 for "skipped" */
window.CyberDuel = function (o) {
  var L = o.L, T = o.T, FX = o.FX, list = draw(o.id, Math.random), n = -1, hp = HP, hearts = HEARTS, state = "ready", timer = 0, picked = null, calm = o.calm, end = false;
  function pips(k, max, a, b) { var h = ""; for (var i = 0; i < max; i++) h += i < k ? a : b; return h; }
  function draw_() {
    if (end) return; var a = n >= 0 && list[n] && ATT[list[n].i], h = '<div class="cy-ring"><div class="cy-side1' + (state === "hit" ? " hurt" : "") + '">' + o.foe + "<b>" + o.name + '</b><span class="cy-hp" aria-label="' + hp + "/" + HP + '"><i style="transform:scaleX(' + hp / HP + ')"></i></span></div><div class="cy-lane">' + (state === "on" ? '<i class="cy-packet' + (calm ? " calm" : "") + '" style="--t:' + TIME[o.lvl] + 's"><b>' + a[0] + "</b></i>" : "") + '</div><div class="cy-side2' + (state === "miss" ? " hurt" : "") + '">' + o.me + '<b aria-label="' + hearts + '">' + pips(hearts, HEARTS, "❤️", "🖤") + "</b></div></div>";
    if (state === "ready") h += '<div class="cy-words"><h3>⚔️ ' + L("The last attack", "Đòn tấn công cuối") + "</h3><p>" + L("The culprit strikes back while the police are on their way. Answer each attack with the protection that really helps. Three mistakes, and the line is lost.", "Thủ phạm phản công trong lúc cảnh sát đang tới. Hãy đáp trả mỗi đòn bằng cách bảo vệ thật sự có ích. Sai ba lần là mất đường truyền.") + '</p><label class="cy-calm"><input type="checkbox" data-d="calm"' + (calm ? " checked" : "") + "> " + L("Calm mode: no clock", "Chế độ thong thả: không tính giờ") + '</label><div class="pbtns"><button type="button" class="btn ghost" data-d="skip">' + L("Skip the duel", "Bỏ qua màn đấu") + '</button><button type="button" class="btn gold" data-d="go">' + L("Ready!", "Sẵn sàng!") + "</button></div></div>";
    else if (state === "over") h += '<div class="cy-words"><h3>' + (hp <= 0 ? "🏆 " + L("The last attack has been stopped!", "Đòn cuối đã bị chặn đứng!") : "📡 " + L("The line is lost", "Mất đường truyền")) + "</h3><p>" + (hp <= 0 ? L("Outside, a car door closes. Sergeant Takagi has arrived.", "Bên ngoài, một cánh cửa xe đóng lại. Trung sĩ Takagi đã đến.") : L("Never mind: the police have your report, and it holds. You may try the duel again.", "Không sao: cảnh sát đã có báo cáo của bạn, và nó vững chắc. Bạn có thể đấu lại.")) + '</p><div class="pbtns"><button type="button" class="btn gold" data-d="end">' + L("Go on", "Tiếp tục") + "</button></div></div>";
    else h += '<div class="cy-words"><p class="cy-att"><i>' + a[0] + "</i> " + T(a[1]) + '</p><div class="cy-defs">' + list[n].o.map(function (d, i) { return '<button type="button" data-d="def:' + d + '"' + (state === "on" ? "" : " disabled") + ' class="' + (state === "on" ? "" : d === a[2] ? "right" : d === picked ? "wrong" : "off") + '"><i>' + DEF[d][0] + "</i><span>" + T(DEF[d][1]) + "</span><kbd>" + (i + 1) + "</kbd></button>"; }).join("") + "</div>" + (state === "miss" ? '<p class="cy-why"><b>' + (picked ? L("That does not help here.", "Cách đó không giúp được ở đây.") : L("Too late!", "Trễ mất rồi!")) + "</b> " + T(a[5]) + '</p><div class="pbtns"><button type="button" class="btn gold" data-d="next">' + L("Next attack", "Đòn tiếp theo") + "</button></div>" : state === "hit" ? '<p class="cy-why good"><b>' + L("Blocked!", "Chặn được!") + "</b> " + T(a[5]) + "</p>" : "") + "</div>";
    o.box.innerHTML = '<div class="cy-duel" role="dialog" aria-modal="true" aria-label="' + L("The last attack", "Đòn tấn công cuối") + '">' + h + "</div>"; var f = o.box.querySelector("[data-d=go],[data-d=next],[data-d=end]"); if (f) f.focus({ preventScroll: true });
  }
  function next() { clearTimeout(timer); n++; picked = null; state = "on"; draw_(); if (!calm) timer = setTimeout(function () { answer(null); }, TIME[o.lvl] * 1000); }
  function answer(d) {
    if (state !== "on") return; clearTimeout(timer); picked = d; var a = ATT[list[n].i];
    if (d === a[2]) { hp--; state = "hit"; FX.sound("clash"); draw_(); if (FX.on()) FX.burst(FX.rectOf(o.box.querySelector(".cy-side1"))); timer = setTimeout(hp ? next : over, hp ? 1500 : 1100); }
    else { hearts--; state = "miss"; FX.sound("robbed"); draw_(); if (FX.on()) FX.shake(o.box.querySelector(".cy-side2")); if (!hearts) { timer = setTimeout(over, 3200); } }
  }
  function over() { clearTimeout(timer); state = "over"; FX.sound(hp <= 0 ? "win" : "lose"); draw_(); }
  function quit(x) { if (end) return; end = true; clearTimeout(timer); o.box.removeEventListener("click", click); o.box.removeEventListener("change", change); document.removeEventListener("keydown", key); document.removeEventListener("visibilitychange", away); if (o.done) o.done(x, calm); }
  function click(e) { var b = e.target.closest("[data-d]"); if (!b || b.disabled) return; var d = b.dataset.d; if (d === "go") next(); else if (d === "skip") quit(-1); else if (d === "end") quit(hp <= 0 ? hearts : 0); else if (d === "next") { if (hearts) next(); else over(); } else if (d.slice(0, 4) === "def:") answer(d.slice(4)); }
  function change(e) { if (e.target.dataset.d === "calm") calm = e.target.checked; }
  function key(e) { if (state === "on" && /^[1-3]$/.test(e.key) && !e.metaKey && !e.ctrlKey) answer(list[n].o[+e.key - 1]); }
  /* nobody loses a heart because the telephone rang: a hidden page gives the round its full time again */
  function away() { if (state !== "on" || calm) return; clearTimeout(timer); if (!document.hidden) { draw_(); timer = setTimeout(function () { answer(null); }, TIME[o.lvl] * 1000); } }
  o.box.addEventListener("click", click); o.box.addEventListener("change", change); document.addEventListener("keydown", key); document.addEventListener("visibilitychange", away); draw_();
  return { draw: function () { if (state === "on" && !calm) { clearTimeout(timer); timer = setTimeout(function () { answer(null); }, TIME[o.lvl] * 1000); } draw_(); }, stop: function () { o.done = null; quit(0); } };
};
CyberDuel.data = DATA;
})();
