"use strict";
/* ================= 介面：旅宿的競爭和班表 =================
   規則在 sys-inn6.js，內容在 data-inn3.js。只有旅宿開局、沒開軟體事業線的公司會看到。
   「競爭」最前面多一頁「搶客人」，原本的戰況、對手、排名、防守、紀錄照舊。「員工」多一頁「班表」。 */
Object.assign(PX.ART,{ihshift:"n 1 2 14 13,w 2 5 12 9,b 1 2 14 3,k 4 1 1 3,k 11 1 1 3,y 3 6 3 2,o 7 6 3 2,B 11 6 2 2,o 3 9 3 2,B 7 9 3 2,y 11 9 2 2,B 3 12 3 1,y 7 12 3 1,o 11 12 2 1"});
PX.HEAD.unshift([/^搶客人|^附近在降價|^搶客手段/,"swords"],[/^訂房網站排名/,"ihmap"],[/^口碑對決/,"star"],[/^包棟搶單/,"calendar"],[/^這週的班表|^班表|^這週忙不忙|^大家的心情/,"ihshift"]);
IHPAGE.push(["搶客人 價格戰 降價 訂房網站排名 OTA 廣告 口碑對決 包棟搶單","war:grab"],["班表 排班 輪班 早班 晚班 大夜班 加班 請假","staff:shift"]);

/* ================= 競爭：搶客人 ================= */
var _c6War=PANELS.war;PANELS.war=function(){
  var L=ihL();if(!L||!L.cp)return _c6War();var v=views("war",[["grab","搶客人"],["now","戰況"],["foe","對手"],["rank","排名"],["def","防守"],["log","紀錄"]]);
  if(UI.view.war==="grab")return v+(L.open?ihcPage(L):ihWait(L));var h=_c6War();return v+h.slice(h.indexOf("</div>")+6);
};
function ihcSign(v){return (v>=0?"+":"−")+pct(Math.abs(v));}
function ihcPage(L){
  var C=L.cp,w=ihcWar(L),B=ihBase(L)*ihX(),bid=G.biz.todo.filter(function(a){return a.kind==="ihbid";})[0],h="";
  if(bid)h+=card("包棟搶單等你決定",sub(askText(bid).title+"。沒有回覆的話，會用行情價去談。")+'<div class="btnrow">'+btn("看看他們要什麼","ihcAsk","","sm")+'</div>',"hot");
  h+=card("搶客人",'<div class="statline">'+stat2("評價排名","第 "+ihRank(L)+"/"+(L.nb.length+1))+stat2("在降價的",w.length+" 家")+stat2("客人",ihcSign(ihcDem(L)-1))+'</div><p class="advice">'+(w.length?w.map(function(b){return esc(b.n);}).join("、")+"正在降價。":"現在沒有人降價。")+'</p><div class="btnrow">'+btn("看附近的旅宿","sv","market:rival","ghost sm")+'</div>');
  h+=card("附近在降價，怎麼辦",w.map(function(b){return item(esc(b.n),"一晚 "+fmtMoney(ihNbP(b)*B)+"・大概還要 "+b.war+" 週","");}).join("")+bzPick("ihcRe","",IHRE.map(function(x,i){return [i,x.n,x.d+(x.cost?"，每間每天 "+fmtMoney(x.cost*opsMul(.6)):"")];}),C.re)+sub("先選好，以後有人降價就自動照做。他們恢復原價，這裡也會停。"));
  h+=card("訂房網站排名",L.ota?'<div class="statline">'+stat2("全區 "+IHOTA.all+" 家裡","第 "+ihcOtaRank(L)+" 名")+stat2("帶來的客人",ihcSign(ihcOtaX(L)))+stat2("網站抽",pct(ihFee(L)))+'</div>'+bzHead("排名廣告")+bzPick("ihcAd","",IHAD.map(function(a,i){return [i,a[0],i?"每週 "+fmtMoney(ihcAdCost(L,i)):"靠評價和住房率排"];}),C.ad)+sub("評價越高、住得越滿，排名越前面。買廣告會往前一點，每週五付錢。"):sub("訂房網站沒有開，所以沒有排名。想上網站，到「訂單 → 營運」打開。"));
  return h+ihcDuCard(L)+card("搶客手段",IHMV_KEYS.map(function(m){
    var M=IHMV[m],on=ihcMv(L,m),e=ihcMvBlock(L,m);return item((on?"✓ ":"")+M.n,M.d+"<br>客人 +"+pct(M.dem)+(M.rent?"、房租 −"+pct(-M.rent):"")+(M.rel?"、同業關係 +"+M.rel:"")+"，有效 "+M.day+" 天"+(on||!e||e==="資金不足"?"":'<br><span class="warn-t">'+e+"</span>"),on?"<small>還有 "+(C.mv[m]-G.day)+" 天</small>":btn(fmtMoney(ihcMvCost(m)),"ihcMv",m,"sm",!!e,e),"",on?"done":"");}).join(""))+
    card("包棟搶單",'<div class="statline">'+stat2("搶到",C.bw+" 張")+stat2("被搶走",C.bl+" 張")+'</div>'+sub("有三間客房以後，偶爾會有一群人想包下好幾間房，附近的旅宿也會去搶。評價高、價錢好、有訂房專員，比較容易搶到。"+(ihLive(L,"whole")?"":"推出「包棟」服務方案，機會再高一點。")));
}
function ihcDuCard(L){
  var d=L.cp.du,b=ihcFoe(L),N=IHDU.n;
  if(d&&b){
    var a=ihcMine(L),o=ihcFoeDims(b),e=ihcPushBlock(L);return card("口碑對決："+esc(b.n),'<div class="ihc-vs"><span></span><b>你們 '+d.me+'</b><b>對手 '+d.op+'</b></div>'+N.map(function(n,i){var r=d.h[i],x=r?r[0]:Math.round(a[i]),y=r?r[1]:Math.round(o[i]);return '<div class="ihc-vs'+(i===d.i?" on":"")+'"><span>'+n+(i===d.i?"（這週）":"")+'</span><b class="'+(x>=y?"good-t":"bad-t")+'">'+x+(r&&x>=y?" ✓":"")+'</b><b>'+y+(r&&x<y?" ✓":"")+'</b></div>';}).join("")+
      sub("每週五比一項，先贏三項不會提早結束，五項都會比完。還沒比的是現在的分數，當天會有一點運氣。")+'<div class="btnrow">'+btn(N[d.i]+"多花點心思 "+fmtMoney(ihU(IHDU.push)),"ihcPush","","sm",!!e,e||"這一項多 "+IHDU.up+" 分左右")+'</div>');
  }
  var l=L.nb.map(function(x,i){return [x,i,ihcLead(L,x)];}).sort(function(x,y){return Math.abs(x[2]-3)-Math.abs(y[2]-3)||y[0].rv-x[0].rv;}).slice(0,4),w=IHDU.cd-(G.day-L.cp.duD);
  return card("口碑對決",'<div class="statline">'+stat2("贏過",L.cp.dw+" 次")+stat2("輸過",L.cp.dl+" 次")+stat2("名聲加成",L.cp.fame>G.day?"還有 "+(L.cp.fame-G.day)+" 天":"沒有")+'</div>'+sub("選一家附近的旅宿，五週比五項：清潔、服務、設施、地點、划算。贏了評價 +2.5，接下來八週客人 +4%。輸了評價 −1.5。")+
    (w>0?sub("還要 "+w+" 天才能再比。"):l.map(function(x){var e=ihcDuBlock(L,x[0]);return item(esc(x[0].n),"評價 "+Math.round(x[0].rv)+"・現在大概 "+x[2]+" 比 "+(5-x[2])+(e&&e!=="資金不足"?'<br><span class="warn-t">'+e+"</span>":""),btn("來比 "+fmtMoney(ihcDuCost()),"ihcDu",x[1],"sm",!!e,e));}).join("")));
}
ACT.ihcAsk=function(){var a=G.biz.todo.filter(function(x){return x.kind==="ihbid";})[0];if(a)askShow(a);};
act("ihcRe",ihcReSet,"記下來了，有人降價就這樣做");act("ihcAd",ihcAdSet,"改好了");act("ihcMv",ihcMvGo,"開始了","good");act("ihcDu",ihcDuGo,"大家開始比較了","good");act("ihcPush",ihcPush,"這週多花點心思","good");

/* ================= 員工：班表 ================= */
var _c6Sv=ACT.sv;ACT.sv=function(v){if(v.indexOf("staff:")===0&&v2co()==="inn")UI.staffView=v.slice(6);return _c6Sv(v);};
var _c6Staff=PANELS.staff;PANELS.staff=function(){
  var L=ihL(),on=UI.staffView==="shift";if(!L||!L.sh){if(on)UI.staffView="list";return _c6Staff();}
  if(on)UI.staffView="policy";var h;try{h=_c6Staff();}finally{if(on)UI.staffView="shift";}
  var i=h.indexOf("</div>"),s=h.slice(0,i);if(on)s=s.replace('class="on"','class=""');return s+'<button class="'+(on?"on":"")+'" data-act="staffView" data-v="shift">班表</button></div>'+(on?L.open?ihsPage(L):ihWait(L):h.slice(i+6));
};
var IHSDAY="一二三四五六日";
function ihsPage(L){
  var S=L.sh,l=ihsWho().sort(function(a,b){return IHSR_KEYS.indexOf(a.role)-IHSR_KEYS.indexOf(b.role)||b.skill-a.skill;}),mg=staffOf("innmgr").length;
  if(!S.on)return card("班表",sub("現在大家自己喬班，不用管也可以。開始排班以後，可以決定誰上早班、晚班、大夜班，哪幾天休假。")+'<ul class="feed"><li>班表排得好，櫃台隨時有人，評價會高一點。排得不好，評價會低一點。</li><li>房務排在週末，房間比較快打掃好。</li><li>連休兩天、上喜歡的班，大家心情比較好。</li></ul>'+'<div class="btnrow">'+btn("開始排班","ihsOn","","sm",!l.length,l.length?"":"還沒有要排班的人")+'</div>'+(l.length?sub("會先幫你排好一份，之後每週照著走，不用每天點。"):sub("先請櫃台或房務人員。")));
  var rows=S.r,dk=ihsWeekDesk(L,rows),bd=ihsWeekBed(L,rows),ot=ihsOt(L),hd='<div class="ihs-r ihs-h"><span></span>'+IHSDAY.split("").map(function(d,i){return '<small class="'+(i===G.dow?"on":"")+'">'+d+"</small>";}).join("")+"</div>";
  var h=card("這週的班表",'<div class="statline">'+stat2("櫃台顧得到",pct(dk))+stat2("對評價",(ihsPlus(L,dk)>=0?"+":"−")+Math.abs(ihsPlus(L,dk)).toFixed(1))+stat2("加班費",ot?fmtMoney(ot)+"/週":"沒有")+'</div>'+hd+l.map(function(s){
      var r=ihsRow(L,s)||"OOOOOOO";return '<div class="ihs-r"><span><b>'+esc(s.name)+"</b><small>"+ROLES[s.role].short+"</small></span>"+r.split("").map(function(c,w){var x=S.x.some(function(q){return q[0]===s.id&&q[1]>=G.day&&q[1]<G.day+7&&ihDow(q[1])===w;});return '<button type="button" class="ihs-'+(x?"O":c)+'" data-act="ihsCell" data-v="'+s.id+":"+w+'" aria-label="'+esc(s.name)+" 星期"+IHSDAY.charAt(w)+" "+(x?"請假":IHSH[c].n)+'">'+(x?"假":IHSH[c].s)+"</button>";}).join("")+"</div>";}).join("")+
    '<p class="ihs-k">'+["M","E","N","O"].map(function(c){return '<i class="ihs-'+c+'"></i>'+IHSH[c].n;}).join("　")+"</p>"+sub("點一格就換一種班。一週上五天，多一天要付加班費。設定好以後每週都一樣。新來的人會自動補進來。")+
    '<div class="btnrow">'+btn("幫我排","ihsAuto","","sm")+btn("不排班了","ihsOn","","ghost sm")+'</div>'+(mg?'<div class="btnrow">'+btn(S.au?"✓ 館長每週自動重排":"請館長每週自動重排","ihsAu","","ghost sm")+'</div>':sub("請一位館長，就能每週自動重排。")));
  h+=card("這週忙不忙",["M","E","N"].map(function(c){return '<div class="ihs-r ihs-c"><span><b>'+IHSH[c].n+"</b><small>"+IHSH[c].t+"</small></span>"+IHSD.desk.map(function(_,w){var g=sum(ihsDeskL(),function(s){return ihsAt(L,s,w)===c?ihsAb(s):0;})/ihsNeed(L,w,c),k=g>=1?"g":g>=.5?"y":"b";return '<i class="ihs-'+k+'">'+(g>=1?"夠":g>=.5?"少":g>0?"缺":"空")+"</i>";}).join("")+"</div>";}).join("")+
    '<div class="ihs-r ihs-c"><span><b>房務</b><small>打掃房間</small></span>'+IHSD.bed.map(function(x,w){var m=ihsWho("maid"),t=sum(m,ihsAb),g=t?sum(m,function(s){return ihsAt(L,s,w)==="M"?ihsAb(s)*1.4:0;})/t/(x/(sum(IHSD.bed,function(y){return y;})/7)):0,k=g>=1?"g":g>=.6?"y":"b";return '<i class="ihs-'+k+'">'+(g>=1?"夠":g>=.6?"少":g>0?"缺":"空")+"</i>";}).join("")+"</div>"+hd+
    sub("週五、週六入住的人最多，週六、週日要打掃的房間最多。房務這一列是跟平常一天比。照現在的班表，打掃速度 "+ihcSign(ihsCleanX(bd)-1)+"。"));
  return h+card("大家的心情",l.map(function(s){var f=ihsFeel(s,ihsRow(L,s));return item(esc(s.name)+"・"+ROLES[s.role].name,(f[2].join("、")||"沒有特別的感覺")+"<br>士氣 "+Math.round(s.mor)+"・疲勞 "+Math.round(s.fat),'<small class="'+(f[0]>=0?"good-t":"bad-t")+'">每週 '+(f[0]>=0?"+":"−")+Math.abs(f[0]).toFixed(1)+"</small>");}).join(""));
}
act("ihsOn",ihsToggle,function(){return ihcOn().sh.on?"班表排好了":"大家自己喬班";});act("ihsAuto",function(){var L=ihsL();if(L)ihsAuto(L);return "";},"重新排好了","good");act("ihsAu",function(){var L=ihsL();if(L)L.sh.au=L.sh.au?0:1;return "";},"改好了");
ACT.ihsCell=function(v){var a=v.split(":"),e=ihsCell(a[0],+a[1]);memoClear();if(e){toast(e);sfx("error");}else sfx("click");UI.render();};

/* 地圖上的人照班表上下班 */
function ihsMap(s){var L=ihsL();return L&&IHSR[s.role]&&ihsRow(L,s)?ihsAt(L,s,G.dow,G.day):"";}
var _c6Off=offToday;offToday=function(s){var c=ihsMap(s);return c?c==="O"||c==="E"&&G.clock<870||c==="N"&&G.clock<1170:_c6Off(s);};
var _c6End=endOf;endOf=function(s,e){var c=ihsMap(s);return c==="M"?900:_c6End(s,e);};

/* ================= 提醒 ================= */
var _c6Badge=UI.badges;UI.badges=function(){
  _c6Badge();var L=ihL();if(!L||!G.biz.todo.some(function(a){return a.kind==="ihbid";}))return;var b=document.querySelector('#toolbar button[data-tab="war"]');if(!b||b.querySelector(".badge-n"))return;
  var s=document.createElement("span");s.className="badge-n";s.textContent="!";b.appendChild(s);
};
