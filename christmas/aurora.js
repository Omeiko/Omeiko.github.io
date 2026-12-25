// Pre-shaded slices keep the fine vertical rays of each moving curtain cheap.
function curtain(colors) {
  const c=document.createElement("canvas");
  c.width=1; c.height=256;
  const g=c.getContext("2d"), gradient=g.createLinearGradient(0,0,0,256);
  for (const [at,color] of colors) gradient.addColorStop(at,color);
  g.fillStyle=gradient;
  g.fillRect(0,0,1,256);
  return c;
}

export function makeAurora(canvas) {
  const g=canvas.getContext("2d");
  const emerald=curtain([[0,"#8762ff00"],[.32,"#7766ff54"],[.56,"#528dff81"],
    [.74,"#27e0e49a"],[.816,"#53ffc8c7"],[.843,"#9bfbd7ab"],[.89,"#5df4d466"],[1,"#22b4b800"]]);
  const iris=curtain([[0,"#4858d300"],[.36,"#5375fd51"],[.62,"#9a69e9a1"],
    [.798,"#c475ffd7"],[.821,"#f8ace5cc"],[.91,"#aa65ed61"],[1,"#8872ef00"]]);
  let next=0, rows;

  function draw({time,age,morph,wrap,beat}) {
    if (time<next) return;
    next=time+.046;
    const w=canvas.width;
    const t=time*.165;
    const light=Math.exp(-(((age-6.42)/.72)**2));
    const energy=.76+.18*wrap+.24*morph+.54*light+.24*beat;
    g.clearRect(0,0,w,canvas.height);
    g.globalCompositeOperation="lighter";
    for (let x=0;x<w;x++) {
      const u=x/w;
      const wing=Math.pow(Math.abs(.5-u)*2,.66);
      const s=u*6.28;
      const wind=Math.sin(s*1.63+t)*.8+Math.sin(s*2.8-t*.7)*.43;
      const fold=s*1.32+wind+t*.4;
      const fine=Math.sin(143*s+27*wind+t*2)*.055+.072*Math.cos(s*43+wind*32-t*2);
      const foot=.34+.066*Math.sin(fold)+.016*Math.sin(fold*2.95-.28*t)+.009*Math.sin(9*s-t);
      const rise=.35+.09*Math.sin(s*2.5+t)+.049*Math.sin(s*6+wind);
      g.globalAlpha=Math.min(1,energy*(.065+wing*.58)*(.75+.21*Math.sin(fold*4.5)+fine));
      g.drawImage(emerald,x,(foot-rise*.835)*rows,1,rise*rows);
      const drift=.38+.07*Math.cos(s*1.35+.5*t+wind);
      g.globalAlpha*=.52;
      g.drawImage(emerald,x,(drift-rise*.91)*rows,1,rise*rows);
      g.globalAlpha=energy*(.03+wing*.365)*(.74+.19*Math.cos(s*8.3+2*wind)-fine);
      const arc=.252+.058*Math.cos(s*1.86-t+.46*wind)+.027*wind;
      const beam=.246+.057*Math.sin(s*3.2-t);
      g.drawImage(iris,x,(arc-beam*.82)*rows,1,beam*rows);
    }
    g.globalAlpha=1;
  }
  return {
    draw,
    resize(w,h) {
      const scale=Math.min(1,1024/w,760/h);
      canvas.width=Math.ceil(w*scale);
      rows=Math.ceil(h*scale);
      canvas.height=Math.ceil(rows*.62);
      next=0;
    }
  };
}
