import { CONFIG } from "../config.js";

const STORAGE_KEY = "audio_choice_v1";

let htmlAudio = null;
let currentAudioSrc = "";
let audioCtx = null;
let isPlaying = false;
let melodyTimer = null;
let ambientNodes = [];
let pickerMounted = false;

function readSavedMode() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "musicbox";
  } catch {
    return "musicbox";
  }
}

function saveMode(mode) {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // Abaikan jika localStorage diblokir
  }
}

let currentMode = readSavedMode();

function getCtx() {
  try {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function stopSynth() {
  if (melodyTimer) {
    clearTimeout(melodyTimer);
    melodyTimer = null;
  }
  ambientNodes.forEach((node) => {
    try {
      if (node.stop) node.stop();
      if (node.disconnect) node.disconnect();
    } catch {
      // Abaikan
    }
  });
  ambientNodes = [];
}

function stopMp3() {
  try {
    if (htmlAudio) htmlAudio.pause();
  } catch {
    // Abaikan
  }
}

function playBellNote(freq, duration = 1.6, volume = 0.08) {
  const ctx = getCtx();
  if (!ctx || !freq) return;

  const now = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const osc2 = ctx.createOscillator();
  const gain = ctx.createGain();
  const harmGain = ctx.createGain();

  osc1.type = "sine";
  osc1.frequency.setValueAtTime(freq, now);

  osc2.type = "triangle";
  osc2.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  harmGain.gain.value = 0.22;

  osc1.connect(gain);
  osc2.connect(harmGain);
  harmGain.connect(gain);
  gain.connect(ctx.destination);

  osc1.start(now);
  osc2.start(now);
  osc1.stop(now + duration + 0.05);
  osc2.stop(now + duration + 0.05);
}

function startMusicBox() {
  stopSynth();
  const notes = [
    [392.0, 420], [392.0, 260], [440.0, 680], [392.0, 680], [523.25, 680], [493.88, 1200],
    [392.0, 420], [392.0, 260], [440.0, 680], [392.0, 680], [587.33, 680], [523.25, 1200],
    [392.0, 420], [392.0, 260], [783.99, 680], [659.25, 680], [523.25, 640], [493.88, 640], [440.0, 1050],
    [698.46, 420], [698.46, 260], [659.25, 680], [523.25, 680], [587.33, 680], [523.25, 1600],
    [0, 900],
  ];
  let idx = 0;

  const step = () => {
    if (!isPlaying || currentMode !== "musicbox") return;
    const [freq, wait] = notes[idx];
    if (freq > 0) playBellNote(freq, Math.max(1.2, wait / 620), 0.065);
    idx = (idx + 1) % notes.length;
    melodyTimer = setTimeout(step, wait);
  };
  step();
}

function startAmbientNight() {
  stopSynth();
  const ctx = getCtx();
  if (!ctx) return;

  const chord = [196.0, 246.94, 293.66, 369.99];
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.032, ctx.currentTime + 2.2);

  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 620;

  master.connect(filter);
  filter.connect(ctx.destination);
  ambientNodes.push(master, filter);

  chord.forEach((f, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? "sine" : "triangle";
    osc.frequency.value = f;
    osc.detune.value = (i - 1.5) * 4;
    osc.connect(master);
    osc.start();
    ambientNodes.push(osc);
  });

  const sparkleFreqs = [587.33, 659.25, 739.99, 783.99, 987.77];
  const twinkleLoop = () => {
    if (!isPlaying || currentMode !== "ambient") return;
    const f = sparkleFreqs[Math.floor(Math.random() * sparkleFreqs.length)];
    playBellNote(f, 2.6, 0.03);
    melodyTimer = setTimeout(twinkleLoop, 2200 + Math.random() * 2400);
  };
  twinkleLoop();
}

function playMp3Track(src, fallbackMode = "musicbox") {
  stopSynth();
  if (!src) {
    setAudioMode(fallbackMode);
    return;
  }

  if (!htmlAudio || currentAudioSrc !== src) {
    stopMp3();
    htmlAudio = new Audio(src);
    htmlAudio.loop = true;
    htmlAudio.volume = 0.55;
    currentAudioSrc = src;
  }

  htmlAudio.play().catch(() => {
    currentMode = fallbackMode;
    saveMode(currentMode);
    if (fallbackMode === "musicbox") startMusicBox();
    else if (fallbackMode === "ambient") startAmbientNight();
    updatePickerUI();
  });
}

export function playBlowChime() {
  try {
    const ctx = getCtx();
    if (!ctx) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => playBellNote(f, 2.2, 0.075), i * 110);
    });
  } catch {
    // Abaikan
  }
}

export function setAudioMode(mode) {
  currentMode = mode;
  saveMode(mode);

  stopMp3();
  stopSynth();

  if (mode === "off") {
    isPlaying = false;
  } else {
    isPlaying = true;
    if (mode === "mp3") {
      playMp3Track(CONFIG.audio?.musik || "/assets/audio/musik.mp3");
    } else if (mode === "guitar1") {
      playMp3Track(CONFIG.audio?.guitar1 || CONFIG.audio?.Guitar1 || "/assets/audio/guitar1.mp3");
    } else if (mode === "guitar2") {
      playMp3Track(CONFIG.audio?.guitar2 || CONFIG.audio?.Guitar2 || "/assets/audio/guitar2.mp3");
    } else if (mode === "piano") {
      playMp3Track(CONFIG.audio?.piano || CONFIG.audio?.Piano || "/assets/audio/piano.mp3");
    } else if (mode === "musicbox") {
      startMusicBox();
    } else if (mode === "ambient") {
      startAmbientNight();
    }
  }

  updatePickerUI();
  return isPlaying;
}

export function playMusic() {
  if (isPlaying) return true;
  const modeToPlay = currentMode === "off" ? "musicbox" : currentMode;
  return setAudioMode(modeToPlay);
}

export function toggleMusic() {
  mountAudioPicker();
  if (isPlaying) {
    isPlaying = false;
    stopMp3();
    stopSynth();
  } else {
    setAudioMode(currentMode === "off" ? "musicbox" : currentMode);
  }
  updatePickerUI();
  return isPlaying;
}

function updatePickerUI() {
  const toggleBtn = document.getElementById("music-toggle");
  if (toggleBtn) {
    toggleBtn.setAttribute("aria-pressed", String(isPlaying));
    toggleBtn.classList.toggle("is-playing", isPlaying);
  }

  const panel = document.getElementById("audio-picker-panel");
  if (panel) {
    panel.querySelectorAll("[data-audio-mode]").forEach((btn) => {
      const m = btn.dataset.audioMode;
      const active = (m === "off" && !isPlaying) || (isPlaying && currentMode === m);
      btn.classList.toggle("is-active", active);
    });
  }
}

export function mountAudioPicker() {
  if (pickerMounted || typeof document === "undefined" || !document.body) return;
  pickerMounted = true;

  if (!document.getElementById("audio-picker-style")) {
    const style = document.createElement("style");
    style.id = "audio-picker-style";
    style.textContent = `
      .audio-fab-wrap {
        position: fixed;
        top: 18px;
        right: 68px;
        z-index: 60;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        font-family: var(--font-sans, sans-serif);
      }
      .audio-picker-panel {
        display: none;
        flex-direction: column;
        gap: 6px;
        min-width: 196px;
        padding: 10px;
        border-radius: 14px;
        background: rgba(255, 253, 251, 0.94);
        border: 1px solid rgba(36, 56, 68, 0.12);
        box-shadow: 0 18px 40px rgba(15, 26, 38, 0.24);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
      }
      .audio-picker-panel.is-open {
        display: flex;
      }
      .audio-picker-title {
        font-size: 0.65rem;
        font-weight: 700;
        letter-spacing: 0.16em;
        text-transform: uppercase;
        color: rgba(36, 56, 68, 0.52);
        padding: 2px 6px 4px;
      }
      .audio-opt-btn {
        width: 100%;
        text-align: left;
        padding: 8px 10px;
        border-radius: 9px;
        border: 1px solid transparent;
        background: transparent;
        color: #243844;
        font-size: 0.8rem;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.18s ease, border-color 0.18s ease;
      }
      .audio-opt-btn:hover {
        background: rgba(36, 56, 68, 0.06);
      }
      .audio-opt-btn.is-active {
        background: #243844;
        color: #fffaf4;
      }
      .audio-fab-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        height: 36px;
        padding: 0 14px;
        border-radius: 999px;
        border: 1px solid rgba(255, 255, 255, 0.45);
        background: rgba(255, 253, 251, 0.88);
        color: #243844;
        font-size: 0.76rem;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 8px 22px rgba(15, 26, 38, 0.18);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
      }
    `;
    document.head.appendChild(style);
  }

  const wrap = document.createElement("div");
  wrap.className = "audio-fab-wrap";
  wrap.innerHTML = `
    <button type="button" class="audio-fab-btn" id="audio-fab-btn" aria-expanded="false">
      <span aria-hidden="true">♪</span>
      <span>Audio</span>
    </button>
    <div class="audio-picker-panel" id="audio-picker-panel" role="menu" aria-label="Pilih audio latar">
      <div class="audio-picker-title">Suasana Audio</div>
      <button type="button" class="audio-opt-btn" data-audio-mode="musicbox">♪ Kotak Musik Lembut</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="ambient">✦ Lagu Malam Hangat</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="mp3">♫ Musik Pilihan (MP3)</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="guitar1">🎸 Gitar 1</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="guitar2">🎸 Gitar 2</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="piano">🎹 Piano</button>
      <button type="button" class="audio-opt-btn" data-audio-mode="off">○ Hening</button>
    </div>
  `;
  document.body.appendChild(wrap);

  const fab = document.getElementById("audio-fab-btn");
  const panel = document.getElementById("audio-picker-panel");

  fab.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = panel.classList.toggle("is-open");
    fab.setAttribute("aria-expanded", String(open));
  });

  panel.querySelectorAll("[data-audio-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setAudioMode(btn.dataset.audioMode);
      panel.classList.remove("is-open");
      fab.setAttribute("aria-expanded", "false");
    });
  });

  document.addEventListener("click", (e) => {
    if (!wrap.contains(e.target)) {
      panel.classList.remove("is-open");
      fab.setAttribute("aria-expanded", "false");
    }
  });

  updatePickerUI();
}

if (typeof document !== "undefined") {
  const safeMount = () => {
    try {
      mountAudioPicker();
    } catch {
      // Abaikan agar tidak mematikan aplikasi utama
    }
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", safeMount, { once: true });
  } else {
    setTimeout(safeMount, 0);
  }
}