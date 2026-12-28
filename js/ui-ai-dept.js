"use strict";
/* ================= 介面：AI 公司部門總覽 =================
   規則在 sys-ai-dept.js，資料在 data-ai-dept.js。入口掛在「模型與服務」的
   「部門總覽」子頁。未解鎖部門一律寫明解鎖條件，不給灰按鈕無說明。 */
PX.HEAD.unshift([/^部門總覽|^部門大事/,"spark"]);
function adpStateTag(st){
  return st==="open"?'<span class="tag kp-good">已開設</span>':
    st==="trial"?'<span class="tag">試營運・收入半額</span>':
    st==="ready"?'<span class="tag">可開設・準備中</span>':
    '<span class="tag bad-tag">未解鎖</span>';
}
function adpRoomCost(t){
  var r=ADP_ROOM[t];if(!r)return 0;
  return (r.dim[0]+r.dim[1])*2*BD.COST.wall+BD.COST.door+BD.COST.win+roomCost(t,1)+
    sum(RNEED[t].need,function(n){return BD.ITEMS[n.id].cost*n.n;});
}
function adpDeptItem(d){
  var st=adpState(d),e=adp().dept[d.id],room=ROOMS[d.room],role=ROLES[d.role];
  var right,cond="";
  if(st==="lock"){
    cond="解鎖條件："+adpLockWhy(d)+"。解鎖後蓋"+room.name+"、招"+role.name+"，付 "+fmtMoney(d.cost)+" 開設";
    right="<small>"+esc(adpLockWhy(d))+"</small>";
  }else if(st==="open"){
    right="上月 "+e.lastCases+" 案<br>"+fmtMoney(e.lastRev)+"/月";
  }else if(st==="trial"){
    var blk=adpBlock(d.id);
    right=btn("正式開設 "+fmtMoney(d.cost),"adpOpen",d.id,"sm",!!blk,blk)+
      (blk?"<br><small>"+esc(blk)+"</small>":"");
    cond="已試營運（收入半額），付開設成本後收入全額＋整合加成生效";
  }else{
    var miss=[];
    if(!adpRoomN(d))miss.push("蓋"+room.name);
    if(!adpStaff(d))miss.push("招一位"+role.name);
    cond="開設條件："+miss.join("、")+"，再付 "+fmtMoney(d.cost)+" 開設（先試營運也可以）";
    right=adpRoomN(d)?"<small>缺"+role.name+"</small>":
      (ADP_ROOM[d.room]?btn("幫我蓋 "+fmtMoney(adpRoomCost(d.room)),"adpBuild",d.room,"sm",
        G.money<adpRoomCost(d.room),G.money<adpRoomCost(d.room)?"資金不足":""):
        "<small>先蓋"+room.name+"</small>");
  }
  return item(d.name+adpStateTag(st),
    d.tags.join("、")+"<br>收入："+d.rev+"・空間："+room.name+(adpRoomN(d)?" ✓":"（還沒有）")+
    "・主力："+role.name+" "+adpStaff(d)+" 人<br>"+
    "案量累計 "+Math.round(e.cases)+" 案・收入累計 "+fmtMoney(e.rev)+
    (st==="open"||st==="trial"?"・本月預估 "+fmtMoney(adpMonthRev(d)):"")+
    "<br>整合加成（開設後）："+d.fx+(cond?'<br><span class="warn-t">'+cond+"</span>":""),
    right,icBox(["server","spark","bolt","pen","shield","people"][d.sys],
      ["#d5e6dc","#d5e4f5","#e6dcf0","#fce0e8","#f6dcb8","#d8f1df"][d.sys]),
    st==="open"?"done":"");
}
function adpDeptPage(){
  adpFix();adpSync();
  var L=bizL("aico"),main=L&&aiModel(L.use);
  var h=card("部門總覽・六大系 21 部門",
    '<div class="statline">'+stat2("已開設",adpOpenCount()+" / "+ADP_KEYS.length)+
    stat2("試營運",adpTrialCount()+" 個")+stat2("公司階級",STAGES[G.stage].name)+"</div>"+
    '<div class="statline">'+stat2("部門月收入（上月）",fmtMoney(adpKpi("rev")||0))+
    stat2("付費客戶",L?L.live.length:0)+
    stat2("主力模型",main?esc(main.n)+" "+main.cap.toFixed(1):"租來的")+
    stat2("幻覺率",main?main.mt.hal+"%":"—")+"</div>"+
    '<div class="statline">'+stat2("部門營運成本",
      fmtMoney(sum(ADP_KEYS,function(id){var d=ADP_DEPT[id];
        return adpIsOpen(id)&&d.cost>0?adpUpkeep(d):0;}))+"/月")+"</div>"+
    sub("分階段解鎖：小工作室先有資料清洗、資料標註、微調與對齊、AI 產品設計、系統整合；成長期加資料蒐集、資料管線、模型選型、模型評估、壓縮加速、服務部署、RAG Agent、測試品質、專案交付、客戶成功；後期加分散式訓練、MLOps 監控、算力基礎設施、AI 安全、合規治理、商務 POC。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，整合加成也才生效：資料部門降訓練資料費、微調對齊降幻覺、壓縮部署降算力與延遲、RAG 與客戶成功拉留存、安全合規降事故並讓企業合約更容易過。部門案子試營運後才會來，結案歸戶到部門案量與收入。"));
  for(var sys=0;sys<ADP_SYS.length;sys++){
    var list=ADP_KEYS.map(function(id){return ADP_DEPT[id];}).filter(function(d){return d.sys===sys;});
    var open=list.filter(function(d){return adpIsOpen(d.id);}).length;
    h+=card(ADP_SYS[sys]+"（已開設 "+open+" / "+list.length+"）",
      list.map(function(d){return adpDeptItem(d);}).join(""));
  }
  if(adp().log.length)
    h+=card("部門大事",adp().log.map(function(s){return item(esc(s),"","");}).join(""));
  return h;
}
act("adpOpen",adpOpen,"部門正式開設了","good");
/* 幫我蓋：比照 sdpAutoRoom，自己找空地圍房間 */
function adpAutoRoom(t){
  var r=ADP_ROOM[t];if(!r)return "這種房間要自己圍";
  var why=adpRoomLocked(t);if(why)return why;
  if(G.money<adpRoomCost(t))return "資金不足，大約要 "+fmtMoney(adpRoomCost(t));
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
ACT.adpBuild=function(t){
  var e=adpAutoRoom(t);memoClear();
  if(e){toast(e);sfx("error");}
  else{toast(ROOMS[t].name+"開始裝修了，三天後可以用");sfx("build");}
  UI.render();UI.hud();
};

/* 「模型與服務」多一個「部門總覽」子頁 */
var _adpProd=TABX.aico.prod.fn;
TABX.aico.prod.fn=function(){
  var L=bizL("aico");
  if(!adpOn())return _adpProd();
  var v=views("prod",[["model","模型"],["shop","工坊"],["roll","部署"],["mem","會員"],
    ["price","定價"],["fee","客戶"],["pow","算力"],["bill","收入"],["dept","部門總覽"]]),
    c=UI.view.prod;
  if(c==="dept")return v+adpDeptPage();
  var h=_adpProd();
  return v+h.slice(h.indexOf("</div>")+6);
};
