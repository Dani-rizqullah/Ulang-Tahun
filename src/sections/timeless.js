import { CONFIG } from "../config.js";

export function mountTimeless({ onBack, onContinue }) {
  const section = document.getElementById("hari-bersama");
  if (!section) return;

  section.innerHTML = `
    <div class="timeless-stage">
      <p class="eyebrow">Waktu kita</p>
      <div class="timeless-mark" aria-hidden="true">∞</div>
      <h2 class="timeless-title">${CONFIG.teks.tanpaTanggalJudul}</h2>
      <div class="timeless-rule" aria-hidden="true"></div>
      <p class="timeless-copy">${CONFIG.teks.tanpaTanggalIsi}</p>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-timeless-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-timeless-next">Lihat kenangan</button>
      </div>
    </div>
  `;

  document.getElementById("btn-timeless-back").addEventListener("click", () => onBack?.());
  document.getElementById("btn-timeless-next").addEventListener("click", () => onContinue?.());
}