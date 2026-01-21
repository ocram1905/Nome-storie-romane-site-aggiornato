
import { chapters } from './data.js';
import { icon, getLikeState } from './utils.js';
import { mountHeader } from './header.js';

mountHeader('chapters');

const likeState = getLikeState();
const grid = document.querySelector('#chaptersGrid');

grid.innerHTML = [...chapters].sort((a,b)=>a.number-b.number).map(ch => {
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
