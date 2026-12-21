import { CONFIG } from "../config.js";
import { playMusic } from "../utils/audio.js";
import { fireConfetti } from "../utils/effects.js";

export function mountEnvelope({ alreadyOpened = false, onOpen, onContinue }) {
  const section = document.getElementById("amplop");
  if (!section) return;

  const initial = (CONFIG.nama || "S").trim().charAt(0).toUpperCase();

  section.innerHTML = `
    <div class="envelope-stage">
      <p class="eyebrow">23 Desember 2026</p>
      <h2 class="envelope-heading">Untuk <em>${CONFIG.nama}</em></h2>
      <p class="envelope-sub">${CONFIG.teks.amplopSubtitle}</p>

      <div class="envelope-shell" id="envelope-shell" role="button" tabindex="0" aria-label="Ketuk untuk membuka amplop">
        <div class="envelope-box ${alreadyOpened ? "opened" : ""}" id="envelope-box">
          <div class="envelope-flap"></div>
          <div class="envelope-card">
            <span class="envelope-card-eyebrow">Catatan kecil</span>
            <p class="envelope-card-title">Selamat ulang tahun,<br />${CONFIG.nama}.</p>
            <span class="envelope-card-rule"></span>
          </div>
          <div class="envelope-pocket"></div>
          <div class="envelope-pocket-shade"></div>
          <div class="wax-seal">${initial}</div>
        </div>
      </div>

      <p class="envelope-hint ${alreadyOpened ? "hidden" : ""}" id="envelope-hint">
        Ketuk segel untuk membuka
      </p>

      <div class="envelope-actions ${alreadyOpened ? "show" : ""}" id="envelope-actions" ${alreadyOpened ? "" : "hidden"}>
        <button type="button" class="btn-primary" id="btn-to-surat">Baca surat</button>
      </div>
    </div>
  `;

  const shell = document.getElementById("envelope-shell");
  const box = document.getElementById("envelope-box");
  const hint = document.getElementById("envelope-hint");
  const actions = document.getElementById("envelope-actions");
  const nextBtn = document.getElementById("btn-to-surat");

  let locked = alreadyOpened;

  const handleOpen = () => {
    if (locked || box.classList.contains("opened")) return;
    locked = true;

    box.classList.add("opened");
    hint.classList.add("hidden");

    playMusic();
    fireConfetti();
    onOpen?.();

    setTimeout(() => {
      actions.hidden = false;
      requestAnimationFrame(() => actions.classList.add("show"));
    }, 950);
  };

  shell.addEventListener("click", handleOpen);
  shell.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleOpen();
    }
  });

  nextBtn.addEventListener("click", () => onContinue?.());
}