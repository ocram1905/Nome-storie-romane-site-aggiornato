
import { icon } from './utils.js';

export function mountHeader(active){
  const el = document.querySelector('#siteHeader');
  if(!el) return;
  

  el.innerHTML = `
    <header>
      <div class="container navbar">
        <a class="brand" href="./index.html" aria-label="Storie Romane - Home">
          <span style="color:var(--accent)">${icon('book')}</span>
          <span class="name">Storie Romane</span>
        </a>
        <nav class="navlinks" aria-label="Navigazione">
          <a href="./chapters.html" ${active==='chapters'?'style="color:#6b3f1f;border-color:rgba(229,215,162,.9);background:rgba(255,255,255,.42)"':''}>Capitoli</a>
          <a href="./characters.html" ${active==='characters'?'style="color:#6b3f1f;border-color:rgba(229,215,162,.9);background:rgba(255,255,255,.42)"':''}>Personaggi</a>
          <a href="./jola-messenger.html">JOLA Messenger</a>
          <a href="./jola-notes.html">JOLA Notes</a>
         </nav>
      </div>
    </header>
  `;
}
