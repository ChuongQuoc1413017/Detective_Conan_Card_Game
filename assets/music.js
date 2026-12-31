/* Background music for the games: twelve original pieces written for this site. The Play page:
   "Moonlit Heist" plays from the start: D minor, swing, a short intro, then A A B A twice (vibraphone first, then a reed).
   When a case enters its solution phase the music changes: "One Truth" (heroic) if you got there first, "The Net Closes"
   (threatening) if the opponent did. The other games start with a piece of their own (below: "the pieces of the other games")
   and share those two for the finale.
   There is no sound file: the notes below are played live by the browser (Web Audio), like the effects in fx.js.
   The on/off choice is kept with the other game settings (assets/fx.js): music = null (follows Sound), true or false. */
(function(){
"use strict";
var BPM=126,BEAT0=60/BPM,BEAT=BEAT0,tense=false,style="calm",SWING=0.64,VOLUME=0.4;
/* a bar has 8 swung eighths. Chords: root of the bass, then the notes of the chord (MIDI numbers) */
var CH={
  Dm:[38,[53,57,59,62]],Gm:[43,[53,58,62,65]],Bb:[46,[53,56,62,65]],A7:[45,[55,58,61,64]],Em:[40,[55,58,62,64]],
  C9:[36,[52,58,62,64]],F:[41,[52,57,60,64]],BM:[46,[53,57,62,65]]};
var A_CH=["Dm","Dm","Bb","A7","Dm","Gm","Em","A7"],B_CH=["Gm","C9","F","BM","Em","A7","Dm","A7"];
/* the tune: for each bar, [eighth it starts on, length in eighths, note] */
var A=[
  [[1,1,69],[2,1,68],[3,2,69],[6,2,77]],[[0,3,76],[4,1,74],[5,3,71]],
  [[1,1,70],[2,1,69],[3,2,70],[6,2,80]],[[0,3,79],[4,1,76],[5,3,73]],
  [[0,1,74],[1,1,77],[2,2,81],[5,1,79],[6,2,77]],[[0,2,79],[3,1,77],[4,1,74],[5,3,70]],
  [[1,1,76],[2,1,74],[3,1,70],[4,2,67],[6,2,70]],[[0,2,69],[2,1,73],[3,1,76],[4,4,81]]];
var A_END=A.slice(0,7).concat([[[0,1,73],[1,1,76],[2,5,74]]]);
var B=[
  [[0,4,82],[4,2,81],[6,2,79]],[[0,6,76],[6,2,79]],[[0,4,81],[4,2,79],[6,2,77]],[[0,6,74],[6,1,76],[7,1,77]],
  [[0,3,79],[3,3,77],[6,2,76]],[[0,3,77],[3,3,76],[6,2,73]],
  /* the flourish: up through the chord like a cape thrown open */
  [[0,1,62],[1,1,65],[2,1,69],[3,1,71],[4,1,74],[5,1,77],[6,1,81],[7,1,83]],[[0,3,85],[4,1,81],[5,1,79],[6,1,76],[7,1,73]]];
var BARS=[];
function part(chords,tune,o){chords.forEach(function(c,i){BARS.push({c:c,m:tune?tune[i]:[],lead:o.lead,full:o.full,fill:i===7})})}
part(["Dm","Dm","Dm","A7"],null,{full:0});
[["vibe",1],["reed",2]].forEach(function(v){
  part(A_CH,A,{lead:v[0],full:v[1]});part(A_CH.slice(0,7).concat("Dm"),A_END,{lead:v[0],full:v[1]});
  part(B_CH,B,{lead:"strings",full:2});part(A_CH.slice(0,7).concat("Dm"),A_END,{lead:v[0],full:v[1]});
});

/* "One Truth": straight eighths, sixteen bars. [bass root, chord notes, tune] */
var HERO=[
  [38,[62,65,69],[[0,3,74],[3,1,76],[4,4,77]]],[34,[62,65,70],[[0,3,82],[3,1,81],[4,2,79],[6,2,77]]],
  [41,[60,65,69],[[0,4,81],[4,2,77],[6,2,72]]],[36,[60,64,67],[[0,6,79],[6,1,76],[7,1,77]]],
  [38,[62,65,69],[[0,3,81],[3,1,82],[4,4,81]]],[34,[62,65,70],[[0,3,86],[3,1,84],[4,2,82],[6,2,81]]],
  [43,[62,67,70],[[0,4,82],[4,2,79],[6,2,74]]],[33,[61,64,69],[[0,4,76],[4,4,73]]],
  [34,[62,65,70],[[0,2,74],[2,2,77],[4,4,82]]],[36,[60,64,67],[[0,2,76],[2,2,79],[4,4,84]]],
  [38,[62,65,69],[[0,3,86],[3,1,84],[4,2,81],[6,2,77]]],[41,[60,65,69],[[0,6,84],[6,2,81]]],
  [43,[62,67,70],[[0,3,82],[3,1,81],[4,2,79],[6,2,82]]],[34,[62,65,70],[[0,4,86],[4,2,82],[6,2,77]]],
  [33,[61,64,69],[[0,4,81],[4,4,85]]],[33,[61,64,69],[[0,2,88],[2,2,85],[4,2,81],[6,2,76]]]];
/* "The Net Closes": a creeping bass figure with half steps and the uneasy tritone, eight bars played twice (higher the second time) */
var DANGER=[
  [38,[62,65,68],[]],[38,[62,65,68],[[0,6,62],[6,2,63]]],[38,[62,65,68],[[0,8,68]]],[38,[62,65,69],[[0,4,67],[4,4,63]]],
  [39,[63,66,69],[[0,6,70],[6,2,69]]],[39,[63,67,70],[[0,8,75]]],[37,[61,64,67],[[0,4,73],[4,4,70]]],[37,[61,64,70],[[0,2,76],[2,2,73],[4,4,67]]]];
var CREEP=[0,0,1,0,0,0,6,5];

/* phones get fewer voices: every other trembling note, no extra string or hiss */
var LITE=!!(window.ConanFX&&ConanFX.lite),shiver=0;

/* ---------- instruments ---------- */
function hz(m){return 440*Math.pow(2,(m-69)/12)}
function env(c,out,t,a,peak,d,end){var g=c.createGain();g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setTargetAtTime(0.0001,t+a,d);g.connect(out);return g}
function osc(c,type,f,t,end,to,detune){var o=c.createOscillator();o.type=type;o.frequency.value=f;if(detune)o.detune.value=detune;o.connect(to);o.start(t);o.stop(end);return o}
function low(c,f,to){var l=c.createBiquadFilter();l.type="lowpass";l.frequency.value=f;l.connect(to);return l}
var I={
  bass:function(c,o,t,m,len,vol){var g=env(c,low(c,620,o),t,0.008,vol||0.2,0.16),e=t+Math.min(len,0.5)+0.35;osc(c,"triangle",hz(m),t,e,g);osc(c,"sine",hz(m),t,e,g)},
  vibe:function(c,o,t,m,len){var e=t+len+1.1,g=env(c,o,t,0.004,0.3,0.36),h=env(c,o,t,0.002,0.1,0.07);osc(c,"sine",hz(m),t,e,g);osc(c,"sine",hz(m)*4,t,t+0.5,h)},
  reed:function(c,o,t,m,len){
    var g=c.createGain(),l=low(c,1500,g),e=t+len+0.12;g.connect(o);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.15,t+0.04);g.gain.setValueAtTime(0.15,Math.max(t+0.05,t+len-0.04));g.gain.linearRampToValueAtTime(0.0001,e);
    var a=osc(c,"sawtooth",hz(m),t,e,l),b=osc(c,"square",hz(m),t,e,l,-6);
    if(len>0.4){var v=c.createOscillator(),d=c.createGain();v.frequency.value=5.3;d.gain.setValueAtTime(0,t+0.2);d.gain.linearRampToValueAtTime(14,t+0.45);v.connect(d);d.connect(a.detune);d.connect(b.detune);v.start(t);v.stop(e)}
  },
  strings:function(c,o,t,m,len,soft,vol){
    var g=c.createGain(),l=low(c,soft?900:2300,g),e=t+len+0.25,v=vol||(soft?0.025:0.11);g.connect(o);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+Math.min(0.09,len/2));g.gain.setValueAtTime(v,t+len*0.9);g.gain.linearRampToValueAtTime(0.0001,e);
    [-9,8].forEach(function(d){osc(c,"sawtooth",hz(m),t,e,l,d)});if(!LITE)osc(c,"sawtooth",hz(m-12),t,e,l,3);
  },
  chord:function(c,o,t,notes){var l=low(c,1300,o);notes.forEach(function(m){osc(c,"triangle",hz(m),t,t+0.5,env(c,l,t,0.006,0.055,0.09))})},
  drum:function(c,o,t,vol){var g=env(c,o,t,0.004,vol||0.34,0.07),x=osc(c,"sine",110,t,t+0.4,g);x.frequency.exponentialRampToValueAtTime(46,t+0.12)},
  brass:function(c,o,t,m,len,vol){
    var g=c.createGain(),l=c.createBiquadFilter(),e=t+len+0.14,v=vol||0.1;l.type="lowpass";l.Q.value=1;l.connect(g);g.connect(o);
    l.frequency.setValueAtTime(420,t);l.frequency.linearRampToValueAtTime(2300,t+0.07);l.frequency.setTargetAtTime(1250,t+0.07,0.16);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(v,t+0.035);g.gain.setValueAtTime(v,Math.max(t+0.04,t+len-0.03));g.gain.linearRampToValueAtTime(0.0001,e);
    [-7,6].forEach(function(d){osc(c,"sawtooth",hz(m),t,e,l,d)});
  },
  taiko:function(c,o,t,v){var g=env(c,o,t,0.004,v,0.15),x=osc(c,"sine",92,t,t+0.9,g);x.frequency.exponentialRampToValueAtTime(38,t+0.18);I.noise(c,o,t,v*0.22,0.03,"lowpass",420)},
  crash:function(c,o,t,v){I.noise(c,o,t,v,0.16,"highpass",4200)},
  bell:function(c,o,t,m){[[1,0.16,0.9],[2.02,0.07,0.6],[2.76,0.06,0.4],[5.4,0.025,0.15]].forEach(function(p){osc(c,"sine",hz(m)*p[0],t,t+3.4,env(c,o,t,0.004,p[1],p[2]))})},
  tremolo:function(c,o,t,m){if(LITE&&shiver++%2)return;osc(c,"sawtooth",hz(m),t,t+0.16,env(c,low(c,950,o),t,0.01,0.045,0.03))},
  noise:function(c,o,t,peak,d,type,f){
    if(LITE&&peak<0.04)return;
    if(!c._noise){var n=c.sampleRate,b=c.createBuffer(1,n,c.sampleRate),x=b.getChannelData(0);for(var i=0;i<n;i++)x[i]=Math.random()*2-1;c._noise=b}
    var s=c.createBufferSource(),q=c.createBiquadFilter();s.buffer=c._noise;q.type=type;q.frequency.value=f;q.Q.value=type==="bandpass"?2.5:0.7;s.connect(q);q.connect(env(c,o,t,0.002,peak,d));s.loop=true;s.start(t,Math.random()*0.9);s.stop(t+Math.max(0.3,d*7));
  }
};
/* when an eighth is played: the second of each pair comes late, which makes it swing */
function at(e){return ((e>>1)+(e%2?SWING:0))*BEAT}
/* each of these plays bar number n (it goes round) of its piece, starting at time t, and returns when the next bar starts.
   tense: someone is one evidence card away from solving the case; the piece gets faster, with a ticking clock on top */
function ticks(c,out,t){for(var i=0;i<8;i++)I.noise(c,out,t+i*BEAT/2,i%2?0.05:0.08,0.012,"bandpass",i%2?3200:4200)}
function calmBar(c,out,n,t){
  BEAT=BEAT0*(tense?0.91:1);
  var b=BARS[n%BARS.length],next=BARS[(n+1)%BARS.length],ch=CH[b.c],r=ch[0],to=CH[next.c][0],i;
  /* walking bass: root, chord notes, then a half step above or below the next root */
  var third=ch[1].find(function(m){var d=(m-r)%12;return d===3||d===4})||r+7,walk=[r,r+(third-r)%12,r+7,to+(to>r?-1:1)];
  if(b.c==="Em")walk[2]=r+6;
  for(i=0;i<4;i++)I.bass(c,out,t+i*BEAT,walk[i],BEAT);
  /* finger snaps on 2 and 4, brushes, off-beat chords */
  [1,3].forEach(function(k){I.noise(c,out,t+k*BEAT,0.16,0.025,"bandpass",2300)});
  var full=Math.max(b.full,tense?2:0);
  if(tense){
    ticks(c,out,t);for(i=0;i<4;i++)I.drum(c,out,t+i*BEAT);
    for(i=0;i<16;i++)I.tremolo(c,out,t+i*BEAT/4,ch[1][i%8<4?0:1]);
  }
  if(full)for(i=0;i<8;i++)if(i%2===0||i%4===3)I.noise(c,out,t+at(i),i%4===2?0.05:0.03,0.03,"highpass",6500);
  if(full)[1,n%2?6:5].forEach(function(e){I.chord(c,out,t+at(e),ch[1])});
  if(full>1&&b.lead!=="strings")I.strings(c,out,t,ch[1][3]+(n%2?0:12)-12,BEAT*3.6,true);
  if(b.fill)[5,6,7].forEach(function(e){I.noise(c,out,t+at(e),0.05+0.03*(e-5),0.04,"bandpass",900)});
  b.m.forEach(function(x){var s=at(x[0]);I[b.lead](c,out,t+s,x[2],Math.max(0.12,(x[0]+x[1]>=8?4*BEAT:at(x[0]+x[1]))-s-0.03))});
  return t+4*BEAT;
}

function heroBar(c,out,n,t){
  BEAT=60/(tense?148:138);
  var k=n%HERO.length,b=HERO[k],e=BEAT/2,i,second=n%(HERO.length*2)>=HERO.length;
  /* galloping bass, running strings, drums with a backbeat */
  for(i=0;i<8;i++)I.bass(c,out,t+i*e,b[0]+(i%2?12:0),e*0.8,0.085);
  for(i=0;i<16;i++)I.tremolo(c,out,t+i*e/2,b[1][[0,1,2,1][i%4]]+(second?12:0));
  [0,1.5,2].forEach(function(x){I.drum(c,out,t+x*BEAT,0.24)});if(tense)I.drum(c,out,t+3.5*BEAT,0.24);
  [1,3].forEach(function(x){I.noise(c,out,t+x*BEAT,0.17,0.05,"bandpass",1500);I.noise(c,out,t+x*BEAT,0.07,0.05,"highpass",5200)});
  for(i=0;i<8;i++)I.noise(c,out,t+i*e,0.03,0.02,"highpass",7500);
  if(k%4===0)I.crash(c,out,t,0.13);
  if(k===7||k===15)for(i=0;i<4;i++)I.taiko(c,out,t+(3+i/4)*BEAT,0.18+i*0.06);
  [0,k%2?3:4].forEach(function(x){b[1].forEach(function(m){I.brass(c,out,t+x*e,m,e*0.9,0.034)})});
  b[2].forEach(function(x){var len=x[1]*e-0.03;I.strings(c,out,t+x[0]*e,x[2],len,false,0.17);I.brass(c,out,t+x[0]*e,x[2]-12,len,second?0.17:0.12)});
  if(tense)ticks(c,out,t);
  return t+4*BEAT;
}
function dangerBar(c,out,n,t){
  BEAT=60/(tense?122:108);
  var k=n%DANGER.length,b=DANGER[k],e=BEAT/2,i,high=n%(DANGER.length*2)>=DANGER.length;
  for(i=0;i<8;i++){I.bass(c,out,t+i*e,b[0]+CREEP[i],e*0.9,0.1);I.brass(c,out,t+i*e,b[0]+CREEP[i],e*0.55,0.07)}
  /* a heartbeat, a tolling bell, strings that will not settle */
  I.taiko(c,out,t,0.32);I.taiko(c,out,t+0.32*BEAT,0.2);I.taiko(c,out,t+2*BEAT,0.32);I.taiko(c,out,t+2.32*BEAT,0.2);
  if(k%4===0)I.bell(c,out,t,50);
  for(i=0;i<16;i++)I.tremolo(c,out,t+i*e/2,b[1][i%2?2:(i%8<4?0:1)]+(high?12:0));
  if(k%4===3)[0,3,6].forEach(function(x){b[1].forEach(function(m){I.brass(c,out,t+x*e,m,e*0.7,0.05)});I.crash(c,out,t+x*e,0.06)});
  b[2].forEach(function(x){var len=x[1]*e-0.04;I.brass(c,out,t+x[0]*e,x[2],len,0.2);if(high)I.strings(c,out,t+x[0]*e,x[2]+12,len,false,0.12)});
  if(tense){ticks(c,out,t);[1,3].forEach(function(x){I.taiko(c,out,t+x*BEAT,0.24)})}
  return t+4*BEAT;
}

/* ---------- the pieces of the other games ----------
   Each is a list of bars: [bass note, chord, tune]; the tune as above: [eighth it starts on, length in eighths, note]. */
function up(bars,k){return bars.map(function(b){return [b[0]+k,b[1].map(function(m){return m+k}),b[2].map(function(x){return [x[0],x[1],x[2]+k]})]})}
/* plays one bar's tune on an instrument: e = length of an eighth, k = moved by so many half steps */
function sing(c,out,t,e,b,k,f){b[2].forEach(function(x){f(c,out,t+x[0]*e,x[2]+k,x[1]*e-0.03)})}
/* a soft tone, and the same tone coming back twice from far away */
function echo(c,out,t,m,len,vol,gap,type){(LITE?[1,0.35]:[1,0.42,0.18]).forEach(function(v,i){osc(c,type||"sine",hz(m),t+i*gap,t+i*gap+len+0.9,env(c,out,t+i*gap,0.012,vol*v,0.1+len*0.35))})}
function box(c,out,t,m,vol){var v=vol||0.2;osc(c,"sine",hz(m),t,t+1.5,env(c,out,t,0.003,v,0.3));osc(c,"sine",hz(m)*3.01,t,t+0.5,env(c,out,t,0.002,v*0.3,0.08))}
function koto(c,out,t,m,vol){var l=low(c,2600,out),g=env(c,l,t,0.003,vol,0.2),o=osc(c,"sawtooth",hz(m),t,t+1.3,g);o.detune.setValueAtTime(28,t);o.detune.linearRampToValueAtTime(0,t+0.07)}

/* "The Locked Manor" (Cluedo): a waltz in G minor for music box, plucked strings and a clock */
var MANOR=[
  [43,[58,62,67],[[0,4,74],[4,1,73],[5,1,74]]],[43,[58,62,67],[[0,4,70],[4,2,67]]],[36,[60,63,67],[[0,4,75],[4,1,74],[5,1,75]]],[36,[60,63,67],[[0,4,72],[4,2,67]]],
  [38,[60,66,69],[[0,2,75],[2,2,74],[4,2,72]]],[38,[60,66,69],[[0,4,69],[4,2,66]]],[43,[58,62,67],[[0,2,67],[2,2,70],[4,2,74]]],[43,[58,62,67],[[0,6,79]]],
  [39,[58,63,67],[[0,4,79],[4,1,77],[5,1,75]]],[46,[58,62,65],[[0,4,74],[4,2,70]]],[36,[60,63,67],[[0,4,75],[4,1,74],[5,1,72]]],[43,[58,62,67],[[0,4,70],[4,2,67]]],
  [44,[60,63,68],[[0,2,68],[2,2,72],[4,2,75]]],[38,[60,66,69],[[0,4,74],[4,2,78]]],[43,[58,62,67],[[0,4,79],[4,1,78],[5,1,79]]],[43,[58,62,67],[[0,6,67]]]];
function manorBar(c,out,n,t){
  var B=60/126,k=n%16,b=MANOR[k],e=B/2,second=n%32>15,i;
  I.bass(c,out,t,b[0],B,0.24);[1,2].forEach(function(x){b[1].forEach(function(m){osc(c,"triangle",hz(m),t+x*B,t+x*B+0.35,env(c,out,t+x*B,0.004,0.055,0.06))})});
  for(i=0;i<3;i++)I.noise(c,out,t+i*B,i?0.045:0.08,0.012,"bandpass",i?3000:2100);
  sing(c,out,t,e,b,second?0:12,function(c,o,t,m,len){if(second)I.reed(c,o,t,m,len);else box(c,o,t,m,0.24)});
  if(second){for(i=0;i<6;i++)box(c,out,t+i*e,b[1][i%3]+24,0.05);I.strings(c,out,t,b[1][0]+12,B*2.9,true,0.035)}
  if(k===0)I.bell(c,out,t,55);
  return t+3*B;
}

/* "Between Worlds" (Multiverse): glassy tones that echo; every eight bars the whole piece steps into another key, like a jump to another world */
var W1=[
  [41,[60,64,69,72],[[0,3,76],[3,3,72],[6,2,74]]],[43,[59,62,67,74],[[0,6,74],[6,2,71]]],[45,[60,64,69,76],[[0,3,72],[3,3,76],[6,2,81]]],[40,[59,64,67,74],[[0,8,79]]],
  [41,[60,64,69,72],[[0,3,81],[3,3,79],[6,2,76]]],[43,[59,62,67,74],[[0,4,74],[4,4,79]]],[45,[60,64,69,76],[[0,4,76],[4,2,74],[6,2,72]]],[40,[59,64,67,71],[[0,8,71]]]];
var WORLDS=W1.concat(up(W1,3),W1,up(W1,-2));
function worldsBar(c,out,n,t){
  var B=60/104,e=B/2,b=WORLDS[n%32],i,big=n%32>7;
  I.bass(c,out,t,b[0],B*2,0.2);I.bass(c,out,t+2.5*B,b[0]+7,B,0.14);
  I.strings(c,out,t,b[1][0],B*3.8,true,0.045);I.strings(c,out,t,b[1][2],B*3.8,true,0.04);
  for(i=0;i<(LITE?8:16);i++)osc(c,"triangle",hz(b[1][[0,2,1,3][i%4]]+(i%8>3?12:0)),t+i*(LITE?e:e/2),t+i*(LITE?e:e/2)+0.4,env(c,out,t+i*(LITE?e:e/2),0.004,i%4?0.05:0.075,0.07));
  sing(c,out,t,e,b,0,function(c,o,t,m,len){echo(c,o,t,m,len,0.22,e*1.5)});
  if(big){I.drum(c,out,t,0.26);I.drum(c,out,t+2*B,0.22);for(i=1;i<8;i+=2)I.noise(c,out,t+i*e,0.05,0.025,"highpass",7000)}
  if(n%8===0){I.crash(c,out,t,0.08);[0,1,2,3].forEach(function(x){echo(c,out,t+x*e/2,b[1][x]+24,0.1,0.06,e)})}
  return t+4*B;
}

/* "Masters of Deduction" (Battle Royale): a march in C minor for drums, running strings and brass */
var DUEL=[
  [36,[60,63,67],[[0,3,72],[3,1,74],[4,4,75]]],[36,[60,63,67],[[0,2,79],[2,2,75],[4,4,72]]],[32,[60,63,68],[[0,3,80],[3,1,79],[4,4,75]]],[34,[58,62,65],[[0,4,77],[4,4,74]]],
  [36,[60,63,67],[[0,3,72],[3,1,74],[4,4,75]]],[36,[60,63,67],[[0,2,79],[2,2,84],[4,4,82]]],[41,[60,65,68],[[0,3,80],[3,1,79],[4,2,77],[6,2,80]]],[43,[59,62,67],[[0,8,79]]],
  [32,[60,63,68],[[0,4,84],[4,4,80]]],[34,[58,62,65],[[0,4,82],[4,4,77]]],[36,[60,63,67],[[0,3,79],[3,1,77],[4,4,75]]],[39,[58,63,67],[[0,6,82],[6,2,79]]],
  [41,[60,65,68],[[0,4,80],[4,4,84]]],[32,[60,63,68],[[0,3,87],[3,1,84],[4,4,80]]],[43,[59,62,67],[[0,4,79],[4,4,83]]],[43,[59,62,67],[[0,8,86]]]];
function duelBar(c,out,n,t){
  var B=60/132,e=B/2,k=n%16,b=DUEL[k],i,second=n%32>15;
  [0,1.5,2,3].forEach(function(x){I.bass(c,out,t+x*B,b[0]+(b[0]<36?12:0),B*0.7,0.18)});
  for(i=0;i<8;i++)I.strings(c,out,t+i*e,b[1][[0,2,1,2][i%4]],e*0.55,false,0.04);
  I.taiko(c,out,t,0.36);I.taiko(c,out,t+1.5*B,0.2);I.taiko(c,out,t+2*B,0.3);
  /* a snare that marches */
  [1,1.5,2.5,3,3.25,3.5,3.75].forEach(function(x){I.noise(c,out,t+x*B,x%2===1?0.13:0.05,0.04,"bandpass",1900)});
  if(k%4===3)[2,2.5,3,3.5].forEach(function(x,i){I.taiko(c,out,t+x*B,0.14+i*0.05)});
  if(k%8===0)I.crash(c,out,t,0.11);
  sing(c,out,t,e,b,-12,function(c,o,t,m,len){I.brass(c,o,t,m,len,0.17)});
  if(second)sing(c,out,t,e,b,0,function(c,o,t,m,len){I.strings(c,o,t,m,len,false,0.1)});
  return t+4*B;
}

/* "Five Against Five" (the ultimate battles): E minor with a dark F next to it; low brass asks, high strings answer */
var FIVE=[
  [40,[59,64,67],[[0,3,64],[3,1,65],[4,4,64]]],[40,[59,64,67],[[0,2,76],[2,2,79],[4,4,83]]],[41,[60,65,69],[[0,3,65],[3,1,67],[4,4,69]]],[40,[59,64,67],[[0,2,83],[2,2,81],[4,4,79]]],
  [40,[59,64,67],[[0,3,64],[3,1,65],[4,4,67]]],[43,[59,62,67],[[0,2,79],[2,2,83],[4,4,86]]],[45,[60,64,69],[[0,3,69],[3,1,71],[4,4,72]]],[47,[59,63,66],[[0,4,83],[4,4,87]]],
  [36,[60,64,67],[[0,4,79],[4,2,76],[6,2,79]]],[38,[62,66,69],[[0,4,81],[4,2,78],[6,2,81]]],[40,[59,64,67],[[0,6,83],[6,2,79]]],[40,[59,64,67],[[0,2,76],[2,2,78],[4,4,79]]],
  [41,[60,65,69],[[0,4,84],[4,4,81]]],[45,[60,64,69],[[0,4,84],[4,2,83],[6,2,81]]],[47,[59,63,66],[[0,4,83],[4,4,78]]],[47,[59,63,66],[[0,2,83],[2,2,87],[4,4,90]]]];
function fiveBar(c,out,n,t){
  var B=60/152,e=B/2,k=n%16,b=FIVE[k],i,talk=k<8;
  for(i=0;i<8;i++)I.bass(c,out,t+i*e,b[0]+(i===3||i===6?12:0),e*0.8,0.13);
  for(i=0;i<16;i++)I.tremolo(c,out,t+i*e/2,b[1][[0,1,2,1][i%4]]+12);
  [0,0.75,2,2.75].forEach(function(x){I.taiko(c,out,t+x*B,x%2?0.2:0.32)});
  [1,3].forEach(function(x){I.noise(c,out,t+x*B,0.16,0.05,"bandpass",1500)});for(i=0;i<8;i++)I.noise(c,out,t+i*e,0.04,0.02,"highpass",7500);
  if(k%4===0)I.crash(c,out,t,0.12);if(k===0)I.bell(c,out,t,40);
  /* a dark choir under everything */
  b[1].forEach(function(m){I.strings(c,out,t,m-12,B*3.8,true,0.045)});
  if(talk&&k%2===0)sing(c,out,t,e,b,-12,function(c,o,t,m,len){I.brass(c,o,t,m,len,0.2);I.brass(c,o,t,m+7,len,0.08)});
  else sing(c,out,t,e,b,0,function(c,o,t,m,len){I.strings(c,o,t,m,len,false,0.14);if(!talk)I.brass(c,o,t,m-12,len,0.13)});
  if(k===7||k===15)for(i=0;i<8;i++)I.taiko(c,out,t+(2+i/4)*B,0.12+i*0.03);
  return t+4*B;
}

/* "Beika After Dark": slow night jazz in A minor, a reed over brushes and rain */
var NOIR=[
  [45,[60,64,67,71],[[1,1,64],[2,1,67],[3,3,71],[6,2,69]]],[45,[60,64,67,71],[[0,5,64]]],[41,[57,60,63,67],[[1,1,63],[2,1,67],[3,3,72],[6,2,69]]],[40,[56,62,65,68],[[0,5,68]]],
  [45,[60,64,67,71],[[1,1,64],[2,1,69],[3,3,76],[6,2,74]]],[38,[53,57,60,64],[[0,3,72],[3,1,69],[4,3,65]]],[47,[57,62,65,69],[[0,2,74],[2,1,72],[3,3,69],[6,2,65]]],[40,[56,62,65,68],[[0,6,64]]],
  [38,[53,57,60,64],[[0,4,77],[4,2,76],[6,2,74]]],[43,[59,62,65,69],[[0,6,71]]],[36,[59,64,67,71],[[0,4,76],[4,2,74],[6,2,71]]],[41,[57,60,64,67],[[0,6,69]]],
  [47,[57,62,65,69],[[1,1,65],[2,1,69],[3,2,74],[5,3,72]]],[40,[56,62,65,68],[[0,3,71],[3,1,68],[4,4,64]]],[45,[60,64,67,71],[[0,8,69]]],[40,[56,62,65,68],[]]];
function noirBar(c,out,n,t){
  BEAT=60/84;var k=n%16,b=NOIR[k],to=NOIR[(k+1)%16][0],r=b[0],i,second=n%32>15;
  [r,r+7,r+12,to+(to>r?-1:1)].forEach(function(m,i){I.bass(c,out,t+i*BEAT,m,BEAT,0.2)});
  for(i=0;i<4;i++){I.noise(c,out,t+i*BEAT,i%2?0.09:0.045,0.09,"highpass",5200);if(i%2)I.noise(c,out,t+at(i*2+1),0.04,0.04,"highpass",6000)}
  /* rain on the window */
  for(i=0;i<(LITE?3:7);i++)I.noise(c,out,t+Math.random()*4*BEAT,0.045,0.01,"bandpass",2500+Math.random()*3500);
  [1,k%2?6:5].forEach(function(x){b[1].forEach(function(m){osc(c,"sine",hz(m),t+at(x),t+at(x)+1.4,env(c,out,t+at(x),0.006,0.05,0.25))})});
  b[2].forEach(function(x){var s=at(x[0]),len=Math.max(0.12,(x[0]+x[1]>=8?4*BEAT:at(x[0]+x[1]))-s-0.04);I[second&&k<8?"vibe":"reed"](c,out,t+s,x[2]-(second&&k<8?0:12),len)});
  if(k===15)[62,65,68,71,74].forEach(function(m,i){I.vibe(c,out,t+at(i+2),m,0.4)});
  return t+4*BEAT;
}

/* "One Case, Three Times": one tune, three times. Past: a koto and a music box. Present: a small band. Future: machines.
   When you go to another time the tune carries on from the same bar. */
var TIMES=[
  [38,[57,62,65],[[0,2,69],[2,2,74],[4,4,77]]],[34,[58,62,65],[[0,3,77],[3,1,74],[4,4,70]]],[41,[57,60,65],[[0,2,69],[2,2,72],[4,4,77]]],[36,[55,60,64],[[0,3,79],[3,1,77],[4,4,76]]],
  [43,[58,62,67],[[0,2,74],[2,2,79],[4,4,82]]],[38,[57,62,65],[[0,3,81],[3,1,79],[4,4,77]]],[40,[58,62,67],[[0,2,76],[2,2,79],[4,2,82],[6,2,79]]],[33,[57,61,64],[[0,4,81],[4,4,73]]],
  [34,[58,62,65],[[0,4,82],[4,2,81],[6,2,77]]],[36,[55,60,64],[[0,4,79],[4,2,77],[6,2,76]]],[33,[57,60,64],[[0,4,76],[4,2,72],[6,2,69]]],[38,[57,62,65],[[0,8,74]]],
  [43,[58,62,67],[[0,2,70],[2,2,74],[4,4,79]]],[34,[58,62,65],[[0,2,77],[2,2,82],[4,4,86]]],[33,[57,61,64],[[0,4,85],[4,4,81]]],[33,[57,61,64],[[0,8,76]]]];
function deep(m){return m<36?m+12:m}
function pastBar(c,out,n,t){
  var B=60/88,e=B/2,k=n%16,b=TIMES[k],i,r=deep(b[0]);
  [0,1,2,1,2,1,0,1].forEach(function(x,i){koto(c,out,t+i*e,i?b[1][x]:r+12,i?0.07:0.15)});
  sing(c,out,t,e,b,0,function(c,o,t,m,len){box(c,o,t,m+12,0.2);koto(c,o,t,m,0.12)});
  I.bass(c,out,t,r,B*2,0.16);for(i=0;i<4;i++)I.noise(c,out,t+i*B,i%2?0.05:0.08,0.014,"bandpass",i%2?1500:2100);
  if(n%32>15)I.strings(c,out,t,b[1][2],B*3.8,true,0.04);if(k%8===0)I.bell(c,out,t,50);
  return t+4*B;
}
function presentBar(c,out,n,t){
  var B=60/108,e=B/2,k=n%16,b=TIMES[k],i,r=deep(b[0]),second=n%32>15;
  [0,1.5,2,3.5].forEach(function(x){I.bass(c,out,t+x*B,r+(x===3.5?7:0),B,0.2)});
  I.drum(c,out,t,0.28);I.drum(c,out,t+2.5*B,0.2);[1,3].forEach(function(x){I.noise(c,out,t+x*B,0.13,0.04,"bandpass",1800)});for(i=0;i<8;i++)I.noise(c,out,t+i*e,i%2?0.045:0.03,0.02,"highpass",7000);
  [1,3,6].forEach(function(x){I.chord(c,out,t+x*e,b[1])});I.strings(c,out,t,b[1][1],B*3.8,true,0.04);
  sing(c,out,t,e,b,0,function(c,o,t,m,len){if(second){I.strings(c,o,t,m,len,false,0.12);I.reed(c,o,t,m-12,len)}else I.vibe(c,o,t,m,len)});
  return t+4*B;
}
function futureBar(c,out,n,t){
  var B=60/120,e=B/2,k=n%16,b=TIMES[k],i,r=deep(b[0]);
  for(i=0;i<4;i++){I.drum(c,out,t+i*B,0.26);I.noise(c,out,t+(i+0.5)*B,0.06,0.03,"highpass",7500)}
  for(i=0;i<8;i++)osc(c,"square",hz(r+(i%4===3?12:0)),t+i*e,t+i*e+0.3,env(c,low(c,480,out),t+i*e,0.005,0.1,0.06));
  for(i=0;i<(LITE?8:16);i++)osc(c,"square",hz(b[1][i%3]+(i%6>2?24:12)),t+i*(LITE?e:e/2),t+i*(LITE?e:e/2)+0.2,env(c,low(c,2200,out),t+i*(LITE?e:e/2),0.003,0.025,0.04));
  I.strings(c,out,t,b[1][0],B*3.8,true,0.045);I.strings(c,out,t,b[1][2],B*3.8,true,0.045);
  sing(c,out,t,e,b,0,function(c,o,t,m,len){echo(c,low(c,2600,o),t,m,len,0.12,e*1.5,"sawtooth")});
  if(k%8===0)I.crash(c,out,t,0.08);
  return t+4*B;
}
/* "The Open Casebook" (The Beika Casebook): somebody thinking aloud. Plucked strings on tiptoe, a questioning reed, room to read */
var CASEB=[
  [38,[57,62,65],[[1,1,69],[2,1,70],[3,3,69]]],[38,[57,62,65],[[1,1,69],[2,1,70],[3,2,74],[6,2,69]]],[43,[58,62,67],[[1,1,70],[2,1,72],[3,3,70]]],[45,[57,61,64],[[0,2,69],[2,2,73],[4,3,76]]],
  [34,[58,62,65],[[1,1,77],[2,1,76],[3,3,74]]],[41,[57,60,65],[[1,1,72],[2,1,74],[3,3,69]]],[40,[58,62,67],[[0,2,70],[2,2,67],[4,2,64]]],[45,[57,61,64],[[0,6,69]]],
  [43,[58,62,67],[[0,4,74],[4,2,70],[6,2,67]]],[36,[58,60,64],[[0,4,72],[4,2,70],[6,2,64]]],[41,[57,60,65],[[0,4,69],[4,2,72],[6,2,77]]],[34,[58,62,65],[[0,6,74]]],
  [40,[58,62,67],[[1,1,67],[2,1,70],[3,2,76],[5,2,74]]],[45,[57,61,64],[[0,2,73],[2,2,69],[4,3,64]]],[38,[57,62,65],[[0,6,62]]],[38,[57,62,65],[]]];
function casebBar(c,out,n,t){
  var B=60/96,e=B/2,k=n%16,b=CASEB[k],r=deep(b[0]),second=n%32>15,i;
  [[0,r],[2,r+7],[4,r+12],[6,r+7]].forEach(function(x){koto(c,out,t+x[0]*e,x[1],0.13);I.bass(c,out,t+x[0]*e,x[1],e,0.09)});
  [1,3,5,7].forEach(function(x,i){box(c,out,t+x*e,b[1][i%3]+12,0.035)});
  for(i=0;i<4;i++)I.noise(c,out,t+i*B,i%2?0.07:0.03,0.02,"bandpass",i%2?2400:1500);
  sing(c,out,t,e,b,second?0:-12,function(c,o,t,m,len){if(second)I.vibe(c,o,t,m,len);else I.reed(c,o,t,m,len)});
  if(k>7)I.strings(c,out,t,b[1][1],B*3.8,true,0.035);
  if(k===15)[74,77,81,86].forEach(function(m,i){box(c,out,t+(2+i/2)*B,m,0.12)});
  return t+4*B;
}
/* The Beika Casebook by the sea: a slow swell of low strings, a tune that keeps losing its way in half steps, and something that answers from below */
var DEEP=[[26,[57,62,65],[[0,3,69],[4,3,68]]],[26,[56,62,65],[[1,5,65]]],[27,[58,63,66],[[0,3,70],[4,3,69]]],[27,[57,63,66],[]],[24,[55,60,63],[[0,2,67],[3,2,66],[6,2,63]]],[24,[54,60,63],[[2,5,62]]],[26,[57,62,65],[[0,6,61]]],[25,[56,61,64],[]]];
function deepBar(c,out,n,t){
  var B=60/50,k=n%8,b=DEEP[k],i,far=n%16>7;
  [0,2].forEach(function(x,i){osc(c,"sine",hz(b[0]+12)*(i?1.006:1),t,t+4*B,env(c,out,t,1.4,0.16,4*B-0.2))});
  I.strings(c,out,t,b[1][0],B*3.9,true,0.05);I.strings(c,out,t+B,b[1][2],B*2.8,true,0.03);
  /* the tide */
  for(i=0;i<(LITE?2:5);i++)I.noise(c,out,t+(0.4+i*0.55)*B,0.9,0.012+0.006*Math.sin(i),"bandpass",500+i*160);
  b[2].forEach(function(x){(far?I.reed:I.vibe)(c,out,t+x[0]*B/2,x[2]-(far?12:0),x[1]*B/2)});
  if(k===3||k===7){box(c,out,t+B,b[1][1]+24,0.06);box(c,out,t+2.5*B,b[1][1]+23,0.05)}
  if(k===7)I.bass(c,out,t+3*B,b[0]+12,B,0.2);
  return t+4*B;
}
/* Murder in a Dream: a music box that never quite winds down. The left hand rocks, the tune forgets its last note, and something hums below */
var LULL=[[45,[57,60,64],[[0,2,76],[2,1,72],[3,3,69]]],[41,[57,60,65],[[0,2,77],[2,1,72],[3,3,69]]],[43,[55,59,62],[[0,2,74],[2,1,71],[3,3,67]]],[40,[56,59,64],[[0,3,71],[3,3,68]]],[45,[57,60,64],[[0,2,76],[2,1,79],[3,3,81]]],[38,[57,62,65],[[0,2,77],[2,1,74],[3,3,69]]],[40,[56,59,62],[[0,2,71],[2,1,74],[3,2,68]]],[45,[57,60,63],[]]];
function lullBar(c,out,n,t){
  var B=60/76,e=B/2,k=n%8,b=LULL[k],slow=k===7?1.18:1,r=deep(b[0]);
  [0,1,2,1,2,1].forEach(function(x,i){box(c,out,t+i*e*slow,b[1][x],i?0.05:0.08)});
  b[2].forEach(function(x){box(c,out,t+x[0]*e,x[2]+(n%16>7&&x[0]>2?-1:0),0.13);if(n%32>15)I.vibe(c,out,t+x[0]*e,x[2]-12,x[1]*e)});
  osc(c,"sine",hz(r),t,t+3*B*slow,env(c,out,t,0.5,0.11,3*B*slow-0.1));I.strings(c,out,t,b[1][k%3],B*2.9,true,0.03);
  I.noise(c,out,t+0.2*B,0.8,0.01,"bandpass",420);if(k===7)I.bell(c,out,t+2*B,52);
  return t+3*B*slow;
}
/* what each piece is called */
var TITLE={calm:["Moonlit Heist","Phi vụ dưới trăng"],hero:["One Truth","Một sự thật"],danger:["The Net Closes","Vòng vây khép lại"],manor:["The Locked Manor","Dinh thự khóa kín"],
  worlds:["Between Worlds","Giữa các thế giới"],duel:["Masters of Deduction","Bậc thầy suy luận"],ultimate:["Five Against Five","Năm đấu năm"],noir:["Beika After Dark","Beika khi đêm xuống"],
  past:["One Case, Three Times: Past","Một vụ án, ba thời đại: Quá khứ"],present:["One Case, Three Times: Present","Một vụ án, ba thời đại: Hiện tại"],future:["One Case, Three Times: Future","Một vụ án, ba thời đại: Tương lai"],casebook:["The Open Casebook","Cuốn sổ vụ án"],lull:["The Sandman's Lullaby","Khúc hát ru của Người Cát"],deep:["What the Tide Sings","Khúc hát của thủy triều"]};
var PLAY={calm:calmBar,hero:heroBar,danger:dangerBar,manor:manorBar,worlds:worldsBar,duel:duelBar,ultimate:fiveBar,noir:noirBar,past:pastBar,present:presentBar,future:futureBar,casebook:casebBar,deep:deepBar,lull:lullBar};
/* evens out how loud the pieces are next to each other */
var LEVEL={manor:1.05,worlds:1.45,noir:1.15,past:2.1,future:2,casebook:1.4,lull:2.5};
function hard(s){return s==="hero"||s==="danger"||s==="trial"}
function era(s){return s==="past"||s==="present"||s==="future"}

/* ---------- playing it ---------- */
var AC=null,bus=null,master=null,timer=null,n=0,nextT=0,playing=false;
/* everything goes through a gentle limiter, so chords and tune together never crackle */
function output(c,vol){var g=c.createGain(),k=c.createDynamicsCompressor();g.gain.value=vol;k.threshold.value=-10;k.ratio.value=4;g.connect(k);k.connect(c===AC&&master?master:c.destination);return g}
/* the music volume from the settings; it changes at once, also in the middle of a bar */
function loud(){var F=window.ConanFX;return F&&F.gain?F.gain("volMusic"):1}
function level(){return VOLUME*(LEVEL[style]||1)}
function tick(){if(!AC||AC.state!=="running")return;if(nextT<AC.currentTime)nextT=AC.currentTime+0.08;while(nextT<AC.currentTime+1.2)nextT=PLAY[style](AC,bus,n++,nextT)}
/* cuts to another piece at once: what was already planned fades out, a hit marks the change, the new piece starts at its first bar */
function cut(to){
  var same=era(style)&&era(to),at0=n;style=to;n=same?at0:0;if(!AC||AC.state!=="running"){nextT=0;return}
  var t=AC.currentTime,old=bus;old.gain.cancelScheduledValues(t);old.gain.setTargetAtTime(0.0001,t,0.07);setTimeout(function(){old.disconnect()},900);
  bus=output(AC,level());
  if(hard(to)){I.taiko(AC,bus,t+0.05,0.6);I.crash(AC,bus,t+0.05,0.2);I.bell(AC,bus,t+0.05,to==="hero"?62:38)}
  nextT=t+(hard(to)?0.85:0.5);tick();
}
/* browsers allow sound only after a click or key press; until then the music waits */
/* also after a phone call or a locked screen, when the phone has interrupted the sound */
function wake(){if(playing&&AC&&AC.state!=="running"&&!document.hidden)AC.resume().then(tick,function(){})}
function shared(){try{return window.ConanFX&&ConanFX.audio?ConanFX.audio():null}catch(e){return null}}
function start(){
  var C=window.AudioContext||window.webkitAudioContext;if(playing||!C)return;
  playing=true;n=0;nextT=0;AC=shared()||new C();master=AC.createGain();master.gain.value=loud();master.connect(AC.destination);bus=output(AC,0.0001);bus.gain.linearRampToValueAtTime(level(),AC.currentTime+0.8);
  timer=setInterval(tick,250);wake();tick();
}
function stop(){
  if(!playing)return;playing=false;clearInterval(timer);
  var c=AC,b=bus,g=bus.gain,w=master;AC=bus=master=null;
  try{g.cancelScheduledValues(c.currentTime);g.setTargetAtTime(0.0001,c.currentTime,0.12)}catch(e){}
  /* the sound engine is shared with the effects (phones allow only a few), so it stays open */
  setTimeout(function(){try{b.disconnect();w.disconnect();if(c!==shared())c.close()}catch(e){}},700);
}
["pointerdown","keydown"].forEach(function(k){document.addEventListener(k,wake,true)});
/* silent while the tab is in the background */
document.addEventListener("visibilitychange",function(){if(!playing)return;if(document.hidden)AC.suspend();else wake()});
/* S: the game's settings */
function wanted(S){return S.music===null||S.music===undefined?!!S.sound:!!S.music}
window.ConanMusic={wanted:wanted,
  /* pieces from another file (music-journey.js): make is given the instruments and answers {name: {n: title, bar: function, vol}} */
  add:function(make){var p=make({I:I,hz:hz,env:env,osc:osc,low:low,sing:sing,echo:echo,box:box,koto:koto,LITE:LITE});Object.keys(p).forEach(function(k){PLAY[k]=p[k].bar;TITLE[k]=p[k].n;LEVEL[k]=p[k].vol||1;if(ConanMusic.score.styles.indexOf(k)<0)ConanMusic.score.styles.push(k)})},
  volume:function(){if(master)master.gain.setTargetAtTime(loud(),AC.currentTime,0.03)},
  /* the name of the piece for what is on the table, in both languages */
  title:function(){return TITLE[style]},
  /* called after every redraw; open: a game is on the table */
  /* m: {style: a name in PLAY, tense: true or false} */
  sync:function(open,S,m){
    var to=m&&PLAY[m.style]?m.style:"calm";tense=!!(m&&m.tense);
    if(!open||!wanted(S)){stop();style=to;return}
    if(!playing){style=to;start()}else if(to!==style)cut(to);
  },
  state:function(){return {playing:playing,audio:AC&&AC.state,bar:n,style:style,tense:tense}},
  /* for checking the sound without speakers: plays the first bars into any audio context */
  score:{bars:BARS.length,seconds:BARS.length*4*BEAT0,volume:VOLUME,styles:Object.keys(PLAY),play:function(c,count,from,st,tn){var o=output(c,VOLUME*(LEVEL[st]||1)),t=0.05,was=tense;tense=!!tn;for(var i=0;i<count;i++)t=PLAY[st||"calm"](c,o,(from||0)+i,t);tense=was;return t}}
};
})();
