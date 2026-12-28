"use strict";
/* ================= 介面：旅宿部門總覽 =================
   規則在 sys-inn-dept.js，資料在 data-inn-dept.js。入口掛在「服務創新」的
   「部門總覽」子頁；建造清單（spaceCard）改依八大系分組、只列已解鎖部門的空間；
   營運頁尾巴補一張部門摘要卡。未解鎖部門一律寫明解鎖條件，不給灰按鈕無說明。 */
PX.HEAD.unshift([/^部門總覽|^部門大事/,"ihinn"]);
IHPAGE.push(["部門總覽 部門樹 八大系 客務 房務 餐飲 業務 收益 休閒 工程 財務 人資 安管","lab:dept"]);
function idpStateTag(st){
  return st==="open"?'<span class="tag kp-good">已開設</span>':
    st==="trial"?'<span class="tag">試營運・收入半額</span>':
    st==="ready"?'<span class="tag">可開設・準備中</span>':
    '<span class="tag bad-tag">未解鎖</span>';
}
function idpDeptItem(L,d){
  var st=idpState(L,d),e=idp(L).dept[d.id],room=ROOMS[d.room],role=ROLES[d.role];
  var right,cond="";
  if(st==="lock"){
    cond="解鎖條件："+idpLockWhy(L,d)+"。解鎖後蓋"+room.name+"、招"+role.name+"，付 "+fmtMoney(d.cost)+" 開設";
    right="<small>"+esc(idpLockWhy(L,d))+"</small>";
  }else if(st==="open"){
    right="上月 "+e.lastCases+" 案<br>"+fmtMoney(e.lastRev)+"/月";
  }else if(st==="trial"){
    var blk=idpBlock(L,d.id);
    right=btn("正式開設 "+fmtMoney(d.cost),"idpOpen",d.id,"sm",!!blk,blk)+
      (blk?"<br><small>"+esc(blk)+"</small>":"");
    cond="已試營運（收入半額），付開設成本後收入全額＋整合加成生效";
  }else{
    var miss=[];
    if(!idpRoomN(d))miss.push("蓋"+room.name);
    if(!idpStaff(d))miss.push("招一位"+role.name);
    cond="開設條件："+miss.join("、")+"，再付 "+fmtMoney(d.cost)+" 開設（先試營運也可以）";
    right=idpRoomN(d)?"<small>缺"+role.name+"</small>":
      btn("幫我蓋 "+bzM(indCost(d.room)),"indMore",d.room,"sm",G.money<indCost(d.room),
        G.money<indCost(d.room)?"資金不足":"");
  }
  return item(d.name+idpStateTag(st),
    d.tags.join("、")+"<br>收入："+d.rev+"・空間："+room.name+(idpRoomN(d)?" ✓":"（還沒有）")+
    "・主力："+role.name+" "+idpStaff(d)+" 人<br>"+
    "案量累計 "+Math.round(e.cases)+" 案・收入累計 "+fmtMoney(e.rev)+
    (st==="open"||st==="trial"?"・本月預估 "+fmtMoney(idpMonthRev(L,d)):"")+
    "<br>整合加成（開設後）："+d.fx+(cond?'<br><span class="warn-t">'+cond+"</span>":""),
    right,icBox(["bell","bed","dish","calendar","drop","tool","scroll","shield"][d.sys],
      ["#d5e4f5","#d8f1df","#fce0c0","#f8da8a","#cfe6ee","#f6dcb8","#e6dcf0","#d8e2f0"][d.sys]),
    st==="open"?"done":"");
}
function idpDeptPage(L){
  idpSync(L);
  var m=indM("inn");
  var h=card("部門總覽・八大系 44 部門",
    '<div class="statline">'+stat2("已開設",idpOpenCount(L)+" / "+IDP_KEYS.length)+
    stat2("試營運",idpTrialCount(L)+" 個")+stat2("事業等級",L.lv+" 級・"+IDP_LV[L.lv])+"</div>"+
    '<div class="statline">'+stat2("部門月收入（上月）",fmtMoney(idpKpi("rev")||0))+
    stat2("客房",L.rooms+" 間")+
    stat2("入住率 OCC",m&&m.n?pct(m.s/m.n):"—")+
    stat2("平均房價 ADR",m&&m.s?fmtMoney(m.r/m.s):"—")+
    stat2("RevPAR",m&&m.n?fmtMoney(m.r/m.n):"—")+"</div>"+
    '<div class="statline">'+stat2("部門營運成本",
      fmtMoney(sum(IDP_KEYS,function(id){var d=IDP_DEPT[id];
        return idpIsOpen(L,id)&&d.cost>0?idpUpkeep(d):0;}))+"/月")+
    stat2("OTA 佣金",pct(ihFee(L)))+stat2("直接訂房",pct(innDirect(L)))+"</div>"+
    sub("分階段解鎖：小旅宿先有前廳櫃檯、客房清潔、訂房中心；事業 2 級加禮賓、總機、PA、布巾洗衣、失物招領、自助百匯、茶坊咖啡廳、餐飲後勤、員工餐廳、業務、行銷公關、親子娛樂、商店街、機電空調、木工泥作、財務會計、採購、倉儲、人資、安管；3 級加行政樓層、中西餐廳、酒吧、客房餐飲、宴會廳與各廚房、烘焙、收益管理、健身水域、Spa、花藝、弱電、節能、夜間稽核、資訊室；4 級加日式餐廳、鐵板燒廚房、屠宰前置。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，整合加成也才生效：收益管理拉 ADR、訂房中心降 OTA 佣金、房務品質影響評價與打掃速度、工程節能降維護費、夜間稽核追回帳務差異。部門訂單試營運後才會來，結案歸戶到部門案量與收入。部門案量跟著客房數與淡旺季走，旺季餐飲宴會 Spa 都忙。"));
  for(var sys=0;sys<IDP_SYS.length;sys++){
    var list=IDP_KEYS.map(function(id){return IDP_DEPT[id];}).filter(function(d){return d.sys===sys;});
    var open=list.filter(function(d){return idpIsOpen(L,d.id);}).length;
    h+=card(IDP_SYS[sys]+"（已開設 "+open+" / "+list.length+"）",
      list.map(function(d){return idpDeptItem(L,d);}).join(""));
  }
  if(idp(L).log.length)
    h+=card("部門大事",idp(L).log.map(function(s){return item(esc(s),"","");}).join(""));
  return h;
}
act("idpOpen",idpOpen,"部門正式開設了","good");

/* 「服務創新」分頁多一個「部門總覽」子頁 */
var _idpLabFn=TABX.inn.lab.fn;
TABX.inn.lab.fn=function(old){
  var L=v2L("inn");
  var v=views("lab",[["tree","服務創新"],["dept","部門總覽"],["pat","品牌商標"],["std","品質認證"]]);
  if(UI.view.lab==="dept")return v+(L.open?idpDeptPage(L):ihWait(L));
  var h=_idpLabFn(old);
  return v+h.slice(h.indexOf("</div>")+6);
};

/* ---------- 建造清單依部門分組，只出現已解鎖部門的空間 ---------- */
var _idpSpaceCard=spaceCard;
spaceCard=function(k){
  if(k!=="inn")return _idpSpaceCard(k);
  var L=v2L("inn"),h="";
  var basic=CFG.inn.rooms.filter(function(x){
    return x.name&&["ihall","guest","linen","staffrm"].indexOf(x.id)>=0;});
  h+=card("空間・基本館舍",basic.map(function(x){return spaceRow(k,x);}).join("")+
    (function(){var T=BD.ITEMS.parkc,n=indItem("parkc");
      return item(T.name+(n?" ×"+n:""),"開車來的客人有地方停",
        btn("放一個 "+bzM(T.cost),"indPut","parkc","sm",G.money<T.cost),
        '<span class="pic" style="width:46px">'+PX.furnImg("parkc",44,30)+"</span>");})());
  for(var sys=0;sys<IDP_SYS.length;sys++){
    var rooms=[],seen={};
    IDP_KEYS.map(function(id){return IDP_DEPT[id];})
      .filter(function(d){return d.sys===sys&&(!L||idpState(L,d)!=="lock")})
      .forEach(function(d){if(!seen[d.room]&&basic.every(function(x){return x.id!==d.room;})){
        seen[d.room]=1;rooms.push(d.room);}});
    if(!rooms.length)continue;
    h+=card("空間・"+IDP_SYS[sys],
      rooms.map(function(id){return spaceRow(k,indRoom(id));}).join(""));
  }
  var locked=L?IDP_KEYS.filter(function(id){return idpState(L,IDP_DEPT[id])==="lock";}).length:0;
  h+=card("空間・旅宿",sub("「幫我蓋」會自己找空地、圍牆、裝門、擺好必要的家具。"+
    (locked?"還有 "+locked+" 個部門的空間未解鎖，到「服務創新 → 部門總覽」看解鎖條件。":"44 個部門的空間全部解鎖了。"))+
    '<div class="btnrow">'+btn("自己動手蓋","buildOn","box","ghost sm")+
    btn("買旁邊的地","buildOn","land","ghost sm")+"</div>");
  return h;
};

/* 營運頁尾巴：部門摘要卡 */
var _idpUI2Inn=UI2.inn;
UI2.inn=function(L){
  idpSync(L);
  return _idpUI2Inn(L)+card("部門樹・八大系",
    '<div class="statline">'+stat2("已開設",idpOpenCount(L)+" / "+IDP_KEYS.length)+
    stat2("試營運",idpTrialCount(L)+" 個")+
    stat2("部門月收入（上月）",fmtMoney(idpKpi("rev")||0))+"</div>"+
    sub("前廳、房務、餐飲、業務收益、休閒、工程、財務採購、人資安管八大系。部門開設後加成直接進房價、入住率、OTA 佣金、評價與維護費。")+
    '<div class="btnrow">'+btn("看部門總覽","sv","lab:dept","sm")+"</div>");
};
