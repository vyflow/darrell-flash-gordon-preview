'use strict';
const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function menuState(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => menuState(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', event => { if (event.target.closest('a')) menuState(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menuState(false);
    menu.focus();
  }
});
const player = document.querySelector('#speaker-video');
const play = document.querySelector('#play-reel');
play.addEventListener('click', async () => {
  try { await player.play(); play.hidden = true; player.focus(); }
  catch { player.focus(); }
});
player.addEventListener('play', () => { play.hidden = true; });
document.querySelectorAll('[data-topic]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#talk').value = link.dataset.topic;
}));
const demoTrigger = document.querySelector('#preview-inquiry');
demoTrigger.addEventListener('click', () => {
  document.querySelector('#form-status').textContent = 'Preview complete. Nothing was sent or saved.';
});
demoTrigger.hidden = false;

// Animate each section once when it enters view; never hide it while waiting.
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
if ('IntersectionObserver' in window && typeof Element.prototype.animate === 'function') {
  const active = new Set();
  const observer = new IntersectionObserver(entries => {
    const rows = new Map();
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches || entry.target.matches(':focus-within')) continue;
      const el = entry.target;
      // Stagger siblings only when they enter on the same row.
      const row = Math.round(entry.boundingClientRect.top);
      const delay = rows.get(row) || 0;
      rows.set(row, delay + 85);
      let from = { opacity: .25, transform: 'translateY(32px)' };
      if (el.matches('.portrait, .interview, .film-video')) {
        from = { clipPath: 'inset(0 0 24% 0)', opacity: .55 };
      } else if (el.matches('.book-media img')) {
        from = { transform: 'translateY(26px) rotate(-6deg) scale(.9)', opacity: .4 };
      }
      const effect = el.animate(
        [from, from.clipPath ? { opacity: 1, clipPath: 'inset(0)' } : { opacity: 1, transform: 'none' }],
        { duration: 720, delay, fill: 'backwards', easing: 'cubic-bezier(.18,.75,.22,1)' },
      );
      active.add(effect);
      effect.finished.then(() => active.delete(effect), () => active.delete(effect));
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('.film-video, .logos li, #speaking .intro, #speaking .topics article, #testimonials h2, .quotes figure, #about .portrait, #about .portrait + div, #book .book-media img, #book .book-media + div, #media > div, #media .interview, #booking .split > div')
    .forEach(element => observer.observe(element));
  motion.addEventListener?.('change', event => {
    if (event.matches) for (const effect of active) effect.cancel();
  });
}
