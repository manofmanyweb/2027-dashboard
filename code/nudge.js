// ---- What brings you back: reminders, repeating tasks, a kind restart, a month to share and a letter to open in December ----
const AGAIN = {__proto__: null, day: "Every day", week: "Every week", fortnight: "Every two weeks", month: "Every month", year: "Every year"};
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/, minsOf = t => t.slice(0, 2) * 60 + +t.slice(3), two = n => String(n).padStart(2, "0");
/** The next time a repeating task is due, always after today. A task for the 31st falls on the last day of a short month. */
function nextDue(by, again, day = 0) {
  const now = iso(today()), from = dateOf(by); let k = by;
  for (let i = 1; k <= by || k <= now; i++) {
    if (again === "month" || again === "year") { const m = from.getMonth() + (again === "year" ? 12 * i : i), last = new Date(from.getFullYear(), m + 1, 0).getDate(); k = iso(new Date(from.getFullYear(), m, Math.min(day || from.getDate(), last))); }
    else k = iso(shift(from, i * {day: 1, week: 7, fortnight: 14}[again]));
  }
  return k;
}
/** A repeating task that's done leaves its next one behind. Unticking it takes that one back. */
function repeats() {
  for (const t of [...plan.tasks]) if (t.at === "done" && t.again) {
    const from = t.by || t.on || iso(today()), day = t.day || dateOf(from).getDate(), by = nextDue(from, t.again, day); plan.tasks.unshift({...t, at: "todo", on: "", was: "", by, day}); t.was = `${t.again} ${by}`; t.again = ""; index = null;
    const old = plan.tasks.filter(x => x.at === "done" && x.was && x.t === t.t && x.project === t.project).sort((a, b) => a.on < b.on ? 1 : -1).slice(40); if (old.length) plan.tasks = plan.tasks.filter(x => !old.includes(x)); // a daily one can't fill the board
  }
}
function unrepeat(t) {
  const [again, by] = (t.was || "").split(" "); if (!AGAIN[again]) return;
  const i = plan.tasks.findIndex(x => x !== t && x.t === t.t && x.project === t.project && x.again === again && x.by === by && x.at !== "done"); if (i > -1) { plan.tasks.splice(i, 1); t.again = again; } t.was = "";
}
/** "every month", "every 2 weeks" or "every Thursday", taken out of the words around it. */
function againIn(text) {
  let again = ""; const t = ` ${text} `.replace(/\s(?:every|each)\s+(?:(2|two|second|other)\s+)?(day|week|fortnight|month|year)s?(?=\s)/i, (_, n, w) => { w = w.toLowerCase(); if (n && w !== "week") return _; again = n ? "fortnight" : w; return " "; });
  if (again) return [t.trim(), again];
  const w = ` ${text} `.replace(/\s(?:every|each)\s+(?=(?:mon|tues|wednes|thurs|fri|satur|sun)day\b)/i, () => { again = "week"; return " "; }); return [w.trim(), again];
}

// ---- Reminders. Nothing leaves the device: they go to the calendar on it, or show while this is open. ----
/** The same steps nextDue takes, in the words a calendar uses. The 31st becomes the last day of a short month. */
function ruleOf(t) { const d = t.day || dateOf(t.by).getDate(); return {__proto__: null, day: "FREQ=DAILY", week: "FREQ=WEEKLY", fortnight: "FREQ=WEEKLY;INTERVAL=2", year: "FREQ=YEARLY", month: `FREQ=MONTHLY${d > 28 ? `;BYMONTHDAY=${Array.from({length: d - 27}, (_, i) => 28 + i)};BYSETPOS=-1` : ""}`}[t.again] || ""; }
/** Everything worth a nudge from now on, each with its own time on the clock wherever you are. */
function nudges() {
  const r = plan.remind, now = iso(today()), end = `${Math.max(YEAR, today().getFullYear())}-12-31`, out = [], am = r.am ? minsOf(r.am) : 0;
  const put = (id, title, date, at, len, ring, every = "", rule = every && `FREQ=${every}`) => out.push({id, title, date, at, len, ring, every, rule});
  if (r.am) put("morning", `${plan.name ? plan.name + ", what" : "What"} matters today?`, now, am, 15, 0, "DAILY");
  if (r.pm) put("evening", "Tick off your day", now, minsOf(r.pm), 15, 0, "DAILY");
  for (const b of plan.blocks) {
    let date = b.date; if (b.weekly) while (date < now) date = iso(shift(dateOf(date), 7)); if (date < now) continue;
    if (!b.all) put(`b-${b.weekly ? "w" + dow(dateOf(date)) : date}-${b.start}-${b.title}`, b.title, date, b.start, b.len, r.early, b.weekly ? "WEEKLY" : "");
    else if (r.am) put(`a-${b.weekly ? "w" + dow(dateOf(date)) : date}-${b.title}`, b.title, date, am, 15, 0, b.weekly ? "WEEKLY" : "");
  }
  if (r.am) for (const t of plan.tasks) if (t.by >= now && t.at !== "done") put(`t-${t.project}-${t.again || t.by}-${t.t}`, `Due today: ${t.t}`, t.by, am, 15, 0, "", ruleOf(t));
  if (plan.letter.sealed && now <= `${YEAR}-12-31`) put("letter", "Open the letter you wrote yourself", `${YEAR}-12-31`, am || 540, 15, 0);
  return out.filter(n => n.date <= end).map(n => ({...n, end}));
}
/** The calendar file. Times have no zone, so 6:30am stays 6:30am when the clocks change. Adding it again replaces the same entries. */
function nudgeFile() {
  const esc = t => t.replace(/([\\;,])/g, "\\$1"), stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, ""), seq = Math.floor(Date.now() / 6e4) - 29e6, day = k => k.replace(/-/g, "");
  const at = (k, m) => `${day(iso(shift(dateOf(k), Math.floor(m / 1440))))}T${two(Math.floor(m % 1440 / 60))}${two(m % 60)}00`, hash = s => { let a = 7, b = 11; for (const c of s) { a = Math.imul(a ^ c.codePointAt(), 16777619) >>> 0; b = Math.imul(b + c.codePointAt(), 2654435761) >>> 0; } return a.toString(36) + b.toString(36); };
  const fold = l => { const e = new TextEncoder(), out = []; let s = "", n = 0; for (const c of l) { const k = e.encode(c).length; if (n + k > 73) { out.push(s); s = " "; n = 1; } s += c; n += k; } return [...out, s].join("\r\n"); };
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Man of Many//2027 dashboard//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:My 2027", ...nudges().flatMap(n => ["BEGIN:VEVENT", `UID:${hash(plan.id + n.id)}@2027.manofmany.com`, `SEQUENCE:${Math.max(0, seq)}`, `DTSTAMP:${stamp}`, `DTSTART:${at(n.date, n.at)}`, `DTEND:${at(n.date, n.at + n.len)}`, ...n.rule ? [`RRULE:${n.rule};UNTIL=${day(n.end)}T235959`] : [], `SUMMARY:${esc(n.title)}`, ...n.len === 15 && n.ring === 0 ? ["TRANSP:TRANSPARENT"] : [], "BEGIN:VALARM", "ACTION:DISPLAY", `DESCRIPTION:${esc(n.title)}`, `TRIGGER:-PT${n.ring}M`, "END:VALARM", "END:VEVENT"]), "END:VCALENDAR"];
  return new File([lines.map(fold).join("\r\n") + "\r\n"], "my-2027-reminders.ics", {type: "text/calendar"});
}
async function addNudges() {
  const f = nudgeFile(); flag("cal", iso(today()));
  if (IOS && STANDALONE && navigator.canShare?.({files: [f]})) { try { await navigator.share({files: [f]}); } catch {} return; } // a Home Screen app can't download
  download(f, f.name); toast(`Saved as ${f.name}. Open it to add your reminders.`);
}
/** What should have rung between two moments. */
function ringing(from, to) {
  const out = []; for (const n of nudges()) { const d = dateOf(n.date), at = k => new Date(k.getFullYear(), k.getMonth(), k.getDate(), 0, n.at - n.ring);
    for (const k of [today(), shift(today(), 1)]) if ((n.every === "DAILY" || iso(k) === n.date || n.every === "WEEKLY" && k >= d && dow(k) === dow(d)) && at(k) > from && at(k) <= to) out.push(n); }
  return out;
}
async function alertNow(n) {
  const body = n.id === "morning" ? brief(today(), true) : n.id === "evening" ? brief(today()) : n.ring ? `At ${clock(n.at)}` : "", more = {body, tag: n.id, icon: BUILD.app ? "/2027-dashboard/icon-192.png" : undefined};
  toast(n.ring ? `${n.title} at ${clock(n.at)}` : n.title); chime();
  if (!("Notification" in window) || Notification.permission !== "granted") return;
  try { const s = BUILD.app && await navigator.serviceWorker?.getRegistration("/2027-dashboard/app"); if (s) return s.showNotification(n.title, more); const x = new Notification(n.title, more); x.onclick = () => { window.focus(); x.close(); }; } catch {}
}
let rung = Date.now(); const popping = () => flag("pop") === "1"; // for this browser only, so it isn't part of the plan
function watchClock() {
  setInterval(() => { const now = Date.now(), from = Math.max(rung, now - 9e5); rung = now; if (gated() || demo || !popping()) return;
    const seen = +flag("rung") || 0; for (const n of ringing(new Date(Math.max(from, seen)), new Date(now))) alertNow(n); flag("rung", now); }, 15e3); // two tabs share "rung", so it rings once
}
function openNudges() {
  const box = $("#keep"), r = plan.remind, said = el("p", {className: "small", role: "status"}), can = "Notification" in window, hosted = location.protocol.startsWith("http");
  const time = k => { const i = el("input", {type: "time", value: r[k]}); i.onchange = () => { r[k] = TIME.test(i.value) ? i.value : ""; save(); count(); }; return i; };
  const early = pick([[0, "When it starts"], [5, "5 minutes before"], [10, "10 minutes before"], [15, "15 minutes before"], [30, "30 minutes before"], [60, "An hour before"]], r.early); early.onchange = () => { r.early = +early.value; save(); };
  const total = el("p", {className: "small"}), count = () => { const l = nudges(), n = l.filter(x => !["morning", "evening"].includes(x.id)).length; total.textContent = `${[r.am && "A morning check-in", r.pm && (r.am ? "an evening one" : "An evening check-in")].filter(Boolean).join(", ") || "No daily check-ins"}, and ${plural(n, "other reminder")}.`; };
  const word = () => !can ? IOS && !STANDALONE ? "On an iPhone, add your dashboard to your Home Screen first, then turn these on from there." : "This browser can\u2019t show pop-ups. You\u2019ll still hear a chime and see it here." : Notification.permission === "denied" ? "Pop-ups are blocked for this page. Allow them in your browser\u2019s settings. Until then, you\u2019ll hear a chime and see it here." : popping() ? "On. They show while your dashboard is open, even behind other windows." : "They show while your dashboard is open, even behind other windows.";
  const about = el("p", {textContent: word()}), pop = el("button", {type: "button", className: "txt", textContent: popping() ? "Turn pop-ups off" : "Turn pop-ups on", onclick: async () => { flag("pop", popping() ? "" : "1"); if (popping()) { chime(0); if (can && Notification.permission === "default") try { await Notification.requestPermission(); } catch {} rung = Date.now(); } about.textContent = word(); pop.textContent = popping() ? "Turn pop-ups off" : "Turn pop-ups on"; }});
  box.firstElementChild.replaceChildren(el("h2", {textContent: "Reminders"}), el("p", {textContent: "Pick your times. Leave one empty to skip it."}),
    el("div", {className: "pair even"}, el("label", {}, "Morning", time("am")), el("label", {}, "Evening", time("pm"))), el("label", {}, "Before anything booked", early),
    el("div", {className: "choice"}, el("b", {textContent: "On your phone, even when this is closed"}), el("p", {textContent: "This puts your bookings, due dates and check-ins in your own calendar, with alerts. If your plans change, add it again. Anything you delete here, delete there too."}), total, el("button", {type: "button", className: "solid", textContent: "Add to my calendar", onclick: () => { addNudges(); said.textContent = "Apple Calendar uses the alert times you picked. Google Calendar may use its own usual alert time instead."; }}), said),
    el("div", {className: "choice"}, el("b", {textContent: "While your dashboard is open"}), about, pop),
    el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  count(); if (!box.open) box.showModal(); box.scrollTop = 0;
}

// ---- Coming back after a few days away ----
let gone = 0;
/** How long since anything was ticked or changed. Worked out before today's first save. */
function noticeGap() { const p = plan.at ? days(new Date(plan.at), today()) : 0; gone = p >= 4 && p < 400 ? p : 0; }
function drawHello() {
  const box = $("#hello"), late = plan.tasks.filter(isLate); box.hidden = !gone || gated() || iso(cursor()) !== iso(today()); if (box.hidden) return;
  const old = late.map(t => [t, t.by]), undo = () => { for (const [t, by] of old) t.by = by; }, done = text => { gone = 0; commit(); toast(text, late.length ? undo : null); };
  const best = Math.max(0, ...plan.habits.map(h => streak(h, today()).best));
  box.replaceChildren(el("h2", {textContent: `Good to see you${plan.name ? ", " + plan.name : ""}`}), el("p", {textContent: `It\u2019s been ${gone} days. ${goodDays() ? `Your ${plural(goodDays(), "good day")} ${goodDays() === 1 ? "is" : "are"} still here. ` : ""}${best > 1 ? `Your best run is ${best} days, and a new one can start today. ` : ""}${late.length ? `${late.length === 1 ? "One task is" : `${late.length} tasks are`} late.` : "Nothing is late."}`}),
    el("div", {className: "acts"}, ...late.length ? [el("button", {type: "button", className: "solid", textContent: "Spread them over this week", onclick: () => { late.sort((a, b) => b.hi - a.hi || (a.by < b.by ? -1 : 1)).forEach((t, i) => { t.by = iso(shift(today(), Math.floor(i * Math.min(7, late.length) / late.length))); }); done(`${plural(late.length, "task")} spread over the week`); }}), act("Take off their dates", () => { for (const t of late) t.by = ""; done(`${plural(late.length, "task")} kept, with no date`); })] : [], act("Just start today", () => { gone = 0; draw(); })));
}

// ---- A letter to yourself. It stays shut until New Year's Eve. ----
function drawLetter() {
  const box = $("#letter div"), l = plan.letter, open = iso(today()) >= `${YEAR}-12-31`; if (box.contains(document.activeElement) && document.activeElement.tagName === "TEXTAREA") return;
  const show = () => box.replaceChildren(el("p", {className: "small", textContent: `You wrote this on ${longDay(dateOf(l.sealed))} ${l.sealed.slice(0, 4)}.`}), el("p", {className: "letter", textContent: l.text}), el("div", {className: "acts"}, act("Write a new one", () => { const was = {...l}; plan.letter = {text: "", sealed: ""}; commit(); toast("Letter cleared", () => { plan.letter = was; }); })));
  if (l.sealed && open) return show();
  if (l.sealed) return box.replaceChildren(el("p", {textContent: `Sealed on ${longDay(dateOf(l.sealed))}. It opens on 31 December, in ${plural(days(today(), new Date(YEAR, 11, 31)), "day")}.`}), el("div", {className: "acts"}, act("Open it early", show)));
  const t = el("textarea", {rows: 5, maxLength: 4000, value: l.text, placeholder: "What do you hope is different? What are you worried about? What would make you proud?", "aria-label": `A letter to yourself at the end of ${YEAR}`}); t.oninput = () => { l.text = t.value; save(); };
  box.replaceChildren(t, el("div", {className: "acts"}, act("Seal it until 31 December", () => { if (!l.text.trim()) return t.focus(); l.sealed = iso(today()); document.activeElement.blur(); commit(); toast("Sealed. See you on New Year\u2019s Eve.", () => { l.sealed = ""; }); })));
}

// ---- The month, as a picture to share. Numbers only: no names of tasks, goals or habits you haven't chosen to show. ----
function monthFacts(y, m) {
  const n = new Date(y, m + 1, 0).getDate(), keys = Array.from({length: n}, (_, i) => iso(new Date(y, m, i + 1))).filter(k => k <= iso(today())), sum = f => keys.reduce((a, k) => a + peek(k)[f], 0), slept = keys.map(k => peek(k).sleep).filter(Boolean);
  const good = keys.filter(k => { const [a, b] = score(k); return a / b >= .5; }).length; let run = 0, best = 0; for (const k of keys) { const [a, b] = score(k); best = Math.max(best, run = a / b >= .5 ? run + 1 : 0); }
  const some = (v, one, many = one + "s") => [v, v === 1 ? one : many]; return {keys, n, good, best, rows: [some(plan.tasks.filter(t => t.at === "done" && keys.includes(t.on)).length, "task done", "tasks done"), some(plan.habits.reduce((a, h) => a + keys.filter(k => h.days[k]).length, 0), "habit ticked", "habits ticked"), some(sum("move"), "minute moving", "minutes moving"), some(sum("pages"), "page read", "pages read"), [slept.length ? +(slept.reduce((a, b) => a + b) / slept.length).toFixed(1) : 0, "hours\u2019 sleep a night"]].filter(r => r[0]).slice(0, 4)};
}
async function drawMonth(y, m) {
  await document.fonts.ready; await document.fonts.load("120px tall", "2027").catch(() => {});
  const W = 1080, H = 1920, c = el("canvas", {width: W, height: H}), x = c.getContext("2d"), f = monthFacts(y, m), [a, b, d, sun] = meshOf(), big = (s, t, px, py) => { x.font = `400 ${s}px tall, "Arial Narrow", sans-serif`; x.fillText(t, px, py); }, plain = (w, s, t, px, py) => { x.font = `${w} ${s}px HG, "Helvetica Neue", Arial, sans-serif`; x.fillText(t, px, py); };
  x.fillStyle = a; x.fillRect(0, 0, W, H); const blob = (px, py, r, col, o) => { const g = x.createRadialGradient(px, py, 0, px, py, r), [q, w, e] = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)); g.addColorStop(0, `rgba(${q},${w},${e},${o})`); for (const [at, k] of [[.25, .8], [.5, .42], [.75, .12], [1, 0]]) g.addColorStop(at, `rgba(${q},${w},${e},${o * k})`); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  blob(1000, 1300, 1100, b, 1); blob(60, 1920, 1000, d, 1); blob(1080, 640, 760, d, .9); blob(140, 760, 760, a, .8); blob(1090, 60, 470, sun, 1);
  x.fillStyle = "#fff"; x.textBaseline = "alphabetic"; big(210, MONTHS[m].toUpperCase(), 80, 470); x.globalAlpha = .85; plain(500, 40, `${owner()}`, 84, 252); x.globalAlpha = 1;
  big(560, String(f.good), 66, 1010); const w = x.measureText(String(f.good)).width; plain(600, 54, f.good === 1 ? "good day" : "good days", 100 + w, 930); x.globalAlpha = .8; plain(400, 40, `Best run: ${plural(f.best, "day")}`, 100 + w, 994); x.globalAlpha = 1;
  const gap = 8, bw = (W - 160 - gap * (f.n - 1)) / f.n; for (let i = 0; i < f.n; i++) { const [p, q] = f.keys[i] ? score(f.keys[i]) : [0, 1], h = 24 + 116 * p / q; x.globalAlpha = f.keys[i] && p / q >= .5 ? 1 : .38; x.beginPath(); x.roundRect(80 + i * (bw + gap), 1230 - h, bw, h, bw / 2); x.fill(); } x.globalAlpha = 1;
  f.rows.forEach(([v, t], i) => { const px = 80 + i % 2 * 470, py = 1420 + Math.floor(i / 2) * 190; big(130, v >= 1e4 ? tidy(v) : String(v), px, py); x.globalAlpha = .85; plain(500, 36, t, px + 4, py + 50); x.globalAlpha = 1; });
  const logo = await image(cssUrl(".wordmark")), lw = 300, lh = lw * (logo.naturalHeight || 1) / (logo.naturalWidth || 1); x.drawImage(await tint(cssUrl(".wordmark"), "#ffffff", lw * 2, Math.round(lh * 2)), 80, 1812 - lh, lw, lh); x.textAlign = "right"; plain(500, 32, BUILD.short, W - 80, 1812);
  return new Promise(ok => c.toBlob(ok, "image/png"));
}
const lumOf = c => [1, 3, 5].reduce((a, i, k) => { const v = parseInt(c.slice(i, i + 2), 16) / 255; return a + [.2126, .7152, .0722][k] * (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); }, 0);
/** The same colour, taken down until it's no brighter than this. */
function dim(hex, most) { let h = hex; for (let k = .97; lumOf(h) > most; k -= .03) h = "#" + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join(""); return h; }
/** Dark, middle, warm and bright. White words read on the first three, so only the empty corner gets the bright one. */
function meshOf(cool) {
  if (fire()) return cool ? ["#0F1B2E", "#1D3B66", "#3A6296", "#8DB4E8"] : ["#6B1207", "#A82409", "#D13310", "#FF9E45"];
  const h = plan.accent === "ink" ? "#8A8A8A" : accent(); return cool ? [dim(h, .015), dim(h, .05), dim(h, .1), dim(h, .4)] : [dim(h, .03), dim(h, .09), dim(h, .165), h];
}
const recapMonth = () => { const d = today(); return d.getDate() < 8 && (d.getMonth() || d.getFullYear() > YEAR) ? new Date(d.getFullYear(), d.getMonth() - 1, 1) : new Date(d.getFullYear(), d.getMonth(), 1); };
const openMonth = () => { const d = recapMonth(); openPicture(() => drawMonth(d.getFullYear(), d.getMonth()), `my-${MONTHS[d.getMonth()].toLowerCase()}.png`); };

// ---- Two cards that carry colour ----
function bigFigure(id, done, all) {
  const box = $(`#${id}`); let f = $(".tot", box); if (!f) { box.prepend(el("i", {className: "mesh", "aria-hidden": "true"}, el("i"), el("i"), el("i"))); $("header", box).after(f = el("p", {className: "tot", "aria-hidden": "true"}, el("b"), el("span"), el("i", {className: "segs"}))); }
  roll($("b", f), "tot" + id, done); $("span", f).textContent = `/ ${all}`; f.hidden = !all; const s = $(".segs", f); if (s.dataset.n === `${done}/${all}`) return; s.dataset.n = `${done}/${all}`; s.replaceChildren(...Array.from({length: all}, (_, i) => el("i", {className: i < done ? "on" : ""})));
}
