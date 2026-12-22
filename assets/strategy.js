/* Strategy page: the chance of having drawn at least one of your matching cards by each turn. */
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
