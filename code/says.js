// ---- What the year says: replay it, and read what the ticks add up to ----
let replaying = 0;
/** Plays the year back from 1 January, a dot and a tower at a time. */
function replay() {
  if (replaying) { cancelAnimationFrame(replaying); replaying = 0; return drawHeat(); }
  const now = iso(today()), cells = [...document.querySelectorAll("#heat .mrow i")], all = MONTHS.flatMap((_, m) => Array.from({length: new Date(YEAR, m + 1, 0).getDate()}, (_, i) => new Date(YEAR, m, i + 1))), end = all.filter(d => iso(d) <= now).length;
  if (!end) return toast("Nothing to replay until 1 January.");
  const v = cells.map(c => +c.style.getPropertyValue("--v")), base = drawHeat.list, note = $("#heat small"), good = []; let n = 0;
  all.forEach((d, i) => { if (i < end) { const [a, b] = score(iso(d)); if (a / b >= .5) n++; } good.push(n); });
  const long = Math.max(1200, Math.min(6500, end * 24)), t0 = performance.now(); let was = -1; $("#replay").textContent = "Stop";
  const step = t => {
    if (!cells[0].isConnected || view !== "year") { replaying = 0; note.textContent = ""; $("#replay").textContent = "Replay the year"; return; }
    const k = Math.min(1, Math.max(0, (t - t0) / long)), at = Math.min(end - 1, Math.floor(k * end));
    if (at !== was) { cells.forEach((c, i) => { c.style.setProperty("--v", i <= at ? v[i] : 0); c.classList.toggle("lead", i === at && k < 1); }); sky.set(base.map((d, i) => i <= at ? d : {...d, v: 0})); note.textContent = `${all[at].getDate()} ${MONTHS[all[at].getMonth()]}, ${plural(good[at], "good day")}`; was = at; }
    if (k < 1) replaying = requestAnimationFrame(step); else { replaying = 0; $("#replay").textContent = "Replay the year"; sparks($("#heat .now") || cells[at], fire() || accent(), 26); }
  };
  replaying = requestAnimationFrame(step);
}
let span = 28;
/** Habits done out of habits due between two days. Today only counts once it's ticked, so a morning never looks like a miss. */
function kept(from, to, only = plan.habits, when = () => true) {
  let got = 0, of = 0; const now = iso(today());
  for (let d = from; d <= to; d = shift(d, 1)) { const k = iso(d); if (!when(d, k)) continue; for (const h of only) if (due(h, d) && (k !== now && !plan.days[k]?.easy || h.days[k])) { of++; if (h.days[k]) got++; } }
  return {got, of, part: of ? got / of : 0};
}
const pct = x => Math.round(x * 100);
function findings(from, to, before) {
  const out = [], names = ["Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays", "Sundays"], all = kept(from, to);
  if (all.of < 14) return ["Keep ticking your habits. After a couple of weeks this tells you which days work for you and which don\u2019t."];
  if (before && before.of >= 14 && Math.abs(pct(all.part) - pct(before.part)) >= 4) out.push(`You\u2019re ${all.part > before.part ? "up" : "down"} ${Math.abs(pct(all.part) - pct(before.part))} points on the ${span / 7} weeks before.`);
  const by = names.map((n, i) => ({n, ...kept(from, to, plan.habits, d => dow(d) === i)})).filter(x => x.of >= 3).sort((a, b) => b.part - a.part), hi = by[0], lo = by.at(-1);
  if (by.length > 1 && pct(hi.part) - pct(lo.part) >= 8) out.push(`${hi.n} are your strongest at ${pct(hi.part)}%. ${lo.n} are the weakest at ${pct(lo.part)}%.`);
  const slept = kept(from, to, plan.habits, (d, k) => peek(k).sleep >= 7), short = kept(from, to, plan.habits, (d, k) => peek(k).sleep > 0 && peek(k).sleep < 7);
  if (slept.of >= 10 && short.of >= 10 && Math.abs(pct(slept.part) - pct(short.part)) >= 5) out.push(`After seven hours\u2019 sleep or more you keep ${pct(slept.part)}% of your habits. After less, ${pct(short.part)}%.`);
  const slip = plan.habits.flatMap(h => names.map((n, i) => ({h, n, ...kept(from, to, [h], d => dow(d) === i)}))).filter(x => x.of >= 3 && x.part < .6).sort((a, b) => a.part - b.part)[0];
  if (slip) out.push(`${slip.h.name} slips most on ${slip.n}. You kept it ${slip.got} of ${slip.of} times.`);
  return out.length ? out.slice(0, 3) : ["Steady all round. No day or habit stands out from the rest."];
}
function drawSays() {
  const box = $("#says .saying"), to = today(), ticked = plan.habits.flatMap(h => Object.keys(h.days)).filter(k => k <= iso(to)).sort()[0], start = ticked ? dateOf(ticked) : to, want = shift(to, 1 - span), from = want < start ? start : want;
  const prior = span < 365 && shift(from, -span) >= start ? kept(shift(from, -span), shift(from, -1)) : null, all = kept(from, to);
  $("#says .chips").replaceChildren(...[[28, "4 weeks"], [84, "12 weeks"], [365, "A year"]].map(([n, t]) => el("button", {type: "button", textContent: t, "aria-pressed": String(span === n), onclick: () => { span = n; drawSays(); $(`#says [aria-pressed=true]`).focus({preventScroll: true}); }})));
  const week = [0, 1, 2, 3, 4, 5, 6].map(i => kept(from, to, plan.habits, d => dow(d) === i)), top = Math.max(...week.map(w => w.part));
  box.replaceChildren(
    el("div", {className: "kept"}, ring(all.part, `${pct(all.part)}% of habits kept`, "says"), el("p", {}, el("b", {textContent: `${all.got} of ${all.of}`}), " habits kept")),
    el("div", {className: "wdays", role: "img", "aria-label": week.map((w, i) => `${WDAYS[i]} ${pct(w.part)}%`).join(", ")}, ...week.map((w, i) => el("div", {className: w.part && w.part === top ? "top" : ""}, el("small", {textContent: w.of ? pct(w.part) : ""}), el("span", {}, glide(el("i"), "says" + i, pct(w.part), v => ({height: `${v}%`}))), el("small", {textContent: "MTWTFSS"[i]})))),
    el("ol", {className: "rank"}, ...plan.habits.map(h => ({h, ...kept(from, to, [h])})).sort((a, b) => b.part - a.part).map(({h, part}) => el("li", {}, el("span", {textContent: h.name}), el("b", {textContent: `${pct(part)}%`}), el("div", {className: "track"}, glide(el("i"), "says" + h.name, pct(part), v => ({width: `${v}%`})))))),
    el("ul", {className: "found"}, ...findings(from, to, prior).map(t => el("li", {textContent: t}))));
}
/** How long the run was on each of the last two weeks' days: a climb that drops to nothing when a day is missed. */
function climb(h, {trail, now}) {
  const days = trail.slice(-14), top = Math.max(1, ...days, days[13] ? 0 : now + 1);
  return el("span", {className: "climb", "aria-hidden": "true"}, ...days.map((n, i) => el("i", {}, glide(el("b"), "climb" + h.name + (i === 13 ? "now" : i), n ? 12 + n / top * 88 : 0, v => ({height: `${v}%`}), 900))));
}
/** One tile for each habit due today. It fills when it's done, and today's bar shoots up. */
function fillTiles(t) {
  const key = iso(t), on = plan.habits.filter(h => due(h, t));
  return on.length ? on.map((h, i) => { const done = !!h.days[key], all = streak(h, t), n = all.now, was = fillTiles.last === h.name;
    return el("button", {type: "button", role: "checkbox", "aria-checked": String(done), "aria-label": `${h.name}. ${plural(n, "day")} in a row`, className: `hf ${done ? "on" : ""} ${was ? "new" : ""}`, style: `--k:${i}`, onclick: () => {
      done ? delete h.days[key] : h.days[key] = 1; fillTiles.last = h.name; commit(); fillTiles.last = null; const b = document.querySelectorAll("[data-tile=fills] .hf")[i]; b?.focus({preventScroll: true});
      if (!done && b) sparks(b, fire() || accent(), on.every(x => x.days[key]) ? 48 : 26); }},
      el("i", {className: "pour"}), el("span", {textContent: h.name}), roll(el("b", {className: "run", "aria-hidden": "true"}), "tile" + h.name, n), el("small", {}, ...n ? [el("span", {className: "nn", textContent: n + " "}), `${n === 1 ? "day" : "days"} in a row`] : ["Tap when it\u2019s done"]), climb(h, all), el("span", {className: "dash", "aria-hidden": "true"}, ...[6, 5, 4, 3, 2, 1, 0].map(a => el("i", {className: h.days[iso(shift(t, -a))] ? "on" : ""})))); }) : [el("p", {textContent: plan.habits.length ? "A rest day. Nothing due." : "Pick a habit or two in Settings."})];
}
