import { CONFIG } from "../config.js";

const MISS_KEY = "kangen_count_v1";

function getMissCount() {
  try {
    return Number(localStorage.getItem(MISS_KEY) || "0");
  } catch {
    return 0;
  }
}

function saveMissCount(n) {
  try {
    localStorage.setItem(MISS_KEY, String(n));
  } catch {
    // Abaikan jika diblokir
  }
}

function spawnFloatingHeart(x, y) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const symbols = ["♡", "✦", "♥"];
  for (let i = 0; i < 5; i++) {
    const el = document.createElement("span");
    el.className = "comp-float";
    el.textContent = symbols[i % symbols.length];
    el.style.left = `${x + (Math.random() * 48 - 24)}px`;
    el.style.top = `${y - 8}px`;
    el.style.setProperty("--dx", `${(Math.random() * 70 - 35).toFixed(0)}px`);
    el.style.setProperty("--dur", `${(1.6 + Math.random() * 0.9).toFixed(2)}s`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }
}

function injectStyles() {
  if (document.getElementById("companions-style")) return;
  const style = document.createElement("style");
  style.id = "companions-style";
  style.textContent = `
    .comp-bubble {
      position: fixed;
      z-index: 65;
      max-width: 268px;
      padding: 14px 16px;
      border-radius: 16px;
      background: rgba(255, 253, 251, 0.95);
      border: 1px solid rgba(36, 56, 68, 0.12);
      box-shadow: 0 18px 42px rgba(15, 26, 38, 0.24);
      color: #243844;
      font-family: var(--font-sans, sans-serif);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      opacity: 0;
      transform: translateY(10px) scale(0.96);
      pointer-events: none;
      transition: opacity 0.26s ease, transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .comp-bubble.is-open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    .comp-bubble-left {
      left: 16px;
      bottom: 72px;
      border-bottom-left-radius: 6px;
    }

    .comp-bubble-right {
      right: 18px;
      bottom: 92px;
      border-bottom-right-radius: 6px;
    }

    .comp-bubble-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
    }

    .comp-bubble-tag {
      font-size: 0.62rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: #b46d67;
    }

    .comp-bubble-close {
      border: none;
      background: transparent;
      color: rgba(36, 56, 68, 0.45);
      font-size: 1rem;
      line-height: 1;
      cursor: pointer;
      padding: 0 2px;
    }

    .comp-bubble-text {
      font-family: var(--font-serif, Georgia, serif);
      font-size: 1.08rem;
      line-height: 1.48;
      color: #243844;
      margin: 0;
    }

    .comp-bubble-meta {
      margin-top: 8px;
      font-size: 0.7rem;
      color: rgba(36, 56, 68, 0.56);
    }

    .comp-wa-link {
      display: inline-block;
      margin-top: 10px;
      padding: 6px 12px;
      border-radius: 999px;
      background: #243844;
      color: #fffaf4;
      font-size: 0.72rem;
      font-weight: 600;
      text-decoration: none;
    }

    .comp-cat-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-top: 10px;
    }

    .comp-cat-chip {
      border: 1px solid rgba(36, 56, 68, 0.16);
      background: #faf7f2;
      color: #243844;
      font-size: 0.71rem;
      font-weight: 600;
      padding: 5px 10px;
      border-radius: 999px;
      cursor: pointer;
      transition: background 0.18s ease, transform 0.16s ease;
    }

    .comp-cat-chip:hover {
      background: #efe7dc;
      transform: translateY(-1px);
    }

    /* Bot Kucing Lucu (SVG) */
    .cute-cat-btn {
      position: fixed;
      right: 16px;
      bottom: 14px;
      z-index: 60;
      width: 68px;
      height: 68px;
      padding: 0;
      border: none;
      background: transparent;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      filter: drop-shadow(0 10px 18px rgba(15, 26, 38, 0.34));
      transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
      -webkit-tap-highlight-color: transparent;
    }

    .cute-cat-btn:hover {
      transform: translateY(-3px) scale(1.06);
    }

    .cute-cat-btn:active {
      transform: scale(0.95);
    }

    .cute-cat-svg {
      width: 64px;
      height: 64px;
      overflow: visible;
    }

    .cat-tail {
      transform-origin: 48px 52px;
      animation: cat-tail-wag 2.8s ease-in-out infinite;
    }

    @keyframes cat-tail-wag {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(10deg); }
    }

    .cat-eyes {
      transform-origin: 32px 35px;
      animation: cat-blink 4.6s ease-in-out infinite;
    }

    @keyframes cat-blink {
      0%, 92%, 100% { transform: scaleY(1); }
      95% { transform: scaleY(0.12); }
    }

    .cat-float-idle {
      animation: cat-idle-bob 3.6s ease-in-out infinite;
    }

    @keyframes cat-idle-bob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-3px); }
    }

    .cat-hop {
      animation: cat-hop-anim 0.48s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @keyframes cat-hop-anim {
      0%, 100% { transform: translateY(0) scale(1); }
      40% { transform: translateY(-12px) scale(1.1); }
      70% { transform: translateY(-2px) scale(0.97); }
    }

    .comp-float {
      position: fixed;
      z-index: 70;
      font-size: 15px;
      color: #f2c893;
      pointer-events: none;
      text-shadow: 0 0 10px rgba(242, 200, 147, 0.75);
      animation: comp-float-up var(--dur, 2s) ease-out forwards;
    }

    @keyframes comp-float-up {
      0% { opacity: 0; transform: translate(0, 0) scale(0.6); }
      18% { opacity: 1; }
      100% { opacity: 0; transform: translate(var(--dx, 0px), -95px) scale(1.15); }
    }

    @media (prefers-reduced-motion: reduce) {
      .cat-tail,
      .cat-eyes,
      .cat-float-idle {
        animation: none;
      }
    }
  `;
  document.head.appendChild(style);
}

const CUTE_CAT_SVG = `
  <svg class="cute-cat-svg cat-float-idle" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path class="cat-tail" d="M47 51 C57 48, 60 36, 53 33" stroke="#fff7ec" stroke-width="5.5" stroke-linecap="round"/>
    <ellipse cx="32" cy="49" rx="16" ry="12" fill="#fff7ec" stroke="#d9c6b2" stroke-width="1.4"/>
    <path d="M16 30 L13 13 L26 22 Z" fill="#fff7ec" stroke="#d9c6b2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M48 30 L51 13 L38 22 Z" fill="#fff7ec" stroke="#d9c6b2" stroke-width="1.4" stroke-linejoin="round"/>
    <path d="M17.5 26 L16 17 L23.5 22.5 Z" fill="#f0b7b2"/>
    <path d="M46.5 26 L48 17 L40.5 22.5 Z" fill="#f0b7b2"/>
    <ellipse cx="32" cy="34" rx="19" ry="15.5" fill="#fffaf3" stroke="#d9c6b2" stroke-width="1.4"/>
    <ellipse cx="20.5" cy="38.5" rx="3.4" ry="2" fill="#f2b8b2" opacity="0.72"/>
    <ellipse cx="43.5" cy="38.5" rx="3.4" ry="2" fill="#f2b8b2" opacity="0.72"/>
    <g class="cat-eyes">
      <circle cx="24.5" cy="34.5" r="2.7" fill="#2b3945"/>
      <circle cx="39.5" cy="34.5" r="2.7" fill="#2b3945"/>
      <circle cx="25.4" cy="33.5" r="0.95" fill="#ffffff"/>
      <circle cx="40.4" cy="33.5" r="0.95" fill="#ffffff"/>
    </g>
    <path d="M30.5 37.8 Q32 36.7 33.5 37.8 Q32 39.4 30.5 37.8 Z" fill="#d98b84"/>
    <path d="M29 40.3 Q30.5 42 32 40.2 Q33.5 42 35 40.3" stroke="#5d4c46" stroke-width="1.35" stroke-linecap="round" fill="none"/>
    <path d="M12 36 L18 36.8 M12.5 39.8 L18.2 39.2" stroke="#c8b39e" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M52 36 L46 36.8 M51.5 39.8 L45.8 39.2" stroke="#c8b39e" stroke-width="1.1" stroke-linecap="round"/>
    <path d="M20 46 Q32 51.5 44 46" stroke="#e3a7a1" stroke-width="4.2" stroke-linecap="round" fill="none"/>
    <circle cx="32" cy="49.2" r="2.4" fill="#f2d593"/>
    <ellipse cx="24" cy="59" rx="4.2" ry="2.8" fill="#fff7ec" stroke="#d9c6b2" stroke-width="1.2"/>
    <ellipse cx="40" cy="59" rx="4.2" ry="2.8" fill="#fff7ec" stroke="#d9c6b2" stroke-width="1.2"/>
  </svg>
`;

function findKangenButton() {
  return (
    document.getElementById("kangen-btn") ||
    document.getElementById("btn-kangen") ||
    Array.from(document.querySelectorAll("button")).find((b) =>
      b.textContent.toLowerCase().includes("kangen")
    )
  );
}

function findOldCatButton() {
  const byId =
    document.getElementById("jar-btn") ||
    document.getElementById("toples-btn") ||
    document.getElementById("cat-btn") ||
    document.getElementById("bot-btn");
  if (byId) return byId;

  return Array.from(document.querySelectorAll("button")).find((b) => {
    if (b.id === "audio-fab-btn" || b.id === "music-toggle" || b.id === "cute-cat-btn") return false;
    const style = window.getComputedStyle(b);
    if (style.position !== "fixed" && style.position !== "absolute") return false;
    const rect = b.getBoundingClientRect();
    return rect.right > window.innerWidth - 110 && rect.bottom > window.innerHeight - 110;
  });
}

let catSpeakHandler = null;

export function catSpeak(tag, text) {
  if (catSpeakHandler) catSpeakHandler(tag, text);
}

export function mountCompanions() {
  if (typeof document === "undefined" || !document.body) return;
  injectStyles();

  // 1. Tombol "Kangen kamu"
  const kangenBtn = findKangenButton();
  let missIdx = 0;

  if (kangenBtn && !kangenBtn.dataset.compReady) {
    kangenBtn.dataset.compReady = "1";

    const kangenBubble = document.createElement("div");
    kangenBubble.className = "comp-bubble comp-bubble-left";
    kangenBubble.setAttribute("role", "status");
    document.body.appendChild(kangenBubble);

    const waNumber = CONFIG.whatsapp ? String(CONFIG.whatsapp).replace(/\D/g, "") : "";
    const waText = encodeURIComponent("Lagi kangen kamu nih. Semangat terus ya!");

    kangenBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const count = getMissCount() + 1;
      saveMissCount(count);

      const list = CONFIG.pesanKangen || ["Aku juga lagi kangen kamu."];
      const msg = list[missIdx % list.length];
      missIdx++;

      const rect = kangenBtn.getBoundingClientRect();
      spawnFloatingHeart(rect.left + rect.width / 2, rect.top);

      kangenBubble.innerHTML = `
        <div class="comp-bubble-head">
          <span class="comp-bubble-tag">Pesan Kangen</span>
          <button type="button" class="comp-bubble-close" aria-label="Tutup">×</button>
        </div>
        <p class="comp-bubble-text">${msg}</p>
        <div class="comp-bubble-meta">Sudah ${count}× kamu bilang kangen.</div>
        ${
          waNumber
            ? `<a class="comp-wa-link" href="https://wa.me/${waNumber}?text=${waText}" target="_blank" rel="noopener noreferrer">Kirim ke WA</a>`
            : ""
        }
      `;
      kangenBubble.classList.add("is-open");

      kangenBubble.querySelector(".comp-bubble-close")?.addEventListener("click", () => {
        kangenBubble.classList.remove("is-open");
      });
    });

    document.addEventListener("click", (e) => {
      if (!kangenBubble.contains(e.target) && !kangenBtn.contains(e.target)) {
        kangenBubble.classList.remove("is-open");
      }
    });
  }

  // 2. Bot Kucing Lucu (kanan bawah)
  const oldCat = findOldCatButton();
  if (oldCat) oldCat.style.display = "none";

  let catBtn = document.getElementById("cute-cat-btn");
  if (!catBtn) {
    catBtn = document.createElement("button");
    catBtn.type = "button";
    catBtn.id = "cute-cat-btn";
    catBtn.className = "cute-cat-btn";
    catBtn.setAttribute("aria-label", "Teman kucing");
    catBtn.innerHTML = CUTE_CAT_SVG;
    document.body.appendChild(catBtn);
  }

  if (!catBtn.dataset.compReady) {
    catBtn.dataset.compReady = "1";

    let s2Idx = 0;
    let reasonIdx = 0;
    let prayerIdx = 0;

    const catBubble = document.createElement("div");
    catBubble.className = "comp-bubble comp-bubble-right";
    document.body.appendChild(catBubble);

    const s2Messages = [
      "Meow! Pelan-pelan aja S2-nya, istirahat kalau capek, ya.",
      "Tesis dan tugas nggak akan menang lawan kamu. Semangat terus!",
      "Jangan lupa minum air putih. Kamu hebat sudah sejauh ini.",
    ];

    const prayerMessages = [
      "Semoga S2 kamu lancar dan aku segera dapat kerjaan yang baik.",
      "Semoga kita masih sering ketawa bareng naik motor Beat tua, panas maupun hujan.",
      "Semoga hari-hari kita selalu tenang, sehat, dan cukup.",
    ];

    const hopCat = () => {
      catBtn.classList.remove("cat-hop");
      void catBtn.offsetWidth;
      catBtn.classList.add("cat-hop");
    };

    const renderCatBubble = (tag, text) => {
      catBubble.innerHTML = `
        <div class="comp-bubble-head">
          <span class="comp-bubble-tag">${tag}</span>
          <button type="button" class="comp-bubble-close" aria-label="Tutup">×</button>
        </div>
        <p class="comp-bubble-text">${text}</p>
        <div class="comp-cat-actions">
          <button type="button" class="comp-cat-chip" data-cat-act="s2">Semangat S2</button>
          <button type="button" class="comp-cat-chip" data-cat-act="alasan">1 Alasan</button>
          <button type="button" class="comp-cat-chip" data-cat-act="doa">Doa kita</button>
        </div>
      `;
      catBubble.classList.add("is-open");

      catBubble.querySelector(".comp-bubble-close")?.addEventListener("click", () => {
        catBubble.classList.remove("is-open");
      });

      catBubble.querySelectorAll("[data-cat-act]").forEach((chip) => {
        chip.addEventListener("click", (ev) => {
          ev.stopPropagation();
          hopCat();
          const act = chip.dataset.catAct;
          if (act === "s2") {
            renderCatBubble("Semangat S2", s2Messages[s2Idx % s2Messages.length]);
            s2Idx++;
          } else if (act === "alasan") {
            const list = CONFIG.alasanToples || ["Kamu selalu bikin hariku tenang."];
            renderCatBubble("1 Alasan", list[reasonIdx % list.length]);
            reasonIdx++;
          } else {
            renderCatBubble("Doa Kita", prayerMessages[prayerIdx % prayerMessages.length]);
            prayerIdx++;
          }
        });
      });
    };

    // Biar tombol "Intip dulu" (atau tombol lain) bisa menyuruh kucing bicara
    catSpeakHandler = (tag, text) => {
      hopCat();
      renderCatBubble(tag, text);
    };

    catBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      hopCat();

      if (catBubble.classList.contains("is-open")) {
        catBubble.classList.remove("is-open");
      } else {
        renderCatBubble("Teman Kecil", "Meow! Mau pilih pesan yang mana hari ini?");
      }
    });

    document.addEventListener("click", (e) => {
      if (!catBubble.contains(e.target) && !catBtn.contains(e.target) && !e.target.closest("#btn-peek")) {
        catBubble.classList.remove("is-open");
      }
    });
  }
}