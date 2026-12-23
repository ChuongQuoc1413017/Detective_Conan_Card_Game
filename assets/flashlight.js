/* Home page: a dark study with five hidden clues. The pointer (or a finger, or the keyboard focus) is a flashlight.
   Everything is drawn here with plain shapes and emoji; styles are at the end of pro.css. */
(function(){
"use strict";
var box=document.getElementById("darkroom");if(!box)return;
function T(en,vi){return document.documentElement.lang==="vi"?vi:en}
/* x, y: where the clue lies, in % of the scene; p: the same on narrow screens, where only the middle of the picture shows */
var CLUES=[
  {e:"👣",x:27,y:88,p:[17,89],n:["Muddy footprints","Dấu chân bùn"],d:["They lead to the window. Someone left in a hurry.","Chúng dẫn ra cửa sổ. Có người rời đi rất vội."]},
  {e:"👓",x:63,y:91,p:[70,92],n:["A pair of glasses","Một cặp kính"],d:["Big round lenses. Who could they belong to?","Mắt kính tròn to. Của ai được nhỉ?"]},
  {e:"🎀",x:10.500,y:40,p:[13,34],n:["A red bow tie","Chiếc nơ đỏ"],d:["There is a tiny dial on the back.","Mặt sau có một nút vặn nhỏ xíu."]},
  {e:"🃏",x:45,y:57,p:[39,57],n:["A calling card","Tấm thiệp báo trước"],d:["“Tonight, under the full moon…”","“Đêm nay, dưới ánh trăng tròn…”"]},
  {e:"🔑",x:89,y:33,p:[88,29],n:["A hidden key","Chiếc chìa khóa giấu kín"],d:["Taped out of sight. Clever!","Dán ở chỗ khuất. Thông minh thật!"]}
];
var found=[],last=-1,seen=false,mine=false,lx=50,ly=45,tx=50,ty=45,raf=0;
var ROOM='<svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+
  '<defs><linearGradient id="drw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5d3a4c"/><stop offset="1" stop-color="#7a4a45"/></linearGradient><linearGradient id="drf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7b4a2b"/><stop offset="1" stop-color="#4b2a18"/></linearGradient><pattern id="drp" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M30 6l6 12-6 12-6-12zM0 36l6 12-6 12M60 36l-6 12 6 12" fill="#fff" opacity=".06"/></pattern></defs>'+
  '<rect width="1200" height="330" fill="url(#drw)"/><rect width="1200" height="330" fill="url(#drp)"/><rect y="318" width="1200" height="14" fill="#3b2016"/><rect y="332" width="1200" height="88" fill="url(#drf)"/><path d="M0 356h1200M0 384h1200M180 332l-60 88M430 332l-30 88M690 332l10 88M960 332l50 88" stroke="#2f190e" stroke-width="2" opacity=".6"/>'+
  /* the window, the moon and a visitor in the sky */
  '<rect x="430" y="40" width="250" height="196" rx="6" fill="#e6d2ae"/><rect x="442" y="52" width="226" height="172" fill="#152b55"/><circle cx="590" cy="112" r="42" fill="#fff4c9"/><path d="M566 118l26-12 28 10-12 4-7 22-9-14-10 14-5-20zM586 92h13v13h-13zM580 104h25v3h-25z" fill="#f7fbff" stroke="#8b9bc0" stroke-width="1"/><path d="M442 196l40-24 34 20 40-30 48 32 64-22v52H442z" fill="#0c1a36"/><path d="M555 52v172M442 138h226" stroke="#e6d2ae" stroke-width="7"/><rect x="418" y="234" width="274" height="14" rx="4" fill="#f1e0bf"/><path d="M400 30c26 60 22 150 6 216h34V30zM712 30c-26 60-22 150-6 216h-34V30z" fill="#a32f2a"/>'+
  /* bookcase */
  '<rect x="40" y="66" width="250" height="266" rx="6" fill="#4a2915"/><path d="M54 80h222v66H54zM54 160h222v72H54zM54 246h222v74H54z" fill="#27130a"/>'+
  [[60,"#b5423a",60],[82,"#3f6fb0",54],[158,"#d2a03a",58],[180,"#4e8a57",50],[202,"#8d5bb0",60],[226,"#c9763a",55],[250,"#3f6fb0",61]].map(function(b){return '<rect x="'+b[0]+'" y="'+(146-b[2])+'" width="19" height="'+b[2]+'" fill="'+b[1]+'"/>'}).join("")+
  [[60,"#4e8a57",62],[84,"#c9763a",56],[108,"#b5423a",64],[132,"#3f6fb0",60],[156,"#d2a03a",52],[232,"#8d5bb0",64],[254,"#b5423a",58]].map(function(b){return '<rect x="'+b[0]+'" y="'+(232-b[2])+'" width="21" height="'+b[2]+'" fill="'+b[1]+'"/>'}).join("")+
  [[62,"#8d5bb0",60],[86,"#d2a03a",66],[180,"#4e8a57",62],[204,"#3f6fb0",66],[228,"#b5423a",58]].map(function(b){return '<rect x="'+b[0]+'" y="'+(320-b[2])+'" width="21" height="'+b[2]+'" fill="'+b[1]+'"/>'}).join("")+
  /* desk, lamp, chair, clock, picture */
  '<rect x="740" y="224" width="280" height="16" rx="4" fill="#8a5328"/><path d="M756 240h64v102h-64zM940 240h64v102h-64z" fill="#6b3d1b"/><path d="M764 256h48v30h-48zM764 296h48v36h-48zM948 256h48v30h-48zM948 296h48v36h-48z" fill="none" stroke="#3f220e" stroke-width="3"/><path d="M960 224v-6h40v6zM978 218v-44M950 180l16-34h26l16 34z" fill="#2f7a5b" stroke="#c9a04a" stroke-width="4"/><path d="M790 224l6-12h70l4 12zM800 206h58v6h-58z" fill="#efe5d2"/><path d="M886 222c0-14 20-14 20 0z" fill="#c9a04a"/>'+
  '<circle cx="1068" cy="128" r="46" fill="#c9a04a"/><circle cx="1068" cy="128" r="37" fill="#fbf4e1"/><path d="M1068 128V102M1068 128l18 10" stroke="#2a1a10" stroke-width="5" stroke-linecap="round"/><rect x="760" y="70" width="150" height="100" fill="#c9a04a"/><rect x="770" y="80" width="130" height="80" fill="#7fa3b8"/><path d="M770 160l40-44 28 26 24-34 38 52z" fill="#3d5f57"/>'+
  '<ellipse cx="520" cy="378" rx="210" ry="24" fill="#8b2f33"/><ellipse cx="520" cy="378" rx="176" ry="17" fill="none" stroke="#e0b75a" stroke-width="3"/></svg>';
var narrow=window.matchMedia("(max-width:720px)");
function at(c){return narrow.matches?c.p:[c.x,c.y]}
if(narrow.addEventListener)narrow.addEventListener("change",function(){draw()});
function moving(){return document.documentElement.classList.contains("mo")}
function draw(){
  var all=found.length===CLUES.length;
  box.className="darkroom"+(all?" solved":"");
  box.innerHTML='<div class="dr-head"><h2>'+T("Lights out! Find 5 clues","Mất điện! Tìm 5 manh mối")+'</h2><p>'+T("Sweep the flashlight over the room and click what looks suspicious.","Rọi đèn pin quanh phòng và bấm vào thứ đáng ngờ.")+'</p></div>'+
    '<div class="dr-scene">'+ROOM+CLUES.map(function(c,i){var f=found.indexOf(i)>-1;return '<button type="button" class="dr-clue'+(f?" found":"")+'" data-i="'+i+'" style="left:'+at(c)[0]+'%;top:'+at(c)[1]+'%"'+(f?' disabled':'')+' aria-label="'+(f?c.n[T(0,1)]:T("Something is hidden here","Có gì đó giấu ở đây"))+'">'+c.e+'</button>'}).join("")+'<div class="dr-dark" aria-hidden="true"></div></div>'+
    '<div class="dr-foot"><div class="dr-tray" aria-hidden="true">'+CLUES.map(function(c,i){return '<span class="'+(found.indexOf(i)>-1?"on":"")+(i===last?" new":"")+'">'+(found.indexOf(i)>-1?c.e:"?")+'</span>'}).join("")+'</div><p class="dr-note" role="status">'+note(all)+'</p>'+
    (all?'<span class="dr-go"><a class="btn" href="detective.html">'+T("Train as a detective","Luyện làm thám tử")+'</a><button type="button" class="btn ghost" data-again>'+T("Hide them again","Giấu lại")+'</button></span>':'')+'</div>';
  aim(lx,ly);
}
function note(all){
  if(all)return "<b>"+T("There is only one truth!","Sự thật luôn chỉ có một!")+"</b> "+T("You found every clue.","Bạn đã tìm ra mọi manh mối.");
  if(last<0)return T("0 of 5 found","Đã tìm 0 trên 5");
  var c=CLUES[last],v=T(0,1);return "<b>"+c.e+" "+c.n[v]+".</b> "+c.d[v]+" ("+found.length+" / 5)";
}
function aim(x,y){lx=x;ly=y;var s=box.querySelector(".dr-scene");if(s){s.style.setProperty("--x",x.toFixed(2)+"%");s.style.setProperty("--y",y.toFixed(2)+"%")}}
/* until someone takes the flashlight it wanders by itself, while the scene is on screen */
function loop(t){
  raf=0;if(!seen||found.length===CLUES.length)return;
  if(!mine){tx=50+38*Math.sin(t/2600);ty=52+30*Math.sin(t/1700+1)}
  aim(lx+(tx-lx)*.16,ly+(ty-ly)*.16);
  if(moving())raf=requestAnimationFrame(loop);
}
function go(){if(!raf&&seen&&moving())raf=requestAnimationFrame(loop)}
function point(e){var s=box.querySelector(".dr-scene"),r=s.getBoundingClientRect();tx=(e.clientX-r.left)/r.width*100;ty=(e.clientY-r.top)/r.height*100;mine=true;if(!moving())aim(tx,ty);go()}
box.addEventListener("pointermove",function(e){if(e.target.closest(".dr-scene"))point(e)},{passive:true});
box.addEventListener("pointerdown",function(e){if(e.target.closest(".dr-scene"))point(e)},{passive:true});
box.addEventListener("pointerleave",function(){mine=false});
box.addEventListener("focusin",function(e){var b=e.target.closest(".dr-clue");if(!b)return;var c=at(CLUES[+b.dataset.i]);mine=true;tx=c[0];ty=c[1];if(!moving())aim(tx,ty);go()});
box.addEventListener("click",function(e){
  if(e.target.closest("[data-again]")){found=[];last=-1;mine=false;draw();go();return}
  var b=e.target.closest(".dr-clue");if(!b||b.disabled)return;
  var keys=e.detail===0;last=+b.dataset.i;found.push(last);draw();
  if(moving()){
    var n=box.querySelector('.dr-clue[data-i="'+last+'"]');
    n.animate([{scale:"1"},{scale:"2",rotate:"-12deg",offset:.35},{scale:"1"}],{duration:620,easing:"ease-out"});
    if(found.length===CLUES.length)box.dispatchEvent(new CustomEvent("mo-confetti",{bubbles:true}));
  }
  if(keys){var nx=box.querySelector(".dr-clue:not(:disabled),.dr-go a");if(nx)nx.focus()}
});
document.addEventListener("conan-lang",function(){setTimeout(draw,0)});
if(window.IntersectionObserver)new IntersectionObserver(function(en){seen=en[0].isIntersecting;go()}).observe(box);
draw();setTimeout(draw,0);
})();
