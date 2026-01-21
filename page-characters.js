import { characters } from './data.js';
import { icon } from './utils.js';
import { mountHeader } from './header.js';

mountHeader('characters');

document.querySelector('#backHomeIcon').innerHTML = icon('arrowLeft');
document.querySelector('#bookIcon2').innerHTML = icon('book');

const list = document.querySelector('#charactersList');

const avatarHtml = (p) => {
  if (p.image) {
    return `<img class="avatar avatarImg" src="${p.image}" alt="${p.name}" loading="lazy" />`;
  }
  return `<div class="avatar" aria-hidden="true">${p.initials}</div>`;
};

list.innerHTML = characters.map(p => `
  <article class="card characterCard">
    ${avatarHtml(p)}
    <div>
      <h3 class="characterName">${p.name}</h3>
      <div class="pill">${p.role}</div>
      <p class="muted" style="margin-top:10px">${p.desc}</p>
    </div>
  </article>
`).join('');
