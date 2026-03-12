export class LowQualityEgg {
  constructor(width=140, height=240){
    this.w = width;
    this.h = height;
    this.quality = 0.28; // 0..1 where low = blocky
    this.cracks = 0; // 0..5
    this.color = {r:238,g:225,b:197};
    this.noiseSeed = Math.random()*1000;
    this.shimmer = 0;
  }

  poke(amount=0.08){
    this.shimmer = Math.min(1, this.shimmer + amount);
    this.quality = Math.max(0.08, this.quality - amount*0.6);
    this.cracks = Math.min(5, this.cracks + (amount>0.12?1:0));
  }

  shake(){
    this.quality = Math.max(0.02, this.quality - 0.18);
    this.cracks = Math.min(5, this.cracks + 1);
    this.shimmer = 1;
  }

  reset(){
    this.quality = 0.28;
    this.cracks = 0;
    this.shimmer = 0;
    this.noiseSeed = Math.random()*1000;
  }

  // Render a deliberately "low quality" pixelated, noisy egg to a given 2D context.
  renderTo(ctx, x, y, scale=1, time=0){
    const W = Math.max(32, Math.floor(this.w * scale * this.quality));
    const H = Math.max(48, Math.floor(this.h * scale * this.quality));
    // offscreen small canvas to create pixelation
    const off = document.createElement('canvas');
    off.width = W;
    off.height = H;
    const ox = off.getContext('2d');

    // base: gradient oval
    ox.clearRect(0,0,W,H);
    const g = ox.createLinearGradient(0,0,0,H);
    const r = this.color.r, gcol = this.color.g, b = this.color.b;
    g.addColorStop(0, `rgb(${Math.min(255,r+6)},${Math.min(255,gcol+6)},${Math.min(255,b+6)})`);
    g.addColorStop(1, `rgb(${r-8},${gcol-12},${b-10})`);
    ox.fillStyle = g;
    // draw oval
    ox.beginPath();
    ox.ellipse(W/2, H/2, W*0.42, H*0.52, 0, 0, Math.PI*2);
    ox.fill();

    // add grain/noise (low freq)
    const img = ox.getImageData(0,0,W,H);
    const data = img.data;
    const seed = this.noiseSeed;
    for(let i=0;i<data.length;i+=4){
      const px = (i/4)%W;
      const py = Math.floor((i/4)/W);
      // simple coherent-ish noise via sin/cos
      const n = Math.sin((px+seed)*0.14 + time*0.002)*0.6 + Math.cos((py-seed)*0.11 - time*0.003)*0.4;
      const amt = Math.floor((n)*8*(1-this.quality));
      data[i] = clamp(data[i] + amt + randInt(-3,3));
      data[i+1] = clamp(data[i+1] + Math.floor(amt*0.6) + randInt(-3,3));
      data[i+2] = clamp(data[i+2] + Math.floor(amt*0.2) + randInt(-3,3));
      // subtle desaturation for low quality
      if(Math.random() < 0.015*(1-this.quality)) {
        const h = (data[i]+data[i+1]+data[i+2])/3;
        data[i]=data[i+1]=data[i+2]=h + randInt(-6,6);
      }
    }
    ox.putImageData(img,0,0);

    // overlay cracks as thin dark strokes (drawn at small canvas scale)
    ox.strokeStyle = 'rgba(30,20,10,0.6)';
    ox.lineWidth = Math.max(1, Math.floor(2*(1-this.quality)));
    for(let c=0;c<this.cracks;c++){
      ox.beginPath();
      const sx = W*(0.35 + Math.random()*0.3);
      const sy = H*(0.05 + Math.random()*0.3);
      ox.moveTo(sx,sy);
      const seg = 3 + Math.floor(Math.random()*3);
      for(let s=0;s<seg;s++){
        const nx = sx + (Math.random()-0.5)*(W*0.18);
        const ny = sy + (Math.random()*H*0.6);
        ox.lineTo(nx,ny);
      }
      ox.stroke();
    }

    // slight highlight shimmer
    if(this.shimmer > 0.01){
      const alpha = Math.min(0.9, this.shimmer);
      ox.fillStyle = `rgba(255,255,255,${0.06*alpha})`;
      ox.beginPath();
      ox.ellipse(W*0.58, H*0.32, W*0.18, H*0.08, -0.6, 0, Math.PI*2);
      ox.fill();
      this.shimmer *= 0.92;
    } else {
      this.shimmer = 0;
    }

    // scale the offscreen tiny image up nearest-neighbor to preserve blockiness
    ctx.imageSmoothingEnabled = false;
    const destW = Math.floor(this.w * scale);
    const destH = Math.floor(this.h * scale);
    ctx.drawImage(off, x - destW/2, y - destH/2, destW, destH);

    // add a soft dark shadow around the egg (on main ctx, smoothed)
    ctx.imageSmoothingEnabled = true;
    ctx.beginPath();
    ctx.ellipse(x, y + destH*0.14, destW*0.45, destH*0.38, 0, 0, Math.PI*2);
    const shGrad = ctx.createRadialGradient(x, y + destH*0.14, destW*0.06, x, y + destH*0.14, destW*0.65);
    shGrad.addColorStop(0, 'rgba(0,0,0,0.06)');
    shGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = shGrad;
    ctx.fill();
  }
}

function clamp(v){ return Math.max(0, Math.min(255, v)); }
function randInt(a,b){ return Math.floor(a + Math.random()*(b-a+1)); }