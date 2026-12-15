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

// Arm reveals below the fold. Reset only after scrolling well above a section.
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function setupReveals() {
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const targets = new Set();
  function group(selector, direction, stagger = 0) {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.dataset.reveal = direction;
      el.style.setProperty('--delay', (i * stagger) + 'ms');
      targets.add(el);
    });
  }
  group('.film-video', 'screen');
  group('.logos li', 'rise', 85);
  group('.intro > div, .portrait, .media > div, .booking .split > div:first-child', 'left');
  group('.intro > p, .portrait + div, .book-media + div, .interview, .contact', 'right');
  group('.topics article', 'card', 150);
  group('.testimonials h2', 'rise');
  group('.quotes figure', 'rise', 140);
  group('.book-media', 'book');

  const enter = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) entry.target.classList.remove('waiting');
    }
  }, {rootMargin: '0px 0px -60px 0px'});
  const reset = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting && entry.boundingClientRect.top > innerHeight)
        entry.target.classList.add('waiting');
    }
  }, {rootMargin: '100000px 0px 180px 0px'});
  for (const el of targets) {
    if (el.getBoundingClientRect().top >= innerHeight * .65) el.classList.add('waiting');
    enter.observe(el);
    reset.observe(el);
  }
  return () => {
    enter.disconnect();
    reset.disconnect();
    for (const el of targets) {
      el.classList.remove('waiting');
      delete el.dataset.reveal;
    }
  };
}
let clearReveals = setupReveals();
motion.addEventListener?.('change', () => {
  clearReveals?.();
  clearReveals = setupReveals();
});
