import { CONFIG } from "../config.js";
import { fireConfetti } from "../utils/effects.js";

/* =========================
   BAGIAN 1: Kue & Tiup Lilin
   ========================= */
export function mountCake({ container, blown = false, onBlow, onBack, onContinue }) {
  let isBlown = blown;

  container.innerHTML = `
    <div class="finale-stage">
      <p class="eyebrow">Buat Harapan</p>
      <h2 class="finale-heading">Tiup Lilinnya</h2>
      <p class="finale-sub">${CONFIG.teks.harapan}</p>

      <div class="cake-scene ${isBlown ? "is-blown" : ""}" id="cake-scene">
        <div class="cake-glow" aria-hidden="true"></div>
        <div class="candle-wrap" aria-hidden="true">
          <span class="smoke"></span>
          <span class="flame"></span>
          <span class="wick"></span>
          <span class="candle-body"></span>
        </div>
        <div class="cake-top-tier" aria-hidden="true"></div>
        <div class="cake-bottom-tier" aria-hidden="true"></div>
        <div class="cake-plate" aria-hidden="true"></div>
      </div>

      <p class="cake-wish-msg" id="cake-wish-msg" aria-live="polite">
        ${isBlown ? CONFIG.teks.setelahLilin : ""}
      </p>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-cake-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-cake-blow" ${isBlown ? "hidden" : ""}>Tiup lilin</button>
        <button type="button" class="btn-primary" id="btn-cake-next" ${isBlown ? "" : "hidden"}>Lanjut</button>
      </div>
    </div>
  `;

  const scene = document.getElementById("cake-scene");
  const msg = document.getElementById("cake-wish-msg");
  const blowBtn = document.getElementById("btn-cake-blow");
  const nextBtn = document.getElementById("btn-cake-next");

  const doBlow = () => {
    if (isBlown) return;
    isBlown = true;
    scene.classList.add("is-blown");
    msg.textContent = CONFIG.teks.setelahLilin;
    blowBtn.hidden = true;
    nextBtn.hidden = false;
    fireConfetti();
    onBlow?.();
  };

  blowBtn.addEventListener("click", doBlow);
  scene.addEventListener("click", doBlow);
  document.getElementById("btn-cake-back").addEventListener("click", () => onBack?.());
  nextBtn.addEventListener("click", () => onContinue?.());
}

/* =========================
   BAGIAN 2: Kupon & Buka Saat
   ========================= */
export function mountCoupons({ container, redeemedIds = [], onRedeem, onBack, onContinue }) {
  const redeemedSet = new Set(redeemedIds);

  container.innerHTML = `
    <div class="finale-stage">
      <p class="eyebrow">Hadiah Kecil</p>
      <h2 class="finale-heading">Kupon &amp; Pesan Simpanan</h2>
      <p class="finale-sub">Simpan untuk kapan saja kamu butuh, tanpa batas waktu.</p>

      <div class="extras-block">
        <p class="extras-label">Kupon yang bisa dipakai</p>
        <div class="coupon-list">
          ${CONFIG.kupon
            .map((k) => {
              const used = redeemedSet.has(k.id);
              return `
                <div class="coupon-card ${used ? "is-redeemed" : ""}" data-coupon="${k.id}">
                  <span class="coupon-text">${k.teks}</span>
                  <button type="button" class="coupon-btn" data-redeem="${k.id}" ${used ? "disabled" : ""}>
                    ${used ? "Disimpan" : "Pakai"}
                  </button>
                </div>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="extras-block">
        <p class="extras-label">Buka saat kamu butuh</p>
        <div class="open-when-list">
          ${CONFIG.bukaSaat
            .map(
              (item) => `
              <div class="open-when-item">
                <button type="button" class="open-when-trigger">
                  <span>${item.judul}</span>
                  <span class="open-when-icon" aria-hidden="true">+</span>
                </button>
                <div class="open-when-body">${item.isi}</div>
              </div>
            `
            )
            .join("")}
        </div>
      </div>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-coupon-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-coupon-next">Baca surat terakhir</button>
      </div>
    </div>
  `;

  container.querySelectorAll("[data-redeem]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.redeem;
      if (redeemedSet.has(id)) return;
      redeemedSet.add(id);
      btn.disabled = true;
      btn.textContent = "Disimpan";
      btn.closest(".coupon-card")?.classList.add("is-redeemed");
      fireConfetti();
      onRedeem?.(id);
    });
  });

  container.querySelectorAll(".open-when-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      trigger.closest(".open-when-item")?.classList.toggle("is-open");
    });
  });

  document.getElementById("btn-coupon-back").addEventListener("click", () => onBack?.());
  document.getElementById("btn-coupon-next").addEventListener("click", () => onContinue?.());
}

/* =========================
   BAGIAN 3: Surat Terakhir (Upgraded Closing)
   ========================= */
function releaseFinalLantern(startX) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = document.createElement("span");
  el.className = "final-sky-lantern";
  el.style.left = `${startX}px`;
  el.style.setProperty("--sway-x", `${(Math.random() * 90 - 45).toFixed(0)}px`);
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 6200);
}

export function mountFinalLetter({ container, onBack, onReplay }) {
  const totalParas = CONFIG.suratTerakhir.length;
  const signDelay = (totalParas * 0.42 + 0.35).toFixed(2);
  const sealDelay = (totalParas * 0.42 + 0.7).toFixed(2);

  // Opsional: tambahkan `whatsapp: "628..."` di CONFIG jika ingin tombol balas WA
  const waNumber = CONFIG.whatsapp ? String(CONFIG.whatsapp).replace(/\D/g, "") : "";
  const waText = encodeURIComponent(
    `Makasih banyak ya sudah bikin ini. Aku udah baca sampai akhir. Peluk balik dari sini!`
  );

  container.innerHTML = `
    <div class="finale-stage">
      <p class="eyebrow">Penutup</p>
      <h2 class="finale-heading">Untuk ${CONFIG.nama}</h2>

      <article class="final-letter-card">
        ${CONFIG.suratTerakhir
          .map(
            (p, i) => `<p class="final-para" style="--p-delay:${(i * 0.42).toFixed(2)}s">${p}</p>`
          )
          .join("")}
        <p class="final-sign" style="--p-delay:${signDelay}s">${CONFIG.teks.penutup}</p>
        <div class="final-seal" style="--p-delay:${sealDelay}s" aria-hidden="true">✦</div>
      </article>

      <div class="final-actions-box">
        <div class="final-cta-row">
          <button type="button" class="btn-lantern-final" id="btn-final-lantern">Lepas 1 lentera</button>
          ${
            waNumber
              ? `<a class="btn-wa-final" href="https://wa.me/${waNumber}?text=${waText}" target="_blank" rel="noopener noreferrer">Kirim peluk balik</a>`
              : ""
          }
        </div>
        <p class="final-lantern-status" id="final-lantern-status" aria-live="polite"></p>
        <p class="final-date-stamp">23 Desember 2026 • Tanpa Tanggal, Selalu Bersama</p>
      </div>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-final-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-final-replay">Ulangi dari amplop</button>
      </div>
    </div>
  `;

  let lanternCount = 0;
  const statusEl = document.getElementById("final-lantern-status");
  const messages = [
    "Satu doa baik ikut naik ke langit.",
    "Semoga S2-nya lancar dan harimu selalu ringan.",
    "Terima kasih sudah jadi alasan untuk tetap melangkah.",
    "Lentera-lentera ini selalu punya jalan pulang ke kamu.",
  ];

  document.getElementById("btn-final-lantern").addEventListener("click", (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    releaseFinalLantern(rect.left + rect.width / 2);
    if (lanternCount === 0) fireConfetti();
    statusEl.textContent = messages[lanternCount % messages.length];
    lanternCount++;
  });

  document.getElementById("btn-final-back").addEventListener("click", () => onBack?.());
  document.getElementById("btn-final-replay").addEventListener("click", () => onReplay?.());
}