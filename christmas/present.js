// Position and material of each speck before the box opens.
// 0 is frosted glass, 1 is gilded trim, 2 is ribbon and 3 is drifting dust.
export function giftShape(count, random) {
  const points = [];
  const jitter = () => random() + random() - 1;
  const pickSide = () => random()<.5 ? -1 : 1;
  for (let i=0; i<count; i++) {
    const part=random();
    let x,y,z,finish;
    if (part<.69) {
      const face=Math.floor(random()*5);
      const lid=random()<.24;
      const side=lid ? .224 : .212;
      let u=jitter()*.002 + (random()*2-1)*side;
      const ribbonEdge = random()<.14;
      const rim=random()<.18;
      if (ribbonEdge) u=pickSide()*.035 + jitter()*.0012;
      y=lid ? .049+random()*.081 : -.276+random()*.318;
      if (rim) {
        if (random()<.5) u=pickSide()*side+jitter()*.0018;
        else y=(lid ? (random()<.5 ? .049 : .13) : (random()<.5 ? -.276 : .042))+jitter()*.002;
      }
      if (face===4) {
        x=u; y=.13; z=(random()*2-1)*side;
      } else if (face%2===0) {
        x=u; z=face===0 ? side : -side;
      } else {
        z=u; x=face===1 ? side : -side;
      }
      const ribbon=ribbonEdge || Math.abs(u)<.036 || (face===4 && Math.abs(z)<.036);
      finish=ribbon ? 2 : rim ? 1 : 0;
    } else if (part<.94) {
      // Twisted loops of a bow, with broad satin faces and brighter hems.
      const side=pickSide(), a=random()*Math.PI*2;
      const f=(random()<.24 ? pickSide() : random()*2-1);
      const fold=.5-.5*Math.cos(a);
      const lift=Math.sin(a)*Math.sqrt(fold);
      x=side*(fold*.201 + lift*.014);
      y=.153+.092*fold+lift*.105+f*.015*Math.sin(a+.3);
      z=f*.041 + fold*side*.029 + lift*.048;
      finish=Math.abs(f)>.97 ? 1 : 2;
    } else {
      const a=random()*Math.PI*2, r=.24+random()*.24;
      x=r*Math.sin(a); z=r*Math.cos(a); y=jitter()*.46;
      finish=3;
    }
    points.push(x,y,z,finish);
  }
  return points;
}
