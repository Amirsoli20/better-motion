/* desk.js — the "desk world" engine for desk-style videos (Better Motion).
 *
 * One continuous desk. Each shot is a cell (frame-sized) laid out on a snake grid far apart, so a neighbour's pad
 * is never on screen. The camera (one GSAP-animated object) whips, zoom-cuts and torn-wipes between cells; objects
 * between cells fly by during moves. Everything is a pure function of the GSAP timeline, so the virtual-clock renderer
 * captures it frame-accurately.
 *
 *   Desk.init({ shots: 8, w: 1080, h: 1920, pad: "green" | "blue" | "orange" | {field,band,minor,major,tick,scratch}, sfx: {...} })
 *   const { tl, pad, darkPad, txt, paper, tag, tape, ticket, bubble, stamp, prop, sel,
 *           drop, slap, rise, stampIn, out, wordBuild, typeOn, burst, ripple,
 *           camSet, camTo, whip, zoomCut, tornWipe, drift, shake, cue, check, end } = Desk;
 *
 * Needs: gsap (+ CustomEase optional), rough.js optional (marks), mo.js optional (burst/ripple), Bounce.js optional (jelly).
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const PADS = {
    green:  { field: "#0d4c3d", band: "#073529", minor: "rgba(167,220,203,.28)", major: "rgba(167,220,203,.70)", tick: "#a7dccb", scratch: "rgba(220,255,240,.18)" },
    blue:   { field: "#1a47b8", band: "#102f82", minor: "rgba(140,185,255,.30)", major: "rgba(170,205,255,.72)", tick: "#cfe0ff", scratch: "rgba(210,228,255,.20)" },
    orange: { field: "#c9512d", band: "#a8401f", minor: "rgba(255,214,190,.30)", major: "rgba(255,226,205,.70)", tick: "#ffe2cd", scratch: "rgba(255,240,230,.18)" },
  };
  // SFX roles -> file paths (relative to your sfx folder). Map them to your own library in Desk.init({ sfx: {...} }).
  const SFX_DEFAULT = { pop: "ui/pop.wav", click: "ui/click.wav", softClick: "ui/soft_click.wav", whoosh: "whooshes/whoosh.wav",
    slide: "whooshes/slide.wav", riser: "risers/riser.wav", flash: "camera/flash.wav", paper: "paper/paper_move.wav", boom: "impacts/boom.wav", type: "ui/typing.wav" };

  const D = { };
  let W, H, PX, PY, GRID, CELLS, C, camEl, viewEl, mbBlur, px, py, ps, booms = 0, SFXMAP;

  D.init = function (o = {}) {
    W = o.w || 1080; H = o.h || 1920; const n = o.shots || 8, cols = o.cols || (W > H ? 3 : 4);
    PX = o.pitchX || Math.round(W * 2.22); PY = o.pitchY || Math.round(H * 1.72);
    GRID = []; for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = i % cols; GRID.push([r % 2 ? cols - 1 - c : c, r]); }  // snake path
    const rows = Math.ceil(n / cols);
    D.padColors = typeof o.pad === "object" ? o.pad : PADS[o.pad || "green"];
    SFXMAP = { ...SFX_DEFAULT, ...(o.sfx || {}) };
    document.documentElement.style.cssText += `;width:${W}px;height:${H}px`; document.body.style.cssText += `;width:${W}px;height:${H}px`;
    document.body.insertAdjacentHTML("afterbegin", `
<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <filter id="torn" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="4" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="14" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="tornBig" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="4" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="70" xChannelSelector="R" yChannelSelector="G"/></filter>
  <filter id="ink2"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="1" seed="2" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.6" result="m"/><feComposite in="SourceGraphic" in2="m" operator="in"/></filter>
  <filter id="mb" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur id="mbBlur" stdDeviation="0 0"/></filter>
</defs></svg>
<div id="view" style="width:${W}px;height:${H}px"><div id="cam">
  <div class="desk" style="left:-1600px;top:-1600px;width:${(cols - 1) * PX + W + 3200}px;height:${(rows - 1) * PY + H + 3200}px"><div class="desk__tone"></div><div class="desk__grit"></div><div class="desk__fibers"></div></div>
  <div id="cells"></div>
</div></div>
<div id="hud"></div>
<div id="wipe" class="paper" style="left:-110px;top:${H + 80}px;width:${W + 220}px;height:${Math.round(H * 1.3)}px"><span class="paper-bg paper-bg--kraft"></span></div>
<div id="flash"></div>
<div class="light"></div>
<div class="finish"><div class="tex-vignette"></div><div class="tex-grain-overlay" style="opacity:.06"></div></div>
<div id="overlay"></div>`);
    const cellsEl = document.getElementById("cells"); CELLS = [];
    GRID.forEach(([c, r], i) => { const d = document.createElement("div"); d.className = "cell"; d.id = "c" + i;
      d.style.cssText = `left:${c * PX}px;top:${r * PY}px;width:${W}px;height:${H}px`; cellsEl.appendChild(d); CELLS.push(d); });
    D.cells = CELLS; D.W = W; D.H = H;
    if (window.CustomEase) { gsap.registerPlugin(CustomEase); CustomEase.create("snap", "0.7,0,0.2,1"); }
    gsap.ticker.lagSmoothing(0);
    D.tl = gsap.timeline();
    window.__sfx = []; window.__checks = [];
    if (window.RoughInk) RoughInk.init();
    if (o.props !== false) deskProps(cellsEl, o.props);
    camEl = document.getElementById("cam"); viewEl = document.getElementById("view"); mbBlur = document.getElementById("mbBlur");
    const [x0, y0] = D.ctr(0); C = { x: x0, y: y0, s: 1, r: 0, sx: 0, sy: 0 }; D.cam = C; px = C.x; py = C.y; ps = C.s;
    gsap.ticker.add(applyCam); applyCam();
    return D;
  };
  D.ctr = i => [GRID[i][0] * PX + W / 2, GRID[i][1] * PY + H / 2];

  /* ---------------- procedural desk props (no image files). Pass your own: Desk.init({ props: ["assets/props/mug.png", ...] }) ---------------- */
  const PROPS = {
    pencil: `<svg viewBox="0 0 600 60"><path d="M0 30 L60 8 H520 V52 H60 Z" fill="#f2c14e"/><path d="M60 8 H520 V20 H60Z" fill="#f7d47a"/><path d="M0 30 L60 8 V52Z" fill="#e8c9a0"/><path d="M0 30 L18 23 V37Z" fill="#333"/><rect x="520" y="8" width="40" height="44" fill="#b9b9b9"/><rect x="560" y="8" width="40" height="44" rx="8" fill="#ef8b8b"/></svg>`,
    sticky: `<svg viewBox="0 0 300 300"><rect width="300" height="300" fill="#ffe36b"/><rect width="300" height="40" fill="#f7d74f"/><path d="M40 120h200M40 170h170M40 220h120" stroke="#c8a92c" stroke-width="6" stroke-linecap="round"/></svg>`,
    clip: `<svg viewBox="0 0 120 300"><path d="M40 270 V60 a30 30 0 0 1 60 0 V240 a45 45 0 0 1 -90 0 V90" fill="none" stroke="#9aa3ad" stroke-width="10" stroke-linecap="round"/></svg>`,
    eraser: `<svg viewBox="0 0 300 140"><rect width="300" height="140" rx="16" fill="#f4a6b4"/><rect x="190" width="110" height="140" rx="16" fill="#4f7cc9"/><rect x="190" width="20" height="140" fill="#3e66ab"/></svg>`,
    coin: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#d6b24c"/><circle cx="100" cy="100" r="78" fill="none" stroke="#b8922f" stroke-width="6"/></svg>`,
    taperoll: `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="140" fill="rgba(235,225,195,.95)"/><circle cx="150" cy="150" r="80" fill="#d9c19d"/><circle cx="150" cy="150" r="80" fill="none" stroke="#b49a72" stroke-width="10"/></svg>`,
    ruler: `<svg viewBox="0 0 800 90"><rect width="800" height="90" rx="6" fill="rgba(240,240,235,.85)"/>${Array.from({ length: 79 }, (_, i) => `<path d="M${10 + i * 10} 0v${i % 10 ? (i % 5 ? 18 : 28) : 40}" stroke="#444" stroke-width="2"/>`).join("")}</svg>`,
    mug: `<svg viewBox="0 0 360 300"><circle cx="150" cy="150" r="140" fill="#f4f1ea"/><circle cx="150" cy="150" r="112" fill="#4a2c1a"/><circle cx="150" cy="150" r="112" fill="none" stroke="#e6e1d6" stroke-width="10"/><path d="M285 110 a60 50 0 0 1 0 80" fill="none" stroke="#f4f1ea" stroke-width="30" stroke-linecap="round"/></svg>`,
  };
  D.PROPS = PROPS;
  function deskProps(cellsEl, list) {
    const objs = list && list.length ? list : Object.keys(PROPS);
    for (let i = 0; i < GRID.length - 1; i++) {
      const [ax, ay] = D.ctr(i), [bx, by] = D.ctr(i + 1); const k = (i * 7919) % 97;
      const mx = (ax + bx) / 2 + ((k % 9) - 4) * 40, my = (ay + by) / 2 + ((k % 7) - 3) * 120;
      [[0, 0], [ay === by ? 0 : 420, ay === by ? 520 : 0]].forEach(([ox, oy], j) => {
        const el = propEl(objs[(i * 2 + j) % objs.length]);
        el.style.cssText = `position:absolute;left:${mx + ox - 200}px;top:${my + oy - 200}px;width:${300 + (k % 4) * 60}px;rotate:${(k * 13) % 70 - 35}deg`;
        cellsEl.appendChild(el);
      });
    }
  }
  function propEl(kind) {
    const d = document.createElement("div"); d.className = "prop";
    d.innerHTML = PROPS[kind] || `<img src="${kind}" alt="">`; return d;
  }

  /* ---------------- builders (x/y are px inside the shot cell; r = rotation in degrees) ---------------- */
  D.add = function (cell, html, style = "", cls = "") {
    const t = document.createElement("template"); t.innerHTML = html.trim(); const el = t.content.firstElementChild;
    if (style) el.style.cssText += ";" + style; if (cls) el.classList.add(...cls.split(" "));
    CELLS[cell].appendChild(el); return el;
  };
  const rot = (el, r) => { gsap.set(el, { rotation: r }); el.dataset.r = r; return el; };
  D.drawMat = function (svg, w, h, c) {
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`); svg.setAttribute("preserveAspectRatio", "none");
    const B = 52, x0 = B, y0 = B, iw = w - 2 * B, ih = h - 2 * B, cols = Math.round(iw / 34), cell = iw / cols, tick = cell / 4; let s = "";
    s += `<rect x="${x0}" y="${y0}" width="${iw}" height="${ih}" fill="${c.field}"/>`;
    s += `<path d="M0 0H${w}V${h}H0Z M${x0} ${y0}V${y0 + ih}H${x0 + iw}V${y0}Z" fill="${c.band}" fill-rule="evenodd"/>`;
    let minor = "", major = ""; const rows = Math.floor(ih / cell);
    for (let i = 0; i <= cols; i++) { const x = (x0 + i * cell).toFixed(2); (i % 5 === 0 ? (major += `M${x} ${y0}V${y0 + ih}`) : (minor += `M${x} ${y0}V${y0 + ih}`)); }
    for (let j = 0; j <= rows; j++) { const y = (y0 + j * cell).toFixed(2); (j % 5 === 0 ? (major += `M${x0} ${y}H${x0 + iw}`) : (minor += `M${x0} ${y}H${x0 + iw}`)); }
    s += `<path d="${minor}" stroke="${c.minor}" stroke-width="1.2" fill="none"/><path d="${major}" stroke="${c.major}" stroke-width="2.4" fill="none"/>`;
    const gx = x0, gy = y0 + ih, L = Math.hypot(iw, ih);
    s += `<g stroke="${c.minor}" stroke-width="1.2" stroke-dasharray="7 7" fill="none">` + [45, 60, 30].map(a => { const r = a * Math.PI / 180; return `<path d="M${gx} ${gy}L${gx + Math.cos(r) * L} ${gy - Math.sin(r) * L}"/>`; }).join("") + `</g>`;
    s += `<rect x="${x0}" y="${y0}" width="${iw}" height="${ih}" fill="none" stroke="${c.major}" stroke-width="3"/>`;
    let t = ""; const nH = Math.round(iw / tick), nV = Math.round(ih / tick), len = i => (i % 20 === 0 ? 28 : i % 4 === 0 ? 18 : i % 2 === 0 ? 12 : 7);
    for (let i = 0; i <= nH; i++) { const x = (x0 + i * tick).toFixed(2), l = len(i); t += `M${x} ${y0 - 9}v${-l}M${x} ${y0 + ih + 9}v${l}`; }
    for (let j = 0; j <= nV; j++) { const y = (y0 + j * tick).toFixed(2), l = len(j); t += `M${x0 - 9} ${y}h${-l}M${x0 + iw + 9} ${y}h${l}`; }
    s += `<path d="${t}" stroke="${c.tick}" stroke-width="2.2" fill="none"/>`;
    let n = `<g fill="${c.tick}" font-family="JetBrains Mono, monospace" font-size="13" font-weight="700">`;
    for (let i = 5, k = 1; i <= cols - 1; i += 5, k++) { const x = x0 + i * cell; n += `<text x="${x + 5}" y="${y0 - 24}">${k}</text><text x="${x + 5}" y="${y0 + ih + 36}">${k}</text>`; }
    for (let j = 5, k = 1; j < rows; j += 5, k++) { const y = y0 + j * cell; n += `<text x="${x0 + iw + 26}" y="${y - 5}">${k}</text><text x="${x0 - 38}" y="${y - 5}">${k}</text>`; }
    s += n + `</g>`;
    const q = 22, m = (B - q) / 2; [[m, m], [w - m - q, m], [m, h - m - q], [w - m - q, h - m - q]].forEach(([x, y]) => s += `<rect x="${x}" y="${y}" width="${q}" height="${q}" rx="2" fill="${c.tick}" opacity=".9"/>`);
    s += `<g stroke="${c.scratch}" stroke-width="1.4" fill="none" stroke-linecap="round"><path d="M${w * .18} ${h * .78} L${w * .44} ${h * .66}"/><path d="M${w * .22} ${h * .8} L${w * .46} ${h * .68}" opacity=".6"/><path d="M${w * .58} ${h * .2} L${w * .8} ${h * .17}" opacity=".7"/></g>`;
    svg.innerHTML = s;
  };
  D.mat = function (cell, x, y, w, h, r = 0, brand = "SELF-HEALING MAT · A1 · 10mm") {
    const c = D.padColors;
    const m = D.add(cell, `<div class="mat"><svg></svg></div>`, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:${c.field};color:${c.tick}`);
    D.drawMat(m.querySelector("svg"), w, h, c); rot(m, r);
    if (brand) m.insertAdjacentHTML("beforeend", `<div class="mat__brand" style="right:70px;bottom:62px;color:${c.tick}">${brand}</div>`);
    return m;
  };
  // LONG shot: the one pad centred, desk + objects visible around it.  SHORT shot: camera close, the pad fills the frame.
  D.pad = (cell, r = 0) => D.mat(cell, W * .065, H * .078, W * .87, H * .844, r);
  D.darkPad = (cell, r = 1.2) => D.mat(cell, -W * .083, -H * .057, W * 1.167, H * 1.115, r);
  D.prop = (cell, kind, x, y, w, r = 0, z = 1) => { const el = propEl(kind); el.style.cssText += `;left:${x}px;top:${y}px;width:${w}px;z-index:${z}`; CELLS[cell].appendChild(el); return rot(el, r); };
  D.txt = (cell, text, x, y, cls, fs, r = 0, z = 5, extra = "") => rot(D.add(cell, `<div class="${cls}">${text}</div>`, `left:${x}px;top:${y}px;font-size:${fs}px;z-index:${z};${extra}`), r);
  D.paper = (cell, x, y, w, h, r, kind = "", inner = "", z = 4, padding = "40px 44px") =>
    rot(D.add(cell, `<div class="paper"><span class="paper-bg ${kind ? "paper-bg--" + kind : ""}"></span>${inner}</div>`, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z};padding:${padding}`), r);
  D.tag = (cell, text, x, y, r, fs = 70, yellow = false, z = 7) => rot(D.add(cell, `<div><div class="tag jelly ${yellow ? "tag--y" : ""}" style="font-size:${fs}px">${text}</div></div>`, `left:${x}px;top:${y}px;z-index:${z}`), r);
  D.tape = (cell, text, x, y, r, fs = 44, z = 6) => rot(D.add(cell, `<div class="tape">${text}</div>`, `left:${x}px;top:${y}px;font-size:${fs}px;z-index:${z}`), r);
  D.bubble = (cell, text, x, y, r, z = 9, fs = 52) => rot(D.add(cell, `<div><div class="bubble jelly" style="font-size:${fs}px">${text}</div></div>`, `left:${x}px;top:${y}px;z-index:${z}`), r);
  D.stamp = (cell, text, x, y, r, onPad = false, z = 8) => rot(D.add(cell, `<div class="stamp ${onPad ? "stamp--pad" : ""}">${text}</div>`, `left:${x}px;top:${y}px;z-index:${z}`), r);
  D.ticket = (cell, o, x, y, w, h, r = 0, z = 6) => rot(D.add(cell, `<div class="ticket"><div class="ticket__stub" style="width:${Math.round(w * .26)}px"><div class="ticket__admit">ADMIT<br>ONE</div><div class="ticket__no">${o.no || "Nº 000001"}</div></div>
    <div class="ticket__main"><div class="ticket__kicker">${o.kicker || ""}</div><div class="ticket__cta">${o.cta || ""}</div><div class="ticket__fine">${o.fine || ""}</div></div></div>`, `left:${x}px;top:${y}px;width:${w}px;height:${h}px;z-index:${z}`), r);
  // position of an element in its shot cell's coordinates (ignores rotation) — aim callouts / zoom-cuts at real text, never guess
  D.pos = el => { let x = 0, y = 0, e = el; while (e && !e.classList.contains("cell")) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
    return { x, y, w: el.offsetWidth, h: el.offsetHeight, cx: x + el.offsetWidth / 2, cy: y + el.offsetHeight / 2 }; };
  // load fonts BEFORE building shots, or every measurement is taken with fallback fonts:  window.__ready = Desk.fonts([...]).then(build)
  D.fonts = (specs = ["900 100px 'Inter Tight'", "italic 400 100px 'Instrument Serif'", "700 100px 'JetBrains Mono'", "400 100px 'Special Elite'",
    "400 100px 'Caveat Brush'", "400 100px 'Rubik Mono One'", "400 100px 'Permanent Marker'"]) => Promise.all(specs.map(s => document.fonts.load(s).catch(() => null)));
  D.sel = label =>`<span class="sel"><i></i><i></i><i></i><i></i><b>${label}</b></span>`;

  /* ---------------- sound cues (exported as window.__sfx for mix.mjs) ---------------- */
  D.cue = function (t, role, gain = .5) {
    if (role === "boom" && ++booms > 2) console.warn("boom used more than 2x: keep impacts for 1-2 hero moments");
    window.__sfx.push([+t.toFixed(3), SFXMAP[role] || role, gain]);
  };
  D.check = (t, cell) => window.__checks.push([+t.toFixed(3), "#c" + cell]);   // settled pose for check-text.mjs
  D.end = t => { window.__dur = t; D.tl.set({}, {}, t); };

  /* ---------------- element motion ---------------- */
  const R = el => +(el.dataset.r || 0);
  D.drop = function (el, t, d = .5, o = {}) {   // placed on the desk: from slightly above, scale 1.22 -> 1, rotation settles
    D.tl.fromTo(el, { autoAlpha: 0, scale: o.s || 1.22, y: o.y ?? -40, x: o.x || 0, rotation: R(el) + (o.rr ?? 7) },
      { autoAlpha: 1, scale: 1, y: 0, x: 0, rotation: R(el), duration: d, ease: o.ease || "back.out(1.5)" }, t);
    if (o.sfx !== false) D.cue(t, o.sfx || "pop", o.g || .28);
  };
  D.slap = function (el, t, o = {}) {           // sticker slap: big -> settle, then a jelly squash
    D.tl.fromTo(el, { autoAlpha: 0, scale: o.s || 2.4, rotation: R(el) - 14 }, { autoAlpha: 1, scale: 1, rotation: R(el), duration: .32, ease: "expo.out" }, t);
    if (o.jelly !== false) D.tl.call(() => D.jelly(el), null, t + .3);
    D.cue(t, o.sfx || "click", o.g || .4);
  };
  D.rise = (el, t, d = .55, o = {}) => D.tl.fromTo(el, { autoAlpha: 0, yPercent: o.yp ?? 60, scaleY: 1.3, rotation: R(el) }, { autoAlpha: 1, yPercent: 0, scaleY: 1, rotation: R(el), duration: d, ease: "expo.out" }, t);
  D.stampIn = function (el, t, o = {}) {
    D.tl.fromTo(el, { autoAlpha: 0, scale: 3.2, rotation: R(el) + 18 }, { autoAlpha: .92, scale: 1, rotation: R(el), duration: .22, ease: "power4.in" }, t - .2);
    D.shake(t, o.k || 14); D.cue(t, o.sfx || "softClick", .4);
  };
  D.out = (els, t, d = .3) => D.tl.to(els, { autoAlpha: 0, duration: d, ease: "power2.in" }, t);
  D.jelly = function (el) {
    if (!window.Bounce) return gsap.fromTo(el.querySelector(".jelly") || el, { scaleX: 1.18, scaleY: .84 }, { scaleX: 1, scaleY: 1, duration: .7, ease: "elastic.out(1,.35)" });
    const b = new Bounce(); b.scale({ from: { x: 1.18, y: .84 }, to: { x: 1, y: 1 }, duration: 700, bounces: 4, stiffness: 2 });
    b.applyTo(el.querySelector(".jelly") || el);
  };
  D.splitWords = el => { el.innerHTML = el.textContent.split(" ").map(w => `<span style="display:inline-block">${w}</span>`).join(" "); return [...el.children]; };
  D.splitChars = el => { const c = [...el.classList].filter(k => k.startsWith("print")).join(" "); if (c) el.classList.remove("print", "print--y");
    el.innerHTML = [...el.textContent].map(ch => `<span class="${c}" style="display:inline-block;white-space:pre">${ch}</span>`).join(""); return [...el.children]; };
  D.wordBuild = function (el, t, per = .15, o = {}) {   // word by word, 120-180 ms per word
    const ws = D.splitWords(el); gsap.set(ws, { autoAlpha: 0 });
    ws.forEach((w, i) => D.tl.fromTo(w, { autoAlpha: 0, y: o.y ?? 40, scale: 1.15 }, { autoAlpha: 1, y: 0, scale: 1, duration: .35, ease: "expo.out" }, t + i * per));
    return t + ws.length * per;
  };
  D.typeOn = function (el, t, cps = 28) {
    const cs = D.splitChars(el); gsap.set(cs, { opacity: 0 }); cs.forEach((c, i) => D.tl.set(c, { opacity: 1 }, t + i / cps));
    D.cue(t, "type", .25); return t + cs.length / cps;
  };
  D.burst = function (cell, x, y, t, o = {}) {
    if (!window.mojs) return;
    const b = new mojs.Burst({ parent: CELLS[cell], left: 0, top: 0, x, y, radius: { [o.r0 || 50]: o.r1 || 190 }, count: o.n || 10, angle: o.a || 0,
      children: { shape: o.shape || "line", stroke: o.cols || ["#e5281c", "#ffd21a", "#ffffff"], fill: "none", strokeWidth: { 9: 0 }, radius: { 26: 6 }, duration: 650, easing: "cubic.out" } });
    b.el.style.zIndex = 30; D.tl.call(() => b.replay(), null, t);
  };
  D.ripple = function (cell, x, y, t, col = "#ffd21a") {
    if (!window.mojs) return;
    const c = new mojs.Shape({ parent: CELLS[cell], left: 0, top: 0, x, y, shape: "circle", radius: { 10: 90 }, fill: "none", stroke: col, strokeWidth: { 10: 0 }, duration: 500, easing: "cubic.out" });
    c.el.style.zIndex = 30; D.tl.call(() => c.replay(), null, t);
  };
  // rough marks on a cell. On the dark pad use cream/yellow with { screen: true } (normal blend); on paper use red (multiply).
  const zfix = (m, o, n0, cell) => { [...CELLS[cell].children].slice(n0).forEach(s => { s.style.zIndex = o.z || 20; if (o.screen) s.style.mixBlendMode = "normal"; }); return m; };
  D.rLine = (cell, pts, o = {}) => { const n0 = CELLS[cell].children.length; return zfix(RoughInk.line(CELLS[cell], pts, { w: W, h: H, ...o }), o, n0, cell); };
  D.rArrow = (cell, pts, o = {}) => { const n0 = CELLS[cell].children.length; return zfix(RoughInk.arrow(CELLS[cell], pts, { w: W, h: H, ...o }), o, n0, cell); };
  D.rCircle = (cell, cx, cy, rx, ry, o = {}) => { const n0 = CELLS[cell].children.length; return zfix(RoughInk.circle(CELLS[cell], cx, cy, rx, ry, { w: W, h: H, ...o }), o, n0, cell); };

  /* ---------------- camera ---------------- */
  function applyCam() {
    camEl.style.transform = `translate(${W / 2 + C.sx}px,${H / 2 + C.sy}px) rotate(${C.r}deg) scale(${C.s}) translate(${-C.x}px,${-C.y}px)`;
    // directional motion blur from the per-frame camera velocity (screen px)
    const vx = Math.abs(C.x - px) * C.s, vy = Math.abs(C.y - py) * C.s, vz = Math.abs(C.s - ps) / C.s * 900; px = C.x; py = C.y; ps = C.s;
    const bx = Math.min(38, vx * .22 + vz * .1), by = Math.min(38, vy * .22 + vz * .1);
    if (bx + by > .6) { mbBlur.setAttribute("stdDeviation", `${bx.toFixed(1)} ${by.toFixed(1)}`); viewEl.style.filter = "url(#mb)"; } else viewEl.style.filter = "none";
    const hw = W / 2 / C.s + 700, hh = H / 2 / C.s + 700;   // cull far cells (speed)
    CELLS.forEach((el, i) => { const [cx, cy] = D.ctr(i); el.style.visibility = Math.abs(cx - C.x) < hw + W / 2 && Math.abs(cy - C.y) < hh + H / 2 ? "visible" : "hidden"; });
  }
  D.camTo = (t, d, i, o = {}) => { const [x, y] = D.ctr(i); D.tl.to(C, { x: x + (o.dx || 0), y: y + (o.dy || 0), s: o.s ?? 1, r: o.r ?? 0, duration: d, ease: o.ease || "power3.inOut" }, t); };
  D.camSet = (t, i, o = {}) => { const [x, y] = D.ctr(i); D.tl.set(C, { x: x + (o.dx || 0), y: y + (o.dy || 0), s: o.s ?? 1, r: o.r ?? 0 }, t); };
  D.whip = (t, i, d = .42, o = {}) => { D.camTo(t, d, i, { ease: "power4.inOut", ...o }); D.cue(t + .02, o.sfx || "whoosh", .42); };
  D.zoomCut = function (t, fromI, fx, fy, toI, o = {}) {   // push into a point of shot A, cut at peak speed, pull out of shot B (match cut)
    const [ax, ay] = D.ctr(fromI);
    D.tl.to(C, { x: ax - W / 2 + fx, y: ay - H / 2 + fy, s: o.s1 || 3.4, duration: .34, ease: "power3.in" }, t - .34);
    D.camSet(t, toI, { s: o.s2 || 1.8, dx: o.dx || 0, dy: o.dy || 0 });
    D.camTo(t, .55, toI, { ease: "expo.out", s: 1 });
    // immediateRender:false or the flash sits at .55 from frame 0 (a washed-out first seconds bug)
    D.tl.fromTo("#flash", { opacity: .55 }, { opacity: 0, duration: .25, ease: "power2.out", immediateRender: false }, t);
    D.cue(t - .34, "riser", .35); D.cue(t, "flash", .35);
  };
  D.tornWipe = function (t, toI, o = {}) {   // kraft sheet with torn edges sweeps across the lens
    D.tl.fromTo("#wipe", { y: 0, rotation: -4 }, { y: -(H + 80) - H * .08, rotation: 0, duration: .34, ease: "power3.in", immediateRender: false }, t - .34);
    D.camSet(t, toI, o);
    D.tl.to("#wipe", { y: -(H * 2.45 + 80), rotation: 4, duration: .36, ease: "power3.out" }, t);
    D.cue(t - .3, "slide", .45);
  };
  D.drift = (t, d, o) => D.tl.to(C, { ...o, duration: d, ease: "sine.inOut" }, t);
  D.shake = (t, k = 12) => D.tl.to(C, { keyframes: [{ sx: k, sy: -k * .6, duration: .04 }, { sx: -k * .8, sy: k * .5, duration: .05 }, { sx: k * .4, sy: k * .3, duration: .05 }, { sx: 0, sy: 0, duration: .08 }] }, t);

  window.Desk = D;
})();
