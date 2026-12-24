const TAU = Math.PI * 2;

function strokeLimb(ctx, hipX, hipY, phase, far, front) {
  const stride = -Math.sin(phase);
  const support = Math.max(0, Math.cos(phase));
  const lift = Math.max(0, -Math.cos(phase));
  const reach = (front ? .135 : .145) * stride;
  const hoofX = hipX + reach + (front ? .012 : -.012);
  const hoofY = -.018 - .13 * lift + .016 * support;
  const kneeX = hipX + reach * .45 + (front ? -.037 : .043) * Math.sin(phase + .52);
  const kneeY = hipY + .17 - .046 * lift;
  const ankleX = hoofX - reach * .12 + (front ? -.018 : .02) * lift;
  const ankleY = hoofY - .055;

  ctx.save();
  ctx.globalAlpha *= far ? .69 : 1;
  ctx.strokeStyle = far ? "#7a452a" : "#a66037";
  ctx.lineWidth = far ? .038 : .049;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.quadraticCurveTo(kneeX, kneeY - .035, kneeX, kneeY);
  ctx.quadraticCurveTo(ankleX, ankleY, hoofX, hoofY);
  ctx.stroke();

  ctx.strokeStyle = far ? "#38281f" : "#3d291f";
  ctx.lineWidth = far ? .026 : .031;
  ctx.beginPath();
  ctx.moveTo(hoofX - .024, hoofY);
  ctx.lineTo(hoofX + .017, hoofY + .002);
  ctx.stroke();
  ctx.restore();
}

function drawAntler(ctx, side) {
  ctx.save();
  ctx.scale(side, 1);
  ctx.strokeStyle = "#efcf93";
  ctx.lineWidth = .024;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(.315, -.69);
  ctx.quadraticCurveTo(.31, -.79, .352, -.865);
  ctx.quadraticCurveTo(.38, -.91, .367, -.958);
  ctx.moveTo(.345, -.842);
  ctx.quadraticCurveTo(.405, -.86, .413, -.915);
  ctx.moveTo(.363, -.89);
  ctx.quadraticCurveTo(.33, -.925, .335, -.958);
  ctx.stroke();
  ctx.restore();
}

function drawScarf(ctx, phase) {
  const flutter = Math.sin(phase * 2);
  ctx.fillStyle = "#b82d35";
  ctx.beginPath();
  ctx.moveTo(.216, -.616);
  ctx.quadraticCurveTo(.073, -.615, -.028, -.583);
  ctx.quadraticCurveTo(-.13, -.548 + .016 * flutter, -.245, -.588 + .019 * flutter);
  ctx.lineTo(-.229, -.523 + .014 * flutter);
  ctx.quadraticCurveTo(-.105, -.486 + .022 * flutter, .008, -.535);
  ctx.quadraticCurveTo(.1, -.572, .22, -.56);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#e0564d";
  ctx.beginPath();
  ctx.moveTo(.218, -.62);
  ctx.quadraticCurveTo(.087, -.604, -.016, -.573);
  ctx.lineTo(-.027, -.552);
  ctx.quadraticCurveTo(.083, -.58, .22, -.571);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw an original festive reindeer facing right.
 * The caller positions the context at ground level and supplies a run phase.
 */
export function drawReindeer(ctx, phase, size) {
  const unit = Math.max(1, Number(size) || 1);
  const cycle = Number.isFinite(phase) ? phase % TAU : 0;
  const bob = .012 * (1 - Math.cos(cycle * 2));

  ctx.save();
  ctx.scale(unit, unit);
  ctx.translate(0, -bob);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  // Soft starlight under the hooves keeps the animal legible over the tree.
  const groundGlow = ctx.createRadialGradient(0, -.01, 0, 0, -.01, .48);
  groundGlow.addColorStop(0, "rgba(255, 219, 145, .22)");
  groundGlow.addColorStop(1, "rgba(255, 219, 145, 0)");
  ctx.fillStyle = groundGlow;
  ctx.save();
  ctx.scale(1, .13);
  ctx.beginPath();
  ctx.arc(0, -.06, .48, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Far legs are drawn first so their gait reads as depth, not extra limbs.
  strokeLimb(ctx, -.24, -.34, cycle + Math.PI, true, false);
  strokeLimb(ctx, .19, -.34, cycle, true, true);

  // Tail with a separate cream tip.
  const tailSwing = .035 * Math.sin(cycle - .7);
  ctx.fillStyle = "#9b5631";
  ctx.beginPath();
  ctx.moveTo(-.39, -.49);
  ctx.quadraticCurveTo(-.53, -.56 - tailSwing, -.56, -.47 - tailSwing);
  ctx.quadraticCurveTo(-.5, -.425, -.38, -.42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#f4dfbc";
  ctx.beginPath();
  ctx.moveTo(-.505, -.515 - tailSwing);
  ctx.quadraticCurveTo(-.565, -.528 - tailSwing, -.56, -.47 - tailSwing);
  ctx.quadraticCurveTo(-.525, -.447 - tailSwing, -.485, -.458 - tailSwing);
  ctx.closePath();
  ctx.fill();

  // Body and breast use overlapping ellipses to give a rounded, soft volume.
  const bodyGradient = ctx.createLinearGradient(-.38, -.57, .39, -.27);
  bodyGradient.addColorStop(0, "#7d4328");
  bodyGradient.addColorStop(.52, "#ad683d");
  bodyGradient.addColorStop(1, "#c37b48");
  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.ellipse(-.075, -.435, .35, .205, -.045, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#f1d7ad";
  ctx.beginPath();
  ctx.ellipse(.02, -.337, .245, .08, -.04, 0, Math.PI);
  ctx.fill();

  // Subtle spots keep their positions stable while the body bobs.
  ctx.fillStyle = "rgba(255, 231, 190, .76)";
  [[-.27,-.485,.018],[-.18,-.542,.014],[-.09,-.486,.013],[.02,-.54,.016],
    [.1,-.47,.012]].forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  });

  // Neck is tucked into the body and leans forward with the run.
  ctx.fillStyle = "#ad673c";
  ctx.beginPath();
  ctx.moveTo(.19, -.49);
  ctx.quadraticCurveTo(.2, -.68, .32, -.718);
  ctx.quadraticCurveTo(.41, -.68, .395, -.5);
  ctx.quadraticCurveTo(.355, -.395, .245, -.375);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#edd3aa";
  ctx.beginPath();
  ctx.moveTo(.246, -.49);
  ctx.quadraticCurveTo(.28, -.608, .337, -.631);
  ctx.quadraticCurveTo(.35, -.493, .29, -.405);
  ctx.closePath();
  ctx.fill();

  drawScarf(ctx, cycle);
  ctx.strokeStyle = "#ec5147";
  ctx.lineWidth = .054;
  ctx.beginPath();
  ctx.moveTo(.205,-.592);
  ctx.quadraticCurveTo(.27,-.55,.395,-.565);
  ctx.stroke();

  drawAntler(ctx, 1);
  ctx.save();
  ctx.translate(.64, 0);
  drawAntler(ctx, -1);
  ctx.restore();

  // Ears react to the stride with a restrained flick.
  const earFlick = .02 * Math.sin(cycle * 2 + .8);
  ctx.fillStyle = "#a65f38";
  ctx.beginPath();
  ctx.moveTo(.292, -.694);
  ctx.quadraticCurveTo(.19, -.76 - earFlick, .215, -.675);
  ctx.quadraticCurveTo(.245, -.63, .304, -.65);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(.37, -.69);
  ctx.quadraticCurveTo(.462, -.77 + earFlick, .448, -.68);
  ctx.quadraticCurveTo(.42, -.635, .365, -.65);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#f0c9a1";
  ctx.lineWidth = .014;
  ctx.beginPath();
  ctx.moveTo(.226, -.704);
  ctx.lineTo(.285, -.667);
  ctx.moveTo(.435, -.711);
  ctx.lineTo(.379, -.667);
  ctx.stroke();

  // Head, muzzle, eye and cheek.
  ctx.fillStyle = "#b86e42";
  ctx.beginPath();
  ctx.ellipse(.35, -.675, .15, .13, -.12, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#f0d6b0";
  ctx.beginPath();
  ctx.ellipse(.448, -.634, .115, .078, -.06, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 166, 148, .48)";
  ctx.beginPath();
  ctx.arc(.386, -.614, .025, 0, TAU);
  ctx.fill();

  const blink = Math.pow(Math.max(0, Math.sin(cycle * .5 - 1.48)), 24);
  ctx.strokeStyle = "#24170f";
  ctx.fillStyle = "#24170f";
  ctx.lineWidth = .012;
  if (blink > .48) {
    ctx.beginPath();
    ctx.moveTo(.379, -.71);
    ctx.quadraticCurveTo(.399, -.697, .419, -.706);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(.401, -.708, .025, .027, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#fff7df";
    ctx.beginPath();
    ctx.arc(.405, -.714, .0045, 0, TAU);
    ctx.fill();
  }
  ctx.strokeStyle = "#6a2f22";
  ctx.lineWidth = .009;
  ctx.beginPath();
  ctx.arc(.458, -.628, .045, .17, 1.45);
  ctx.stroke();

  // A small original red nose gives a clear festive focal point.
  const noseGlow = ctx.createRadialGradient(.56, -.653, 0, .56, -.653, .1);
  noseGlow.addColorStop(0, "rgba(255, 96, 79, .66)");
  noseGlow.addColorStop(1, "rgba(255, 96, 79, 0)");
  ctx.fillStyle = noseGlow;
  ctx.beginPath();
  ctx.arc(.56, -.653, .1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#e2463e";
  ctx.beginPath();
  ctx.ellipse(.553, -.652, .035, .029, -.1, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255, 239, 208, .9)";
  ctx.beginPath();
  ctx.arc(.544, -.662, .008, 0, TAU);
  ctx.fill();

  // Bell rests at the scarf knot and swings a fraction behind the chest.
  const bellSwing = .05 * Math.sin(cycle - .62);
  ctx.save();
  ctx.translate(.22, -.572);
  ctx.rotate(bellSwing);
  ctx.strokeStyle = "#f8db91";
  ctx.lineWidth = .012;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, .045);
  ctx.stroke();
  ctx.fillStyle = "#f2b842";
  ctx.beginPath();
  ctx.arc(0, .061, .029, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#fff1b3";
  ctx.beginPath();
  ctx.arc(-.009, .051, .007, 0, TAU);
  ctx.fill();
  ctx.restore();

  // Near legs close the silhouette and complete the diagonal running gait.
  strokeLimb(ctx, -.2, -.35, cycle, false, false);
  strokeLimb(ctx, .23, -.35, cycle + Math.PI, false, true);

  ctx.restore();
}
