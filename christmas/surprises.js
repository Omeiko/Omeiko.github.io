import { ease } from "./opening.js";
import { drawSanta } from "./santa.js";
import { drawReindeer } from "./reindeer.js";
import { makeFigures } from "./stardust-figures.js";

const tau = Math.PI*2;
const tones = ["#ffbf62", "#83cdff", "#ff739e", "#c39bff"];
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi,x));

// Cache the soft point lights, so a burst only needs small image stamps per frame.
function spark(color) {
  const dot = document.createElement("canvas");
  dot.width=dot.height=48;
  const g=dot.getContext("2d");
  const glow=g.createRadialGradient(24,24,0,24,24,24);
  glow.addColorStop(0,"#fffef1");
  glow.addColorStop(.13,"#fff5dc");
  glow.addColorStop(.24,color);
  glow.addColorStop(.48,color+"59");
  glow.addColorStop(1,color+"00");
  g.fillStyle=glow;
  g.fillRect(0,0,48,48);
  return dot;
}

export function makeSurprises(ctx,reduced) {
  const lights=tones.map(spark), shells=[];
  let paint;
  let width, height, upper, lower, serial=0;
  let stars, santa, deer;

  function glint(x,y,r,opacity,tint=0) {
    ctx.globalAlpha=opacity;
    ctx.drawImage(lights[tint],x-r,y-r,r*2,r*2);
  }

  function launch(x,y,delay=0,tint=serial++%tones.length) {
    const heart=tint===2;
    const radius=Math.min(width*.205,(lower-upper)*.29,215)*(heart ? .93 : 1);
    const count=width<600 ? 96 : 142;
    const embers=[];
    for (let i=0; i<count; i++) {
      const a=tau*(i+Math.random()*.6)/count;
      const ring=heart ? .95+.07*Math.random() : .79+Math.random()*.25;
      const r=ring*(i%4===0 ? .28+.32*Math.random() : 1);
      // The pink shell follows a parametric heart, the others open in two rings.
      const dx=heart ? Math.sin(a)**3 : Math.cos(a);
      const dy=heart ? (-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a)-2)/16 : Math.sin(a);
      embers.push({dx:r*dx,dy:r*dy,life:1.22+Math.random()*.81,phase:a*17,
        tint:i%4===0 ? 0 : tint, size:3.2+Math.random()*4.7});
    }
    // Bound both CPU work and brightness for very fast repeated taps.
    if (shells.length>=7) shells.shift();
    shells.push({x:x/width,y:y/height,tint,radius,embers,
      age:reduced ? 0 : -delay-.68, start:.5+.36*(x/width-.5)});
  }

  function salvo() {
    if (reduced) return launch(width*.28,upper+.3*(lower-upper),0,2);
    const left=width<height ? .23 : .265;
    const side=serial++%2 ? left : 1-left;
    const span=lower-upper;
    launch(side*width,upper+span*.36,0,0);
    launch((1-side)*width,upper+span*.25,.37,1);
    launch(side*width,upper+span*.21,1.16,2);
    launch((1-side)*width,upper+span*.49,1.47,3);
  }

  function drawShell(shell) {
    const {age,tint,radius,embers}=shell;
    const x=shell.x*width, y=shell.y*height;
    if (age<0) {
      if (age<-.68) return;
      // A decelerating rocket with a slight arc and a trail of gold dust.
      for (let i=0; i<30; i++) {
        const t=1+age/.68-i*.011;
        if (t<0) break;
        const px=x+(shell.start*width-x)*(1-t)+Math.sin(Math.PI*t)*radius*.13;
        const py=y+(lower-y)*(1-t)**1.6;
        glint(px+Math.sin(i*17)*i*.12,py,i===0 ? 13 : 4,(1-i/30)**2);
      }
      return;
    }
    const t=reduced ? .68 : age;
    const expand=1-Math.exp(-3.5*t);
    const fall=.106*t*t;
    const tail=1-Math.exp(-3.5*Math.max(0,t-.115));
    const still=reduced ? ease(0,.18,age)*(1-ease(.8,1.55,age)) : 1;
    glint(x,y,radius*.6,still*.65*Math.exp(-t*7),tint);
    ctx.lineWidth=1.1;
    for (const p of embers) {
      const fade=still*(1-ease(p.life*.44,p.life,t));
      if (fade<.01) continue;
      const px=x+radius*p.dx*expand, py=y+radius*(p.dy*expand+fall);
      ctx.globalAlpha=.55*fade;
      ctx.strokeStyle=tones[p.tint];
      ctx.beginPath();
      ctx.moveTo(x+radius*p.dx*tail,y+radius*(p.dy*tail+.106*Math.max(0,t-.115)**2));
      ctx.lineTo(px,py);
      ctx.stroke();
      glint(px,py,p.size,fade*(.78+.22*Math.cos(p.phase+t*13)),p.tint);
    }
  }

  function branch(index,x,y) {
    const origin={x:x/width,y:y/height,age:0};
    if (index===0) stars=origin;
    if (index===1) santa=origin;
    if (index===2) deer=origin;
  }

  // Three comets rise in a corkscrew and meet on the tree's star.
  function starFlight({age,x,y},scale,top) {
    const t=reduced ? 1 : age/1.55;
    for (let j=0; j<3; j++) {
      for (let i=0; i<42; i++) {
        const u=t-i*.006;
        if (u<0 || u>1) continue;
        const a=u*tau*1.4+j*tau/3;
        const orbit=scale*.205*Math.sin(Math.PI*u);
        const px=x*width*(1-u)+width*.5*u+Math.cos(a)*orbit;
        const py=y*height*(1-u)+top*u+Math.sin(a)*orbit*.16;
        const light=(1-i/42)**2*(.7+.3*Math.sin(a));
        glint(px,py,i===0 ? 15 : 5,light,j===1 ? 1 : 0);
      }
    }
    const glow=reduced ? 1-ease(.7,1.6,age) : ease(1.34,1.56,age)*(1-ease(1.56,2.5,age));
    glint(width/2,top,scale*.22,glow*.65);
    for (let i=0;i<32;i++) {
      const r=scale*(.04+.15*(reduced ? .5 : ease(1.45,2.55,age)))*(i%2 ? 1 : .72);
      glint(width/2+r*Math.cos(i*tau/32),top+r*Math.sin(i*tau/32),7,glow);
    }
  }

  function visitors(scale,center) {
    if (!santa && !deer) return;
    paint ??= makeFigures(ctx);
    if (santa) {
      const size=Math.min(scale*.33,width*.365,(lower-upper)*.38,185);
      const x=clamp(santa.x*width,.50*size,width-.80*size);
      const y=clamp(santa.y*height+size*.2,upper+size*1.1,lower-size*.15);
      ctx.save();
      ctx.translate(x,y);
      if (reduced) ctx.globalAlpha=1-ease(2.5,3,santa.age);
      const spread=1-ease(0,.79,santa.age)+ease(3.45,4.3,santa.age);
      paint(drawSanta,reduced ? .4 : santa.age/4.3,size,reduced ? 0 : santa.age,reduced ? 0 : spread);
      ctx.restore();
    }
    if (deer) {
      const size=Math.min(scale*.29,width*.295,(lower-upper)*.32,163);
      const duration=clamp(1.75+width/520,2.6,5.5);
      const t=reduced ? .34 : deer.age/duration;
      const x=t*(width+size*2)-size;
      const ground=Math.min(lower-10,center+scale*.46);
      const leap=u=>size*.47*Math.sin(Math.PI*ease(.29,.73,u));
      ctx.save();
      const opacity=reduced ? 1-ease(2.5,3,deer.age) : 1;
      for (let i=0; i<156; i++) {
        const d=i/156;
        const behind=size*(.24+d*1.84);
        const shimmer=Math.sin(12.87*i+(reduced ? 0 : deer.age*3));
        glint(x-behind,ground-leap(t-behind/(width+size*2))+size*(shimmer*(.04+d*.14)-d*.23),
          i%7 ? 2.4 : 6,(1-d)*opacity,i%3 ? 0 : 1);
      }
      ctx.globalAlpha=opacity;
      ctx.translate(x,ground-leap(t));
      paint(drawReindeer,reduced ? 1.5 : deer.age*tau*1.8,size,reduced ? 0 : deer.age,0,true);
      ctx.restore();
      if (t>=1 || (reduced && deer.age>3)) deer=null;
    }
  }

  return {
    launch, salvo, branch,
    get active() { return Boolean(shells.length || stars || santa || deer); },
    resize(w,h,top,bottom) { width=w; height=h; upper=top; lower=bottom; },
    clear() { stars=santa=deer=null; shells.length=0; },
    draw({scale,center},dt) {
      if (!this.active) return;
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      for (let i=shells.length-1; i>=0; i--) {
        const shell=shells[i];
        shell.age+=dt;
        if (shell.age>2.05) shells.splice(i,1);
        else drawShell(shell);
      }
      if (stars) {
        stars.age+=dt;
        starFlight(stars,scale,center-.495*scale);
        if (stars.age>2.55) stars=null;
      }
      ctx.restore();
      if (santa) {
        santa.age+=dt;
        if (santa.age>4.3) santa=null;
      }
      if (deer) deer.age+=dt;
      visitors(scale,center);
    }
  };
}
