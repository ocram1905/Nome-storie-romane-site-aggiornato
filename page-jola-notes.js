const JOLA_KEY = "jola_messenger_v1";

// 1) Genera questo hash da console:
// sha256("LA_TUA_MASTER").then(console.log)
const MASTER_PASSWORD_HASH = "03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4";

function loadJola() {
  try { return JSON.parse(localStorage.getItem(JOLA_KEY)) || { users: {}, messages: [] }; }
  catch { return { users: {}, messages: [] }; }
}

function downloadTxt(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(url);
}

async function sha256(text) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

async function gateMaster() {
  const pass = prompt("Password MASTER per aprire JOLA Notes:");
  if (!pass) { window.location.href = "./index.html"; return false; }
  const h = await sha256(pass);
  if (h !== MASTER_PASSWORD_HASH) {
    alert("Password errata.");
    window.location.href = "./index.html";
    return false;
  }
  return true;
}

function render(users, characters) {
  const app = document.getElementById("app");

  const rows = Object.entries(users).map(([u, info]) => {
    const charName = characters.find(c => c.id === info.charId)?.name || info.charId || "-";
    return `
      <tr>
        <td style="padding:10px; border-bottom:1px solid rgba(255,255,255,.1)"><b>@${u}</b></td>
        <td style="padding:10px; border-bottom:1px solid rgba(255,255,255,.1)">${charName}</td>
        <td style="padding:10px; border-bottom:1px solid rgba(255,255,255,.1); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size:12px; opacity:.85">
          ${info.pass}
        </td>
      </tr>
    `;
  }).join("");

  app.innerHTML = `
    <div style="min-height:70vh; padding:18px; border-radius:18px; border:1px solid rgba(255,255,255,.12);
      background:radial-gradient(circle at top, rgba(255,255,255,.08), rgba(0,0,0,.85)); color:#fff;">
      <div style="display:flex; justify-content:space-between; gap:12px; align-items:center; flex-wrap:wrap">
        <div>
          <div style="font-size:28px; font-weight:1000">JOLA Notes</div>
          <div style="opacity:.8; font-size:12px">Elenco utenti + personaggio + hash password (non la password vera).</div>
        </div>
        <div style="display:flex; gap:10px; flex-wrap:wrap">
          <button id="btnHome" style="cursor:pointer; border:1px solid rgba(255,255,255,.18); background:rgba(255,255,255,.06); color:#fff; padding:10px 12px; border-radius:12px; font-weight:700">Home</button>
          <button id="btnExport" style="cursor:pointer; border:1px solid rgba(255,255,255,.25); background:rgba(255,255,255,.14); color:#fff; padding:10px 12px; border-radius:12px; font-weight:800">Scarica .txt</button>
        </div>
      </div>

      <div style="margin-top:14px; overflow:auto; border:1px solid rgba(255,255,255,.12); border-radius:14px; background:rgba(20,20,24,.55)">
        <table style="width:100%; border-collapse:collapse">
          <thead>
            <tr>
              <th style="text-align:left; padding:10px; border-bottom:1px solid rgba(255,255,255,.12)">User</th>
              <th style="text-align:left; padding:10px; border-bottom:1px solid rgba(255,255,255,.12)">Personaggio</th>
              <th style="text-align:left; padding:10px; border-bottom:1px solid rgba(255,255,255,.12)">Password (HASH)</th>
            </tr>
          </thead>
          <tbody>
            ${rows || `<tr><td colspan="3" style="padding:14px; opacity:.7">Nessun utente registrato.</td></tr>`}
          </tbody>
        </table>
      </div>
    </div>
  `;

  document.getElementById("btnHome").onclick = () => (window.location.href = "./index.html");
  document.getElementById("btnExport").onclick = () => {
    const lines = Object.entries(users).map(([u, info]) => {
      const charName = characters.find(c => c.id === info.charId)?.name || info.charId || "-";
      return `@${u} | ${charName} | passHash=${info.pass}`;
    });
    downloadTxt(`jola_notes_users_${new Date().toISOString().slice(0,10)}.txt`, lines.join("\n") + "\n");
  };
}

document.addEventListener("DOMContentLoaded", async () => {
  if (typeof window.renderHeader === "function") window.renderHeader("jola-notes");

  const ok = await gateMaster();
  if (!ok) return;

  const state = loadJola();

  const characters = (window.CHARACTERS && Array.isArray(window.CHARACTERS))
    ? window.CHARACTERS.map(c => ({ id: c.id, name: c.name }))
    : [];

  render(state.users || {}, characters);
});