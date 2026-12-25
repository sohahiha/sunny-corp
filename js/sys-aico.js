"use strict";
/* ================= AI 公司 =================
   三種資源：算力（機櫃＋雲端）、資料、模型。算力分給 服務客戶／訓練／研究。
   案子做完會變成上線客戶，每月付費，也一直佔著算力。市場水準每月 +0.5，自己的模型不會退步，但會被追過。 */
var AI_RES=["ai","ml","gen","agent","aisafe"].filter(function(k){return RESEARCH[k];});
function aiMarket(){var L=bizL("aico");return 40+((G.year-1)*12+G.month-1)*.5+(L?L.mk:0);}
function aiModel(id){var L=bizL("aico");return L&&L.models.filter(function(m){return m.id===id;})[0]||null;}
/* 這個模型做這種案子的能力：專長對 +10，不對 −10 */
function aiCap(m,t){if(!m)return aiMarket()-5;return m.cap+(t&&t.sp?(m.sp===t.sp?10:-10):0);}
function rackCap(){return Math.floor(2+roomLvSum("modellab")*8+roomLvSum("server")*6+roomLvSum("datacenter")*30);}
function aiUnits(L){return ((L.racks*RACK.u)*(L.heat>0?.7:1)+L.cloud)*(L.give>G.day?.9:1);}
function aiNeed(L){return sum(L.live,function(c){return c.m?c.u*(c.g||1):0;})+(L.api?Math.round(20*bizScale()):0);}
function aiServe(L){var n=aiNeed(L);return n?Math.min(1.2,aiUnits(L)*L.split[0]/100/n):1.2;}
/* 收費：fm 0 固定、1 照用量、2 保底加用量；g 用量長大多少、um 這個月用了平常的幾倍 */
function aiFeeM(c){var x=(c.um||1)*(1+((c.g||1)-1)*.8);return c.fm===1?x:c.fm===2?.8+Math.max(0,x-.8)*.75:1;}
function aiFee(c){return Math.round(c.fee*aiFeeM(c)*(c.sat>=60?1:c.sat/60));}
function aiFm(v){var L=bizL("aico");if(!AFEE[v])return "";if(AFEE[v].lv&&L.lv<AFEE[v].lv)return "事業 "+AFEE[v].lv+" 級才談得到";L.fm=+v;return "";}
BZ.aico={
  init:function(L){L.racks=0;L.cloud=0;L.cloudD=0;L.split=[60,30,10];L.models=[];L.train=null;L.live=[];L.wait=[];L.use=0;L.mk=0;L.heat=0;L.odd=0;L.api=0;L.law=0;L.auto=0;L.fm=0;L.give=0;},
  fix:function(L){L.live=L.live.filter(function(c){return c&&isFinite(c.fee);});L.live.forEach(function(c){if(!AFEE[c.fm])c.fm=0;if(!(c.g>=1&&c.g<4))c.g=1;if(!(c.um>0&&c.um<4))c.um=1;});if(!AFEE[L.fm])L.fm=0;if(L.split.length!==3||L.split.some(function(v){return !(v>=0&&v<=100);}))L.split=[60,30,10];if(L.train&&!ASIZE[L.train.k])L.train=null;if(L.use&&!L.models.some(function(m){return m&&m.id===L.use;}))L.use=0;},
  goal:function(L){return L.live.length>=3;},
  duty:function(L){var n=sum(L.live,function(c){return .05+c.fee/1200;})+(L.train?9*Math.sqrt(bizScale()):0);return n?{mod:n}:{};},
  start:function(p,L){p.ai=L.use||0;if(!p.ai)p.pay=Math.round(p.pay*.8/100)*100;if(TPL[p.tpl].more&&chance(TPL[p.tpl].more))p.aim=1;},
  pre:function(p,L){var t=TPL[p.tpl],d=aiCap(aiModel(p.ai),t)-(aiMarket()+t.cap);addQ(p,clamp(d*.5,-14,9));if(L.spec==="pro")p.pay=Math.round(p.pay*1.2);},
  fin:function(p,L,q,pay){if(q>=p.minQ-12)bizAsk("aico","atest",{c:p.client,n:p.name,v:Math.round(pay*.08/10)*10,u:AUNIT[p.size],m:p.ai||0,t:p.tpl},4);},
  day:function(L,wk){
    if(L.heat>0)L.heat--;L.wait=L.wait.filter(function(w){if(w.d>G.day)return true;L.live.push({c:w.c,n:w.n,fee:w.v,u:w.u,m:w.m,t:w.t,e:w.e,sat:72,d:G.day,fm:realRamp()>0?L.fm:0,g:1,um:1});HOOK.log("「"+w.c+"」的"+w.n+"上線了，每月 "+fmtMoney(w.v),"good");return false;});
    var U=aiUnits(L),n=aiNeed(L),sv=U*L.split[0]/100,tr=U*L.split[1]/100+Math.max(0,sv-n),rs=U*L.split[2]/100;      // 服務用不完的，自動拿去訓練
    if(rs)G.research.rp+=rs/10*(L.spec==="open"?1.6:1);
    if(L.train){var T=L.train;T.d+=tr*(.6+.4*covOf("mod"))*(1+Math.min(.24,roomLvSum("modellab")*.08));
      if(!T.chk&&T.d>=T.n*.5){T.chk=1;if(chance(.45))bizAsk("aico","achk",T.id,4);}
      if(L.train&&T.d>=T.n)aiDone(L);}
  },
  week:function(L){
    var r=aiServe(L),mk=aiMarket(),cv=covOf("mod");
    L.live.slice().forEach(function(c){
      var t=TPL[c.t]||{cap:-20},gap=aiCap(aiModel(c.m),t)-(mk+t.cap),goal=78+Math.min(12,gap*.6)-(c.m?Math.max(0,1-r)*60:0)-(gap<0?-gap*1.4:0)-(1-cv)*14;c.sat=clamp(c.sat+(goal-c.sat)*.2,0,100);
      if(chance(.0035+(c.sat<50?(50-c.sat)*.004:0))){L.live.splice(L.live.indexOf(c),1);HOOK.log("「"+c.c+"」停用了"+c.n+(c.sat<50?"，說回應太慢":""),"bad");}
    });
  },
  why:function(L){var r=aiServe(L);return r<1?"算力只夠 "+pct(r)+"，客戶會覺得變慢。":L.live.some(function(c){return c.g>1.4;})?"客戶越用越多，算力記得跟著加。":"";},
  month:function(L){
    L.live.forEach(function(c){if(c.fm)c.um=clamp(1.02*Math.exp(gauss()*.3),.6,1.8);});hpMonth("aico","mle",65,.1);
    var old=aiModel(L.use);if(old&&old.lic&&G.day>=old.lic){old.lic=G.day+336;bizAsk("aico","alic",{id:old.id,c:Math.round(dataCost(old.k,"buy")*.3/100)*100},6);}
    var f=sum(L.live,aiFee)*(L.spec==="open"?.8:1);if(f)bizInc("aico",f);
    var e=L.racks*RACK.fee*(gevOn("energy")?1.5:1)*(roomLvSum("datacenter")?.8:1)+L.cloud*CLOUD_FEE;if(e)bizPay("aico",e,"電費與雲端");
    if(L.api){var b=aiBest(L),m=b?b.cap-aiMarket()+10:0;if(m>0)bizInc("aico",m*700*bizScale()*(L.spec==="open"?.4:1),false,"開放模型");else{L.api=0;HOOK.log("自家模型被市場追過太多，沒有人要租了","bad");}}
    if(L.law&&chance(L.law)){L.law=0;bizPay("aico",bizUnit()*12);G.rep=clamp(G.rep-3,0,100);HOOK.log("訓練資料的原作者提告，付了和解金","bad");}
  },
  quarter:function(L){
    if(realRamp()>0)L.live.forEach(function(c){if(c.sat>=60&&c.g<2)c.g=Math.min(2,c.g*rand(1.02,1.1));});
    if(chance(.16)){L.mk+=3;newsPush("深井智慧發表了超強的新模型，沒有解釋怎麼做的。市場水準 +3");HOOK.log("對手發表超強新模型，市場水準 +3","bad");}
    var s=(done("aisafe")?.7:1)*(1-cov("sec")*.4)*(bizL("cyber")?.7:1),bad=L.live.filter(function(c){return chance(c.e*s);})[0];if(bad)bizAsk("aico","aerr",{c:bad.c,n:bad.n,v:bad.fee,t:bad.t},3);
  },
  fx:function(L,q){if(q.heat)L.heat=q.heat;if(q.cap)L.models.forEach(function(m){m.cap+=q.cap;});},
  busy:function(L){return L.train?"模型還在訓練":"";}
};
function aiBest(L){return L.models.slice().sort(function(a,b){return b.cap-a.cap;})[0]||null;}
function aiDone(L){
  var T=L.train,S=ASIZE[T.k],D=ADATA[T.data],team=clamp((roleSkill("mle")-50)*.3,-6,9),res=AI_RES.filter(done).length*2;L.train=null;
  var c=aiMarket()+S.cap+team+D.q+res+gauss()*2-(T.bad||0),m={id:G.nextPid++,n:"夢想-"+(L.models.length+1),cap:Math.round(c*10)/10,sp:T.sp,k:T.k,day:G.day};if(T.data==="buy")m.lic=G.day+336;
  if(D.risk)L.law=.012;G.stats.models=(G.stats.models||0)+1;if(m.cap<aiMarket()-22){L.odd++;HOOK.log("模型練壞了，放進展示櫃當「怪模型」第 "+L.odd+" 號","bad");return;}
  L.models.push(m);if(L.models.length>12)L.models.shift();if(m.cap>aiMarket())G.stats.modelTop=1;var cur=aiModel(L.use);if((cur?cur.cap:aiMarket()-9)<m.cap)L.use=m.id;
  G.rep=clamp(G.rep+1.5,0,100);HOOK.log("自家模型「"+m.n+"」完成，能力 "+m.cap.toFixed(1)+"（市場 "+aiMarket().toFixed(1)+"）","good");HOOK.sfx("fanfare");chron("訓練出自家模型「"+m.n+"」","tech");
}
ASK.atest={safe:3,rush:1,title:"交付之前，要測試多久？",text:function(a){var t=TPL[a.ref.t];return "「"+a.ref.c+"」的"+a.ref.n+"做好了。上線之後每月會付 "+fmtMoney(a.ref.v)+(a.ref.m?"，會佔用 "+a.ref.u+" 單位算力":"（用租來的模型，月費只有一半）")+"。"+(t&&t.care?"這個案子出錯很嚴重，建議測久一點。":"");},
  ch:function(a){return ATEST.map(function(T){return {t:T.name,sub:"每季出狀況的機率 "+Math.round(T.e*100)+"%",fn:function(){var L=bizL("aico"),r=a.ref,t=TPL[r.t]||{};L.wait.push({c:r.c,n:r.n,v:Math.max(20,Math.round(r.v*(r.m?1:.5)/10)*10),u:r.u,m:r.m,t:r.t,e:T.e*(t.care&&T.d<20?2:1),d:G.day+T.d});return T.d?"開始測試，"+T.d+" 天後上線":"直接上線了";}};});}};
ASK.achk={safe:1,title:"訓練曲線不太漂亮",text:"工程師盯著圖表說：「它好像在背答案，不是在學。」",ch:function(a){return [{t:"繼續練",sub:"一半機率最後能力 −6",fn:function(){var T=bizL("aico").train;if(T&&chance(.5))T.bad=6;return "先相信它";}},{t:"調整做法",sub:"多花兩成時間",fn:function(){var T=bizL("aico").train;if(T)T.n*=1.2;return "重新整理資料，再練一段";}},{t:"放棄這次",sub:"",fn:function(){bizL("aico").train=null;return "停止訓練";}}];}};
ASK.alic={title:"資料的授權到期了",text:function(){return "當初買來訓練模型的資料，一年的授權用完了。對方的信寫得很客氣，帳單沒有。";},ch:function(a){var L=bizL("aico"),m=aiModel(a.ref.id);if(!m)return [{t:"好",fn:function(){return "";}}];return [{t:"再續一年",sub:"花 "+fmtMoney(a.ref.c),fn:function(){bizPay("aico",a.ref.c,"資料授權");return "簽好了";}},{t:"不續，把那些資料拿掉",sub:"這個模型的能力 −4",fn:function(){m.cap-=4;m.lic=0;return "它忘記了一些事，但看起來沒有很在意";}}];}};
ASK.aerr={safe:0,rush:1,title:function(a){return "「"+a.ref.c+"」的 AI 出了狀況";},text:function(a){return ({ai_menu:"它把「螞蟻上樹」翻成「樹上有一百隻螞蟻」，客人笑到拍照上傳。",ai_bot:"客人問營業時間，它回答：「我也想下班。」",ai_med:"它把一張正常的片子標成紅色，還好醫生有再看一次。"})[a.ref.t]||"它很有自信地給了一個完全錯誤的答案。";},
  ch:function(a){var L=bizL("aico"),v=Math.max(300,a.ref.v*3),c=L.live.filter(function(x){return x.c===a.ref.c&&x.n===a.ref.n;})[0];return [{t:"馬上修，公開說明",sub:"花 "+fmtMoney(v),fn:function(){bizPay("aico",v);if(c){c.e*=.5;c.sat=clamp(c.sat+4,0,100);}return "客戶說：「你們至少有承認。」";}},{t:"悄悄修掉",sub:"三成機率被發現",fn:function(){if(chance(.3)){G.rep=clamp(G.rep-3,0,100);if(c)c.sat-=25;return "被客戶發現了，很生氣";}return "沒有人注意到";}},{t:"免費一個月賠罪",sub:"滿意度 +12",fn:function(){bizPay("aico",a.ref.v);if(c)c.sat=clamp(c.sat+12,0,100);trustAdd(a.ref.c,4);return "客戶接受了";}}];}};

/* ---------- 玩家可以做的事 ---------- */
function buyRack(n){var L=bizL("aico");n=n||1;if(L.racks+n>rackCap())return "放不下了，蓋模型實驗室、機房或資料中心才能多放（最多 "+rackCap()+" 櫃）";if(G.money<RACK.cost*n)return "資金不足";bizPay("aico",RACK.cost*n,"買機櫃");L.racks+=n;return "";}
function setCloud(d){var L=bizL("aico"),st=Math.round(10*Math.max(1,bizScale()));if(d>0){L.cloud+=st;L.cloudD=G.day+28;return "";}if(!L.cloud)return "";if(G.day<L.cloudD)return "雲端最短租 28 天，還有 "+(L.cloudD-G.day)+" 天";L.cloud=Math.max(0,L.cloud-st);return "";}
function setSplit(i,d){var L=bizL("aico"),s=L.split,v=clamp(s[i]+d,0,100),r=100-v,o=[0,1,2].filter(function(x){return x!==i;}),t=s[o[0]]+s[o[1]];s[i]=v;s[o[0]]=t?Math.round(r*s[o[0]]/t/5)*5:Math.round(r/2/5)*5;s[o[0]]=clamp(s[o[0]],0,r);s[o[1]]=r-s[o[0]];return "";}
function dataCost(k,d){return Math.round(ADATA[d].c*ASIZE[k].ud*20/100)*100;}
function trainBlock(k,d){var L=bizL("aico"),S=ASIZE[k],D=ADATA[d];if(!S||!D)return "選一種規模和資料";if(L.train)return "已經有模型在訓練";if(L.lv<S.lv)return "事業 "+S.lv+" 級才能訓練"+S.name+"模型";if(D.min&&L.live.length<D.min)return "要有 "+D.min+" 位上線客戶";if(!aiUnits(L))return "先買機櫃或租雲端";return G.money<dataCost(k,d)?"資金不足":"";}
function trainStart(k,sp,d){var e=trainBlock(k,d);if(e)return e;if(!ASP[sp])sp="lang";var L=bizL("aico");bizPay("aico",dataCost(k,d),"訓練資料");L.train={id:G.nextPid++,k:k,sp:sp,data:d,d:0,n:ASIZE[k].ud,chk:0,bad:0};HOOK.log("開始訓練"+ASIZE[k].name+"模型（"+ASP[sp]+"）","");return "";}
function useModel(id){var L=bizL("aico");L.use=aiModel(+id)?+id:0;return "";}
function setApi(){var L=bizL("aico"),b=aiBest(L);if(L.api){L.api=0;return "";}if(L.lv<4)return "事業 4 級才能開放";if(!b||b.cap<aiMarket()-10)return "模型能力要接近市場水準";L.api=1;return "";}
/* 內部助手：1 全面導入、2 先上課、3 志願者 */
function aiHelp(k){var L=bizL("aico"),c=bizUnit()*3;if(L.auto)return "已經導入了";if(!L.models.length)return "要先有自家模型";if(k===2){if(G.money<c)return "資金不足";bizPay("aico",c);mor(-1);L.autoD=G.day+28;G.staff.forEach(function(s){s.skill=Math.min(99,s.skill+1);s.pot=Math.max(s.pot,s.skill);});}else{mor(k===1?-8:2);L.autoD=G.day;}L.auto=k;memoClear();return "";}
function aiBoost(){var L=G.biz&&G.biz.lines.aico;return !L||!L.auto||G.day<(L.autoD||0)?1:L.auto===3?1.03:1.06;}
var _aRate=staffRate;staffRate=function(s){var r=_aRate(s);return G.biz&&G.biz.lines.aico?r*aiBoost():r;};
