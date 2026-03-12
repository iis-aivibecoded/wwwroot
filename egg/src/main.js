import { LowQualityEgg } from './egg.js';

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
const Cw = canvas.width;
const Ch = canvas.height;
canvas.width = Cw * dpr;
canvas.height = Ch * dpr;
canvas.style.width = Cw + "px";
canvas.style.height = Ch + "px";
ctx.scale(dpr, dpr);
ctx.lineJoin = 'round';

const egg = new LowQualityEgg(200,340);
let last = performance.now();

const qval = document.getElementById('qval');
const pokeBtn = document.getElementById('poke');
const shakeBtn = document.getElementById('shake');
const resetBtn = document.getElementById('reset');

// background music element (loop)
const bgm = document.getElementById('bgm');
let bgmStarted = false;
function tryPlayBgm(){
  if(bgmStarted || !bgm) return;
  // best-effort play on first user gesture
  bgm.volume = 0.6;
  bgm.play().catch(()=>{ /* ignore play failure (browsers) */ });
  bgmStarted = true;
}

pokeBtn.addEventListener('click', ()=> { tryPlayBgm(); egg.poke(0.09); flash(); updateHUD(); });
shakeBtn.addEventListener('click', ()=> { tryPlayBgm(); egg.shake(); flash(true); updateHUD(); });
resetBtn.addEventListener('click', ()=> { tryPlayBgm(); egg.reset(); updateHUD(); });

canvas.addEventListener('pointerdown', onPointerDown);
canvas.addEventListener('pointermove', onPointerMove);
canvas.addEventListener('pointerup', onPointerUp);
canvas.addEventListener('pointercancel', onPointerUp);

let dragging = false;
let lastY = 0;
function onPointerDown(e){
  tryPlayBgm();
  dragging = true;
  lastY = e.clientY;
  egg.poke(0.05);
  updateHUD();
}
function onPointerMove(e){
  if(!dragging) return;
  const dy = (e.clientY - lastY)/180;
  lastY = e.clientY;
  if(Math.abs(dy) > 0.06){
    egg.shake();
    updateHUD();
  } else {
    egg.poke(Math.min(0.06, Math.abs(dy)));
    updateHUD();
  }
}
function onPointerUp(){
  dragging = false;
}

function updateHUD(){
  const q = egg.quality;
  let label = 'Low';
  if(q > 0.5) label = 'Okay';
  if(q > 0.78) label = 'Good';
  if(q < 0.18) label = 'Very low';
  qval.textContent = label;
}

function flash(big=false){
  // small visual feedback by briefly changing canvas background
  const orig = ctx.fillStyle;
  ctx.fillStyle = big ? 'rgba(255,240,220,0.06)' : 'rgba(255,255,255,0.04)';
  ctx.fillRect(0,0,Cw,Ch);
  ctx.fillStyle = orig;
}

function loop(t){
  const dt = t - last;
  last = t;
  draw(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

function draw(time){
  // clear
  ctx.clearRect(0,0,Cw,Ch);

  // subtle background vignette
  const grad = ctx.createLinearGradient(0,0,0,Ch);
  grad.addColorStop(0, '#fbf7ef');
  grad.addColorStop(1, '#fff');
  ctx.fillStyle = grad;
  ctx.fillRect(0,0,Cw,Ch);

  // compute scale to center egg in canvas
  const cx = Cw/2;
  const cy = Ch/2 - 30;
  const scale = 1.0;

  // intentionally jitter egg seed slightly with time for living noise
  egg.noiseSeed += Math.sin(time*0.0007)*0.01;

  // draw low quality egg
  egg.renderTo(ctx, cx, cy, scale, time);

  // overlay deliberate "bad JPEG" block stripes for added low-quality effect
  const blocks = Math.max(3, Math.floor(6*(1-egg.quality)));
  ctx.globalAlpha = 0.06;
  for(let i=0;i<blocks;i++){
    const bx = (Math.sin(time*0.001*i + i)*0.5 + 0.5)*(Cw*0.8) + Cw*0.1;
    const by = (i/blocks)*Ch;
    const bw = 12 + i*6;
    const bh = 6 + ((i*13)%29);
    ctx.fillStyle = i%2? 'rgba(0,0,0,0.06)':'rgba(255,255,255,0.03)';
    ctx.fillRect(bx%(Cw-bw), by, bw, bh);
  }
  ctx.globalAlpha = 1;

  // small caption in canvas bottom-right (very subtle)
  ctx.fillStyle = 'rgba(30,20,10,0.35)';
  ctx.font = '11px system-ui, Arial';
  ctx.fillText('low quality egg', 12, Ch - 12);
}

// init
updateHUD();