import { CONFIG } from "../config.js";

export function mountLetter({ onContinue }) {
  const section = document.getElementById("surat");
  if (!section) return;

  section.innerHTML = `
    <div class="letter-stage">
      <article class="letter-paper" id="letter-paper" aria-label="Surat utama">
        <div class="letter-meta">
          <span>Untuk ${CONFIG.nama}</span>
          <span>23 · 12 · 2026</span>
        </div>
        <div class="letter-rule" aria-hidden="true"></div>
        <div class="letter-body" id="letter-body"></div>
        <div class="letter-sign" id="letter-sign">Dengan sepenuh hati.</div>
      </article>

      <div class="letter-actions">
        <button type="button" class="btn-secondary" id="btn-letter-all">Tampilkan semua</button>
        <button type="button" class="btn-primary" id="btn-letter-next">Lanjut</button>
      </div>
      <p class="letter-hint" id="letter-hint">Ketuk kertas surat untuk langsung membuka seluruh isi</p>
    </div>
  `;

  const body = document.getElementById("letter-body");
  const sign = document.getElementById("letter-sign");
  const hint = document.getElementById("letter-hint");
  const paper = document.getElementById("letter-paper");
  const showAllBtn = document.getElementById("btn-letter-all");
  const nextBtn = document.getElementById("btn-letter-next");

  const timers = [];
  let allShown = false;

  const showAll = () => {
    if (allShown) return;
    allShown = true;
    timers.forEach(clearTimeout);
    body.querySelectorAll("p").forEach((p) => p.classList.add("visible"));
    sign.classList.add("visible");
    hint.classList.add("hidden");
    showAllBtn.hidden = true;
  };

  CONFIG.suratUtama.forEach((text, i) => {
    const p = document.createElement("p");
    p.textContent = text.replaceAll("[Nama]", CONFIG.nama);
    body.appendChild(p);
    timers.push(setTimeout(() => p.classList.add("visible"), i * 1100 + 250));
  });

  timers.push(
    setTimeout(() => {
      sign.classList.add("visible");
      hint.classList.add("hidden");
      showAllBtn.hidden = true;
      allShown = true;
    }, CONFIG.suratUtama.length * 1100 + 400)
  );

  paper.addEventListener("click", showAll);
  showAllBtn.addEventListener("click", showAll);
  nextBtn.addEventListener("click", () => onContinue?.());
}