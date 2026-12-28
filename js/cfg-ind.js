"use strict";
/* ================= 行業設定檔：裝進遊戲（旅宿、餐飲、農場） =================
   接在所有 data-*.js 後面。只會增加新的代號，不動原本的內容，所以軟體設計和其他公司跟以前一樣。
   新玩法只給「新開的公司」：開局的主業線會記 L.v2=1。舊存檔的線沒有這個記號，照舊規則玩。
   CFG_NEW 列出哪些行業有新玩法；測試可以清空它，用來檢查舊玩法。 */
var CFG_NEW={inn:1,food:1,farm:1,build:1,ship:1,toy:1,esport:1,cyber:1,edu:1,vet:1,space:1};
var NEW_IND=["inn","food","farm","build","ship","toy","esport","cyber","edu","vet","space"];
/* 2026-12-28：只保留 13 種職業。刪除網紅經紀、活動展演、選物電商、企業顧問、影視動畫、房屋仲介、音樂唱片、旅行社的入口（開局、多事業線、說明、對手生成）；底層程式保留，舊存檔主業照常運作。 */
var CO_CUT={talent:1,event:1,shop:1,consult:1,film:1,realty:1,music:1,tour:1};
CO_KEYS=CO_KEYS.filter(function(k){return !CO_CUT[k];});
BIZ_KEYS=BIZ_KEYS.filter(function(k){return !CO_CUT[k];});
/* 這條線如果是新玩法就回傳它 */
function v2L(k){var L=G&&G.biz&&G.biz.lines&&G.biz.lines[k];return L&&L.v2?L:null;}
/* 公司本業是新玩法的話，回傳行業代號；不是就回傳空字串 */
function v2co(){return typeof G!=="undefined"&&G&&G.co&&v2L(G.co)?G.co:"";}
/* 能不能做軟體：新玩法的公司要另外開軟體事業線 */
function swOn(){return !v2co()||!!G.biz.sw;}
/* 可以用的客房、某種家具有幾件、證照有沒有 */
function indN(type){return roomsOf(type).filter(function(k){return !roomMiss(k,type).length;}).length;}
function indItem(id){return dayMemo("it:"+id,function(){return sum(SP.fl,function(F){return F?F.B.items.filter(function(it){return it.t===id;}).length:0;});});}
function indLic(id){var k=v2co(),L=k&&v2L(k);return !!(L&&L.lic&&L.lic[id]);}
/* 這個月的紀錄；月初資料太少就看上個月 */
function indM(k){var L=v2L(k);return !L?null:L.m&&L.m.day>=7||!L.ml?L.m:L.ml;}
/* 開公司畫面、玩法說明用的介紹 */
function coInfo(k){var C=CFG_NEW[k]&&CFG[k];return k==="soft"?CO_SOFT:C?Object.assign({},BIZ[k],C.info,{team:C.start.team}):BIZ[k];}
function wageOf(s){var p=ROLES[s.role]&&ROLES[s.role].pay,w=fairWage(s.skill);return p?Math.round(w*p/50)*50:w;}

(function(){
  function pw(c){return c<300?3:c<800?5:c<1600?8:c<3200?12:16;}
  function P(s,d){return (s||"").split(" ").filter(Boolean).map(function(x){var a=x.split(/[:*]/);return {id:a[0],n:a[1]===undefined?d:+a[1]};}).filter(function(x){return x.n>0;});}
  NEW_IND.forEach(function(k){
    var C=CFG[k];
    function no(T,id,part){if(T[id])throw new Error("設定檔 "+k+"："+part+" 的 "+id+" 跟別人重複");}
    C.roles.forEach(function(x){
      if(!x.name){if(!ROLES[x.id])throw new Error("設定檔 "+k+"：找不到職位 "+x.id);if(x.skills)SKILLS[x.id]=x.skills;return;}
      no(ROLES,x.id,"職位");
      ROLES[x.id]={name:x.name,short:x.short,color:x.color,out:x.out,outName:x.outName,ic:x.ic,desc:x.desc,when:x.when||"開"+C.info.name+"公司",support:x.layer!=="core",ind:k,pay:x.pay,unlock:function(){return v2co()===k&&(!x.when2||!!x.when2());}};
      ROLE_KEYS.push(x.id);SKILLS[x.id]=x.skills;if(x.layer==="core"&&BIZ_OUTS.indexOf(x.out)<0)BIZ_OUTS.push(x.out);if(x.cov)COV_NEED[x.id]=x.cov;
    });
    C.furniture.forEach(function(x){
      no(BD.ITEMS,x.id,"家具");var T=BD.ITEMS[x.id]={name:x.name,cost:x.cost,w:x.w,h:x.h,cat:"ind",ind:[k].concat(x.also||[]),solid:x.solid||[[0,0,x.w,x.h]],turns:1,pw:pw(x.cost)};
      ["seat","face","stand","wall","out","yard","pt","sit"].forEach(function(f){if(x[f]!==undefined)T[f]=x[f];});FURN_KEYS.push(x.id);
    });
  });
  NEW_IND.forEach(function(k){                 // 房間要等三個行業的家具都有了才檢查
    var C=CFG[k];
    C.rooms.forEach(function(x){
      if(!x.name){if(!ROOMS[x.id])throw new Error("設定檔 "+k+"：找不到房間 "+x.id);return;}
      if(ROOMS[x.id])throw new Error("設定檔 "+k+"：房間 "+x.id+" 跟別人重複");
      var o=ROOMS[x.id]={name:x.name,cost:x.cost,up:x.up,stage:x.stage,tone:x.tone,ic:x.ic,desc:x.desc,ind:k};if(x.office){o.office=true;o.roles=x.roles;o.bonus=x.bonus;LAY_OFFICE.push(x.id);}
      ROOM_KEYS.push(x.id);RNEED[x.id]={min:x.size,good:x.good,need:P(x.need,1),plus:P(x.plus,4)};
    });
    C.contracts.forEach(function(x){var t={biz:k,v2:1};Object.keys(x).forEach(function(f){if(f!=="want")t[f]=x[f];});CONTRACT_TYPES.push(t);TPL[t.id]=t;WANT[t.id]=x.want;});
    C.happen.forEach(function(e){BIZEV.push([e[0],e[1],e[2],e[3],"v2"]);});
  });
  FURN_AS.dbed=["sbed",1];                     // 雙人床可以當單人床用
})();
