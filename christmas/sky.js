import { paintValley } from "./landscape.js";

const TAU = Math.PI * 2;

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(random) {
  const u = Math.max(random(), 1e-7);
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * random());
}

// Fractal value noise gives the galaxy a soft dust lane and irregular wisps.
function galaxy(ctx, length, spread, random) {
  const surface = document.createElement("canvas");
  const w = surface.width = Math.min(1500, Math.round(length));
  const h = surface.height = Math.round(w * spread * 2 / length);
  const g = surface.getContext("2d");
  const image = g.createImageData(w, h);
  const grid = Float32Array.from({length:65536}, random);
  function noise(x,y) {
    const i = Math.floor(x), j = Math.floor(y);
    const a = (i + j*256) & 65535;
    let u = x-i, v = y-j;
    u *= u * (3-2*u);
    v *= v * (3-2*v);
    return (1-v)*(grid[a]*(1-u) + grid[(a+1)&65535]*u) +
           v*(grid[(a+256)&65535]*(1-u) + grid[(a+257)&65535]*u);
  }
  for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
    const u = x/h, v = y/h;
    const warp = noise(u*4, v*5);
    const lane = (v-.51)*3.9 + (warp-.5)*.52 + .18*Math.sin(u*7);
    let n=0;
    for (let f=6, a=.48; f<470; f*=2.13, a*=.61)
      n += a*(noise(f*(u+.08*warp), f*(v+.05*warp))-.5);
    const value = Math.max(0,.48+n*1.68) * Math.exp(-lane*lane*2.5);
    const tint = noise(u*3+3,v*6);
    const k = 4*(x+y*w);
    image.data[k] = 32+tint*110;
    image.data[k+1] = 96+tint*25;
    image.data[k+2] = 215;
    image.data[k+3] = 90*value*value;
  }
  g.putImageData(image,0,0);
  ctx.drawImage(surface, -length/2, -spread, length, spread*2);
}

function drawStar(ctx, x, y, radius, alpha, warm, flare = false) {
  const tint = warm ? `255, 232, 190` : `201, 224, 255`;
  ctx.fillStyle = `rgba(${tint}, ${alpha})`;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fill();

  if (!flare) return;
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 9);
  halo.addColorStop(0, `rgba(${tint}, ${alpha * 0.36})`);
  halo.addColorStop(1, `rgba(${tint}, 0)`);
  ctx.fillStyle = halo;
  ctx.fillRect(x - radius * 9, y - radius * 9, radius * 18, radius * 18);
  ctx.strokeStyle = `rgba(${tint}, ${alpha * 0.42})`;
  ctx.lineWidth = Math.max(0.35, radius * 0.22);
  ctx.beginPath();
  ctx.moveTo(x - radius * 7, y);
  ctx.lineTo(x + radius * 7, y);
  ctx.moveTo(x, y - radius * 11);
  ctx.lineTo(x, y + radius * 11);
  ctx.stroke();
}

function drawConstellation(ctx, points, width, height) {
  ctx.strokeStyle = "rgba(181, 205, 239, 0.12)";
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  points.forEach(([x, y], index) => {
    const px = x * width;
    const py = y * height;
    if (index === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  points.forEach(([x, y], index) => {
    drawStar(ctx, x * width, y * height, index === 2 ? 1.15 : 0.75, 0.56, index % 3 === 0);
  });
}

export function paintSky(canvas, width, height, dpr = 1) {
  const scale = Math.min(Math.max(dpr || 1, 1), 2);
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const random = seededRandom(0x1225cafe ^ Math.round(width) ^ (Math.round(height) << 11));

  const base = ctx.createRadialGradient(width * 0.52, height * 0.48, 0, width * 0.5, height * 0.48, Math.max(width, height) * 0.82);
  base.addColorStop(0, "#071433");
  base.addColorStop(0.38, "#040b22");
  base.addColorStop(0.72, "#020617");
  base.addColorStop(1, "#010311");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  const atmosphere = ctx.createLinearGradient(0, height, width, 0);
  atmosphere.addColorStop(0, "rgba(22, 48, 110, 0.06)");
  atmosphere.addColorStop(0.48, "rgba(34, 75, 157, 0.08)");
  atmosphere.addColorStop(1, "rgba(38, 70, 140, 0.04)");
  ctx.fillStyle = atmosphere;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  const bandAngle = -0.305;
  ctx.translate(width * 0.5, height * 0.49);
  ctx.rotate(bandAngle);
  const bandLength = Math.hypot(width, height) * 1.08;
  const bandWidth = Math.max(90, Math.min(width, height) * 0.35);
  const veil = ctx.createLinearGradient(0, -bandWidth, 0, bandWidth);
  veil.addColorStop(0, "rgba(61, 93, 173, 0)");
  veil.addColorStop(0.3, "rgba(75, 107, 190, 0.025)");
  veil.addColorStop(0.5, "rgba(129, 146, 204, 0.105)");
  veil.addColorStop(0.7, "rgba(74, 103, 184, 0.03)");
  veil.addColorStop(1, "rgba(40, 67, 140, 0)");
  ctx.fillStyle = veil;
  ctx.fillRect(-bandLength / 2, -bandWidth, bandLength, bandWidth * 2);

  galaxy(ctx,bandLength,bandWidth,random);

  for (let i = 0; i < Math.min(6800, Math.round(width * height / 165)); i += 1) {
    const x = (random() - 0.5) * bandLength;
    const y = gaussian(random) * bandWidth * 0.35;
    if (Math.abs(y) > bandWidth * 0.9) continue;
    const alpha = 0.08 + random() ** 3 * 0.58;
    drawStar(ctx, x, y, 0.18 + random() ** 3 * 0.78, alpha, random() > 0.82);
  }
  ctx.restore();

  const starCount = Math.min(1450, Math.round(width * height / 950));
  for (let i = 0; i < starCount; i += 1) {
    const x = random() * width;
    const y = (0.03 + random() * 0.83) * height;
    const rare = random() > 0.99;
    const radius = rare ? 1.15 + random() * 0.75 : 0.28 + random() ** 3 * 0.9;
    drawStar(ctx, x, y, radius, 0.18 + random() ** 3 * 0.782, random() > 0.84, rare);
  }

  if (width >= 900) {
    drawConstellation(ctx, [[0.035, 0.47], [0.072, 0.43], [0.11, 0.48], [0.087, 0.56], [0.125, 0.61]], width, height);
    drawConstellation(ctx, [[0.88, 0.4], [0.916, 0.46], [0.955, 0.43], [0.975, 0.51]], width, height);
  }

  const vignette = ctx.createRadialGradient(width * 0.5, height * 0.48, Math.min(width, height) * 0.12, width * 0.5, height * 0.48, Math.max(width, height) * 0.72);
  vignette.addColorStop(0, "rgba(2, 6, 19, 0)");
  vignette.addColorStop(0.72, "rgba(2, 6, 19, 0.12)");
  vignette.addColorStop(1, "rgba(2, 6, 19, 0.74)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
  paintValley(ctx, width, height, random);
}
