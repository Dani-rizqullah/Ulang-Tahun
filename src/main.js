import "./styles/base.css";
import "./styles/ambient.css";
import "./styles/transitions.css";
import "./styles/envelope.css";
import "./styles/letter.css";
import "./styles/gallery.css";
import "./styles/games.css";
import "./styles/finale.css";
import { CONFIG } from "./config.js";
import { mountCompanions, catSpeak } from "./utils/companions.js";
import { loadState, saveState } from "./state.js";
import { startCountdown } from "./utils/countdown.js";
import { toggleMusic } from "./utils/audio.js";
import { navigateSection } from "./utils/navigate.js";
import { mountEnvelope } from "./sections/envelope.js";
import { mountLetter } from "./sections/letter.js";
import { mountTimeless } from "./sections/timeless.js";
import { mountGallery } from "./sections/gallery.js";
import { mountScratchCard, mountConstellation, mountQuiz, mountPuzzle } from "./sections/games.js";
import { mountCake, mountCoupons, mountFinalLetter } from "./sections/finale.js";

const state = loadState();
const params = new URLSearchParams(window.location.search);
const isTestMode = params.get("uji") === CONFIG.kunciUji;

// Pastikan section tersedia di DOM
function ensureSection(id) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement("section");
    el.id = id;
    el.className = "story-section";
    el.hidden = true;
    const main = document.querySelector("main") || document.body;
    main.appendChild(el);
  }
  return el;
}

// Update indikator 4 bintang progres di header
function updateProgressStars() {
  const wrap = document.querySelector(".progress-stars");
  if (!wrap) return;

  if (wrap.children.length < 4) {
    wrap.innerHTML = Array.from({ length: 4 }, () => `<span class="star-badge">★</span>`).join("");
  }

  const doneList = [
    Boolean(state.game1Done),
    Boolean(state.game2Done),
    Boolean(state.game3Done),
    Boolean(state.game4Done),
  ];

  Array.from(wrap.children).forEach((badge, i) => {
    badge.classList.toggle("done", Boolean(doneList[i]));
  });
}

// 1. Nama & suasana langit sesuai jam membuka (saat masa hitung mundur)
document.querySelectorAll("[data-nama]").forEach((el) => {
  el.textContent = CONFIG.nama;
});

function getSkyByHour(hour) {
  if (hour >= 5 && hour < 10) return "fajar";
  if (hour >= 10 && hour < 16) return "pagi";
  if (hour >= 16 && hour < 19) return "senja";
  return "malam";
}

function getGreetingByHour(hour) {
  if (hour >= 5 && hour < 11) return "Selamat pagi. Ada sesuatu yang sedang menunggu kamu hari ini.";
  if (hour >= 11 && hour < 15) return "Selamat siang. Jangan lupa makan, kejutannya sebentar lagi.";
  if (hour >= 15 && hour < 19) return "Selamat sore. Langit sudah bersiap berganti malam.";
  return CONFIG.teks.countdownSubtitle;
}

const currentHour = new Date().getHours();
document.body.dataset.sky = getSkyByHour(currentHour);

const subtitleEl = document.getElementById("countdown-subtitle");
if (subtitleEl) {
  subtitleEl.textContent = getGreetingByHour(currentHour);
}

// 2. Parallax 3D halus mengikuti kursor / sentuhan
const ambient = document.getElementById("ambient-layer");
if (ambient && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const applyParallax = (clientX, clientY) => {
    const nx = (clientX / window.innerWidth - 0.5) * 18;
    const ny = (clientY / window.innerHeight - 0.5) * 14;
    ambient.style.setProperty("--px", `${nx.toFixed(1)}px`);
    ambient.style.setProperty("--py", `${ny.toFixed(1)}px`);
  };
  window.addEventListener("pointermove", (e) => applyParallax(e.clientX, e.clientY), { passive: true });
}

// 3. Canvas Rasi Bintang Interaktif (ketuk langit)
const canvas = document.createElement("canvas");
canvas.id = "constellation-canvas";
document.body.prepend(canvas);
const ctx = canvas.getContext("2d");
const userStars = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener("resize", resizeCanvas);

function drawConstellation() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (userStars.length === 0) return;

  const now = Date.now();
  while (userStars.length && now - userStars[0].t > 18000) {
    userStars.shift();
  }

  for (let i = 0; i < userStars.length; i++) {
    const p = userStars[i];
    const alpha = Math.max(0, 1 - (now - p.t) / 18000);

    if (i > 0) {
      const prev = userStars[i - 1];
      ctx.beginPath();
      ctx.moveTo(prev.x, prev.y);
      ctx.lineTo(p.x, p.y);
      ctx.strokeStyle = `rgba(242, 213, 147, ${(alpha * 0.48).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 248, 224, ${alpha.toFixed(2)})`;
    ctx.shadowColor = "rgba(242, 213, 147, 0.9)";
    ctx.shadowBlur = 12;
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  if (userStars.length > 0) {
    requestAnimationFrame(drawConstellation);
  }
}

document.getElementById("hitung-mundur")?.addEventListener("click", (e) => {
  if (e.target.closest("button")) return;
  userStars.push({ x: e.clientX, y: e.clientY, t: Date.now() });
  if (userStars.length > 14) userStars.shift();
  drawConstellation();
});

// 4. Lentera kecil dari tombol Kirim Peluk
function launchMiniLantern(startX) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lantern = document.createElement("span");
  lantern.className = "mini-lantern";
  lantern.style.left = `${startX}px`;
  lantern.style.setProperty("--sway-x", `${(Math.random() * 80 - 40).toFixed(0)}px`);
  document.body.appendChild(lantern);
  setTimeout(() => lantern.remove(), 5400);
}

// 5. Gimik interaktif editorial di layar countdown
function mountCountdownGimmicks() {
  const slot = document.getElementById("gimmick-slot");
  const stage = document.querySelector(".hero-stage");
  if (!slot || !stage) return;

  const peekMessages = [
    "Belum waktunya dibuka.",
    "Sabar sedikit lagi, ya.",
    "Tunggu tepat pukul 00.00 WIB.",
    "Biar kejutannya terasa utuh nanti malam.",
    "Kalau sudah tidak sabar, lepaskan satu lentera dulu.",
  ];
  let peekIdx = 0;
  let lanternCount = 0;
  let toastTimer = null;

  slot.innerHTML = `
    <div class="countdown-gimmicks">
      <button type="button" class="btn-gimmick" id="btn-peek">Intip dulu</button>
      <button type="button" class="btn-gimmick btn-gimmick-hug" id="btn-hug">Kirim peluk</button>
    </div>
    <p class="gimmick-toast" id="gimmick-toast" aria-live="polite"></p>
    <p class="countdown-hint">Ketuk langit untuk menggambar rasi bintang</p>
  `;

  const toast = document.getElementById("gimmick-toast");
  const showToast = (msg) => {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  };

  document.getElementById("btn-peek").addEventListener("click", () => {
    const message = peekMessages[peekIdx % peekMessages.length];
    peekIdx++;
    catSpeak("Meow! Belum Waktunya", message);
    stage.classList.remove("stage-shake");
    void stage.offsetWidth;
    stage.classList.add("stage-shake");
  });

  document.getElementById("btn-hug").addEventListener("click", (e) => {
    lanternCount++;
    showToast(`Satu lentera dilepas. Total ${lanternCount} peluk.`);
    const rect = e.currentTarget.getBoundingClientRect();
    launchMiniLantern(rect.left + rect.width / 2);
  });

  const eyebrow = stage.querySelector(".eyebrow");
  if (eyebrow) {
    let taps = 0;
    const skies = ["malam", "fajar", "pagi", "embun", "teduh", "senja"];
    let skyIdx = Math.max(0, skies.indexOf(document.body.dataset.sky));
    eyebrow.style.cursor = "pointer";
    eyebrow.addEventListener("click", () => {
      taps++;
      if (taps >= 5) {
        taps = 0;
        skyIdx = (skyIdx + 1) % skies.length;
        document.body.dataset.sky = skies[skyIdx];
        showToast(`Suasana langit: ${skies[skyIdx]}`);
      }
    });
  }
}

// 6. Bintang, bokeh, kunang-kunang, bintang jatuh
function renderStars() {
  const container = document.getElementById("stars-container");
  if (!container) return;
  container.innerHTML = "";

  for (let i = 0; i < 65; i++) {
    const star = document.createElement("span");
    star.className = "star-dot";
    const size = Math.random() * 2.4 + 0.8;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.top = `${Math.random() * 82}%`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.setProperty("--dur", `${(Math.random() * 3 + 2.5).toFixed(2)}s`);
    star.style.setProperty("--delay", `${(Math.random() * 4).toFixed(2)}s`);
    container.appendChild(star);
  }
}

function renderBokehAndFireflies() {
  const container = document.getElementById("bokeh-container");
  if (!container) return;
  container.innerHTML = "";

  for (let i = 0; i < 16; i++) {
    const dot = document.createElement("span");
    dot.className = "bokeh-dot";
    const size = Math.random() * 24 + 12;
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.setProperty("--rise-dur", `${(Math.random() * 10 + 12).toFixed(2)}s`);
    dot.style.setProperty("--rise-delay", `${(Math.random() * 12).toFixed(2)}s`);
    container.appendChild(dot);
  }

  for (let i = 0; i < 14; i++) {
    const ff = document.createElement("span");
    ff.className = "firefly";
    ff.style.bottom = `${Math.random() * 22 + 4}%`;
    ff.style.left = `${Math.random() * 94 + 3}%`;
    ff.style.setProperty("--ff-dur", `${(Math.random() * 4 + 4).toFixed(2)}s`);
    ff.style.setProperty("--ff-delay", `${(Math.random() * 5).toFixed(2)}s`);
    ff.style.setProperty("--ff-x", `${(Math.random() * 44 - 22).toFixed(0)}px`);
    ff.style.setProperty("--ff-y", `${(Math.random() * -30 - 8).toFixed(0)}px`);
    container.appendChild(ff);
  }
}

function startShootingStars() {
  const container = document.getElementById("stars-container");
  if (!container) return;

  setInterval(() => {
    const sky = document.body.dataset.sky;
    if (sky !== "malam" && sky !== "senja") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const star = document.createElement("span");
    star.className = "shooting-star";
    star.style.setProperty("--start-y", `${Math.random() * 32 + 6}%`);
    star.style.setProperty("--start-x", `${Math.random() * 55 + 5}%`);
    container.appendChild(star);

    setTimeout(() => star.remove(), 1600);
  }, 4500);
}

// 7. Kontrol Musik & Alur Navigasi Lengkap
document.getElementById("music-toggle")?.addEventListener("click", toggleMusic);

function openEnvelopeStage({ direction = "forward", fromId = "hitung-mundur" } = {}) {
  document.getElementById("app-header").hidden = false;
  updateProgressStars();

  navigateSection({
    fromId,
    toId: "amplop",
    direction,
    sky: "fajar",
    onBeforeEnter: () => {
      mountEnvelope({
        alreadyOpened: direction === "back" ? true : state.envelopeOpened && !isTestMode,
        onOpen: () => {
          state.envelopeOpened = true;
          saveState(state);
        },
        onContinue: openLetterWithZoom,
      });
    },
  });
}

function openLetterWithZoom() {
  const envBox = document.getElementById("envelope-box");
  const envStage = document.querySelector(".envelope-stage");

  if (envBox) envBox.classList.add("zooming");
  if (envStage) envStage.classList.add("fading-out");

  setTimeout(() => {
    document.body.dataset.sky = "pagi";
  }, 220);

  setTimeout(() => {
    openLetterStage({ fromId: "amplop", direction: "forward" });
  }, 620);
}

function openLetterStage({ fromId = "amplop", direction = "forward" } = {}) {
  navigateSection({
    fromId,
    toId: "surat",
    direction,
    sky: "pagi",
    onBeforeEnter: () => {
      mountLetter({
        onBack: () => openEnvelopeStage({ direction: "back", fromId: "surat" }),
        onContinue: () => {
          state.letterRead = true;
          saveState(state);
          openTimelessStage({ fromId: "surat", direction: "forward" });
        },
      });
    },
  });
}

function openTimelessStage({ fromId = "surat", direction = "forward" } = {}) {
  navigateSection({
    fromId,
    toId: "hari-bersama",
    direction,
    sky: "embun",
    onBeforeEnter: () => {
      mountTimeless({
        onBack: () => openLetterStage({ fromId: "hari-bersama", direction: "back" }),
        onContinue: () => openGalleryStage({ fromId: "hari-bersama", direction: "forward" }),
      });
    },
  });
}

function openGalleryStage({ fromId = "hari-bersama", direction = "forward" } = {}) {
  navigateSection({
    fromId,
    toId: "galeri",
    direction,
    sky: "teduh",
    onBeforeEnter: () => {
      mountGallery({
        onBack: () => openTimelessStage({ fromId: "galeri", direction: "back" }),
        onContinue: () => openScratchStage({ fromId: "galeri", direction: "forward" }),
      });
    },
  });
}

function openScratchStage({ fromId = "galeri", direction = "forward" } = {}) {
  const container = ensureSection("gosok");
  navigateSection({
    fromId,
    toId: "gosok",
    direction,
    sky: "senja",
    onBeforeEnter: () => {
      mountScratchCard({
        container,
        completed: Boolean(state.game1Done) && !isTestMode,
        onComplete: () => {
          state.game1Done = true;
          saveState(state);
          updateProgressStars();
        },
        onBack: () => openGalleryStage({ fromId: "gosok", direction: "back" }),
        onContinue: () => openStarStage({ fromId: "gosok", direction: "forward" }),
      });
    },
  });
}

function openStarStage({ fromId = "gosok", direction = "forward" } = {}) {
  const container = ensureSection("bintang");
  navigateSection({
    fromId,
    toId: "bintang",
    direction,
    sky: "malam",
    onBeforeEnter: () => {
      mountConstellation({
        container,
        completed: Boolean(state.game2Done) && !isTestMode,
        onComplete: () => {
          state.game2Done = true;
          saveState(state);
          updateProgressStars();
        },
        onBack: () => openScratchStage({ fromId: "bintang", direction: "back" }),
        onContinue: () => openQuizStage({ fromId: "bintang", direction: "forward" }),
      });
    },
  });
}

function openQuizStage({ fromId = "bintang", direction = "forward" } = {}) {
  const container = ensureSection("kuis");
  navigateSection({
    fromId,
    toId: "kuis",
    direction,
    sky: "embun",
    onBeforeEnter: () => {
      mountQuiz({
        container,
        completed: Boolean(state.game3Done) && !isTestMode,
        onComplete: () => {
          state.game3Done = true;
          saveState(state);
          updateProgressStars();
        },
        onBack: () => openStarStage({ fromId: "kuis", direction: "back" }),
        onContinue: () => openPuzzleStage({ fromId: "kuis", direction: "forward" }),
      });
    },
  });
}

function openPuzzleStage({ fromId = "kuis", direction = "forward" } = {}) {
  const container = ensureSection("puzzle");
  navigateSection({
    fromId,
    toId: "puzzle",
    direction,
    sky: "teduh",
    onBeforeEnter: () => {
      mountPuzzle({
        container,
        completed: Boolean(state.game4Done) && !isTestMode,
        onComplete: () => {
          state.game4Done = true;
          saveState(state);
          updateProgressStars();
        },
        onBack: () => openQuizStage({ fromId: "puzzle", direction: "back" }),
        onContinue: () => openCakeStage({ fromId: "puzzle", direction: "forward" }),
      });
    },
  });
}

function openCakeStage({ fromId = "puzzle", direction = "forward" } = {}) {
  const container = ensureSection("kue");
  navigateSection({
    fromId,
    toId: "kue",
    direction,
    sky: "malam",
    onBeforeEnter: () => {
      mountCake({
        container,
        blown: Boolean(state.candleBlown) && !isTestMode,
        onBlow: () => {
          state.candleBlown = true;
          saveState(state);
        },
        onBack: () => openPuzzleStage({ fromId: "kue", direction: "back" }),
        onContinue: () => openCouponStage({ fromId: "kue", direction: "forward" }),
      });
    },
  });
}

function openCouponStage({ fromId = "kue", direction = "forward" } = {}) {
  const container = ensureSection("kupon");
  navigateSection({
    fromId,
    toId: "kupon",
    direction,
    sky: "teduh",
    onBeforeEnter: () => {
      mountCoupons({
        container,
        redeemedIds: Array.isArray(state.redeemedCoupons) ? state.redeemedCoupons : [],
        onRedeem: (id) => {
          const list = Array.isArray(state.redeemedCoupons) ? state.redeemedCoupons : [];
          if (!list.includes(id)) list.push(id);
          state.redeemedCoupons = list;
          saveState(state);
        },
        onBack: () => openCakeStage({ fromId: "kupon", direction: "back" }),
        onContinue: () => openFinalLetterStage({ fromId: "kupon", direction: "forward" }),
      });
    },
  });
}

function openFinalLetterStage({ fromId = "kupon", direction = "forward" } = {}) {
  const container = ensureSection("penutup");
  navigateSection({
    fromId,
    toId: "penutup",
    direction,
    sky: "senja",
    onBeforeEnter: () => {
      mountFinalLetter({
        container,
        onBack: () => openCouponStage({ fromId: "penutup", direction: "back" }),
        onReplay: () => openEnvelopeStage({ fromId: "penutup", direction: "back" }),
      });
    },
  });
}

mountCountdownGimmicks();
renderStars();
mountCompanions();
renderBokehAndFireflies();
startShootingStars();
updateProgressStars();

if (isTestMode) {
  openEnvelopeStage({ direction: "forward", fromId: "hitung-mundur" });
} else {
  const pad = (n) => String(n).padStart(2, "0");
  const secEl = document.getElementById("cd-seconds");
  let lastSec = -1;

  startCountdown(
    CONFIG.target,
    ({ days, hours, minutes, seconds }) => {
      document.getElementById("cd-days").textContent = pad(days);
      document.getElementById("cd-hours").textContent = pad(hours);
      document.getElementById("cd-minutes").textContent = pad(minutes);
      secEl.textContent = pad(seconds);

      if (seconds !== lastSec) {
        lastSec = seconds;
        secEl.classList.add("tick");
        setTimeout(() => secEl.classList.remove("tick"), 240);
      }
    },
    () => openEnvelopeStage({ direction: "forward", fromId: "hitung-mundur" })
  );
}