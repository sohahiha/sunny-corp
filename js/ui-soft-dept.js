"use strict";
/* ================= 介面：軟體設計部門總覽 =================
   規則在 sys-soft-dept.js，資料在 data-soft-dept.js。入口掛在「研發」的
   「部門總覽」子頁（只有軟體公司／開了軟體事業線才出現）。
   未解鎖部門一律寫明解鎖條件，不給灰按鈕無說明。 */
PX.HEAD.unshift([/^部門總覽|^部門大事/,"code"]);
function sdpStateTag(st){
  return st==="open"?'<span class="tag kp-good">已開設</span>':
    st==="trial"?'<span class="tag">試營運・收入半額</span>':
    st==="ready"?'<span class="tag">可開設・準備中</span>':
    '<span class="tag bad-tag">未解鎖</span>';
}
function sdpRoomCost(t){
  var r=SDP_ROOM[t];
  return (r.dim[0]+r.dim[1])*2*BD.COST.wall+BD.COST.door+BD.COST.win+roomCost(t,1)+
    sum(RNEED[t].need,function(n){return BD.ITEMS[n.id].cost*n.n;});
}
function sdpDeptItem(d){
  var st=sdpState(d),e=sdp().dept[d.id],room=ROOMS[d.room],role=ROLES[d.role];
  var right,cond="";
  if(st==="lock"){
    cond="解鎖條件："+sdpLockWhy(d)+"。解鎖後蓋"+room.name+"、招"+role.name+"，付 "+fmtMoney(d.cost)+" 開設";
    right="<small>"+esc(sdpLockWhy(d))+"</small>";
  }else if(st==="open"){
    right="上月 "+e.lastCases+" 案<br>"+fmtMoney(e.lastRev)+"/月";
  }else if(st==="trial"){
    var blk=sdpBlock(d.id);
    right=btn("正式開設 "+fmtMoney(d.cost),"sdpOpen",d.id,"sm",!!blk,blk)+
      (blk?"<br><small>"+esc(blk)+"</small>":"");
    cond="已試營運（收入半額），付開設成本後收入全額＋整合加成生效";
  }else{
    var miss=[];
    if(!sdpRoomN(d))miss.push("蓋"+room.name);
    if(!sdpStaff(d))miss.push("招一位"+role.name);
    cond="開設條件："+miss.join("、")+"，再付 "+fmtMoney(d.cost)+" 開設（先試營運也可以）";
    right=sdpRoomN(d)?"<small>缺"+role.name+"</small>":
      btn("幫我蓋 "+fmtMoney(sdpRoomCost(d.room)),"sdpBuild",d.room,"sm",
        G.money<sdpRoomCost(d.room),G.money<sdpRoomCost(d.room)?"資金不足":"");
  }
  return item(d.name+sdpStateTag(st),
    d.tags.join("、")+"<br>收入："+d.rev+"・空間："+room.name+(sdpRoomN(d)?" ✓":"（還沒有）")+
    "・主力："+role.name+" "+sdpStaff(d)+" 人<br>"+
    "案量累計 "+Math.round(e.cases)+" 案・收入累計 "+fmtMoney(e.rev)+
    (st==="open"||st==="trial"?"・本月預估 "+fmtMoney(sdpMonthRev(d)):"")+
    "<br>整合加成（開設後）："+d.fx+(cond?'<br><span class="warn-t">'+cond+"</span>":""),
    right,icBox(["server","target","pen","search","shield"][d.sys],
      ["#d5e4f5","#e6dcf0","#fce0e8","#d8f1df","#f6dcb8"][d.sys]),
    st==="open"?"done":"");
}
function sdpDeptPage(){
  sdpFix();sdpSync();
  var users=sum(G.products,function(p){return p.status==="live"?p.users:0;});
  var debt=G.products.filter(function(p){return p.status==="live";});
  var h=card("部門總覽・五大系 16 部門",
    '<div class="statline">'+stat2("已開設",sdpOpenCount()+" / "+SDP_KEYS.length)+
    stat2("試營運",sdpTrialCount()+" 個")+stat2("公司階級",STAGES[G.stage].name)+"</div>"+
    '<div class="statline">'+stat2("部門月收入（上月）",fmtMoney(sdpKpi("rev")||0))+
    stat2("員工",G.staff.length+" 人")+
    stat2("產品使用者",fmtNum(users))+
    stat2("平均技術債",debt.length?Math.round(sum(debt,function(p){return p.debt;})/debt.length):"—")+"</div>"+
    '<div class="statline">'+stat2("部門營運成本",
      fmtMoney(sum(SDP_KEYS,function(id){var d=SDP_DEPT[id];
        return sdpIsOpen(id)&&d.cost>0?sdpUpkeep(d):0;}))+"/月")+"</div>"+
    sub("分階段解鎖：小工作室先有 API 介面設計、UI/UX 設計、程式碼結構與品質；小型公司加架構風格、DDD、物件導向模組化、設計模式、人機互動狀態、狀態管理、可測試性、安全設計、效能設計；中型企業加分散式系統、資料儲存、非功能性需求、維運部署友善。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，整合加成也才生效：架構與 DDD 降技術債、UX 拉使用者留存、品質部門降 bug 與維護成本、安全效能降事故與雲端費。部門案子試營運後才會來，結案歸戶到部門案量與收入。部門案量跟著員工數與產品使用者走，公司越大，顧問與改造案越多。"));
  for(var sys=0;sys<SDP_SYS.length;sys++){
    var list=SDP_KEYS.map(function(id){return SDP_DEPT[id];}).filter(function(d){return d.sys===sys;});
    var open=list.filter(function(d){return sdpIsOpen(d.id);}).length;
    h+=card(SDP_SYS[sys]+"（已開設 "+open+" / "+list.length+"）",
      list.map(function(d){return sdpDeptItem(d);}).join(""));
  }
  if(sdp().log.length)
    h+=card("部門大事",sdp().log.map(function(s){return item(esc(s),"","");}).join(""));
  return h;
}
act("sdpOpen",sdpOpen,"部門正式開設了","good");
/* 幫我蓋：比照 autoRoom，但部門空間不在 v2 行業設定檔裡，自己找空地圍房間 */
function sdpAutoRoom(t){
  var r=SDP_ROOM[t];if(!r)return "這種房間要自己圍";
  var why=sdpRoomLocked(t);if(why)return why;
  if(G.money<sdpRoomCost(t))return "資金不足，大約要 "+fmtMoney(sdpRoomCost(t));
  SP.undo=SP.undo.slice(-20);
  var L=[];
  SP.fl.forEach(function(_,q){if(!q||q>TOW_BASE)return;
    [r.dim,[r.dim[1],r.dim[0]]].forEach(function(d,rot){
      if(rot&&d[0]===d[1])return;
      indSpots(d[0],d[1],q).slice(0,14).forEach(function(s){
        L.push([s[0]+rot*3+q*40,q,s[1],s[2],d[0],d[1]]);});});});
  L.sort(function(a,b){return a[0]-b[0];});
  for(var i=0;i<L.length&&i<22;i++){
    var n0=SP.undo.length,e=indTry(t,L[i]);if(!e)return "";
    while(SP.undo.length>n0)if(SP.back("undo","redo"))break;
  }
  return L.length?"剩下的空地擺不下"+ROOMS[t].name+"，或會擋到別的門。搬開一些東西，或多買一塊地":
    "沒有 "+r.dim.join("×")+" 的空地了。到「建造」買下旁邊的地，再試一次";
}
ACT.sdpBuild=function(t){
  var e=sdpAutoRoom(t);memoClear();
  if(e){toast(e);sfx("error");}
  else{toast(ROOMS[t].name+"開始裝修了，三天後可以用");sfx("build");}
  UI.render();UI.hud();
};

/* 「研發」分頁多一個「部門總覽」子頁（軟體公司才有） */
var _sdpLab=PANELS.lab;
PANELS.lab=function(){
  if(!sdpOn())return _sdpLab();
  var v=views("lab",[["tree","科技樹"],["dept","部門總覽"],["pat","專利"],["std","標準"]]);
  if(UI.view.lab==="dept")return v+sdpDeptPage();
  var h=_sdpLab();
  return v+h.slice(h.indexOf("</div>")+6);
};