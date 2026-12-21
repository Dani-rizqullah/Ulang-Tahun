import { CONFIG } from "../config.js";
import { fireConfetti } from "../utils/effects.js";

/* =========================
   GAME 1: Gosok Kado (Scratch Card — Mouse + Touch)
   ========================= */
export function mountScratchCard({ container, completed = false, onComplete, onBack, onContinue }) {
  container.innerHTML = `
    <div class="game-stage">
      <p class="eyebrow">Permainan 1 dari 4</p>
      <h2 class="game-heading">Gosok Kado</h2>
      <p class="game-sub">Klik &amp; geser kursor atau jari di atas kartu emas untuk membuka kejutan kecilnya.</p>
      <div class="game-counter" id="scratch-counter">${completed ? "100% terbuka" : "0% terbuka"}</div>

      <div class="scratch-wrap">
        <div class="scratch-secret">
          <span class="scratch-secret-eyebrow">Kupon Spesial</span>
          <p class="scratch-secret-title">Satu hari penuh ditemani apa pun yang kamu mau, ${CONFIG.nama}.</p>
          <span class="scratch-secret-note">Berlaku kapan saja, tanpa kedaluwarsa.</span>
        </div>
        <canvas class="scratch-canvas ${completed ? "revealed" : ""}" id="scratch-canvas"></canvas>
      </div>

      <div class="puzzle-tools">
        <button type="button" class="btn-soft" id="btn-scratch-reveal" ${completed ? "hidden" : ""}>Buka langsung</button>
      </div>
      <p class="scratch-hint" id="scratch-hint">${completed ? "Hadiah rahasia sudah terbuka." : "Gosok sampai lebih dari separuh"}</p>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-scratch-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-scratch-next" ${completed ? "" : "hidden"}>Lanjut</button>
      </div>
    </div>
  `;

  const canvas = document.getElementById("scratch-canvas");
  const counter = document.getElementById("scratch-counter");
  const hint = document.getElementById("scratch-hint");
  const nextBtn = document.getElementById("btn-scratch-next");
  const revealBtn = document.getElementById("btn-scratch-reveal");

  document.getElementById("btn-scratch-back").addEventListener("click", () => onBack?.());
  nextBtn.addEventListener("click", () => onContinue?.());

  if (completed || !canvas) return;

  let revealed = false;
  let isDrawing = false;
  let lastPoint = null;
  let lastCheck = 0;

  const finishReveal = () => {
    if (revealed) return;
    revealed = true;
    canvas.classList.add("revealed");
    counter.textContent = "100% terbuka";
    hint.textContent = "Hadiah rahasia sudah terbuka.";
    if (revealBtn) revealBtn.hidden = true;
    nextBtn.hidden = false;
    fireConfetti();
    onComplete?.();
  };

  if (revealBtn) {
    revealBtn.addEventListener("click", finishReveal);
  }

  const setupCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.round(rect.width);
    const h = Math.round(rect.height);

    if (w < 10 || h < 10) {
      requestAnimationFrame(setupCanvas);
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#d7b98c");
    grad.addColorStop(0.5, "#f0dbb8");
    grad.addColorStop(1, "#c79e72");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
    for (let i = 0; i < 65; i++) {
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, Math.random() * 1.8 + 0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(36, 56, 68, 0.68)";
    ctx.font = 'italic 500 23px "Cormorant Garamond", Georgia, serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Gosok pelan-pelan", w / 2, h / 2 - 10);
    ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = "rgba(36, 56, 68, 0.5)";
    ctx.fillText("KLIK & GESER UNTUK MEMBUKA", w / 2, h / 2 + 16);

    const getPos = (clientX, clientY) => {
      const r = canvas.getBoundingClientRect();
      return {
        x: clientX - r.left,
        y: clientY - r.top,
      };
    };

    const checkProgress = () => {
      if (revealed) return;
      const now = Date.now();
      if (now - lastCheck < 140) return;
      lastCheck = now;

      const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let transparent = 0;
      let total = 0;
      for (let i = 3; i < pixels.length; i += 32) {
        total++;
        if (pixels[i] < 128) transparent++;
      }
      const pct = Math.min(100, Math.round((transparent / total) * 100));
      counter.textContent = `${pct}% terbuka`;

      if (pct >= 45) {
        finishReveal();
      }
    };

    const drawStroke = (x, y) => {
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 46;

      ctx.beginPath();
      if (lastPoint) {
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      } else {
        ctx.arc(x, y, 23, 0, Math.PI * 2);
        ctx.fill();
      }
      lastPoint = { x, y };
      checkProgress();
    };

    const start = (clientX, clientY) => {
      isDrawing = true;
      lastPoint = null;
      const { x, y } = getPos(clientX, clientY);
      drawStroke(x, y);
    };

    const move = (clientX, clientY) => {
      if (!isDrawing || revealed) return;
      const { x, y } = getPos(clientX, clientY);
      drawStroke(x, y);
    };

    const end = () => {
      isDrawing = false;
      lastPoint = null;
    };

    canvas.addEventListener("mousedown", (e) => {
      e.preventDefault();
      start(e.clientX, e.clientY);
    });
    window.addEventListener("mousemove", (e) => move(e.clientX, e.clientY));
    window.addEventListener("mouseup", end);

    canvas.addEventListener(
      "touchstart",
      (e) => {
        if (!e.touches.length) return;
        e.preventDefault();
        start(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );
    canvas.addEventListener(
      "touchmove",
      (e) => {
        if (!e.touches.length) return;
        e.preventDefault();
        move(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: false }
    );
    window.addEventListener("touchend", end);
  };

  requestAnimationFrame(setupCanvas);
}

/* =========================
   GAME 2: Hubungkan Bintang (Constellation)
   ========================= */
export function mountConstellation({ container, completed = false, onComplete, onBack, onContinue }) {
  const points = [
    { x: 50, y: 31 },
    { x: 34, y: 20 },
    { x: 18, y: 32 },
    { x: 24, y: 55 },
    { x: 50, y: 78 },
    { x: 76, y: 55 },
    { x: 82, y: 32 },
    { x: 66, y: 20 },
  ];

  let nextIdx = completed ? points.length : 0;

  container.innerHTML = `
    <div class="game-stage">
      <p class="eyebrow">Permainan 2 dari 4</p>
      <h2 class="game-heading">Hubungkan Bintang</h2>
      <p class="game-sub">Ketuk bintang secara berurutan dari angka 1 sampai 8 untuk melihat bentuknya.</p>
      <div class="game-counter" id="star-counter">${completed ? "8 / 8 terhubung" : "0 / 8 terhubung"}</div>

      <div class="constellation-box" id="constellation-box">
        <svg class="constellation-svg" id="constellation-svg" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
        ${points
          .map(
            (p, i) => `
          <button
            type="button"
            class="star-node ${completed ? "linked" : i === 0 ? "next" : ""}"
            data-idx="${i}"
            style="left:${p.x}%; top:${p.y}%;"
            aria-label="Bintang ${i + 1}"
          >${i + 1}</button>
        `
          )
          .join("")}
      </div>

      <p class="constellation-msg" id="constellation-msg" aria-live="polite">
        ${completed ? "Di antara ribuan bintang, tetap kamu yang paling tenang buat dilihat." : "Mulai dari bintang nomor 1."}
      </p>

      <div class="section-nav">
        <button type="button" class="btn-back" id="btn-star-back">← Kembali</button>
        <button type="button" class="btn-primary" id="btn-star-next" ${completed ? "" : "hidden"}>Lanjut</button>
      </div>
    </div>
  `;

  const svg = document.getElementById("constellation-svg");
  const counter = document.getElementById("star-counter");
  const msg = document.getElementById("constellation-msg");
  const nextBtn = document.getElementById("btn-star-next");

  const addLine = (a, b) => {
    const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
    line.setAttribute("x1", a.x);
    line.setAttribute("y1", a.y);
    line.setAttribute("x2", b.x);
    line.setAttribute("y2", b.y);
    line.setAttribute("class", "constellation-line");
    svg.appendChild(line);
  };

  const addHeartGlow = () => {
    const poly = document.createElementNS("http://www.w3.org/2000/svg", "polygon");
    poly.setAttribute("points", points.map((p) => `${p.x},${p.y}`).join(" "));
    poly.setAttribute("class", "constellation-glow");
    svg.appendChild(poly);
  };

  if (completed) {
    for (let i = 0; i < points.length; i++) {
      addLine(points[i], points[(i + 1) % points.length]);
    }
    addHeartGlow();
  }

  container.querySelectorAll(".star-node").forEach((node) => {
    node.addEventListener("click", () => {
      const idx = Number(node.dataset.idx);
      if (idx !== nextIdx) {
        node.classList.remove("wrong");
        void node.offsetWidth;
        node.classList.add("wrong");
        msg.textContent = `Ketuk bintang nomor ${nextIdx + 1} dulu, ya.`;
        return;
      }

      node.classList.remove("next");
      node.classList.add("linked");

      if (idx > 0) {
        addLine(points[idx - 1], points[idx]);
      }

      nextIdx++;
      counter.textContent = `${nextIdx} / ${points.length} terhubung`;

      if (nextIdx < points.length) {
        const upcoming = container.querySelector(`[data-idx="${nextIdx}"]`);
        if (upcoming) upcoming.classList.add("next");
        msg.textContent = `Bagus, lanjut ke nomor ${nextIdx + 1}.`;
      } else {
        addLine(points[points.length - 1], points[0]);
        addHeartGlow();
        msg.textContent = "Di antara ribuan bintang, tetap kamu yang paling tenang buat dilihat.";
        nextBtn.hidden = false;
        fireConfetti();
        onComplete?.();
      }
    });
  });

  document.getElementById("btn-star-back").addEventListener("click", () => onBack?.());
  nextBtn.addEventListener("click", () => onContinue?.());
}

/* =========================
   GAME 3: Seberapa Kenal Kita? (Kuis Santai)
   ========================= */
export function mountQuiz({ container, completed = false, onComplete, onBack, onContinue }) {
  const questions = [
    {
      q: "Kalau kita lagi diam bareng tanpa ngobrol, rasanya gimana?",
      options: [
        { text: "Canggung banget", good: false, reply: "Nggak mungkin, sama kamu diam saja rasanya tetap tenang." },
        { text: "Tetap nyaman dan hangat", good: true, reply: "Nah, itu alasan kenapa aku selalu betah di dekatmu." },
        { text: "Bikin ngantuk", good: false, reply: "Boleh juga sih, berarti kamu merasa aman." },
      ],
    },
    {
      q: "Hal kecil apa yang paling sering bikin hariku membaik?",
      options: [
        { text: "Kabar singkat dan cara kamu tertawa", good: true, reply: "Betul banget. Sesederhana itu sudah cukup buatku." },
        { text: "Cuaca mendung", good: false, reply: "Mendung enak sih, tapi suara kamu tetap nomor satu." },
        { text: "HP penuh baterai", good: false, reply: "Baterai penuh percuma kalau bukan chat dari kamu." },
      ],
    },
    {
      q: "Kalau nanti kamu lagi capek banget, apa yang paling aku mau kamu lakukan?",
      options: [
        { text: "Dipaksain kuat terus", good: false, reply: "Jangan. Kamu tidak perlu pura-pura kuat di depanku." },
        { text: "Istirahat dulu, nanti cerita", good: true, reply: "Benar. Aku selalu siap dengerin kapan pun kamu siap." },
        { text: "Hilang tanpa kabar", good: false, reply: "Nanti aku khawatir. Minimal kabari kalau mau tidur, ya." },
      ],
    },
    {
      q: "Kenapa kita tidak punya tanggal jadian?",
      options: [
        { text: "Lupa mencatat di kalender", good: false, reply: "Bukan lupa, memang sengaja." },
        { text: "Karena cinta nggak perlu dihitung harinya", good: true, reply: "Tepat. Cukup dijalani dengan tulus, hari ini dan seterusnya." },
        { text: "Tunggu tanggal cantik", good: false, reply: "Setiap hari sama kamu sudah cantik kok." },
      ],
    },
  ];

  let step = completed ? questions.length : 0;

  const render = () => {
    const isFinished = step >= questions.length;
    const item = questions[step];

    container.innerHTML = `
      <div class="game-stage">
        <p class="eyebrow">Permainan 3 dari 4</p>
        <h2 class="game-heading">Seberapa Kenal Kita?</h2>
        <p class="game-sub">Jawab santai saja, tidak ada nilai yang benar-benar salah di sini.</p>
        <div class="game-counter">${isFinished ? `${questions.length} / ${questions.length} selesai` : `Pertanyaan ${step + 1} dari ${questions.length}`}</div>

        <div class="quiz-card">
          <div class="quiz-progress">
            ${questions
              .map(
                (_, i) => `
              <span class="quiz-dot ${i < step ? "done" : i === step ? "active" : ""}"></span>
            `
              )
              .join("")}
          </div>

          ${
            isFinished
              ? `
            <p class="quiz-question">Terima kasih sudah bermain sampai selesai, ${CONFIG.nama}.</p>
            <p class="quiz-feedback" style="border-top:none; padding-top:0; margin-top:0;">
              Apa pun jawabannya, aku tetap bersyukur bisa mengenalmu sedekat ini.
            </p>
          `
              : `
            <p class="quiz-question">${item.q}</p>
            <div class="quiz-options">
              ${item.options
                .map(
                  (opt, i) => `
                <button type="button" class="quiz-opt" data-opt="${i}">${opt.text}</button>
              `
                )
                .join("")}
            </div>
            <div id="quiz-feedback-slot"></div>
          `
          }
        </div>

        <div class="section-nav">
          <button type="button" class="btn-back" id="btn-quiz-back">← Kembali</button>
          <button type="button" class="btn-primary" id="btn-quiz-next" ${isFinished ? "" : "hidden"}>Lanjut</button>
        </div>
      </div>
    `;

    document.getElementById("btn-quiz-back").addEventListener("click", () => onBack?.());
    const nextBtn = document.getElementById("btn-quiz-next");
    if (nextBtn) nextBtn.addEventListener("click", () => onContinue?.());

    if (isFinished) return;

    const feedbackSlot = document.getElementById("quiz-feedback-slot");
    const optBtns = container.querySelectorAll(".quiz-opt");

    optBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = item.options[Number(btn.dataset.opt)];
        optBtns.forEach((b) => (b.disabled = true));
        btn.classList.add(chosen.good ? "selected-good" : "selected-soft");

        feedbackSlot.innerHTML = `
          <p class="quiz-feedback">${chosen.reply}</p>
          <div class="quiz-card-actions">
            <button type="button" class="btn-primary" id="btn-quiz-continue">
              ${step + 1 < questions.length ? "Pertanyaan berikutnya" : "Selesai"}
            </button>
          </div>
        `;

        document.getElementById("btn-quiz-continue").addEventListener("click", () => {
          step++;
          if (step >= questions.length) {
            fireConfetti();
            onComplete?.();
          }
          render();
        });
      });
    });
  };

  render();
}

/* =========================
   GAME 4: Puzzle Drag & Drop Berantakan (3x3)
   ========================= */
export function mountPuzzle({ container, completed = false, onComplete, onBack, onContinue }) {
  const photoUrl = CONFIG.foto[0]?.file || "/assets/foto/01.jpg";
  const tints = ["#ead8c9", "#e6d2c1", "#e0cbb8", "#ecdcd0", "#e4cfc0", "#dec8b7", "#e9d8ca", "#e2cec0", "#d9c4b4"];
  let snapped = completed ? 9 : 0;
  let hasPhoto = false;

  const renderUI = () => {
    container.innerHTML = `
      <div class="game-stage">
        <p class="eyebrow">Permainan 4 dari 4</p>
        <h2 class="game-heading">Susun Kenangan</h2>
        <p class="game-sub">Seret potongan yang berantakan ke kotak bernomor yang sesuai sampai foto kembali utuh.</p>
        <div class="game-counter" id="puzzle-counter">${completed ? "9 / 9 tersusun" : "0 / 9 tersusun"}</div>

        <div class="dnd-stage" id="dnd-stage">
          <div class="dnd-board-frame">
            <div class="dnd-board ${completed ? "is-solved" : ""}" id="dnd-board">
              ${Array.from({ length: 9 }, (_, i) => `<div class="dnd-slot" data-slot="${i}">${i + 1}</div>`).join("")}
            </div>
          </div>

          <div class="dnd-tray ${completed ? "is-empty" : ""}" id="dnd-tray"></div>
        </div>

        <div class="puzzle-tools">
          <button type="button" class="btn-soft" id="btn-puzzle-shuffle">Acak ulang</button>
          <button type="button" class="btn-soft" id="btn-puzzle-solve" ${completed ? "hidden" : ""}>Susun otomatis</button>
        </div>
        <p class="puzzle-msg" id="puzzle-msg" aria-live="polite">
          ${completed ? "Utuh kembali, seperti caraku menyukai setiap bagian darimu." : ""}
        </p>

        <div class="section-nav">
          <button type="button" class="btn-back" id="btn-puzzle-back">← Kembali</button>
          <button type="button" class="btn-primary" id="btn-puzzle-next" ${completed ? "" : "hidden"}>Lanjut</button>
        </div>
      </div>
    `;

    const board = document.getElementById("dnd-board");
    const tray = document.getElementById("dnd-tray");
    const counter = document.getElementById("puzzle-counter");
    const msg = document.getElementById("puzzle-msg");
    const nextBtn = document.getElementById("btn-puzzle-next");
    const solveBtn = document.getElementById("btn-puzzle-solve");

    const createPiece = (id) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dnd-piece";
      btn.dataset.piece = String(id);
      const row = Math.floor(id / 3);
      const col = id % 3;

      if (hasPhoto) {
        btn.classList.add("has-photo");
        btn.style.backgroundImage = `url("${photoUrl}")`;
        btn.style.backgroundPosition = `${col * 50}% ${row * 50}%`;
      } else {
        btn.style.backgroundColor = tints[id];
      }

      btn.innerHTML = `<span class="dnd-piece-num">${id + 1}</span>`;
      btn.setAttribute("aria-label", `Potongan puzzle ${id + 1}`);
      return btn;
    };

    const finishAll = () => {
      board.classList.add("is-solved");
      tray.classList.add("is-empty");
      counter.textContent = "9 / 9 tersusun";
      msg.textContent = "Utuh kembali, seperti caraku menyukai setiap bagian darimu.";
      nextBtn.hidden = false;
      if (solveBtn) solveBtn.hidden = true;
      fireConfetti();
      onComplete?.();
    };

    const snapPieceToSlot = (piece, slot, silent = false) => {
      piece.classList.remove("is-dragging");
      piece.classList.add("is-snapped");
      piece.style.left = "0px";
      piece.style.top = "0px";
      piece.style.setProperty("--tilt", "0deg");
      piece.disabled = true;
      slot.classList.remove("is-hovered");
      slot.classList.add("is-filled");
      slot.appendChild(piece);

      if (!silent) {
        snapped++;
        counter.textContent = `${snapped} / 9 tersusun`;
        if (snapped >= 9) {
          finishAll();
        }
      }
    };

    const placeRandomInTray = (piece, idx) => {
      const trayW = Math.max(240, tray.clientWidth || 320);
      const trayH = Math.max(150, tray.clientHeight || 196);
      const pSize = 82;
      const maxX = Math.max(8, trayW - pSize - 8);
      const maxY = Math.max(8, trayH - pSize - 8);

      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const baseX = (col / 2.2) * maxX;
      const baseY = (row / 2.4) * maxY;
      const jitterX = (Math.random() - 0.5) * 28;
      const jitterY = (Math.random() - 0.5) * 22;

      const x = Math.min(maxX, Math.max(6, baseX + jitterX));
      const y = Math.min(maxY, Math.max(6, baseY + jitterY));
      const tilt = (Math.random() * 24 - 12).toFixed(1);

      piece.style.left = `${x.toFixed(0)}px`;
      piece.style.top = `${y.toFixed(0)}px`;
      piece.style.setProperty("--tilt", `${tilt}deg`);
      piece.dataset.homeX = piece.style.left;
      piece.dataset.homeY = piece.style.top;
    };

    const attachDrag = (piece, id) => {
      const targetSlot = board.querySelector(`[data-slot="${id}"]`);

      piece.addEventListener("pointerdown", (e) => {
        if (piece.classList.contains("is-snapped")) return;
        e.preventDefault();
        piece.setPointerCapture(e.pointerId);

        const trayRect = tray.getBoundingClientRect();
        const pieceRect = piece.getBoundingClientRect();
        const offsetX = e.clientX - pieceRect.left;
        const offsetY = e.clientY - pieceRect.top;

        piece.classList.add("is-dragging");
        piece.style.left = `${pieceRect.left - trayRect.left}px`;
        piece.style.top = `${pieceRect.top - trayRect.top}px`;

        const onMove = (ev) => {
          const newX = ev.clientX - trayRect.left - offsetX;
          const newY = ev.clientY - trayRect.top - offsetY;
          piece.style.left = `${newX}px`;
          piece.style.top = `${newY}px`;

          const pCenterX = ev.clientX - offsetX + pieceRect.width / 2;
          const pCenterY = ev.clientY - offsetY + pieceRect.height / 2;
          const sRect = targetSlot.getBoundingClientRect();
          const dist = Math.hypot(
            pCenterX - (sRect.left + sRect.width / 2),
            pCenterY - (sRect.top + sRect.height / 2)
          );
          targetSlot.classList.toggle("is-hovered", dist < 56);
        };

        const onUp = (ev) => {
          piece.removeEventListener("pointermove", onMove);
          piece.removeEventListener("pointerup", onUp);
          piece.removeEventListener("pointercancel", onUp);
          targetSlot.classList.remove("is-hovered");

          const pCenterX = ev.clientX - offsetX + pieceRect.width / 2;
          const pCenterY = ev.clientY - offsetY + pieceRect.height / 2;
          const sRect = targetSlot.getBoundingClientRect();
          const dist = Math.hypot(
            pCenterX - (sRect.left + sRect.width / 2),
            pCenterY - (sRect.top + sRect.height / 2)
          );

          if (dist < 56) {
            snapPieceToSlot(piece, targetSlot);
          } else {
            piece.classList.remove("is-dragging");
            piece.style.left = piece.dataset.homeX;
            piece.style.top = piece.dataset.homeY;
          }
        };

        piece.addEventListener("pointermove", onMove);
        piece.addEventListener("pointerup", onUp);
        piece.addEventListener("pointercancel", onUp);
      });
    };

    const order = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort(() => Math.random() - 0.5);

    if (completed) {
      for (let i = 0; i < 9; i++) {
        const piece = createPiece(i);
        const slot = board.querySelector(`[data-slot="${i}"]`);
        snapPieceToSlot(piece, slot, true);
      }
    } else {
      order.forEach((id, idx) => {
        const piece = createPiece(id);
        tray.appendChild(piece);
        requestAnimationFrame(() => placeRandomInTray(piece, idx));
        attachDrag(piece, id);
      });
    }

    document.getElementById("btn-puzzle-shuffle").addEventListener("click", () => {
      snapped = 0;
      completed = false;
      renderUI();
    });

    solveBtn?.addEventListener("click", () => {
      board.querySelectorAll("[data-slot]").forEach((slot) => {
        if (slot.classList.contains("is-filled")) return;
        const id = Number(slot.dataset.slot);
        const piece = tray.querySelector(`[data-piece="${id}"]`);
        if (piece) snapPieceToSlot(piece, slot);
      });
    });

    document.getElementById("btn-puzzle-back").addEventListener("click", () => onBack?.());
    nextBtn.addEventListener("click", () => onContinue?.());
  };

  const probe = new Image();
  probe.onload = () => {
    hasPhoto = true;
    renderUI();
  };
  probe.onerror = () => {
    hasPhoto = false;
    renderUI();
  };
  probe.src = photoUrl;
}