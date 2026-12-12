"use strict";

// A short, one-shot impression. Keep the original ticket prints at rest.
(() => {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const hover = matchMedia("(hover: hover) and (pointer: fine)");
  const snow = document.querySelector(".winter .snow");
  for (let i = 0; i < 29; i++) {
    const flake = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    flake.setAttribute("cx", 25 + (i * 83) % 303);
    flake.setAttribute("cy", 14 + (i * 7) % 10);
    flake.setAttribute("r", 4 + i % 5);
    flake.style.animationDelay = (i * 131 % 1020) + "ms";
    snow.append(flake);
  }
  for (const stamp of document.querySelectorAll(".stamp")) {
    let timer;
    function play() {
      if (stamp.classList.contains("playing")) return;
      stamp.classList.add("playing");
      timer = setTimeout(() => stamp.classList.remove("playing"), reduced.matches ? 600 : 2750);
    }
    stamp.addEventListener("pointerenter", event => {
      if (hover.matches && event.pointerType === "mouse") play();
    });
    stamp.addEventListener("click", play);
    reduced.addEventListener("change", () => {
      clearTimeout(timer);
      stamp.classList.remove("playing");
    });
  }
})();
