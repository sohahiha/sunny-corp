/* 音效的測試，由 test.js 載入。組別：snd。用假的喇叭和畫面，檢查聲音資料、什麼時候響、有沒有影響遊戲結果 */
module.exports=function(group,t){
  group("snd",function(){
    var L=require("./load.js"),vm=require("vm"),fs=require("fs"),path=require("path");
    function boot(sound){
      var c=L.load({bot:true,save:true,old:true});c.console={log:function(){},error:console.error};
      function load(f){vm.runInContext(fs.readFileSync(path.join(__dirname,"../js/"+f+".js"),"utf8"),c,{filename:f});}
      vm.runInContext('var __t=0,performance={now:function(){return __t*1000;}},localStorage={getItem:function(){return null;},setItem:function(){}},window=this,__ov=null,__L={},document={hidden:false,querySelector:function(){return __ov;},addEventListener:function(n,f){__L[n]=f;}},UI={menuNow:""},CUE={},MAIN={skip:false},__P=[],__TICK=null;'+
        'function setInterval(f){__TICK=f;return 1;}function __N(k){return {k:k,gain:P(),frequency:P(),Q:P(),pan:P(),connect:function(){},start:function(){},stop:function(){__made++;}};}var __made=0,__bad=0;'+
        'function P(){function ok(v){if(typeof v!=="number"||!isFinite(v))__bad++;}return {value:0,setValueAtTime:ok,linearRampToValueAtTime:ok,exponentialRampToValueAtTime:ok,setTargetAtTime:ok};}'+
        'function AudioContext(){this.state="running";this.sampleRate=8000;}AudioContext.prototype={get currentTime(){return __t;},createGain:function(){return __N("g");},createBiquadFilter:function(){return __N("f");},createOscillator:function(){return __N("o");},createBufferSource:function(){return __N("b");},createStereoPanner:function(){return __N("p");},createBuffer:function(a,n){return {sampleRate:8000,getChannelData:function(){return new Float32Array(n);}};}};window.AudioContext=AudioContext;'+
        'var TS=32,CAM={x:320,y:320,z:1},VIEW={w:800,h:600},OFF={people:[],door:0};function minZoom(){return .3;}function curFloor(){return 1;}function afterLoad(){}function updatePeople(){}',c);
      if(sound){load("audio");vm.runInContext("var __S=[];",c);load("data-snd");load("sound");vm.runInContext('var __sf=sfx;sfx=function(n){__S.push(n);__sf(n);};HOOK.sfx=function(n){sfx(n);};',c);}
      return c;
    }
    var c=boot(true);function run(s){return vm.runInContext(s,c);}
    // 資料
    run('var ALL={};Object.keys(SFX).forEach(function(k){ALL[k]=SFX[k];});Object.keys(SND_AMB).forEach(function(k){ALL["amb_"+k]=SND_AMB[k];});Object.keys(SND_CO).forEach(function(k){SND_CO[k].a.forEach(function(l,i){ALL["a_"+k+i]=l;});});'+
      'var bad=[];Object.keys(ALL).forEach(function(k){ALL[k].forEach(function(n){if(!(n[0]>=40&&n[0]<=16000)||!(n[1]>=0&&n[1]<2)||!(n[2]>0&&n[2]<=2)||["sine","triangle","square","sawtooth","noise"].indexOf(n[3])<0||!(n[4]>0&&n[4]<1)||n[5]!==undefined&&!(n[5]>=40&&n[5]<=16000))bad.push(k+":"+n);});});');
    t("每個音的頻率、長度、音量都在範圍內",run("bad.length")===0,run("bad.slice(0,4).join(' / ')"));
    t("13 種公司都有招牌聲、短音效和上班聲，被刪職業的聲音留給舊存檔",run('CO_KEYS.length===13&&CO_KEYS.every(function(k){var C=SND_CO[k];return C&&C.s.length&&C.h.length&&C.a.length>=2&&SFX["co_"+k]&&SFX["do_"+k];})&&Object.keys(SND_CO).length>=CO_KEYS.length&&Object.keys(CO_CUT).every(function(k){return !!SND_CO[k];})'));
    t("所有公司的聲音沒有重複",run('(function(){var s={};return Object.keys(SND_CO).every(function(k){return [SND_CO[k].s,SND_CO[k].h].every(function(l){var j=JSON.stringify(l);if(s[j])return false;s[j]=1;return true;});});})()'));
    t("音效都不會太長",run('Object.keys(SFX).every(function(k){return sndLen(SFX[k])<=(/^co_|serend|victory|fanfare|xm_clock|stk_open|era_open/.test(k)?2.3:1.2);})'),run('Object.keys(SFX).map(function(k){return k+sndLen(SFX[k]).toFixed(1);}).join()'));
    t("接案和公司的音效都有文字提示",run('Object.keys(SND_JOB).concat(Object.keys(SND_CO).map(function(k){return "co_"+k;}),Object.keys(SND_CO).map(function(k){return "do_"+k;})).every(function(k){return k==="job_new"||CUE[k]&&!/undefined/.test(CUE[k]);})'));
    // 什麼時候響
    run('function NG(co){newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:9,co:co||"soft"});G.started=true;G.stats.contracts=9;G.day=30;G.money=1e7;G.stage=2;G.offers=[];G.queue=[];G.projects=[];memoClear();__t+=20;SND.q=[];SND.free=0;__S=[];}function PUMP(){for(var i=0;i<60;i++){__t+=.1;sndPump();}return __S.join();}');
    run('NG();G.job.rushD=0;for(var i=0;i<400&&!(G.offers[0]&&G.offers[0].rush);i++){G.offers=[];G.job.rushD=0;SND.q=[];SND.last={};addOffer(0);}');t("急件來了會響電話",/job_rush/.test(run("PUMP()")));
    run('NG();for(i=0;i<400&&!(G.offers[0]&&G.offers[0].pitch);i++){G.offers=[];G.job.rushD=G.day;SND.q=[];SND.last={};addOffer(1);}');t("比稿的案子來了有聲音",/job_pitch/.test(run("PUMP()")));
    run('NG();G.stats.contracts=0;addOffer(0);addOffer(0);addOffer(0);');t("一次來好幾件一般案子只響一次",run("PUMP()")==="job_new",run("__S.join()"));
    run('NG();var s=serStart();s.due=G.day;serOffer(s);');t("連載客戶回來有鈴鐺聲",run("PUMP()")==="job_ser",run("__S.join()"));
    run('NG();s=serStart();s.ep=4;serEnd(s,1);');t("故事走完有音樂盒",run("PUMP()")==="job_serend");
    run('NG();addOffer(0);var o=G.offers[0];delete o.pitch;o.bid=0;o.rush=1;o.days=3;SND.q=[];acceptOffer(o.id);');t("接下急件會有趕工聲",/job_ot/.test(run("PUMP()")),run("__S.join()"));
    run('__S=[];SND.last={};var p=G.projects[0];p.qs=900;p.qn=10;p.left=1;finishContract(p);');t("急件準時完成有自己的聲音",/job_rushok/.test(run("PUMP()")),run("__S.join()"));
    ["chg","hid"].forEach(function(k){run('NG();addOffer(0);o=G.offers[0];delete o.pitch;o.bid=0;acceptOffer(o.id);p=G.projects[0];p.hid={i:0,st:"open"};G.queue=[];jobShow({id:1,kind:"'+k+'",ref:{p:p.id,i:0},until:99});');t("跳出來的問題帶著聲音 "+k,run("G.queue[0].ev.snd")==="job_"+k);});
    run("CO_KEYS").forEach(function(k){if(k==="soft")return;run('NG("'+k+'");bizAsk("'+k+'","ev",BIZEV.map(function(e){return e[0];}).indexOf("'+k+'"),3,true);');t(k+" 的事件用自己的聲音",run('G.queue.length&&G.queue[G.queue.length-1].ev.snd==="do_'+k+'"&&!!SFX["do_'+k+'"]'));
      run('NG("'+k+'");bizXp("'+k+'",99999);');t(k+" 升級會響招牌聲",run("PUMP()").indexOf("co_"+k)>=0,run("__S.join()"));});
    run('NG();MAIN.skip=true;G.stats.contracts=0;addOffer(0);');t("快轉時不播小聲音",run("PUMP()")==="");run("MAIN.skip=false;");
    run('NG();for(i=0;i<9;i++)say("job_new",1);["job_ser","job_pitch","job_serend","job_rush","do_build","do_food"].forEach(function(n){say(n,1);});');t("一堆事同時發生，不會全部疊在一起",run('PUMP().split(",").length')<=6,run("__S.join()"));
    // 背景聲
    run('NG();startMusic();G.wx="rain";G.paused=false;G.clock=700;for(i=0;i<8;i++)OFF.people.push({kind:"staff",f:1,x:300+i*9,y:300,state:"work",sit:true});function TK(n){var a=__made;for(var i=0;i<n;i++){__t+=.12;__TICK();}return __made-a;}');
    t("上班有打字聲，暫停和開視窗時停下來",run('var a=TK(100);G.paused=true;var b=TK(100);G.paused=false;__ov={id:"eventOverlay"};var d=TK(100);__ov=null;a>60&&b===0&&d===0'),run("[a,b,d].join()"));
    t("環境音關掉就沒有聲音，音效還在",run('SETTINGS.amb=0;var a=TK(100);SETTINGS.amb=.5;var m=__made;sfx("good");a===0&&__made>m'));
    t("畫面切到背景時不出聲",run('document.hidden=true;var a=TK(100);document.hidden=false;a')===0);
    t("人不在畫面上就聽不到",run('CAM.x=9000;AMB.biz=1e9;G.wx="rain";var a=TK(100);CAM.x=320;AMB.biz=0;a')===0);
    ["sun","cloud","rain","storm","wind","cold"].forEach(function(w){run('G.wx="'+w+'";for(var h=0;h<24;h+=3){G.clock=h*60;TK(20);}OFF.people.forEach(function(p,i){p.moving=i%2===0;p.bubble=i%3?null:"talk";});G.clock=750;TK(60);OFF.people.forEach(function(p){p.moving=false;p.bubble=null;});');});
    CO(run);function CO(run){run('CO_KEYS.forEach(function(k){NG(k);OFF.people.forEach(function(p){p.sc=undefined;});G.clock=700;AMB.biz=1;for(var i=0;i<4;i++){AMB.biz=1;__t+=1;TK(3);}});');}
    t("各種天氣、時間和公司跑過一遍，數字都正常",run("__bad")===0,run("__bad"));
    // 開不開聲音，遊戲結果都一樣
    [["adv","build"],["contract","soft"]].forEach(function(x){var J=[false,true].map(function(on){var q=boot(on);vm.runInContext(on?'startMusic();':"",q);q.runBot({strat:x[0],style:"tech",diff:"normal",seed:321,years:.8,co:x[1]});return vm.runInContext("serialize()",q).replace(/"(t|time|saved|at|date)":\d{12,}/g,"");});t("有沒有開聲音，同一局的結果都一樣（"+x[1]+"）",J[0]===J[1]&&J[0].length>5000,J[0].length+"/"+J[1].length);});
  });
};
