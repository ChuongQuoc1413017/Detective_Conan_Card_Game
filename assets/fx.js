/* Animations, sounds and small on-screen effects for the practice game and the deck page.
   Everything here is optional: the game works the same without this file (the tests run without it).
   Settings are saved in the browser: animations on/off, speed, sound on/off.
   Animations and sound are on until someone turns them off here, also on systems that ask for reduced motion
   (the rest of the site, assets/motion.js, still follows that system setting). */
(function(){
"use strict";
var KEY="conanFx";
var reduce=false;try{reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
/* music: see assets/music.js. The volumes go from 0 to 100; 70 is how loud the site was made, 100 is about 1.7 times that */
var S={anim:true,speed:1,sound:true,music:null,volMusic:70,volSound:70};
try{var saved=JSON.parse(localStorage.getItem(KEY)||"null");
  /* before version 2 the defaults were off and got saved along with any other change, so an old "off" that was only the default is dropped */
  if(saved&&!saved.v){delete saved.sound;if(reduce)delete saved.anim}
  if(saved)Object.keys(S).forEach(function(k){if(saved[k]!==undefined)S[k]=saved[k]})}catch(e){}
["volMusic","volSound"].forEach(function(k){var v=S[k];S[k]=typeof v==="number"&&v>=0&&v<=100?v:70});
/* phones, small tablets and devices with little memory: the same effects, drawn with much less (html.lite in arena.css).
   A phone's browser reloads the page when it runs out of graphics memory, which looks like a crash. */
var LITE=false;try{LITE=(matchMedia("(pointer: coarse)").matches&&Math.min(screen.width,screen.height)<=834)||(navigator.deviceMemory||8)<=3}catch(e){}
if(LITE&&document.documentElement&&document.documentElement.classList)document.documentElement.classList.add("lite");
function save(){try{localStorage.setItem(KEY,JSON.stringify(Object.assign({v:2},S)))}catch(e){}}
function on(){return S.anim&&!!document.body&&typeof document.body.animate==="function"}
function dur(ms){return Math.round(ms*(S.speed||1))}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
function layer(){
  var l=document.getElementById("fxlayer");
  if(!l){l=document.createElement("div");l.id="fxlayer";l.setAttribute("aria-hidden","true");document.body.appendChild(l)}
  return l;
}
function rectOf(el){if(!el||!el.getBoundingClientRect)return null;var r=el.getBoundingClientRect();return (r.width||r.height)?{x:r.left,y:r.top,w:r.width,h:r.height}:null}
function center(r){return {x:r.x+r.w/2,y:r.y+r.h/2}}

/* ---------- moving cards (FLIP: remember where each card was, then glide it from there) ---------- */
function snap(root){
  var m={};
  root.querySelectorAll("[data-u]").forEach(function(el){var r=rectOf(el);if(r)m[el.dataset.u]={el:el,r:r,turned:!!el.closest("#practice .mat-op")}});
  return m;
}
/* before: snap() taken before the page changed.
   from(uid): where a card that just appeared came from (a rectangle), or null.
   to(uid): where a card that just disappeared went (a rectangle), or null.
   flipNew(uid): true if a new card should flip over as it arrives.
   changed(uid): false if a card that is still shown stayed in the same area (then it does not glide). */
function flip(root,before,o){
  if(!on()||!before)return;
  o=o||{};
  var now=snap(root),D=dur(380);
  Object.keys(now).forEach(function(u){
    var n=now[u],b=before[u],from=b?b.r:(o.from?o.from(u):null);
    if(!from)return;
    /* a card that stayed in the same area does not move, even if the page around it shifted */
    if(b&&o.changed&&!o.changed(u))return;
    var dx=from.x-n.r.x,dy=from.y-n.r.y,sx=from.w/n.r.w,sy=from.h/n.r.h;
    if(Math.abs(dx)<3&&Math.abs(dy)<3&&Math.abs(1-sx)<0.05)return;
    var turn=!b&&o.flipNew&&o.flipNew(u);
    var k0="translate("+dx+"px,"+dy+"px) scale("+sx+","+sy+")"+(turn?" rotateY(90deg)":"");
    n.el.style.transformOrigin="0 0";
    var a=n.el.animate([{transform:k0,opacity:b?1:0.35},{transform:"none",opacity:1}],{duration:D+(turn?120:0),easing:"cubic-bezier(.2,.8,.25,1)"});
    a.onfinish=function(){n.el.style.transformOrigin=""};
  });
  Object.keys(before).forEach(function(u){
    if(now[u])return;
    var b=before[u],to=o.to?o.to(u):null;if(!to||!b.el)return;
    var g=b.el.cloneNode(true);
    g.removeAttribute("data-u");g.classList.add("fx-ghost");
    if(b.turned&&g.querySelector(".art"))g.querySelector(".art").style.rotate="180deg";
    g.style.cssText+=";position:fixed;left:"+b.r.x+"px;top:"+b.r.y+"px;width:"+b.r.w+"px;height:"+b.r.h+"px;margin:0;transform-origin:0 0;pointer-events:none";
    layer().appendChild(g);
    var c=center(to),dx=c.x-b.r.w*0.2-b.r.x,dy=c.y-b.r.h*0.2-b.r.y;
    var a=g.animate([{transform:"none",opacity:1},{transform:"translate("+dx*0.15+"px,"+(dy*0.15-14)+"px) scale(1.05)",opacity:1,offset:0.25},{transform:"translate("+dx+"px,"+dy+"px) scale(.4)",opacity:0}],{duration:dur(560),easing:"ease-in"});
    a.onfinish=function(){g.remove()};
  });
}

/* ---------- small effects drawn over the page ---------- */
function floatText(r,text,cls){
  if(!on()||!r)return;
  var e=document.createElement("div");e.className="fx-float "+(cls||"");e.textContent=text;
  var c=center(r);e.style.left=c.x+"px";e.style.top=c.y+"px";layer().appendChild(e);
  e.animate([{transform:"translate(-50%,-30%) scale(.6)",opacity:0},{transform:"translate(-50%,-80%) scale(1.15)",opacity:1,offset:0.25},{transform:"translate(-50%,-190%) scale(1)",opacity:0}],{duration:dur(1300),easing:"ease-out"}).onfinish=function(){e.remove()};
}
function ring(r,kind){
  if(!on()||!r)return;
  var e=document.createElement("div");e.className="fx-ring fx-"+(kind||"guard");
  e.style.cssText="left:"+(r.x-6)+"px;top:"+(r.y-6)+"px;width:"+(r.w+12)+"px;height:"+(r.h+12)+"px";
  if(kind==="guard")e.innerHTML="<span>🛡️</span>";
  layer().appendChild(e);
  e.animate([{transform:"scale(.8)",opacity:0},{transform:"scale(1.04)",opacity:1,offset:0.3},{transform:"scale(1)",opacity:0}],{duration:dur(1100),easing:"ease-out"}).onfinish=function(){e.remove()};
}
/* ---------- the arena table ---------- */
function put(cls,css){var e=document.createElement("div");e.className=cls;if(css)e.style.cssText=css;layer().appendChild(e);return e}
/* too much is on screen already: leave the small decorations out */
function crowded(){return layer().childElementCount>(LITE?26:90)}
/* sparks flying out of a spot; kind "ko" adds torn pieces of card */
function burst(r,kind){
  if(!on()||!r||crowded())return;
  var c=center(r),n=(kind==="ko"?18:12)/(LITE?2:1);
  for(var i=0;i<n;i++){
    var piece=kind==="ko"&&i%2,s=piece?8+Math.random()*12:4+Math.random()*6,a=Math.PI*2*i/n+Math.random()*.5,d=(kind==="ko"?90:55)*(.5+Math.random()*.8);
    var e=put("fx-spark"+(piece?" piece":""),"left:"+(c.x-s/2)+"px;top:"+(c.y-s/2)+"px;width:"+s+"px;height:"+(piece?s*1.4:s)+"px");
    (function(e){e.animate([{transform:"none",opacity:1},{transform:"translate("+Math.cos(a)*d+"px,"+(Math.sin(a)*d+(piece?40:0))+"px) rotate("+(Math.random()*540-270)+"deg) scale("+(piece?.7:.1)+")",opacity:0}],{duration:dur(piece?800:520),easing:"cubic-bezier(.1,.7,.3,1)"}).onfinish=function(){e.remove()}})(e);
  }
  var f=put("fx-flash","left:"+(c.x-r.h*.7)+"px;top:"+(c.y-r.h*.7)+"px;width:"+r.h*1.4+"px;height:"+r.h*1.4+"px");
  f.animate([{transform:"scale(.2)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:dur(380),easing:"ease-out"}).onfinish=function(){f.remove()};
}
function shake(el){if(on()&&el)el.animate([{transform:"none"},{transform:"translate(-6px,2px) rotate(-1.5deg)"},{transform:"translate(6px,-2px) rotate(1.5deg)"},{transform:"translate(-3px,1px)"},{transform:"none"}],{duration:dur(320)})}
/* a character arriving in the Scene: dust ring once its glide has ended */
function land(el){
  if(!on()||!el)return;
  setTimeout(function(){
    var r=el.isConnected&&rectOf(el);if(!r)return;
    var e=put("fx-land","left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px");
    e.animate([{transform:"scale(.95)",opacity:.95},{transform:"scale(1.3)",opacity:0}],{duration:dur(520),easing:"ease-out"}).onfinish=function(){e.remove()};
  },dur(340));
}
function turn(el,a,b){if(!on())return;var s=function(d){return "rotate("+d+"deg)"+(d===90?" scale(.7)":"")};el.animate([{transform:s(a)},{transform:s(b)}],{duration:dur(340),easing:"cubic-bezier(.3,1.4,.5,1)"})}
/* an attack: pull back, rush at the target; resolves at the moment of impact */
/* ms: how long it takes, 560 unless a page with many attacks in a row wants it shorter */
function strike(a,b,ms){
  if(!on())return Promise.resolve();
  var x=rectOf(a),y=rectOf(b),p=center(x),q=center(y),dx=q.x-p.x,dy=q.y-p.y,T=dur(ms||560);
  a.style.zIndex=20;a.style.position="relative";
  a.animate([{transform:"none",easing:"ease-out"},{transform:"translate("+-dx*.08+"px,"+-dy*.08+"px) scale(1.08)",offset:.35,easing:"cubic-bezier(.7,0,1,.6)"},{transform:"translate("+dx*.8+"px,"+dy*.8+"px) scale(1.05)",offset:.65,easing:"ease-out"},{transform:"none"}],{duration:T}).onfinish=function(){a.style.zIndex="";a.style.position=""};
  return wait(T*.65).then(function(){burst(y);shake(b);sound("clash");return wait(T*.35)});
}
/* lights of evidence travelling to the evidence area */
function orbs(from,to,n){
  if(!on()||!from||!to)return;var p=center(from),q=center(to);
  for(var i=0;i<Math.min(n,LITE?3:5);i++)(function(i){
    var e=put("fx-orb","left:"+(p.x-9)+"px;top:"+(p.y-9)+"px"),dx=q.x-p.x,dy=q.y-p.y,k=(i%2?1:-1)*40;
    e.animate([{transform:"scale(.2)",opacity:0},{transform:"translate("+(dx*.45+k)+"px,"+(dy*.45-30)+"px) scale(1.25)",opacity:1,offset:.5},{transform:"translate("+dx+"px,"+dy+"px) scale(.5)",opacity:.9}],{duration:dur(700),delay:dur(110*i),easing:"ease-in-out",fill:"backwards"}).onfinish=function(){e.remove()};
  })(i);
}
/* a curved arrow over the table, from one point to another */
function arrow(a,b){
  var d=document.createElement("div");d.className="ar-arrow";d.setAttribute("aria-hidden","true");
  var dx=b.x-a.x,dy=b.y-a.y,L=Math.hypot(dx,dy)||1,bend=Math.min(60,L*.18),cx=(a.x+b.x)/2-dy/L*bend,cy=(a.y+b.y)/2+dx/L*bend,g=Math.atan2(b.y-cy,b.x-cx),pt=function(r,t){return (b.x+Math.cos(g+t)*r).toFixed(1)+" "+(b.y+Math.sin(g+t)*r).toFixed(1)};
  var path="M"+a.x+" "+a.y+" Q"+cx+" "+cy+" "+pt(-12,0);
  d.innerHTML='<svg width="100%" height="100%"><path class="a1" d="'+path+'"/><path class="a2" d="'+path+'"/><path class="a3" d="M'+pt(4,0)+' L'+pt(-24,.5)+' L'+pt(-17,0)+' L'+pt(-24,-.5)+' Z"/></svg>';
  return d;
}
function banner(text,sub,cls){
  if(!on())return;
  layer().querySelectorAll(".fx-banner").forEach(function(x){x.remove()});
  var e=put("fx-banner "+cls);e.innerHTML="<b>"+text+"</b><small>"+sub+"</small>";
  e.firstChild.animate([{transform:"translateX(-18vw)"},{transform:"none",offset:.3},{transform:"none",offset:.7},{transform:"translateX(18vw)"}],{duration:dur(1200),easing:"ease-out"});
  e.animate([{opacity:0,transform:"scaleY(.3)"},{opacity:1,transform:"none",offset:.18},{opacity:1,transform:"none",offset:.75},{opacity:0,transform:"scaleY(.3)"}],{duration:dur(1200),fill:"forwards"}).onfinish=function(){e.remove()};
  sound("turn");
}
/* a Contact: both cards slide in, AP counts up to the final total, the loser shakes and fades */
function clash(o){
  if(!on())return Promise.resolve();
  var box=document.createElement("div");box.className="fx-clash";
  function side(s,cls){return '<div class="fx-side '+cls+'"><div class="fx-card">'+(s.img||"")+'</div><b>'+s.name+'</b><span class="fx-ap" data-from="'+s.from+'" data-to="'+s.ap+'">AP '+s.from+'</span>'+(s.bonus?'<small>'+s.bonus+'</small>':'')+'</div>'}
  box.innerHTML='<div class="fx-clashin">'+side(o.a,"fx-a")+'<div class="fx-vs">'+(o.vs||"VS")+'</div>'+side(o.d,"fx-d")+'</div><div class="fx-result">'+(o.result||"")+'</div>';
  layer().appendChild(box);
  var T=dur(1500);
  box.animate([{opacity:0},{opacity:1,offset:0.12},{opacity:1,offset:0.86},{opacity:0}],{duration:T,fill:"forwards"});
  var A=box.querySelector(".fx-a"),Dd=box.querySelector(".fx-d");
  A.animate([{transform:"translateX(-60px) rotate(-8deg)",opacity:0},{transform:"translateX(8px) rotate(2deg)",opacity:1,offset:0.4},{transform:"none",opacity:1}],{duration:dur(520),easing:"ease-out",fill:"both"});
  Dd.animate([{transform:"translateX(60px) rotate(8deg)",opacity:0},{transform:"translateX(-8px) rotate(-2deg)",opacity:1,offset:0.4},{transform:"none",opacity:1}],{duration:dur(520),easing:"ease-out",fill:"both"});
  var t0=performance.now();
  (function count(){
    var k=Math.min(1,(performance.now()-t0)/dur(700));
    box.querySelectorAll(".fx-ap").forEach(function(s){var a=+s.dataset.from,b=+s.dataset.to;s.textContent="AP "+Math.round(a+(b-a)*k)});
    if(k<1&&box.isConnected)requestAnimationFrame(count);
  })();
  setTimeout(function(){
    sound("clash");
    var lose=o.lose==="a"?A:o.lose==="d"?Dd:null;
    if(lose)lose.animate([{transform:"none"},{transform:"translateX(-7px) rotate(-3deg)"},{transform:"translateX(7px) rotate(3deg)"},{transform:"translateX(-4px)"},{transform:"translateY(14px) scale(.9)",opacity:0.25,filter:"grayscale(1)"}],{duration:dur(560),fill:"forwards"});
    var res=box.querySelector(".fx-result");res.classList.add("on");
  },dur(720));
  return wait(T).then(function(){box.remove()});
}
/* end of a game: a big stamp and paper confetti for a win, a quieter card for a loss */
function celebrate(o){
  sound(o.win?"win":"lose");
  if(!on())return;
  var box=document.createElement("div");box.className="fx-end "+(o.win?"fx-win":"fx-lose");
  var bits="";
  if(o.win)for(var i=0;i<(LITE?20:46);i++){var x=Math.random()*100,d=Math.random()*0.8,r=Math.random()*360,c=["#c4392f","#f2c200","#1f5fbf","#1f8a3b","#fff"][i%5];bits+='<i style="left:'+x+'%;background:'+c+';animation-delay:'+d+'s;transform:rotate('+r+'deg)"></i>'}
  box.innerHTML='<div class="fx-confetti">'+bits+'</div><div class="fx-stamp"><span class="fx-lens">🔍</span><b>'+o.title+'</b><small>'+(o.sub||"")+'</small></div>';
  layer().appendChild(box);
  box.style.setProperty("--d",(S.speed||1));
  var gone=false;function close(){if(gone)return;gone=true;box.animate([{opacity:1},{opacity:0}],{duration:250}).onfinish=function(){box.remove()}}
  box.addEventListener("click",close);
  setTimeout(close,dur(o.win?3200:2200));
}
/* ---------- the Partner joins in ----------
   face: {img: <img> html, x, y: where the eyes are on the card (0-1), zoom: how wide the card is drawn, in panel heights} */
function paint(box,face){
  var i=box.querySelector("img");if(!i)return;
  i.loading="eager";i.addEventListener("error",function(){i.remove()});
  i.style.cssText="--ex:"+face.x+";--ey:"+face.y+";--zm:"+face.zoom;
}
/* a card is played (or a Contact ends): the Partner hops in their place and a slanted panel with their face sweeps over their side of the table.
   o: {spot: the Partner's picture, area: rectangle to cover, face, name, line, color, right: true to come from the right, card: <img> html for an Event,
   mood: "won" or "lost" after a Contact, stamp: the word stamped over it then} */
function partnerCall(o){
  if(!on())return;
  var T=dur(o.mood?1650:o.card?1700:1350),lost=o.mood==="lost",s=o.right?-1:1,side=o.right?"op":"me";
  if(o.spot){
    if(lost)o.spot.animate([{transform:"none"},{transform:"translate(-7px,3px) rotate(-5deg)",filter:"grayscale(1) brightness(.6)"},{transform:"translate(7px,4px) rotate(5deg)",filter:"grayscale(1) brightness(.6)"},{transform:"translate(-4px,6px) rotate(-3deg)",filter:"grayscale(1) brightness(.6)"},{transform:"none"}],{duration:dur(900),easing:"ease-out"});
    else o.spot.animate([{transform:"none"},{transform:"translateY(-14px) scale(1.16) rotate("+-5*s+"deg)",offset:.25},{transform:"translateY(3px) scale(.97)",offset:.5},{transform:"translateY(-5px) scale(1.05)",offset:.7},{transform:"none"}],{duration:dur(760),easing:"ease-out"});
    if(!lost)ring(rectOf(o.spot),"call");
  }
  if(!o.area)return;
  layer().querySelectorAll(".fx-call."+side).forEach(function(x){x.remove()});
  var h=Math.max(74,Math.min(150,o.area.h*.72));
  var e=put("fx-call "+side+(o.card?" ev":"")+(o.mood?" "+o.mood:""),"left:"+o.area.x+"px;width:"+o.area.w+"px;top:"+(o.area.y+(o.area.h-h)/2)+"px;height:"+h+"px;--h:"+h+"px;--c:"+o.color);
  e.innerHTML='<div class="fx-callin"><i class="fx-streaks"></i><span class="fx-face">'+(o.face.img||"")+'</span><span class="fx-shout"><small></small><b></b></span>'+(o.card?'<span class="fx-evcard">'+o.card+'</span>':'')+'</div>'+(o.stamp?'<span class="fx-mood"></span>':'');
  e.querySelector("small").textContent=o.name;e.querySelector("b").textContent=o.line;paint(e.querySelector(".fx-face"),o.face);
  if(o.stamp){
    var m=e.querySelector(".fx-mood");m.textContent=o.stamp;
    m.animate([{transform:"rotate(-7deg) scale(3)",opacity:0},{transform:"rotate(-7deg) scale(.92)",opacity:1,offset:.2},{transform:"rotate(-7deg)",opacity:1,offset:.28},{transform:"rotate(-7deg)",opacity:1,offset:.85},{transform:"rotate(-7deg) scale(.8)",opacity:0}],{duration:T-dur(330),delay:dur(330),fill:"both"});
    if(lost)setTimeout(function(){if(e.isConnected)shake(e.querySelector(".fx-face"))},dur(420));
    else setTimeout(function(){if(e.isConnected)burst(rectOf(m))},dur(520));
  }
  var W=o.area.w*s;
  e.firstChild.animate([{transform:"translateX("+-1.15*W+"px) skewX(-14deg)",easing:"cubic-bezier(.1,.9,.3,1)"},{transform:"skewX(-14deg)",offset:.2},{transform:"translateX("+.015*W+"px) skewX(-14deg)",offset:.78,easing:"cubic-bezier(.7,0,1,.6)"},{transform:"translateX("+1.15*W+"px) skewX(-14deg)"}],{duration:T,fill:"both"}).onfinish=function(){e.remove()};
  e.querySelector(".fx-shout").animate([{transform:"skewX(14deg) scale(1.7)",opacity:0},{transform:"skewX(14deg) scale(.96)",opacity:1,offset:.6},{transform:"skewX(14deg)",opacity:1}],{duration:dur(300),delay:dur(190),fill:"both"});
  if(o.card)e.querySelector(".fx-evcard").animate([{transform:"skewX(14deg) translateY(60%) rotate("+30*s+"deg) scale(.3)",opacity:0},{transform:"skewX(14deg) rotate("+8*s+"deg) scale(1.15)",opacity:1,offset:.6},{transform:"skewX(14deg) rotate("+6*s+"deg)",opacity:1}],{duration:dur(460),delay:dur(220),easing:"ease-out",fill:"both"});
  sound(o.mood||"swoosh");
}
/* a card goes to the Remove area: the Partner's portrait pops out beside the pile. by "foe": the opponent did it (red slashes, the
   Partner is shaken and angry); "own": the player did it (a calm blue swirl and a nod). One at a time on each side; cards that arrive
   while one is waiting are added to it. o: {side, by, n, card, face, color, line, pile(), spot(), phone: narrow screen, delay} */
var REMQ={me:[],op:[]},REMBUSY={};
function partnerRemoved(o){
  if(!on())return;
  var q=REMQ[o.side],w=q[q.length-1];
  if(w&&w.by===o.by)w.n+=o.n;else{q.push(o);if(q.length>3)q.shift()}
  if(!REMBUSY[o.side])nextRemoved(o.side);
}
function nextRemoved(side){
  var o=REMQ[side][0];if(!o){REMBUSY[side]=false;return}
  REMBUSY[side]=true;
  setTimeout(function(){REMQ[side].shift();if(on()&&o.pile()&&!document.querySelector(".fx-manga,.fx-end"))showRemovedPanel(o);setTimeout(function(){nextRemoved(side)},dur(1650))},dur(o.delay||60));
}
function showRemovedPanel(o){
  var foe=o.by==="foe",T=dur(1900),pile=o.pile(),pr=rectOf(pile),sp=o.spot(),W=Math.min(230,innerWidth*.56),H=72,me=o.side==="me";
  if(!pr)return;
  /* beside the pile, towards the middle of the table; above or below it on a phone */
  var x=o.phone?pr.x+pr.w/2-W/2:me?pr.x-W-10:pr.x+pr.w+10,y=o.phone?(me?pr.y-H-20:pr.y+pr.h+10):pr.y+pr.h/2-H/2;x=Math.max(4,Math.min(innerWidth-W-4,x));
  var e=put("fx-rem "+o.by,"left:"+x+"px;top:"+Math.max(4,Math.min(innerHeight-H-4,y))+"px;width:"+W+"px;height:"+H+"px;--h:"+H+"px;--c:"+o.color);
  e.innerHTML='<span class="fx-remtext"><small></small><b></b></span><span class="fx-face">'+(o.face.img||"")+'</span>'+(foe?'<i class="fx-cut"></i><i class="fx-cut two"></i>':'<i class="fx-swirl"></i>');
  e.querySelector("small").textContent=(foe?"💥 ":"♻️ ")+(o.n>1?"×"+o.n+" · ":"")+o.card;e.querySelector("b").textContent=o.line;paint(e.querySelector(".fx-face"),o.face);
  var from=pr?"translate("+(pr.x+pr.w/2-x-W/2)+"px,"+(pr.y+pr.h/2-y-H/2)+"px) scale(.15)":"scale(.15)";
  e.animate([{transform:from,opacity:0},{transform:"scale(1.07)",opacity:1,offset:.16},{transform:"none",opacity:1,offset:.22},{transform:"none",opacity:1,offset:.85},{transform:foe?"translateY(10px) rotate(-3deg)":"scale(.9)",opacity:0}],{duration:T,easing:"ease-out",fill:"both"}).onfinish=function(){e.remove()};
  var f=e.querySelector(".fx-face");
  if(foe){
    f.animate([{rotate:"0deg"},{rotate:"-9deg"},{rotate:"8deg"},{rotate:"-6deg"},{rotate:"0deg"}],{duration:dur(420),delay:dur(260)});
    e.querySelectorAll(".fx-cut").forEach(function(c,i){c.animate([{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.4},{clipPath:"inset(0 0 0 0)",opacity:0}],{duration:dur(620),delay:dur(240+i*110),fill:"both"})});
    burst(pr,"ko");shake(pile);
    if(sp)sp.animate([{filter:"none"},{filter:"brightness(1.4) sepia(1) saturate(6) hue-rotate(-40deg)",offset:.3},{filter:"none"}],{duration:dur(700)});
  }else{
    f.animate([{rotate:"0deg",translate:"0 0"},{rotate:"5deg",translate:"0 5px"},{rotate:"0deg",translate:"0 0"}],{duration:dur(520),delay:dur(320),easing:"ease-in-out"});
    e.querySelector(".fx-swirl").animate([{transform:"rotate(0) scale(.6)",opacity:0},{opacity:1,offset:.3},{transform:"rotate(300deg) scale(1.15)",opacity:0}],{duration:dur(1000),delay:dur(150),fill:"both"});
    ring(pr,"soft");
    if(sp)sp.animate([{transform:"none"},{transform:"translateY(5px)"},{transform:"none"}],{duration:dur(520),easing:"ease-in-out"});
  }
  sound(foe?"robbed":"letgo");
}
/* ---------- the start of a match ----------
   Both Partners slam in, each with a line, then a coin decides who goes first. A click or a key skips it.
   o: {me, op: {face, color, name, line, who}, first: "me" or "op", result: who goes first, in words} */
function versus(o){
  if(!on())return Promise.resolve();
  var e=put("fx-vsintro"),T=dur(4600),done=false,q=function(c){return e.querySelector(c)};
  function side(s,k){return '<div class="fx-half '+k+'" style="--c:'+s.color+'"><i class="fx-streaks"></i><span class="fx-face">'+(s.face.img||"")+'</span><span class="fx-vstext"><small></small><b></b><q></q></span></div>'}
  e.innerHTML=side(o.op,"op")+side(o.me,"me")+'<b class="fx-vsmark">VS</b><div class="fx-coinbox"><div class="fx-coin"><i>🔎</i><i>🎩</i></div><b></b></div>';
  [["op",o.op],["me",o.me]].forEach(function(x){var h=q(".fx-half."+x[0]);h.querySelector("small").textContent=x[1].who;h.querySelector("b").textContent=x[1].name;h.querySelector("q").textContent=x[1].line;paint(h.querySelector(".fx-face"),x[1].face)});
  q(".fx-coinbox b").textContent=o.result;
  e.animate([{opacity:0},{opacity:1}],{duration:dur(140)});
  q(".fx-half.op").animate([{transform:"translateX(110%)"},{transform:"translateX(-2%)",offset:.8},{transform:"none"}],{duration:dur(480),easing:"cubic-bezier(.1,.9,.3,1)",fill:"both"});
  q(".fx-half.me").animate([{transform:"translateX(-110%)"},{transform:"translateX(2%)",offset:.8},{transform:"none"}],{duration:dur(480),delay:dur(160),easing:"cubic-bezier(.1,.9,.3,1)",fill:"both"});
  q(".fx-vsmark").animate([{transform:"translate(-50%,-50%) scale(6) rotate(-20deg)",opacity:0},{transform:"translate(-50%,-50%) scale(.85) rotate(-8deg)",opacity:1,offset:.7},{transform:"translate(-50%,-50%) rotate(-8deg)",opacity:1}],{duration:dur(380),delay:dur(560),easing:"ease-in",fill:"both"});
  e.querySelectorAll("q").forEach(function(x,i){x.animate([{opacity:0,transform:"translateY(12px)"},{opacity:1,transform:"none"}],{duration:dur(320),delay:dur(800+i*180),fill:"both"})});
  q(".fx-vsmark").animate([{opacity:1},{opacity:0}],{duration:dur(200),delay:dur(2350),fill:"forwards"});
  q(".fx-coinbox").animate([{opacity:0,transform:"translate(-50%,-50%) scale(.4)"},{opacity:1,transform:"translate(-50%,-50%)"}],{duration:dur(260),delay:dur(2400),fill:"both"});
  q(".fx-coin").animate([{transform:"translateY(0) rotateX(0)"},{transform:"translateY(-120px) rotateX("+(o.first==="me"?900:990)+"deg)",offset:.5,easing:"ease-in"},{transform:"translateY(0) rotateX("+(o.first==="me"?1800:1980)+"deg)"}],{duration:dur(1050),delay:dur(2550),easing:"ease-out",fill:"both"});
  q(".fx-coinbox b").animate([{opacity:0,transform:"scale(2.4)"},{opacity:1,transform:"none"}],{duration:dur(260),delay:dur(3620),fill:"both"});
  sound("slash");[[600,"clash"],[2550,"coin"],[3620,"badge"]].forEach(function(x){setTimeout(function(){if(!done)sound(x[1])},dur(x[0]))});
  return new Promise(function(r){
    function end(){if(done)return;done=true;document.removeEventListener("keydown",end);e.animate([{opacity:1},{opacity:0}],{duration:220,fill:"forwards"}).onfinish=function(){e.remove()};r()}
    e.addEventListener("click",end);document.addEventListener("keydown",end);setTimeout(end,T);
  });
}
/* cards are dealt one by one from the deck: els in dealing order, from: function(el) -> rectangle */
function deal(els,from){
  if(!on())return;
  els.forEach(function(el,i){
    var a=from(el),b=rectOf(el);if(!a||!b)return;
    el.animate([{transform:"translate("+(a.x+a.w/2-b.x-b.w/2)+"px,"+(a.y+a.h/2-b.y-b.h/2)+"px) scale(.35) rotate(-40deg)",opacity:0},{opacity:1,offset:.25},{transform:"none",opacity:1}],{duration:dur(420),delay:dur(70*i),easing:"cubic-bezier(.2,.8,.3,1)",fill:"backwards"});
    setTimeout(function(){sound("draw")},dur(70*i));
  });
}
/* a character uses an ability: the card lifts and a tag says which one. o: {el(), area(), side, name, kind, text} */
function ability(o){
  if(!on())return;
  /* wait for the Partner's panel over the same Scene to pass */
  setTimeout(function(){
    if(!on()||document.querySelector(".fx-manga,.fx-end"))return;
    var el=o.el(),r=rectOf(el)||o.area();if(!r)return;
    layer().querySelectorAll(".fx-abil."+o.side).forEach(function(x){x.remove()});
    if(el){
      (el.querySelector(".art")||el).animate([{scale:"1",translate:"0 0"},{scale:"1.12",translate:"0 -12px",offset:.2},{scale:"1.1",translate:"0 -10px",offset:.75},{scale:"1",translate:"0 0"}],{duration:dur(1250),easing:"ease-out"});
      ring(r,"abil");
    }
    var W=Math.min(250,innerWidth-16),e=put("fx-abil "+o.side,"width:"+W+"px;left:"+Math.max(8,Math.min(innerWidth-W-8,r.x+r.w/2-W/2))+"px;"+(o.side==="me"?"bottom:"+Math.max(8,innerHeight-r.y+8)+"px":"top:"+(r.y+r.h+8)+"px"));
    e.innerHTML="<small></small><b></b><span></span>";
    e.querySelector("small").textContent="✨ "+o.kind;e.querySelector("b").textContent=o.name;e.querySelector("span").textContent=o.text||"";
    e.animate([{opacity:0,transform:"translateY(10px) scale(.8)"},{opacity:1,transform:"none",offset:.12},{opacity:1,transform:"none",offset:.86},{opacity:0,transform:"translateY(-6px)"}],{duration:dur(1900),fill:"both"}).onfinish=function(){e.remove()};
    sound("ability");
  },layer().querySelector(".fx-call."+o.side)?dur(1150):60);
}
/* a Cut-in is played in a Contact: the card slices across the screen. o: {img, name, gain, side, color} */
function cutin(o){
  if(!on())return Promise.resolve();
  var s=o.side==="me"?1:-1,T=dur(1150),e=put("fx-cutin "+o.side,"--c:"+o.color);
  e.innerHTML='<div class="fx-cutband"><i class="fx-streaks"></i><span class="fx-cutcard">'+(o.img||"")+'</span><span class="fx-cuttext"><small></small><b></b></span><span class="fx-cutgain"></span></div>';
  e.querySelector("small").textContent=o.label||"CUT-IN";e.querySelector("b").textContent=o.name;e.querySelector(".fx-cutgain").textContent=o.gain;
  var im=e.querySelector("img");if(im){im.loading="eager";im.addEventListener("error",function(){im.remove()})}
  e.firstChild.animate([{transform:"rotate("+-6*s+"deg) translateX("+-115*s+"%)",easing:"cubic-bezier(.1,.9,.2,1)"},{transform:"rotate("+-6*s+"deg)",offset:.24},{transform:"rotate("+-6*s+"deg) translateX("+1.5*s+"%)",offset:.76,easing:"cubic-bezier(.7,0,1,.6)"},{transform:"rotate("+-6*s+"deg) translateX("+115*s+"%)"}],{duration:T,fill:"both"});
  e.querySelector(".fx-cutcard").animate([{transform:"rotate(-50deg) scale(.5)"},{transform:"rotate(8deg) scale(1.08)",offset:.35},{transform:"rotate(5deg)"}],{duration:dur(620),easing:"ease-out",fill:"both"});
  e.querySelector(".fx-cutgain").animate([{transform:"scale(4)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:dur(240),delay:dur(300),easing:"ease-in",fill:"both"});
  sound("slash");
  return wait(T).then(function(){e.remove()});
}
/* the Partner walks from their place to the FILE area (Assist) */
function walk(a,b,img){
  if(!on()||!a||!b||!img)return;
  var g=img.cloneNode(true);g.className="fx-walker";g.style.cssText="rotate:"+getComputedStyle(img).rotate+";left:"+a.x+"px;top:"+a.y+"px;width:"+a.w+"px;height:"+a.h+"px";layer().appendChild(g);
  var dx=b.x+b.w/2-a.x-a.w/2,dy=b.y+b.h/2-a.y-a.h/2,k=[],n=8;
  for(var i=0;i<=n;i++)k.push({transform:"translate("+dx*i/n+"px,"+(dy*i/n-(i%2?15:0))+"px) rotate("+(i===n?0:i%2?6:-6)+"deg) scale("+(1-.35*i/n)+")",opacity:i===n?.2:1});
  g.animate(k,{duration:dur(1300),easing:"linear",fill:"both"}).onfinish=function(){g.remove();ring(b,"call")};
  sound("steps");
}
/* a high-level character enters: rainbow light runs over the card */
function holo(get,side){
  if(!on())return;
  /* the Partner's panel is put up just after this, so look for it a moment later */
  setTimeout(function(){setTimeout(function(){
    var r=rectOf(get());if(!r)return;
    var e=put("fx-holo","left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px");
    e.animate([{backgroundPosition:"200% 0,0 0",opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.75},{backgroundPosition:"-100% 0,90px 60px",opacity:0}],{duration:dur(1500),easing:"ease-in-out",fill:"both"}).onfinish=function(){e.remove()};
    for(var i=0;i<(LITE?4:9);i++)(function(i){var s=put("fx-star","left:"+(r.x+Math.random()*r.w)+"px;top:"+(r.y+Math.random()*r.h)+"px");s.textContent="✦";s.animate([{transform:"scale(0) rotate(0)",opacity:0},{transform:"scale(1.3) rotate(60deg)",opacity:1,offset:.4},{transform:"scale(0) rotate(140deg)",opacity:0}],{duration:dur(700),delay:dur(i*110),fill:"both"}).onfinish=function(){s.remove()}})(i);
    sound("shine");
  },layer().querySelector(".fx-call."+side)?dur(1250):dur(380))},30);
}
/* Multiverse: time tears open and a new timeline appears */
function rift(title,sub){
  if(!on())return;
  layer().querySelectorAll(".fx-rift").forEach(function(x){x.remove()});
  var e=put("fx-rift"),T=dur(2300);e.innerHTML='<div class="fx-tear"><i></i></div><b></b><small></small>';
  e.querySelector("b").textContent=title;e.querySelector("small").textContent=sub;
  var shut="polygon(50% 0,50% 14%,50% 30%,50% 46%,50% 62%,50% 80%,50% 100%,50% 100%,50% 80%,50% 62%,50% 46%,50% 30%,50% 14%,50% 0)",
    open="polygon(47% 0,38% 14%,44% 30%,30% 46%,40% 62%,35% 80%,46% 100%,53% 100%,63% 80%,58% 62%,70% 46%,57% 30%,63% 14%,53% 0)";
  e.querySelector(".fx-tear").animate([{clipPath:shut,opacity:1},{clipPath:open,offset:.24,easing:"cubic-bezier(.2,1.6,.4,1)"},{clipPath:open,offset:.72},{clipPath:shut,opacity:1}],{duration:T,easing:"ease-in-out",fill:"both"});
  e.animate([{backgroundColor:"rgba(210,235,255,.9)"},{backgroundColor:"rgba(6,6,26,.62)",offset:.14},{backgroundColor:"rgba(6,6,26,.62)",offset:.76},{backgroundColor:"rgba(6,6,26,0)"}],{duration:T,fill:"both"}).onfinish=function(){e.remove()};
  e.querySelector("b").animate([{transform:"scale(3)",opacity:0},{transform:"scale(1)",opacity:1,offset:.16},{transform:"scale(1.04)",opacity:1,offset:.82},{transform:"scale(1.3)",opacity:0}],{duration:T*.76,delay:T*.17,fill:"both"});
  e.querySelector("small").animate([{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.8},{opacity:0}],{duration:T*.7,delay:T*.23,fill:"both"});
  sound("rift");
}
/* Cluedo: an accusation. The three cards turn over one by one, then the verdict (never which card was wrong).
   o: {face: html, name, says, cards: [{icon: html, name}], ok, verdict}. A click or a key skips it. */
function accuse(o){
  if(!on())return Promise.resolve();
  var e=put("fx-accuse "+(o.ok?"right":"wrong")),T=dur(o.ok?4300:3900),done=false;
  e.innerHTML='<i class="fx-spot"></i><div class="fx-accbox"><div class="fx-accuser">'+o.face+'</div><p><b></b> <span></span></p><div class="fx-acccards">'+o.cards.map(function(c){return c.card?'<div class="whole">'+c.card+'<b hidden></b></div>':'<div><i>'+c.icon+'</i><b></b></div>'}).join("")+'</div></div><div class="fx-verdict"></div>';
  e.querySelector("p b").textContent=o.name;e.querySelector("p span").textContent=o.says;e.querySelector(".fx-verdict").textContent=o.verdict;
  e.animate([{opacity:0},{opacity:1}],{duration:dur(250)});
  e.querySelector(".fx-accuser").animate([{transform:"scale(.3)",opacity:0},{transform:"scale(1.1)",opacity:1,offset:.7},{transform:"none"}],{duration:dur(420),fill:"both"});
  e.querySelectorAll(".fx-acccards>div").forEach(function(c,i){c.querySelector("b").textContent=o.cards[i].name;
    c.animate([{transform:"perspective(600px) rotateY(-180deg) scale(.6)",opacity:0},{transform:"perspective(600px) rotateY(-70deg) scale(1.1)",opacity:1,offset:.5},{transform:"perspective(600px) rotateY(0)",opacity:1}],{duration:dur(480),delay:dur(500+i*480),easing:"ease-out",fill:"both"});
    setTimeout(function(){if(!done)sound("guard")},dur(620+i*480))});
  e.querySelector(".fx-verdict").animate([{transform:"translate(-50%,-50%) rotate(-9deg) scale(6)",opacity:0},{transform:"translate(-50%,-50%) rotate(-9deg) scale(.9)",opacity:1,offset:.75},{transform:"translate(-50%,-50%) rotate(-9deg)",opacity:1}],{duration:dur(320),delay:dur(2500),easing:"ease-in",fill:"both"});
  setTimeout(function(){if(done)return;sound(o.ok?"win":"clash");shake(e.querySelector(".fx-accbox"));e.classList.add("told")},dur(2780));
  return new Promise(function(r){
    function end(){if(done)return;done=true;document.removeEventListener("keydown",end);e.animate([{opacity:1},{opacity:0}],{duration:240,fill:"forwards"}).onfinish=function(){e.remove()};r()}
    e.addEventListener("click",end);document.addEventListener("keydown",end);setTimeout(end,T);
  });
}
/* Deck builder: a card flies into the deck list */
function fly(img,from,to,done){
  if(!on()||!from||!to){if(done)done();return}
  var g=put("fx-fly","left:"+from.x+"px;top:"+from.y+"px;width:"+from.w+"px;height:"+from.h+"px");if(img)g.appendChild(img.cloneNode(true));
  var dx=to.x+to.w/2-from.x-from.w/2,dy=to.y+to.h/2-from.y-from.h/2;
  g.animate([{transform:"none",opacity:1},{transform:"translate("+dx*.4+"px,"+(dy*.4-70)+"px) scale(.8) rotate(12deg)",opacity:1,offset:.45},{transform:"translate("+dx+"px,"+dy+"px) scale(.12) rotate(24deg)",opacity:.5}],{duration:dur(560),easing:"ease-in-out"}).onfinish=function(){g.remove();if(done)done()};
  sound("play");
}
/* Deck builder: 40 cards, a Partner and a Case. pics: <img> html for the fan */
function deckDone(o){
  sound("win");if(!on())return;
  var e=put("fx-deckdone"),T=dur(3300),n=o.pics.length,gone=false;
  e.innerHTML='<div class="fx-fan">'+o.pics.map(function(p){return '<span>'+p+'</span>'}).join("")+'</div><b></b><small></small>';
  e.querySelector("b").textContent=o.title;e.querySelector("small").textContent=o.sub;
  e.animate([{opacity:0},{opacity:1}],{duration:dur(200)});
  e.querySelectorAll(".fx-fan span").forEach(function(s,i){var k=i-(n-1)/2,im=s.querySelector("img");if(im){im.loading="eager";im.addEventListener("error",function(){s.classList.add("back");im.remove()})}else s.classList.add("back");
    s.animate([{transform:"translateY(60vh) rotate(0) scale(.5)",opacity:0},{transform:"rotate(0) scale(1.05)",opacity:1,offset:.45},{transform:"translateX("+k*Math.min(74,innerWidth/(n+3))+"px) translateY("+Math.abs(k)*9+"px) rotate("+k*8+"deg)",opacity:1}],{duration:dur(900),delay:dur(i*50),easing:"cubic-bezier(.2,.9,.3,1)",fill:"both"})});
  e.querySelector("b").animate([{transform:"rotate(-5deg) scale(4)",opacity:0},{transform:"rotate(-5deg) scale(.92)",opacity:1,offset:.75},{transform:"rotate(-5deg)",opacity:1}],{duration:dur(340),delay:dur(950),easing:"ease-in",fill:"both"});
  e.querySelector("small").animate([{opacity:0},{opacity:1}],{duration:dur(300),delay:dur(1300),fill:"both"});
  setTimeout(function(){if(!gone)burst(rectOf(e.querySelector("b")))},dur(1200));
  function close(){if(gone)return;gone=true;e.animate([{opacity:1},{opacity:0}],{duration:240,fill:"forwards"}).onfinish=function(){e.remove()}}
  e.addEventListener("click",close);setTimeout(close,T);
}
/* ---------- the Case card ---------- */
/* evidence arrives: a magnifying glass sweeps over the card */
function caseScan(el){
  var r=on()&&rectOf(el);if(!r)return;
  var e=put("fx-scan","left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px");e.innerHTML="<i></i><span>🔍</span>";
  var T=dur(1150);
  e.querySelector("i").animate([{transform:"translateX(-110%) skewX(-18deg)"},{transform:"translateX(330%) skewX(-18deg)"}],{duration:T*.8,easing:"ease-in-out",fill:"both"});
  e.querySelector("span").animate([{transform:"translate(-20%,10%) scale(.4) rotate(-20deg)",opacity:0},{transform:"translate("+r.w*.12+"px,"+r.h*.1+"px) scale(1)",opacity:1,offset:.25},{transform:"translate("+r.w*.62+"px,"+r.h*.38+"px) scale(1.1) rotate(12deg)",opacity:1,offset:.75},{transform:"translate("+r.w*.7+"px,"+r.h*.2+"px) scale(1.5)",opacity:0}],{duration:T,easing:"ease-in-out",fill:"both"}).onfinish=function(){e.remove()};
}
/* evidence is lost: the card cracks and shakes */
function caseCrack(el){
  var r=on()&&rectOf(el);if(!r)return;
  var e=put("fx-crack","left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px");
  e.innerHTML='<svg viewBox="0 0 88 63" preserveAspectRatio="none"><path pathLength="1" d="M46 0 40 14 49 24 37 35 45 46 38 63M49 24 66 18 74 25 88 20M37 35 20 31 13 39 0 36M45 46 60 52 66 63M40 14 24 8 18 0"/></svg>';
  e.querySelector("path").animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:dur(260),easing:"ease-out",fill:"both"});
  e.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:dur(1150),fill:"both"}).onfinish=function(){e.remove()};
  shake(el);
}
/* a turning point: the card flies out, grows over the whole table, flips in a burst of light and goes home.
   o: {side, ready, img, color, title, sub, spot(), area} */
function caseMoment(o){
  var r=on()&&rectOf(o.spot());if(!r||!o.area)return;
  layer().querySelectorAll(".fx-case."+o.side).forEach(function(x){x.remove()});
  /* sized by the window, not by the Scene; a little towards its owner's side */
  var H=Math.min(innerHeight*.47,o.area.w*.84*63/88),W=H*88/63,T=dur(3000),h=H/.62;
  var a={x:o.area.x,w:o.area.w,h:h,y:innerHeight*(o.side==="me"?.53:.47)-h/2},dim=put("fx-casedim");
  dim.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:T,fill:"both"}).onfinish=function(){dim.remove()};
  var e=put("fx-case "+o.side+(o.ready?" ready":""),"left:"+a.x+"px;top:"+a.y+"px;width:"+a.w+"px;height:"+a.h+"px;--h:"+H+"px;--c:"+o.color);
  e.innerHTML='<i class="fx-caserays"></i><span class="fx-casecard" style="width:'+W+'px;height:'+H+'px">'+(o.img||"")+'</span><b></b><small></small>';
  e.querySelector("b").textContent=o.title;e.querySelector("small").textContent=o.sub;
  var im=e.querySelector("img");if(im){im.loading="eager";im.addEventListener("error",function(){im.remove()})}
  var home="translate("+(r.x+r.w/2-a.x-a.w/2)+"px,"+(r.y+r.h/2-a.y-a.h*.42)+"px) scale("+r.w/W+")",P="perspective(700px) ";
  e.querySelector(".fx-casecard").animate([
    {transform:home+" rotateY(0deg)",easing:"cubic-bezier(.2,.8,.3,1)"},{transform:P+"translate(0,0) scale(1.06) rotateY(0deg)",filter:"brightness(1)",offset:.2,easing:"ease-in"},
    {transform:P+"scale(1.12) rotateY(180deg)",filter:"brightness(2.4)",offset:.32,easing:"ease-out"},{transform:P+"scale(1) rotateY(360deg)",filter:"brightness(1)",offset:.46},
    {transform:P+"scale(1.03) rotateY(360deg)",offset:.82,easing:"cubic-bezier(.6,0,.8,.4)"},{transform:home+" rotateY(360deg)"}],{duration:T,fill:"both"}).onfinish=function(){e.remove();burst(rectOf(o.spot()))};
  e.querySelector(".fx-caserays").animate([{transform:"rotate(0deg) scale(.2)",opacity:0},{opacity:0,transform:"rotate(20deg) scale(.4)",offset:.26},{transform:"rotate(60deg) scale(1)",opacity:1,offset:.42},{transform:"rotate(120deg) scale(1)",opacity:1,offset:.8},{transform:"rotate(140deg) scale(.5)",opacity:0}],{duration:T,fill:"both"});
  e.querySelector("b").animate([{transform:"rotate(-4deg) scale(3)",opacity:0},{transform:"rotate(-4deg) scale(.94)",opacity:1,offset:.14},{transform:"rotate(-4deg)",opacity:1,offset:.2},{transform:"rotate(-4deg)",opacity:1,offset:.85},{transform:"rotate(-4deg) scale(.8)",opacity:0}],{duration:T*.6,delay:T*.3,fill:"both"});
  e.querySelector("small").animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],{duration:T*.5,delay:T*.38,fill:"both"});
  sound(o.ready?"ready":"flip");
}
/* a case is solved: a giant slanted manga panel with the Partner's eyes slashes across the screen, then their line.
   o: {face, color, color2, name, quote, jp, title}. A click or a key skips it. Resolves when it is over. */
function manga(o){
  if(!on())return Promise.resolve();
  layer().querySelectorAll(".fx-call,.fx-banner,.fx-case,.fx-casedim").forEach(function(x){x.remove()});
  var e=put("fx-manga","--c:"+o.color+";--c2:"+(o.color2||o.color));
  e.innerHTML='<i class="fx-rays"></i><div class="fx-slash"><i class="fx-streaks"></i><span class="fx-face">'+(o.face.img||"")+'</span></div><i class="fx-white"></i>'+
    (o.jp?'<span class="fx-jp" lang="ja"></span>':'')+'<div class="fx-quote"><small></small><b></b></div><div class="fx-solved"></div>';
  e.querySelector("small").textContent=o.name;e.querySelector(".fx-quote b").textContent=o.quote;e.querySelector(".fx-solved").textContent=o.title;
  if(o.title.length>13)e.querySelector(".fx-solved").classList.add("long");
  if(o.jp)e.querySelector(".fx-jp").textContent=o.jp;
  paint(e.querySelector(".fx-face"),o.face);
  var q=function(c){return e.querySelector(c)},T=dur(4300);
  e.animate([{opacity:0},{opacity:1}],{duration:dur(160)});
  q(".fx-slash").animate([{transform:"rotate(9deg) translateX(-130%) scaleY(.25)",easing:"cubic-bezier(.1,.9,.2,1)"},{transform:"rotate(9deg) scaleY(.25)",offset:.55,easing:"cubic-bezier(.2,1.5,.4,1)"},{transform:"rotate(9deg)"}],{duration:dur(560),fill:"both"});
  q(".fx-face").animate([{transform:"translateX(-7%) scale(1.12)"},{transform:"translateX(2%) scale(1)"}],{duration:T,easing:"cubic-bezier(.1,.7,.3,1)",fill:"both"});
  q(".fx-white").animate([{opacity:0},{opacity:0,offset:.45},{opacity:.95,offset:.55},{opacity:0}],{duration:dur(620),fill:"both"});
  if(o.jp)q(".fx-jp").animate([{transform:"translateY(-30px)",opacity:0},{transform:"none",opacity:1}],{duration:dur(420),delay:dur(800),easing:"ease-out",fill:"both"});
  q(".fx-quote").animate([{transform:"rotate(-3deg) scale(0)"},{transform:"rotate(-3deg) scale(1.12)",offset:.7},{transform:"rotate(-3deg)"}],{duration:dur(380),delay:dur(950),easing:"ease-out",fill:"both"});
  q(".fx-solved").animate([{transform:"rotate(-6deg) scale(4)",opacity:0},{transform:"rotate(-6deg) scale(.92)",opacity:1,offset:.75},{transform:"rotate(-6deg)",opacity:1}],{duration:dur(340),delay:dur(1900),easing:"ease-in",fill:"both"});
  sound("slash");setTimeout(function(){if(e.isConnected&&!done){sound("clash");shake(q(".fx-slash").firstChild)}},dur(2150));
  var done=false;
  return new Promise(function(r){
    function end(){if(done)return;done=true;document.removeEventListener("keydown",end);e.animate([{opacity:1},{opacity:0}],{duration:240,fill:"forwards"}).onfinish=function(){e.remove()};r()}
    e.addEventListener("click",end);document.addEventListener("keydown",end);setTimeout(end,T);
  });
}
function toast(html){
  var e=document.createElement("div");e.className="fx-toast";e.innerHTML=html;layer().appendChild(e);
  sound("badge");
  if(e.animate)e.animate([{transform:"translate(-50%,20px)",opacity:0},{transform:"translate(-50%,0)",opacity:1,offset:0.1},{transform:"translate(-50%,0)",opacity:1,offset:0.85},{transform:"translate(-50%,10px)",opacity:0}],{duration:4200}).onfinish=function(){e.remove()};
  else setTimeout(function(){e.remove()},4200);
}

/* ---------- sounds, made on the fly (no sound files) ---------- */
var AC=null,OUT=null; /* OUT: every effect goes through it; it holds the effects volume */
/* an even step on the slider sounds like an even step in loudness */
function gain(k){return Math.pow(S[k]/70,1.5)}
function ctx(){if(!AC){var C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();OUT=AC.createGain();OUT.gain.value=gain("volSound");OUT.connect(AC.destination)}if(AC.state!=="running"&&!document.hidden)try{AC.resume().catch(function(){})}catch(e){}return AC}
function tone(f,t,len,type,vol,slide){
  var a=ctx();if(!a)return;var o=a.createOscillator(),g=a.createGain(),s=a.currentTime+t;
  o.type=type||"sine";o.frequency.setValueAtTime(f,s);if(slide)o.frequency.exponentialRampToValueAtTime(slide,s+len);
  g.gain.setValueAtTime(0.0001,s);g.gain.exponentialRampToValueAtTime(vol||0.12,s+0.012);g.gain.exponentialRampToValueAtTime(0.0001,s+len);
  o.connect(g);g.connect(OUT);o.start(s);o.stop(s+len+0.02);
}
function noise(t,len,vol,hp){
  var a=ctx();if(!a)return;var n=Math.floor(a.sampleRate*len),b=a.createBuffer(1,n,a.sampleRate),d=b.getChannelData(0);
  for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  var s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type="highpass";f.frequency.value=hp||1800;g.gain.value=vol||0.08;
  s.connect(f);f.connect(g);g.connect(OUT);s.start(a.currentTime+t);
}
var SOUNDS={
  draw:function(){noise(0,0.12,0.05,2600)},
  play:function(){tone(520,0,0.09,"triangle",0.1);tone(780,0.05,0.12,"triangle",0.08)},
  evidence:function(){tone(880,0,0.12,"sine",0.08);tone(1320,0.07,0.16,"sine",0.06)},
  clash:function(){tone(160,0,0.25,"sawtooth",0.12,60);noise(0,0.18,0.12,900)},
  guard:function(){tone(1200,0,0.3,"triangle",0.07,900)},
  remove:function(){tone(300,0,0.22,"square",0.05,120)},
  win:function(){[523,659,784,1047].forEach(function(f,i){tone(f,i*0.11,0.3,"triangle",0.11)})},
  lose:function(){[392,330,262].forEach(function(f,i){tone(f,i*0.16,0.35,"sine",0.09)})},
  badge:function(){tone(988,0,0.12,"sine",0.08);tone(1480,0.09,0.25,"sine",0.07)},
  won:function(){tone(660,0.1,0.12,"triangle",0.09);tone(990,0.2,0.24,"triangle",0.09)},
  lost:function(){tone(330,0.1,0.18,"triangle",0.08,250);tone(220,0.27,0.32,"triangle",0.08,130)},
  robbed:function(){noise(0,0.14,0.06,1100);tone(290,0.02,0.2,"sawtooth",0.045,110)},
  letgo:function(){tone(520,0,0.16,"sine",0.05,390)},
  flip:function(){noise(0.3,0.25,0.05,1600);[523,659,784].forEach(function(f,i){tone(f,0.75+i*0.07,0.3,"triangle",0.07)})},
  ready:function(){noise(0.3,0.25,0.05,1600);[587,740,880,1175].forEach(function(f,i){tone(f,0.75+i*0.08,0.4,"triangle",0.08)})},
  rift:function(){noise(0,0.9,0.09,700);tone(90,0,1,"sawtooth",0.07,520);tone(1400,0.35,0.7,"sine",0.05,300)},
  coin:function(){tone(1900,0,0.5,"sine",0.05,2400);tone(2500,0.9,0.25,"sine",0.06)},
  ability:function(){tone(740,0,0.12,"sine",0.06);tone(1110,0.07,0.2,"sine",0.05)},
  spark:function(){tone(2093,0,0.1,"triangle",0.05,3136);tone(3136,0.05,0.28,"sine",0.04)},
  insight:function(){noise(0,0.1,0.07,3200);tone(1568,0,0.1,"triangle",0.07,3520);tone(3520,0.08,0.6,"sine",0.045);tone(110,0.05,0.9,"sine",0.12,82);[440,659,988].forEach(function(f,i){tone(f,0.3+i*0.06,0.6,"triangle",0.05)})},
  steps:function(){[0,1,2,3].forEach(function(i){tone(170,i*0.3,0.07,"triangle",0.09,90)})},
  shine:function(){[1320,1660,1980,2640].forEach(function(f,i){tone(f,i*0.07,0.25,"sine",0.035)})},
  swoosh:function(){noise(0,0.22,0.05,1400);tone(440,0.03,0.16,"triangle",0.05,900)},
  slash:function(){noise(0,0.4,0.12,2200);tone(1400,0,0.35,"sawtooth",0.05,180);tone(110,0.3,0.5,"sine",0.14,55)},
  turn:function(){tone(660,0,0.08,"sine",0.05)}
};
function sound(name){if(!S.sound||!S.volSound||!SOUNDS[name])return;try{SOUNDS[name]()}catch(e){}}

/* ---------- volume sliders for the settings of every game: they work while you drag, without redrawing the table ---------- */
var HOLD=false,LATE=null;
function slider(k,label,off){return '<label class="vol'+(off?" off":"")+'"><input type="range" min="0" max="100" step="5" value="'+S[k]+'" data-vol="'+k+'" aria-label="'+label+'"'+(off?" disabled":"")+'><output>'+S[k]+'%</output></label>'}
function release(){if(!HOLD)return;HOLD=false;var f=LATE;LATE=null;if(f)setTimeout(f,0)}
document.addEventListener("pointerdown",function(e){if(e.target.dataset&&e.target.dataset.vol)HOLD=true},true);
["pointerup","pointercancel"].forEach(function(k){document.addEventListener(k,release,true)});window.addEventListener("blur",release);
document.addEventListener("input",function(e){
  var t=e.target,k=t.dataset&&t.dataset.vol;if(!k||!(k in S))return;
  S[k]=+t.value;if(t.nextElementSibling)t.nextElementSibling.textContent=S[k]+"%";
  if(k==="volSound"&&OUT)OUT.gain.setTargetAtTime(gain(k),AC.currentTime,0.02);
  if(k==="volMusic"&&window.ConanMusic)ConanMusic.volume();
});
/* let go: remember it, and play an effect so you hear how loud it is now */
document.addEventListener("change",function(e){var k=e.target.dataset&&e.target.dataset.vol;if(!k)return;save();if(k==="volSound")sound("play")});

/* ---------- foil shine: rare cards tilt toward the pointer and catch a light sweep ---------- */
function shine(container,selector){
  if(!container)return;
  container.addEventListener("pointermove",function(e){
    if(!S.anim)return;
    var el=e.target.closest&&e.target.closest(selector);if(!el)return;
    var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty("--mx",(x*100).toFixed(1)+"%");el.style.setProperty("--my",(y*100).toFixed(1)+"%");
    el.style.transform="perspective(600px) rotateY("+((x-0.5)*14).toFixed(1)+"deg) rotateX("+((0.5-y)*14).toFixed(1)+"deg) scale(1.04)";
    el.classList.add("shining");
  });
  container.addEventListener("pointerout",function(e){
    var el=e.target.closest&&e.target.closest(selector);if(!el||(e.relatedTarget&&el.contains(e.relatedTarget)))return;
    el.style.transform="";el.classList.remove("shining");
  });
}

window.ConanFX={slider:slider,gain:gain,
  /* true while a slider is held: a page that redraws itself waits, and draws once when it is let go */
  holding:function(draw){if(HOLD)LATE=draw;return HOLD},settings:S,lite:LITE,audio:ctx,save:save,on:on,dur:dur,wait:wait,rectOf:rectOf,snap:snap,flip:flip,floatText:floatText,ring:ring,burst:burst,shake:shake,land:land,turn:turn,strike:strike,orbs:orbs,arrow:arrow,banner:banner,clash:clash,celebrate:celebrate,partnerCall:partnerCall,partnerRemoved:partnerRemoved,caseScan:caseScan,caseCrack:caseCrack,caseMoment:caseMoment,versus:versus,deal:deal,ability:ability,cutin:cutin,walk:walk,holo:holo,rift:rift,accuse:accuse,fly:fly,deckDone:deckDone,manga:manga,toast:toast,sound:sound,shine:shine};
})();
