"use strict";
/* ================= 音效與配樂（WebAudio 即時合成） ================= */
var SET_KEY="sunnycorp-settings";
var SETTINGS={music:.4,sfx:.7,amb:.5,font:1,cb:false,calm:false,low:false,cues:false,tuto:true,hc:false,xmas:"date"};   // amb：辦公室環境音；font：字級倍率；cb：色盲友善；calm：減少動畫；low：低效能；cues：音效文字提示；xmas：聖誕裝飾 date 跟日期／on 一直開／off 關掉
(function(){
  try{var s=JSON.parse(localStorage.getItem(SET_KEY)||"{}");
    Object.keys(SETTINGS).forEach(function(k){if(typeof s[k]===typeof SETTINGS[k])SETTINGS[k]=s[k];});}catch(e){}
})();
function saveSettings(){try{localStorage.setItem(SET_KEY,JSON.stringify(SETTINGS));}catch(e){}}
var AC=null,musicGain=null,fxGain=null,ambGain=null,NOISE=null,musicOn=false,musicTimer=null,musicStep=0,musicNext=0;
function audioReady(){
  try{
    if(!AC){
      AC=new (window.AudioContext||window.webkitAudioContext)();
      musicGain=AC.createGain();fxGain=AC.createGain();ambGain=AC.createGain();
      var lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=2600;
      musicGain.connect(lp);lp.connect(AC.destination);fxGain.connect(AC.destination);ambGain.connect(AC.destination);
      applyVolume();
    }
    if(AC.state==="suspended")AC.resume();
    return true;
  }catch(e){return false;}
}
function soundOn(){return !G||G.sound!==false;}
function applyVolume(){
  if(!AC)return;
  musicGain.gain.setTargetAtTime(soundOn()?SETTINGS.music*.5:0,AC.currentTime,.3);
  fxGain.gain.setTargetAtTime(soundOn()?SETTINGS.sfx*1.5:0,AC.currentTime,.05);
  ambGain.gain.setTargetAtTime(soundOn()?SETTINGS.amb*1.2:0,AC.currentTime,.1);
}
function tone(freq,at,dur,type,vol,dest,slide){
  var o=AC.createOscillator(),g=AC.createGain();
  o.type=type;o.frequency.value=freq;
  if(slide){o.frequency.setValueAtTime(freq,at);o.frequency.linearRampToValueAtTime(slide,at+dur);}
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.02,dur*.2));
  g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  o.connect(g);g.connect(dest);o.start(at);o.stop(at+dur+.02);
}
/* 沙沙聲：腳步、打字、翻紙、雨都用它，再用濾波器決定聽起來多亮 */
function noiseBuf(){
  if(!NOISE||NOISE.sampleRate!==AC.sampleRate){NOISE=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);for(var d=NOISE.getChannelData(0),i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
  return NOISE;
}
function hiss(freq,at,dur,vol,dest,slide,q){
  var b=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();
  b.buffer=noiseBuf();b.loop=true;f.type="bandpass";f.Q.value=q||1;f.frequency.setValueAtTime(freq,at);
  if(slide)f.frequency.linearRampToValueAtTime(slide,at+dur);
  g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(vol,at+Math.min(.02,dur*.2));
  g.gain.exponentialRampToValueAtTime(.0001,at+dur);
  b.connect(f);f.connect(g);g.connect(dest);b.start(at,Math.random()*1.5);b.stop(at+dur+.02);
}
/* 播一個音；k 音高倍率、v 音量倍率。格式見 data-snd.js */
function note(n,at,dest,k,v){
  if(n[3]==="noise")hiss(n[0]*k,at+n[1],n[2],n[4]*v,dest,n[5]*k,n[6]);
  else tone(n[0]*k,at+n[1],n[2],n[3],n[4]*v,dest,n[5]*k);
}
var SFX={
  good:[[880,0,.12,"sine",.05],[1319,.1,.2,"sine",.05]],
  error:[[220,0,.14,"square",.03],[175,.1,.18,"square",.03]],
  build:[[392,0,.1,"triangle",.06],[523,.09,.1,"triangle",.06],[784,.18,.22,"triangle",.06]],
  event:[[659,0,.16,"triangle",.06],[523,.16,.26,"triangle",.06]],
  click:[[720,0,.05,"sine",.03]],
  cash:[[1319,0,.08,"square",.025],[1760,.07,.16,"square",.025]],
  launch:[[392,0,.12,"triangle",.07],[523,.1,.12,"triangle",.07],[659,.2,.12,"triangle",.07],[1047,.32,.5,"sine",.06]],
  fanfare:[[523,0,.16,"triangle",.07],[659,.14,.16,"triangle",.07],[784,.28,.16,"triangle",.07],
    [1047,.42,.6,"triangle",.08],[784,.42,.6,"sine",.05],[1319,.62,.7,"sine",.05]],
  alarm:[[880,0,.12,"square",.03],[660,.14,.12,"square",.03],[880,.28,.12,"square",.03]],
  deal:[[523,0,.1,"triangle",.06],[784,.1,.1,"triangle",.06],[1047,.2,.12,"triangle",.06],[1568,.32,.4,"sine",.05]],
  shutter:[[1800,0,.03,"square",.04],[900,.05,.04,"square",.03]],
  horn:[[196,0,.35,"sawtooth",.03],[294,.3,.5,"sawtooth",.03],[147,.3,.5,"triangle",.05]],
  victory:[[523,0,.14,"triangle",.07],[523,.16,.1,"triangle",.06],[659,.28,.14,"triangle",.07],[784,.44,.14,"triangle",.07],[1047,.6,.7,"triangle",.08],[1319,.8,.8,"sine",.05],[1568,1,.9,"sine",.04]],
  sad:[[392,0,.3,"sine",.05],[330,.25,.45,"sine",.05]]
};
function sfx(name){
  if(typeof UI!=="undefined"&&UI.cue)UI.cue(name);
  if(!soundOn()||SETTINGS.sfx<=0||!SFX[name]||!audioReady())return;
  SFX[name].forEach(function(n){note(n,AC.currentTime,fxGain,1,1);});
}
/* 配樂：輕快的大調和弦＋五聲音階 */
var CHORDS=[[261.6,329.6,392],[349.2,440,523.3],[293.7,349.2,440],[392,493.9,587.3]];
var MELODY=[523.3,587.3,659.3,784,880,1046.5];
var CHORDS_M=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,207.7,246.9]];   // 危機時的小調
/* 現在該放哪種音樂：危機、夜晚、時代 */
function musicMood(){
  if(!G||!G.started)return "calm";
  if(G.money<0||G.debtMonths||G.econ&&G.econ.k==="crisis"||G.over==="bankrupt")return "tense";
  if(G.war&&G.war.cur)return "war";
  return G.dow>=5||G.clock<480||G.clock>1140?"night":"day";
}
/* 十二月換成冬天的曲子：白天一首、晚上和假日一首；標題畫面跟著聖誕裝飾 */
function musicWinter(mood){
  if(typeof WSONG==="undefined"||SETTINGS.xmas==="off"||mood==="tense"||mood==="war")return null;
  if(G&&G.started)return G.month===12?WSONG[mood==="night"?1:0]:null;return typeof xmSeason==="function"&&xmSeason()?WSONG[1]:null;
}
function songStep(W){
  var L=W.m.length,i=musicStep%L,bar=Math.floor(i/W.n),s=i%W.n,ch=W.c[bar%W.c.length],m=W.m[i],t=musicNext,b=W.beat;
  if(s===0)ch.forEach(function(q){tone(midiHz(q),t,b*W.n*1.02,"sine",.042,musicGain);});if(s===0)tone(midiHz(ch[0]-12),t,b*3,"triangle",.045,musicGain);
  if(s%2===0&&s)tone(midiHz(ch[(s/2)%3]+12),t,b*1.4,"triangle",.018,musicGain);
  if(m){tone(midiHz(m),t,b*3.2,"sine",.04,musicGain);tone(midiHz(m)*2.76,t,b*1.1,"sine",.008,musicGain);}
  if(s%(W.n===6?6:4)===0)tone(2960,t,.05,"sine",.007,musicGain);musicNext+=b;musicStep++;
}
function scheduleMusic(){
  if(!musicOn||!AC||AC.state!=="running")return;var W0=musicWinter(musicMood());if(W0){while(musicNext<AC.currentTime+1)songStep(W0);return;}
  var beat=.36;
  while(musicNext<AC.currentTime+1){
    var mood=musicMood(),st=G&&G.started?G.stage:0,era=G&&G.era?G.era.i:0,bar=Math.floor(musicStep/8)%4,ch=(mood==="tense"?CHORDS_M:CHORDS)[bar],s=musicStep%8;
    if(s===0)ch.forEach(function(f,i){tone(f/2,musicNext,beat*8.2,"sine",i?.045:.08,musicGain);});
    if(s%2===0)tone(ch[(s/2)%3]*2,musicNext,beat*1.6,"triangle",.026,musicGain);
    if(s===4&&st>=2)tone(ch[0]/4,musicNext,beat*3,"triangle",.06,musicGain);
    if((musicStep*5+bar*3)%9<(mood==="night"?1:3))tone(MELODY[(musicStep*3+bar)%6]*(mood==="tense"?.5:1),musicNext,beat*2.2,era>=3?"triangle":"sine",era>=3?.022:.03,musicGain);
    if(st>=4&&mood==="day"&&s%4===2)tone(ch[1]*4,musicNext,beat*.5,"square",.006,musicGain);        // 上市後多一層輕打點
    if(st>=6&&s===0)tone(ch[2]*2,musicNext,beat*7,"triangle",.014,musicGain);                     // 全球化後多一層長音
    if(mood==="war"){                                                                              // 商戰中：低鼓與推進的低音；王座戰更緊湊
      var big=G.war&&G.war.cur&&(G.war.cur.king||G.war.cur.boss);if(s%4===0||big&&s%4===3)tone(96,musicNext,.16,"sine",.13,musicGain,44);if(s%4===2)tone(1900,musicNext,.03,"square",.008,musicGain);tone(ch[0]/2,musicNext,beat*.6,"triangle",.03,musicGain);
    }
    musicNext+=beat*(mood==="night"?1.25:mood==="war"?.86:1);musicStep++;
  }
}
function startMusic(){
  if(!audioReady())return;
  if(!musicOn){
    musicOn=true;musicNext=AC.currentTime+.1;
    musicTimer=setInterval(function(){if(document.hidden)return;if(musicNext<AC.currentTime)musicNext=AC.currentTime+.05;scheduleMusic();},300);
  }
  applyVolume();
}
