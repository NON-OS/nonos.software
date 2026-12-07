

export function initFlyFilm({ key, src, poster, lite = false, duration = 32.0 }) {
  const el = document.createElement('div');
  el.className = 'fly-film';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = lite
    ? `<img src="${poster}" alt="" decoding="async">`
    : `<video muted playsinline preload="auto"><source src="${src}" type="video/mp4"></video>`;
  document.body.appendChild(el);
  const video = el.querySelector('video');
  let shown = false;

  let pending = null, seeking = false, lastT = -1;
  const seek = (t) => {
    if (seeking) { pending = t; return; }
    seeking = true;
    try { video.currentTime = t; } catch (e) { seeking = false; }
  };
  if (video) {

    video.load();
    const kick = () => video.play().then(() => video.pause()).catch(() => {});
    video.addEventListener('canplay', kick, { once: true });
    video.addEventListener('loadedmetadata', () => { if (!shown) { try { video.currentTime = 0.5; } catch (e) {} } }, { once: true });
    video.addEventListener('seeked', () => {
      seeking = false;
      if (pending != null) { const t = pending; pending = null; seek(t); }
    });

    video.addEventListener('error', () => { seeking = false; });
    setInterval(() => { if (seeking && video.readyState >= 2 && !video.seeking) seeking = false; }, 400);
  }

  return {
    update(flight, section) {
      const on = flight != null && section === key;
      if (on !== shown) { shown = on; el.classList.toggle('on', on); if (!on) lastT = -1; }
      if (!on || !video) return;
      const dur = video.duration || duration;
      const t = Math.round(flight * dur * (lite ? 8 : 12)) / (lite ? 8 : 12);
      if (Math.abs(t - lastT) < 1 / 24) return;
      lastT = t;
      seek(t);
    },
  };
}
