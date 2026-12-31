/* Writes the same top bar, footer and page details (title, description, fonts) into every page.
   To add a page or change the menu, edit the lists below and run: node tools/update-shell.js */
"use strict";
const fs = require("fs"), path = require("path"), ROOT = path.resolve(__dirname, "..");
/* page: [menu name, menu name in Vietnamese, description for search engines] */
const PAGES = {
  "index.html": ["Home", "Trang chủ", "Learn the Detective Conan Trading Card Game in English or Vietnamese: rules in six short steps, a demo match, a deck builder and a bot to play against. Free and unofficial."],
  "course.html": ["Video course", "Khóa học video", "A free video course on the Detective Conan Card Game in English and Vietnamese: the manga, the cards, a turn, attacks, tricks, winning and deck building."],
  "board.html": ["Table and cards", "Bàn và lá bài", "The eight areas of the Detective Conan Card Game table, the four kinds of card, and how to read a character card."],
  "turn.html": ["A turn", "Lượt chơi", "Step through one turn of the Detective Conan Card Game, set up a match, and check which card levels you can play."],
  "actions.html": ["Moves", "Hành động", "Every move in the Main phase of the Detective Conan Card Game, with a win checker and an AP calculator."],
  "demo.html": ["Demo match", "Ván mẫu", "Watch a whole Detective Conan Card Game match in 24 steps, from the opening hand to Case Solved."],
  "practice.html": ["Play", "Chơi", "Play the Detective Conan Card Game in your browser against five bot levels or a friend on the same device."],
  "deck.html": ["Deck builder", "Xếp bộ bài", "Build a legal 40-card Detective Conan Card Game deck, check its stats and opening-hand odds, then share or print it."],
  "strategy.html": ["Strategy", "Chiến thuật", "How to win at the Detective Conan Card Game: the turn clock, level curve, AP benchmarks, color strengths and draw odds."],
  "quiz.html": ["Quiz", "Đố vui", "Test what you remember of the Detective Conan Card Game rules, one question at a time."],
  "words.html": ["Glossary", "Từ điển", "Detective Conan Card Game terms explained, with the Japanese words printed on the cards."],
  "detective.html": ["Detective School", "Trường thám tử", "Five short courses on observation, body language, staying safe, learning and creativity, with activities and certificates."],
  "variants.html": ["Variants", "Biến thể", "Six free games made from Detective Conan cards: time travel, a Cluedo whodunit, a boss battle, night investigations in Beika, a casebook of open cases and online crimes that teach cybersecurity. Compare them and pick one."],
  "multiverse.html": ["Multiverse", "Đa vũ trụ", "An unofficial variant of the Detective Conan Card Game with time travel and branching timelines."],
  "cluedo.html": ["Cluedo Edition", "Phiên bản Cluedo", "An unofficial four-player variant that mixes the Detective Conan Card Game with a whodunit."],
  "royale.html": ["Battle Royale", "Battle Royale", "An unofficial co-op battle: three detectives with Case-card skills against a super boss or a criminal team."],
  "beika.html": ["Beika After Dark", "Beika sau nửa đêm", "Four unofficial investigation campaigns in one game: cases against the Organization, one case in three times, murders in dreams, and expeditions to ten real lost civilizations."],
  "casebook.html": ["Beika Casebook", "Sổ vụ án Beika", "An unofficial open-ended detective game: thirty-two original cases, from Beika to London, Vietnam, Cairo and Rio, with maps and newspapers. Follow leads, join clues and try to beat Conan."],
  "cyber.html": ["Cyber Sleuth", "Thám tử mạng", "A free, unofficial detective game that teaches online safety: eight cases and two stories in eight episodes about phishing, photos, passwords, copied voices, fake news, persuasion and poisoned updates, solved with open sources (OSINT)."],
  "about.html": ["About", "Giới thiệu", "Who made this unofficial Detective Conan Card Game guide, how to get in touch, and credits."]
};
const VARIANTS = ["multiverse.html", "cluedo.html", "royale.html", "beika.html", "casebook.html", "cyber.html"];
const GROUPS = [
  { t: ["Learn", "Học luật"], p: ["course.html", "board.html", "turn.html", "actions.html", "demo.html", "quiz.html"] },
  { p: ["practice.html"] },
  /* one tab for all of them: it leads to the page that describes the variants, and stays lit on their own pages */
  { p: ["variants.html"], under: VARIANTS }, { p: ["deck.html"] }, { p: ["strategy.html"] }, { p: ["words.html"] },
  { t: ["More", "Thêm"], p: ["detective.html", "about.html"] }
];
const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@500;600;700;800&family=Nunito:wght@400;600;700;800&family=JetBrains+Mono:wght@500&display=swap">';
const SITE = "https://chuongquoc1413017.github.io/Detective_Conan_Card_Game/";
const esc = s => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
const link = (f, cur, here) => `<a href="${f}"${f === cur ? ' aria-current="page"' : here ? ' class="here"' : ""} data-vi="${PAGES[f][1]}">${PAGES[f][0]}</a>`;

function nav(cur) {
  const items = GROUPS.map((g, i) => !g.t ? link(g.p[0], cur, (g.under || []).includes(cur)) :
    `<div class="navgrp${g.p.includes(cur) ? " here" : ""}"><button type="button" class="navbtn" aria-expanded="false" aria-controls="navm${i}" data-vi="${g.t[1]}">${g.t[0]}</button><div class="navmenu" id="navm${i}">${g.p.map(f => link(f, cur)).join("")}</div></div>`).join("\n");
  return `<nav class="top" aria-label="Main"><div class="wrap">
<a class="brand" href="index.html"><img src="logo.jpeg" alt="Detective Conan Card Game guide, home"></a>
<div class="navlinks">
${items}
</div>
<div class="langsw" data-langsw role="group" aria-label="Language"><button type="button" data-l="en" aria-pressed="true">EN</button><button type="button" data-l="vi" aria-pressed="false">VI</button></div>
</div></nav>`;
}
function footer() {
  const col = (en, vi, p, more) => `<div><h2 data-vi="${vi}">${en}</h2><ul>${p.map(f => `<li>${link(f)}</li>`).join("")}${more || ""}</ul></div>`;
  const BOOK = '<li><a href="https://www.takaratomy.co.jp/products/conan-cardgame/pdf/rule/rule_manual.pdf" data-vi-href="rule_manual_vi.pdf" target="_blank" rel="noopener" data-vi="Sách luật tiếng Việt (PDF)">Official rule book (Japanese PDF)</a></li>';
  return `<footer class="site">
  <div class="footcols">
    <div class="footabout"><p class="footname">Conan TCG Primer</p><p data-vi="Hướng dẫn không chính thức cho trò chơi bài Thám tử lừng danh Conan, tạo bởi Quoc Chuong Nguyen.">An unofficial guide to the Detective Conan Trading Card Game, made by Quoc Chuong Nguyen.</p><p><a href="https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game" target="_blank" rel="noopener" data-vi="Mã nguồn trên GitHub">Source code on GitHub</a></p></div>
    ${col("Learn", "Học luật", GROUPS[0].p, BOOK)}
    ${col("Play and build", "Chơi và xếp bài", ["practice.html", "deck.html", "strategy.html", "words.html"])}
    ${col("Variants", "Biến thể", ["variants.html"].concat(VARIANTS))}
    ${col("More", "Thêm", GROUPS[GROUPS.length - 1].p)}
  </div>
  <p class="legal" data-vi="Tài liệu học dựa trên &lt;a href=&quot;rule_manual_vi.pdf&quot; target=&quot;_blank&quot; rel=&quot;noopener&quot;&gt;Sách luật chính thức (bản dịch tiếng Việt)&lt;/a&gt; bản 2.7. Trang này không do chủ sở hữu bản quyền làm ra hay bảo trợ. Chữ trên từng lá bài có thể thay đổi luật chung ở đây; sách luật và các phán quyết chính thức luôn được ưu tiên.">A study aid based on the <a href="https://www.takaratomy.co.jp/products/conan-cardgame/pdf/rule/rule_manual.pdf" target="_blank" rel="noopener">Official Rule Manual</a> Ver.2.7. It is not made or endorsed by the rights holders. Card text can override the general rules here, and the official manual and rulings take priority.</p>
</footer>`;
}
function put(s, re, text, what, f) { if (!re.test(s)) throw new Error(f + ": no " + what); return s.replace(re, () => text); }

for (const f of Object.keys(PAGES)) {
  const file = path.join(ROOT, f), d = esc(PAGES[f][2]);
  let s = fs.readFileSync(file, "utf8");
  s = put(s, /<nav class="top"[\s\S]*?<\/nav>/, nav(f), "top bar", f);
  s = put(s, /<footer[\s\S]*?<\/footer>/, footer(), "footer", f);
  s = put(s, /<link rel="stylesheet" href="https:\/\/fonts\.googleapis[^>]*>/, FONTS, "fonts", f);
  const url = SITE + (f === "index.html" ? "" : f), title = /<title>([^<]*)<\/title>/.exec(s)[1];
  s = s.replace(/\n?<!-- details -->[\s\S]*?<!-- \/details -->/, "");
  s = s.replace(/<\/title>/, () => `</title>\n<!-- details --><meta name="description" content="${d}">\n<meta property="og:type" content="website">\n<meta property="og:title" content="${title}">\n<meta property="og:description" content="${d}">\n<meta property="og:site_name" content="Conan TCG Primer">\n<meta property="og:url" content="${url}">\n<meta property="og:image" content="${SITE}assets/share.jpg">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">\n<link rel="canonical" href="${url}"><!-- /details -->`);
  if (!s.includes("assets/pro.css")) s = s.replace("</head>", '<link rel="stylesheet" href="assets/pro.css">\n</head>');
  if (!s.includes('class="skip"')) s = s.replace(/<nav class="top"/, '<a class="skip" href="#main" data-vi="Đến nội dung chính">Skip to content</a>\n<nav class="top"').replace(/<main class="/, '<main id="main" tabindex="-1" class="');
  fs.writeFileSync(file, s);
}
console.log("Updated " + Object.keys(PAGES).length + " pages.");
