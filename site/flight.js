"use strict";

// Same three angled strokes as SeasideGulls.swift. The sketchbook can stop
// the flock in place to isolate the wingbeats.
function drawGulls(ctx, t, width, horizon, radius, mode = "flight") {
  const {sin, cos, PI, exp, max} = Math;
  const course = mode === "flight" ? 2 * PI * t / 24.6 + .14 * sin(t * .32) + .09 * sin(t * .73) : 0;
  const turn = sin(course), distance = (1 - cos(course)) / 2;
  const drift = (.155 + .015 * sin(t * .43)) * turn;
  const formation = [[.33, 1.28, .26], [.365, 1.54, .18], [.31, 1.77, .11]];
  formation.forEach(([position, rise, span], i) => {
    const local = t - i * .38;
    const wind = mode === "flight" ? sin(local * .83) + .45 * sin(local * 1.57) : 0;
    const offset = (position - .33) * cos(course) + .016 * i * turn;
    const x = width * (.33 - drift + offset) + radius * .19 * wind;
    const dive = mode === "flight" ? exp(8 * (cos(course - 1.12 - .13 * i) - 1)) : 0;
    const dip = (.82 - .33 * i) * dive * (.87 + .13 * cos(t * .49));
    const climb = exp(13 * (cos(course - 1.61 - .10 * i) - 1));
    const height = rise + .58 * distance + i * .16 * turn * turn + .1 * wind - dip;
    const rhythm = sin(local * (1.09 + .09 * i) + .62 * sin(t * .47 + i));
    const burst = max(0, (rhythm - .36) / .64);
    const effort = mode === "still" ? 0 : mode === "beats" ? .85 :
      max(burst * burst * (3 - 2 * burst) * (1 - dive), climb);
    const phase = local * (2.12 + .28 * i) * 2 * PI + .55 * sin(local * 1.8);
    const beat = phase + .18 * cos(phase);
    const size = radius * span * (1 - .13 * distance);
    const bank = mode === "flight" ? -.31 * sin(course + .16 - .1 * i) ** 5 + .075 * wind + .16 * dip : 0;
    ctx.save();
    ctx.translate(x, horizon - radius * height + size * .075 * effort * sin(beat));
    ctx.rotate(bank);
    ctx.scale(size, size);
    ctx.lineWidth = Math.max(1 / size, .12);
    ctx.beginPath();
    for (const side of [-1, 1]) {
      const [bx, by, end] = side < 0 ? [-.4, -.42, -.28] : [.23, -.52, -.65];
      const fold = effort * max(0, cos(beat)), tip = effort * sin(beat - .82);
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(bx * 2 / 3, by * 2 / 3 - .23 * effort * sin(beat),
        (2 * bx + side) / 3 * (1 - .11 * fold), (2 * by + end) / 3 - .47 * effort * sin(beat - .38),
        side * (1 - .21 * fold - .14 * tip * tip - .26 * side * bank), end - .73 * tip + .18 * effort);
    }
    ctx.stroke();
    ctx.restore();
  });
}
