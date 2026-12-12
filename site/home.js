"use strict";

// Keep the seasonal illustration idle while the reader is elsewhere on the page.
const $ = id => document.getElementById(id);
const root = document.documentElement;
const canvas = document.querySelector("canvas");
const ctx = canvas.getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let night = root.classList.contains("night");
let moving = !reduced.matches;
let visible = false;
let width, height, horizon, scale, time = 0, last = 0, frame;

const download = $("download");
const preview = location.protocol === "file:" && document.body.dataset.release === "local";
if (preview || document.body.dataset.release === "ready") {
  download.href = preview ? "./Hush.zip" : download.dataset.href;
  download.removeAttribute("aria-disabled");
  if (preview) {
    download.download = "Hush.zip";
    const build = document.body.dataset.build;
    $("soon").textContent = build ? "Local build " + build + " · " : "Local build · ";
  } else {
    $("soon").hidden = true;
  }
}

function label(id, value) {
  $(id).title = value;
  $(id).setAttribute("aria-label", value);
}
document.addEventListener("appearancechange", () => {
  night = root.classList.contains("night");
  draw();
});

const letter = $("envelope");
letter.onclick = () => {
  const open = letter.getAttribute("aria-expanded") !== "true";
  letter.setAttribute("aria-expanded", String(open));
  letter.setAttribute("aria-label", open ? "Close the sample letter" : "Open the sample letter");
  if (open) letter.setAttribute("aria-describedby", "note");
  else letter.removeAttribute("aria-describedby");
  $("note").setAttribute("aria-hidden", String(!open));
  letter.querySelector(".invitation").textContent = open ? "Tuck it back" : "Open the letter";
};

const tau = Math.PI * 2;
const sin = Math.sin;
function noise(n) { const r = sin(n * 123.45) * 4781.237; return r - Math.floor(r); }
function line(color, weight = 1) {
  ctx.lineWidth = weight;
  ctx.strokeStyle = color;
  ctx.stroke();
}
function fill(color) { ctx.fillStyle = color; ctx.fill(); }
function dot(x, y, radius, color) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, tau);
  fill(color);
}
function water(x, depth = 0) {
  return horizon + scale * ((5 + depth * 2) * sin(x / (81 * scale) - time * .51 + depth * 4)
      + 1.65 * sin(x / (34 * scale) - time * .83 - depth * 2));
}

function vessel() {
  const ink = night ? "#bed0da" : "#25495b";
  const x = width * (.72 + .094 * sin(time / 17));
  ctx.save();
  ctx.translate(x, water(x) + 2 * scale);
  ctx.rotate(Math.atan((water(x+6) - water(x-6))/12));
  ctx.scale(scale,scale);
  const flag = 2.4 * sin(time*2.7);
  // The jib catches each gust just ahead of the mainsail, as in SailboatDrawing.
  const wind = 7.6 * time + .6 * sin(time * 1.7) + .23 * sin(time * 3.2);
  const billow = .6 + .18 * sin(time * .23 + 1) + .12 * sin(time * .61 + 2);
  const fullness = 3.1 * (billow - .45) + .45 * sin(time * 1.7);
  const flutter = 1.45 + .65 * billow + .32 * sin(time * 2.3);
  function sail(x, width, height, phase, color) {
    const point = (u, v, offset = 0) => [x + width * u + Math.sign(width) * offset * 2, -14 - height * v];
    const upper = fullness + flutter * sin(phase);
    const middle = fullness + flutter * sin(phase - 2);
    const lower = fullness * .5 + flutter * sin(phase - 4);
    const corner = flutter * sin(phase - 5.2);
    const a = point(.52, .70, upper), b = point(.86, .37, middle);
    ctx.beginPath();
    ctx.moveTo(...point(0, 1));
    ctx.bezierCurveTo(...point(.29,.86,upper*.42), ...a, (a[0]+b[0])/2, (a[1]+b[1])/2);
    ctx.bezierCurveTo(...b, ...point(.97,.19,lower), ...point(1,.012*corner,corner*.48));
    ctx.bezierCurveTo(...point(.72,-.035+.021*flutter*sin(phase-6.1)),
      ...point(.32,-.035+.012*flutter*sin(phase-7.2)), x,-13);
    ctx.closePath();
    fill(color); line(ink, 1.9);
  }
  ctx.beginPath();
  ctx.moveTo(-2, -95); ctx.lineTo(-2, -7);
  line(ink, 2.4);
  ctx.beginPath();
  ctx.moveTo(-3,-93);ctx.quadraticCurveTo(-11,-96+flag,-24,-90+flag);
  ctx.lineTo(-3,-86);ctx.closePath();
  fill("#da754b");
  sail(-6, -43, 69, wind - 1.25, night ? "#cedbe0" : "#fffdf2");
  sail(2, 40, 63, wind, night ? "#7895ab" : "#355f6e");
  ctx.beginPath();
  ctx.moveTo(-58,-8); ctx.quadraticCurveTo(0,-5,57,-9);
  ctx.lineTo(44,0);ctx.quadraticCurveTo(-4,6,-45,1);ctx.closePath();
  fill(ink);
  ctx.beginPath();ctx.moveTo(-42,-4);ctx.lineTo(40,-4);line(night ? "#354958" : "#f1d4a0",1);
  ctx.restore();
  for(let i=0;i<9;i++){
    const y = water(x) + (9+i*4.8)*scale;
    const dx = (5*sin(i*3+time) + 4*sin(i*11+time*1.3))*scale;
    const size = (41-i*4) * scale;
    ctx.beginPath();ctx.moveTo(x-size+dx,y);ctx.lineTo(x+size+dx,y);
    line(night ? "#d9e8ed47" : "#2142534a",1.7*scale);
  }
}

function sky() {
  const x = width*.23, y = horizon - 17*scale;
  if (night) {
    for (const [i, [dx,dy]] of [[-98,-11],[-61,-20],[54,-7],[101,-19]].entries()) {
      const glow = .5 + .5 * sin(time * (1.36 + i * .19) + i * 2.4);
      const r = (2.6 + glow) * scale;
      ctx.save();
      ctx.translate(x + dx * scale, y + (dy - 38) * scale);
      ctx.globalAlpha = .56 + .44 * glow;
      ctx.beginPath();
      ctx.moveTo(0, -1.45*r); ctx.lineTo(r, 0); ctx.lineTo(0, 1.45*r); ctx.lineTo(-r, 0);
      fill("#fff4c4");
      ctx.restore();
    }
    ctx.beginPath();
    ctx.arc(x,y-38*scale,32*scale,.14,Math.PI*1.43);
    ctx.bezierCurveTo(x-16*scale,y-47*scale,x+7*scale,y-29*scale,x+32*scale,y-34*scale);
    fill("#f7eac7");
  } else {
    dot(x,y,44*scale,"#eeb05b");
    ctx.strokeStyle = "#25495b";
    drawGulls(ctx, time, width, horizon, 48 * scale, reduced.matches ? "still" : "flight");
  }
}

function draw() {
  ctx.clearRect(0,0,width,height);
  ctx.lineCap="round";
  sky();
  ctx.beginPath();ctx.moveTo(0,water(0));
  for(let x=3;x<width+3;x+=3)ctx.lineTo(x,water(x));
  ctx.lineTo(width+4,height+4);ctx.lineTo(-4,height+4);ctx.lineTo(-4,water(0));ctx.closePath();
  fill(night ? "#284760" : "#b9d8d1");line(night?"#a8c8d3":"#527a82",1.4);
  ctx.save();
  ctx.clip();
  // Bands of fine ink follow the same pair of swells as the waterline.
  for(let i=0;i<135;i++) {
    const d=noise(i+1), y=9+Math.pow(d,1.6)*(height-horizon-8);
    const x=width*noise(100+i)+sin(time*.45+i)*12*scale;
    const len=(8+noise(i+751)*84)*(.45+d)*scale;
    ctx.beginPath();
    for(let j=0;j<=8;j++){
      const u=x+len*(j/8-.5);
      ctx.lineTo(u,water(u,d)+y);
    }
    ctx.globalAlpha=(.15+noise(37+i)*.37)*(1-d*.55);
    line(i%3===0 ? "#ffffff" : night?"#aecbd7":"#3f7b82",1+scale*d*.55);
  }
  ctx.globalAlpha=1;
  for(let i=0;i<22;i++){
    const u=width*.23+scale*(sin(i*22.3+time*.65)*11+sin(i*4.3)*i*1.4);
    const v=water(u)+scale*(6+i*5.2);
    const length=scale*(18+10*sin(time+2*i))*(1-i/27);
    ctx.beginPath();ctx.moveTo(u-length,v);ctx.lineTo(u+length,v);
    line(night?"#f8e9ba8a":"#fff4c4",scale*2.4);
  }
  ctx.restore();
  vessel();
}

function layout(){
  width=canvas.clientWidth; height=canvas.clientHeight;
  const ratio=Math.min(2,window.devicePixelRatio || 1);
  canvas.width=width*ratio;canvas.height=height*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  scale=Math.min(Math.max(.56,width/1220),height/610,1.6);
  horizon=height*(width <= 700 ? .80 : .746);
  draw();
}
function tick(now){
  if(now-last>=1000/30){
    time+=Math.min(.1,(now-last)/1000);
    last=now;draw();
  }
  frame=requestAnimationFrame(tick);
}
function motion(){
  root.classList.toggle("still",!moving);
  label("motion",moving?"Pause the waves":"Play the waves");
  cancelAnimationFrame(frame);
  if(visible && moving && !document.hidden) frame=requestAnimationFrame(tick);
}
$("motion").onclick=()=>{moving=!moving;motion();};
document.addEventListener("visibilitychange",motion);
reduced.addEventListener("change",()=>{moving=!reduced.matches; time=0; draw(); motion();});
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  motion();
}).observe(canvas);
new ResizeObserver(layout).observe(canvas);
layout();
motion();
