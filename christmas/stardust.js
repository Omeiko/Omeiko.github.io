import { opening, ease, garland } from "./opening.js";
import { giftShape } from "./present.js";

// One unit is approximately the height of the tree. Each particle has a
// second position in a heart so it can fly there without buffer uploads.
const TAU = 2 * Math.PI;
const ice = [0.51, 0.78, 1], blue = [0.17, 0.46, 0.9], mint = [0.29, 0.87, 0.85];
const pearl = [1, 0.91, 0.71], honey = [1, 0.59, 0.19], gold = [1, 0.78, 0.39];

function makeCloud() {
  let seed = 251226;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const jitter = () => rand() + rand() + rand() - 1.5;
  const position = [], tint = [], style = [], heart = [], arrival = [];
  function dust(angle, radius, y, color, size, intensity, type, landing) {
    position.push(radius * Math.sin(angle), y, radius * Math.cos(angle));
    tint.push(...color);
    const seed = rand();
    style.push(size, intensity, type, seed);
    arrival.push(landing + (type === 1 ? 0 : .25 * seed));
    const a = rand() * TAU;
    const r = (rand() < .48 ? 1 + jitter() * .055 : Math.sqrt(rand())) * .022;
    // Soften the two cusps of the parametric heart.
    const haze = Math.pow(Math.abs(Math.cos(a)), 6) * .069;
    heart.push(16 * Math.sin(a) ** 3 * r + jitter()*haze,
      (13 * Math.cos(a) - 5 * Math.cos(2*a) - 2 * Math.cos(3*a) - Math.cos(4*a) + 2) * r + jitter()*haze*.42,
      jitter() * .19);
  }

  // Drooping boughs with a curved spine, fans of fine needles and luminous tips.
  for (let layer = 0; layer < 10; layer++) {
    const t = (layer + 1) / 10;
    // Start each branch at the trunk, then unfurl its needles toward the tips.
    const grow = 1.67 + .393 * (9 - layer);
    const branches = Math.round(12 + 26*t);
    for (let j = 0; j < branches; j++) {
      const base = (j + rand() * .6) / branches * TAU + 2.4 * layer;
      const radius = (.012 + .337 * t) * (.85 + rand() * .18);
      const drop = .092 + t * .073;
      const end = .465 - .84*t + jitter() * .046;
      const curve = jitter() * .55;
      const tone = rand() < .32 ? blue : rand() < .53 ? ice : mint;
      for (let k = 0; k < 50 + t*72; k++) {
        const v = rand() ** .68;
        const a = base + v * curve + jitter() * (.24 - .18*v);
        const y = end + (1-v)**1.75 * drop - .014 * Math.sin(v * Math.PI) + jitter() * (.045 - .028*v);
        const bright = rand() < .13;
        dust(a, radius * v, y, bright ? pearl : tone, .9 + 3.5*rand()**2,
          (.09 + .85*v*v) * (.25 + .88*rand()) * (bright ? 1.6 : 1), 0, grow + .38*v);
      }
      for (let k = 0; k < 21; k++) {
        const v = .67 + rand() * .36;
        dust(base + v*curve + jitter()*.1, radius*v, end + jitter()*.022,
          rand() < .34 ? pearl : ice, 1.2 + rand()*3, .15 + rand()*.66, 0, grow + .38*v);
      }
    }
  }

  // Filaments spiral just outside the branches. Offset strands converge
  // and diverge so that the ribbon twists as the tree rotates.
  for (let i = 0; i < 20200; i++) {
    const t = rand() ** .72;
    const {angle:a, radius, y} = garland(t);
    const strand = i % 6;
    const spreading = (.005 + .013*t) * (.7 + .5 * Math.sin(a * 1.35));
    const offset = strand < 3 ? (strand - 1) * spreading * .65 + jitter() * .0016 : jitter() * spreading * 2;
    const landing = opening.crown - (opening.crown - opening.ribbonStart)*t;
    dust(a, radius + offset*.7, y + offset, strand === 0 ? pearl : rand() < .55 ? gold : honey,
      strand === 0 ? 2.45 : 1.35 + 2.45 * rand() ** 3, strand < 3 ? .69 : .18 + rand()*.54, 1, landing);
  }

  // Scattered lights, rising sparks and jewel-like baubles.
  for (let i = 0; i < 3850; i++) {
    const t = Math.sqrt(rand());
    const orb = i < 104, flare = i >= 104 && i < 205;
    const radius = .014 + (.32 + jitter()*.067) * t + (i > 2950 ? rand()**2 * .15 : 0);
    const color = orb ? [gold, ice, pearl, honey, [1,.38,.36]][i % 5] : rand() < .26 ? ice : gold;
    dust(rand()*TAU, radius, .46 - .846*t + jitter()*.028, color,
      orb ? 5 + rand()*9 : flare ? 11 + 27*rand() : 1 + rand()**3 * 6,
      orb || flare ? 1 : .24 + rand()*.86, orb ? 3 : flare ? 2 : 0, 2.13 + 3.71*(1-t));
  }

  // Each tier carries a scalloped string of pearls. Its endpoints support
  // glass drops that share the branches' rotation, perspective and timing.
  const jewels = [[1,.13,.17],gold,[.12,.87,1],pearl,[1,.27,.38],[.49,.42,1]];
  for (let tier=0; tier<5; tier++) {
    const height = .302-tier*.148, radius=.091+tier*.062;
    const bays=5+tier*2;
    const step=TAU/bays, start=tier*1.137+.08;
    const landing=5.49-tier*.68;
    for (let j=0;j<bays;j++) {
      const a=start+j*step;
      const drop=.01+rand()*.022;
      const color=jewels[(j+2*tier)%jewels.length];
      for (let k=0;k<7;k++) {
        dust(a,radius,height-drop*k/7,pearl,1.3,.68,1,landing);
      }
      dust(a,radius,height-drop,color,21+tier*1.95+rand()*6,1.1,5,landing);
      const n=24+tier*6;
      for (let k=0;k<n;k++) {
        const v=k/n, dip=4*v*(1-v);
        const lamp=k%6===0;
        dust(a+v*step,radius+.007*dip,height-(.031+tier*.002)*dip,
          lamp ? pearl : ice,lamp ? 5.4 : 1.45,lamp ? .92 : .44,1,landing-.09);
      }
    }
  }

  // A flattened galaxy under the tree, seen nearly edge-on.
  for (let i = 0; i < 9900; i++) {
    const a = TAU * rand();
    const ring = i % 5;
    const r = ring < 2 ? .425 + ring * .056 + jitter()*.008 : .36 + jitter()*.34;
    dust(a, r, -.459 + jitter() * (ring < 2 ? .004 : .039), rand() < .5 ? ice : gold,
      .8 + 2.4 * rand()**3, (.07 + rand()*.56) * Math.max(0, 1 - Math.abs(r-.41)*2.6), 4, 0);
  }
  return {position, tint, style, heart, arrival, gift:giftShape(style.length/4,rand)};
}

const vertexShader = `
  attribute vec3 tint, heart;
  attribute vec4 style, gift;
  attribute float arrival;
  uniform float time, morph, unit, wave, wrap, age, beat;
  varying vec3 paint;
  varying float kind, light;
  void main() {
    float seed = style.w;
    kind = style.z;
    bool floorDust = kind == 4.;
    float pulse = 0.5 + 0.5 * sin(time * (1.3 + seed * 2.) + seed * 271.);
    float twinkle = mix(0.5, 1.22, pulse);
    if (kind == 2.) twinkle = .14 + pow(pulse, 3.) * 1.58;
    float m = floorDust ? 0. : morph;
    vec3 p = mix(position, heart, m);
    p += 4. * m * (1.-m) * vec3(sin(seed*191.), cos(seed*275.), sin(seed*125.)) * (.035 + seed*.28);
    p *= 1. + m * (sin(time*3.6)*.014+beat*.042);
    if (kind == 0.) p.y += .003 * sin(time + seed * 120.);
    // Each speck leaves the wrapping, rides a spiral of light, then
    // settles at its own time. The resting tree needs no extra trigonometry.
    float release = 1., drifting = 0., settling = 0.;
    if (floorDust) {
      p.y += wrap * .092;
    } else if (age < arrival) {
      float delay = (.36-gift.y)*.79 + .32*seed;
      release = smoothstep(delay,delay+.88,age);
      float land = smoothstep(arrival-(kind==1. ? .56 : .91),arrival,age);
      drifting = release*(1.-land);
      settling = 4.*land*(1.-land);
      float rise = clamp((age-1.45)/4.48,0.,1.);
      float lane = fract(seed*3.);
      float scatter = fract(seed*137.2)-.5;
      float a = floor(seed*3.)*2.0944 + lane*6.6 - age*2.66;
      float r = (.405-.327*rise)*(.55+.55*lane) + scatter*.046;
      float h = -.321 + .699*rise + (lane-.5)*(.24-.13*rise);
      vec3 orbit = vec3(r*sin(a),h+.047*sin(2.*a + age)+scatter*.034,r*cos(a));
      vec3 launch = mix(gift.xyz,orbit,release);
      launch.y += sin(3.14159*release)*(.09 + .21*seed);
      launch.xz += gift.xz * (1.16 * sin(3.14159*release));
      p = mix(launch,p,land);
      p.y += settling*.064;
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.);
    if (floorDust) mv.y -= (mv.z + 2.7) * mix(-.145,-.22,wrap);
    gl_Position = projectionMatrix * mv;
    float depth = clamp((mv.z + 2.7) * 2.3 + .61, .12, 1.);
    if (floorDust) depth = .97;
    if (kind == 1.) {
      depth = max(.36,depth);
      float chase = pow(max(0.,cos(position.y * 20. - time * 2.1)),9.);
      twinkle = .93 + .20 * sin(position.y * 18. + time * 2.) + chase * (1.1+beat);
    }
    float flash = max(0., 1. - 7. * abs(position.y - wave));
    float size = style.x * unit * (2.7 / -mv.z) * (1.+.48*flash);
    if (kind == 2.) size *= .74 + .26 * twinkle;
    gl_PointSize = max(size, 1.);
    light = style.y * twinkle * depth * (1.+flash*2.) * min(1., size*size);
    if (kind == 0.) light *= 1.8;
    if (kind == 2. || kind == 3.) light *= 1.58;
    if (kind == 2.) gl_PointSize *= 1.+.51*beat;
    paint = mix(tint, mix(vec3(1.,.27,.37), vec3(1.,.76,.49), seed*seed), m*.88);
    if (kind == 5.) {
      float glass = smoothstep(arrival-.12,arrival+.36,age)*(1.-m);
      gl_PointSize = max(1.,size*mix(.1,1.,glass));
      light = mix(.3,(.86+.31*pulse+.47*beat)*depth,glass);
    }
    if (floorDust) {
      float orbit = length(position.xz);
      float ripple = pow(.5+.5*cos(orbit*102.-time*2.6),5.);
      light *= 1.+ripple*1.15;
      paint = mix(paint,vec3(1.,.43,.5),m*.74);
    }
    if (release < 1.) {
      float front = clamp(.61+(mv.z+2.7)*2.6,.18,1.);
      bool snow = gift.w < .5;
      bool dust = gift.w > 2.5;
      vec3 satin = mix(vec3(1.,.51,.11), vec3(1.,.90,.57), seed);
      vec3 frost = mix(vec3(.19,.54,1.),vec3(.74,.93,1.), seed);
      paint = mix(paint, snow ? frost : satin, 1.-release);
      float target = snow ? .65 : (dust ? .83 : (gift.w<1.5 ? .9 : .77));
      if (gift.y > .14 && !dust) front = .85;
      if (kind == 2.) target *= 2.3;
      light = mix(light, target * (.3 + 1.17*pulse) * front,1.-release);
      if (kind < 1.5) gl_PointSize = mix(gl_PointSize, max(1., (1.25+seed*2.4)*unit), 1.-release);
    }
    if (drifting > 0.) {
      vec3 stream = seed < .667 ? vec3(.36,.70,1.) : vec3(1.,.67,.25);
      paint = mix(paint,stream,drifting);
      float glint = pow(pulse,7.) * (.09 + .37*seed);
      light = mix(light, (.036 + glint)*depth, drifting);
      if (kind < 1.5) gl_PointSize = mix(gl_PointSize, max(1.,unit*(1.1+2.1*pulse)),drifting);
      light += .17*settling;
    }
    if (age>0. && age<6.6 && !floorDust) {
      float shine = 1.-smoothstep(.01,.32,abs(age-arrival));
      paint = mix(paint,vec3(1.,.85,.52),.6*shine);
      light *= 1.+shine*1.55;
      gl_PointSize *= 1.+.36*shine;
    }
  }
`;

const fragmentShader = `
  varying vec3 paint;
  varying float kind, light;
  void main() {
    vec2 q = (gl_PointCoord - .5) * 2.;
    float r2 = dot(q,q);
    if (r2 > 1.) discard;
    vec3 c = paint;
    float a = .8*exp(-r2*6.) + .16*(1.-r2);
    if (kind == 2.) {
      vec2 f = abs(q);
      a = (exp(-f.x*55.) + exp(-f.y*70.)) * (1.-sqrt(r2)) + .28 * exp(-r2*7.) + exp(-r2*94.);
      c = mix(c, vec3(1.,.99,.88), exp(-r2*38.));
    } else if (kind == 3.) {
      float d = length(q + vec2(.14,.19));
      a = .46*exp(-r2*2.) + (1.-smoothstep(.38,.5,sqrt(r2))) * .53;
      c = paint * (.92 + .55*smoothstep(.16,.24,r2)) + vec3(exp(-d*d*62.));
    } else if (kind == 5.) {
      float r = sqrt(r2);
      vec2 v = q/.47;
      float z = sqrt(max(0.,1.-dot(v,v)));
      float shine = exp(-50.*dot(v+vec2(.34,.42),v+vec2(.34,.42)));
      float rim = pow(1.-z,2.);
      float glass = 1.-smoothstep(.445,.50,r);
      vec3 reflection = vec3(1.,.98,.84)*(shine*1.45 + .4*rim);
      c = paint*(.66+.28*z-.33*v.y+.25*rim)+reflection;
      a = glass*.93 + .25*exp(-r2*3.8);
    }
    gl_FragColor = vec4(c, min(light*a, 1.));
  }
`;

export async function makeTree(canvas) {
  const cloud = makeCloud();
  const gl = canvas.getContext("webgl2", {alpha:true, antialias:false, powerPreference:"low-power"});
  if (!gl) return canvasTree(canvas, cloud);
  const T = await import("./lib/three.min.js");
  const renderer = new T.WebGLRenderer({canvas, context:gl, alpha:true});
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, .1, 10);
  camera.position.z = 2.7;
  const geometry = new T.BufferGeometry();
  for (const [key, values] of Object.entries(cloud)) {
    geometry.setAttribute(key, new T.Float32BufferAttribute(values, key === "arrival" ? 1 : key === "style" || key === "gift" ? 4 : 3));
  }
  const uniforms = {time:{value:0}, morph:{value:0}, unit:{value:1}, wave:{value:-2}, wrap:{value:1}, age:{value:0}, beat:{value:0}};
  const points = new T.Points(geometry, new T.ShaderMaterial({
    uniforms, vertexShader, fragmentShader, transparent:true,
    blending:T.AdditiveBlending, depthWrite:false, depthTest:false
  }));
  scene.add(points);
  let dpr, height;
  return {
    resize(w,h,ratio) {
      dpr = ratio;
      height = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
    },
    draw({scale,center,angle,time,morph,wave,wrap,age,beat}) {
      camera.fov = Math.atan(height / (2 * scale * 2.7)) * 360 / Math.PI;
      camera.updateProjectionMatrix();
      points.position.y = (height*.5 - center)/scale;
      points.rotation.set(.105*(1-morph)+wrap*.135, angle*(1-morph), 0);
      uniforms.age.value = age;
      uniforms.beat.value = beat;
      uniforms.wrap.value = wrap;
      uniforms.time.value = time;
      uniforms.morph.value = morph;
      uniforms.wave.value = wave;
      uniforms.unit.value = Math.max(scale/510,.69) * dpr;
      renderer.render(scene,camera);
    }
  };
}

// Older devices can still rotate and transform the same point cloud.
function canvasTree(canvas, {position, heart, tint, style, gift, arrival}) {
  const ctx = canvas.getContext("2d");
  let width, height;
  const colors = tint.map(x => Math.round(x*255));
  const visible=[], paint=[], baubles=new Map();
  for (let i=0;i<position.length/3;i++) {
    const kind=style[4*i+2];
    if (i%3 && kind!==5) continue;
    const color="rgb("+colors.slice(3*i,3*i+3).join(",")+")";
    visible.push(i);
    paint[i]=color;
    if (kind!==5 || baubles.has(color)) continue;
    const sprite=document.createElement("canvas");
    sprite.width=sprite.height=48;
    const g=sprite.getContext("2d");
    const glass=g.createRadialGradient(19,19,1,24,24,24);
    glass.addColorStop(0,"#fffceb");
    glass.addColorStop(.21,color);
    glass.addColorStop(.55,"#111832");
    glass.addColorStop(.65,color);
    glass.addColorStop(.69,"#ffffff42");
    glass.addColorStop(1,"transparent");
    g.fillStyle=glass;
    g.fillRect(0,0,48,48);
    baubles.set(color,sprite);
  }
  return {
    resize(w,h,dpr) {
      width = w; height = h;
      canvas.width = w*dpr; canvas.height = h*dpr;
      ctx.setTransform(dpr,0,0,dpr,0,0);
    },
    draw({scale, center, angle, morph, time, wave, wrap, age, beat}) {
      ctx.clearRect(0,0,width,height);
      ctx.globalCompositeOperation = "lighter";
      const c = Math.cos(angle*(1-morph)), s = Math.sin(angle*(1-morph));
      for (const i of visible) {
        const k = 3*i, j = 4*i, kind = style[j+2], m = kind===4 ? 0 : morph;
        let x = position[k]*(1-m) + heart[k]*m, z = position[k+2]*(1-m) + heart[k+2]*m;
        let y = position[k+1]*(1-m) + heart[k+1]*m;
        let haze = 0;
        if (kind===4) y+=.092*wrap;
        else if (age<arrival[i]) {
          const seed = style[j+3], lane = (3*seed)%1;
          const delay = (.36-gift[j+1])*.79 + .32*seed;
          const release = ease(delay,delay+.88,age);
          const settle = ease(arrival[i]-(kind===1 ? .56 : .91),arrival[i],age);
          const rise = Math.max(0,Math.min(1,(age-1.45)/4.48));
          const theta = Math.floor(3*seed)*2.0944 + lane*6.6 - age*2.66;
          const radius = (.405-.327*rise)*(.55+.55*lane);
          const launch = Math.sin(release*Math.PI);
          const weight = (1-release + 1.16*launch)*(1-settle);
          haze = release*(1-settle);
          x = x*settle + gift[j]*weight + Math.sin(theta)*radius*haze;
          z = z*settle + gift[j+2]*weight + Math.cos(theta)*radius*haze;
          y = y*settle + (gift[j+1]*(1-release) + launch*(.09+.21*seed))*(1-settle)
            + (-.321+.699*rise + (lane-.5)*(.24-.13*rise)+.047*Math.sin(theta*2+age))*haze;
        }
        const depth = c*z - s*x, unit = scale*2.7/(2.7-depth);
        const size = Math.max(.7, Math.min(kind===3 || kind===5 ? 5+beat*2 : 2, style[j] * unit/900));
        ctx.fillStyle = wrap>.5 && kind!==4 ? (gift[j+3] ? "#ffcb6c" : "#72c6ff") : m>.5 ? "#ff9982" : paint[i];
        ctx.globalAlpha = Math.min(1, (1-.88*haze)*style[j+1]*(.83+.29*Math.sin(i+time)) * (Math.abs(y-wave)<.06 ? 2 : 1));
        const px=width/2+unit*(c*x+s*z), py=center-unit*(y-(kind===4 ? -.04 : .105+.135*wrap)*depth);
        if (kind===5 && age>=arrival[i] && m<.7) {
          const r=style[j]*unit*.0007*(1-m);
          ctx.globalAlpha*=Math.max(.22,Math.min(1,.65+depth*2));
          ctx.drawImage(baubles.get(paint[i]),px-r,py-r,r*2,r*2);
        } else if (kind===3 || kind===5) {
          ctx.beginPath();ctx.arc(px,py,size*.5,0,TAU);ctx.fill();
        } else {
          ctx.fillRect(px,py,size,size);
          if (kind===2) {
            ctx.globalAlpha*=.55;
            ctx.fillRect(px-5,py,11,.65);
            ctx.fillRect(px,py-7,.65,15);
          }
        }
      }
    },
    fallback:true
  };
}
