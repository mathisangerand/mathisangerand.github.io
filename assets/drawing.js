/* drawing.js: the drawing on the home page. Plain canvas, no library.
   One pen line holds five patches of colour (places in a room, or ideas that belong together).
   Each dot is a cell. A thought wanders from patch to patch and the cells it passes light up.
   The cursor pushes everything; a click sends a wave and the drawing settles into a new form.
   Settings you can change are in the first lines. */
(function () {
  const DOTS = 14;            // dots per patch
  const PUSH = 95;            // reach of the cursor
  const CHANGE = 11;          // seconds before it changes form by itself
  const COLOURS = ['#6f93cc', '#e0675b', '#ecc94b', '#4cc0a4', '#f3b6b4'], INK = '#16161a', WASH = '#f1f4f8';

  const W = 640, H = 500, N = 110, TAU = Math.PI * 2, R = Math.random;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(TAU * R());

  function noise(seed) {      // smooth random hills, used to bend the line
    const P = Array.from({ length: 256 }, (_, i) => i); let s = seed; for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [P[i], P[j]] = [P[j], P[i]]; }
    const g = (h, x, y) => { const a = P[h & 255] / 256 * TAU; return Math.cos(a) * x + Math.sin(a) * y; }, f = t => t * t * t * (t * (t * 6 - 15) + 10), m = (a, b, t) => a + (b - a) * t;
    return (x, y) => { const X = Math.floor(x), Y = Math.floor(y); x -= X; y -= Y; const A = P[X & 255] + Y, B = P[X + 1 & 255] + Y; return m(m(g(P[A & 255], x, y), g(P[B & 255], x - 1, y), f(x)), m(g(P[A + 1 & 255], x, y - 1), g(P[B + 1 & 255], x - 1, y - 1), f(x)), f(y)); };
  }
  function form() {           // a new outline, stretched to fill the frame
    const a = noise(1 + R() * 2e9 | 0), b = noise(1 + R() * 2e9 | 0), t = R() * TAU; let L = [];
    for (let i = 0; i < N * 3; i++) { const q = i / (N * 3) * TAU, x = Math.cos(q), y = Math.sin(q); L.push([x * .62 + a(x * .95 + 9, y * .95 + 9) * 1.15 + a(x * 2.3 + 3, y * 2.3) * .3, y * .55 + b(x * .95 + 5, y * .95 + 2) * 1.15 + b(x * 2.3, y * 2.3 + 7) * .3]); }
    const c = Math.cos(t), s = Math.sin(t); L.forEach(p => { [p[0], p[1]] = [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; });
    // even spacing along the line, then a little smoothing: no hard corners
    const D = [0]; L.forEach((p, i) => { const b = L[(i + 1) % L.length]; D.push(D[i] + Math.hypot(b[0] - p[0], b[1] - p[1])); }); const M = L; let j = 0;
    L = Array.from({ length: N }, (_, i) => { const d = i / N * D[M.length]; while (D[j + 1] < d) j++; const u = (d - D[j]) / (D[j + 1] - D[j] || 1), p = M[j], b = M[(j + 1) % M.length]; return [p[0] + (b[0] - p[0]) * u, p[1] + (b[1] - p[1]) * u]; });
    for (let k = 0; k < 5; k++) L = L.map((p, i) => { const b = L[(i + 1) % N], e = L[(i + N - 1) % N]; return [(p[0] * 2 + b[0] + e[0]) / 4, (p[1] * 2 + b[1] + e[1]) / 4]; });
    const X = L.map(p => p[0]), Y = L.map(p => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), k = Math.min(520 / (x1 - x0), 396 / (y1 - y0)), kx = Math.min(k * 1.25, 520 / (x1 - x0)), ky = Math.min(k * 1.25, 396 / (y1 - y0));
    return L.map(p => [W / 2 + (p[0] - (x0 + x1) / 2) * kx, H / 2 + (p[1] - (y0 + y1) / 2) * ky]);
  }
  const inside = (L, x, y) => { let c = false; for (let i = 0, j = N - 1; i < N; j = i++) { const a = L[i], b = L[j]; if (a[1] > y !== b[1] > y && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const room = (L, x, y) => Math.min(...L.map(p => Math.hypot(p[0] - x, p[1] - y)));
  function places(L) {        // five spots inside the outline, far from each other
    const out = []; for (let k = 0; k < 5; k++) { let best = null, bs = -1; for (let i = 0; i < 90; i++) { const x = 60 + R() * 520, y = 50 + R() * 400; if (!inside(L, x, y)) continue; const e = room(L, x, y), d = Math.min(200, ...out.map(o => Math.hypot(o[0] - x, o[1] - y))), s = Math.min(e, 60) + d * .8; if (s > bs) { bs = s; best = [x, y, clamp(e * 1.15, 34, 74)]; } } out.push(best || [W / 2, H / 2, 40]); } return out.sort(() => R() - .5);
  }

  window.Drawing = function (cv) {
    const g = cv.getContext('2d'), mouse = { x: 0, y: 0, vx: 0, vy: 0, a: 0, on: false }, still = matchMedia('(prefers-reduced-motion: reduce)');
    let L = form(), P = places(L), next = CHANGE, t = 0, last = 0, wave = null;
    const line = L.map(p => ({ x: p[0], y: p[1], vx: 0, vy: 0, tx: p[0], ty: p[1], at: 0 })), pen = noise(77);
    const patch = P.map((p, i) => ({ x: p[0], y: p[1], r: p[2], vx: 0, vy: 0, tx: p[0], ty: p[1], tr: p[2], glow: 0, c: COLOURS[i], at: 0 })), dots = [];
    const seat = (d, k) => { const p = P[k]; for (let i = 0; i < 12; i++) { d.tx = p[0] + gauss() * p[2] * .5; d.ty = p[1] + gauss() * p[2] * .5; if (inside(L, d.tx, d.ty) && room(L, d.tx, d.ty) > 9) return; } d.tx = p[0]; d.ty = p[1]; };
    patch.forEach((_, k) => { for (let i = 0; i < DOTS; i++) { const d = { k, r: 3.6 + R() * 2, vx: 0, vy: 0, hit: 0, s: .7 + R() * .7, at: 0 }; seat(d, k); d.x = d.tx; d.y = d.ty; dots.push(d); } });
    const walk = { x: patch[0].x, y: patch[0].y, vx: 0, vy: 0, k: 0, stay: 3, a: 0, tr: [] };

    function change(x, y) {
      L = form(); P = places(L); next = CHANGE + R() * 4; wave = { x, y, t: 0 }; const when = q => t + Math.hypot(q.x - x, q.y - y) / 420;
      // start the new outline at the point nearest to the old one, so the line slides instead of crossing itself
      let o = 0, bd = 1e12; for (let s = 0; s < N; s += 2) { let d = 0; for (let i = 0; i < N; i += 5) { const a = L[(i + s) % N]; d += (a[0] - line[i].x) ** 2 + (a[1] - line[i].y) ** 2; } if (d < bd) { bd = d; o = s; } }
      line.forEach((q, i) => { q.nx = L[(i + o) % N][0]; q.ny = L[(i + o) % N][1]; q.at = when(q); }); patch.forEach((q, k) => { q.nx = P[k][0]; q.ny = P[k][1]; q.nr = P[k][2]; q.at = when(q); }); dots.forEach(d => { const s = { tx: 0, ty: 0 }; seat(s, d.k); d.nx = s.tx; d.ny = s.ty; d.at = when(d); });
    }
    const settle = (q, dt, k, damp, w) => {
      if (q.at && t > q.at) { q.at = 0; q.tx = q.nx; q.ty = q.ny; if (q.nr) q.tr = q.nr; if (wave) { const dx = q.x - wave.x, dy = q.y - wave.y, d = Math.hypot(dx, dy) || 1; q.vx += dx / d * 150 * w; q.vy += dy / d * 150 * w; } }
      let ax = (q.tx - q.x) * k, ay = (q.ty - q.y) * k; if (mouse.a > .01) { const dx = q.x - mouse.x, dy = q.y - mouse.y, d = Math.hypot(dx, dy) || 1; if (d < PUSH) { const f = (1 - d / PUSH) ** 2 * mouse.a * w; ax += dx / d * f * 6200 + mouse.vx * f * 7; ay += dy / d * f * 6200 + mouse.vy * f * 7; } }
      const e = Math.exp(-damp * dt); q.vx = (q.vx + ax * dt) * e; q.vy = (q.vy + ay * dt) * e;
    };
    function step(dt) {
      t += dt; next -= dt; if (next < 0) change(120 + R() * 400, 100 + R() * 300); if (wave && (wave.t += dt) > 1.8) wave = null;
      mouse.a += ((mouse.on ? 1 : 0) - mouse.a) * Math.min(1, dt * 7); mouse.vx *= Math.exp(-dt * 8); mouse.vy *= Math.exp(-dt * 8);
      line.forEach((q, i) => { settle(q, dt, 26, 3.2, 1); const a = line[(i + 1) % N], b = line[(i + N - 1) % N], d = (q.x - q.tx), e = (q.y - q.ty); q.vx += ((a.x - a.tx + b.x - b.tx) / 2 - d) * 330 * dt + Math.sin(t * .8 + i * .13) * 5 * dt; q.vy += ((a.y - a.ty + b.y - b.ty) / 2 - e) * 330 * dt + Math.cos(t * .7 + i * .11) * 5 * dt; });
      patch.forEach((q, i) => { settle(q, dt, 14, 3.6, .55); q.vx += Math.sin(t * .5 + i * 2) * 7 * dt; q.vy += Math.cos(t * .43 + i * 3) * 7 * dt; q.r += (q.tr - q.r) * Math.min(1, dt * 2.5); q.glow += ((walk.k === i ? 1 : 0) - q.glow) * Math.min(1, dt * 2.2); });
      dots.forEach((q, i) => { settle(q, dt, 20 * q.s, 3.4, 1.15); q.vx += Math.sin(t * 1.1 + i) * 9 * dt; q.vy += Math.cos(t * .9 + i * 1.7) * 9 * dt; const d = Math.hypot(q.x - walk.x, q.y - walk.y); if (d < 24 && q.hit < .2) q.hit = 1; q.hit *= Math.exp(-dt * 1.6); });
      line.concat(patch, dots).forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; });
      // the wandering thought
      const p = patch[walk.k]; walk.stay -= dt; walk.a += dt * 2.1; if (walk.stay < 0) { let k; do k = R() * 5 | 0; while (k === walk.k); walk.k = k; walk.stay = 3.2 + R() * 2.6; }
      const rr = p.r * (.42 + .22 * Math.sin(walk.a * .37)), gx = p.x + Math.cos(walk.a) * rr, gy = p.y + Math.sin(walk.a * 1.13) * rr * .8, f = Math.exp(-dt * 4.5); let ax = (gx - walk.x) * 11, ay = (gy - walk.y) * 11; const m = Math.hypot(ax, ay), cap = 1150; if (m > cap) { ax *= cap / m; ay *= cap / m; }
      walk.vx = (walk.vx + ax * dt) * f; walk.vy = (walk.vy + ay * dt) * f; walk.x += walk.vx * dt; walk.y += walk.vy * dt; walk.tr.push([walk.x, walk.y]); if (walk.tr.length > 760) walk.tr.shift();
    }
    const smooth = pts => { const q = new Path2D(), n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; q.moveTo(...m(pts[n - 1], pts[0])); for (let i = 0; i < n; i++) q.quadraticCurveTo(pts[i][0], pts[i][1], ...m(pts[i], pts[(i + 1) % n])); q.closePath(); return q; };
    function draw() {
      g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H); const C = line.map(q => [q.x, q.y]), body = smooth(C);
      g.save(); g.translate(7, 6); g.fillStyle = WASH; g.fill(body, 'evenodd'); g.restore();                                    // colour printed a little beside the line
      patch.forEach((q, i) => { g.fillStyle = q.c; [[1, .13], [.68, .18], [.36, .27]].forEach(([k, a], j) => { g.globalAlpha = a * (.8 + .5 * q.glow); g.beginPath(); for (let u = 0; u <= 40; u++) { const an = u / 40 * TAU, r = q.r * k * (1 + .06 * q.glow) * (1 + .05 * Math.sin(an * 2 + i * 2 + t * .3) + .04 * Math.sin(an * 3 - i + t * .23 + j)); g.lineTo(q.x + Math.cos(an) * r, q.y + Math.sin(an) * r); } g.closePath(); g.fill(); }); }); g.globalAlpha = 1;
      g.strokeStyle = INK; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 1.1; const T = walk.tr, B = 10; for (let b = 0; b < B; b++) { const i0 = Math.floor(b / B * T.length), i1 = Math.floor((b + 1) / B * T.length); g.globalAlpha = Math.pow((b + 1) / B, 1.5) * .85; g.beginPath(); for (let i = i0; i <= i1 && i < T.length; i += 3) i === i0 ? g.moveTo(...T[i]) : g.lineTo(...T[i]); if (T[i1]) g.lineTo(...T[i1]); g.stroke(); } g.globalAlpha = 1;
      dots.forEach(d => { g.beginPath(); g.arc(d.x, d.y, d.r * (1 + .5 * d.hit), 0, TAU); g.fillStyle = patch[d.k].c; g.fill(); g.lineWidth = 1.3; g.stroke(); });
      const out = [], inn = []; C.forEach((p, i) => { const a = C[(i + 1) % N], b = C[(i + N - 1) % N], dx = a[0] - b[0], dy = a[1] - b[1], d = Math.hypot(dx, dy) || 1, q = i / N * TAU, w = 1.15 + .75 * pen(Math.cos(q) * 1.8 + 4, Math.sin(q) * 1.8 + 4) * 1.6; out.push([p[0] + dy / d * w, p[1] - dx / d * w]); inn.push([p[0] - dy / d * w, p[1] + dx / d * w]); });
      const nib = new Path2D(); nib.addPath(smooth(out)); nib.addPath(smooth(inn.reverse())); g.fillStyle = INK; g.fill(nib, 'nonzero');            // the pen line, thicker and thinner like a nib
      if (wave) [0, .16].forEach(d => { const u = wave.t - d; if (u <= 0) return; g.globalAlpha = Math.max(0, 1 - u / 1.3) * .8; g.lineWidth = 1.3; g.beginPath(); g.arc(wave.x, wave.y, u * 420, 0, TAU); g.stroke(); }); g.globalAlpha = 1;
      g.beginPath(); g.arc(walk.x, walk.y, 5.5, 0, TAU); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 2; g.stroke();
    }
    const size = () => { const d = Math.min(2, devicePixelRatio || 1), w = Math.round(cv.clientWidth * d); if (w && cv.width !== w) { cv.width = w; cv.height = Math.round(w * H / W); return true; } };
    const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }; let mt = 0;
    cv.addEventListener('pointermove', e => { const [x, y] = at(e), dt = Math.max(.008, (e.timeStamp - mt) / 1000); mt = e.timeStamp; if (mouse.on) { mouse.vx = clamp((x - mouse.x) / dt, -900, 900) * .4 + mouse.vx * .6; mouse.vy = clamp((y - mouse.y) / dt, -900, 900) * .4 + mouse.vy * .6; } mouse.x = x; mouse.y = y; mouse.on = true; });
    ['pointerleave', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { mouse.on = false; })); cv.addEventListener('click', e => { change(...at(e)); if (still.matches) { for (let i = 0; i < 500; i++) step(1 / 60); draw(); } });
    for (let i = 0; i < 700; i++) { next = 9; step(1 / 60); }
    let debt = 0; (function loop(now) { if (!cv.isConnected) return; requestAnimationFrame(loop); const dt = Math.min(.05, ((now || 0) - last) / 1000); last = now || 0; const fresh = size(); if (!cv.width) return; const b = cv.getBoundingClientRect(); if (!fresh && (document.hidden || b.bottom < 0 || b.top > innerHeight)) return; if (still.matches) { if (fresh) draw(); return; } debt += dt; while (debt > 1 / 120) { step(1 / 120); debt -= 1 / 120; } draw(); })();
    return { step, draw, change, mouse };
  };
})();
