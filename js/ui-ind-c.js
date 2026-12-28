"use strict";
/* ================= 介面：資安應變、教育學院的分頁 =================
   載入順序：ui-inn.js 之後（TABX 已存在，PANELS 已照 TABX 通用包裝）、main.js 之前。
   prod／lab／market 是自己的畫面，顯示既有 BZ 狀態的真實數字；其他分頁只換名字。
   按鈕沿用既有處理器（cyWork／cyTier／cyFix／cyWaive／cyDrill／edHow／edMat／licGo），
   只有待命人數和開班是新的（舊的 cyOn 認 eng 人數）。 */
TABX.cyber={proj:{n:"委託與救援",ic:"shield"},prod:{n:"資安服務",ic:"lock"},lab:{n:"防禦技術",ic:"flask"},market:{n:"資安市場",ic:"chart"},office:{n:"SOC 與機房",ic:"server"},war:{n:"口碑與搶客戶",ic:"swords"},world:{n:"海外 SOC",ic:"globe"},corp:{n:"資安集團",ic:"group"},story:{n:"團隊故事",ic:"book"}};
TABX.edu={proj:{n:"招生與開班",ic:"project"},prod:{n:"課程",ic:"book"},lab:{n:"教學研發",ic:"flask"},market:{n:"教育市場",ic:"chart"},office:{n:"校舍",ic:"office"},war:{n:"招生競爭",ic:"swords"},world:{n:"海外分校",ic:"globe"},corp:{n:"教育集團",ic:"group"},story:{n:"學院故事",ic:"book"}};
function c2Wait(L,what){return L.open?"":card("還沒開張",sub("先到總覽把"+what+"蓋好，按「開張」。開張之後，這裡就能用了。"));}
function c2LicCard(k,L){
  return card("證照與認證",CFG[k].licenses.map(function(x){
    var has=L.lic&&L.lic[x.id],wait=L.licW&&L.licW[x.id],e=has||wait?"":licBlock(x.id);
    return item((has?"✓ ":"")+x.name,x.gives+(wait?"<br>審查中，還有 "+Math.max(1,wait-G.day)+" 天":e?"<br><span class=\"warn-t\">"+e+"</span>":""),
      has?"<small>已經有了</small>":wait?"<small>審查中</small>":btn("申請 "+fmtMoney(x.cost),"licGo",x.id,"sm",!!e,e),icBox("scroll","#eef2fb"),has?"done":"");
  }).join(""));
}
function c2RoomCard(k,rows){
  return card("空間與效果",rows.map(function(r){
    var n=roomsOf(r[0]).length;
    return item((n?"✓ ":"□ ")+ROOMS[r[0]].name,r[1],n?n+" 間":"<small>還沒有</small>","","done".slice(0,n?4:0));
  }).join("")+sub("到「"+(k==="cyber"?"SOC 與機房":"校舍")+"」可以蓋新的空間。"));
}

/* ================= 資安服務 ================= */
TABX.cyber.prod.fn=function(){
  var L=v2L("cyber"),v=views("prod",[["svc","服務方案"],["cl","月費客戶"],["soc","告警與值班"],["atk","攻擊與對手"],["data","救援數據"]]),c=UI.view.prod;
  if(!L.open)return v+c2Wait(L,"SOC 監控室和客戶戰情室");
  return v+(c==="cl"?cyClPage(L):c==="soc"?cy2SocPage(L):c==="atk"?cy2AtkPage(L):c==="data"?cyDataPage(L):cySvcPage(L));
};
function cySvcPage(L){
  var fee=sum(L.cl,function(c){return c.f;}),n=cyStaff();
  var h=card("監控月費",'<div class="statline">'+stat2("月費客戶",L.cl.length+" 家")+stat2("每月月費",fmtMoney(fee))+stat2("顧得住",cyCan(L)+" 家")+'</div>'+
    bzHead("合約等級（新客戶照這個簽）")+bzPick("cyTier","",CYL.map(function(x,i){return [i,x.name,x.d+"・月費 ×"+x.m];}),L.tier)+
    bzHead("待命人數（待命的人不能做案子）")+'<div class="btnrow">'+btn("−1 人","cy2On",-1,"ghost sm",L.on<=0)+btn("＋1 人","cy2On",1,"sm",L.on>=Math.max(1,n))+
    '<span class="price">現在 '+L.on+" 人待命，SOC 人手共 "+n+" 人</span></div>"+
    (L.dw>=3?'<p class="advice warn">待命的人已經 '+L.dw+' 週沒有輪休，出事時容易失手。'+(roomsOf("cyduty").length?"":"蓋值班休息室會好一點。")+"</p>":"")+
    '<div class="btnrow">'+btn("安排輪休","cyRest","","ghost sm",L.rest>0)+btn("辦一次演練 "+fmtMoney(bizUnit()),"cyDrill","","ghost sm",G.day-L.drD<336,G.day-L.drD<336?"一年演練一次就好":"")+"</div>");
  h+=card("平常的時間怎麼分",[["監控","救援時限變長，告警看得早"],["補漏洞","客戶安全分數漲，比較不容易出事"],["教客戶","客戶滿意度漲，比較願意續約"]].map(function(x,i){
    return item(x[0],x[1],'<span class="price">'+L.wk[i]+'%</span> <span class="btnrow">'+btn("−10","cyWork",i+":-10","ghost sm",L.wk[i]<=0)+btn("＋10","cyWork",i+":10","ghost sm",L.wk[i]>=100)+"</span>");
  }).join("")+sub("三種加起來 100%。人手覆蓋越好，實際效果越接近你設的比例。"));
  return h+card("賣的服務",CFG.cyber.goods.map(function(g){return item(g.name,g.d,"",icBox("shield","#eef2fb"));}).join(""));
}
function cyClPage(L){
  if(!L.cl.length)return card("月費客戶",sub("還沒有客戶。接健檢或課程案，做得好客戶會簽月費合約。"));
  return card("月費客戶 "+L.cl.length+" 家",L.cl.map(function(c,i){
    return '<div class="proj"><div class="proj-head"><b>'+esc(c.c)+'</b><span class="price">'+fmtMoney(c.f)+"/月・"+CYL[c.t].name+(c.wv?"・已簽切結書":"")+"</span></div>"+
      pline("安全分數",c.sc)+pline("滿意度",c.s)+
      '<div class="btnrow">'+btn("幫他更新 "+fmtMoney(cyFixCost(c)),"cyFix",i,"sm",c.sc>=70||G.money<cyFixCost(c),c.sc>=70?"已經很安全了":"")+
      (c.wv?"":btn("請他簽切結書","cyWaive",i,"ghost sm"))+"</div>"+cy2MatLine(L,c,i)+"</div>";
  }).join("")+sub("安全分數低於 40 的客戶最容易出事。切結書：沒救回來不用賠，但滿意度會掉。"));
}
function cyDataPage(L){
  var m=indM("cyber");
  return card("救援數據",'<div class="statline">'+stat2("成功救援",L.res+" 次")+stat2("沒救回來",L.miss+" 次")+stat2("成功率",(L.res+L.miss)?pct(L.res/(L.res+L.miss)):"—")+'</div>'+
    '<div class="statline">'+stat2("平均應變時限",cyTime(L)+" 小時")+stat2("這個月平均客戶",m&&m.day?Math.round(m.cl/m.day)+" 家":"—")+stat2("這個月平均安全分數",m&&m.day?Math.round(m.sc/m.day)+" 分":"—")+"</div>"+
    sub("應變時限看待命人手和監控時間。救援成功，名聲和月費都會漲；沒救回來，緊急優先的客戶要賠兩個月月費。"))+
    c2RoomCard("cyber",[["socroom","監控牆越多，客戶安全分數爬得越快"],["warroom","客戶成功經理帶來新客戶，滿意度慢慢漲"],["forlab","稽核師的工作地點，安全分數 +，稽查容易過"],["trainr","資安講師上課，課程案和滿意度靠它"],["cyduty","待命的人輪流休息，比較不會累垮"],["redroom","滲透測試師的工作地點"],["thiroom","威脅情資分析師的工作地點，安全分數 +"],["srvroom","客戶備份放這裡，安全分數 +，每月有維護費"]]);
}
act("cy2On",function(v){var L=v2L("cyber"),n=cyStaff();if(!L)return "";if(L.on+(+v)<0)return "";if(L.on+(+v)>Math.max(1,n))return "沒有那麼多 SOC 人手";L.on+=+v;return "";});

/* ================= 防禦技術、資安市場 ================= */
TABX.cyber.lab.fn=function(){
  var L=v2L("cyber"),v=views("lab",[["tech","防禦技術"],["dept","部門總覽"],["prod2","資安產品"],["red","紅隊與演習"],["lic","認證"]]),c=UI.view.lab;
  if(!L.open)return v+c2Wait(L,"SOC 監控室和客戶戰情室");
  if(c==="dept")return v+cy3DeptPage(L);
  if(c==="prod2")return v+cy2ProdPage(L);
  if(c==="red")return v+cy2RedPage(L);
  if(c==="lic")return v+c2LicCard("cyber",L);
  return v+card("防禦技術",[
    ["監控牆",indItem("wallscr")+" 面","客戶安全分數每天慢慢爬升，牆越多越快"],
    ["威脅地圖牆",indItem("mapwall")+" 面","情資中心的核心，安全分數 +"],
    ["鑑識實驗室",roomsOf("forlab").length+" 間","稽核師＋證物分析，稽查容易過"],
    ["紅隊演練場",roomsOf("redroom").length+" 間","滲透測試師假裝駭客，報告更有說服力"],
    ["備援機房",roomsOf("srvroom").length+" 間","客戶備份在這裡，出事復原更快"],
    ["演練",L.dr?"已完成，今年救援更有把握":"還沒辦","一年一次，在「資安服務」辦"]
  ].map(function(x){return item(x[0],x[2],x[1],icBox("flask","#eef2fb"));}).join(""))+
  card("團隊能力",'<div class="statline">'+stat2("SOC 分析師",staffOf("soc").length+" 人")+stat2("應變工程師",staffOf("ir").length+" 人")+stat2("滲透測試師",staffOf("pent").length+" 人")+'</div>'+
    '<div class="statline">'+stat2("稽核師",staffOf("aud").length+" 人")+stat2("情資分析師",staffOf("thi").length+" 人")+stat2("資安講師",staffOf("trn").length+" 人")+"</div>"+
    sub("能力越高，救援越穩。缺哪一種人，先蓋他的工作空間，再到「員工」招募。"));
};
TABX.cyber.market.fn=function(old){
  var L=v2L("cyber"),v=views("market",[["trend","攻擊趨勢"],["intel","情資與法規"],["reg","法規與認證"],["risk","風險"]]),c=UI.view.market;
  if(!L.open)return v+c2Wait(L,"SOC 監控室和客戶戰情室");
  if(c==="intel")return v+cy2IntelPage(L);
  if(c==="reg")return v+c2LicCard("cyber",L)+card("法規",sub("個資法和資通安全管理法要求客戶通報事故。拿到 ISO/IEC 27001 和能量登錄，政府與關鍵設施的案子才會找你。"));
  if(c==="risk"){
    var low=L.cl.filter(function(x){return x.sc<40;}).length,unhappy=L.cl.filter(function(x){return x.s<55;}).length;
    return v+card("資安的風險",[
      ["客戶被攻擊",low>1?"r":low?"y":"g",low+" 家客戶安全分數低於 40","prod:cl"],
      ["客戶不續約",unhappy>1?"r":unhappy?"y":"g",unhappy+" 家客戶滿意度低於 55","prod:cl"],
      ["待命人手",L.cl.length>cyCan(L)?"r":"g","顧得住 "+cyCan(L)+" 家，現在有 "+L.cl.length+" 家","prod:svc"],
      ["值班疲勞",L.dw>=4?"r":L.dw>=2?"y":"g","待命的人 "+L.dw+" 週沒有輪休","prod:svc"]
    ].map(function(x){return item(lamp(x[1],x[0]),x[2],btn("去看看","sv",x[3],"ghost sm"));}).join(""));
  }
  var avg=L.cl.length?sum(L.cl,function(x){return x.sc;})/L.cl.length:0;
  return v+card("攻擊趨勢",'<div class="statline">'+stat2("客戶平均安全分數",Math.round(avg)+" 分")+stat2("高風險客戶",L.cl.filter(function(x){return x.sc<40;}).length+" 家")+stat2("名聲",Math.round(G.rep)+" 分")+"</div>"+
    sub("駭客最愛打沒補漏洞、密碼太簡單的客戶。安全分數越低，出事機率越高；救援成功一次，口碑就傳出去，新的月費客戶自己找上門。"))+
    card("誰會找你",[["小店和診所","健檢和防詐課程，做得好簽月費"],["中型公司","滲透測試和 ISO 輔導"],["政府與關鍵設施","要能量登錄，月費最高，責任也最大"]].map(function(x){return item(x[0],x[1],"",icBox("people","#eef2fb"));}).join(""));
};

/* ================= 課程 ================= */
TABX.edu.prod.fn=function(){
  var L=v2L("edu"),v=views("prod",[["cls","班級"],["open","開新班"],["data","學員數據"]]),c=UI.view.prod;
  if(!L.open)return v+c2Wait(L,"教室和櫃台");
  return v+(c==="open"?edOpenPage(L):c==="data"?edDataPage(L):edClsPage(L));
};
function edClsPage(L){
  var h=card("現在的班級 "+L.cls.length+"／"+ECAP[L.lv]+" 班",
    '<div class="statline">'+stat2("在學學員",edStu(L)+" 位")+stat2("座位大約坐得下",edSeats()+" 位")+stat2("口碑",Math.round(L.w)+" 分")+"</div>"+
    bzHead("招生方式")+bzPick("edHow","",EHOW.map(function(x,i){return [i,x[0],x[1]];}),L.how)+
    sub("新開的班照這個方式招生。自動續開下一期："+(L.auto?"開著":"關著")+"（在事業頁可以改）。"));
  if(!L.cls.length)return h+card("班級",sub("現在沒有班級。到「開新班」選一科熱門的。"));
  return h+card("班級",L.cls.map(function(c){
    var q=c.qn?c.qs/c.qn:null;
    return '<div class="proj"><div class="proj-head"><b>'+ESUB[c.s].name+"・"+ESIZE[c.n][1]+(c.star?"・名師班":"")+(c.corp?"・企業包班":"")+'</b><span class="price">'+
      (c.rec?"招生中 "+c.st+"／約 "+c.aim+" 位，還有 "+c.rec+" 天":"學生 "+c.st+" 位，還有 "+Math.ceil(c.left/7)+" 週畢業")+"</span></div>"+
      (q===null?sub("還沒開始上課"):pline("班級品質",q))+sub("退費率約 "+pct(eduBackP(L,c))+(c.re?"・續報 "+c.re+" 位":""))+"</div>";
  }).join(""));
}
function edOpenPage(L){
  return card("開新班（最多同時 "+ECAP[L.lv]+" 班）",Object.keys(ESUB).map(function(s){
    var stale=eduStale(L,s);
    return item(ESUB[s].name,"想上的人約 "+eduDemand(L,s)+" 位・這一季熱門度 "+pct(eduPop(L,s))+(stale?"<br><span class=\"warn-t\">教材過時了，品質會掉</span>":""),
      ESIZE.map(function(z,n){var e=eduBlock(s,n,0);return btn(z[1]+" "+z[0]+"人","ed2Open",s+":"+n,"ghost sm",!!e,e);}).join(" "),
      icBox("book","#fdf3d8"));
  }).join("")+sub("先招生兩週，再上課八週。班級越大賺越多，品質越差；座位坐不下，招生會被擋下來。開班要先付準備費。"));
}
function edDataPage(L){
  var m=indM("edu"),t=edTeach();
  return card("學員數據",'<div class="statline">'+stat2("累計畢業生",L.grad+" 位")+stat2("開過的期數",L.term+" 期")+stat2("口碑",Math.round(L.w)+" 分")+"</div>"+
    '<div class="statline">'+stat2("師生比",t?(edStu(L)/t).toFixed(1)+" 位/師":"—")+stat2("這個月平均學員",m&&m.day?Math.round(m.stu/m.day)+" 位":"—")+stat2("續報意願",Object.keys(L.re).reduce(function(a,k){return a+(L.re[k]||0);},0)+" 位")+"</div>"+
    sub("教得好，畢業生會續報、介紹朋友，還會有人回來應徵當老師。品質差，退費和負評一起來。"))+
    c2RoomCard("edu",[["clsroom","課桌椅決定坐得下多少學生"],["frontd","課程顧問招生和接待家長"],["studyrm","多坐得下一些人，助教在這裡陪讀"],["tchroom","老師備課、教務排課"],["matroom","教材研發寫教材，口碑慢慢漲"],["libcorner","家長看了安心，口碑慢慢漲"],["recroom","錄線上課程，多一筆收入"],["examr","檢定和模擬考，榜單是最好的招生"]]);
}
act("ed2Open",function(v){var a=v.split(":"),e=eduBlock(a[0],+a[1],0);return e||eduOpen(a[0],+a[1],{});},"開始招生了","good");

/* ================= 教學研發、教育市場 ================= */
TABX.edu.lab.fn=function(){
  var L=v2L("edu"),v=views("lab",[["mat","教材"],["lic","認證"]]),c=UI.view.lab;
  if(!L.open)return v+c2Wait(L,"教室和櫃台");
  if(c==="lic")return v+c2LicCard("edu",L);
  return v+card("教材",Object.keys(ESUB).map(function(s){
    var stale=eduStale(L,s);
    return item(ESUB[s].name,stale?"教材過時了，這一科的品質會掉":"教材還是新的",
      stale?btn("更新教材 "+fmtMoney(bizUnit()),"edMat",s,"sm",G.money<bizUnit()):"<small>不用更新</small>",icBox("pen","#fdf3d8"),stale?"":"done");
  }).join("")+sub("時代變了，有些科目的教材會過時。教材研發室和教材研發人員會讓口碑慢慢漲。"))+
  card("教學團隊",'<div class="statline">'+stat2("教師",staffOf("tchr").length+" 人")+stat2("主任教師",staffOf("headt").length+" 人")+stat2("助教",staffOf("tutor").length+" 人")+"</div>"+
    '<div class="statline">'+stat2("課程顧問",staffOf("couns").length+" 人")+stat2("教材研發",staffOf("matdev").length+" 人")+stat2("線上製作",staffOf("onl").length+" 人")+"</div>"+
    sub("老師能力決定班級品質。缺哪一種人，先蓋他的工作空間，再到「員工」招募。"));
};
TABX.edu.market.fn=function(old){
  var L=v2L("edu"),v=views("market",[["demand","學區需求"],["reg","法規與認證"],["risk","風險"]]),c=UI.view.market;
  if(!L.open)return v+c2Wait(L,"教室和櫃台");
  if(c==="reg")return v+c2LicCard("edu",L)+card("法規",sub("短期補習班要立案，教室要通過消防安檢。ISO 21001 是教育品質認證，企業包班會看它。"));
  if(c==="risk"){
    var over=edStu(L)>edSeats(),stale=Object.keys(ESUB).filter(function(s){return eduStale(L,s);}).length;
    return v+card("學院的風險",[
      ["座位不夠",over?"r":"g","學生 "+edStu(L)+" 位，座位大約 "+edSeats()+" 位","prod:cls"],
      ["教材過時",stale>1?"r":stale?"y":"g",stale+" 科教材過時","lab:mat"],
      ["口碑",L.w<45?"r":L.w<60?"y":"g","口碑 "+Math.round(L.w)+" 分，靠口碑招生看它","prod:cls"],
      ["師資",edTeach()?"g":"r","教師和助教共 "+edTeach()+" 人","lab:mat"]
    ].map(function(x){return item(lamp(x[1],x[0]),x[2],btn("去看看","sv",x[3],"ghost sm"));}).join(""));
  }
  var l=Object.keys(ESUB).slice().sort(function(a,b){return eduDemand(L,b)-eduDemand(L,a);});
  return v+card("學區需求",l.map(function(s){
    return item(ESUB[s].name,"想上的人約 "+eduDemand(L,s)+" 位・這一季熱門度 "+pct(eduPop(L,s)),
      btn("開班","sv","prod:open","ghost sm"),icBox("people","#fdf3d8"));
  }).join("")+sub("每一季熱門科目會變。已經開的班越多，想上的人被分掉越多。"))+
  card("誰會來上課",[["學生","檢定和升學，寒暑假最忙"],["上班族","程式、設計、行銷，晚上和假日上課"],["企業","整班包下來，不怕招不滿，要口碑和信任"]].map(function(x){return item(x[0],x[1],"",icBox("book","#fdf3d8"));}).join(""));
};
