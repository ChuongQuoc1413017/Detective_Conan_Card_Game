/* The soundtrack of The Journey to the First and Last Conviction: ten original pieces, written for this site and played live like
   everything in music.js. All of them are made from one figure of four notes, "the Question": it climbs (D F E) and stops on the
   G sharp above, which wants to go on and may not. The Writer never asks, so in the Writer's bars the figure is turned upside down and
   comes to rest. Only in "The Answer" does the G sharp go on to the A. The file is loaded together with an episode. */
(function(){
"use strict";
if(!window.ConanMusic||!ConanMusic.add)return;
ConanMusic.add(function(K){
var I=K.I,env=K.env,osc=K.osc,low=K.low,hz=K.hz,sing=K.sing,echo=K.echo,box=K.box,koto=K.koto,LITE=K.LITE;
/* a bar: [root of the bass, three notes of the chord, the tune as [eighth, length, note]] */
var DM=[57,62,65],GM=[58,62,67],A7=[57,61,64],BB=[58,62,65],F=[57,60,65],EH=[58,62,64],EB=[58,63,67];
function drone(c,out,t,m,len,v){[1,1.004].forEach(function(d){osc(c,"sine",hz(m)*d,t,t+len,env(c,out,t,Math.min(1,len/4),v,len*0.4))})}
/* a key of an old typewriter; ding: the bell at the end of a line */
function key(c,out,t,v){I.noise(c,out,t,v,0.009,"bandpass",2600);I.noise(c,out,t+0.035,v*0.45,0.012,"bandpass",900)}
function ding(c,out,t){osc(c,"sine",2093,t,t+1.6,env(c,out,t,0.002,0.045,0.35));osc(c,"sine",4190,t,t+0.8,env(c,out,t,0.002,0.018,0.2))}
/* a voice that slides into its notes, like a two-stringed fiddle */
function erhu(c,out,t,m,len,v){
  var g=c.createGain(),l=low(c,1900,g),e=t+len+0.15,o,w,d;v=v||0.1;g.connect(out);g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.09);g.gain.setValueAtTime(v,Math.max(t+0.1,t+len-0.06));g.gain.linearRampToValueAtTime(0.0001,e);
  o=osc(c,"sawtooth",hz(m),t,e,l);o.detune.setValueAtTime(-110,t);o.detune.linearRampToValueAtTime(0,t+0.12);
  if(len>0.5){w=c.createOscillator();d=c.createGain();w.frequency.value=5.8;d.gain.setValueAtTime(0,t+0.25);d.gain.linearRampToValueAtTime(19,t+0.55);w.connect(d);d.connect(o.detune);w.start(t);w.stop(e)}
}
function gong(c,out,t,m,v){[[1,1,1.6],[1.48,0.5,1.1],[2.09,0.36,0.8],[2.9,0.2,0.4]].forEach(function(p){osc(c,"sine",hz(m)*p[0],t,t+6,env(c,out,t,0.03,v*p[1],p[2]))})}
function pad(c,out,t,ch,len,v){(LITE?[ch[0],ch[2]]:ch).forEach(function(m){I.strings(c,out,t,m,len,true,v)})}

/* 1. "The Page That Arrived Too Early": Hanoi at night. A typewriter keeps time, and the figure is asked again and again */
var J1=[
  [38,DM,[[0,2,62],[2,2,65],[4,3,64]]],[38,DM,[[0,6,68]]],[34,BB,[[0,2,62],[2,2,65],[4,3,64]]],[33,A7,[[0,4,69],[4,3,68]]],
  [43,GM,[[0,2,67],[2,2,70],[4,3,69]]],[43,GM,[[0,6,73]]],[40,EH,[[0,2,70],[2,2,67],[4,3,64]]],[33,A7,[[0,5,61]]],
  [38,DM,[[0,3,74],[3,1,72],[4,4,69]]],[41,F,[[0,3,72],[3,1,70],[4,4,65]]],[34,BB,[[0,3,70],[3,1,69],[4,4,65]]],[40,EH,[[0,4,64],[4,4,67]]],
  [43,GM,[[0,2,67],[2,2,70],[4,4,74]]],[33,A7,[[0,3,73],[3,1,70],[4,4,68]]],[38,DM,[[0,2,65],[2,2,62],[4,4,57]]],[38,DM,[]]];
var KEYS=[[0,1,3,4,6],[0,2,3,5],[0,1,2,4,5,7],[0,3]];
function b1(c,out,n,t){
  var B=60/84,e=B/2,k=n%16,b=J1[k],far=n%32>15,i;KEYS[k%4].forEach(function(x,j){key(c,out,t+x*e+(j%2?0.02:0),0.1)});if(k%4===3)ding(c,out,t+5*e);
  [0,3,6].forEach(function(x,j){I.bass(c,out,t+x*e,b[0]+(j===1?7:0)+(b[0]<36?12:0),e*2,0.15)});[1,2,4,5,7].forEach(function(x,j){box(c,out,t+x*e,b[1][j%3]+12,0.035)});
  sing(c,out,t,e,b,far?12:0,function(c,o,t,m,len){if(far)I.vibe(c,o,t,m-12,len);else I.reed(c,o,t,m,len)});if(k>7)pad(c,out,t,b[1],B*3.8,0.03);return t+4*B;
}
/* 2. "Three Calls": something says your name, three times, and each time it is nearer */
var J2=[[38,DM,[69,67]],[38,DM,[69,67]],[36,[55,60,64],[67,65]],[38,DM,[]],[34,BB,[65,62]],[34,BB,[65,62]],[33,A7,[68,69]],[33,A7,[]]];
function b2(c,out,n,t){
  var B=60/58,e=B/2,k=n%8,b=J2[k],i;drone(c,out,t,b[0]<36?b[0]+12:b[0],4*B,0.13);
  [0,2,3,5,6].forEach(function(x,j){var m=b[1][(j+k)%3];osc(c,"triangle",hz(m),t+x*e,t+x*e+0.5,env(c,out,t+x*e,0.004,0.09,0.1));osc(c,"sine",hz(m)*3.9,t+x*e,t+x*e+0.12,env(c,out,t+x*e,0.002,0.02,0.03))});
  if(b[2].length)[0,2.7,5.4].forEach(function(x,j){var v=0.035+j*0.04;echo(c,low(c,900+j*900,out),t+x*e,b[2][0],e*0.8,v,e*0.75,"triangle");echo(c,low(c,900+j*900,out),t+(x+0.9)*e,b[2][1],e*1.1,v,e*0.75,"triangle")});
  else{I.taiko(c,out,t+B,0.3);I.taiko(c,out,t+1.35*B,0.16)}
  for(i=0;i<(LITE?2:4);i++)I.noise(c,out,t+(0.2+i)*B,0.7,0.011,"bandpass",420+i*70);if(n%16>7)pad(c,out,t,b[1],B*3.8,0.035);if(k===6)gong(c,out,t,45,0.09);return t+4*B;
}
/* 3. "What the Mirror Shows": two bars of tune, and then the same two bars backward */
var J3=[
  [38,DM,[[0,2,74],[2,1,77],[3,1,76],[4,4,81]]],[38,DM,[[0,3,79],[3,1,77],[4,4,74]]],[38,DM,[[0,4,74],[4,1,77],[5,3,79]]],[38,DM,[[0,4,81],[4,1,76],[5,1,77],[6,2,74]]],
  [34,BB,[[0,2,70],[2,1,74],[3,1,72],[4,4,77]]],[33,A7,[[0,3,76],[3,1,74],[4,4,69]]],[33,A7,[[0,4,69],[4,1,74],[5,3,76]]],[34,BB,[[0,4,77],[4,1,72],[5,1,74],[6,2,70]]],
  [43,GM,[[0,4,79],[4,4,82]]],[36,[55,60,64],[[0,4,76],[4,4,79]]],[41,F,[[0,3,77],[3,1,76],[4,4,72]]],[34,BB,[[0,6,74]]],
  [40,EH,[[0,2,70],[2,2,74],[4,4,76]]],[33,A7,[[0,2,69],[2,2,73],[4,4,80]]],[38,DM,[[0,6,74]]],[38,DM,[]]];
function b3(c,out,n,t){
  var B=60/76,e=B/2,k=n%16,b=J3[k],back=k%4>1&&k<8,r=b[0]<36?b[0]+12:b[0];
  I.taiko(c,out,t,0.34);I.taiko(c,out,t+3*e,0.14);if(k%2)I.taiko(c,out,t+6*e,0.22);[0,2,4,6].forEach(function(x,j){koto(c,out,t+x*e,j?b[1][j-1]:r+12,j?0.07:0.12)});
  sing(c,out,t,e,b,0,function(c,o,t,m,len){if(back){echo(c,o,t,m,len,0.08,e*0.5);box(c,o,t,m+12,0.05)}else if(k>7){I.brass(c,o,t,m-12,len,0.085)}else koto(c,o,t,m,0.2)});
  I.bass(c,out,t,r,B*2,0.14);if(k>7)pad(c,out,t,b[1],B*3.8,0.035);if(k%4===3)I.bell(c,out,t+2*B,62);return t+4*B;
}
/* 4. "The Bride Declines": a fiddle, a wood block, and a wedding march that has forgotten the living */
var J4=[
  [38,[57,62,64],[[0,3,69],[3,1,67],[4,4,64]]],[38,[57,62,64],[[0,2,62],[2,2,64],[4,4,67]]],[36,[55,60,64],[[0,3,69],[3,1,72],[4,4,67]]],[33,[57,60,64],[[0,8,64]]],
  [38,[57,62,64],[[0,3,69],[3,1,72],[4,4,74]]],[34,BB,[[0,2,77],[2,2,74],[4,4,70]]],[40,EH,[[0,3,67],[3,1,69],[4,4,64]]],[33,A7,[[0,8,68]]],
  [38,DM,[[0,8,62]]],[38,DM,[]]];
function b4(c,out,n,t){
  var B=60/66,e=B/2,k=n%10,b=J4[k],r=b[0]<36?b[0]+12:b[0];[0,2,4,5,6].forEach(function(x,j){I.noise(c,out,t+x*e,j===3?0.05:0.1,0.016,"bandpass",j%2?1250:820)});
  [0,4].forEach(function(x){I.drum(c,out,t+x*e,0.2);I.bass(c,out,t+x*e,r,B,0.13)});sing(c,out,t,e,b,0,function(c,o,t,m,len){erhu(c,o,t,m,len,0.105)});
  [1,3,7].forEach(function(x,j){box(c,out,t+x*e,b[1][j]+24,0.03)});if(k%5===0)gong(c,out,t,50,0.12);if(k>7)[86,84,81,79,76,74].forEach(function(m,i){box(c,out,t+(1+i)*e,m,0.06)});return t+4*B;
}
/* 5. "What the Ashes Remember": a slow waltz from a street that is no longer there; the record crackles */
var J5=[
  [45,[57,60,64],[[0,3,76],[3,1,74],[4,2,72]]],[45,[57,60,64],[[0,4,71],[4,2,69]]],[38,[57,62,65],[[0,3,77],[3,1,76],[4,2,74]]],[38,[57,62,65],[[0,6,69]]],
  [40,[56,59,62],[[0,3,74],[3,1,72],[4,2,71]]],[40,[56,59,62],[[0,4,68],[4,2,71]]],[45,[57,60,64],[[0,2,72],[2,2,76],[4,2,75]]],[45,[57,60,64],[[0,6,76]]],
  [41,[57,60,65],[[0,3,81],[3,1,79],[4,2,77]]],[36,[55,60,64],[[0,4,76],[4,2,72]]],[38,[57,62,65],[[0,3,77],[3,1,76],[4,2,74]]],[45,[57,60,64],[[0,6,72]]],
  [47,[59,62,65],[[0,2,74],[2,2,71],[4,2,68]]],[40,[56,59,62],[[0,3,76],[3,3,71]]],[45,[57,60,64],[[0,6,69]]],[40,[56,59,62],[]]];
function b5(c,out,n,t){
  var B=60/92,e=B/2,k=n%16,b=J5[k],far=n%32>15,i;I.bass(c,out,t,b[0],B,0.15);[2,4].forEach(function(x){b[1].forEach(function(m){osc(c,"triangle",hz(m),t+x*e,t+x*e+0.4,env(c,low(c,1000,out),t+x*e,0.02,0.035,0.08))})});
  sing(c,out,t,e,b,0,function(c,o,t,m,len){if(far)I.strings(c,o,t,m,len,false,0.085);else{I.reed(c,low(c,1200,o),t,m,len);if(!LITE)osc(c,"square",hz(m)*1.006,t,t+len+0.1,env(c,low(c,900,o),t,0.05,0.03,len*0.5))}});
  for(i=0;i<(LITE?2:5);i++)I.noise(c,out,t+(i*1.27+k*0.31)%3*B,0.045,0.004,"highpass",3000);if(k===15)[64,68,71,74,76].forEach(function(m,i){box(c,out,t+i*e,m,0.09)});return t+3*B;
}
/* 6. "He Knew Nothing": a lyre over a held fifth; after each phrase there is a pause, long enough for an answer that does not come */
var J6=[
  [40,[59,64,67],[[0,2,71],[2,2,72],[4,2,71],[6,4,67]]],[40,[59,64,67],[]],[40,[60,64,69],[[0,2,72],[2,2,71],[4,2,69],[6,4,65]]],[40,[59,64,67],[]],
  [41,[60,65,69],[[0,2,69],[2,2,72],[4,2,77],[6,4,76]]],[38,[57,62,65],[[0,3,74],[3,3,72],[6,4,69]]],[40,[59,64,67],[[0,2,71],[2,2,69],[4,2,67],[6,4,65]]],[40,[59,64,67],[[0,8,64]]]];
function b6(c,out,n,t){
  var B=60/70,e=B/2,k=n%8,b=J6[k],i;drone(c,out,t,40,5*B,0.1);drone(c,out,t,47,5*B,0.06);
  if(b[2].length){[0,1,2,3,5,6,8].forEach(function(x,j){koto(c,out,t+x*e,b[1][[0,1,2,1,2,1,0][j]]-(j?0:12),j?0.06:0.12)});sing(c,out,t,e,b,0,function(c,o,t,m,len){if(n%16>7)I.strings(c,o,t,m,len,false,0.08);koto(c,o,t,m,0.17)})}
  else{I.bell(c,out,t+2*B,64);if(n%16>7)echo(c,low(c,700,out),t+3*B,59,B,0.06,B*0.5)}
  if(k>3)I.noise(c,out,t,0.12,0.05,"bandpass",300);return t+5*B;
}
/* 7. "The Wall That Weeps": camel bells, a frame drum, and a long tone that sinks by half steps */
var J7=[
  [38,DM,[[0,3,69],[3,1,70],[4,2,69],[6,2,68]]],[38,DM,[[0,2,69],[2,1,65],[3,1,64],[4,4,62]]],[38,DM,[[0,3,69],[3,1,70],[4,2,73],[6,2,74]]],[39,EB,[[0,3,75],[3,1,74],[4,4,70]]],
  [43,GM,[[0,3,74],[3,1,75],[4,2,74],[6,2,70]]],[39,EB,[[0,2,70],[2,2,67],[4,4,63]]],[33,A7,[[0,3,64],[3,1,65],[4,2,68],[6,2,69]]],[38,DM,[[0,8,62]]]];
function b7(c,out,n,t){
  var B=60/88,e=B/2,k=n%8,b=J7[k],weep=n%24>15,r=b[0]<36?b[0]+12:b[0];
  if(weep){drone(c,out,t,26+12,4*B,0.12);var o=osc(c,"sawtooth",hz(69-k),t,t+4*B,env(c,low(c,700,out),t,1.1,0.05,2.2));o.detune.setValueAtTime(0,t+1.5*B);o.detune.linearRampToValueAtTime(-90,t+3.8*B);if(k%2)I.bell(c,out,t+2*B,74);if(k%4===3)[0,1,2].forEach(function(i){I.noise(c,out,t+(3+i/3)*B,0.09,0.03,"bandpass",260)});return t+4*B}
  [[0,0.3],[3,0.16],[4,0.24],[6,0.14],[7,0.1]].forEach(function(x){I.drum(c,out,t+x[0]*e,x[1]);I.noise(c,out,t+x[0]*e,x[1]*0.2,0.02,"bandpass",1700)});
  [0,2,4,6].forEach(function(x,i){osc(c,"sine",hz(i%2?86:81),t+x*e+0.03,t+x*e+0.7,env(c,out,t+x*e+0.03,0.002,0.03,0.12))});I.bass(c,out,t,r,B*3,0.15);
  sing(c,out,t,e,b,0,function(c,o,t,m,len){if(n%24>7)erhu(c,o,t,m,len,0.1);else koto(c,o,t,m,0.17)});if(n%24>7)pad(c,out,t,b[1],B*3.8,0.03);return t+4*B;
}
/* 8. "The First and Last Conviction": the bronze drum of the first bars never stops, and the voices of the seven chapters come back one by one */
var J8=[
  [38,DM,[[0,2,62],[2,2,65],[4,3,64]]],[38,DM,[[0,6,68]]],[34,BB,[[0,2,65],[2,2,70],[4,3,69]]],[33,A7,[[0,6,73]]],
  [43,GM,[[0,3,74],[3,1,72],[4,4,70]]],[39,EB,[[0,3,75],[3,1,74],[4,4,70]]],[40,EH,[[0,2,70],[2,2,74],[4,4,76]]],[33,A7,[[0,4,73],[4,4,68]]],
  [38,DM,[[0,2,74],[2,2,77],[4,4,76]]],[41,F,[[0,2,72],[2,2,77],[4,4,81]]],[43,GM,[[0,3,82],[3,1,81],[4,4,79]]],[36,[55,60,64],[[0,3,76],[3,1,77],[4,4,79]]],
  [34,BB,[[0,3,77],[3,1,76],[4,4,74]]],[40,EH,[[0,4,76],[4,4,70]]],[33,A7,[[0,4,69],[4,4,73]]],[33,A7,[[0,8,80]]]];
var VOICE=[function(c,o,t,m,l){I.vibe(c,o,t,m,l)},function(c,o,t,m,l){erhu(c,o,t,m,l,0.1)},function(c,o,t,m,l){koto(c,o,t,m,0.2);box(c,o,t,m+12,0.05)},function(c,o,t,m,l){I.strings(c,o,t,m,l,false,0.11);I.brass(c,o,t,m-12,l,0.06)}];
function b8(c,out,n,t){
  var B=60/80,e=B/2,k=n%16,b=J8[k],turn=Math.floor(n/16)%4,r=b[0]<36?b[0]+12:b[0];
  I.taiko(c,out,t,0.4);I.taiko(c,out,t+3*e,0.16);I.taiko(c,out,t+4*e,0.28);if(k%2)[6,6.5,7].forEach(function(x){I.taiko(c,out,t+x*e,0.12)});gong(c,out,t,k%2?45:50,0.035);
  I.bass(c,out,t,r,B*1.5,0.16);I.bass(c,out,t+4*e,r+7,B,0.12);pad(c,out,t,b[1],B*3.8,turn>1?0.045:0.03);sing(c,out,t,e,b,0,VOICE[turn]);
  if(turn>1)[1,3,5,7].forEach(function(x,j){box(c,out,t+x*e,b[1][j%3]+24,0.03)});if(turn===3){KEYS[k%4].forEach(function(x){key(c,out,t+x*e,0.05)})}if(k===15)ding(c,out,t+6*e);return t+4*B;
}
/* the trials: "They Speak as One". Strings that drive, and brass that keeps interrupting: every phrase is an objection */
var TR=[
  [38,DM,[[0,1,74],[1,1,77],[2,2,76],[4,4,80]]],[38,DM,[[0,3,81],[3,1,77],[4,4,74]]],[34,BB,[[0,1,70],[1,1,74],[2,2,73],[4,4,77]]],[36,[55,60,64],[[0,3,79],[3,1,76],[4,4,72]]],
  [38,DM,[[0,1,74],[1,1,77],[2,2,76],[4,4,80]]],[41,F,[[0,2,81],[2,2,84],[4,4,81]]],[43,GM,[[0,2,82],[2,2,79],[4,4,74]]],[33,A7,[[0,3,76],[3,1,73],[4,4,69]]],
  [43,GM,[]],[43,GM,[[4,1,74],[5,1,79],[6,2,82]]],[38,DM,[]],[38,DM,[[4,1,69],[5,1,74],[6,2,77]]],[40,EH,[[0,4,76],[4,4,79]]],[40,EH,[[0,4,82],[4,4,79]]],[33,A7,[[0,2,81],[2,2,80],[4,2,81],[6,2,85]]],[33,A7,[[0,1,88],[1,1,85],[2,1,81],[3,1,80],[4,4,81]]]];
function bt(c,out,n,t){
  var B=60/144,e=B/2,k=n%16,b=TR[k],i,r=b[0]<36?b[0]+12:b[0],hush=k===8||k===10;
  for(i=0;i<8;i++){I.tremolo(c,out,t+i*e,b[1][[0,1,2,1][i%4]]+12);if(i%2===0||!LITE)osc(c,"sawtooth",hz(r+(i===6?1:i===7?-1:0)),t+i*e,t+i*e+0.2,env(c,low(c,520,out),t+i*e,0.004,0.12,0.05))}
  I.drum(c,out,t,0.32);I.drum(c,out,t+4*e,0.26);if(!hush)I.drum(c,out,t+3*e,0.16);[2,6].forEach(function(x){I.noise(c,out,t+x*e,0.12,0.045,"bandpass",1900)});if(!LITE)for(i=1;i<8;i+=2)I.noise(c,out,t+i*e,0.035,0.015,"highpass",7000);
  if(hush){b[1].forEach(function(m){I.brass(c,out,t,m,e*1.2,0.06);I.brass(c,out,t+3*e,m+1,e*1.2,0.05)});I.crash(c,out,t,0.09)}
  sing(c,out,t,e,b,0,function(c,o,t,m,len){if(n%32>15||k>7){I.brass(c,o,t,m-12,len,0.1);I.strings(c,o,t,m,len,false,0.06)}else I.strings(c,o,t,m,len,false,0.12)});if(k%8===0)I.crash(c,out,t,0.13);return t+4*B;
}
/* the endings: "The Answer". The Question once more, and at last the G sharp may go on to the A: D major, a very old song */
var AN=[
  [38,[57,62,66],[[0,2,62],[2,2,66],[4,4,64]]],[33,A7,[[0,3,68],[3,5,69]]],[35,[59,62,66],[[0,2,71],[2,2,74],[4,4,73]]],[43,[59,62,67],[[0,8,71]]],
  [40,[59,64,67],[[0,2,67],[2,2,71],[4,4,69]]],[33,A7,[[0,3,73],[3,5,76]]],[38,[57,62,66],[[0,4,78],[4,2,76],[6,2,74]]],[38,[57,62,66],[]],
  [43,[59,62,67],[[0,3,79],[3,1,78],[4,4,74]]],[38,[57,62,66],[[0,3,78],[3,1,76],[4,4,69]]],[40,[59,64,67],[[0,3,76],[3,1,74],[4,4,71]]],[33,A7,[[0,3,68],[3,5,69]]],
  [35,[59,62,66],[[0,2,74],[2,2,78],[4,4,76]]],[43,[58,62,67],[[0,4,74],[4,4,70]]],[33,A7,[[0,4,69],[4,4,73]]],[38,[57,62,66],[[0,8,74]]]];
function ba(c,out,n,t){
  var B=60/78,e=B/2,k=n%16,b=AN[k],full=n%32>7,r=b[0]<36?b[0]+12:b[0];[0,1,2,3,4,5,6,7].forEach(function(x){koto(c,out,t+x*e,x?b[1][[0,1,2,1][x%4]]:r,x?0.045:0.11)});
  I.bass(c,out,t,r,B*2,0.14);pad(c,out,t,b[1],B*3.8,full?0.045:0.025);sing(c,out,t,e,b,0,function(c,o,t,m,len){if(full){I.strings(c,o,t,m,len,false,0.09)}box(c,o,t,m+12,full?0.05:0.13)});
  if(full){I.drum(c,out,t,0.18);I.drum(c,out,t+5*e,0.1)}if(k===7||k===15)I.bell(c,out,t+B*2,74);return t+4*B;
}
return {
  j1:{n:["The Page That Arrived Too Early","Trang giấy đến quá sớm"],bar:b1,vol:1},j2:{n:["Three Calls","Ba tiếng gọi"],bar:b2,vol:1.9},j3:{n:["What the Mirror Shows","Điều tấm gương cho thấy"],bar:b3,vol:1.75},
  j4:{n:["The Bride Declines","Cô dâu từ chối"],bar:b4,vol:2},j5:{n:["What the Ashes Remember","Điều tro tàn còn nhớ"],bar:b5,vol:1},j6:{n:["He Knew Nothing","Ông không biết gì cả"],bar:b6,vol:2.3},
  j7:{n:["The Wall That Weeps","Bức tường biết khóc"],bar:b7,vol:1.9},j8:{n:["The First and Last Conviction","Bản án đầu tiên và cuối cùng"],bar:b8,vol:1.15},
  trial:{n:["They Speak as One","Đồng thanh một lời"],bar:bt,vol:1.5},answer:{n:["The Answer","Câu trả lời"],bar:ba,vol:1.9}};
});
})();
