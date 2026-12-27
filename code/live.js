// ---- Always moving ----
// One clock drives everything drawn by hand. It rests when the tab is hidden, the thing is off screen, or motion is switched off.
const movers = []; let ticking = false, prior = 0, lag = 16, late = 0, pace = 1;
const watch = new IntersectionObserver(list => { for (const e of list) for (const r of movers) if (r.box === e.target) r.seen = e.isIntersecting; wake(); });
function live(box, fn, gap = 0) { movers.push({box, fn, gap, at: 0, seen: false}); watch.observe(box); }
function wake() { if (!ticking && !document.hidden && !still.matches && movers.some(r => r.seen)) { ticking = true; requestAnimationFrame(tock); } }
/** On a machine that can't keep up, everything drawn by hand runs at half rate and the soft shadows go. */
function tock(t) {
  ticking = false; const dt = t - prior; prior = t; if (dt < 250 && pace === 1) { lag += (dt - lag) * .05; late = lag > 27 ? late + 1 : 0; if (late > 70) { pace = 2; document.documentElement.classList.add("lite"); } }
  for (const r of movers) if (r.seen && r.box.isConnected && t - r.at >= r.gap * pace - 2) { r.at = t; r.fn(t / 1000); } wake();
}
document.addEventListener("visibilitychange", wake);

// ---- Headlines: letters open out as they arrive, light passes through them, and they warm under the pointer ----
const mouse = {x: -1e4, y: -1e4, at: -1e4}, heads = []; addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mouse.x = e.clientX; mouse.y = e.clientY; mouse.at = performance.now(); } }, {passive: true});
/** `lines` is [words, size] for each line, where 1 is the biggest. Without it the words wrap to fit. Everything then scales down together until the widest line fits. */
function headline(node, text, lines) {
  const said = JSON.stringify([text, lines]); if (node.said === said) return; node.said = said; node.lines = lines; node.words = text; node.born = performance.now() / 1000;
  if (!node.set) {
    heads.push(node); node.set = () => setLines(node); let had = 0; new ResizeObserver(() => { const w = node.clientWidth; if (w && w !== had) { had = w; if (Math.abs(w - (node.room || 0)) > 1) node.set(); } }).observe(node);
    document.fonts?.ready.then(node.set); live(node, t => { const busy = performance.now() - mouse.at < 900 || t - node.born < 2; if (busy || (node.skip = !node.skip)) wave(node, t); }, 16);
  }
  node.set();
}
function setLines(node) {
  const room = node.clientWidth; if (!room) return; node.room = room; const max = parseFloat(getComputedStyle(node).fontSize), box = node.getBoundingClientRect(), zoom = box.width / room || 1;
  const build = rows => { node.letters = []; node.replaceChildren(el("span", {className: "sr", textContent: node.words}), ...rows.map(([r, size], i) => { const b = el("b", {}, ...[...r].map((c, k) => { const s = el("i", {textContent: c === " " ? "\u00a0" : c}); node.letters.push({el: s, row: i, at: k}); return s; })), row = el("span", {className: "say", style: `--l:${i};font-size:${size * max}px`}, b); row.setAttribute("aria-hidden", "true"); return row; })); };
  const wide = () => [...node.querySelectorAll("b")].map(b => b.offsetWidth); let rows = node.lines;
  if (!rows) { const words = node.words.split(" "); build(words.map(w => [w, 1])); const w = wide(); let at = 0; rows = []; words.forEach((t, i) => { if (i && at + max * .4 + w[i] < room) { rows.at(-1)[0] += " " + t; at += max * .4 + w[i]; } else { rows.push([t, 1]); at = w[i]; } }); }
  build(rows); let k = 1; for (let go = 0; go < 3; go++) { const most = Math.max(...wide()); if (most <= room) break; k *= room * .985 / most; [...node.querySelectorAll(".say")].forEach((s, i) => { s.style.fontSize = `${rows[i][1] * max * k}px`; }); }
  const now = node.getBoundingClientRect(); for (const l of node.letters) { const r = l.el.getBoundingClientRect(); l.x = (r.left + r.width / 2 - now.left) / zoom; l.y = (r.top + r.height / 2 - now.top) / zoom; l.size = r.height / zoom; }
}
/** The lettering changed: load it, then fit every headline again. */
let laid = ""; function relay() { if (laid === plan.type) return; const first = !laid; laid = plan.type; for (const n of heads) n.set(); if (!first) document.fonts.load(`40px ${plan.type}`).then(() => { for (const n of heads) { n.born = performance.now() / 1000; n.set(); } }); }
function wave(node, t) {
  if (!node.letters) return; const box = node.getBoundingClientRect(), zoom = box.width / node.room || 1, mx = (mouse.x - box.left) / zoom, my = (mouse.y - box.top) / zoom, age = t - node.born, dots = plan.type === "dots";
  for (const l of node.letters) {
    const light = Math.max(0, Math.sin(t * .9 - l.x / 95 - l.row * .5)), near = Math.exp(-((l.x - mx) ** 2 + (l.y - my) ** 2) / (l.size * l.size) * 1.3), k = Math.min(1, Math.max(0, (age - l.row * .1) / 1.1)), open = (1 - k) ** 4, s = l.el.style;
    s.opacity = ((.7 + .3 * Math.max(light, near)) * (1 - open)).toFixed(2); s.transform = open > .001 || near > .01 ? `translate(${(l.at * open * -.2).toFixed(3)}em,${(near * -.05).toFixed(3)}em)` : "";
    const warm = Math.round(near * 20) * 5; if (l.warm !== warm) { l.warm = warm; s.color = warm ? `color-mix(in srgb,var(--mark) ${warm}%,var(--ink))` : ""; }
    if (dots) { const g = Math.round((620 + 280 * Math.max(light, near)) / 20) * 20; if (l.g !== g) { l.g = g; s.fontVariationSettings = `"wght" ${g}`; } }
  }
}

// ---- The fire scale, and the line that swells ----
/** A colour from the fire scale, 0 for the coolest and 1 for the hottest. */
function blend(v) { const f = fire(), k = Math.max(0, Math.min(1, v)) * 2, i = Math.min(1, Math.floor(k)), h = j => [1, 3, 5].map(n => parseInt(f[j].slice(n, n + 2), 16)), a = h(i), b = h(i + 1); return "#" + a.map((x, n) => Math.round(x + (b[n] - x) * (k - i)).toString(16).padStart(2, "0")).join(""); }
/** Draws a bar as a living line: thin where it starts, swelling towards where you are up to. */
function swell(box) {
  if (!box.paint) {
    const c = el("canvas", {}), x = c.getContext("2d"), bar = $("i", box); c.setAttribute("aria-hidden", "true"); box.prepend(c); box.classList.add("swell");
    box.paint = (t = 1) => {
      const W = c.clientWidth, H = c.clientHeight, r = Math.min(2, devicePixelRatio), to = bar.offsetWidth; if (!W) return; if (c.width !== Math.round(W * r)) { c.width = Math.round(W * r); c.height = Math.round(H * r); } x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, W, H); if (to < 2) return;
      const f = fire() || [accent() + "2E", accent(), accent()], g = x.createLinearGradient(0, 0, to, 0); f.forEach((n, i) => g.addColorStop([0, .6, 1][i], n)); const mid = H / 2, high = p => { const a = p * to / 40, lift = .5 + .5 * Math.sin(a * 1.7 - t * 1.6) * Math.sin(a * .6 + t * .7); return 1.5 + 17 * lift * Math.sin(Math.PI * Math.min(1, p * 1.02)) ** .8 * (.35 + .65 * p); };
      const trace = (up, down) => { x.beginPath(); x.moveTo(0, mid); for (let i = 0; i <= 60; i++) x.lineTo(i / 60 * to, mid - high(i / 60) * up); for (let i = 60; i >= 0; i--) x.lineTo(i / 60 * to, mid + high(i / 60) * down); x.closePath(); x.fill(); };
      x.fillStyle = g; x.shadowColor = f[1]; x.shadowBlur = 16 * r; x.globalAlpha = .5; trace(1.25, .5); x.shadowBlur = 0; x.globalAlpha = 1; trace(.8, .3);
    }; live(box, box.paint, 40);
  }
  box.paint(performance.now() / 1000);
}

// ---- Slow light behind the glass. It leans towards the pointer and brightens as the day fills. ----
const LIGHT = `precision mediump float;uniform vec2 R,M;uniform float T,L,D;uniform vec3 G,A,C;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
float f(vec2 p){return n(p)*.7+n(p*2.1+7.)*.3;}
void main(){vec2 u=gl_FragCoord.xy/R,p=(u-.5)*vec2(R.x/R.y,1.)*1.7;p+=M*.18;float t=T*.07;vec2 q=vec2(f(p+t),f(p+vec2(5.2,1.3)-t*.8)),r=vec2(f(p+1.8*q+vec2(1.7,9.2)+t*1.4),f(p+1.8*q+vec2(8.3,2.8)-t));
float v=f(p+1.7*r),s=smoothstep(.3,.85,v),k=pow(max(0.,1.-abs(v-.56)*4.5),2.)*.35;vec2 m=u-.5-M*.5;float near=exp(-dot(m,m)*7.)*.16;
float a=(s*.62+k*.42*s+near)*(.62+.5*L);vec3 c=mix(A,C,.35+.4*r.x);c=mix(G,c,clamp(a*(D>.5?.62:.85),0.,1.));gl_FragColor=vec4(c+(h(gl_FragCoord.xy+T)-.5)/200.,1.);}`;
let dayLight = 0;
function backlight() {
  const box = $("#air"), c = el("canvas", {}), gl = c.getContext("webgl", {alpha: false, antialias: false, powerPreference: "low-power"}); if (!gl) return;
  const make = (k, src) => { const s = gl.createShader(k); gl.shaderSource(s, src); gl.compileShader(s); return s; }, prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}")); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, LIGHT)); gl.bindAttribLocation(prog, 0, "p"); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries([..."RMTLDGAC"].map(k => [k, gl.getUniformLocation(prog, k)])), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), m = [0, 0]; let glow = 0, told = "";
  box.append(c); box.classList.add("lit"); c.addEventListener("webglcontextlost", () => box.classList.remove("lit"));
  const draw = t => {
    const w = Math.max(2, Math.round(innerWidth / 7)), h = Math.max(2, Math.round(innerHeight / 7)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
    const s = document.documentElement.style; m[0] += ((+s.getPropertyValue("--px") || 0) - m[0]) * .06; m[1] += (-(+s.getPropertyValue("--py") || 0) - m[1]) * .06; glow += (dayLight - glow) * .04;
    const look = LOOKS[plan.look], key = plan.look + accent(); if (told !== key) { told = key; const lamp = {navy: "#6480AE", black: "#838383", smoke: "#ADADAD", white: "#FFFFFF"}[plan.look]; gl.uniform3fv(u.G, rgb(plan.look === "white" ? "#D7D7D7" : look[1])); gl.uniform3fv(u.A, rgb(lamp)); gl.uniform3fv(u.C, rgb(plan.accent === "ink" || plan.look === "navy" && fire() ? lamp : accent())); gl.uniform1f(u.D, plan.look === "white" ? 0 : 1); }
    gl.uniform2f(u.R, w, h); gl.uniform2f(u.M, m[0], m[1]); gl.uniform1f(u.T, t % 5000 + 40); gl.uniform1f(u.L, glow); gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  draw(0); live(box, draw, 33);
}

// ---- Cloud behind the date. Drawn once in full, cold and alight; after that it only drifts, and the fire fades in as the day fills. ----
const CLOUD = `precision highp float;uniform vec2 R;uniform float T,L,D;uniform vec3 C,N;
vec2 h(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float w(vec2 p){vec2 i=floor(p),f=fract(p);float m=1.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),r=g+.5+.38*sin(6.283*h(i+g)+T*.12)-f;m=min(m,dot(r,r));}return 1.-m;}
float b(vec2 p){return w(p)*.56+w(p*2.3+3.7)*.25+w(p*5.1+9.1)*.12+w(p*11.+1.3)*.055+w(p*23.+4.)*.025;}
float g(vec2 u){return max(1.05-1.5*length((u-vec2(1.02,.40))*vec2(1.1,1.25)),.92-1.75*length((u-vec2(.42,-.10))*vec2(.8,1.3)))-1.13;}
void main(){vec2 u=gl_FragCoord.xy/R,q=u*vec2(R.x/R.y,1.),p=q*3.1+1.2;
float e=g(u);if(e<-.96){gl_FragColor=vec4(0.);return;}float a=b(p)*.95+e,s=smoothstep(0.,.10,a),o=b(p+vec2(-.09,.13))*.95+e,l=clamp((a-o)*3.2+.30,0.,1.),deep=smoothstep(.1,.75,a);
vec3 c=N*mix(vec3(.05),vec3(.80),l*sqrt(l))*(1.-.45*deep);float rim=(1.-smoothstep(.02,.2,a))*(.35+l);c+=C*rim*(.10+.75*L)+C*.16*L*(1.-l)*deep;
if(D<.5)c=mix(vec3(.70),vec3(1.),l)+(C-1.)*rim*L*.35;float k=s*(D>.5?.82:.42);gl_FragColor=vec4(min(c,1.)*k,k);}`;
let sky2 = () => {};
function clouds() {
  const box = $("#hero"), pair = [0, 1].map(i => el("canvas", {className: i ? "alight" : ""})), wrap = el("div", {className: "cloud"}, el("div", {}, ...pair)); wrap.setAttribute("aria-hidden", "true"); let told = "";
  sky2 = () => {
    const w = Math.round(box.clientWidth * 1.12), h = Math.round(box.clientHeight * 1.12), key = [w, h, plan.look, plan.accent].join(); if (w < 40 || key === told) return; told = key;
    const src = el("canvas", {width: w, height: h}), gl = src.getContext("webgl", {alpha: true, antialias: false}); if (!gl) return;
    const prog = gl.createProgram(), add = (k, code) => { const s = gl.createShader(k); gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(prog, s); }; add(gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"); add(gl.FRAGMENT_SHADER, CLOUD); gl.bindAttribLocation(prog, 0, "p"); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const u = k => gl.getUniformLocation(prog, k), c = fire() ? fire()[1] : accent(); gl.uniform2f(u("R"), w, h); gl.uniform1f(u("T"), 60); gl.uniform3fv(u("N"), plan.look === "navy" ? [.6, .77, 1.12] : [1, 1, 1]); gl.uniform1f(u("D"), plan.look === "white" ? 0 : 1); gl.uniform3fv(u("C"), [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
    pair.forEach((o, i) => { gl.uniform1f(u("L"), i); gl.drawArrays(gl.TRIANGLES, 0, 3); o.width = w; o.height = h; o.getContext("2d").drawImage(src, 0, 0); }); gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
  box.prepend(wrap); let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(sky2, 120); }).observe(box); sky2();
}

/** A bead of light that follows the sleep line. It moves in the box's own units, so it costs nothing to run. */
function comet(box, list) {
  const q = list.map((v, i) => [(i + .5) / list.length * 100, 100 - v]).filter((_, i) => list[i]); if (q.length < 3 || still.matches) return; const steps = [];
  for (let i = 1; i < q.length; i++) for (let s = 0; s < 8; s++) { const k = s / 8, [a, b] = q[i - 1], [c, d] = q[i]; steps.push([a + (c - a) * (1.5 * k * (1 - k) + k ** 3 + 0 * k), b + (d - b) * (3 * k * k - 2 * k ** 3)]); } steps.push(q.at(-1));
  const dot = el("em", {className: "comet"}), run = steps.length; box.append(dot); const a = dot.animate([...steps.map(([x, y], i) => ({transform: `translate(${x}cqw,${y}cqh)`, opacity: Math.min(1, i / 6), offset: i / run * .62})), {transform: `translate(${q.at(-1)[0]}cqw,${q.at(-1)[1]}cqh)`, opacity: 0, offset: .7}, {transform: `translate(${q.at(-1)[0]}cqw,${q.at(-1)[1]}cqh)`, opacity: 0, offset: 1}], {duration: 5200, iterations: Infinity}); a.currentTime = performance.now() % 5200;
}
