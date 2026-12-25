"use strict";
/* ================= 音效：什麼時候播 =================
   聲音本身在 data-snd.js，最底層的播放在 audio.js。這裡只負責「遇到什麼事要出什麼聲音」和辦公室的背景聲。
   只聽、不改遊戲：亂數一律用 Math.random，不碰遊戲自己的亂數，所以有沒有開聲音，同一局的結果都一樣。 */

Object.keys(SND_JOB).forEach(function(k){SFX[k]=SND_JOB[k];});
Object.keys(SND_CO).forEach(function(k){SFX["co_"+k]=SND_CO[k].s;SFX["do_"+k]=SND_CO[k].h;});
Object.keys(SND_BIG).forEach(function(k){SFX[k]=SND_BIG[k];});
Object.assign(CUE,SND_JOB_CUE,SND_BIG_CUE);
Object.keys(SND_CO).forEach(function(k){var n=BIZ[k]?BIZ[k].name:"軟體設計";CUE["co_"+k]="♪ "+n;CUE["do_"+k]="♪ "+n+"有事";});

/* ---------- 排隊：好幾件事一起發生時，一個一個播 ----------
   pri 越大越重要。快轉時只播重要的；等太久的就不播了 */
var SND={q:[],free:0,last:{}};
var SND_GAP={job_new:8};                  // 同一種聲音至少隔幾秒，沒寫的是 1.5 秒
function sndNow(){return performance.now()/1000;}
function sndLen(l){return l.reduce(function(m,n){return Math.max(m,n[1]+n[2]);},0);}
function say(name,pri,wait){
  if(!SFX[name]||typeof MAIN!=="undefined"&&MAIN.skip&&(pri||1)<2)return;
  var t=sndNow();if(t-(SND.last[name]||-99)<(SND_GAP[name]||1.5))return;SND.last[name]=t;
  SND.q.push({n:name,p:pri||1,t:t+(wait||0)});
}
var _sndSfx=sfx;sfx=function(name){
  if(SFX[name])SND.free=Math.max(SND.free,sndNow()+Math.min(.8,sndLen(SFX[name])*.75));
  _sndSfx(name);
};
function sndPump(){
  var t=sndNow();SND.q=SND.q.filter(function(x){return t-x.t<3;});if(t<SND.free)return;
  var l=SND.q.filter(function(x){return x.t<=t;}).sort(function(a,b){return b.p-a.p||a.t-b.t;});if(!l.length)return;
  SND.q.splice(SND.q.indexOf(l[0]),1);sfx(l[0].n);
}

/* ---------- 接案 ---------- */
var _sndAdd=addOffer;addOffer=function(size,tpl){
  var old=G.offers.slice(),r=_sndAdd(size,tpl);
  G.offers.forEach(function(o){if(old.indexOf(o)<0&&!o.ser)say(o.rush?"job_rush":o.pitch?"job_pitch":"job_new",o.rush||o.pitch?2:1);});return r;
};
var _sndSer=serOffer;serOffer=function(s){var r=_sndSer(s);if(s.st==="offer")say("job_ser",2);return r;};
var _sndSerEnd=serEnd;serEnd=function(s,ok){var r=_sndSerEnd(s,ok);if(ok)say("job_serend",3);return r;};
var _sndAccept=acceptOffer;acceptOffer=function(id,a,b,c){var r=_sndAccept(id,a,b,c),p=r?null:jobProj(id);if(p&&p.ot)say("job_ot",2,.3);return r;};
/* 跳出來問問題的視窗：每一種有自己的聲音（UI.showEvent 會播 ev.snd） */
function sndTag(name){var q=G.queue[G.queue.length-1];if(q&&q.ev)q.ev.snd=name;}
var _sndJob=jobShow;jobShow=function(a){_sndJob(a);sndTag(a.kind==="chg"?"job_chg":a.kind==="hid"?"job_hid":"job_ser");};
var _sndAsk=askShow;askShow=function(a){_sndAsk(a);sndTag("do_"+a.line);};
var _sndFin=finishContract;finishContract=function(p){_sndFin(p);if(p.rush&&p.left>=0)say("job_rushok",3);else if(p.biz)say("do_"+p.biz,1);};

/* ---------- 公司 ---------- */
var _sndOpen=openLine;openLine=function(k){var e=_sndOpen(k);if(!e)say("co_"+k,3,.2);return e;};
var _sndXp=bizXp;bizXp=function(k,x){var L=bizL(k),a=L&&L.lv;_sndXp(k,x);if(L&&L.lv>a)say("co_"+k,3,.2);};
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-co]");if(b&&SFX["co_"+b.dataset.co])sfx("co_"+b.dataset.co);});
var _sndLoad=afterLoad;afterLoad=function(){SND.q=[];SND.last={};_sndLoad();};

/* ================= 辦公室的背景聲 =================
   天氣一直都在；打字、腳步、開門、說話看畫面上有誰。鏡頭越近，屋裡越清楚、外面越小聲。 */
var AMB={on:false,rain:null,wind:null,lp:null,doors:[],lift:0,thunder:0,gap:0,biz:0,bizKey:null};
function ambLoop(type,f,q){
  var b=AC.createBufferSource(),x=AC.createBiquadFilter(),g=AC.createGain();b.buffer=noiseBuf();b.loop=true;x.type=type;x.frequency.value=f;x.Q.value=q;g.gain.value=0;
  b.connect(x);x.connect(g);b.start();return {f:x,g:g};
}
function ambInit(){
  if(AMB.on||!AC||!ambGain)return;AMB.on=true;
  AMB.lp=AC.createBiquadFilter();AMB.lp.type="lowpass";AMB.lp.frequency.value=5000;AMB.lp.connect(ambGain);
  AMB.rain=ambLoop("bandpass",2400,.35);AMB.rain.g.connect(AMB.lp);
  AMB.wind=ambLoop("bandpass",320,.9);AMB.wind.g.connect(AMB.lp);
  AMB.timer=setInterval(ambTick,120);
}
/* 世界座標換成左右聲道和遠近 */
function ambAt(x,y,v){
  var hw=VIEW.w/2/CAM.z,hh=VIEW.h/2/CAM.z,dx=(x-CAM.x)/hw,dy=(y-CAM.y)/hh;
  return Math.abs(dx)>1.05||Math.abs(dy)>1.05?null:{pan:clamp(dx*.7,-.8,.8),v:v*(1-.35*Math.min(1,Math.hypot(dx,dy)))};
}
function ambPlay(list,o,wait,k){
  if(!o||!AC||AC.state!=="running")return;var at=AC.currentTime+.02+(wait||0),d=ambGain,m=k||.94+Math.random()*.12;
  if(AC.createStereoPanner&&o.pan){d=AC.createStereoPanner();d.pan.value=o.pan;d.connect(ambGain);}
  list.forEach(function(n){note(n,at,d,m,o.v);});
}
/* 平均一秒 r 次的事，這一次輪到幾次 */
function ambHit(r){return Math.random()<r*.12;}
/* 天氣要多大聲：rain 雨、wind 風 */
function ambWeather(){
  var w=G.wx;return {rain:w==="storm"?.085:w==="rain"?.042:0,wind:w==="storm"?.16:w==="wind"?.15:w==="cold"?.08:w==="cloud"?.025:.012};
}
function ambNear(){var m=minZoom();return clamp((CAM.z-m)/Math.max(.2,1.15-m),0,1);}
/* 門：每一格畫面看誰剛好走過門 */
var _sndPeople=updatePeople;updatePeople=function(dt,gm){
  _sndPeople(dt,gm);if(!AMB.on||!G.started||!(gm>0))return;
  var f=curFloor(),F=SP.fl[f],B=F&&F.B,W=BD.W;
  if(OFF.door>.5&&!AMB.lift)AMB.doors.push({k:"lift",x:CAM.x,y:CAM.y});AMB.lift=OFF.door>0;
  if(!B)return;
  OFF.people.forEach(function(p){
    if(p.f!==f||p.hidden||p.core){p.sc=-1;return;}
    var x=Math.floor(p.x/TS),y=Math.floor(p.y/TS),c=y*W+x,o=p.sc;p.sc=c;if(o===undefined||o<0||o===c||AMB.doors.length>5)return;
    var a=Math.min(o,c),b=Math.max(o,c),h=b-a===W&&B.H[b]===BD.DOOR,v=b-a===1&&B.V[Math.floor(b/W)*(W+1)+b%W]===BD.DOOR;
    if(h||v)AMB.doors.push({k:F.D&&F.D.id&&(!F.D.id[a]||!F.D.id[b])?"gate":"door",x:p.x,y:p.y});
  });
};
function ambTick(){
  sndPump();if(!AC||AC.state!=="running"||!G)return;
  var menu=document.querySelector(".overlay.show"),set=menu&&menu.id==="menuOverlay"&&UI.menuNow==="settings",live=G.started&&!G.over&&!document.hidden,t=AC.currentTime;
  var w=live?ambWeather():{rain:0,wind:0},near=UI.campus?0:ambNear(),lv=(menu&&!set?.4:1)*(G.paused?.7:1)*(1-.45*near);
  AMB.rain.g.gain.setTargetAtTime(w.rain*lv,t,.5);AMB.wind.g.gain.setTargetAtTime(w.wind*lv*(.75+.25*Math.sin(t*.7)+.2*Math.sin(t*1.9)),t,.4);
  AMB.wind.f.frequency.setTargetAtTime(300+110*Math.sin(t*.5)+60*Math.sin(t*1.3),t,.5);AMB.lp.frequency.setTargetAtTime(5600-3000*near,t,.4);
  var doors=AMB.doors;AMB.doors=[];
  if(SETTINGS.amb<=0||!soundOn()||document.hidden)return;
  if(set){if(ambHit(1.6))ambTyping({pan:Math.random()-.5,v:1});return;}                   // 在設定裡調大小時，聽得到打字聲
  if(!live)return;
  var out={pan:Math.random()*1.4-.7,v:1-.6*near},c=G.clock,low=SETTINGS.low?.5:1;
  if(menu||G.paused)return;
  if(G.wx==="storm"&&t>AMB.thunder){if(AMB.thunder)ambPlay(SND_AMB.thunder,{pan:out.pan,v:.6+Math.random()*.4},0,.8+Math.random()*.4);AMB.thunder=t+6+Math.random()*9;}
  if((G.wx==="sun"||G.wx==="cloud")&&c>350&&c<1060&&ambHit((G.month<=2||G.month===12?.08:.22)*low))ambPlay(Math.random()<.65?SND_AMB.bird:SND_AMB.bird2,out);
  if((c>1110||c<330)&&G.month>=5&&G.month<=10&&G.wx!=="rain"&&G.wx!=="storm"&&ambHit(1.1*low))ambPlay(SND_AMB.bug,out);
  if(UI.campus||typeof BM!=="undefined"&&BM.on)return;
  ambOffice(doors,.35+.65*near,low);
}
function ambTyping(o){
  var n=2+Math.floor(Math.random()*5),at=0;for(var i=0;i<n;i++){ambPlay(SND_AMB.key,{pan:o.pan,v:o.v*(.7+Math.random()*.5)},at,.85+Math.random()*.35);at+=.07+Math.random()*.08;}
  if(Math.random()<.3)ambPlay(SND_AMB.enter,o,at+.03);
}
function ambTalk(o){var h=SND_TALK[Math.floor(Math.random()*SND_TALK.length)],n=3+Math.floor(Math.random()*4),l=[];for(var i=0;i<n;i++){var a=h[0]+Math.random()*(h[1]-h[0]);l.push([a,i*.11,.09,"triangle",.028,a*(.9+Math.random()*.2)]);}ambPlay(l,o,0,1);}
function ambOffice(doors,near,low){
  var f=curFloor(),work=[],walk=[],talk=[],t=AC.currentTime;
  OFF.people.forEach(function(p){
    if(p.f!==f||p.hidden||p.core)return;var o=ambAt(p.x,p.y,near);if(!o)return;
    if(p.moving){o.snow=ambSnow(p,f);walk.push(o);}else if(p.bubble==="talk")talk.push(o);else if(p.kind==="staff"&&p.state==="work"&&p.sit)work.push(o);
  });
  function any(l){return l[Math.floor(Math.random()*l.length)];}
  if(work.length){
    if(ambHit(Math.min(3.4,work.length*.34)*low))ambTyping(any(work));
    if(ambHit(Math.min(.9,work.length*.09)*low))ambPlay(SND_AMB.mouse,any(work));
  }
  if(walk.length&&ambHit(Math.min(6,1+walk.length*1.4)*low)){var wk=any(walk);ambPlay(SND_AMB[wk.snow?"snow":"step"],wk);}
  ambWinter(near,low);
  if(talk.length&&ambHit(Math.min(1.3,talk.length*.3)*low))ambTalk(any(talk));
  var d=doors[0];if(d&&t>AMB.gap){AMB.gap=t+1.4;var o=d.k==="lift"?{pan:0,v:near}:ambAt(d.x,d.y,near);ambPlay(SND_AMB[d.k],o);}
  if(work.length&&t>AMB.biz){if(AMB.biz)ambCo(near);AMB.biz=t+5+Math.random()*6;}                                 // 這一行才有的聲音
}
/* 冬天：踩在雪地上、壁爐、門口的市集 */
function ambSnow(p,f){if(f!==1||typeof xmSnow!=="function"||!xmSnow())return false;var c=Math.floor(p.y/TS)*BD.W+Math.floor(p.x/TS);return Math.floor(p.y/TS)<BD.STREET&&!SP.fl[1].D.id[c];}
function ambWinter(near,low){
  if(typeof xmSnow!=="function"||!G.xm||!SP.fl)return;var f=curFloor(),F=SP.fl[f];if(!F||!F.B)return;
  if(ambHit(.5*low)){var l=F.B.items.filter(function(i){return i.t==="x_fire";}),i=l[Math.floor(Math.random()*l.length)],o=i&&ambAt(i.x*TS+32,i.y*TS+24,near);if(o)ambPlay(SND_AMB.fire,o);}
  if(f===1&&G.month===12&&G.xm.mk&&!G.xm.mk.end&&G.clock>600&&G.clock<1200&&ambHit(.35*low)){var c=ambAt(620,990,.8);if(c)ambPlay(SND_AMB.crowd,c);}
}
/* 有好幾種事業時輪流，主業比較常 */
function ambCo(near){
  var l=bizKeys().filter(function(k){return SND_CO[k];});if(G.co==="soft"||!l.length)l.push("soft");if(G.biz&&G.biz.main)l.push(G.biz.main);
  var k=l[Math.floor(Math.random()*l.length)],a=SND_CO[k].a;AMB.bizKey=k;ambPlay(a[Math.floor(Math.random()*a.length)],{pan:Math.random()-.5,v:near},0,.96+Math.random()*.08);
}
document.addEventListener("input",function(e){if(e.target.dataset&&e.target.dataset.set==="amb"&&audioReady()){ambInit();applyVolume();}});
var _sndMusic=startMusic;startMusic=function(){_sndMusic();ambInit();};
document.addEventListener("visibilitychange",function(){if(AMB.on&&document.hidden)[AMB.rain,AMB.wind].forEach(function(x){x.g.gain.setTargetAtTime(0,AC.currentTime,.1);});});
