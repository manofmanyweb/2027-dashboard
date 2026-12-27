/**
 * Changes someone's own AI has asked for. They wait inside the saved file and are merged in when the dashboard opens,
 * so nothing ticked off in the browser since the last save is ever overwritten. Used by the page and by kit/2027.mjs.
 */
function applyAsk(p, a) {
  const MON = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"], WD = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const no = m => { throw new Error(m); }, txt = (v, n, what) => { const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : ""; if (what && !s) no(`Say ${what}.`); return s.slice(0, n); };
  const day = (v, what = "a date") => { const s = String(v ?? ""), d = new Date(s + "T00:00:00Z"); return /^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().slice(0, 10) === s ? s : no(`Give ${what} as YYYY-MM-DD.`); };
  const dow = k => (new Date(k + "T00:00:00Z").getUTCDay() + 6) % 7, nums = (v, what, max) => Number.isFinite(v) && v >= 0 && v <= max ? v : no(`${what} is a number from 0 to ${max}.`);
  const find = (list, name, key, what) => { const q = txt(name, 90, `which ${what}`).toLowerCase(), of = x => String(x[key]).toLowerCase(), same = list.filter(x => of(x) === q), near = same.length ? same : list.filter(x => of(x).includes(q)); return near.length === 1 || same.length ? near[0] : no(`${near.length ? "More than one" : "No"} ${what} matches "${name}". There ${list.length === 1 ? "is" : "are"}: ${list.map(x => x[key]).join(", ") || "none"}.`); };
  const room = (list, max, what) => { if (list.length >= max) no(`There's only room for ${max} ${what}. Remove one first.`); };
  const month = v => { const i = MON.findIndex(m => txt(v, 20, "the month").toLowerCase().slice(0, 3) === m.slice(0, 3)); return i < 0 ? no("Give the month by name, such as September.") : i; };
  const week = v => { if (v === undefined) return [1, 1, 1, 1, 1, 1, 1]; const on = WD.map(w => +(Array.isArray(v) && v.some(x => String(x).toLowerCase().startsWith(w)))); return on.some(Boolean) ? on : no("Give days as mon, tue, wed, thu, fri, sat or sun."); };
  const on = k => { p.days ||= {}; return p.days[k] ||= {top: [], water: 0, sleep: 0, move: 0, pages: 0, mood: 0, energy: 0, focus: 0, line: ""}; }, done = a.done !== false;
  const events = k => p.blocks.filter(b => b.weekly ? b.date <= k && dow(b.date) === dow(k) : b.date === k);
  const stage = v => ["todo", "doing", "done"].includes(v) ? v : no("Give the status as todo, doing or done.");
  const every = v => { const w = txt(v, 20).toLowerCase(); return !w ? "" : ["day", "week", "fortnight", "month", "year"].includes(w) ? w : no("Repeat is day, week, fortnight, month or year."); };
  const steps = v => (Array.isArray(v) ? v : []).map(s => txt(s, 90)).filter(Boolean).slice(0, 12).map(t => ({t, d: false}));
  const fresh = (list, name, key, what) => { if (list.some(x => String(x[key]).toLowerCase() === name.toLowerCase())) no(`${name} is already there as a ${what}.`); };
  switch (a.do) {
    case "add_goal": { const name = txt(a.name, 60, "the goal"); fresh(p.goals, name, "name", "goal"); room(p.goals, 12, "goals"); p.goals.push({name, why: txt(a.why, 120), by: a.by === undefined ? 11 : month(a.by), steps: steps(a.steps)}); return `Added the goal ${name}`; }
    case "remove_goal": { const g = find(p.goals, a.name, "name", "goal"); p.goals.splice(p.goals.indexOf(g), 1); return `Removed the goal ${g.name}`; }
    case "add_step": { const g = find(p.goals, a.goal, "name", "goal"), t = txt(a.step, 90, "the step"); room(g.steps, 12, "steps in a goal"); g.steps.push({t, d: false}); return `Added "${t}" to ${g.name}`; }
    case "tick_step": { const g = find(p.goals, a.goal, "name", "goal"), s = find(g.steps, a.step, "t", "step"); s.d = done; return `${done ? "Ticked" : "Unticked"} "${s.t}"`; }
    case "add_habit": { const name = txt(a.name, 40, "the habit"); fresh(p.habits, name, "name", "habit"); room(p.habits, 5, "habits"); p.habits.push({name, cue: txt(a.cue, 60), on: week(a.days), days: {}}); return `Added the habit ${name}`; }
    case "remove_habit": { const h = find(p.habits, a.name, "name", "habit"); p.habits.splice(p.habits.indexOf(h), 1); return `Removed the habit ${h.name}`; }
    case "tick_habit": { const h = find(p.habits, a.name, "name", "habit"), k = day(a.date); if (done) h.days[k] = 1; else delete h.days[k]; return `${done ? "Ticked" : "Unticked"} ${h.name} on ${k}`; }
    case "add_event": {
      const title = txt(a.title, 60, "what it is"), k = day(a.date), m = /^(\d{1,2}):(\d\d)$/.exec(a.start || ""), all = !a.start; if (a.start && (!m || +m[1] > 23 || +m[2] > 59)) no("Give the start as HH:MM, such as 18:30.");
      const s = all ? 540 : Math.round((m[1] * 60 + +m[2]) / 30) * 30; if (s < 360 || s > 1290) no("The timetable runs from 06:00 to 22:00."); if (p.blocks.some(b => b.title.toLowerCase() === title.toLowerCase() && b.all === all && (all || b.start === s) && (b.date === k || b.weekly && b.date <= k && dow(b.date) === dow(k)))) no(`${title} is already there on ${k}.`); room(p.blocks, 600, "things in the timetable");
      const len = Math.max(30, Math.min(1320 - s, Math.round((a.minutes === undefined ? 60 : nums(a.minutes, "minutes", 960)) / 30) * 30)); p.blocks.push({title, date: k, start: s, len, weekly: a.weekly === true, all, did: {}});
      return `Added ${title} on ${k}${all ? ", all day" : ` at ${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")} for ${len} minutes`}${a.weekly === true ? ", every week" : ""}`; }
    case "tick_event": { const k = day(a.date), b = find(events(k), a.title, "title", "event that day"); b.did ||= {}; if (done) b.did[k] = 1; else delete b.did[k]; return `${done ? "Ticked" : "Unticked"} ${b.title} on ${k}`; }
    case "remove_event": { const k = day(a.date), b = find(events(k), a.title, "title", "event that day"); p.blocks.splice(p.blocks.indexOf(b), 1); return `Removed ${b.title}${b.weekly ? " from every week" : ` on ${k}`}`; }
    case "add_task": { const t = txt(a.text, 90, "what needs doing"), at = stage(a.status ?? "todo"), into = txt(a.project, 30), again = every(a.repeat), by = a.due ? day(a.due, "the due date") : ""; if (again && !by) no("Give a repeating task its first due date."); p.tasks ||= []; if (p.tasks.some(x => x.t.toLowerCase() === t.toLowerCase() && x.project.toLowerCase() === into.toLowerCase() && x.at !== "done")) no(`${t} is already on the board.`); room(p.tasks, 400, "tasks");
      p.tasks.unshift({t, project: p.tasks.find(x => x.project.toLowerCase() === into.toLowerCase())?.project ?? into, at, hi: a.high === true, by, on: at === "done" ? day(a.date) : "", note: typeof a.note === "string" ? a.note.slice(0, 400) : "", again}); return `Added the task ${t}${into ? ` to ${into}` : ""}${by ? `, due ${by}` : ""}`; }
    case "change_task": { const t = find(p.tasks ||= [], a.task, "t", "task"), said = []; if (a.status !== undefined) { const at = stage(a.status), on = at === "done" ? day(a.date) : ""; t.at = at; t.on = on; said.push(at); } if (a.due !== undefined) { t.by = a.due ? day(a.due, "the due date") : ""; said.push(t.by ? `due ${t.by}` : "no due date"); } if (a.repeat !== undefined) { const w = every(a.repeat); if (w && !t.by) no("Give a repeating task its first due date."); t.again = w; said.push(w ? `every ${w}` : "no repeat"); } if (a.high !== undefined) { t.hi = a.high === true; said.push(t.hi ? "high priority" : "normal priority"); } if (a.project !== undefined) { t.project = txt(a.project, 30); said.push(t.project ? `in ${t.project}` : "in no project"); } if (a.note !== undefined) { t.note = String(a.note).slice(0, 400); said.push("notes"); } if (!said.length) no("Say what to change: status, due, high, project or note."); return `${t.t}: ${said.join(", ")}`; }
    case "remove_task": { const t = find(p.tasks ||= [], a.task, "t", "task"); p.tasks.splice(p.tasks.indexOf(t), 1); return `Removed the task ${t.t}`; }
    case "top_three": { const k = day(a.date), l = steps(a.tasks).slice(0, 3); if (!l.length) no("Give one to three tasks."); on(k).top = l; return `Set the three that matter for ${k}`; }
    case "tick_top": { const k = day(a.date), t = find((on(k).top || []).filter(x => x.t), a.task, "t", "task that day"); t.d = done; return `${done ? "Ticked" : "Unticked"} "${t.t}"`; }
    case "log_day": { const k = day(a.date), d = on(k), max = {water: 20, sleep: 16, move: 999, km: 500, pages: 999, mood: 5, energy: 5}, said = Object.keys(max).filter(x => a[x] !== undefined); for (const x of said) nums(a[x], x, max[x]); if (!said.length && a.line === undefined) no("Say what to log: water, sleep, move, km, pages, mood, energy or line."); for (const x of said) d[x] = a[x]; if (a.line !== undefined) d.line = txt(a.line, 240); return `Logged ${[...said, ...a.line !== undefined ? ["one line"] : []].join(", ")} for ${k}`; }
    case "set_race": { const name = txt(a.name, 40, "what you're training for"), k = day(a.date); p.race = {name, date: k}; return `Training for ${name} on ${k}`; }
    case "add_number": { const name = txt(a.name, 40, "what to count"), target = nums(a.target, "target", 1e7) || no("The target has to be more than 0."); fresh(p.numbers, name, "name", "number"); room(p.numbers, 4, "numbers"); p.numbers.push({name, now: 0, target, step: target >= 5000 ? 100 : target >= 200 ? 5 : 1}); return `Counting ${name}`; }
    case "count": { const n = find(p.numbers, a.name, "name", "number"); if (!Number.isFinite(a.add)) no("Say how many to add."); n.now = Math.max(0, n.now + a.add); return `${n.name}: ${n.now} of ${n.target}`; }
    case "add_spend": { const n = nums(a.amount, "amount", 1e7), k = day(a.date), t = txt(a.what, 40, "what it was"); if (!n) no("The amount has to be more than 0."); (p.spends ||= []).push({t, n, date: k}); return `Added ${t}, ${n}`; }
    case "add_note": { const title = txt(a.title, 80), text = typeof a.text === "string" ? a.text.slice(0, 6000) : ""; if (!title && !text) no("The note is empty."); room(p.notes ||= [], 60, "notes"); p.notes.unshift({title, text}); return `Added the note ${title || "without a title"}`; }
    case "add_thought": { const t = txt(a.text, 90, "what to write down"); room(p.dump ||= [], 40, "things on the list"); p.dump.push(t); return `Put "${t}" on the list`; }
    case "set_year": { const l = []; for (const [k, n] of [["word", 24], ["wordline", 120], ["book", 80]]) if (a[k] !== undefined) { p[k] = txt(a[k], n); l.push(k); } for (const [k, max] of [["budget", 1e7], ["water", 12], ["rest", 12], ["move", 600], ["pages", 500]]) if (a[k] !== undefined) { p[k] = nums(a[k], k, max); l.push(k); } if (!l.length) no("Say what to set."); return `Set ${l.join(", ")}`; }
    default: return no(`"${a.do}" isn't something the dashboard can do.`);
  }
}
/** Merges the ones this plan hasn't had yet, and remembers them. One that no longer fits is dropped. */
function applyAsks(p, asks) {
  p.asked = Array.isArray(p.asked) ? p.asked : []; let n = 0;
  for (const a of Array.isArray(asks) ? asks : []) { if (!a || typeof a.id !== "string" || p.asked.includes(a.id)) continue; try { applyAsk(p, a); n++; } catch {} p.asked.push(a.id); }
  p.asked = p.asked.slice(-1000); return n;
}
