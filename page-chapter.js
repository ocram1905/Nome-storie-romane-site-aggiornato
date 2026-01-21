
import { chapters } from './data.js';
import { qs, icon, getLikeState, setLikeState, formatLikes } from './utils.js';
import { mountHeader } from './header.js';

mountHeader('chapters');

document.querySelector('#backIcon').innerHTML = icon('arrowLeft');
document.querySelector('#heartIcon').innerHTML = icon('heart');

const id = Number(qs('id') || '1');
const chapter = chapters.find(c => c.id === id) || chapters[0];

document.title = `${chapter.tag} • ${chapter.title} • Storie Romane`;

document.querySelector('#tagWrap').innerHTML = `<span class="tag">${chapter.tag}</span>`;
document.querySelector('#chapterTitle').textContent = chapter.title;
document.querySelector('#chapterSubtitle').textContent = chapter.subtitle;
document.querySelector('#storyText').textContent = chapter.content;

const likeBtn = document.querySelector('#likeBtn');
const likeLabel = document.querySelector('#likeLabel');
const likeCountEl = document.querySelector('#likeCount');

function renderLikes(){
  const state = getLikeState();
  const liked = !!state[String(chapter.id)];
  likeLabel.textContent = liked ? "Ti piace" : "Mi piace";
  likeBtn.style.borderColor = liked ? "var(--accent)" : "rgba(229,215,162,.95)";
  likeBtn.style.background = liked ? "rgba(185,114,45,.12)" : "rgba(255,255,255,.45)";
  likeCountEl.textContent = formatLikes(chapter.likes + (liked ? 1 : 0));
}

likeBtn.addEventListener('click', ()=>{
  const state = getLikeState();
  const key = String(chapter.id);
  state[key] = !state[key];
  setLikeState(state);
  renderLikes();
});

renderLikes();
