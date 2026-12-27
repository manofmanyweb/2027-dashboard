// ---- One sentence that ticks things off, and a smaller day for the hard ones ----
const PAST = {__proto__: null, took: "take", ran: "run", swam: "swim", went: "go", ate: "eat", drank: "drink", slept: "sleep", wrote: "write", sent: "send", paid: "pay", bought: "buy", rang: "ring", made: "make", did: "do", got: "get", rode: "ride", had: "have", kept: "keep", spent: "spend", met: "meet", called: "call", cooked: "cook", stretched: "stretch"};
const COUNT = {__proto__: null, a: 1, an: 1, another: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10}, howMany = w => COUNT[w.toLowerCase()] ?? +w;
const FILLER = /^(i|ive|my|the|a|an|today|just|of|to|and|some)$/, N = "(\\d+(?:\\.\\d+)?|an?|another|one|two|three|four|five|six|seven|eight|nine|ten)";
const MOVED = "walked|ran|moved|trained|exercised|swam|cycled|rode|rowed|worked out|did yoga|did pilates|hiked|played";
/** "Walked" and "walk" are the same word here. */
const stemOf = w => PAST[w] ? stemOf(PAST[w]) : w.length > 4 ? w.replace(/(?:ing|ed|es|s)$/, "").replace(/([b-df-hj-np-tv-z])\1$/, "$1").replace(/e$/, "") : w.replace(/([^s])s$/, "$1").replace(/e$/, "");
const wordsOf = t => (t.toLowerCase().replace(/[\u2019']/g, "").match(/[\p{L}\p{N}:]+/gu) || []).filter(w => !FILLER.test(w)).map(stemOf);
/** The one thing in a list whose name has every word you used. Two that fit is a guess, so it's neither. */
function named(list, name, text) { const w = wordsOf(text); if (!w.length) return null; const hit = list.filter(x => { const has = wordsOf(name(x)); return w.every(y => has.includes(y)); }); return hit.length === 1 ? hit[0] : null; }
/** One part of a sentence, if it says something has happened or moved. Gives back what to do and what to say, or null. */
function heard(text) {
  const t = text.trim().replace(/[.!]+$/, "").replace(/^(?:i(?:[\u2019']ve)?|just)\s+(?:just\s+)?/i, ""), d = cursor() > today() ? today() : cursor(), key = iso(d); let m;
  const log = (field, n, most, words, set) => n > 0 ? {go: () => { const x = dayFor(key); x[field] = Math.min(most, set ? n : x[field] + n); }, say: words} : null;
  if ((m = new RegExp(`^(?:(?:had|drank|finished)\\s+)?${N}\\s+(?:more\\s+)?(?:glass(?:es)?(?:\\s+of\\s+water)?|waters?)$`, "i").exec(t))) { const n = Math.round(howMany(m[1])); return log("water", n, 20, `${plural(n, "glass", "glasses")} of water`); }
  if ((m = /^slept\s+(?:for\s+)?(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)?$/i.exec(t) || /^(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|h)\s+(?:of\s+)?sleep$/i.exec(t)) && +m[1] <= 16) return log("sleep", +m[1], 16, `${m[1]} hours\u2019 sleep`, true);
  if ((m = new RegExp(`^(?:${MOVED})\\s+(?:for\\s+)?${N}\\s*(minutes?|mins?|m|hours?|hrs?|h)$`, "i").exec(t))) { const n = Math.round(howMany(m[1]) * (/^h/i.test(m[2]) ? 60 : 1)); return log("move", n, 999, `${plural(n, "minute")} moving`); }
  if ((m = new RegExp(`^(?:${MOVED})\\s+${N}\\s*(?:km|kms|k|kilomet(?:re|er)s?)(?:\\s+in\\s+(\\d+)\\s*(?:minutes?|mins?|m))?$`, "i").exec(t))) { const n = howMany(m[1]), min = +(m[2] || 0); return n > 0 && n <= 500 ? {go: () => { const x = dayFor(key); x.km = Math.min(500, Math.round(((x.km || 0) + n) * 10) / 10); x.move = Math.min(999, x.move + min); }, say: `${n} km${min ? ` in ${min} minutes` : ""}`} : null; }
  if ((m = new RegExp(`^read\\s+${N}\\s+pages?$`, "i").exec(t))) { const n = Math.round(howMany(m[1])); return log("pages", n, 999, plural(n, "page")); }
  if ((m = /^(?:(?:i[\u2019']?m\s+)?feeling|felt|mood)\s+(rough|flat|fine|good|great)$/i.exec(t))) return log("mood", FEEL.mood.findIndex(x => x.toLowerCase() === m[1].toLowerCase()), 5, `feeling ${m[1].toLowerCase()}`, true);
  if (/^(?:it[\u2019']?s\s+(?:been\s+)?)?(?:a\s+)?rough day$/i.test(t) && key === iso(today()) && !peek(key).easy) return {go: () => ease(), say: "a smaller day"};
  if ((m = /^(?:move|push|shift)\s+(.+?)\s+(?:back\s+)?to\s+(.+)$/i.exec(t) || /^(.+?)\s+(?:(?:is|has|was|got)\s+)?(?:been\s+)?(?:moved|pushed|shifted)\s+(?:back\s+)?to\s+(.+)$/i.exec(t))) return shiftTo(m[1], m[2], d);
  m = /^(?:done|finished|ticked(?:\s+off)?|did)\s+(.+)$/i.exec(t) || /^(.+?)\s+(?:is\s+|are\s+)?(?:done|finished|ticked(?:\s+off)?)$/i.exec(t); const first = t.split(/\s+/)[0].toLowerCase(), was = PAST[first] || /[a-z]{3}ed$/.test(first); if (!m && !was) return null;
  const what = m ? m[1] : t, h = named(plan.habits.filter(x => !x.days[key]), x => x.name, what); if (h) return {go: () => h.days[key] = 1, say: h.name};
  const top = named(peek(key).top.filter(x => x.t && !x.d), x => x.t, what); if (top) return {go: () => top.d = true, say: top.t};
  const b = named(blocksOn(d).filter(x => !x.all && !x.did[key]), x => x.title, what); if (b) return {go: () => b.did[key] = 1, say: b.title};
  const job = named(plan.tasks.filter(x => x.at !== "done"), x => x.t, what); return job ? {go: () => { stage(job, "done"); repeats(); }, say: job.t} : null;
}
/** "Gym moved to 6" keeps the half of the day it was in. "Friday 3pm" changes both. */
function shiftTo(what, when, d) {
  const from = iso(d), b = named(plan.blocks.filter(x => !x.weekly && x.date >= from).sort((x, y) => x.date < y.date ? -1 : 1).filter((x, i, a) => a.findIndex(y => y.title === x.title) === i), x => x.title, what);
  if (!b) { const w = named(plan.blocks.filter(x => x.weekly), x => x.title, what); return w ? {go: () => {}, no: true, say: `${w.title} is on every week, so change it in Week`} : null; }
  const c = /^(?:(.*?)\s*)(?:at\s+)?(\d{1,2})(?:[:.](\d\d))?\s*(am|pm)?$/i.exec(when.trim()), date = c ? c[1].trim() : when.trim(); let start = b.start, day = b.date;
  if (c) { let h = +c[2]; const x = +(c[3] || 0); if (h > 23 || x > 59) return null; if (c[4]) h = h % 12 + (/p/i.test(c[4]) ? 12 : 0); else if (h < 12 && b.start >= 720 || h < 6) h += 12; start = Math.round((h * 60 + x) / 30) * 30; }
  if (date) { const [rest, k] = whenIn(date); if (!k || rest.trim()) return null; day = k; }
  if (start < FIRST || start + b.len > LAST) return null;
  return {go: () => { b.start = start; b.date = day; b.all = b.all && !c; b.did = {}; }, say: `${b.title} is now ${day === iso(today()) ? "" : nearDay(day).replace(/^T(?=od|om)/, "t") + (c || !b.all ? ", " : "")}${b.all && !c ? "" : clock(start)}`.trim()};
}
/** Takes what it understood out of a line, does it, and gives back what's left for the usual sorting. */
function tell(line) {
  const parts = line.split(/(\s*,\s*(?:and\s+|then\s+)?|\s+and\s+|\s+then\s+)/i), said = []; let rest = "", gap = "";
  for (let i = 0; i < parts.length; i += 2) { const got = parts[i].trim() && heard(parts[i]); if (got) { got.go(); index = null; said.push(got.say); gap = ""; } else if (parts[i].trim()) { rest += (rest && gap) + parts[i]; gap = parts[i + 1] || ""; if (parts[i + 2] !== undefined && heard(parts[i + 2])) { rest += "\n"; gap = ""; } } }
  return said.length ? {said, rest: rest.split("\n").map(x => x.trim()).filter(Boolean)} : null;
}
/** A rough day: three small things. Whatever else you'd planned waits for tomorrow, and your runs hold. */
function ease() {
  const now = today(), key = iso(now), x = dayFor(key), open = x.top.filter(t => t.t && !t.d), later = open.slice(1), next = iso(shift(now, 1));
  const small = [open[0], ...["Ten minutes outside", "An early night"].map(t => ({t, d: false}))].filter(Boolean); x.easy = true;
  x.top = [...x.top.filter(t => t.d), ...small].slice(0, 3); while (x.top.length < 3) x.top.push({t: "", d: false});
  for (const t of later) { const free = dayFor(next).top.find(y => !y.t); if (free) free.t = t.t; else plan.dump.unshift(t.t); }
  for (const t of plan.tasks) if (t.by && t.by <= key && t.at !== "done" && !t.again) t.by = next;
}
function drawEase() {
  const key = iso(today()), on = !!peek(key).easy, here = iso(cursor()) === key; let box = $("#ease"); if (!box) $("#check").append(box = el("div", {id: "ease"}));
  box.hidden = !here || gated(); box.replaceChildren(...on ? [el("p", {textContent: "Small day. Your runs are safe."}), act("Back to a full day", () => { dayFor(key).easy = false; commit(); })] : [act("Rough day?", () => {
    const old = structuredClone(plan); ease(); commit(); toast("Three small things today. The rest is on tomorrow.", () => { Object.assign(plan, old); }); }), el("p", {textContent: "Shrinks today to three small things."})]);
}
/** Light and dark change over in a wave, from the switch outwards. */
let washing = false;
function wash(change) {
  if (still.matches || !document.startViewTransition || washing) return change();
  const dark = plan.look === "white", W = innerWidth, H = innerHeight, steps = 48, rise = Math.min(90, W * .12);
  const edge = (x, k) => { const pts = []; for (let i = 0; i <= steps; i++) { const y = i / steps; pts.push(`${(x + Math.sin(y * Math.PI * 3 + k) * rise * Math.sin(Math.max(0, Math.min(1, (W - x + rise) / (W + rise * 2))) * Math.PI)).toFixed(1)}px ${(y * H).toFixed(1)}px`); } return `polygon(${pts.join(",")},${W + rise * 2}px ${H}px,${W + rise * 2}px 0px)`; };
  washing = true; document.documentElement.classList.add("wash"); const v = document.startViewTransition(change), end = () => { washing = false; document.documentElement.classList.remove("wash"); };
  v.ready.then(() => document.documentElement.animate({clipPath: Array.from({length: 13}, (_, i) => edge(W + rise - (W + rise * 2) * i / 12, i * .55 * (dark ? 1 : -1)))}, {duration: 900, easing: "cubic-bezier(.45,.05,.25,1)", pseudoElement: "::view-transition-new(root)"})).catch(() => {}); v.finished.then(end, end);
}
/** On the landing page, how long until the year starts. */
function drawTogo() { const n = days(new Date(), new Date(YEAR, 0, 1)), box = $("#togo"); box.hidden = !gated() || n < 1; box.textContent = n === 1 ? "2027 starts tomorrow." : `2027 starts in ${n} days.`; }
