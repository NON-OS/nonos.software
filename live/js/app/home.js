// The homepage's small enhancements. Without this file everything still shows
// and works: films keep their own controls, hashes open on click, the tour
// scrolls, and each tour picture links to its full-size image.

import { initMagma } from './magma.js?v=202610102033';
import { initMenu } from './menu.js?v=202610102033';
import { Sound } from './sound.js?v=202610102033';

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Films: play muted while on screen, pause when off it. One button per film
// turns the sound and the controls on.
for (const v of document.querySelectorAll('.hm-film video')) {
  v.controls = false;
  const btn = v.parentElement.querySelector('.hm-sound');
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      v.controls = true; v.muted = false; v.loop = false;
      v.play().catch(() => {});
      btn.remove();
    });
  }
}
if ('IntersectionObserver' in window && !still) {
  const io = new IntersectionObserver((seen) => {
    for (const e of seen) {
      const v = e.target;
      if (e.isIntersecting) { if (v.muted) v.play().catch(() => {}); }
      else if (!v.paused && v.muted) v.pause();
    }
  }, { threshold: 0.35 });
  document.querySelectorAll('.hm-film video').forEach((v) => io.observe(v));
}

// Hashes: a copy button for each full value.
for (const b of document.querySelectorAll('.hm-copy')) {
  if (!navigator.clipboard) continue;
  b.hidden = false;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select and copy'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 2000);
  });
}

// The strips (the 0.9.2 tour, the 0.9.3 windows): arrow buttons, and the full caption in a lightbox.
let dlg = null;
if (typeof HTMLDialogElement === 'function' && document.querySelector('.hm-tour-strip')) {
  dlg = document.createElement('dialog');
  dlg.className = 'hm-lb-dialog';
  dlg.innerHTML = '<button type="button">Close</button><img alt=""><p></p>';
  document.body.appendChild(dlg);
  dlg.querySelector('button').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
}
for (const tour of document.querySelectorAll('.hm-tour')) {
  const strip = tour.querySelector('.hm-tour-strip');
  if (!strip) continue;
  const step = () => (strip.querySelector('.hm-tour-item')?.getBoundingClientRect().width || 400) + 16;
  const prev = tour.querySelector('.hm-prev'), next = tour.querySelector('.hm-next');
  for (const [b, d] of [[prev, -1], [next, 1]]) {
    if (!b) continue;
    b.hidden = false;
    b.addEventListener('click', () => strip.scrollBy({ left: d * step(), behavior: still ? 'auto' : 'smooth' }));
  }
  strip.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      strip.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: still ? 'auto' : 'smooth' });
    }
  });
  if (dlg) {
    strip.addEventListener('click', (e) => {
      const a = e.target.closest('a.hm-lb');
      if (!a) return;
      e.preventDefault();
      const img = dlg.querySelector('img');
      img.src = a.href;
      img.alt = a.querySelector('img')?.alt || '';
      dlg.querySelector('p').textContent = a.dataset.cap || '';
      dlg.showModal();
    });
  }
}

// The header: Menu, and the sound pill (an ambient score, off until asked for).
initMenu();
// Any link in the menu closes it, including chapters written as /#section.
for (const a of document.querySelectorAll('#menu a')) {
  a.addEventListener('click', () => {
    if (document.documentElement.classList.contains('menu-open')) document.getElementById('menu-btn')?.click();
  });
}
{
  const pill = document.getElementById('sound-pill');
  if (pill) {
    let sound = null;
    pill.addEventListener('click', () => {
      sound = sound || new Sound();
      const on = sound.toggle();
      pill.setAttribute('aria-pressed', String(on));
      pill.setAttribute('aria-label', on ? 'Turn sound off' : 'Turn sound on');
    });
  }
}

// The Ø moments between chapters.
initMagma();

// The header gets its dark glass once the page has scrolled.
{
  const root = document.documentElement;
  const mark = () => root.classList.toggle('scrolled', scrollY > 120);
  addEventListener('scroll', mark, { passive: true });
  mark();
}

// The footer wordmark rises in, letter by letter, when it comes into view.
{
  const word = document.querySelector('.foot-word');
  if (word) {
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((seen) => {
        if (seen.some((e) => e.isIntersecting)) { word.classList.add('in'); io.disconnect(); }
      }, { threshold: 0.2 });
      io.observe(word);
    } else word.classList.add('in');
  }
}
