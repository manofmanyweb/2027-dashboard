// ---- Calendars in and out. Files are read here in the browser and go nowhere else. ----
/** A Google Calendar page with this already filled in. */
function toGoogle({title, date, start, len, all, weekly}) {
  const d = date.replace(/-/g, ""), t = m => `T${String(Math.floor(m / 60)).padStart(2, "0")}${String(m % 60).padStart(2, "0")}00`, q = new URLSearchParams({action: "TEMPLATE", text: title, dates: all ? `${d}/${iso(shift(dateOf(date), 1)).replace(/-/g, "")}` : `${d}${t(start)}/${d}${t(start + len)}`, ...weekly && {recur: "RRULE:FREQ=WEEKLY"}});
  return el("a", {href: `https://calendar.google.com/calendar/render?${q}`, target: "_blank", rel: "noopener", textContent: "Add to Google Calendar"});
}
const HERE = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { return ""; } })();
/** A clock time somewhere else as a time here. Zones the browser doesn't know are left as they're written. */
function hereFrom([y, m, d, h, i], zone) {
  if (!zone || zone === HERE) return new Date(y, m, d, h, i); const as = Date.UTC(y, m, d, h, i); if (zone === "UTC") return new Date(as);
  try { const f = new Intl.DateTimeFormat("en-US", {timeZone: zone, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric"}), off = x => { const p = Object.fromEntries(f.formatToParts(x).map(q => [q.type, +q.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - x; }; const once = as - off(as); return new Date(as - off(once)); } catch { return new Date(y, m, d, h, i); }
}
/** Reads a calendar file into blocks, from this week to the end of the year. Plain weekly events stay weekly; other repeats become single days. */
function readCalendar(text) {
  const from = monday(today()), to = new Date(Math.max(YEAR, today().getFullYear()), 11, 31), out = []; let odd = 0;
  const raw = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/), events = []; let e = null, inner = 0;
  for (const l of raw) {
    if (l === "BEGIN:VEVENT") { e = {ex: []}; inner = 0; continue; } if (!e) continue; if (l === "END:VEVENT") { events.push(e); e = null; continue; }
    if (l.startsWith("BEGIN:")) inner++; if (l.startsWith("END:")) { inner--; continue; } if (inner) continue; // an alarm inside an event
    const m = /^([A-Z-]+)((?:;(?:"[^"]*"|[^":])*)?):([\s\S]*)$/.exec(l); if (!m) continue; const zone = /;TZID="?([^";:]+)/.exec(m[2])?.[1], v = {v: m[3], zone}; m[1] === "EXDATE" ? e.ex.push(...m[3].split(",").map(x => ({v: x, zone}))) : e[m[1]] ??= v;
  }
  const time = p => { const m = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)\d\d(Z)?)?/.exec(p?.v || ""); return m && {n: [+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)], all: !m[4], zone: m[6] ? "UTC" : p.zone}; };
  const plain = s => iso(new Date(s.n[0], s.n[1], s.n[2])), moved = {}; for (const e of events) { const r = time(e["RECURRENCE-ID"]); if (r) (moved[e.UID?.v] ||= []).push({v: e["RECURRENCE-ID"].v, zone: e["RECURRENCE-ID"].zone}); }
  for (const e of events) {
    const s = time(e.DTSTART), title = str((e.SUMMARY?.v || "Busy").replace(/\\n/gi, " ").replace(/\\([\\;,])/g, "$1"), 60); if (!s || !title || e.STATUS?.v === "CANCELLED") continue;
    const end = time(e.DTEND), dur = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(e.DURATION?.v || ""), length = end ? hereFrom(end.n, end.zone) - hereFrom(s.n, s.zone) : dur ? ((+dur[1] || 0) * 10080 + (+dur[2] || 0) * 1440 + (+dur[3] || 0) * 60 + (+dur[4] || 0)) * 6e4 : s.all ? 864e5 : 36e5;
    const put = (d, weekly) => { // d is the day it's written for, wherever that is
      if (s.all) { for (let i = 0; i < Math.max(1, Math.min(31, Math.round(length / 864e5))); i++) { const k = shift(d, i); if (weekly || k >= from && k <= to) out.push({title, date: iso(k), start: 540, len: 60, weekly, all: true, did: {}}); } return; }
      const at = hereFrom([d.getFullYear(), d.getMonth(), d.getDate(), s.n[3], s.n[4]], s.zone), m = at.getHours() * 60 + at.getMinutes(), start = Math.floor(m / 30) * 30, fits = m >= FIRST && start <= LAST - 30; if (!weekly && (at < from || at >= shift(to, 1))) return;
      out.push({title: m % 30 || !fits ? `${title.slice(0, 50)}, ${clock(m)}` : title, date: iso(at), start: fits ? start : 540, len: fits ? Math.max(30, Math.min(LAST - start, Math.ceil((m % 30 + length / 6e4) / 30) * 30)) : 60, weekly, all: !fits, did: {}}); };
    const first = new Date(s.n[0], s.n[1], s.n[2]), rule = Object.fromEntries((e.RRULE?.v || "").split(";").map(x => x.split("="))); if (!rule.FREQ || e["RECURRENCE-ID"]) { put(first, false); continue; }
    const by = (rule.BYDAY || "").split(",").filter(Boolean).map(x => [parseInt(x) || 0, ["MO", "TU", "WE", "TH", "FR", "SA", "SU"].indexOf(x.slice(-2))]), gap = +rule.INTERVAL || 1, days2 = (rule.BYMONTHDAY || "").split(",").filter(Boolean).map(Number), F = rule.FREQ;
    if (!["DAILY", "WEEKLY", "MONTHLY", "YEARLY"].includes(F) || rule.BYSETPOS || rule.BYWEEKNO || rule.BYYEARDAY || rule.BYHOUR || F === "YEARLY" && (by.length || days2.length > 1 || /,/.test(rule.BYMONTH || "")) || F !== "YEARLY" && rule.BYMONTH) { odd++; continue; }
    const until = time({v: rule.UNTIL}), last = until ? until.all ? new Date(...until.n.slice(0, 3), 23, 59) : hereFrom(until.n, until.zone) : null, off = new Set([...e.ex, ...moved[e.UID?.v] || []].map(x => { const t = time(x); if (!t) return ""; if (!t.zone || t.zone === s.zone || t.all) return plain(t); const at = +hereFrom(t.n, t.zone); for (let i = -1; i < 2; i++) { const d = new Date(t.n[0], t.n[1], t.n[2] + i); if (+hereFrom([d.getFullYear(), d.getMonth(), d.getDate(), s.n[3], s.n[4]], s.zone) === at) return iso(d); } return plain(t); }));
    if (F === "WEEKLY" && gap === 1 && !rule.COUNT && (!last || last > to) && ![...off].some(k => k >= iso(from)) && (!s.zone || s.zone === HERE || s.all) && (!s.all || length <= 864e5)) { for (const w of by.length ? by.map(x => x[1]) : [dow(first)]) put(shift(first, (w - dow(first) + 7) % 7), true); continue; }
    const hits = d => { const lastDay = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), n = d.getDate();
      if (F === "DAILY") return days(first, d) % gap === 0 && (!by.length || by.some(x => x[1] === dow(d)));
      if (F === "WEEKLY") return Math.round(days(monday(first), monday(d)) / 7) % gap === 0 && (by.length ? by.some(x => x[1] === dow(d)) : dow(d) === dow(first));
      if (F === "YEARLY") return (d.getFullYear() - first.getFullYear()) % gap === 0 && d.getMonth() === first.getMonth() && n === first.getDate();
      return ((d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth()) % gap === 0 && (by.length ? by.some(([o, w]) => w === dow(d) && (!o || (o > 0 ? Math.ceil(n / 7) === o : Math.ceil((lastDay - n + 1) / 7) === -o))) : days2.length ? days2.some(x => x > 0 ? x === n : lastDay + x + 1 === n) : n === first.getDate()); };
    let n = 0; const early = shift(from, -31); for (let d = first; d <= to; d = shift(d, 1)) { if (last && d > last) break; if (!hits(d)) continue; if (rule.COUNT && ++n > +rule.COUNT) break; if (d >= early && !off.has(iso(d))) put(d, false); }
  }
  return {blocks: out, odd};
}
/** Google hands over a zip with one file for each calendar. */
async function filesIn(file) {
  if (!/\.zip$/i.test(file.name)) return [await file.text()];
  const b = await file.arrayBuffer(), v = new DataView(b), out = []; let p = b.byteLength - 22; while (p >= 0 && v.getUint32(p, true) !== 0x06054b50) p--; if (p < 0) throw 0;
  let at = v.getUint32(p + 16, true); for (let i = v.getUint16(p + 10, true); i--;) {
    const how = v.getUint16(at + 10, true), size = v.getUint32(at + 20, true), n = v.getUint16(at + 28, true), head = v.getUint32(at + 42, true), name = new TextDecoder().decode(new Uint8Array(b, at + 46, n));
    if (/\.ics$/i.test(name)) { const start = head + 30 + v.getUint16(head + 26, true) + v.getUint16(head + 28, true), part = new Blob([new Uint8Array(b, start, size)]); out.push(await (how ? new Response(part.stream().pipeThrough(new DecompressionStream("deflate-raw"))) : part).text()); }
    at += 46 + n + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return out;
}
/** Adds what isn't there yet, soonest first, up to what a dashboard holds. */
function takeCalendar(texts) {
  const got = texts.map(readCalendar), id = b => [b.title, b.weekly ? dow(dateOf(b.date)) : b.date, b.all ? "" : b.start].join("|"), have = new Set(plan.blocks.map(id)), all = got.flatMap(g => g.blocks), fresh = all.filter(b => !have.has(id(b)) && have.add(id(b))).sort((a, b) => b.weekly - a.weekly || (a.date < b.date ? -1 : 1)), room = Math.max(0, 600 - plan.blocks.length), added = fresh.slice(0, room);
  const old = [...plan.blocks]; plan.blocks.push(...added); commit(); return {added: added.length, had: all.length - fresh.length, over: fresh.length - added.length, odd: got.reduce((a, g) => a + g.odd, 0), undo: () => { plan.blocks = old; commit(); }};
}
function openCalendar() {
  const box = $("#keep"), said = el("p", {role: "status"}), input = el("input", {type: "file", accept: ".ics,.zip,text/calendar,application/zip", hidden: true, multiple: true});
  input.onchange = async () => {
    try {
      const texts = (await Promise.all([...input.files].map(filesIn))).flat(); if (!texts.some(t => t.includes("BEGIN:VCALENDAR"))) throw 0;
      const r = takeCalendar(texts); said.replaceChildren(el("b", {textContent: r.added ? `${plural(r.added, "event")} added, from this week to the end of the year. ` : "Nothing new to add. "}), [r.had && `${r.had} ${r.had === 1 ? "was" : "were"} already here.`, r.odd && `${plural(r.odd, "event")} ${r.odd === 1 ? "repeats" : "repeat"} in a way it can\u2019t copy.`, r.over && `${r.over} didn\u2019t fit.`].filter(Boolean).join(" "), ...r.added ? [" ", act("Undo", () => { r.undo(); said.textContent = "Taken out again."; })] : []);
    } catch { said.textContent = "That isn\u2019t a calendar file. It should end in .ics, or .zip from Google."; } input.value = "";
  };
  box.firstElementChild.replaceChildren(el("h2", {textContent: "Bring in your calendar"}), el("p", {textContent: "Your calendar can give you a file of what\u2019s in it. It\u2019s opened here in your browser, and we never see it."}),
    el("div", {className: "choice"}, el("b", {textContent: "From a file"}), el("ul", {className: "dots"}, ...["Google: on a computer, open Settings, then Import & export, then Export. Choose the zip it gives you", "Apple: on a Mac, pick the calendar, then File, then Export", "Outlook and others: anything that saves an .ics file"].map(t => el("li", {textContent: t}))), el("button", {type: "button", className: "solid", textContent: "Choose the file", onclick: () => input.click()}), input, said, el("p", {className: "small", textContent: "It\u2019s a copy, so do it again when things change. Nothing is added twice."})),
    el("div", {className: "choice"}, el("b", {textContent: "From Gmail and Google Calendar, with Claude"}), el("p", {textContent: "Claude reads both, shows you what belongs in your dashboard, and adds what you pick."}), el("button", {type: "button", className: "txt", textContent: "Show me how", onclick: openAI})),
    el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  if (!box.open) box.showModal(); box.scrollTop = 0;
}

// ---- How to set it up: on the landing page, and behind Connect it to your AI ----
/** Something to copy, in a box, exactly as it should be typed. */
function codeBox(text, label) {
  const b = act("Copy", async () => { await copy(text); b.textContent = "Copied"; setTimeout(() => { b.textContent = "Copy"; }, 2500); }, `Copy: ${label}`); return el("div", {className: "code"}, el("pre", {tabIndex: 0, "aria-label": label}, el("code", {textContent: text})), b);
}
const ASK = "Look through my Gmail and Google Calendar for the next two weeks. Show me what belongs in my 2027 dashboard, then add what I pick.";
const REMAKE = "Read AGENTS.md first. This is my 2027 dashboard and I want to change it. Edit the files in code/, run node build.mjs, check it works on a phone and a computer, then tell me what to open. Here\u2019s what I want: ";
const repoLink = (t, to) => el("a", {className: "txt", href: BUILD.repo + to, target: "_blank", rel: "noopener", textContent: t, onclick: () => logEvent("dashboard_2027_code")});
const kitLink = (f, t, solid) => BUILD.preview ? el("button", {type: "button", className: solid ? "solid" : "txt", textContent: t, onclick: () => toast("Downloads are off in this preview.")}) : el("a", {className: solid ? "solid" : "txt", href: kitUrl(f), download: f, textContent: t, onclick: () => logEvent("dashboard_2027_kit", {file: f})});
/** Each way in: what to do, in order, and the exact words to use. */
function ways() {
  const way = (title, steps, ...more) => el("div", {className: "choice"}, el("h3", {textContent: title}), steps.length > 1 ? el("ol", {}, ...steps.map(t => el("li", {textContent: t}))) : el("p", {textContent: steps[0]}), ...more), slug = BUILD.repo?.replace("https://github.com/", "");
  const code = slug ? [way("Claude Code", ["Run these two in a terminal. They add the skill and the connector together."], codeBox(`claude plugin marketplace add ${slug}\nclaude plugin install my-2027@man-of-many`, "Commands for Claude Code")),
    way("Codex", ["This gets the code and gives Codex the skill."], codeBox(`git clone ${BUILD.repo}.git\nmkdir -p ~/.agents/skills\ncp -r ${slug.split("/")[1]}/skills/my-2027 ~/.agents/skills/`, "Commands for Codex"))] : [];
  return {
    claude: way("Claude on your computer", [ONLINE ? "Choose Save, then Download my dashboard. Leave the file in Downloads" : "Open the menu, choose Save a copy, and leave the file in Downloads", "Get the connector and open it. Claude asks to install it", "Ask for what you want"], kitLink("my-2027.mcpb", "Get the Claude connector", true), codeBox("Read my 2027 dashboard and plan next week with me.", "Words for Claude")),
    google: way("Gmail and Google Calendar", ["In Claude, open Customize, then Connectors, and connect Gmail and Google Calendar", "Connect your dashboard to Claude, on your computer or in a browser", "Paste this in. Nothing goes in your dashboard until you say so"], codeBox(ASK, "Words for Claude about Gmail and your calendar")),
    browser: way("Claude in a browser", ["Get the skill and leave it zipped", "In Claude, open Customize, then Skills, and upload it", "Attach your dashboard file and ask away"], kitLink("my-2027.zip", "Get the skill")),
    chat: way("ChatGPT, Gemini and others", ["Copy the prompt and paste it in. It interviews you and writes your plan. Then open the menu, choose Settings and paste it in."], el("button", {type: "button", className: "txt", textContent: "Copy the prompt", onclick: async e => { const b = e.target; await copy(PROMPT() + (gated() ? "" : soFar())); b.textContent = "Copied"; }})),
    code, local: way("Any app that runs local connectors", ["Get the skill, unzip it, and point your app at the script inside. It needs Node 18 or later."], codeBox(JSON.stringify({mcpServers: {"my-2027": {command: "node", args: ["/path/to/my-2027/scripts/2027.mjs", "--folder", "/path/to/your/folder"]}}}, null, 2), "Settings for a local connector")),
    open: way("On your computer", ["Answer the questions at the top of this page", "Choose Save, then Download my dashboard", "Open the file in any browser. There\u2019s nothing to install"]),
    phone: way("On your phone", ["Open this page on your phone. If you made yours on a computer, choose Save there, copy your link and send it to yourself", "iPhone: tap Share, then Add to Home Screen. Android: open the menu, then Add to Home screen", "Open it from there, even offline"]),
    remake: slug && way("Change anything with AI", ["Download the code and unzip it", "Open the folder in an app such as Claude Code, Codex or Cursor", "Paste this in, and finish it with what you want"], codeBox(REMAKE, "Words for your AI about changing the code"), el("div", {className: "acts"}, repoLink("Download the code", "/archive/refs/heads/main.zip"), repoLink("More ways, and how to put it on your own page", "/blob/main/CUSTOMISE.md"))),
    made: way("What it\u2019s built with", ["Plain HTML, CSS and JavaScript in one file. There\u2019s no framework, nothing to build and no server behind it, so you can open the file in a text editor and change whatever you like."], ...slug ? [el("a", {className: "txt", href: BUILD.repo, target: "_blank", rel: "noopener", textContent: "See the code on GitHub", onclick: e => { if (BUILD.preview) { e.preventDefault(); toast("The code isn\u2019t public yet."); } }})] : [])
  };
}
/** Words for Claude's own Home Screen widgets, with their habits, goals and colours already filled in. */
function widgetPrompt() {
  const phone = /Android/.test(navigator.userAgent) ? "Android phone" : IOS ? "iPhone" : "phone", [, ground, ink] = LOOKS[plan.look] || LOOKS.white, colour = plan.accent === "ink" ? ink : (ACCENTS[plan.accent] || [])[1] || "#F2703D";
  const days = h => h.on.every(Boolean) ? "every day" : WDAYS.filter((_, i) => h.on[i]).map(d => d[0].toUpperCase() + d.slice(1)).join(", "), next = g => (g.steps.find(t => !t.d) || {}).t;
  const goals = plan.goals.filter(g => !g.steps.length || next(g)).slice(0, 3);
  return [`Make me a Home Screen widget for the Claude app on my ${phone}, called "My 2027". I want a real widget, not a web page. Everything you need is here, so build it without asking me questions.`,
    `HABITS, one tick each\n${plan.habits.map(h => `- ${h.name} (${days(h)})`).join("\n") || "- Walk outside (every day)"}\n- Water: ${plan.water} glasses, with plus and minus`,
    goals.length && `GOALS, to read only\n${goals.map(g => `- ${g.name}, by ${MONTHS[g.by]}${next(g) ? `. Next step: ${next(g)}` : ""}`).join("\n")}`,
    "HOW IT WORKS\n- Only show a habit on the days it\u2019s due.\n- A new day starts at midnight where I am. A second tap undoes a tick.\n- A good day is when every habit due is ticked and the water is done. Count good days in 2027, and never take one away for a missed day.\n- Start at zero, with no made-up numbers.",
    `SIZES\n- Small: days left in 2027 as one big number, and today\u2019s ticks as a row of dots.\n- Medium: days left on one side, today\u2019s habits to tick on the other.\n- Large: days left, the habits, the water${goals.length ? ", then my next goal and its next step" : ""}, and 2027 as a grid of small dots, one a day, that fills in on good days.`,
    `LOOK\n- Flat ${ground} background, ${ink} text, and ${colour} only for what\u2019s done.\n- One very large, bold number. Everything else small and quiet, with plenty of space.\n- No slogans, no emoji and no green.`].filter(Boolean).join("\n\n");
}
function openWidget() {
  const box = $("#keep"), text = widgetPrompt(), go = el("a", {className: "solid", href: "https://claude.ai/new?q=" + encodeURIComponent(text), target: "_blank", rel: "noopener", textContent: "Open in Claude", onclick: () => logEvent("dashboard_2027_widget")});
  box.firstElementChild.replaceChildren(el("h2", {textContent: "2027 on your Home Screen"}), el("p", {textContent: "Claude can make you a widget with your habits, your goals and the days left. Your words and colours are already in the prompt."}),
    el("p", {className: "small", style: "margin-top:10px", textContent: "This puts these habits and goals in a Claude chat, so take out anything private first. You need the latest Claude app and a plan that includes widgets. The widget keeps its own ticks and won\u2019t change your dashboard."}),
    el("div", {className: "choice"}, el("h3", {textContent: "How to do it"}), el("ol", {}, ...[PHONE ? "Tap Open in Claude, then send it" : "Copy the prompt and send it to Claude on your phone", "Claude builds it and tells you how to add it", "Tick things off from your Home Screen"].map(t => el("li", {textContent: t}))), ...PHONE ? [el("div", {className: "acts"}, go)] : [], codeBox(text, "Words for Claude about your widget")),
    el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  if (!box.open) box.showModal(); box.scrollTop = 0;
}
/** Their own assistant, working on their own file. The kit is two downloads; nothing goes through us. */
function openAI() {
  const box = $("#keep"), w = ways();
  box.firstElementChild.replaceChildren(el("h2", {textContent: "Connect it to your AI"}), el("p", {textContent: "Ask it to plan your year, add things to your week or tell you how you\u2019re going. It works on your file, so the AI you choose reads it. We never do."}), w.claude, w.browser, w.google, w.chat, ...w.code, w.local,
    el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  if (!box.open) box.showModal(); box.scrollTop = 0;
}
/** Hand the whole thing to their AI and have it redesigned. */
function openRemake() {
  const box = $("#keep"); box.firstElementChild.replaceChildren(el("h2", {textContent: "Make it completely yours"}), el("p", {textContent: "You can have all the code. Tell your AI what you want, such as a new card, a new look or another language, and it makes the change. Save a copy first, so you can load your plan into the new version."}), ways().remake,
    el("button", {type: "button", className: "x", textContent: "Back to my dashboard", onclick: () => box.close()}));
  if (!box.open) box.showModal(); box.scrollTop = 0;
}
function drawInstall() { const w = ways(); $("#install>div").replaceChildren(w.open, w.phone, w.claude, w.google, w.browser, w.chat, ...w.code, w.local, ...w.remake ? [w.remake] : [], w.made); }
