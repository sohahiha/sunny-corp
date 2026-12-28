"use strict";
/* ================= AI 公司部門樹：規則 =================
   資料在 data-ai-dept.js，畫面在 ui-ai-dept.js。狀態在 G.adp（舊存檔沒有就補，
   依既有空間與員工自動對應已開部門，不重複收費）。
   與既有 AI 機制整合，不另做一套：部門正式開設後透過包裝既有函數給加成——
   資料蒐集／管線 → dataCost（訓練資料費）、清洗／標註／微調／安全／合規 →
   aiMetric（幻覺率／安全分數）、壓縮 → aiMetric 延遲＋aiNeed（算力）、
   分散式訓練 → aiSpeed、算力基礎設施 → aiUnits／aiCostK、
   監控／AI 安全／QA → aiErrK／aiBugP（出狀況與部署 bug）、
   RAG／產品設計／客戶成功 → aiSat4（滿意度）、商務／整合／微調 → dressOffer（案價）、
   AI 安全／合規 → aiEntBlock（企業合約安全門檻）。每月客戶成功部門另拉滿意度。
   部門收入：每月依案量需求（員工＋付費客戶＋會員縮放）與主力人力量能結算
   （試營運半額、開設全額），部門案子結案也歸戶。事件隨機抽取。 */
function adpDef(){return {dept:{},seenLv:0,log:[],evN:0,evD:0};}
function adpOn(){return typeof aiCo==="function"&&aiCo();}
function adpFix(){
  if(!G)return;
  var fresh=!isObj(G.adp);
  if(fresh)G.adp=adpDef();var X=G.adp;
  if(!isObj(X.dept))X.dept={};
  Object.keys(X.dept).forEach(function(id){if(!ADP_DEPT[id])delete X.dept[id];});
  ADP_KEYS.forEach(function(id){
    var d=X.dept[id];if(!isObj(d))d=X.dept[id]={open:0,cases:0,rev:0,lastRev:0,lastCases:0};
    d.open=d.open?1:0;d.cases=numOr(d.cases,0,0);d.rev=numOr(d.rev,0,0);
    d.lastRev=numOr(d.lastRev,0,0);d.lastCases=numOr(d.lastCases,0,0);});
  X.seenLv=Math.floor(numOr(X.seenLv,0,0,4));
  X.evN=Math.floor(numOr(X.evN,0,0));X.evD=Math.floor(numOr(X.evD,0,0));
  X.log=Array.isArray(X.log)?X.log.filter(function(s){return typeof s==="string";}).slice(0,8):[];
  if(fresh&&adpOn()&&typeof roomsOf==="function"){
    var got=[];
    ADP_KEYS.forEach(function(id){
      var d=ADP_DEPT[id];
      if(adpRoomN(d)&&staffOf(d.role).length){X.dept[id].open=1;got.push(d.name);}
    });
    if(got.length)X.log.unshift("依既有空間與員工，自動對應已開部門："+got.join("、"));
  }
}
var _adpMigrate=migrate;
migrate=function(o){o=_adpMigrate(o);var keep=G;G=o;try{if(o.adp||o.co==="aico")adpFix();}catch(e){}G=keep;return o;};
function adp(){if(!isObj(G.adp))adpFix();return G.adp;}
function adpStaff(d){return staffOf(d.role).length;}
function adpRoomN(d){return roomsOf(d.room).length+(d.alt&&d.alt!==d.room?roomsOf(d.alt).length:0);}
function adpState(d){
  if(adp().dept[d.id].open)return "open";
  if(G.stage<d.lv-1)return "lock";
  if(adpRoomN(d)&&adpStaff(d))return "trial";
  return "ready";
}
function adpIsOpen(id){var d=ADP_DEPT[id];return !!d&&adpOn()&&adpState(d)==="open";}
function adpOpenCount(){return ADP_KEYS.filter(function(id){return adpIsOpen(id);}).length;}
function adpTrialCount(){return ADP_KEYS.filter(function(id){return adpState(ADP_DEPT[id])==="trial";}).length;}
function adpStaffEff(d){
  var share=ADP_KEYS.filter(function(id){var x=ADP_DEPT[id];
    return x.role===d.role&&["trial","open"].indexOf(adpState(x))>=0;}).length;
  return adpStaff(d)/Math.max(1,share);
}
function adpDemand(d){
  var L=bizL("aico"),cli=L?L.live.length:0,mem=L&&L.mb?aiMbN(L):0;
  return d.dem*(.4+G.staff.length/14+Math.min(1,cli/25)+Math.min(.6,mem/4000));
}
function adpServed(d){return Math.min(adpDemand(d),adpStaffEff(d)*d.cap);}
var ADP_SYN={pipe:[["collect",.1],["clean",.08]],label:[["clean",.08]],
  finetune:[["label",.1],["eval",.06]],eval:[["select",.08]],
  rag:[["pipe",.12],["finetune",.06]],serve:[["compress",.1],["monitor",.06]],
  monitor:[["serve",.08],["qa",.06]],compute:[["monitor",.06]],
  aisec:[["govern",.08]],bizdev:[["cs",.08],["prodeng",.06]],
  cs:[["rag",.08],["pmdept",.06]],trainflow:[["compute",.1],["select",.06]]};
function adpSynMul(d){
  var m=1;(ADP_SYN[d.id]||[]).forEach(function(a){if(adpIsOpen(a[0]))m+=a[1];});
  return m;
}
function adpMonthRev(d){
  var st=adpState(d);if(st!=="trial"&&st!=="open")return 0;
  return Math.round(adpServed(d)*d.fee*adpSynMul(d)*(st==="trial"?.5:1));
}
function adpUpkeep(d){return Math.round(d.cost*.015)+60;}
function adpLockWhy(d){
  return G.stage<d.lv-1?"公司升到「"+STAGES[d.lv-1].name+"」（"+ADP_LV[d.lv]+"）解鎖，現在是「"+STAGES[G.stage].name+"」":"";
}
function adpBlock(id){
  var d=ADP_DEPT[id];if(!d)return "沒有這個部門";
  var st=adpState(d);
  if(st==="lock")return adpLockWhy(d);
  if(st==="open")return "已經開設了";
  if(!adpRoomN(d))return "先蓋"+ROOMS[d.room].name+"（部門總覽或辦公室）";
  if(!adpStaff(d))return "先招一位"+ROLES[d.role].name;
  if(G.money<d.cost)return "資金不足，開設要 "+fmtMoney(d.cost);
  return "";
}
function adpOpen(id){
  if(!adpOn())return "";var e=adpBlock(id);if(e)return e;
  var d=ADP_DEPT[id];
  if(d.cost)addMoney(-d.cost,"build");
  adp().dept[id].open=1;
  var X=adp();X.log.unshift("開設「"+d.name+"」部門");if(X.log.length>8)X.log.pop();
  HOOK.log("「"+d.name+"」部門正式開設："+d.fx,"good");
  chron("開設 AI 部門「"+d.name+"」","stage");memoClear();
  return "";
}
function adpSync(){
  if(!adpOn())return;
  ADP_KEYS.forEach(function(id){
    var d=ADP_DEPT[id];
    if(d.lv===1&&!d.cost&&!adp().dept[id].open&&adpRoomN(d)&&adpStaff(d))adp().dept[id].open=1;
  });
}
function adpRoleOpen(deptId){
  var d=ADP_DEPT[deptId];
  return !!d&&adpOn()&&G.stage>=d.lv-1&&adpRoomN(d)>0;
}
function adpKpi(k){
  if(!adpOn())return null;adpSync();
  if(k==="dept")return adpOpenCount();
  if(k==="rev")return sum(ADP_KEYS,function(id){return adp().dept[id].lastRev;});
  return null;
}

/* ---------- 建造與案子門檻 ---------- */
var ADP_FURN_DEPT={};
ADP_KEYS.forEach(function(id){
  var d=ADP_DEPT[id],r=ADP_ROOM[d.room];
  if(r){ADP_FURN_DEPT[r.station]=id;ADP_FURN_DEPT[r.feature]=id;}
});
ADP_FURN_DEPT.adlabel="label";ADP_FURN_DEPT.adeval="eval";ADP_FURN_DEPT.adevalwall="eval";
ADP_FURN_DEPT.adpm="pmdept";ADP_FURN_DEPT.adpmwall="pmdept";
function adpRoomLocked(t){
  var r=ADP_ROOM[t];if(!r)return "";
  if(!adpOn())return "AI 公司的部門空間";
  var d=ADP_DEPT[ADP_KEYS.filter(function(id){return ADP_DEPT[id].room===t;})[0]];
  return d&&adpState(d)==="lock"?adpLockWhy(d):"";
}
var _adpRoomBiz=roomBiz;
roomBiz=function(t){
  if(ADP_ROOM[t]&&adpRoomLocked(t))return false;
  return _adpRoomBiz(t);
};
var _adpCanRoom=canBuildRoom;
canBuildRoom=function(k,t){
  var why=ADP_ROOM[t]?adpRoomLocked(t):"";
  if(why)return why+"，才能蓋"+ROOMS[t].name+"，部門總覽看得到條件";
  return _adpCanRoom(k,t);
};
var _adpFurnOk=furnOk;
furnOk=function(id){
  var dept=ADP_FURN_DEPT[id];
  if(dept){
    if(!adpOn())return false;
    var d=ADP_DEPT[dept];
    if(d&&adpState(d)==="lock"&&!adpRoomN(d))return false;
  }
  return _adpFurnOk(id);
};
var _adpTplOpen=tplOpen;
tplOpen=function(t){
  var dept=ADP_TPL_DEPT[t.id];
  if(dept){
    if(!adpOn())return false;
    var st=adpState(ADP_DEPT[dept]);if(st!==("trial")&&st!=="open")return false;
  }
  return _adpTplOpen(t);
};

/* ---------- 整合加成（包裝既有函數，部門開設才生效，總量封頂） ---------- */
/* 訓練資料費：蒐集與管線讓資料更便宜 */
var _adpDataCost=dataCost;
dataCost=function(k,d,o){
  var v=_adpDataCost(k,d,o);if(!adpOn())return v;
  var m=1;
  if(adpIsOpen("collect"))m-=.1;
  if(adpIsOpen("pipe"))m-=.08;
  return Math.round(v*Math.max(.78,m)/100)*100;
};
/* 模型指標：清洗／標註／微調降幻覺，安全／合規拉安全分數，壓縮／部署降延遲 */
var _adpMetric=aiMetric;
aiMetric=function(O,gap,hal,saf){
  var mt=_adpMetric(O,gap,hal,saf);if(!adpOn())return mt;
  var h=0,s=0,l=1;
  if(adpIsOpen("clean"))h+=.6;
  if(adpIsOpen("label"))h+=.8;
  if(adpIsOpen("finetune")){h+=1.2;s+=5;}
  if(adpIsOpen("eval"))h+=.5;
  if(adpIsOpen("aisec"))s+=7;
  if(adpIsOpen("govern"))s+=5;
  if(adpIsOpen("compress"))l-=.12;
  if(adpIsOpen("serve"))l-=.06;
  mt.hal=Math.round(clamp(mt.hal-Math.min(3,h),.5,45)*10)/10;
  mt.saf=Math.round(clamp(mt.saf+Math.min(14,s),3,99));
  mt.lat=Math.round(mt.lat*Math.max(.8,l)/10)*10;
  return mt;
};
/* 訓練速度：分散式訓練中心 */
var _adpSpeed=aiSpeed;
aiSpeed=function(L){
  var v=_adpSpeed(L);
  return adpOn()&&adpIsOpen("trainflow")?v*1.15:v;
};
/* 客戶算力需求：壓縮部門讓模型更省 */
var _adpNeed=aiNeed;
aiNeed=function(L){
  var v=_adpNeed(L);
  return adpOn()&&adpIsOpen("compress")?v*.9:v;
};
/* 全部算力與電費：算力基礎設施部門 */
var _adpUnits=aiUnits;
aiUnits=function(L){
  var v=_adpUnits(L);
  return adpOn()&&adpIsOpen("compute")?v*1.08:v;
};
var _adpCostK=aiCostK;
aiCostK=function(m){
  var v=_adpCostK(m);
  return adpOn()&&adpIsOpen("compute")?Math.round(v*.9*100)/100:v;
};
/* 出狀況機率：監控、AI 安全、QA */
var _adpErrK=aiErrK;
aiErrK=function(m){
  var v=_adpErrK(m);if(!adpOn())return v;
  var m2=1;
  if(adpIsOpen("monitor"))m2-=.15;
  if(adpIsOpen("aisec"))m2-=.15;
  if(adpIsOpen("qa"))m2-=.1;
  return clamp(v*Math.max(.62,m2),.3,3);
};
/* 部署 bug：QA、評估、監控 */
var _adpBugP=aiBugP;
aiBugP=function(m){
  var v=_adpBugP(m);if(!adpOn())return v;
  var m2=1;
  if(adpIsOpen("qa"))m2-=.25;
  if(adpIsOpen("eval"))m2-=.15;
  if(adpIsOpen("monitor"))m2-=.15;
  return clamp(v*Math.max(.5,m2),.02,.5);
};
/* 滿意度：RAG 拉品質、產品設計拉品質、客戶成功拉服務 */
var _adpSat4=aiSat4;
aiSat4=function(L,c,mk,cv){
  var S=_adpSat4(L,c,mk,cv);if(!adpOn())return S;
  if(adpIsOpen("rag"))S[0]=clamp(S[0]+4,0,100);
  if(adpIsOpen("prodeng"))S[0]=clamp(S[0]+3,0,100);
  if(adpIsOpen("serve"))S[2]=clamp(S[2]+4,0,100);
  if(adpIsOpen("cs"))S[3]=clamp(S[3]+6,0,100);
  return S;
};
/* 案子價錢：商務 POC、系統整合、微調是客戶願意多付錢的專業 */
var _adpDress=dressOffer;
dressOffer=function(o){
  _adpDress(o);
  if(!adpOn()||o.biz!=="aico")return;
  var m=1;
  if(adpIsOpen("bizdev"))m+=.05;
  if(adpIsOpen("integr"))m+=.04;
  if(adpIsOpen("finetune"))m+=.04;
  if(m>1)o.pay=Math.round(o.pay*m/100)*100;
};
/* 企業合約安全門檻：AI 安全與合規部門讓審查更容易過 */
var _adpEntBlock=aiEntBlock;
aiEntBlock=function(L){
  var e=_adpEntBlock(L);if(!e||!adpOn())return e;
  var m=aiModel(L.use);
  if(m&&e.indexOf("安全分數")>=0&&(adpIsOpen("aisec")||adpIsOpen("govern"))&&
     m.mt.saf>=AIENT.saf-10&&L.lv>=AIENT.lv&&G.rep>=AIENT.rep&&L.ent.length<8)return "";
  return e;
};
/* 部門案子結案歸戶 */
var _adpFinish=finishContract;
finishContract=function(p){
  var dept=p&&ADP_TPL_DEPT[p.tpl],before=dept?G.money:0;
  _adpFinish(p);
  if(dept&&adpOn()){
    adpFix();var e=adp().dept[dept];
    e.cases+=1;e.rev+=Math.max(0,Math.round(G.money-before));
  }
};

/* ---------- 部門事件：依已開部門隨機抽取（日常／季節／危機／連鎖） ---------- */
function adpEvFx(f){
  var m=[],L=bizL("aico"),main=L&&aiModel(L.use);
  if(f.risk&&!chance(f.risk))return "幸好沒事";
  if(f.m){var v=Math.round(f.m*bizUnit());addMoney(v,"event");m.push((v>0?"+":"−")+fmtMoney(Math.abs(v)));}
  if(f.rep){G.rep=clamp(G.rep+f.rep,0,100);m.push("名聲 "+(f.rep>0?"+":"−")+Math.abs(f.rep));}
  if(f.bra){G.brand=clamp(G.brand+f.bra,0,100);m.push("知名度 +"+f.bra);}
  if(f.mor){mor(f.mor);m.push("士氣 "+(f.mor>0?"+":"−")+Math.abs(f.mor));}
  if(f.sat&&L)L.live.forEach(function(c){c.sat=clamp((c.sat||60)+f.sat,0,100);});
  if(f.sat)m.push("客戶滿意度 "+(f.sat>0?"+":"−")+Math.abs(f.sat));
  if(f.cap&&main){main.cap=Math.round((main.cap+f.cap)*10)/10;m.push("主力模型能力 "+(f.cap>0?"+":"−")+Math.abs(f.cap));}
  if(f.hal&&main){main.mt.hal=Math.round(clamp(main.mt.hal+f.hal,.5,45)*10)/10;m.push("幻覺率 "+(f.hal>0?"+":"−")+Math.abs(f.hal)+"%");}
  if(f.slow&&L&&L.train)L.train.slow=G.day+f.slow;
  if(f.slow)m.push("訓練降速 "+f.slow+" 天");
  if(f.mem&&L&&L.mb&&L.mb.on){L.mb.paid=Math.max(0,L.mb.paid*(1+f.mem));L.mb.free=Math.max(0,L.mb.free*(1+f.mem));
    m.push("會員 "+(f.mem>0?"+":"−")+Math.round(Math.abs(f.mem)*100)+"%");}
  return m.join("，")||"就這樣過去了";
}
var ADP_EV=[
["trainflow","訓練 Loss 突然爆炸","半夜監控牆跳紅：Loss 從 1.2 衝到 38，梯度全是 NaN。值班工程師盯著曲線，手放在鍵盤上不敢動。",
  [["回滾到上一個檢查點，降學習率重練","花錢，訓練降速 5 天，士氣 −",{m:-1.5,slow:5,mor:-2}],
   ["硬著頭皮繼續，看它自己回來","有風險，模型能力可能 −3",{risk:.5,cap:-3}]]],
["compute","GPU 叢集一櫃停了","散熱風扇異音之後，整櫃離線。客戶的回應開始變慢，訓練也排不進去。",
  [["馬上叫修，租雲端補算力","花錢，客戶滿意度 −2",{m:-2,sat:-2}],
   ["降載硬撐，等零件到","客戶滿意度 −6，名聲 −1",{sat:-6,rep:-1}]]],
["label","標註品質被客戶抓包","客戶抽查標註資料，發現同一張圖三個人標了三種答案，質問你們的品質控管在哪裡。",
  [["全面複審，補交叉審核流程","花錢，名聲 +2，滿意度 +3",{m:-1.2,rep:2,sat:3}],
   ["只修被抓到的那一批","有風險，名聲可能 −3",{risk:.45,rep:-3}]]],
["finetune","模型幻覺上了新聞","主力模型一本正經地編了一個不存在的法規條文，被截圖轉傳，記者打電話來了。",
  [["公開說明，緊急對齊更新","花錢，幻覺率 −1.5%，名聲 +1",{m:-1.5,hal:-1.5,rep:1}],
   ["低調修掉，不回應","名聲 −3，滿意度 −4",{rep:-3,sat:-4}]]],
["serve","客戶用量一夜暴增","一位客戶的產品上了節目，用量變成平常的八倍，API 開始排隊。",
  [["自動擴縮容＋租雲端撐過去","花錢，滿意度 +4，名聲 +1",{m:-2,sat:4,rep:1}],
   ["啟動速率限制，先保大客戶","滿意度 −5",{sat:-5}]]],
["select","開源模型突然超越","社群放出新開源模型，基準分數比你們的主力還高，客戶開始問：為什麼不直接用免費的？",
  [["公布你們的評測與服務差異，降價迎戰","花錢，名聲 +2，滿意度 +2",{m:-1,rep:2,sat:2}],
   ["加速下一版訓練，正面迎戰","士氣 +2，有風險能力 −2",{mor:2,risk:.4,cap:-2}]]],
["compute","算力漲價通知","雲端廠商寄來漲價信：GPU 時租 +30%，下個月生效。財務看著你。",
  [["簽長約鎖價，調度最佳化","花錢，士氣 +1",{m:-1.8,mor:1}],
   ["把漲幅轉嫁給客戶","滿意度 −6",{sat:-6}]]],
["govern","著作權訴訟找上門","一位創作者主張訓練資料用了他的作品，律師函和對照圖一起寄到。",
  [["查證後付授權費，補資料血緣","花錢，名聲 +1",{m:-2.5,rep:1}],
   ["下架爭議資料，重練受影響部分","模型能力 −1.5，幻覺率 −0.5%",{cap:-1.5,hal:-.5}]]],
["aisec","Prompt 注入攻擊","有人用精心設計的提示詞，讓客服模型說出了系統指令，截圖在社群流傳。",
  [["緊急修補防護，公開攻防報告","花錢，名聲 +2，滿意度 +2",{m:-1.5,rep:2,sat:2}],
   ["悄悄修掉","有風險，名聲可能 −4",{risk:.4,rep:-4}]]],
["eval","明星研究員被挖角","大廠開了兩倍薪水，你們的評測負責人把離職信放在桌上，說想談談。",
  [["加薪＋研究自由度留人","花錢，士氣 +3",{m:-2,mor:3}],
   ["祝福他，請他交接評測集","士氣 −3",{mor:-3}]]],
["prodeng","新模型發布會","發布會前一晚，簡報和 Demo 都準備好了。明天是爆紅還是翻車，沒人知道。",
  [["照計畫發布，客服全員待命","會員 +12%，名聲 +2",{mem:.12,rep:2,m:-1}],
   ["保守一點，先給企業客戶試用","滿意度 +3，會員 +3%",{sat:3,mem:.03}]]],
["bizdev","企業大單 POC","一家大企業想做 POC，範疇很大、時程很趕，成功了是年度合約，失敗了全公司都知道。",
  [["接，組專隊衝刺","花錢，有風險名聲 −3，成功滿意度 +5",{m:-2,risk:.35,rep:-3,sat:5}],
   ["縮小範疇，先做能贏的部分","名聲 +1，滿意度 +2",{rep:1,sat:2}]]],
["rag","知識庫答錯關鍵問題","RAG 系統引用了過期文件，客戶的客服照著回答，差點造成合約糾紛。",
  [["全面更新知識庫，加重排序與引用標示","花錢，滿意度 +4，幻覺率 −0.8%",{m:-1.2,sat:4,hal:-.8}],
   ["先下架那份文件","滿意度 −3",{sat:-3}]]],
["monitor","資料漂移警報","監控顯示輸入分布悄悄變了，模型準確率三週掉了 6%，還沒有客戶發現。",
  [["啟動自動重訓與灰度發布","花錢，模型能力 +1，滿意度 +2",{m:-1.5,cap:1,sat:2}],
   ["再觀察兩週","有風險，滿意度可能 −6",{risk:.5,sat:-6}]]],
["cs","大客戶續約危機","最大客戶的窗口換人了，新窗口說要重新評估供應商，續約只剩一個月。",
  [["派客戶成功團隊駐點，拿成效報告談","花錢，滿意度 +6",{m:-1.5,sat:6}],
   ["給折扣先留住","花錢，滿意度 +2",{m:-2.5,sat:2}]]],
["collect","資料來源斷供","主要資料供應商被收購，新合約價格翻倍，授權範圍還縮水。",
  [["轉合成資料＋客戶授權資料補上","花錢，模型能力 +0.5",{m:-1.5,cap:.5}],
   ["簽新約，先保住供應","花錢更多，士氣 −1",{m:-3,mor:-1}]]]
];
function adpEvent(){
  var ok=ADP_EV.map(function(e,i){return i;}).filter(function(i){
    return adpIsOpen(ADP_EV[i][0]);});
  if(!ok.length)return;
  var X=adp(),e=ADP_EV[pick(ok)];X.evN++;X.evD=G.day;
  G.queue.push({type:"event",ev:{title:e[1],text:e[2],
    choices:e[3].map(function(c){return {t:c[0],sub:c[1],
      fn:function(){return adpEvFx(c[2]);}};})}});
}

/* ---------- 每週／每月 ---------- */
var _adpExtDay=extDay;
extDay=function(wk){
  _adpExtDay(wk);
  if(!wk||!adpOn())return;
  adpFix();adpSync();var X=adp();
  var lv=G.stage+1;
  if(lv>X.seenLv){
    var fresh=ADP_KEYS.filter(function(id){var d=ADP_DEPT[id];return d.lv>X.seenLv&&d.lv<=lv;})
      .map(function(id){return ADP_DEPT[id].name;});
    X.seenLv=lv;
    if(fresh.length)HOOK.log("部門樹解鎖："+fresh.join("、")+"。到「模型與服務 → 部門總覽」蓋空間、招主力、開設部門","good");
  }
  if(G.day-X.evD>=21)adpEvent();
};
var _adpMonthPre=extMonthPre;
extMonthPre=function(){
  _adpMonthPre();
  if(!adpOn())return;
  adpFix();adpSync();var X=adp(),rev=0,up=0;
  ADP_KEYS.forEach(function(id){
    var d=ADP_DEPT[id],st=adpState(d),r=adpMonthRev(d),e=X.dept[id];
    e.lastRev=r;e.lastCases=st==="trial"||st==="open"?Math.round(adpServed(d)):0;
    if(r>0){e.cases+=adpServed(d);e.rev+=r;rev+=r;}
    if(st==="open"&&d.cost>0)up+=adpUpkeep(d);
  });
  if(rev>0)addMoney(rev,"contract");
  if(up>0)addMoney(-up,"upkeep");
  /* 客戶成功部門：每月把不滿意的客戶拉回來一點 */
  if(adpIsOpen("cs")){
    var L=bizL("aico");
    if(L)L.live.forEach(function(c){if((c.sat||60)<70)c.sat=clamp((c.sat||60)+3,0,100);});
  }
};
