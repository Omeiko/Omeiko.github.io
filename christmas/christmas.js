import { opening, ease } from "./opening.js";
import { unlock } from "./vault.js?v=2";
import { paintSky } from "./sky.js?v=3";
import { makeAurora } from "./aurora.js";
import { musicLight } from "./dynamics.js";
import { makeTree } from "./stardust.js?v=3";
import { makeLights } from "./lights.js?v=3";
import { setupWish } from "./wish.js?v=2";
import { makeSurprises } from "./surprises.js?v=3";

const $ = selector => document.querySelector(selector);
const night = $("#night"), canvas = $("#tree"), card = $("#card");
const lights = makeLights($("#trails"));
const aurora = makeAurora($("#aurora"));
let locked=true, touchedSound=false;
const state = {age:0, wrap:1, time:0, beat:0, angle:-.51, morph:0, wave:-2, scale:0, center:0};
let width, height, pixelRatio, baseScale, zoom=1, speed=0, lastDrag=-8;
let forming = false, startAngle = 0, startScale = 1, startCenter = 0;
const paused = matchMedia("(prefers-reduced-motion: reduce)").matches;
const surprises = makeSurprises($("#trails").getContext("2d"), paused);
let showStart = null, lastBurst = 0, noticeTimer;
const tree = await makeTree(canvas);

function notify(text) {
  clearTimeout(noticeTimer);
  $("#notice").textContent = text;
  $("#notice").classList.add("visible");
  noticeTimer = setTimeout(() => $("#notice").classList.remove("visible"), 3200);
}

function resize() {
  const w=night.clientWidth, h=night.clientHeight;
  if (!w || !h) return;
  const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3600000 / (w * h)));
  // Layout changes on unlock or replay, but the sky and buffers can be reused.
  if (width!==w || height!==h || pixelRatio!==ratio) {
    width=w; height=h; pixelRatio=ratio;
    paintSky($("#sky"),width,height,ratio);
    aurora.resize(width,height);
    lights.resize(width,height,ratio);
    tree.resize(width,height,ratio);
  }
  const upper = $(".greeting").getBoundingClientRect().bottom;
  const lower = $(locked ? "#lock" : "footer").getBoundingClientRect().top;
  baseScale = Math.max(60,Math.min((lower-upper)*(locked ? 1.04 : .87), width*(locked ? 1.12 : 1.035)));
  state.center = (upper + lower)*.5 + baseScale*(locked ? -.01 : .018);
  if (!locked) state.center=Math.max(state.center,upper+27+.495*baseScale);
  surprises.resize(width, height, upper, lower);
  night.style.setProperty("--moon-top",upper+32+"px");
  night.style.setProperty("--charm", Math.max(16,Math.min(25,baseScale*.044))+"px");
  night.style.setProperty("--star", Math.max(30,baseScale*.112)+"px");
  render(0);
}

const charms = Array.from(document.querySelectorAll(".charm"));
function render(dt) {
  state.scale = baseScale*zoom;
  let frame = state;
  if (locked) frame = {...state,angle:giftAngle()};
  if (forming) {
    const approach = ease(0,1.82,state.age);
    frame = {...state,
      scale:state.scale*(1+(startScale-1)*(1-approach)),
      center:state.center+startCenter*baseScale*(1-approach),
      angle:startAngle*(1-ease(0,2.5,state.age)) + .64*Math.sin(Math.PI*state.age/opening.length)
    };
  }
  aurora.draw(frame);
  tree.draw(frame);
  lights.draw(frame,dt);
  surprises.draw(frame,dt);
  if (locked) return;
  const {scale,center,angle,age} = frame;
  const star = ease(opening.crown-.13,opening.crown+.41,age);
  const flare = Math.sin(star*Math.PI);
  const top = $("#topper");
  top.style.opacity = star;
  top.style.transform = "translate("+width/2+"px,"+(center-.495*scale)+"px) rotate("+((star-1)*104)+"deg) scale("+(star+.58*flare)+")";
  // Pulse the artwork without moving the wish button's hit area.
  top.firstElementChild.style.transform = "scale("+(1+frame.beat*.058)+")";
  // Project the interactive ornaments onto the same perspective as the tree.
  charms.forEach((el,i) => {
    const r = [.103,.167,.234][i];
    const theta = [.76,-.96,.54][i] + angle;
    const z = r * Math.cos(theta), k = scale * 2.7 / (2.7-z);
    const x = width*.5 + k*r*Math.sin(theta);
    const y = center - k*([.195,.014,-.185][i] - z*.105);
    el.style.transform = "translate("+x+"px,"+y+"px)";
    const glow = ease(4.98-i*.8,5.56-i*.8,age);
    el.style.opacity = glow*(z < 0 ? .62 : 1);
  });
}

function giftAngle() {
  return state.angle + .12*Math.sin(state.time*.69);
}

function startOpening(replay = false) {
  cancelHold();
  pointers.clear();
  previousTap=null;
  lights.clear();
  surprises.clear();
  if (replay) setShow(false);
  startAngle = replay ? -.51 : giftAngle();
  const oldScale = baseScale*zoom, oldCenter = state.center;
  zoom=1;
  speed=0;
  Object.assign(state,{angle:0, wave:-2, morph:0, age:0, wrap:1});
  forming = true;
  night.classList.add("forming");
  $("#ornaments").inert = true;
  $("footer").inert = true;
  $("#moon").disabled=true;
  $(".brand").disabled = true;
  $("#skip").hidden = false;
  canvas.tabIndex=-1;
  startScale=1;
  startCenter=0;
  resize();
  if (!replay) {
    startScale=oldScale/baseScale;
    startCenter=(oldCenter-state.center)/baseScale;
  }
  if (paused && !replay) finishOpening();
  else render(0);
  lastFrame=performance.now();
}

function finishOpening() {
  forming=false;
  if (paused) lights.clear();
  Object.assign(state,{age:opening.length,wrap:0,wave:-2});
  night.classList.remove("forming");
  $("#ornaments").inert=false;
  $("footer").inert=false;
  $("#moon").disabled=false;
  $(".brand").disabled=false;
  $(".brand").title="重播开场";
  $("#skip").hidden=true;
  canvas.tabIndex=0;
  render(0);
}

function growTree(dt) {
  const before=state.age;
  state.age+=dt;
  state.wrap=1-ease(.25,1.77,state.age);
  if (before<.47 && state.age>=.47) lights.burst(width/2,state.center-.14*baseScale,100);
  if (before<opening.crown && state.age>=opening.crown) {
    lights.burst(width/2,state.center-.495*baseScale,136);
    if (!paused) surprises.celebrate();
  }
  if (state.age>=opening.crown) {
    state.wave=.58-(state.age-opening.crown)*1.05;
  }
  if (state.age>=opening.length) finishOpening();
}

function setShow(on) {
  showStart = on ? state.time : null;
  lastBurst = 0;
  $("#show").setAttribute("aria-pressed",String(on));
  $("#show span").textContent = on ? "回到树下" : "星光秀";
  $("#ornaments").setAttribute("aria-hidden",String(on));
  $("#ornaments").inert = on;
  $("#tip").textContent = on ? "每一颗星星，都是一句我爱你" : "拖动旋转";
  if (paused) state.morph = on ? 1 : 0;
  if (on) { zoom=1; state.wave=-.5; }
  render(0);
}
function reset() {
  state.angle=locked ? -.51 : 0; speed=0; zoom=1;
  if (!locked) setShow(false);
  else render(0);
}

let lastFrame = 0;
function animate(now) {
  requestAnimationFrame(animate);
  if (card.open || document.hidden) { lastFrame=now; return; }
  if (now-lastFrame < (tree.fallback ? 40 : 15)) return;
  const dt = Math.min((now-lastFrame)/1000,forming ? .25 : .06);
  lastFrame=now;
  if (paused && !forming) {
    if (surprises.active) {
      lights.draw(state,0);
      surprises.draw(state,dt);
    }
    return;
  }
  state.time += dt;
  const pulse=song.paused || paused ? 0 : musicLight(song.currentTime);
  state.beat+=(pulse-state.beat)*(1-Math.exp(-dt*(pulse>state.beat ? 18 : 6)));
  if (forming) {
    growTree(dt);
    render(dt);
    return;
  }
  if (pointers.size===0) {
    if (state.time-lastDrag>3 && showStart===null && !locked) state.angle+=dt*.073;
    state.angle+=speed*dt;
    speed*=Math.exp(-dt*4.1);
  }
  if (state.wave>-.9) {
    state.wave += dt*.73;
    if (state.wave>.8) state.wave=-2;
  }
  if (showStart!==null) {
    const age = state.time-showStart;
    if (age>1.2 && age-lastBurst>1.04) {
      const side = Math.floor(age)%2 ? 1 : -1;
      lights.burst(width/2+side*Math.min(width*.34,baseScale*.49),height*(.28+Math.random()*.36));
      lastBurst=age;
    }
    if (age>8.5) setShow(false);
  }
  const direction = showStart===null ? -1 : 1;
  state.morph = Math.max(0,Math.min(1,state.morph+dt*direction*.67));
  render(dt);
}

// Gesture handling is scoped to the tree so focus and scrolling still work in the letter.
const pointers = new Map();
const limitZoom = z => Math.max(.78,Math.min(1.7,z));
const distance = () => {
  const [a,b] = pointers.values();
  return Math.hypot(b.x-a.x,b.y-a.y);
};
let moved, previousTap, lastTrail=0;
let holdTimer, holding=null;
function cancelHold() {
  clearTimeout(holdTimer);
  lights.radiance.release();
  holding=null;
}
canvas.oncontextmenu = e => e.preventDefault();
canvas.onpointerdown = event => {
  if (forming || event.button!==0) return;
  cancelHold();
  canvas.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  moved = pointers.size>1;
  if (!moved && !locked && !paused) {
    const {clientX:x, clientY:y, pointerId}=event;
    holdTimer=setTimeout(()=>{
      if (!pointers.has(pointerId) || card.open || document.hidden) return;
      holding=pointerId;
      lights.radiance.hold(x,y);
    },420);
  }
  speed=0;
};
canvas.onpointermove = event => {
  if (forming) return;
  const {pointerId,clientX:x,clientY:y} = event;
  const point = pointers.get(pointerId);
  if (!point) {
    if (!paused && !pointers.size && event.timeStamp-lastTrail>40) {
      lights.burst(x,y,2);
      lastTrail=event.timeStamp;
    }
    return;
  }
  const dx=x-point.x, dy=y-point.y;
  if (holding===pointerId) {
    lights.radiance.follow(x,y);
    lights.radiance.trace(x,y,point.x,point.y);
    pointers.set(pointerId,{x,y});
    return;
  }
  if (!moved && Math.hypot(dx,dy)<4) return;
  clearTimeout(holdTimer);
  moved=true;
  const before = pointers.size===2 ? distance() : 0;
  pointers.set(pointerId,{x,y});
  if (before>0) zoom=limitZoom(zoom*distance()/before);
  else if (pointers.size===1) {
    if (!paused) {
      lights.radiance.trace(x,y,point.x,point.y);
      lights.gust(dx);
    }
    state.angle+=dx*4/baseScale;
    speed = paused ? 0 : Math.max(-3,Math.min(3,dx*.12));
  }
  lastDrag=state.time;
  if (paused) render(0);
};
canvas.onpointerup = event => {
  if (forming || !pointers.delete(event.pointerId)) return;
  const {clientX:x, clientY:y, timeStamp:time} = event;
  const charged=holding===event.pointerId;
  cancelHold();
  if (charged) {
    lights.burst(x,y,137);
    surprises.nova(x,y);
    state.wave=-.5;
    return;
  }
  if (moved || pointers.size) return;
  if (previousTap && time-previousTap.time<320 && Math.hypot(x-previousTap.x,y-previousTap.y)<24) {
    reset();
    previousTap=null;
    return;
  }
  previousTap={x,y,time};
  if (locked) {
    if (!paused) lights.burst(x,y);
    return;
  }
  // Map taps to the same widening silhouette at every zoom level.
  const level=(y-state.center)/state.scale, offset=Math.abs(x-width/2)/state.scale;
  const onTree = level>=-.5 && level<=.51 && offset<.07+.41*(level+.5);
  if (onTree && showStart===null) {
    touchBranch(level<-.12 ? 0 : level<.12 ? 1 : 2, x, y);
  } else if (!paused && y>=height*.69) {
    lights.radiance.fountain(x,y);
  } else {
    surprises.launch(x,y);
  }
};
canvas.onlostpointercapture = canvas.onpointercancel = e => {
  if (pointers.delete(e.pointerId)) cancelHold();
};
canvas.addEventListener("wheel", e => {
  e.preventDefault();
  if (forming) return;
  zoom=limitZoom(zoom*Math.exp(-e.deltaY*.0011));
  if (paused) render(0);
},{passive:false});

document.addEventListener("keydown",e=>{
  if (forming) {
    if (e.key==="Escape") finishOpening();
    return;
  }
  if (locked || card.open || e.altKey || e.metaKey || e.ctrlKey || e.target.closest("button")) return;
  switch(e.key) {
    case "ArrowLeft": state.angle-=.22; break;
    case "ArrowRight": state.angle+=.22; break;
    case "ArrowUp": case "+": case "=": zoom=limitZoom(zoom+.1); break;
    case "ArrowDown": case "-": zoom=limitZoom(zoom-.1); break;
    case " ": setShow(showStart===null); break;
    case "Escape": case "0": reset(); break;
    default: return;
  }
  e.preventDefault();
  lastDrag=state.time;
  render(0);
});

function prepareGift(gift) {
  const [title, text, signature] = gift.letter;
  $("#line").textContent=text;
  $("#signature").textContent=signature;
  $("#read").onclick=()=>openCard("words",title);
  wish=setupWish(sent,gift);
  $("#forget").addEventListener("click",updateWish);
  updateWish();
}

function openCard(id,title) {
  cancelHold();
  for (const panel of ["words","wish-form"]) $("#"+panel).hidden=panel!==id;
  $("#subject").textContent=title;
  if (!card.open) card.showModal();
}
function touchBranch(index,x,y) {
  if (!paused) {
    lights.burst(x,y,46);
    state.wave=-.5;
  }
  surprises.branch(index,x,y);
}
charms.forEach((el,index)=>{
  el.onclick=()=>{
    const rect=el.getBoundingClientRect();
    el.classList.add("lit");
    setTimeout(()=>el.classList.remove("lit"),700);
    touchBranch(index,rect.left+rect.width/2,rect.top+rect.height/2);
  };
});
$(".brand").onclick=()=>startOpening(true);
$("#dismiss").onclick=()=>card.close();
card.onclick=e=>{
  if(e.target!==card) return;
  const r=card.getBoundingClientRect();
  if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) card.close();
};
$("#show").onclick=()=>setShow(showStart===null);
$("#fireworks").onclick=()=>surprises.salvo();
$("#moon").onclick=()=>{
  const moon=$("#moon").getBoundingClientRect();
  if (!paused) lights.burst(moon.left+moon.width/2,moon.top+moon.height/2,80);
  surprises.fly();
};
$("#skip").onclick=finishOpening;

let wish;
function sent() {
  if (card.open && !$("#wish-form").hidden) card.close();
  updateWish();
  if (!paused) {
    state.wave=-.5;
    lights.radiance.send(()=>surprises.celebrate());
  }
  notify("愿望已寄出，等我们一起实现它");
}
function updateWish() {
  const saved=wish.hasWish();
  $("#topper").classList.toggle("saved",saved);
  $("#make-wish span").textContent=saved ? "我的愿望" : "许个愿";
  $("#forget").hidden=!saved;
}
$("#make-wish").onclick=$("#topper").onclick=()=>{
  openCard("wish-form","许下圣诞愿望");
  wish.open();
};


const song=$("#song"), sound=$("#sound");
song.volume=.58;
function musicIcon() {
  sound.title=song.paused ? "播放音乐" : "暂停音乐";
  sound.setAttribute("aria-label",sound.title);
  sound.setAttribute("aria-pressed",String(!song.paused));
}
function play() {
  song.play().catch(()=>notify("音乐还没响起，轻点音符再试试"));
}
song.onplay=song.onpause=musicIcon;
sound.onclick=()=>{
  touchedSound=true;
  if (song.paused) play();
  else song.pause();
};

const full=$("#fullscreen");
if (document.fullscreenEnabled) {
  full.hidden=false;
  full.onclick=async()=>{
    try {
      if(document.fullscreenElement) await document.exitFullscreen();
      else await night.requestFullscreen();
    } catch { notify("当前浏览器无法使用全屏"); }
  };
  document.onfullscreenchange=()=>{
    full.title=document.fullscreenElement ? "退出全屏" : "全屏";
    full.setAttribute("aria-label",full.title);
    $("#fullscreen use").setAttribute("href",document.fullscreenElement ? "#collapse" : "#expand");
  };
}
const pin = $("#pin");
const lock = $("#lock");
const warning = $("#warning");
function markSlots() {
  pin.value=pin.value.replace(/[^0-9]/g,"").slice(0,4);
  warning.textContent="";
  document.querySelectorAll(".slots i").forEach((slot,i)=>{
    if (!paused && i<pin.value.length && !slot.classList.contains("filled")) {
      const rect=slot.getBoundingClientRect();
      lights.burst(rect.left+rect.width/2,rect.top+rect.height/2,21);
    }
    slot.classList.toggle("filled",i < pin.value.length);
    slot.classList.toggle("current",i === Math.min(3,pin.value.length));
  });
}
pin.oninput=markSlots;
pin.onclick=()=>pin.setSelectionRange(pin.value.length,pin.value.length);
markSlots();
lock.onsubmit=async e=>{
  e.preventDefault();
  if (pin.readOnly || !locked) return;
  if (!window.crypto?.subtle) {
    warning.textContent="请用安全的 HTTPS 链接打开礼物";
    return;
  }
  pin.readOnly=true;
  $("#unseal").disabled=true;
  warning.textContent="正在拆开礼物…";
  let gift;
  try {
    gift=await unlock(pin.value);
  } catch (error) {
    pin.readOnly=false;
    $("#unseal").disabled=false;
    pin.value="";
    markSlots();
    warning.textContent=error.name==="OperationError" ? "密码不对，再试一次吧" : "礼物还没加载好，请再试一次";
    pin.focus();
    return;
  }
  pin.value="";
  prepareGift(gift);
  locked=false;
  lock.hidden=true;
  night.classList.remove("locked");
  $("footer").hidden=false;
  $("#subtitle").textContent="愿漫天星光，都为你亮起";
  canvas.setAttribute("aria-label","会旋转的星尘圣诞树。方向键旋转，加减键缩放，空格键绽放心形星光。");
  if (!touchedSound) play();
  startOpening();
};

resize();
new ResizeObserver(resize).observe(night);
document.fonts.ready.then(resize);
requestAnimationFrame(animate);
