import { opening, ease, garland } from "./opening.js";
import { makeRadiance } from "./radiance.js";

// A separate layer leaves the sky static while the tree and shooting stars move.
export function makeLights(canvas) {
  const ctx = canvas.getContext("2d");
  const radiance=makeRadiance(ctx);
  const tau = Math.PI * 2;
  const sparks = [];
  const snow = Array.from({length:132}, () => ({
    x: Math.random(), y: Math.random(), r: .4 + Math.random() ** 3 * 1.5, drift: Math.random() * tau
  }));
  const crystal=new Path2D();
  for (let i=0;i<6;i++) {
    const a=i*tau/6, dx=Math.sin(a), dy=Math.cos(a);
    crystal.moveTo(0,0);crystal.lineTo(9*dx,9*dy);
    for (const side of [-1,1]) {
      crystal.moveTo(dx*4.5,dy*4.5);
      crystal.lineTo(dx*6.8+side*dy*2.5,dy*6.8-side*dx*2.5);
    }
  }
  let width, height, wind=0, drift=0;

  function burst(x, y, count = 68) {
    for (let i=0; i<count; i++) {
      const a = Math.random() * tau, speed = (12 + Math.random()*115) * (count<6 ? .3 : 1);
      sparks.push({x,y,dx:Math.cos(a)*speed,dy:Math.sin(a)*speed,age:0,
        life:.46 + Math.random()*.79, color:["#ffdfa2","#fffbea","#a1ddff","#ffab61"][i%4]});
    }
    if (sparks.length > 600) sparks.splice(0,sparks.length-600);
  }

  function streak(x,y,len,f) {
    const gradient = ctx.createLinearGradient(x,y,x+len,y-len*.43);
    gradient.addColorStop(0,"#fff1cc");
    gradient.addColorStop(.14,"#f5d5989c");
    gradient.addColorStop(1,"#aaceff00");
    ctx.globalAlpha = f;
    ctx.strokeStyle = gradient;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+len,y-len*.43); ctx.stroke();
    ctx.fillStyle = "#fff3d8";
    ctx.beginPath(); ctx.arc(x,y,1.45,0,tau); ctx.fill();
  }

  function halo(x,y,w,h,color) {
    ctx.save();
    ctx.translate(x,y); ctx.scale(w,h);
    const g = ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color); g.addColorStop(1,"transparent");
    ctx.fillStyle = g; ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  function comet(age, angle, scale, center) {
    const duration = opening.crown-opening.ribbonStart;
    const progress = (age-opening.ribbonStart)/duration;
    if (progress<0 || progress>1.09) return;
    // Follow the actual garland in camera space so the head disappears
    // behind the tree and comes back into view on each turn.
    let tip;
    for (let i=0; i<48; i++) {
      const t = 1-progress+i*.0019;
      if (t<0 || t>1) continue;
      const {angle:a, radius:r, y} = garland(t);
      const z = r*Math.cos(a+angle);
      const depth = z*.9945 + y*.105;
      const k = scale*2.7/(2.7-depth);
      const x = width*.5 + k*r*Math.sin(a+angle);
      const py = center - k*(y*.9945 - z*.105);
      const shine = (1-i/48) * (.17+.83*ease(-.09,.03,z));
      if (i===0) tip = {x,py,shine};
      ctx.globalAlpha = shine;
      ctx.fillStyle = i<10 ? "#fff9da" : "#ffd269";
      ctx.beginPath();
      ctx.arc(x,py,scale*(.001+.004*shine),0,tau);
      ctx.fill();
    }
    if (!tip) return;
    const {x,py,shine} = tip;
    ctx.globalAlpha = shine;
    halo(x,py,scale*.09,scale*.09,"#ff9a30cc");
    halo(x,py,scale*.035,scale*.035,"#fff6b5");
    halo(x,py,scale*.078,1.7,"#fff4bb");
    halo(x,py,1.7,scale*.078,"#fff4bb");
  }

  return {
    burst, radiance,
    gust(dx) { wind=Math.max(-450,Math.min(450,wind+dx*2.3)); },
    clear() { wind=0; sparks.length=0; radiance.clear(); },
    resize(w,h,dpr) {
      width = w; height = h;
      radiance.resize(w,h);
      canvas.width = w*dpr; canvas.height = h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    },
    draw(frame,dt) {
      const {time,center,scale,morph,wrap,age,angle}=frame;
      ctx.clearRect(0,0,width,height);
      ctx.globalAlpha = 1;
      const base = center+(.45-.092*wrap)*scale;
      halo(width/2,base,scale*.66,scale*.071,"#4f8dda5c");
      halo(width/2,base,scale*.41,scale*.026,"#ffbb6d59");
      radiance.draw(frame,dt);
      if (age>0 && age<opening.length) {
        comet(age,angle,scale,center);
        const glow = Math.exp(-(((age-opening.crown-.17)/.32)**2));
        ctx.globalAlpha=glow;
        const top=center-scale*.495;
        halo(width/2,top,.26*scale,.26*scale,"#ffc651ae");
        halo(width/2,top,.47*scale,3,"#fff5bd");
        halo(width/2,top,3,.32*scale,"#fff5bd");
      }
      if (morph<1 && age>opening.crown-.15) {
        ctx.globalAlpha = (1-morph)*ease(opening.crown-.15,opening.crown+.16,age);
        const top = center-scale*.495;
        halo(width/2,top,.145*scale,.145*scale,"#ffaf3747");
        halo(width/2,top,.158*scale,2.1,"#ffc658b3");
        halo(width/2,top,1.6,.132*scale,"#ffec9d82");
      }
      for (let i=0; i<4; i++) {
        const p = ((time*.17 + i*.26 + .13) % 1) * 2.1;
        if (p<1) streak((.345 + .207*i - .26*p)*width, (.135+i*.09+p*.17)*height,
          Math.min(190,width*.19), .77*Math.sin(p*Math.PI));
      }
      wind*=Math.exp(-dt*1.85);
      drift+=wind*dt;
      ctx.fillStyle=ctx.strokeStyle="#dceeff";
      for (let i=0;i<snow.length;i++) {
        const s=snow[i];
        const xx=s.x*width + Math.sin(time*.34+s.drift)*14+drift*(s.r+.34);
        const x=((xx+18)%(width+36)+width+36)%(width+36)-18;
        const y=(s.y*height+time*(5+s.r*7))%(height+32)-16;
        ctx.globalAlpha = .36 + .25*Math.cos(time+s.drift);
        if (i<Math.min(20,width/58)) {
          ctx.save();
          ctx.translate(x,y);
          ctx.rotate(s.drift+time*.33+drift*.009);
          const r=.58+.19*s.r;
          ctx.scale(r,r);
          ctx.lineWidth=.94;
          ctx.stroke(crystal);
          ctx.restore();
        } else {
          ctx.beginPath();ctx.arc(x,y,s.r,0,tau);ctx.fill();
        }
      }
      for (let i=sparks.length-1; i>=0; i--) {
        const s = sparks[i];
        s.age += dt;
        if (s.age > s.life) { sparks.splice(i,1); continue; }
        ctx.globalAlpha = 1 - s.age/s.life;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.moveTo(s.x,s.y);
        s.x += dt*s.dx; s.y += dt*s.dy; s.dy += 74*dt;
        ctx.lineTo(s.x+s.dx*.028, s.y+s.dy*.028); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  };
}
