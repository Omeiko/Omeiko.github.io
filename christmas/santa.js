const TAU = Math.PI * 2;

const clamp = value => Math.max(0, Math.min(1, value));
const smooth = value => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, "transparent");
  ctx.fillStyle = gradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
}

function drawCoat(ctx) {
  const coat = ctx.createLinearGradient(-.3, -.46, .28, -.07);
  coat.addColorStop(0, "#8e1725");
  coat.addColorStop(.48, "#d6323e");
  coat.addColorStop(1, "#7d101d");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-.25, -.43);
  ctx.bezierCurveTo(-.42, -.37, -.43, -.11, -.36, -.025);
  ctx.quadraticCurveTo(0, .055, .36, -.025);
  ctx.bezierCurveTo(.43, -.14, .4, -.37, .23, -.44);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 224, 180, .28)";
  ctx.lineWidth = .012;
  ctx.stroke();
  ctx.strokeStyle = "#fff9e9";
  ctx.lineWidth = .07;
  ctx.beginPath();
  ctx.moveTo(0, -.4);
  ctx.lineTo(0, -.02);
  ctx.stroke();
  ctx.fillStyle = "#f7cc6f";
  for (const y of [-.29, -.17, -.065]) {
    ellipse(ctx, 0, y, .015, .015);
    ctx.fill();
  }
}

function drawArm(ctx, wave) {
  ctx.save();
  ctx.translate(.25, -.37);
  ctx.rotate(-.52 - wave * .38);

  const sleeve = ctx.createLinearGradient(0, 0, .36, 0);
  sleeve.addColorStop(0, "#a51c2c");
  sleeve.addColorStop(.55, "#d63843");
  sleeve.addColorStop(1, "#991625");
  ctx.fillStyle = sleeve;
  ctx.beginPath();
  ctx.moveTo(-.03, -.085);
  ctx.quadraticCurveTo(.23, -.11, .34, -.025);
  ctx.quadraticCurveTo(.31, .08, .22, .09);
  ctx.quadraticCurveTo(.1, .025, -.045, .05);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(.32, -.01);
  ctx.rotate(.3 + wave * .65);
  ctx.fillStyle = "#fffdf1";
  ctx.shadowColor = "rgba(255, 233, 185, .75)";
  ctx.shadowBlur = .055;
  ellipse(ctx, .035, 0, .105, .085);
  ctx.fill();
  ctx.shadowBlur = 0;
  for (let i = 0; i < 4; i += 1) {
    ctx.save();
    ctx.rotate(-.58 + i * .35);
    ellipse(ctx, .11, 0, .085, .029);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  ctx.restore();
}

function drawFace(ctx, blink) {
  ctx.fillStyle = "#e6b691";
  ellipse(ctx, -.245, -.585, .045, .07);
  ctx.fill();
  ellipse(ctx, .245, -.585, .045, .07);
  ctx.fill();

  const skin = ctx.createRadialGradient(-.055, -.64, .02, 0, -.59, .29);
  skin.addColorStop(0, "#ffe4c4");
  skin.addColorStop(.7, "#eebf98");
  skin.addColorStop(1, "#c98266");
  ctx.fillStyle = skin;
  ellipse(ctx, 0, -.59, .245, .25);
  ctx.fill();

  ctx.fillStyle = "rgba(214, 88, 80, .25)";
  ellipse(ctx, -.145, -.575, .05, .025);
  ctx.fill();
  ellipse(ctx, .145, -.575, .05, .025);
  ctx.fill();

  ctx.lineCap = "round";
  ctx.strokeStyle = "#58362f";
  ctx.lineWidth = .018;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(side * .145, -.655);
    ctx.quadraticCurveTo(side * .09, -.68, side * .045, -.65);
    ctx.stroke();
    ctx.fillStyle = "#30282a";
    ellipse(ctx, side * .095, -.615, .03, .028 * (1 - blink) + .004);
    ctx.fill();
    if (blink < .6) {
      ctx.fillStyle = "#fff";
      ellipse(ctx, side * .089, -.622, .006, .006);
      ctx.fill();
    }
  }

}

function drawBeard(ctx) {
  ctx.shadowColor = "rgba(255, 240, 207, .62)";
  ctx.shadowBlur = .035;
  const beard = ctx.createLinearGradient(0, -.53, 0, -.18);
  beard.addColorStop(0, "#fffdf0");
  beard.addColorStop(1, "#ede4d6");
  ctx.fillStyle = beard;
  const curls = [
    [-.19, -.46, .105, .12], [-.1, -.42, .12, .15], [0, -.39, .125, .18],
    [.1, -.42, .12, .15], [.19, -.46, .105, .12], [-.18, -.37, .1, .12],
    [-.06, -.32, .12, .145], [.07, -.32, .12, .145], [.18, -.38, .09, .115]
  ];
  for (const [x, y, rx, ry] of curls) {
    ellipse(ctx, x, y, rx, ry);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f2e5d0";
  for (const x of [-.11, -.045, .045, .11]) {
    ellipse(ctx, x, -.47 - Math.abs(x) * .15, .065, .043);
    ctx.fill();
  }
  ctx.fillStyle = "#502538";
  ctx.beginPath();
  ctx.arc(0, -.505, .07, .18, Math.PI - .18);
  ctx.fill();
  ctx.fillStyle = "#fffef5";
  ctx.beginPath();
  ctx.moveTo(0, -.51);
  ctx.bezierCurveTo(-.04, -.55, -.1, -.55, -.16, -.515);
  ctx.bezierCurveTo(-.12, -.46, -.045, -.47, 0, -.5);
  ctx.bezierCurveTo(.045, -.47, .12, -.46, .16, -.515);
  ctx.bezierCurveTo(.1, -.55, .04, -.55, 0, -.51);
  ctx.fill();
  const nose = ctx.createRadialGradient(-.02, -.57, .005, 0, -.55, .065);
  nose.addColorStop(0, "#ffd3af");
  nose.addColorStop(1, "#dd735f");
  ctx.fillStyle = nose;
  ellipse(ctx, 0, -.55, .064, .044);
  ctx.fill();
}

function drawHat(ctx, sway) {
  ctx.save();
  ctx.translate(0, -.79);
  ctx.rotate(sway * .04);
  const red = ctx.createLinearGradient(-.25, -.28, .25, .02);
  red.addColorStop(0, "#8a1323");
  red.addColorStop(.55, "#e03a43");
  red.addColorStop(1, "#951421");
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(-.205, .015);
  ctx.bezierCurveTo(-.19, -.18, -.08, -.31, .04, -.31);
  ctx.bezierCurveTo(.17, -.29, .21, -.16, .155, -.105);
  ctx.bezierCurveTo(.1, -.05, .14, -.015, .205, .015);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.translate(.15, -.105);
  ctx.rotate(.12 + sway * .13);
  ctx.shadowColor = "rgba(255, 226, 173, .85)";
  ctx.shadowBlur = .05;
  ctx.fillStyle = "#fffced";
  ellipse(ctx, .055, -.02, .077, .077);
  ctx.fill();
  ctx.restore();

  ctx.shadowColor = "rgba(255, 230, 182, .55)";
  ctx.shadowBlur = .025;
  ctx.fillStyle = "#fffdf0";
  ctx.beginPath();
  ctx.moveTo(-.245, -.02);
  ctx.quadraticCurveTo(0, -.105, .245, -.02);
  ctx.quadraticCurveTo(.25, .075, .19, .085);
  ctx.quadraticCurveTo(0, .035, -.19, .085);
  ctx.quadraticCurveTo(-.25, .075, -.245, -.02);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();
}

function drawSnow(ctx, reveal, time) {
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  glow(ctx, 0, -.025, .42, `rgba(118, 191, 255, ${.2 * reveal})`);
  ctx.strokeStyle = `rgba(255, 220, 150, ${.5 * reveal})`;
  ctx.lineWidth = .012;
  ctx.beginPath();
  ctx.ellipse(0, -.015, .38, .075, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  for (let i = 0; i < 16; i += 1) {
    const phase = i * 2.41;
    const x = Math.sin(phase + time * 1.7) * (.08 + (i % 5) * .07);
    const y = -.01 - ((i * .071 + time * .16) % .17);
    const alpha = reveal * (.28 + (i % 3) * .18);
    ctx.fillStyle = i % 4 ? `rgba(191, 225, 255, ${alpha})` : `rgba(255, 220, 145, ${alpha})`;
    ellipse(ctx, x, y, i % 4 ? .009 : .015, i % 4 ? .009 : .015);
    ctx.fill();
  }
  ctx.restore();
}

// The caller translates the context so (0, 0) is the character's bottom centre.
export function drawSanta(ctx, progress, size) {
  const p = clamp(progress);
  if (p <= 0 || p >= 1 || size <= 0) return;

  const reveal = smooth(p / .17) * smooth((1 - p) / .2);
  const time = p * 4.3;
  const waveWindow = smooth((p - .17) / .12) * smooth((.84 - p) / .13);
  const wave = Math.sin(time * 6.7) * waveWindow;
  const sway = Math.sin(time * 2.4);
  const blinkPulse = Math.max(0, 1 - Math.abs(((time + .28) % 2.15) - 1.075) / .07);

  ctx.save();
  ctx.globalAlpha *= reveal;
  ctx.translate(0, size * (.17 * (1 - reveal) + .012 * Math.sin(time * 2.1) * reveal));
  ctx.scale(size, size);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  ctx.save();
  ctx.globalCompositeOperation = "screen";
  glow(ctx, 0, -.49, .55, "rgba(255, 190, 90, .13)");
  ctx.restore();

  drawSnow(ctx, reveal, time);
  drawCoat(ctx);
  drawArm(ctx, wave);
  drawFace(ctx, blinkPulse);
  drawBeard(ctx);
  drawHat(ctx, sway);

  ctx.restore();
}
