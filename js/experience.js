"use strict";

/* A single open employer, with a collapsed overview by default. */
document.querySelectorAll("[data-career-picker]").forEach((picker) => {
  const choices = [...picker.querySelectorAll("[data-career-choice]")];
  const panels = [...picker.querySelectorAll("[data-career-panel]")];

  function select(id = null) {
    choices.forEach((choice) => {
      const open = choice.getAttribute("aria-controls") === id;
      choice.setAttribute("aria-expanded", String(open));
      choice.querySelector("[data-career-label]").textContent = open ? "Hide experience" : "View experience";
      choice.querySelector("[data-career-symbol]").textContent = open ? "−" : "+";
    });
    panels.forEach((panel) => { panel.hidden = panel.id !== id; });
  }

  if (!choices.length || choices.some((choice) => !panels.some((panel) => panel.id === choice.getAttribute("aria-controls")))) return;
  select();
  picker.classList.add("is-enhanced");
  choices.forEach((choice) => {
    choice.hidden = false;
    choice.addEventListener("click", () => select(choice.getAttribute("aria-expanded") === "true" ? null : choice.getAttribute("aria-controls")));
  });
});
