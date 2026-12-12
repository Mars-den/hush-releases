"use strict";

// Apply the last explicit choice before paint. Follow macOS until then.
(() => {
  const key = "hush-moonlight";
  const system = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let choice;
  try { choice = localStorage.getItem(key); } catch { /* Private browsing */ }
  // Some browsers give each file its own storage in the local preview.
  if (location.protocol === "file:") {
    const override = new URLSearchParams(location.search).get("light");
    if (override === "day" || override === "night") choice = override;
  }

  function apply() {
    const night = choice == null ? system.matches : choice === "night";
    root.classList.toggle("night", night);
    const button = document.getElementById("light");
    if (button) {
      button.title = night ? "Switch to daylight" : "Switch to moonlight";
      button.setAttribute("aria-label", button.title);
    }
    if (location.protocol === "file:" && choice) {
      for (const link of document.querySelectorAll("a[data-page]")) link.search = "?light=" + choice;
    }
    document.dispatchEvent(new Event("appearancechange"));
  }

  apply();
  document.addEventListener("DOMContentLoaded", () => {
    apply();
    document.getElementById("light")?.addEventListener("click", () => {
      choice = root.classList.contains("night") ? "day" : "night";
      try { localStorage.setItem(key, choice); } catch { /* Keep the choice on this page. */ }
      apply();
    });
  });
  system.addEventListener("change", apply);
  window.addEventListener("storage", event => {
    if (event.key === key) { choice = event.newValue; apply(); }
  });
})();
