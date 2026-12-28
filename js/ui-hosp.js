"use strict";
/* ================= 醫院科別系統：介面 =================
   載入順序：ui-ind-d.js 之後。科別總覽加在「醫療服務」分頁，事業頁加摘要，
   空間卡改成依九大系分組、只列已解鎖階段的科別空間。規則在 sys-hosp.js。 */
PX.HEAD.unshift([/^科別總覽|^科別・/, "heart"]);
ACT.hospOpen=function(id){
  var e=hospOpenDept(id);memoClear();
  if(e){toast(e);sfx("error");}else{toast(HOSP_DEPT[id].name+"正式開設了");sfx("fanfare");}
  UI.render();UI.hud();
};
function hospDeptItem(L,d){
  var s=hospDeptState(L,d),x=L.hosp&&L.hosp.d[d.id],right="",info="";
  var head=d.name+"（"+HOSP_TIER[d.tier]+"）";
  var base=d.tags.join("、")+"・病人來源："+d.src+"・自費 "+pct(d.self)+"／健保 "+pct(1-d.self);
  if(s.st==="open"||s.st==="trial"){
    info="門診 "+Math.round(x?x.seen:0)+" 人次/週・收入 "+fmtMoney(x?x.rev:0)+"/週・醫師 "+s.docs+" 位・候診 "+(x&&x.wait>1.15?'<span class="bad-t">太擠（'+x.wait.toFixed(1)+' 倍）</span>':"還可以");
    right=s.st==="open"?'<span class="tag kp-good">已開設</span>'
      :btn("正式開設 "+fmtMoney(d.cost),"hospOpen",d.id,"sm",G.money<d.cost,G.money<d.cost?"資金不足":"付開設成本後收入全額");
    if(s.st==="trial")info+="・試營運中（收入 35%）";
  }else{
    info="解鎖條件："+s.miss.join("、")+"・開設成本 "+fmtMoney(d.cost);
    if(s.st==="ready"&&!s.rooms&&indRoom(d.room)&&indRoom(d.room).dim){
      var c=indCost(d.room);
      right=btn("幫我蓋"+ROOMS[d.room].name+" "+fmtMoney(c),"indMore",d.room,"sm",G.money<c,G.money<c?"資金不足":"");
    }else if(s.st==="ready"&&!s.docs){
      right="<small>到員工頁招募"+ROLES[d.role].name+"</small>";
    }else{
      right="<small>"+HOSP_TIER[d.tier]+"解鎖</small>";
    }
  }
  return item(head,base+"<br>"+info,right);
}
function hospDeptCards(L){
  var open=hospOpenCount(L),trial=HOSP_KEYS.filter(function(id){return hospDeptState(L,HOSP_DEPT[id]).st==="trial";}).length;
  var h=card("科別總覽",'<div class="statline">'+stat2("已開設",open+" / "+HOSP_KEYS.length+" 科")+stat2("試營運",trial+" 科")+stat2("目前階段",HOSP_TIER[hospTier(L)])+'</div>'+
    pline("科別齊全度",open/HOSP_KEYS.length*100,open+" 科")+
    sub("科別是醫院的主要成長軸：事業升級解鎖下一階段，蓋好專科空間、招到專科醫師就能試營運，付開設成本正式開設。家醫篩檢會轉診到專科，急診分流到各科，腫瘤多科團隊齊全時收入再加成。科別收入本週約 "+fmtMoney(L.hosp?L.hosp.rev:0)+"，跨科轉診約 "+Math.round(L.hosp?L.hosp.ref:0)+" 人次。"));
  for(var sys=0;sys<HOSP_SYS.length;sys++){
    var list=HOSP_KEYS.map(function(id){return HOSP_DEPT[id];}).filter(function(d){return d.sys===sys;});
    var n=list.filter(function(d){return hospIsOpen(L,d.id);}).length;
    h+=card("科別・"+HOSP_SYS[sys]+"（已開 "+n+" / "+list.length+"）",
      list.map(function(d){return hospDeptItem(L,d);}).join(""));
  }
  return h;
}
var _hospProd=TABX.vet.prod.fn;
TABX.vet.prod.fn=function(){
  var L=v2L("vet"),h=_hospProd();
  if(!L||!L.open)return h;
  return h+hospDeptCards(L);
};
var _hospUI2=UI2.vet;
UI2.vet=function(L){
  var h=_hospUI2(L);
  if(!L.hosp)return h;
  var trial=HOSP_KEYS.map(function(id){return HOSP_DEPT[id];}).filter(function(d){return hospDeptState(L,d).st==="trial";});
  return h+card("科別總覽",'<div class="statline">'+stat2("已開設",hospOpenCount(L)+" / "+HOSP_KEYS.length+" 科")+stat2("試營運",trial.length+" 科")+stat2("目前階段",HOSP_TIER[hospTier(L)])+'</div>'+
    sub(trial.length?"試營運中："+trial.map(function(d){return d.name;}).join("、")+"。付開設成本後收入全額進來。":"蓋好專科空間、招到專科醫師，科別就會開始試營運。")+
    '<div class="btnrow">'+btn("看九大系科別總覽","sv","prod","sm")+'</div>');
};
/* 空間卡：依科別分組，只出現已解鎖階段的空間 */
var _hospSpaceCard=spaceCard;
spaceCard=function(k){
  if(k!=="vet")return _hospSpaceCard(k);
  var L=v2L("vet"),tier=hospTier(L),h="";
  var basic=CFG.vet.rooms.filter(function(x){return x.name&&!HOSP_ROOM[x.id];});
  h+=card("空間・基本院區",basic.map(function(x){return spaceRow(k,x);}).join(""));
  for(var sys=0;sys<HOSP_SYS.length;sys++){
    var list=HOSP_ROOM_KEYS.filter(function(id){return HOSP_ROOM[id].sys===sys&&HOSP_ROOM[id].tier<=tier;});
    if(!list.length)continue;
    h+=card("空間・"+HOSP_SYS[sys],list.map(function(id){return spaceRow(k,indRoom(id));}).join(""));
  }
  var locked=HOSP_ROOM_KEYS.filter(function(id){return HOSP_ROOM[id].tier>tier;}).length;
  h+=card("空間・醫院",sub("「幫我蓋」會自己找空地、圍牆、裝門、擺好必要的家具。"+(locked?"還有 "+locked+" 種專科空間要在"+HOSP_TIER[Math.min(3,tier+1)]+"階段解鎖，科別總覽裡看得到條件。":"專科空間全部解鎖了。"))+
    '<div class="btnrow">'+btn("自己動手蓋","buildOn","box","ghost sm")+btn("買旁邊的地","buildOn","land","ghost sm")+'</div>');
  return h;
};
