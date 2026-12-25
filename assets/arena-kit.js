/* Shared parts of the full-screen tables in Multiverse and Cluedo (the Play page has its own in practice.js).
   Looks come from arena.css, movement from fx.js. A page calls ArenaKit.enter(root) and draws its table as HTML; cards carry
   data-u (which card), data-z (where it lies) and data-s (awake or asleep), counters carry data-n, and ArenaKit.redraw()
   compares the table before and after a redraw to animate whatever changed. */
(function(){
"use strict";
var FX=window.ConanFX,html=document.documentElement,cur=null;
function L(en,vi){return html.lang==="vi"?vi:en}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* each starter deck's partner card */
var PARTNER={conan:"CT-D01/D01001",heiji:"CT-D02/D02001",kid:"CT-D03/D03001",akai:"CT-D04/D04001",amuro:"CT-D05/D05001",org:"CT-D07/D07001"};
/* The small pictures (300 pixels wide, tools/small-cards.py) are sharp enough for menus, hands and rivals; the full one takes six times
   the graphics memory, so only a big card on a large, dense screen gets it. If a small one is missing, the full one is used. */
function pic(im,big){
  if(!im)return "";
  var full=big&&!FX.lite&&innerHeight*(window.devicePixelRatio||1)>1500;
  return '<img src="Card_List/'+(full?"":"small/")+im+'.webp" alt="" draggable="false" onerror="'+(full?"this.remove()":"this.onerror=function(){this.remove()};this.src=this.src.replace('/small/','/')")+'">';
}
function phone(){return window.matchMedia("(max-width:640px),(max-width:1100px) and (orientation:portrait)").matches}

/* ---------- the full-screen table and the windows over it ---------- */
function look(){if(cur)cur.root.classList.toggle("fxon",FX.on())}
function enter(root,o){cur={root:root,o:o||{}};root.classList.add("arena");html.classList.add("arena-on");look()}
function leave(){if(!cur)return;var c=cur;closeSheet();cur=null;c.root.classList.remove("arena","fxon");html.classList.remove("arena-on");window.scrollTo(0,0);tune();if(c.o.onLeave)c.o.onLeave()}
/* The wall goes dark and the music turns once a case is in its solution phase, as on the Play page: "hero" if one of yours was first,
   "danger" if a rival's was. game: any object that is new for every game; sides: [{sol, near, mine}] */
var MOOD={game:null,first:"",near:false};
function mood(game,sides){
  if(MOOD.game!==game)MOOD={game:game,first:"",near:false};
  var on=sides.filter(function(x){return x.sol});
  if(!on.length)MOOD.first="";else if(!MOOD.first)MOOD.first=on.some(function(x){return x.mine})?"hero":"danger";
  MOOD.near=on.some(function(x){return x.near});tune();
}
function tune(){
  if(cur)cur.root.classList.toggle("sol",!!MOOD.first);
  if(window.ConanMusic)ConanMusic.sync(!!cur,FX.settings,{style:MOOD.first||(cur&&cur.o.music?cur.o.music():"calm"),tense:MOOD.near});
}
function closeSheet(){if(cur){var s=cur.root.querySelector(".ar-sheet");if(s)s.remove()}}
function sheet(inner,cls){
  closeSheet();if(!cur)return null;
  var s=document.createElement("div");s.className="ar-sheet";
  s.innerHTML='<div class="ar-box '+(cls||"")+'" role="dialog" aria-modal="true">'+inner+'<div class="ar-foot"><button type="button" class="btn ghost" data-k="close">'+L("Close","Đóng")+"</button></div></div>";
  cur.root.appendChild(s);var f=s.querySelector("[data-k=close]");if(f)f.focus({preventScroll:true});
  return s;
}
/* pages: [{l:label, h:function returning html}]; the page gives its own log, rules and so on */
function menu(){
  var S=FX.settings,pages=cur.o.pages?cur.o.pages():[];
  function b(k,v,l){return '<button type="button" class="btn '+(S[k]===v?"":"ghost")+'" data-k="set" data-v="'+k+":"+v+'" aria-pressed="'+(S[k]===v)+'">'+l+"</button>"}
  function mb(v,l){var on=ConanMusic.wanted(S)===v;return '<button type="button" class="btn '+(on?"":"ghost")+'" data-k="set" data-v="music:'+v+'" aria-pressed="'+on+'">'+l+"</button>"}
  function song(){var n=ConanMusic.title();return ConanMusic.wanted(S)?'<small class="song">♪ '+L(n[0],n[1])+"</small>":""}
  function row(t,x){return '<div class="pbtns"><span class="mono">'+t+"</span>"+x+"</div>"}
  var s=sheet('<b class="ar-h">'+L("Menu","Trình đơn")+'</b><div class="setbox">'+row(L("Animations","Hoạt ảnh"),b("anim",true,L("On","Bật"))+b("anim",false,L("Off","Tắt")))+
    row(L("Speed","Tốc độ"),b("speed",1.6,L("Slow","Chậm"))+b("speed",1,L("Normal","Vừa"))+b("speed",.55,L("Fast","Nhanh")))+row(L("Sound","Âm thanh"),b("sound",true,L("On","Bật"))+b("sound",false,L("Off","Tắt"))+FX.slider("volSound",L("Sound volume","Âm lượng âm thanh"),!S.sound))+
    (window.ConanMusic?row(L("Music","Nhạc nền"),mb(true,L("On","Bật"))+mb(false,L("Off","Tắt"))+FX.slider("volMusic",L("Music volume","Âm lượng nhạc nền"),!ConanMusic.wanted(S))+song()):"")+
    (cur.o.voice?row(L("Narrator's voice","Giọng kể"),b("voice",true,L("On","Bật"))+b("voice",false,L("Off","Tắt"))+FX.slider("volVoice",L("Narrator volume","Âm lượng giọng kể"),!S.voice||!S.sound)):"")+
    '</div><div class="pbtns">'+pages.map(function(p,i){return '<button type="button" class="btn ghost" data-k="page" data-v="'+i+'">'+p.l+"</button>"}).join("")+
    '<button type="button" class="btn ghost" data-k="lang">'+(html.lang==="vi"?"English":"Tiếng Việt")+'</button><button type="button" class="btn" data-k="leave">'+L("Leave the table","Rời bàn chơi")+"</button></div>");
  s.__pages=pages;
}
document.addEventListener("click",function(e){
  if(!cur||!e.target.closest)return;
  var s=e.target.closest(".arena .ar-sheet"),b=e.target.closest(".arena [data-k]");
  if(s&&e.target===s){closeSheet();return}
  if(!b)return;
  var k=b.dataset.k,v=b.dataset.v;
  if(k==="menu")menu();
  else if(k==="close")closeSheet();
  else if(k==="leave")leave();
  else if(k==="page"){var p=s.__pages[+v];sheet('<b class="ar-h">'+p.l+"</b>"+p.h(),"wide")}
  else if(k==="lang"){var g=document.querySelector('[data-langsw] [data-l="'+(html.lang==="vi"?"en":"vi")+'"]');if(g)g.click();menu()}
  else if(k==="set"){var q=v.split(":");FX.settings[q[0]]=q[1]==="true"?true:q[1]==="false"?false:+q[1];FX.save();look();tune();if(cur.o.changed)cur.o.changed();if(q[0]==="sound"&&q[1]==="true")FX.sound("badge");menu()}
});
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&cur){if(DRAG)dragEnd();else closeSheet()}});

/* ---------- cards ---------- */
function attrs(o){return ' data-a="'+esc(o.a||"")+'" data-u="'+esc(o.u)+'" data-z="'+esc(o.z)+'"'+(o.from?' data-from="'+esc(o.from)+'"':"")+(o.title?' title="'+esc(o.title)+'"':"")}
/* a character in a Scene. o: u,z,from,a,title,name,im,ap,lp,lv,sleep,fresh,ready,pick,sel,tag */
function card(o){
  return '<button type="button" class="slot ch '+(o.sleep?"sleep":"active")+(o.fresh&&!o.sleep?" fresh":"")+(o.ready?" ready":"")+(o.pick?" pickable":"")+(o.sel?" chosen":"")+'" data-s="'+(o.sleep?90:0)+'"'+attrs(o)+'><span class="art"><i class="noart">'+esc(o.name)+"</i>"+pic(o.im,o.big)+'</span><span class="plate"><b>'+esc(o.name)+'</b><span class="stat"><span>AP '+o.ap+"</span><span>LP "+o.lp+"</span></span>"+(o.tag?'<span class="s2">'+o.tag+"</span>":"")+"</span></button>";
}
/* a card in your hand. o: as above, with i (place), n (hand size), ev (event text), ok, no */
function handCard(o){
  return '<button type="button" class="pc'+(o.ok?" ok":"")+(o.no?" no":"")+(o.sel?" sel":"")+'" style="--o:'+(o.i-(o.n-1)/2)+'"'+attrs(o)+'><span class="pcin"><span class="pct"><b>'+esc(o.name)+"</b></span>"+pic(o.im)+'<span class="lvb">'+o.lv+'</span><span class="plate"><b>'+esc(o.name)+'</b><span class="stat">'+(o.ev?esc(o.ev):"<span>AP "+o.ap+"</span><span>LP "+o.lp+"</span>")+"</span></span></span></button>";
}
function scene(cards){return '<div class="cell c-scene'+(cards.length?" has":"")+'" aria-label="'+L("Scene","Hiện trường")+'"><div class="slotrow">'+cards.join("")+"</div></div>"}
function hand(cards){return '<div class="cell c-hand"><div class="hand" style="--n:'+cards.length+'">'+cards.join("")+"</div></div>"}
/* evidence as on the Play table: n cards lying on their side, each partly covering the one before, and faint places up to max */
function crow(n,max){var h="",t=Math.max(n,max);for(var i=0;i<t;i++)h+='<i class="bk'+(i<n?"":" ghost")+'" style="--i:'+i+'"></i>';return '<span class="crow" style="--n:'+t+'" aria-hidden="true">'+h+"</span>"}
/* the start menu's row of decks, as on the Play page. list: [{k:key, name, color}] */
function tiles(list,on){return list.map(function(d){return '<button type="button" class="pm-tile dk-'+d.color+'" data-pick="'+d.k+'" aria-pressed="'+(d.k===on)+'"><span class="pm-art">'+pic(PARTNER[d.k])+"</span><b>"+esc(d.name)+"</b></button>"}).join("")}
function pips(n,max){var h="";for(var i=0;i<max;i++)h+='<i class="'+(i<n?"on":"")+'"></i>';return '<span class="pips" aria-hidden="true">'+h+"</span>"}

/* ---------- redraw and animate what changed ---------- */
var KEY=null,DROP=null;
/* key: which table is on show; when it changes, nothing is animated */
function redraw(root,key,draw){
  var same=KEY===key&&FX.on()&&cur,b=null,num={};KEY=key;
  if(same){
    b=FX.snap(root);
    Object.keys(b).forEach(function(u){b[u].z=b[u].el.dataset.z;b[u].s=b[u].el.dataset.s});
    root.querySelectorAll("[data-n]").forEach(function(e){num[e.dataset.n]=+e.dataset.c});
    if(DROP&&b[DROP.u])b[DROP.u].r=DROP.r;
  }
  DROP=null;
  draw();look();
  if(!same)return;
  var at=function(q){return q?FX.rectOf(root.querySelector('[data-zone="'+q+'"]')):null};
  FX.flip(root,b,{from:function(u){var e=root.querySelector('[data-u="'+u+'"]');return at(e&&e.dataset.from)},flipNew:function(){return true}});
  var dozed={},snd=null;
  root.querySelectorAll("[data-u]").forEach(function(e){
    var u=e.dataset.u,o=b[u],sc=/^s/.test(e.dataset.z||"");
    if(sc&&(!o||o.z!==e.dataset.z)){FX.land(e);snd=snd||"play"}
    if(o&&o.s!==undefined&&o.s!==e.dataset.s){var art=e.querySelector(".art");if(art)FX.turn(art,+o.s,+e.dataset.s);if(e.dataset.s==="90")dozed[(e.dataset.z||"").slice(1)]=e}
  });
  Object.keys(b).forEach(function(u){if(/^s/.test(b[u].z||"")&&!root.querySelector('[data-u="'+u+'"]')){FX.burst(b[u].r,"ko");snd="remove"}});
  root.querySelectorAll("[data-n]").forEach(function(e){
    var was=num[e.dataset.n],now=+e.dataset.c;if(was===undefined||was===now)return;
    var r=FX.rectOf(e);FX.floatText(r,(now>was?"+":"−")+Math.abs(now-was)+" 🔎",now>was?"good":"bad");
    if(now>was){var who=e.dataset.n;FX.orbs(FX.rectOf(dozed[who])||at("deck"+who),r,now-was);snd=snd||"evidence"}else FX.shake(e);
  });
  if(snd)FX.sound(snd);
}

/* ---------- dragging. o.begin(el) returns null, or {hand:true, ok, zone, drop} for a hand card,
   or {targets:[{el, run}]} for a character ---------- */
var DRAG=null,NOCLICK=0;
function mid(el){var r=el.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}}
function hit(D,x,y){var e=document.elementFromPoint(x,y);return e&&D.targets.filter(function(t){return t.el.contains(e)})[0]||null}
function drag(root,begin){
  root.addEventListener("dragstart",function(e){if(cur)e.preventDefault()});
  root.addEventListener("click",function(e){if(Date.now()-NOCLICK<80){e.stopPropagation();e.preventDefault()}},true);
  root.addEventListener("pointerdown",function(e){
    if(e.button||!cur)return;var el=e.target.closest(".mat-me .pc,.mat-me .slot.ch");if(!el)return;
    var D=begin(el);if(!D)return;
    D.el=el;D.x=e.clientX;D.y=e.clientY;D.id=e.pointerId;D.root=root;DRAG=D;
  });
}
document.addEventListener("pointermove",function(e){
  var D=DRAG;if(!D||e.pointerId!==D.id)return;
  if(!D.el.isConnected){dragEnd();return}
  if(!D.on){
    if(Math.hypot(e.clientX-D.x,e.clientY-D.y)<10)return;
    if(!D.hand&&!D.targets.length){DRAG=null;return}
    D.on=true;D.root.classList.add("dragging");
    if(D.hand){
      var r=D.el.getBoundingClientRect();D.w=r.width;D.h=r.height;if(D.ok)D.zone.classList.add("dropzone");
      D.g=D.el.querySelector(".pcin").cloneNode(true);D.g.classList.add("ar-ghost");D.g.style.width=D.w+"px";D.g.style.height=D.h+"px";D.root.appendChild(D.g);D.el.classList.add("lifted");
    }else D.targets.forEach(function(t){t.el.classList.add("pickable")});
  }
  if(D.hand)D.g.style.transform="translate("+(e.clientX-D.w/2)+"px,"+(e.clientY-D.h/2)+"px) scale(1.08)";
  else{if(D.ar)D.ar.remove();D.ar=FX.arrow(mid(D.el),{x:e.clientX,y:e.clientY});if(hit(D,e.clientX,e.clientY))D.ar.classList.add("lock");D.root.appendChild(D.ar)}
});
function dragEnd(){
  var D=DRAG;DRAG=null;if(!D)return;
  if(D.g)D.g.remove();if(D.ar)D.ar.remove();D.el.classList.remove("lifted");D.root.classList.remove("dragging");
  if(D.zone)D.zone.classList.remove("dropzone");
  if(D.on&&!D.hand)D.targets.forEach(function(t){t.el.classList.remove("pickable")});
}
document.addEventListener("pointerup",function(e){
  var D=DRAG;if(!D||e.pointerId!==D.id)return;
  dragEnd();if(!D.on)return;NOCLICK=Date.now();
  if(D.hand){
    if(e.clientY>D.el.parentNode.getBoundingClientRect().top)return;
    if(D.ok)DROP={u:D.el.dataset.u,r:{x:e.clientX-D.w/2,y:e.clientY-D.h/2,w:D.w,h:D.h}};
    D.drop();
  }else{var t=hit(D,e.clientX,e.clientY);if(t)t.run()}
});
document.addEventListener("pointercancel",dragEnd);

/* Puts new HTML in a box but keeps every part that is still there: only changed attributes, words and parts are touched. The pictures
   are never loaded or decoded again, the health bars can glide, and the keyboard stays on the same button. */
function put(box, html) {
  if (box.__html === html) return; box.__html = html;
  var t = document.createElement("template"); t.innerHTML = html; same(box, t.content);
}
function same(old, now) {
  var a = old.firstChild, b = now.firstChild, x, y;
  while (b) {
    y = b; b = b.nextSibling;
    if (!a) { old.appendChild(y); continue; }
    x = a; a = a.nextSibling;
    if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x.nodeName === "IMG" && x.getAttribute("src") !== y.getAttribute("src"))) { old.replaceChild(y, x); continue; }
    if (x.nodeType !== 1) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
    var i, n = y.attributes, m = x.attributes;
    for (i = m.length - 1; i >= 0; i--) if (!y.hasAttribute(m[i].name)) x.removeAttribute(m[i].name);
    for (i = 0; i < n.length; i++) if (x.getAttribute(n[i].name) !== n[i].value) x.setAttribute(n[i].name, n[i].value);
    if (x.nodeName !== "IMG") same(x, y);
  }
  while (a) { x = a; a = a.nextSibling; old.removeChild(x); }
}

window.ArenaKit={put:put,enter:enter,leave:leave,on:function(){return !!cur},phone:phone,sheet:sheet,closeSheet:closeSheet,card:card,handCard:handCard,scene:scene,hand:hand,pips:pips,crow:crow,tiles:tiles,mood:mood,pic:pic,PARTNER:PARTNER,redraw:redraw,forget:function(){KEY=null},drag:drag};
})();
