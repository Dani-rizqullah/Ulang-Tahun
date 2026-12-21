export async function getServerTimeOffset() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(window.location.href, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    });
    const dateHeader = res.headers.get("Date");
    if (dateHeader) {
      return new Date(dateHeader).getTime() - Date.now();
    }
  } catch {
    // Cadangan: gunakan jam HP
  } finally {
    clearTimeout(timer);
  }
  return 0;
}

export function startCountdown(targetIso, onTick, onFinish) {
  const targetMs = new Date(targetIso).getTime();
  let offsetMs = 0;
  let intervalId = null;
  let finished = false;

  const update = () => {
    const now = Date.now() + offsetMs;
    const diff = targetMs - now;

    if (diff <= 0) {
      onTick({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      if (!finished) {
        finished = true;
        if (intervalId) clearInterval(intervalId);
        onFinish();
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    onTick({ days, hours, minutes, seconds });
  };

  getServerTimeOffset().then((offset) => {
    offsetMs = offset;
    update();
  });

  update();
  intervalId = setInterval(update, 1000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) update();
  });
}