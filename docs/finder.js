// Repeats scikit-learn's TF-IDF and logistic regression in the browser.
// tests/parity.mjs checks it against the Python model on all 639 held-out answers.
export const CUTOFF = 0.71; // chosen on learning answers only, see model/evaluate.py

// Little words carry some weight but tell a teacher nothing, so they are never highlighted.
const PLAIN = new Set("a an answer and are as at be because but by do for from get gives have i if in is it its me my of on or so that the then there they think this to was we which you your".split(" "));

function count(grams, vocab) {
  const n = new Map();
  for (const g of grams) if (Object.hasOwn(vocab, g)) n.set(g, (n.get(g) || 0) + 1);
  return n;
}

function wordGrams(text) {
  const w = text.match(/[\p{L}\p{N}\p{M}_]{2,}/gu) || [];
  return w.concat(w.slice(1).map((x, i) => `${w[i]} ${x}`));
}

function lettersIn(word) {
  const c = Array.from(` ${word} `), out = [];
  for (let n = 2; n <= 5; n++) {
    out.push(c.slice(0, n).join(""));
    let at = 0;
    while (at + n < c.length) { at++; out.push(c.slice(at, at + n).join("")); }
    if (at === 0) break; // a word shorter than n is counted once
  }
  return out;
}

function weigh(grams, vocab, score) {
  const n = count(grams, vocab);
  let norm = 0;
  const v = [...n].map(([g, c]) => { const x = (1 + Math.log(c)) * vocab[g][0]; norm += x * x; return [g, x]; });
  norm = Math.sqrt(norm) || 1;
  for (const [g, x] of v) score(g, x / norm, vocab[g]);
}

export function guess(model, option, why) {
  const text = why.toLowerCase(), k = model.mistakes.length;
  const z = model.bias.slice();
  (model.options[option] || []).forEach((w, i) => (z[i] += w));
  const push = {}; // gram -> its push toward each mistake
  const add = (g, x, row) => { push[g] = push[g] || Array(k).fill(0); for (let i = 0; i < k; i++) { z[i] += x * row[i + 1]; push[g][i] += x * row[i + 1]; } };
  const pieces = text.split(/\s+/).filter(Boolean);
  weigh(wordGrams(text), model.words, add);
  weigh(pieces.flatMap(lettersIn), model.letters, add);
  const top = Math.max(...z), e = z.map((x) => Math.exp(x - top)), sum = e.reduce((a, b) => a + b);
  const p = e.map((x) => x / sum), order = p.map((_, i) => i).sort((a, b) => p[b] - p[a]);
  const [best, next] = order;

  // Which written words pushed toward the first guess over the second?
  const pull = pieces.map((w) => {
    if (PLAIN.has(w.replace(/[^\p{L}\p{N}]/gu, ""))) return 0;
    const own = new Set([...lettersIn(w), ...wordGrams(w)]);
    let s = 0;
    for (const g of own) if (push[g]) s += push[g][best] - push[g][next];
    return s;
  });
  const most = Math.max(...pull, 0);
  return {
    label: model.mistakes[best], second: model.mistakes[next], confidence: p[best], p,
    sure: p[best] >= CUTOFF,
    marked: pull.map((s) => most > 0 && s > 0 && s >= most * 0.45),
  };
}
