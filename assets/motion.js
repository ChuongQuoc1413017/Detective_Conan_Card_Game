/* Site-wide animations: things come in as you scroll, answers sparkle or shake, and more. Styles are in motion.css.
   Optional: every page works the same without this file.
   The on/off choice is shared with the practice game (assets/fx.js) and saved in the browser.
   People whose system asks for reduced motion get none of this. */
(function(){
"use strict";
var KEY="conanFx",root=document.documentElement,reduce=true;
try{reduce=matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){}
if(reduce||typeof root.animate!=="function"||!window.IntersectionObserver||!window.MutationObserver)return;

function $$(s,r){return [].slice.call((r||document).querySelectorAll(s))}
function saved(){var s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}return s&&typeof s==="object"?s:{}}
function on(){return root.classList.contains("mo")}
var file=(location.pathname.split("/").pop()||"index.html").toLowerCase();
var GAME={"practice.html":1,"multiverse.html":1,"cluedo.html":1,"royale.html":1,"beika.html":1,"casebook.html":1,"cyber.html":1}[file];
var EASE="cubic-bezier(.2,.8,.25,1)";
if(saved().anim!==false)root.classList.add("mo");

/* ---------- on/off button ---------- */
var btn=document.createElement("button");btn.type="button";btn.className="motionbtn";btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h11M3 12h7M3 16h11"/><circle cx="17.500" cy="12" r="3.500"/></svg>';
function label(){
  var t=root.lang==="vi"?"Hiệu ứng chuyển động":"Animations";
  btn.setAttribute("aria-label",t);btn.title=t;btn.setAttribute("aria-pressed",String(on()));
}
function setOn(v){
  root.classList.toggle("mo",v);label();
  if(!v){document.getAnimations().forEach(function(x){try{x.finish()}catch(e){x.cancel()}});$$(".mo-wait").forEach(show);$$(".mo-bit").forEach(function(b){b.remove()});$$(".cotd-img").forEach(function(t){t.style.transform=""})}
}
btn.addEventListener("click",function(){
  var v=!on(),FX=window.ConanFX;
  if(FX){FX.settings.anim=v;FX.save()}
  else{var s=saved();s.anim=v;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
  setOn(v);
});
var langsw=document.querySelector("nav.top [data-langsw]");
if(langsw)langsw.parentNode.insertBefore(btn,langsw.nextSibling);
document.addEventListener("conan-lang",label);label();
/* the practice page has its own animations switch: follow it */
document.addEventListener("click",function(){setTimeout(function(){var FX=window.ConanFX;if(FX&&FX.settings.anim!==on())setOn(FX.settings.anim)},0)});
window.addEventListener("pageswap",function(e){if(!on()&&e.viewTransition)e.viewTransition.skipTransition()});

/* ---------- slide in on scroll ----------
   Uses translate/rotate/scale (not transform), so it never fights with an element's own transform. */
var LOOK={
  up:[{opacity:0,translate:"0 12px"},{opacity:1,translate:"0 0"}],
  left:[{opacity:0,translate:"-8px 0"},{opacity:1,translate:"0 0"}],
  pop:[{opacity:0,scale:.96},{opacity:1,scale:1}],
  deal:[{opacity:0,translate:"0 -18px",rotate:"-3deg"},{opacity:1,translate:"0 0",rotate:"0deg"}]
};
function show(el){el.classList.remove("mo-wait")}
function play(el,n){
  var k=el.__mo||"up";
  el.animate(LOOK[k],{duration:300,delay:Math.min(n,6)*35,easing:EASE,fill:"backwards"});
}
var io=new IntersectionObserver(function(list){
  var n=0;
  list.forEach(function(x){
    /* also show what a jump (End key, a link) has already passed */
    if(!x.isIntersecting&&x.boundingClientRect.top>0)return;
    io.unobserve(x.target);show(x.target);
    if(on()&&x.isIntersecting)play(x.target,n++);
  });
},{rootMargin:"0px 0px -6% 0px"});
/* what is on the first screen is simply there, so a page can be read at once; the rest comes in as you reach it */
function reveal(sel,look){
  $$(sel).forEach(function(el){
    if(el.__mo||el.closest("#pgame,#school,#mvPlay,#clStage,#brStage,#vrStage,dialog")||(el.parentElement&&el.parentElement.closest(".mo-wait")))return;
    el.__mo=look;
    var r=el.getBoundingClientRect();
    if(!r.height||r.top>=innerHeight*.94){el.classList.add("mo-wait");io.observe(el)}
  });
}
if(on()){
  reveal(".tile,.goal>div","up");
  if(!GAME)reveal("main h2,main .panel,main .note,main details.more","up");
}

/* ---------- sparks and confetti ---------- */
var alive=0;
function bit(x,y,dx,dy,o){
  if(alive>140)return;alive++;
  var e=document.createElement("i");e.className="mo-bit";e.setAttribute("aria-hidden","true");
  if(o.text){e.textContent=o.text;e.style.fontSize=o.size+"px"}
  else e.style.cssText="width:"+o.size+"px;height:"+(o.size*(o.tall||1))+"px;border-radius:"+(o.round?"50%":"2px")+";background:"+o.color;
  document.body.appendChild(e);
  var r=Math.random()*720-360,p="translate("+x+"px,"+y+"px)";
  e.animate([{transform:p+" scale(.4)",opacity:1},
    {transform:"translate("+(x+dx)+"px,"+(y+dy)+"px) rotate("+r/2+"deg) scale(1)",opacity:1,offset:o.peak||.4,easing:"ease-in"},
    {transform:"translate("+(x+dx*1.4)+"px,"+(y+dy+o.fall)+"px) rotate("+r+"deg) scale(.7)",opacity:0}],
    {duration:o.ms,easing:"ease-out"}).onfinish=function(){e.remove();alive--};
}
var COLORS=["#c4392f","#f2c200","#1f5fbf","#1f8a3b","#fff6df"];
function burst(el,n){
  if(!on()||!el)return;
  var r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  for(var i=0;i<n;i++){
    var a=Math.PI*2*i/n+Math.random()*.5,d=36+Math.random()*46;
    bit(x+Math.cos(a)*Math.min(r.width/2,120),y,Math.cos(a)*d,Math.sin(a)*d-14,{size:5+Math.random()*6,round:i%2,color:COLORS[i%5],fall:40,ms:650+Math.random()*250});
  }
}
function confetti(){
  if(!on())return;
  for(var i=0;i<70;i++){
    var left=i%2,w=innerWidth;
    bit(left?-10:w+10,innerHeight*.75,(left?1:-1)*(40+Math.random()*w*.5),-(120+Math.random()*innerHeight*.6),{size:8,tall:1.5,color:COLORS[i%5],fall:innerHeight*.8,peak:.35,ms:1900+Math.random()*1200});
  }
}
document.addEventListener("mo-confetti",confetti);
function shake(el){if(on()&&el)el.animate([{translate:"0"},{translate:"-8px"},{translate:"7px"},{translate:"-5px"},{translate:"3px"},{translate:"0"}],{duration:380})}

/* ---------- parts of a page that are redrawn when you use them ---------- */
function enter(list,look,step,ms){if(on())list.forEach(function(el,i){el.animate(LOOK[look],{duration:ms||340,delay:Math.min(i,10)*(step||0),easing:EASE,fill:"backwards"})})}
function watch(sel,fn){var el=document.querySelector(sel);if(el)new MutationObserver(function(){if(on())fn(el)}).observe(el,{childList:true})}
watch("#areaInfo",function(el){enter([el],"pop",0,260)});
watch("#phaseList",function(el){var c=el.querySelector('[aria-current="step"]');if(c)enter([c],"left",0,300)});
watch("#actPanel",function(el){enter($$(":scope>*",el),"up",50)});
/* the checkers redraw on every key press: only react when the verdict changes */
["#winOut","#contactOut","#lvlOut"].forEach(function(s){
  var was=null;
  watch(s,function(el){
    var now=(el.classList.contains("good")?"g":el.classList.contains("bad")?"b":"")+$$(".out",el).map(function(o){return o.classList.contains("good")?"g":"b"}).join("");
    if(was!==null&&now!==was){enter([el],"pop",0,260);if(now.charAt(0)==="g"&&was.charAt(0)!=="g")burst(el,12)}
    was=now;
  });
});
var question="";
watch("#quizBox",function(el){
  var end=el.querySelector("#qRestart"),q=(el.querySelector(".mono")||{}).textContent||"";
  if(end){
    var m=/(\d+)\s*\/\s*(\d+)/.exec((el.querySelector("h3")||{}).textContent||"");
    enter($$(":scope>*",el),"pop",90);
    if(m&&question!=="end"&&+m[1]>=+m[2]*.6)confetti();
    question="end";
  }else if(q!==question){question=q;enter($$("h3,.q-opt",el),"left",55)}
});
document.addEventListener("click",function(e){
  var o=e.target.closest&&e.target.closest(".q-opt");if(!o||o.__done||!on())return;
  if(o.classList.contains("right")){o.__done=1;burst(o,18)}
  else if(o.classList.contains("wrong")){o.__done=1;shake(o);var ok=document.querySelector(".q-opt.right");if(ok)enter([ok],"pop",0,360)}
});
/* demo match: the narrator changes, new cards are dealt in, and a count that changed jumps */
var counts=null;
watch("#dSay",function(el){enter($$("h2,p",el),"left",60,300)});
watch("#dTable",function(el){
  var now=$$(".dn",el).map(function(s){return s.textContent});
  if(counts)$$(".dn",el).forEach(function(s,i){if(counts[i]!==now[i])s.animate([{scale:1},{scale:1.55,color:"#c4392f"},{scale:1}],{duration:520,easing:"ease-out"})});
  counts=now;
  enter($$(".dc.new",el),"deal",80,520);
});
watch("#school",function(el){enter($$(".sc-track,.sc-card",el).slice(0,12),"up",15,240)});
/* card of the day: turns over once it has loaded and you can see it */
watch("#cotd",function(el){
  var img=el.querySelector(".cotd-img");if(!img)return;
  if(el.__seen){return}el.__seen=1;
  img.style.opacity="0";
  var o=new IntersectionObserver(function(l){
    if(!l[0].isIntersecting)return;o.disconnect();
    var box=el.querySelector(".cotd-img");if(!box)return;box.style.opacity="";
    if(!on())return;
    box.animate([{transform:"perspective(900px) rotateY(-180deg) scale(.8)",filter:"brightness(.25)"},{transform:"perspective(900px) rotateY(-90deg) scale(1.05)",filter:"brightness(.35)",offset:.5},{transform:"perspective(900px) rotateY(0) scale(1)",filter:"none"}],{duration:900,easing:"ease-in-out"});
    enter($$(".cotd-stat",el),"pop",60);
  },{threshold:.35});
  o.observe(img.parentNode);
});

/* ---------- pointer ---------- */
function tilt(sel,max,lift){
  document.addEventListener("pointermove",function(e){
    if(e.pointerType==="touch"||!on())return;
    var el=e.target.closest&&e.target.closest(sel);if(!el)return;
    var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
    el.style.setProperty("--mx",(x*100).toFixed(1)+"%");el.style.setProperty("--my",(y*100).toFixed(1)+"%");
    el.style.transform="perspective(800px) translateY("+lift+"px) rotateY("+((x-.5)*max).toFixed(1)+"deg) rotateX("+((.5-y)*max).toFixed(1)+"deg)";
  },{passive:true});
  document.addEventListener("pointerout",function(e){
    var el=e.target.closest&&e.target.closest(sel);if(el&&!(e.relatedTarget&&el.contains(e.relatedTarget)))el.style.transform="";
  });
}
tilt(".cotd-img",14,-3);
/* home: the fanned cards lean a little toward the pointer */
var fan=document.querySelector(".herofan"),band=document.querySelector(".lead");
if(fan&&band)band.addEventListener("pointermove",function(e){
  if(e.pointerType==="touch"||!on())return;
  var r=band.getBoundingClientRect();
  fan.style.setProperty("--px",((e.clientX-r.left)/r.width-.5).toFixed(3));fan.style.setProperty("--py",((e.clientY-r.top)/r.height-.5).toFixed(3));
},{passive:true});
})();
