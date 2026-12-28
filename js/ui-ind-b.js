"use strict";
/* ================= 介面：電競戰隊的分頁 =================
   TABX 格式見 ui-inn.js，要在 ui-inn.js 之後載入（TABX 已存在）。
   prod／lab／market 有自己的畫面，顯示 BZ.esport 的真實數字；其他分頁先改名，沿用原本畫面。
   選手不是員工：名單、賽季、轉會都在這裡看，訓練與戰術的按鈕在「專案 → 事業」。 */
TABX.esport={proj:{n:"賽程",ic:"calendar"},prod:{n:"戰隊與選手",ic:"trophy"},lab:{n:"戰術研究",ic:"flask"},market:{n:"聯賽市場",ic:"mega"},office:{n:"基地",ic:"office"},war:{n:"聯賽排名",ic:"swords"},world:{n:"海外集訓",ic:"globe"},corp:{n:"俱樂部",ic:"flag"},story:{n:"戰隊故事",ic:"book"}};
function es2Wait(L){return L&&L.open?"":card("還沒開張",sub("先到總覽把訓練室和直播間蓋好，按「開張」。開張之後，這裡就能用了。"));}
function es2Avg(L,f){return L.pl.length?sum(L.pl,f)/L.pl.length:0;}
function es2Head(L){
  return '<div class="statline">'+stat2("聯賽",ESCUP[L.tier]||"新人盃")+stat2("粉絲",fmtNum(L.fans)+" 人")+stat2("每月贊助",fmtMoney(esSponsor(L)*L.spm))+'</div>'+
    '<div class="statline">'+stat2("戰力",Math.round(esPow(L))+" 分")+stat2("平均狀態",Math.round(es2Avg(L,function(p){return p.fm;}))+" 分")+stat2("目前戰術",ESTAC[L.tac].name+" "+Math.round(L.prof[L.tac]))+'</div>';
}

/* ================= 戰隊與選手 ================= */
TABX.esport.prod.fn=function(){
  var L=v2L("esport"),v=views("prod",[["roster","選手名單"],["season","賽季"],["data","戰隊數據"]]),c=UI.view.prod;
  if(!L)return v+es2Wait(L);
  return v+es2Wait(L)+(L.open?c==="season"?es2SeasonPage(L):c==="data"?es2DataPage(L):es2RosterPage(L):"");
};
function es2RosterPage(L){
  var top=esTop(L).map(function(p){return p.id;});
  var h=card("戰隊與選手",es2Head(L)+sub("選手不是員工，不佔座位。他們會累、會受傷、會想談薪水；幕後團隊（教練、分析師、領隊）在員工頁。")+
    '<div class="btnrow">'+btn("排訓練和戰術","sv","proj:biz","sm")+btn("看聯賽市場","sv","market:league","ghost sm")+'</div>');
  h+=card("選手名單 "+L.pl.length+" 位",L.pl.slice().sort(function(a,b){return b.sk+b.fm*.35-a.sk-a.fm*.35;}).map(function(p){
    return item(esc(p.n)+(top.indexOf(p.id)>=0?"　先發":"　替補")+(p.inj>0?"　受傷休息 "+p.inj+" 週":""),
      "實力 "+p.sk+"・潛力 "+p.pot+"・"+p.age+" 歲"+pline("狀態",p.fm),
      "實力 "+p.sk,"",p.inj>0?"done":"");
  }).join("")+sub("先發五人照實力和狀態排。狀態太低容易受傷，宿舍、心理輔導室、健身訓練室有幫助。"));
  if(L.cand.length)h+=card("選拔來的候選人",L.cand.map(function(p){
    return item(esc(p.n),"實力 "+p.sk+"・潛力 "+p.pot+"・"+p.age+" 歲","簽約 "+fmtMoney(esSignCost(p)));
  }).join("")+sub("簽約在「專案 → 事業」。簽新人會換掉隊上最弱的一位。"));
  return h;
}
function es2SeasonPage(L){
  var h="";
  if(L.sea){
    var nx=L.sea.tb[L.sea.wk%7];
    h+=card("賽季・"+ESCUP[L.tier],'<div class="statline">'+stat2("戰績",L.sea.w+" 勝 "+L.sea.l+" 敗")+stat2("目前名次","第 "+esRank(L)+" 名")+stat2("賽程","第 "+(L.sea.wk+1)+" / 14 週")+'</div>'+
      sub("下一場對「"+esc(nx.n)+"」"+(L.hint?"，分析師看穿了：他們要用「"+ESTAC[L.hint].name+"」。選克制它的戰術，勝率比較高。":"。排「研究對手」或蓋分析室，比較容易先知道他們的戰術。"))+
      (L.sea.last?sub("上一場："+esc(L.sea.last)+"。"):""));
    var rows=L.sea.tb.map(function(t){return {n:t.n,w:t.w};}).concat([{n:"我們",w:L.sea.w,me:1}]).sort(function(a,b){return b.w-a.w;});
    h+=card("積分榜",rows.map(function(t,i){return item((i+1)+". "+esc(t.n),t.me?"目前第 "+esRank(L)+" 名":"",t.w+" 勝","",t.me?"done":"");}).join("")+
      sub("打進前二升級，墊底降級。獎金看名次和聯賽等級。"));
  }else{
    h+=card("休賽期",es2Head(L)+sub("賽季在 1 月和 7 月開打，一季 14 週。休賽期把基本功、狀態和粉絲補起來，轉會市場也在開賽前開放。")+
      '<div class="btnrow">'+btn("排訓練","sv","proj:biz","sm")+'</div>');
  }
  if(L.hist.length)h+=card("過去的賽季",L.hist.map(function(x){
    return item(x.y+" 年・"+(ESCUP[x.t]||""),"第 "+x.r+" 名・"+x.w+" 勝",x.r<=2?"升級":x.r===8?"降級":"");
  }).join(""));
  return h;
}
function es2DataPage(L){
  var m=indM("esport");
  return card("戰隊數據",es2Head(L)+
    pline("戰力",esPow(L),Math.round(esPow(L))+" 分")+
    pline("平均狀態",es2Avg(L,function(p){return p.fm;}))+
    pline("先發平均實力",esTop(L).reduce(function(s,p){return s+p.sk;},0)/Math.min(5,L.pl.length||1))+
    pline("戰術熟練・"+ESTAC[L.tac].name,L.prof[L.tac])+
    (m?sub("這個月："+m.win+" 勝 "+m.lose+" 敗，粉絲多了 "+fmtNum(Math.round(m.fan))+" 人，開了 "+m.str+" 次直播。"):"")+
    sub("選手薪資每月約 "+fmtMoney(sum(L.pl,function(p){return p.sk*9;})*(1+(L.tier-1)*.5))+"，贊助每月 "+fmtMoney(esSponsor(L)*L.spm)+"。差額靠獎金、直播和周邊補。"));
}

/* ================= 戰術研究 ================= */
TABX.esport.lab.fn=function(){
  var L=v2L("esport"),v=views("lab",[["tac","戰術"],["plan","訓練計畫"],["staff","後勤團隊"]]),c=UI.view.lab;
  if(!L)return v+es2Wait(L);
  return v+es2Wait(L)+(L.open?c==="plan"?es2PlanPage(L):c==="staff"?es2StaffPage(L):es2TacPage(L):"");
};
function es2TacPage(L){
  return card("戰術研究",sub("快攻剋拖後期、拖後期剋控場、控場剋快攻。熟練度越高，戰力加得越多。")+
    Object.keys(ESTAC).map(function(k){
      var beat=Object.keys(ESTAC).filter(function(x){return ESTAC[x].beat===k;})[0];
      return item((L.tac===k?"✓ ":"")+ESTAC[k].name,"剋"+ESTAC[ESTAC[k].beat].name+"，被"+ESTAC[beat].name+"剋"+pline("熟練",L.prof[k]),L.tac===k?"目前戰術":"");
    }).join("")+
    (L.hint?sub("分析師看穿了：下一場對手要用「"+ESTAC[L.hint].name+"」。"):"")+
    '<div class="btnrow">'+btn("換戰術","sv","proj:biz","sm")+'</div>');
}
function es2PlanPage(L){
  return card("訓練計畫",sub("每週選一種。訓練室的桌子越多，基本功和戰術長得越快；直播間越好，直播那週粉絲長得越快。")+
    Object.keys(ESDO).map(function(k){
      return item((L.plan===k?"✓ ":"")+ESDO[k].name,ESDO[k].desc,L.plan===k?"這週":"");
    }).join("")+
    sub("外聘教練："+(L.coach?ECOA[L.coach].name+"（"+ECOA[L.coach].d+"），每月 "+fmtMoney(esCoachPay(L)):"還沒請。嚴格、溫暖、分析三種，在「專案 → 事業」選。"))+
    '<div class="btnrow">'+btn("改訓練計畫","sv","proj:biz","sm")+'</div>');
}
function es2StaffPage(L){
  var roles=[["escoach","教練"],["esanal","分析師"],["eslead","領隊"],["espsy","心理師"],["esfit","體能教練"],["escont","內容製作"],["agt","經紀人"],["esmgr","戰隊經理"],["esdir","運營總監"]];
  var rooms=[["estrain","訓練室","基本功和戰術成長"],["eslive","直播間","直播那週粉絲成長"],["esdata","分析室","研究對手更容易看穿"],["esdorm","選手宿舍","狀態恢復"],["escare","心理輔導室","狀態恢復、抗壓"],["esgymr","健身訓練室","狀態恢復、少受傷"],["esfan","粉絲見面區","每月粉絲和周邊"],["eshq","主場場館","贊助招商"]];
  return card("後勤團隊",roles.map(function(r){
      var n=staffOf(r[0]).length;
      return item(r[1],n?n+" 位，能力 "+Math.round(roleSkill(r[0])):"還沒有",n?"":"去招募");
    }).join("")+sub("選手不是員工，這些幕後團隊才是。招募在員工頁，工作台在基地裡。"))+
    card("基地空間",rooms.map(function(r){
      var n=indN(r[0]);
      return item((n?"✓ ":"□ ")+r[1],r[2],n?n+" 間":"還沒蓋","",n?"done":"");
    }).join("")+sub("訓練桌 "+indItem("esrig")+" 張、直播攝影機 "+indItem("escam")+" 台。蓋房間在「基地」分頁。"));
}

/* ================= 聯賽市場 ================= */
TABX.esport.market.fn=function(old){
  var L=v2L("esport"),v=views("market",[["league","聯賽"],["sponsor","贊助"],["fans","粉絲"]]),c=UI.view.market;
  if(!L)return v+es2Wait(L);
  return v+es2Wait(L)+(L.open?c==="sponsor"?es2SponsorPage(L):c==="fans"?es2FansPage(L):es2LeaguePage(L):"");
};
function es2LeaguePage(L){
  var h=card("聯賽市場",es2Head(L)+sub(L.sea?"賽季進行中，目前第 "+esRank(L)+" 名，"+L.sea.w+" 勝 "+L.sea.l+" 敗。":"休賽期。1 月和 7 月開打，轉會市場在開賽前開放。"));
  if(L.mk.length)h+=card("轉會市場",L.mk.map(function(p){
    return item(esc(p.n),"實力 "+p.sk+"・潛力 "+p.pot+"・"+p.age+" 歲","轉會費 "+fmtMoney(p.pr));
  }).join("")+sub("買賣選手在「專案 → 事業」。隊上最多 9 位，至少留 6 位。"));
  if(L.hist.length)h+=card("歷年成績",L.hist.map(function(x){
    return item(x.y+" 年・"+(ESCUP[x.t]||""),"第 "+x.r+" 名・"+x.w+" 勝","");
  }).join(""));
  return h;
}
function es2SponsorPage(L){
  return card("贊助",'<div class="statline">'+stat2("每月贊助",fmtMoney(esSponsor(L)*L.spm))+stat2("贊助倍率",pct(L.spm))+stat2("選手薪水倍率",pct(L.wm))+'</div>'+
    sub(L.req?"贊助商這一季希望"+EREQ[L.req].name+(L.req==="film"?"（已開 "+L.str+" / 3 次直播）":"")+"。做到，下一季贊助變多；沒做到會變少。":"這一季贊助商沒有特別要求。")+
    sub("贊助看聯賽等級（"+(ESCUP[L.tier]||"新人盃")+"）和粉絲數（"+fmtNum(L.fans)+" 人）。主場場館和運營總監能再往上推。")+
    '<div class="btnrow">'+btn("看粉絲","sv","market:fans","ghost sm")+'</div>');
}
function es2FansPage(L){
  var m=indM("esport");
  return card("粉絲",'<div class="statline">'+stat2("粉絲",fmtNum(L.fans)+" 人")+stat2("本季直播",L.str+" 次")+stat2("直播間",indN("eslive")+" 間")+'</div>'+
    (m?sub("這個月粉絲多了 "+fmtNum(Math.round(m.fan))+" 人，開了 "+m.str+" 次直播。"):"")+
    sub("贏比賽、開直播、粉絲見面區都會長粉絲。粉絲越多，贊助和周邊收入越好。內容製作和直播設備讓直播那週漲更多。")+
    '<div class="btnrow">'+btn("排直播那週","sv","proj:biz","sm")+'</div>');
}
