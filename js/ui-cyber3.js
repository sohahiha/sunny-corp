"use strict";
/* ================= 介面：資安應變部門總覽 =================
   規則在 sys-cyber3.js，資料在 data-cyber3.js。入口掛在 ui-ind-c.js 防禦技術的
   「部門總覽」子頁；建造清單（spaceCard）改依六大系分組、只列已解鎖部門的空間；
   cy2 各分頁尾巴補一張相關部門加成卡，明示整合方式。 */
function cy3StateTag(st){
  return st==="open"?'<span class="tag kp-good">已開設</span>':
    st==="trial"?'<span class="tag">試營運・收入半額</span>':
    st==="ready"?'<span class="tag">可開設・準備中</span>':
    '<span class="tag bad-tag">未解鎖</span>';
}
function cy3DeptItem(L,d){
  var st=cy3State(L,d),e=cy3(L).dept[d.id],room=ROOMS[d.room],role=ROLES[d.role];
  var right,cond="";
  if(st==="lock"){
    cond="解鎖條件：事業 "+d.lv+" 級（"+CY3_LV[d.lv]+"），現在 "+L.lv+" 級。解鎖後蓋"+room.name+"、招"+role.name+"，付 "+fmtMoney(d.cost)+" 開設";
    right='<small>事業 '+d.lv+' 級解鎖</small>';
  }else if(st==="open"){
    right="上月 "+e.lastCases+" 案<br>"+fmtMoney(e.lastRev)+"/月";
  }else if(st==="trial"){
    var blk=cy3Block(L,d.id);
    right=btn("正式開設 "+fmtMoney(d.cost),"cy3Open",d.id,"sm",!!blk,blk)+
      (blk?'<br><small>'+esc(blk)+'</small>':"");
    cond="已試營運（收入半額），付開設成本後收入全額＋整合加成生效";
  }else{
    var miss=[];
    if(!cy3Room(d))miss.push("蓋"+room.name);
    if(!cy3Staff(d))miss.push("招一位"+role.name);
    cond="開設條件："+miss.join("、")+"，再付 "+fmtMoney(d.cost)+" 開設（先試營運也可以）";
    right=cy3Room(d)?'<small>缺'+role.name+'</small>':
      btn("幫我蓋 "+bzM(indCost(d.room)),"indMore",d.room,"sm",G.money<indCost(d.room),
        G.money<indCost(d.room)?"資金不足":"");
  }
  return item(d.name+cy3StateTag(st),
    d.tags.join("、")+"<br>收入："+d.rev+"・空間："+room.name+(cy3Room(d)?" ✓":"（還沒有）")+
    "・主力："+role.name+" "+cy3Staff(d)+" 人<br>"+
    "案量累計 "+Math.round(e.cases)+" 案・收入累計 "+fmtMoney(e.rev)+
    (st==="open"||st==="trial"?"・本月預估 "+fmtMoney(cy3MonthRev(L,d)):"")+
    "<br>整合加成（開設後）："+d.fx+(cond?"<br><span class=\"warn-t\">"+cond+"</span>":""),
    right,icBox(["scroll","shield","target","gear","flask","lock"][d.sys],
      ["#e3e8d8","#d3d8e6","#f3d9d9","#d8e2f0","#d8ece4","#f0e2c8"][d.sys]),
    st==="open"?"done":"");
}
function cy3DeptPage(L){
  cy3Sync(L);
  var h=card("部門總覽・六大系 22 部門",
    '<div class="statline">'+stat2("已開設",cy3OpenCount(L)+" / "+CY3_KEYS.length)+
    stat2("試營運",cy3TrialCount(L)+" 個")+stat2("事業等級",L.lv+" 級・"+CY3_LV[L.lv])+'</div>'+
    '<div class="statline">'+stat2("部門月收入（上月）",fmtMoney(cy3Kpi("rev")||0))+
    stat2("月費客戶",L.cl.length+" 家")+stat2("部門營運成本",
      fmtMoney(sum(CY3_KEYS,function(id){var d=CY3_DEPT[id];
        return cy3IsOpen(L,id)&&d.cost>0?cy3Upkeep(d):0;}))+"/月")+'</div>'+
    sub("分階段解鎖：小型 SOC 先有 SOC 監控、事件應變 DFIR、資安意識；事業 2 級加 GRC 風險與合規、端點與網路防禦、滲透、弱點管理、IAM、基礎設施；3 級加治理策略、威脅情資 CTI、紅隊演練、密碼學、AppSec、雲端、實體；4 級加逆向漏洞研究、DevSecOps、AI 模型安全、OT 工控。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，整合加成也才生效。部門案子試營運後才會來，結案歸戶到部門案量與收入。"));
  for(var sys=0;sys<CY3_SYS.length;sys++){
    var list=CY3_KEYS.map(function(id){return CY3_DEPT[id];}).filter(function(d){return d.sys===sys;});
    var open=list.filter(function(d){return cy3IsOpen(L,d.id);}).length;
    h+=card(CY3_SYS[sys]+"（已開設 "+open+" / "+list.length+"）",
      list.map(function(d){return cy3DeptItem(L,d);}).join(""));
  }
  if(cy3(L).log.length)
    h+=card("部門大事",cy3(L).log.map(function(s){return item(esc(s),"","");}).join(""));
  return h;
}
act("cy3Open",cy3Open,"部門正式開設了","good");

/* ---------- 建造清單依部門分組，只出現已解鎖部門的空間 ---------- */
var _cy3SpaceCard=spaceCard;
spaceCard=function(k){
  if(k!=="cyber")return _cy3SpaceCard(k);
  var L=v2L("cyber"),h="";
  var basic=CFG.cyber.rooms.filter(function(x){
    return x.name&&["warroom","cyduty","srvroom"].indexOf(x.id)>=0;});
  h+=card("空間・基本據點",basic.map(function(x){return spaceRow(k,x);}).join(""));
  for(var sys=0;sys<CY3_SYS.length;sys++){
    var rooms=[],seen={};
    CY3_KEYS.map(function(id){return CY3_DEPT[id];})
      .filter(function(d){return d.sys===sys&&d.lv<=(L?L.lv:1);})
      .forEach(function(d){if(!seen[d.room]){seen[d.room]=1;rooms.push(d.room);}});
    if(!rooms.length)continue;
    h+=card("空間・"+CY3_SYS[sys],
      rooms.map(function(id){return spaceRow(k,indRoom(id));}).join(""));
  }
  var locked=CY3_KEYS.filter(function(id){return CY3_DEPT[id].lv>(L?L.lv:1);}).length;
  h+=card("空間・資安應變",sub("「幫我蓋」會自己找空地、圍牆、裝門、擺好必要的家具。"+
    (locked?"還有 "+locked+" 個部門的空間未解鎖，到「防禦技術 → 部門總覽」看解鎖條件。":"22 個部門的空間全部解鎖了。"))+
    '<div class="btnrow">'+btn("自己動手蓋","buildOn","box","ghost sm")+
    btn("買旁邊的地","buildOn","land","ghost sm")+'</div>');
  return h;
};

/* ---------- cy2 分頁尾巴：相關部門加成明示 ---------- */
function cy3FxCard(L,title,ids){
  cy3Sync(L);
  return card(title,ids.map(function(id){
    var d=CY3_DEPT[id],st=cy3State(L,d);
    return item(d.name+cy3StateTag(st),d.fx,
      st==="open"?"生效中":st==="trial"?"開設後生效":
      st==="lock"?"事業 "+d.lv+" 級解鎖":"蓋空間招主力後開設",
      icBox("shield","#eef2fb"),st==="open"?"done":"");
  }).join("")+sub("到「防禦技術 → 部門總覽」看每個部門的空間、主力職位與開設條件。"));
}
if(typeof cy2SocPage==="function"){
  var _cy3SocPage=cy2SocPage;
  cy2SocPage=function(L){return _cy3SocPage(L)+
    cy3FxCard(L,"部門加成・告警與值班",["soc","edr","net"]);};
}
if(typeof cy2AtkPage==="function"){
  var _cy3AtkPage=cy2AtkPage;
  cy2AtkPage=function(L){return _cy3AtkPage(L)+
    cy3FxCard(L,"部門加成・救援與通報",["dfir","gov","comp","iam","infra"]);};
}
if(typeof cy2ProdPage==="function"){
  var _cy3ProdPage=cy2ProdPage;
  cy2ProdPage=function(L){return _cy3ProdPage(L)+
    cy3FxCard(L,"部門加成・資安產品線",["edr","infra","appsec","cloud"]);};
}
if(typeof cy2RedPage==="function"){
  var _cy3RedPage=cy2RedPage;
  cy2RedPage=function(L){return _cy3RedPage(L)+
    cy3FxCard(L,"部門加成・紅隊與演習",["pent","red","cti"]);};
}
if(typeof cy2IntelPage==="function"){
  var _cy3IntelPage=cy2IntelPage;
  cy2IntelPage=function(L){return _cy3IntelPage(L)+
    cy3FxCard(L,"部門加成・情資與法規",["cti","gov","comp","crypto"]);};
}
