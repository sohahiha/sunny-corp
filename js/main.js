"use strict";
/* ================= 主迴圈與啟動 ================= */
var MAIN={skip:false,skipDay:0,last:0,tickT:0};
var MIN_PER_SEC=20;   // 1× 時每秒走幾分鐘遊戲時間（上班日約 27 秒）

function quietTime(){if(dinnerTime())return false;var end=HOURS[G.policy.hours].end;return G.dow>=5||G.clock<WORK_START-50||G.clock>end+25;}
function advance(m){
  var dayEnded=stepTime(m);
  if(dayEnded){
    maybeEvent();
    autosave();
    if(MAIN.skip&&G.day>MAIN.skipDay)MAIN.skip=false;
    if(["home","proj","staff","prod","org","world","corp","market"].indexOf(UI.tab)>=0&&!UI.busy())UI.render();
  }
}
function processQueue(){
  if(anyOverlay()||!G.queue.length)return;
  var q=G.queue.shift(),shown=false;
  if(q.type==="event"&&q.ev){UI.showEvent(q.ev);shown=true;}
  else if(q.type==="launch")shown=UI.showLaunch(q);
  else if(q.type==="month")shown=UI.showMonth();
  else if(q.type==="stage")shown=UI.showStage(q.n);
  else if(q.type==="over"){UI.gameOver();shown=true;}
  else if(UI.QUEUE[q.type])shown=UI.QUEUE[q.type](q);
  if(shown)MAIN.skip=false;
  else processQueue();
}
function frame(ts){
  requestAnimationFrame(frame);                                              // 先排好下一張：萬一這一張出錯，遊戲也不會整個停住
  if(SETTINGS.low&&ts-MAIN.last<45)return;                                   // 低效能模式：約每秒 20 張
  var dt=Math.min(.1,(ts-(MAIN.last||ts))/1000);MAIN.last=ts;
  if(G){
    if(G.started&&!G.paused&&seatQuiet()){G.paused=true;MAIN.skip=false;toast("先把需要的空間蓋好，按「開張」之後時間才會走");UI.hud();}      // 還在準備開張
    var running=G.started&&!G.paused&&!anyOverlay()&&!G.over;
    var gm=0;
    if(running){
      var rate=MAIN.skip?1400:MIN_PER_SEC*G.speed*(quietTime()?6:1),left=rate*dt;gm=rate/60;
      while(left>0&&G.started&&!anyOverlay()&&!G.over){
        var step=Math.min(left,30);left-=step;advance(step);
        if(G.queue.length)break;
      }
    }else if(G.demo){G.clock=600+Math.sin(ts/20000)*60;gm=.6;}
    drawOffice(dt,running?gm:G.demo?.6:0);
    if(G.started)processQueue();
    MAIN.tickT+=dt;
    if(MAIN.tickT>.5&&G.started){MAIN.tickT=0;UI.tick();}
  }
}
function boot(){
  UI.init();initCanvas();
  // 背景先放一間示範公司，主選單後面才不會空空的
  newGame({name:"白日夢想家",color:"sun",style:"tech",diff:"normal",seed:20261221});
  G.started=false;G.demo=true;G.clock=600;G.log=[];G.dow=1;
  SP.lease({M2:["open",2],L2:["boss",1],M3:["dev",2],L3:["meeting",1]});
  for(var i=0;i<6;i++)G.staff.push(newStaff(pick(ROLE_BASE),irand(35,60)));
  assignSeats();fitCamera();
  setTicker("歡迎來到白日夢想家！");UI.hud();
  $("importFile").onchange=function(e){
    var f=e.target.files[0];if(!f)return;
    var r=new FileReader();
    r.onload=function(){try{applySave(r.result);afterLoad();toast("匯入完成");}catch(err){toast("無法匯入："+(err instanceof SyntaxError?"這不是正確的存檔檔案":err.message));}};
    r.readAsText(f);e.target.value="";
  };
  document.addEventListener("pointerdown",function(){if(G&&G.started)startMusic();},{passive:true});
  UI.menu("main");
  requestAnimationFrame(frame);
}
window.addEventListener("load",boot);
