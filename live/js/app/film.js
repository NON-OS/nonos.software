// The /nil/ launch film. Without this file it is an ordinary video with its
// own controls. With it, the film plays muted while on screen (the words are
// burned into the picture), and one button restarts it with sound.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

for (const fig of document.querySelectorAll('.rs-film')) {
  const v = fig.querySelector('video');
  const btn = fig.querySelector('.rs-film-sound');
  if (!v) continue;
  v.controls = false;
  if (btn) {
    btn.hidden = false;
    btn.addEventListener('click', () => {
      v.controls = true; v.muted = false; v.loop = false; v.currentTime = 0;
      v.play().catch(() => {});
      btn.remove();
    });
  }
  if ('IntersectionObserver' in window && !still) {
    new IntersectionObserver((seen) => {
      for (const e of seen) {
        if (e.isIntersecting) { if (v.muted) v.play().catch(() => {}); }
        else if (!v.paused && v.muted) v.pause();
      }
    }, { threshold: 0.35 }).observe(v);
  }
}
