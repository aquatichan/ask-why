// node tests/content.mjs   Every check question worked out again, and every mistake covered.
import { readFileSync } from "node:fs";
import { QUESTIONS, NONE } from "../docs/questions.js";
const F = (n, d = 1) => { const g = (a, b) => (b ? g(b, a % b) : Math.abs(a)); const k = g(n, d); return `${n / k}/${d / k}`; };
// question|mistake: [right answer worked out, what the mistake produces]
const WORK = {
  "33472|Adding across": [F(1*4+1*2, 8), "2/6"], "33472|Denominator-only change": [F(3+8, 12), "3/12"], "33472|Incorrect equivalent fraction addition": [F(9+2, 12), null],
  "89443|Positive": [-9+4, [9+4, 9-4]], "89443|Tacking": [-7+2, -(7+2)],
  "31772|Incomplete": [F(2, 8), "2/8"], "31772|WNB": [F(3, 5), "3/2"],
  "31774|FlipChange": [F(1, 12), [3*4, "3/4"]], "31774|Mult": [F(1, 32), 8/4], "31774|SwapDividend": [F(1, 50), 10*5],
  "31777|Incomplete": [35/7*2, 35/7], "31777|Irrelevant": [40/4*3, 40/2], "31777|Wrong Fraction": [48/8*5, 48/8*3],
  "31778|Additive": [10*6/12, 10-(12-6)], "31778|Irrelevant": [15*8/20, null], "31778|WNB": [6*4/8, 6],
  "32829|Adding terms": [35/5, 35-5], "32829|Inverse operation": [18/3, 18*3], "32829|Not variable": [48/4, 48-40],
  "32833|Duplication": ["2 1/4", "9/12"], "32833|Inversion": ["1 3/5", "2/20"], "32833|Wrong Operation": [F(3, 4), "3 1/4"],
  "32835|Ignores zeroes": [Math.max(3.4, 3.052), 3.052], "32835|Longer is bigger": [Math.max(5.3, 5.127), 5.127], "32835|Shorter is bigger": [Math.max(2.1, 2.35), 2.1], "32835|Whole numbers larger": [Math.max(4, 4.08), 4],
  "33471|Incomplete": [30/5*3, 30/5], "33471|Wrong fraction": [28/7*4, 28/7*3],
  "33474|Division": ["1/2 × 3/4", "3/4 ÷ 1/2"], "33474|Subtraction": ["1/4 × 4/5", "4/5 − 1/4"],
  "76870|Definition": ["the square", null], "76870|Interior": [360/(180-120), 360/120], "76870|Unknowable": [`yes, ${360/(180-135)}`, null],
  "91695|Firstterm": [5+6*3, 5*7], "91695|Wrong term": [4+5*5, 4+4*5],
  "104665|Base rate": [`${2*60/10} hours`, `${60/2} hours`], "104665|Multiplying by 4": [`${4*40/8} hours`, `${40*2} hours`],
  "109465|Certainty": ["no", "yes"], "109465|Scale": [0.8, 0.3],
};
const flat = (s) => String(s).replace(/(\d)\{/g, "$1 {").replace(/[{}]/g, "").replace("−", "-").trim();
let bad = 0; const fail = (m) => { bad++; console.log("FAIL", m); };
for (const [q, info] of Object.entries(QUESTIONS)) {
  const model = JSON.parse(readFileSync(new URL(`../docs/data/${q}.json`, import.meta.url)));
  for (const m of model.mistakes) if (m !== NONE && !info.mistakes[m]) fail(`${q} has no words for ${m}`);
  for (const [m, x] of Object.entries(info.mistakes)) if (x.length !== 6 || !x[5]) fail(`${q}|${m} has no teaching step`);
  for (const [m, [, , , right, wrong]] of Object.entries(info.mistakes)) {
    const w = WORK[`${q}|${m}`];
    if (!w) { fail(`${q}|${m} not worked out`); continue; }
    if (flat(right) !== flat(w[0])) fail(`${q}|${m} right: page ${flat(right)}, worked out ${w[0]}`);
    for (const x of [w[1]].flat()) if (x !== null && !flat(wrong).includes(flat(x))) fail(`${q}|${m} wrong: page ${flat(wrong)}, worked out ${x}`);
    if (flat(right) === flat(wrong)) fail(`${q}|${m} right and wrong are the same`);
  }
}
console.log(bad ? `${bad} problems` : `${Object.keys(WORK).length} check questions agree`);
process.exit(bad ? 1 : 0);
