"use strict";
/* ================= 擴充規則（三）：故事、目標、模式與自動化 =================
   角色、連續事件、年度目標、成就、結局、劇本、賽季、傳承、自動化、顧問、模組、分享碼，
   以及把前兩份規則接到每天／每月／每年。不碰 DOM。 */

/* ================= 角色 ================= */
function charRel(id){return G.chars[id]==null?30:G.chars[id];}
function charAdd(id,v){G.chars[id]=clamp(charRel(id)+v,0,100);if(G.chars[id]>=70&&!G.flags["ch_"+id]){G.flags["ch_"+id]=1;chron(CHARS[id].name+"（"+CHARS[id].role+"）成為公司的好夥伴","people");HOOK.log(CHARS[id].name+" 很信任你，之後會一直幫忙","good");}}
/* 關係 40 開始有幫助，70 以上全額 */
function charPerk(id,v){return v*clamp((charRel(id)-40)/30,0,1);}
var CHAR_PERK={cofound:"全體士氣 +2",mentor:"募資金額 +10%",client:"外包報酬 +3%",press:"知名度成長 +、危機較少",rival:"對手較少主動攻擊",prof:"研究點數 +5%",gov:"遊說與標準較易通過",fan:"粉絲與好感 +",supply:"硬體成本 −3%",doc:"組織能力 +4"};
var CHAR_Q={
  cofound:[["想辦一場老同事聚會","花一點錢，把早期的夥伴找回來。",.4],["希望保留第一間辦公室的樣子","想把第一張辦公桌留下來當紀念。",.2]],mentor:[["想看你的三年計畫","希望你花時間整理一份長期計畫。",.1],["邀你去創投聚會","去的話可以認識更多投資人。",.3]],
  client:[["臨時要一份簡報","明天就要，希望你親自去講。",.2],["希望你贊助他們的球隊","數字不大，但他很在意。",.5]],press:[["想寫一篇深度報導","會談到公司好的和不好的一面。",.1],["邀你上節目對談","主題是年輕創業者的壓力。",.1]],
  rival:[["邀你一起參加產業論壇","兩家公司同台，很有話題。",.2],["私下約喝咖啡","想聊聊市場的下一步。",.1]],prof:[["希望贊助實驗室","研究成果會優先跟你們分享。",.7],["推薦幾位學生","希望公司開放參觀。",.1]],
  gov:[["邀你擔任輔導業師","花時間帶其他新創。",.1],["想請公司當示範案例","要開放部分資料。",.2]],fan:[["想辦使用者見面會","地點和點心希望公司出。",.4],["整理了 100 條建議","希望有人認真看完。",.1]],
  supply:[["工廠想換新設備","希望你先付訂金。",.7],["請你去吃尾牙","全廠的人都想見你。",.1]],doc:[["想幫主管上一堂課","主題是怎麼好好說話。",.3],["建議聽聽基層意見","一起辦一場座談。",.1]]
};
function charEvent(){
  var ids=CHAR_KEYS.filter(function(k){return (k!=="supply"||hasHw())&&(k!=="fan"||liveProducts().length)&&(k!=="gov"||G.stage>=1)&&(k!=="rival"||G.stage>=1)&&(k!=="client"||G.stats.contracts>2);}),id=wpick(ids,function(k){return 110-charRel(k);}),C=CHARS[id],q=pick(CHAR_Q[id]),c=Math.max(500,scaleCash(4000*q[2]));
  return {title:C.name+"："+q[0],text:C.role+C.name+"來找你。"+q[1]+"（"+C.want+"）",who:id,choices:[
    {t:"答應，而且做好做滿",sub:"花 "+fmtMoney(c)+"，關係大增",fn:function(){addMoney(-c,"event");charAdd(id,14);charBonus(id);return C.name+"很高興";}},
    {t:"幫一點忙",sub:"關係 +",fn:function(){charAdd(id,5);return "對方謝謝你的心意";}},{t:"婉拒",sub:"關係 −",fn:function(){charAdd(id,-7);return "";}}]};
}
function charBonus(id){
  if(id==="cofound")G.staff.forEach(function(s){s.mor=clamp(s.mor+4,0,100);});if(id==="mentor")G.invs.forEach(function(i){i.sat=clamp(i.sat+6,0,100);});if(id==="client")G.rep=clamp(G.rep+1,0,100);if(id==="press")G.brand=clamp(G.brand+2,0,100);
  if(id==="rival"&&G.rivals[0])G.rivals[0].rel=clamp((G.rivals[0].rel||0)+12,-100,100);if(id==="prof")G.research.rp+=12+G.stage*8;if(id==="gov")REG_KEYS.forEach(function(k){regOf(k).comp=clamp(regOf(k).comp+4,0,100);});if(id==="fan")G.bdim.like=clamp(G.bdim.like+3,0,100);if(id==="supply"&&G.sup.cut)G.sup.cut.left=1;if(id==="doc")G.shock=Math.max(0,G.shock-4);
}

/* ================= 連續事件 =================
   每條鏈的每一步是一個函式，回傳事件；選項裡用 go(下一步, 幾天後) 排下一步。存檔只存進度，讀檔後會重新出現。 */
function mor(v){G.staff.forEach(function(s){s.mor=clamp(s.mor+v,0,100);});}
function dim(k,v){G.bdim[k]=clamp(G.bdim[k]+v,0,100);}
function bestLive(){return liveProducts().sort(function(a,b){return b.users-a.users;})[0]||null;}
var CHAINS={
  smart:{name:"天才員工之路",cond:function(){return G.stage>=2&&G.staff.some(function(s){return s.skill>=75;});},init:function(x){x.sid=topStaff().id;},steps:[
    function(x,go){var s=findStaff(x.sid);if(!s)return null;return {title:s.name+" 發現了新演算法",text:s.name+" 連續三天沒怎麼睡，說自己找到一種快十倍的作法。學界和大公司都開始打聽。",choices:[{t:"給他一個小團隊",sub:"花 "+fmtMoney(scaleCash(8000))+"，研究 +",fn:function(){addMoney(-scaleCash(8000),"rnd");G.research.rp+=40+G.stage*20;x.team=1;s.mor=clamp(s.mor+15,0,100);go(1,40);return "研究小組成立";}},{t:"先回到日常工作",sub:"士氣 −",fn:function(){s.mor=clamp(s.mor-12,0,100);go(1,40);return "";}}]};},
    function(x,go){var s=findStaff(x.sid),r=pick(G.rivals)||{name:"同業"};if(!s)return null;var c=Math.round(s.wage*.35/50)*50;return {title:r.name+" 開出天價",text:"有人在飯店大廳看到 "+s.name+" 跟 "+r.name+" 的人吃飯。",choices:[{t:"加薪並升為技術長",sub:"月薪 +"+fmtMoney(c),fn:function(){s.wage+=c;s.mor=95;s.skill=Math.min(99,s.skill+3);s.pot=Math.max(s.pot,s.skill);x.kept=1;go(2,60);return s.name+" 決定留下";}},{t:"祝福並保持聯絡",sub:"人才離開，但成為朋友",fn:function(){leaveCompany(s,"自己創業");go(2,60);return s.name+" 去創業了";}}]};},
    function(x,go){if(x.kept){return {title:"把成果變成專利",text:"演算法成熟了。要變成公司的專利，還是公開發表？",choices:[{t:"申請專利",sub:"得到一項高品質專利",fn:function(){G.patents.push({k:"smart"+G.day,name:"高速演算法",q:6,st:"own",lic:false,y:G.year});chron("天才員工的演算法成為公司專利","tech");return "專利到手";}},{t:"公開發表",sub:"專業形象與好感大增",fn:function(){dim("pro",10);dim("like",5);charAdd("prof",10);chron("公開發表高速演算法論文","tech");return "論文被大量引用";}}]};}
      return {title:"老同事的新公司",text:"當初離開去創業的同事，帶著自己的公司回來找你談合作。",choices:[{t:"投資他的公司",sub:"花 "+fmtMoney(scaleCash(20000)),fn:function(){var c=scaleCash(20000);addMoney(-c,"invest");G.cvc.push({name:"老同事的新創",amt:c,left:14,cat:"ai"});return "成為第一位投資人";}},{t:"找他一起接案",sub:"多一位長期客戶",fn:function(){var c=addClient(pick(CLIENT_A)+"食品",2);c.trust=70;return "合作愉快";}}]};}]},
  viral:{name:"產品爆紅",cond:function(){var p=bestLive();return p&&p.score>=7&&G.stage>=1;},init:function(x){x.pid=bestLive().id;},steps:[
    function(x,go){var p=productById(x.pid);if(!p||p.status!=="live")return null;return {title:"「"+p.name+"」一夜爆紅",text:"一支短影片讓「"+p.name+"」湧入大量使用者，伺服器溫度直線上升。",choices:[{t:"馬上擴充伺服器",sub:"花 "+fmtMoney(scaleCash(5000))+"，接住流量",fn:function(){addMoney(-scaleCash(5000),"event");p.users=Math.round(p.users*1.35+1500);p.hype+=600;x.ok=1;go(1,9);return "撐住了！";}},{t:"限制新註冊",sub:"穩定優先",fn:function(){p.users=Math.round(p.users*1.12);go(1,9);return "排隊名單越來越長";}}]};},
    function(x,go){var p=productById(x.pid);if(!p||p.status!=="live")return null;return {title:"記者來了",text:"林記者想報導「"+p.name+"」爆紅的過程，也聽說你們的工程師連續加班。",choices:[{t:"坦白說明並讓大家補休",sub:"士氣 +、信任 +",fn:function(){mor(5);dim("trust",4);charAdd("press",8);G.staff.forEach(function(s){s.fat=clamp(s.fat-20,0,100);});go(2,12);return "報導寫得很溫暖";}},{t:"只談成功的部分",sub:"知名度 +",fn:function(){G.brand=clamp(G.brand+5,0,100);x.hide=1;go(2,12);return "報導很好看";}}]};},
    function(x,go){var p=productById(x.pid);if(!p||p.status!=="live")return null;return {title:"負評開始出現",text:"新使用者很多，問題也很多。"+(x.hide?"還有前員工留言說報導沒講加班的事。":"大家希望快點修好。"),choices:[{t:"全力修復兩週",sub:"技術債 −、評分 +",fn:function(){p.debt=clamp(p.debt-20,0,100);p.score=Math.min(9.9,Math.round((p.score+.2)*10)/10);go(3,20);return "負評慢慢變少";}},{t:"加新功能轉移焦點",sub:"熱度 +，技術債 +",fn:function(){p.hype+=400;p.debt=clamp(p.debt+12,0,100);if(x.hide)dim("trust",-5);go(3,20);return "熱度還在";}}]};},
    function(x){var p=productById(x.pid);if(!p||p.status!=="live")return null;return {title:"要當流行還是經典？",text:"「"+p.name+"」的熱度開始退了。你想讓它走多遠？",choices:[{t:"慢慢經營成經典",sub:"新鮮度 +30、流失減少",fn:function(){p.fresh=Math.min(100,p.fresh+30);p.debt=clamp(p.debt-10,0,100);chron("決定把「"+p.name+"」經營成長青產品","product");return "團隊定下五年計畫";}},{t:"趁熱收割",sub:"馬上得到一筆收入",fn:function(){addMoney(Math.round(dailyRev(p)*40),"product");p.fresh=Math.max(15,p.fresh-15);return "賺了一波";}}]};}]},
  global:{name:"第一次走出去",cond:function(){return worldOpen()&&countryCount()>=1;},init:function(x){x.c=worldList()[0];},steps:[
    function(x,go){var m=G.world[x.c];if(!m)return null;var K=COUNTRIES[x.c];return {title:K.name+"的第一批使用者",text:"有人用"+K.name+"的語言寫信來，說翻譯怪怪的，但很喜歡你們的產品。",choices:[{t:"請當地人重新翻譯",sub:"花 "+fmtMoney(scaleCash(4000))+"，在地化 +20",fn:function(){addMoney(-scaleCash(4000),"site");m.loc=Math.min(100,m.loc+20);go(1,45);return "新翻譯自然多了";}},{t:"用機器翻譯先撐著",sub:"之後可能鬧笑話",fn:function(){x.bad=1;go(1,45);return "";}}]};},
    function(x,go){var m=G.world[x.c];if(!m)return null;var K=COUNTRIES[x.c];return x.bad?{title:"翻譯鬧笑話",text:"一句按鈕文字在"+K.name+"變成了罵人的話，截圖到處流傳。",choices:[{t:"自嘲並送貼圖",sub:"好感 +",fn:function(){dim("like",5);m.brand=clamp(m.brand+6,0,100);go(2,60);return "大家覺得你們很可愛";}},{t:"默默改掉",fn:function(){m.users*=.9;go(2,60);return "";}}]}:{title:K.name+"夥伴想合作",text:"當地公司想一起辦活動，把產品介紹給更多人。",choices:[{t:"一起辦",sub:"花 "+fmtMoney(scaleCash(6000))+"，當地品牌 +12",fn:function(){addMoney(-scaleCash(6000),"mkt");m.brand=clamp(m.brand+12,0,100);go(2,60);return "活動很成功";}},{t:"先自己來",fn:function(){go(2,60);return "";}}]};},
    function(x){var m=G.world[x.c];if(!m)return null;var K=COUNTRIES[x.c];return {title:"成為"+K.name+"的本土品牌？",text:"很多當地人以為你們是本地公司。",choices:[{t:"順勢深耕",sub:"在地化 +15、當地使用者 +15%",fn:function(){m.loc=Math.min(100,m.loc+15);m.users*=1.15;chron(K.name+"的使用者把我們當成本地品牌","world");return "你們在這裡有了家";}},{t:"強調台灣品牌",sub:"知名度 +",fn:function(){G.brand=clamp(G.brand+4,0,100);return "台灣設計變成賣點";}}]};}]},
  heir:{name:"創辦人的健康",cond:function(){return G.year>=6&&G.stage>=3&&!G.heir&&!G.flags.retired;},init:function(){},steps:[
    function(x,go){return {title:"醫生的建議",text:"健康檢查的結果不太好。醫生說你該休息了，至少不要每天最後一個走。",choices:[{t:"開始準備接班人",sub:"組織暫時不穩，之後更強",fn:function(){var s=G.staff.slice().sort(function(a,b){return (b.skill+(b.role==="exe"?15:0)+(has(b,"leader")?10:0))-(a.skill+(a.role==="exe"?15:0)+(has(a,"leader")?10:0));})[0];if(s)setHeir(s.id);go(1,90);return s?s.name+" 開始跟著你學習":"";}},{t:"調整作息，繼續拚",sub:"士氣 −3",fn:function(){mor(-3);x.no=1;go(1,90);return "";}}]};},
    function(x,go){return {title:x.no?"共同創辦人的擔心":"接班的討論",text:x.no?"沈以恆把你從會議室拉出來，要你去散步。":"有人支持接班計畫，也有主管覺得不公平。",choices:[{t:"跟大家坦白自己的想法",sub:"士氣 +、關係 +",fn:function(){mor(5);charAdd("cofound",12);return "大家第一次聽你說這些";}},{t:"讓制度說話",sub:"組織能力 +",fn:function(){G.shock=Math.max(0,G.shock-8);G.cul.auth=clamp(G.cul.auth-4,0,100);return "接班制度寫進公司章程";}}]};}]},
  ethic:{name:"AI 的界線",cond:function(){return liveProducts().some(function(p){return p.cat==="ai"||p.cat==="entai";});},init:function(x){x.pid=liveProducts().filter(function(p){return p.cat==="ai"||p.cat==="entai";})[0].id;},steps:[
    function(x,go){var p=productById(x.pid);if(!p||p.status!=="live")return null;return {title:"AI 說錯話了",text:"「"+p.name+"」給了使用者錯誤的建議，雖然沒有造成傷害，但引起討論。",choices:[{t:"公開事件報告",sub:"信任 +6、使用者 −4%",fn:function(){dim("trust",6);p.users=Math.round(p.users*.96);x.open=1;go(1,50);return "透明的態度得到肯定";}},{t:"悄悄修正",sub:"沒人注意就沒事",fn:function(){go(1,50);return "";}}]};},
    function(x,go){return {title:x.open?"主管機關請你們協助制定準則":"有人找到了當時的紀錄",text:x.open?"陳主任邀你參加 AI 準則的討論。":"記者拿著截圖來問，你們是不是早就知道問題。",choices:x.open?[{t:"投入資源參與",sub:"花 "+fmtMoney(scaleCash(8000))+"，AI 法規合規 +40",fn:function(){addMoney(-scaleCash(8000),"rnd");regOf("ai").comp=clamp(regOf("ai").comp+40,0,100);charAdd("gov",12);dim("pro",5);chron("參與制定 AI 使用準則","tech");return "你的名字出現在準則的感謝名單";}},{t:"只提供書面意見",fn:function(){charAdd("gov",3);return "";}}]:[{t:"承認並補做報告",sub:"信任 −4",fn:function(){dim("trust",-4);return "晚了一點，但還是說清楚了";}},{t:"否認",sub:"風險很高",fn:function(){dim("trust",-12);G.rep=clamp(G.rep-5,0,100);return "證據越來越多……";}}]};}]},
  split:{name:"主管的出走",cond:function(){return G.stage>=3&&Object.keys(G.mgrs).length>=2;},init:function(x){var r=Object.keys(G.mgrs)[0];x.sid=G.mgrs[r];},steps:[
    function(x,go){var s=findStaff(x.sid);if(!s)return null;return {title:s.name+" 想帶團隊獨立",text:s.name+" 認為自己的部門可以做得更好，想帶幾個人出去開公司。",choices:[{t:"變成子公司，讓他當執行長",sub:G.stage>=5?"多一家子公司":"花 "+fmtMoney(scaleCash(15000))+"投資，持有股份",fn:function(){if(G.stage>=5){newSub(s.name.slice(0,1)+"氏工作室","tool",3e6,60000,"split");}else{var c=scaleCash(15000);addMoney(-c,"invest");G.cvc.push({name:s.name+"的工作室",amt:c,left:16,cat:"tool"});}leaveCompany(s,"帶團隊獨立");return "大家用掌聲送他出門";}},{t:"加薪挽留",sub:"月薪 +20%",fn:function(){s.wage=Math.round(s.wage*1.2/50)*50;s.mor=clamp(s.mor+15,0,100);go(1,80);return "他答應再試一年";}},{t:"拒絕",sub:"可能帶走幾個人",fn:function(){leaveCompany(s,"獨立創業");if(chance(.5)){var o=topStaff(function(z){return z.role===s.role&&z.mor<70;});if(o){leaveCompany(o,"跟著主管離開");return s.name+" 帶著 "+o.name+" 走了";}}return s.name+" 還是走了";}}]};},
    function(x){var s=findStaff(x.sid);if(!s)return null;return {title:s.name+" 交出成績單",text:"留下來的這幾個月，部門的表現明顯變好。",choices:[{t:"公開表揚",sub:"全體士氣 +4",fn:function(){mor(4);s.skill=Math.min(99,s.skill+2);return "掌聲響了很久";}}]};}]}
};
var CHAIN_KEYS=Object.keys(CHAINS);
function startChain(id){var x={id:id,st:0,due:G.day+1,d:{}};CHAINS[id].init(x.d);G.chains.push(x);G.flags["cn_"+id]=1;}
function tickChains(){
  G.chains.slice().forEach(function(x){
    if(x.due>G.day||x.busy)return;var C=CHAINS[x.id],f=C&&C.steps[x.st],next=null,ev=f&&f(x.d,function(st,days){next=[st,days];});
    if(!ev){G.chains=G.chains.filter(function(y){return y!==x;});return;}
    x.busy=G.day;ev.chain=C.name+"・第 "+(x.st+1)+" 幕";
    ev.choices.forEach(function(c){var fn=c.fn;c.fn=function(){next=null;var m=fn();if(next&&C.steps[next[0]]){x.st=next[0];x.due=G.day+next[1];x.busy=0;}else{G.chains=G.chains.filter(function(y){return y!==x;});G.stats.chains=(G.stats.chains||0)+1;}return m;};});
    G.queue.push({type:"event",ev:ev});
  });
  if(G.day>150&&!G.chains.length&&chance(.006*(modeOf().ev||1))){var l=CHAIN_KEYS.filter(function(k){return !G.flags["cn_"+k]&&CHAINS[k].cond();});if(l.length)startChain(pick(l));}
}

/* ================= 新的隨機事件 ================= */
var EVENTS2=[
  {id:"retire",w:3,cond:function(){return G.staff.some(function(s){return s.age>=58;});},make:function(){var s=G.staff.filter(function(x){return x.age>=58;})[0];return {title:s.name+" 要退休了",text:s.name+" 在公司 "+Math.max(1,Math.floor((G.day-s.hired)/336))+" 年，想回家種花、陪家人。",choices:[{t:"辦一場歡送會",sub:"士氣 +、進入公司紀念牆",fn:function(){addMoney(-scaleCash(1500),"event");G.hall.push({name:s.name,role:s.role,skill:s.skill,y:G.year,t:"榮譽退休"});chron(s.name+" 榮譽退休","people");leaveCompany(s,"退休");mor(5);return "大家都哭了";}},{t:"請他當顧問",sub:"再留兩年，薪水減半",fn:function(){s.age-=2;s.wage=Math.round(s.wage*.5/50)*50;s.traits.indexOf("mentor")<0&&s.traits.push("mentor");return s.name+" 每週來三天";}}]};}},
  {id:"family",w:1,cond:function(){return G.staff.some(function(s){return s.goal==="family";});},make:function(){var s=pick(G.staff.filter(function(x){return x.goal==="family";}));return {title:s.name+" 當爸媽了",text:s.name+" 希望請一段育嬰假，回來以後想要比較彈性的工作時間。",choices:[{t:"支持，並保留職位",sub:"請假兩週，忠誠大增",fn:function(){s.train=0;s.sick=10;s.mor=100;if(s.traits.indexOf("loyal")<0&&s.traits.length<3)s.traits.push("loyal");dim("soc",2);return "全公司合送了一台嬰兒車";}},{t:"希望早點回來",sub:"士氣 −",fn:function(){s.sick=4;s.mor=clamp(s.mor-18,0,100);return "";}}]};}},
  {id:"idea",w:1.2,cond:function(){return G.staff.length>=6;},make:function(){var s=pick(G.staff.filter(function(x){return has(x,"creative");}).concat([topStaff()])),c=pick(CAT_KEYS.filter(catUnlocked));return {title:s.name+" 有新點子",text:s.name+" 在白板前畫了兩小時，想到一種新的"+CATS[c].name+"玩法。",choices:[{t:"給一週時間做原型",sub:"疲勞 +，研究點數 +、有機會讓產品變好",fn:function(){s.fat=clamp(s.fat+20,0,100);G.research.rp+=8+G.stage*8;s.mor=clamp(s.mor+10,0,100);var p=liveProducts().filter(function(q){return q.cat===c;})[0];if(p&&chance(.5)){p.fresh=Math.min(100,p.fresh+15);p.hype+=150;return "點子用在「"+p.name+"」上了";}return "原型很有趣，先收進資料庫";}},{t:"寫進提案箱",fn:function(){s.mor=clamp(s.mor-3,0,100);return "";}}]};}},
  {id:"conflict",w:.9,cond:function(){return G.staff.length>=10;},make:function(){var a=pick(G.staff),b=pick(G.staff.filter(function(x){return x!==a;}));return {title:"會議室吵起來了",text:a.name+"（"+ROLES[a.role].name+"）和 "+b.name+"（"+ROLES[b.role].name+"）為了做法吵得很大聲。",choices:[{t:"請兩人一起吃飯",sub:"關係變好，花一點錢",fn:function(){addMoney(-scaleCash(300),"event");a.mor=clamp(a.mor+5,0,100);b.mor=clamp(b.mor+5,0,100);b.hobby=a.hobby;return "結果發現兩個人都喜歡"+HOBBIES[a.hobby];}},{t:"支持能力比較高的一方",sub:"一個開心，一個不開心",fn:function(){var h=a.skill>=b.skill?a:b,l=h===a?b:a;h.mor=clamp(h.mor+6,0,100);l.mor=clamp(l.mor-14,0,100);return "";}},{t:"讓他們自己解決",sub:"看運氣",fn:function(){if(chance(.5))return "吵完就沒事了";a.mor=clamp(a.mor-8,0,100);b.mor=clamp(b.mor-8,0,100);return "氣氛有點僵";}}]};}},
  {id:"abroad",w:.8,cond:function(){return G.sites.some(function(t){return !t.build&&CITIES[t.city].c!=="tw"&&siteStaff(t.id).length<siteCap(t);})&&G.staff.some(function(s){return s.goal==="abroad"&&!s.site;});},make:function(){var s=pick(G.staff.filter(function(x){return x.goal==="abroad"&&!x.site;})),t=G.sites.filter(function(q){return !q.build&&CITIES[q.city].c!=="tw"&&siteStaff(q.id).length<siteCap(q);})[0];return {title:s.name+" 想外派",text:s.name+" 一直想到國外工作，聽說"+CITIES[t.city].name+"據點有空缺。",choices:[{t:"出發吧",sub:"士氣 +20，派到"+CITIES[t.city].name,fn:function(){sendToSite(s.id,t.id);s.mor=clamp(s.mor+20,0,100);return s.name+" 帶著兩個行李箱上飛機了";}},{t:"現在走不開",fn:function(){s.mor=clamp(s.mor-10,0,100);return "";}}]};}},
  {id:"vote",w:1,cond:function(){return done("commu")&&bestLive()&&bestLive().users>5000;},make:function(){var p=bestLive();return {title:"使用者投票：「"+p.name+"」下一步",text:"社群投票結果出來了，三個選項票數很接近。你要先做哪一個？",choices:[{t:"修好最煩人的問題",sub:"技術債 −15、好感 +",fn:function(){p.debt=clamp(p.debt-15,0,100);dim("like",3);charAdd("fan",4);return "社群一片感謝";}},{t:"大家最想要的新功能",sub:"新鮮度 +15、技術債 +6",fn:function(){p.fresh=Math.min(100,p.fresh+15);p.debt=clamp(p.debt+6,0,100);dim("like",2);return "功能上線當天就衝上熱門";}},{t:"照公司原本的計畫",sub:"好感 −",fn:function(){dim("like",-4);charAdd("fan",-5);p.hype+=200;return "有些人覺得投票是假的";}}]};}},
  {id:"award",w:.8,cond:function(){return G.stats.bestScore>=7.5&&G.month>=10;},make:function(){return {title:"年度科技大獎",text:"你們入圍了年度科技大獎，要不要包一桌去現場？",choices:[{t:"全員出席",sub:"花 "+fmtMoney(scaleCash(3000)),fn:function(){addMoney(-scaleCash(3000),"event");if(chance(.3+G.stats.bestScore*.04)){G.brand=clamp(G.brand+5,0,100);dim("pro",5);mor(6);G.stats.award=(G.stats.award||0)+1;chron("拿下年度科技大獎","product");return "得獎了！";}mor(3);return "沒得獎，但大家穿得很好看";}},{t:"看轉播就好",fn:function(){return "";}}]};}},
  {id:"openday",w:.6,cond:function(){return G.stage>=1&&G.month>=4&&G.month<=6;},make:function(){return {title:"企業參訪日",text:"附近的大學想帶學生來參觀公司。",choices:[{t:"開放參觀",sub:"產出稍降，之後應徵者更好",fn:function(){G.staff.forEach(function(s){s.fat=clamp(s.fat+5,0,100);});refreshCands("campus");dim("soc",2);charAdd("prof",5);return "好幾位學生留下履歷";}},{t:"目前不方便",fn:function(){return "";}}]};}},
  {id:"techweek",w:.7,cond:function(){return G.stage>=2;},make:function(){var c=scaleCash(5000);return {title:"科技週開幕",text:"一年一度的科技週，客戶、媒體和學生都會來。",choices:[{t:"擺一個大攤位",sub:"花 "+fmtMoney(c)+"，專業度 +、案源 +",fn:function(){addMoney(-c,"mkt");dim("pro",5);G.leads+=120+G.stage*80;return "名片收了三大盒";}},{t:"派兩個人去看看",sub:"研究點數 +",fn:function(){G.research.rp+=10;return "帶回一疊筆記";}}]};}},
  {id:"power",w:.5,cond:function(){return G.month>=6&&G.month<=9&&G.dow<5;},make:function(){return {title:"整棟大樓停電",text:"電腦全部黑掉，走廊傳來一陣嘆氣。",choices:[{t:"大家去樓下吃冰",sub:"士氣 +，今天提早結束",fn:function(){mor(5);G.clock=Math.max(G.clock,HOURS[G.policy.hours].end);return "冰店老闆笑得很開心";}},{t:"租發電機繼續",sub:"花 "+fmtMoney(scaleCash(1200)),fn:function(){addMoney(-scaleCash(1200),"event");return "一小時後恢復運作";}}]};}},
  {id:"scout",w:.6,cond:function(){return G.stage>=2&&G.alumni.length>=2;},make:function(){var a=pick(G.alumni);return {title:a.name+" 想回來",text:"以前的"+ROLES[a.role].name+" "+a.name+" 傳訊息問：公司還缺人嗎？",choices:[{t:"歡迎回家",sub:"直接加入，能力 "+Math.min(95,a.skill+4),fn:function(){var s=newStaff(a.role,Math.min(95,a.skill+4),{age:clamp((a.age||32)+1,24,60)});s.name=a.name;s.hired=G.day;s.mor=88;G.staff.push(s);G.alumni=G.alumni.filter(function(x){return x!==a;});assignSeats();chron(a.name+" 回到公司","people");return a.name+" 坐回靠窗的位置";}},{t:"祝福他找到更好的機會",fn:function(){return "";}}]};}},
  {id:"cutorder",w:1.4,cond:function(){var t=topClientShare();return t[0]&&t[1]>.45&&G.stats.contracts>6;},make:function(){var c=topClientShare()[0];return {title:"最大的客戶要砍預算",text:"「"+c.name+"」是你最大的客戶，對方說明年預算要砍，希望你降價。",choices:[{t:"降價換長約",sub:"信任 +10，得到一年維護合約",fn:function(){c.trust=clamp(c.trust+10,0,100);c.maint={m:Math.round(Math.max(1500,c.rev*.01)/10)*10,left:12};return "簽下長約";}},{t:"堅持價格",sub:"信任 −20",fn:function(){c.trust=clamp(c.trust-20,0,100);return "對方說要再想想";}}]};}},
  {id:"scandal2",w:.5,cond:function(){return G.stage>=2&&G.staff.some(function(s){return has(s,"gossip");});},make:function(){var s=G.staff.filter(function(x){return has(x,"gossip");})[0];return {title:"茶水間的傳言",text:"公司裡流傳著「要裁員」的消息，源頭好像是 "+s.name+"。",choices:[{t:"開全員大會說清楚",sub:"士氣 +4",fn:function(){mor(4);return "大家鬆了一口氣";}},{t:"當作沒聽到",sub:"士氣 −4",fn:function(){mor(-4);return "";}}]};}},
  {id:"museumday",w:.6,cond:function(){return roomsOf("museum").length>0;},make:function(){return {title:"博物館來了一群孩子",text:"小學生來參觀公司博物館，有人問：為什麼第一張桌子這麼小？",choices:[{t:"親自導覽",sub:"好感 +、社會形象 +",fn:function(){dim("like",4);dim("soc",4);return "孩子們畫了一張公司的圖送你";}}]};}},
  {id:"offerbuy",w:.35,cond:function(){return G.stage>=3&&!G.flags.offerbuy&&valuation()>2e7;},make:function(){var v=Math.round(valuation()*1.35/1e5)*1e5;return {title:"有人想買下整間公司",text:"一家國際集團願意用 "+fmtMoney(v)+" 買下「"+G.name+"」。你持有 "+pct(G.equity)+"，可以拿到 "+fmtMoney(v*G.equity)+"。",choices:[{t:"我們還沒走完",sub:"士氣 +5",fn:function(){G.flags.offerbuy=1;mor(5);chron("婉拒了國際集團的收購","deal");return "消息傳開，大家很感動";}},{t:"賣掉公司（結束這一局）",sub:"這是一種結局，不能反悔",fn:function(){G.flags.offerbuy=1;G.flags.soldOut=Math.round(v*G.equity);G.over="sold";chron("以 "+fmtMoney(v)+" 賣出公司","deal");G.queue.push({type:"over"});return "合約簽好了";}}]};}},
  {id:"holiday",w:.9,cond:function(){return G.dow<5&&[1,2,6,9].indexOf(G.month)>=0&&!G.flags["fest"+G.year+G.month];},make:function(){var n={1:"春節",2:"元宵",6:"端午",9:"中秋"}[G.month],c=scaleCash(800)+G.staff.length*60;return {title:n+"到了",text:"要不要幫大家準備"+n+"禮盒？",choices:[{t:"每人一份",sub:"花 "+fmtMoney(c)+"，士氣 +7",fn:function(){G.flags["fest"+G.year+G.month]=1;addMoney(-c,"event");mor(7);return n+"快樂！";}},{t:"貼張海報祝福大家",fn:function(){G.flags["fest"+G.year+G.month]=1;mor(-1);return "";}}]};}}
];
EVENTS2.forEach(function(e){EVENTS.push(e);});

/* ================= 年度目標 ================= */
function makeYearGoals(){
  var st=G.stage,inc=Math.max(20000,avgRevenue3()),pool=[
    {k:"yinc",t:"單月收入達 "+fmtMoney(Math.round(inc*1.8/1000)*1000),n:Math.round(inc*1.8/1000)*1000},{k:"yscore",t:"推出評分 "+Math.min(9.2,7+st*.3).toFixed(1)+" 以上的產品",n:Math.min(9.2,7+st*.3)},{k:"ymor",t:"年底平均士氣 75 以上",n:75,end:1},
    {k:"yclient",t:"有 "+(2+st)+" 位信任 60 以上的客戶",n:2+st},{k:"yres",t:"今年完成 "+(3+Math.min(3,st))+" 項研究",n:3+Math.min(3,st)}];
  if(st>=2)pool.push({k:"ypat",t:"持有 "+(ownPatents()+2)+" 項專利",n:ownPatents()+2},{k:"yorg",t:"組織能力達到 "+Math.min(80,orgScore()+10),n:Math.min(80,orgScore()+10)});
  if(st>=5)pool.push({k:"yover",t:"海外收入占比 "+Math.min(50,Math.round(overseasShare()*100)+8)+"%",n:Math.min(50,Math.round(overseasShare()*100)+8)});
  G.yres0=Object.keys(G.research.done).length;G.ybest=0;
  G.yearGoals=shuffle(pool).slice(0,2).map(function(o){o.cash=Math.round(Math.max(10000,inc*.4)/1000)*1000;o.done=false;return o;});
}
function yearProgress(o){
  switch(o.k){case "yinc":return [lastIncome(),o.n];case "yscore":return [G.ybest||0,o.n];case "ymor":return [Math.round(avgMorale()),o.n];case "yclient":return [G.clients.filter(function(c){return c.trust>=60;}).length,o.n];case "yres":return [Object.keys(G.research.done).length-(G.yres0||0),o.n];case "ypat":return [ownPatents(),o.n];case "yorg":return [orgScore(),o.n];case "yover":return [Math.round(overseasShare()*100),o.n];}return [0,1];
}
function checkYearGoals(end){G.yearGoals.forEach(function(o){if(o.done||o.end&&!end)return;var p=yearProgress(o);if(p[0]>=p[1]){o.done=true;addMoney(o.cash,"event");G.rep=clamp(G.rep+3,0,100);HOOK.log("年度目標達成：「"+o.t+"」，獎金 "+fmtMoney(o.cash),"good");HOOK.sfx("fanfare");G.stats.ygoal=(G.stats.ygoal||0)+1;}});}

/* ================= 成就（共 110 個以上，部分隱藏） ================= */
var ACH2=[
  ["st5","全國企業","升級為全國企業",function(){return G.stage>=5;}],["st6","跨國企業","升級為跨國企業",function(){return G.stage>=6;}],["st7","全球集團","升級為全球集團",function(){return G.stage>=7;}],["st8","產業領袖","升級為產業領袖",function(){return G.stage>=8;}],["st9","傳奇企業","升級為傳奇企業",function(){return G.stage>=9;}],
  ["t80","八十人軍團","員工達到 80 人",function(){return G.staff.length>=80;}],["t120","百人企業","員工達到 120 人",function(){return G.staff.length>=120;}],["mgr1","第一位主管","指派一位部門主管",function(){return Object.keys(G.mgrs).length>=1;}],["mgr5","管理團隊","同時有 5 位主管",function(){return Object.keys(G.mgrs).length>=5;}],["role10","人才濟濟","同時擁有 10 種職位",function(){var o={};G.staff.forEach(function(s){o[s.role]=1;});return Object.keys(o).length>=10;}],
  ["role17","全職位到齊","同時擁有所有職位",function(){return ROLE_ALL.every(function(r){return staffOf(r).length;});}],["org70","有條不紊","組織能力達到 70",function(){return orgScore()>=70;}],["alum5","桃李滿天下","有 5 位校友",function(){return G.alumni.length>=5;}],["hall1","榮譽退休","有員工在公司退休",function(){return G.hall.length>=1;}],["legend3","三位傳奇","同時有 3 位能力 92 以上的員工",function(){return G.staff.filter(function(s){return s.skill>=92;}).length>=3;}],
  ["mor90","天天想上班","20 人以上且平均士氣 90",function(){return G.staff.length>=20&&avgMorale()>=90;}],["opt10","大家都是股東","發出 10 份股票選擇權",function(){return (G.stats.options||0)>=10;}],["remote10","在哪都能上班","有 10 位遠端員工",function(){return G.staff.filter(function(s){return s.remote;}).length>=10;}],["cul3","制度建立","同時推行 3 個制度",function(){return Object.keys(G.progs).length>=3;}],["culx","鮮明的文化","任一項文化達到 85 或低於 15",function(){return CULT_KEYS.some(function(k){return G.cul[k]>=85||G.cul[k]<=15;});}],
  ["c50","接案王","完成 50 個外包案",function(){return G.stats.contracts>=50;}],["c200","外包之神","完成 200 個外包案",function(){return G.stats.contracts>=200;}],["cl1","老主顧","一位客戶信任達到 80",function(){return G.clients.some(function(c){return c.trust>=80;});}],["cl8","人脈廣闊","8 位客戶信任 60 以上",function(){return G.clients.filter(function(c){return c.trust>=60;}).length>=8;}],["bid5","投標高手","得標 5 次",function(){return (G.stats.bidWon||0)>=5;}],["maint5","穩定現金流","同時有 5 份維護合約",function(){return G.clients.filter(function(c){return c.maint;}).length>=5;}],
  ["ind1","產業專家","任一產業經驗達到 80",function(){return IND_KEYS.some(function(k){return (G.ind[k]||0)>=80;});}],["indall","百工百業","每個產業經驗都有 20",function(){return IND_BASE.every(function(k){return (G.ind[k]||0)>=20;});}],["mega1","戰略夥伴","完成一個戰略級專案",function(){return (G.stats.mega||0)>=1;}],["mega5","國家隊","完成 5 個戰略級專案",function(){return (G.stats.mega||0)>=5;}],
  ["p10","多產公司","推出 10 款產品",function(){return G.stats.products>=10;}],["p30","產品工廠","推出 30 款產品",function(){return G.stats.products>=30;}],["cat10","跨界高手","推出過 10 種產品類型",function(){return Object.keys(G.stats.cats).length>=10;}],["cat22","無所不做","所有產品類型都推出過",function(){return CAT_KEYS.every(function(c){return G.stats.cats[c];});}],["classic","長青樹","有一款產品成為經典",function(){return liveProducts().some(function(p){return phaseOf(p)==="經典";});}],["u10m","千萬用戶","單一產品使用者破 1,000 萬",function(){return G.stats.maxUsers>=1e7;}],
  ["syn4","生態系","一款產品有 3 種以上的互相加成",function(){return liveProducts().some(function(p){return synergy(p)>=.16;});}],["plat1","開放平台","把產品開放給開發者",function(){return liveProducts().some(function(p){return p.open;});}],["dev500","開發者大會","平台有 200 位外部開發者",function(){return liveProducts().some(function(p){return p.open&&p.open.devs>=200;});}],["clean","乾淨的程式碼","5 款以上產品且技術債都低於 25",function(){var l=liveProducts();return l.length>=5&&l.every(function(p){return p.debt<25;});}],["oss","開源貢獻者","把一款產品開源",function(){return (G.stats.oss||0)>=1;}],["dev3","到處都能用","一款產品支援 3 種裝置",function(){return G.products.some(function(p){return (p.devs||[]).length>=3;});}],
  ["r15","學霸","完成 15 項研究",function(){return Object.keys(G.research.done).length>=15;}],["r30","科技狂人","完成 30 項研究",function(){return Object.keys(G.research.done).length>=30;}],["spec3","走出自己的路","選滿 3 項專精",function(){return specCount()>=SPEC_MAX;}],["quantum","量子躍遷","完成「量子運算」",function(){return done("quantum");}],["space","飛向太空","推出衛星通訊產品",function(){return !!G.stats.cats.sat;}],["pat1","發明家","擁有第一項專利",function(){return ownPatents()>=1;}],["pat10","專利牆","擁有 10 項專利",function(){return ownPatents()>=10;}],["patopen","分享知識","公開一項專利",function(){return (G.stats.openPat||0)>=1;}],["std1","制定標準","推動一項產業標準",function(){return (G.stats.standards||0)>=1;}],
  ["era3","跨越時代","經歷 3 個科技時代",function(){return (G.stats.eras||0)>=2;}],["era6","時代的見證者","經歷 6 個科技時代",function(){return (G.stats.eras||0)>=5;}],["crisis1","度過寒冬","撐過一次金融危機",function(){return (G.stats.crisisN||0)>=1&&G.econ.k!=="crisis";}],["pr5","危機處理專家","處理過 5 次公關危機",function(){return (G.stats.crisis||0)>=5;}],["reg","守法公民","所有法規合規度 70 以上",function(){return G.stage>=2&&REG_KEYS.every(function(k){return regOf(k).comp>=70;});}],
  ["w1","走出台灣","進入第一個海外市場",function(){return countryCount()>=1;}],["w5","五國佈局","同時在 5 個海外市場營運",function(){return countryCount()>=5;}],["w11","世界地圖","進入所有海外市場",function(){return countryCount()>=COUNTRY_KEYS.length-1;}],["ov50","世界公司","海外收入占一半以上",function(){return overseasShare()>=.5;}],["site1","第二個家","設立第一個據點",function(){return G.sites.length>=1;}],["site6","據點遍布","同時有 6 個據點",function(){return G.sites.length>=6;}],["sun","日不落公司","據點涵蓋三個時區帶",function(){return sunCover()>=3;}],["loc100","入鄉隨俗","一個國家在地化達到 100",function(){return worldList().some(function(c){return G.world[c].loc>=100;});}],
  ["m10m","月入千萬","單月收入達 $10,000,000",function(){return G.stats.revenueBest>=1e7;}],["m50m","月入五千萬","單月收入達 $50,000,000",function(){return G.stats.revenueBest>=5e7;}],["cash1b","十億現金","帳上現金達 $1B",function(){return G.money>=1e9;}],["val1b","獨角獸","估值達 $1B",function(){return valuation()>=1e9;}],["credit","信用良好","信用評等 A+",function(){return creditOf()==="A+";}],["stk3","三倍股","股價是上市價的 3 倍",function(){return G.stock&&G.stock.p>=G.stock.ipo*3;}],["beat4","打敗預期","財報 4 次高於預期",function(){return (G.stats.beat||0)>=4;}],["divi","股東最愛","發放過股利",function(){return (G.stats.div||0)>0;}],["inv90","投資人的寵兒","投資人滿意度 85",function(){return G.invs.length&&invSat()>=85;}],
  ["sub1","集團化","擁有一家子公司",function(){return (G.stats.subs||0)>=1;}],["sub5","企業集團","同時有 5 家子公司",function(){return G.subs.length>=5;}],["spin","分拆上市","一家子公司獨立上市",function(){return (G.stats.spin||0)>=1;}],["ma1","第一次併購","併購一家公司",function(){return (G.stats.ma||0)>=1;}],["ma5","併購專家","併購 5 家公司",function(){return (G.stats.ma||0)>=5;}],["inno1","內部創業","內部創業團隊推出產品",function(){return (G.stats.inno||0)>=1;}],["fact","自己的工廠","自建工廠",function(){return G.sup.fact==="own";}],["auto3","熄燈工廠","工廠全自動化",function(){return G.sup.auto>=3;}],["suit","法庭常勝軍","贏得 2 場官司",function(){return (G.stats.wonSuit||0)>=2;}],
  ["trust80","值得信賴","品牌信任度 80",function(){return G.bdim.trust>=80;}],["like80","人見人愛","品牌好感度 80",function(){return G.bdim.like>=80;}],["pro80","業界權威","品牌專業度 80",function(){return G.bdim.pro>=80;}],["lux70","精品之路","精品感 70",function(){return G.bdim.lux>=70;}],["soc80","好公民","社會形象 80",function(){return G.bdim.soc>=80;}],["fans","粉絲百萬","粉絲達 1,000,000",function(){return G.fans>=1e6;}],["posi","找到自己","確立公司定位",function(){return !!G.posi;}],["award","得獎公司","拿下年度科技大獎",function(){return (G.stats.award||0)>=1;}],
  ["f2","往上長","有第 2 層樓",function(){return G.floors>=2;}],["f4","整棟都是我們的","蓋滿 4 層樓",function(){return G.floors>=4;}],["museum","記得來時路","蓋好公司博物館",function(){return roomsOf("museum").length>0;}],["deco20","佈置達人","擺設 20 件裝飾",function(){return decoCount()>=20;}],["os80","夢想辦公室","辦公室分數 80",function(){return officeScore().total>=80;}],
  ["y5","五週年","公司滿 5 年",function(){return G.year>=6;}],["y10","十週年","公司滿 10 年",function(){return G.year>=11;}],["y20","二十週年","公司滿 20 年",function(){return G.year>=21;}],["char3","好朋友","3 位角色成為好夥伴",function(){return CHAR_KEYS.filter(function(k){return charRel(k)>=70;}).length>=3;}],["chain3","有故事的公司","走完 3 段連續事件",function(){return (G.stats.chains||0)>=3;}],["ygoal5","說到做到","達成 5 個年度目標",function(){return (G.stats.ygoal||0)>=5;}],["heir","後繼有人","培養好接班人",function(){return G.heir&&G.heir.left<=0;}],
  ["h_zero","歸零再起","帳上剩不到 $500 還活著",function(){return G.money>=0&&G.money<500&&G.day>60;},1],["h_flop","勇敢失敗","推出評分低於 3 的產品",function(){return G.products.some(function(p){return p.score<3;});},1],["h_debt","技術地獄","有產品技術債達到 95",function(){return liveProducts().some(function(p){return p.debt>=95;});},1],["h_solo","兩人公司","第 2 年後員工只有 2 人以下",function(){return G.year>=2&&G.staff.length<=2;},1],["h_cat","貓派公司","5 位員工的興趣都是養貓",function(){return G.staff.filter(function(s){return s.hobby===5;}).length>=5;},1],["h_night","燈火通明","爆肝模式下平均士氣還有 70",function(){return G.policy.hours===2&&avgMorale()>=70&&G.staff.length>=8;},1],["h_enemy","全世界都是敵人","3 家對手跟你關係低於 −30",function(){return G.rivals.filter(function(r){return r.rel<=-30;}).length>=3;},1],["h_peace","以和為貴","3 家對手跟你關係 40 以上",function(){return G.rivals.filter(function(r){return r.rel>=40;}).length>=3;},1]
];
ACH2.forEach(function(a){ACH.push([a[0],a[1],a[2],a[4]?1:0]);});
function checkAch2(){ACH2.forEach(function(a){if(!G.ach[a[0]]){var ok=false;try{ok=a[3]();}catch(e){}if(ok)unlock(a[0]);}});}

/* ================= 結局與總分 ================= */
function endingOf(){for(var i=0;i<ENDINGS.length;i++){var ok=false;try{ok=ENDINGS[i].t();}catch(e){}if(ok)return ENDINGS[i];}return ENDINGS[ENDINGS.length-1];}
/* 九個面向，各 0～100 */
function scoreParts(){
  return [["企業價值",clamp(Math.log(Math.max(1,valuation())/1e4)/Math.LN10*18,0,100)],["產品影響力",clamp(G.stats.bestScore*6+Math.log(Math.max(1,G.stats.maxUsers))/Math.LN10*7,0,100)],["員工幸福度",avgMorale()],["客戶滿意度",clamp((G.sat==null?.7:G.sat)*50+(G.clients.length?sum(G.clients,function(c){return c.trust;})/G.clients.length*.5:20),0,100)],
    ["創新與科技",clamp(Object.keys(G.research.done).length*1.2+ownPatents()*3+(G.stats.standards||0)*8,0,100)],["全球覆蓋",clamp(countryCount()*6+overseasShare()*60+G.sites.length*3,0,100)],["社會影響",clamp((G.bdim.soc+G.bdim.trust)/2,0,100)],["公司文化",clamp(orgScore()*.6+G.staff.length*.2+(G.hall.length+Object.keys(G.progs).length)*3,0,100)],["財務健康",clamp({"A+":100,A:85,B:62,C:38,D:12}[creditOf()]+(profitAvg()>0?0:-15),0,100)]];
}
function finalScore(){var s=scoreParts(),v=sum(s,function(x){return x[1];})/s.length*10;return Math.round(v*({easy:.9,normal:1,hard:1.15}[G.diff]||1)*(G.over==="bankrupt"?.6:1)+Object.keys(G.ach).length*2);}
function setHeir(id){var s=findStaff(id);if(!s)return "";if(G.stage<3)return "大型企業才需要接班計畫";if(s.skill<65)return "能力要 65 以上";G.heir={id:id,name:s.name,left:336};s.mor=clamp(s.mor+15,0,100);chron(s.name+" 成為接班人","people");return "";}
function retireBlock(){return !G.heir?"要先指定接班人":G.heir.left>0?"接班人還要 "+Math.ceil(G.heir.left/28)+" 個月才準備好":"";}
function retireFounder(){var e=retireBlock();if(e)return e;G.flags.retired=G.year;chron("創辦人退休，把公司交給 "+G.heir.name,"stage");G.over="retired";G.queue.push({type:"over"});return "";}
/* 交棒後繼續：接班人成為新的領導者 */
function carryOn(){if(G.over!=="retired")return;G.over=false;G.stats.gen=(G.stats.gen||1)+1;var s=findStaff(G.heir&&G.heir.id);if(s){G.leader=s.name;chron(s.name+" 成為第 "+G.stats.gen+" 代領導者","people");leaveCompany(s,"升任執行長");}G.heir=null;mor(6);G.bdim.trust=clamp(G.bdim.trust+4,0,100);}

/* ================= 劇本與開局 ================= */
function scenOf(){return G.scen?SCENARIOS.filter(function(s){return s.id===G.scen.id;})[0]:null;}
var _newGame=newGame,MAIN_SEED=0;
newGame=function(opt){
  opt=opt||{};memoClear();MAIN_SEED=opt.seed||(Date.now()%2000000000);
    var S=opt.scen?SCENARIOS.filter(function(s){return s.id===opt.scen;})[0]:null;
    opt.seed=MAIN_SEED;_newGame(opt);G.v=SAVE_VER;G.seed=opt.seed;G.mode=MODES[opt.mode]?opt.mode:"normal";G.season=opt.season||null;G.era.left=eraDays(G);G.mods=(opt.mods||[]).slice();
    G.rivals.forEach(fillRival);G.staff.concat(G.cands).forEach(fillStaff);G.offers.forEach(function(o){if(!o.term)dressOffer(o);});
    CHAR_KEYS.forEach(function(k){G.chars[k]=k==="cofound"?55:30;});
    if(opt.cust){G.cust=opt.cust;memoClear();}
    if(modeOf().rival)G.rivals.forEach(function(r){CAT_KEYS.forEach(function(c){r.str[c]+=modeOf().rival;});});
    var st=opt.style;if(st==="design")G.bdim.like+=8;if(st==="sales")charAdd("client",15);if(st==="serial")charAdd("mentor",20);if(st==="star"){G.bdim.like+=6;G.fans=8000;}if(st==="exco")excoStart();
    if(opt.legacy){var L=Math.min(5,opt.legacy.n||0);G.legacy=L;if(L){G.money+=8000*L;G.rep=clamp(G.rep+L,0,100);G.bdim.trust+=L*2;if(L>=2)G.research.done[G.research.done.agile?"qa":"agile"]=true;if(L>=4)G.research.done.design=true;chron("第 "+(L+1)+" 次創業，帶著上一代的經驗","stage");}}
    if(S)applyScenario(S);
    if(opt.sand&&G.mode==="sandbox"){var q=opt.sand;if(q.money)G.money=q.money;if(q.stage){G.stage=clamp(q.stage,0,STAGES.length-1);SP.gift();G.floors=G.stage>=7?4:G.stage>=5?3:G.stage>=3?2:1;G.loanMax=STAGES[G.stage].loan;G.rep=clamp(20+G.stage*9,0,90);G.brand=clamp(10+G.stage*9,0,90);if(G.stage>=4)initStock();}if(q.fl>4)G.flags.towGift=Math.min(30,Math.floor(q.fl));if(q.tech)RES_KEYS.forEach(function(k){if(!RESEARCH[k].spec)G.research.done[k]=true;});if(q.era)G.era.i=clamp(q.era,0,ERAS.length-1);if(q.econ&&ECON[q.econ])G.econ.k=q.econ;refreshCands();}
    chron("「"+G.name+"」成立，"+G.staff.map(function(s){return s.name;}).join("、")+"一起出發","stage");
    seedCands();makeYearGoals();assignSeats();memoClear();
  return G;
};
/* 離職創業：帶著一位老客戶和他的第一個案子，也得罪了老東家 */
function excoStart(){
  G.research.done.agile=true;
  var o=G.offers[0],c=addClient(o?o.client:clientName(0),0),r=pick(G.rivals);
  c.trust=70;c.sat=80;c.done=3;c.maint={m:800,left:12};
  if(o){o.tpl="system";o.name="舊系統維護";o.need={tech:projTotal(o)};}      // 兩位工程師做得來的案子
  if(r){r.rel=-35;G.flags.exco=r.name;}
}
function excoRival(){var n=G.flags.exco;return n&&G.year<=2?G.rivals.filter(function(r){return r.name===n&&!r.pact;})[0]:null;}
/* 團隊少了工程師或設計師時，第一批應徵者一定找得到人 */
function seedCands(){
  ["eng","des"].forEach(function(r){
    if(staffOf(r).length||G.cands.some(function(c){return c.role===r;}))return;
    var c=newStaff(r,irand(38,46),{age:irand(22,32)});c.id=-(G.cands.length+1)-G.day*20;G.cands.push(c);
  });
}
function applyScenario(S){
  var q=S.set;G.scen={id:S.id,st:"on"};
  (q.res||[]).forEach(function(k){G.research.done[k]=true;});
  if(q.stage){G.stage=q.stage;G.loanMax=STAGES[q.stage].loan;}if(q.money!=null)G.money=q.money;if(q.rep!=null)G.rep=q.rep;if(q.brand!=null)G.brand=q.brand;if(q.trust!=null)G.bdim.trust=q.trust;if(q.equity)G.equity=q.equity;if(q.econ){G.econ.k=q.econ;G.econ.left=q.econ==="crisis"?300:400;}if(q.era!=null)G.era.i=q.era;if(q.cap)G.flags.cap=q.cap;if(q.noOT)G.flags.noOT=1;if(q.minPerk){G.flags.minPerk=q.minPerk;G.policy.perks=q.minPerk;}if(q.global)G.flags.world=1;if(q.homeCut)G.homeCut=q.homeCut;
  if(q.skill)G.staff.forEach(function(s){s.skill=clamp(s.skill+q.skill,1,95);s.pot=clamp(Math.max(s.pot,s.skill+10),s.skill,98);});
  // 一開始就有規模的公司，租的是現成的辦公大樓
  if(q.stage>=1)SP.lease(q.stage>=2?{M2:["open",1],L2:["boss",1],M3:["open",1],T2:["dev",1],T3:["studio",1],L3:["meeting",1],L1:["lab",1],M4:["open",2]}:{M2:["open",1],L2:["boss",1],M3:["open",1]});
  var want=q.staff||0,mix=["eng","des","eng","sal","mkt","sup"],i=0;while(G.staff.length<want){var s=newStaff(mix[i++%mix.length],q.old?irand(38,52):irand(36,56),{age:q.old?irand(38,52):irand(24,36)});s.mor=72;if(q.old)s.pot=Math.min(s.pot,s.skill+8);G.staff.push(s);}
  if(q.failed||q.debt||q.global||S.id==="hwdream"){var L={id:G.nextPid++,name:q.failed?"泡泡圈":q.debt?"老管家":S.id==="hwdream"?"白日夢音箱":"小光筆記",cat:S.id==="hwdream"?"hw":"tool",aud:"work",size:1,score:q.failed?3.8:6.2,users:q.failed?300:4000,fresh:q.debt?35:75,launched:-200,rev:0,revM:0,hype:0,updates:2,status:"live",peak:5000,quality:50};fillProduct(L);if(q.debt)L.debt=70;G.products.push(L);G.stats.products=1;}
  if(q.rivalAi)G.rivals.forEach(function(r){r.str.ai=Math.max(r.str.ai,6.6);});
  if(q.inv)for(i=0;i<q.inv;i++)addInvestor(.25,i?"short":"growth");
  G.flags.angel=q.inv?1:G.flags.angel;chron("劇本「"+S.name+"」："+S.d,"stage");refreshCands();assignSeats();
}
function checkScenario(monthEnd){
  var S=scenOf();if(!S||G.scen.st!=="on")return;
  if(monthEnd&&G.year>S.limit){var ok=false;try{ok=S.test();}catch(e){}G.scen.st=ok?"win":"fail";}
  else if(!S.atEnd&&monthEnd){var w=false;try{w=S.test();}catch(e){}if(w)G.scen.st="win";}
  if(G.scen.st!=="on"){chron("劇本「"+S.name+"」"+(G.scen.st==="win"?"完成！":"沒有達成"),"stage");G.queue.push({type:"scen",win:G.scen.st==="win",id:S.id});HOOK.scen&&HOOK.scen(S.id,G.scen.st==="win");}
}

/* ================= 自動化：每項都能單獨開關，花錢的共用每月上限 ================= */
var AUTO={mgr:"自動指派主管",hire:"有空位時自動補人",train:"自動送潛力高的人上課",offer:"自動接做得完的外包案",update:"產品舊了自動做更新",research:"自動排下一項研究",care:"自動加薪留人",loan:"有餘錢時自動還款"};
function autoSpend(v){var A=G.auto;if(A.cap&&A.used+v>A.cap||G.money<v+monthlyWages()*1.2)return false;A.used+=v;return true;}
function autoNote(t){G.autoLog.unshift({d:G.day,t:t});if(G.autoLog.length>12)G.autoLog.pop();}
function autoDay(){
  var A=G.auto;
  if(A.mgr)ROLE_KEYS.forEach(function(r){if(mgrOf(r)||staffOf(r).length<5)return;var s=staffOf(r).filter(function(x){return x.skill>=45;}).sort(function(a,b){return (b.skill+(has(b,"leader")?15:0))-(a.skill+(has(a,"leader")?15:0));})[0];if(s){promote(r,s.id);autoNote(s.name+" 升任"+ROLES[r].name+"主管");}});
  if(A.research&&!G.research.cur&&roomsOf("lab").length){var k=RES_KEYS.filter(function(x){return !RESEARCH[x].spec&&!canResearch(x);}).sort(function(a,b){return RESEARCH[a].cost-RESEARCH[b].cost;})[0];if(k){G.research.cur=k;autoNote("開始研究「"+RESEARCH[k].name+"」");}}
  if(A.update)liveProducts().forEach(function(p){if(p.score<4.5||G.projects.some(function(q){return q.pid===p.id;}))return;var t=p.debt>55?"refac":p.fresh<50?"big":null;if(t){startUpdate(p.id,t);autoNote("「"+p.name+"」排入"+UPD[t].name);}});
  if(A.offer)G.offers.slice().forEach(function(o){if(o.bid||o.rush||offerBlock(o,!!o.pitch))return;var ok=Object.keys(o.need).every(function(t){var out=sum(G.staff,function(s){return ROLES[s.role].out===t&&present(s)?staffRate(s)*480*.71:0;}),b=sum(G.projects,function(p){return p.kind==="contract"?Math.max(0,needLeft(p,t)):0;});return out>0&&(b+o.need[t])/out*1.35<o.days;});if(ok){if(o.pitch){autoNote(autoPitch(o)==="lost"?"「"+o.client+"」比稿沒選上":"比稿拿下「"+o.client+"」的"+o.name);return;}acceptOffer(o.id);autoNote("接下「"+o.client+"」的"+o.name);}});
  if(G.dow!==0)return;
  if(A.hire&&totalSeats()>seatedStaff().length&&!hireCapped()){var need=ROLE_BASE.slice().sort(function(a,b){var w={eng:.38,des:.24,sal:.12,mkt:.12,sup:.14};return staffOf(a).length/w[a]-staffOf(b).length/w[b];})[0],c=G.cands.filter(function(x){return x.role===need;}).sort(function(a,b){return (b.skill+b.pot*.3)/b.wage-(a.skill+a.pot*.3)/a.wage;})[0];if(c&&profitAvg()>c.wage*2&&autoSpend(hireFee(c))){hire(c.id);autoNote("錄取"+ROLES[need].name+" "+c.name);}}
  if(A.train){var s=G.staff.filter(function(x){return !x.train&&x.pot-x.skill>=10&&present(x);}).sort(function(a,b){return (b.pot-b.skill)-(a.pot-a.skill);})[0];if(s&&autoSpend(trainCost(s))){sendTrain(s.id);autoNote("送 "+s.name+" 去上課");}}
  if(A.care){var u=G.staff.filter(function(x){return x.wage<fairWage(x.skill)*.88&&x.mor<60&&G.day-x.raise>=MONTH_DAYS;}).sort(function(a,b){return b.skill-a.skill;})[0];if(u&&profitAvg()>0){giveRaise(u.id);autoNote("幫 "+u.name+" 加薪");}}
  if(A.loan&&G.loan>0&&G.money>monthlyWages()*4){var r=Math.min(G.loan,G.money-monthlyWages()*3);if(r>0){repayLoan(Math.round(r));autoNote("還款 "+fmtMoney(r));}}
}
function hireCapped(){return G.flags.cap&&G.staff.length>=G.flags.cap;}

/* ================= 顧問：每則都有原因、影響與可以去的分頁 ================= */
function advisors(){
  var out=[],p=profitAvg(),rw=runway(),tc=topClientShare(),pt=portfolioTip(),B=bestLive();
  function add(who,t,why,eff,tab,lv){out.push({who:who,t:t,why:why,eff:eff,tab:tab,lv:lv||1});}
  if(rw<4)add("財務長","現金只夠撐約 "+Math.max(0,rw).toFixed(1)+" 個月","最近三個月平均每月虧 "+fmtMoney(-p),"減少開銷或接短期案，避免倒閉","money",3);
  if(G.econ.next&&(G.econ.next==="slow"||G.econ.next==="crisis"))add("財務長","景氣可能轉差，先留現金","預測下一期是「"+ECON[G.econ.next].name+"」","撐過之後可以便宜併購","money",2);
  if(G.stage>=2&&cov("fin")<.4)add("財務長","該請財務人員了","目前財務覆蓋只有 "+pct(cov("fin")),"利息與稅金最多 −20%","staff",1);
  if(tc[1]>.45&&G.stats.contracts>6)add("營運長","太依賴「"+tc[0].name+"」","占外包收入 "+pct(tc[1]),"分散客戶，避免一次少一大塊","client",2);
  var nm=ROLE_KEYS.filter(function(r){return staffOf(r).length>=7&&!mgrOf(r);})[0];if(nm)add("人資長",ROLES[nm].name+"部門需要主管","已經 "+staffOf(nm).length+" 人，沒有人帶","該部門產出最多 +11%","org",2);
  if(bureau()>22)add("人資長","公司開始有官僚味","層級分數 "+Math.round(bureau()),"補營運、高管或研究「知識管理」","org",1);
  var gone=G.staff.filter(function(s){return s.mor<42;});if(gone.length)add("人資長",gone.length+" 位同事想離開","士氣低於 42，最低的是 "+gone.sort(function(a,b){return a.mor-b.mor;})[0].name,"加薪、休息或調整加班","staff",2);
  if(pt)add("產品長","產品組合太集中",pt,"開發不同類型，風險更低","prod",1);
  var db=liveProducts().filter(function(x){return x.debt>45;})[0];if(db)add("產品長","「"+db.name+"」該重構了","技術債 "+Math.round(db.debt),"減少當機與流失","prod",2);
  if(G.era.warn&&!liveProducts().some(function(x){return ERAS[G.era.next].hot.indexOf(x.cat)>=0;}))add("策略長","快進入「"+ERAS[G.era.next].name+"」時代","目前沒有相關產品","相關產品市場 +18%","market",2);
  if(G.stage>=2&&patentable().length>=2)add("研究長","有 "+patentable().length+" 項技術可以申請專利","還沒有保護","每月授權收入、官司籌碼","lab",1);
  if(worldOpen()&&!countryCount()&&B)add("策略長","可以走向海外了","「"+B.name+"」在國內有 "+fmtNum(B.users)+" 位使用者","從新加坡或日本上架開始","world",1);
  var rg=REG_KEYS.filter(function(k){var r=regOf(k);return r.lv>0&&r.comp<40&&regHot(k)>.6;})[0];if(rg&&G.stage>=1)add("法務長","「"+REGS[rg].name+"」合規不足","合規度 "+Math.round(regOf(rg).comp),"降低罰款機率","market",2);
  if(hasHw()&&!G.sup.alt&&G.stage>=2)add("營運長","沒有備用供應商","主要供應商準時率 "+pct(supOf(G.sup.main).rel),"斷貨影響 −25%","market",1);
  if(G.stage>=5&&G.floors<FLOORS.length-1&&!floorBlock()&&totalSeats()-seatedStaff().length<4)add("營運長","座位快滿了，可以加蓋樓層","剩 "+(totalSeats()-seatedStaff().length)+" 個座位","多一整層房間","office",1);
  return out.sort(function(a,b){return b.lv-a.lv;});
}

/* ================= 天氣 ================= */
var WX={sun:"晴",cloud:"多雲",rain:"下雨",wind:"有風",cold:"寒流",storm:"豪雨"};
function rollWeather(){var m=G.month,w=m>=6&&m<=9?{sun:4,cloud:2,rain:2,storm:.7}:m>=12||m<=2?{sun:2,cloud:3,rain:1.5,cold:1.6}:{sun:3.5,cloud:2.4,rain:1.6,wind:1};G.wx=wpick(Object.keys(w),function(k){return w[k];});if(G.wx==="sun"&&G.dow<5&&chance(.3))mor(.4);}

/* ================= 每天、每月、每季、每年：由 core.js 呼叫 ================= */
function extDay(wk){
  tickEcon();tickGev();tickClients();tickProducts();tickWorld();tickSites();tickPatents();tickInno();tickBrand();tickStock();tickChains();
  if(G.heir&&G.heir.left>0){G.heir.left--;if(G.heir.left===0){HOOK.log(G.heir.name+" 準備好接班了","good");var h=findStaff(G.heir.id);if(h)h.skill=Math.min(99,h.skill+5);}}
  // 研究員
  if(wk){var rs=sum(G.staff,function(s){return s.role==="res"&&present(s)?staffRate(s)*480*.045:0;});if(rs)G.research.rp+=rs;}
  if(G.innoPts){G.research.rp+=G.innoPts;G.innoPts=0;}
  if(G.ma.length&&G.day%84===0||G.stage>=3&&!G.ma.length&&chance(.02))newMA();
  if(G.day>40&&G.day-(G.flags.charD||0)>=45&&chance(.025*(modeOf().ev||1))){G.flags.charD=G.day;G.queue.push({type:"event",ev:charEvent()});}
  if(G.flags.noOT&&G.policy.hours)G.policy.hours=0;if(G.flags.minPerk&&G.policy.perks<G.flags.minPerk)G.policy.perks=G.flags.minPerk;
  rollWeather();autoDay();memoClear();
}
/* 月結之前：把各系統的收支記進這個月 */
function extMonthPre(){
  monthClients();monthWorld();monthSubs();monthSupply();
  var pat=Math.round(patentIncome());if(pat)addMoney(pat,"license");
  var pc=progCost();if(pc)addMoney(-pc,"perks");var fr=floorRent();if(fr)addMoney(-fr,"rent");
  if(G.stage>=2){var f=G.fin.cur,pf=0;Object.keys(f).forEach(function(k){if(["invest","stage","ma","div","site"].concat(CAPEX_KEYS).indexOf(k)<0)pf+=f[k];});pf-=monthlyWages()+rentNow()+upkeepMonthly()+perksMonthly();if(pf>0)addMoney(-Math.round(pf*taxRate()),"tax");}
}
function extMonth(inc,exp){
  G.exp3.push(Math.round(inc-exp));if(G.exp3.length>3)G.exp3.shift();G.stats.profit=(G.stats.profit||0)+Math.round(inc-exp);
  monthInvestors();monthRivals();monthRegs();monthCrisis();tickCulture();monthPosition();
  G.auto.used=0;checkYearGoals(G.month===12);checkAch2();
}
function extQuarter(){quarterReport();}
function extYear(){
  if(G.week&&G.year>weekInfo(G.week.t).years)G.queue.push({type:"week"});
  var o=lastYearSum();chron("第 "+(G.year-1)+" 年結束：員工 "+G.staff.length+" 人，全年收入約 "+fmtMoney(o),"stage");makeYearGoals();
  if([5,10,15,20,30].indexOf(G.year-1)>=0){HOOK.log("公司 "+(G.year-1)+" 週年快樂！","good");mor(8);}
}
function lastYearSum(){return sum(G.hist.slice(-12),function(h){return h.inc;});}

/* ================= 分享碼：簡單的 base64＋檢查碼，離線也能用 ================= */
function crc(s){var h=5381;for(var i=0;i<s.length;i++)h=(h*33^s.charCodeAt(i))>>>0;return h.toString(36);}
function b64(s){var u=unescape(encodeURIComponent(s));if(typeof btoa==="function")return btoa(u);return Buffer.from(u,"binary").toString("base64");}
function unb64(s){var u=typeof atob==="function"?atob(s):Buffer.from(s,"base64").toString("binary");return decodeURIComponent(escape(u));}
function makeCode(kind,o){var s=JSON.stringify(o),b=b64(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");return "SUNNY-"+kind+"-"+crc(s)+"-"+b;}
function readCode(code){
  var m=/^SUNNY-([A-Z]+)-([0-9a-z]+)-(.+)$/.exec(String(code||"").replace(/\s/g,""));if(!m||m[3].length>60000)return null;
  try{var b=m[3].replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";var s=unb64(b);if(crc(s)!==m[2])return null;return {kind:m[1],data:JSON.parse(s)};}catch(e){return null;}
}
/* 公司名片：別人匯入後可以參觀、比較 */
function companyCard(){return {v:1,name:G.name,color:G.color,year:G.year,month:G.month,stage:G.stage,mode:G.mode,diff:G.diff,staff:G.staff.length,val:Math.round(valuation()),users:Math.round(totalUsers()),best:G.stats.bestScore,score:finalScore(),mor:Math.round(avgMorale()),countries:countryCount(),posi:G.posi,ach:Object.keys(G.ach).length,seed:G.seed||0,
  products:liveProducts().slice(0,6).map(function(p){return [p.name,p.cat,p.score,Math.round(p.users)];}),rooms:floorKeys(1).map(function(k){var P=PLOTS[k];return G.rooms[k]?[k,G.rooms[k].type,Math.max(1,Math.round(roomPow(k))),P.x,P.y,P.w,P.h]:null;}).filter(Boolean),end:G.over||""};}
/* 本週挑戰：同一週每個人拿到同樣的種子與規則 */
function weekInfo(t){
  var d=new Date(t||Date.now()),day=(d.getDay()+6)%7,mon=new Date(d.getFullYear(),d.getMonth(),d.getDate()-day),w=Math.round(Date.UTC(mon.getFullYear(),mon.getMonth(),mon.getDate())/6048e5),L=[{k:"cash",n:"帳上現金最多",f:function(){return Math.round(G.money-G.loan);}},{k:"prod",n:"產品最高評分",f:function(){return Math.round(G.stats.bestScore*10)*1000+Math.min(999,Math.round(G.brand*10));}},{k:"happy",n:"員工最幸福",f:function(){return Math.round(avgMorale()*G.staff.length);}},{k:"val",n:"公司估值最高",f:function(){return Math.round(valuation());}},{k:"client",n:"完成最多外包案",f:function(){return G.stats.contracts*100+Math.round(G.rep);}}];
  var st=Object.keys(START_STYLES),g=L[w%L.length];if(w<=2973)st=st.slice(0,5);/* 2026/12/21 那週以前只有五種背景，進行中的挑戰不換 */return {id:w,seed:w*7919%2000000000,style:st[w%st.length],season:SEASONS[w%SEASONS.length].id,goal:g,years:2};
}

/* ================= 模組：只收資料，不執行任何程式碼 ================= */
var MOD_TPL={sunnymod:1,name:"我的模組",author:"你的名字",desc:"一句話介紹",products:[{id:"pet",name:"寵物科技",like:"tool",base:12000,arpu:0.09,pts:1.1,decay:0.2,desc:"會講話的項圈"}],clients:["貓咪旅館","夜市聯盟"],techs:[{id:"petlab",name:"寵物行為學",cost:180,need:["agile"],desc:"讓毛小孩聽得懂"}],rivals:[{name:"喵星集團",color:"#c98a6a",val:3000000,best:["game","social"]}],events:[{title:"辦公室來了一隻貓",text:"牠直接睡在鍵盤上。",choices:[{t:"收編",msg:"全公司都很開心",mor:6},{t:"送去收容所",msg:"大家有點難過",mor:-4}]}],mode:{revenue:1,cost:1}};
function modCheck(m){
  var e=[];function str(v,n,max){if(typeof v!=="string"||!v.trim()||v.length>max){e.push(n+" 要是 1～"+max+" 個字");return false;}return true;}function num(v,n,a,b){if(typeof v!=="number"||!isFinite(v)||v<a||v>b){e.push(n+" 要在 "+a+"～"+b+" 之間");return false;}return true;}
  if(!m||typeof m!=="object"||m.sunnymod!==1)return ["這不是白日夢想家的模組（缺少 \"sunnymod\": 1）"];
  str(m.name,"模組名稱",20);if(JSON.stringify(m).length>40000)e.push("模組太大（上限 40,000 字）");
  function arr(k,max){if(m[k]==null)return [];if(!Array.isArray(m[k])||m[k].length>max){e.push(k+" 最多 "+max+" 筆");return [];}return m[k];}
  function id(v,n){if(!/^[a-z][a-z0-9]{1,11}$/.test(v||"")){e.push(n+" 的 id 要是 2～12 個小寫英數字");return false;}return true;}
  arr("products",6).forEach(function(p,i){var n="產品 "+(i+1);if(!p)return e.push(n+" 是空的");id(p.id,n);str(p.name,n+" 名稱",8);if(CAT_BASE.indexOf(p.like)<0)e.push(n+" 的 like 要是 "+CAT_BASE.join("、")+" 其中之一");num(p.base,n+" base",100,60000);num(p.arpu,n+" arpu",.005,8);num(p.pts,n+" pts",.5,4);num(p.decay,n+" decay",.05,.6);if(p.base*p.arpu>2600)e.push(n+" 的 base × arpu 不能超過 2,600，不然會太好賺");});
  arr("clients",20).forEach(function(c,i){str(c,"客戶 "+(i+1),8);});
  arr("techs",8).forEach(function(t,i){var n="科技 "+(i+1);if(!t)return e.push(n+" 是空的");id(t.id,n);str(t.name,n+" 名稱",10);num(t.cost,n+" cost",20,8000);if(t.need&&(!Array.isArray(t.need)||t.need.some(function(x){return !RESEARCH[x];})))e.push(n+" 的 need 有不存在的科技");});
  arr("rivals",3).forEach(function(r,i){var n="對手 "+(i+1);if(!r)return e.push(n+" 是空的");str(r.name,n+" 名稱",8);if(!/^#[0-9a-fA-F]{6}$/.test(r.color||""))e.push(n+" 的 color 要像 #c98a6a");num(r.val,n+" val",1e5,1e8);});
  arr("events",20).forEach(function(v,i){var n="事件 "+(i+1);if(!v)return e.push(n+" 是空的");str(v.title,n+" 標題",24);str(v.text,n+" 內文",160);if(!Array.isArray(v.choices)||v.choices.length<1||v.choices.length>4)e.push(n+" 要有 1～4 個選項");else v.choices.forEach(function(c,j){str(c&&c.t,n+" 選項 "+(j+1),20);["mor","rep","brand","money","rp"].forEach(function(k){if(c&&c[k]!=null)num(c[k],n+" 選項 "+(j+1)+" 的 "+k,k==="money"?-1e6:-30,k==="money"?1e6:k==="rp"?200:30);});});});
  if(m.mode){if(m.mode.revenue!=null)num(m.mode.revenue,"mode.revenue",.5,2);if(m.mode.cost!=null)num(m.mode.cost,"mode.cost",.5,2);}
  return e.slice(0,12);
}
var MOD_ON=[],MOD_UNDO=[];
function unloadMods(){MOD_UNDO.reverse().forEach(function(f){f();});MOD_UNDO=[];MOD_ON=[];}
function loadMods(list){
  unloadMods();
  (list||[]).forEach(function(m,mi){
    if(modCheck(m).length)return;MOD_ON.push(m);var pre="m"+mi+"_";
    function rm(a,v){MOD_UNDO.push(function(){var i=a.indexOf(v);if(i>=0)a.splice(i,1);});}
    (m.techs||[]).forEach(function(t){var k=pre+t.id;RESEARCH[k]={name:t.name,cost:t.cost,need:(t.need||[]).slice(),desc:String(t.desc||"模組科技，品牌專業度 +").slice(0,60),b:"org",mod:1};RES_KEYS.push(k);rm(RES_KEYS,k);MOD_UNDO.push(function(){delete RESEARCH[k];});});
    (m.products||[]).forEach(function(p){var k=pre+p.id,b=CATS[p.like];CATS[k]=Object.assign({},b,{name:p.name,base:p.base,arpu:p.arpu,pts:p.pts,decay:p.decay,desc:String(p.desc||"模組產品").slice(0,40),res:null,stage:0,mod:1});CAT_KEYS.push(k);PNAME_B[k]=[p.name.slice(0,4)];WANT[k]=WANT[p.like];DEV_BASE[k]=DEV_BASE[p.like];rm(CAT_KEYS,k);MOD_UNDO.push(function(){delete CATS[k];delete PNAME_B[k];delete WANT[k];delete DEV_BASE[k];});});
    (m.clients||[]).forEach(function(c){CLIENT_S.push(c);rm(CLIENT_S,c);});
    (m.rivals||[]).forEach(function(r){var o={name:r.name,color:r.color,val:r.val,grow:.04,str:{}};(r.best||[]).forEach(function(c){if(CATS[c])o.str[c]=6.3;});RIVALS.push(o);rm(RIVALS,o);});
    (m.events||[]).forEach(function(v,i){var o={id:pre+"e"+i,w:1,cond:function(){return G.day>20;},make:function(){return {title:v.title,text:v.text,mod:m.name,choices:v.choices.map(function(c){return {t:c.t,sub:modSub(c),fn:function(){if(c.mor)mor(c.mor);if(c.rep)G.rep=clamp(G.rep+c.rep,0,100);if(c.brand)G.brand=clamp(G.brand+c.brand,0,100);if(c.money)addMoney(c.money,"event");if(c.rp)G.research.rp=Math.max(0,G.research.rp+c.rp);return String(c.msg||"").slice(0,60);}};})};}};EVENTS.push(o);rm(EVENTS,o);});
  });
}
function modSub(c){var n={mor:"士氣",rep:"名聲",brand:"知名度",rp:"研究點數"},o=[];Object.keys(n).forEach(function(k){if(c[k])o.push(n[k]+(c[k]>0?" +":" −")+Math.abs(c[k]));});if(c.money)o.push((c.money>0?"+":"")+fmtMoney(c.money));return o.join("、");}
function modFactor(k){var v=1;(MOD_ON||[]).forEach(function(m){if(m.mode&&m.mode[k])v*=m.mode[k];});return clamp(v,.5,2);}
