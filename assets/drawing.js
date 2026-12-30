/* drawing.js: the two animated drawings of the projects. Plain canvas, no library. Drawing(room, mind) takes the two canvases.
   Room: a mouse explores a box. Each patch is the place where one group of cells fires, each dot is a spike.
   Mind: the same path in a space of thoughts, where neighbouring thoughts are related.
   At regular beeps, as in a thought-sampling experiment, the current thought is written down. The thoughts are invented. */
(function () {
  // c d: the two colours of the patch, x y r: place and size of the patch in the box, w: thoughts, in the order they come to mind
  const THEMES = [
    { c: '#6f93cc', d: '#b49be0', x: -.5, y: -.5, r: .4, w: [['my last birthday', 'chocolate cake', 'the candles'], ['a surprise party', 'old friends', 'dancing']] },
    { c: '#e0675b', d: '#f2b05e', x: .5, y: -.44, r: .36, w: [['dinner tonight', 'too much garlic', 'tomato sauce'], ['the market', 'ripe peaches', 'fresh bread']] },
    { c: '#ecc94b', d: '#a9d08a', x: .04, y: .04, r: .32, w: [['the exam tomorrow', 'chapter four', 'strong coffee'], ['the library', 'one more page', 'so tired']] },
    { c: '#4cc0a4', d: '#7cc0ea', x: -.5, y: .52, r: .38, w: [['going to the sea', 'cold water', 'salt on my skin'], ['the ferry', 'seagulls', 'sunburn']] },
    { c: '#f0a5a2', d: '#c79be0', x: .54, y: .5, r: .36, w: [['that song again', 'the chorus', 'humming'], ['guitar practice', 'sore fingers', 'a wrong note']] }
  ];
  const BEEP = 2.6, KEEP = 26, LIFE = 22;                       // seconds: between two thoughts, of path shown, before a group of thoughts fades
  const INK = '#16161a', SHELL = '#eceff4', FUR = '#f3f2f1';
  const L = { W: 440, H: 412, box: { x: 220, y: 200, r: 158 }, mind: { x: 220, y: 206, w: 196, h: 162 }, word: 22 };        // the same size as the drawing of a blog post
  const TAU = Math.PI * 2, R = Math.random, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), gauss = () => Math.sqrt(-2 * Math.log(1 - R())) * Math.cos(TAU * R());
  const norm = (x, y, n) => Math.pow(Math.pow(Math.abs(x), n) + Math.pow(Math.abs(y), n), 1 / n), turn = a => Math.atan2(Math.sin(a), Math.cos(a));

  window.Drawing = function (cvRoom, cvMind) {
    const both = [cvRoom, cvMind], still = matchMedia('(prefers-reduced-motion: reduce)');
    const S = { t: 0, n: 12, x: -.4, y: -.4, h: .6, sp: .3, a: 0, k: 0, stay: 8, gx: -.4, gy: -.4, turn: 0, beep: 1.2, last: -1, trail: [], spikes: [], rings: [], glow: THEMES.map(() => 0), train: THEMES.map(() => -1), said: THEMES.map(() => []) };
    let g, aim = null;
    const room = (x, y) => [L.box.x + x * L.box.r, L.box.y + y * L.box.r];
    const mind = (x, y) => { const a = 1.62 + .22 * Math.sin(x * 1.5 + .4), c = Math.cos(a), s = Math.sin(a); return [L.mind.x + (x * c - y * s) * L.mind.w, L.mind.y + (x * s + y * c) * L.mind.h]; };   // the same places, arranged differently

    function step(dt) {
      S.t += dt; S.n = 2.2 + 16 * Math.pow(.5 + .5 * Math.cos(S.t * .16), 3);                       // the walls: square, then round, then square
      // where to go: stay around one patch, then leave for another
      S.stay -= dt; S.turn -= dt;
      if (S.stay < 0) { let k; do k = R() * 5 | 0; while (k === S.k); S.k = k; S.stay = 8 + R() * 5; S.turn = 0; }
      const f = THEMES[S.k];
      if (S.turn < 0) { S.turn = .6 + R() * 1.1; const a = R() * TAU, d = f.r * (.35 + .8 * R()); S.gx = f.x + Math.cos(a) * d; S.gy = f.y + Math.sin(a) * d; }
      // turn gradually towards the goal, or towards the cursor
      const dx = (aim ? aim[0] : S.gx) - S.x, dy = (aim ? aim[1] : S.gy) - S.y, d = Math.hypot(dx, dy), err = turn(Math.atan2(dy, dx) - S.h);
      S.h += clamp(err * 4, -3.4, 3.4) * dt + gauss() * .17 * Math.sqrt(dt);
      S.sp += (Math.min(.5, .1 + d * 1.5) * (Math.abs(err) > 1.8 ? .55 : 1) * (aim && d < .05 ? 0 : 1) - S.sp) * Math.min(1, dt * 4);
      S.x += Math.cos(S.h) * S.sp * dt; S.y += Math.sin(S.h) * S.sp * dt;
      const q = norm(S.x, S.y, S.n); if (q > .87) { S.x *= .87 / q; S.y *= .87 / q; }
      if (S.sp > .06) S.a += turn(S.h - S.a) * Math.min(1, dt * 7);
      const p = S.trail[S.trail.length - 1]; if (!p || Math.hypot(p[0] - S.x, p[1] - S.y) > .012) S.trail.push([S.x, S.y, S.t]);
      while (S.trail.length && S.t - S.trail[0][2] > KEEP) S.trail.shift();
      // the cells of a patch fire more when the mouse is close to its centre
      let near = 0, best = 9;
      THEMES.forEach((p, i) => {
        const d = Math.hypot(p.x - S.x, p.y - S.y), rate = Math.exp(-d * d / (2 * (p.r * .5) ** 2));
        if (d / p.r < best) { best = d / p.r; near = i; }
        S.glow[i] += (rate - S.glow[i]) * Math.min(1, dt * 4);
        if (S.sp > .05 && R() < rate * dt * 9) S.spikes.push([S.x + gauss() * .014, S.y + gauss() * .014, i, S.t]);
      });
      while (S.spikes.length && S.t - S.spikes[0][3] > KEEP + 6) S.spikes.shift();
      // a beep: the current thought is written down
      S.beep -= dt;
      if (S.beep < 0) {
        S.beep = BEEP; const jump = near !== S.last, all = THEMES[near].w;
        if (jump || S.said[near].length === 3) { S.train[near] = (S.train[near] + 1) % all.length; S.said[near] = []; }
        S.said[near].push([all[S.train[near]][S.said[near].length], S.t]); S.last = near; S.rings.push([S.x, S.y, S.t]);
      }
      S.rings = S.rings.filter(r => S.t - r[2] < 1.2);
    }

    const wall = (r, down) => { const p = new Path2D(); for (let i = 0; i <= 200; i++) { const c = Math.cos(i / 200 * TAU), s = Math.sin(i / 200 * TAU), k = r / norm(c, s, S.n); p.lineTo(L.box.x + c * k, L.box.y + s * k + (down || 0)); } p.closePath(); return p; };
    const disc = (x, y, r, fill, line) => { g.beginPath(); g.arc(x, y, r, 0, TAU); if (fill) { g.fillStyle = fill; g.fill(); } if (line) { g.strokeStyle = INK; g.lineWidth = line; g.stroke(); } };
    // a patch: three rings, each running from one colour to the other and back. It is painted once, on its own small canvas, then copied into every image: painting it each time would slow the animation down
    const RINGS = [[1, .17], [.68, .26], [.36, .4]], FULL = 1.45, MIND = 72;
    const paint = (p, map, r) => {
      const k = map.k, R = Math.ceil(r * k) + 2, c = p[map.id] || (p[map.id] = document.createElement('canvas')), q = c.getContext('2d');
      if (c.width !== R * 2) c.width = c.height = R * 2; else q.clearRect(0, 0, R * 2, R * 2);
      RINGS.forEach(([m, o], i) => { let f = p.c; if (q.createConicGradient) { f = q.createConicGradient(i * 1.9 + p.x * 3 + S.t * .12, R, R); [p.c, p.d, p.c].forEach((v, n) => f.addColorStop(n / 2, v)); } q.globalAlpha = o * FULL; q.fillStyle = f; q.beginPath(); q.arc(R, R, r * k * m, 0, TAU); q.fill(); });
    };
    const patch = (x, y, p, map, scale, a) => { const c = p[map.id], w = c.width / map.k * scale; g.globalAlpha = Math.min(1, a / FULL); g.drawImage(c, x - w / 2, y - w / 2, w, w); g.globalAlpha = 1; };
    const ROOM = { id: 'inRoom', cv: cvRoom, k: 0, r: p => p.r * L.box.r }, THOUGHT = { id: 'inMind', cv: cvMind, k: 0, r: () => MIND };
    let turnOf = 0;                                               // the colours turn slowly: one patch is painted again at each image
    const path = (map, a) => { g.globalAlpha = a; g.strokeStyle = INK; g.lineWidth = 1.25; g.beginPath(); S.trail.forEach(q => g.lineTo(...map(q[0], q[1]))); g.stroke(); g.globalAlpha = 1; };
    const rings = map => { S.rings.forEach(r => { const u = S.t - r[2]; g.globalAlpha = .7 * (1 - u / 1.2); disc(...map(r[0], r[1]), 6 + u * 36, null, 1.1); }); g.globalAlpha = 1; };
    const text = (s, x, y, size, a) => { g.globalAlpha = a; g.font = size + 'px "Crimson Text", Georgia, serif'; g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 4; g.strokeText(s, x, y); g.fillStyle = INK; g.fillText(s, x, y); g.globalAlpha = 1; };
    function mouse(size) {
      const w = Math.sin(S.t * 11) * 5 * Math.min(1, S.sp * 3), b = new Path2D('M35,0 C26,-13 8,-17 -8,-16 C-28,-15 -29,15 -8,16 C8,17 26,13 35,0 Z');
      g.save(); g.translate(...room(S.x, S.y)); g.rotate(S.a); g.scale(size, size);
      g.strokeStyle = INK; g.lineWidth = 2; g.beginPath(); g.moveTo(-21, 0); g.bezierCurveTo(-38, w, -48, -w * 2, -64, w * 1.4); g.stroke();
      g.fillStyle = FUR; g.fill(b); g.stroke(b); [-12, 12].forEach(y => disc(10, y, 7, '#e4dfdd', 2)); g.restore();
    }
    const start = cv => { g = cv.getContext('2d'); g.setTransform(cv.width / L.W, 0, 0, cv.height / L.H, 0, 0); g.clearRect(0, 0, L.W, L.H); g.lineJoin = g.lineCap = 'round'; g.textAlign = 'center'; };
    function drawRoom() {
      start(cvRoom);
      const r = L.box.r, floor = wall(r); g.strokeStyle = INK; g.lineWidth = 1.8; g.fillStyle = SHELL; [wall(r + 10, 11), wall(r + 8)].forEach(p => { g.fill(p); g.stroke(p); });
      g.fillStyle = '#fff'; g.fill(floor); g.save(); g.clip(floor);
      THEMES.forEach((p, k) => patch(...room(p.x, p.y), p, ROOM, 1, .85 + .6 * S.glow[k])); path(room, .9);
      S.spikes.forEach(q => { g.globalAlpha = clamp((KEEP + 6 - S.t + q[3]) / 8, 0, 1); disc(...room(q[0], q[1]), 2.8, THEMES[q[2]].c, .8); }); g.globalAlpha = 1;
      g.restore(); g.strokeStyle = INK; g.lineWidth = 1.8; g.stroke(floor); rings(room); mouse(.6);
    }
    function drawMind() {
      start(cvMind);
      THEMES.forEach((p, k) => patch(...mind(p.x, p.y), p, THOUGHT, (66 + 6 * S.glow[k]) / MIND, .85 + .6 * S.glow[k])); path(mind, .35); rings(mind); disc(...mind(S.x, S.y), 5, '#fff', 1.8);
      THEMES.forEach((p, k) => {
        const said = S.said[k], [x, y] = mind(p.x, p.y); if (!said.length) return;
        const fade = clamp((LIFE - S.t + said[said.length - 1][1]) / 3, 0, 1);
        said.forEach(([w, t], i) => text(w, x, y + (i - .7) * L.word * 1.1, L.word, fade * clamp((S.t - t) * 2.5, 0, 1) * (k === S.last && i === said.length - 1 ? 1 : .7)));
      });
    }

    const views = [[ROOM, drawRoom], [THOUGHT, drawMind]], inSight = cv => { const b = cv.getBoundingClientRect(); return b.bottom > 0 && b.top < innerHeight; };
    const draw = all => { turnOf = (turnOf + 1) % THEMES.length; views.forEach(([map, show]) => { if (!map.k || (!all && !inSight(map.cv))) return; if (!still.matches) paint(THEMES[turnOf], map, map.r(THEMES[turnOf])); show(); }); };

    // drawn finer than the screen, then reduced by the browser: the lines stay smooth on every screen
    const size = () => {
      const d = devicePixelRatio || 1, fine = d < 2 ? d * 2 : 3; let fresh = false;
      views.forEach(([map]) => {
        const cv = map.cv, w = Math.round(cv.clientWidth * fine); if (!w || cv.width === w) return;
        L.word = clamp(16 * L.W / cv.clientWidth, 20, 27); cv.width = w; cv.height = Math.round(w * L.H / L.W); map.k = w / L.W;
        THEMES.forEach(p => paint(p, map, map.r(p))); fresh = true;
      });
      return fresh;
    };
    // the cursor leads the mouse, from either side
    const at = (cv, e) => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * L.W, (e.clientY - b.top) / b.height * L.H]; };
    cvRoom.addEventListener('pointermove', e => { const [x, y] = at(cvRoom, e), u = (x - L.box.x) / L.box.r, v = (y - L.box.y) / L.box.r; aim = Math.max(Math.abs(u), Math.abs(v)) < 1.05 ? [u, v] : null; });
    cvMind.addEventListener('pointermove', e => {
      const [x, y] = at(cvMind, e); aim = null;
      let best = 40; for (let i = -9; i <= 9; i++) for (let j = -9; j <= 9; j++) { const m = mind(i / 10, j / 10), d = Math.hypot(m[0] - x, m[1] - y); if (d < best) { best = d; aim = [i / 10, j / 10]; } }
    });
    both.forEach(cv => ['pointerleave', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { aim = null; })));

    for (let i = 0; i < 1500; i++) step(1 / 60);
    if (document.fonts) document.fonts.load('21px "Crimson Text"').then(() => { if (still.matches && g) draw(true); });
    let last = 0;
    (function loop(now) {
      if (!cvRoom.isConnected) return; requestAnimationFrame(loop);
      const dt = Math.min(.05, ((now || 0) - last) / 1000), fresh = size(), seen = both.some(inSight); last = now || 0;
      if (!cvRoom.clientWidth || (!fresh && (document.hidden || !seen))) return;
      if (still.matches) { if (fresh) draw(true); return; }
      step(dt); draw(fresh);
    })();
    return { step, draw };
  };
})();
