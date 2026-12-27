"use strict";
/* ================= 介面：AI 公司的部署、會員、定價、算力、收入、接手教學 =================
   規則在 sys-ai4.js、sys-ai5.js，數字在 data-ai5.js。
   AI 公司在「模型與服務」的分頁；其他公司加開的 AI 事業線，在事業頁最上面切換，看到的是同一份內容。 */
PX.HEAD.unshift([/^部署|^可以部署/,"up"],[/^會員|^免費會員|^付費會員|^進階會員/,"people"],[/^API 的價錢|^公司估值怎麼算|^固定收入/,"money"],[/^買機櫃|^閒置算力|^機房/,"bolt"],[/^錢從哪裡來/,"chart"],[/^企業座位|^企業合約|^模型授權/,"brief"],[/^開放平台|^免費版廣告/,"mega"],[/^標註和評測/,"file"]);
function aiSw(on,name,v,sub_,dis){return '<button class="choice'+(on?" on":"")+'" data-act="'+name+'" data-v="'+v+'" aria-pressed="'+!!on+'"'+(dis?" disabled":"")+'>'+(on?"✓ ":"")+sub_[0]+'<small>'+sub_[1]+'</small></button>';}
function aiLock(L,lv,t,d){return L.lv<lv?card(t,sub(d)+sub("AI 事業 "+lv+" 級開放，現在 "+L.lv+" 級。")):"";}

/* ================= 部署 ================= */
function aiRollPage(L){
  var R=L.roll,m=R&&aiModel(R.to),h="",main=aiModel(L.use),i=R?AIGRAY.indexOf(R.p):0;
  if(R&&m){
    var on=L.live.filter(function(c){return c.pm!==undefined;}),old=on.length&&aiModel(on[0].pm);
    h+=card("部署中「"+m.n+"」",'<div class="statline">'+stat2("換到新版",R.p+"% 的客戶")+stat2("新版錯誤率",aiErrRate(L,m)+"%")+stat2("原本的錯誤率",old?aiErrRate(L,old)+"%":"—")+'</div>'+bar(Math.min(AIOBS,G.day-R.d),AIOBS,R.seen?"var(--bar-bad,#d94f45)":"var(--bar-info)")+
      (R.seen?'<p class="advice bad">新版本出現問題，等你決定。</p>':sub("觀察 "+Math.min(AIOBS,G.day-R.d)+"/"+AIOBS+" 天。沒有問題就自動換到 "+(AIGRAY[i+1]||100)+"%"+(i>=AIGRAY.length-1?"，然後完成部署":"")+"。"))+
      '<div class="btnrow">'+(i<AIGRAY.length-1?btn("現在就換到 "+AIGRAY[i+1]+"%","aiRollN","","sm",!!R.seen):"")+btn("退回舊版","aiRollB","","ghost sm")+'</div>');
  }
  h+=card("版本列表",L.models.length?L.models.slice().reverse().map(function(x){
    var n=L.live.filter(function(c){return c.m===x.id;}).length,e=aiRollBlock(L,x),k=aiRollList(L,x).length;
    return '<div class="item'+(x.off?"":L.use===x.id?" done":"")+'"><span class="who"><b data-raw>'+x.n+(L.use===x.id?' <span class="tag k-p">主力</span>':"")+'</b><small>'+aiState(L,x)+"・"+n+" 位客戶在用・能力 "+x.cap.toFixed(1)+"・幻覺率 "+x.mt.hal+"%"+(k&&!R?"<br>可以換過去的客戶 "+k+" 位・藏著問題的機會約 "+pct(aiBugP(x)):"")+'</small></span><span class="price ai-mb">'+
      (R&&R.to===x.id?"":btn("部署","aiRollG",x.id,"sm",!!e,e))+(L.use===x.id?"":btn(x.off?"重新上架":"下線","aiOffQ",x.id,"ghost sm"))+'</span></div>';}).join(""):sub("還沒有自家模型。到「工坊」做一個，就能換給現在的客戶用。"))+
    card("部署是什麼",sub("改主力模型，只會影響之後接的案子。要讓現在的客戶也換成新模型，就用「部署」：先換一成客戶試試，沒問題再換一半，最後全部換。中間發現問題，可以馬上退回舊版。")+sub("用租來模型的客戶換成自家模型，月費就不用再分一半出去。模型的幻覺率低、安全分數高，比較不會藏著問題；蓋「評測實驗室」機會再減半。"))+(main?"":sub("主力還是租來的模型。"));
  return h;
}
act("aiRollG",aiRollGo,"先給一成的客戶試用","good");act("aiRollN",aiRollNext);
ACT.aiRollB=function(){confirmBox("退回舊版？","已經換過去的客戶，會全部換回原本的模型。",function(){aiRollBack(bizL("aico"),1);G.biz.todo=G.biz.todo.filter(function(a){return a.kind!=="aroll";});memoClear();UI.render();});};
ACT.aiOffQ=function(id){
  var L=bizL("aico"),m=aiModel(+id),n,e;if(!m)return;n=L.live.concat(L.wait).filter(function(c){return c.m===m.id;}).length;
  if(!m.off&&n&&L.use!==m.id){confirmBox("「"+m.n+"」還有 "+n+" 位客戶在用","硬要下線的話，他們會馬上被換到「"+aiMainName(L)+"」，滿意度 −15。比較好的做法是先部署別的模型給他們。",function(){var x=aiOff(id,true);memoClear();toast(x||"下線了");UI.render();});return;}
  e=aiOff(id);memoClear();toast(e||(m.off?"下線了":"重新上架了"));sfx(e?"error":"click");UI.render();
};

/* ================= 會員 ================= */
function aiMemPage(L){
  var M=L.mb,T=aiMbGoal(L),s=L.use?aiShare(L).m:1,free=Math.round(M.free),paid=Math.round(M.paid),pro=Math.round(M.pro),mx=Math.max(free,1),l=L.mbl||{nw:0,ls:0};
  if(!M.on)return card("會員",sub("現在沒有開放給一般人用。開放以後，會有免費會員進來，有些人會變成付費會員。會員跟企業客戶用的是同一批算力。")+'<div class="btnrow">'+btn("開放會員","aiMbOn","","sm")+'</div>');
  return card("會員",'<div class="statline">'+stat2("每月收入",bzM(aiMbRev(L)))+stat2("付費會員",fmtNum(paid+pro))+stat2("平均一人付",fmtMoney(aiArpu(L)))+'</div>'+
      [["免費會員",free],["付費會員",paid],["進階會員",pro]].map(function(x){return '<div class="pline"><span>'+x[0]+'</span>'+bar(x[1],mx,"var(--bar-info)")+'<small>'+fmtNum(x[1])+'</small></div>';}).join("")+
      '<div class="statline">'+stat2("付費比例",free?aiPct(M.paid/Math.max(1,M.free)):"—")+stat2("每月退訂",aiPct(aiMbLeave(L)))+stat2("上個月","+"+fmtNum(l.nw)+"／−"+fmtNum(l.ls))+'</div>'+
      sub("照現在的條件，付費會員大約會停在 "+fmtNum(Math.round(T.paid))+" 人。模型能力、名聲、知名度越高，人越多。"+(L.use?"":"現在用的是租來的模型，會員的錢要分一半給別人。"))+
      (s<1?'<p class="advice bad">算力不夠，會員只分到需要的 '+pct(s)+'，會有人退訂。</p>':"")+(L.use?sub("會員現在佔 "+(Math.round(aiMbUnit(L)*10)/10)+" 單位算力。"):""))+
    card("會員的價錢",bzStep("付費會員","每月・大家覺得合理的價錢約 "+fmtMoney(aiMbFair(L,"paid")),"aiMbP","paid:-1","paid:1",fmtMoney(M.pr),M.pr<=AIMB.paid.min,M.pr>=AIMB.paid.max)+(L.lv>=AIMB.pro.lv?bzStep("進階會員","每月・很吃算力・合理約 "+fmtMoney(aiMbFair(L,"pro")),"aiMbP","pro:-1","pro:1",fmtMoney(M.pp),M.pp<=AIMB.pro.min,M.pp>=AIMB.pro.max):item("進階會員","給重度使用者，一個月 $"+AIMB.pro.pr+" 起。AI 事業 2 級開放")))+
    card("免費會員可以用多少",AIMBQ.map(function(q,i){return aiSw(M.q===i,"aiMbQ",i,[q.n,q.d]);}).join("")+'<div class="btnrow">'+btn("停止開放會員","aiMbOffQ","","ghost sm")+'</div>');
}
act("aiMbP",aiMbSet);act("aiMbQ",aiMbQ);act("aiMbOn",aiMbOn,"開放了","good");
ACT.aiMbOffQ=function(){confirmBox("停止開放會員？","現在的會員會全部離開，之後重新開放要從零開始。",function(){aiMbOn();memoClear();UI.render();});};

/* ================= 定價 ================= */
function aiPricePage(L){
  var f=aiFair(L),x=L.pp/100,q=aiDm(L,{fm:1});
  return card("API 的價錢",bzStep("比同級均價","100% 就是跟大家一樣・模型的合理價約 "+pct(f),"aiPr","-"+AIPR.step,AIPR.step,L.pp+"%",L.pp<=AIPR.min,L.pp>=AIPR.max)+
      '<table class="lt"><thead><tr><th>專長</th><th>每千次收</th><th>成本</th><th>賺</th></tr></thead><tbody>'+Object.keys(ASP).map(function(k){var z=aiMargin(L,k);return '<tr><td>'+ASP[k]+'</td><td>$'+z.p.toFixed(2)+'</td><td>$'+z.c.toFixed(2)+'</td><td class="'+(z.m<0?"bad-t":"good-t")+'">'+pct(z.m)+'</td></tr>';}).join("")+'</tbody></table>'+
      sub("成本是電費和機櫃的費用，照主力模型算。"+(L.use?"":"現在用租來的模型，已經扣掉要分出去的一半。"))+(L.fm?sub("照這個價錢，客戶的用量大約是平常的 "+pct(q)+"。"):sub("現在是固定月費：漲價不會讓客戶少用，但是滿意度會下降。"))+(x>=1.5&&x>f*1.3?'<p class="advice warn">比大家貴很多，客戶可能不續約。</p>':""))+
    aiFmCard(L,L.live.length)+
    card("每位客戶的免費額度",AIFREE.map(function(o,i){return aiSw(L.fq===i,"aiFq",i,[o.n,i?"每個月前 "+fmtNum(o.q*1000)+" 次不用錢。客戶比較開心，試用後也比較會留下來":"用多少算多少"]);}).join("")+sub("照用量收費時才會扣掉。"))+
    card("速率限制",AIRATE.map(function(o,i){return aiSw(L.rl===i,"aiRl",i,[o.n,o.d]);}).join(""))+
    card("套餐",AIPLAN.map(function(P,i){return item(P.n,P.d+(P.cap>=9?"・用量沒有上限":"・用量最多長到 "+P.cap+" 倍"),L.live.filter(function(c){return (c.pl||0)===i;}).length+" 位");}).join("")+sub("新客戶會照案子的大小選套餐。滿意度 65 以上的客戶，可以在「客戶」請他升級。"));
}
act("aiPr",aiSetPr);act("aiFq",aiSetFq);act("aiRl",aiSetRl);act("aiPlanUp",aiPlanUp,"升級好了","good");

/* ================= 算力 ================= */
function aiPowCard(L){
  var U=aiUnits(L),st=Math.round(10*Math.max(1,bizScale())),n=aiRackN(L),cap=rackCap(),S=aiShare(L),cli=sum(L.live,function(c){return aiNeedC(L,c);}),mb=aiMbUnit(L),et=aiEntU(L),ot=Math.max(0,aiNeed(L)-cli-mb-et);
  return card("AI 公司的算力",'<div class="statline">'+stat2("全部算力",Math.round(U))+stat2("客戶要用",Math.round(aiNeed(L)))+stat2("使用率",U?pct(aiUsed(L)):"—")+'</div>'+
    (L.heat>0?'<p class="advice warn">機房太熱，算力只剩七成（'+L.heat+' 天）</p>':"")+(L.brk&&L.brk[1]>G.day?'<p class="advice warn">有機櫃壞了，少 '+L.brk[0]+" 單位，還有 "+(L.brk[1]-G.day)+' 天</p>':"")+(L.hot>=14?'<p class="advice warn">機器連續 '+L.hot+' 天用得很滿，比較容易壞。</p>':"")+(S.c<1||S.p<1||S.m<1?'<p class="advice bad">算力不夠：優先客戶拿到 '+pct(S.p)+"、一般客戶 "+pct(S.c)+"、會員 "+pct(S.m)+'</p>':"")+
    (L.train?sub("正在訓練，沒有人用的算力會先拿去練模型，所以使用率會比較高。"):"")+sub("誰在用：企業客戶 "+Math.round(cli)+"・會員 "+Math.round(mb*10)/10+(et?"・企業合約 "+et:"")+(ot>=1?"・座位和平台 "+Math.round(ot):""))+
    ["服務客戶","訓練模型","做研究"].map(function(t,i){return bzStep(t,["會員和客戶都用這一份","越多越快練好","每 10 單位每天 +1 研究點"][i]+"・"+Math.round(U*L.split[i]/100)+" 單位","aiSplit",i+":-10",i+":10",L.split[i]+"%",L.split[i]<=0,L.split[i]>=100);}).join("")+
    bzHead("買機櫃（"+n+"/"+cap+" 櫃）")+AIGPU.map(function(K,i){var c=aiGpuC(i),e=L.lv<K.lv?"AI 事業 "+K.lv+" 級":n>=cap?"放不下了":G.money<c?"資金不足":"";return item(K.n+"・有 "+(L[K.k]||0)+" 櫃",K.u+" 單位・每月電費 "+fmtMoney(RACK.fee*(K.f||1))+"・約 "+Math.ceil(c/(K.u*CLOUD_FEE-RACK.fee*(K.f||1)))+" 個月比租的便宜"+(e?'<br><span class="warn-t">'+e+"</span>":"")+(L[K.k]?"<br>"+btn("賣掉 1 櫃","aiSellQ",i,"ghost sm"):""),btn(fmtMoney(c),"aiRack","1:"+i,"sm",!!e,e)+(cap-n>=10?"<br>"+btn("買 10 櫃","aiRack","10:"+i,"ghost sm",!!e||G.money<c*10):""));}).join("")+
    bzStep("雲端算力","每單位每月 $"+CLOUD_FEE+"，最短租 28 天・一次 "+st+" 單位","aiCloud",-1,1,L.cloud,!L.cloud,false)+sub("蓋小型機房、模型訓練室、機房和資料中心，可以放更多機櫃。"))+aiPlaceCard(L,n,cap);
}
/* 買的機櫃裝在哪一間 */
function aiPlaceCard(L,n,cap){
  return card("機櫃放在哪裡",(n>cap?'<p class="advice bad">有 '+(n-cap)+" 櫃沒有地方放，先停著，不算算力，也不收電費。多蓋一間機房就會再動。</p>":"")+
    aiRackAt(L).filter(function(x){return x.cap>0;}).map(function(x){return item(x.k?ROOMS[G.rooms[x.k].type].name+(G.floors>1?"（"+floorOf(x.k)+" 樓）":""):"辦公區角落",x.k?"效果 "+pct0(roomPow(x.k))+"，效果越高放越多":"沒有機房也放得下",x.c+" / "+x.cap+" 櫃");}).join("")+
    sub("機房裡的機架就是放這些機櫃的地方。多擺機架、空調，或把房間擴大，效果會變高。"));
}
ACT.aiSellQ=function(i){var K=AIGPU[+i];confirmBox("賣掉一櫃"+K.n+"機櫃？","拿回 "+fmtMoney(aiGpuC(+i)*.3)+"，空出來的位置可以放更快的。",function(){var e=aiSell(+i);memoClear();if(e)toast(e);UI.render();});};
function aiPowMore(L){
  var idle=aiIdle(L);
  return card("算力不夠的時候先給誰",[["簽了專業、企業套餐的客戶","優先客戶 → 一般客戶 → 會員"],["大家一起慢","每個人都少一點"],["會員","會員 → 優先客戶 → 一般客戶"]].map(function(x,i){return aiSw(L.pri===i,"aiPri",i,x);}).join(""))+
    card("閒置算力",sub("現在大約有 "+Math.round(idle)+" 單位沒有人用。"+(L.train?"正在訓練，會先拿去練模型。":""))+aiSw(L.bt,"aiBt","",["賣批次處理","不急的工作半價，用閒著的算力慢慢做。每月約 "+fmtMoney(aiBatchV(L)),""])+aiSw(L.rs,"aiFlag","rs",["出租給別人","每月約 "+fmtMoney(aiRentV(L)||0)+"（要有自己的機櫃，事業 2 級）",""]))+
    card("機房的安排",aiSw(L.nt,"aiFlag","nt",["夜間訓練","訓練速度 +15%，機櫃比較容易壞",""])+aiSw(L.tq,"aiFlag","tq",["練完接著練下一版","用一樣的名字、專長和資料，錢夠就自動開始",""])+
      sub("一週裡有機櫃故障的機會約 "+aiPct(aiBadP(L))+"。維修工程師和值班室可以減少。一直用到九成以上，機器比較容易壞。"));
}
act("aiPri",aiSetPri);act("aiBt",aiSetBt);act("aiFlag",aiFlag);
function aiPowPage(L){return aiPowCard(L)+aiPowMore(L);}

/* ================= 收入 ================= */
function aiMoneyPage(L){
  var I=aiInc(L),P=aiCo()?aiValParts(0):null,g=aiGrow(L),h="";
  h+=card("固定收入（每個月）",'<div class="statline">'+stat2("每個月",bzM(aiMonthly(L)))+stat2("每月成長",L.mh.length>1?(g>=0?"+":"")+aiPct(g):"—")+stat2("佔總收入",I.t?pct(I.r):"—")+'</div>'+(L.mh.length>1?spark(L.mh,"#2a78b8",fmtMoney):"")+
    [["企業客戶",aiCliFee(L)],["會員",aiMbRev(L)],["企業座位",aiSeatRev(L)],["企業合約",aiEntRev(L)],["模型授權",aiLicRev(L)],["開放平台",aiApiV(L)]].filter(function(x){return x[1]>0;}).map(function(x){return item(x[0],"",fmtMoney(x[1]));}).join(""));
  h+=card("錢從哪裡來（"+(I.last?"上個月":"這個月")+"）",I.t?I.l.map(function(x){return '<div class="pline ai-inc"><span>'+x[0]+'</span>'+bar(x[2],I.t,x[3]?"var(--bar-info)":"#c9a45a")+'<small>'+fmtMoney(x[2])+" "+pct(x[2]/I.t)+'</small></div>';}).join("")+sub("藍色是每個月都會有的錢，黃色是一次性的。算力和電費佔收入 "+pct(I.pw)+"。")+(I.j>.5&&L.lv>1?'<p class="advice warn">超過一半的錢來自案子，沒有新案子的月份會比較辛苦。多留下付月費的客戶，或把會員做大。</p>':""):sub("還沒有收入。"));
  /* 企業座位 */
  h+=aiLock(L,AISEAT.lv,"企業座位","公司幫員工一次買很多帳號，照人數收錢。")||card("企業座位",'<div class="statline">'+stat2("公司",L.seat.length)+stat2("座位",fmtNum(aiSeatN(L)))+stat2("每月",bzM(aiSeatRev(L)))+'</div>'+bzStep("每個座位的月費","合理的價錢約 "+fmtMoney(AISEAT.pr*aiFair(L))+"・這個月有新公司來的機會 "+pct(aiSeatP(L)),"aiSeatP",-1,1,fmtMoney(L.sp),L.sp<=AISEAT.min,L.sp>=AISEAT.max)+(L.seat.length?longList("ais",L.seat,function(x){return '<div class="item"><span class="who"><b>'+esc(x.c)+'</b><small>'+fmtNum(x.n)+' 個座位</small>'+pline("滿意",x.sat)+'</span><span class="price">'+fmtMoney(x.n*L.sp*(L.use?1:.5))+'</span></div>';},6):sub("還沒有公司。業務人員和客戶會議室可以讓更多公司來買。")));
  /* 企業合約 */
  var e=aiEntBlock(L);
  h+=aiLock(L,AIENT.lv,"企業合約","銀行、醫院這樣的大客戶，簽一年，要專屬的算力。算力不夠要賠錢。")||card("企業合約",(L.ent.length?L.ent.map(function(x){return item(esc(x.c),"保留 "+x.u+" 單位・還有 "+Math.max(0,x.d-G.day)+" 天"+(x.x?'・<span class="bad-t">違約 '+x.x+" 次</span>":""),fmtMoney(x.f)+"<br><small>每月</small>");}).join(""):sub("還沒有合約。"))+(e?'<p class="advice">還不能簽新的：'+e+"。</p>":sub("條件都到了。每一季可能會有公司來談，業務人員越多機會越大。")));
  /* 模型授權 */
  h+=aiLock(L,AILIC.lv,"模型授權","把模型借給別家公司，放進他們的產品裡。")||card("模型授權",Object.keys(ASP).map(function(s){var x=L.lc.filter(function(q){return q.sp===s;})[0],m=x&&aiModel(x.m),b=aiLicBlock(L,s),y=aiLicM(L,s);return x?item(ASP[s]+"・"+esc(x.c),"用「"+(m?m.n:"模型")+"」・還有 "+Math.max(0,x.d-G.day)+" 天",fmtMoney(x.f)+"<br><small>每月</small>","","done"):item(ASP[s],b||"用「"+y.n+"」・簽一年，每月 "+fmtMoney(aiLicV(L,s)),btn("授權","aiLic",s,"sm",!!b,b));}).join("")+sub("不佔算力。但是那種專長的案子會少一半，因為有人在賣一樣的東西。"));
  /* 平台、廣告 */
  h+=aiLock(L,4,"開放平台","讓別人用你的模型做東西，你從中抽成。")||card("開放平台",(L.api?'<div class="statline">'+stat2("每月分潤",bzM(aiApiV(L)))+stat2("開發者",["剛開始","有一些人","很熱鬧"][L.dev<.5?0:L.dev<.95?1:2])+stat2("抽成",pct(AICUT[L.cut].v))+'</div>'+bzPick("aiCut","",AICUT.map(function(c,i){return [i,pct(c.v),i<1?"開發者最多":i>2?"開發者最少":""];}),L.cut):sub("開放以後，開發者會慢慢變多。抽成越高，來的人越少。會佔 "+Math.round(20*bizScale())+" 單位算力。"))+'<div class="btnrow">'+btn(L.api?"關閉平台":"開放平台","aiApi","",L.api?"ghost sm":"sm")+'</div>')+
    card("免費版廣告",aiSw(L.ads,"aiFlag","ads",["在免費版放廣告","每月約 "+fmtMoney(L.mb.free*.35)+"。付費會員變少兩成，名聲慢慢下降",""]));
  /* 副業 */
  h+=card("標註和評測的案子",Object.keys(AISIDE).map(function(k){var S=AISIDE[k],b=aiSideBlock(L,k),on=L.sd&&L.sd.k===k;return item(S.n,S.w+"・"+S.d+" 天"+(b&&!on?'<br><span class="warn-t">'+b+"</span>":""),on?"還要 "+Math.max(1,L.sd.d-G.day)+" 天<br>"+fmtMoney(L.sd.v):btn("接 "+fmtMoney(aiSideV(k)),"aiSide",k,"sm",!!b,b));}).join("")+sub("要有資料標註室或評測實驗室。做的時候，AI 工程師會忙一點。"));
  if(P)h+=card("公司估值怎麼算",item("現金 − 貸款","",fmtMoney(P.cash))+item("固定收入一年份 × "+P.x.toFixed(1),"再乘上留得住的比例 "+pct(P.h)+"。成長越快倍數越高，要滿六個月才算完整；客戶越滿意，留得住的越多",fmtMoney(P.rec))+item("一次性收入一年份 × "+AIVAL.one,"案子、標註這些",fmtMoney(P.one))+item("品牌和名聲","公司越大越值錢",fmtMoney(P.br))+sub("還會加上專利、子公司這些資產。現在的公司估值是 "+fmtMoney(valuation())+"。"));
  return h+aiBillPage(L);
}
act("aiSeatP",aiSeatPr);act("aiLic",aiLicGo,"簽好了，合約一年","deal");act("aiCut",aiCutSet);act("aiSide",aiSide,"開始做了","good");

var AIPG={roll:aiRollPage,mem:aiMemPage,price:aiPricePage,pow:aiPowPage,bill:aiMoneyPage};
/* 其他公司加開的 AI 事業線：事業頁最上面一排切換 */
var _a6Uib=UIB.aico;UIB.aico=function(L){
  if(aiOn())return _a6Uib(L);var c=AIPG[UI.aiv]?UI.aiv:"";
  return '<div class="chip-row">'+[["","總覽"],["roll","部署"],["mem","會員"],["price","定價"],["pow","算力"],["bill","收入"]].map(function(x){return '<button class="'+(c===x[0]?"on":"")+'" data-act="aiVw" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>'+(c?AIPG[c](L):_a6Uib(L));
};
ACT.aiVw=function(v){UI.aiv=v;sfx("click");UI.render();};

/* ================= 接手教學 ================= */
function atBtns(s){return btn("去看看","atGo",s.go,"sm")+(s.keep?btn(s.keep,"atKeep","","ghost sm"):"");}
function atMove(){
  var s=atStep();sfx("good");UI.atHtml="";if(s&&s.run&&G.paused){G.paused=false;toast("時間開始走了。按空白鍵可以暫停");}
  if(!s)toast("接手完成！接下來把事業升到 2 級");UI.tip();UI.render();UI.hud();
}
var _a6Tip=UI.tip;UI.tip=function(){
  var el=$("tipBox"),T=G&&G.started&&!G.over&&!TUT.c?atT():null,s=T&&atStep(),h;
  if(s){
    if(atCheck()){atMove();return;}
    if(UI.atHide||BM.on||anyOverlay()||!SETTINGS.tuto){if(el.classList.contains("shop")){el.style.display="none";el.classList.remove("shop","op");}return;}
    h='<small class="tut-n">接手教學 '+(T.i+1)+" / "+AITAKE.length+'</small><b>'+s.t+'</b><p>'+s.x+'</p><div class="btnrow">'+atBtns(s)+btn("收起來","atHide","","ghost sm")+'</div>';
    if(UI.atHtml!==h||!el.classList.contains("shop")){UI.atHtml=h;el.innerHTML=h;}el.classList.add("op","shop");el.style.display="block";return;
  }
  UI.atHtml="";_a6Tip();
};
ACT.atGo=function(v){ACT.sv(v);};
ACT.atKeep=function(){var s=atStep();if(!s||!s.keep)return;atNext();atMove();};
ACT.atHide=function(){UI.atHide=1;sfx("click");UI.tip();toast("教學收在「總覽」最上面");};
var _a6Home=PANELS.home;PANELS.home=function(){
  var T=atT(),h=_a6Home();if(!T)return h;
  return card("接手教學",AITAKE.map(function(x,i){return '<div class="proj"><div class="proj-head"><b>'+(i<T.i?"✓ ":(i+1)+". ")+x.t+'</b><span class="price">'+(i<T.i?"完成":i===T.i?"現在":"")+'</span></div>'+(i===T.i?sub(x.x)+'<div class="btnrow">'+atBtns(x)+'</div>':"")+'</div>';}).join(""),"hot")+h;
};
var _a6Load=UI.afterLoad;UI.afterLoad=function(){UI.atHide=0;UI.atHtml="";_a6Load();};
var _a6Toast=startToast;startToast=function(){return atT()?"歡迎來到「"+G.name+"」！照著左下角的接手教學，一步一步來":_a6Toast();};
TIPS.unshift(["ai_slow","算力不夠，客戶會離開","客戶覺得回應太慢。到「模型與服務」的「算力」買機櫃、租雲端，或把「服務客戶」調高。連續兩個月沒有改善，他們就不續約了。",function(){return aiOnly()&&bizL("aico").live.some(aiStarve);}],["ai_roll","新模型可以換給現在的客戶","到「模型與服務」的「部署」，先給一成的客戶試用，沒問題再全部換過去。",function(){return aiOnly()&&bizL("aico").models.length>=2&&!bizL("aico").roll&&bizL("aico").live.length>=3;}],
  ["ai_seat","可以賣企業座位了","到「模型與服務」的「收入」，設定每個座位的月費。業務人員越多，來買的公司越多。",function(){return aiOnly()&&bizL("aico").lv>=2;}]);

/* ================= 月結和客戶數 ================= */
/* 事業收入、事業支出下面列出每一種收入（只有 AI 一條事業線時，帳才剛好對得起來） */
var _a7Sub=finSub;finSub=function(k,f,why,last){
  if(k!=="biz"&&k!=="bizx"||!aiCo()||bizKeys().length>1)return _a7Sub(k,f,why,last);
  var L=bizL("aico"),a=(last?L.acl:L.ac)||{};return Object.keys(a).filter(function(x){return Math.round(a[x])&&(a[x]>0)===(k==="biz");}).map(function(x){return [x,a[x]];});
};
/* 月結時記下付費客戶和會員有幾位；改版前的月結沒有記，就不寫 */
var _a7Month=endMonth;endMonth=function(){_a7Month();if(aiCo()&&G.lastReport){var L=bizL("aico");G.lastReport.cli=L.live.length;G.lastReport.mb=Math.round(L.mb.paid+L.mb.pro);}};
var _a7Who=repWho;repWho=function(R){return !aiCo()?_a7Who(R):R.cli===undefined?"會員和客戶請看「收入」":"付費客戶 "+R.cli+" 位・付費會員 "+fmtNum(R.mb)+" 人"+(R.users>0?"・"+_a7Who(R):"");};
/* 專案裡的「客戶」是發過案子的公司，跟每個月付費的客戶不一樣 */
var _a7Client=clientPanel;clientPanel=function(){
  var h=_a7Client();if(!aiOn())return h;var n=bizL("aico").live.length;
  return card("每個月付費的客戶 "+n+" 位",sub("用量、月費和滿意度，在「模型與服務」的「客戶」。下面是發過案子的公司，不一定每個月付費。")+'<div class="btnrow">'+btn("看付費客戶","sv","prod:fee","sm")+'</div>')+h.replace(stat2("客戶",G.clients.length),stat2("合作過的公司",G.clients.length));
};

/* ================= 建造和家具：只列 AI 公司用得到的 ================= */
/* 用得到的家具：現在蓋得了的房間，或已經有的房間，需要的東西 */
function aiFurnSet(){
  var o={desk:1};ROOM_KEYS.filter(function(t){return RNEED[t]&&(roomBiz(t)||PLOT_KEYS.some(function(k){return G.rooms[k]&&G.rooms[k].type===t;}));}).forEach(function(t){RNEED[t].need.concat(RNEED[t].plus).forEach(function(x){o[x.id]=1;});});return o;
}
/* 休息、餐飲、植物、裝飾照舊；其他分類和別的行業的家具，房間用得到才列。聖誕的東西 11、12 月才列，手上有免費的隨時都在 */
function aiFurnOk(id,S){
  var T=BD.ITEMS[id];if(S[id])return true;if(T.cat==="xmas"||id==="d_xmas")return G.month>=11||!!(G.xm&&G.xm.free&&G.xm.free[id]>0)||!!(T.deco&&G.store[T.deco]>0);
  return FURN_BIZ.indexOf(id)<0&&["work","tech","care","show"].indexOf(T.cat)<0;
}
var _a8List=BM.list;BM.list=function(){var l=_a8List();if(!aiCo()||BM.cat==="room")return l;var S=aiFurnSet();return l.filter(function(id){return aiFurnOk(id,S);});};
var _a8Cats=furnCats;furnCats=function(){var c=_a8Cats();if(!aiCo())return c;var S=aiFurnSet();return c.filter(function(q){return FURN_KEYS.some(function(id){return BD.ITEMS[id].cat===q[0]&&furnOk(id)&&aiFurnOk(id,S);});});};
var _a8Spec=furnSpec;furnSpec=function(id){return _a8Spec(id)+(id==="srv"&&aiCo()?"・放機櫃用，機櫃在「算力」買":"");};
/* 點機房時，寫出放了幾櫃 */
function aiRackIn(k){return aiCo()&&G.rooms[k]&&AISLOT[G.rooms[k].type]?aiRackAt(bizL("aico")).filter(function(x){return x.k===k;})[0]:null;}
var _a8Pow=powCard;powCard=function(k){
  var h=_a8Pow(k),x=h&&aiRackIn(k);if(!x)return h;
  return '<div class="card insp"><h2>這間的機櫃</h2><div class="statline">'+stat2("放了",x.c+" 櫃")+stat2("最多",x.cap+" 櫃")+'</div>'+sub("機架是空的架子，機櫃在「算力」買，買了會自動裝進來。")+'<div class="btnrow">'+btn("去買機櫃","sv","prod:pow","sm")+'</div></div>'+h;
};
