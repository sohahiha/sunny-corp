"use strict";
/* ================= 更像現實（二）：軟體接案、舊存檔 =================
   軟體的案子（沒有事業線的那些）：中型以上要驗收、上線後有保固、大型以上可以選照時間算。
   這個檔案最後載入，所以它包住的 finishContract 是最外面那一層。 */
var ACCS=["按鈕的顏色要再「有活力一點」","標題太大，老闆的名字太小","手機上的圖會跑到外面","表單送出之後沒有說謝謝","背景音樂不能關掉","客戶的狗的照片，要放在首頁","下載的檔名是「最後版_真的最後_3」","搜尋「杯子」會出現「被子」"];
var WTYS=["客戶說網站打不開。查了兩小時，是他家的網路沒繳錢","有人一口氣上傳了四千張貓的照片，系統睡著了","換了一個月份，日期就全部變成 1970 年","客戶把密碼改成很安全的一串，然後忘了"];
function softJob(p){return p.kind==="contract"&&!p.biz&&!!G.job&&!p.xm;}
/* 驗收：品質剛好及格或不到，客戶會列幾個要改的地方 */
function softCheck(p){
  if(!softJob(p)||p.size<1||p.acc||realRamp()<=0)return false;p.acc=1;var d=projQuality(p)-p.minQ;if(d>=6)return false;
  return own(function(){
    if(!chance(realF()))return false;var n=irand(1,3),l=shuffle(ACCS.slice()).slice(0,n);jobWork(p,.06+.1*clamp((6-d)/20,0,1));p.days+=2;p.left+=2;
    HOOK.log("「"+p.client+"」驗收時列了 "+n+" 個要改的地方："+l.join("；"),"");return projDone(p)<projTotal(p)-1e-6;
  });
}
var _r2Fin=finishContract;finishContract=function(p){
  if(softCheck(p))return;if(p.tm&&p.left<0)p.left=Math.ceil(p.left/2);
  var w=softJob(p)&&p.size>=1&&projQuality(p)<p.minQ+10,c=p.client,u=projTotal(p)*.04;_r2Fin(p);
  if(w&&realRamp()>0)own(function(){if(chance(.42*realF()))G.biz.wty.push({d:G.day+irand(5,30),c:c,u:Math.round(u)});});
};
/* 保固：回去修的時候，會先用掉工程師一點時間 */
function softDawn(){
  var B=G.biz;B.wty=B.wty.filter(function(w){if(w.d>G.day)return true;B.fixT+=w.u;HOOK.log("保固：「"+w.c+"」打電話來。"+pick(WTYS),"");return false;});
  if(!(B.fixT>0))return;if(!bizKeys().length){B.duty={};B.got={};}var x=Math.min(B.fixT,Math.max(6,dailyOut("tech")*.35));B.duty.tech=(B.duty.tech||0)+x;B.fixT=Math.max(0,B.fixT-x);
}
KDAWN.push(softDawn);
/* 大型以上：一次包到好，或照時間算 */
JASK.tm={
  title:function(){return "這件案子要怎麼算錢？";},text:function(a){var p=jobProj(a.ref.p);return p?"「"+p.client+"」的"+p.name+"很大，做到一半很可能會變。先講好怎麼算，之後比較不會吵架。":"這件案子已經結束了。";},
  ch:function(a){var p=jobProj(a.ref.p);if(!p||p.phase!=="dev"||p.tm)return [];return [{t:"一次包到好",sub:"報酬不變，改需求要另外談",fn:function(){return "合約簽好了";}},{t:"照時間算",sub:"報酬 −4%，改需求一定會加錢，遲到的扣款減半，但客戶會一直問進度",fn:function(){p.tm=1;p.pay=Math.round(p.pay*.96/10)*10;mor(-1);return "他馬上問了第一次進度";}}];}
};
var _r2Accept=acceptOffer;acceptOffer=function(id){
  var e=_r2Accept(id),p=e?null:jobProj(id);if(p&&softJob(p)&&p.size>=2&&!p.rush&&realRamp()>=1)jobAsk("tm",{p:p.id},3,true);return e;
};

/* ---------- 舊存檔：從讀檔那天開始，84 天慢慢加滿 ---------- */
KDAWN.push(function(){if(!G.biz.rt)return;G.biz.rt=0;kitTell({kick:"更新說明",title:"生意變得更像真的了",text:"從今天起，每一行都多了現實中的花費：店租、食材、退貨、廣告、招生費。它們會在 "+REAL_DAYS+" 天內慢慢加上來，不會突然變貴。",note:"到「專案 → 事業」，最上面有「這個月的帳」，看得到每一筆錢花到哪裡",ic:"folder",tone:"#fcf1d8",good:1});});
SAVE_VER=10;
var _r2Def=stateDefaults;stateDefaults=function(){var o=_r2Def();o.biz.wty=[];o.biz.fixT=0;o.biz.rt=0;return o;};
var _r2Mig=migrate;migrate=function(o){
  var old=!(o.v>=10),had=isObj(o.biz);if(had&&!Array.isArray(o.biz.wty))o.biz.wty=[];o=_r2Mig(o);var B=o.biz;if(!Array.isArray(B.wty))B.wty=[];
  B.wty=B.wty.filter(function(w){return isObj(w)&&isFinite(w.d)&&isFinite(w.u)&&typeof w.c==="string";});B.fixT=numOr(B.fixT,0,0,1e6);B.rt=B.rt?1:0;if(old){B.r0=Math.max(1,numOr(o.day,1));B.rt=1;}
  o.v=SAVE_VER;return o;
};

/* ---------- 成就 ---------- */
kitAch([["rl_red","賠錢也要學到東西","收掉一家一直賠錢的店",function(){return !!G.stats.shutLoss;}],["rl_case","成功案例","陪客戶改善，做出 5 個成功案例",function(){var L=bizL("consult");return !!L&&L.cases>=5;}],
  ["rl_renew","下一期見","一個班有 10 位以上的續報學生",function(){var L=bizL("edu");return !!L&&L.cls.some(function(c){return c.re>=10;});}],["rl_debt","電話打不通","有一筆尾款真的收不回來",function(){return (G.stats.debtBad||0)>0;}],["rl_brand","自己的名字","旗下藝人推出聯名商品",function(){var L=bizL("talent");return !!L&&L.art.some(function(a){return a.br>0;});}]]);
