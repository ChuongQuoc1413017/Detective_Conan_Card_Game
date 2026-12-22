/* Strategy page: the chance of having drawn at least one of your matching cards by each turn. */
/* The six topics become tabs, so each fits about one screen. Without this script the page simply shows them all. */
(function(){
"use strict";
var secs=[].slice.call(document.querySelectorAll("main.prose>section"));if(secs.length<2)return;
var bar=document.createElement("div");bar.className="tabs topictabs";bar.setAttribute("role","tablist");
function show(i,go){
  secs.forEach(function(x,j){x.hidden=j!==i;bar.children[j].setAttribute("aria-selected",String(j===i));bar.children[j].tabIndex=j===i?0:-1});
  if(go){try{history.replaceState(null,"","#"+secs[i].id)}catch(e){}}
}
secs.forEach(function(x,i){
  var h=x.querySelector("h2"),b=document.createElement("button");
  x.id="topic-"+(i+1);x.setAttribute("role","tabpanel");b.type="button";b.className="tab";b.setAttribute("role","tab");b.setAttribute("aria-controls",x.id);
  b.textContent=h.textContent;
  bar.appendChild(b);b.addEventListener("click",function(){show(i,true)});
});
bar.addEventListener("keydown",function(e){
  var d=e.key==="ArrowRight"?1:e.key==="ArrowLeft"?-1:0;if(!d)return;
  var i=([].indexOf.call(bar.children,document.activeElement)+d+secs.length)%secs.length;show(i,true);bar.children[i].focus();
});
secs[0].parentNode.insertBefore(bar,secs[0]);
var at=secs.findIndex(function(x){return "#"+x.id===location.hash});show(at<0?0:at);
document.addEventListener("conan-lang",function(){setTimeout(function(){secs.forEach(function(x,i){bar.children[i].textContent=x.querySelector("h2").textContent})},0)});
})();
(function(){
"use strict";
var DECK=40,HAND=5,TURNS=6,input=document.getElementById("copies"),box=document.getElementById("oddsBars"),out=document.getElementById("copiesOut");
if(!input||!box)return;
/* 1 - (chance that none of the seen cards is one of the k copies) */
function chance(k,seen){var none=1;for(var i=0;i<seen;i++)none*=Math.max(0,DECK-k-i)/(DECK-i);return 1-none}
function draw(){
  var k=+input.value,vi=document.documentElement.lang==="vi",word=vi?"Lượt ":"Turn ",say=[];
  out.textContent=k;
  if(!box.children.length)for(var i=0;i<TURNS;i++)box.insertAdjacentHTML("beforeend","<div><em><b></b><span></span></em><small></small></div>");
  [].forEach.call(box.children,function(el,i){
    var p=Math.round(100*chance(k,HAND+i+1));
    el.querySelector("b").textContent=p+"%";el.querySelector("span").style.height=(p*0.86)+"%";el.querySelector("small").textContent=word+(i+1);
    say.push(word+(i+1)+": "+p+"%");
  });
  box.setAttribute("aria-label",say.join(", "));
}
input.addEventListener("input",draw);document.addEventListener("conan-lang",draw);draw();
})();
