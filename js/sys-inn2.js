"use strict";
/* ================= 旅宿新玩法：一間一間的客房 =================
   L.rooms 能賣的客房數、L.dk 還沒打掃的房間代號、L.oc 昨晚有人住的房間代號、L.wr 老舊程度 0～100、
   L.cap 打掃到一半的零頭、L.tn 昨晚的結果（給畫面看）。其他沿用舊欄位：L.rv 評價、L.price 房價、L.ota 訂房網站、L.ob 超賣、L.cx 不能退的便宜價、L.brk 早餐。
   每天晚上賣房，隔天房務打掃，乾淨的房間才能再賣。 */
var INN_PT=3.4;                                                // 打掃一間要幾點房務
/* 可以營業的客房：家具齊全、走得到，數量不能超過證照 */
function innCapL(){return indLic("fire")?999:indLic("hotel")?14:5;}
function innAll(){return roomsOf("guest").filter(function(k){return !roomMiss(k,"guest").length;});}
function innKeys(){return innAll().slice(0,innCapL());}
/* 床和大小決定客房等級 */
function innGrade(k){
  return dayMemo("ig:"+k+SP.ver,function(){
    var c=SP.count(k),n=SP.reg[k]?SP.reg[k].n:0,d=c.dbed||0,s=(c.sbed||0)+(c.bed||0),g=n>=16&&d&&c.sofa?"suite":n>=12&&d*2+s>=3?"family":d*2+s>=2?"double":"single";return cfgItem("inn","goods",g);});
}
function innNight(L,k,i){var G0=innGrade(k),p=roomPow(k);return G0.r*(.86+.14*p)*innLift(L)*ihRate(L,G0.id)*INP[L.price[i]][1];}
/* 全館一起的加成：公司名氣、事業等級、早餐、溫泉 */
function innLift(L){return opsMul(.85)*(1.04+(L.lv-1)*.17)*(1+(innBrk(L)?INB[L.brk][1]*(.7+.5*cov("bfcook")):0))*(ihSpa(L)?1+.12*Math.min(1.5,roomLvSum("spa")):1)*(L.spec==="style"?1.12:1)*(1-L.wr*.0012)*ihRent(L);}
function innBrk(L){return L.brk>0&&roomsOf("bfroom").length>0&&!!L.lic.food;}
function innSlot(wkend){return innPeak()?2:wkend?1:0;}
/* 直接訂房的比例 */
function innDirect(L){return clamp(1-innShare(L)+.12*cov("innbr")+(covOf("rsv")-.5)*.1+ihDir(L),.1,.92);}
function innOcc2(L,wkend){
  var v=innOcc(L,wkend)*1.16*(L.ota?1:1-(1-innDirect(L))*.6)*(L.cx?.95:1.04)*(staffOf("resv").length?.94+.14*covOf("rsv"):.88)*(ihSpa(L)&&(G.month>=11||G.month<=2)?1.1:1)*ihDemand(L,wkend);
  return clamp(v*(1-Math.max(0,L.rooms-12)*.003),.03,1);
}
/* 一天清得完幾間 */
function innClean(){return dailyOut("hkp")/INN_PT*(1+.1*Math.min(2,roomLvSum("laundry")))*(1+.12*cov("innmgr"))*(1+.12*cov("fixer")*.3)*(v2L("inn")?ihCleanM(v2L("inn")):1);}
function innComfort(L){var l=innKeys();return l.length?sum(l,roomPow)/l.length:0;}
function innGoal(L){
  var hi=INP[L.price[innSlot(false)]][1],d=L.rooms?L.dk.length/L.rooms:0;
  return clamp(50+(innComfort(L)-1)*13+(covOf("rec")-.6)*26+(roleSkill("recep")-45)*.25-d*34-(hi-1)*13-L.wr*.2+(innBrk(L)?INB[L.brk][3]*(.6+.6*cov("bfcook")):0)+4*cov("nite")+4*cov("fixer")+(ihSpa(L)?5:0)+(roomsOf("gift").length?1.5:0)-(L.cx?3:0)+(L.spec==="style"?3:0)+ihGoal(L),5,99);
}
/* 每月水電 */
function innPower(L){return (L.rooms*38*opsMul(.6)+160)*(1-.25*cov("fixer"))*(L.spec==="group"?.85:1)*(roomsOf("spa").length?1.25:1)*ihPowerM(L);}
IN2.inn={
  stat:["n","s","r","d","b","c","x","e","nt","v"],
  init:function(L){L.rooms=0;L.dk=[];L.oc=[];L.wr=0;L.cap=0;L.tn=null;L.rv=56;L.brk=1;L.price=[1,1,2];L.hist=[];ihInit(L);},
  fix:function(L){["dk","oc","hist"].forEach(function(f){if(!Array.isArray(L[f]))L[f]=[];});L.dk=L.dk.filter(function(k){return typeof k==="string";});L.oc=L.oc.filter(function(k){return typeof k==="string";});L.wr=numOr(L.wr,0,0,100);L.cap=numOr(L.cap,0,0,9);L.rv=numOr(L.rv,56,0,99);L.occ=numOr(L.occ,.5,0,1);L.rooms=numOr(L.rooms,0,0);if(!isObj(L.tn))L.tn=null;ihFix(L);},
  goal:function(L){return L.low>0;},love:function(L){return L.rv;},
  duty:function(L){return {hkp:Math.max(3,(L.dk.length+L.oc.length+ihOrdKeys().length*.4)*INN_PT),rec:(4+L.rooms*1.7)*(ihDone(L,"selfin")?.8:1)+L.sv.length*.6+ihOrdKeys().length*.5,rsv:staffOf("resv").length?4+L.rooms*.9+ihOrds().length*1.2:0};},
  open:function(L){L.rooms=innKeys().length;ihOrdOpen();},
  idle:function(L){ihOrdShut(L);L.oc=[];L.tn=null;L.rooms=innKeys().length;},
  day:function(L){
    ihDay(L);ihOrdMorning(L);var l=innKeys(),m=L.m,wk=G.dow===4||G.dow===5,o=opsMul(.6);L.rooms=l.length;
    L.dk=L.dk.concat(L.oc).filter(function(k,i,a){return l.indexOf(k)>=0&&a.indexOf(k)===i;});L.cap=Math.min(3,L.cap+0)+innClean();var n=Math.min(L.dk.length,Math.floor(L.cap));L.dk.splice(0,n);L.cap=Math.min(1,L.cap-n);
    var gone=ihOrdEvening(L,l),free=l.filter(function(k){return L.dk.indexOf(k)<0&&gone.indexOf(k)<0;}),ord=gone.length,i=innSlot(wk),want=own(function(){return l.length*innOcc2(L,wk)*rand(.8,1.2);}),book=Math.min(want,free.length*(L.ob?1.12:1)),cn=own(function(){return book*clamp(innCancel(L)*ihCancelM(L)*(1.05-.35*covOf("rsv"))*rand(.6,1.4),0,.8);});
    book=own(function(){return Math.floor(book)+(chance(book%1)?1:0);});cn=own(function(){return Math.min(book,Math.floor(cn)+(chance(cn%1)?1:0));});var come=book-cn,sold=Math.min(free.length,come);
    var pick_=own(function(){return free.map(function(k){return [k,ihFit(L,innGrade(k).id,wk)*rand(.6,1.4)];});}).sort(function(a,b){return b[1]-a[1];}).slice(0,sold).map(function(x){return x[0];});
    var ordV=sum(ihOrds(),function(p){return p.st.on?p.st.t*p.st.k.length:0;}),oneN=ord?ordV/ord:0;
    l.forEach(function(k){var g=innGrade(k).id,t=L.tm[g]||(L.tm[g]=[0,0,0]);t[0]++;if(pick_.indexOf(k)>=0){t[1]++;t[2]+=ihNow(L,k,i);}else if(gone.indexOf(k)>=0){t[1]++;t[2]+=oneN;}});
    var all=sold+ord,rent=sum(pick_,function(k){return innNight(L,k,i);}),dir=innDirect(L),ota=L.ota?rent*(1-dir)*ihFee(L):0,ppl=sum(pick_.concat(gone),function(k){return innGrade(k).n;}),lin=(sold+ord*.6)*7*o*(roomsOf("laundry").length?.65:1)*(L.spec==="group"?.75:1)*ihLinen(L),brk=innBrk(L)?ppl*INB[L.brk][2]*.8*o*innFood()*ihCostM(L,"food"):0,gift=roomsOf("gift").length?all*11*o*Math.min(2,roomLvSum("gift"))*(ihDone(L,"collab")?1.4:1):0,sv=ihSvDay(L,all,wk),x;
    if(come>free.length&&l.length){var c=ihNow(L,l[0],i)*2*(come-free.length);bizPay("inn",c,"賠償客人");L.rv=clamp(L.rv+ihHurt(L,-2),5,99);HOOK.log("訂房賣太多，有 "+(come-free.length)+" 組客人沒房間住，幫他們找了隔壁的旅館","bad");}
    L.oc=pick_;x=rent||lin?ihBook([["房租",rent],["伴手禮",gift],["服務方案",sv[0]],["服務方案的成本",-sv[1]],["訂房網站抽成",-ota],["早餐食材",-brk],["備品與清洗",-lin]]):1;
    L.tn={all:l.length,free:free.length+ord,sold:all,ord:ord,dirty:L.dk.length,rev:Math.round(rent*x),cn:cn,why:!l.length?"room":L.dk.length&&come>=free.length?"dirty":come>=free.length?"full":INS[G.month-1]<.85?"low":G.wx==="storm"?"storm":"guest"};
    m.n+=l.length;m.s+=all;m.r+=rent*x+ordV;m.d+=sold*(L.ota?dir:1)+ord;m.b+=book;m.c+=cn;m.x+=(ota+brk+lin)*x+indWageDay();m.v+=sv[0]*x;m.nt+=ppl;
    L.wr=clamp(L.wr+.16*(l.length?all/l.length:0)*(1-.6*cov("fixer")),0,100);m.e+=innPower(L)/MONTH_DAYS;m.x+=innPower(L)/MONTH_DAYS;L.rv=clamp(L.rv+(innGoal(L)-L.rv)*.035,5,99);L.occ=L.occ*.86+(l.length?all/l.length:0)*.14;
    L.q=clamp(38+innComfort(L)*16-L.wr*.25,20,99);G.stats.nights=(G.stats.nights||0)+all;
  },
  week:function(L){
    if(leadOf("inn"))innAuto(L);if(chance(.3))L.say=pick(INREV[L.rv>=58?"good":"bad"]);L.fw=L.occ>=.9&&L.rooms>=5?L.fw+1:0;if(L.fw>=2)G.stats.fullHouse=1;
    if(roomsOf("banq").length){var w=900*opsMul()*rand(.7,1.3)*Math.min(2,roomLvSum("banq"))*L.rv/60;bizInc("inn",w,false,"喜酒與宴會");}if(L.br.length)brWeek(L);ihWeek(L);
  },
  month:function(L){
    bizPay("inn",innPower(L),"水電與維護");ihMonth(L);
    if(INS[G.month-1]<.85&&G.money>0&&L.m.day>=20)L.low=1;
  },
  why:function(L){
    var t=L.tn,b=innAll().length-L.rooms;if(b>0)return "有 "+b+" 間蓋好的客房還不能賣，要先拿到"+(indLic("hotel")?"消防安檢":"旅館業登記")+"。";if(!t)return "";
    return t.why==="dirty"?"昨晚有 "+t.dirty+" 間還沒打掃，少賣了房間。多找一位房務人員。":t.why==="full"?"昨晚全部住滿了。可以漲一點價，或再蓋客房。":t.why==="low"?"現在是淡季，客人比較少。降價、接案子，先撐過去。":L.wr>45?"房間舊了，評價會慢慢掉。該整修了。":L.rv<50?"評價太低，客人不想來。先看櫃台和房務的人手夠不夠。":"";
  },
  fx:function(L,q){if(q.rv)L.rv=clamp(L.rv+ihHurt(L,q.rv),0,99);},
  insp:function(L){return .45+(covOf("hkp")-.5)*.4+.25*cov("fixer")-L.wr*.004+(indLic("fire")?.15:0)+(ihDone(L,"acc")?.1:0);},
  fail:function(L){L.rv=clamp(L.rv+ihHurt(L,-6),5,99);}
};
/* 整修：把老舊程度歸零 */
function innFixCost(L){return Math.round((L.rooms*220*opsMul(.6)*(.3+L.wr/60)+200)/100)*100;}
function innFix(){var L=v2L("inn");if(!L)return "";if(L.wr<8)return "房間還很新，不用整修";var c=innFixCost(L);if(G.money<c)return "資金不足";bizPay("inn",c,"整修客房");L.wr=0;L.rv=clamp(L.rv+2,5,99);return "";}
/* 宴會廳：案子報酬 +20% */
var _i2Dress=dressOffer;dressOffer=function(o){_i2Dress(o);if(o.biz==="inn"&&v2L("inn")&&roomsOf("banq").length)o.pay=Math.round(o.pay*1.2/100)*100;};
/* 舊的加房間、裝修，在新玩法裡改成自己蓋 */
var _i2Add=innAdd;innAdd=function(n){return v2L("inn")?"到「建造」多蓋一間客房":_i2Add(n);};
var _i2Up=innUp;innUp=function(){return v2L("inn")?innFix():_i2Up();};
