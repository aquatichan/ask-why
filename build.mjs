// node build.mjs <out.html>   The whole app as one file that works offline.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
const read = (f, e = "utf8") => readFileSync(new URL(`docs/${f}`, import.meta.url), e);
const data = Object.fromEntries(readdirSync(new URL("docs/data", import.meta.url)).map((f) => [f.slice(0, -5), JSON.parse(read(`data/${f}`))]));
const css = read("style.css").replace(/url\((fonts\/[^)]+)\)/g, (_, f) => `url(data:font/woff2;base64,${read(f, "base64")})`);
const js = ["finder.js", "questions.js", "app.js"].map((f) => read(f).replace(/^import .*$/gm, "").replace(/^export /gm, "")).join("\n");
const safe = (s) => s.replace(/<\/script/gi, "<\\/script");
writeFileSync(process.argv[2], read("index.html")
  .replace("</title>", '</title>\n<meta name="claude:search" content="A teacher tool that sorts a class of wrong maths answers into groups by the reason each student wrote. Pick a question and a wrong answer, press Sort by reason, compare with trained raters, add your own answers and copy a plan. White answer slips on a pale desk with yellow highlighter.">')
  .replace('<link rel="stylesheet" href="style.css">', () => `<style>${css}</style>`)
  .replace('<script type="module" src="app.js"></script>', () => `<script>window.ASK_WHY_DATA=${safe(JSON.stringify(data)).replace(/</g, "\\u003c")}</script><script type="module">${safe(js)}</script>`));
