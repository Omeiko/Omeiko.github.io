import { ease, opening } from "./opening.js";

const tau=2*Math.PI;
const gold=0, frost=1, rose=2, mint=3;

function sprite(color) {
  const c=document.createElement("canvas");
  c.width=c.height=64;
  const ctx=c.getContext("2d");
  const g=ctx.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"#fffdef");
  g.addColorStop(.07,"#fff9ed");
  g.addColorStop(.17,color);
  g.addColorStop(.34,color+"62");
  g.addColorStop(.65,color+"16");
  g.addColorStop(1,color+"00");
  ctx.fillStyle=g;
  ctx.fillRect(0,0,64,64);
  return c;
}

export function makeRadiance(ctx) {
  const stars=["#ffbc59","#98ddff","#ff739f","#55ffd3"].map(sprite);
  // Stable seeds keep a point's path continuous as it spirals or falls.
  const motes=Array.from({length:460},(_,i)=>({
    a:i*2.399963, depth:Math.random(), drift:Math.random()-.5, near:Math.random()**3,
    tint:i%7===0 ? mint : i%3===0 ? frost : gold
  }));
  let w,h;
  const trail=[];
  let charge, plane, fountain;
  function point(x,y,r,alpha,color=gold) {
    if (alpha<.012 || r<.15) return;
    ctx.globalAlpha=Math.min(1,alpha);
    ctx.drawImage(stars[color],x-r,y-r,2*r,2*r);
  }
  function flare(x,y,r,alpha,color=gold) {
    if (alpha<.012) return;
    point(x,y,r,alpha,color);
    const k=r*.095;
    ctx.drawImage(stars[color],x-2*r,y-k,4*r,k*2);
    ctx.drawImage(stars[color],x-k,y-2.8*r,k*2,r*5.6);
  }

  function ripples(y,scale,time,wrap,morph) {
    const phase=time*.27;
    const hue=morph>.55 ? rose : frost;
    for (let j=0;j<3;j++) {
      const t=(phase+j/3)%1;
      const a=(.28+wrap*.14)*Math.sin(t*Math.PI);
      const r=scale*(.26+.37*t);
      ctx.globalAlpha=a;
      ctx.strokeStyle=hue===rose ? "#fe94b4" : "#87ccff";
      ctx.lineWidth=.7;
      ctx.beginPath();ctx.ellipse(w/2,y,r,r*.117,0,0,tau);ctx.stroke();
    }
    for (let i=0;i<148;i++) {
      const {a,depth,drift,near}=motes[i];
      const angle=a+time*(.28+.09*drift);
      const rise=(depth+time*.14)%1;
      const r=scale*(.38+drift*.31)*(1-.25*rise);
      const x=w/2+r*Math.sin(angle);
      const py=y+r*.114*Math.cos(angle)-scale*.12*rise*rise;
      point(x,py,1.75+near*5,.72*Math.sin(rise*Math.PI),i%2 ? gold : hue);
    }
  }

  // A pair of comet trails coils up the cone ahead of the growing branches.
  function unfold({age,scale,center,angle}) {
    const openingPulse=ease(.09,.54,age)*(1-ease(.54,1.96,age));
    if (openingPulse>0) {
      const y=center-.137*scale;
      const r=scale*(.023+.84*(1-Math.exp(-1.51*Math.max(0,age-.32))));
      point(w/2,y,.54*scale,openingPulse*.66);
      for (const p of motes) {
        const length=r*(.42+.63*p.depth);
        const x=w/2+Math.cos(p.a)*length;
        const py=y+Math.sin(p.a)*length*.69+.24*scale*age*(age-.7);
        point(x,py,2+p.near*8,openingPulse*(.27+p.near),p.tint);
      }
    }
    for (let arm=0;arm<3;arm++) {
      for (let i=0;i<140;i++) {
        const t=(age-.61-i*.006-arm*.12)/5.35;
        if (t<0 || t>1) continue;
        const a=angle+t*tau*2.7+arm*tau/3;
        const r=(.56-.54*t)*(.8+.2*ease(0,.11,t));
        const z=r*Math.cos(a);
        const k=scale*2.7/(2.7-z);
        const x=w*.5+k*r*Math.sin(a);
        const y=center+k*(.32-.81*t+z*.13+.045*Math.sin(a));
        const alpha=(1-i/140)**2*(.28+.72*ease(-.12,.12,z))*ease(0,.08,t);
        const hue=[frost,gold,mint][arm];
        if (i===0) flare(x,y,scale*.046,alpha,hue);
        else {
          point(x,y,scale*.017,alpha*.58,hue);
          const p=motes[arm*140+i], drift=k*i*.00062;
          point(x+drift*p.drift,y+drift*(p.depth-.5),2+6*p.near,alpha,p.tint);
        }
      }
    }
    const end=age-opening.crown;
    if (end>-.05 && end<1.21) {
      const t=ease(-.05,1.22,end), y=center-.495*scale;
      const fade=Math.sin(Math.sqrt(t)*Math.PI);
      for (const p of motes) {
        const r=scale*t*(.25+.65*p.depth);
        const x=w/2+Math.sin(p.a)*r;
        const py=y+Math.cos(p.a)*r*.78+scale*.26*t*t;
        point(x,py,2+p.near*7,fade*(.19+p.near),p.tint);
      }
    }
  }

  function heartShow({center,scale,morph,time}) {
    const blend=ease(.38,.98,morph);
    const beat=1+Math.sin(3.6*time)*.022;
    const s=scale*.025*beat;
    point(w/2,center,scale*.56,blend*.28,rose);
    // Trace the same parametric heart as the 3D particles from opposite sides.
    for (let side of [-1,1]) {
      for (let j=0;j<130;j++) {
        const a=time*1.23-j*.008;
        const x=w/2+side*s*16*Math.sin(a)**3;
        const y=center-s*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a)+2);
        const light=blend*(1-j/130)**1.6;
        const hue=side>0 ? rose : gold;
        if (j===0) flare(x,y,.05*scale,light,hue);
        else point(x,y,.016*scale,light*.78,hue);
      }
    }
    for (let i=0; i<110;i++) {
      const p=motes[i];
      const t=(p.depth+.19*time)%1;
      const y=center+scale*(.49-t);
      const x=w/2+(i%2 ? 1 : -1)*scale*(.19+.29*Math.sin(Math.PI*t)+.2*p.drift);
      const a=blend*.75*Math.sin(Math.PI*t);
      if (i%7) point(x,y,3+5*p.near,a,i%3 ? rose : gold);
      else {
        ctx.save();
        ctx.translate(x,y); ctx.rotate(p.drift+t*.35);
        const r=scale*(.007+.009*p.near);
        ctx.scale(r,r);
        ctx.globalAlpha=a;
        ctx.fillStyle=i%2 ? "#ff98bd" : "#ffdf9d";
        ctx.beginPath();
        ctx.moveTo(0,1);
        ctx.bezierCurveTo(-2,-.4,-.64,-1.44,0,-.58);
        ctx.bezierCurveTo(.64,-1.44,2,-.4,0,1);
        ctx.fill();
        ctx.restore();
      }
    }
  }

  function splash(dt) {
    const {x,y}=fountain;
    const age=fountain.age+=dt;
    if (age>2.85) { fountain=null; return; }
    const height=Math.min(h*.42,w*.6);
    for (let j=0;j<3;j++) {
      const p=(age-j*.23)/2.25;
      if (p<=0 || p>=1) continue;
      ctx.strokeStyle=j===1 ? "#ffda8d" : "#76f8ff";
      ctx.globalAlpha=.67*(1-p);
      ctx.lineWidth=1.2;
      const r=height*Math.sqrt(p)*.74;
      ctx.beginPath();ctx.ellipse(x,y,r,r*.134,0,0,tau);ctx.stroke();
    }
    for (let i=0;i<motes.length;i++) {
      const p=motes[i], jet=i%7-3;
      const flight=1.55-.157*Math.abs(jet);
      const t=(age-p.depth*1.13)/flight;
      if (t<=0 || t>=1) continue;
      const u=x+height*t*(jet*.188+.134*p.drift);
      const v=y-height*4*t*(1-t)*(.97-.171*Math.abs(jet)+.091*p.drift);
      point(u,v,2+5*p.near,Math.sin(Math.PI*t)**.5,jet%2 ? frost : gold);
    }
  }

  function fairyDust(dt) {
    if (charge) {
      const k=ease(.04,.83,charge.age+=dt);
      const radius=Math.min(w,h,700)*.28;
      for (let i=0; i<205;i++) {
        const p=motes[i];
        const t=(p.depth+charge.age*(.39+.16*p.drift))%1;
        const a=p.a+tau*t;
        const r=(.054+(1-t)**2)*radius;
        const fade=k*Math.sin(t*Math.PI);
        point(charge.x+r*Math.cos(a),charge.y+r*Math.sin(a),3+8*p.near,fade,p.tint);
      }
      flare(charge.x,charge.y,9+radius*.17*k,.85,gold);
    }
    for (let i=trail.length-1;i>=0;i--) {
      const p=trail[i];
      const t=(p.age+=dt)/.75;
      if (t>=1) { trail.splice(i,1); continue; }
      const x=p.x+t*p.dx, y=p.y+t*p.dy+32*t*t;
      point(x,y,p.r*(1-.5*t),(1-t)**2,p.tint);
      if (p.r>8.3) flare(x,y,7,(1-t)**2*.7);
    }
  }

  function trace(x,y,lastX,lastY) {
    const count=Math.min(18,Math.ceil(Math.hypot(x-lastX,y-lastY)/4));
    for (let i=0;i<count;i++) {
      const a=i/count;
      trail.push({x:x*(1-a)+lastX*a,y:y*(1-a)+lastY*a,age:0,dx:Math.random()*35-17,
        dy:-Math.random()*42,r:3+Math.random()**2*6,tint:i%3 ? gold : frost});
    }
    if (trail.length>230) trail.splice(0,trail.length-230);
  }

  function sendWish({center,scale},dt) {
    const t=Math.min(1,(plane.age+=dt)/2.35);
    const target=Math.max(h*.12,center-.49*scale);
    const u=ease(0,1,t);
    const x=w/2+Math.sin(tau*t)*.37*scale*Math.sin(t*Math.PI);
    const y=h*.74+(target-h*.74)*u;
    trace(x,y,plane.x,plane.y);
    plane.x=x; plane.y=y;
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(.72*Math.sin(t*tau*1.5));
    ctx.globalAlpha=1-ease(.9,1,t);
    ctx.fillStyle="#ffe3a2";
    ctx.beginPath();
    ctx.moveTo(0,-18);ctx.lineTo(-14,12);ctx.lineTo(0,6);ctx.lineTo(14,12);ctx.closePath();
    ctx.fill();
    ctx.strokeStyle="#fff9ed";ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(0,-18);ctx.lineTo(0,10);ctx.stroke();
    ctx.restore();
    if (t>=1) { const done=plane.done; plane=null; done(); }
  }

  return {
    trace,
    send(done) { plane={age:0,x:w/2,y:h*.74,done}; },
    hold(x,y) { charge={x,y,age:0}; },
    follow(x,y) { if (charge) Object.assign(charge,{x,y}); },
    release() { charge=null; },
    fountain(x,y) { fountain={x,y,age:0}; },
    clear() { charge=plane=fountain=null; trail.length=0; },
    resize(width,height) { w=width; h=height; },
    draw(frame,dt) {
      const {center,scale,time,wrap,morph,age}=frame;
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      ripples(center+(.459-.092*wrap)*scale,scale,time,wrap,morph);
      if (age>0 && age<opening.length) unfold(frame);
      if (morph>.38) heartShow(frame);
      if (plane) sendWish(frame,dt);
      if (fountain) splash(dt);
      if (charge || trail.length) fairyDust(dt);
      ctx.restore();
    }
  };
}
