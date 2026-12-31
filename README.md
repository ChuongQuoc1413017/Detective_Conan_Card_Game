# 🕵️ Conan TCG Primer

<p align="center">
  <img src="logo.jpeg" alt="Detective Conan Card Game logo" width="600">
</p>

**An unofficial, beginner-friendly guide to the Detective Conan Trading Card Game by Takara Tomy.**

Learn the rules one small step at a time, watch a demo match, then play against a bot, all in your browser and in **English or Vietnamese**.

<p align="center">
  <a href="https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?logo=github" alt="GitHub repository">
  </a>
  <img src="https://img.shields.io/badge/Project-Unofficial-blue" alt="Unofficial project">
  <img src="https://img.shields.io/badge/License-Apache%202.0-green" alt="Apache 2.0 license">
  <img src="https://img.shields.io/badge/Platform-Web%20Browser-orange" alt="Web browser">
</p>

---

## 🚀 Getting Started

Download the [repository](https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game) (**Code → Download ZIP**) or clone it, then open `index.html` in a modern browser. Nothing to install, no account, no server.

```bash
git clone https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game.git
```

Keep the folder together: pages share files and card images. Served over http(s), for example with the command below (then visit `http://localhost:8765`) or on GitHub Pages, the site also works **offline** and can be **installed** as an app.

```bash
python3 -m http.server 8765
```

## 🗺️ Pages

| Step | Page | What you do |
|---|---|---|
| Start | `index.html` | See how to win, your streak, badges and a card of the day. |
| 1 | `board.html` | Meet the table areas, card types and card states. |
| 2 | `turn.html` | Step through a turn and setup; check which levels you can play. |
| 3 | `actions.html` | Learn the Main phase moves; check a win; compare AP in a Contact. |
| 4 | `demo.html` | Watch a whole match step by step, on the same table as the Play page. |
| 5 | `practice.html` | Play against the bot. |
| 6 | `quiz.html` | Test what you remember. |
| Anytime | `deck.html`, `strategy.html`, `words.html`, `about.html` | Build decks, learn how to win, search the glossary, contact the author. |
| Variants | `variants.html` | Compare the six variants (`multiverse.html`, `cluedo.html`, `royale.html`, `beika.html` with its four campaigns, `casebook.html` and `cyber.html`) and choose one. |
| Bonus | `detective.html` | Detective School. |

Steps 1–6 show a progress bar; tap a dot to jump. The **EN / VI** buttons switch language (remembered in your browser).

## ✨ Features

- **🎥 Video course:** eight narrated lessons (`course.html`), from the story of the manga to building a deck, in English and Vietnamese with subtitles and a transcript. They are drawn by `python3 tools/course/make.py` (macOS; scripts in `tools/course/lessons.py`) and saved in `assets/course`. The narrator is computer-made with two free models, both Apache 2.0: [Kokoro 82M](https://github.com/thewh1teagle/kokoro-onnx) in English and [VieNeu-TTS v3 Turbo](https://huggingface.co/pnnbao-ump/VieNeu-TTS-v3-Turbo) (voice Trúc Ly) in Vietnamese; `tools/course/voices.py` explains the setup. The voices are needed only for new or changed lines: a lesson with the same words is drawn again with its recorded sound.
- **🎬 Demo match:** 24 steps from opening hand to “Case Solved!” (blue Conan vs black deck), with Back/Next, arrow keys or Auto play. Card order is scripted and some effects are skipped.
- **🎮 Practice game:** play any of six starter decks or your own deck against five bot levels (see below). Includes 💡 hints, a guided first game with a coach, two players on one device, replays, a phone layout, the bot's partner talking in a speech bubble, partners who leap in with a shout when their side plays a card and react when a Contact is won or lost or a card goes to the Remove area (differently if the opponent did it), a VS intro with a coin flip, tags that explain an ability as it goes off, a Case card that glows with the investigation and flips at its turning points, a full-screen manga panel when a case is solved (lines in `CALL` in `practice.js`), 🧪 a deck tester (100 bot games per starter deck), a deck-suggestion quiz, a “Did you know?” fact box (`assets/facts.js`), and 19 badges. Animations and sound (`assets/fx.js`) can be tuned or turned off, and so can the music: “Moonlit Heist”, an original theme the browser plays live from the notes in `assets/music.js` (no audio file), which changes when a case enters its solution phase: a heroic piece if you got there first, a threatening one if the opponent did.
- **📐 Compact pages:** choosing a deck fits on one screen (pick a character, pick the opponent, press Play), the Strategy guide shows one topic at a time, and the shared spacing lives in the “Compact layout” part of `assets/pro.css`.
- **🟩 Arena table (Play page):** laid out like the official table (case and evidence on the left, partner and FILE behind the Scene, deck and Remove area on the right, the opponent's side turned around), with FILE and evidence shown as real face-down cards. A full-screen table that always fits the window without scrolling, on computers, tablets and phones (`assets/arena.css`). Drag a card up from your hand to play it, drag a character onto a target to take an Action or onto your evidence to deduce, and click glowing cards to answer a question. Attacks show an arrow, a strike and an impact (`assets/fx.js`). ☰ holds the settings, game log, language and “Leave this game”.
- **🎭 Variants page:** `variants.html` puts the six variants on one animated stage: pick a tab, say what you feel like playing, or let “Surprise me” choose, and hear each game's music (`assets/variants.js`, `assets/variants.css`). `variants.html#cluedo` opens one directly.
- **🎵 Twenty-three original pieces of music, played live by the browser (no sound files):** each game has its own: Moonlit Heist (Play), The Locked Manor (Cluedo), Between Worlds (Multiverse), Masters of Deduction and Five Against Five (Battle Royale), Beika After Dark, The Open Casebook (The Beika Casebook), and one tune in three arrangements for the past, present and future of One Case, Three Times, and The Sandman's Lullaby for Murder in a Dream. One Truth and The Net Closes take over in the finale. The Journey has a soundtrack of its own (`assets/music-journey.js`, loaded with an episode): one piece for each of its eight episodes, They Speak as One for the trials, and The Answer for the endings, all made from one figure of four notes. The table menu has volume sliders for music and sound effects.
- **🟩 Arena tables for Multiverse and Cluedo:** both have the Play page's start menu, brick wall, police-tape mats, evidence cards, dark solution phase and music. Press Play and the game fills the window in one frame, with the same dragging, glowing targets and effects (shared parts in `assets/arena-kit.js`, layouts in `assets/multiverse.css` and `assets/cluedo.css`). Multiverse keeps the map beside the selected table; Cluedo keeps the notebook beside the town. ☰ leaves the table, and you can continue the game later in the same visit.
- **🧩 Puzzles and 📅 daily case:** “win in one turn” boards; the daily one is the same for everyone that day and builds a 🔥 streak.
- **🔦 Dark study:** five hidden clues to find with a flashlight on the home page (`assets/flashlight.js`).
- **🃏 Deck builder:** 40-card decks checked against the building rules, search and filters, deck stats and opening-hand odds, a sample hand, share links (`deck.html#deck=…`), print sheet, deck picture, a second slot for the bot's deck, and each Case card's anime/manga source (`assets/stories.js`). Card data is a saved copy in `assets/cards-data.js`; images load from the official site.
- **✨ Animations:** every page has scroll, hover and tap animations (`assets/motion.js`, `assets/motion.css`). The ✨ button in the top bar turns them off (on phones, open the menu first); they stay off if your device asks for reduced motion.
- **📈 Strategy guide:** turn clock, level curve, AP benchmarks, color comparison and a draw-odds tool (`strategy.html`, `assets/strategy.js`).
- **🧮 Rule helpers:** level check (`turn.html`), case checker and AP calculator (`actions.html`).
- **📖 Glossary:** game words are underlined across the site; tap one for its meaning and Japanese term.
- **🔍 Detective School:** five short courses for kids (detective skills, body language, staying safe, polymath, creativity), 32 lessons in all, each with a worked example, an activity, a harder challenge and an offline mission, plus a printable certificate per course (`assets/school.js`, `assets/school-extra.js`).
- **⭐ Quiz:** one question at a time, with explanations; best score saved.

**Bot levels**

| Level | Plays |
|---|---|
| Novice | Overlooks good moves and misjudges others. |
| Sleuth (default) | Knows the basics, still makes mistakes. |
| Master Sleuth | Attacks when your guards are down, saves Cut-ins for when they matter. |
| Detective vs Sleuth | A seasoned player; rarely slips. |
| Supreme Detective | The final challenge: also imagines its best moves, guards and Cut-ins a few turns ahead, reshuffling what it can't see. |

**How the bots learned:** each game (practice, Multiverse, Cluedo) has a small neural network trained by self-play (reinforcement learning). It scores every legal move from what a player at the table can see, never your hand, face-down cards or deck order. Lower levels use the same network but stray more from its favourite move, so they slip up the way people do instead of playing at random; bots also pause longer over close decisions. No human games were used for training, so "human-like" is a design goal, not a measured result. Some small choices still follow fixed rules: the opening redraw, discards, and targets of card abilities. The daily case keeps a fixed-rule defender, because each board is checked to be solvable against it.

**Own decks:** `assets/card-effects.js` reads each card's Japanese text; an ability runs only if every part is understood, otherwise the card is marked ⚠️. Rare wording is handled in `assets/card-scripts.js` (rewritten text, or a small script in `practice.js`). MR cards follow the Official Rule Manual (page 26).

### 🎲 Bonus variants

Both use the core rules and the six starter decks (`assets/multiverse-decks.js`, generated by `node tools/multiverse-decks.js`) without card-specific abilities.

- **🌌 Detective of the Multiverse** (`multiverse.html`): every square on a map is a whole table. Send characters back to earlier turns to split new timelines; solve your case on any table to win. Bot (Easy/Normal) or two players.
- **🛡️ Detectives Club: Battle Royale** (`royale.html`, `assets/royale.js`): three of twelve detectives against a super boss (Rum, Gin, Vermouth) or a criminal team; on Ultimate, five against five. Each of the six scenes has one effect for the detectives and another for the villains (`SCENES`); you can pay to pick one of two others, and a super boss sometimes drags the battle to one that suits it. Each has a Case card in three parts: a method that only works in its circumstance, "To solve", and "Solved". The idea comes from the Japan Detectives Club in Ryūsui Seiryōin's novels and from Magic's Case cards; rules and text are original. `assets/royale-story.js` holds five stories (a summary and five chapters each, with their own villains, first scene, net and health) and the narrator's lines; they are shown as text. Balance: the adviser in the engine wins about 90 / 70 / 48 / 31 % on Easy / Normal / Hard / Ultimate (`node tests/royale.js`).
- **🌃 Beika After Dark** (`beika.html`; rules in `assets/beika-engine.js`, cards and cases in `assets/beika-data.js`, page in `assets/beika.js`): one variant with four campaigns, chosen from four boxes on its page and saved separately. *The Cities That Went Quiet* (`assets/beika-lost.js`) sends you on twelve expeditions, ten of them to real sites (Göbekli Tepe, Mohenjo-daro, Akrotiri, Garama, Óc Eo, Sanxingdui, Tiwanaku, Cahokia, Doggerland, Nan Madol), in the order you choose: read inscriptions aloud for quick clues while something listens, walk through ruins that change places, tell truth from legend in ten field notes, and put six signs in order. The horror is invented in the manner of H. P. Lovecraft; the field notes are not. *Murder in a Dream* (`assets/beika-dream.js`) has ten nights on a map with two floors, a dream above the waking world: fall asleep in a bed, wake up anywhere, don't stay too long, and call the sleeper back. After every night a case file asks how the death really happened; nine files point to one of eight suspects. The table is laid out like a card game (`assets/beika-table.css`). *The Crow's Hour* has three cases for one or two of six detectives. A map of places, three actions a round, skill tests against a bag of twists (the page shows the exact chance), a plan that fills up every round, troubles, foes, and experience, wounds and choices that carry over into one of eight endings. A partner in the same place can add a card to a test, and once per case a detective may pay calm to draw another twist. Every case of this campaign also gets a rule of the night (`OMEN`) and an extra goal (`AIM`), chosen by the campaign's seed. The second campaign, *One Case, Three Times* (`assets/beika-time.js`), has six chapters and plays the same places in the past, the present and the future at once, with ripples, capsules, clues sent back by radio, paradoxes, a culprit who changes every time, and six endings. The game is saved in the browser after every move. The shape is inspired by *Arkham Horror: The Card Game* (Fantasy Flight Games); stories, texts, numbers and code are original.
- **🌆 Living backdrops** (`assets/scenery.js`, `assets/scenery.css`): shared by all variants (Multiverse: a galaxy; Cluedo: a moonlit town; Battle Royale: its six scenes; Beika After Dark; One Case in Three Times; the Casebook, with a scene of its own for each Beika case, `scene` in `assets/casebook-data.js`, and one for each trip). Every scene is drawn in code, only `transform` and `opacity` run all the time, phones get half the moving parts, and the Animations switch stops everything. Also the story effects: case file, clock, feathers, red string, footprints, stamp, and the sweep when a battle changes its scene.
- **🖥️ Conan: Cyber Sleuth** (`cyber.html`; rules in `assets/cyber-data.js`, cases in `assets/cyber-cases.js`, `cyber-cases2.js` and `cyber-cases3.js`, handbook and inbox drill in `assets/cyber-notes.js`, page in `assets/cyber.js`, music in `assets/music-cyber.js`): the training campaign **Shadows over Beika**, eight crimes that teach real security and OSINT: phishing, photo data, passwords and ransomware, copied voices, fake news, open doors and rubbish, persuasion and permitted tests, and a poisoned update. The subjects of the two cases before the finale follow *Practical Social Engineering* (Joe Gray) and *No Tech Hacking* (Johnny Long), in our own words; a drill trains the six levers of persuasion. **Operation Mirage** is a story in eight episodes (`assets/cyber-saga.js` for the menu, `cyber-s1.js` and `cyber-s2.js` fetched when played) in which small finds of early episodes convict the culprit of the last one. **Operation Styx** (`cyber-u1.js`, `cyber-u2.js`) is a second one: undercover, with a judge’s order, in a hidden market whose eight masks are lifted one by one, while two spies inside the police warn it. The handbook is a network drawn on one canvas (`assets/cyber-net.js`). The desk has working tools (a search engine with `site:`, `filetype:` and quotation marks, owner records, a decoder, a password lab, logs, photo analysis). Four partners with one skill each, a board of black-silhouette suspects, a surprise message to the player in every case, and a last attack against the clock (`assets/cyber-duel.js`, fetched when a case is opened); medals, and five messages a day in the drill. Everything is invented and lawful: all addresses end in `.example`. Inspired by the genre of *Cyber Manhunt*; no texts or pictures were taken from it. Tests: `tests/cyber.js`.
- **📖 The Beika Casebook** (`casebook.html`; town, list of cases and rules in `assets/casebook-data.js`, papers and stories in `assets/casebook-cases.js`, the trips with their own maps and papers in `assets/casebook-away.js`, page in `assets/casebook.js`): thirty-two original open cases, eight in Beika and seven elsewhere (Kyoto, London, a yacht, a night train, a village with a Lovecraftian mood; and in `assets/casebook-trips.js` a village in the snow and an island in a typhoon), and a six-star special case in four mansions in Vietnam with a map each (`assets/casebook-vietnam.js`), and eight worldwide cases of the Meridian Club in eighteen cities (`assets/casebook-world.js`, `assets/casebook-atlas.js`, `assets/casebook-orbit.js`; the cases of a journey share one set of maps, and old issues of its paper matter later), from ★ to ★★★★★, after the idea of *Sherlock Holmes: Consulting Detective*. A map of 32 doors, a directory and a newspaper; every visit is a lead. Join two clues for a deduction, then answer six questions and compare your score with Conan, see one of four endings (`fin`; `ending()` chooses it), who needs four to six leads. Below 100 points the solution stays sealed, and "What did I miss?" (`review()`) says which answers hold and where to look again, never the right answer. In the hardest cases a conclusion is itself a clue (`gives`). What is played beside the stories is in `assets/casebook-play.js`: the culprit's three lies (`face`), a warning and an event that closes one place (`ev`), a scene with one odd thing (`look`), and the partners' lines (`SAY`). Main questions need a clue as proof, hints come in three steps, two players can share a device (`duel`), and best scores add up to a career. To add a case, extend `CASES` and give it an entry there; `node tests/casebook.js` checks that it can be solved.
- **🎙️ More for the Casebook:** the deduction show before the confrontation (`assets/casebook-show.js`: choose a voice, put four pictures of the crime in order; `ACTS` holds them for each case), a string board with your own cards and notes (`assets/casebook-board.js`), a flash when two clues join, three challenges for solved cases (`CH`; each gives a gem in the memory palace), the case of the week (`weekly()`, the same for everybody, no server), a result to share without spoilers, and a saved game that can be kept as a file or a text (`pack()`, `unpack()`, `merge()`).
- **🎬 The cinema of the Casebook** (`assets/casebook-film.js`, scripts in `assets/casebook-reels.js` and `assets/casebook-reels-j.js`): a silent film for each of the thirty-two cases, and a great film for the whole Journey. Animated people, music written for this site, short captions that can be switched off, no voice. A film tells the whole solution, so it opens only with 100 points in its case; the great film needs 100 points in all eight episodes (`films()` and `saga` in `assets/casebook-data.js`). There is no video file: every picture is drawn from the script, so a film can be stopped and wound back, exists in both languages, and works offline. How to write a script stands at the top of `casebook-film.js`.
- **🏛️ The memory palace** (`assets/casebook-palace.js`, fetched when the career is opened): all casebooks circle in a round hall, one gallery for each group of cases. Every solved case makes its book glow and lights a lamp in the wall; tap a book to see its score and endings. With Animations off the books stand on shelves.
- **🖋️ The Journey to the First and Last Conviction** (`assets/casebook-j1.js` to `casebook-j8.js`, one file for each episode, loaded only when it is played): a story in eight episodes inside the Casebook. An episode opens with the best ending of the one before: six right answers and a trial that is won. Episodes 2 to 7 are led by detectives who really lived (Robert Fabian, Allan Pinkerton, Chang Apana, Edmond Locard, Cicero, Di Renjie); their cases, all victims and all culprits are invented. Instead of three lies there is a trial with several witnesses at once. The short form of these files is explained at the top of `casebook-j1.js` and read by `book()` in `assets/casebook-data.js`.
- **🕵️ Cluedo Edition** (`cluedo.html`): inspired by how *Ravnica: Clue Edition* mixes Magic with Cluedo. You (South) play three bots (West, North, East) around a 3×3 map of Beika Town. The 20 clue cards are fan-made proxies laid out like the real cards (art: `python3 tools/clue-art.py` → `assets/clues`). Pick your detective by their partner card and press **Play**; each player's avatar shows their partner's face from the starter deck's partner card.
  - A hidden case file holds 1 Suspect (the six partners), 1 Trick and 1 Place; the other 17 clue cards are dealt out.
  - Each turn, move one room (each has an effect, shared with the room opposite so no seat is favoured) and, once a turn, make a private suggestion naming a suspect, a trick and any place (your room is picked by default); the first player holding a named card shows you one. Taking a rival's evidence also gives a lead.
  - Accuse at the Police HQ. A wrong accusation doesn't knock you out; you just can't suggest or accuse again.
  - Win by a correct accusation, by solving your case, or by being the last with cards left. A 📓 notebook tracks what you've seen.
  - To give the mystery time, 1 card goes to FILE a turn, Assist needs 10 FILE and cases need 3 more evidence; games last about 7 rounds, and between Normal bots about a quarter end with an accusation. Tune it with `RULES` in `assets/cluedo.js`.

## 🎴 Starter Decks

| ID | Deck | Color |
|---|---|---|
| CT-D01 | Conan | Blue |
| CT-D02 | Heiji Hattori | Green |
| CT-D03 | Kid the Phantom Thief | White |
| CT-D04 | Shuichi Akai | Red |
| CT-D05 | Toru Amuro | Yellow |
| CT-D07 | Black Organization | Black |

## 🧰 For Developers

Plain HTML, CSS and JavaScript; no build step.

```text
*.html                 One file per page
practice.js            Practice game, bots, puzzles, deck test
assets/                Shared CSS and scripts (site.js: language, glossary, helpers),
                       card data and translations, card reader, variants, lessons
tests/                 Automated checks (Node.js)
tools/                 Card list updater, ability diagnostics, bot training
sw.js, manifest.webmanifest   Offline support and install
Card_List/             Starter deck card images
```

- **Text:** page text is in each `.html`; Vietnamese sits in `data-vi` attributes (older text is matched in `assets/site.js`). The top bar and footer repeat on every page.
- **New page or script:** add it to `CORE` in `sw.js` and change `VERSION`.
- **Tests** (Node.js 18+, several minutes; `--full` for longer runs):

  ```bash
  node tests/run.js
  ```

  They cover ability coverage (`tests/baseline.json`), card effects, effects compared with the printed text, rare scripted rules, random own-deck games, bot level ordering, puzzles, MR rules, daily case and two-player mode, the learned bots (no peeking, strength, mistakes), Rule Manual Ver.2.7 changes, every variant, and random moves in every variant with the rules checked after each one (`tests/random.js`). GitHub Actions (`.github/workflows/site.yml`) runs them on every push and publishes `main` to GitHub Pages when they pass; this needs Settings → Pages → Source set to "GitHub Actions".
- **Bot training:** `node tools/train-bots.js practice` (or `multiverse`, `cluedo`; `--minutes 20`) learns from scratch and saves to `assets/bot-weights.js`. Retrain after changing rules or what the bots look at (`rlState` / `rlMove`). The network is in `assets/bot-brain.js`; without weights, bots fall back to the older fixed rules, also available as levels `old-easy` to `old-supreme` for comparison.
- **Comparing bots:** `node tools/bot-match.js '{"level":"supreme"}' '{"level":"supreme","look":25}'` plays two bots against each other on all cores (same decks, both seats) and prints the win rate with its margin of error. Add `"weights":"file.js"` to a side to try another network. `node tools/train-bots.js practice --search` trains from the look-ahead instead of plain self-play; so far plain self-play (`--resume`) has worked better.
- **Phones:** phones and small tablets get the same effects drawn with far less memory (`html.lite`, set in `assets/fx.js`, styles at the end of `assets/arena.css`) and small card pictures from `Card_List/small`. After adding pictures to `Card_List`, run `python3 tools/small-cards.py` (needs Pillow). Keep moving or masked elements no larger than the screen: phone browsers reload the page when graphics memory runs out.
- **Card list update:** `node tools/update-cards.js --dry-run` reports new cards, missing translations and unsupported abilities; run without `--dry-run` to save (the old file goes to `old/`). `node tools/why-unsupported.js` explains what the card reader doesn't understand yet; `node tests/coverage.js --save` raises the baseline.

## ⚠️ Scope and Limitations

A learning aid, not an official rules engine. Bots are simplified, about a quarter of printed abilities don't run in own-deck games (marked ⚠️), card text is paraphrased, and translations are unofficial. The site follows the **Official Rule Manual Ver.2.7** (including its Refresh and icon changes); if anything differs, the latest official documents and card text win.

## 📚 Official Resources

- [Detective Conan Card Game — Official Website](https://www.takaratomy.co.jp/products/conan-cardgame/)
- [Official Rule Manual (Japanese PDF)](https://www.takaratomy.co.jp/products/conan-cardgame/pdf/rule/rule_manual.pdf)
- [Rule Manual Ver.2.7 in Vietnamese](./rule_manual_vi.pdf): an unofficial fan translation; the Japanese manual takes priority

## 🤝 Feedback and Contributions

Feedback is welcome, especially from new players: open an [Issue](https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game/issues) for rule, translation or game problems, with the rule or card reference if you can. To contribute, fork, branch, run the tests and open a Pull Request.

## 🙏 Credits

Card database by **Phu Thanh** (Phú Thành): [conan-tcg.vercel.app](https://conan-tcg.vercel.app/).

## 📄 License and Disclaimer

Licensed under the **Apache License 2.0** ([`LICENSE`](./LICENSE)), covering this repository's original materials only, not the card database or third-party IP such as Detective Conan characters, trademarks, logos or card art.

This is an **unofficial, fan-made educational project**, not affiliated with or endorsed by Takara Tomy, Shogakukan, TMS Entertainment or any other rights holder. The Cluedo Edition variant is not affiliated with Hasbro or Wizards of the Coast.

## 📬 Contact

**Quoc Chuong Nguyen** · [GitHub](https://github.com/ChuongQuoc1413017) · chuong.nguyenquoc1413017@gmail.com

<p align="center"><b>Happy investigating, and good luck solving your cases!</b> 🔎</p>

The top bar, footer and page descriptions are the same on every page. Change them in `tools/update-shell.js`, then run `node tools/update-shell.js`.
