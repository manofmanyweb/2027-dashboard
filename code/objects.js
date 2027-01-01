// ---- Things you can handle: a glass that pours, a night you set by its two ends, and a lap that fills with towers ----
const G = (id, stops, more = {}) => SVG(more.r ? "radialGradient" : "linearGradient", {id, x1: 0, y1: 0, x2: 0, y2: 1, ...more}, ...stops.map(([offset, c, a = 1]) => SVG("stop", {offset, "stop-color": c, "stop-opacity": a})));
const WET = {top: 30, low: 178}, dip = n => WET.low - Math.min(1, n / plan.water) * (WET.low - 42);
/** One glass, kept in place, so the water moves rather than jumps. */
function drawWater() {
  const key = iso(cursor()), n = peek(key).water, box = $("#water .low"), y = n ? dip(n) : 196;
  if (!$("svg", box)) {
    const oval = (cx, cy, rx, ry, more) => SVG("ellipse", {cx, cy, rx, ry, ...more}), wall = "M20 16L35 184Q36 196 80 197Q124 196 125 184L140 16";
    const svg = SVG("svg", {viewBox: "0 -34 160 250", class: "glass", role: "button", tabindex: 0, "aria-label": "Pour a glass"},
      SVG("defs", {}, SVG("clipPath", {id: "glass"}, SVG("path", {d: "M24 14L38.500 178Q40 187 80 188Q120 187 121.500 178L136 14Z"})), G("wet", [[0, "var(--wet1)", .82], [.55, "var(--wet2)", .8], [1, "var(--wet3)", .95]]), G("skin", [[0, "var(--wet1)"], [1, "var(--wet2)"]]), G("pane", [[0, "var(--shine)", .5], [.09, "var(--shine)", .1], [.2, "var(--shine)", .02], [.8, "var(--shine)", .02], [.93, "var(--shine)", .14], [1, "var(--shine)", .42]], {x2: 1, y2: 0}),
        G("base", [[0, "var(--shine)", .1], [1, "var(--shine)", .5]]), G("glint", [[0, "#fff", .75], [.7, "#fff", .22], [1, "#fff", 0]]), G("spill", [[0, "var(--wet2)", .5], [1, "var(--wet2)", 0]], {r: "50%", x1: null}), G("stream", [[0, "var(--wet1)", 0], [.12, "var(--wet1)", .85], [1, "var(--wet1)", .95]])),
      oval(80, 202, 72, 11, {fill: "#000", opacity: .34, class: "under"}), oval(80, 204, 66, 9, {fill: "url(#spill)"}), oval(80, 16, 60, 8.5, {fill: "var(--shine)", "fill-opacity": .05, stroke: "var(--shine)", "stroke-opacity": .45, "stroke-width": 1}),
      SVG("g", {"clip-path": "url(#glass)"}, SVG("g", {class: "level"}, SVG("rect", {x: 0, y: 0, width: 160, height: 200, fill: "url(#wet)"}), ...[[52, 3, 0], [74, 4.5, 1.6], [98, 2.5, 3.1], [110, 3.5, 2.3], [64, 2, 4]].map(([cx, r, d]) => SVG("circle", {cx, cy: 150, r, class: "bubble", style: `animation-delay:${d}s`})), SVG("g", {class: "top"}, oval(80, 0, 58, 8, {fill: "url(#skin)", stroke: "#fff", "stroke-opacity": .7, "stroke-width": 1.2}), oval(80, 0, 20, 2.8, {class: "ring", fill: "none", stroke: "#fff", "stroke-opacity": .6}), oval(80, 0, 20, 2.8, {class: "ring two", fill: "none", stroke: "#fff", "stroke-opacity": .4})))),
      SVG("g", {class: "jet"}, SVG("path", {d: "M75.500 -34C77 20 76 60 76.500 220H83.500C84 60 83.500 20 85 -34Z", fill: "url(#stream)"}), SVG("path", {d: "M78 -10L78.600 220", stroke: "#fff", "stroke-opacity": .8, "stroke-width": 1.2})),
      SVG("path", {d: wall + "Z", fill: "url(#pane)"}), SVG("path", {d: "M34.600 180Q40 189 80 190Q120 189 125.400 180L125 184Q124 197 80 198Q36 197 35 184Z", fill: "url(#base)"}), SVG("path", {d: wall, fill: "none", stroke: "var(--shine)", "stroke-opacity": .62, "stroke-width": 1.4}),
      SVG("path", {d: "M31 30L42 158Q43 164 48 164L38.500 30Z", fill: "url(#glint)"}), SVG("path", {d: "M127 34L118 140", stroke: "url(#glint)", "stroke-width": 2.4, "stroke-linecap": "round"}), SVG("path", {d: "M20 16A60 8.500 0 00140 16", fill: "none", stroke: "#fff", "stroke-opacity": .85, "stroke-width": 1.8}));
    const change = k => () => { const x = dayFor(iso(cursor())); x.water = Math.max(0, Math.min(20, x.water + k)); if (k > 0) pour(x.water); commit(); if (k > 0 && x.water === plan.water) sparks($("#water .glass"), accent(), 18); };
    box.replaceChildren(svg, el("div", {className: "stepper"}, act("\u2212", change(-1), "One glass less"), act("+", change(1), "One more glass")));
    svg.onclick = change(1); svg.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); change(1)(); } };
    $(".level", box).style.transform = "translateY(196px)"; void box.offsetWidth;
  }
  roll($("#water b"), "water", n); $("#water .figure small").textContent = `of ${plan.water} glasses`; $("#water .dots").replaceChildren(...Array.from({length: plan.water}, (_, i) => el("i", {className: i < n ? "on" : ""})));
  $(".level", box).style.transform = `translateY(${y}px)`; $(".top", box).style.transform = `scaleX(${(1.02 - .2 * (y - 14) / 174).toFixed(3)})`;
}
/** The stream falls to where the water is, then lets go from the top. */
function pour(n) {
  if (still.matches) return; const jet = $("#water .jet"), end = dip(n) + 34, o = k => `inset(${k[0]}px -20px ${250 - k[1]}px -20px)`; jet.getAnimations().forEach(a => a.cancel());
  jet.animate([{opacity: 1, clipPath: o([0, 0])}, {opacity: 1, clipPath: o([0, end]), offset: .2, easing: "linear"}, {opacity: 1, clipPath: o([0, end]), offset: .68, easing: "ease-in"}, {opacity: 1, clipPath: o([end, end])}], {duration: 900});
  for (const [i, r] of [...document.querySelectorAll("#water .ring")].entries()) r.animate([{transform: "scale(.2)", opacity: 0}, {opacity: 1, offset: .2}, {transform: "scale(2.7)", opacity: 0}], {duration: 900, delay: 180 + i * 260, iterations: 2, easing: "ease-out"});
}
const BED = 1380, DAYM = 1440, bedOf = d => d.bed || BED, wakeOf = d => (bedOf(d) + d.sleep * 60) % DAYM, hm = h => `${Math.floor(h)}h${h % 1 ? ` ${Math.round(h % 1 * 60)}m` : ""}`;
const spot = (m, r) => { const a = m / DAYM * 6.28319; return [110 + r * Math.sin(a), 110 - r * Math.cos(a)]; };
/** Last night on a 24-hour face, midnight at the top. Drag the moon or the sun. */
function drawSleep() {
  const d = cursor(), key = iso(d), day = peek(key), h = day.sleep, nights = [6, 5, 4, 3, 2, 1, 0].map(n => peek(iso(shift(d, -n))).sleep), got = nights.filter(Boolean), bed = bedOf(day), wake = wakeOf(day), low = $("#sleep .low");
  const step = (k, sign, label) => act(sign, () => { const x = dayFor(key); x.sleep = h ? Math.max(0, Math.min(16, h + k)) : k > 0 ? 7 : 0; commit(); focusOn(`#sleep .stepper button:nth-child(${k < 0 ? 1 : 2})`); }, label);
  if (!$(".night", low)) low.replaceChildren(el("div", {className: "night"}, SVG("svg", {viewBox: "0 0 220 220", "aria-hidden": "true"}), $("#sleep .figure")), el("div", {className: "side"}));
  roll($("#sleep b"), "sleep", h, v => v || "0"); $("#sleep .figure small").textContent = "hours";
  const a = spot(bed, 92), z = spot(wake, 92), lit = i => h && ((i * 15 - bed + DAYM) % DAYM) <= h * 60, grip = (p, name, d) => SVG("g", {class: `grip ${name}`, transform: `translate(${p[0]} ${p[1]})`}, SVG("circle", {r: 24, fill: "transparent"}), SVG("circle", {r: 15, class: "cap"}), SVG("path", {d, class: "sign"}));
  $(".night svg", low).replaceChildren(SVG("defs", {}, burn("nightline", ...a, ...z)), SVG("circle", {cx: 110, cy: 110, r: 92, class: "rail"}), ...h ? [SVG("path", {d: `M${a}A92 92 0 ${h > 12 ? 1 : 0} 1 ${z}`, class: "arc"})] : [],
    ...Array.from({length: 96}, (_, i) => { const [p, q] = [spot(i * 15, 70), spot(i * 15, i % 24 ? 65 : 61)]; return SVG("line", {x1: p[0], y1: p[1], x2: q[0], y2: q[1], class: lit(i) ? "on" : ""}); }),
    grip(a, "moon", "M5.500 2.500A6.500 6.500 0 11-1.500-6 5.200 5.200 0 005.500 2.500Z"), grip(z, "sun", "M-3.500 0a3.500 3.500 0 107 0a3.500 3.500 0 10-7 0M0-7.500v1.500M0 6v1.500M-7.500 0h1.500M6 0h1.500M-5.300-5.300l1 1M4.300 4.300l1 1M-5.300 5.300l1-1M4.300-4.300l1-1"));
  const row = (name, v) => el("p", {}, el("b", {textContent: v}), el("small", {textContent: name}));
  $(".side", low).replaceChildren(row("Asleep", h ? clock(bed) : "Not set"), row("Awake", h ? clock(Math.round(wake)) : "Drag the sun"), el("div", {className: "bars", style: `--goal:${plan.rest * 8}`, role: "img", "aria-label": `Last seven nights: ${nights.map(n => n || "none").join(", ")}`}, ...nights.map((n, i) => glide(el("i", {className: i === 6 ? "on" : ""}), "night" + i, Math.min(100, n * 8), v => ({height: `${v}%`})))),
    el("small", {className: "avg", textContent: got.length > 1 ? `${+(got.reduce((a, b) => a + b) / got.length).toFixed(1)} a night this week` : "Your week fills in here"}), el("div", {className: "stepper"}, step(-.5, "\u2212", "Half an hour less"), step(.5, "+", "Half an hour more")));
}
const LAP = {x: 120, y: 84, a: 104, b: 48, n: 44}, onLap = (u, r = 1) => { const t = u * 6.28319; return [LAP.x + LAP.a * r * Math.sin(t), LAP.y - LAP.b * r * Math.cos(t)]; };
/** Today's minutes as a lap. A tower goes up for each stretch. Drag round it, or tap to add. */
function drawMove() {
  const n = peek(iso(cursor())).move, low = $("#move-w .low"), part = Math.min(1, n / plan.move), from = was("lap", part), dial = $(".dial", low), hot = fire(); roll($("#move-w b"), "move", n); $("#move-w .figure small").textContent = `of ${plan.move} min`;
  const paint = v => {
    const posts = Array.from({length: LAP.n}, (_, i) => { const u = i / LAP.n, [x, y] = onLap(u), on = i < v * LAP.n - .01, k = i / LAP.n, tone = on ? hot ? blend(.25 + .75 * k) : accent() : null, z = on ? 12 + 16 * Math.min(1, v * LAP.n - i) : 0; return {x, y, on, z, tone}; }).sort((a, b) => a.y - b.y);
    const [kx, ky] = onLap(v), knob = SVG("g", {class: "lead"}, SVG("circle", {cx: kx, cy: ky, r: 11, class: "halo"}), SVG("circle", {cx: kx, cy: ky, r: 5, class: "knob"}));
    const svg = SVG("svg", {viewBox: "0 0 240 150", "aria-hidden": "true"}, ...[1.09, .91, .82].map(r => SVG("ellipse", {cx: LAP.x, cy: LAP.y, rx: LAP.a * r, ry: LAP.b * r, class: "lane"})),
      ...posts.map(p => p.on ? SVG("g", {}, SVG("path", {d: `M${p.x - 3.4} ${p.y}v${-p.z}l3.400-1.700l3.400 1.700v${p.z}l-3.400 1.700z`, fill: p.tone, class: "post"}), SVG("path", {d: `M${p.x} ${p.y + 1.7}v${-p.z}l3.400-1.700v${p.z}z`, fill: "#000", opacity: .26}), SVG("path", {d: `M${p.x - 3.4} ${p.y - p.z}l3.400-1.700l3.400 1.700l-3.400 1.700z`, fill: "#fff", opacity: .45})) : SVG("path", {d: `M${p.x - 3.4} ${p.y}l3.400-1.700l3.400 1.700l-3.400 1.700z`, class: "pad"})), knob);
    $("svg", dial).replaceWith(svg);
  };
  const turn = drawMove.turn = (drawMove.turn || 0) + 1, t0 = performance.now(); if (from === part || still.matches) paint(part); else { paint(from); const go = t => { if (drawMove.turn !== turn) return; const k = Math.min(1, Math.max(0, (t - t0) / 800)); paint(from + (part - from) * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  $(".rest", low).replaceChildren(adders("move-w", "move", plan.move, [10, 5], "minutes"));
}
/** Dragging the moon, the sun or the lap. */
function dials() {
  const hold = (box, hit, move, start) => box.addEventListener("pointerdown", e => {
    if (e.button || !hit(e)) return; e.preventDefault(); const r = $(hit(e), box).getBoundingClientRect(), at = m => [(m.clientX - r.left) / r.width, (m.clientY - r.top) / r.height], held = start?.(e, ...at(e)), go = m => move(...at(m), held), end = () => { removeEventListener("pointermove", go); removeEventListener("pointerup", end); removeEventListener("pointercancel", end); document.body.classList.remove("held"); commit(); };
    document.body.classList.add("held"); addEventListener("pointermove", go); addEventListener("pointerup", end); addEventListener("pointercancel", end); go(e);
  });
  const turnOf = (x, y) => ((Math.atan2(x, -y) / 6.28319) + 1) % 1;
  hold($("#sleep .low"), e => (e.target.closest(".grip") || e.pointerType === "mouse" && e.target.closest(".night svg")) && ".night", (x, y, end) => {
    const d = dayFor(iso(cursor())), m = Math.round(turnOf(x - .5, y - .5) * 96) % 96 * 15, bed = bedOf(d), wake = d.sleep ? wakeOf(d) : 360, to = end === "moon" ? [m, wake] : [bed, m], len = (to[1] - to[0] + DAYM) % DAYM / 60; if (len < .25 || len > 16) return; d.bed = to[0] || DAYM; d.sleep = len; drawSleep(); },
    (e, x, y) => { const g = e.target.closest(".grip"); if (g) return g.classList.contains("moon") ? "moon" : "sun"; const d = peek(iso(cursor())), m = turnOf(x - .5, y - .5) * DAYM, far = a => Math.min((m - a + DAYM) % DAYM, (a - m + DAYM) % DAYM); return d.sleep && far(bedOf(d)) < far(wakeOf(d)) ? "moon" : "sun"; });
  hold($("#move-w .low"), e => e.target.closest(".dial") && ".dial", (x, y) => { const px = (x * 240 - LAP.x) / LAP.a, py = (y * 150 - LAP.y) / LAP.b; if (Math.hypot(px, py) < .3) return; const d = dayFor(iso(cursor())), old = Math.min(1, d.move / plan.move); let v = turnOf(px, py); if (old > .75 && v < .25) v = 1; else if (old < .25 && v > .75) v = 0; d.move = Math.round(v * plan.move); drawMove(); });
}
/** What each line will turn into, shown while you type it. */
function guess(text) {
  const nice = s => s[0].toUpperCase() + s.slice(1), out = [];
  for (const line of text.split(/\n|;/).map(t => t.trim()).filter(Boolean).slice(0, 6)) for (const t of line.split(/\s*,\s*(?:and\s+|then\s+)?/).filter(Boolean)) {
    const did = heard(t), job = !did && taskLike(t) && taskOf(t), paid = !did && !job && spend(t), got = !did && !job && !paid && parse(t)?.[0];
    out.push(did ? ["tick", nice(did.say)] : job ? ["task", job.t + (job.by ? `, ${nearDay(job.by)}` : "")] : paid ? ["money", `${dollars(paid.n)} spent`] : got ? ["week", `${got.title}, ${got.weekly ? "every " : ""}${dateOf(got.date).toLocaleDateString("en-AU", {weekday: "short"})}${got.all ? "" : " " + clock(got.start)}`] : ["list", t]);
  }
  return out.slice(0, 6);
}
const TYPED = {tick: "M6 12.5l4 4 8-9", task: "M6 5h12v14H6zM9 10h6M9 14h4", money: "M12 4v16M16 8c-1-1.500-7-2-7 1s7 2 7 5-6 3-8 1", week: "M5 7h14v12H5zM5 11h14M9 4v4M15 4v4", list: "M8 12h.1M12 7a5 5 0 110 10 5 5 0 010-10"};
function drawGuess() {
  const box = $("#dump .guess"), list = guess($("#dump textarea").value), old = new Set([...box.children].map(x => x.textContent));
  box.replaceChildren(...list.map(([k, t]) => el("span", {className: `chip ${old.has(t) ? "" : "new"}`}, SVG("svg", {viewBox: "0 0 24 24", "aria-hidden": "true"}, SVG("path", {d: TYPED[k]})), t))); $("#dump .try").hidden = list.length > 0;
}
/** Sorted: each chip flies off to the card it now lives on. */
function send(chips) {
  if (still.matches) return; const goes = {task: "#plan", week: "#plan", money: "#money", list: "#dump ol", tick: "#hero"};
  for (const [i, c] of chips.entries()) { const r = c.getBoundingClientRect(), k = guess.last?.[i]?.[0], to = $(goes[k] || "#hero")?.getBoundingClientRect(); if (!r.width || !to?.width) continue; const f = c.cloneNode(true); f.className = "chip fly"; f.style.cssText = `left:${r.left}px;top:${r.top}px`; document.body.append(f);
    f.animate([{transform: "none", opacity: 1}, {transform: `translate(${(to.left + 40 - r.left) * .5}px,${(Math.min(innerHeight - 60, to.top + 30) - r.top) * .5 - 60}px) scale(1.06)`, opacity: 1, offset: .5}, {transform: `translate(${to.left + 40 - r.left}px,${Math.min(innerHeight - 60, to.top + 30) - r.top}px) scale(.5)`, opacity: 0}], {duration: 720, delay: i * 70, easing: "cubic-bezier(.4,0,.2,1)", fill: "both"}).onfinish = () => f.remove(); }
}
