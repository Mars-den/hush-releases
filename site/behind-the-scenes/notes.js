"use strict";

for (const group of document.querySelectorAll(".options")) {
  const options = group.querySelectorAll("button");
  for (const button of options) {
    button.onclick = () => {
      for (const option of options) {
        option.setAttribute("aria-pressed", String(option === button));
        const note = option.getAttribute("aria-controls");
        if (note) document.getElementById(note).hidden = option !== button;
      }
      if (button.dataset.view) button.closest("figure[data-view], article").dataset.view = button.dataset.view;
      if (button.closest("#launch")) {
        document.getElementById("launch-caption").textContent = button.dataset.view === "early"
          ? "The keys had to wait for audio setup."
          : "The keys can go quiet first. The music follows.";
      }
    };
  }
}

// Sketch the same lights twice. Six still roam above the strip.
const lights = document.querySelector("#gather .lights");
const paths = [
  [58, 93], [116, 48], [258, 104], [368, 60], [438, 129], [512, 79],
  [48, 188, 82, 216], [86, 149, 100, 177], [184, 75, 141, 164],
  [137, 236, 147, 238], [145, 123, 178, 191], [204, 174, 193, 225],
  [232, 34, 214, 174], [295, 64, 250, 188], [248, 214, 264, 237],
  [312, 151, 313, 171], [345, 122, 331, 233], [392, 171, 356, 188],
  [409, 94, 388, 211], [461, 39, 408, 168], [471, 225, 437, 239],
  [475, 163, 457, 184], [524, 194, 482, 211]
];
for (const [x, y, endX, endY] of paths) {
  const light = document.createElementNS("http://www.w3.org/2000/svg", "use");
  light.setAttribute("href", "#firefly");
  light.setAttribute("x", x);
  light.setAttribute("y", y);
  if (endX !== undefined) {
    light.style.setProperty("--dx", (endX - x) + "px");
    light.style.setProperty("--dy", (endY - y) + "px");
  }
  lights.append(light);
}

const tear = document.getElementById("tear");
tear.onclick = () => {
  const torn = tear.getAttribute("aria-pressed") !== "true";
  tear.setAttribute("aria-pressed", String(torn));
  tear.querySelector("span").textContent = torn ? "Put it back" : "Tear the stub";
  tear.setAttribute("aria-label", torn ? "Put the ticket stub back" : "Tear off the ticket stub");
};

// Each excerpt is a deliberate audition. Never play two passes over one another.
const sounds = document.querySelectorAll("[data-sound]");
function stopListening() {
  for (const button of sounds) {
    document.getElementById(button.dataset.sound).pause();
    button.setAttribute("aria-pressed", "false");
  }
}
for (const button of sounds) {
  const cue = document.getElementById(button.dataset.sound);
  const status = document.querySelector(".audio-status");
  cue.onended = () => button.setAttribute("aria-pressed", "false");
  button.onclick = async () => {
    const playing = button.getAttribute("aria-pressed") === "true";
    stopListening();
    status.textContent = "";
    if (playing) return;
    button.setAttribute("aria-pressed", "true");
    cue.currentTime = 0;
    try { await cue.play(); }
    catch (error) {
      button.setAttribute("aria-pressed", "false");
      if (error.name !== "AbortError") status.textContent = "The sound couldn’t play. Try again.";
    }
  };
}
window.addEventListener("pagehide", stopListening);

// A short pass from Open sky. The rounded clouds drift against the flock.
function openSky(ctx, time, colors) {
  function cloud(x, y, scale, fill) {
    ctx.save();
    ctx.translate(x - time * 6 * scale, y);
    ctx.scale(scale, scale);
    const shape = new Path2D("M4 78C-5 56 10 41 35 44C45 5 87 2 110 26C142 -11 196 8 202 45Q255 35 248 81Q243 94 222 94L30 95Q9 94 4 78Z");
    ctx.fillStyle = fill;
    ctx.fill(shape);
    ctx.stroke(shape);
    ctx.lineWidth = 1.4;
    ctx.stroke(new Path2D("M45 42Q53 19 77 19M120 29Q137 10 153 13M21 98l92 2m17-1 75-1M220 51q18 1 19 17"));
    ctx.restore();
  }

  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 2;
  ctx.fillStyle = colors.gold;
  ctx.beginPath();
  ctx.arc(435, 121, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = colors.gold;
  ctx.stroke(new Path2D("M376 122Q374 63 432 62M396 64l-7-11m30 3-3-15m24 13 3-23m18 28 7-14m12 26 15-13m-2 31 16-6"));
  ctx.strokeStyle = colors.ink;
  cloud(293, 106, .98, colors.wash);
  cloud(61, 139, .83, colors.wash);
  cloud(206, 145, 1.05, colors.paper);
  ctx.stroke(new Path2D("M61 231q62-2 126 0m-78 9 44-1m83 18 115-1m95-36 61-1"));

  // Open sky uses two quadratic strokes, with a different rhythm for each bird.
  const lead = 240 + time * 28;
  for (const [lag, rise, span, phase] of [[0,0,49,0],[56,-29,36,2],[60,26,38,4],[114,37,29,1],[144,-14,25,5]]) {
    const x = lead - lag, y = 95 + rise - 4 * time + 5 * Math.sin(time * .5 + phase);
    const flap = Math.sin(time * (12 + phase * .55) + phase) * (.75 + .25 * Math.sin(time * .5 + phase));
    const lift = flap * span * .28, bend = lift * .2 + span * .12;
    ctx.beginPath();
    ctx.moveTo(x - span * .5, y - lift);
    ctx.quadraticCurveTo(x - span * .225, y - bend, x, y);
    ctx.quadraticCurveTo(x + span * .225, y - bend, x + span * .5, y - lift);
    ctx.lineWidth = span * .075;
    ctx.stroke();
  }
  ctx.strokeStyle = colors.red;
  ctx.lineWidth = 1.8;
  ctx.stroke(new Path2D("M77 57q-23 23-25 79m-8-12 8 13 10-13"));
  ctx.fillStyle = colors.red;
  ctx.rotate(-.07);
  ctx.fillText("the very first one", 37, 51);
}

function flightStudy(ctx, mode, time, colors) {
  if (mode === "sky") return openSky(ctx, time, colors);
  const flying = mode === "flight";
  ctx.strokeStyle = colors.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(24,222);
  ctx.bezierCurveTo(119,204,209,239,326,221);
  ctx.quadraticCurveTo(441,205,542,222);
  ctx.stroke();
  ctx.lineTo(488,228); ctx.lineTo(511,234); ctx.lineTo(281,245);
  ctx.lineTo(119,237); ctx.lineTo(155,231); ctx.lineTo(24,222);
  ctx.fillStyle = colors.wash;
  ctx.fill();
  ctx.stroke(new Path2D("M145 227q76 9 124 2m24 7 28-2m74-9 54-3m-49 10 14-1"));
  ctx.save();
  // Give the static poses extra space between the wingtips.
  const width = flying ? 1030 : 1850;
  ctx.translate(280 - width * .33, 0);
  drawGulls(ctx, time, width, 220, flying ? 74 : 92, mode);
  ctx.restore();
  if (!flying) {
    ctx.strokeStyle = colors.red;
    ctx.fillStyle = colors.red;
    ctx.stroke(new Path2D("M137 142Q189 155 252 107m-16 2 17-3-7 16"));
    ctx.rotate(-.075);
    ctx.fillText(mode === "still" ? "keep this angle" : "shoulder, then tip", 42, 136);
  }
}

// Short, replayable studies. Stop at a legible pose, including with reduced motion.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function setupFlightStudy() {
  const article = document.getElementById("flight");
  const duration = 4.9;
  const canvas = article.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  let frame;
  function show(play = false) {
    cancelAnimationFrame(frame);
    const mode = article.dataset.view;
    const style = getComputedStyle(document.documentElement);
    const colors = {gold: style.getPropertyValue("--gold"), ink: style.getPropertyValue("--pen"), paper: style.getPropertyValue("--paper"),
      red: style.getPropertyValue("--red"), wash: style.getPropertyValue("--wash")};
    const start = performance.now();
    const resting = {sky: 2.4, still: 0, beats: .24, flight: 4}[mode];
    const animate = play && !reduced.matches && mode !== "still";
    function render(now) {
      const t = (now - start) / 1000;
      ctx.save();
      ctx.scale(2,2);
      ctx.clearRect(0,0,560,276);
      ctx.lineCap = "round";
      ctx.font = "500 28px Writing, cursive";
      const elapsed = animate ? Math.min(t, duration) : resting;
      flightStudy(ctx, mode, elapsed, colors);
      ctx.restore();
      if (animate && t < duration) frame = requestAnimationFrame(render);
    }
    render(start);
  }
  article.querySelector(".options").addEventListener("click", event => {
    if (event.target.closest("button")) show(true);
  });
  document.addEventListener("appearancechange", () => show());
  reduced.addEventListener("change", () => show());
  show();
  document.fonts.ready.then(() => {
    const firstView = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      firstView.disconnect();
      if (article.dataset.view === "sky") show(true);
    }, {threshold: 0.35});
    firstView.observe(canvas);
  });
}
setupFlightStudy();
