"use strict";

/*
 * Project groups are static. The selected article moves to the first row,
 * carrying its details with it. Original order is restored on collapse.
 */
document.querySelectorAll("[data-project-grid]").forEach(setupProjectGrid);

function setupProjectGrid(grid) {
  const cards = [...grid.querySelectorAll("[data-project]")];
  const entries = cards.map((card) => ({
    card,
    button: card.querySelector("[data-project-open]"),
    panel: card.querySelector("[data-project-panel]"),
    title: card.querySelector("h3")?.textContent
  }));
  if (!entries.length || entries.some(({ button, panel, title }) => !button || !panel || !title)) return;

  let selected = null;

  function render() {
    grid.classList.toggle("has-selection", selected !== null);
    entries.forEach((entry) => {
      const open = entry === selected;
      entry.card.classList.toggle("is-expanded", open);
      entry.panel.hidden = !open;
      entry.button.hidden = false;
      entry.button.setAttribute("aria-expanded", String(open));
      entry.button.setAttribute("aria-label", `View ${open ? "less" : "more"} about ${entry.title}`);
      entry.button.querySelector("[data-project-label]").textContent = open ? "View less" : "View more";
      entry.button.querySelector("[data-project-symbol]").textContent = open ? "−" : "+";
    });
    // Physically reorder the real articles, keeping visual and keyboard order aligned.
    const order = selected ? [selected, ...entries.filter((entry) => entry !== selected)] : entries;
    order.forEach(({ card }, index) => {
      if (grid.children[index] !== card) grid.insertBefore(card, grid.children[index] || null);
    });
  }

  entries.forEach((entry) => {
    entry.button.addEventListener("click", () => {
      selected = selected === entry ? null : entry;
      render();
      // Restore focus after the article moves. Scroll only if the control or
      // the top of an expanded card is no longer in the visible viewport.
      entry.button.focus({ preventScroll: true });
      const rect = entry.button.getBoundingClientRect();
      const cardTop = entry.card.getBoundingClientRect().top;
      const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      if (selected && (cardTop < headerBottom + 8 || rect.bottom > window.innerHeight)) {
        entry.card.scrollIntoView({ block: "start", behavior: "instant" });
      } else if (!selected && (rect.top < headerBottom + 8 || rect.bottom > window.innerHeight)) {
        entry.button.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    });
  });

  render();
  grid.classList.add("is-enhanced");
}

/* Beyond Work retains its decorative, looping native-scroll carousel. */
document.querySelectorAll("[data-reel]").forEach(setupReel);

function setupReel(section) {
  const viewport = section.querySelector("[data-reel-viewport]");
  const track = section.querySelector("[data-reel-track]");
  const controls = section.querySelector("[data-reel-controls]");
  if (!viewport || !track || !controls) return;
  const original = [...track.children];
  if (original.length < 2) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const hoverDevice = matchMedia("(hover: hover) and (pointer: fine)");
  const pauseButton = controls.querySelector("[data-reel-pause]");
  const previous = controls.querySelector("[data-reel-prev]");
  const next = controls.querySelector("[data-reel-next]");
  const label = section.querySelector("h2").textContent;
  let userPaused = false;
  let hovered = false;
  let pressed = false;
  let visible = !("IntersectionObserver" in window);
  let manualUntil = 0;
  let start = 0;
  let cycle = 0;
  let position = 0;
  let rendered = 0;
  let lastFrame = 0;

  function makeCopy(card) {
    const copy = card.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    copy.dataset.reelCopy = "";
    copy.removeAttribute("id");
    copy.querySelectorAll("[id]").forEach((item) => item.removeAttribute("id"));
    return copy;
  }

  const before = original.map(makeCopy);
  const after = original.map(makeCopy);
  track.prepend(...before);
  track.append(...after, ...original.map(makeCopy));
  controls.hidden = false;
  viewport.classList.add("is-enhanced");

  function wrap(value) {
    return cycle ? start + ((value - start) % cycle + cycle) % cycle : value;
  }

  function measure() {
    const left = (card) => card.getBoundingClientRect().left;
    const fraction = cycle ? ((viewport.scrollLeft - start) % cycle + cycle) % cycle / cycle : 0;
    start = left(original[0]) - left(before[0]);
    cycle = left(after[0]) - left(original[0]);
    viewport.scrollLeft = start + fraction * cycle;
    position = rendered = viewport.scrollLeft;
    manualUntil = performance.now() + 600;
  }

  function updatePause() {
    const stopped = userPaused || reducedMotion.matches;
    pauseButton.disabled = reducedMotion.matches;
    pauseButton.setAttribute("aria-label", reducedMotion.matches ? "Automatic scrolling disabled by reduced motion preference" : stopped ? `Resume ${label} scrolling` : `Pause ${label} scrolling`);
    pauseButton.title = reducedMotion.matches ? "Reduced motion is enabled" : stopped ? "Resume automatic scrolling" : "Pause automatic scrolling";
    pauseButton.querySelector("[data-pause-symbol]").textContent = stopped ? "▶" : "Ⅱ";
  }

  function step(direction) {
    if (!cycle) return;
    manualUntil = performance.now() + 1500;
    viewport.scrollLeft = wrap(viewport.scrollLeft);
    const distance = original[1].getBoundingClientRect().left - original[0].getBoundingClientRect().left;
    viewport.scrollBy({ left: direction * distance, behavior: reducedMotion.matches ? "auto" : "smooth" });
  }

  pauseButton.addEventListener("click", () => {
    userPaused = !userPaused;
    manualUntil = performance.now() + 500;
    updatePause();
  });
  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  viewport.addEventListener("pointerenter", () => { hovered = hoverDevice.matches; });
  viewport.addEventListener("pointerleave", () => { hovered = false; });
  viewport.addEventListener("pointerdown", () => { pressed = true; });
  function release() { if (pressed) manualUntil = performance.now() + 1400; pressed = false; }
  window.addEventListener("pointerup", release);
  window.addEventListener("pointercancel", release);
  viewport.addEventListener("wheel", () => { manualUntil = performance.now() + 1400; }, { passive: true });
  viewport.addEventListener("keydown", () => { manualUntil = performance.now() + 1000; });
  viewport.addEventListener("focusout", () => { manualUntil = performance.now() + 1000; });
  reducedMotion.addEventListener?.("change", updatePause);
  updatePause();
  measure();

  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(viewport);
  else window.addEventListener("resize", measure);
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 }).observe(viewport);
  }

  function animate(now) {
    const elapsed = lastFrame ? Math.min(now - lastFrame, 50) : 0;
    lastFrame = now;
    const canMove = cycle > 0 && visible && !document.hidden &&
      !reducedMotion.matches && !userPaused && !hovered && !pressed &&
      !document.querySelector(".contact-dialog[open]") &&
      !viewport.contains(document.activeElement) && now > manualUntil;
    if (canMove) {
      // Retain subpixel progress, but resync after native touch or arrow scrolling.
      if (Math.abs(viewport.scrollLeft - rendered) > 1) position = viewport.scrollLeft;
      position = wrap(position + elapsed * 0.024);
      viewport.scrollLeft = position;
      rendered = viewport.scrollLeft;
    } else {
      position = rendered = viewport.scrollLeft;
    }
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
}
