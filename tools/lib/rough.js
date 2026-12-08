/* rough.js — hand-drawn marks (Better Motion). A clean vector line is a bug: see skills/editorial-style/references/callouts.md.
 * Every mark: wobbly path, rough edges + displacement, edge BOIL (reseeded 4x/s), pen-lift taper, Multiply blend.
 *
 *   RoughInk.init(rootEl?)                      // once, before creating marks
 *   RoughInk.line(parent, pts, opts) -> {el, draw(tl, at, dur, ease)}      underline / circle / arrow / asterisk stroke
 *   RoughInk.arrow(parent, pts, opts) -> {el, draw(...)}                   line + two-stroke arrow head
 *   RoughInk.highlight(parent, {x,y,w,h}, opts) -> {el, wipe(tl, at, dur)} marker bar, reading-speed wipe
 *   RoughInk.circle(parent, cx, cy, rx, ry, opts)
 */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const R = { boilHz: 4, seed: 1, _turb: [] };
  const rnd = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);   // seeded PRNG

  R.init = function (root) {
    if (document.getElementById("rough-defs")) return;
    const svg = document.createElementNS(NS, "svg");
    svg.id = "rough-defs"; svg.setAttribute("width", 0); svg.setAttribute("height", 0); svg.style.position = "absolute";
    svg.innerHTML = `
      <defs>
        <!-- pen / pencil / ink: broad hand wobble + fine rough edge -->
        <filter id="rough-ink" x="-15%" y="-40%" width="130%" height="180%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="1" result="b"/>
          <feDisplacementMap in="SourceGraphic" in2="b" scale="9" xChannelSelector="R" yChannelSelector="G" result="d1"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="2" result="f"/>
          <feDisplacementMap in="d1" in2="f" scale="4.5" xChannelSelector="G" yChannelSelector="R"/>
        </filter>
        <!-- highlighter: two LIGHT displacements — fine rough edge + broad low-amount wobble -->
        <filter id="rough-hl" x="-8%" y="-40%" width="116%" height="180%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.05" numOctaves="1" seed="3" result="b"/>
          <feDisplacementMap in="SourceGraphic" in2="b" scale="12" xChannelSelector="R" yChannelSelector="G" result="d1"/>
          <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="f"/>
          <feDisplacementMap in="d1" in2="f" scale="6" xChannelSelector="G" yChannelSelector="R"/>
        </filter>
      </defs>`;
    (root || document.body).appendChild(svg);
    R._turb = [...svg.querySelectorAll("feTurbulence")];
    R._base = R._turb.map((t) => +t.getAttribute("seed"));
    // EDGE BOIL: reseed ~4x per second so lines shimmer like hand-drawn frames (keeps running forever)
    let n = 0;
    setInterval(() => { n++; R._turb.forEach((t, i) => t.setAttribute("seed", R._base[i] + n * 7 + i)); }, 1000 / R.boilHz);
  };

  // wobbly path: smooth through points, perpendicular jitter (not straight end-to-end)
  R.wobble = function (pts, { seed = 1, amp = 4, step = 18 } = {}) {
    const r = rnd(seed * 9973 + 11); const out = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
      const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(2, Math.round(L / step));
      const nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
      for (let k = 0; k < n; k++) {
        const t = k / n, j = (r() - .5) * 2 * amp;
        out.push([x0 + (x1 - x0) * t + nx * j, y0 + (y1 - y0) * t + ny * j]);
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  };
  const dOf = (p) => { // Catmull-Rom -> cubic bezier
    let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
    for (let i = 0; i < p.length - 1; i++) {
      const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
    }
    return d;
  };
  const svgFor = (parent, w, h) => {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("width", w || 1080); s.setAttribute("height", h || 1920); s.setAttribute("viewBox", `0 0 ${w || 1080} ${h || 1920}`);
    s.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;mix-blend-mode:multiply";
    parent.appendChild(s); return s;
  };

  // outline polygon with width profile: starts thin->full, tapers to a point where the "pen lifts"
  function taperOutline(p, width) {
    const L = [], Rr = []; const n = p.length;
    for (let i = 0; i < n; i++) {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0], dy = b[1] - a[1]; const m = Math.hypot(dx, dy) || 1; dx /= m; dy /= m;
      const u = i / (n - 1), w = width * Math.min(1, .4 + u * 10) * Math.min(1, .12 + (1 - u) * 5) / 2;
      L.push([p[i][0] - dy * w, p[i][1] + dx * w]); Rr.push([p[i][0] + dy * w, p[i][1] - dx * w]);
    }
    return L.concat(Rr.reverse());
  }

  R.line = function (parent, pts, o = {}) {
    const { color = "#dc4a30", width = 6, seed = R.seed++, amp = 3.5, w, h } = o;
    const s = svgFor(parent, w, h); const id = "rk" + Math.random().toString(36).slice(2, 8);
    const wp = R.wobble(pts, { seed, amp });
    const g = document.createElementNS(NS, "g"); g.setAttribute("filter", "url(#rough-ink)"); s.appendChild(g);
    const ink = document.createElementNS(NS, "path");
    ink.setAttribute("d", "M" + taperOutline(wp, width).map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join("L") + "Z");
    ink.setAttribute("fill", color); ink.setAttribute("mask", `url(#${id})`); g.appendChild(ink);
    // reveal mask = fat stroke drawn on with DrawSVG-style dash animation (pen draws on, rough edge stays)
    const mask = document.createElementNS(NS, "mask"); mask.id = id; mask.setAttribute("maskUnits", "userSpaceOnUse");
    mask.setAttribute("x", 0); mask.setAttribute("y", 0); mask.setAttribute("width", w || 1080); mask.setAttribute("height", h || 1920);
    const rev = document.createElementNS(NS, "path"); rev.setAttribute("d", dOf(wp)); rev.setAttribute("fill", "none"); rev.setAttribute("stroke", "#fff");
    rev.setAttribute("stroke-width", width * 3); rev.setAttribute("stroke-linecap", "round"); rev.setAttribute("stroke-linejoin", "round");
    mask.appendChild(rev); s.insertBefore(mask, g);
    const len = rev.getTotalLength(); rev.style.strokeDasharray = len; rev.style.strokeDashoffset = len;
    return { el: s, path: rev, len, draw(tl, at, dur = .4, ease = "power2.inOut") { tl.to(rev, { strokeDashoffset: 0, duration: dur, ease }, at); return this; },
             erase(tl, at, dur = .3) { tl.to(rev, { strokeDashoffset: -len, duration: dur, ease: "power2.in" }, at); return this; } };
  };

  R.arrow = function (parent, pts, o = {}) {
    const main = R.line(parent, pts, o); const n = pts.length; const [x1, y1] = pts[n - 1], [x0, y0] = pts[n - 2];
    const a = Math.atan2(y1 - y0, x1 - x0), L = o.head || 46, sp = .55;
    const h1 = R.line(parent, [[x1 + Math.cos(a + Math.PI - sp) * L, y1 + Math.sin(a + Math.PI - sp) * L], [x1, y1]], { ...o, width: (o.width || 6) * .9, amp: 1.6 });
    const h2 = R.line(parent, [[x1 + Math.cos(a + Math.PI + sp) * L, y1 + Math.sin(a + Math.PI + sp) * L], [x1, y1]], { ...o, width: (o.width || 6) * .9, amp: 1.6 });
    return { el: main.el, draw(tl, at, dur = .45) { main.draw(tl, at, dur); h1.draw(tl, at + dur, .12); h2.draw(tl, at + dur + .06, .12); return this; } };
  };

  R.circle = function (parent, cx, cy, rx, ry, o = {}) {
    const pts = []; const r = rnd((o.seed || R.seed++) * 31 + 7);
    for (let i = 0; i <= 12; i++) { const t = -.4 + (i / 12) * (Math.PI * 2 + .75); const k = 1 + (r() - .5) * .08 + i * .004; pts.push([cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]); }
    return R.line(parent, pts, { amp: 3, ...o });
  };

  R.highlight = function (parent, box, o = {}) {
    const { color = "#f9d633", opacity = .9 } = o;
    const d = document.createElement("div");
    d.style.cssText = `position:absolute;left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px;background:${color};opacity:${opacity};
      mix-blend-mode:multiply;transform-origin:left center;transform:scaleX(0);filter:url(#rough-hl);border-radius:3px`;
    parent.appendChild(d);
    return { el: d, wipe(tl, at, dur = .5, ease = "none") { tl.to(d, { scaleX: 1, duration: dur, ease }, at); return this; } };  // near-linear = reading speed
  };


  // highlight a wrapped text element: one bar per line (getClientRects), staggered line by line at reading speed
  R.highlightText = function (parent, el, o = {}) {
    const pr = parent.getBoundingClientRect(); const bars = [];
    const rects = [...el.getClientRects()].filter((r) => r.width > 4).sort((a, b) => a.top - b.top || a.left - b.left);
    rects.forEach((r) => bars.push(R.highlight(parent, { x: r.left - pr.left - 6, y: r.top - pr.top + r.height * .12, w: r.width + 12, h: r.height * .8 }, o)));
    return { bars, wipe(tl, at, speed = 1500) { let t = at; rects.forEach((r, i) => { const d = (r.width + 12) / speed; bars[i].wipe(tl, t, d); t += d + .05; }); return this; } };
  };

  window.RoughInk = R;
})();
