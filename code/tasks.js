// ---- Projects: what needs doing, where it's up to and when it's due ----
const STAGES = {__proto__: null, todo: "To do", doing: "Doing", done: "Done"}, NONE = "No project", MOST = 400;
let project = null, byDate = false, lifted = false; // which project is open (null is all of them), and how the list is laid out
/** What's due on a day. Today also has anything late, so nothing slips off the end of a day. */
function duesOn(key) {
  const f = filed(), now = iso(today()); if (key !== now) return f.due[key] || [];
  return [...Object.keys(f.due).filter(k => k < now).sort().flatMap(k => f.due[k].filter(t => t.at !== "done" || t.on === now)), ...f.due[now] || []];
}
function stage(t, at) { if (t.at === "done" && at !== "done") unrepeat(t); t.at = at; t.on = at === "done" ? iso(today()) : ""; }
const nearDay = k => { const d = dateOf(k), n = days(today(), d); return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n > 0 && n < 7 ? d.toLocaleDateString("en-AU", {weekday: "long"}) : `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}${d.getFullYear() === YEAR ? "" : " " + d.getFullYear()}`; };
const isLate = t => !!t.by && t.at !== "done" && t.by < iso(today());
/** "Friday", "by 20 June" or "tomorrow", taken out of the words around it. */
function whenIn(text) {
  let t = ` ${text} `; const base = today(), lead = "\\b(?:(?:on|by|due|next|this)\\s+)*(?:the\\s+)?", take = re => { const m = new RegExp(re, "i").exec(t); if (m) t = t.replace(m[0], " "); return m; };
  const a = take(`${lead}(\\d{1,2})(?:st|nd|rd|th)?\\s+(?:of\\s+)?${MONTH}\\b`), b = a ? null : take(`${lead}${MONTH}\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b`);
  if (a || b) { const m = MONTHS.findIndex(x => x.toLowerCase().startsWith((a ? a[2] : b[1]).toLowerCase().slice(0, 3))), n = +(a ? a[1] : b[2]); let d = new Date(base.getFullYear(), m, n); if (d.getDate() !== n) return [text, ""]; if (d < base) d = new Date(base.getFullYear() + 1, m, n); return [t, iso(d)]; }
  const w = take(`${lead}(today|tonight|tomorrow|(?:mon|tues|wednes|thurs|fri|satur|sun)day)\\b`) || take(`${lead}(mon|tues?|wed|thu(?:rs?)?|fri|sat|sun)\\s*$`); if (!w) return [text, ""];
  const x = w[1].toLowerCase(); return [t, iso(/^to(day|n)/.test(x) ? base : x === "tomorrow" ? shift(base, 1) : shift(base, (WDAYS.indexOf(x.slice(0, 3)) - dow(base) + 7) % 7))];
}
const projectsNow = () => [...new Set(plan.tasks.map(t => t.project))];
/** "Send the deck Friday #Launch !" is a task, due Friday, in Launch, that matters most. */
function taskOf(text) {
  let t = ` ${text} `, into = ""; const p = /\s#(?:"([^"]+)"|(\p{L}[\p{L}\p{N}_-]*))/u.exec(t); if (p) { t = t.replace(p[0], " "); into = str((p[1] || p[2]).replace(/[-_]/g, " "), 30); }
  const h = /\s!(?:!*|high)(?=\s)/i.exec(t); if (h) t = t.replace(h[0], " ");
  const [once, again] = againIn(t); let [rest, by] = whenIn(once.trim()); if (again && !by) by = iso(today()); const title = str(rest, 90) || str(t, 90); if (!title) return null;
  if (into) into = projectsNow().find(x => x.toLowerCase() === into.toLowerCase()) || into[0].toUpperCase() + into.slice(1);
  return {t: title[0].toUpperCase() + title.slice(1), project: into || project || "", at: "todo", hi: !!h, by, on: "", note: "", again};
}
const taskLike = t => /(^|\s)#("|\p{L})|\s!(!*|high)$/iu.test(t) || /\s(?:every|each)\s+(?:(?:2|two|second|other)\s+)?(?:week|fortnight|month|year)s?\s*$/i.test(t);
function addTasks(text) {
  const got = String(text).split(/\n|;/).map(x => str(x, 160)).filter(Boolean).slice(0, 40).map(taskOf).filter(Boolean); if (!got.length) return;
  if (plan.tasks.length + got.length > MOST) return toast(`There\u2019s room for ${MOST} tasks. Clear some that are done first.`);
  const old = [...plan.tasks]; plan.tasks.unshift(...got); const [t] = got; if (project !== null && t.project !== project) project = null; commit();
  toast(got.length > 1 ? `${got.length} tasks added` : `${t.t}${t.by ? `: due ${nearDay(t.by).replace(/^To|^Ye/, x => x.toLowerCase())}` : ""}${t.project ? `${t.by ? "," : ":"} in ${t.project}` : ""}`, () => { plan.tasks = old; });
}
function editTask(t, at = "todo") {
  const name = el("input", {type: "text", maxLength: 90, value: t?.t || "", placeholder: "Send the deck"}), into = el("input", {type: "text", maxLength: 30, value: t ? t.project : project || "", placeholder: "Launch"}), by = el("input", {type: "date", value: t?.by || ""});
  into.setAttribute("list", "inprojects"); const where = pick(Object.entries(STAGES), t?.at || at), hi = pick([["", "Normal"], ["1", "High"]], t?.hi ? "1" : ""), rep = pick([["", "Never"], ...Object.entries(AGAIN)], t?.again || ""), note = el("textarea", {rows: 3, maxLength: 400, value: t?.note || "", placeholder: "Links, names, anything you\u2019ll need"});
  sheet(t ? "Change this task" : "Add a task", [["Task", name], ["Project", into], ["Due", by], ["Repeats", rep], ["Where it\u2019s up to", where], ["Priority", hi], ["Notes", note]], () => {
    if (!str(name.value, 90)) return false; if (!t && plan.tasks.length >= MOST) { toast(`There\u2019s room for ${MOST} tasks. Clear some that are done first.`); return false; }
    const x = t || {on: ""}, on = DAY.test(by.value) ? by.value : rep.value ? iso(today()) : ""; if (x.by !== on) x.day = 0; Object.assign(x, {t: str(name.value, 90), project: str(into.value, 30), by: on, again: rep.value, hi: !!hi.value, note: note.value.slice(0, 400)}); if (x.at !== where.value) stage(x, where.value); if (!t) plan.tasks.unshift(x);
    if (project !== null && x.project !== project) project = null;
  }, t && (() => { plan.tasks.splice(plan.tasks.indexOf(t), 1); }), t?.by ? [toGoogle({title: t.t, date: t.by, all: true})] : []);
  $("#settings form").append(el("datalist", {id: "inprojects"}, ...projectsNow().filter(Boolean).map(value => el("option", {value}))));
}
function taskCard(t) {
  const facts = [isLate(t) && "Late", t.hi && t.at !== "done" && "High", t.by && t.at !== "done" && nearDay(t.by), AGAIN[t.again], project === null && t.project, t.note && "Has notes"].filter(Boolean), again = () => focusOn(`#view-tasks [aria-label="${CSS.escape(`Done: ${t.t}`)}"]`);
  const n = el("li", {className: `task${t.hi && t.at !== "done" ? " hi" : ""}${t.at === "done" ? " past" : ""}`}, check(t.at === "done", `Done: ${t.t}`, () => { stage(t, t.at === "done" ? "todo" : "done"); commit(); again(); }),
    el("button", {type: "button", className: "open", onclick: () => { if (!lifted) editTask(t); }}, el("span", {textContent: t.t, className: t.at === "done" ? "done" : ""}), facts.length ? el("small", {textContent: facts.join(", ")}) : null),
    t.at === "done" ? null : act(t.at === "todo" ? "Start" : "Pause", () => { stage(t, t.at === "todo" ? "doing" : "todo"); commit(); again(); }, `${t.at === "todo" ? "Start" : "Pause"}: ${t.t}`));
  if (!byDate) n.onpointerdown = e => lift(e, n, t); return n;
}
/** Pick a card up with the mouse. On a phone, Start and the tick do the same job. */
function lift(e, n, t) {
  if (e.button || e.pointerType !== "mouse") return; const x0 = e.clientX, y0 = e.clientY, slot = el("li", {className: "slot"}), home = n.getBoundingClientRect(); let up = false;
  const on = m => {
    const x = m.clientX - x0, y = m.clientY - y0; if (!up && Math.hypot(x, y) < 6) return;
    if (!up) { up = lifted = true; slot.style.height = n.offsetHeight + "px"; n.style.marginBottom = `-${n.offsetHeight + 8}px`; n.classList.add("drag"); getSelection()?.removeAllRanges(); n.after(slot); } m.preventDefault();
    const col = [...document.querySelectorAll("#cols .col")].find(c => { const r = c.getBoundingClientRect(); return m.clientX >= r.left && m.clientX < r.right; }); 
    const next = col && [...col.querySelectorAll(".task:not(.drag)")].find(c => { const r = c.getBoundingClientRect(); return m.clientY < r.top + r.height / 2; }), ol = col && $("ol", col); if (ol && (slot.parentElement !== ol || slot.nextElementSibling !== (next || null))) ol.insertBefore(slot, next || null);
    n.style.transform = "none"; const r = n.getBoundingClientRect(); n.style.transform = `translate(${home.left + x - r.left}px,${home.top + y - r.top}px) rotate(1.5deg)`; // the slot can move the card's own place, so measure from where it is now
  };
  const off = m => {
    removeEventListener("pointermove", on); removeEventListener("pointerup", off); removeEventListener("pointercancel", off); if (!up) return; setTimeout(() => { lifted = false; });
    if (m.type === "pointerup" && slot.parentElement) { const at = slot.closest(".col").dataset.at, next = slot.nextElementSibling?.task || null, old = {...t}, was = [...plan.tasks]; plan.tasks.splice(plan.tasks.indexOf(t), 1); plan.tasks.splice(next ? plan.tasks.indexOf(next) : plan.tasks.length, 0, t);
      if (t.at !== at) { stage(t, at); if (at === "done") sparks(slot, fire() || accent()); toast(`${t.t}: ${STAGES[at].toLowerCase()}`, () => { Object.assign(t, old); plan.tasks = was; }); } }
    commit();
  };
  addEventListener("pointermove", on); addEventListener("pointerup", off); addEventListener("pointercancel", off);
}
function drawTasks() {
  const all = plan.tasks, names = projectsNow(); if (project !== null && !names.includes(project)) project = null;
  const mine = project === null ? all : all.filter(t => t.project === project), open = all.filter(t => t.at !== "done"), card = t => Object.assign(taskCard(t), {task: t});
  headline($("#tasksname"), open.length ? `${plural(open.length, "thing")} to do` : "Nothing to do");
  $("#taskmove").replaceChildren(...[["Board", false], ["By date", true]].map(([t, v]) => el("button", {type: "button", textContent: t, "aria-pressed": String(byDate === v), onclick: () => { byDate = v; draw(); focusOn("#taskmove [aria-pressed=true]"); }})), act("Add a task", () => editTask()));
  const pane = (name, list, id) => { const done = list.filter(t => t.at === "done").length, next = list.filter(t => t.at !== "done" && t.by).sort((a, b) => a.by < b.by ? -1 : 1)[0];
    return el("button", {type: "button", className: "w proj", "aria-pressed": String(project === id), onclick: () => { project = id; draw(); focusOn("#projs [aria-pressed=true]"); }}, el("b", {textContent: name}), el("small", {textContent: `${done} of ${list.length} done`}), track(done / (list.length || 1), "proj" + name), el("small", {textContent: next ? `Next due ${nearDay(next.by).replace(/^To|^Ye/, x => x.toLowerCase())}` : done === list.length ? "All done" : "No dates yet"})); };
  $("#projs").hidden = !names.some(Boolean); $("#projs").replaceChildren(pane("Everything", all, null), ...names.sort((a, b) => !a - !b).map(n => pane(n || NONE, all.filter(t => t.project === n), n)));
  const cols = $("#cols"), now = iso(today()), soon = iso(shift(today(), 7)), kept = cols.scrollLeft; cols.classList.toggle("dates", byDate);
  const col = (name, list, at, more) => el("section", {className: "w col", "aria-label": name, ...at && {"data-at": at}}, el("header", {}, el("h2", {textContent: name}), el("small", {textContent: list.length || ""}), at && at !== "done" ? act("+", () => editTask(null, at), `Add to ${name}`) : null), el("ol", {}, ...list.slice(0, at === "done" ? 12 : MOST).map(card)), more);
  if (!all.length) cols.replaceChildren(el("p", {className: "quiet", textContent: "Type what needs doing, with a day, a #project and ! if it matters most. It shows up on Today when it\u2019s due."}));
  else if (byDate) { const left = mine.filter(t => t.at !== "done"), dated = left.filter(t => t.by).sort((a, b) => a.by < b.by ? -1 : a.by > b.by ? 1 : b.hi - a.hi); cols.replaceChildren(...[["Late", dated.filter(t => t.by < now)], ["Today", dated.filter(t => t.by === now)], ["Next seven days", dated.filter(t => t.by > now && t.by <= soon)], ["Later", dated.filter(t => t.by > soon)], ["No date", left.filter(t => !t.by)]].filter(([, l]) => l.length).map(([n, l]) => col(n, l)), ...left.length ? [] : [el("p", {className: "quiet", textContent: "Nothing left to do here."})]); }
  else cols.replaceChildren(...Object.entries(STAGES).map(([at, name]) => { const list = mine.filter(t => t.at === at); if (at === "done") list.sort((a, b) => a.on < b.on ? 1 : a.on > b.on ? -1 : 0);
    return col(name, list, at, at === "done" && list.length ? act("Clear these", () => { const old = [...plan.tasks]; plan.tasks = plan.tasks.filter(t => !list.includes(t)); commit(); toast(`${plural(list.length, "task")} cleared`, () => { plan.tasks = old; }); }, "Clear everything that\u2019s done") : null); }));
  cols.scrollLeft = kept;
}
