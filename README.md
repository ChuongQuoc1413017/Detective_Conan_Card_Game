# 🕵️ Conan TCG Primer

<p align="center">
  <img src="logo.jpeg" alt="Detective Conan Card Game logo" width="600">
</p>

**An unofficial, beginner-friendly guide to the Detective Conan Trading Card Game by Takara Tomy.**

Learn the rules one small step at a time, watch a demo match, then play a simplified practice game against a bot, all in your browser and in **English or Vietnamese**.

<p align="center">
  <a href="https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game">
    <img src="https://img.shields.io/badge/GitHub-Repository-181717?logo=github" alt="GitHub repository">
  </a>
  <img src="https://img.shields.io/badge/Project-Unofficial-blue" alt="Unofficial project">
  <img src="https://img.shields.io/badge/License-Apache%202.0-green" alt="Apache 2.0 license">
  <img src="https://img.shields.io/badge/Platform-Web%20Browser-orange" alt="Web browser">
</p>

---

## 📌 Overview

The **Detective Conan Trading Card Game (Conan TCG)** is a two-player card game. Players work with their Partner and characters to gather evidence and solve their case before their opponent does.

This primer is made for **children and first-time players**. Instead of one long page, it is split into short pages with a clear order, large buttons, a cute light brown brick theme, and extra detail folded away until you want it.

## 🚀 Getting Started

1. Open the [GitHub repository](https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game).
2. Download it (**Code → Download ZIP**) and unzip it, or clone it:

```bash
git clone https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game.git
```

3. Open `index.html` in a modern browser (Chrome, Firefox, Safari or Edge).

No installation, account or server is needed. Keep the whole folder together, because the pages share files and card images. An internet connection is only needed for the web fonts and external links.

When the site is served over http or https (for example with the command below, or on GitHub Pages), it also works **offline** and can be **installed** like an app from the browser menu. Pages are saved for offline use, and card images are saved the first time you see them.

If you prefer to use a local web server, run this inside the project folder and visit `http://localhost:8765`:

```bash
python3 -m http.server 8765
```

---

## 🗺️ Learning Path

| Step | Page | What you will do |
|---|---|---|
| Start | `index.html` | See how to win and choose where to go. |
| 1 | `board.html` | Meet the eight table areas, the four card types and the card states. |
| 2 | `turn.html` | Step through a turn, learn setup, and check which card levels you can play. |
| 3 | `actions.html` | Learn the Main phase moves, check whether you can win, and compare AP in a Contact. |
| 4 | `demo.html` | Watch a whole match, one step at a time. |
| 5 | `practice.html` | Play against the bot. |
| 6 | `quiz.html` | Test what you remember. |
| Anytime | `deck.html` | Search cards and build your own deck. |
| Anytime | `words.html` | Search the English and Japanese glossary (Vietnamese in VI mode). |
| Anytime | `about.html` | Contact the author. |
| Bonus | `multiverse.html` | Play the card game with time travel. |
| Bonus | `cluedo.html` | Play a four-player Cluedo-style mystery against three bots. |

Steps 1 to 6 show a **Step 2 of 6** bar at the top with a dot for each step; tap a dot to jump there, and steps you have already opened get a ✓ (remembered in your browser).

Use the **EN / VI** buttons in the top bar to change language. Your choice is remembered in your browser.

---

## ✨ Features

### 🎬 Demo Match

Follow one player from the opening hand to **“Case Solved!”** in 24 steps. The blue Conan deck plays against the black deck.

- Move with **Back**, **Next**, the arrow keys, or **Auto play**.
- Each step explains what happens in simple words.
- A glowing box shows what just changed on the table.

The demo is a teaching story: the card order is chosen in advance and some card effects are skipped.

### 🎮 Practice Game

Play a simplified match against a bot with five levels.

The page is laid out for first-time players: until you have played a game, a big **🎒 Start my first game** button sits at the top. Below it are two numbered steps (**1. Who do you play against?** and **2. Pick a character and press Play**, where each deck shows its partner card picture, which you can tap to start). The opponent's deck, your own deck and the deck test are folded into **⚙️ More options**; sound and animations are under the **⚙️ Sound & animations** button at the top. The daily case, puzzles and your record come last, under **More ways to play**, and the 🔍 Did you know? box sits below the game.

Below the game, a **🔍 Did you know?** box shows a random fact each time you open or refresh the page: one of 28 detectives, mystery writers, real people and stories that Gosho Aoyama drew names and ideas from (Sherlock Holmes, Edogawa Ranpo, Arsène Lupin, Hercule Poirot, Ellery Queen, Inspector Maigret and more), and which Conan characters they inspired. Each fact comes with a **🔎 Detective tip** based on it, and a link to Detective School. **🔄 Another fact** shows a different one. The facts live in `assets/facts.js`, in English and Vietnamese.

| Bot level | Difficulty | How it plays |
|---|---|---|
| Novice | Easy | Plays at random and often misses chances. |
| Sleuth | Normal | Plays its strongest cards and mostly gathers evidence. The default. |
| Master Sleuth | Hard | Attacks your evidence, picks off sleeping characters and guards with care. |
| Detective vs Sleuth (Thám tử đối đầu) | Expert | Thinks ahead. For each move it could make, and for each way to guard your Actions, it plays the rest of the game out in its head many times and picks the choice that wins most often. |
| Supreme Detective (Thám tử tối thượng) | Legend | The final challenge. Only the very best detectives beat it. |

Novice, Sleuth, Master Sleuth and Detective vs Sleuth never look at your hand or either deck, and your chosen level is remembered in your browser. Detective vs Sleuth stays fair the same way: before each imagined game it reshuffles everything it cannot see (your hand together with your deck, and its own deck).

- Choose one of six starter decks or your own deck from the Deck page, and pick the bot's deck or leave it random.
- **Own decks:** `assets/card-effects.js` reads each card's Japanese text. An ability runs only when every part of it is understood; otherwise it does nothing and the card is marked ⚠️. Every printed ability in the current card list is covered, including Disguise, cards set on characters, face-up evidence, Investigate, Case abilities, Partner-area staging, naming a card, and abilities that replace or cancel other effects. Lines whose wording or rules are too rare to read word by word are listed in `assets/card-scripts.js`: each is found by a piece of its text and either rewritten into wording the reader knows or run by a small script in `practice.js` (`SCRIPT`, with `SCOST` for costs and `SCOND` for conditions). **MR cards** follow their rules from the Official Rule Manual (page 26): an MR that leaves the Scene during the opponent's turn moves to the Partner area, a new MR entering removes any MR already in your Scene or Partner area, and abilities marked as working in the Partner area can be used from there (it cannot deduce or take Actions there).
- Unavailable moves are greyed out, with the reason shown.
- **On phones**, the move buttons, any question (such as the opening hand or a guard) and the latest tip sit in a bar fixed to the bottom of the screen, with both players' evidence counts. Your hand is a row you swipe sideways, and tapping a card picture opens the whole card in a pop-up.
- Press **💡 Hint** during your turn to see what the Master Sleuth bot would do in your place, and why.
- Inspect cards, read the game log and view the Remove area.
- **🧪 Test my deck** plays your own deck against each starter deck 100 times (bot against bot) and shows the win rates. Only supported abilities are used, so treat it as a rough guide.
- **🤔 Which deck suits me?** Above the deck choices, a 4-question quiz (how you like to win, a favourite kind of character, how you like to play, a colour) suggests one of the six starter decks, with its partner picture and a Play button. The questions and scores are `DQS` in `practice.js`.
- **The opposing partner talks:** the bot's partner (Conan, Sherry, Heiji, Kid, Akai or Amuro) says short in-character lines in a speech bubble above the board: at the start, on some of its turns, when it is close to winning, when a character is removed and when the game ends. When you win, your own partner congratulates you on the win screen. The lines are original, in English and Vietnamese, and live in `SAY` in `practice.js`. They are skipped in two-player games, puzzles and the daily case.
- **🎒 Guided game:** a game against the Novice where a coach bar explains each step and highlights the button or card to press next. It starts with Conan, but **…or pick another character** lets you play any of the six starter decks (the bot plays the Black Organization, or Conan if you pick the Black Organization), and the deck quiz's result has a **🎒 Try it with a coach** button. With the Black Organization, the coach explains Evidence Destruction.
- **👥 A friend on this device:** two players take turns on one screen. Between turns a cover screen hides both hands until the next player taps to continue, and the player to move is always shown at the bottom. The other player is asked directly when they can guard, use a Cut-in or Misdirect.
- **🎞️ Replay:** after a game, step through it line by line or turn by turn, or let it play, with a small picture of both sides at each step.
- **🏅 Record and badges:** wins and losses against each bot level, and 19 badges (beat each level, win with all six starter decks, solve every puzzle, daily streaks, perfect quiz and more). Saved in your browser only.

#### Animations and sound

Cards glide between areas when they are drawn, played, removed or return to hand, and cards from the deck turn face up as they arrive. A Contact gets its own short scene: both cards slide in, AP counts up to the final total including Cut-ins, and the loser shakes and fades. Guards flash a shield, evidence changes float up as +1 🔎 / −1 🔎, and a win ends with a stamp and confetti. While Detective vs Sleuth thinks ahead, a magnifying glass moves in the turn bar so the pause does not look like a freeze.

**⚙️ Settings** (on the Play page and in the turn bar) turns animations on or off, sets their speed (slow, normal, fast) and turns sound on or off. Sounds are made in the browser, so there are no sound files; sound is off by default. If your system asks for reduced motion, animations start switched off. All of this lives in `assets/fx.js`; the game plays the same without it.

### 🧩 Puzzles

Short challenges on the Play page: the board is set up for you, and you must find the moves that solve the case in one turn. Each puzzle teaches one idea (keep your partner awake, play a Swift character, use Next Hint). Solved puzzles get a ✅ in your browser.

**📅 Daily case:** a new "win in one turn" board every day, the same for everyone on that date. The page builds it from the date, then checks that the Master Sleuth bot, playing your side, can solve it in one turn; if not, it tries the next board. The opponent plays as Master Sleuth. Solving it on consecutive days builds a 🔥 streak, shown on the Play page and the home page.

### 🃏 Deck Builder

Build a 40-card deck from the full card list.

- Choose a box (booster, starter deck or promo), then search inside it by name, card number, trait or ability word. Filter by type, color and level.
- The page checks the building rules: 1 Partner, 1 Case, exactly 40 Character or Event cards, and at most 3 copies of the same card ID (a few cards allow more). It also warns about cards that do not match the Case color.
- The deck is saved in your browser, and can be copied out or imported as a text list.
- **🤖 Bot's deck:** a second save slot for a deck the bot will play. Switch between **🙋 My deck** and **🤖 Bot's deck** at the top of the deck panel, or copy your deck into the bot's slot. On the Play page, pick “Bot's deck” under *More options → Opponent's deck*; the main menu shows which deck the bot plays, and your choice is remembered. `deck.html#slot=bot` opens the bot's slot.
- **Deck numbers:** cards per level, character and event counts, average AP and LP, Cut-in and Flash counts, the color split, and the chance of drawing at least one level 1–3, Cut-in, Swift or Event card in your opening hand or by turn 3.
- **🎴 Sample opening hand** deals 5 random cards from your deck.
- **🔗 Share link** copies a link such as `deck.html#deck=D01001,D01016,D01002*3,…`. Opening it loads that deck; no server or account is involved.
- **🖨️ Print** gives a clean deck list sheet with a space for your name, for events.
- **🖼️ Deck picture** draws the whole deck as one image to save or share: partner, case, counts, and every card with its copies. The official site does not allow its card pictures to be copied into an image, so booster cards are drawn as tiles (colour, level, name, AP and LP); starter-deck cards use the pictures in `Card_List` when the site is served (not when the file is opened directly).
- Rare cards (SR, MR, SEC, SP and parallels) tilt toward the pointer and catch a foil shine.
- A link such as `deck.html#card=B01092` opens that card.
- **📺 The story behind this case:** every Case card shows which TV anime episodes and which manga volume its story comes from (64 of the 82 Case stories), or which movie (2 more), with a Japanese Wikipedia search link. Four cards are named after a character's line or the anime's 30th anniversary and say so. The last 12 (booster, theme-deck and promo cards) are marked as not found instead of guessed. The same box appears when you enlarge a Case in the practice game. The numbers live in `assets/stories.js`; they were matched by Japanese title against Japanese Wikipedia's anime and manga episode lists on 2026-11-29. When new Case cards arrive, add their stories there.
- In the card view, tap a **[keyword]** to see what it means, or use **🐞 Report a problem with this card** to open a pre-filled GitHub issue.
- Color dots carry a letter (B, G, W, R, Y, K for black) so colors can be told apart without seeing them.

Card data is read only from the saved copy in `assets/cards-data.js`, taken from `https://conan-tcg.onrender.com`. The page does not contact that API, so new cards appear only when the file is refreshed (see [Updating the card list](#updating-the-card-list)). Card images load from the official website, so they need an internet connection. Card names, traits, box names and ability text follow the EN / VI switch, and the Japanese original can be opened on each card. The translations are unofficial; they are stored in `assets/cards-i18n.js`, and any new text without a translation shows in Japanese. A complete deck can be played against the bot (see below).

**Card database credit:** the card data belongs to the database owned by **Phu Thanh** (Phú Thành): [conan-tcg.vercel.app](https://conan-tcg.vercel.app/).

### 🧮 Rule Helpers

| Helper | Page | Question it answers |
|---|---|---|
| Level check | `turn.html` | Can I play this card? |
| Case checker | `actions.html` | Can I win this turn? |
| AP calculator | `actions.html` | What happens in this Contact? |

### 📖 Glossary and Advanced Rules

**Tap a game word:** on the home page, the six learning pages and in the practice game's tips and "Why are some buttons grey?" list, game words such as *Deduce*, *Contact*, *Cut-in*, *FILE area* and *Swift* have a dotted underline. Tapping one shows its meaning from the glossary (English or Vietnamese, with the Japanese term) and a link to the Words page. Each word is underlined once per paragraph. The word list is `W` in the "Tap a game word" part of `assets/site.js`.

Search game terms next to their Japanese names. Refresh, MR cards and multi-character names are explained in a separate fold-out section.

### 🔍 Detective School

`detective.html` is a short course for kids and young adults in five sections, each with its own progress bar and certificate.

**🕵️ Become a detective** (nine lessons):

| # | Lesson | Activity |
|---|---|---|
| 1 | The detective mindset | The six questions (who, what, when, where, why, how) for a lost hamster |
| 2 | Observe, don't just look | Memory game: spot the object that changed |
| 3 | Listen and ask good questions | Sort open and closed questions |
| 4 | Finding and keeping clues | Pick the real clues about a missing library book |
| 5 | Notes and timelines | Put a Saturday morning in time order |
| 6 | Fact, opinion or guess? | Sort statements |
| 7 | Reasoning: test every idea | Logic puzzle: who borrowed the red umbrella? |
| 8 | Codes and patterns | Crack a Caesar cipher, then make your own |
| 9 | Explaining it, the kind way | What would a good detective do? (kindness, honesty, safety, privacy) |

**🙂 Body language** (four lessons): reading faces, posture and gestures, why body language is a clue and not proof (no "spotting liars"), and your own listening body language. Activities: match faces to feelings, choose what a gesture might mean, true or myth, good listening signals.

**🛡️ Staying safe** (four lessons): real detectives hand risky things to grown-ups and trust their "uh-oh" feeling; tricky people, family code words and safe vs unsafe secrets; what to do when lost, with emergency numbers (Vietnam 113/114/115, Europe 112, US and Canada 911, UK 999, Australia 000); and staying safe online. Activities: "my case or a grown-up's case?", what would you do?, put the lost-in-a-shopping-centre steps in order, share or keep private.

**🦉 Become a polymath** (five lessons): what a polymath is and why knowing many subjects helps a detective; learning a new skill (small steps, daily practice, feedback); remembering more (self-testing, spacing, the memory palace, chunking, sleep); a healthy body (sleep, at least an hour of activity a day, food, water, screen breaks); a healthy, calm mind (box breathing, "not yet" thinking, talking about feelings). Activities: which subject cracks the clue, order the steps for learning a magic trick, build and test your own memory palace, brain fuel or brain drain, what helps here?

**💡 Be creative** (five lessons): everyone can be creative (go wide, then narrow); changing your point of view (flip the problem, SCAMPER, "what if?"); connecting unrelated ideas (random words, nature, mixing hobbies); creative habits (idea notebook, breaks, "Yes, and…"); creative problem solving (understand, imagine, choose, prototype, improve). Activities: a two-minute idea storm for everyday objects, which SCAMPER trick is it, the random-word idea generator, idea booster or blocker, order the steps for inventing a lost-pencil finder.

Every case is a friendly one, with no violence. Progress is saved in the browser. Finishing a section unlocks its printable certificate (**Junior Detective**, **Body Language Reader**, **Safety Star**, **Young Polymath**, **Creative Thinker**) and a matching badge on the Play page. A link such as `detective.html#safe` (or `#detect`, `#body`, `#poly`, `#create`) opens a section directly. The lessons live in `assets/school.js`.

### 🌌 Detective of the Multiverse

`multiverse.html` is a bonus variant of the card game with multiverse time travel, laid out like time-travel chess: a map where every square is a whole card table, arranged by turn (left to right) and by timeline (rows).

- Play your Main phase on each glowing table at the **present line**, then end the turn there; the next table appears to the right with your opponent's Auto phase done. Press **Submit** once the present has passed to your opponent.
- **🌌 Travel:** an active character can go to another table where it is your turn. On another timeline's present table it simply joins in. On a **past** table, a **new timeline** splits off from the start of that turn with the character added, and you replay it. Leaving ends your turn on the table it left.
- Each player may have only one more active timeline than the other; extra ones rest (dimmed). **Case Solved on any table wins.**
- Uses the core rules (play from hand, Next Hint, Deduce, Actions and Contacts, Assist, Case Solved, Swift, Assault, Cut-ins) with the six starter decks. Card-specific abilities are not used; guards and Cut-ins are chosen automatically; level-1 events draw 2 and level-5 events remove an opposing character with 6000 AP or less.
- Play the bot (Easy or Normal) or a friend on one device. The decks come from `practice.js` through `node tools/multiverse-decks.js`, which writes `assets/multiverse-decks.js`. The game is in `assets/multiverse.js`; `node tests/multiverse.js` checks it.

### 🕵️ Cluedo Edition

`cluedo.html` is a bonus four-player variant, inspired by how *Ravnica: Clue Edition* (Magic: The Gathering) mixes a card game with Cluedo. You sit **South** and play against three bots sitting **West**, **North** and **East**, around a 3×3 map of Beika Town with the **Police HQ** in the middle.

- **The mystery:** the Crystal Moon jewel has vanished. There are 20 clue cards: 6 **Suspects** (the partners of the six starter decks, so every player is also a suspect), 6 **Tricks** and 8 **Places** (the rooms). One of each is hidden in the case file; the other 17 are dealt to the players.
- **A turn:** the Auto phase (wake up, draw 1, put **1** card in FILE), then in any order: move one room (up, down, left or right), play one card from hand, Deduce, take Actions against any rival, Assist, Case Solved, suggest and accuse. Turns go clockwise: South → West → North → East.
- **Rooms:** walking into a room uses its effect (draw, extra FILE, evidence, +1000 AP gadgets, wake a character or your partner, let new characters act, peek at a rival's clue card) and gives one **lead**.
- **Suggestions:** once a turn, spend a lead to name a suspect and a trick for the room you are in. You question the others in private, in turn order: the first player holding one of the three cards secretly shows you one, and only you learn who could not answer. The named suspect is called to your room. As in *Ravnica: Clue Edition*, an Action that takes a rival's evidence gives another lead.
- **Accusations** happen only at the Police HQ. A correct one wins at once. A wrong one does not knock you out: you can no longer suggest or accuse, but you keep playing cards and still show cards to others.
- **Three ways to win:** a correct accusation, solving your own case in the card game, or being the last player with cards left.
- **Longer games:** with the two-player numbers a four-player game ended in about 5 rounds, too soon for a mystery. So here 1 card goes to FILE each turn, Assist needs 10 FILE, each case needs 3 more evidence than printed, you suggest at most once a turn, and questioning is private. In bot-only test games this gives about 8 rounds (up to about 12), with the mystery and the card game each deciding about half the games against Normal bots. The numbers are `RULES` at the top of `assets/cluedo.js`.
- **📓 Detective notebook:** records every card you hold, see or peek at, and every player who could not disprove your suggestions; tap an empty box to add your own ?, ✗ or ✔.
- **Bots:** Easy bots only remember what they see and walk at random. Normal bots use everything they can work out from their own answers, head for rooms they have not ruled out, and walk to the HQ to accuse once they are sure.
- Uses the same core rules and starter decks as Detective of the Multiverse (`assets/multiverse-decks.js`); card-specific abilities are not used. The game is in `assets/cluedo.js` and `assets/cluedo.css`; `node tests/cluedo.js` checks it.

### 🏠 Home Page

Shows your daily streak, badges and wins, and a **card of the day**: a different character or event each day with its picture, translated text and a link to open it in the deck builder. The card list loads only after the page itself, so the home page stays quick.

### ⭐ Rules Quiz

Answer one question at a time, with an explanation after each. Your best score is saved in your browser.

---

## 🎴 Practice Decks

| Deck ID | Deck | Color |
|---|---|---|
| CT-D01 | Conan | Blue |
| CT-D02 | Heiji Hattori | Green |
| CT-D03 | Kid the Phantom Thief | White |
| CT-D04 | Shuichi Akai | Red |
| CT-D05 | Toru Amuro | Yellow |
| CT-D07 | Black Organization | Black |

---

## 🧰 Project Structure

The project uses plain HTML, CSS and JavaScript, with no build step or framework.

```text
.
├── index.html, board.html, turn.html, actions.html, demo.html,
│   deck.html, practice.html, quiz.html, words.html, about.html, detective.html,
│   multiverse.html, cluedo.html
├── assets/
│   ├── style.css      Shared light brown brick theme
│   ├── site.js        Language switch, guides, helpers, glossary and quiz
│   ├── demo.js        Demo match steps and table
│   ├── deck.js        Deck builder
│   ├── cards-data.js  Saved copy of the card list
│   ├── cards-i18n.js  English and Vietnamese card text
│   ├── cards-translate.js  Applies the translations
│   ├── card-effects.js  Reads card text into game effects
│   ├── card-scripts.js  Card lines read with help: rewritten wording or a script in practice.js
│   ├── fx.js          Animations, sounds and foil shine (optional)
│   ├── facts.js       "Did you know?" facts and tips for the Play page
│   ├── school.js      Detective School lessons and activities
│   ├── stories.js     Anime episodes and manga volume for each Case card's story
│   └── icons/         App icons
├── practice.js        Practice game, bot, puzzles and deck test
├── sw.js, manifest.webmanifest  Offline support and app install
├── .github/workflows/site.yml   Runs the tests and publishes with GitHub Pages
├── tests/             Automated checks (run with Node.js, see below)
├── tools/
│   ├── update-cards.js  Refreshes the card list from the database
│   └── why-unsupported.js  Explains why an ability is not supported yet
├── old/               Backups of earlier versions
├── Card_List/         Card images, one folder per deck
└── logo.jpeg          Site logo and browser tab icon
```

### Editing tips

- **Page text** is in each `.html` file. The top bar and footer are repeated on every page, so change them in all pages.
- **Vietnamese text** for newer content sits in a `data-vi` attribute next to the English. Older lesson text is translated in `assets/site.js`, matched by the exact English wording, so update both together.
- **Demo steps** are the `STEPS` list in `assets/demo.js`. If you change a step, check the evidence, FILE, hand and deck counts that follow it.

### Running the tests

The tests need [Node.js](https://nodejs.org/) 18 or newer and nothing else. Run them after changing `practice.js`, `assets/card-effects.js`, `assets/card-scripts.js` or the card data:

```bash
node tests/run.js
```

This takes about 3 minutes, most of it for the look-ahead bot; add `--full` for longer runs. It checks:

| Test | File | What it checks |
|---|---|---|
| Rare card rules | `tests/scripts.js` | Sets up small boards for the rarer rules added through `assets/card-scripts.js` (cancelling Cut-ins and effects, staying on the Scene instead of leaving, effects lasting into the opponent's turn, Declares from hand, alternative Declare costs, hand levels, Partner-area staging, Case rules) and checks what the real cards do. Also checks that every choice a player can be shown reads in English and Vietnamese, and a few bot choices for these cards. |
| Ability coverage | `tests/coverage.js` | How many printed abilities the game can run. Fails if the number drops below `tests/baseline.json`. |
| Card ability checks | `tests/cards.js` | Scripted checks of single effects, then every supported ability run once on its own without errors or lost cards. |
| Random own-deck games | `tests/games.js` | Bot games with random legal decks finish without errors. |
| Bot levels | `tests/levels.js` | Each bot level still beats the level below it with the starter decks (Detective vs Sleuth and Supreme Detective are checked against Master Sleuth with fewer games, as they are slower). |
| Puzzles | `tests/puzzles.js` | Each puzzle can be solved, a wrong line fails, and the hint points the right way. |
| MR card rules | `tests/mr.js` | The three MR rules, Partner-area abilities, and many games with MR-heavy decks. |
| Cluedo Edition | `tests/cluedo.js` | Setup and the case file, moving on the board, suggestions and who must show a card, right and wrong accusations, and many four-bot games: they end, no card is lost, no bot believes something false, and no seat is favoured. |
| Daily case, two players, guided game | `tests/features.js` | Daily boards are the same for a date, differ between dates and can be won; two-player games finish with the mover always at the bottom; the guided game and the record are saved. |

When new cards arrive, unsupported lines either get a general rule in the card reader or an entry in `assets/card-scripts.js` (the fields are described above `SCRIPTS` in `assets/card-effects.js`). After adding support for more abilities, run `node tests/coverage.js --save` to raise the baseline, and `node tests/coverage.js --top 30` to see the most common unsupported lines. `node tools/why-unsupported.js` goes further: for each unsupported line it names the exact part (a trigger, condition, cost or effect sentence) the card reader does not understand yet, and `node tools/why-unsupported.js 0 B04018` explains a single card.

### Automatic checks and publishing

`.github/workflows/site.yml` runs `node tests/run.js` on GitHub for every push and pull request. On the `main` branch, when the tests pass, it publishes the site with GitHub Pages. To turn publishing on once: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

When you add or rename a page or script, also add it to the `CORE` list in `sw.js` and change its `VERSION`, so the offline copy stays complete.

### Updating the card list

```bash
node tools/update-cards.js --dry-run
```

This downloads the card list from the database and reports new and changed cards, card text that still needs an English or Vietnamese translation, and new abilities the practice game cannot run yet. Nothing is saved. Run it again without `--dry-run` to save the new list; the old file is copied to `old/` first. Then run the tests and add any missing translations to `assets/cards-i18n.js`.

---

## ⚠️ Scope and Limitations

This is a learning aid, not an official rules engine or a replacement for the physical game.

- **Simplified bot:** Novice, Sleuth and Master Sleuth follow fixed rules of thumb. Detective vs Sleuth looks ahead for its own moves and its guards, but uses Master Sleuth's rule for Cut-ins and Disguise: imagining those choices made it slightly weaker in testing, so it is switched off (`LOOK.cut` in `practice.js`).
- **Limited card interactions:** not every official mechanic or card effect is implemented.
- **Practice simplifications:** about a quarter of printed abilities are not run in own-deck games (those cards are marked ⚠️), and cards put on the bottom of the deck are not kept in exact order.
- **Paraphrased card text:** check the physical card for exact wording.
- **Unofficial translations:** the English and Vietnamese wording is not official.

The primer references **Takara Tomy's Official Rule Manual, Version 2.7**. Rules and rulings may change. If anything differs, follow the latest official documents and the card text.

Ver.2.7 changed two things from Ver.2.6, and both are in the site:

- **Refresh (page 20):** an effect that removes cards from the top of your deck removes what is there; if the deck runs out you refresh, and the rest is not removed. A cost, or "you may remove N cards … if you do", can't be used with fewer than N cards in the deck. See the Words page and `tests/rules27.js`.
- **Icons (page 24):** the new icon 【事件○のみ】 works only while your case has just that color. The practice game also now reads the "or" form of the case icon (【事件白or赤】) as "either color".

## 📚 Official Resources

- [Detective Conan Card Game — Official Website](https://www.takaratomy.co.jp/products/conan-cardgame/)
- [Official Rule Manual (Japanese PDF)](https://www.takaratomy.co.jp/products/conan-cardgame/pdf/rule/rule_manual.pdf)

---

## 🤝 Feedback and Contributions

Feedback is very welcome, especially from new players. You can:

- report a rule explanation or translation that needs correction,
- report a problem with the demo, helpers, quiz or practice game,
- suggest more practice decks or card interactions.

Open an [Issue](https://github.com/ChuongQuoc1413017/Detective_Conan_Card_Game/issues) and include the relevant rule or card reference when possible. To contribute code or content, fork the repository, create a branch, test your changes and submit a Pull Request.

## 🙏 Credits

- **Card database:** owned by **Phu Thanh** (Phú Thành), at [conan-tcg.vercel.app](https://conan-tcg.vercel.app/).

## 📄 License

This repository is distributed under the **Apache License 2.0**. See [`LICENSE`](./LICENSE) for the full text.

The license covers the original materials in this repository only. It does not grant rights to the card database or to third-party intellectual property, including Detective Conan characters, trademarks, logos or card artwork.

## ⚖️ Disclaimer

This is an **unofficial, fan-made educational project**. It is not affiliated with, sponsored by, or endorsed by Takara Tomy, Shogakukan, TMS Entertainment, or any other Detective Conan rights holder. Detective Conan and its related intellectual property belong to their respective owners.

## 📬 Contact

**Author:** Quoc Chuong Nguyen

- **GitHub:** [ChuongQuoc1413017](https://github.com/ChuongQuoc1413017)
- **Email:** chuong.nguyenquoc1413017@gmail.com

---

<p align="center">
  <b>Happy investigating, and good luck solving your cases!</b> 🔎
</p>
