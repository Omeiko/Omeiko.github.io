// Use the moving silhouettes only as colour maps. Each visible grain keeps
// its own brightness, scattering direction and position as the pose changes.
const unit=112, w=180, h=148, ox=90, oy=132;
const colors=["#ff2532","#ffad86","#ffeece","#ff9e3a","#ffe8a4","#91cfff"];

function star(color) {
  const sprite=document.createElement("canvas");
  sprite.width=sprite.height=40;
  const g=sprite.getContext("2d");
  const light=g.createRadialGradient(20,20,0,20,20,20);
  light.addColorStop(0,color);
  light.addColorStop(.14,color);
  light.addColorStop(.28,color+"63");
  light.addColorStop(.52,color+"19");
  light.addColorStop(1,color+"00");
  g.fillStyle=light;
  g.fillRect(0,0,40,40);
  return sprite;
}

export function makeFigures(ctx) {
  const mask=document.createElement("canvas");
  mask.width=w; mask.height=h;
  const m=mask.getContext("2d",{willReadFrequently:true});
  const sprites=colors.map(star);
  const grains=[];
  const rand=Math.random;
  for (let row=1;row<h-2;row+=1.39) {
    for (let col=1;col<w-2;col+=1.39) {
      const x=col+rand()*1.35, y=row+rand()*1.35;
      const a=rand()*Math.PI*2;
      grains.push({
        x,y,i:4*(Math.floor(y)*w+Math.floor(x)), phase:rand()*6.28,
        vx:Math.cos(a)*rand()*unit, vy:Math.sin(a)*rand()*unit,
        weight:rand(), flare:rand()<.019
      });
    }
  }

  return function paint(pose,phase,size,time,spread,animal=false) {
    m.clearRect(0,0,w,h);
    m.save();
    m.translate(ox,oy);
    pose(m,phase,unit);
    m.restore();
    const pixels=m.getImageData(0,0,w,h).data;
    ctx.save();
    ctx.scale(size/unit,size/unit);
    ctx.translate(-ox,-oy);
    const opacity=ctx.globalAlpha;
    // Shade the tree directly behind the figure so its eyes and fine
    // features remain legible even when crossing a bright garland.
    m.globalCompositeOperation="source-atop";
    m.fillStyle="#060d24a8";
    m.fillRect(0,0,w,h);
    m.globalCompositeOperation="source-over";
    ctx.globalAlpha=opacity*.94*(1-spread)**3;
    ctx.drawImage(mask,0,0);
    ctx.globalCompositeOperation="lighter";
    // Smaller, distant figures don't need several points per display pixel.
    const stride=size<66 ? 3 : size<105 ? 2 : 1;
    const density=Math.sqrt(stride);
    for (let index=0;index<grains.length;index+=stride) {
      const p=grains[index];
      const i=p.i;
      if (pixels[i+3]<55 || pixels[i]<102) continue;
      const r=pixels[i], g=pixels[i+1], b=pixels[i+2];
      const edge=pixels[i-5]<95 || pixels[i+7]<95 || pixels[i-4*w+3]<95 || pixels[i+4*w+3]<95;
      const red=g<r*.48;
      const tone=red ? 0 : animal ? (g/r>.76 ? 4 : 3) : b>199 ? (p.weight<.22 ? 5 : 2) : 1;
      const twinkle=.5+.5*Math.sin(p.phase+time*(2+5*p.weight));
      const x=p.x+p.vx*spread+.23*Math.cos(p.phase+time*3);
      const y=p.y+p.vy*spread+.23*Math.sin(p.phase+time*3);
      const radius=(1+p.weight**2*1.12+.48*twinkle+(edge ? .65 : 0))*density;
      ctx.globalAlpha=opacity*(pixels[i+3]/255)*Math.min(1,.18+.43*twinkle+.25*p.weight+(edge ? .6 : 0));
      ctx.drawImage(sprites[tone],x-radius,y-radius,radius*2,radius*2);
      if (p.flare && twinkle>.45) {
        const length=twinkle*8;
        ctx.globalAlpha=twinkle**2*opacity*pixels[i+3]/255;
        ctx.drawImage(sprites[2],x-length,y-.86,length*2,1.72);
        ctx.drawImage(sprites[2],x-.86,y-length,1.72,2*length);
        ctx.drawImage(sprites[tone],x-length,y-length,2*length,2*length);
      }
    }
    ctx.restore();
  };
}
