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

// Measure untransformed positions so the animation never shifts its own trigger.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function setupReveals() {
  if (motion.matches) return;
  const targets = [];
  function group(selector, effect, step = 0) {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.dataset.reveal = effect;
      targets.push({ el, stagger: step * index });
    });
  }
  group('.film-video', 'screen');
  group('.logos li', 'rise', .025);
  group('.intro > div, .portrait, .media > div, .booking .split > div:first-child', 'left');
  group('.intro > p, .portrait + div, .book-media + div, .interview, .contact', 'right');
  group('.topics article', 'card', .055);
  group('.testimonials h2', 'rise');
  group('.quotes figure', 'rise', .055);
  group('.book-media', 'book');

  let frame, height, limit;
  function render() {
    frame = 0;
    const y = window.scrollY;
    for (const target of targets) {
      const progress = Math.min(1, Math.max(0, (y - target.start) / target.distance));
      if (progress === target.progress) continue;
      target.progress = progress;
      // Ease toward the resting position without adding any time-based lag.
      target.el.style.setProperty('--remaining', (1 - progress) ** 2);
    }
  }
  function measure() {
    height = window.innerHeight;
    limit = document.documentElement.scrollHeight - height;
    for (const target of targets) {
      let top = 0;
      for (let node = target.el; node; node = node.offsetParent) top += node.offsetTop;
      const stagger = innerWidth <= 700 && !target.el.matches('.logos li') ? 0 : target.stagger;
      const end = Math.min(limit, top - height * (.59 - stagger));
      target.start = Math.min(end - 1, top - height * (1 - stagger));
      target.distance = end - target.start;
    }
    schedule();
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  const observer = new ResizeObserver(measure);
  observer.observe(document.body);
  window.addEventListener('resize', measure);
  window.addEventListener('scroll', schedule, { passive: true });
  measure();
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', measure);
    cancelAnimationFrame(frame);
    for (const { el } of targets) {
      el.style.removeProperty('--remaining');
      delete el.dataset.reveal;
    }
  };
}
let clearReveals = setupReveals();
motion.addEventListener?.('change', () => {
  clearReveals?.();
  clearReveals = setupReveals();
});
