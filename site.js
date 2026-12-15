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
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (motion.matches || entry.target.matches(':focus-within')) continue;
      const effect = entry.target.animate(
        [{ opacity: 0.62, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
        { duration: 440, easing: 'cubic-bezier(.2,.65,.3,1)' },
      );
      active.add(effect);
      effect.finished.then(() => active.delete(effect), () => active.delete(effect));
    }
  }, { threshold: 0.1 });
  document.querySelectorAll('#speaking .intro, #speaking .topics article, #testimonials h2, .quotes figure, #about .portrait, #book .book-media, #media .interview, #booking .split > div')
    .forEach(element => observer.observe(element));
  motion.addEventListener?.('change', event => {
    if (event.matches) for (const effect of active) effect.cancel();
  });
}
