import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * JOLA Messenger (no DB)
 * - Account (username+password) salvati in localStorage (hash SHA-256)
 * - Personaggio scelto tra 8
 * - Messaggi salvati in localStorage
 * - Export chat in .txt (tipo "blocco note")
 */

const STORAGE_KEY = "jola_messenger_v1";

const CHARACTERS = [
  { id: "chola", name: "Chola", image: "/assets/chola.jpeg" },
  { id: "olimpia", name: "Olimpia", image: "/assets/olimpia.jpeg" },
  { id: "pablo", name: "Pablo", image: "/assets/pablo.jpeg" },
  { id: "gaia", name: "Gaia", image: "/assets/gaia.jpeg" },
  { id: "giada", name: "Giada", image: "/assets/giada.jpeg" },
  { id: "marco", name: "Marco (Narratore)", image: "/assets/marco.jpeg" },
  { id: "filippo", name: "Filippo", image: "/assets/filippo.jpeg" },
  { id: "alice", name: "Alice", image: "/assets/alice.jpeg" }, // se non hai l’immagine, cambia o rimuovi
];

function nowIso() {
  return new Date().toISOString();
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { accounts: {}, sessions: {}, rooms: { global: [] } };
    const parsed = JSON.parse(raw);
    return {
      accounts: parsed.accounts || {},
      sessions: parsed.sessions || {},
      rooms: parsed.rooms || { global: [] },
    };
  } catch {
    return { accounts: {}, sessions: {}, rooms: { global: [] } };
  }
}

function saveStore(next) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

async function sha256(text) {
  const enc = new TextEncoder().encode(text);
  const buf = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function downloadTextFile(filename, text) {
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

export default function JolaMessenger() {
  const [store, setStore] = useState(() => loadStore());

  // UI state
  const [step, setStep] = useState("gate"); // gate | signup | login | chat
  const [selectedChar, setSelectedChar] = useState(null);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [currentUser, setCurrentUser] = useState(null); // { username, characterId }
  const [message, setMessage] = useState("");

  const listRef = useRef(null);

  const roomId = "global";
  const messages = useMemo(() => store.rooms?.[roomId] || [], [store]);

  useEffect(() => {
    saveStore(store);
  }, [store]);

  useEffect(() => {
    // auto scroll in fondo
    if (step === "chat" && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [step, messages.length]);

  // Se vuoi auto-login (ultimo utente), decommenta:
  // useEffect(() => {
  //   const last = store.sessions?.lastUser;
  //   if (last && store.accounts?.[last]) {
  //     const acc = store.accounts[last];
  //     setCurrentUser({ username: last, characterId: acc.characterId });
  //     setStep("chat");
  //   }
  // }, []);

  function resetAuth() {
    setSelectedChar(null);
    setUsername("");
    setPassword("");
  }

  async function handleSignup() {
    const u = username.trim();
    if (!selectedChar) return alert("Scegli un personaggio.");
    if (!u) return alert("Inserisci uno username.");
    if (password.length < 4) return alert("Password troppo corta (min 4).");

    if (store.accounts[u]) return alert("Username già esistente. Fai login.");

    const passHash = await sha256(password);
    const next = { ...store };
    next.accounts = { ...next.accounts, [u]: { passHash, characterId: selectedChar } };
    next.sessions = { ...next.sessions, lastUser: u };

    setStore(next);
    setCurrentUser({ username: u, characterId: selectedChar });
    setStep("chat");
    resetAuth();
  }

  async function handleLogin() {
    const u = username.trim();
    if (!u) return alert("Inserisci uno username.");
    if (!password) return alert("Inserisci la password.");

    const acc = store.accounts[u];
    if (!acc) return alert("Account non trovato. Registrati prima.");

    const passHash = await sha256(password);
    if (passHash !== acc.passHash) return alert("Password errata.");

    const next = { ...store, sessions: { ...store.sessions, lastUser: u } };
    setStore(next);
    setCurrentUser({ username: u, characterId: acc.characterId });
    setStep("chat");
    resetAuth();
  }

  function sendMessage() {
    const text = message.trim();
    if (!text) return;

    const char = CHARACTERS.find((c) => c.id === currentUser?.characterId);
    const nextMsg = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()),
      at: nowIso(),
      username: currentUser.username,
      characterId: currentUser.characterId,
      characterName: char?.name || currentUser.characterId,
      text,
    };

    setStore((prev) => {
      const next = { ...prev, rooms: { ...(prev.rooms || {}) } };
      const arr = [...(next.rooms[roomId] || [])];
      arr.push(nextMsg);
      next.rooms[roomId] = arr;
      return next;
    });

    setMessage("");
  }

  function logout() {
    setCurrentUser(null);
    setStep("gate");
  }

  function exportChat() {
    const lines = messages.map((m) => {
      const t = new Date(m.at).toLocaleString();
      return `[${t}] ${m.characterName} (@${m.username}): ${m.text}`;
    });

    const header = `JOLA Messenger - Export chat (room: ${roomId})\n`;
    const separator = `------------------------------------------------------------\n`;
    const text = header + separator + lines.join("\n") + "\n";

    const filename = `jola_messenger_${roomId}_${new Date().toISOString().slice(0, 10)}.txt`;
    downloadTextFile(filename, text);
  }

  function clearChat() {
    if (!confirm("Vuoi cancellare TUTTI i messaggi? (Solo su questo dispositivo)")) return;
    setStore((prev) => {
      const next = { ...prev, rooms: { ...(prev.rooms || {}) } };
      next.rooms[roomId] = [];
      return next;
    });
  }

  // --- UI ---
  const bg = {
    minHeight: "100vh",
    background: "radial-gradient(circle at top, rgba(255,255,255,0.08), rgba(0,0,0,0.85))",
    color: "white",
    display: "flex",
    justifyContent: "center",
    padding: "24px",
  };

  const card = {
    width: "min(980px, 100%)",
    background: "rgba(20,20,24,0.75)",
    border: "1px solid rgba(255,255,255,0.12)",
    borderRadius: 18,
    boxShadow: "0 20px 60px rgba(0,0,0,0.45)",
    overflow: "hidden",
  };

  const topBar = {
    padding: "16px 18px",
    borderBottom: "1px solid rgba(255,255,255,0.10)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  };

  const btn = {
    border: "1px solid rgba(255,255,255,0.18)",
    background: "rgba(255,255,255,0.06)",
    color: "white",
    padding: "10px 12px",
    borderRadius: 12,
    cursor: "pointer",
    fontWeight: 600,
  };

  const btnPrimary = {
    ...btn,
    background: "rgba(255,255,255,0.14)",
    border: "1px solid rgba(255,255,255,0.25)",
  };

  const input = {
    width: "100%",
    padding: "12px 12px",
    borderRadius: 12,
    border: "1px solid rgba(255,255,255,0.16)",
    background: "rgba(0,0,0,0.25)",
    color: "white",
    outline: "none",
  };

  const center = {
    padding: 22,
    display: "grid",
    gap: 16,
  };

  const gridChars = {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
    gap: 12,
  };

  const charCard = (active) => ({
    border: active ? "1px solid rgba(255,255,255,0.55)" : "1px solid rgba(255,255,255,0.14)",
    background: active ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.05)",
    borderRadius: 14,
    padding: 10,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
  });

  const avatar = {
    width: 38,
    height: 38,
    borderRadius: 12,
    objectFit: "cover",
    background: "rgba(255,255,255,0.10)",
  };

  const chatWrap = {
    height: "70vh",
    display: "grid",
    gridTemplateRows: "1fr auto",
  };

  const msgList = {
    padding: 18,
    overflow: "auto",
    display: "flex",
    flexDirection: "column",
    gap: 10,
  };

  const bubbleRow = (mine) => ({
    display: "flex",
    justifyContent: mine ? "flex-end" : "flex-start",
  });

  const bubble = (mine) => ({
    maxWidth: "78%",
    padding: "10px 12px",
    borderRadius: 16,
    border: "1px solid rgba(255,255,255,0.12)",
    background: mine ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.25)",
  });

  const composer = {
    padding: 14,
    borderTop: "1px solid rgba(255,255,255,0.10)",
    display: "grid",
    gridTemplateColumns: "1fr auto",
    gap: 10,
  };

  const title = (
    <div style={{ display: "grid", gap: 2 }}>
      <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: 0.3 }}>JOLA Messenger</div>
      <div style={{ opacity: 0.75, fontSize: 12 }}>
        {step === "chat"
          ? `Stai scrivendo come: @${currentUser?.username} (${CHARACTERS.find(c => c.id === currentUser?.characterId)?.name || currentUser?.characterId})`
          : "Scegli chi ti senti, crea login e entra in chat."}
      </div>
    </div>
  );

  return (
    <div style={bg}>
      <div style={card}>
        <div style={topBar}>
          {title}

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
            {step === "chat" && (
              <>
                <button style={btn} onClick={exportChat}>Scarica bloc-notes (.txt)</button>
                <button style={btn} onClick={clearChat}>Svuota chat</button>
                <button style={btnPrimary} onClick={logout}>Logout</button>
              </>
            )}
          </div>
        </div>

        {/* GATE / SIGNUP / LOGIN */}
        {(step === "gate" || step === "signup" || step === "login") && (
          <div style={center}>
            <div style={{ textAlign: "center", padding: "6px 0 0" }}>
              <div style={{ fontSize: 34, fontWeight: 1000, letterSpacing: 0.6 }}>JOLA Messenger</div>
              <div style={{ opacity: 0.8, marginTop: 6 }}>
                Prima scegli un personaggio, poi username + password. Tutto resta sul tuo dispositivo (no DB).
              </div>
            </div>

            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ fontWeight: 800, opacity: 0.95 }}>Che personaggio ti senti?</div>
              <div style={gridChars}>
                {CHARACTERS.map((c) => (
                  <div
                    key={c.id}
                    style={charCard(selectedChar === c.id)}
                    onClick={() => setSelectedChar(c.id)}
                    role="button"
                    tabIndex={0}
                  >
                    <img
                      src={c.image}
                      alt={c.name}
                      style={avatar}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                    <div style={{ display: "grid" }}>
                      <div style={{ fontWeight: 900 }}>{c.name}</div>
                      <div style={{ opacity: 0.7, fontSize: 12 }}>Seleziona</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ display: "grid", gap: 8 }}>
                <div style={{ fontWeight: 800 }}>Username</div>
                <input style={input} value={username} onChange={(e) => setUsername(e.target.value)} placeholder="es. marco_roma" />
              </div>
              <div style={{ display: "grid", gap: 8 }}>
                <div style={{ fontWeight: 800 }}>Password</div>
                <input style={input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••" />
              </div>
            </div>

            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button
                style={btnPrimary}
                onClick={() => setStep("signup")}
              >
                Registrati
              </button>

              <button
                style={btn}
                onClick={() => setStep("login")}
              >
                Login
              </button>

              {step === "signup" && (
                <button style={btnPrimary} onClick={handleSignup}>Conferma registrazione</button>
              )}
              {step === "login" && (
                <button style={btnPrimary} onClick={handleLogin}>Entra</button>
              )}

              <button
                style={btn}
                onClick={() => {
                  // reset UI
                  setStep("gate");
                  resetAuth();
                }}
              >
                Reset
              </button>
            </div>

            <div style={{ opacity: 0.75, fontSize: 12, textAlign: "center" }}>
              Nota: la password viene salvata come hash (non in chiaro), ma resta comunque “locale”. Se vuoi multi-device serve un backend.
            </div>
          </div>
        )}

        {/* CHAT */}
        {step === "chat" && (
          <div style={chatWrap}>
            <div ref={listRef} style={msgList}>
              {messages.length === 0 && (
                <div style={{ opacity: 0.7, textAlign: "center", marginTop: 20 }}>
                  Nessun messaggio ancora. Rompi il ghiaccio 😈
                </div>
              )}

              {messages.map((m) => {
                const mine = m.username === currentUser?.username;
                return (
                  <div key={m.id} style={bubbleRow(mine)}>
                    <div style={bubble(mine)}>
                      <div style={{ fontSize: 12, opacity: 0.75, display: "flex", gap: 8, justifyContent: "space-between" }}>
                        <span style={{ fontWeight: 800 }}>{m.characterName} <span style={{ opacity: 0.7 }}>@{m.username}</span></span>
                        <span>{new Date(m.at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
                      </div>
                      <div style={{ marginTop: 6, whiteSpace: "pre-wrap", lineHeight: 1.35 }}>
                        {m.text}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={composer}>
              <input
                style={input}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Scrivi un messaggio..."
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
              />
              <button style={btnPrimary} onClick={sendMessage}>Invia</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}