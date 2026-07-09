/* ═══════════════════════════════════════════════
   MERIDIANO — el calibre (canvas 2D generativo)
   Nada de imágenes: cada rueda, diente, espiral y
   aguja se dibuja con matemáticas. Relaciones de
   giro reales (1:60), hora local de verdad.
   Dos instancias: hero (armado, latiendo) y
   despiece (progreso 0→1 = desarmado→armado).
   ═══════════════════════════════════════════════ */

(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const INK = '#1c2333';
  const INK_SOFT = 'rgba(28,35,51,0.5)';
  const INK_FAINT = 'rgba(28,35,51,0.24)';
  const BRASS = 'rgba(201,160,78,0.2)';
  const BRASS_LINE = 'rgba(169,126,47,0.85)';
  const RUBY = '#a03040';
  const PORC = '#f4f1ea';
  const TAU = Math.PI * 2;

  /* oscilación del volante: 1.5 Hz visible, amplitud 150° */
  const BAL_FREQ = 1.5;
  const BAL_AMP = (150 * Math.PI) / 180;

  const easeC = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  /* ── primitivas ── */

  function gearPath(ctx, r, teeth, toothDepth) {
    const root = r - toothDepth;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * TAU;
      const a1 = ((i + 0.38) / teeth) * TAU;
      const a2 = ((i + 0.5) / teeth) * TAU;
      const a3 = ((i + 0.88) / teeth) * TAU;
      if (i === 0) ctx.moveTo(Math.cos(a0) * r, Math.sin(a0) * r);
      ctx.arc(0, 0, r, a0, a1);
      ctx.lineTo(Math.cos(a2) * root, Math.sin(a2) * root);
      ctx.arc(0, 0, root, a2, a3);
      ctx.lineTo(Math.cos((i + 1) / teeth * TAU) * r, Math.sin((i + 1) / teeth * TAU) * r);
    }
    ctx.closePath();
  }

  function drawWheel(ctx, x, y, r, teeth, rot, opts = {}) {
    const { spokes = 4, jewel = true, brass = true, depth = r * 0.14 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    /* disco dentado */
    gearPath(ctx, r, teeth, depth);
    if (brass) { ctx.fillStyle = BRASS; ctx.fill(); }
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    /* rim interior */
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.66, 0, TAU);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.stroke();
    /* ventanas entre rayos */
    const rIn = r * 0.2, rOut = r * 0.62;
    for (let k = 0; k < spokes; k++) {
      const g = 0.16; /* medio-ancho del rayo en fracción de segmento */
      const a0 = (k / spokes + g) * TAU;
      const a1 = ((k + 1) / spokes - g) * TAU;
      ctx.beginPath();
      ctx.arc(0, 0, rOut, a0, a1);
      ctx.arc(0, 0, rIn, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = PORC;
      ctx.fill();
      ctx.strokeStyle = INK_FAINT;
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }
    /* cubo + rubí */
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.14, 0, TAU);
    ctx.fillStyle = 'rgba(201,160,78,0.4)';
    ctx.fill();
    ctx.strokeStyle = BRASS_LINE;
    ctx.lineWidth = 1;
    ctx.stroke();
    if (jewel) {
      ctx.beginPath();
      ctx.arc(0, 0, Math.max(r * 0.05, 2.2), 0, TAU);
      ctx.fillStyle = RUBY;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEscape(ctx, x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    const N = 15;
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const a = (i / N) * TAU;
      const aTip = a + 0.16;
      const aRoot = ((i + 1) / N) * TAU;
      const p0 = [Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78];
      const p1 = [Math.cos(aTip) * r, Math.sin(aTip) * r];
      if (i === 0) ctx.moveTo(p0[0], p0[1]);
      ctx.lineTo(p1[0], p1[1]);
      ctx.lineTo(Math.cos(aRoot) * r * 0.78, Math.sin(aRoot) * r * 0.78);
    }
    ctx.closePath();
    ctx.fillStyle = BRASS;
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, TAU);
    ctx.fillStyle = PORC;
    ctx.fill();
    ctx.strokeStyle = INK_SOFT;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 2.4, 0, TAU);
    ctx.fillStyle = RUBY;
    ctx.fill();
    ctx.restore();
  }

  function drawPallet(ctx, x, y, rock) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rock - 1.1); /* la horquilla apunta a la rueda de escape */
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    /* cuerpo del áncora */
    ctx.beginPath();
    ctx.moveTo(0, 26);
    ctx.lineTo(0, 0);
    ctx.moveTo(-16, -8);
    ctx.quadraticCurveTo(0, -16, 16, -8);
    ctx.stroke();
    /* paletas (rubíes) */
    [[-16, -8, -0.5], [16, -8, 0.5]].forEach(([px, py, pa]) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(pa);
      ctx.fillStyle = RUBY;
      ctx.fillRect(-1.8, -5, 3.6, 10);
      ctx.restore();
    });
    ctx.beginPath();
    ctx.arc(0, 26, 2.2, 0, TAU);
    ctx.fillStyle = RUBY;
    ctx.fill();
    ctx.restore();
  }

  function drawBalance(ctx, x, y, r, ang, breathe) {
    ctx.save();
    ctx.translate(x, y);
    /* espiral (respira con la oscilación) */
    ctx.save();
    ctx.rotate(ang * 0.12);
    ctx.beginPath();
    const turns = 3.4, steps = 90;
    for (let i = 0; i <= steps; i++) {
      const p = i / steps;
      const a = p * turns * TAU;
      const rr = (0.12 + p * 0.34) * r * (1 + breathe * 0.05);
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 0.9;
    ctx.stroke();
    ctx.restore();
    /* aro y rayos */
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = BRASS_LINE;
    ctx.lineWidth = 3.2;
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r, 0); ctx.lineTo(r, 0);
    ctx.moveTo(0, -r * 0.25); ctx.lineTo(0, r * 0.25);
    ctx.stroke();
    /* tornillos de regulación en el aro */
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU + 0.26;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r, Math.sin(a) * r, 1.8, 0, TAU);
      ctx.fillStyle = INK;
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, TAU);
    ctx.fillStyle = RUBY;
    ctx.fill();
    ctx.restore();
  }

  function drawPlate(ctx, r) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fillStyle = 'rgba(28,35,51,0.035)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.94, 0, TAU);
    ctx.strokeStyle = INK_FAINT;
    ctx.lineWidth = 0.8;
    ctx.stroke();
    /* tornillos perimetrales */
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU + 0.2;
      const px = Math.cos(a) * r * 0.88, py = Math.sin(a) * r * 0.88;
      ctx.beginPath();
      ctx.arc(px, py, 3.4, 0, TAU);
      ctx.strokeStyle = INK_SOFT;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(px - 2.2, py); ctx.lineTo(px + 2.2, py);
      ctx.stroke();
    }
  }

  function drawBridge(ctx, pts, stripes) {
    /* puente: forma suave por puntos + rayas de Ginebra */
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      const [x, y, cx, cy] = pts[i];
      if (cx !== undefined) ctx.quadraticCurveTo(cx, cy, x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(244,241,234,0.55)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    if (stripes) {
      ctx.clip();
      ctx.strokeStyle = 'rgba(169,126,47,0.16)';
      ctx.lineWidth = 4;
      for (let s = -14; s < 15; s++) {
        ctx.beginPath();
        ctx.moveTo(s * 12 - 200, -200);
        ctx.lineTo(s * 12 + 60, 200);
        ctx.stroke();
      }
      /* rubí del puente */
      ctx.beginPath();
      ctx.arc(pts[0][0] * 0.55 + pts[2][0] * 0.45, pts[0][1] * 0.55 + pts[2][1] * 0.45, 3, 0, TAU);
      ctx.fillStyle = RUBY;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawChapter(ctx, r) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.strokeStyle = INK_SOFT;
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let m = 0; m < 60; m++) {
      const a = (m / 60) * TAU;
      const major = m % 5 === 0;
      const r0 = r - (major ? 12 : 6);
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.strokeStyle = major ? INK : INK_FAINT;
      ctx.lineWidth = major ? 1.6 : 0.9;
      ctx.stroke();
    }
  }

  function drawHands(ctx, now) {
    const s = now.getSeconds() + now.getMilliseconds() / 1000;
    const m = now.getMinutes() + s / 60;
    const h = (now.getHours() % 12) + m / 60;
    const aS = (s / 60) * TAU - Math.PI / 2;
    const aM = (m / 60) * TAU - Math.PI / 2;
    const aH = (h / 12) * TAU - Math.PI / 2;
    ctx.lineCap = 'round';
    /* hora */
    ctx.save();
    ctx.rotate(aH);
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(102, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.restore();
    /* minuto */
    ctx.save();
    ctx.rotate(aM);
    ctx.beginPath();
    ctx.moveTo(-20, 0);
    ctx.lineTo(156, 0);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
    /* segundero azulado con contrapeso */
    ctx.save();
    ctx.rotate(aS);
    ctx.beginPath();
    ctx.moveTo(-38, 0);
    ctx.lineTo(166, 0);
    ctx.strokeStyle = RUBY;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-24, 0, 5, 0, TAU);
    ctx.strokeStyle = RUBY;
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, 4.2, 0, TAU);
    ctx.fillStyle = INK;
    ctx.fill();
  }

  /* ── partes con posición y profundidad de despiece ──
     explodeY: desplazamiento vertical cuando está desarmado
     stage: a qué etiqueta pertenece (0 platina..4 esfera) */
  /* posiciones calculadas para que los dientes engranen sin solapar:
     dist(centros) ≈ r1 + r2 − profundidad de diente */
  const PARTS = [
    { stage: 0, explodeY: 250, draw: (ctx, st) => drawPlate(ctx, 195) },
    { stage: 1, explodeY: 130, draw: (ctx, st) => {
        drawWheel(ctx, -112, -34, 72, 72, st.slow, { spokes: 5 });          /* barrilete */
        drawWheel(ctx, 0, 0, 52, 60, st.min, { spokes: 4 });                /* centro */
        drawWheel(ctx, 80, 28, 36, 44, -st.third, { spokes: 3 });           /* tercera */
        drawWheel(ctx, 136, -28, 30, 36, st.sec, { spokes: 3 });            /* segundera */
      } },
    { stage: 2, explodeY: 0, draw: (ctx, st) => {
        drawEscape(ctx, 96, -88, 20, st.escape);
        drawPallet(ctx, 52, -108, st.rock);
        drawBalance(ctx, -20, -122, 46, st.bal, st.breathe);
      } },
    { stage: 3, explodeY: -130, draw: (ctx, st) => {
        /* puente de barrilete: riñón periférico izquierdo */
        drawBridge(ctx, [
          [-178, -60], [-96, -118, -150, -110], [-38, -66, -52, -92],
          [-92, -10, -50, -34], [-168, -6, -140, 8],
        ], true);
        /* puente del tren: pieza baja derecha */
        drawBridge(ctx, [
          [34, 82], [122, 62, 78, 92], [168, -6, 158, 36],
          [122, -26, 148, -34], [78, 60, 96, 10],
        ], true);
      } },
    { stage: 4, explodeY: -250, draw: (ctx, st) => {
        drawChapter(ctx, 176);
        drawHands(ctx, st.now);
      } },
  ];

  /* ── motor ── */
  function createEngine(canvas, mode) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, dpr = 1;
    let cx = 0, cy = 0, scale = 1;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    let progress = mode === 'hero' ? 1 : 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      const wide = W / H > 1.05;
      if (mode === 'hero') {
        cx = wide ? W * 0.72 : W * 0.5;
        cy = wide ? H * 0.5 : H * 0.22;
        scale = Math.min(W, H) / (wide ? 510 : 760);
      } else {
        cx = wide ? W * 0.62 : W * 0.5;
        cy = H * 0.5;
        scale = Math.min(W * (wide ? 0.5 : 0.92), H * 0.92) / 560;
      }
    }

    function state(tSec) {
      const assembled = progress > 0.97;
      const run = mode === 'hero' || assembled;
      const phase = Math.sin(TAU * BAL_FREQ * tSec);
      const now = new Date();
      const s = now.getSeconds() + now.getMilliseconds() / 1000;
      const m = now.getMinutes() + s / 60;
      return {
        now,
        bal: run && !reduceMotion ? phase * BAL_AMP : 0.4,
        breathe: run && !reduceMotion ? phase : 0,
        rock: run && !reduceMotion ? Math.tanh(phase * 3) * 0.16 : 0.1,
        escape: run && !reduceMotion ? (Math.floor(tSec * BAL_FREQ * 2) + easeC(Math.min(1, (tSec * BAL_FREQ * 2) % 1 * 3)) ) / 15 / 2 * TAU : 0.1,
        sec: (s / 60) * TAU,
        third: (s / 60) * TAU * 0.4 + 0.3,
        min: (m / 60) * TAU,
        slow: (m / 60) * TAU * 0.12 + 0.8,
      };
    }

    function render(tSec) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const st = state(tSec);
      ctx.translate(cx + mouse.sx * 10, cy + mouse.sy * 8);
      ctx.scale(scale, scale);
      for (const part of PARTS) {
        const i = part.stage;
        const t0 = i * 0.19;
        const lp = progress <= t0 ? 0 : progress >= t0 + 0.22 ? 1 : (progress - t0) / 0.22;
        const e = easeC(lp);
        const oy = part.explodeY * (1 - e);
        const alpha = 0.25 + e * 0.75;
        ctx.save();
        ctx.translate(mouse.sx * i * 2.4, oy + mouse.sy * i * 2);
        ctx.globalAlpha = mode === 'hero' ? 1 : alpha;
        part.draw(ctx, st);
        ctx.restore();
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    return {
      render, resize,
      setMouse(x, y) { mouse.x = x; mouse.y = y; },
      lerpMouse() { mouse.sx += (mouse.x - mouse.sx) * 0.06; mouse.sy += (mouse.y - mouse.sy) * 0.06; },
      setProgress(p) { progress = p; },
      getProgress: () => progress,
    };
  }

  /* ── instancias + loop ── */
  const heroCanvas = document.getElementById('movt');
  const explodeCanvas = document.getElementById('explode');
  const engines = [];
  let heroEngine = null, explodeEngine = null;

  if (heroCanvas) {
    heroEngine = createEngine(heroCanvas, 'hero');
    engines.push({ el: heroCanvas.closest('section'), eng: heroEngine, active: true });
  }
  if (explodeCanvas) {
    explodeEngine = createEngine(explodeCanvas, 'explode');
    engines.push({ el: explodeCanvas.closest('section'), eng: explodeEngine, active: false });
  }

  window.addEventListener('pointermove', (e) => {
    const mx = (e.clientX / window.innerWidth - 0.5) * 2;
    const my = (e.clientY / window.innerHeight - 0.5) * 2;
    engines.forEach(({ eng }) => eng.setMouse(mx, my));
  }, { passive: true });

  const t0 = performance.now();
  let rafId = 0;
  let running = false;

  function frame() {
    rafId = requestAnimationFrame(frame);
    const t = (performance.now() - t0) / 1000;
    let any = false;
    engines.forEach((rec) => {
      if (rec.active) {
        rec.eng.lerpMouse();
        rec.eng.render(t);
        any = true;
      }
    });
    if (!any) { cancelAnimationFrame(rafId); running = false; }
  }
  function wake() {
    if (!running && !reduceMotion) { running = true; frame(); }
  }

  engines.forEach((rec) => {
    new IntersectionObserver(([en]) => {
      rec.active = en.isIntersecting && !document.hidden;
      if (rec.active) wake();
    }, { threshold: 0 }).observe(rec.el);
  });
  document.addEventListener('visibilitychange', () => {
    engines.forEach((rec) => {
      const r = rec.el.getBoundingClientRect();
      rec.active = !document.hidden && r.bottom > 0 && r.top < window.innerHeight;
    });
    wake();
  });

  if (reduceMotion) {
    /* un solo cuadro estático, armado */
    if (explodeEngine) explodeEngine.setProgress(1);
    engines.forEach(({ eng }) => eng.render(0.4));
  } else {
    wake();
  }

  /* hooks para main.js y QA */
  window.__movt = {
    hero: heroEngine,
    explode: explodeEngine,
    renderOnce() {
      const t = (performance.now() - t0) / 1000;
      engines.forEach(({ eng }) => eng.render(t));
    },
  };
})();
