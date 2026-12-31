/* Offline support. Works only when the site is served over http(s), not when opened as a file.
   Pages, styles and scripts: ask the server for changes each time when online (the browser may otherwise reuse a file for ten
   minutes, mixing a new page with old styles after an update), fall back to the saved copy offline.
   Card images: saved the first time they are shown, then loaded from the saved copy.
   Change VERSION when the list of files below changes. */
const VERSION = "conan-v84";
const CORE = [
  "./", "index.html", "board.html", "turn.html", "actions.html", "demo.html", "practice.html",
  "deck.html", "quiz.html", "words.html", "about.html", "detective.html", "variants.html", "assets/variants.css", "assets/variants.js", "multiverse.html", "cluedo.html", "royale.html", "beika.html", "casebook.html", "cyber.html", "assets/cyber.css", "assets/cyber-data.js", "assets/cyber-cases.js", "assets/cyber-cases2.js", "assets/cyber-cases3.js", "assets/cyber-notes.js", "assets/cyber-saga.js", "assets/cyber-s1.js", "assets/cyber-s2.js", "assets/cyber-u1.js", "assets/cyber-u2.js", "assets/cyber-net.js", "assets/cyber.js", "assets/cyber-duel.js", "assets/music-cyber.js", "assets/casebook.css", "assets/casebook-palace.js", "assets/casebook-board.js", "assets/casebook-show.js", "assets/casebook-film.js", "assets/casebook-reels.js", "assets/casebook-reels-j.js", "assets/casebook-data.js", "assets/casebook-cases.js", "assets/casebook-away.js", "assets/casebook-vietnam.js", "assets/casebook-world.js", "assets/casebook-atlas.js", "assets/casebook-trips.js", "assets/casebook-orbit.js", "assets/casebook-j1.js", "assets/casebook-j2.js", "assets/casebook-j3.js", "assets/casebook-j4.js", "assets/casebook-j5.js", "assets/casebook-j6.js", "assets/casebook-j7.js", "assets/casebook-j8.js", "assets/music-journey.js", "assets/casebook-play.js", "assets/scenery.js", "assets/scenery.css", "assets/casebook.js", "strategy.html", "course.html",
  "assets/style.css", "assets/site.js", "assets/music.js", "assets/bot-brain.js", "assets/bot-weights.js", "assets/demo.js", "assets/deck.js",
  "assets/cards-data.js", "assets/cards-i18n.js", "assets/cards-translate.js", "assets/card-effects.js", "assets/card-scripts.js", "assets/fx.js", "assets/motion.js", "assets/motion.css", "assets/flashlight.js", "assets/pro.css", "assets/board.css", "assets/arena.css", "assets/arena-kit.js", "assets/strategy.js", "assets/course.js", "assets/course/list.js", "assets/facts.js", "assets/school.js", "assets/school-extra.js", "assets/stories.js", "assets/multiverse.js", "assets/multiverse-decks.js", "assets/multiverse.css", "assets/cluedo.js", "assets/cluedo.css", "assets/royale.js", "assets/royale-story.js", "assets/royale.css", "assets/beika-data.js", "assets/beika-engine.js", "assets/beika-time.js", "assets/beika-dream.js", "assets/beika-lost.js", "assets/beika-table.css", "assets/beika.js", "assets/beika.css",
  "practice.js", "assets/clues/brick.svg", "assets/clues/mask.svg", "assets/clues/voice.svg", "assets/clues/clock.svg", "assets/clues/passage.svg", "assets/clues/ladder.svg", "assets/clues/smoke.svg", "assets/clues/kudo.svg", "assets/clues/teitan.svg", "assets/clues/tropical.svg", "assets/clues/mouri.svg", "assets/clues/museum.svg", "assets/clues/agasa.svg", "assets/clues/poirot.svg", "assets/clues/haido.svg", "assets/card-back.webp", "assets/faces/conan.webp", "assets/faces/org.webp", "assets/faces/heiji.webp", "assets/faces/kid.webp", "assets/faces/akai.webp", "assets/faces/amuro.webp", "logo.jpeg", "manifest.webmanifest", "assets/icons/icon-192.png", "assets/icons/icon-512.png"
];
const IMAGES = VERSION + "-images", MAX_IMAGES = 400;

self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== IMAGES).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

async function trimImages() {
  const c = await caches.open(IMAGES), keys = await c.keys();
  for (let i = 0; i < keys.length - MAX_IMAGES; i++) await c.delete(keys[i]);
}

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (req.destination === "image" && url.origin !== location.origin) {
    e.respondWith(caches.open(IMAGES).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === "opaque") { c.put(req, res.clone()); trimImages(); }
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;
  /* lesson videos and the rule book are large and are asked for in pieces: leave them to the browser */
  if (/\.(mp4|pdf)$/.test(url.pathname) || req.headers.get("range")) return;
  const fresh = req.destination === "image" ? req : new Request(req, { cache: "no-cache" });
  e.respondWith(fetch(fresh).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
