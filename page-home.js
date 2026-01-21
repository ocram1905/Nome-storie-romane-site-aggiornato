
import { chapters } from './data.js';
import { icon, getLikeState } from './utils.js';
import { mountHeader } from './header.js';

mountHeader('home');

document.querySelector('#pinIcon').innerHTML = icon('pin');
document.querySelector('#bookIcon1').innerHTML = icon('book');
document.querySelector('#usersIcon').innerHTML = icon('users');

const likeState = getLikeState();

const latest = [...chapters].sort((a,b)=>b.number-a.number).slice(0,2);
const grid = document.querySelector('#latestGrid');

grid.innerHTML = latest.map(ch => {
  const liked = !!likeState[String(ch.id)];
  const likes = ch.likes + (liked ? 1 : 0);
  return `
  <article class="card chapterCard">
    <span class="tag">${ch.tag}</span>
    <h3 class="chapterTitle">${ch.title}</h3>
    <p class="chapterSubtitle">${ch.subtitle}</p>
    <p class="chapterExcerpt">${ch.excerpt}</p>
    <div class="chapterFooter">
      <a class="link" href="./chapter.html?id=${ch.id}">
        Leggi capitolo <span style="width:18px;height:18px;display:inline-block">${icon('arrowRight')}</span>
      </a>
      <span class="heart" title="Mi piace">
        <span style="width:20px;height:20px;display:inline-block">${icon('heart')}</span>
        ${likes}
      </span>
    </div>
  </article>
  `;
}).join('');
