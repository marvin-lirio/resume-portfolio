"use strict";

/* Shared theme selection. CSS handles the system preference without JS. */
const modes = ["system", "light", "dark"];
const themeKey = "marvinlirio-theme-v3";
let theme = "system";

try {
  const saved = localStorage.getItem(themeKey);
  if (modes.includes(saved)) theme = saved;
} catch {
  // Continue with system mode if storage is unavailable.
}

const themeToggle = document.querySelector("#theme-toggle");
function applyTheme() {
  document.documentElement.dataset.theme = theme;
  if (themeToggle) {
    const next = modes[(modes.indexOf(theme) + 1) % modes.length];
    const label = `Theme: ${theme}. Switch to ${next} theme.`;
    themeToggle.setAttribute("aria-label", label);
    themeToggle.title = label;
    themeToggle.querySelector("[data-theme-symbol]").textContent =
      { system: "◐", light: "☀", dark: "☾" }[theme];
  }
}
applyTheme();

if (themeToggle) {
  themeToggle.hidden = false;
  themeToggle.addEventListener("click", () => {
    theme = modes[(modes.indexOf(theme) + 1) % modes.length];
    applyTheme();
    try { localStorage.setItem(themeKey, theme); } catch { /* Optional */ }
  });
}

/* Keep sticky navigation clear of anchors and programmatic scrolling.
   Its height can change when navigation wraps on narrow screens. */
const siteHeader = document.querySelector(".site-header");
if (siteHeader) {
  const measureHeader = () => {
    document.documentElement.style.setProperty(
      "--header-height", `${Math.ceil(siteHeader.getBoundingClientRect().height)}px`
    );
  };
  const updateHeader = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  measureHeader();
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });
  if ("ResizeObserver" in window) new ResizeObserver(measureHeader).observe(siteHeader);
  else window.addEventListener("resize", measureHeader);
}

/* Contact popup — native modal behavior (including Escape and focus trapping). */
const contactDialog = document.querySelector("#contact-dialog");
const contactButton = document.querySelector("#contact-open");
const contactFallback = document.querySelector("#contact-fallback");
const contactClose = document.querySelector("#contact-close");

if (contactDialog && contactButton && contactClose &&
    typeof contactDialog.showModal === "function") {
  contactButton.hidden = false;
  if (contactFallback) contactFallback.hidden = true;

  contactButton.addEventListener("click", () => {
    if (!contactDialog.open) {
      contactDialog.showModal();
      contactClose.focus();
    }
  });
  contactClose.addEventListener("click", () => contactDialog.close());
  contactDialog.addEventListener("close", () => contactButton.focus());
  contactDialog.addEventListener("click", (event) => {
    if (event.target !== contactDialog) return;
    const rect = contactDialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) {
      contactDialog.close();
    }
  });
}
