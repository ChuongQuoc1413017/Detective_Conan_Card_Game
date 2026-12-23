/* Plays two practice-game bots against each other on every processor core and reports who is stronger.
   Games come in pairs with the same decks and the seats swapped, so neither side gets better decks.

     node tools/bot-match.js '{"level":"supreme"}' '{"level":"supreme","cut":false}' [--games 160] [--workers 8]

   Each side is JSON: "level" is the bot level to start from, "weights" another weights file (default assets/bot-weights.js),
   and anything else replaces that level's settings (see RLV in practice.js). */
"use strict";
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads"), os = require("os"), path = require("path");

async function worker() {
  const { sides, jobs } = workerData, P = require("../tests/harness").load({ practice: true }).__practice, B = require("../assets/bot-brain.js");
  const decks = Object.keys(P.DECKS).filter(k => k !== "custom" && k !== "botdeck");
  sides.forEach((s, i) => {
    const o = Object.assign({}, P.rl.levels[s.level || "supreme"], s); delete o.level; delete o.weights;
    if (s.weights) { o.net = B.load(require(path.resolve(s.weights)), "practice", P.rl.S, P.rl.A); if (!o.net) throw new Error("weights do not fit: " + s.weights); }
    P.rl.levels["side" + i] = o;
  });
  for (const j of jobs) {
    let score = 0, turns = 0, capped = 0, error = null; const t = Date.now();
    for (const flip of [0, 1]) {
      try {
        const G = await P.sim(decks[flip ? j.b : j.a], decks[flip ? j.a : j.b], true, flip ? ["side1", "side0"] : ["side0", "side1"]);
        turns += G.turn; if (G.over.w < 0) { capped++; score += 0.5; } else if (G.over.w === flip) score++;
      } catch (e) { error = e.stack; }
    }
    parentPort.postMessage({ score, turns, capped, error, ms: Date.now() - t });
  }
}

/* resolves to { rate, half, games, ... }: side 0's win rate and half the width of its 95% interval */
function match(sides, games, workers) {
  const pairs = Math.max(1, Math.round(games / 2)), jobs = Array.from({ length: pairs }, (_, i) => ({ a: i % 6, b: (i % 6 + (i / 6 | 0)) % 6 }));
  const n = Math.min(workers || Math.max(1, os.cpus().length - 2), pairs), got = [];
  return Promise.all(Array.from({ length: n }, (_, k) => new Promise((ok, no) => {
    const w = new Worker(__filename, { workerData: { match: true, sides, jobs: jobs.filter((_, i) => i % n === k) } });
    w.on("message", m => got.push(m)); w.on("error", no); w.on("exit", ok);
  }))).then(() => {
    const fine = got.filter(g => !g.error), x = fine.map(g => g.score / 2), m = x.reduce((a, b) => a + b, 0) / x.length;
    const sd = Math.sqrt(x.reduce((a, b) => a + (b - m) ** 2, 0) / Math.max(1, x.length - 1)), sum = k => fine.reduce((a, g) => a + g[k], 0);
    return { rate: m, half: 1.96 * sd / Math.sqrt(x.length), games: 2 * x.length, capped: sum("capped"), turns: sum("turns") / 2 / x.length, ms: sum("ms") / sum("turns"), errors: got.filter(g => g.error).map(g => g.error) };
  });
}
async function main() {
  const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i < 0 ? d : +process.argv[i + 1]; };
  const sides = [2, 3].map(i => JSON.parse(process.argv[i])), t = Date.now(), r = await match(sides, arg("games", 160), arg("workers", 0));
  console.log(`${process.argv[2]} beats ${process.argv[3]}: ${(100 * r.rate).toFixed(1)}% ± ${(100 * r.half).toFixed(1)} of ${r.games} games · ${r.turns.toFixed(1)} turns a game · ${r.ms.toFixed(0)} ms a turn · ${((Date.now() - t) / 1000).toFixed(0)}s` + (r.capped ? ` · turn limit ${r.capped}` : ""));
  if (r.errors.length) { console.log(r.errors.length + " crashed:\n" + r.errors[0]); process.exit(1); }
}
if (isMainThread) { if (require.main === module) main(); else module.exports = match; } else if (workerData && workerData.match) worker();
