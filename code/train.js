// ---- Training: what you're training for, and how much you've done each week ----
/** Minutes and kilometres for a week, up to today. */
function weekLoad(mon) { const now = iso(today()); let min = 0, km = 0, n = 0; for (let i = 0; i < 7; i++) { const k = iso(shift(mon, i)), d = plan.days[k]; if (!d || k > now) continue; min += d.move; km += d.km || 0; if (d.move || d.km) n++; } return {min, km: Math.round(km * 10) / 10, n}; }
const loads = n => Array.from({length: n}, (_, i) => weekLoad(shift(monday(today()), (i - n + 1) * 7)));
const byKm = all => all.some(x => x.km), amount = (x, km) => km ? `${x.km} km` : x.min < 60 ? `${x.min} min` : `${Math.floor(x.min / 60)}h${x.min % 60 ? ` ${x.min % 60}m` : ""}`;
const toRace = () => plan.race.date ? days(today(), dateOf(plan.race.date)) : null;
function raceLine(n = toRace()) { return n === 0 ? "It\u2019s today. Good luck." : n < 0 ? `Done, ${plural(-n, "day")} ago` : `${n === 1 ? "day" : "days"} to go${n > 13 ? `, ${plural(Math.floor(n / 7), "week")}` : ""}`; }
function drawTrain() {
  const box = $("#train>div"), n = toRace(), all = loads(8), km = byKm(all), v = x => km ? x.km : x.min, most = Math.max(1, ...all.map(v)), now = all[7], was = all[6];
  const race = n === null ? [act("What are you training for?", editRace)] : [el("button", {type: "button", className: "race", "aria-label": `${plan.race.name}. ${n > 0 ? plural(n, "day") + " to go" : raceLine(n)}. Change`, onclick: editRace}, roll(el("b"), "race", Math.max(0, n)), el("span", {}, el("span", {textContent: plan.race.name}), el("small", {textContent: raceLine(n)})))];
  box.replaceChildren(...race, el("div", {className: "weeks", role: "img", "aria-label": `Last eight weeks: ${all.map(x => amount(x, km)).join(", ")}`}, ...all.map((x, i) => glide(el("i", {className: i === 7 ? "on" : ""}), "load" + i, Math.max(3, v(x) / most * 100), h => ({height: `${h}%`})))),
    el("p", {className: "load"}, el("span", {textContent: `This week ${amount(now, km)}`}), el("small", {textContent: now.n || was.n ? `${plural(now.n, "active day")}. Last week ${amount(was, km)}` : "Log movement and it builds here"})));
}
function editRace() {
  const r = plan.race, name = el("input", {type: "text", maxLength: 40, value: r.name, placeholder: "Half marathon"}), date = el("input", {type: "date", value: r.date, min: iso(today())});
  sheet("What are you training for?", [["What", name], ["When", date]], () => { if (!str(name.value, 40) || !DAY.test(date.value)) return false; plan.race = {name: str(name.value, 40), date: date.value}; }, r.date && (() => { plan.race = {name: "", date: ""}; }));
}
