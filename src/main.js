import '@fontsource/inter/latin-400.css';
import '@fontsource/inter/latin-ext-400.css';
import '@fontsource/inter/latin-700.css';
import '@fontsource/inter/latin-ext-700.css';
import '@fontsource/inter/latin-800.css';
import '@fontsource/inter/latin-ext-800.css';
import './style.css';

const slides = Array.from(document.querySelectorAll('.slide'));
const total = slides.length;
const counter = document.getElementById('counter');
const bar = document.getElementById('bar');
const pad = (n) => String(n).padStart(2, '0');

// Stagger indexes: texts, list items, chain links and table rows.
slides.forEach((slide) => {
  slide.querySelectorAll('[data-a]').forEach((el, i) => el.style.setProperty('--i', i));
  slide.querySelectorAll('.node').forEach((el, i) => el.style.setProperty('--n', i));
  slide.querySelectorAll('.trow.body').forEach((el, i) => el.style.setProperty('--n', i));
});

let current = -1;
let leaveTimer = null;

function clamp(n) {
  return Math.max(0, Math.min(total - 1, n));
}

function indexFromHash() {
  const n = parseInt(location.hash.replace('#', ''), 10);
  return Number.isFinite(n) ? clamp(n - 1) : 0;
}

function show(index, { updateHash = true } = {}) {
  index = clamp(index);
  if (index === current) return;

  const prev = slides[current];
  const next = slides[index];

  if (prev) {
    // Keep final state of the old slide while it fades out.
    slides.forEach((s) => s.classList.remove('is-leaving'));
    prev.classList.remove('is-active');
    prev.classList.add('is-leaving');
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => prev.classList.remove('is-leaving'), 450);
  }

  next.classList.remove('is-leaving');
  // Restart entrance animations from the hidden state.
  void next.offsetWidth;
  next.classList.add('is-active');
  current = index;

  counter.textContent = `${pad(index + 1)} / ${pad(total)}`;
  bar.style.setProperty('--p', ((index + 1) / total).toFixed(3));
  slides.forEach((s, i) => s.setAttribute('aria-hidden', i === index ? 'false' : 'true'));

  if (updateHash) {
    const h = `#${index + 1}`;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
}

const next = () => show(current + 1);
const prev = () => show(current - 1);

// ---- keyboard ----
window.addEventListener('keydown', (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
    case 'PageDown':
    case ' ':
    case 'Enter':
      if (e.key === 'Enter' && e.target instanceof HTMLAnchorElement) return;
      e.preventDefault();
      next();
      break;
    case 'ArrowLeft':
    case 'ArrowUp':
    case 'PageUp':
    case 'Backspace':
      e.preventDefault();
      prev();
      break;
    case 'Home':
      e.preventDefault();
      show(0);
      break;
    case 'End':
      e.preventDefault();
      show(total - 1);
      break;
    case 'f':
    case 'F':
      e.preventDefault();
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen?.().catch(() => {});
      break;
  }
});

// ---- mouse wheel (one slide per gesture) ----
let wheelLock = false;
window.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (wheelLock || Math.abs(e.deltaY) < 8) return;
    wheelLock = true;
    e.deltaY > 0 ? next() : prev();
    setTimeout(() => (wheelLock = false), 750);
  },
  { passive: false }
);

// ---- touch swipe ----
let tx = 0;
let ty = 0;
window.addEventListener('touchstart', (e) => {
  tx = e.touches[0].clientX;
  ty = e.touches[0].clientY;
}, { passive: true });
window.addEventListener('touchend', (e) => {
  const t = e.changedTouches[0];
  const dx = t.clientX - tx;
  const dy = t.clientY - ty;
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  if (Math.max(ax, ay) < 50) return;
  const forward = ax > ay ? dx < 0 : dy < 0;
  forward ? next() : prev();
}, { passive: true });

// ---- hash ----
window.addEventListener('hashchange', () => show(indexFromHash(), { updateHash: false }));

show(indexFromHash(), { updateHash: false });
