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
document.querySelector('#booking-form').addEventListener('submit', event => {
  event.preventDefault();
  document.querySelector('#form-status').textContent = 'Preview complete. Nothing was sent or saved.';
});
