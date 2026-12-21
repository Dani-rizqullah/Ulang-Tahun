import confetti from "canvas-confetti";

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function fireConfetti() {
  if (reducedMotion()) return;
  try {
    confetti({
      particleCount: 80,
      spread: 72,
      startVelocity: 36,
      origin: { y: 0.62 },
      colors: ["#e3a7a1", "#a7c4b2", "#f2d593", "#faf7f2"],
      ticks: 220,
    });
  } catch {
    // Tetap aman jika library gagal dimuat
  }
}