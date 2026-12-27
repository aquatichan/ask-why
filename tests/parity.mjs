// node tests/parity.mjs   Browser and Python must give the same probabilities.
import { readFileSync } from "node:fs";
import { guess } from "../docs/finder.js";
const root = new URL("..", import.meta.url).pathname;
const cases = JSON.parse(readFileSync(root + "results/parity.json"));
const models = {}; let worst = 0, flips = 0;
for (const c of cases) {
  models[c.q] ??= JSON.parse(readFileSync(`${root}docs/data/${c.q}.json`));
  const g = guess(models[c.q], c.option, c.why);
  worst = Math.max(worst, ...g.p.map((x, i) => Math.abs(x - c.p[i])));
  if (g.label !== models[c.q].mistakes[c.p.indexOf(Math.max(...c.p))]) flips++;
}
console.log(`${cases.length} answers, largest difference ${worst.toFixed(5)}, changed labels ${flips}`);
if (worst > 0.005 || flips) process.exit(1);
