"use strict";
/*ASKS*/
const SOURCE = document.documentElement.outerHTML; // the page as it arrived, so it can be saved again with your plan inside
const $ = (s, r = document) => r.querySelector(s);
/** Text only ever goes in as text, so a pasted plan can't carry markup. */
function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) k in n && k !== "role" ? n[k] = v : n.setAttribute(k, v);
  n.append(...kids.filter(k => k != null));
  return n;
}
const MINE = (() => { try { return JSON.parse(document.getElementById("mine").textContent); } catch { return null; } })(); // the plan inside a saved copy
const ASKED = (() => { try { return JSON.parse(document.getElementById("asks").textContent); } catch { return []; } })(); // changes their own AI left in the file
const KEY = MINE?.id ? `mom-2027-${MINE.id}` : BUILD.key || "mom-2027", YEAR = 2027;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const AREAS = ["Health", "Mind", "Work", "Money", "Love", "Family", "Fun", "Learning"], FIRST = 360, LAST = 1320; // the week runs 6am to 10pm
const LOOKS = {__proto__: null, white: ["White", "#EDEDED", "#121212"], navy: ["Navy", "#0D1626", "#FFFFFF"], black: ["Black", "#090909", "#FFFFFF"], smoke: ["Smoke", "#3D3D3D", "#FFFFFF"]};
const TYPES = {__proto__: null, wide: ["Wide"], tall: ["Tall"], dots: ["Dots"]};
// Fire burns on the charts only. Buttons and ticks stay black and white.
const FIRE = {dark: ["#7E1206", "#FF4A12", "#FFC078"], white: ["#FF9C4A", "#F2470E", "#B81C04"]}, fire = () => plan.accent === "fire" && FIRE[plan.look === "white" ? "white" : "dark"];
const ACCENTS = {__proto__: null, fire: ["Fire", ""], ink: ["No colour", ""], ember: ["Ember", "#F2703D"], gold: ["Gold", "#E5B443"], sea: ["Sea", "#56A8D1"], rose: ["Rose", "#E57F95"], lilac: ["Lilac", "#A793E0"]};
const HEX = /^#[0-9a-f]{6}$/i;
const accent = () => HEX.test(plan.accent) ? plan.accent : ACCENTS[plan.accent]?.[1] || LOOKS[plan.look][2];
/** Black or white, whichever reads on this colour. */
const onto = c => { const [r, g, b] = [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2); return .2126 * r + .7152 * g + .0722 * b > .3 ? "#14171A" : "#FFFFFF"; };
const CARDS = {__proto__: null, water: "Water", sleep: "Sleep", "move-w": "Move", train: "Training", reading: "Reading", plan: "Run sheet", top: "Three that matter", dump: "Get it down", life: "Balance", habits: "Habits", check: "Mood and energy", since: "Days without", money: "Money", aims: "Goals", counts: "Counting", board: "Photos", line: "One line"};
const shown = id => !plan.hide.includes(id);
const GOALS = {
  "Run a half marathon": ["Run 5 km without stopping", "Run three times a week", "Run 10 km", "Run 16 km", "Race day"],
  "Get strong": ["Book the first session", "Train twice a week for a month", "Learn the five big lifts", "Lift your own body weight"],
  "Save $10k": ["Open the account", "Set up a weekly transfer", "Reach $2.5k", "Reach $5k", "Reach $10k"],
  "Read 12 books": ["Pick the first three", "Read ten pages tonight", "Finish three", "Finish six", "Finish twelve"],
  "Start the side project": ["Write down the idea", "Talk to five people", "Build the first version", "Put it online"],
  "Take the big trip": ["Pick the place", "Set the budget", "Book flights", "Book the first week"],
  "Learn a language": ["Choose the course", "Learn 100 words", "Hold a five-minute chat", "Watch a film in it"],
  "See more of my people": ["Write the list", "Book one dinner a month", "Plan a weekend away"],
};
/** Pictures for goals, kept inside the file: grey, 16 to 9, and coloured by the theme. */
const GOALPICS = /*PICS*/{}/**/, PIC_NAMES = {__proto__: null, run: "Runner", strong: "Barbell", swim: "Swimmer", money: "Savings", build: "Sketch", read: "Books", talk: "Caf\u00e9", people: "Friends", trip: "Plane wing", home: "Home", food: "Kitchen", road: "Open road"};
const HINTS = [["money", /\$|\b(sav(e|ing)|debt|deposit|invest|budget|money|mortgage|pay off|earn)/i], ["read", /\b(read|novels?|library)\b|\d+ books|write a book/i], ["swim", /\b(swim|surf|sail|dive|diving|ocean|triathlon)/i], ["run", /\b(run|running|marathon|jog|parkrun|half)\b|\d ?km?\b/i], ["strong", /\b(strong|strength|gym|lift|muscle|weights?|fit|fitness|train|bench|pull-?ups?)\b/i], ["talk", /\b(language|italian|spanish|french|japanese|german|mandarin|korean|speak|fluent)\b/i], ["trip", /\b(trip|travel|holiday|fly|flights?|japan|italy|europe|abroad|overseas|weeks? in|visit)\b/i], ["people", /\b(people|friends?|family|mum|dad|parents?|kids?|partner|wedding|date|call)\b/i], ["home", /\b(home|house|apartment|renovat\w*|garden|kitchen reno|move out|declutter|room)\b/i], ["food", /\b(cook\w*|eat|eating|food|meals?|diet|protein|sugar|drink\w*|alcohol)\b/i], ["build", /\b(project|launch|business|start|build|job|promotion|career|app|website|side|make|write|studio)\b/i]];
const OWN_PIC = /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/;
const picOf = g => g.pic === "none" ? "" : OWN_PIC.test(g.pic) ? g.pic : GOALPICS[g.pic] || GOALPICS[HINTS.find(([, re]) => re.test(g.name))?.[0] || "road"] || "";
/** A picture in the theme's colours. How far along the goal is decides how much of it has colour. */
function picture(src, part, key) {
  const img = () => el("img", {src, alt: "", draggable: false}), to = Math.round(part * 100);
  return el("div", {className: `pic${to > 0 && to < 100 ? " part" : ""}`, "aria-hidden": "true"}, img(), glide(el("span", {}, img()), key, to, v => ({clipPath: `inset(0 ${100 - v}% 0 0)`})), glide(el("i"), key + "i", to, v => ({left: `${v}%`})));
}
const HABITS = ["Walk outside", "Read before bed", "No screens after 9:30", "Lift weights", "Stretch", "Meditate", "Cook dinner", "Call someone", "No spending", "In bed by 10:30"];
const query = new URLSearchParams(location.search);

// ---- The day. ?date=2027-06-14 shows any other one. ----
let demo = false; // the landing page shows a made-up plan part-way through the year
function today() {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(query.get("date") || (demo ? "2027-05-13" : ""));
  const d = m ? new Date(+m[1], m[2] - 1, +m[3]) : new Date();
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const days = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
const shift = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const monthOf = d => d.getFullYear() < YEAR ? 0 : d.getFullYear() > YEAR ? 11 : d.getMonth();

// ---- The plan ----
const ALL = () => [1, 1, 1, 1, 1, 1, 1], WDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"], dateOf = k => new Date(k + "T00:00"), dow = d => (d.getDay() + 6) % 7;
const fresh = () => ({
  v: 2, id: Math.random().toString(36).slice(2, 10), at: 0, name: "", look: "white", accent: "fire", type: "tall", tiles: BOARD(), board: [],
  remind: {am: "07:30", pm: "20:30", early: 10}, letter: {text: "", sealed: ""}, days: {}, carried: "", blocks: [], tasks: [], dump: [], goals: [], reviews: {}, water: 8, rest: 8, move: 30, pages: 20, budget: 0, race: {name: "", date: ""}, spends: [], book: "", shelf: [], quits: [], notes: [], word: "", wordline: "", hide: [], calm: false, glass: 62, round: 24,
  habits: [{name: "Walk outside", on: ALL(), days: {}}, {name: "Lift weights", on: [1, 0, 1, 0, 1, 0, 0], days: {}}, {name: "No screens after 9:30", on: ALL(), days: {}}],
  numbers: [{name: "Books read", now: 0, target: 12, step: 1}, {name: "Kilometres run", now: 0, target: 500, step: 5}, {name: "Dollars saved", now: 0, target: 5000, step: 100}],
});
const str = (v, n) => typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, n) : "";
const num = (v, d, max = 1e7) => Number.isFinite(+v) && +v >= 0 && v !== "" && v !== null ? Math.min(+v, max) : d;
const list = v => Array.isArray(v) ? v : [];
const DAY = /^\d{4}-\d\d-\d\d$/, timeOf = (v, d) => v === "" || TIME.test(v) ? v : d;
/** Which weekdays a habit is for: seven flags, or names such as "mon". Nothing chosen means every day. */
function weekdays(v) { const a = list(v), on = WDAYS.map((w, i) => a.length === 7 && a.every(x => typeof x !== "string") ? +!!a[i] : +a.some(x => String(x).toLowerCase().startsWith(w))); return on.some(Boolean) ? on : ALL(); }
/** Whatever comes from storage, a file or a pasted plan ends up in this shape or is left out. */
function clean(p) {
  const base = fresh();
  if (!p || typeof p !== "object") return base;
  const habits = list(p.habits).map(h => typeof h === "string" ? {name: h} : h).filter(h => h && str(h.name, 40)).slice(0, 5)
    .map(h => ({name: str(h.name, 40), cue: str(h.cue, 60), on: weekdays(h.on), days: Object.fromEntries(Object.keys(h.days || {}).filter(k => DAY.test(k)).map(k => [k, 1]))}));
  const numbers = list(p.numbers).filter(n => n && str(n.name, 40)).slice(0, 4)
    .map(n => ({name: str(n.name, 40), now: num(n.now, 0), target: num(n.target, 10) || 10, step: num(n.step, 1) || 1}));
  const task = t => ({t: str(t && t.t, 90), d: !!t && t.d === true});
  const keyed = (o, f) => Object.fromEntries(Object.entries(o && typeof o === "object" ? o : {}).filter(([k, v]) => DAY.test(k) && v && typeof v === "object").slice(-800).map(([k, v]) => [k, f(v)]));
  const daysIn = keyed(p.days, v => ({top: [0, 1, 2].map(i => task(list(v.top)[i])), water: Math.min(20, Math.round(num(v.water, 0))), sleep: Math.min(16, num(v.sleep, 0)), move: Math.min(999, Math.round(num(v.move, 0))), pages: Math.min(999, Math.round(num(v.pages, 0))), mood: Math.min(5, Math.round(num(v.mood, 0))), energy: Math.min(5, Math.round(num(v.energy, 0))), focus: Math.min(1440, Math.round(num(v.focus, 0))), line: str(v.line, 240), ...num(v.km, 0) && {km: Math.min(500, Math.round(num(v.km, 0) * 10) / 10)}, ...v.easy === true && {easy: true}}));
  const blocks = list(p.blocks).filter(b => b && str(b.title, 60) && DAY.test(b.date)).slice(0, 600).map(b => {
    const start = Math.max(FIRST, Math.min(LAST - 30, Math.round(num(b.start, 540) / 30) * 30));
    return {title: str(b.title, 60), date: b.date, start, len: Math.max(30, Math.min(LAST - start, Math.round(num(b.len, 60) / 30) * 30)), weekly: b.weekly === true, all: b.all === true, did: Object.fromEntries(Object.keys(b.did || {}).filter(k => DAY.test(k)).slice(-400).map(k => [k, 1]))};
  });
  const tasks = list(p.tasks).filter(t => t && str(t.t, 90)).slice(0, MOST).map(t => ({t: str(t.t, 90), project: str(t.project, 30), at: STAGES[t.at] ? t.at : "todo", hi: t.hi === true, by: DAY.test(t.by) ? t.by : "", on: DAY.test(t.on) ? t.on : "", note: typeof t.note === "string" ? t.note.slice(0, 400) : "", again: AGAIN[t.again] ? t.again : "", was: str(t.was, 24), day: Math.min(31, Math.round(num(t.day, 0)))}));
  const goals = list(p.goals).filter(g => g && str(g.name, 60)).slice(0, 12).map(g => ({name: str(g.name, 60), why: str(g.why, 120), by: Math.min(11, Math.round(num(g.by, 11))), ...(g.pic === "none" || typeof g.pic === "string" && Object.hasOwn(PIC_NAMES, g.pic) || OWN_PIC.test(g.pic) && g.pic.length < 3e5) && {pic: g.pic},
    steps: list(g.steps).map(s => typeof s === "string" ? {t: s} : s).filter(s => s && str(s.t, 90)).slice(0, 12).map(task)}));
  const reviews = keyed(p.reviews, v => ({rates: AREAS.map((_, i) => Math.min(10, Math.round(num(list(v.rates)[list(v.rates).length === 6 ? [2, 9, 0, 1, 3, 9, 4, 5][i] : i], 0)))), focus: str(v.focus, 90), well: str(v.well, 400), change: str(v.change, 400)}));
  const between = (v, d, a, b) => Math.max(a, Math.min(b, Math.round(num(v, d)))), long = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
  return {v: 2, id: /^[a-z0-9]{4,12}$/.test(p.id) ? p.id : base.id, at: num(p.at, 0, 1e15), name: str(p.name, 24), type: TYPES[p.type] ? p.type : base.type, accent: !p.type && p.accent === "ink" ? base.accent : ACCENTS[p.accent] || HEX.test(p.accent) ? p.accent : base.accent,
    board: list(p.board).filter(x => typeof x === "string" && /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(x) && x.length < 4e5).slice(0, 6), look: LOOKS[p.look] ? p.look : base.look, tiles: Array.isArray(p.tiles) ? tilesOf(p.tiles) : base.tiles,
    remind: {am: timeOf(p.remind?.am, base.remind.am), pm: timeOf(p.remind?.pm, base.remind.pm), early: between(p.remind?.early, 10, 0, 60)}, letter: {text: long(p.letter?.text, 4000), sealed: DAY.test(p.letter?.sealed) ? p.letter.sealed : ""},
    days: daysIn, carried: DAY.test(p.carried) ? p.carried : "", blocks, tasks, dump: list(p.dump).map(x => str(x, 90)).filter(Boolean).slice(0, 40), goals, reviews, water: between(p.water, 8, 1, 12), rest: between(p.rest, 8, 4, 12), move: between(p.move, 30, 5, 600), pages: between(p.pages, 20, 1, 500), budget: num(p.budget, 0), race: DAY.test(p.race?.date) && str(p.race?.name, 40) ? {name: str(p.race.name, 40), date: p.race.date} : base.race, book: str(p.book, 80), word: str(p.word, 24), wordline: str(p.wordline, 120),
    spends: list(p.spends).filter(x => x && DAY.test(x.date) && num(x.n, 0)).slice(-2000).map(x => ({t: str(x.t, 40) || "Something", n: num(x.n, 0), date: x.date})), shelf: list(p.shelf).filter(x => x && str(x.t, 80) && DAY.test(x.date)).slice(-200).map(x => ({t: str(x.t, 80), date: x.date})),
    quits: list(p.quits).filter(x => x && str(x.name, 40)).slice(0, 6).map(x => ({name: str(x.name, 40), since: DAY.test(x.since) ? x.since : iso(today())})), notes: list(p.notes).filter(x => x && (x.title || x.text)).slice(0, 60).map(x => ({title: long(x.title, 80), text: long(x.text, 6000)})), hide: list(p.hide).filter(x => CARDS[x]), calm: p.calm === true, glass: between(p.glass, 62, 20, 95), round: between(p.round, 24, 0, 36),
    habits: Array.isArray(p.habits) ? habits : base.habits, numbers: Array.isArray(p.numbers) ? numbers : base.numbers, asked: list(p.asked).filter(x => typeof x === "string" && x.length < 40).slice(-1000)};
}
let canSave = true, plan, news = 0;
const gated = () => document.body.classList.contains("gated");
/** What this browser holds, or what the saved copy carries, whichever is newer. */
function load() {
  let kept = null; try { kept = JSON.parse(localStorage.getItem(KEY)); } catch {}
  const p = clean(MINE && !(kept?.at >= MINE.at) ? MINE : kept); if (ASKED.length) { news = Math.max(news, applyAsks(p, ASKED)); return clean(p); } return p;
}
function save() {
  if (gated()) return true;
  repeats(); plan.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(plan)); return true; } catch { canSave = false; return false; }
}
function flag(name, value) {
  try { if (value === undefined) return localStorage.getItem(`${KEY}-${name}`); localStorage.setItem(`${KEY}-${name}`, value); } catch { return null; }
}
const plural = (n, one, many = one + "s") => `${n} ${n === 1 ? one : many}`;
function tidy(n) { return n >= 1e3 ? `${+(n / 1e3).toFixed(2)}k` : String(+n.toFixed(1)); }
function photo(src) {
  const img = el("img", {alt: "", loading: "lazy", decoding: "async", src});
  img.onerror = () => img.remove(); // offline: the words carry the tile
  return img;
}

// ---- Movement ----
// Each moving thing remembers where it was, so a redraw carries on from there. On arrival everything starts from nothing.
const last = {}, less = matchMedia("(prefers-reduced-motion: reduce)"), still = {get matches() { return less.matches || plan?.calm; }};
let arriving = true;
const was = (key, to) => { const p = key in last ? last[key] : arriving ? 0 : to; last[key] = to; return p; };
function glide(el, key, to, frame, ms = 800) {
  const p = was(key, to); Object.assign(el.style, frame(to));
  if (p !== to && !still.matches) el.animate([frame(p), frame(to)], {duration: ms, easing: "cubic-bezier(.2,.8,.2,1)"});
  return el;
}
/** Numbers roll to their new value. */
function roll(el, key, to, show = String) {
  const p = was(key, to), stay = p === to || still.matches, turn = el.turn = (el.turn || 0) + 1; el.textContent = show(stay ? to : p); if (stay) return el;
  const t0 = performance.now(), whole = Number.isInteger(to) && Number.isInteger(p);
  const step = t => { if (el.turn !== turn) return; /* a newer count has taken over */ const k = Math.min(1, Math.max(0, (t - t0) / 900)), v = p + (to - p) * (1 - (1 - k) ** 3); el.textContent = k < 1 ? show(whole ? Math.round(v) : Math.round(v * 2) / 2) : show(to); if (k < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step); return el;
}
function sparks(at, colour, n = 12) {
  if (still.matches || !at) return;
  const r = at.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  for (let i = 0; i < n; i++) {
    const s = el("i", {className: "spark", style: `left:${x - 4}px;top:${y - 4}px;background:${Array.isArray(colour) ? colour[i % colour.length] : colour}`}), a = i / n * 6.283 + i % 3 * .3, d = (n > 20 ? 90 : 34) + i * 37 % (n > 20 ? 150 : 40);
    document.body.append(s);
    s.animate([{transform: "none", opacity: 1}, {transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + (n > 20 ? 60 : 12)}px) scale(.2)`, opacity: 0}], {duration: n > 20 ? 1300 : 650, easing: "cubic-bezier(.1,.7,.3,1)"}).onfinish = () => s.remove();
  }
}
/** A ring runs out from a plus or minus as it's pressed. */
addEventListener("click", e => { const b = e.target.closest?.(".stepper button"); if (b && !still.matches) b.animate([{scale: .82, boxShadow: `0 0 0 0 ${accent()}`}, {scale: 1.06, offset: .35}, {scale: 1, boxShadow: "0 0 0 22px transparent"}], {duration: 520, easing: "ease-out"}); }, true);
let toastTimer;
function toast(text, undo) {
  const t = $("#toast"); t.replaceChildren(el("span", {textContent: text}), ...undo ? [el("button", {type: "button", textContent: "Undo", onclick: () => { undo(); commit(); t.classList.remove("up"); }})] : []);
  t.classList.add("up"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("up"), 5000);
}

/*GLASS*/
// ---- Drawing ----
function drawLook() {
  const root = document.documentElement, c = accent(); root.dataset.look = plan.look; root.dataset.type = plan.type; root.toggleAttribute("data-fire", !!fire()); (fire() || []).forEach((h, i) => root.style.setProperty(`--c${i + 1}`, h)); if (!fire()) for (const i of [1, 2, 3]) root.style.removeProperty(`--c${i}`); relay(); sky2(); root.style.setProperty("--accent", c); [...meshOf(), ...meshOf(true)].forEach((h, i) => root.style.setProperty(`--m${i + 1}`, h)); const f = fire(); root.style.setProperty("--pl", plan.accent === "ink" ? "#F1F1F1" : f ? FIRE.dark[2] : `color-mix(in oklab, ${c} 62%, #fff)`); root.style.setProperty("--ps", plan.accent === "ink" ? "#161616" : f ? "#5A0E04" : `color-mix(in oklab, ${c} 38%, #06080c)`); root.style.setProperty("--pm", plan.accent === "ink" ? "#8a8a8a" : f ? "#FF4A12" : c); root.style.setProperty("--on", plan.accent === "ink" ? LOOKS[plan.look][1] : onto(c));
  $("#mode").setAttribute("aria-checked", String(plan.look !== "white"));
  for (const b of document.querySelectorAll(".looks button")) b.setAttribute("aria-checked", String(b.dataset.id === plan.look));
  $("meta[name=theme-color]").content = LOOKS[plan.look][1]; root.classList.toggle("calm", !!plan.calm); if (plan.calm) $(".comet")?.remove(); wake(); root.style.setProperty("--g", plan.glass + "%"); root.style.setProperty("--round", plan.round + "px");
  for (const id in CARDS) { const card = $("#" + id), head = $("header", card); card.hidden = !shown(id); if (!$("svg", head)) $("h2", head).prepend(SVG("svg", {viewBox: "0 0 24 24", class: "ic", "aria-hidden": "true"}, SVG("path", {d: PICS[id]}))); }
}
/** Light and dark, one tap apart. Going back to dark returns the one you had. */
function flip() {
  const kept = flag("dark"), to = plan.look !== "white" ? "white" : LOOKS[kept] && kept !== "white" ? kept : "navy"; if (to === "white") flag("dark", plan.look);
  plan.look = to; if (gated()) { setup.look = to; flag("setup", JSON.stringify(setup)); draw(); } else commit();
}
const owner = () => plan.name ? `${plan.name}\u2019s 2027` : "Your 2027";
// ---- Which day and week are open ----
let view = "today", open = null, week = null;
const VIEWS = {__proto__: null, today: "Today", widgets: "Widgets", week: "Week", tasks: "Tasks", goals: "Goals", year: "Year", notes: "Notes"};
const PICS = {train: "M5 20V4M5 5h13l-2.500 3.500L18 12H5M9.500 5v7M13.500 5v7", life: "M8.500 3.500h7l5 5v7l-5 5h-7l-5-5v-7zM12 8l3.500 3-2 4.500H9.500L8 11z", water: "M12 3.500c4 5 6 7.500 6 10.500a6 6 0 01-12 0c0-3 2-5.500 6-10.500", sleep: "M19.500 14.500A8 8 0 119.500 4.500a6.500 6.500 0 0010 10", "move-w": "M3 13h4l3-8 4 14 3-6h4", reading: "M12 6.500C10 5 7 4.500 4 5v13c3-.500 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.500-6 0-8 1.500zM12 6.500V19", plan: "M12 4a8 8 0 100 16 8 8 0 000-16M12 8v4.500l3 2", top: "M5 20v-5h4v5M10 20V8h4v12M15 20v-8h4v8", dump: "M20 4L10 14M20 4l-6 16-4-6-6-4z", habits: "M5 9a7.500 7.500 0 0113-1.500L20 10M20 5v5h-5M19 15a7.500 7.500 0 01-13 1.500L4 14M4 19v-5h5", check: "M12 4a8 8 0 100 16 8 8 0 000-16M9 10h.01M15 10h.01M8.500 14c2 2.300 5 2.300 7 0", since: "M12 3c1 4 5 5.500 5 10.500a5 5 0 01-10 0c0-2 1-3 2-4 .500 1.500 1 2 2 2.500C11.500 9 10.500 6 12 3", money: "M4 7h16v11H4zM4 10.500h16M15 14.500h2", aims: "M6 21V4M6 4.500h12l-3 4 3 4H6", counts: "M5 19v-6M10 19V9M15 19v-8M20 19V5", board: "M4 5h16v14H4zM4 16l5-5 4 4 2.500-2.500L20 16M15.500 8.500h.01", line: "M4 20l1-4L16 5l3 3L8 19zM13 8l3 3"};
const ICONS = {tasks: "M4.500 4.500h4.500v15H4.500zM12 4.500h4.500v9.500H12zM19.500 4.500v5.500",widgets: "M4.500 4.500h6v6h-6zM13.500 4.500h6v6h-6zM4.500 13.500h6v6h-6zM13.500 13.500h6v6h-6z", today: "M12 3.500a8.500 8.500 0 100 17 8.500 8.500 0 000-17M8.300 12.300l2.700 2.700 4.800-5.500", week: "M4 6h16v14H4zM4 10.500h16M8.500 3.500v4M15.500 3.500v4M9 14.500h.01M12 14.500h.01M15 14.500h.01", goals: "M6 21V4M6 4.500h12l-3 4 3 4H6", year: "M5 6h.01M12 6h.01M19 6h.01M5 12h.01M12 12h.01M19 12h.01M5 18h.01M12 18h.01M19 18h.01", notes: "M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h4"};
const cursor = () => open || today();
const monday = d => shift(d, -((d.getDay() + 6) % 7));
const weekOf = () => week || monday(today());
const longDay = d => `${d.toLocaleDateString("en-AU", {weekday: "long"})} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
const empty = () => ({top: [0, 1, 2].map(() => ({t: "", d: false})), water: 0, sleep: 0, move: 0, pages: 0, mood: 0, energy: 0, focus: 0, line: ""});
const peek = key => plan.days[key] || empty();
const dayFor = key => plan.days[key] ||= empty();
const reviewFor = key => plan.reviews[key] ||= {rates: AREAS.map(() => 0), focus: "", well: "", change: ""};
const clock = m => { const h = Math.floor(m / 60), x = m % 60; return `${h % 12 || 12}${x ? ":" + String(x).padStart(2, "0") : ""}${h < 12 ? "am" : "pm"}`; };
let index = null;
/** Every block and task filed by date once per redraw, so a whole year is quick to add up. */
function filed() {
  if (!index) { index = {once: {}, weekly: [[], [], [], [], [], [], []], due: {}}; for (const b of plan.blocks) b.weekly ? index.weekly[dow(dateOf(b.date))].push(b) : (index.once[b.date] ||= []).push(b); for (const t of plan.tasks) if (t.by) (index.due[t.by] ||= []).push(t); }
  return index;
}
function blocksOn(d) { const f = filed(), k = iso(d); return [...f.once[k] || [], ...f.weekly[dow(d)].filter(b => b.date <= k)].sort((a, b) => (b.all - a.all) || a.start - b.start); }
const due = (h, d) => h.on[dow(d)];
/** What counts towards a day: tasks you wrote down, what's booked and due, the habits due, and your water, movement and pages. Hidden cards don't count. */
function score(key) {
  const d = peek(key), on = dateOf(key), all = [];
  if (d.easy) { const x = d.top.filter(t => t.t); return [x.filter(t => t.d).length, x.length || 1]; } // a rough day is only its three small things
  if (shown("top")) all.push(...d.top.filter(x => x.t).map(x => x.d));
  if (shown("plan")) all.push(...blocksOn(on).filter(b => !b.all).map(b => !!b.did[key]), ...duesOn(key).map(t => t.at === "done"));
  if (shown("habits")) all.push(...plan.habits.filter(h => due(h, on)).map(h => !!h.days[key]));
  if (shown("water")) all.push(d.water >= plan.water);
  if (shown("move-w")) all.push(d.move >= plan.move);
  if (shown("reading")) all.push(d.pages >= plan.pages);
  return [all.filter(Boolean).length, all.length || 1];
}
const SVG = (tag, a, ...k) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const x in a) n.setAttribute(x, a[x]); n.append(...k); return n; };
let rings = 0;
function ring(part, label, key) {
  const c = {cx: 36, cy: 36, r: 31, fill: "none", stroke: "currentColor", "stroke-width": 7}, arc = SVG("circle", {...c, pathLength: 100, "stroke-linecap": "round", class: "beam", transform: "rotate(-90 36 36)"});
  const t = SVG("text", {x: 36, y: 42, "text-anchor": "middle", fill: "currentColor", "font-size": 17, "font-weight": 600});
  roll(t, key + "%", Math.round(part * 100), n => `${n}%`); glide(arc, key, part * 100, v => ({strokeDasharray: `${v} 100`, opacity: v ? 1 : 0}));
  const id = `ring${rings++}`; arc.style.stroke = `url(#${id})`; return SVG("svg", {viewBox: "0 0 72 72", role: "img", "aria-label": label}, SVG("defs", {}, burn(id, 62, 12, 8, 54)), SVG("circle", {...c, opacity: .16}), arc, t);
}
const act = (textContent, onclick, label) => el("button", {type: "button", textContent, onclick, ...label && {"aria-label": label}});
let entering;
function enter() { const v = $(`#view-${view}`); v.classList.remove("enter"); void v.offsetWidth; v.classList.add("enter"); clearTimeout(entering); entering = setTimeout(() => v.classList.remove("enter"), 2600); }
function go(v) { view = v; draw(); enter(); if (v === "year") sky.grow(); scrollTo(0, 0); }
function drawTabs() {
  const box = $("#tabs");
  if (!box.children.length) box.append(...Object.entries(VIEWS).map(([id, name]) => el("button", {type: "button", onclick: () => { if (id === "today") open = null; if (id === "week") week = null; go(id); }}, el("span", {"aria-hidden": "true"}, SVG("svg", {viewBox: "0 0 24 24"}, SVG("path", {d: ICONS[id], ...id === "year" && {"stroke-width": 3.4}}))), name)));
  [...box.children].forEach((b, i) => Object.keys(VIEWS)[i] === view ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  for (const id in VIEWS) { $(`#view-${id}`).hidden = !gated() && id !== view; $(`#view-${id}`).inert = gated() && id !== "today"; }
  $("#read").hidden = view !== "today";
}
/** Minutes since midnight. The example stops the clock mid-afternoon. */
const mins = () => query.has("hour") ? Math.round(query.get("hour") * 60) : demo ? 860 : new Date().getHours() * 60 + new Date().getMinutes();
/** The monogram fills as the day gets done. */
function pourLogo(box, key, part, ms = 1800) { glide($(".level", box), key, part, v => ({transform: `translateY(${100 - v * 100}%)`}), ms); }
/** A small line chart: the last few days, an area under it and a dot on today. */
function chart(vals, label) {
  const top = Math.max(1, ...vals) * 1.08, at = vals.map((v, i) => [i / (vals.length - 1) * 200, 56 - v / top * 50]), d = "M" + at.map(p => p.map(n => n.toFixed(1)).join(" ")).join("L"), [x, y] = at.at(-1);
  return el("div", {className: "chart", role: "img", "aria-label": label}, SVG("svg", {viewBox: "0 0 200 60", preserveAspectRatio: "none"}, SVG("path", {class: "area", d: d + "L200 60L0 60Z"}), SVG("path", {class: "trend", d, pathLength: 1})), el("i", {style: `left:${x / 2}%;top:${y / 60 * 100}%`}));
}
const before = (n, field) => Array.from({length: n}, (_, i) => peek(iso(shift(cursor(), i - n + 1)))[field]);

let full = null;
/** The day in a sentence or two. Read me my day says the longer version aloud. */
function brief(d, aloud) {
  const now = today(), away = days(now, d), list = blocksOn(d), left = list.filter(b => !b.all && !b.did[iso(d)] && (away || b.start + b.len > mins())), big = peek(iso(d)).top.find(x => x.t && !x.d), [done, all] = score(iso(d)), n = days(now, new Date(YEAR, 0, 1)), out = [];
  if (aloud) out.push(longDay(d)); else out.push(`${done} of ${all} done`);
  const birthdays = list.filter(b => b.all).map(b => b.title); if (birthdays.length) out.push(birthdays.join(", "));
  if (aloud) out.push(left.length ? `You have ${plural(left.length, "thing")} booked${away ? "" : " from here"}: ${left.map(b => `${b.title} at ${clock(b.start)}`).join(", ")}` : "Nothing else is booked", big ? `The one that matters: ${big.t}` : "", ...plan.habits.filter(h => due(h, d) && !h.days[iso(d)]).length ? [`Still to do: ${plan.habits.filter(h => due(h, d) && !h.days[iso(d)]).map(h => h.name).join(", ")}`] : []);
  else if (left.length) out.push(`Next: ${left[0].title} at ${clock(left[0].start)}`);
  else if (big) out.push(`Next: ${big.t}`);
  const late = away ? 0 : plan.tasks.filter(isLate).length; if (late) out.push(`${late === 1 ? "One task is" : `${late} tasks are`} late`);
  if (!away && n > 0) out.push(n === 1 ? "2027 starts tomorrow" : `2027 starts in ${n} days`);
  return out.filter(Boolean).map(x => x + ".").join(" ");
}
/** One light for each thing today, lit as it's done. The next one waits. */
function beads(done, all) {
  const box = $("#beads"), n = Math.min(all, 16), on = Math.round(done / all * n); if (box.dataset.n === `${on}/${n}`) return; const old = parseInt(box.dataset.n) || 0; box.dataset.n = `${on}/${n}`;
  box.replaceChildren(...Array.from({length: n}, (_, i) => el("i", {className: i < on ? (i >= old ? "on new" : "on") : i === on ? "next" : "", style: `--k:${i / Math.max(1, n - 1)};--i:${i}`})));
}
const root = () => document.documentElement.style;
function drawHero() {
  const d = cursor(), now = today(), key = iso(d), [done, all] = score(key), focus = plan.reviews[iso(monday(d))]?.focus, away = days(now, d);
  $("#mine-title").textContent = owner(); if (!BUILD.gate || !gated()) document.title = owner();
  const name = d.toLocaleDateString("en-AU", {weekday: "long"}), n = d.getDate(), good = away < 0 ? "That was" : away > 0 ? "Coming up" : plan.type === "dots" ? "Today is" : peek(key).easy ? "Take it easy" : done === all ? "That was a good" : "Make it a good";
  headline($("#date"), `${name} ${MONTHS[d.getMonth()]} ${n}`, {wide: [[good, .46], [name, 1]], tall: [[good, 1], [`${name} ${n}`, 1]], dots: [[good, 1], [name, 1], [`${n} ${MONTHS[d.getMonth()].slice(0, 3)}`, 1]]}[plan.type]);
  $("#day span").textContent = n; glide($("#day .arc"), "ring", done / all * 100, v => ({strokeDasharray: `${v} 100`, opacity: v ? 1 : 0})); beads(done, all);
  $("#brief").replaceChildren(el("p", {textContent: brief(d)}), ...focus ? [el("p", {textContent: `This week: ${focus}`})] : []);
  const m = mins(); { const n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); glide($("#month i"), "month", d.getDate() / n * 100, v => ({width: `${v}%`})); $("#monthleft").textContent = n === d.getDate() ? `Last day of ${MONTHS[d.getMonth()]}` : `${plural(n - d.getDate(), "day")} left in ${MONTHS[d.getMonth()]}`; }
  $("#clock").replaceChildren(String(Math.floor(m / 60)).padStart(2, "0"), el("i", {textContent: ":"}), String(m % 60).padStart(2, "0"));
  $("#hero").classList.toggle("full", done === all); roll($("#pc"), "pc", Math.round(done / all * 100), n => `${n}%`); dayLight = done / all; root().setProperty("--day-light", dayLight.toFixed(2)); minis();
  if (full !== null && full !== key && done === all && !arriving && !away) { setTimeout(() => sparks($("#pc"), accent(), 40), 1400); toast("That\u2019s everything. Enjoy the rest of it."); }
  full = done === all ? key : "";
  const to = k => () => { const t = shift(cursor(), k); open = iso(t) === iso(now) ? null : t; draw(); };
  if (gated()) return;
  $("#move").replaceChildren(act("Day before", to(-1)), act("Day after", to(1)), ...away ? [act("Back to today", () => { open = null; draw(); })] : [], ...window.speechSynthesis ? [act(speechSynthesis.speaking ? "Stop" : "Read me my day", () => {
    if (speechSynthesis.speaking) speechSynthesis.cancel(); else { const u = new SpeechSynthesisUtterance(brief(cursor(), true)); u.lang = "en-AU"; u.rate = .98; u.onend = u.onerror = () => setTimeout(drawHero, 60); speechSynthesis.speak(u); } setTimeout(drawHero, 60); })] : [], act("Focus", () => focusTime()), act("Reminders", openNudges));
}
/** The figures that stay in the bar. */
function minis() {
  const best = Math.max(0, ...plan.habits.map(h => run(h, today()))), t = today(), left = Math.max(0, days(t, new Date(YEAR, 11, 31)));
  $("#minis").replaceChildren(...[["Good days", goodDays()], ["Streak", best], ["Days left", Math.min(365, left)]].map(([n, v]) => el("span", {}, n + " ", el("b", {textContent: v}))));
}
/** One thing at a time. The monogram fills as the minutes go, and they count towards the year. */
function focusTime() {
  const box = $("#focusing"), c = cursor(), next = peek(iso(c)).top.find(x => x.t && !x.d)?.t || "", what = el("input", {type: "text", maxLength: 90, value: next, placeholder: "What are you working on?", "aria-label": "What are you working on?"}), time = $("#timeleft"), foot = $("div:last-child", box);
  let total = 25, end = 0, held = 0, timer = 0; $(".what", box).replaceChildren(what);
  const show = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); time.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; $(".level", box).style.transform = `translateY(${ms / total / 600}%)`; };
  const stop = done => { clearInterval(timer); timer = 0; const mins = Math.floor((total * 6e4 - Math.max(0, held || end - Date.now())) / 6e4 + .01); if ((end || held) && mins > 0) { dayFor(iso(today())).focus += mins; commit(); toast(`${plural(mins, "minute")} of focus${done ? ". Time for a break." : " kept"}`); } end = held = 0; if (box.open) box.close(); };
  const tick = () => { const ms = end - Date.now(); show(ms); if (ms <= 0) { held = 0; chime(); stop(true); } };
  const go = () => { end = Date.now() + (held || total * 6e4); held = 0; clearInterval(timer); timer = setInterval(tick, 250); tick(); bar(); };
  const bar = () => foot.replaceChildren(...end || held ? [el("button", {type: "button", className: "solid", textContent: held ? "Carry on" : "Pause", onclick: () => { if (held) go(); else { held = Math.max(1, end - Date.now()); clearInterval(timer); bar(); } }}), act("Finish", () => stop(false))]
    : [el("div", {className: "chips"}, ...[15, 25, 50].map(n => el("button", {type: "button", textContent: `${n} min`, "aria-pressed": String(n === total), onclick: () => { total = n; show(n * 6e4); bar(); }}))), el("button", {type: "button", className: "solid", textContent: "Start", onclick: () => { chime(0); go(); }}), act("Just breathe", () => { box.close(); breathe(); }), act("Close", () => box.close())]);
  box.onclose = () => { if (end || held) stop(false); }; show(total * 6e4); bar(); box.showModal(); $(".solid", box).focus();
}
/** A soft two-note bell, made here, so there's no file to load. */
function chime(vol = .12) {
  try { const a = chime.a ||= new AudioContext(); a.resume(); if (vol) [523.25, 783.99].forEach((f, i) => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + i * .22; o.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + 1.6); o.connect(g).connect(a.destination); o.start(t); o.stop(t + 1.7); }); } catch {}
}
/** The week as a calendar file, for Google, Apple or Outlook. */
function toCalendar() {
  const esc = t => t.replace(/([\\;,])/g, "\\$1"), flat = (d, m) => iso(d).replace(/-/g, "") + (m == null ? "" : `T${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`), mon = weekOf(), list = [0, 1, 2, 3, 4, 5, 6].flatMap(i => blocksOn(shift(mon, i)).map(b => [shift(mon, i), b]));
  if (!list.length) return toast("Nothing in this week yet.");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Man of Many//2027//EN", ...list.flatMap(([d, b], i) => ["BEGIN:VEVENT", `UID:${flat(d)}-${b.start}-${i}-${[...b.title].reduce((a, c) => (a * 31 + c.codePointAt()) >>> 0, 7).toString(36)}@manofmany.com`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, "")}`, ...b.all ? [`DTSTART;VALUE=DATE:${flat(d)}`, `DTEND;VALUE=DATE:${flat(shift(d, 1))}`] : [`DTSTART:${flat(d, b.start)}`, `DTEND:${flat(d, b.start + b.len)}`], ...b.weekly ? ["RRULE:FREQ=WEEKLY"] : [], `SUMMARY:${esc(b.title)}`, "END:VEVENT"]), "END:VCALENDAR"];
  download(new Blob([lines.join("\r\n") + "\r\n"], {type: "text/calendar"}), "my-week.ics"); toast("Saved as my-week.ics. Open it to add your week to your calendar.");
}
/** Six slow breaths. */
function breathe() {
  const box = $("#breathe"), word = $("p", box), t0 = performance.now(); box.showModal();
  const timer = setInterval(() => { const s = (performance.now() - t0) / 1000; if (!box.open) return clearInterval(timer); if (s >= 60) { clearInterval(timer); box.close(); toast("That was a minute, all yours."); return; } word.textContent = s % 10 < 4 ? "Breathe in" : "And out"; }, 200); word.textContent = "Breathe in";
}
function check(on, label, change) {
  const fresh = on && check.fresh === label; if (fresh) setTimeout(() => { if (check.fresh === label) check.fresh = null; });
  return el("button", {type: "button", className: fresh ? "tick new" : "tick", role: "checkbox", "aria-checked": String(on), "aria-label": label, onclick: e => { if (!on) { sparks(e.currentTarget, accent()); check.fresh = label; } change(); }}, SVG("svg", {viewBox: "0 0 26 26", "aria-hidden": "true"}, SVG("path", {d: "M7.5 13.5l4 4 7.500-8.500"})));
}
/** Yesterday's unfinished business carries over, once. */
function carry() {
  if (gated()) return;
  const key = iso(today()); if (plan.carried >= key) return;
  plan.carried = key;
  const last = Object.keys(plan.days).filter(k => k < key).sort().pop();
  const left = last ? plan.days[last].top.filter(x => x.t && !x.d) : [];
  for (const x of left) { // into free places only, so tasks you set ahead for today stay
    const top = dayFor(key).top, free = top.find(y => !y.t);
    if (free && !top.some(y => y.t === x.t)) free.t = x.t;
  }
  save();
}
function drawTop() {
  const key = iso(cursor()), some = peek(key).top.filter(x => x.t); $("#top small").textContent = some.length ? `${some.filter(x => x.d).length} of ${some.length}` : ""; bigFigure("top", some.filter(x => x.d).length, some.length); const hints = ["The big one", "Then this", "If there’s time"];
  $("#top ol").replaceChildren(...peek(key).top.map((item, i) => {
    const input = el("input", {type: "text", value: item.t, placeholder: hints[i], maxLength: 90, className: item.d ? "done" : "", "aria-label": `Task ${i + 1}`});
    input.oninput = () => { dayFor(key).top[i].t = input.value; save(); drawHero(); };
    input.onkeydown = e => { if (e.key === "Enter") ($(`#top li:nth-child(${i + 2}) input`) || input).focus(); };
    return el("li", {className: "row"}, check(item.d, `Done: task ${i + 1}`, () => { const x = dayFor(key).top[i]; x.d = !x.d; commit(); focusOn(`#top li:nth-child(${i + 1}) .tick`); }), input);
  }));
}
function drawPlan() {
  const d = cursor(), key = iso(d), list = blocksOn(d), live = key === iso(today()), next = live ? list.find(b => !b.all && b.start + b.len > mins()) : null, timed = list.filter(b => !b.all), owed = duesOn(key), did = timed.filter(b => b.did[key]).length + owed.filter(t => t.at === "done").length;
  $("#plan small").textContent = timed.length + owed.length ? `${did} of ${timed.length + owed.length}` : "";
  let part = ""; const label = b => b.all ? "" : b.start < 720 ? "Morning" : b.start < 1020 ? "Afternoon" : "Evening", length = n => n % 60 ? n < 60 ? `${n} min` : `${Math.floor(n / 60)}h ${n % 60}m` : `${n / 60}h`;
  $("#plan ol").replaceChildren(...owed.length ? [el("li", {className: "part", textContent: "Due"}), ...owed.map(t => el("li", {className: `owed${t.at === "done" ? " past" : ""}`}, el("time", {textContent: isLate(t) ? "Late" : live ? "Today" : ""}), el("button", {type: "button", onclick: () => editTask(t)}, el("span", {textContent: t.t, className: t.at === "done" ? "done" : ""}), t.project ? el("small", {textContent: t.project}) : null), check(t.at === "done", `Done: ${t.t}`, () => { stage(t, t.at === "done" ? "todo" : "done"); commit(); focusOn(`#plan [aria-label="${CSS.escape(`Done: ${t.t}`)}"]`); })))] : [], ...list.length ? list.flatMap(b => [...label(b) && label(b) !== part ? [el("li", {className: "part", textContent: part = label(b)})] : [], el("li", {className: `${b === next ? "now" : ""} ${b.did[key] ? "past" : ""}`}, el("time", {textContent: b.all ? "All day" : clock(b.start)}), el("button", {type: "button", onclick: () => editBlock(b)}, el("span", {textContent: b.title, className: b.did[key] ? "done" : ""}), b.all ? null : el("small", {textContent: length(b.len) + (b.weekly ? ", every week" : "")})),
    ...b.all ? [] : [check(!!b.did[key], `Done: ${b.title}, ${clock(b.start)}`, () => { b.did[key] ? delete b.did[key] : b.did[key] = 1; commit(); focusOn(`#plan [aria-label="${CSS.escape(`Done: ${b.title}, ${clock(b.start)}`)}"]`); })])]) : owed.length ? [] : [el("li", {className: "quiet", textContent: "Nothing booked yet."})]);
}
/** One glass, kept in place, so the water moves rather than jumps. */
function drawWater() {
  const key = iso(cursor()), n = peek(key).water, box = $("#water .low");
  if (!$("svg", box)) {
    const clip = SVG("clipPath", {id: "glass"}, SVG("path", {d: "M14 8H102L93 138Q92 146 84 146H32Q24 146 23 138Z"}));
    const oval = (cy, rx, more) => SVG("ellipse", {cx: 58, cy, rx, ry: rx * .17, ...more});
    const svg = SVG("svg", {viewBox: "-2 -4 120 158", class: "glass", role: "button", tabindex: 0, "aria-label": "Pour a glass"}, clip, SVG("defs", {}, SVG("linearGradient", {id: "shade"}, ...[[0, .1], [.18, .5], [.3, .08], [.8, .05], [1, .4]].map(([o, a]) => SVG("stop", {offset: o, "stop-color": "currentColor", "stop-opacity": a})))),
      SVG("g", {"clip-path": "url(#glass)"}, SVG("g", {class: "level"}, SVG("rect", {x: -60, y: 0, width: 240, height: 170, fill: "var(--accent)"}), oval(0, 47, {class: "skin"}), ...[[34, 3, 0], [62, 4.5, 1.6], [80, 2.5, 3.1]].map(([cx, r, d]) => SVG("circle", {cx, cy: 128, r, class: "bubble", style: `animation-delay:${d}s`})))), SVG("path", {d: "M10 8L21 138Q22 146 32 147.500Q58 151 84 147.500Q94 146 95 138L106 8", fill: "url(#shade)", stroke: "currentColor", "stroke-width": 2}), oval(8, 48, {fill: "none", stroke: "currentColor", "stroke-width": 2}), SVG("path", {d: "M22 24L29 118", stroke: "currentColor", "stroke-width": 4, "stroke-linecap": "round", opacity: .5}));
    const change = k => () => { const x = dayFor(iso(cursor())); x.water = Math.max(0, Math.min(20, x.water + k)); if (k > 0) pour(); commit(); if (k > 0 && x.water === plan.water) sparks($("#water .glass"), accent(), 18); };
    box.replaceChildren(svg, el("div", {className: "stepper"}, act("\u2212", change(-1), "One glass less"), act("+", change(1), "One more glass")));
    svg.onclick = change(1); svg.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); change(1)(); } };
    $(".level", box).style.transform = "translateY(150px)"; void box.offsetWidth;
  }
  roll($("#water b"), "water", n); $("#water .figure small").textContent = `of ${plan.water} glasses`; $("#water .dots").replaceChildren(...Array.from({length: plan.water}, (_, i) => el("i", {className: i < n ? "on" : ""})));
  $(".level", box).style.transform = `translateY(${146 - Math.min(1, n / plan.water) * 120}px)`;
}
function pour() {
  if (still.matches) return;
  const d = SVG("path", {d: "M58 -14q7 10 0 15q-7 -5 0 -15", fill: "var(--accent)"}); $("#water svg").append(d);
  d.animate([{transform: "translateY(-16px)", opacity: 0}, {opacity: 1, offset: .25}, {transform: "translateY(90px)", opacity: 1}], {duration: 420, easing: "ease-in"}).onfinish = () => d.remove();
}
/** The chart colours as a paint for lines, in the drawing's own units, so a flat line still shows. */
const burn = (id, x1, y1, x2, y2) => SVG("linearGradient", {id, gradientUnits: "userSpaceOnUse", x1, y1, x2, y2}, ...[0, .55, 1].map((o, i) => SVG("stop", {offset: o, "stop-color": `var(--c${i + 1})`})));
/** A smooth line through the points it has, in a 100 by 100 box. */
function curve(list) {
  const q = list.map((v, i) => [(i + .5) / list.length * 100, 100 - v]).filter((_, i) => list[i]); if (q.length < 2) return "";
  const d = q.map(([x, y], i) => i ? `C${(q[i - 1][0] + x) / 2} ${q[i - 1][1]} ${(q[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`).join("");
  return SVG("svg", {viewBox: "0 0 100 100", preserveAspectRatio: "none", class: "curve", "aria-hidden": "true"}, SVG("defs", {}, SVG("linearGradient", {id: "fade", x2: 0, y2: 1}, SVG("stop", {offset: 0, "stop-color": "var(--mark)", "stop-opacity": .5}), SVG("stop", {offset: 1, "stop-color": "var(--mark)", "stop-opacity": 0})), burn("heatline", 0, 0, 100, 0)), SVG("path", {d: `${d}V100H${q[0][0]}Z`, fill: "url(#fade)"}), SVG("path", {d, class: "beam", fill: "none"}));
}
function drawSleep() {
  const d = cursor(), key = iso(d), h = peek(key).sleep, nights = [6, 5, 4, 3, 2, 1, 0].map(n => peek(iso(shift(d, -n))).sleep), got = nights.filter(Boolean);
  const step = (k, sign, label) => act(sign, () => { const x = dayFor(key); x.sleep = h ? Math.max(0, Math.min(16, h + k)) : k > 0 ? 7 : 0; commit(); focusOn(`#sleep .stepper button:nth-child(${k < 0 ? 1 : 2})`); }, label);
  roll($("#sleep b"), "sleep", h, v => v || "0"); $("#sleep .figure small").textContent = got.length > 1 ? `hours, ${+(got.reduce((a, b) => a + b) / got.length).toFixed(1)} on average` : "hours last night";
  $("#sleep .low").replaceChildren(el("div", {className: "bars", style: `--goal:${plan.rest * 8}`, role: "img", "aria-label": `Last seven nights: ${nights.map(n => n || "none").join(", ")}`}, ...nights.map((n, i) => glide(el("i", {className: i === 6 ? "on" : ""}), "night" + i, Math.min(100, n * 8), v => ({height: `${v}%`}))), curve(nights.map(n => Math.min(100, n * 8)))),
    el("div", {className: "stepper"}, step(-.5, "\u2212", "Half an hour less"), step(.5, "+", "Half an hour more"))); comet($("#sleep .bars"), nights.map(n => Math.min(100, n * 8)));
}
const added = (id, field, k, unit, undo) => toast(`${plural(k, unit.replace(/s$/, ""))} added`, undo);
function adders(id, field, goal, steps, unit) {
  const key = iso(cursor());
  return el("div", {className: "stepper"}, ...steps.map((k, i) => { const b = act(`+${k}`, () => { const x = dayFor(key), old = x[field]; x[field] = Math.min(999, old + k); commit(); if (old < goal && x[field] >= goal) sparks($(`#${id} .low`), accent(), 18); focusOn(`#${id} .stepper button:nth-child(${i + 1})`); added(id, field, k, unit, () => { x[field] = old; }); }, `Add ${k} ${unit}`); b.className = "wide"; return b; }));
}
/** A ring for the day's minutes. Drag round it, or tap to add. */
function drawMove() {
  const n = peek(iso(cursor())).move, low = $("#move-w .low"), c = {cx: 60, cy: 60, r: 50, fill: "none", stroke: "currentColor", "stroke-width": 9}, arc = SVG("circle", {...c, pathLength: 100, class: "arc", "stroke-linecap": "round", transform: "rotate(-90 60 60)"}), v = Math.min(100, n / plan.move * 100), knob = SVG("g", {}, SVG("circle", {cx: 60, cy: 10, r: 9, class: "knob"}));
  glide(arc, "movebar", v, v => ({strokeDasharray: `${v} 100`, opacity: v ? 1 : 0})); glide(knob, "moveknob", v * 3.6, v => ({transform: `rotate(${v}deg)`}));
  knob.prepend(SVG("circle", {cx: 60, cy: 10, r: 9, class: "echo"})); roll($("#move-w b"), "move", n); $("#move-w .figure small").textContent = `of ${plan.move} min`;
  const dial = $(".dial", low), svg = SVG("svg", {viewBox: "0 0 120 120", "aria-hidden": "true"}, SVG("defs", {}, burn("sweep", 104, 20, 12, 92)), SVG("circle", {...c, opacity: .1}), arc, knob); $("svg", dial).replaceWith(svg);
  $(".rest", low).replaceChildren(adders("move-w", "move", plan.move, [10, 5], "minutes"));
}
function drawReading() {
  const n = peek(iso(cursor())).pages; roll($("#reading b"), "pages", n); $("#reading .figure small").textContent = `of ${plan.pages} pages`;
  if (!$("#reading .pace")) $("#reading .low").append(el("div", {className: "pace"}, el("i")), el("div", {className: "stepper"}));
  glide($("#reading .pace i"), "pagesbar", Math.min(100, n / plan.pages * 100), v => ({width: `calc(${v} * (1% - .1px))`})); swell($("#reading .pace")); $("#reading .stepper").replaceWith(adders("reading", "pages", plan.pages, [5, 10], "pages"));
  let row = $("#book"); if (!row) { row = el("input", {id: "book", type: "text", maxLength: 80, placeholder: "What are you reading?", "aria-label": "What are you reading?"}); $("#reading").insertBefore(row, $("#reading .low")); row.oninput = () => { const had = !!plan.book; plan.book = str(row.value, 80); save(); if (had !== !!plan.book) drawReading(); }; }
  if (document.activeElement !== row) row.value = plan.book;
  $("#reading header .txt")?.remove(); if (plan.book) $("#reading header").append(el("button", {type: "button", className: "txt small", style: "min-height:24px", textContent: "Finished", onclick: () => { const t = plan.book, got = {t, date: iso(cursor())}; plan.shelf.push(got); plan.book = ""; commit(); sparks($("#reading .pace"), accent(), 24); toast(`${t} is on your shelf`, () => { plan.shelf = plan.shelf.filter(x => x !== got); plan.book = t; }); }}));
}
/** Days in a row up to this one, counting only the days a habit is for. One miss in any week is forgiven. Today isn't over, so a gap today doesn't break it. */
function runs(h, keys) {
  let n = 0, best = 0, since = 9, before = 0; const trail = [];
  for (const k of keys) { if (!due(h, dateOf(k)) || !h.days[k] && plan.days[k]?.easy) { since++; trail.push(0); continue; } before = n; if (h.days[k]) { n++; since++; } else if (n && since > 6) since = 0; else { n = 0; since = 9; } best = Math.max(best, n); trail.push(h.days[k] ? n : 0); }
  return {best, trail, now: keys.length && !h.days[keys.at(-1)] && !plan.days[keys.at(-1)]?.easy && due(h, dateOf(keys.at(-1))) ? before : n};
}
/** Things you set by dragging: last night's sleep, today's minutes */
function dials() {
  const hold = (box, hit, move) => box.addEventListener("pointerdown", e => {
    if (e.button || !hit(e)) return; e.preventDefault(); const r = $(hit(e), box).getBoundingClientRect(), go = m => move((m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height), end = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); document.body.classList.remove("held"); commit(); };
    document.body.classList.add("held"); addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end); go(e);
  });
  hold($("#sleep .low"), e => (e.pointerType === "mouse" ? e.target.closest(".bars") : e.target.matches(".bars i.on")) && ".bars", (x, y) => { dayFor(iso(cursor())).sleep = Math.max(0, Math.min(12, Math.round((1 - y) * 25) / 2)); drawSleep(); });
  hold($("#move-w .low"), e => e.target.closest(".dial") && ".dial", (x, y) => { const d = dayFor(iso(cursor())), a = ((Math.atan2(x - .5, .5 - y) / Math.PI * 180) + 360) % 360, old = Math.min(1, d.move / plan.move); let v = a / 360; if (Math.hypot(x - .5, y - .5) < .14) return; if (old > .75 && v < .25) v = 1; else if (old < .25 && v > .75) v = 0; d.move = Math.round(v * plan.move); drawMove(); });
}
const streak = (h, d) => runs(h, Array.from({length: 366}, (_, i) => iso(shift(d, i - 365)))), run = (h, d) => streak(h, d).now;
function drawHabits() {
  const d = cursor(), key = iso(d), mon = monday(d), on = plan.habits.filter(h => due(h, d));
  $("#habits small").textContent = on.length ? `${on.filter(h => h.days[key]).length} of ${on.length}` : ""; bigFigure("habits", on.filter(h => h.days[key]).length, on.length);
  $("#habits ol").replaceChildren(...plan.habits.map((h, i) => {
    const done = !!h.days[key], n = run(h, d), label = `${h.name}. ${plural(n, "day")} in a row`, t = check(done, label, () => { done ? delete h.days[key] : h.days[key] = 1; check.fresh = done ? null : label; commit(); focusOn(`#habits li:nth-child(${i + 1}) .tick`); }); t.disabled = d > today();
    return el("li", {className: due(h, d) ? "" : "rest"}, t, el("span", {}, el("span", {textContent: h.name}), h.cue ? el("small", {className: "cue", textContent: h.cue}) : null), roll(el("b", {className: "run", title: "Days in a row"}), "run" + h.name, n),
      el("span", {className: "dots", "aria-hidden": "true"}, ...[0, 1, 2, 3, 4, 5, 6].map(k => { const x = shift(mon, k), y = !!h.days[iso(x)]; return el("i", {className: `${y ? "on" : due(h, x) ? "" : "off"} ${y && iso(x) === key && t.classList.contains("new") ? "new" : ""}`}); }), el("small", {style: "margin-left:auto;line-height:1", textContent: n ? `${n === 1 ? "day" : "days"} in a row` : due(h, d) ? "" : "Rest day"})));
  }), ...plan.habits.length ? [] : [el("li", {className: "quiet", style: "display:block", textContent: "Pick a habit or two in Settings."})]);
}
const FEEL = {mood: ["Mood", "Rough", "Flat", "Fine", "Good", "Great"], energy: ["Energy", "Empty", "Low", "Steady", "Up", "Full"]};
function drawCheck() {
  const key = iso(cursor()), d = peek(key);
  $("#check>div").replaceChildren(...Object.entries(FEEL).flatMap(([f, [name, ...words]]) => [el("p", {}, el("span", {textContent: name}), el("span", {textContent: words[d[f] - 1] || ""})),
    el("div", {className: "scale", role: "radiogroup", "aria-label": name}, ...words.map((w, i) => el("button", {type: "button", role: "radio", "aria-checked": String(d[f] === i + 1), "aria-label": w, style: `--k:${i + 1}`, className: `${i < d[f] ? "on" : ""} ${drawCheck.last === f ? "new" : ""}`, onclick: () => { const x = dayFor(key); x[f] = x[f] === i + 1 ? 0 : i + 1; drawCheck.last = f; commit(); drawCheck.last = null; focusOn(`#check [aria-label="${name}"] button:nth-child(${i + 1})`); }}, el("i"))))])); drawEase(); drawTogo();
}
function drawSince() {
  $("#since ol").replaceChildren(...plan.quits.map((q, i) => { const n = Math.max(0, days(dateOf(q.since), cursor())); return el("li", {}, el("button", {type: "button", "aria-label": `${q.name}, ${plural(n, "day")}. Change`, onclick: () => editQuit(q)}, el("span", {textContent: q.name}), roll(el("b"), "quit" + i, n))); }), ...plan.quits.length ? [] : [el("li", {className: "quiet", style: "display:block;min-height:0", textContent: "Smoking, doomscrolling, takeaway. Count the days since."})]);
  $("#since>.txt").onclick = () => editQuit(); $("#since>.txt").hidden = plan.quits.length > 5;
}
function editQuit(q) {
  const name = el("input", {type: "text", maxLength: 40, value: q?.name || "", placeholder: "Smoking"}), since = el("input", {type: "date", value: q?.since || iso(today()), max: iso(today())});
  sheet(q ? "Change this" : "Days without", [["What", name], ["Last time", since]], () => { if (!str(name.value, 40) || !DAY.test(since.value)) return false; const next = {name: str(name.value, 40), since: since.value}; q ? Object.assign(q, next) : plan.quits.push(next); }, q && (() => { plan.quits.splice(plan.quits.indexOf(q), 1); }));
}
const dollars = n => "$" + (n >= 1e4 ? tidy(n) : Number.isInteger(n) ? n : n.toFixed(2));
function drawMoney() {
  const d = cursor(), month = iso(d).slice(0, 7), mine = plan.spends.filter(x => x.date.startsWith(month)), gone = mine.reduce((a, x) => a + x.n, 0), left = plan.budget - gone, n = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  roll($("#money b"), "money", Math.abs(Math.round(plan.budget ? left : gone)), dollars);
  $("#money .figure small").textContent = plan.budget ? `${left < 0 ? "over" : "left"} in ${MONTHS[d.getMonth()]}, ${plural(n - d.getDate() + 1, "day")} to go` : `spent in ${MONTHS[d.getMonth()]}`;
  $("#money .pace").hidden = !plan.budget; $("#money .pace").style.setProperty("--at", d.getDate() / n * 100 + "%"); glide($("#money .pace i"), "moneybar", Math.min(100, gone / (plan.budget || 1) * 100), v => ({width: `calc(${v} * (1% - .1px))`})); swell($("#money .pace"));
  $("#money ol").replaceChildren(...mine.slice(-3).reverse().map(x => el("li", {}, el("span", {style: "flex:1", textContent: x.t}), el("span", {textContent: dollars(x.n)}), act("Remove", () => { const i = plan.spends.indexOf(x); plan.spends.splice(i, 1); commit(); toast(`${x.t} removed`, () => plan.spends.splice(i, 0, x)); }, `Remove ${x.t}`))));
}

// ---- Type it how you'd say it ----
const MONTH = "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
/** "Swim every Tue and Fri 6:30am" becomes blocks, "Ana's birthday 20 Jan" a whole day, "Coffee $6" a spend. Anything else stays on the list. */
function parse(text) {
  let t = ` ${text} `; const grab = re => { const m = re.exec(t); if (m) t = t.replace(m[0], " "); return m; };
  const long = grab(/\bfor\s+(\d+(?:\.\d+)?|an?)\s*(hours?|hrs?|h|minutes?|mins?|m)\b/i);
  const c = grab(/\b(?:at\s+)?(\d{1,2})(?:[:.](\d\d))?\s*(am|pm)\b/i) || grab(/\b(?:at\s+)?([01]?\d|2[0-3]):(\d\d)\b/) || grab(/\b(?:at\s+)?(noon|midday)\b/i);
  let start = 540; if (c) { const noon = /noon|midday/i.test(c[1]); let h = noon ? 12 : +c[1]; if (c[3]) h = h % 12 + (/pm/i.test(c[3]) ? 12 : 0); start = Math.round((h * 60 + (noon ? 0 : +c[2] || 0)) / 30) * 30; if (h > 23 || start < FIRST || start > LAST - 30) return null; }
  const base = today(), a = grab(new RegExp(`\\b(?:on\\s+)?(?:the\\s+)?(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}\\b(?!\\s*\\d{1,2}\\b)`, "i")), b = a ? null : grab(new RegExp(`\\b(?:on\\s+)?${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`, "i")); let when = null;
  if (a || b) { const m = MONTHS.findIndex(x => x.toLowerCase().startsWith((a ? a[2] : b[1]).toLowerCase().slice(0, 3))), n = +(a ? a[1] : b[2]); when = new Date(base.getFullYear(), m, n); if (when.getDate() !== n) return null; if (when < base) when = new Date(base.getFullYear() + 1, m, n); }
  const every = !when && !!grab(/\b(every|each)\b/i), all = every && grab(/\bday\b/i), found = []; let m;
  while (!when && (m = grab(/\b(?:(?:on|and|next|this)\s+)?(today|tonight|tomorrow|(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:days?)?)\b[,&]?/i))) found.push(m[1].toLowerCase());
  if (!c && !when && (every || !found.length || /^to(day|n)/.test(found[0]))) return null;
  const next = w => shift(base, (WDAYS.indexOf(w.slice(0, 3)) - dow(base) + 7) % 7);
  const on = when ? [when] : all ? WDAYS.map(next) : found.length ? found.map(w => /^to(day|n)/.test(w) ? base : w === "tomorrow" ? shift(base, 1) : next(w)) : [cursor()];
  const title = str(t.replace(/^\s*(at|on|and)\b|\b(at|on|and)\s*$/gi, " "), 60); if (!title) return null;
  const len = long ? (/^a/i.test(long[1]) ? 1 : +long[1]) * (/^h/i.test(long[2]) ? 60 : 1) : 60;
  return on.map(d => ({title: title[0].toUpperCase() + title.slice(1), date: iso(d), start, len: Math.max(30, Math.min(LAST - start, Math.round(len / 30) * 30)), weekly: every, all: !c, did: {}}));
}
function spend(text) {
  const m = /^(?:(.+?)\s+)?\$(\d+(?:\.\d{1,2})?)(?:\s+(?:on\s+|for\s+)?(.+))?$/.exec(text.trim()); if (!m || !(m[1] || m[3]) || !+m[2]) return null;
  const t = str(m[1] || m[3], 40); return {t: t[0].toUpperCase() + t.slice(1), n: +m[2], date: iso(cursor())};
}
/** Each line goes where it belongs. */
function add(text) {
  const lines = String(text).split(/\n|;/).map(t => str(t.replace(/^\s*[-*\u2022]\s*/, ""), 120)).filter(Boolean).slice(0, 40); if (!lines.length) return;
  const old = {blocks: [...plan.blocks], dump: [...plan.dump], spends: [...plan.spends], tasks: [...plan.tasks]}, week = [], paid = [], kept = [], jobs = [];
  const whole = structuredClone(plan), told = [];
  for (const t of lines.flatMap(t => { const x = tell(t); if (!x) return [t]; told.push(...x.said); return x.rest; })) { const job = plan.tasks.length + jobs.length < MOST && taskLike(t) && taskOf(t); if (job) { jobs.push(job); continue; } const p = spend(t), got = !p && parse(t); if (p) paid.push(p); else if (got) week.push(got); else kept.push(t.slice(0, 90)); }
  plan.blocks.push(...week.flat()); plan.spends.push(...paid); plan.dump.unshift(...kept); plan.tasks.unshift(...jobs); commit();
  const b = week[0]?.[0], undo = () => Object.assign(plan, told.length ? whole : old);
  if (lines.length === 1 && b && !told.length) toast(`${b.title}: ${b.weekly ? "every " : ""}${week[0].length > 1 ? plural(week[0].length, "day") + (b.weekly ? " a week" : "") : b.weekly || days(today(), dateOf(b.date)) < 7 ? dateOf(b.date).toLocaleDateString("en-AU", {weekday: "long"}) : longDay(dateOf(b.date))}${b.all ? "" : ", " + clock(b.start)}`, undo);
  else toast([told.length && told.map((x, i) => i ? x : x[0].toUpperCase() + x.slice(1)).join(", "), jobs.length && `${jobs.length > 1 ? jobs.length + " tasks" : jobs[0].t} added to ${jobs.length > 1 ? "your projects" : jobs[0].project || "your projects"}`, week.length && `${week.length} in the week`, paid.length && `${dollars(paid.reduce((a, x) => a + x.n, 0))} spent`, kept.length && `${kept.length} on your list`].filter(Boolean).join(", "), undo);
}
/** Tap an example to see where it goes. */
function samples() {
  for (const [box, list] of [["#dump .try", ["Ring Mum Saturday 10am", "Coffee $6", "Slept 7.5 hours, read 20 pages"]], ["#view-week .try", ["Yoga every Tue and Thu 7am", "Dinner Saturday 7:30pm for 2 hours", "Jo\u2019s birthday 20 Jan"]], ["#view-tasks .try", ["Send the deck Friday #Launch !", "Book flights 20 June #Japan"]]]) $(box).replaceChildren(...list.map(t => act(t, () => { const f = box === "#dump .try" ? $("#dump textarea") : $(box.replace(".try", ".quick input")); f.value = box === "#dump .try" ? [f.value.trim(), t].filter(Boolean).join("\n") : t; f.focus(); })));
}
/** Say it instead. The browser does the listening. */
function listen() {
  const Rec = window.SpeechRecognition || window.webkitSpeechRecognition, b = $("#mic"), box = $("#dump textarea"); if (!Rec) return; b.hidden = false; let rec = null;
  b.onclick = () => {
    if (rec) return rec.stop(); rec = new Rec(); rec.lang = navigator.language || "en-AU"; rec.continuous = true; b.classList.add("on"); b.setAttribute("aria-pressed", "true");
    if (!flag("mic")) { flag("mic", "1"); toast("Listening. Your browser turns speech into text, and may use its maker\u2019s servers to do it."); }
    rec.onresult = e => { for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) box.value = [box.value.trim(), e.results[i][0].transcript.trim()].filter(Boolean).join("\n"); };
    rec.onerror = e => { if (e.error !== "no-speech" && e.error !== "aborted") toast("The microphone isn\u2019t available here."); }; rec.onend = () => { rec = null; b.classList.remove("on"); b.setAttribute("aria-pressed", "false"); };
    try { rec.start(); } catch { rec.onend(); }
  };
}

// ---- Photos of what it's for ----
function drawBoard() {
  const pics = plan.board, box = $("#board>div");
  box.replaceChildren(...pics.map((src, i) => el("button", {type: "button", className: "shot", "aria-label": `Photo ${i + 1}`, onclick: () => {
    const d = $("#keep"); d.firstElementChild.replaceChildren(el("img", {src, alt: "", className: "big"}), el("div", {className: "acts", style: "margin-top:12px"}, act("Take it down", () => { plan.board.splice(i, 1); commit(); d.close(); }), act("Close", () => d.close()))); d.showModal();
  }}, el("img", {src, alt: ""}))), ...pics.length < 6 ? [el("button", {type: "button", className: "shot", textContent: pics.length ? "Add" : "Add photos", onclick: () => $("#board input").click()})] : [], ...pics.length ? [] : [el("p", {className: "quiet", style: "grid-column:span 2;align-self:center", textContent: "The place, the people, the thing you\u2019re saving for."})]);
}
/** A photo cut to w by h, keeping a little more of the top, where faces are. */
async function shrink(f, w, h) {
  const im = await createImageBitmap(f), k = Math.max(w / im.width, h / im.height), c = el("canvas", {width: w, height: h}); c.getContext("2d").drawImage(im, (w - im.width * k) / 2, (h - im.height * k) * .4, im.width * k, im.height * k);
  const src = c.toDataURL("image/webp", .72); return src.startsWith("data:image/webp") ? src : c.toDataURL("image/jpeg", .72);
}
async function addPhotos(files) {
  for (const f of [...files].slice(0, 6 - plan.board.length)) {
    try {
      const im = await createImageBitmap(f), k = Math.min(1, 640 / Math.min(im.width, im.height)), c = el("canvas", {width: Math.round(im.width * k), height: Math.round(im.height * k)});
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); let src = c.toDataURL("image/webp", .78); if (!src.startsWith("data:image/webp")) src = c.toDataURL("image/jpeg", .78);
      plan.board.push(src); if (!save()) { plan.board.pop(); canSave = true; save(); toast("No room for more photos in this browser."); break; }
    } catch { toast("That photo couldn\u2019t be opened."); }
  }
  draw();
}
function drawDump() {
  const key = iso(cursor());
  $("#dump small").textContent = plan.dump.length ? `${plan.dump.length} on the list` : "";
  $("#dump ol").replaceChildren(...plan.dump.map((t, i) => el("li", {className: "row"}, check(false, `Clear: ${t}`, () => { plan.dump.splice(i, 1); commit(); focusOn("#dump textarea"); }), el("span", {textContent: t}),
    ...peek(key).top.some(x => !x.t) ? [el("button", {type: "button", className: "txt", textContent: "Do it", "aria-label": `Move to today: ${t}`, onclick: () => { const x = dayFor(key).top.find(x => !x.t); x.t = t; x.d = false; plan.dump.splice(i, 1); commit(); }})] : [])));
}
function drawLine() { const before = Object.entries(plan.days).filter(([k, v]) => v.line && k < iso(cursor())).sort((a, b) => a[0] < b[0] ? 1 : -1).slice(0, 3);
  $("#line ol").replaceChildren(...before.map(([k, v]) => el("li", {}, el("time", {textContent: `${+k.slice(8)} ${MONTHS[k.slice(5, 7) - 1].slice(0, 3)}`}), el("span", {textContent: v.line}))));
  const key = iso(cursor()), box = $("#line textarea"); if (document.activeElement !== box) box.value = peek(key).line; box.oninput = () => { dayFor(key).line = box.value; save(); }; }
const part = g => g.steps.length ? g.steps.filter(s => s.d).length / g.steps.length : 0;
const track = (p, key) => el("div", {className: "track"}, glide(el("i"), key, Math.min(100, p * 100), v => ({width: `${v}%`})));
/** The next thing to do on a goal, and a quiet word if the month it's due is getting close. */
function nextStep(g) {
  const s = g.steps.find(x => !x.d); if (!s) return g.steps.length ? "" : "Break it into steps";
  const now = today(), end = new Date(YEAR, g.by + 1, 0), gone = days(new Date(YEAR, 0, 1), now) / days(new Date(YEAR, 0, 1), end); return `${now > end ? "Past its month. " : gone - part(g) > .3 ? "Falling behind. " : ""}Next: ${s.t}`;
}
function drawAims() {
  const some = plan.goals.map((g, i) => [g, i]).filter(([g]) => part(g) < 1).sort((a, b) => a[0].by - b[0].by).slice(0, 4);
  $("#aims>div").replaceChildren(...some.map(([g, n]) => el("button", {type: "button", className: "aim", onclick: () => go("goals")}, picOf(g) ? picture(picOf(g), part(g), "aimpic" + n) : null, el("span", {}, el("span", {textContent: g.name}), el("small", {textContent: MONTHS[g.by].slice(0, 3)})), g.why ? el("small", {className: "why", textContent: g.why}) : null, el("small", {className: "why", textContent: nextStep(g)}), track(part(g), "aim" + n))),
    ...some.length ? [] : [el("p", {className: "quiet", textContent: plan.goals.length ? "Every goal is done. Set another?" : "What do you want done by December?"}), el("button", {type: "button", className: "txt", textContent: "Add a goal", onclick: () => editGoal()})]);
}

// ---- Week ----
/** Drag a block to another time or day. A repeating one moves for every week. */
let moved = false;
function drag(e, b) {
  moved = false; if (e.button || !matchMedia("(min-width:700px)").matches) return;
  const n = e.currentTarget, x0 = e.clientX, y0 = e.clientY, home = n.parentElement.dataset.day; let day = home, start = b.start; n.setPointerCapture(e.pointerId); // now, or a quick hand leaves it behind
  const on = m => {
    const x = m.clientX - x0, y = m.clientY - y0; if (!moved && Math.hypot(x, y) < 6) return;
    if (!moved) { moved = true; n.classList.add("drag"); }
    const lane = [...document.querySelectorAll("#grid .lane")].find(l => { const r = l.getBoundingClientRect(); return m.clientX >= r.left && m.clientX < r.right; });
    if (lane) day = lane.dataset.day;
    start = Math.max(FIRST, Math.min(LAST - b.len, b.start + Math.round(y / 22) * 30)); n.style.transform = `translate(${x}px,${(start - b.start) / 30 * 22}px)`; $("small", n).textContent = clock(start);
  };
  const off = m => {
    n.removeEventListener("pointermove", on); n.removeEventListener("pointerup", off); n.removeEventListener("pointercancel", off);
    if (!moved) return; setTimeout(() => { moved = false; });
    const old = {date: b.date, start: b.start}, by = days(new Date(home + "T00:00"), new Date(day + "T00:00"));
    if (m.type === "pointerup" && (by || start !== b.start)) { b.start = start; b.date = iso(shift(new Date(b.date + "T00:00"), by)); toast(`${b.title}: ${new Date(day + "T00:00").toLocaleDateString("en-AU", {weekday: "long"})}, ${clock(start)}`, () => Object.assign(b, old)); }
    commit();
  };
  n.addEventListener("pointermove", on); n.addEventListener("pointerup", off); n.addEventListener("pointercancel", off);
}
/** The review shape opens out from the middle when you arrive. */
function sweep(v) { drawRadar(v); if ($("#view-week").classList.contains("enter") && sweep.id !== v.join()) weekStone.grow(); sweep.id = v.join(); }
/** One day's blocks at so many pixels an hour, side by side only where they really overlap. */
function lanes(list, px, i0, key) {
  list = list.filter(b => !b.all); const ends = [], at = list.map(b => { let n = ends.findIndex(e => e <= b.start); if (n < 0) n = ends.length; ends[n] = b.start + b.len; return n; });
  return list.map((b, x) => {
    const near = list.map((o, y) => [o, at[y]]).filter(([o]) => o.start < b.start + b.len && b.start < o.start + o.len), w = Math.max(...near.map(([, n]) => n)) + 1;
    return el("button", {type: "button", className: `block${b.len * px > 2200 ? "" : " short"}${b.weekly ? " weekly" : ""}${b.did[key] ? " did" : ""}`, style: `--n:${x + i0};top:${(b.start - FIRST) / 60 * px}px;height:${b.len / 60 * px}px;left:${at[x] / w * 100}%;width:${100 / w}%`, onpointerdown: e => px === 44 && drag(e, b), onclick: e => { e.stopPropagation(); if (!moved) editBlock(b); }}, el("small", {textContent: clock(b.start)}), el("span", {textContent: b.title}));
  });
}
function drawWeek() {
  const mon = weekOf(), sun = shift(mon, 6), key = iso(mon), now = iso(today()), seen = plan.reviews[key];
  headline($("#weekname"), `${mon.getDate()}${mon.getMonth() === sun.getMonth() ? "" : " " + MONTHS[mon.getMonth()].slice(0, 3)} to ${sun.getDate()} ${mon.getMonth() === sun.getMonth() ? MONTHS[sun.getMonth()] : MONTHS[sun.getMonth()].slice(0, 3)}`);
  const to = k => () => { week = shift(mon, k * 7); draw(); };
  $("#weekmove").replaceChildren(act("Last week", to(-1), "Week before"), act("Next week", to(1), "Week after"), ...iso(monday(today())) === key ? [] : [act("This week", () => { week = null; draw(); })], act("Bring in my calendar", openCalendar), act("Add to my calendar", toCalendar), act("Reset the week", () => reset(0)));
  const f = $("#focus"); if (document.activeElement !== f) f.value = seen?.focus || ""; f.oninput = () => { reviewFor(key).focus = f.value; save(); };
  const cols = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = shift(mon, i), k = iso(d), list = blocksOn(d);
    const lane = el("div", {className: "lane"});
    lane.append(...lanes(list, 44, i * 2, k)); lane.dataset.day = k;
    lane.onclick = e => { if (e.target === lane && matchMedia("(min-width:700px)").matches) editBlock(null, k, FIRST + Math.floor(e.offsetY / 22) * 30); };
    if (k === now) lane.append(el("i", {className: "line", style: `top:${Math.max(0, Math.min(704, (mins() - FIRST) / 60 * 44))}px`}));
    if (!list.length) lane.append(el("p", {className: "quiet", textContent: "Free"}));
    return el("div", {className: `wday ${k === now ? "now" : ""}`}, el("header", {}, el("button", {type: "button", className: "name", "aria-label": `Open ${longDay(d)}`, onclick: () => { open = k === now ? null : d; go("today"); }}, el("span", {textContent: d.toLocaleDateString("en-AU", {weekday: "short"}) + " "}), el("b", {textContent: d.getDate()})),
      el("button", {type: "button", className: "plus", textContent: "+", "aria-label": `Add to ${longDay(d)}`, onclick: () => editBlock(null, k)})), el("div", {className: "alls"}, ...list.filter(b => b.all).map(b => el("button", {type: "button", className: "allday", textContent: b.title, onclick: () => editBlock(b)})), ...(filed().due[k] || []).map(t => el("button", {type: "button", className: `allday owed${t.at === "done" ? " did" : ""}`, textContent: t.t, title: `Due: ${t.t}`, "aria-label": `Due: ${t.t}`, onclick: () => editTask(t)}))), lane);
  });
  $("#grid").style.setProperty("--alls", Math.max(...[0, 1, 2, 3, 4, 5, 6].map(i => blocksOn(shift(mon, i)).filter(b => b.all).length + (filed().due[iso(shift(mon, i))] || []).length)) * 34 + "px");
  $("#grid").replaceChildren(el("div", {className: "hours", "aria-hidden": "true"}, ...Array.from({length: 16}, (_, i) => el("span", {textContent: clock(FIRST + i * 60)}))), ...cols);
  sweep(seen?.rates || AREAS.map(() => 0));
  $("#rates").replaceChildren(...AREAS.map((a, i) => {
    const out = el("output", {textContent: seen?.rates[i] || "\u2013"}), r = el("input", {type: "range", min: 0, max: 10, value: seen?.rates[i] || 0, style: `--v:${seen?.rates[i] || 0}`, "aria-label": a, oninput: () => { r.style.setProperty("--v", r.value); sweep.id = ""; const v = reviewFor(key); v.rates[i] = +r.value; out.textContent = +r.value || "\u2013"; save(); drawRadar(v.rates); lowest(v.rates); }});
    return el("label", {}, a, r, out);
  }), el("p", {id: "lowest"})); lowest(seen?.rates || []);
  $("#words").replaceChildren(...[["well", "What went well"], ["change", "What to change next week"]].map(([k, name]) => { const t = el("textarea", {rows: 3, maxLength: 400, value: seen?.[k] || ""}); t.oninput = () => { reviewFor(key)[k] = t.value; save(); }; return el("label", {}, name, t); }));
}
function paintRates(v) { document.querySelectorAll("#rates label").forEach((l, i) => { const r = $("input", l); r.value = v[i]; r.style.setProperty("--v", v[i]); $("output", l).textContent = v[i] || "\u2013"; }); }
function lowest(v) { const got = v.map((n, i) => [n, AREAS[i]]).filter(([n]) => n); $("#lowest").textContent = got.length > 2 ? `Lowest right now: ${got.sort((a, b) => a[0] - b[0])[0][1]}. Give it an hour this week.` : ""; }
/** Three short steps on a Sunday: look back, clear the list, choose what comes next. */
function reset(at) {
  const now = today(), mon = monday(now), next = dow(now) > 3 ? shift(mon, 7) : mon, back = dow(now) > 3 ? mon : shift(mon, -7), keys = [0, 1, 2, 3, 4, 5, 6].map(i => iso(shift(back, i))).filter(k => k <= iso(now)), box = $("#keep"), lates = plan.tasks.filter(isLate), good = keys.filter(k => { const [a, b] = score(k); return a / b >= .5; }).length, slept = keys.map(k => peek(k).sleep).filter(Boolean);
  const foot = (text, go) => el("div", {className: "foot"}, el("button", {type: "button", className: "solid", textContent: text, onclick: go}), el("button", {type: "button", className: "x", textContent: at ? "Back" : "Not now", onclick: () => at ? reset(at - 1) : box.close()}));
  const steps = [() => { const well = el("textarea", {className: "box", rows: 3, maxLength: 400, value: plan.reviews[iso(back)]?.well || "", "aria-label": "What went well"}); return [el("h2", {textContent: "Look back"}), el("div", {className: "facts"}, ...[[good, "good days"], [keys.reduce((a, k) => a + peek(k).move, 0), "minutes moving"], [slept.length ? +(slept.reduce((a, b) => a + b) / slept.length).toFixed(1) : "\u2013", "hours a night"]].map(([n, t]) => el("p", {className: "figure"}, el("b", {textContent: n}), el("small", {textContent: t})))), el("p", {textContent: "What went well?", style: "margin:16px 0 8px"}), well, foot("Next", () => { reviewFor(iso(back)).well = str(well.value, 400); commit(); reset(1); })]; },
    () => [el("h2", {textContent: "Clear the list"}), el("ol", {className: "rows"}, ...plan.dump.map((t, i) => el("li", {}, check(false, `Clear: ${t}`, () => { plan.dump.splice(i, 1); commit(); reset(1); }), el("span", {textContent: t})))), el("p", {className: "quiet", textContent: plan.dump.length ? "Tick off what\u2019s done or no longer matters. The rest stays." : "Nothing on it. Nice."}), ...lates.length ? [el("p", {textContent: `${plural(lates.length, "task")} ${lates.length === 1 ? "is" : "are"} late.`, style: "margin-top:16px"}), el("div", {className: "acts"}, act(`Move ${lates.length === 1 ? "it" : "them"} to ${longDay(next < now ? now : next)}`, () => { for (const t of lates) t.by = iso(next < now ? now : next); commit(); reset(1); }), act(`Take off the ${lates.length === 1 ? "date" : "dates"}`, () => { for (const t of lates) t.by = ""; commit(); reset(1); }))] : [], foot("Next", () => reset(2))],
    () => { const f = el("input", {type: "text", className: "box", maxLength: 90, value: plan.reviews[iso(next)]?.focus || "", placeholder: "One thing", "aria-label": "Focus for the week"}), key = iso(next < now ? now : next), tasks = [0, 1, 2].map(i => el("input", {type: "text", className: "box", maxLength: 90, style: "margin-top:8px", value: peek(key).top[i].t, placeholder: ["First", "Second", "Third"][i], "aria-label": `Task ${i + 1}`}));
      return [el("h2", {textContent: "Choose what comes next"}), el("p", {textContent: "What is the week for?", style: "margin-bottom:8px"}), f, el("p", {textContent: `Three things for ${dateOf(key).toLocaleDateString("en-AU", {weekday: "long"})}`, style: "margin-top:18px"}), ...tasks, foot("Done", () => { reviewFor(iso(next)).focus = str(f.value, 90); tasks.forEach((t, i) => { const x = dayFor(key).top[i]; if (x.t !== str(t.value, 90)) Object.assign(x, {t: str(t.value, 90), d: false}); }); commit(); box.close(); toast("Your week is set."); })]; }];
  box.firstElementChild.replaceChildren(...steps[at]()); if (!box.open) box.showModal(); box.scrollTop = 0;
}
/** The parts of a life as a faceted stone. It lies back, faces you when you reach for it, and each point drags. */
function stone(box, onset, sliders) {
  const n = AREAS.length, C = Math.cos, S = Math.sin; let v = AREAS.map(() => 0), tilt = .66, aim = .66, yaw = .3, turn = 0, grow = 1, held = null, busy = false, sway = 0, beam = 0, sorted = "";
  const make = (t, a) => SVG(t, a), rings = [30, 60, 90].map(() => make("polygon", {fill: "none", stroke: "currentColor", opacity: .3})), rays = AREAS.map(() => make("line", {stroke: "currentColor", opacity: .16})), faces = AREAS.map(() => make("polygon", {class: "face", "stroke-linejoin": "round"})), ring = make("polygon", {fill: "none", stroke: "var(--accent)", "stroke-width": 1.5}), paint3 = `stone${box.id}`, edge = make("polygon", {class: "shape", style: `stroke:url(#${paint3})`, "stroke-width": 2.5, "stroke-linejoin": "round"}),
    dots = AREAS.map(() => make("circle", {r: 5})), hits = AREAS.map((a, i) => make("circle", {r: 16, class: "hit", ...sliders ? {role: "slider", tabindex: 0, "aria-label": a, "aria-valuemin": 0, "aria-valuemax": 10} : {}})), names = AREAS.map(a => { const t = make("text", {fill: "currentColor", "font-size": 14, "text-anchor": "middle"}); t.textContent = a; return t; });
  const svg = make("svg", {viewBox: "20 6 260 232", role: sliders ? "group" : "img"}); svg.append(make("defs", {}), ...rings, ring, ...rays, ...faces, edge, ...dots, ...names, ...hits); svg.firstChild.append(burn(paint3, 60, 200, 230, 40)); box.replaceChildren(svg);
  const at = (i, r, z = 0) => { const a = i / n * 2 * Math.PI - Math.PI / 2 + turn + sway; return [150 + C(a) * r, 122 + S(a) * r * C(tilt) - z * S(tilt)]; }, pts = l => l.map(q => q.map(x => x.toFixed(1)).join()).join(" ");
  const paint = () => {
    const w = v.map(x => x * grow * 9), mid = w.reduce((a, b) => a + b, 0) / n, tip = at(0, 0, mid * 1.15); [30, 60, 90].forEach((q, k) => rings[k].setAttribute("points", pts(AREAS.map((_, i) => at(i, q)))));
    AREAS.forEach((a, i) => { const [x, y] = at(i, 90), [tx, ty] = at(i, 107), m = (i + .5) / n * 2 * Math.PI - Math.PI / 2 + turn + sway, d = at(i, v[i] ? w[i] : 45); for (const [k, q] of [["x1", 150], ["y1", 122], ["x2", x], ["y2", y]]) rays[i].setAttribute(k, q);
      faces[i].setAttribute("points", pts([at(i, w[i]), at((i + 1) % n, w[(i + 1) % n]), tip])); faces[i].style.fillOpacity = (.2 + .5 * (.5 + .5 * C(m + 2.3))).toFixed(2);
      names[i].setAttribute("x", (tx + Math.max(-1, Math.min(1, (tx - 150) / 40)) * a.length * 3.7).toFixed(1)); names[i].setAttribute("y", (ty + 5).toFixed(1)); dots[i].setAttribute("r", (5 + (beam ? 3.2 * Math.exp(-((((v[i] ? w[i] : 45) - beam) / 9) ** 2)) : 0)).toFixed(1)); for (const o of [dots[i], hits[i]]) { o.setAttribute("cx", d[0]); o.setAttribute("cy", d[1]); } dots[i].setAttribute("class", v[i] ? "" : "none"); if (sliders) hits[i].setAttribute("aria-valuenow", v[i]); });
    edge.setAttribute("points", pts(AREAS.map((_, i) => at(i, w[i])))); const order = AREAS.map((_, i) => i).sort((a, b) => S((a + .5) / n * 2 * Math.PI - Math.PI / 2 + turn) - S((b + .5) / n * 2 * Math.PI - Math.PI / 2 + turn)); if (sorted !== (sorted = order.join())) order.forEach(i => svg.insertBefore(faces[i], edge)); ring.setAttribute("points", pts(AREAS.map((_, i) => at(i, beam)))); ring.style.opacity = beam ? (.75 * (1 - beam / 100)).toFixed(2) : 0;
  };
  const step = () => { busy = false; const flat = aim === 0, to = flat ? 0 : yaw; tilt += (aim - tilt) * .16; turn += (to - turn) * .12; grow += (1 - grow) * .07; const more = Math.abs(aim - tilt) + Math.abs(to - turn) + Math.abs(1 - grow) > .004; if (!more) { tilt = aim; turn = to; grow = 1; } paint(); if (more) move(); };
  const move = () => { if (still.matches) { tilt = aim; turn = aim ? yaw : 0; grow = 1; paint(); } else if (!busy) { busy = true; requestAnimationFrame(step); } }, face = f => { aim = f ? 0 : .66; move(); };
  const put = (i, x) => { v = v.map((o, k) => k === i ? Math.max(1, Math.min(10, x)) : o); svg.setAttribute("aria-label", say()); onset([...v]); paint(); }, say = () => AREAS.map((a, i) => `${a} ${v[i]}`).join(", ");
  svg.onpointerenter = () => face(true); svg.onpointerleave = () => { if (held === null) face(false); }; svg.addEventListener("focusin", () => face(true)); svg.addEventListener("focusout", () => face(false));
  svg.onpointerdown = e => { const hit = hits.indexOf(e.target); if (e.button || hit < 0 && e.pointerType !== "mouse") return; e.preventDefault(); svg.setPointerCapture(e.pointerId); held = hit; drag(e); };
  const drag = e => { const b = svg.getBoundingClientRect(), dx = (e.clientX - b.left) / b.width * 260 - 130, dy = ((e.clientY - b.top) / b.height * 232 - 116) / C(tilt); if (held < 0) held = ((Math.round((Math.atan2(dy, dx) - turn - sway + Math.PI / 2) / (2 * Math.PI) * n) % n) + n) % n; const a = held / n * 2 * Math.PI - Math.PI / 2 + turn + sway; put(held, Math.round((dx * C(a) + dy * S(a)) / 9)); };
  svg.onpointermove = e => { if (held !== null) drag(e); }; svg.onpointerup = svg.onpointercancel = e => { if (held === null) return; held = null; if (e.pointerType !== "mouse") face(false); commit(); };
  if (sliders) hits.forEach((h, i) => { h.onkeydown = e => { const k = {ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1}[e.key]; if (k) { e.preventDefault(); put(i, (v[i] || 5) + k); save(); } }; });
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || !aim || still.matches) return; yaw = .3 + (e.clientX / innerWidth - .5) * .7; if (box.offsetParent) move(); });
  live(svg, t => { if (held === null) sway = S(t * .55) * .15 * tilt / .66; const k = t % 4.2 / 2.6; beam = k < 1 ? 100 * (1 - (1 - k) ** 2) : 0; paint(); }, 40);
  return {set(x) { if (held === null) { v = [...x]; svg.setAttribute("aria-label", say()); paint(); } }, grow() { grow = 0; turn = -1.6; move(); }};
}
let weekStone, dayStone;
function drawRadar(v) { weekStone ??= stone($("#radar"), x => { reviewFor(iso(weekOf())).rates = x; lowest(x); paintRates(x); }); weekStone.set(v); }
/** The same shape on Today: this week's ratings, or the last ones given. */
function drawLife() {
  const key = iso(monday(cursor())), last = Object.keys(plan.reviews).filter(k => k <= key && plan.reviews[k].rates.some(Boolean)).sort().pop(), v = last ? plan.reviews[last].rates : AREAS.map(() => 0);
  const words = x => { const got = x.map((n, i) => [n, AREAS[i]]).filter(([n]) => n); $("#life header small").textContent = got.length ? `${(got.reduce((a, [n]) => a + n, 0) / got.length).toFixed(1)} average` : ""; $("#life p").textContent = got.length > 2 ? `Lowest right now: ${got.sort((a, b) => a[0] - b[0])[0][1]}` : "Drag a point to rate it out of 10"; };
  const first = !dayStone; dayStone ??= stone($("#life div"), x => { reviewFor(iso(monday(cursor()))).rates = x; words(x); }, true); dayStone.set(v); words(v); if (first) setTimeout(() => dayStone.grow(), 300);
}
function sheet(title, fields, onSave, onDelete, more = []) {
  const box = $("#settings");
  box.firstElementChild.replaceChildren(el("h2", {textContent: title}), ...fields.map(([name, f]) => el(f.tagName === "DIV" ? "div" : "label", {...f.tagName === "DIV" && {className: "field"}}, name, f)),
    ...onDelete ? [el("div", {className: "acts", style: "margin-top:12px"}, act("Delete", () => { onDelete(); commit(); box.close(); }), ...more)] : [],
    el("button", {className: "solid", textContent: "Save", onclick: e => { if (onSave() === false) { e.preventDefault(); fields[0][1].focus(); } else commit(); }}));
  box.showModal(); box.scrollTop = 0; fields[0][1].focus();
}
const pick = (options, value) => { const s = el("select", {}, ...options.map(([v, t]) => el("option", {value: v, textContent: t}))); s.value = value; return s; };
function editBlock(b, date, start = 540) {
  const title = el("input", {type: "text", maxLength: 60, value: b?.title || "", placeholder: "Swim, barber, dinner"}), day = el("input", {type: "date", value: b?.date || date});
  const at = pick(Array.from({length: 32}, (_, i) => [FIRST + i * 30, clock(FIRST + i * 30)]), b?.start ?? start);
  const len = pick([[30, "30 minutes"], [60, "1 hour"], [90, "1.5 hours"], [120, "2 hours"], [180, "3 hours"], [240, "4 hours"], [480, "8 hours"], ...b && ![30, 60, 90, 120, 180, 240, 480].includes(b.len) ? [[b.len, `${b.len / 60} hours`]] : []], b?.len || 60);
  const weekly = pick([["", "Just once"], ["1", "Every week"]], b?.weekly ? "1" : ""), all = pick([["", "At a time"], ["1", "All day"]], b?.all ? "1" : "");
  sheet(b ? "Change this" : "Add to your schedule", [["What", title], ["Day", day], ["When", all], ["Starts", at], ["For", len], ["Repeats", weekly]], () => {
    if (!str(title.value, 60) || !DAY.test(day.value)) return false;
    const next = {title: str(title.value, 60), date: day.value, start: +at.value, len: Math.min(+len.value, LAST - at.value), weekly: !!weekly.value, all: !!all.value, did: b?.did || {}};
    b ? Object.assign(b, next) : plan.blocks.push(next);
  }, b && (() => { plan.blocks.splice(plan.blocks.indexOf(b), 1); }), b ? [toGoogle(b)] : []);
}

// ---- Goals ----
function drawGoals() {
  for (const [sel, k] of [["#word input", "word"], ["#word input+input", "wordline"]]) { const f = $(sel); if (document.activeElement !== f) f.value = plan[k]; f.oninput = () => { plan[k] = str(f.value, f.maxLength); save(); }; }
  $("#goals").replaceChildren(...plan.goals.map((g, n) => el("section", {className: "goal w"}, ...picOf(g) ? [picture(picOf(g), part(g), "pic" + n)] : [],
    el("div", {className: "split"}, el("div", {}, el("h2", {textContent: g.name}), el("p", {className: "small", textContent: `By the end of ${MONTHS[g.by]}`}), ...g.why ? [el("p", {className: "why", textContent: `\u201c${g.why}\u201d`})] : []), ring(part(g), `${Math.round(part(g) * 100)}% done`, "goal" + n)),
    ...g.steps.map((s, i) => el("div", {className: "row"}, check(s.d, `Done: ${s.t}`, () => { s.d = !s.d; commit(); if (s.d && part(g) === 1) setTimeout(() => { const r = $(`#goals .goal:nth-child(${n + 1}) .split svg`); if (r) sparks(r, fire() || accent(), 24); }, 380); focusOn(`#goals .goal:nth-child(${n + 1}) .row:nth-of-type(${i + 2}) .tick`); }), el("span", {textContent: s.t, className: s.d ? "done" : ""}))),
    el("button", {type: "button", className: "txt", textContent: "Change", "aria-label": `Change ${g.name}`, onclick: () => editGoal(g)}))),
    ...plan.goals.length ? [] : [el("p", {className: "quiet", textContent: "Pick one thing you want done by December, then break it into steps small enough to start this week."})]);
}
/** The built-in pictures, one of your own, or none. An empty value follows the goal's name. */
function pickPic(value, named) {
  const box = el("div", {className: "pics", role: "radiogroup", "aria-label": "Picture"}), file = el("input", {type: "file", accept: "image/*", hidden: true}); box.value = value; let own = OWN_PIC.test(value) ? value : "";
  const mark = () => { const on = picOf({name: named(), pic: box.value}); for (const b of box.querySelectorAll("button[data-src]")) b.setAttribute("aria-checked", String(b.dataset.src === on)); };
  const one = (src, label, v) => { const b = el("button", {type: "button", role: "radio", "aria-label": label, onclick: () => { box.value = v; mark(); }}, src ? el("span", {}, el("img", {src, alt: ""})) : "None"); b.dataset.src = src; return b; };
  const fill = () => { box.replaceChildren(...own ? [one(own, "Your photo", own)] : [], el("button", {type: "button", textContent: own ? "Change" : "Your photo", onclick: () => file.click()}), ...Object.entries(PIC_NAMES).filter(([k]) => GOALPICS[k]).map(([k, n]) => one(GOALPICS[k], n, k)), one("", "No picture", "none"), file); mark(); };
  file.onchange = async () => { const f = file.files[0]; file.value = ""; if (!f) return; try { own = box.value = await shrink(f, 720, 405); fill(); } catch { toast("That photo couldn\u2019t be opened."); } };
  box.guess = mark; fill(); return box;
}
function editGoal(g) {
  const name = el("input", {type: "text", maxLength: 60, value: g?.name || "", placeholder: "Run a half marathon"}), why = el("input", {type: "text", maxLength: 120, value: g?.why || "", placeholder: "To prove I can"}), by = pick(MONTHS.map((m, i) => [i, m]), g?.by ?? 11), steps = el("textarea", {rows: 6, value: g ? g.steps.map(s => s.t).join("\n") : "", placeholder: "One step on each line"}), pics = pickPic(g?.pic || "", () => name.value);
  name.addEventListener("input", () => pics.guess());
  sheet(g ? "Change this goal" : "Add a goal", [["Goal", name], ["Why", why], ["Done by", by], ["Steps", steps], ["Picture", pics]], () => {
    if (!str(name.value, 60)) return false;
    const next = {name: str(name.value, 60), why: str(why.value, 120), by: +by.value, steps: steps.value.split("\n").map(t => str(t, 90)).filter(Boolean).slice(0, 12).map(t => ({t, d: !!g?.steps.find(s => s.t === t)?.d}))};
    if (pics.value) next.pic = pics.value; else if (g) delete g.pic;
    g ? Object.assign(g, next) : plan.goals.push(next);
  }, g && (() => { plan.goals.splice(plan.goals.indexOf(g), 1); }));
}
const goodDays = () => { const now = iso(today()); let n = 0; for (let d = new Date(YEAR, 0, 1); d.getFullYear() === YEAR && iso(d) <= now; d = shift(d, 1)) { const [a, b] = score(iso(d)); if (a / b >= .5) n++; } return n; };
let sky;
function drawHeat() {
  const now = iso(today()); let good = 0;
  const rows = MONTHS.map((name, m) => el("div", {className: "mrow"}, el("span", {textContent: name.slice(0, 3)}), ...Array.from({length: new Date(YEAR, m + 1, 0).getDate()}, (_, i) => {
    const key = iso(new Date(YEAR, m, i + 1)), [a, b] = score(key); if (key <= now && a / b >= .5) good++;
    return el("i", {className: key === now ? "now" : "", style: `--n:${m * 31 + i};--v:${key <= now && a ? Math.max(.2, a / b).toFixed(2) : 0}`});
  })));
  if (replaying) { cancelAnimationFrame(replaying); replaying = 0; $("#replay").textContent = "Replay the year"; } $("#heat small").textContent = ""; $("#replay").hidden = still.matches;
  sky ??= skyline(); sky.set(drawHeat.list = rows.flatMap((r, m) => [...r.querySelectorAll("i")].map((n, i) => ({a: i - 15.5, b: (m - 6) * 1.25, i: m * 31 + i, v: +n.style.getPropertyValue("--v"), now: n.className === "now", key: iso(new Date(YEAR, m, i + 1))}))));
  const box = $("#heat div"); box.replaceChildren(...rows); box.setAttribute("aria-label", `${plural(good, "day")} at least half done this year`);
  headline($("#yearname"), `${plural(good, "good day")} so far`);
}
/** What the ticks add up to: totals and runs for each habit, then sleep and water. */
function drawTallies() {
  const now = today(), first = new Date(YEAR, 0, 1), n = Math.max(0, Math.min(365, days(first, now) + 1)), keys = Array.from({length: n}, (_, i) => iso(shift(first, i)));
  const cell = (big, unit, name, note, ...more) => el("div", {className: `tally${more.length ? " long" : ""}`}, el("h3", {textContent: name}), el("p", {}, el("b", {textContent: big}), ` ${unit}`), el("p", {className: "small", textContent: note}), ...more);
  const habits = plan.habits.map(h => { const total = keys.filter(k => h.days[k]).length, r = runs(h, keys); return cell(total, total === 1 ? "day" : "days", h.name, r.best ? `Best run ${r.best}, now on ${r.now}` : "Tick it today to start a run"); });
  const slept = keys.filter(k => peek(k).sleep), mean = a => a.length ? a.reduce((t, k) => t + peek(k).sleep, 0) / a.length : 0, full = keys.filter(k => peek(k).water >= plan.water).length;
  const months = MONTHS.map((m, i) => mean(slept.filter(k => +k.slice(5, 7) === i + 1)));
  $("#tallies>div").replaceChildren(...habits,
    cell(full, full === 1 ? "day" : "days", "Water", `${plan.water} glasses or more`),
    cell(slept.length ? mean(slept).toFixed(1) : "\u2013", "hours", "Sleep", "Average night, month by month", el("div", {className: "bars", style: `--goal:${plan.rest * 8}`, role: "img", "aria-label": MONTHS.map((m, i) => months[i] ? `${m} ${months[i].toFixed(1)} hours` : "").filter(Boolean).join(", ") || "Nothing logged yet"}, ...months.map((h, i) => el("i", {className: i === monthOf(now) ? "on" : "", style: `height:${Math.min(100, h * 8)}%`}))), el("div", {className: "letters", "aria-hidden": "true"}, ..."JFMAMJJASOND".split("").map(c => el("span", {textContent: c})))),
    cell(keys.reduce((a, k) => a + peek(k).move, 0) / 60 | 0, "hours", "Move", `${keys.filter(k => peek(k).move >= plan.move).length} days past ${plan.move} minutes`),
    cell(Math.round(keys.reduce((a, k) => a + peek(k).focus, 0) / 60), "hours", "Focus", "Time on one thing at a time"),
    cell(keys.reduce((a, k) => a + peek(k).pages, 0), "pages", "Reading", plan.shelf.length ? `Finished: ${plan.shelf.slice(-4).map(x => x.t).join(", ")}` : "Finish a book and it goes on your shelf"));
  const best = Math.max(0, ...plan.habits.map(h => runs(h, keys).best)), good = keys.filter(k => { const [a, b] = score(k); return a / b >= .5; }).length, whole = keys.some(k => { const [a, b] = score(k); return a === b && b > 1; });
  const firsts = [["Finish a whole day", whole], ["Seven days in a row", best >= 7], ["Thirty days in a row", best >= 30], ["Ten good days", good >= 10], ["A hundred good days", good >= 100], ["Finish a step of a goal", plan.goals.some(part)], ["Finish a whole goal", plan.goals.some(g => part(g) === 1)], ["Finish a book", plan.shelf.length > 0], ["A week of full-water days", full >= 7], ["Ten hours moving", keys.reduce((a, k) => a + peek(k).move, 0) >= 600], ["Thirty days without something", plan.quits.some(q => days(dateOf(q.since), now) >= 30)], ["Four weekly reviews", Object.values(plan.reviews).filter(r => r.rates.some(Boolean) || r.well).length >= 4]];
  $("#firsts small").textContent = `${firsts.filter(f => f[1]).length} of ${firsts.length}`; $("#firsts ol").replaceChildren(...firsts.map(([t, on]) => el("li", {className: on ? "got" : ""}, el("i"), t)));
}
const link = u => `${u}?utm_source=dashboard-2027&utm_medium=dashboard&utm_campaign=2027`;
function drawNumbers() {
  for (const where of ["#counts", "#numbers"]) $(`${where}>div`).replaceChildren(...plan.numbers.map((n, i) => {
    const step = (s, label, sign) => el("button", {type: "button", textContent: sign, "aria-label": `${label} ${n.step}: ${n.name}`, onclick: () => {
      n.now = Math.max(0, +(n.now + s * n.step).toFixed(2)); commit(); focusOn(`${where} .num:nth-child(${i + 1}) .stepper button:nth-child(${s < 0 ? 1 : 2})`); }});
    return el("div", {className: "num"},
      el("div", {}, roll(el("b"), where + i, n.now, tidy), el("span", {textContent: ` of ${tidy(n.target)}`}), el("br"), el("span", {textContent: n.name})),
      el("div", {className: "stepper"}, step(-1, "Take off", "\u2212"), step(1, "Add", "+")),
      track(n.now / n.target, where + "bar" + i));
  }));
}
function drawRead(items) {
  $("#read ul").replaceChildren(...items.slice(0, 4).map(a => el("li", {}, el("a", {href: link(a.url), target: "_blank", rel: "noopener"}, el("span", {className: "pic"}, photo(a.img)), el("b", {textContent: a.title})))));
}
/** On manofmany.com the stories are today's. A downloaded copy can't read the feed, so it keeps the ones it shipped with. */
async function latest() {
  drawRead(DATA.latest);
  if (location.hostname.replace(/^www\./, "") !== "manofmany.com") return;
  try {
    const xml = new DOMParser().parseFromString(await (await fetch("/feed")).text(), "text/xml");
    const got = [...xml.querySelectorAll("item")].map(i => ({title: $("title", i).textContent, url: $("link", i).textContent.trim(), img: i.getElementsByTagName("media:content")[0]?.getAttribute("url")}))
      .filter(a => a.img && a.url.startsWith("https://manofmany.com/"));
    if (got.length >= 4) drawRead(got);
  } catch { /* the shipped stories stay */ }
}
function drawNotes() {
  const box = $("#notes"); if (box.contains(document.activeElement)) return;
  $("#addnote").onclick = () => { plan.notes.unshift({title: "", text: ""}); drawNotes(); $("input", box).focus(); };
  box.replaceChildren(...plan.notes.map(n => { const title = el("input", {type: "text", maxLength: 80, value: n.title, placeholder: "Title", "aria-label": "Title"}), text = el("textarea", {maxLength: 6000, value: n.text, placeholder: "Write anything", "aria-label": "Note"}); title.oninput = () => { n.title = title.value; save(); }; text.oninput = () => { n.text = text.value; save(); };
    return el("section", {className: "w note"}, title, text, act("Delete", () => { const i = plan.notes.indexOf(n); plan.notes.splice(i, 1); commit(); toast("Note deleted", () => plan.notes.splice(i, 0, n)); })); }), ...plan.notes.length ? [] : [el("p", {className: "quiet", textContent: "Gift ideas, restaurant names, the thing you\u2019ll forget by lunch."})]);
}
function focusOn(sel) { $(sel)?.focus({preventScroll: true}); }
function draw() { index = null; carry(); drawLook(); drawTabs(); drawHero(); drawTop(); drawLife(); drawPlan(); drawHabits(); drawTrain(); drawWater(); drawSleep(); drawMove(); drawReading(); drawCheck(); drawSince(); drawMoney(); drawNotes(); drawDump(); drawAims(); drawBoard(); drawLine(); drawWeek(); drawTasks(); drawGoals(); drawNumbers(); drawHeat(); drawTallies(); drawSays(); drawTiles(); drawHello(); drawLetter(); $("#month-pic").textContent = `Share ${MONTHS[recapMonth().getMonth()]}`; }
function commit() { save(); draw(); }

// ---- Settings ----
/** Look and colour, used on the way in and in settings. */
function pickers(pick) {
  const set = (cls, all, key, paint) => el("div", {className: cls, role: "radiogroup", "aria-label": {look: "Look", type: "Lettering", accent: "Colour"}[key]}, ...Object.entries(all).map(([id, v]) => el("button", {type: "button", role: "radio", "aria-checked": String(plan[key] === id), "data-id": id, "aria-label": v[0], textContent: key === "accent" ? "" : v[0], style: paint(v, id), onclick: e => {
    pick({[key]: id}); e.currentTarget.parentElement.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", String(b === e.currentTarget))); }})));
  const colours = set("accents", ACCENTS, "accent", v => `background:${v[0] === "Fire" ? `linear-gradient(135deg,${FIRE.dark})` : v[1] || "var(--ink)"}`), own = el("input", {type: "color", value: HEX.test(plan.accent) ? plan.accent : "#d4523a", "aria-label": "Any colour", oninput: () => { pick({accent: own.value}); colours.querySelectorAll("button").forEach(b => b.setAttribute("aria-checked", "false")); }}); colours.append(el("label", {title: "Any colour"}, own));
  return [set("looks", LOOKS, "look", v => `background:${v[1]};color:${v[2]}`), colours, set("types", TYPES, "type", (v, id) => `font-family:${id}`)];
}
const soFar = () => { const r = plan.reviews[iso(monday(today()))]?.rates, l = [plan.word && `My word for the year: ${plan.word}. ${plan.wordline}`, r?.some(Boolean) && `How I rate each part of my life out of 10: ${AREAS.map((a, i) => r[i] ? `${a} ${r[i]}` : "").filter(Boolean).join(", ")}.`, plan.goals.length && `Goals so far: ${plan.goals.map(g => `${g.name} by ${MONTHS[g.by]}`).join("; ")}.`].filter(Boolean); return l.length ? `\n\nWhat I have so far, so build on it rather than start again:\n${l.join("\n")}` : ""; };
const PROMPT = () => `Interview me about my 2027, one question at a time, then write my plan. Ask what I want finished by December, what I keep putting off, how much time I have each week, three or four goals and the steps to each, what my normal week looks like, three habits worth keeping and on which days, two or three numbers worth counting, what I spend in a month, and one word for the year. If you can read my calendar, look at a normal week first and ask me about it. Push back if I pick too much.

When we're done, reply with only this JSON, filled in:
{"goals":[{"name":"Run a half marathon","by":8,"why":"To prove I can","steps":["Run 5 km without stopping"]}],"week":[{"title":"Swim","day":"Monday","start":"07:00","minutes":60}],"habits":[{"name":"Lift weights","on":["mon","wed","fri"],"cue":"After work"}],"numbers":[{"name":"Books read","target":12,"step":1}],"quits":[{"name":"Smoking","since":"2027-01-01"}],"tasks":[{"name":"Book the venue","project":"Wedding","due":"2027-02-01"}],"word":"Steady","wordline":"Fewer things, done properly","budget":2000,"move":30,"pages":20}

Keep names under 40 characters. "by" is the month, 0 for January to 11 for December. "why" is my reason in my own words. Each goal has 3 to 6 steps, and the first is small enough for this week. "tasks" are one-off jobs, up to 20, each with a project of a word or two and a due date if there is one. "week" is what repeats every week, between 06:00 and 22:00. Up to 6 goals, 5 habits and 4 numbers. "budget" is a month's spending, "move" is minutes a day and "pages" is pages a day. A habit's "cue" is the thing I already do that it follows. Leave out anything I don't want.`;
function openSettings() {
  const box = $("#settings"), form = box.firstElementChild, draft = structuredClone(plan);
  const note = el("p", {className: "small", role: "status"});
  const name = el("input", {type: "text", maxLength: 24, value: plan.name}), [looks, accents, types] = pickers(k => { Object.assign(plan, k); commit(); });
  const habits = [0, 1, 2, 3, 4].map(i => { const on = [...draft.habits[i]?.on || ALL()], n = el("input", {type: "text", maxLength: 40, value: draft.habits[i]?.name || "", "aria-label": `Habit ${i + 1}`}), cue = el("input", {type: "text", className: "cue", maxLength: 60, value: draft.habits[i]?.cue || "", placeholder: ["After my coffee", "When I get home", "Before I sit down", "After dinner", "When my alarm goes"][i], "aria-label": `Habit ${i + 1}: when`});
    return {n, on, cue, row: el("div", {className: "hab"}, n, el("div", {}, ..."MTWTFSS".split("").map((c, k) => el("button", {type: "button", textContent: c, "aria-label": WDAYS[k], "aria-pressed": String(!!on[k]), onclick: e => { on[k] = +!on[k]; e.currentTarget.setAttribute("aria-pressed", String(!!on[k])); }}))), cue)}; });
  const hide = new Set(draft.hide), cards = el("div", {className: "chips"}, ...Object.entries(CARDS).map(([id, t]) => el("button", {type: "button", textContent: t, "aria-pressed": String(!hide.has(id)), onclick: e => { hide.has(id) ? hide.delete(id) : hide.add(id); e.currentTarget.setAttribute("aria-pressed", String(!hide.has(id))); }})));
  const marks = Object.fromEntries(Object.entries({water: "Glasses", rest: "Hours asleep", move: "Minutes moving", pages: "Pages", budget: "Monthly spend"}).map(([k, t]) => [k, [t, el("input", {type: "number", min: 0, inputMode: "decimal", value: draft[k] || "", placeholder: k === "budget" ? "2000" : ""})]]));
  const numbers = [0, 1, 2, 3].map(i => [el("input", {type: "text", maxLength: 40, value: draft.numbers[i]?.name || "", "aria-label": `Number ${i + 1}: name`}),
    el("input", {type: "number", min: 1, inputMode: "decimal", value: draft.numbers[i]?.target || "", placeholder: "Target", "aria-label": `Number ${i + 1}: target`})]);
  const paste = el("textarea", {rows: 3, "aria-label": "Paste the plan", placeholder: "Paste the plan"});
  const file = el("input", {type: "file", accept: ".html,.json,text/html,application/json", hidden: true});
  const take = (text, keepHistory) => {
    try {
      const inside = /<script id="mine"[^>]*>([\s\S]*?)<\/script>/.exec(text)?.[1] || text, got = JSON.parse(inside.slice(inside.indexOf("{"), inside.lastIndexOf("}") + 1)); let left = []; if (keepHistory) try { left = JSON.parse(/<script id="asks"[^>]*>([\s\S]*?)<\/script>/.exec(text)?.[1] || "[]"); } catch {}
      if (!["habits", "numbers", "goals", "week", "quits", "tasks"].some(k => list(got[k]).length)) throw 0;
      if (!keepHistory) {
        const base = monday(today() < new Date(YEAR, 0, 1) ? new Date(YEAR, 0, 4) : today()), names = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
        got.blocks = list(got.week).map(b => { const i = names.indexOf(String(b?.day).slice(0, 3).toLowerCase()), t = /^(\d{1,2}):(\d\d)/.exec(b?.start); return i < 0 || !t ? null : {title: b.title, date: iso(shift(base, i)), start: t[1] * 60 + +t[2], len: b.minutes, weekly: true}; });
      }
      plan = clean(keepHistory ? got : {...plan, ...Object.fromEntries(["habits", "numbers", "goals", "quits", "word", "wordline", "budget", "move", "pages"].filter(k => Array.isArray(got[k]) ? got[k].length : got[k]).map(k => [k, got[k]])), blocks: [...plan.blocks, ...got.blocks], tasks: [...list(got.tasks).filter(t => t?.name).slice(0, 40).map(t => ({t: t.name, project: t.project, by: t.due})), ...plan.tasks]}); if (applyAsks(plan, left)) plan = clean(plan); for (const k in last) delete last[k]; commit(); box.close();
    } catch { note.textContent = "That isn’t a plan we can read. Paste everything from the first { to the last }."; note.scrollIntoView({block: "center"}); }
  };
  file.onchange = async () => { if (file.files[0]) take(await file.files[0].text(), true); };
    form.replaceChildren(el("h2", {textContent: "Settings"}), el("label", {}, "Name", name), types, looks, accents,
    ...[["glass", "Glass", 95, 20, v => 115 - v], ["round", "Corners", 0, 36, v => v]].map(([k, t, , , f]) => { const lo = k === "glass" ? 20 : 0, hi = k === "glass" ? 95 : 36, r = el("input", {type: "range", min: lo, max: hi, value: f(plan[k]), oninput: () => { plan[k] = f(+r.value); save(); drawLook(); }}); return el("label", {}, t, r); }),
    el("div", {className: "chips"}, ...[["Always moving", false], ["Keep it still", true]].map(([t, v]) => el("button", {type: "button", textContent: t, "aria-pressed": String(plan.calm === v), onclick: e => { plan.calm = draft.calm = v; save(); draw(); for (const b of e.currentTarget.parentElement.children) b.setAttribute("aria-pressed", String(b === e.currentTarget)); }}))),
    el("h3", {textContent: "What shows on Today"}), cards,
    el("h3", {textContent: "Habits, and the days they\u2019re for"}), el("p", {className: "small", textContent: "Tie each one to something you already do. It\u2019s easier to remember."}), ...habits.map(h => h.row),
    el("h3", {textContent: "What you\u2019re aiming for"}), ...Object.values(marks).map(([t, f]) => el("label", {}, t, f)), el("h3", {textContent: "Numbers for the year"}), ...numbers.map(([a, b]) => el("div", {className: "pair"}, a, b)),
    el("h3", {textContent: "Have an AI interview you"}), el("p", {className: "small", textContent: "Copy the prompt into Claude, ChatGPT, Gemini or any other. Answer its questions, then paste its plan here. It fills in your goals, habits, numbers and normal week."}),
    el("div", {className: "acts"}, act("Copy the prompt", async e => { await copy(PROMPT()); e.target.textContent = "Copied"; }), act("Connect it to your AI", () => { box.close(); openAI(); })), paste,
    el("div", {className: "acts"}, act("Use this plan", () => take(paste.value, false))), note,
    el("h3", {textContent: "Bring back a saved one"}), el("p", {className: "small", textContent: "Load a copy you saved earlier to carry on from it, on this device or another."}),
    el("div", {className: "acts"}, act("Load a saved dashboard", () => file.click()), BUILD.repo ? el("a", {href: BUILD.repo, target: "_blank", rel: "noopener", textContent: "Get the code"}) : null), file,
    el("button", {className: "solid", textContent: "Save", onclick: () => {
      plan.name = str(name.value, 24);
      for (const k in marks) plan[k] = k === "budget" ? num(marks[k][1].value, 0) : num(marks[k][1].value, draft[k]) || draft[k]; plan.hide = [...hide]; Object.assign(plan, (({water, rest, move, pages}) => ({water, rest, move, pages}))(clean(plan)));
      const old = Object.fromEntries(plan.habits.map(h => [h.name, h.days]));
      plan.habits = habits.map(h => ({name: str(h.n.value, 40), cue: str(h.cue.value, 60), on: weekdays(h.on)})).filter(h => h.name).map(h => ({...h, days: old[h.name] || {}}));
      const was = Object.fromEntries(plan.numbers.map(n => [n.name, n]));
      plan.numbers = numbers.map(([a, b]) => ({name: str(a.value, 40), target: num(b.value, 10) || 10})).filter(n => n.name).map(n => ({now: 0, step: n.target >= 5000 ? 100 : n.target >= 200 ? 5 : 1, ...was[n.name], ...n}));
      commit();
    }}));
  box.showModal(); box.scrollTop = 0;
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); } catch {
    const t = el("textarea", {value: text}); ($("dialog[open]") || document.body).append(t); t.select(); document.execCommand("copy"); t.remove();
  }
}
function download(blob, name) {
  const a = el("a", {href: URL.createObjectURL(blob), download: name}); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}

// ---- Keep it ----
/** Your dashboard as one file, with your plan inside it. */
function copyOfMine() {
  save();
  const data = JSON.stringify(plan).replace(/</g, "\\u003c"), build = JSON.stringify({short: BUILD.short, repo: BUILD.repo || ""});
  const cut = SOURCE.indexOf("</head>"), head = SOURCE.slice(0, cut).replace(/<link rel="canonical"[^>]*>|<meta (?:property="og|name="twitter)[^>]*>/g, "").replace(/<title>[\s\S]*?<\/title>/, () => `<title>${owner().replace(/[<&]/g, "")}</title>`);
  const html = head + SOURCE.slice(cut).replace(/(<script id="mine" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + data + b).replace(/(<script id="asks" type="application\/json">)[\s\S]*?(<\/script>)/, (_, a, b) => a + "[]" + b).replace(/const BUILD=\{.*?\};<\/script>/, () => `const BUILD=${build};<\/script>`);
  return new Blob(["<!doctype html>\n" + html], {type: "text/html"});
}
const kitUrl = f => (BUILD.app ? "/2027-dashboard/" : BUILD.repo ? BUILD.repo + "/raw/main/downloads/" : "https://manofmany.com/2027-dashboard/") + f;
/** The set-up, without the id that marks a file as theirs, small enough to travel in a link: a Home Screen or a new browser starts with it. */
const setupLink = () => "#me=" + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({name: plan.name, look: plan.look, accent: plan.accent, type: plan.type, water: plan.water, goals: plan.goals.map(g => ({name: g.name, why: g.why, by: g.by, steps: g.steps})), remind: plan.remind, habits: plan.habits.map(h => ({name: h.name, cue: h.cue, on: h.on})), numbers: plan.numbers, quits: plan.quits, word: plan.word, wordline: plan.wordline, budget: plan.budget, rest: plan.rest, move: plan.move, pages: plan.pages, hide: plan.hide, tiles: plan.tiles})))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function fromLink() {
  const m = /^#me=([\w-]+)$/.exec(location.hash); if (!m) return null;
  try { const {id, ...set} = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt()))); return clean(set); } catch { return null; }
}
const PHONE = matchMedia("(pointer:coarse) and (max-width:900px)").matches, IOS = /iPhone|iPad/.test(navigator.userAgent);
const STANDALONE = navigator.standalone || matchMedia("(display-mode:standalone)").matches;
const ONLINE = !!(BUILD.app || BUILD.preview) && !STANDALONE; // the web page has a Save button, as that's how people get their copy. A copy saves itself, so it only has the menu
function saveCopy() { const name = `${(plan.name || "my").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "") || "my"}-2027.html`; download(copyOfMine(), name); toast(`Saved as ${name}`); }
/** Everything that isn't part of the day itself. */
function openMenu() {
  const box = $("#menu"), item = (title, words, go) => el("li", {}, el("button", {type: "button", onclick: () => { box.close(); go(); }}, el("b", {textContent: title}), el("span", {className: "small", textContent: words})));
  box.firstElementChild.replaceChildren(el("ul", {}, item("Settings", "Your name, look, habits and what shows on Today", openSettings), item("Reminders", "Alerts in your own calendar", openNudges),
    ONLINE ? item("Save or put it on your phone", "Download your copy, or add it to your Home Screen", openKeep) : item("Save a copy", "It saves itself as you go. This downloads a spare, or one to move to another device", saveCopy),
    item("Connect your AI", "Let it plan your week and update this for you", openAI), ...BUILD.repo ? [item("Change anything with AI", "Get the code, and have your AI redesign it", openRemake)] : []),
    el("button", {type: "button", className: "x", textContent: "Close", onclick: () => box.close()}));
  box.showModal();
}
function openKeep() {
  const box = $("#keep"), hosted = location.protocol.startsWith("http");
  const file = el("div", {className: "choice"}, el("b", {textContent: "Save it as a file"}), el("p", {textContent: "Everything you\u2019ve added goes with it, and it opens on any computer, even offline." + (hosted ? " Use the file from then on, as this page won\u2019t know about changes you make there." : "")}), el("button", {type: "button", className: "solid", textContent: "Download my dashboard", onclick: saveCopy}));
  const steps = IOS ? ["Tap the Share button in Safari", "Tap Add to Home Screen", "Open it from there from now on"] : ["Open your browser\u2019s menu", "Choose Add to Home screen", "Open it from there from now on"];
  const phone = el("div", {className: "choice"}, el("b", {textContent: PHONE ? "Put it on your phone" : installer ? "Install it" : "Put it on your phone"}), installer ? el("button", {type: "button", className: "solid", textContent: "Install the app", onclick: async () => { const p = installer; installer = null; p.prompt(); if ((await p.userChoice).outcome === "accepted") { logEvent("dashboard_2027_install"); box.close(); } }}) : PHONE ? el("ol", {}, ...steps.map(t => el("li", {textContent: t}))) : el("p", {textContent: "Open manofmany.com/2027-dashboard on your phone, or copy your link and send it to yourself. It carries your name, colours, goals and habits."}),
    PHONE || installer ? null : el("button", {type: "button", className: "txt", textContent: "Copy my link", onclick: async e => { await copy(location.origin + location.pathname + setupLink()); e.target.textContent = "Copied"; }}));
  box.firstElementChild.replaceChildren(el("h2", {textContent: `Keep ${owner()}`}), el("p", {textContent: canSave ? "It saves itself in this browser as you go. Keep a copy too." : "This browser won\u2019t save it, so keep a copy."}), ...!hosted ? [file] : PHONE ? [phone, file] : [file, phone], el("div", {className: "choice"}, el("b", {textContent: "Get reminders"}), el("p", {textContent: "Put your bookings, due dates and a daily check-in in the calendar on your phone, with alerts."}), el("button", {type: "button", className: "txt", textContent: "Set my reminders", onclick: openNudges})), el("div", {className: "choice"}, el("b", {textContent: "Connect it to your AI"}), el("p", {textContent: "Let Claude, ChatGPT or another assistant plan your year and keep it up to date."}), el("button", {type: "button", className: "txt", textContent: "Show me how", onclick: openAI})), el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  if (PHONE && hosted) { address(setupLink()); box.addEventListener("close", () => { if (!STANDALONE && !IN_APP) address(""); }, {once: true}); } // the Home Screen copy opens with your set-up in it
  box.showModal(); box.scrollTop = 0;
}
// ---- The picture: 1080 x 1920, for a Story ----
const cssUrl = sel => getComputedStyle($(sel)).getPropertyValue("mask-image").slice(5, -2) || getComputedStyle($(sel)).webkitMaskImage.slice(5, -2);
const image = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function tint(src, colour, w, h) {
  const c = el("canvas", {width: w, height: h}), x = c.getContext("2d");
  x.drawImage(await image(src), 0, 0, w, h); x.globalCompositeOperation = "source-in"; x.fillStyle = colour; x.fillRect(0, 0, w, h);
  return c;
}
async function drawPicture() {
  await document.fonts.ready;
  const css = getComputedStyle(document.documentElement), v = n => css.getPropertyValue(n).trim(), W = 1080, H = 1920;
  const c = el("canvas", {width: W, height: H}), x = c.getContext("2d");
  const font = (w, s) => { x.font = `${w} ${s}px HG, "Helvetica Neue", Arial, sans-serif`; };
  x.fillStyle = v("--ground"); x.fillRect(0, 0, W, H); const tone = accent();
  const heat = v => fire() ? blend(v) : tone, lw = 1240, lh = lw * 72 / 128.29, mark = await tint(cssUrl(".mark"), fire() ? fire()[1] : tone, lw, lh), ly = H - lh + 110, k = goodDays() / 365; // the year so far, poured into the monogram
  x.globalAlpha = .12; x.drawImage(mark, -80, ly); x.globalAlpha = 1; if (k) x.drawImage(mark, 0, lh * (1 - k), lw, lh * k, -80, ly + lh * (1 - k), lw, lh * k);
  x.fillStyle = v("--ink"); x.textBaseline = "alphabetic";
  font(600, 92); try { x.letterSpacing = "-2px"; } catch {}
  [owner(), plural(goodDays(), "good day")].forEach((l, i) => { x.fillStyle = v("--ink"); x.fillText(l, 84, 300 + i * 100, 912); }); x.fillStyle = v("--ink");
  try { x.letterSpacing = "0px"; } catch {}
  const now = iso(today()), size = 22, step = 27.6, dot = (px, y, k) => { x.beginPath(); x.arc(px + size / 2, y + size / 2, size / 2 * k, 0, 7); x.fill(); };
  MONTHS.forEach((name, m) => {
    const y = 510 + m * 32; font(400, 22); x.fillText(name.slice(0, 3), 84, y + 19);
    for (let i = 1; i <= new Date(YEAR, m + 1, 0).getDate(); i++) {
      const key = iso(new Date(YEAR, m, i)), [a, b] = score(key), px = 142 + (i - 1) * step;
      x.globalAlpha = .12; dot(px, y, 1); if (key <= now && a) { x.globalAlpha = 1; x.fillStyle = heat(a / b); dot(px, y, Math.max(.25, a / b)); x.fillStyle = v("--ink"); } x.globalAlpha = 1;
    }
  });
  [...document.querySelectorAll("#tallies .tally")].filter(t => $("b", t).textContent !== "\u2013").slice(0, 5).forEach((t, i) => {
    const y = 984 + i * 66; font(600, 40); x.fillText($("p", t).textContent, 84, y);
    font(400, 34); let name = $("h3", t).textContent; while (x.measureText(name).width > 640) name = name.replace(/.?\u2026?$/, "\u2026"); x.fillText(name, 350, y);
  });
  const mono = await image(cssUrl(".logo")), mw = 118, mh = mw * (mono.naturalHeight || 1) / (mono.naturalWidth || 1);
  x.drawImage(await tint(cssUrl(".logo"), v("--ink"), mw * 2, Math.round(mh * 2)), 84, 120, mw, mh);
  font(500, 32); x.textAlign = "right"; x.fillText(BUILD.short, W - 84, 120 + mh / 2 + 11);
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
async function openPicture(make = drawPicture, name = "my-2027.png") {
  const blob = await make(), file = new File([blob], name, {type: "image/png"}), box = $("#picture");
  const img = $("img", box); img.src = URL.createObjectURL(blob); img.alt = make === drawPicture ? "Your year so far" : "Your month";
  const share = navigator.canShare?.({files: [file]});
  $(".acts", box).replaceChildren(...[share && el("button", {type: "button", className: "solid", textContent: "Share", onclick: () => navigator.share({files: [file]}).catch(() => {})}),
    el("button", {type: "button", textContent: "Save the picture", onclick: () => download(blob, name)}), el("button", {type: "button", textContent: "Close", onclick: () => box.close()})].filter(Boolean));
  box.showModal();
}

/** A made-up plan, shown behind the sign-up so people see what a full one looks like. Never saved over a real one. */
function example(set = {}) {
  const p = fresh(), d = today(), mon = monday(d), k = n => iso(shift(d, n)), on = (n, title, start, len, weekly) => ({title, date: iso(shift(mon, n)), start, len, weekly: !!weekly});
  if (set.habits?.length) p.habits = set.habits.map(name => ({name, on: ALL(), days: {}}));
  p.habits.forEach((h, i) => { for (let n = -364; n < 0; n++) if (due(h, shift(d, n)) && (n * n * 7 + n * (i + 3) + i * 5) % 11 > [0, 1, 2, 2, 1][i]) h.days[k(n)] = 1; for (let n = -[12, 23, 5, 8, 3][i]; n < 0; n++) if (due(h, shift(d, n))) h.days[k(n)] = 1; }); if (p.habits.length > 1) for (const h of p.habits.slice(0, 1)) h.days[k(0)] = 1;
  for (let n = -364; n <= 0; n++) p.days[k(n)] = {top: [{t: "Task", d: n % 5 !== 0}, {t: "Task", d: n % 3 !== 0}, {t: "", d: false}], water: 5 + Math.abs(n * 3) % 4, sleep: 6 + (Math.abs(n * 3) % 5) / 2 + [0, .5, -.5, 1, .5, 0, .5][Math.floor(-n / 30) % 7], focus: n % 7 < -4 ? 0 : 25 * (1 + Math.abs(n) % 3), move: n % 4 ? 30 + Math.abs(n * 7) % 25 : 10, pages: n % 3 ? 20 + Math.abs(n) % 12 : 0, mood: 2 + Math.abs(n * 5) % 4, energy: 2 + Math.abs(n * 3) % 4, line: ""};
  Object.assign(p.days[k(0)], {top: [{t: "Send the proposal", d: true}, {t: "Pick up the suit", d: false}, {t: "Ring Dad", d: false}], water: 5, sleep: 7.5, move: 20, pages: 15, mood: 4, energy: 3});
  p.blocks = [on(0, "Swim", 390, 60, 1), on(1, "Pilates", 1080, 60, 1), on(4, "Swim", 390, 60, 1), on(0, "Monday planning", 540, 60, 1), on(1, "Write the proposal", 570, 150), on(2, "Lunch with Priya", 750, 60), on(2, "Barber", 1020, 30), on(3, "Morning walk", 390, 30, 1), on(3, "Studio time", 540, 180), on(3, "Lunch with Jo", 780, 60), on(3, "Suit fitting", 930, 30), on(3, "Cook something new", 1110, 90), on(4, "Present the proposal", 600, 90), on(4, "Pasta at Leo\u2019s", 1140, 120), on(5, "Coast walk", 480, 150), on(6, "Lunch at Mum\u2019s", 750, 180), on(6, "Reset the week", 1080, 30, 1)];
  p.blocks.forEach(b => { b.did = {}; if (b.weekly) { b.date = iso(shift(dateOf(b.date), -364)); for (let n = -364; n < 0; n++) if (n % 6) b.did[k(n)] = 1; } else if (b.date < k(0)) b.did[b.date] = 1; if (["Morning walk", "Studio time", "Lunch with Jo"].includes(b.title)) b.did[k(0)] = 1; });
  p.blocks.push({...on(5, "Ana\u2019s birthday", 540, 60), all: true});
  ["After my coffee", "", "When I plug in my phone"].forEach((c, i) => { if (p.habits[i] && !set.habits?.length) p.habits[i].cue = c; });
  p.race = {name: "Half marathon", date: k(86)}; for (let n = -60; n <= 0; n++) if (p.days[k(n)] && (n + 60) % 3 === 0) p.days[k(n)].km = 5 + (n + 60) / 12 % 6 + (n % 2 ? 1.5 : 0);
  Object.assign(p, {word: "Steady", wordline: "Fewer things, done properly.", budget: 1800, book: "The Old Man and the Sea", shelf: [{t: "Dune", date: k(-80)}, {t: "Shoe Dog", date: k(-34)}], quits: [{name: "Smoking", since: k(-132)}, {name: "Takeaway", since: k(-9)}], notes: [{title: "Gift ideas", text: "Ana: the ceramics class\nDad: new secateurs\nLeo: anything but socks"}, {title: "Restaurants to try", text: "The ramen place near the station\nThat wine bar Jo keeps going on about"}, {title: "Japan", text: "Onsen town, two nights\nTrain north for the snow\nLeave three days empty"}],
    spends: [["Rent of the studio", 420, 9], ["Groceries", 186.5, 6], ["Suit", 390, 3], ["Coffee", 6, 0]].map(([t, n, ago]) => ({t, n, date: k(-ago)}))});
  const goal = (name, by, n, ...s) => ({name, by, why: "", steps: s.map((t, i) => ({t, d: i < n}))});
  p.goals = [goal("Launch the side project", 5, 3, "Write down the idea", "Talk to five people", "Build the first version", "Put it online", "Get ten customers"), goal("Run a half marathon", 8, 2, "Run 5 km without stopping", "Run three times a week", "Run 10 km", "Run 16 km", "Race day"), goal("Three weeks in Japan", 9, 1, "Set the budget", "Book flights", "Book the first week", "Learn 30 phrases")];
  if (set.goals?.length) p.goals = set.goals.map((g, i) => ({...g, steps: g.steps.map((t, k) => ({t: t.t || t, d: k < [2, 1, 1][i]}))}));
  p.goals.forEach((g, i) => { g.why ||= ["To prove I can", "Because I keep saying I will", "For the stories"][i]; });
  [["Good run, better coffee", 1], ["Said no to one thing. Felt great", 2], ["Dinner outside, first time this year", 4]].forEach(([t, n]) => { p.days[k(-n)].line = t; });
  const job = (t, project, at, by, hi, note = "") => ({t, project, at, by: by == null ? "" : k(by), hi: !!hi, on: at === "done" ? k(Math.min(0, by ?? -1)) : "", note});
  p.tasks = [job("Record the demo", "Side project", "doing", 1, 1, "Two minutes, one take"), job("Pay the hosting bill", "Side project", "todo", 0), job("Fix the sign-up form", "Side project", "doing", 4), job("Write the launch email", "Side project", "todo", 6, 1), job("Ask Priya for feedback", "Side project", "todo", 11), job("Book the ryokan", "Japan", "todo", 3), job("Check passports", "Japan", "todo", 9), job("Compare rail passes", "Japan", "doing", null), job("Get a plumber\u2019s quote", "Home", "todo", 5), job("Paint the hallway", "Home", "todo", null),
    job("Pick a name", "Side project", "done", -8), job("Buy the domain", "Side project", "done", -6), job("Set the dates", "Japan", "done", -3), job("Return the drill", "Home", "done", 0)];
  p.dump = ["Renew the passport", "Sort the garage", "Find a photographer"];
  [7, 185, 2300].forEach((v, i) => { p.numbers[i].now = v; });
  p.reviews[iso(mon)] = {rates: [7, 6, 8, 4, 7, 6, 5, 8], focus: "Keep mornings free", well: "", change: ""};
  const out = clean({...p, name: set.name || "", look: set.look, accent: set.accent, type: set.type || "tall"}); out.board = DATA.board; return out;
}

// ---- Sign-up. Only the hosted page has it. ----
const IN_APP = /Instagram|FBAN|FBAV|BytedanceWebview|musical_ly/i.test(navigator.userAgent);
const address = hash => { try { history.replaceState(null, "", location.pathname + location.search + hash); } catch {} };

let setup = {name: "", look: "white", accent: "fire", type: "tall", goals: [], habits: []};
/** From the made-up plan to the real one: your name, colours, goals and habits, and everything else empty. */
function mine() {
  const p = fresh(); Object.assign(p, {name: setup.name, look: setup.look, accent: setup.accent, type: setup.type});
  if (setup.goals.length) p.goals = setup.goals.map(g => ({...g, steps: g.steps.map(t => ({t, d: false}))}));
  if (setup.habits.length) p.habits = setup.habits.map(name => ({name, on: ALL(), days: {}}));
  return clean(p);
}
function openDashboard(message) {
  let had = false; try { had = !!localStorage.getItem(KEY); } catch {}
  flag("in", "1"); demo = false; plan = had ? load() : mine();
  document.body.classList.remove("gated"); view = "today"; $("#join").closest("section").inert = true;
  for (const k in last) delete last[k]; arriving = true; save(); draw(); arriving = false; enter(); latest();
  // Safari can't see what Instagram's browser saved, so the set-up goes in the address for the hand-over.
  if (IN_APP) { address(setupLink()); appNotice(message); } else { if (message) say(message); setTimeout(() => { if (!document.querySelector("dialog[open]")) openKeep(); }, 3200); }
  scrollTo(0, 0);
}
function say(text, ...more) { $("#notice").replaceChildren(text, ...more); $("#notice").hidden = false; }
function appNotice(first) {
  say(`${first ? first + " " : ""}Your plan won’t save outside this app. Open this page in Safari or Chrome before you start.`,
    el("button", {type: "button", textContent: "Copy the link", onclick: async e => { await copy(location.href); e.target.textContent = "Copied"; }}));
}
const who = () => { try { return JSON.parse(flag("who")) || {}; } catch { return {}; } };
const logEvent = (event, more) => (window.dataLayer = window.dataLayer || []).push({event, ...more});
/** Posts to the site. Phones on one network can share a limit, so a busy answer waits and tries twice more. */
async function post(url, body, busy = () => {}) {
  const send = () => fetch(url, {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(body)}); let r = await send();
  for (let i = 0; r.status === 429 && i < 2; i++) { busy(); await new Promise(ok => setTimeout(ok, Math.min(60, +r.headers.get("Retry-After") || 20) * 1e3 + Math.random() * 1500)); r = await send(); }
  return {status: r.status, ...await r.json().catch(() => ({}))};
}
/** The way in: name and email, then three short questions, and the dashboard beside them changes as you answer. */
function gate() {
  demo = true; document.body.classList.add("gated"); try { const had = JSON.parse(flag("setup")) || {}; Object.assign(setup, had); } catch {}
  drawInstall(); const form = $("#join"), error = $("#joinError"), button = $("button[type=submit]", form), sets = [...form.querySelectorAll("fieldset")]; let at = 0;
  const show = () => { flag("setup", JSON.stringify(setup)); plan = example(setup); draw(); };
  $(".steps").append(...sets.map(() => el("i")));
  const turn = n => {
    at = n; error.textContent = ""; sets.forEach((f, i) => { f.hidden = i !== n; }); [...$(".steps").children].forEach((x, i) => x.classList.toggle("on", i <= n)); $("#back").hidden = !n;
    button.textContent = n === 3 ? "Open my dashboard" : n ? "Next" : "Start mine"; if (!n && n !== first) $("#name").focus({preventScroll: true});
  };
  let first = 0, door = "direct"; // "page" when they came through the landing page, so the two can be compared
  $("#name").value = setup.name; $("#name").oninput = e => { setup.name = str(e.target.value, 24); show(); };
  plan = example(setup);
  const [a, b, c] = pickers(k => { Object.assign(setup, k); show(); }); $(".looks", form).replaceWith(a); $(".accents", form).replaceWith(b); $(".types", form).replaceWith(c);
  const chips = (box, own, names, key, max, make) => {
    const nameOf = x => x.name || x, paint = () => { const all = [...new Set([...names, ...setup[key].map(nameOf)])]; $(box).replaceChildren(...all.map(n => { const on = setup[key].some(x => nameOf(x) === n); return el("button", {type: "button", "aria-pressed": String(on), textContent: n, onclick: () => {
      if (on) setup[key] = setup[key].filter(x => nameOf(x) !== n); else if (setup[key].length >= max) { error.textContent = `Pick up to ${max}. You can add more later.`; return; } else setup[key].push(make(n));
      error.textContent = ""; paint(); show(); [...$(box).children].find(x => x.textContent === n)?.focus({preventScroll: true}); }}); })); };
    const take = () => { const v = str($(own).value, 60); if (!v || setup[key].length >= max || setup[key].some(x => nameOf(x) === v)) return; setup[key].push(make(v)); $(own).value = ""; paint(); show(); };
    $(own).onkeydown = e => { if (e.key === "Enter" && e.target.value.trim()) { e.preventDefault(); take(); } }; paint(); return take;
  };
  const takeGoal = chips("#pickgoals", "#owngoal", Object.keys(GOALS), "goals", 3, n => ({name: n, why: "", by: [5, 8, 10][setup.goals.length] ?? 11, steps: GOALS[n] || ["Take the first small step", "Do it once a week for a month", "Get halfway", "Finish it"]}));
  const takeHabit = chips("#pickhabits", "#ownhabit", HABITS, "habits", 5, n => n.slice(0, 40));
  const inName = $("#name"), inMail = $("#email"), trap = form.elements.company_website, me = who(); inMail.value = me.email || "";
  if (me.name && !setup.name) { setup.name = inName.value = str(me.name, 24); show(); } // back from Google
  $("#back").onclick = () => turn(at - 1); turn(me.state ? 1 : 0); first = -1;
  $("#google").hidden = $("#or").hidden = $("#googlenote").hidden = IN_APP || !BUILD.google; // Google won't sign people in inside another app's browser
  $("#outside").hidden = !(IN_APP && BUILD.google); $("#google").onclick = () => { logEvent("dashboard_2027_google"); flag("setup", JSON.stringify(setup)); try { sessionStorage.setItem("mom-2027-google", "asked"); } catch {} location.href = BUILD.google; };
  $("#again button").onclick = () => { scrollTo({top: 0, behavior: "smooth"}); (at ? button : inName).focus({preventScroll: true}); };
  /** Cloudflare's bot check. It loads once someone starts typing, and shows a box only if it isn't sure. Without it they still get in, and confirm by email. */
  let token = "", asking = false, widget = null, settle, checked = new Promise(ok => { settle = ok; }), begun = false;
  const check = async () => {
    if (begun || !BUILD.check) return; begun = true;
    try {
      const {check: key} = await (await fetch(BUILD.check)).json(); if (!key) return settle();
      await new Promise((ok, no) => document.head.append(el("script", {src: "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit", onload: ok, onerror: no})));
      widget = turnstile.render("#human", {sitekey: key, action: "dashboard-2027", appearance: "interaction-only", theme: ["navy", "black", "smoke"].includes(document.documentElement.dataset.look) ? "dark" : "light",
        callback: t => { token = t; asking = false; settle(); }, "expired-callback": () => { token = ""; }, "before-interactive-callback": () => { asking = true; },
        "error-callback": () => { asking = false; settle(); return true; }, "unsupported-callback": () => { asking = false; settle(); }});
    } catch { settle(); }
  };
  inName.addEventListener("input", check); inMail.addEventListener("focus", check);
  const human = async () => {
    if (!BUILD.check) return ""; check(); const wait = s => Promise.race([checked, new Promise(ok => setTimeout(ok, s * 1e3))]); await wait(5);
    if (asking && !token) await wait(60); return token;
  };
  const spent = () => { token = ""; if (widget !== null) { checked = new Promise(ok => { settle = ok; }); turnstile.reset(widget); } };
  /** The sign-up runs behind the questions, so nobody waits on it. Gives back the state it ended in: "bad" is an address the list refused, "" is anything else that failed. */
  let joining = null;
  const signUp = async email => {
    let state = "";
    try {
      const proof = await human(), got = await post(BUILD.signup, {email, name: setup.name, interests: ["daily"], source: "dashboard-2027", company_website: trap.value, ...proof && {human: proof}});
      // Someone who unsubscribed once stays unsubscribed, and still gets the dashboard.
      state = got.success ? got.state : /unsubscribed/i.test(got.message || "") ? "out" : /valid email/i.test(got.message || "") ? "bad" : "";
    } catch {}
    if (state && state !== "bad") { flag("who", JSON.stringify({email, state})); logEvent("dashboard_2027_signup", {state, door}); $("#human").hidden = true; } else spent();
    return state;
  };
  /** Name and email go in first, so nobody is lost if they stop halfway. */
  const join = () => {
    const email = inMail.value.trim(); if (!setup.name.trim()) { error.textContent = "Add your first name"; inName.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { error.textContent = "Check the email address"; inMail.focus(); return; }
    const had = who(); if (!BUILD.preview && !(had.state && had.email === email)) { flag("who", JSON.stringify({email})); joining = signUp(email); }
    turn(1);
  };
  /** The last button. If the sign-up failed it tries once more, then opens either way: our trouble isn't a reason to keep them out. */
  const finish = async () => {
    const soon = async () => {
      let left = 16, t; const late = new Promise(ok => { t = setInterval(() => { if (asking && !token) error.textContent = "Tick the box above and you\u2019re in."; else if (--left < 0) ok("late"); }, 500); });
      const s = await Promise.race([joining, late]); clearInterval(t); return s;
    };
    button.disabled = true; let state = joining ? await soon() : who().state;
    if (joining && !state) { joining = signUp(who().email || inMail.value.trim()); state = await soon(); }
    button.disabled = false; error.textContent = "";
    if (state === "bad") { flag("who", "{}"); joining = null; turn(0); error.textContent = "That email address didn\u2019t work. Check it and try again."; inMail.focus(); return; }
    openDashboard(state === "out" ? "You unsubscribed from our newsletter before, so we haven\u2019t added you back." : state === "pending" ? "One last thing: we\u2019ve emailed you a link to confirm the newsletter." : state ? "" : "Your dashboard\u2019s ready, but we couldn\u2019t add you to the newsletter. You can join at manofmany.com/newsletter.");
  };
  // From the landing page, where the name and email were already typed and agreed to: carry straight on.
  let begin = null; try { begin = JSON.parse(sessionStorage.getItem("mom-2027-start")); sessionStorage.removeItem("mom-2027-start"); } catch {}
  if (begin && BUILD.app) { setup.name = inName.value = str(begin.name, 24); inMail.value = str(begin.email, 120); show(); if (setup.name && inMail.value) { door = "page"; $("#gate").classList.add("carried"); join(); } }
  else if (me.email && !me.state && setup.name) join(); // they left before the sign-up finished
  form.onsubmit = e => {
    e.preventDefault(); if (button.disabled) return; error.textContent = "";
    if (!at) return join(); if (at === 2) takeGoal(); if (at === 3) takeHabit(); if (at < 3) return turn(at + 1);
    if (BUILD.preview) return openDashboard("This is the real dashboard in a preview: nothing was sent and nobody was subscribed. Downloads and today\u2019s stories are off here.");
    finish();
  };
}

// ---- Start ----
const handed = fromLink();
let installer = null; addEventListener("beforeinstallprompt", e => { e.preventDefault(); installer = e; });
if (BUILD.app) {
  // On an iPhone the Home Screen copy keeps the address it was saved from, and your set-up with it. A manifest could replace that address.
  if (!IOS) document.head.append(el("link", {rel: "manifest", href: "/2027-dashboard/app.webmanifest"}));
  navigator.serviceWorker?.register("/2027-sw.js", {scope: "/2027-dashboard/app"}).catch(() => {});
}
plan = load();
let own = !!MINE; try { own ||= !!localStorage.getItem(KEY); } catch {}
if (handed && !own) { plan = handed; flag("in", "1"); }
if (LOOKS[query.get("look")]) plan.look = query.get("look"); if (TYPES[query.get("type")]) plan.type = query.get("type");
if (VIEWS[query.get("view")]) view = query.get("view"); else if (STANDALONE && PHONE) view = "widgets";
$("#mode").onclick = () => wash(flip); $("#more").onclick = openMenu; $("#keepit").hidden = !ONLINE; $("#share").onclick = () => openPicture(); $("#month-pic").onclick = openMonth; $("#replay").onclick = replay; $("#keepit").onclick = openKeep; $("#addgoal").onclick = () => editGoal(); $("#withai").onclick = async () => { await copy(PROMPT() + soFar()); toast("Copied, with your word, ratings and goals. Paste it into Claude or any assistant."); };
for (const d of document.querySelectorAll("dialog")) d.addEventListener("click", e => { if (e.target === d) d.close(); });
for (const f of document.querySelectorAll(".quick")) f.onsubmit = e => { e.preventDefault(); const i = $("input", f); if (f.closest("#money")) { const m = /^(.*?)\s*\$?(\d+(?:\.\d{1,2})?)$/.exec(i.value.trim()); if (!m?.[1]) return toast("Write what it was and how much, such as Coffee 6."); add(`${m[1]} $${m[2]}`); } else if (f.closest("#view-tasks")) addTasks(i.value); else add(i.value); i.value = ""; i.focus(); };
$("#dump form").onsubmit = e => { e.preventDefault(); const t = $("#dump textarea"); add(t.value); t.value = ""; };
addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || still.matches) return; const r = document.documentElement.style; r.setProperty("--px", (e.clientX / innerWidth - .5).toFixed(3)); r.setProperty("--py", (e.clientY / innerHeight - .5).toFixed(3)); const w = e.target.closest?.(".w"); if (w) { const b = w.getBoundingClientRect(); w.style.setProperty("--mx", e.clientX - b.left + "px"); w.style.setProperty("--my", e.clientY - b.top + "px"); if (!w.classList.contains("wide") && !document.body.classList.contains("held")) { w.style.setProperty("--ry", ((e.clientX - b.left) / b.width - .5).toFixed(3)); w.style.setProperty("--rx", (.5 - (e.clientY - b.top) / b.height).toFixed(3)); } } });
document.addEventListener("pointerout", e => { const w = e.target.closest?.(".w"); if (w && !w.contains(e.relatedTarget)) { w.style.setProperty("--rx", 0); w.style.setProperty("--ry", 0); } });
addEventListener("keydown", e => { if (e.key !== "/" || e.metaKey || e.ctrlKey || gated() || $("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) return; e.preventDefault(); if (view !== "today" || !shown("dump")) go("today"); $("#dump textarea").focus(); });
listen(); samples(); dials(); backlight(); clouds(); for (const h of document.querySelectorAll("#gate h1,#notesname")) headline(h, h.textContent);
if (LOOKS[setup.look] === undefined) setup.look = "white";
$("#board input").onchange = e => { addPhotos(e.target.files); e.target.value = ""; };
const carried = location.hash === "#in" || !!handed;
if (carried) { flag("in", "1"); if (!IN_APP && !STANDALONE) address(""); } // so a link shared from here asks the next person
if (BUILD.gate && !flag("in") && !carried) gate();
if (!gated()) { noticeGap(); repeats(); } draw(); arriving = false; enter(); watchClock(); if (!gated()) { latest(); save(); if (news) say(`Your AI made ${plural(news, "change")}. To keep a copy with ${news === 1 ? "it" : "them"} in, open the menu and choose Save a copy.`); }
if (!canSave) say("This browser won\u2019t save your dashboard here. Open the page in Safari or Chrome, or save it as a file.");
else if (IN_APP && !gated()) appNotice();
setInterval(() => { if (document.hidden || demo) return; if (view === "today") { drawHero(); drawPlan(); } else if (view === "widgets" && !arranging) drawTiles(); }, 3e4);
// A tab left open overnight wakes up on the right day.
let drawn = iso(today());
document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (iso(today()) !== drawn) { drawn = iso(today()); draw(); } else if (view === "today" && !gated()) { drawPlan(); drawHero(); } });
// Two tabs: the last change wins, and both show it.
addEventListener("storage", e => { if (e.key === KEY && !$("#settings").open && !gated()) { plan = load(); draw(); } });
