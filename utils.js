
export function qs(name){
  const url = new URL(window.location.href);
  return url.searchParams.get(name);
}

export function icon(name){
  // simple inline SVGs (no assets needed)
  const icons = {
    book: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 4.5h6.9c1.5 0 2.6.3 3.6 1.2 1-.9 2.1-1.2 3.6-1.2h.9c.9 0 1.5.6 1.5 1.5v12c0 .9-.6 1.5-1.5 1.5h-6.9c-1.5 0-2.6.3-3.6 1.2-1-.9-2.1-1.2-3.6-1.2H4.5c-.9 0-1.5-.6-1.5-1.5v-12c0-.9.6-1.5 1.5-1.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 6.3v14.4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,
    pin: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M12 10.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z" stroke="currentColor" stroke-width="1.8"/>
    </svg>`,
    heart: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 20.6s-7.5-4.6-9.4-9.2C1 7.7 3.4 4.7 7 4.7c1.9 0 3.5 1 4.3 2.2.8-1.2 2.4-2.2 4.3-2.2 3.6 0 6 3 4.4 6.7-1.9 4.6-9.4 9.2-9.4 9.2Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
    </svg>`,
    arrowRight: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h12" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M13 6l6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    arrowLeft: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M19 12H7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M11 6 5 12l6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,
    users: `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M8.4 11.2a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z" stroke="currentColor" stroke-width="1.8"/>
      <path d="M2.8 20c.7-3 3-5 5.6-5s4.9 2 5.6 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M16.2 10.6a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" stroke-width="1.8"/>
      <path d="M14.8 20c.4-2 1.7-3.6 3.5-4.4 1.7-.8 2.9-.8 4 .3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`
  };
  return icons[name] || "";
}

export function getLikeState(){
  try{
    return JSON.parse(localStorage.getItem("storie_romane_likes") || "{}");
  }catch(e){
    return {};
  }
}

export function setLikeState(state){
  localStorage.setItem("storie_romane_likes", JSON.stringify(state));
}

export function formatLikes(n){
  return `${n} mi piace`;
}
// ===== LIGHTBOX (ingrandimento foto) =====
(function setupLightbox(){
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const closeBtn = document.getElementById('lightboxClose');

  if(!lightbox || !lightboxImg || !closeBtn) return;

  function open(src, alt){
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    lightbox.classList.remove('hidden');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function close(){
    lightbox.classList.add('hidden');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.src = '';
    document.body.style.overflow = '';
  }

  // clic su X
  closeBtn.addEventListener('click', close);

  // clic fuori dall'immagine chiude
  lightbox.addEventListener('click', (e) => {
    if(e.target === lightbox) close();
  });

  // ESC chiude
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && !lightbox.classList.contains('hidden')) close();
  });

  // rende cliccabili tutte le immagini "zoomable"
  document.addEventListener('click', (e) => {
    const img = e.target.closest('img.zoomable');
    if(!img) return;
    open(img.src, img.alt);
  });
})();


// ===== LIKE EFFECT (più figo) =====
(function setupLikeFX(){
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.like-btn');
    if(!btn) return;

    // burst element
    if(!btn.querySelector('.like-burst')){
      const b = document.createElement('span');
      b.className = 'like-burst';
      btn.appendChild(b);
    }

    // trigger animazione
    btn.classList.remove('liked');
    void btn.offsetWidth; // reset animation
    btn.classList.add('liked');

    // se hai logica like salvata già, non la rompo: questo è solo effetto UI.
  });
})();