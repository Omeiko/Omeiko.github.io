import { drawReindeer } from "./reindeer.js";
import { drawSanta } from "./santa.js";

const tau=2*Math.PI;

function sleighPose(ctx,progress,size) {
  ctx.save();
  ctx.scale(size,size);
  // Parcel stack and ribbons behind the driver.
  for (const [x,y,tint] of [[-.6,-.54,"#14849a"],[-.47,-.67,"#c03744"],[-.4,-.56,"#db8d38"]]) {
    ctx.fillStyle=tint;
    ctx.fillRect(x,y,.21,.22);
    ctx.fillStyle="#ffdb89";
    ctx.fillRect(x+.09,y,.035,.22);
    ctx.fillRect(x,y+.055,.21,.028);
  }
  ctx.save();
  ctx.translate(.07,-.38);
  drawSanta(ctx,progress,.64);
  ctx.restore();
  ctx.lineCap=ctx.lineJoin="round";
  ctx.lineWidth=.028;
  ctx.strokeStyle="#ffdb87";
  ctx.beginPath();
  ctx.moveTo(-.61,-.065);
  ctx.lineTo(.48,-.065);
  ctx.bezierCurveTo(.81,-.07,.74,-.4,.595,-.24);
  ctx.moveTo(-.32,-.08);ctx.lineTo(-.23,-.23);
  ctx.moveTo(.32,-.08);ctx.lineTo(.23,-.23);
  ctx.stroke();
  ctx.fillStyle="#b51d3b";
  ctx.beginPath();
  ctx.moveTo(-.69,-.55);
  ctx.bezierCurveTo(-.22,-.65,.17,-.18,.55,-.52);
  ctx.quadraticCurveTo(.5,-.21,.27,-.195);
  ctx.lineTo(-.34,-.195);
  ctx.quadraticCurveTo(-.51,-.19,-.69,-.55);
  ctx.fill();ctx.stroke();
  ctx.fillStyle="#ffdb85";
  for (let i=0;i<5;i++) {
    ctx.beginPath();ctx.arc(-.35+i*.155,-.297,.021,0,tau);ctx.fill();
  }
  ctx.restore();
}

// The reins and the runners follow the same curve as the hooves, with a
// slight time offset for each deer so the team leads the sleigh over a crest.
export function flySleigh(ctx,paint,glint,w,upper,lower,progress,clock) {
  const span=lower-upper;
  const size=Math.min(span*.19,w*.178,119);
  const animal=size*.72;
  const x=progress*(w+size*4.6)-3.52*size;
  const arc=Math.min(span,w*.42);
  const path=u=>upper+span*.309+arc*(.092*Math.cos(tau*u/w+.51)+.017*Math.sin(11*u/w));
  const left=path(x), mid=path(x+.41*size);
  const slope=Math.atan2(mid-left,.41*size);
  const phase=clock*1.46*tau;
  ctx.save();
  ctx.globalCompositeOperation="lighter";
  for (let i=0; i<192;i++) {
    const t=i/192;
    const u=x-(.34+2.9*t)*size;
    const r=(.02+.16*t)*size;
    const y=path(u)+Math.sin(i*3.87+clock*3)*r-.08*size;
    glint(u,y,i%9 ? 2.7 : 6.1,(1-t)*.9,i%4 ? 0 : 1);
  }
  ctx.restore();
  ctx.save();
  ctx.translate(x,left);
  ctx.rotate(slope);
  paint(sleighPose,.21+progress*.56,size,clock,0);
  ctx.restore();
  let anchorX=x+size*(.45*Math.cos(slope)+.415*Math.sin(slope));
  let anchorY=left+size*(.45*Math.sin(slope)-.415*Math.cos(slope));
  for (let i=0;i<2;i++) {
    const u=x+size*(1.36+i*1.04);
    const y=path(u)+Math.sin(phase+i*1.4)*animal*.043;
    const pitch=Math.atan2(path(u+.1*size)-path(u),.1*size);
    const collarX=u+animal*(.28*Math.cos(pitch)+.56*Math.sin(pitch));
    const collarY=y+animal*(.28*Math.sin(pitch)-.56*Math.cos(pitch));
    ctx.save();
    ctx.strokeStyle="#ffdd91";
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(anchorX,anchorY);
    ctx.quadraticCurveTo((collarX+anchorX)*.5,(collarY+anchorY)*.5+size*.17,collarX,collarY);
    ctx.stroke();
    ctx.translate(u,y);
    ctx.rotate(pitch);
    paint(drawReindeer,phase+i*1.84,animal,clock,0,true);
    ctx.restore();
    anchorX=collarX;
    anchorY=collarY;
  }
}
