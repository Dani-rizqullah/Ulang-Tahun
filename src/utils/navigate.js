let isTransitioning = false;

export function navigateSection({
  fromId,
  toId,
  direction = "forward",
  sky = null,
  onBeforeEnter = null,
  onAfterEnter = null,
}) {
  if (isTransitioning) return;

  const fromEl = document.getElementById(fromId);
  const toEl = document.getElementById(toId);
  if (!toEl) return;

  isTransitioning = true;

  const exitClass = direction === "back" ? "section-exit-back" : "section-exit-forward";
  const enterClass = direction === "back" ? "section-enter-back" : "section-enter-forward";

  if (sky) {
    document.body.dataset.sky = sky;
  }

  const showTarget = () => {
    if (fromEl) {
      fromEl.hidden = true;
      fromEl.classList.remove("section-exit-forward", "section-exit-back");
    }

    onBeforeEnter?.();

    toEl.hidden = false;
    toEl.classList.remove("section-enter-forward", "section-enter-back");
    void toEl.offsetWidth;
    toEl.classList.add(enterClass);

    window.scrollTo({ top: 0, behavior: "instant" });

    setTimeout(() => {
      toEl.classList.remove(enterClass);
      isTransitioning = false;
      onAfterEnter?.();
    }, 700);
  };

  if (fromEl && !fromEl.hidden) {
    fromEl.classList.remove("section-exit-forward", "section-exit-back");
    void fromEl.offsetWidth;
    fromEl.classList.add(exitClass);
    setTimeout(showTarget, 420);
  } else {
    showTarget();
  }
}