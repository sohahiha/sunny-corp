"use strict";
/* ================= 隨機事件 =================
   每個事件：cond 判斷能不能發生、make 產生標題內文與選項（fn 回傳提示訊息）。 */
function topStaff(f){var l=G.staff.filter(f||function(){return true;}).sort(function(a,b){return b.skill-a.skill;});return l[0]||null;}
function scaleCash(v){return Math.round(v*(1+G.stage*1.6+G.stage*G.stage*.5)/100)*100;}
var EVENTS=[
  {id:"raise",w:1.2,cond:function(){return G.staff.some(function(s){return s.skill>=40&&s.wage<fairWage(s.skill)*1.02;});},
   make:function(){var s=topStaff(function(x){return x.wage<fairWage(x.skill)*1.02;}),amt=Math.round(s.wage*.15/50)*50;
    return {title:s.name+" 想加薪",text:s.name+"（"+ROLES[s.role].name+"，能力 "+s.skill+"）覺得自己的表現值得更好的待遇，希望月薪調高 "+fmtMoney(amt)+"。",
     choices:[{t:"答應加薪",sub:"月薪 +"+fmtMoney(amt)+"，士氣大增",fn:function(){s.wage+=amt;s.raise=G.day;s.mor=clamp(s.mor+18,0,100);return s.name+" 開心地回去工作了";}},
      {t:"給一筆獎金",sub:"一次 "+fmtMoney(s.wage)+"，士氣 +",fn:function(){addMoney(-s.wage,"event");s.mor=clamp(s.mor+8,0,100);return "發了獎金";}},
      {t:"婉拒",sub:"士氣下降，可能會想走",fn:function(){s.mor=clamp(s.mor-22,0,100);return s.name+" 有點失望";}}]};}},
  {id:"poach",w:.9,cond:function(){return G.staff.some(function(s){return s.skill>=50;});},
   make:function(){var s=topStaff(function(x){return x.skill>=50;}),r=pick(G.rivals),amt=Math.round(s.wage*.25/50)*50;
    var easy=has(s,"hopper"),loyal=has(s,"loyal");
    return {title:r.name+" 想挖角",text:r.name+" 開出更高的薪水，想挖走你的"+ROLES[s.role].name+" "+s.name+"（能力 "+s.skill+"）。"+(loyal?"不過他對公司很死忠。":easy?"他本來就常換工作……":""),
     choices:[{t:"加薪留人",sub:"月薪 +"+fmtMoney(amt),fn:function(){s.wage+=amt;s.mor=clamp(s.mor+10,0,100);return s.name+" 決定留下來";}},
      {t:"相信他會留下",sub:loyal?"死忠員工不會走":"可能會失去他",fn:function(){if(!loyal&&chance(easy?.8:s.mor<60?.6:.3)){leaveCompany(s,"跳槽到 "+r.name);return s.name+" 跳槽到 "+r.name+" 了";}s.mor=clamp(s.mor+5,0,100);return s.name+" 拒絕了對方";}}]};}},
  {id:"excoPoach",w:2,cond:function(){return !!excoRival()&&G.day>20&&G.staff.some(function(s){return s.skill>=38&&!has(s,"loyal");});},
   make:function(){var s=topStaff(function(x){return x.skill>=38&&!has(x,"loyal");}),r=excoRival(),amt=Math.round(s.wage*.15/50)*50||50;
    return {title:"老東家來挖角",text:r.name+" 還記得你帶走客戶的事，私下找上 "+s.name+"（"+ROLES[s.role].name+"，能力 "+s.skill+"），開出更高的薪水。",
     choices:[{t:"加薪留人",sub:"月薪 +"+fmtMoney(amt)+"，士氣 +",fn:function(){s.wage+=amt;s.mor=clamp(s.mor+8,0,100);return s.name+" 決定留下來";}},
      {t:"聊聊一起創業的初衷",sub:"士氣 60 以上比較留得住",fn:function(){if(chance(s.mor<60?.55:.2)){leaveCompany(s,"回到 "+r.name);return s.name+" 回老東家去了";}s.mor=clamp(s.mor+4,0,100);return s.name+" 說想看看你們能走多遠";}}]};}},
  {id:"excoCut",w:2,cond:function(){return !!excoRival()&&G.day>20&&G.projects.some(function(p){return p.kind==="contract"&&p.left>2;});},
   make:function(){var p=G.projects.filter(function(x){return x.kind==="contract"&&x.left>2;}).sort(function(a,b){return b.pay-a.pay;})[0],r=excoRival(),np=Math.round(p.pay*.85/10)*10;
    return {title:"老東家削價搶案",text:r.name+" 找上「"+p.client+"」，說同樣的"+p.name+"可以做得更便宜。",
     choices:[{t:"跟著降價",sub:"這個案子的報酬 "+fmtMoney(p.pay)+" → "+fmtMoney(np),fn:function(){p.pay=np;return "客戶留下來了";}},
      {t:"維持原價，用品質說話",sub:"三成機率被搶走，沒搶走的話名聲 +1",fn:function(){if(chance(.3)){G.projects=G.projects.filter(function(x){return x!==p;});if(p.got)addMoney(-p.got,"contract");return "「"+p.client+"」改找 "+r.name+" 了"+(p.got?"，已收的 "+fmtMoney(p.got)+" 也退還了":"");}G.rep=clamp(G.rep+1,0,100);return "「"+p.client+"」還是選擇你們";}}]};}},
  {id:"angel",w:1,cond:function(){return G.stage<=1&&G.equity>.8&&G.day>90&&!G.flags.angel;},
   make:function(){var v=Math.max(300000,valuation()),amt=Math.round(v*.17/1000)*1000,share=.15;
    return {title:"天使投資人來敲門",text:"一位知名天使投資人很看好「"+G.name+"」，願意投資 "+fmtMoney(amt)+"，換取 15% 股份。",
     choices:[{t:"接受投資",sub:"資金 +"+fmtMoney(amt)+"，股份剩 "+Math.round(G.equity*(1-share)*100)+"%",fn:function(){G.flags.angel=1;addMoney(amt,"invest");G.equity*=1-share;addInvestor(share,pick(["growth","tech","patient"]));chron("獲得天使投資 "+fmtMoney(amt),"deal");G.rep=clamp(G.rep+2,0,100);return "獲得天使投資 "+fmtMoney(amt);}},
      {t:"婉拒",sub:"保留全部股份",fn:function(){G.flags.angel=1;return "你決定靠自己";}}]};}},
  {id:"seriesA",w:.8,cond:function(){return G.stage>=2&&!G.flags.seriesA&&G.equity>.55;},
   make:function(){var v=valuation(),amt=Math.round(v*.3/10000)*10000;
    return {title:"A 輪募資邀約",text:"創投基金想領投你的 A 輪，投資 "+fmtMoney(amt)+"，換取 20% 股份。",
     choices:[{t:"接受",sub:"資金 +"+fmtMoney(amt),fn:function(){G.flags.seriesA=1;addMoney(amt,"invest");G.equity*=.8;addInvestor(.2,pick(["growth","profit","brand","short"]));chron("完成 A 輪募資 "+fmtMoney(amt),"deal");G.brand=clamp(G.brand+3,0,100);return "完成 A 輪募資";}},
      {t:"婉拒",sub:"保留股份",fn:function(){G.flags.seriesA=1;return "你婉拒了創投";}}]};}},
  {id:"press",w:1,cond:function(){return G.products.length>0||G.stats.contracts>2;},
   make:function(){return {title:"媒體想採訪你",text:"《數位生活週刊》想做一篇新創公司專題，問你願不願意接受專訪。",
     choices:[{t:"接受專訪",sub:"品牌知名度 +、半天沒辦公",fn:function(){G.brand=clamp(G.brand+4,0,100);G.rep=clamp(G.rep+1,0,100);return "專訪刊出，不少人開始注意你們";}},
      {t:"太忙了，下次吧",fn:function(){return "";}}]};}},
  {id:"outage",w:1,cond:function(){return G.products.some(function(p){return p.status==="live"&&CATS[p.cat].load>0&&p.users>2000;});},
   make:function(){var p=G.products.filter(function(x){return x.status==="live"&&CATS[x.cat].load>0;}).sort(function(a,b){return b.users-a.users;})[0],c=scaleCash(4000);
    return {title:"伺服器掛了！",text:"「"+p.name+"」半夜流量暴增，伺服器撐不住，使用者在網路上抱怨。",
     choices:[{t:"緊急加開主機",sub:"花 "+fmtMoney(c)+"，損失降到最低",fn:function(){addMoney(-c,"event");p.users=Math.round(p.users*.98);return "工程師連夜修好了";}},
      {t:"讓工程師慢慢修",sub:"流失一些使用者、名聲 −",fn:function(){p.users=Math.round(p.users*.88);G.rep=clamp(G.rep-2,0,100);return "隔天才恢復，流失了一些使用者";}}]};}},
  {id:"hack",w:.5,cond:function(){return G.stage>=1&&totalUsers()>5000;},
   make:function(){var c=scaleCash(9000);return {title:"資安漏洞",text:"有白帽駭客回報你們的系統有漏洞，可能導致使用者資料外洩。",
     choices:[{t:"立刻修補並發獎金",sub:"花 "+fmtMoney(c)+"，名聲 +",fn:function(){addMoney(-c,"event");G.rep=clamp(G.rep+2,0,100);return "漏洞修好了，駭客社群稱讚你們";}},
      {t:"排進下個版本",sub:"有機率出大事",fn:function(){if(chance(.4)){G.rep=clamp(G.rep-8,0,100);G.products.forEach(function(p){p.users=Math.round(p.users*.85);});return "漏洞被利用了，上了新聞……";}return "幸好沒出事";}}]};}},
  {id:"typhoon",w:.7,cond:function(){return G.month>=7&&G.month<=9&&G.dow<5;},
   make:function(){return {title:"颱風來了",text:"氣象局發布颱風警報，明天可能要放颱風假。",
     choices:[{t:"放颱風假",sub:"大家都很開心，今天產出暫停",fn:function(){G.staff.forEach(function(s){s.mor=clamp(s.mor+6,0,100);s.fat=clamp(s.fat-20,0,100);});G.clock=Math.max(G.clock,HOURS[G.policy.hours].end);return "大家回家躲颱風";}},
      {t:"在家遠端上班",sub:"產出照常，士氣 −",fn:function(){G.staff.forEach(function(s){s.mor=clamp(s.mor-5,0,100);});return "遠端會議開了一整天";}}]};}},
  {id:"trip",w:.8,cond:function(){return G.staff.length>=4;},
   make:function(){var c=Math.round(G.staff.length*450*(1+G.stage*.4)/100)*100;
    return {title:"員工旅遊提案",text:"福委會提議辦一次兩天一夜的員工旅遊，一共要 "+fmtMoney(c)+"。",
     choices:[{t:"出發！",sub:"士氣大增、疲勞歸零",fn:function(){addMoney(-c,"event");G.staff.forEach(function(s){s.mor=clamp(s.mor+15,0,100);s.fat=0;});return "大家玩得很開心";}},
      {t:"今年先不要",sub:"士氣 −",fn:function(){G.staff.forEach(function(s){s.mor=clamp(s.mor-4,0,100);});return "大家有點失望";}}]};}},
  {id:"viral",w:.8,cond:function(){return G.products.some(function(p){return p.status==="live";});},
   make:function(){var p=pick(G.products.filter(function(x){return x.status==="live";}));
    return {title:"意外爆紅",text:"有網紅在影片裡推薦了「"+p.name+"」，下載量突然暴增！",
     choices:[{t:"趁勢加碼宣傳",sub:"花 "+fmtMoney(scaleCash(3000))+"，效果加倍",fn:function(){addMoney(-scaleCash(3000),"mkt");p.users=Math.round(p.users*1.25+800);p.hype+=600;G.brand=clamp(G.brand+3,0,100);return "「"+p.name+"」衝上排行榜";}},
      {t:"順其自然",fn:function(){p.users=Math.round(p.users*1.12+400);p.hype+=300;return "多了不少新使用者";}}]};}},
  {id:"baddebt",w:.5,cond:function(){return G.stats.contracts>=3;},
   make:function(){var c=scaleCash(3000);return {title:"客戶拖欠尾款",text:"之前合作的客戶公司周轉不靈，還有 "+fmtMoney(c)+" 尾款沒付。",
     choices:[{t:"請律師追討",sub:"花律師費，有機會拿回來",fn:function(){addMoney(-Math.round(c*.2),"event");if(chance(.6)){addMoney(c,"contract");return "追回了尾款";}return "對方真的沒錢了";}},
      {t:"算了，當作經驗",sub:"名聲 +（業界覺得你很好合作）",fn:function(){G.rep=clamp(G.rep+1,0,100);return "";}}]};}},
  {id:"grant",w:.6,cond:function(){return G.stage<=2;},
   make:function(){var c=scaleCash(8000);return {title:"政府創新補助",text:"經濟部的新創補助計畫開始收件，最高補助 "+fmtMoney(c)+"，但要花時間寫計畫書。",
     choices:[{t:"申請",sub:"有機會拿到補助",fn:function(){if(chance(.55+G.rep/250)){addMoney(c,"event");return "補助通過了！";}return "這次沒有通過";}},
      {t:"不申請",fn:function(){return "";}}]};}},
  {id:"flu",w:.6,cond:function(){return G.staff.length>=5&&(G.month<=2||G.month>=11);},
   make:function(){return {title:"流感來襲",text:"辦公室好幾個人在咳嗽，看起來流感開始傳開了。",
     choices:[{t:"讓不舒服的人在家休息",sub:"幾個人請假，但不會擴散",fn:function(){shuffle(G.staff.slice()).slice(0,Math.ceil(G.staff.length*.2)).forEach(function(s){s.sick=2;});return "大家好好休息";}},
      {t:"發口罩繼續上班",sub:"可能傳染更多人",fn:function(){var n=chance(.5)?Math.ceil(G.staff.length*.4):1;shuffle(G.staff.slice()).slice(0,n).forEach(function(s){s.sick=3;});return n>1?"還是有一堆人中鏢……":"幸好沒有擴散";}}]};}},
  {id:"copycat",w:.6,cond:function(){return G.products.some(function(p){return p.status==="live"&&p.score>=6.5;});},
   make:function(){var p=G.products.filter(function(x){return x.status==="live";}).sort(function(a,b){return b.score-a.score;})[0],r=pick(G.rivals);
    return {title:"被抄襲了",text:r.name+" 推出了一款跟「"+p.name+"」幾乎一模一樣的產品。",
     choices:[{t:"提告",sub:"花 "+fmtMoney(scaleCash(6000))+"，勝訴可拿賠償",fn:function(){addMoney(-scaleCash(6000),"event");if(chance(.5)){addMoney(scaleCash(15000),"event");G.rep=clamp(G.rep+2,0,100);return "勝訴！拿到賠償金";}return "官司輸了";}},
      {t:"加快更新拉開差距",sub:"自動排入一次新版本",fn:function(){startUpdate(p.id);r.str[p.cat]=Math.min(9.6,r.str[p.cat]+.2);return "團隊開始做新版本";}}]};}},
  {id:"hackathon",w:.6,cond:function(){return staffOf("eng").length>=2;},
   make:function(){return {title:"黑客松比賽",text:"工程師們想報名週末的黑客松比賽。",
     choices:[{t:"支持他們參加",sub:"週末加班、有機會得獎",fn:function(){staffOf("eng").forEach(function(s){s.fat=clamp(s.fat+15,0,100);});if(chance(.45)){G.rep=clamp(G.rep+3,0,100);G.brand=clamp(G.brand+2,0,100);addMoney(scaleCash(2000),"event");return "得獎了！還拿到獎金";}staffOf("eng").forEach(function(s){s.mor=clamp(s.mor+4,0,100);});return "沒得獎，但大家玩得很開心";}},
      {t:"週末好好休息",fn:function(){return "";}}]};}},
  {id:"coffee",w:.7,cond:function(){return roomsOf("pantry").length>0;},
   make:function(){return {title:"咖啡機壞了",text:"茶水間的咖啡機壞了，大家的眼神都很空洞。",
     choices:[{t:"買台高級咖啡機",sub:"花 "+fmtMoney(scaleCash(1500))+"，士氣 +",fn:function(){addMoney(-scaleCash(1500),"event");G.staff.forEach(function(s){s.mor=clamp(s.mor+4,0,100);});return "新的咖啡機超好喝";}},
      {t:"請人來修",sub:"便宜，但要等幾天",fn:function(){addMoney(-Math.round(scaleCash(1500)*.2),"event");G.staff.forEach(function(s){s.fat=clamp(s.fat+6,0,100);});return "修好了，雖然還是有點怪味";}}]};}},
  {id:"intern",w:.7,cond:function(){return totalSeats()>G.staff.length;},
   make:function(){var role=pick(openRoles().filter(function(r){return !ROLES[r].support;})),s=newStaff(role,irand(18,28),{age:irand(20,23)});s.pot=clamp(s.pot+irand(6,16),s.skill,95);s.wage=Math.round(fairWage(s.skill)*.6/50)*50;
    return {title:"大學實習計畫",text:"學校推薦一位很有潛力的實習生 "+s.name+"（"+ROLES[role].name+"，能力 "+s.skill+"，潛力 "+potText(s)+"），月薪只要 "+fmtMoney(s.wage)+"。",
     choices:[{t:"收下他",sub:"多一位便宜又有潛力的新人",fn:function(){s.id=G.nextId++;s.hired=G.day;G.staff.push(s);assignSeats();checkAch();return s.name+" 加入了團隊";}},
      {t:"目前不需要",fn:function(){return "";}}]};}},
  {id:"bigclient",w:.6,cond:function(){return meetingLv()>=1&&G.offers.length<7;},
   make:function(){var size=Math.min(3,meetingLv());if(CSIZE[size].stage>G.stage)size=Math.max(0,size-1);
    return {title:"大客戶主動上門",text:"有客戶聽說你們做得不錯，主動找上門想談一個"+CSIZE[size].name+"案子。",
     choices:[{t:"安排會議",sub:"多一個外包案可以選",fn:function(){addOffer(size);G.offers[G.offers.length-1].pay=Math.round(G.offers[G.offers.length-1].pay*1.15/100)*100;return "新的案子在「專案」裡等你";}},
      {t:"手上案子太多，婉拒",fn:function(){return "";}}]};}},
  {id:"party",w:1.5,cond:function(){return G.month===12&&G.dom>=18&&!G.flags["party"+G.year];},
   make:function(){var c=Math.round(G.staff.length*600*(1+G.stage*.4)/100)*100;
    return {title:"年底尾牙",text:"一年又要過去了，要怎麼辦今年的尾牙？",
     choices:[{t:"大辦一場，抽 iPhone",sub:"花 "+fmtMoney(c*2)+"，士氣大增",fn:function(){G.flags["party"+G.year]=1;addMoney(-c*2,"event");G.staff.forEach(function(s){s.mor=clamp(s.mor+20,0,100);});return "大家都很嗨";}},
      {t:"簡單聚餐",sub:"花 "+fmtMoney(c),fn:function(){G.flags["party"+G.year]=1;addMoney(-c,"event");G.staff.forEach(function(s){s.mor=clamp(s.mor+7,0,100);});return "吃得很飽";}},
      {t:"今年不辦",sub:"士氣大跌",fn:function(){G.flags["party"+G.year]=1;G.staff.forEach(function(s){s.mor=clamp(s.mor-15,0,100);});return "辦公室氣氛很差";}}]};}},
  {id:"acquire",w:.5,cond:function(){return G.stage>=3&&G.money>2e6&&!G.flags.acq;},
   make:function(){var r=G.rivals.filter(function(x){return x.val<G.money*1.2;}).sort(function(a,b){return a.val-b.val;})[0];if(!r)return null;var price=Math.round(r.val*1.1/10000)*10000;
    return {title:"收購機會",text:r.name+" 的創辦人想退休，願意以 "+fmtMoney(price)+" 把公司賣給你。",
     choices:[{t:"收購",sub:"名聲、知名度大增，多一批員工候選人",fn:function(){G.flags.acq=1;addMoney(-price,"event");G.rivals=G.rivals.filter(function(x){return x!==r;});G.rep=clamp(G.rep+8,0,100);G.brand=clamp(G.brand+10,0,100);refreshCands();return "成功收購 "+r.name+"！";}},
      {t:"不買",fn:function(){G.flags.acq=1;return "";}}]};}}
];
function potText(s){
  var lv=roomLvSum("hr"),err=Math.max(3,14-lv*3),lo=Math.max(s.skill,Math.round((s.pot-err)/5)*5),hi=Math.min(99,Math.round((s.pot+err)/5)*5);
  return lo>=hi?String(hi):lo+"～"+hi;
}
function maybeEvent(){
  if(!G||G.demo||G.over)return;
  G.flags=G.flags||{};G.evCool=G.evCool||{};
  if(G.day-(G.lastEv||-99)<4||!chance(.1*(modeOf().ev||1)))return;
  var list=EVENTS.filter(function(e){return G.day-(G.evCool[e.id]||-999)>=50&&e.cond();});
  if(!list.length)return;
  var e=wpick(list,function(x){return x.w*(x.id==="viral"?sty("viral",1):1);}),ev=e.make();if(!ev)return;
  G.evCool[e.id]=G.day;G.lastEv=G.day;
  G.queue.push({type:"event",ev:ev});
}
