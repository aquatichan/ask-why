import { guess } from "./finder.js";
import { QUESTIONS, NONE } from "./questions.js";

const $ = (id) => document.getElementById(id);
const UNSURE = "unsure";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const state = { q: "33472", option: null, sorted: false, raters: false, open: null, added: [], moved: {}, only: false };
const models = {};
let nextId = -1;

function el(tag, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) k === "class" ? (n.className = v) : k.startsWith("on") ? n.addEventListener(k.slice(2), v) : n.setAttribute(k, v);
  n.append(...kids.flat());
  return n;
}
/** "{1/2} + 3" to nodes, with fractions stacked. */
function maths(s) {
  return s.split(/(\{[^}]+\})/).filter(Boolean).map((part) => {
    const m = part.match(/^\{([^/]+)\/([^}]+)\}$/);
    if (!m) return document.createTextNode(part);
    return el("span", { class: "frac", role: "img", "aria-label": `${m[1]} over ${m[2]}` }, el("i", { "aria-hidden": "true" }, m[1]), el("i", { "aria-hidden": "true" }, m[2]));
  });
}
/** The dataset's LaTeX options to the same notation. */
const fromLatex = (s) => s.replace(/\\\(|\\\)/g, "").replace(/\\frac\{(\w+)\}\{(\w+)\}/g, "{$1/$2}").replace(/\\times/g, "×").replace(/\\div/g, "÷").replace(/(^|[^\w])-/g, "$1−").replace(/(\d) \{/g, "$1{").replace(/\s+/g, " ").trim();
const spoken = (s) => s.replace(/\{([^/]+)\/([^}]+)\}/g, "$1/$2");
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
const info = () => QUESTIONS[state.q];
const nameOf = (label) => (label === NONE ? "Reason doesn’t show a mistake" : label === UNSURE ? "You decide" : info().mistakes[label][0]);

const FIGURES = {
  triangle() {
    let s = "";
    const W = 40, H = 34.6, dark = new Set(["0,0", "1,0", "1,1", "1,2", "2,0", "2,1"]);
    for (let r = 0; r < 3; r++) for (let i = 0; i <= 2 * r; i++) {
      const x = 60 - (r * W) / 2 + (i * W) / 2, y = r * H, up = i % 2 === 0;
      const pts = up ? `${x},${y} ${x - W / 2},${y + H} ${x + W / 2},${y + H}` : `${x - W / 2},${y} ${x + W / 2},${y} ${x},${y + H}`;
      s += `<polygon points="${pts}" fill="${dark.has(`${r},${i}`) ? "#8fa3b3" : "#fff"}"/>`;
    }
    return `<svg viewBox="-4 -4 128 112" role="img" aria-label="A triangle split into 9 equal triangles, 6 shaded"><g stroke="#1c2b3a" stroke-width="1.5" stroke-linejoin="round">${s}</g></svg>`;
  },
  angle: () => `<svg viewBox="0 0 220 100" role="img" aria-label="Two sides of a polygon meeting at 144 degrees"><path d="M29 51 L110 25 L191 51" fill="none" stroke="#1c2b3a" stroke-width="2"/><path d="M91 31 A20 20 0 0 0 129 31" fill="none" stroke="#1c2b3a" stroke-width="1.5"/><text x="110" y="72" text-anchor="middle" font-size="16" fill="#1c2b3a">144°</text></svg>`,
  dots() {
    let s = "";
    [6, 10, 14, 18].forEach((n, p) => {
      for (let i = 0; i < n; i++) s += `<circle cx="${8 + p * 62 + Math.floor(i / 2) * 6}" cy="${20 + (i % 2) * 9}" r="2.4" fill="#1c2b3a"/>`;
      s += `<text x="${5 + p * 62}" y="50" font-size="11" fill="#1c2b3a">Pattern ${p + 1}</text>`;
    });
    return `<svg viewBox="0 0 252 56" role="img" aria-label="Patterns 1 to 4 with 6, 10, 14 and 18 dots">${s}</svg>`;
  },
};

async function load(q) {
  return (models[q] ??= window.ASK_WHY_DATA?.[q] ?? (await fetch(`data/${q}.json`).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })));
}
/** The class for the chosen wrong answer: held-out students plus anything typed in. */
function slips() {
  const own = state.added.filter((a) => a.q === state.q);
  return [...own, ...(state.only ? [] : models[state.q].answers)].filter((a) => a.option === state.option).map((a) => {
    const g = guess(models[state.q], a.option, a.why);
    return { ...a, g, pile: state.moved[a.id] ?? (g.sure ? g.label : UNSURE) };
  });
}

let wanted;
async function choose(q, option) {
  // The old class stays up, and can't be pressed, until the new one has arrived. The last pick wins.
  wanted = q;
  $("sort").setAttribute("aria-busy", "true");
  const held = [$("options"), document.querySelector(".desk")];
  held.forEach((x) => { x.inert = true; });
  const failed = await load(q).then(() => false, () => true);
  if (wanted !== q) return;
  $("sort").removeAttribute("aria-busy");
  held.forEach((x) => { x.inert = !models[state.q]; });
  if (failed) {
    $("pick").value = state.q;
    $("sub").textContent = `That question did not load. Check your connection and ${models[state.q] ? "pick it again" : "reload the page"}.`;
    return;
  }
  state.q = q;
  const counts = {};
  for (const a of models[q].answers) counts[a.option] = (counts[a.option] || 0) + 1;
  const list = Object.keys(models[q].key).sort((a, b) => (counts[b] || 0) - (counts[a] || 0));
  Object.assign(state, { option: option ?? (q === "33472" ? list.find((o) => o.includes("{8}")) : list[0]), sorted: false, open: null, options: list });
  $("pick").value = q;
  $("ask").replaceChildren(...maths(info().ask));
  $("figure").innerHTML = info().figure ? FIGURES[info().figure]() : "";
  $("right").replaceChildren(...maths(info().right));
  draw();
}

function slipNode(s) {
  const words = s.why.split(/\s+/).filter(Boolean);
  const showMarks = state.sorted && s.pile === s.g.label && s.pile !== NONE;
  const body = words.flatMap((w, i) => {
    const joined = i ? " " : "";
    return showMarks && s.g.marked[i] ? [joined, el("mark", {}, w)] : [joined + w];
  });
  const open = state.sorted && state.open === s.id;
  const btn = el("button", { type: "button", ...(state.sorted ? { "aria-expanded": String(open) } : { tabindex: "-1" }), onclick: () => { if (state.sorted) { state.open = open ? null : s.id; draw(true); $("piles").querySelector(`[data-id="${s.id}"] button`)?.focus(); } } }, ...(s.name ? [el("b", {}, `${s.name}:`), " "] : []), ...body);
  const node = el("div", { class: `slip${s.id < 0 ? " mine" : ""}`, "data-id": s.id }, btn);
  if (state.sorted && state.raters && s.rater && s.pile !== UNSURE && s.rater !== s.pile) node.append(el("span", { class: "rater" }, `Raters said: ${nameOf(s.rater).toLowerCase()}`));
  if (state.sorted && state.raters && s.rater && s.pile === UNSURE) node.append(el("span", { class: "rater" }, `Raters said: ${nameOf(s.rater).toLowerCase()}`));
  if (open) {
    const sel = el("select", { "aria-label": "Move this answer to another group", onchange: (e) => { state.moved[s.id] = e.target.value; state.open = null; draw(); } },
      [...Object.keys(info().mistakes), NONE, UNSURE].map((l) => { const o = el("option", { value: l }, nameOf(l)); o.selected = l === s.pile; return o; }));
    node.append(el("div", { class: "more" }, `Best guess: ${nameOf(s.g.label).toLowerCase()}, ${Math.round(s.g.confidence * 100)}%. Next: ${nameOf(s.g.second).toLowerCase()}. Move it if you read it differently.`, sel));
  }
  return node;
}

function draw(still = false) {
  const from = new Map([...$("piles").querySelectorAll(".slip")].map((n) => [n.dataset.id, n.getBoundingClientRect()]));
  const all = slips(), key = models[state.q].key[state.option], opt = fromLatex(state.option);
  $("options").replaceChildren(...state.options.map((o) => el("button", { type: "button", "aria-pressed": String(o === state.option), onclick: () => { Object.assign(state, { option: o, sorted: false, open: null }); draw(); } },
    el("b", {}, ...maths(fromLatex(o))), el("span", {}, plural((state.only ? 0 : models[state.q].answers.filter((a) => a.option === o).length) + state.added.filter((a) => a.q === state.q && a.option === o).length, "student")))));

  const groups = [...Object.keys(info().mistakes), NONE, UNSURE].map((l) => [l, all.filter((s) => s.pile === l)]).filter(([, list]) => list.length);
  const keyName = nameOf(key).toLowerCase();
  if (!state.sorted) {
    $("headline").replaceChildren(plural(all.length, "student"), " answered ", ...maths(opt));
    $("sub").textContent = key === NONE ? "An answer key has no mistake to name for this one. Do their reasons show one?" : `An answer key gives them all one mistake: ${keyName}. Do their reasons agree?`;
  } else {
    const same = all.filter((s) => s.pile === key).length;
    $("headline").replaceChildren(key === NONE ? `${plural(all.filter((s) => s.pile !== NONE && s.pile !== UNSURE).length, "reason")} of ${all.length} named a mistake` : `${same} of ${all.length} reasons match the answer key`);
    const unsure = all.filter((s) => s.pile === UNSURE).length;
    $("sub").textContent = `${unsure ? `${plural(unsure, "reason was", "reasons were")} too unclear to sort, so ${unsure === 1 ? "it is" : "they are"} yours to read. ` : ""}The highlighted words pushed hardest toward each group; little words like “the” are left out. Open any answer to move it.`;
  }
  $("sortbtn").textContent = state.sorted ? "Mix them again" : "Sort by reason";
  $("sortbtn").disabled = !all.length;
  $("after").hidden = !state.sorted;
  $("raters").checked = state.raters;
  $("raters").parentElement.hidden = state.only;
  $("mine").hidden = !state.added.length;
  $("only").checked = state.only;
  const rated = all.filter((s) => s.rater && s.pile !== UNSURE && !(s.id in state.moved));
  $("score").textContent = state.sorted && state.raters && rated.length ? `Of the ${rated.length} it sorted, Ask Why differs from the raters on ${rated.filter((s) => s.rater !== s.pile).length}. The answer key differs on ${rated.filter((s) => s.rater !== key).length}.` : "";

  $("weaker").hidden = !(state.q === "33472" && state.raters && !state.only);
  $("piles").className = !all.length ? "" : state.sorted ? "sorted" : "loose";
  if (!all.length) $("piles").replaceChildren(el("p", {}, state.only ? "None of your students are on this answer yet. Add their reasons below." : "No student in the test set gave this answer. Add reasons from your own class below."));
  else if (!state.sorted) $("piles").replaceChildren(...all.map(slipNode));
  else $("piles").replaceChildren(...groups.map(([label, list]) => el("section", { class: `pile${label === UNSURE ? " unsure" : ""}` },
    el("header", {}, el("h2", {}, nameOf(label), el("span", {}, String(list.length))),
      el("p", {}, label === NONE ? "A hint such as “I just added them” is not enough. In testing, raters did see a mistake in 21 of the 196 answers put here." : label === UNSURE ? "Too close to call." : `${info().mistakes[label][1]}.`)),
    list.map(slipNode))));

  $("plan").hidden = !state.sorted;
  if (state.sorted) $("planrows").replaceChildren(...groups.map(planRow));
  if (!calm.matches) $("piles").querySelectorAll(".slip").forEach((n, i) => {
    const a = from.get(n.dataset.id), b = n.getBoundingClientRect();
    if (!a || (a.x === b.x && a.y === b.y)) return;
    n.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px)` }, { transform: "none" }], { duration: still ? 200 : 620, delay: still ? 0 : Math.min(i * 14, 350), easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
  });
}

/** "Maya: i added them" gives a name to show and a reason to read. The model never sees the name. */
function named(line) {
  const m = line.match(/^(\p{L}[\p{L}'’.-]*(?: \p{L}[\p{L}'’.-]*){0,2})\s*[:\t]\s*(.+)$/u);
  return m ? { name: m[1], why: m[2] } : { why: line };
}
function who(list) {
  const names = list.filter((s) => s.name).map((s) => s.name);
  return plural(list.length, "student") + (names.length ? `: ${names.join(", ")}${names.length < list.length ? ` and ${list.length - names.length} without a name` : ""}` : "");
}
/** What to do with a group: a first step, and how to tell whether it worked. */
function step(label) {
  const m = info().mistakes[label], usual = info().mistakes[models[state.q].key[state.option]], opt = fromLatex(state.option);
  if (m) return { first: `Teach: ${m[5]}`, then: `Then check: ${m[2]}`, tell: `Right: ${m[3]}. Still there if they write: ${m[4]}` };
  if (label === UNSURE) return { first: "Read these before the lesson and move each one to a group.", then: "Still can’t tell? Treat it like a reason that doesn’t show a mistake.", tell: "" };
  if (!usual) return { first: `Don’t reteach yet. Ask them to show how they got ${opt}.`, then: "This wrong answer has no usual mistake to check for.", tell: "" };
  return { first: "Don’t reteach yet. Ask them to draw this or talk it through:", then: usual[2], tell: `Right: ${usual[3]}. If they write ${usual[4]}, move them to “${usual[0].replace(/[“”]/g, "")}”` };
}
function planRow([label, list]) {
  const s = step(label);
  return el("div", { class: "planrow" }, el("div", {}, el("h3", {}, nameOf(label)), el("p", {}, who(list))),
    el("div", {}, el("p", { class: "q" }, ...maths(s.first)), el("p", { class: "q" }, ...maths(s.then))), el("p", {}, ...maths(s.tell)));
}
function planText() {
  const lines = [`${spoken(info().ask)} (wrong answer: ${spoken(fromLatex(state.option))})`, ""];
  for (const label of [...Object.keys(info().mistakes), NONE, UNSURE]) {
    const list = slips().filter((s) => s.pile === label);
    if (!list.length) continue;
    const s = step(label);
    lines.push(`${nameOf(label)}: ${plural(list.length, "student")}`, ...list.map((a) => `  - ${a.name ? `${a.name}: ` : ""}${a.why}`), ...[s.first, s.then, s.tell].filter(Boolean).map((x) => `  ${spoken(x)}`), "");
  }
  return lines.join("\n");
}

$("pick").append(...Object.entries(QUESTIONS).map(([q, i]) => el("option", { value: q }, i.topic)));
$("pick").addEventListener("change", (e) => choose(e.target.value));
$("sortbtn").addEventListener("click", () => { state.sorted = !state.sorted; state.open = null; draw(); });
$("raters").addEventListener("change", (e) => { state.raters = e.target.checked; draw(true); });
$("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const lines = $("own").value.split("\n").map((s) => s.trim()).filter(Boolean).slice(0, 200);
  if (!lines.length) return $("own").focus();
  state.added.unshift(...lines.map((line) => ({ id: nextId--, q: state.q, option: state.option, ...named(line) })));
  $("own").value = "";
  draw();
  $("headline").scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
});
$("only").addEventListener("change", (e) => { state.only = e.target.checked; state.open = null; draw(); });
$("clear").addEventListener("click", () => { Object.assign(state, { added: [], only: false, open: null }); draw(); });
$("weakbtn").addEventListener("click", async () => { await choose("33474"); if (state.q === "33474") { state.sorted = true; draw(); } });
$("print").hidden = self !== top; // embedded previews block printing
$("print").addEventListener("click", () => window.print());
$("copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText(planText()); b.textContent = "Copied"; } catch { b.textContent = "Copy was blocked, use Print"; }
  setTimeout(() => (b.textContent = "Copy the plan"), 2000);
});

$("tested").innerHTML = `
<h1>It pins fewer wrong diagnoses on students</h1>
<p>We gave Ask Why 639 real wrong answers from 629 students it had never seen. Trained raters had already read each reason and coded the mistake behind it. We compared Ask Why with an answer key, which gives everyone who picked the same option the same mistake.</p>
<h2>Raters found no mistake in the reason, but one was named anyway</h2>
<div class="bars" role="img" aria-label="Out of 282 answers, the answer key 140 and Ask Why 62"><span>Answer key</span><div class="b"></div><b>140 of 282</b><span>Ask Why</span><div class="b us" style="width:44.3%"></div><b>62 of 282</b></div>
<p>This is where the whole gain comes from. When a reason did show a coded mistake, Ask Why got 63 of 357 wrong and the answer key got 61 wrong, so it is no better at telling one mistake from another. It is better at noticing when the reason does not support the diagnosis.</p>
<p>Counting every kind of error, Ask Why was wrong on 125 answers and the key on 201. Averaged over the 15 questions that is 42% fewer errors, with a 95% range of 24% to 59%.</p>
<p>A rule with no model gets part of the way, so against it the gain is smaller: 125 wrong instead of 166. If you follow the key but say “no mistake” whenever the reason has no number or maths word in it, you get 166 wrong. We picked that rule from 32 on other students’ answers, after the main test.</p>
<h2>When it is unsure, it hands the answer back</h2>
<p>We set the cutoff on other students’ answers, aiming for at most 1 wrong in 10. On the 639 new answers it sorted 480 and got 47 wrong. The key got 111 wrong on those same 480. The other 159 go to the teacher. The cutoff was added after the main test, so treat this as a follow-up result.</p>
<h2>How many coded answers a new question needs</h2>
<div id="curve"></div>
<p>We hid most of the coded answers and tried again on nine questions, using only answers from outside the 639. With 100 coded answers Ask Why was wrong on 25% and the answer key on 33%.</p>
<h2>What did not work, and what we have not shown</h2>
<ul>
<li>Our first idea was to name the mistake on a question with no past answers. It was wrong 42% of the time against 30% for an answer key, so we dropped it.</li>
<li>On the ranking score used by the 2025 competition on this data, ours is 0.909 and the winners were a little above 0.948. The test answers are close to theirs but not identical.</li>
<li>It covers 15 questions. Five of them had 21 or fewer test answers, so results for a single question are shaky.</li>
<li>We have not shown that it helps students learn. That needs a classroom trial.</li>
<li>It matches words, so it can miss a “not”. “Because you do not add the numerators” still reads as adding across.</li>
<li>“Reason doesn’t show a mistake” means the sentence did not show one. The student may still have one.</li>
</ul>`;
{ // learning curve, values from results/summary.json
  const n = [25, 50, 100, 200, 400], us = [31.6, 28.4, 24.7, 22.9, 20.3], key = [35.8, 34.2, 32.7, 32.0, 31.8];
  const x = (i) => 60 + i * 150, y = (v) => 240 - v * 5.4;
  const line = (v, c, w) => `<polyline fill="none" stroke="${c}" stroke-width="${w}" points="${v.map((k, i) => `${x(i)},${y(k)}`).join(" ")}"/>` + v.map((k, i) => `<circle cx="${x(i)}" cy="${y(k)}" r="4" fill="${c}"/>`).join("");
  $("curve").innerHTML = `<svg viewBox="0 0 800 290" role="img" aria-label="Error rate falls from 32% with 25 coded answers to 20% with 400 for Ask Why, and from 36% to 32% for the answer key">
  ${[0, 10, 20, 30, 40].map((v) => `<line x1="50" x2="680" y1="${y(v)}" y2="${y(v)}" stroke="#c6cfcc"/><text x="42" y="${y(v) + 5}" text-anchor="end">${v}%</text>`).join("")}
  ${line(key, "#71848e", 2)}${line(us, "#1c2b3a", 3)}
  <text x="676" y="${y(31.8) + 5}">Answer key 32%</text><text x="676" y="${y(20.3) + 5}" font-weight="600">Ask Why 20%</text>
  ${n.map((v, i) => `<text x="${x(i)}" y="262" text-anchor="middle">${v}</text>`).join("")}<text x="360" y="285" text-anchor="middle">Coded answers per question</text></svg>`;
}
function page() {
  const tested = location.hash === "#tested";
  $("sort").hidden = tested; $("tested").hidden = !tested;
  document.querySelectorAll("nav a").forEach((a) => a.hash === (tested ? "#tested" : "#sort") ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
addEventListener("hashchange", page);
page();
choose(state.q);
