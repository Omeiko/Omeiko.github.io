// A still, high-resolution backdrop. The mountains, cottages, pines and their
// reflections are generated only on resize, so none of them cost animation time.
export function paintValley(ctx, w, h, random) {
  const lake = h * .69;
  const unit = Math.min(h, w * 1.08);
  const rnd = (low, high) => low + random()*(high-low);
  const edge = x => Math.abs(2*x/w-1);
  const ridge = (x,n) => Math.sin(x*.011+n)+Math.sin(x*.026+2.7*n)*.29+Math.cos(x*.039+n)*.18;

  function path(points, color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    for (const [x,y] of points) ctx.lineTo(x,y);
    ctx.closePath();
    ctx.fill();
  }

  function haze(x,y,rx,ry,color) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(rx,ry);
    const g=ctx.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);
    g.addColorStop(1,"transparent");
    ctx.fillStyle=g;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }

  ctx.save();
  ctx.globalCompositeOperation="lighter";
  haze(w*.48,lake,w*.75,unit*.37,"#315bc954");
  for (const side of [.09,.91]) {
    haze(w*side,lake-unit*.08,w*.39,unit*.23,"#518ce78f");
    haze(w*side,lake-unit*.04,w*.32,unit*.13,"#ffae8361");
  }
  ctx.restore();

  // A continuous, fractured ridgeline. Shade the two slopes of each peak
  // differently, then break up the snowline with fine descending gullies.
  for (let layer=0;layer<2;layer++) {
    const step=unit*(layer ? .12 : .095);
    const y0=lake-unit*(layer ? .051 : .11);
    const pts=[];
    function split(x,y,x2,y2,rough) {
      if (x2-x<2) { pts.push([x,y]); return; }
      const mid=rnd(.38,.62), xx=x+(x2-x)*mid;
      const yy=y+(y2-y)*mid+rnd(-rough,rough);
      split(x,y,xx,yy,rough*.57);
      split(xx,yy,x2,y2,rough*.57);
    }
    let prev=[-step,lake-.16*unit];
    for (let i=0;prev[0]<w;i++) {
      const x=prev[0]+step*rnd(.57,1.25);
      const y=y0-unit*(.017*ridge(x,layer)+.061*edge(x)+(i%2 ? rnd(.00,.022) : rnd(.028,.086)))+
        (.08-.022*layer)*unit*Math.exp(-(((x-w/2)/(.25*w))**2));
      split(...prev,x,y,unit*.018);
      prev=[x,y];
    }
    const g=ctx.createLinearGradient(0,lake-unit*.27,0,lake);
    g.addColorStop(0,layer ? "#0e1c37" : "#1a3152");
    g.addColorStop(1,layer ? "#1b3050" : "#31568c");
    path([...pts,[w,lake],[0,lake]],g);
    ctx.save();
    ctx.clip();
    for (const n of [13,5,1]) {
      for (let i=n;i<pts.length;i+=n) {
        const [x,y]=pts[i], [x0,y0]=pts[i-n];
        const dir=x<w/2 ? 1 : -1;
        const lit=(y-y0)*dir>0;
        const snow=unit*rnd(.037,.155)*Math.pow(n/13,.46);
        const run=snow*dir*rnd(.29,1.07);
        const tint=ctx.createLinearGradient(0,y,0,y+snow);
        const ice=layer ? "#6292d03a" : "#ade3ff55";
        tint.addColorStop(0,lit ? ice : "#081d413b");
        tint.addColorStop(1,lit ? "#78a7da00" : "#03133400");
        path([[x0,y0-3],[x,y-3],[x+run*.5,y+.36*snow],[x+run,y+snow],
          [x0+run*.44,y0+snow*.56],[x0+run*.32,y0+snow*.25]],tint);
      }
    }
    ctx.restore();
    haze(w/2,lake-unit*.115,w*.82,unit*.18,"#569ed12e");
  }

  function pine(x,y,size,tint,snow) {
    const lean=size*rnd(-.05,.05);
    const tip=y-size;
    ctx.fillStyle=tint;
    ctx.fillRect(x-size*.018,tip+size*.32,size*.036,.69*size);
    const tiers=size<18 ? 4 : 8;
    for (let j=0;j<tiers;j++) {
      const t=(j+1)/tiers;
      const a=x+lean*(1-t);
      const top=tip+size*.69*j/tiers;
      const bottom=tip+size*(.22+.7*t);
      const left=size*(.03+.17*t)*rnd(.72,1.09);
      const right=size*(.03+.17*t)*rnd(.72,1.09);
      path([[a,top],[a+right*.55,bottom-size*.07],[a+right,bottom],
        [a,bottom-size*.039],[a-left,bottom+size*.017],[a-left*.48,bottom-size*.079]],tint);
      if (snow && j>0) {
        const dir=x<w*.5 ? 1 : -1;
        const dx=dir>0 ? right : -left;
        path([[a,top],[a+dx*.55,bottom-size*.07],[a+dx,bottom],
          [a+dx*.49,bottom-size*.038],[a+dx*.21,bottom-size*.091]],snow);
      }
    }
  }

  const heights=[.039,.031,.017];
  const forest=["#14294b","#0b1d3c","#05132c"];
  for (let i=0; i<forest.length; i++) {
    const land=x=>lake-unit*(heights[i]+(.035-i*.012)*edge(x)+.009*ridge(x,2*i));
    const pts=[];
    for (let x=0;x<w+4;x+=3) pts.push([x,land(x)]);
    path([...pts,[w,lake],[0,lake]],forest[i]);
    for(let x=-6; x<w+6; x+=rnd(1,4)) {
      pine(x,land(x)+1,unit*rnd(.004,.028)*(1+i*.17),forest[i]);
    }
  }

  const lamps=[];
  function lamp(x,y,r) {
    lamps.push([x,y,r]);
    ctx.save();
    ctx.globalCompositeOperation="lighter";
    haze(x,y,r*8,r*6,"#fe892951");
    haze(x,y,r*3,r*3,"#ffb642c9");
    ctx.fillStyle="#ffefbb";
    ctx.fillRect(x-r*.48,y-r*.65,r,r*1.35);
    ctx.restore();
  }

  function cabin(x,y,size,tower) {
    const top=y-size*.64;
    const pitch=tower ? 1.15 : .47;
    const a=x-size*.45, b=x+size*.45;
    path([[a,y],[a,top],[x,top-size*pitch],[b,top],[b,y]],"#0b1631");
    path([[a-size*.12,top],[x,top-size*pitch-.09*size],[b+.1*size,top],
      [b,top+.04*size],[x,top-pitch*size+.087*size],[a,top+.036*size]],"#7c9bbf");
    if (tower) {
      const peak=top-size*(pitch+.08);
      ctx.fillStyle="#e4c881";
      ctx.fillRect(x-.48,peak-size*.31,.96,size*.35);
      ctx.fillRect(x-size*.11,peak-size*.205,size*.22,.7);
      lamp(x,top-.2*size,size*.115);
    }
    for (const dir of [-1,1]) lamp(x+dir*.21*size,top+.28*size,size*.108);
  }

  for (const side of [0,1]) {
    const at=t=>w*(side ? 1-t : t);
    for (let i=0; i<w*.065; i++) {
      const t=rnd(.012,.46);
      lamp(at(t),lake-unit*rnd(.008,.036)*(1-t),rnd(.38,1.18));
    }
    for (let j=0;j<10;j++) {
      const t=.067+j*.025+rnd(-.007,.007);
      cabin(at(t),lake-unit*rnd(.009,.026),unit*rnd(.012,.025),j===(side ? 4 : 6));
    }
    for (let j=0;j<22;j++) {
      const t=random()**2*.23;
      pine(at(t),lake+unit*rnd(-.01,.004),unit*rnd(.025,.119)*(1-t*3),"#030d23","#3c588697");
    }
  }

  // A compressed, broken reflection of the actual skyline in the frozen lake.
  const dpr=ctx.getTransform().a;
  const strip=document.createElement("canvas");
  strip.width=ctx.canvas.width; strip.height=Math.ceil(unit*.37*dpr);
  const mirror=strip.getContext("2d");
  mirror.translate(0,strip.height);
  mirror.scale(1,-1);
  mirror.drawImage(ctx.canvas,0,Math.round(lake*dpr)-strip.height,strip.width,strip.height,
    0,0,strip.width,strip.height);
  ctx.fillStyle="#050e25";
  ctx.fillRect(0,lake-1,w,h-lake+1);
  for (let i=0;i<strip.height;i+=3) {
    const y=i/dpr*.58;
    ctx.globalAlpha=rnd(.31,.68)*(1-i/strip.height);
    const offset=(3+18*i/strip.height)*rnd(-1,1);
    ctx.drawImage(strip,0,i,strip.width,3,offset-8,lake+y-1,w+16,2.2/dpr);
  }
  ctx.globalAlpha=1;
  for (const [x,y,r] of lamps) {
    for (let i=0;i<13;i++) {
      const dy=unit*random()**2*.144;
      const sway=1+dy*.052;
      ctx.fillStyle="rgba(255,176,84,"+(.42*random()*(1-dy/(unit*.15)))+")";
      ctx.fillRect(x+rnd(-1.65,1)*sway,lake+(lake-y)*.35+dy,rnd(1,4)*sway*r,.61);
    }
  }
  for (let i=0; i<w*1.9; i++) {
    const x=random()*w, y=random()**1.55;
    ctx.fillStyle="rgba(135,193,255,"+(.2*random()*(1-y))+")";
    ctx.fillRect(x,lake+y*unit*.244,(1+random()*9)*(1+2*y),rnd(.28,.87));
  }
  const vignette=ctx.createLinearGradient(0,lake-unit*.32,0,h);
  vignette.addColorStop(0,"#050b2100");
  vignette.addColorStop(.38,"#07133038");
  vignette.addColorStop(.64,"#03091d75");
  vignette.addColorStop(1,"#020515ed");
  ctx.fillStyle=vignette;
  ctx.fillRect(0,lake-unit*.32,w,h);
  // Keep the centre clear behind the translucent gift and its branches.
  const shade=Math.min(w*.55,h*.52);
  haze(w*.5,lake-unit*.09,shade,unit*.45,"#030b22fa");
  haze(w*.5,lake-unit*.07,shade*.72,unit*.29,"#03081ae0");
}
