import { ease } from "./opening.js";
import { drawSanta } from "./santa.js";
import { drawReindeer } from "./reindeer.js";
import { makeFigures } from "./stardust-figures.js?v=3";
import { flySleigh } from "./sleigh.js";

const tau = Math.PI*2;
const tones = ["#ffbf62", "#83cdff", "#ff739e", "#c39bff", "#61ffd9"];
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
  let stars, santa, deer, flight;
  const visited=new Set();

  function glint(x,y,r,opacity,tint=0) {
    ctx.globalAlpha=opacity;
    ctx.drawImage(lights[tint],x-r,y-r,r*2,r*2);
  }

  function launch(x,y,delay=0,tint=serial++%tones.length,volume=1,instant=false) {
    const heart=tint===2;
    const radius=Math.min(width*.218,(lower-upper)*.29,218)*(heart ? .93 : 1)*volume;
    const count=width<600 ? 108 : 156;
    const embers=[];
    for (let i=0; i<count; i++) {
      const a=tau*(i+Math.random()*.6)/count;
      const ring=heart ? .95+.07*Math.random() : .79+Math.random()*.25;
      const r=ring*(i%4===0 ? .28+.32*Math.random() : 1);
      let dx=r*Math.cos(a), dy=r*Math.sin(a);
      if (heart) {
        dx=r*Math.sin(a)**3;
        dy=r*(-13*Math.cos(a)+5*Math.cos(2*a)+2*Math.cos(3*a)+Math.cos(4*a)-2)/16;
      } else if (tint===3) {
        // Sample the edges of a five-pointed star, including the valleys.
        const f=a*10/tau, j=Math.floor(f), v=f-j;
        const theta=j*tau/10-Math.PI/2;
        const r0=j%2 ? .46 : 1, r1=1.46-r0;
        dx=(1-v)*r0*Math.cos(theta)+v*r1*Math.cos(theta+tau/10);
        dy=(1-v)*r0*Math.sin(theta)+v*r1*Math.sin(theta+tau/10);
      } else if (tint===4) {
        const spoke=(i%6)*tau/6+Math.PI/6, t=i/count;
        const arm=Math.floor(i/6)%3, u=arm ? .41+t*.4 : t;
        const branch=arm ? (arm===1 ? 1 : -1)*.25*t : 0;
        dx=u*Math.cos(spoke)-branch*Math.sin(spoke);
        dy=u*Math.sin(spoke)+branch*Math.cos(spoke);
      }
      embers.push({dx,dy,life:(tint===0 ? 1.88 : 1.35)+Math.random()*.81,phase:a*17,
        tint:i%5===0 ? 0 : tint, size:3.2+Math.random()*4.7});
    }
    // Bound both CPU work and brightness for very fast repeated taps.
    if (shells.length>=8) shells.shift();
    shells.push({x:x/width,y:y/height,tint,radius,embers,
      age:reduced || instant ? 0 : -delay-.68, start:.5+.36*(x/width-.5)});
  }

  function nova(x,y) {
    launch(x,y,0,2,1.28,true);
    const r=Math.min(width*.24,height*.21);
    launch(clamp(x-r,42,width-42),Math.max(upper,y-r*.43),0,1,.72);
    launch(clamp(x+r,42,width-42),Math.max(upper,y-r*.61),.18,3,.81);
    launch(x,Math.max(upper,y-r),.63,0,1.1);
  }

  function celebrate() {
    const span=lower-upper;
    launch(width*.22,upper+span*.29,0,0);
    launch(width*.78,upper+span*.26,.19,2);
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
    launch((1-side)*width,upper+span*.22,2.5,4,.88);
    launch(side*width,upper+span*.42,2.65,0,1.16);
    launch((1-side)*width,upper+span*.34,3.5,2,1.06);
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
    const gravity=tint===0 ? .258 : .106;
    const fall=gravity*t*t;
    const tail=1-Math.exp(-3.5*Math.max(0,t-.115));
    const still=reduced ? ease(0,.18,age)*(1-ease(.8,1.55,age)) : 1;
    const reflection=still*ease(0,.24,t)*(1-ease(.24,1.66,t));
    if (reflection>0) {
      // Short, broken highlights along the same horizon as the village.
      ctx.fillStyle=tones[tint];
      for (let i=0;i<50;i++) {
        const p=embers[i], depth=i/50;
        const length=radius*(.025+depth*.11)*(.8+.5*Math.sin(p.phase*3+t*4));
        ctx.globalAlpha=reflection*(1-depth)*.52;
        ctx.fillRect(x+radius*(p.dx*.23*depth+p.dy*.051),height*(.699+depth*.145),length,.85);
      }
    }
    glint(x,y,radius*.91,still*.65*Math.exp(-t*7),tint);
    glint(x,y,radius*1.55,still*.26*Math.sin(Math.min(Math.PI,t*2.5)),tint);
    ctx.lineWidth=1.1;
    for (const p of embers) {
      const fade=still*(1-ease(p.life*.44,p.life,t));
      if (fade<.01) continue;
      const px=x+radius*p.dx*expand, py=y+radius*(p.dy*expand+fall);
      ctx.globalAlpha=.55*fade;
      ctx.strokeStyle=tones[p.tint];
      ctx.beginPath();
      ctx.moveTo(x+radius*p.dx*tail,y+radius*(p.dy*tail+gravity*Math.max(0,t-.115)**2));
      ctx.lineTo(px,py);
      ctx.stroke();
      glint(px,py,p.size,fade*(.78+.22*Math.cos(p.phase+t*13)),p.tint);
      if (tint===0 && !reduced && p.size>5.35) {
        for (let k=1;k<9;k++) {
          const past=t-k*.052;
          if (past<=0) break;
          const d=1-Math.exp(-3.5*past);
          const xx=x+radius*p.dx*d+1.4*Math.cos(k*73+p.phase);
          const yy=y+radius*(p.dy*d+gravity*past*past);
          glint(xx,yy,2+.22*k,fade*(1-k/9)*(.6+.37*Math.cos(k*46+p.phase)));
        }
      }
    }
  }

  function branch(index,x,y) {
    const origin={x:x/width,y:y/height,age:0};
    if (index===0) stars=origin;
    if (index===1) santa=origin;
    if (index===2) deer=origin;
    visited.add(index);
    if (visited.size===3 && !reduced) {
      visited.clear();
      if (!flight) flight={age:-1.25};
    }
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
    if (!santa && !deer && !flight) return;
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
    if (flight && flight.age>=0) {
      const duration=reduced ? 3 : clamp(4.75+width/530,5.6,8.8);
      const t=flight.age/duration;
      if (t>=1) { flight=null; return; }
      ctx.save();
      if (reduced) ctx.globalAlpha=1-ease(.75,1,t);
      flySleigh(ctx,paint,glint,width,upper,lower,reduced ? .54 : t,reduced ? 0 : flight.age);
      ctx.restore();
    }
  }

  return {
    launch, salvo, branch, nova, celebrate,
    fly() { flight={age:0}; },
    get active() { return Boolean(shells.length || stars || santa || deer || flight); },
    resize(w,h,top,bottom) { width=w; height=h; upper=top; lower=bottom; },
    clear() { stars=santa=deer=flight=null; shells.length=0; visited.clear(); },
    draw({scale,center},dt) {
      if (!this.active) return;
      ctx.save();
      ctx.globalCompositeOperation="lighter";
      for (let i=shells.length-1; i>=0; i--) {
        const shell=shells[i];
        shell.age+=dt;
        if (shell.age>2.7) shells.splice(i,1);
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
      if (flight) flight.age+=dt;
      visitors(scale,center);
    }
  };
}
