"use strict";
/* ================= 行業設定檔：共用程式 =================
   每一種公司的內容寫在自己的 cfg-*.js（CFG.代號），這裡負責檢查，並裝進遊戲用的表。要在 data.js 前面載入。
   一份設定檔有 11 段：
     info        名字、圖示、難度、一句話介紹
     start       need 開局一定要找得到的職位、first 開局送的案子
     roles       職位：layer 層級、w 來應徵的機會（不寫是 .9）、skills 專長，其他欄位就是 ROLES 的內容
     rooms       空間：layer 層級、size [最少幾格,短邊,長邊]、good 寬敞的格數、need 必要家具、plus 加分家具，其他欄位就是 ROOMS 的內容
     furniture   這一行才有的家具
     contracts   案子：need 需要的產出、sizes 規模、want 做這件案子要的專長
     products    產品或服務：names 取名用的字、want 專長，其他欄位就是 CATS 的內容
     events      隨機事件
     kpis        指標面板：get 算出數字（沒有資料回傳 null）、f 顯示格式、lv [警戒值,良好值]（警戒比良好大，代表越低越好）、tip 說明
     milestones  steps 成長階段、quarter 季度任務
     tutorial    tips 第一次遇到時的提示、guide 玩法說明
   只寫 id（職位和房間再加 layer）代表用共用的那一份；有寫內容代表是這一行自己的。
   清單的順序就是遊戲裡的順序，會影響亂數，不要隨便調換。 */
var CFG={};
var CFG_PARTS=["info","start","roles","rooms","furniture","contracts","products","events","kpis","milestones","tutorial"];
var CFG_LAYER={core:"核心",support:"支援",front:"門面",mgmt:"管理"};
var CFG_OWN={id:1,layer:1,w:1,skills:1,size:1,good:1,need:1,plus:1,names:1,want:1,v1:1};        // 設定檔自己用的欄位，不會抄進遊戲的表
/* 這種公司的設定檔。還沒有自己設定檔的公司，先用軟體設計的（跟以前一樣） */
function cfgOf(k){return CFG[k]||CFG.soft;}
function cfgCo(){return typeof v2co==="function"&&CFG[v2co()]||CFG.soft;}        // 舊玩法的公司用軟體設計那一份，跟以前一樣
function cfgItem(k,part,id){return CFG[k][part].filter(function(x){return x.id===id;})[0]||null;}
function cfgHas(x,f){return x[f]!==undefined;}
/* 抄出遊戲要的欄位；keep 是這張表也要用的同名欄位（產品的 need） */
function cfgDef(x,keep){var o={};Object.keys(x).forEach(function(f){if(!CFG_OWN[f]||keep===f)o[f]=x[f];});return o;}
/* 把一段清單裝進表 T 和順序 keys：共用的要已經在表裡，自己的不能跟別人撞名。清單外的留在後面 */
function cfgMerge(k,part,T,keys,own,keep,skip){
  var ids=[],all={};
  CFG[k][part].forEach(function(x){
    if(own(x)){if(T[x.id])throw new Error("設定檔 "+k+"："+part+" 的 "+x.id+" 跟別人重複");T[x.id]=cfgDef(x,keep);}
    else if(!T[x.id])throw new Error("設定檔 "+k+"："+part+" 的 "+x.id+" 找不到共用的內容");
    ids.push(x.id);
  });
  Object.keys(T).forEach(function(id){all[id]=T[id];if(ids.indexOf(id)<0)ids.push(id);delete T[id];});
  ids.forEach(function(id){T[id]=all[id];});
  keys.length=0;ids.forEach(function(id){if(!skip||!skip(T[id]))keys.push(id);});
}
function cfgNamed(x){return cfgHas(x,"name");}
function cfgRoles(k,T,keys){cfgMerge(k,"roles",T,keys,cfgNamed);}
function cfgRooms(k,T,keys){cfgMerge(k,"rooms",T,keys,cfgNamed,null,function(r){return r.fixed;});}
function cfgProducts(k,T,keys){cfgMerge(k,"products",T,keys,cfgNamed,"need");}
function cfgSkills(k,T){var a={};CFG[k].roles.forEach(function(x){a[x.id]=x.skills||T[x.id];});Object.keys(T).forEach(function(r){if(!a[r])a[r]=T[r];delete T[r];});Object.keys(a).forEach(function(r){T[r]=a[r];});}
function cfgWeights(k){var o={};CFG[k].roles.forEach(function(x){if(x.w)o[x.id]=x.w;});return o;}
function cfgContracts(k){return CFG[k].contracts.map(function(x){var o={id:x.id};Object.keys(x).forEach(function(f){if(f!=="id"&&f!=="want")o[f]=x[f];});return o;});}
function cfgNames(k){var o={};CFG[k].products.forEach(function(x){o[x.id]=x.names;});return o;}
function cfgWant(k){var o={};CFG[k].products.concat(CFG[k].contracts).forEach(function(x){if(x.want)o[x.id]=x.want;});return o;}
function cfgFurn(k,F){CFG[k].furniture.forEach(function(x){var o={};Object.keys(x).forEach(function(f){if(["id","cat","name","cost","w","h"].indexOf(f)<0)o[f]=x[f];});F(x.cat,x.id,x.name,x.cost,x.w,x.h,o);});}
function cfgNeeds(k,R){CFG[k].rooms.forEach(function(x){if(x.size)R(x.id,x.size,x.good,x.need,x.plus);});}
/* 事件：照設定檔的順序排好，自己的事件只有這一行會遇到 */
var CFG_EV={};
function cfgEvents(k,L){
  var by={},out=[];L.forEach(function(e){by[e.id]=e;});
  CFG[k].events.forEach(function(x){
    if(x.make){if(by[x.id])throw new Error("設定檔 "+k+"：事件 "+x.id+" 重複");by[x.id]=x;CFG_EV[x.id]=k;}
    if(!by[x.id])throw new Error("設定檔 "+k+"：找不到事件 "+x.id);
    out.push(by[x.id]);
  });
  L.forEach(function(e){if(out.indexOf(e)<0)out.push(e);});
  L.length=0;out.forEach(function(e){L.push(e);});
}
function cfgMine(owner){return !owner||CFG[owner]===cfgCo()||owner==="soft"&&swOn();}
function evPool(){return EVENTS.filter(function(e){return cfgMine(CFG_EV[e.id]);});}
/* 提示：TIPS 的一列是 [代號,標題,內文,什麼時候出現] */
var CFG_TIP={};
function cfgTips(k,L){
  var by={},out=[];L.forEach(function(t){by[t[0]]=t;});
  CFG[k].tutorial.tips.forEach(function(x){if(x.when){by[x.id]=[x.id,x.t,x.x,x.when];CFG_TIP[x.id]=k;}if(!by[x.id])throw new Error("設定檔 "+k+"：找不到提示 "+x.id);out.push(by[x.id]);});
  L.forEach(function(t){if(out.indexOf(t)<0)out.push(t);});
  L.length=0;out.forEach(function(t){L.push(t);});
}
/* 季度任務：共用的在 QUEST（core.js） */
function cfgQuest(k){
  var f=function(c){return c.milestones.quarter.filter(function(q){return q.id===k&&q.make;})[0];};
  return QUEST[k]||f(cfgCo())||Object.keys(CFG).map(function(c){return f(CFG[c]);}).filter(Boolean)[0]||null;
}

/* ---------- 指標面板與成長階段（只看不改，存檔不會多東西） ---------- */
function kpiLv(K,v){if(v===null||!K.lv)return "";var up=K.lv[0]<K.lv[1];return (up?v>=K.lv[1]:v<=K.lv[1])?"good":(up?v<K.lv[0]:v>K.lv[0])?"bad":"mid";}
function kpiText(K,v){return v===null?"還沒有資料":K.f==="pct"?pct(v):K.f==="money"?K.d2&&Math.abs(v)<100?"$"+v.toFixed(2):fmtMoney(v):K.d1?v.toFixed(1)+(K.f||""):fmtNum(Math.round(v))+(K.f||"");}
function kpiList(k){return cfgOf(k).kpis.map(function(K){var v=K.get();if(typeof v!=="number"||!isFinite(v))v=null;return {id:K.id,name:K.name,v:v,t:kpiText(K,v),lv:kpiLv(K,v),tip:K.tip};});}
function cfgStep(k){var s=cfgOf(k).milestones.steps,i=0;while(i<s.length&&s[i].test())i++;return {i:i,n:s.length,step:s[i]||null};}

/* ---------- 檢查一份設定檔，回傳問題清單（空的代表沒問題） ---------- */
function cfgCheck(k){
  var C=CFG[k],bad=[];if(!C)return ["沒有這份設定檔"];
  function no(c,t){if(!c)bad.push(t);}
  CFG_PARTS.forEach(function(p){no(C[p],"少了 "+p);});if(bad.length)return bad;
  ["name","ic","tone","d","start","goal"].forEach(function(f){no(C.info[f],"info 少了 "+f);});
  ["roles","rooms","furniture","contracts","products","events","kpis"].forEach(function(p){var s={};no(C[p].length||p==="products"&&(C.goods||[]).length,p+" 是空的");C[p].forEach(function(x){no(x.id&&!s[x.id],p+" 的 "+x.id+" 重複或沒有代號");s[x.id]=1;});});
  var R=C.roles.map(function(x){return x.id;}),out={};
  C.roles.forEach(function(x){var r=ROLES[x.id];no(CFG_LAYER[x.layer],"職位 "+x.id+" 沒有層級");no(r&&r.name&&r.out&&r.desc,"職位 "+x.id+" 資料不齊");no(SKILLS[x.id],"職位 "+x.id+" 沒有專長");if(r)out[r.out]=1;});
  no(C.roles.some(function(x){return x.layer==="core";}),"沒有核心職位");no(C.rooms.some(function(x){return x.layer==="core";}),"沒有核心空間");
  C.rooms.forEach(function(x){
    var r=ROOMS[x.id],q=RNEED[x.id];no(CFG_LAYER[x.layer],"房間 "+x.id+" 沒有層級");no(r&&r.name&&r.desc,"房間 "+x.id+" 資料不齊");no(q,"房間 "+x.id+" 沒有家具需求");
    if(q)q.need.concat(q.plus).forEach(function(n){no(BD.ITEMS[n.id],"房間 "+x.id+" 要的家具 "+n.id+" 不存在");});if(r&&r.roles)r.roles.forEach(function(s){no(ROLES[s],"房間 "+x.id+" 的職位 "+s+" 不存在");});
  });
  C.roles.forEach(function(x){no(C.rooms.some(function(m){var r=ROOMS[m.id];return r&&r.roles&&r.roles.indexOf(x.id)>=0;}),"職位 "+x.id+" 沒有地方可以工作");});
  C.furniture.forEach(function(x){no(FURN_KEYS.indexOf(x.id)>=0&&x.cost>0,"家具 "+x.id+" 沒有上架");});
  C.contracts.concat(C.products).forEach(function(x){no(x.name&&x.need,x.id+" 資料不齊");Object.keys(x.need||{}).forEach(function(o){no(out[o],x.id+" 要的產出「"+o+"」沒有職位做得出來");});});
  C.products.forEach(function(x){no(CATS[x.id]&&x.names&&x.names.length,"產品 "+x.id+" 資料不齊");});
  C.start.need.forEach(function(r){no(R.indexOf(r)>=0,"開局的職位 "+r+" 不在名單");});no(C.contracts.some(function(x){return x.id===C.start.first;}),"開局的案子不在名單");
  C.kpis.forEach(function(x){no(x.name&&x.tip&&typeof x.get==="function","指標 "+x.id+" 資料不齊");});
  C.milestones.steps.forEach(function(s){no(s.name&&s.goal&&typeof s.test==="function","成長階段資料不齊");});C.milestones.quarter.forEach(function(q){no(q.make?q.get:QUEST[q.id],"季度任務 "+q.id+" 資料不齊");});
  no(C.milestones.quarter.length>=3,"季度任務少於 3 種");no(C.tutorial.guide.flow.length>=3&&C.tutorial.tips.length,"教學不齊");
  return bad;
}
