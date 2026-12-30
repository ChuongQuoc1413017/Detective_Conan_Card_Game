/* Runs every test. node tests/run.js         (about 3 minutes; most of it is the look-ahead bot)
                     node tests/run.js --full  (more games, several minutes)
                     node tests/run.js levels.js games.js        (only these)
                     node tests/run.js --skip=levels.js,games.js (all but these) */
"use strict";
const { spawnSync } = require("child_process"), path = require("path");
const full = process.argv.includes("--full");
const only = process.argv.slice(2).filter(a => !a.startsWith("--"));
const skip = (process.argv.find(a => a.startsWith("--skip=")) || "=").split("=")[1].split(",").filter(Boolean);
const ALL = [
  ["Ability coverage", "coverage.js", []],
  ["Card ability checks", "cards.js", []],
  ["Card effects against their printed text", "effects.js", []],
  ["Rare card rules (scripted abilities)", "scripts.js", []],
  ["Random own-deck games", "games.js", [full ? "10000" : "2000"]],
  ["Learned bots", "bots.js", [full ? "2000" : "300"]],
  ["Bot levels", "levels.js", [full ? "7200" : "720"]],
  ["Puzzles", "puzzles.js", []],
  ["MR card rules", "mr.js", [full ? "3000" : "600"]],
  ["Daily case, two players, guided game", "features.js", [full ? "30" : "6"]],
  ["Rule manual Ver.2.7 changes", "rules27.js", []],
  ["Detective of the Multiverse", "multiverse.js", [full ? "200" : "30"]],
  ["Cluedo Edition", "cluedo.js", [full ? "1000" : "200"]],
  ["Battle Royale", "royale.js", [full ? "2200" : "440"]],
  ["Beika After Dark", "beika.js", [full ? "600" : "120"]],
  ["The Beika Casebook", "casebook.js", []],
  ["Cyber Sleuth", "cyber.js", []],
  ["Random moves in every variant", "random.js", [full ? "200" : "30"]]
];

/* a misspelt name must not look like a passed test */
const unknown = only.concat(skip).filter(n => !ALL.some(t => t[1] === n));
if (unknown.length) { console.log("No such test: " + unknown.join(", ")); process.exit(1); }
const TESTS = ALL.filter(t => (!only.length || only.includes(t[1])) && !skip.includes(t[1]));

let failed = [];
for (const [name, file, args] of TESTS) {
  console.log(`\n=== ${name}`);
  const t = Date.now();
  const r = spawnSync(process.execPath, [path.join(__dirname, file), ...args], { stdio: "inherit" });
  console.log(`(${((Date.now() - t) / 1000).toFixed(1)}s)`);
  /* no failed check, but Node itself broke down: say so, or the log shows a failure without a reason */
  if (r.signal) console.log("Node itself was stopped by " + r.signal + "; run this group again.");
  if (r.status !== 0) failed.push(name);
}
console.log(failed.length ? `\nFAILED: ${failed.join(", ")}` : `\nAll tests passed (${TESTS.length} of ${ALL.length} groups).`);
process.exit(failed.length ? 1 : 0);
