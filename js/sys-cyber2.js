"use strict";
/* ================= 資安應變新玩法：規則 =================
   資料在 data-cyber2.js，畫面在 ui-cyber2.js。狀態在 L.cy2（舊存檔沒有就補預設），客戶多 mat／matUp。
   只在新玩法（L.v2）且開張後運作；隨機都走 own()，不影響其他系統的亂數順序。
   重大事件（cy2atk）是舊救援（cinc）之外的另一層：六種攻擊各有專屬步驟、對應職位與空間。 */
function cy2Def(){return {intel:0,shift:1,night:20,al:null,warn:null,atk:{},res:0,miss:0,
  ransom:{paid:0,no:0,pol:0},dark:{n:0,ok:0,last:-999},red:{last:-999,finds:0,total:0,seasons:0,flip:0},
  exam:{y:0,rank:0,best:0,n:0},gang:null,gangN:0,gangNext:0,
  prod:{plat:{lv:0,ad:0,rev:0},edr:{lv:0,ad:0,rev:0},bak:{lv:0,ad:0,rev:0}},
  rep:[],repOk:0,repLate:0,lastAtk:-999,log:[],riskUntil:0,prodRev:0};}
function cy2Fix(L){
  if(!isObj(L.cy2))L.cy2=cy2Def();var X=L.cy2,D=cy2Def();
  X.intel=Math.floor(numOr(X.intel,0,0,CY2_INTEL.length-1));X.shift=Math.floor(numOr(X.shift,1,0,CY2_SHIFT.length-1));
  X.night=numOr(X.night,20,0,100);X.res=numOr(X.res,0,0);X.miss=numOr(X.miss,0,0);
  X.lastAtk=numOr(X.lastAtk,-999);X.gangN=numOr(X.gangN,0,0);X.gangNext=numOr(X.gangNext,0,0);
  X.repOk=numOr(X.repOk,0,0);X.repLate=numOr(X.repLate,0,0);X.riskUntil=numOr(X.riskUntil,0,0);X.prodRev=numOr(X.prodRev,0,0);
  if(!isObj(X.atk))X.atk={};CY2_ATK_KEYS.forEach(function(k){var a=X.atk[k];if(!isObj(a))a=X.atk[k]={n:0,win:0};a.n=numOr(a.n,0,0);a.win=numOr(a.win,0,0);});
  ["ransom","dark","red","exam"].forEach(function(k){if(!isObj(X[k]))X[k]=D[k];});
  X.ransom.paid=numOr(X.ransom.paid,0,0);X.ransom.no=numOr(X.ransom.no,0,0);X.ransom.pol=numOr(X.ransom.pol,0,0);
  X.dark.n=numOr(X.dark.n,0,0);X.dark.ok=numOr(X.dark.ok,0,0);X.dark.last=numOr(X.dark.last,-999);
  X.red.last=numOr(X.red.last,-999);X.red.finds=numOr(X.red.finds,0,0);X.red.total=numOr(X.red.total,0,0);X.red.seasons=numOr(X.red.seasons,0,0);X.red.flip=numOr(X.red.flip,0,0);
  X.exam.y=numOr(X.exam.y,0,0);X.exam.rank=numOr(X.exam.rank,0,0);X.exam.best=numOr(X.exam.best,0,0);X.exam.n=numOr(X.exam.n,0,0);
  if(!isObj(X.prod))X.prod=D.prod;CY2_PROD_KEYS.forEach(function(k){var p=X.prod[k];if(!isObj(p))p=X.prod[k]={lv:0,ad:0,rev:0};p.lv=Math.floor(numOr(p.lv,0,0,3));p.ad=numOr(p.ad,0,0,1);p.rev=numOr(p.rev,0,0);});
  if(X.warn&&!(isObj(X.warn)&&CY2_ATK[X.warn.atk]&&isFinite(X.warn.until)))X.warn=null;
  if(X.gang&&!(isObj(X.gang)&&CY2_GANG[X.gang.i]&&isFinite(X.gang.hp)))X.gang=null;
  if(X.gang){X.gang.hp=clamp(X.gang.hp,0,130);X.gang.since=numOr(X.gang.since,0,0);}
  X.rep=Array.isArray(X.rep)?X.rep.filter(function(r){return isObj(r)&&typeof r.c==="string"&&isFinite(r.due);}).slice(0,12):[];
  X.log=Array.isArray(X.log)?X.log.filter(function(s){return typeof s==="string";}).slice(0,8):[];
  if(X.al&&!(isObj(X.al)&&isFinite(X.al.total)))X.al=null;
  if(Array.isArray(L.cl))L.cl.forEach(function(c){if(!isObj(c))return;
    if(c.mat===undefined||!isFinite(c.mat))c.mat=c.sc>=62?2:c.sc>=45?1:0;
    c.mat=Math.floor(clamp(c.mat,0,3));c.matUp=numOr(c.matUp,0,0);});
}
lineMore("cyber",function(L){L.cy2=cy2Def();cy2Fix(L);},function(L){cy2Fix(L);});
function cy2(L){if(!isObj(L.cy2))cy2Fix(L);return L.cy2;}
function cy2On(L){return !!(L&&L.v2&&L.open);}
function cy2Log(L,s){var X=cy2(L);X.log.unshift(s);if(X.log.length>8)X.log.pop();}
function cy2Client(L,name){return L.cl.filter(function(c){return c.c===name;})[0]||null;}
function cy2AvgMat(L){return L.cl.length?sum(L.cl,function(c){return c.mat||0;})/L.cl.length:0;}
function cy2ProdLv(L,k){return cy2(L).prod[k].lv;}
function cy2Bak(L,c){return Math.min(2,(c.mat>=2?1:0)+(cy2ProdLv(L,"bak")>=1?1:0)+(roomsOf("srvroom").length?1:0));}
function cy2Gang(L){var X=cy2(L);return X.gang?CY2_GANG[X.gang.i]:null;}

/* ---------- 告警分級與值班排班 ---------- */
function cy2Alerts(L){
  var X=cy2(L),avg=L.cl.length?sum(L.cl,function(c){return c.sc;})/L.cl.length:60;
  var total=Math.round(L.cl.length*(14+L.lv*4)*(1+(100-avg)/160)*(X.gang?1.25:1));
  var rate=clamp(.42-roleSkill("soc")/420-CY2_INTEL[X.intel].fp-cy2ProdLv(L,"plat")*.035-Math.min(3,indItem("wallscr"))*.012,.08,.5);
  var fp=Math.round(total*rate),act=Math.max(0,total-fp);
  var cap=Math.round(L.on*70+cyStaff()*30+cy2ProdLv(L,"plat")*70);
  var back=Math.max(0,Math.round(act*CY2_SHIFT[X.shift].back)-cap);
  return {d:G.day,total:total,fp:fp,act:act,cap:cap,back:back,rate:rate,p1:Math.max(L.cl.length?1:0,Math.round(act*.02)),p2:Math.round(act*.09)};
}
function cy2SetShift(i){var L=v2L("cyber");if(!L||!CY2_SHIFT[i])return "";cy2(L).shift=+i;return "";}
function cy2NightFx(L){var n=cy2(L).night;return n>50?-(n-50)/600:n<25?.02:0;}

/* ---------- 攻擊事件：六種類型、專屬步驟 ---------- */
function cy2Odds(L,atk,slow,c){
  var A=CY2_ATK[atk],X=cy2(L),sk=Math.max(roleSkill(A.role),cySkill()*.85);
  var p=(slow?.76:.58)+(sk-46)/220+(roomsOf(A.room).length?.06:0)+CY2_SHIFT[X.shift].odds+cy2NightFx(L)
    +(X.warn&&X.warn.atk===atk&&X.warn.until>=G.day?.07:0)+(c?(c.mat||0)*.025:0)+(L.dr?.06:0)
    +(atk==="ransom"&&c?cy2Bak(L,c)*.05:0)+(atk==="phish"||atk==="zeroday"?cy2ProdLv(L,"edr")*.025:0)
    +(atk==="ddos"?Math.min(3,indItem("wallscr"))*.02:0)-(L.cl.length>cyCan(L)?.08:0)-(X.gang?.02:0);
  return clamp(p,.12,.96);
}
function cy2PickAtk(L){
  var X=cy2(L),g=cy2Gang(L);
  return wpick(CY2_ATK_KEYS,function(k){var w=CY2_ATK[k].w*(1+(L.lv-1)*.15*(CY2_ATK[k].sev-1));
    if(g&&g.fav===k)w*=2;if(X.warn&&X.warn.atk===k&&X.warn.until>=G.day)w*=.45;
    if(k==="phish"&&L.wk[2]>=40)w*=.7;if(k==="ransom"&&cy2ProdLv(L,"bak"))w*=.8;return w;});
}
function cy2StartAtk(L,c,atk,gang){
  var X=cy2(L);X.lastAtk=G.day;X.atk[atk].n++;
  var ref={c:c.c,atk:atk,r:0,ok:0,gang:gang?1:0,bak:0,pol:0};
  if(atk==="ransom")bizAsk("cyber","cy2ransom",ref,2,true);
  else bizAsk("cyber","cy2atk",ref,2,true);
  return ref;
}
function cy2ReportAdd(L,c,atk){
  var X=cy2(L),A=CY2_ATK[atk];
  if(A.sev<3&&!A.leak)return;
  if(X.rep.some(function(r){return r.c===c.c&&r.atk===atk;}))return;
  X.rep.push({c:c.c,atk:atk,leak:A.leak,due:G.day+3+(cov("aud")>.3||cov("ciso")>.3?1:0)});
}
function cy2AtkDone(L,ref,ok){
  var X=cy2(L),A=CY2_ATK[ref.atk],c=cy2Client(L,ref.c),win=ok>=2;
  X.atk[ref.atk].win+=win?1:0;if(win){X.res++;L.res++;G.stats.rescue=(G.stats.rescue||0)+1;}else{X.miss++;L.miss++;}
  if(ref.gang&&X.gang){X.gang.hp=clamp(X.gang.hp+(win?-(20+ok*5):5),0,110);cy2GangCheck(L);}
  if(c){
    if(win){c.s=clamp(c.s+9+ok*2,0,100);c.sc=clamp(c.sc+6+ok*2,0,100);
      bizInc("cyber",c.f*(.45+ok*.25),true,"救援獎金");G.rep=clamp(G.rep+(ok===3?1.2:.6),0,100);trustAdd(c.c,5);
      HOOK.log("擋下「"+c.c+"」的"+A.n+(ref.gang&&cy2Gang(L)?"（"+cy2Gang(L).n+"）":""),"good");}
    else{c.s=clamp(c.s-12,0,100);c.sc=clamp(c.sc-6,0,100);G.rep=clamp(G.rep-.8,0,100);
      CY2_PROD_KEYS.forEach(function(k){X.prod[k].ad=Math.max(0,X.prod[k].ad-.03);});
      if(c.t===2&&!c.wv){bizPay("cyber",c.f*.7,"沒救回來的賠償");HOOK.log("「"+c.c+"」簽的是緊急優先，賠了 "+fmtMoney(c.f*.7),"bad");}
      HOOK.log("「"+c.c+"」的"+A.n+"沒有完全擋下來","bad");
      own(function(){if(c.s<40&&chance(.3)){L.cl=L.cl.filter(function(x){return x!==c;});HOOK.log("「"+c.c+"」解約了，說不敢再把系統交給別人","bad");}});}
  }
  cy2Log(L,(win?"擋下":"沒擋下")+"「"+ref.c+"」的"+A.n);
  if(c&&L.cl.indexOf(c)>=0){cy2ReportAdd(L,c,ref.atk);
    if(A.leak)bizAsk("cyber","cy2leak",{c:c.c,atk:ref.atk,win:win?1:0},3,true);}
  bizXp("cyber",win?2.2:.8);
  return win?"客戶說：「還好有你們。」":"損失擴大了，先把善後做好";
}
ASK.cy2atk={safe:0,rush:1,
  title:function(a){var A=CY2_ATK[a.ref.atk],L=bizL("cyber"),g=a.ref.gang&&cy2Gang(L);return A.n+"：「"+a.ref.c+"」"+(g?"（"+g.n+"）":"");},
  text:function(a){var L=bizL("cyber"),A=CY2_ATK[a.ref.atk],c=cy2Client(L,a.ref.c),X=cy2(L);
    return A.d+" 第 "+(a.ref.r+1)+" 步："+A.steps[a.ref.r][0]+"。"
      +(roomsOf(A.room).length?"":"（沒有"+ROOMS[A.room].name+"，處理起來比較吃力）")
      +(X.warn&&X.warn.atk===a.ref.atk?" 情資有提前警告，已經先加強過了。":"")
      +(c?" 客戶成熟度："+CY2_MAT[c.mat||0].n+"。":"");},
  ch:function(a){var L=bizL("cyber"),A=CY2_ATK[a.ref.atk],c=cy2Client(L,a.ref.c),st=A.steps[a.ref.r];
    return [[st[1],1],[st[2],0]].map(function(x){var p=cy2Odds(L,a.ref.atk,x[1],c)+(a.ref.bak?.05:0)-(a.ref.pol?.03:0);
      return {t:x[0],sub:"成功率 "+pct(clamp(p,.1,.97)),fn:function(){return own(function(){
        if(chance(clamp(p,.1,.97)))a.ref.ok++;
        if(a.ref.r<2){a.ref.r++;bizAsk("cyber","cy2atk",a.ref,1,true);return "下一步";}
        return cy2AtkDone(L,a.ref,a.ref.ok);});}};});}};
/* 勒索談判：付贖金／靠備份還原／報警通報 */
ASK.cy2ransom={safe:0,rush:2,
  title:function(a){return "勒索軟體：「"+a.ref.c+"」的檔案全被鎖了";},
  text:function(a){var L=bizL("cyber"),c=cy2Client(L,a.ref.c),bak=c?cy2Bak(L,c):0;
    return "勒索信要求付 "+fmtMoney(c?c.f*2.2:0)+"，不付就公開偷走的資料。"
      +(bak>=2?" 你們的備份很完整，還原有把握。":bak===1?" 有備份，但沒完整驗證過。":" 備份狀況不明，還原風險很高。")
      +(cy2Gang(L)&&a.ref.gang?" 這是「"+cy2Gang(L).n+"」的手法。":"");},
  ch:function(a){var L=bizL("cyber"),c=cy2Client(L,a.ref.c),X=cy2(L),fee=c?c.f:1000;
    return [
      {t:"不付，靠備份還原",sub:"不花贖金，進救援步驟"+(c&&cy2Bak(L,c)>=2?"，備份完整有加成":""),fn:function(){X.ransom.no++;a.ref.bak=1;bizAsk("cyber","cy2atk",a.ref,1,true);return "先隔離，再還原";}},
      {t:"報警並通報主管機關，再還原",sub:"名聲 +，駭客組織受壓制，但動作慢一點",fn:function(){X.ransom.pol++;a.ref.pol=1;G.rep=clamp(G.rep+.5,0,100);
        if(X.gang){X.gang.hp=clamp(X.gang.hp-12,0,130);cy2GangCheck(L);}bizAsk("cyber","cy2atk",a.ref,1,true);return "警方立案了，證據先保全";}},
      {t:"付贖金 "+fmtMoney(fee*2.2),sub:"最快恢復，但對方可能再來，消息傳出去名聲 −",fn:function(){return own(function(){
        X.ransom.paid++;bizPay("cyber",fee*2.2,"勒索贖金");X.riskUntil=G.day+120;X.lastAtk=G.day;
        if(c){c.s=clamp(c.s-3,0,100);c.sc=clamp(c.sc+2,0,100);cy2ReportAdd(L,c,"ransom");}
        G.rep=clamp(G.rep-.6,0,100);if(X.gang)X.gang.hp=clamp(X.gang.hp+10,0,130);
        cy2Log(L,"付了「"+a.ref.c+"」的贖金");bizXp("cyber",.6);
        if(c)bizAsk("cyber","cy2leak",{c:c.c,atk:"ransom",win:0},3,true);
        return "解密金鑰送來了，但大家都知道付錢有用";});}}];}};
/* 個資外洩通知抉擇（連動法規通報） */
ASK.cy2leak={safe:0,rush:2,
  title:function(a){return "個資可能外洩：「"+a.ref.c+"」";},
  text:function(a){var L=bizL("cyber"),r=cy2(L).rep.filter(function(x){return x.c===a.ref.c;})[0];
    return "這次"+CY2_ATK[a.ref.atk].n+"可能外洩了客戶的個資。依資安法與個資法，重大事件要在時限內通報主管機關"
      +(r?"（還剩 "+Math.max(0,r.due-G.day)+" 天）":"")+"，受影響的人也要通知。怎麼處理？";},
  ch:function(a){var L=bizL("cyber"),c=cy2Client(L,a.ref.c),X=cy2(L);
    function clearRep(){X.rep=X.rep.filter(function(r){return r.c!==a.ref.c;});X.repOk++;}
    return [
      {t:"主動通知客戶並通報主管機關",sub:"花 "+fmtMoney(bizUnit()*.25)+"，客戶一時不開心，但名聲 +",fn:function(){
        bizPay("cyber",bizUnit()*.25,"事故通報與通知");clearRep();G.rep=clamp(G.rep+.8,0,100);
        if(c)c.s=clamp(c.s-2,0,100);cy2Log(L,"主動通報「"+a.ref.c+"」的外洩事件");return "誠實是最便宜的公關";}},
      {t:"只通報主管機關，不公開",sub:"省事，但消息可能被爆出來",fn:function(){return own(function(){clearRep();
        if(chance(.35)){G.rep=clamp(G.rep-2,0,100);if(c)c.s=clamp(c.s-5,0,100);return "記者打來了：為什麼沒通知受影響的人？";}
        return "主管機關收到了，事情先壓下來";});}},
      {t:"拖延觀望，先不說",sub:"什麼都不做，賭沒人發現",fn:function(){return own(function(){
        if(chance(.5)){var f=bizUnit()*1.6;bizPay("cyber",f,"遲報罰款");X.repLate++;clearRep();
          G.rep=clamp(G.rep-2.5,0,100);if(c)c.s=clamp(c.s-7,0,100);return "被查到了，罰 "+fmtMoney(f);}
        return "暫時沒人發現……暫時";});}}];}};

/* ---------- 威脅情資與暗網監控 ---------- */
function cy2SetIntel(i){var L=v2L("cyber");if(!L||!CY2_INTEL[i])return "";var T=CY2_INTEL[i];
  if(T.room&&!roomsOf(T.room).length)return "先蓋"+ROOMS[T.room].name;
  if(T.role&&!staffOf(T.role).length)return "先找一位"+ROLES[T.role].name;
  cy2(L).intel=+i;return "";}
function cy2IntelCost(L){return Math.round(CY2_INTEL[cy2(L).intel].cost*bizUnit()*(1+L.cl.length/30)/10)*10;}
ASK.cy2dark={safe:0,rush:1,
  title:function(a){return "暗網發現：「"+a.ref.c+"」的資料在被賣";},
  text:function(){return "情資監控在暗網論壇看到有人兜售這位客戶的資料，還附了樣本。賣家說是上週拿到的。";},
  ch:function(a){var L=bizL("cyber"),c=cy2Client(L,a.ref.c),X=cy2(L);
    return [
      {t:"立刻通知客戶，全面檢查",sub:"花 "+fmtMoney(bizUnit()*.5)+"，客戶評價與安全分數 +",fn:function(){
        bizPay("cyber",bizUnit()*.5,"暗網外洩處理");X.dark.ok++;
        if(c){c.s=clamp(c.s+4,0,100);c.sc=clamp(c.sc+5,0,100);}cy2Log(L,"暗網發現「"+a.ref.c+"」資料，已通知處理");
        return "客戶說：還好你們先看到";}},
      {t:"暗中監控賣家，追來源",sub:"花 "+fmtMoney(bizUnit()*.9)+"，有機會摸到駭客組織的尾巴",fn:function(){return own(function(){
        bizPay("cyber",bizUnit()*.9,"暗網監控");X.dark.ok++;
        if(chance(.55)){if(X.gang){X.gang.hp=clamp(X.gang.hp-20,0,130);cy2GangCheck(L);}
          G.rep=clamp(G.rep+.6,0,100);return "摸到賣家的上線了，情資交給警方";}
        if(c){c.s=clamp(c.s-6,0,100);cy2ReportAdd(L,c,"phish");bizAsk("cyber","cy2leak",{c:c.c,atk:"phish",win:0},3,true);}return "賣家消失了，資料已經擴散";});}},
      {t:"先驗證真偽再說",sub:"花 "+fmtMoney(bizUnit()*.15)+"，可能是詐騙賣家在唬人",fn:function(){return own(function(){
        bizPay("cyber",bizUnit()*.15,"暗網驗證");
        if(chance(.5)){if(c)c.s=clamp(c.s+1,0,100);return "是假的，賣家拿舊資料在騙錢";}
        if(c){c.s=clamp(c.s-5,0,100);cy2ReportAdd(L,c,"phish");bizAsk("cyber","cy2leak",{c:c.c,atk:"phish",win:0},3,true);}return "是真的，而且已經賣出去了";});}}];}};

/* ---------- 駭客組織對手 ---------- */
function cy2GangCheck(L){var X=cy2(L);
  if(X.gang&&X.gang.hp<=0&&!X.gang.down){X.gang.down=1;bizAsk("cyber","cy2gang",{i:X.gang.i},7);}
}
ASK.cy2gang={safe:0,rush:1,
  title:function(a){return "「"+CY2_GANG[a.ref.i].n+"」被逼到牆角了";},
  text:function(a){return CY2_GANG[a.ref.i].d+"。這陣子你們擋下他們好幾次，情資也摸清了他們的據點。警方問要不要一起收網。";},
  ch:function(a){var L=bizL("cyber"),X=cy2(L);
    function done(){X.gang=null;X.gangN++;X.gangNext=G.day+140;cy2Log(L,"「"+CY2_GANG[a.ref.i].n+"」被圍剿了");bizXp("cyber",6);}
    return [
      {t:"配合警方圍剿",sub:"名聲 ++，獎金 "+fmtMoney(bizUnit()*3),fn:function(){done();G.rep=clamp(G.rep+3,0,100);
        bizInc("cyber",bizUnit()*3,true,"圍剿獎金");chron("配合警方圍剿「"+CY2_GANG[a.ref.i].n+"」","stage");return "新聞播了，客戶打來道賀";}},
      {t:"公開戰果，招攬客戶",sub:"名聲 +，有機會簽到新客戶",fn:function(){return own(function(){done();G.rep=clamp(G.rep+2,0,100);
        if(L.cl.length<cyCan(L)+3&&chance(.75))cySign(L,clientName(G.stage>=2?2:1));
        return "「連他們都擋得下來」是最好的廣告";});}},
      {t:"低調修補，不張揚",sub:"所有客戶安全分數 +",fn:function(){done();L.cl.forEach(function(c){c.sc=clamp(c.sc+5,0,100);c.s=clamp(c.s+3,0,100);});
        return "把破口全補好，日子照常過";}}];}};

/* ---------- 紅隊演練賽季 ---------- */
function cy2RedBlock(L){var X=cy2(L);
  if(!staffOf("pent").length)return "先找一位滲透測試師（蓋紅隊演練場）";
  if(G.day-X.red.last<56)return "上一季演練剛結束，"+(56-(G.day-X.red.last))+" 天後再辦";
  if(!L.cl.length)return "還沒有月費客戶可以演練";
  if(G.money<bizUnit()*.7)return "資金不足";
  return "";}
function cy2Red(){var L=v2L("cyber");if(!L)return "";var e=cy2RedBlock(L);if(e)return e;
  var X=cy2(L);return own(function(){
    bizPay("cyber",bizUnit()*.7,"紅隊演練");X.red.last=G.day;X.red.seasons++;
    var sk=roleSkill("pent"),room=roomsOf("redroom").length?1:0;
    var finds=Math.round(clamp(sk/11+room*2+L.cl.length/6-cy2AvgMat(L)*1.1+gauss()*2.4,0,14));
    var flipP=clamp(.24-sk/320-room*.09,.03,.26),flip=chance(flipP);
    if(flip){finds=Math.floor(finds/2);bizPay("cyber",bizUnit()*.5,"演練翻車賠償");
      L.cl.forEach(function(c){c.s=clamp(c.s-5,0,100);});G.rep=clamp(G.rep-1,0,100);X.red.flip++;
      HOOK.log("紅隊演練翻車：把客戶的正式系統弄掛了","bad");}
    X.red.finds=finds;X.red.total+=finds;
    L.cl.forEach(function(c){c.s=clamp(c.s+Math.min(8,2+finds*.5),0,100);c.sc=clamp(c.sc+Math.min(6,finds*.45),0,100);});
    if(finds>=8)G.rep=clamp(G.rep+.6,0,100);
    var up=L.cl.filter(function(c){return (c.mat||0)<3;})[0];
    if(up&&chance(finds/22)){up.f=Math.round(up.f*1.03/50)*50;HOOK.log("「"+up.c+"」看完演練報告，主動加購了防護","good");}
    if(X.gang)X.gang.hp=clamp(X.gang.hp-6,0,130),cy2GangCheck(L);
    cy2Log(L,"紅隊演練第 "+X.red.seasons+" 季：發現 "+finds+" 個漏洞"+(flip?"（翻車）":""));
    bizXp("cyber",1.6);return "";});}

/* ---------- 資安產品線 ---------- */
function cy2ProdBlock(L,k){var X=cy2(L),P=CY2_PROD[k],lv=X.prod[k].lv;
  if(lv>=3)return "已經是最高版本";
  if(!roomsOf(P.room).length)return "先蓋"+ROOMS[P.room].name;
  if(lv===1&&L.lv<2)return "事業 2 級才能推出第 2 版";
  if(lv===2&&L.lv<4)return "事業 4 級才能推出第 3 版";
  if(G.money<P.up[lv]*bizUnit())return "資金不足，要 "+fmtMoney(P.up[lv]*bizUnit());
  return "";}
function cy2ProdUp(k){var L=v2L("cyber");if(!L||!CY2_PROD[k])return "";var e=cy2ProdBlock(L,k);if(e)return e;
  var X=cy2(L),lv=X.prod[k].lv;bizPay("cyber",CY2_PROD[k].up[lv]*bizUnit(),CY2_PROD[k].n+(lv?"升級":"推出"));
  X.prod[k].lv++;if(!X.prod[k].ad)X.prod[k].ad=.12;
  HOOK.log(CY2_PROD[k].n+" "+X.prod[k].lv+".0 上線了","good");bizXp("cyber",2);return "";}
function cy2ProdRev(L){var fee=L.cl.length?sum(L.cl,function(c){return c.f;})/L.cl.length:0,X=cy2(L);
  return sum(CY2_PROD_KEYS,function(k){var p=X.prod[k];return p.lv?L.cl.length*p.ad*fee*CY2_PROD[k].price*(.7+.3*p.lv):0;});}

/* ---------- 客戶成熟度輔導 ---------- */
function cy2MatBlock(L,c){var X=cy2(L);
  if(!c||(c.mat||0)>=3)return "已經是零信任了";
  if(c.matUp>G.day)return "輔導進行中，還有 "+(c.matUp-G.day)+" 天";
  var nx=CY2_MAT[(c.mat||0)+1];
  if(c.sc<nx.sc)return "安全分數要先到 "+nx.sc+"（現在 "+Math.round(c.sc)+"），先幫他更新";
  if((c.mat||0)===2&&!cy2ProdLv(L,"plat")&&!cy2ProdLv(L,"edr")&&!staffOf("aud").length)return "零信任要先有監控平台／EDR 產品，或一位稽核師";
  if(G.money<c.f*.55)return "資金不足";
  return "";}
function cy2MatUp(i){var L=v2L("cyber");if(!L)return "";var c=L.cl[i],e=cy2MatBlock(L,c);if(e)return e;
  bizPay("cyber",c.f*.55,"成熟度輔導");c.matUp=G.day+14-(staffOf("csm").length+staffOf("trn").length>1?3:0);
  HOOK.log("開始輔導「"+c.c+"」升級到"+CY2_MAT[(c.mat||0)+1].n,"");return "";}

/* ---------- 法規通報 ---------- */
function cy2ReportGo(i){var L=v2L("cyber");if(!L)return "";var X=cy2(L),r=X.rep[i];if(!r)return "";
  bizPay("cyber",bizUnit()*.2,"事故通報");X.rep.splice(i,1);X.repOk++;
  G.rep=clamp(G.rep+.3,0,100);cy2Log(L,"已通報「"+r.c+"」的"+CY2_ATK[r.atk].n);return "";}

/* ---------- 年度資安演習與評比 ---------- */
ASK.cy2exam={safe:0,rush:1,
  title:"全國資安演習邀請",
  text:function(){var L=bizL("cyber");return "一年一度的全國資安演習（攻防競賽）開始報名了。名次好，政府案和人才都會自己找上門。你們現在事業 "+L.lv+" 級、"+L.cl.length+" 位客戶。";},
  ch:function(){var L=bizL("cyber"),X=cy2(L);
    function run(cost,bonus,msg){return own(function(){
      bizPay("cyber",cost,"資安演習");X.exam.y=G.year;X.exam.n++;
      var sk=Math.max(roleSkill("soc"),roleSkill("ir"),roleSkill("pent"),roleSkill("aud"));
      var score=sk+bonus+(roomsOf("redroom").length?6:0)+(roomsOf("thiroom").length?4:0)+(roomsOf("forlab").length?3:0)
        +X.intel*3+cy2AvgMat(L)*4+gauss()*9;
      var rank=score>=82?3:score>=68?10:score>=54?30:60;
      X.exam.rank=rank;if(!X.exam.best||rank<X.exam.best)X.exam.best=rank;
      G.rep=clamp(G.rep+(rank<=3?3:rank<=10?1.6:rank<=30?.6:0),0,100);
      if(rank<=10)bizInc("cyber",bizUnit()*(rank<=3?2.2:1.1),true,"演習獎金");
      if(rank<=30&&chance(rank<=3?.85:rank<=10?.55:.25)&&L.cl.length<cyCan(L)+3)cySign(L,clientName(2));
      if(rank<=10)bizCands(["pent","soc"]);
      cy2Log(L,"全國資安演習第 "+rank+" 名");bizXp("cyber",3);
      HOOK.log("全國資安演習拿下第 "+rank+" 名"+(rank<=10?"，政府單位打來問合作":""),rank<=30?"good":"");
      return msg+"，第 "+rank+" 名";});}
    return [
      {t:"派主力參加",sub:"花 "+fmtMoney(bizUnit()*1.2)+"，拚名次",fn:function(){return run(bizUnit()*1.2,6,"主力上場");}},
      {t:"派新人練兵",sub:"花 "+fmtMoney(bizUnit()*.5)+"，士氣 +，名次隨緣",fn:function(){mor(2);return run(bizUnit()*.5,-4,"新人練兵");}},
      {t:"今年不參加",sub:"省錢省時間",fn:function(){X.exam.y=G.year;return "今年先顧客戶";}}];}};

/* ---------- 每天／每週／每月／每季 ---------- */
lineWrap("cyber","day",function(L){
  if(!cy2On(L))return;var X=cy2(L);cy2Fix(L);
  if(!indShut("cyber"))X.al=cy2Alerts(L);
  /* 成熟度輔導完成：月費階梯成長 */
  L.cl.forEach(function(c){if(c.matUp&&c.matUp<=G.day){c.matUp=0;c.mat=Math.min(3,(c.mat||0)+1);
    c.f=Math.round(c.f*CY2_MAT[c.mat].fee/50)*50;c.sc=clamp(c.sc+8,0,100);c.s=clamp(c.s+6,0,100);
    HOOK.log("「"+c.c+"」升級到"+CY2_MAT[c.mat].n+"，月費漲到 "+fmtMoney(c.f),"good");bizXp("cyber",1.5);}});
  /* 法規通報逾期：罰款與名聲損失 */
  X.rep.slice().forEach(function(r){if(r.due<G.day){X.rep.splice(X.rep.indexOf(r),1);X.repLate++;
    var f=bizUnit()*(cov("aud")>.3?.8:1.25);bizPay("cyber",f,"遲報罰款");G.rep=clamp(G.rep-2,0,100);
    var c=cy2Client(L,r.c);if(c)c.s=clamp(c.s-5,0,100);
    HOOK.log("「"+r.c+"」的事故通報遲了，罰 "+fmtMoney(f),"bad");cy2Log(L,"通報逾期被罰款（"+r.c+"）");}});
});
lineWrap("cyber","week",function(L){
  if(!cy2On(L)||!L.cl.length||indShut("cyber"))return;var X=cy2(L);cy2Fix(L);
  own(function(){
    /* 夜班疲勞：排班、人手、休息室、資安長 */
    var d=CY2_SHIFT[X.shift].fat+(L.on>=cyStaff()&&cyStaff()?4:0)-(roomsOf("cyduty").length?3:0)-cov("ciso")*4;
    X.night=clamp(X.night+d,0,100);
    if(X.night>68){staffOf("soc").concat(staffOf("ir")).forEach(function(s){s.mor=clamp(s.mor-2,0,100);});
      if(chance(.4))HOOK.log("夜班的人快累垮了，排班要調整","bad");}
    else if(X.night<28&&roomsOf("cyduty").length)staffOf("soc").forEach(function(s){s.mor=clamp(s.mor+1,0,100);});
    /* 告警積壓傷滿意度 */
    var al=X.al||cy2Alerts(L);
    if(al.back>al.cap*.4)L.cl.forEach(function(c){c.s=clamp(c.s-1,0,100);});
    /* 情資提前預警 */
    if(CY2_INTEL[X.intel].warn&&(!X.warn||X.warn.until<G.day)&&chance(.16+X.intel*.07)){
      var atk=cy2Gang(L)&&chance(.5)?cy2Gang(L).fav:pick(CY2_ATK_KEYS);
      X.warn={atk:atk,until:G.day+28};L.cl.forEach(function(c){c.sc=clamp(c.sc+1,0,100);});
      HOOK.log(CY2_TXT.warn.replace("{atk}",CY2_ATK[atk].n),"good");cy2Log(L,"情資預警："+CY2_ATK[atk].n);}
    /* 暗網監控發現外洩 */
    if(CY2_INTEL[X.intel].dark&&G.day-X.dark.last>42&&chance(.055)){
      X.dark.last=G.day;X.dark.n++;var dc=pick(L.cl);
      bizAsk("cyber","cy2dark",{c:dc.c},3);}
    /* 駭客組織出現與施壓 */
    if(!X.gang&&L.lv>=2&&L.cl.length>=5&&G.day>=X.gangNext){
      var cand=CY2_GANG.map(function(g,i){return i;}).filter(function(i){return CY2_GANG[i].lv<=L.lv;});
      if(cand.length){var gi=cand[Math.min(cand.length-1,X.gangN)];
        X.gang={i:gi,hp:80,since:G.day};HOOK.log("「"+CY2_GANG[gi].n+"」盯上你們的客戶了："+CY2_GANG[gi].d,"bad");
        cy2Log(L,"駭客組織「"+CY2_GANG[gi].n+"」出現");}}
    /* 產品採用率往上限爬（滿意度與客戶成功經理幫忙） */
    var sat=L.cl.length?sum(L.cl,function(c){return c.s;})/L.cl.length:60;
    CY2_PROD_KEYS.forEach(function(k){var p=X.prod[k];if(!p.lv)return;
      var cap=CY2_PROD[k].cap*(.55+sat/160),rate=.035+covOf("sup")*.03;
      p.ad=clamp(p.ad+(cap-p.ad)*rate,0,1);});
    /* 重大攻擊事件 */
    var low=L.cl.filter(function(c){return c.sc<40;}).length;
    var p=clamp(.045+L.cl.length*.0035+low*.015+(X.gang?.025:0)-X.intel*.01-cy2AvgMat(L)*.008
      +(al.back>al.cap*.4?.02:0)+(X.riskUntil>G.day?.02:0),.02,.16);
    if(G.day-X.lastAtk>=18&&chance(p)){
      var c=wpick(L.cl,function(x){return 1.6-x.sc/70+(x.t===2?.3:0);});
      cy2StartAtk(L,c,cy2PickAtk(L),X.gang&&chance(.55));}
    /* 年度演習邀請 */
    if(G.month===9&&X.exam.y<G.year&&L.lv>=2&&L.cl.length>=4&&!G.biz.todo.some(function(a){return a.kind==="cy2exam";}))
      bizAsk("cyber","cy2exam",null,14);
  });
});
lineWrap("cyber","month",function(L){
  if(!cy2On(L))return;var X=cy2(L);
  var ic=cy2IntelCost(L);if(ic)bizPay("cyber",ic,"威脅情資訂閱");
  var sc2=Math.round(CY2_SHIFT[X.shift].cost*bizUnit());if(sc2)bizPay("cyber",sc2,"值班津貼");
  var rev=cy2ProdRev(L);X.prodRev=Math.round(rev);
  var avgFee=L.cl.length?sum(L.cl,function(c){return c.f;})/L.cl.length:0;
  CY2_PROD_KEYS.forEach(function(k){var p=X.prod[k];p.rev=p.lv?Math.round(L.cl.length*p.ad*avgFee*CY2_PROD[k].price*(.7+.3*p.lv)):0;});
  if(rev>0)bizInc("cyber",rev,true,"資安產品收入");
  var sup=sum(CY2_PROD_KEYS,function(k){return X.prod[k].lv;})*bizUnit()*.055;
  if(sup)bizPay("cyber",sup,"資安產品支援成本");
});
lineWrap("cyber","quarter",function(L){
  if(!cy2On(L))return;var X=cy2(L);
  if(staffOf("pent").length&&G.day-X.red.last>=56)
    HOOK.log("紅隊演練賽季到了，到「防禦技術 → 紅隊與演習」對客戶演練，找漏洞換續約","");
});
lineWrap("cyber","duty",function(L,a,b,c,r){
  if(!cy2On(L)||indShut("cyber"))return r;r=r||{};var X=cy2(L);
  var t=sum(CY2_PROD_KEYS,function(k){return X.prod[k].lv;})*2+(X.intel>=2?3:0);
  if(t)r.tech=(r.tech||0)+t;return r;
});
lineWrap("cyber","why",function(L,a,b,c,r){
  if(!cy2On(L))return r;var X=cy2(L),w=[];
  if(X.rep.length)w.push("有 "+X.rep.length+" 件事故還沒通報主管機關，逾期會罰款（資安服務 → 攻擊與對手）。");
  if(X.al&&X.al.back>X.al.cap*.4)w.push("告警積壓 "+X.al.back+" 件，值班人手或監控平台跟不上。");
  if(X.night>68)w.push("夜班疲勞 "+Math.round(X.night)+" 分，換排班、蓋值班休息室或找資安長。");
  if(X.gang)w.push("「"+CY2_GANG[X.gang.i].n+"」正在打你們的客戶，擋下攻擊可以逼退他們。");
  return w.length?w.join(" ")+(r?" "+r:""):r;
});
