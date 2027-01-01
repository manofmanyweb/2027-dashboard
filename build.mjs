// Puts the files in code/ together as one page.   node build.mjs   writes index.html. Nothing to install beyond Node 18.
//   node build.mjs --out my-dashboard.html   writes somewhere else
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), at = process.argv.indexOf("--out");
const out = at > 0 && process.argv[at + 1] ? path.resolve(process.argv[at + 1]) : path.join(HERE, "index.html");
const read = f => fs.readFileSync(path.join(HERE, "code", f), "utf8");
const TYPES = {".woff2": "font/woff2", ".svg": "image/svg+xml", ".webp": "image/webp"};
const inside = f => `data:${TYPES[path.extname(f)]};base64,${fs.readFileSync(path.join(HERE, "code/assets", f)).toString("base64")}`;
const put = (text, parts) => Object.entries(parts).reduce((t, [k, v]) => t.split(`/*${k}*/`).join(v), text);
const safe = s => s.replaceAll("</", "<\\/");

const css = put(read("style.css"), {WIDE: inside("type-wide.woff2"), TALL: inside("type-tall.woff2"), DOTS: inside("type-dots.woff2"), FONT: inside("hanken-grotesk-latin-wght-normal.woff2"), MONO: inside("mom-monogram-black.svg"), WORD: inside("mom-wordmark-black.svg")});
const js = put(read("app.js").replace("/*PICS*/{}/**/", JSON.stringify(Object.fromEntries(fs.readdirSync(path.join(HERE, "code/assets/goals")).filter(f => f.endsWith(".webp")).sort().map(f => [f.slice(0, -5), inside("goals/" + f)])))), {ASKS: read("asks.js"), GLASS: ["glass", "objects", "live", "tiles", "says", "tasks", "cal", "nudge", "talk", "train", "bridge"].map(f => read(f + ".js")).join("")});
const settings = JSON.parse(read("settings.json"));
fs.writeFileSync(out, put(read("index.html"), {CSS: css, HEAD: `<link rel="icon" href="${inside("mom-monogram-black.svg")}">`, DATA: safe(JSON.stringify(settings.data, null, 1)), BUILD: safe(JSON.stringify(settings.build)), JS: js}));
console.log(`Wrote ${out}. Open it in a browser.`);
