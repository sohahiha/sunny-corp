"use strict";
/* ================= 五職業專屬事件池（各 100 個） =================
   資料在 data-*-events100.js（EV100.<職業>），格式：
   [id, dept|null, type, title, text, [[選項, 後果說明, effects], ...]]
   effects：m 金額（千元，依規模縮放）/ rep 名聲 / mor 士氣 / brand 品牌 /
   sat 滿意度（對應各職業評價欄位）/ fat 疲勞。
   註冊進 EVENTS 並標 CFG_EV，evPool 只會抽到本業事件；
   dept 事件需該部門試營運/已開設才觸發。觸發節奏沿用 maybeEvent
   （至少間隔 4 天、每日 10%、同事件冷卻 50 天），類型權重 日常.45/季節.35/連鎖.3/危機.18/里程碑.15，maybeEvent 以 wpick 加權隨機抽取（非輪替）。 */
var EV100_DEPT={
  vet:function(dept){var L=typeof v2L==="function"?v2L("vet"):null;
    return !!L&&typeof hospIsOpen==="function"&&hospIsOpen(L,dept);},
  cyber:function(dept){var L=typeof v2L==="function"?v2L("cyber"):null;
    return !!L&&typeof cy3State==="function"&&typeof CY3_DEPT!=="undefined"&&!!CY3_DEPT[dept]&&
      ["trial","open"].indexOf(cy3State(L,CY3_DEPT[dept]))>=0;},
  inn:function(dept){var L=typeof v2L==="function"?v2L("inn"):null;
    return !!L&&typeof idpState==="function"&&typeof IDP_DEPT!=="undefined"&&!!IDP_DEPT[dept]&&
      ["trial","open"].indexOf(idpState(L,IDP_DEPT[dept]))>=0;},
  soft:function(dept){return typeof sdpState==="function"&&typeof SDP_DEPT!=="undefined"&&!!SDP_DEPT[dept]&&
    typeof sdpOn==="function"&&sdpOn()&&["trial","open"].indexOf(sdpState(SDP_DEPT[dept]))>=0;},
  aico:function(dept){return typeof adpState==="function"&&typeof ADP_DEPT!=="undefined"&&!!ADP_DEPT[dept]&&
    typeof adpOn==="function"&&adpOn()&&["trial","open"].indexOf(adpState(ADP_DEPT[dept]))>=0;}
};
function ev100Sat(k,v){
  try{
    var L=typeof v2L==="function"?v2L(k):null;
    if(k==="vet"&&L&&typeof L.rv==="number")L.rv=clamp(L.rv+v,0,100);
    else if(k==="cyber"&&L&&Array.isArray(L.cl))L.cl.forEach(function(c){c.s=clamp((c.s||50)+v,0,100);});
    else if(k==="inn"&&L&&typeof L.rv==="number")L.rv=clamp(L.rv+v,0,100);
    else G.brand=clamp(G.brand+v,0,100);
  }catch(e){}
}
function ev100Apply(k,fx){
  if(!fx)return "";
  var msg=[];
  if(fx.m){var amt=scaleCash(fx.m*1000);addMoney(amt,"event");msg.push((amt>=0?"收入 ":"花費 ")+fmtMoney(Math.abs(amt)));}
  if(fx.rep){G.rep=clamp(G.rep+fx.rep,0,100);msg.push("名聲 "+(fx.rep>0?"+":"")+fx.rep);}
  if(fx.brand){G.brand=clamp(G.brand+fx.brand,0,100);msg.push("品牌 "+(fx.brand>0?"+":"")+fx.brand);}
  if(fx.mor){G.staff.forEach(function(s){s.mor=clamp(s.mor+fx.mor,0,100);});msg.push("士氣 "+(fx.mor>0?"+":"")+fx.mor);}
  if(fx.fat){G.staff.forEach(function(s){s.fat=clamp(s.fat+fx.fat,0,100);});msg.push("疲勞 "+(fx.fat>0?"+":"")+fx.fat);}
  if(fx.sat){ev100Sat(k,fx.sat);msg.push("滿意度 "+(fx.sat>0?"+":"")+fx.sat);}
  return msg.join("，");
}
(function(){
  if(typeof EV100==="undefined"||typeof EVENTS==="undefined")return;
  Object.keys(EV100).forEach(function(k){
    (EV100[k]||[]).forEach(function(row){
      var id=row[0],dept=row[1],type=row[2],title=row[3],text=row[4],choices=row[5]||[];
      if(typeof CFG_EV!=="undefined")CFG_EV[id]=k;
      EVENTS.push({id:id,w:type==="日常"?.45:type==="季節"?.35:type==="連鎖"?.3:type==="危機"?.18:.15,
        cond:function(){return G.day>14&&(!dept||EV100_DEPT[k](dept))&&
          (type!=="危機"||G.day>30)&&(type!=="里程碑"||G.day>120||G.stage>=1);},
        make:function(){return {title:title,text:text,news:{co:k,dept:dept,type:type},
          choices:choices.map(function(c){return {t:c[0],sub:c[1],
            fn:function(){return ev100Apply(k,c[2]);}};})};}});
    });
  });
})();
