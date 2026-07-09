/* ═══════════════════════════════════════════════
   MERIDIANO — interfaz y motion
   Reloj real en el header, reveal por carácter
   ligado al scroll, despiece pinneado, contadores.
   ═══════════════════════════════════════════════ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;
const hasGsap = typeof gsap !== 'undefined';

if (!hasGsap) {
  document.querySelectorAll('[data-reveal], .hero-sub, .hero-cta, .hero-foot, .watch-info').forEach((el) => {
    el.style.opacity = 1; el.style.transform = 'none';
  });
  document.querySelectorAll('.line-inner').forEach((el) => (el.style.transform = 'none'));
  const l = document.getElementById('loader');
  if (l) l.remove();
}

if (hasGsap) gsap.registerPlugin(ScrollTrigger);
if (hasGsap && !reduceMotion) document.documentElement.classList.add('js');

/* ─────────── RELOJ DEL HEADER (hora real) ─────────── */

const headerClock = document.getElementById('headerClock');
function tickClock() {
  const d = new Date();
  headerClock.textContent = [d.getHours(), d.getMinutes(), d.getSeconds()]
    .map((n) => String(n).padStart(2, '0')).join(':');
}
tickClock();
setInterval(tickClock, 1000);

/* ─────────── HEADER ─────────── */

const header = document.getElementById('siteHeader');
window.addEventListener('scroll', () => {
  header.classList.toggle('is-scrolled', window.scrollY > 80);
}, { passive: true });

/* ─────────── MANIFIESTO: reveal por carácter ligado al scroll ─────────── */

const creedText = document.getElementById('creedText');
(function splitChars() {
  const text = creedText.textContent.replace(/\s+/g, ' ').trim();
  creedText.textContent = '';
  text.split(' ').forEach((word, wi, arr) => {
    const w = document.createElement('span');
    w.style.display = 'inline-block';
    w.style.whiteSpace = 'pre';
    for (const c of word) {
      const s = document.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      w.appendChild(s);
    }
    creedText.appendChild(w);
    if (wi < arr.length - 1) creedText.appendChild(document.createTextNode(' '));
  });
})();

if (hasGsap && !reduceMotion) {
  const chars = creedText.querySelectorAll('.ch');
  ScrollTrigger.create({
    trigger: '.creed',
    start: 'top 78%',
    end: 'center 42%',
    scrub: 0.4,
    onUpdate(self) {
      const p = self.progress;
      const n = chars.length;
      chars.forEach((c, i) => {
        const local = Math.max(0, Math.min(1, (p - i / n) * n * 0.35 + 0.5));
        c.style.opacity = 0.14 + local * 0.86;
      });
    },
  });
}

/* ─────────── DESPIECE DEL CALIBRE (pin + scrub) ─────────── */

const labels = document.querySelectorAll('.clabel');
const badge = document.getElementById('calibreBadge');
const calibreState = document.getElementById('calibreState');

function applyCalibre(p) {
  if (window.__movt && window.__movt.explode) window.__movt.explode.setProgress(p);
  labels.forEach((l) => {
    const i = +l.dataset.stage;
    const t0 = i * 0.19;
    l.classList.toggle('is-on', p > t0 + 0.03);
  });
  const on = p > 0.97;
  badge.classList.toggle('is-on', on);
  if (calibreState) {
    calibreState.textContent = on
      ? 'ENSAMBLADO — 168 COMPONENTES EN SU LUGAR'
      : p > 0.02
        ? `ENSAMBLANDO — ${Math.round(p * 100)} %`
        : 'DESARMADO — BAJA PARA ENSAMBLARLO';
  }
}

if (hasGsap && !reduceMotion) {
  ScrollTrigger.create({
    trigger: '#calibre',
    start: 'top top',
    end: '+=280%',
    pin: '#calibrePin',
    scrub: 0.5,
    onUpdate(self) { applyCalibre(self.progress); },
  });
} else {
  applyCalibre(1);
  labels.forEach((l) => l.classList.add('is-on'));
}

/* ─────────── MOTION GENERAL ─────────── */

if (hasGsap && !reduceMotion) {
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    gsap.to(el, {
      opacity: 1, y: 0, duration: 1.05, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 86%' },
    });
  });

  /* relojes: clip reveal + info */
  document.querySelectorAll('.watch').forEach((watch, i) => {
    gsap.to(watch.querySelector('.watch-media img'), {
      clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'power4.inOut', delay: i * 0.12,
      scrollTrigger: { trigger: watch, start: 'top 82%' },
    });
    gsap.to(watch.querySelector('.watch-info'), {
      opacity: 1, y: 0, duration: 1, delay: 0.3 + i * 0.12, ease: 'power3.out',
      scrollTrigger: { trigger: watch, start: 'top 82%' },
    });
  });

  /* parallax en imágenes grandes */
  document.querySelectorAll('.macro-fig img, .commission-media img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -5, scale: 1.12 }, {
      yPercent: 5, scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: img.closest('figure'), start: 'top bottom', end: 'bottom top', scrub: 0.5 },
    });
  });

  /* contadores */
  document.querySelectorAll('.count').forEach((el) => {
    const target = parseInt(el.dataset.count, 10);
    const state = { v: 0 };
    ScrollTrigger.create({
      trigger: el, start: 'top 85%', once: true,
      onEnter: () => {
        gsap.to(state, {
          v: target, duration: 1.8, ease: 'power3.out',
          onUpdate: () => { el.textContent = Math.round(state.v).toLocaleString('en-US'); },
        });
      },
    });
  });

  requestAnimationFrame(() => ScrollTrigger.refresh());
}

/* ─────────── LOADER + INTRO ─────────── */

const loader = document.getElementById('loader');
function intro() {
  if (!hasGsap || reduceMotion) { if (loader) loader.remove(); return; }
  const tl = gsap.timeline();
  tl.to(loader, { opacity: 0, duration: 0.8, ease: 'power2.inOut', delay: 1.05, onComplete: () => loader.remove() })
    .to('.hero-title .line-inner', { y: 0, duration: 1.3, ease: 'power4.out', stagger: 0.12 }, '-=0.35')
    .to('.hero-sub', { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=0.7')
    .to('.hero-cta', { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=0.6')
    .to('.hero-foot', { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=0.5');
}
if (reduceMotion) {
  if (loader) loader.remove();
} else if (document.readyState === 'complete') {
  intro();
} else {
  window.addEventListener('load', intro);
}

/* ─────────── CURSOR RETÍCULA ─────────── */

if (finePointer && !reduceMotion) {
  document.body.classList.add('has-cursor');
  const cursor = document.getElementById('cursor');
  const dot = cursor.querySelector('.cursor-dot');
  const ring = cursor.querySelector('.cursor-ring');
  const pos = { x: -100, y: -100, rx: -100, ry: -100 };
  window.addEventListener('pointermove', (e) => {
    pos.x = e.clientX; pos.y = e.clientY;
    dot.style.transform = `translate(${pos.x}px, ${pos.y}px) translate(-50%,-50%)`;
  }, { passive: true });
  (function ringLoop() {
    pos.rx += (pos.x - pos.rx) * 0.16;
    pos.ry += (pos.y - pos.ry) * 0.16;
    ring.style.left = pos.rx + 'px';
    ring.style.top = pos.ry + 'px';
    requestAnimationFrame(ringLoop);
  })();
  document.querySelectorAll('a, button, [data-hover]').forEach((el) => {
    el.addEventListener('pointerenter', () => cursor.classList.add('is-hover'));
    el.addEventListener('pointerleave', () => cursor.classList.remove('is-hover'));
  });
}

/* ─────────── BOTONES MAGNÉTICOS ─────────── */

if (finePointer && !reduceMotion && hasGsap) {
  document.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = 0.32;
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      gsap.to(el, {
        x: (e.clientX - r.left - r.width / 2) * strength,
        y: (e.clientY - r.top - r.height / 2) * strength,
        duration: 0.5, ease: 'power3.out',
      });
    });
    el.addEventListener('pointerleave', () => {
      gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.45)' });
    });
  });
}

/* ─────────── LISTA DE ESPERA ─────────── */

const commissionBtn = document.getElementById('commissionBtn');
const commissionNote = document.getElementById('commissionNote');
if (commissionBtn) {
  commissionBtn.addEventListener('click', () => {
    commissionNote.textContent = 'ANOTADO — LUGAR 23 DE LA LISTA. TE ESCRIBIMOS EN ENERO, SIN PRISA.';
    if (hasGsap && !reduceMotion) {
      gsap.fromTo(commissionNote, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out' });
    }
  });
}
