// node tests/click.mjs <address>   Uses every control the way a teacher would.
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire("/")("playwright");
const browser = await chromium.launch(), ctx = await browser.newContext({ permissions: ["clipboard-read", "clipboard-write"], reducedMotion: "reduce" });
const p = await ctx.newPage(), errors = [], calls = [];
p.on("pageerror", (e) => errors.push(e.message));
p.on("request", (r) => calls.push(r.url()));
await p.goto(process.argv[2]); await p.waitForSelector(".slip");
const heading = () => p.innerText("#headline");
for (const q of await p.$$eval("#pick option", (o) => o.map((x) => x.value))) {
  await p.selectOption("#pick", q);
  await p.waitForFunction((v) => document.querySelector("#pick").value === v && document.querySelector("#sortbtn").textContent === "Sort by reason", q);
  await p.waitForSelector("#sort:not([aria-busy])"); await p.waitForTimeout(60);
  for (let i = 0; i < await p.locator("#options button").count(); i++) {
    await p.locator("#options button").nth(i).click();
    const n = await p.locator(".slip").count();
    if (!n) continue;
    await p.click("#sortbtn");
    assert.equal(await p.locator(".slip").count(), n, `${q}: sorting lost answers`);
    assert.equal(await p.locator(".planrow").count(), await p.locator(".pile").count());
    assert.ok(!/undefined|NaN|\\frac|[{}]/.test(await p.innerText("#sort")), `${q}: broken text`);
    await p.click("#sortbtn");
  }
}
await p.selectOption("#pick", "33472"); await p.waitForTimeout(100);
const before = await p.locator(".slip").count(); calls.length = 0;
await p.fill("#own", "i added 1 and 2 and then 3 and 5\n<img src=x onerror=alert(1)>\n"); await p.click("#add button");
assert.equal(await p.locator(".slip").count(), before + 2);
assert.equal(calls.length, 0, "typed answers caused a network request");
await p.click("#sortbtn");
assert.ok((await p.locator(".pile", { hasText: "Added across" }).innerText()).includes("i added 1 and 2 and then 3 and 5"));
await p.click(".unsure .slip button"); await p.selectOption(".more select", "Adding across");
assert.match(await p.innerText("#planrows"), /Added across/);
await p.check("#raters"); assert.match(await p.innerText("#score"), /answer key differs/);
await p.click("#copy"); assert.match(await p.evaluate(() => navigator.clipboard.readText()), /Added across: \d+ students[\s\S]*Then check: 1\/2 \+ 1\/4/);
await p.click("#clear"); assert.equal(await p.locator(".slip").count(), before);
await p.fill("#own", "Maya: i added the tops and then i added the bottoms\nleo b: dunno\nbecause 1+2=3 and 3+5=8"); await p.click(".addrow button"); await p.check("#only");
assert.equal(await p.locator(".slip").count(), 3); assert.match(await p.innerText("#planrows"), /Maya/); assert.match(await p.innerText("#planrows"), /leo b/);
assert.ok(!(await p.locator(".slip mark").allInnerTexts()).includes("Maya:"), "a name was read as part of the reason");
await p.click("#clear"); await p.check("#raters"); await p.click("#weakbtn"); await p.waitForSelector("#sort:not([aria-busy])"); await p.waitForTimeout(100); assert.match(await heading(), /reasons match|named a mistake/);
await p.selectOption("#pick", "33472"); await p.waitForTimeout(150); await p.click("#sortbtn"); assert.match(await p.locator(".planrow", { hasText: "Reason doesn’t show" }).innerText(), /Don’t reteach yet[\s\S]*move them to “Added across”/);
await p.click("nav a:last-child"); await p.waitForSelector("#tested h1"); await p.click(".name"); await p.waitForSelector("#sort");
// On a slow connection: the old class can't be sorted under the new name, the last pick wins, and a failed load says so.
if (process.argv[2].startsWith("http")) {
  const s = await ctx.newPage(); s.on("pageerror", (e) => errors.push(e.message));
  await s.route("**/data/*.json", async (r) => { const u = r.request().url(); if (u.includes("89443")) return r.abort(); await new Promise((f) => setTimeout(f, u.includes("31774") ? 900 : 300)); await r.continue(); });
  await s.goto(process.argv[2]); await s.waitForSelector(".slip");
  await s.selectOption("#pick", "31774"); assert.ok(await s.$eval(".desk", (d) => d.inert), "the old class can still be pressed while the new one loads");
  await s.selectOption("#pick", "31777"); await s.waitForTimeout(1300);
  assert.equal(await s.inputValue("#pick"), "31777"); assert.match(await s.innerText("#ask"), /120 counters/); assert.equal(await s.$eval(".desk", (d) => d.inert), false);
  const asked = await s.innerText("#ask");
  await s.selectOption("#pick", "89443"); await s.waitForTimeout(300);
  assert.match(await s.innerText("#sub"), /did not load/); assert.equal(await s.inputValue("#pick"), "31777"); assert.equal(await s.innerText("#ask"), asked);
}
assert.deepEqual(errors, []);
console.log("every control works, no errors");
await browser.close();
