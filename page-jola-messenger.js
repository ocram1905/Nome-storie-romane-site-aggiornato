// page-jola-messenger.js
const JOLA_KEY = "jola_messenger_v1";


function loadJola() {
  try {
    return JSON.parse(localStorage.getItem(JOLA_KEY)) || { users: {}, messages: [] };
  } catch {
    return { users: {}, messages: [] };
  }
}

function saveJola(state) {
  localStorage.setItem(JOLA_KEY, JSON.stringify(state));
}

function downloadTxt(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// hash semplice (non “super security”, ma evita password in chiaro)
async function sha256(text) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function render() {
  const app = document.getElementById("app");
  const state = loadJola();

  // Prendiamo i personaggi da data.js se esistono, altrimenti fallback
  const characters = (window.CHARACTERS && Array.isArray(window.CHARACTERS))
    ? window.CHARACTERS.map(c => ({ id: c.id, name: c.name, image: c.image }))
    : [
        { id: "chola", name: "Chola", image: "./assets/chola.jpeg" },
        { id: "olimpia", name: "Olimpia", image: "./assets/olimpia.jpeg" },
        { id: "pablo", name: "Pablo", image: "./assets/pablo.jpeg" },
        { id: "gaia", name: "Gaia", image: "./assets/gaia.jpeg" },
        { id: "giada", name: "Giada", image: "./assets/giada.jpeg" },
        { id: "marco", name: "Marco (Narratore)", image: "./assets/marco.jpeg" },
        { id: "filippo", name: "Filippo", image: "./assets/filippo.jpeg" },
        { id: "alice", name: "Alice", image: "./assets/alice.jpeg" },
      ];

  // sessione locale
  const session = JSON.parse(localStorage.getItem("jola_session") || "null");

  const baseStyle = `
    <style>
      .jm-wrap{min-height:70vh; padding:18px; border-radius:18px; border:1px solid rgba(255,255,255,.12);
        background:radial-gradient(circle at top, rgba(255,255,255,.08), rgba(0,0,0,.85)); color:#fff;}
      .jm-title{font-size:34px; font-weight:900; text-align:center; margin:10px 0 6px;}
      .jm-sub{ explains: opacity:.8; text-align:center; margin-bottom:18px}
      .jm-card{background:rgba(20,20,24,.75); border:1px solid rgba(255,255,255,.12); border-radius:18px; overflow:hidden}
      .jm-top{display:flex; align-items:center; justify-content:space-between; gap:12px; padding:14px 16px; border-bottom:1px solid rgba(255,255,255,.10)}
      .jm-btn{cursor:pointer; border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); color:#fff; padding:10px 12px; border-radius:12px; font-weight:700}
      .jm-btn.primary{background:rgba(255,255,255,.14); border-color:rgba(255,255,255,.25)}
      .jm-grid{display:grid; grid-template-columns:repeat(auto-fit,minmax(150px,1fr)); gap:10px}
      .jm-ch{display:flex; gap:10px; align-items:center; padding:10px; border-radius:14px; border:1px solid rgba(255,255,255,.14);
        background:rgba(255,255,255,.05); cursor:pointer}
      .jm-ch.active{border-color:rgba(255,255,255,.55); background:rgba(255,255,255,.14)}
      .jm-av{width:40px; height:40px; border-radius:12px; object-fit:cover; background:rgba(255,255,255,.1)}
      .jm-form{display:grid; gap:10px; padding:16px}
      .jm-row2{display:grid; grid-template-columns:1fr 1fr; gap:12px}
      .jm-in{width:100%; padding:12px; border-radius:12px; border:1px solid rgba(255,255,255,.16);
        background:rgba(0,0,0,.25); color:#fff; outline:none}
      .jm-chat{height:70vh; display:grid; grid-template-rows:1fr auto}
      .jm-list{padding:16px; overflow:auto; display:flex; flex-direction:column; gap:10px}
      .jm-brow{display:flex}
      .jm-brow.mine{justify-content:flex-end}
      .jm-bub{max-width:78%; padding:10px 12px; border-radius:16px; border:1px solid rgba(255,255,255,.12);
        background:rgba(0,0,0,.25)}
      .jm-bub.mine{background:rgba(255,255,255,.14)}
      .jm-meta{font-size:12px; opacity:.75; display:flex; justify-content:space-between; gap:10px}
      .jm-text{margin-top:6px; white-space:pre-wrap; line-height:1.35}
      .jm-compose{padding:14px; border-top:1px solid rgba(255,255,255,.10); display:grid; grid-template-columns:1fr auto; gap:10px}
    </style>
  `;

  // --- VIEW: GATE (login/registrazione)
  if (!session) {
    app.innerHTML = `
      ${baseStyle}
      <div class="jm-wrap">
        <div class="jm-title">JOLA Messenger</div>
        <div class="jm-sub">Scegli un personaggio, poi username + password. (No database)</div>

        <div class="jm-card">
          <div class="jm-top">
            <div style="font-weight:900">Accesso</div>
            <div style="display:flex; gap:10px; flex-wrap:wrap">
              <button class="jm-btn" id="btnLoginTab">Login</button>
              <button class="jm-btn primary" id="btnSignupTab">Registrati</button>
            </div>
          </div>

          <div class="jm-form">
            <div style="font-weight:900">Che personaggio ti senti?</div>
            <div class="jm-grid" id="charsGrid">
              ${characters.map(c => `
                <div class="jm-ch" data-char="${c.id}">
                  <img class="jm-av" src="${c.image}" onerror="this.style.display='none'"/>
                  <div>
                    <div style="font-weight:900">${c.name}</div>
                    <div style="opacity:.7; font-size:12px">Seleziona</div>
                  </div>
                </div>
              `).join("")}
            </div>

            <div class="jm-row2">
              <div>
                <div style="font-weight:900; margin-bottom:6px">Username</div>
                <input class="jm-in" id="u" placeholder="es. marco_roma" />
              </div>
              <div>
                <div style="font-weight:900; margin-bottom:6px">Password</div>
                <input class="jm-in" id="p" type="password" placeholder="••••" />
              </div>
            </div>

            <div style="display:flex; gap:10px; justify-content:center; flex-wrap:wrap; padding-top:6px">
              <button class="jm-btn primary" id="btnDo">Registrati</button>
              <button class="jm-btn" id="btnReset">Reset</button>
            </div>

            <div style="opacity:.75; font-size:12px; text-align:center">
              Tutto viene salvato sul dispositivo. Puoi esportare la chat in .txt.
            </div>
          </div>
        </div>
      </div>
    `;

    let mode = "signup";
    let selected = null;

    const grid = document.getElementById("charsGrid");
    grid.addEventListener("click", (e) => {
      const card = e.target.closest(".jm-ch");
      if (!card) return;
      selected = card.dataset.char;
      [...grid.querySelectorAll(".jm-ch")].forEach(el => el.classList.toggle("active", el.dataset.char === selected));
    });

    const btnLoginTab = document.getElementById("btnLoginTab");
    const btnSignupTab = document.getElementById("btnSignupTab");
    const btnDo = document.getElementById("btnDo");

    btnLoginTab.onclick = () => { mode = "login"; btnDo.textContent = "Entra"; };
    btnSignupTab.onclick = () => { mode = "signup"; btnDo.textContent = "Registrati"; };

    document.getElementById("btnReset").onclick = () => {
      selected = null;
      document.getElementById("u").value = "";
      document.getElementById("p").value = "";
      [...grid.querySelectorAll(".jm-ch")].forEach(el => el.classList.remove("active"));
    };

    btnDo.onclick = async () => {
      const u = document.getElementById("u").value.trim();
      const p = document.getElementById("p").value;

      if (!u) return alert("Inserisci username.");
      if (!p || p.length < 4) return alert("Password min 4 caratteri.");

      if (mode === "signup") {
        if (!selected) return alert("Scegli un personaggio.");
        if (state.users[u]) return alert("Username già esistente. Fai login.");

        state.users[u] = { pass: await sha256(p), charId: selected };
        saveJola(state);

        localStorage.setItem("jola_session", JSON.stringify({ u }));
        render();
      } else {
        const acc = state.users[u];
        if (!acc) return alert("Account non trovato. Registrati prima.");
        const hash = await sha256(p);
        if (hash !== acc.pass) return alert("Password errata.");

        localStorage.setItem("jola_session", JSON.stringify({ u }));
        render();
      }
    };

    return;
  }

  // --- VIEW: CHAT
  const me = session.u;
  const meAcc = state.users[me];
  const meChar = characters.find(c => c.id === meAcc?.charId);

  app.innerHTML = `
    ${baseStyle}
    <div class="jm-wrap">
      <div class="jm-card">
        <div class="jm-top">
          <div>
            <div style="font-size:18px; font-weight:1000">JOLA Messenger</div>
            <div style="font-size:12px; opacity:.75">
              Sei: @${me} (${meChar?.name || meAcc?.charId || "?"})
            </div>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap; justify-content:flex-end">
            <button class="jm-btn" id="btnExport">Scarica bloc-notes (.txt)</button>
            <button class="jm-btn" id="btnClear">Svuota chat</button>
            <button class="jm-btn primary" id="btnLogout">Logout</button>
            <button class="jm-btn" id="btnHome">Home</button>
          </div>
        </div>

        <div class="jm-chat">
          <div class="jm-list" id="list">
            ${state.messages.length === 0 ? `<div style="opacity:.7; text-align:center; margin-top:20px">Nessun messaggio ancora 😈</div>` : ""}
            ${state.messages.map(m => {
              const mine = m.user === me;
              const t = new Date(m.at).toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
              return `
                <div class="jm-brow ${mine ? "mine" : ""}">
                  <div class="jm-bub ${mine ? "mine" : ""}">
                    <div class="jm-meta">
                      <span style="font-weight:900">${m.charName} <span style="opacity:.7">@${m.user}</span></span>
                      <span>${t}</span>
                    </div>
                    <div class="jm-text">${m.text.replaceAll("<","&lt;").replaceAll(">","&gt;")}</div>
                  </div>
                </div>
              `;
            }).join("")}
          </div>

          <div class="jm-compose">
            <input class="jm-in" id="msg" placeholder="Scrivi un messaggio..." />
            <button class="jm-btn primary" id="btnSend">Invia</button>
          </div>
        </div>
      </div>
    </div>
  `;
document.getElementById("btnHome").onclick = () => {
  window.location.href = "./index.html";
};
  const list = document.getElementById("list");
  list.scrollTop = list.scrollHeight;

  function send() {
    const inp = document.getElementById("msg");
    const text = inp.value.trim();
    if (!text) return;

    state.messages.push({
      id: String(Date.now() + Math.random()),
      at: new Date().toISOString(),
      user: me,
      charId: meAcc.charId,
      charName: meChar?.name || meAcc.charId,
      text
    });

    saveJola(state);
    render();
  }

  document.getElementById("btnSend").onclick = send;
  document.getElementById("msg").addEventListener("keydown", (e) => {
    if (e.key === "Enter") send();
  });

  document.getElementById("btnLogout").onclick = () => {
    localStorage.removeItem("jola_session");
    render();
  };

  document.getElementById("btnClear").onclick = () => {
    if (!confirm("Vuoi cancellare TUTTI i messaggi? (Solo su questo dispositivo)")) return;
    state.messages = [];
    saveJola(state);
    render();
  };

  document.getElementById("btnExport").onclick = () => {
    const lines = state.messages.map(m => {
      const t = new Date(m.at).toLocaleString();
      return `[${t}] ${m.charName} (@${m.user}): ${m.text}`;
    });
    const text = `JOLA Messenger - Export chat\n----------------------------------------\n${lines.join("\n")}\n`;
    downloadTxt(`jola_messenger_${new Date().toISOString().slice(0,10)}.txt`, text);
  };
}

// init
document.addEventListener("DOMContentLoaded", () => {
  // se usi header.js per montare l’header, lascialo com’è
  if (typeof window.renderHeader === "function") window.renderHeader("jola-messenger");
  render();
});