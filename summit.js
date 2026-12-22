// Scroll-driven wipes, footer fade, pause buttons for background motion.

// A refresh always starts at the top, even after a menu link has put #section in the address.
history.scrollRestoration = 'manual';
if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
  const toTop = () => scrollTo({ top: 0, behavior: 'instant' });
  try { history.replaceState(null, '', location.href.split('#')[0]); } catch {}
  toTop();
  addEventListener('load', toTop, { once: true });
}

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Each wipe runs from the moment an element enters the viewport until it is halfway
// through its pass. Progress (0-1) goes into --p; the motion itself lives in summit.css.
const wipes = [...document.querySelectorAll('.photo, .voices ul, .adapt .ring, .hr, .faq dl > div')];
function progress() {
  const vh = innerHeight;
  const ps = wipes.map(el => {
    const r = el.getBoundingClientRect();
    const rule = el.matches('.faq dl > div');       // its line sits on the bottom edge
    const top = rule ? r.bottom : r.top, height = rule ? 1 : r.height;
    return Math.min(1, Math.max(0, 2 * (vh - top) / (vh + height)));
  });
  wipes.forEach((el, i) => el.style.setProperty('--p', ps[i]));
}
if (!still) {
  let queued = false;
  const update = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; progress(); });
  };
  progress();
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  addEventListener('load', update);

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }));
  document.querySelectorAll('footer p').forEach(el => { el.classList.add('fade'); io.observe(el); });
}

// Hero dial: the line turns clockwise on its own, one turn every 25s.
const hand = document.querySelector('.dial line');
const heroFilm = document.querySelector('.hero .film');
let angle = 45, last = performance.now();
if (!still) requestAnimationFrame(function spin(now) {
  const dt = Math.min(0.1, Math.max(0, now - last) / 1000);
  last = now;
  if (!heroFilm.classList.contains('off')) {
    angle = (angle + dt * 360 / 25) % 360;
    hand.setAttribute('transform', `rotate(${angle} 274 274)`);
  }
  requestAnimationFrame(spin);
});

document.querySelectorAll('.pause').forEach(b => {
  const film = b.parentElement.querySelector('.film');
  const video = film.querySelector('video');
  const set = off => {
    if (video) off ? video.pause() : video.play().catch(() => {});
    film.classList.toggle('off', off);
    b.setAttribute('aria-pressed', off);
    b.setAttribute('aria-label', (off ? 'Play' : 'Pause') + ' background motion');
  };
  set(still);
  b.onclick = () => set(!film.classList.contains('off'));
});

// Phone menu: the button opens it; choosing a link, tapping elsewhere or Escape closes it.
const menu = document.querySelector('.menu');
const openMenu = on => {
  menu.setAttribute('aria-expanded', on);
  menu.textContent = on ? 'Close' : 'Menu';
};
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click', e => { if (e.target !== menu) openMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { openMenu(false); menu.focus(); }
});
