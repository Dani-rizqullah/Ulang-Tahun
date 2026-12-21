import { CONFIG } from "../config.js";

export function mountGallery({ onBack, onContinue }) {
  const section = document.getElementById("galeri");
  if (!section) return;

  const tilts = [-2.4, 1.8, -1.6, 2.2, -2, 1.5, -1.8, 2];
  const tapeTilts = [2.5, -2, -1.5, 2, 1.8, -2.5];

  section.innerHTML = `
    <div class="gallery-stage">
      <p class="eyebrow">Kenangan</p>
      <h2 class="gallery-heading">Potongan Kecil Kita</h2>
      <p class="gallery-sub">Ketuk foto mana saja untuk melihat lebih dekat.</p>

      <div class="polaroid-grid" id="polaroid-grid">
        ${CONFIG.foto
          .map(
            (f, i) => `
          <button
            type="button"
            class="polaroid-item"
            style="--tilt:${tilts[i % tilts.length]}deg; --tape-tilt:${tapeTilts[i % tapeTilts.length]}deg"
            data-src="${f.file}"
            data-caption="${f.keterangan}"
            aria-label="Perbesar foto: ${f.keterangan}"
          >
            <div class="polaroid-frame">
              <img
                src="${f.file}"
                alt="${f.keterangan}"
                loading="lazy"
              />
              <span class="polaroid-fallback" hidden style="display:none;">Foto ${String(i + 1).padStart(2, "0")}</span>
            </div>
            <span class="polaroid-caption">${f.keterangan}</span>
          </button>
        `
          )
          .join("")}
      </div>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-gallery-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-gallery-next">Lanjut</button>
      </div>
    </div>
  `;

  // Tangani load / error gambar agar fallback tidak menutupi foto
  section.querySelectorAll(".polaroid-frame").forEach((frame) => {
    const img = frame.querySelector("img");
    const fallback = frame.querySelector(".polaroid-fallback");
    if (!img || !fallback) return;

    const showPhoto = () => {
      img.style.display = "block";
      fallback.hidden = true;
      fallback.style.display = "none";
    };

    const showFallback = () => {
      img.style.display = "none";
      fallback.hidden = false;
      fallback.style.display = "flex";
    };

    img.addEventListener("load", showPhoto);
    img.addEventListener("error", showFallback);

    // Cek kalau gambar sudah selesai termuat dari cache
    if (img.complete) {
      if (img.naturalWidth > 0) showPhoto();
      else showFallback();
    }
  });

  const dialog = document.getElementById("photo-dialog");
  const dialogImg = document.getElementById("photo-dialog-img");
  const dialogCaption = document.getElementById("photo-dialog-caption");
  const closeBtn = document.getElementById("photo-dialog-close");

  section.querySelectorAll(".polaroid-item").forEach((item) => {
    item.addEventListener("click", () => {
      if (!dialog) return;
      dialogImg.src = item.dataset.src;
      dialogImg.alt = item.dataset.caption;
      dialogCaption.textContent = item.dataset.caption;
      dialog.showModal();
    });
  });

  if (closeBtn && dialog) {
    closeBtn.onclick = () => dialog.close();
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
  }

  document.getElementById("btn-gallery-back").addEventListener("click", () => onBack?.());
  document.getElementById("btn-gallery-next").addEventListener("click", () => onContinue?.());
}