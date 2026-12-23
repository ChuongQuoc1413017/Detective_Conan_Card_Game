/* The video course (course.html): one player and a list of lessons. Videos, subtitles and list.js are made by tools/course/make.py.
   The voice follows the site's language. What you have watched is kept in this browser ("conanCourse"). */
(function(){
"use strict";
var L=window.CONAN_COURSE,box=document.getElementById("course");if(!L||!box)return;
var ABOUT=[
  ["The manga, how Shinichi became Conan, and the six sides of the story.","Bộ truyện, Shinichi trở thành Conan ra sao, và sáu phe của câu chuyện.",[["words.html","Glossary","Từ điển"]]],
  ["Four kinds of card, how to read them, and where everything goes.","Bốn loại lá bài, cách đọc, và mọi thứ nằm ở đâu.",[["board.html","Explore the table","Khám phá bàn chơi"]]],
  ["Setting up, the three phases, and the FILE area that decides what you can play.","Chuẩn bị, ba giai đoạn, và Khu FILE quyết định bạn đánh được gì.",[["turn.html","Step through a turn","Đi từng bước một lượt"]]],
  ["Deduce, LP, characters that just arrived, and Misdirect.","Suy luận, LP, nhân vật vừa vào, và Đánh lạc hướng.",[["actions.html","Read about Deduce","Đọc về Suy luận"]]],
  ["Actions, guards, comparing AP, and attacking the Case.","Hành động, đỡ đòn, so sánh AP, và tấn công Vụ án.",[["actions.html","Try the AP calculator","Thử máy tính AP"]]],
  ["Cut-in, Disguise, Flash of insight and four keywords.","Cut-in, Cải trang, Tia linh cảm và bốn từ khóa.",[["demo.html","See them in a demo match","Xem trong ván mẫu"]]],
  ["Assist, the solution phase, Case Solved, and the timing of a game.","Hỗ trợ, giai đoạn giải đáp, Phá án, và nhịp của ván đấu.",[["practice.html","Play a guided game","Chơi ván có hướng dẫn"]]],
  ["Deck rules, a good spread of levels, colours, and a checklist for each turn.","Luật xếp bài, phân bổ cấp, màu sắc, và danh sách kiểm tra mỗi lượt.",[["deck.html","Build a deck","Xếp bộ bài"],["strategy.html","Read the strategy guide","Đọc hướng dẫn chiến thuật"]]]
];
function vi(){return document.documentElement.lang==="vi"}
function T(en,v){return vi()?v:en}
function lang(){return vi()?"vi":"en"}
function clock(s){return Math.floor(s/60)+":"+String(Math.round(s)%60).padStart(2,"0")}
var KEY="conanCourse",S={};
try{S=JSON.parse(localStorage.getItem(KEY)||"{}")||{}}catch(e){}
if(typeof S!=="object")S={};
S.done=S.done||{};S.at=S.at||{};
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var from=/^#lesson-(\d)$/.exec(location.hash),cur=from&&L[from[1]-1]?from[1]-1:0;
if(!from)for(var i=0;i<L.length;i++)if(!S.done[L[i].id]){cur=i;break}

box.innerHTML='<div class="co-main"><video class="co-video" controls playsinline preload="metadata"></video><div class="co-info"></div>'+
  '<details class="more co-script"><summary></summary><div class="inside"></div></details></div>'+
  '<div class="co-side"><p class="co-sum" aria-live="polite"></p><ol class="co-list"></ol></div>';
var v=box.querySelector("video"),info=box.querySelector(".co-info"),list=box.querySelector(".co-list"),sum=box.querySelector(".co-sum"),script=box.querySelector(".co-script");
function base(){return "assets/course/"+L[cur].id+"-"+lang()}

/* subtitles stay as you left them; they are on the first time */
function load(start,go){
  var on=S.subs!==false;
  v.innerHTML="";v.poster=base()+".webp";v.src=base()+".mp4";
  var t=document.createElement("track");t.kind="subtitles";t.srclang=lang();t.label=vi()?"Tiếng Việt":"English";t.src=base()+".vtt";v.appendChild(t);
  if(v.textTracks[0])v.textTracks[0].mode=on?"showing":"hidden";
  v.setAttribute("aria-label",T("Lesson ","Bài ")+(cur+1)+": "+L[cur].title[vi()?1:0]);
  if(start>1)v.addEventListener("loadedmetadata",function(){v.currentTime=Math.min(start,v.duration-2)},{once:true});
  v.load();if(go){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  transcript();
}
function transcript(){
  var inside=script.querySelector(".inside"),url=base()+".vtt";
  script.querySelector("summary").textContent=T("Read this lesson","Đọc bài này");
  script.hidden=!window.fetch||location.protocol==="file:";if(script.hidden)return;
  fetch(url).then(function(r){return r.ok?r.text():Promise.reject()}).then(function(x){
    if(url!==base()+".vtt")return;
    inside.textContent="";
    x.split(/\n\n+/).slice(1).forEach(function(b){
      var l=b.trim().split("\n"),m=/^(\d+):(\d+):([\d.]+)/.exec(l[0]||"");if(!m||l.length<2)return;
      var s=m[1]*3600+m[2]*60+ +m[3],a=document.createElement("button");
      a.type="button";a.className="co-line";a.innerHTML="<b>"+clock(Math.floor(s))+"</b><span></span>";a.querySelector("span").textContent=l.slice(1).join(" ");
      a.addEventListener("click",function(){v.currentTime=s+.02;var p=v.play();if(p&&p.catch)p.catch(function(){});v.scrollIntoView({block:"nearest"})});inside.appendChild(a);
    });
  }).catch(function(){script.hidden=true});
}
function draw(){
  var k=vi()?1:0,a=ABOUT[cur],n=L.filter(function(x){return S.done[x.id]}).length,total=L.reduce(function(t,x){return t+x.secs[k]},0);
  info.innerHTML="<h2>"+(cur+1)+". "+L[cur].title[k]+"</h2><p>"+a[k]+'</p><div class="co-go">'+
    (cur<L.length-1?'<button type="button" class="btn" data-next>'+T("Next lesson","Bài tiếp theo")+"</button>":'<a class="btn" href="practice.html">'+T("Play your first game","Chơi ván đầu tiên")+"</a>")+
    a[2].map(function(x){return '<a class="btn ghost" href="'+x[0]+'">'+x[1+k]+"</a>"}).join("")+"</div>";
  sum.textContent=n?T(n+" of "+L.length+" lessons watched","Đã xem "+n+" / "+L.length+" bài"):T(L.length+" lessons, about "+Math.round(total/60)+" minutes",L.length+" bài, khoảng "+Math.round(total/60)+" phút");
  list.innerHTML=L.map(function(x,i){
    return '<li><button type="button" class="co-item" data-i="'+i+'"'+(i===cur?' aria-current="true"':"")+'><img src="assets/course/'+x.id+"-"+lang()+'.webp" alt="" loading="lazy" width="104" height="58"><span><b>'+(i+1)+". "+x.title[k]+"</b><small>"+clock(x.secs[k])+(S.done[x.id]?" · "+T("watched","đã xem"):"")+"</small></span></button></li>";
  }).join("");
}
function open(i,go){
  cur=i;history.replaceState(null,"","#lesson-"+(i+1));draw();load(S.at[L[i].id]||0,go);
  var it=list.querySelector("[aria-current]");if(it&&innerWidth>900)it.scrollIntoView({block:"nearest"});
}
box.addEventListener("click",function(e){
  var b=e.target.closest("[data-i],[data-next]");if(!b)return;
  open(b.hasAttribute("data-next")?cur+1:+b.dataset.i,true);
  if(innerWidth<=900)v.scrollIntoView({block:"start"});
});
var last=0;
v.addEventListener("timeupdate",function(){
  var id=L[cur].id,now=v.currentTime;
  if(v.duration&&now>v.duration-4&&!S.done[id]){S.done[id]=1;save();draw()}
  if(Math.abs(now-last)>4){last=now;S.at[id]=v.duration&&now>v.duration-6?0:Math.floor(now);save()}
});
v.addEventListener("ended",function(){S.at[L[cur].id]=0;save();var n=info.querySelector(".btn");if(n)n.classList.add("co-ready")});
v.textTracks.addEventListener("change",function(){var t=v.textTracks[0];if(t){S.subs=t.mode==="showing";save()}});
/* another language: the same lesson, at about the same place */
var was=lang();
document.addEventListener("conan-lang",function(){setTimeout(function(){
  if(lang()===was)return;was=lang();
  var part=v.duration?v.currentTime/v.duration:0,go=!v.paused;draw();load(part*L[cur].secs[vi()?1:0],go);
},0)});
draw();load(S.at[L[cur].id]||0,false);
})();
