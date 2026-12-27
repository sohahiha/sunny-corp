"use strict";
/* ================= 介面：AI 公司 =================
   左邊的「產品、研發、市場」換成「模型與服務、模型研發、AI 市場」，頂列換成付費客戶、月費、主力模型、算力。
   內容在 data-ai2.js、data-ai3.js，規則在 sys-aico.js、sys-ai2.js。分頁怎麼換在 ui-inn.js 的 TABX。
   有另外開軟體事業線的公司，這三頁最上面會多一排按鈕，可以切回原本的軟體畫面。 */
function aiOn(){return aiCo()&&!!G.started;}
var _a3Soft=noSoft;noSoft=function(){return aiOnly()||_a3Soft();};
TABX.aico={prod:{n:"模型與服務",ic:"spark"},lab:{n:"模型研發",ic:"flask"},market:{n:"AI 市場",ic:"chart"},proj:{n:"AI 專案",ic:"project"},war:{n:"搶客搶算力",ic:"swords"},world:{n:"海外服務",ic:"globe"}};
/* 客戶用的是哪個模型、現在佔多少算力 */
function aiCliM(c){var m=aiModel(c.m);return m?m.n:"以前的模型";}
function aiCliU(c){var m=aiModel(c.m);return Math.round(c.u*(c.g||1)*(m?m.inf:1)*10)/10;}
function aiAt(d,t){return '<span class="tag">'+(d>0?"+":"")+d.toFixed(1)+(t||"")+"</span>";}

/* ================= 事業頁：原本三張卡拆開，客戶和模型搬到「模型與服務」 ================= */
function aiCards(L){return _a3Uib(L).split('<div class="card').slice(1).map(function(x){return '<div class="card'+x;});}
var _a3Uib=UIB.aico;UIB.aico=function(L){
  if(!aiOn())return _a3Uib(L);
  return card("AI 公司的客戶和模型",'<div class="statline">'+stat2("付費客戶",L.live.length)+stat2("每月月費",bzM(aiMonthly(L)))+stat2("主力模型",aiMainCap(L).toFixed(1))+'</div>'+(L.wait.length?sub(L.wait.length+" 位客戶正在測試，還沒開始付費。"):"")+'<div class="btnrow">'+btn("模型工坊","sv","prod:shop","sm")+btn("我的模型","sv","prod:model","ghost sm")+btn("客戶","sv","prod:fee","ghost sm")+btn("算力","sv","prod:pow","ghost sm")+'</div>')+aiCards(L)[1];
};

/* ================= 接案：抽成後實收、上線後的月費，接之前就看得到 ================= */
var _a3Line=jobLine;jobLine=function(o){
  var h=_a3Line(o),L=o.biz==="aico"&&bizL("aico");if(!L)return h;var q=aiQuote(o.pay,o.term,o.size),pr=L.spec==="pro"?1.2:1;
  return h+'<div class="ai-q"><div><span>'+(o.term&&o.term!=="std"?"談好的案款":"案款")+'</span><b>'+fmtMoney(q.l)+'</b></div>'+(q.c?'<div class="bad-t"><span>租來的模型抽成 20%</span><b>−'+fmtMoney(q.c)+'</b></div>':"")+'<div class="ai-n"><span>'+(q.c?"抽成後實收":"實收（自家模型，不抽成）")+'</span><b>'+fmtMoney(q.n)+'</b></div><small>'+(pr>1?"專精「專用派」再 +20%。":"")+'看品質好壞，會在 '+fmtMoney(q.lo*pr)+"～"+fmtMoney(q.hi*pr)+" 之間。客戶試用後願意留下來的話，每月大約再收 "+fmtMoney(q.fee)+(q.m?"":"（租來的模型只拿一半）")+"。"+(AIKIND[o.tpl]?"<br>類型："+AIKIND[o.tpl]+((TPL[o.tpl]||{}).sp?"・需要「"+ASP[TPL[o.tpl].sp]+"」專長":""):"")+'</small></div>';
};

/* ================= 模型與服務 ================= */
TABX.aico.prod.fn=function(){
  var L=bizL("aico"),v=views("prod",[["model","模型"],["shop","工坊"],["roll","部署"],["mem","會員"],["price","定價"],["fee","客戶"],["pow","算力"],["bill","收入"]]),c=UI.view.prod;return v+(AIPG[c]?AIPG[c](L):c==="shop"?aiShopPage(L):c==="fee"?aiFeePage(L):c==="bill"?aiBillPage(L):aiModelPage(L));
};
function aiModelPage(L){
  var m=aiModel(L.use),mk=aiMarket(),c=aiMainCap(L),r=aiRank(L);
  return card("主力模型",'<div class="statline">'+stat2("使用中",'<small data-raw>'+esc(aiMainName(L))+'</small>')+stat2("能力",c.toFixed(1))+stat2("市場水準",mk.toFixed(1))+'</div>'+sub((m?aiSpT(m)+"。做擅長的案子能力 +10，其他 −10。":"不用買機櫃就能接案。案款少兩成，月費也只拿得到一半。")+(r?"自家最強的模型在基準榜排第 "+r+"。":"還沒有自家模型，所以還沒上基準榜。")))+
    aiCards(L)[2]+aiBoardCard(L);
}
function aiBoardCard(L){
  return card("基準榜",aiBoardList(L)+sub("分數是模型的能力。每一季大家的分數都會動，市場水準每個月約 +0.5。"));
}
function aiBoardList(L){
  return aiBoard(L).map(function(b,i){return item((i+1)+". "+esc(b.n)+(b.me?' <span class="tag k-p">我們</span>':""),(b.me?"":b.k+"・")+"擅長"+ASP[b.sp],b.v.toFixed(1),"",b.me?"done":"");}).join("");
}
/* 照現在的用量，三種收費各收多少 */
function aiGuess(L,k){return sum(L.live,function(c){var o={};for(var x in c)o[x]=c[x];o.fm=k;return aiFee(o);});}
function aiFeePage(L){
  var r=aiServe(L),U=aiUnits(L),n=L.live.length;
  return aiFmCard(L,n)+aiCliCard(L,r,U,n);
}
function aiFmCard(L,n){
  return card("收費方式",sub("換了以後，全部客戶從今天開始用新的算法，前面的日子照原本的算。")+AFEE.map(function(f,i){var e=f.lv&&L.lv<f.lv;return '<button class="choice'+(L.fm===i?" on":"")+'" data-act="aiFm" data-v="'+i+'"'+(e?" disabled":"")+' aria-pressed="'+(L.fm===i)+'">'+(L.fm===i?"✓ ":"")+f.name+(n?"　這個月大約 "+fmtMoney(aiGuess(L,i)):"")+'<small>'+f.d+(e?"（事業 "+f.lv+" 級）":"")+'</small></button>';}).join(""));
}
function aiCliCard(L,r,U,n){
  return card("付費客戶 "+n,'<div class="statline">'+stat2("每月月費",bzM(aiCliFee(L)))+stat2("要用的算力",Math.round(aiNeed(L)))+stat2("分到的算力",Math.round(U*L.split[0]/100))+'</div>'+(r<1?'<p class="advice bad">算力只夠 '+pct(r)+'。'+(L.live.some(aiStarve)?"有客戶慢到受不了，連續兩個月不改善就會離開。":"客戶會覺得變慢。")+'到「算力」多分一點、買機櫃，或租雲端。</p>':"")+
      (n?longList("ai",L.live,function(c,i){var b=aiBillOf(c),t=TPL[c.t]||{};return '<div class="item"><span class="who"><b>'+esc(c.c)+"・"+esc(c.n)+' <span class="tag">'+AIPLAN[c.pl||0].n+'</span></b><small>'+(c.low?'<span class="bad-t">下個月沒有改善就會離開：'+aiWorst(c)+'</span><br>':"")+'每千次 $'+aiUnitP(c)+"・這個月用了 "+fmtNum(Math.round((c.b?c.b[4]:0)*10)/10)+" 千次・已經累積 "+fmtMoney(b.a)+"<br>"+(c.m?"用「"+aiCliM(c)+"」・佔 "+aiCliU(c)+" 單位算力":"用租來的模型")+(t.sp?"・"+ASP[t.sp]:"")+"・每季出狀況 "+aiPct(c.e)+(c.g>1.05?"・用量長到 "+c.g.toFixed(1)+" 倍":"")+'</small>'+pline("滿意",c.sat)+(c.s?'<small>'+AISAT.map(function(a,j){return '<span class="'+(c.s[j]<55?"bad-t":"")+'">'+a[1]+" "+c.s[j]+"</span>";}).join("・")+'</small>':"")+'</span><span class="price">約 '+fmtMoney(aiFee(c))+'<br><small>每月</small>'+((c.pl||0)<2&&c.sat>=65&&(c.pl||L.lv>=1)&&(c.pl!==1||L.lv>=2)?"<br>"+btn("升級套餐","aiPlanUp",i,"ghost sm",false,"改成「"+AIPLAN[(c.pl||0)+1].n+"」"):"")+'</span></div>';},8):sub("還沒有客戶。案子做完、測試過後，客戶會開始每個月付費。"))+
      (L.wait.length?bzHead("試用中")+L.wait.map(function(w){return item(esc(w.c)+"・"+esc(w.n),"API key "+aiKeyOf(w)+"・還要 "+Math.max(1,w.d-G.day)+" 天試用完<br>願意留下來付月費的機會 "+pct(w.p===undefined?1:w.p),"每月約 "+fmtMoney(w.v));}).join(""):""));
}
function aiBillRow(x){
  /* 用量直接從金額算回來，乘起來一定對得上；月中換過收費方式，前面固定月費的用量另外寫 */
  var l=[],q=function(v,p){return p>0?Math.round(v/p*10)/10:0;},n=function(v){return v<100?v:fmtNum(Math.round(v));},qu=q(x.u,x.p),qo=q(x.o,x.p*.75);
  if(x.f)l.push("固定月費 "+(x.nf?x.nf+" 天 ":"")+fmtMoney(x.f));if(x.p0)l.push("套餐固定費 "+fmtMoney(x.p0));if(x.u)l.push("照用量 "+n(qu)+" 千次 × $"+x.p+" ＝ "+fmtMoney(x.u));if(x.fr)l.push("免費額度 −"+fmtMoney(x.fr));if(x.s)l.push("保底 "+(x.ns?x.ns+" 天 ":"")+fmtMoney(x.s));if(x.o)l.push("超過保底 "+n(qo)+" 千次 × $"+x.p+" × 75% ＝ "+fmtMoney(x.o));if(x.q&&(x.f||x.s))l.push("這個月一共用了 "+n(x.q)+" 千次"+(x.f?"，固定月費的日子不另外算錢":""));if(x.k)l.push('<span class="bad-t">滿意度低於 60，少收 '+fmtMoney(x.k)+'</span>');
  return item(esc(x.c)+"・"+esc(x.n),l.join("・")||"剛上線",fmtMoney(x.a));
}
function aiBillCard(L){
  var B=L.bill;if(!B)return card("上個月的月費",sub("月底結帳以後，這裡會逐位客戶列出用量、價錢和金額。"));
  return card(B.y+" 年 "+B.m+" 月的客戶月費",'<div class="statline">'+stat2("客戶",B.n)+stat2("客戶付的",fmtMoney(B.t))+stat2("真的入帳",fmtMoney(B.got))+'</div>'+(B.l.length?longList("aib",B.l,aiBillRow,10):sub("那個月還沒有付費客戶。"))+(B.rest?item("其他 "+B.rest[0]+" 位客戶","金額比較小，合在一起",fmtMoney(B.rest[1])):"")+
    B.add.map(function(a){return item(a[0],"",'<span class="'+(a[1]<0?"bad-t":"good-t")+'">'+(a[1]<0?"−":"+")+fmtMoney(Math.abs(a[1]))+'</span>');}).join("")+(B.n?item("合計","記在「事業收入」",fmtMoney(B.got),"","done"):""));
}
function aiBillPage(L){
  var t=sum(L.live,function(c){return c.b?aiBillOf(c).a:0;}),q=sum(L.live,function(c){return c.b?c.b[4]:0;});
  return card("這個月到今天",'<div class="statline">'+stat2("已經累積",fmtMoney(t))+stat2("用量",fmtNum(Math.round(q))+" 千次")+stat2("還有幾天結帳",MONTH_DAYS-G.dom+1)+'</div>'+sub("現在是「"+AFEE[L.fm].name+"」。"))+aiBillCard(L)+
    card("最近交件的案款",L.fins.length?L.fins.map(function(x){return item(esc(x.c)+"・"+esc(x.n),aiFinText([x.l,x.r,x.z,x.q,x.v]).replace(/ ＝ .*$/,""),fmtMoney(x.v));}).join("")+sub("有些客戶會晚一點付錢，或已經先付訂金，實際入帳的日子看「財務」。"):sub("交出第一件案子後，這裡會寫清楚實收是怎麼算出來的。"));
}
/* 沒有自己做的軟體產品，「舊了自動更新」用不到 */
var _a3Org=PANELS.org;PANELS.org=function(){if(!aiOnly())return _a3Org();var A={};Object.keys(AUTO).forEach(function(k){if(k!=="update")A[k]=AUTO[k];});return ihWith({AUTO:A},_a3Org);};
var _a3Money=PANELS.money;PANELS.money=function(){var h=_a3Money();return aiOn()&&(UI.view.money||"book")==="book"?h+aiBillCard(bizL("aico")):h;};

/* ================= 模型研發 ================= */
TABX.aico.lab.fn=function(old){
  var v=views("lab",[["tree","研發項目"],["pat","專利"]]);if(UI.view.lab==="pat"){var o=old();return v+o.slice(o.indexOf("</div>")+6);}
  var has=roomsOf("lab").length,cur=G.research.cur,L=bizL("aico"),b=AIBR[UI.aibr]?UI.aibr:"data";
  var h=card("研究室",'<div class="statline">'+stat2("研究點數",fmtNum(Math.floor(G.research.rp)))+stat2("每天約",(labRP()+aiUnits(L)*L.split[2]/1000*(L.spec==="open"?1.6:1)).toFixed(1))+stat2("已完成",aiResN()+"/"+AIRES_KEYS.length)+'</div>'+(!has?sub("還沒有研究室。公司升級為小型公司後，就能在空房間蓋一間。"+(roomsOf("modellab").length?"模型訓練室是練模型用的，不能做研究。":"")+"把算力分一點給「做研究」也會有研究點數。"):cur?sub("正在研究「"+(AIRES[cur]?AIRES[cur].n:RESEARCH[cur].name)+"」")+bar(G.research.rp,RESEARCH[cur].cost,"var(--bar-info)"):'<p class="advice warn">選一個項目開始研究。</p>'));
  return v+h+card("研發項目",'<div class="chip-row">'+Object.keys(AIBR).map(function(k){var l=AIRES_KEYS.filter(function(x){return AIRES[x].b===k;});return '<button class="'+(b===k?"on":"")+'" data-act="aiBr" data-v="'+k+'">'+AIBR[k]+" "+l.filter(done).length+"/"+l.length+'</button>';}).join("")+'</div>'+
    AIRES_KEYS.filter(function(k){return AIRES[k].b===b;}).sort(function(x,y){return (done(x)?1:0)-(done(y)?1:0)||RESEARCH[x].cost-RESEARCH[y].cost;}).map(function(k){var A=AIRES[k],d=done(k),e=canResearch(k),n=A.need.filter(function(x){return !done(x);});
      return item((d?"✓ ":"")+A.n+(RESEARCH[k].spec?'<span class="tag k-p">專精</span>':""),A.d+(n.length&&!d?'<br><span class="warn-t">先研究：'+n.map(function(x){return AIRES[x].n;}).join("、")+'</span>':""),fmtNum(RESEARCH[k].cost)+" 點<br>"+(d?"":cur===k?"<small>研究中</small>":btn("研究","research",k,"sm",!!e,e)),"",d?"done":"");}).join("")+sub("專精整局最多選 "+SPEC_MAX+" 項，已選 "+specCount()+" 項。"));
};
ACT.aiBr=function(v){UI.aibr=v;UI.render();};

/* ================= AI 市場 ================= */
TABX.aico.market.fn=function(old){
  var L=bizL("aico"),v=views("market",[["wind","行情"],["need","客戶需求"],["rival","同業"],["brand","品牌"],["reg","AI 法規"]]),c=UI.view.market;
  if(c!=="wind"&&c!=="need"){var o=old();UI.view.market=c;return v+o.slice(o.indexOf("</div>")+6);}
  if(c==="need")return v+aiNeedPage(L);
  var E=ECON[G.econ.k],g=G.gev,mk=aiMarket(),era=BIZ.aico.era.indexOf(eraId())>=0;
  return v+card("模型行情",'<div class="statline">'+stat2("市場水準",mk.toFixed(1))+stat2("租得到的模型",(mk-5).toFixed(1))+stat2("我們的主力",aiMainCap(L).toFixed(1))+'</div>'+sub("大廠的模型比較強，開源的便宜但弱一點。市場水準每個月約 +0.5，自家模型放著不動就會被追過。"))+aiBoardCard(L)+
    card("算力價格",AIGPU.map(function(K,i){return item(K.n+"機櫃","一櫃 "+K.u+" 單位，每月電費 "+fmtMoney(RACK.fee*(K.f||1))+(gevOn("energy")?"（電價上漲中，×1.5）":"")+(L.lv<K.lv?"・事業 "+K.lv+" 級":""),fmtMoney(aiGpuC(i)));}).join("")+item("租雲端算力","最短租 28 天","每單位 $"+CLOUD_FEE+"<br><small>每月</small>")+sub("入門機櫃大約用 "+Math.ceil(RACK.cost/(RACK.u*CLOUD_FEE-RACK.fee))+" 個月，就會比租雲端便宜。"))+
    card("景氣和流行",item("景氣："+E.name,E.desc+(G.econ.next?'<br><span class="warn-t">下一期可能是「'+ECON[G.econ.next].name+'」</span>':""),"案子和月費 ×"+(BIZ.aico.eco[G.econ.k]||1).toFixed(2))+item("現在流行："+eraNow().name,era?"正好是我們的專長，收入 +8%":"現在熱門的是別的東西，收入沒有加成"+(G.era.warn?'<br><span class="warn-t">約 '+Math.max(1,Math.ceil(G.era.left/28))+" 個月後，會開始流行「"+ERAS[G.era.next].name+"」</span>":""))+(g?item("全球："+GEV[g.id].name,GEV[g.id].desc+"・"+(g.st==="warn"?"約 "+g.left+" 天後可能發生":"還有 "+Math.ceil(g.left/28)+" 個月")):""));
};
function aiNeedPage(L){
  var m=aiModel(L.use),K={};CONTRACT_TYPES.forEach(function(t){var k=AIKIND[t.id];if(t.biz!=="aico"||!k)return;var x=K[k]=K[k]||{lv:9,sp:t.sp,l:[]};x.lv=Math.min(x.lv,t.lv||1);x.l.push(t);if(!x.sp)x.sp=t.sp;});
  return card("這一季的熱門",'<p class="advice good">'+aiHotText(L)+"。</p>"+sub(m?m.sp===L.hs?"主力模型剛好擅長「"+ASP[m.sp]+"」。":"主力模型擅長「"+ASP[m.sp]+"」，做「"+ASP[L.hs]+"」的案子能力 −10。":"租來的模型沒有特別擅長的，也沒有特別不會的。"))+
    card("客戶想要什麼",Object.keys(K).map(function(k){var x=K[k],n=G.offers.filter(function(o){return AIKIND[o.tpl]===k;}).length,on=L.live.filter(function(c){return AIKIND[c.t]===k;}).length;return item(k+(x.sp===L.hs?' <span class="tag k-p">熱門</span>':""),(x.sp?"需要「"+ASP[x.sp]+"」":"什麼模型都可以")+"・現有客戶 "+on+" 位"+(x.lv>L.lv?"<br>事業 "+x.lv+" 級才接得到":""),n?btn(n+" 件可接","sv","proj:offer","ghost sm"):"");}).join("")+sub("每一季熱門的專長會換，那種案子會來得比較多。"));
}

/* ================= 頂列：付費客戶、月費、主力模型、算力 ================= */
function aiHud(){
  var u=$("usersN"),on=aiOnly()&&G.started,box=$("aiHud");if(!u)return;var lb=u.parentNode.querySelector("span");
  if(on&&!box){u.parentNode.insertAdjacentHTML("afterend",'<div class="stat hide-m ai-hud" id="aiHud" data-raw><b id="aiFeeN"></b><span>固定收入／月</span></div><div class="stat hide-m ai-hud ai-w" data-raw><b id="aiCapN"></b><span id="aiCapT"></span></div><div class="stat hide-m ai-hud" data-raw><b id="aiUseN"></b><span>算力使用</span></div>');}
  document.body.classList.toggle("ai-co",!!on);if(!on){if(lb.dataset.ai){lb.textContent="使用者";delete lb.dataset.ai;}return;}
  var L=bizL("aico"),m=aiModel(L.use);if(!lb.dataset.ai){lb.textContent="付費客戶";lb.dataset.ai=1;}
  u.textContent=fmtNum(L.live.length);$("aiFeeN").textContent=fmtMoney(aiMonthly(L));$("aiCapN").textContent=aiMainCap(L).toFixed(1);$("aiCapT").textContent=m?m.n:"租來的模型";$("aiUseN").textContent=aiUnits(L)?pct(aiUsed(L)):"未購買";
}
var _a3Hud=UI.hud;UI.hud=function(){_a3Hud();if(G)aiHud();};

/* ================= 目標：成就、結局、紀錄 ================= */
var _a3Goal=PANELS.goal;PANELS.goal=function(){
  if(!aiOn()||!aiOnly())return _a3Goal();var L=bizL("aico"),b=aiBest(L),r=function(a,b){return "<tr><td>"+a+"</td><td>"+b+"</td></tr>";};
  return ihWith({ACH:ACH.filter(function(a){return !aiAchHide(a[0]);}).map(function(a){var n=G.ach[a[0]]&&L.am[a[0]];if(!n)return a;a=a.slice();a[2]+="（「"+n+"」）";return a;}),ENDINGS:aiEndList(),START_STYLES:Object.keys(START_STYLES).reduce(function(o,k){o[k]=aiStyle(k);return o;},{})},_a3Goal).replace(/<tr><td>推出產品<\/td>.*?<tr><td>最高月收入/,function(){return r("訓練過的模型",(G.stats.models||0)+" 個")+r("付費客戶","現在 "+L.live.length+" 位")+r("自家最強的模型",b?b.cap.toFixed(1)+" 分":"還沒有")+r("沒出狀況","連續 "+(L.okm||0)+" 個月")+"<tr><td>最高月收入";});
};

/* ================= 搜尋、提示、開場 ================= */
var AIPAGE=[["我的模型 主力模型 改名 評測報告","prod:model"],["模型工坊 訓練 微調 取名 損失曲線","prod:shop"],["客戶 收費 月費 套餐 用量 滿意度 流失","prod:fee"],["部署 灰度 退回舊版 回滾 版本","prod:roll"],["會員 訂閱 付費會員","prod:mem"],["定價 API 價錢 免費額度 速率限制 批次","prod:price"],["算力 機櫃 GPU 雲端 夜間訓練","prod:pow"],["收入 座位 合約 授權 平台 廣告 標註 評測 帳單","prod:bill"],["模型研發 研究","lab:tree"],["專利","lab:pat"],["模型行情 基準榜 算力價格","market:wind"],["客戶需求 熱門","market:need"],["同業 對手","market:rival"],["品牌","market:brand"],["AI 法規","market:reg"],["風險 天災","market:risk"],["案子 AI 案","proj:offer"],["事業","proj:biz"],["常客 客戶關係","proj:client"],["員工","staff:list"],["財務 帳目","money:book"],["年度目標","goal:road"],["成就","goal:ach"],["併購","corp:ma"],["子公司","corp:sub"],["內部創業","corp:inno"]];
var _a3Find=searchHTML;searchHTML=function(q){
  if(!q||!aiOnly())return _a3Find(q);var o=[],w=q.toLowerCase();function m(s){return String(s).toLowerCase().indexOf(w)>=0;}
  function add(t,s,v){if(o.length<30)o.push('<button class="choice" data-act="goTo" data-v="'+esc(v)+'">'+esc(t)+'<small>'+esc(s)+'</small></button>');}
  AIPAGE.forEach(function(x){if(m(x[0]))add(x[0].split(" ").join("、"),"分頁","v|"+x[1]);});G.staff.forEach(function(s){if(m(s.name)||m(ROLES[s.role].name))add(s.name,ROLES[s.role].name+"・能力 "+s.skill,"s|"+s.id);});G.clients.forEach(function(c){if(m(c.name))add(c.name,"常客","v|proj:client");});
  bizL("aico").live.forEach(function(c){if(m(c.c)||m(c.n))add(c.c+"・"+c.n,"付費客戶","v|prod:fee");});AIRES_KEYS.forEach(function(k){if(m(AIRES[k].n))add(AIRES[k].n,"研發・"+AIRES[k].d,"v|lab:tree");});
  PLOT_KEYS.forEach(function(k){var r=G.rooms[k];if(r&&m(ROOMS[r.type].name))add(ROOMS[r.type].name,"房間・"+floorOf(k)+" 樓","k|"+k);});COUNTRY_KEYS.forEach(function(k){if(m(COUNTRIES[k].name))add(COUNTRIES[k].name,"國家","c|"+k);});G.rivals.forEach(function(r){if(m(r.name))add(r.name,"同業","v|market:rival");});
  return o.length?o.join(""):sub("找不到「"+esc(q)+"」。");
};
TIPS.unshift(["ai_start","先接一個 AI 案","租來的模型一開始就在用了，不用先買機櫃。到「AI 專案」的「案子」接一件，卡片上會先寫好抽成後實收多少。",function(){return aiOnly()&&G.day<20&&!G.stats.contracts&&!G.projects.length;}],
  ["ai_fee","客戶開始付月費了","到「模型與服務」的「客戶」，可以改成照用量收費。換了以後，現在的客戶也一起換。",function(){return aiOnly()&&G.year<=2&&bizL("aico").live.length>0;}]);
var _a3Toast=startToast;startToast=function(){return aiOnly()?"歡迎來到 "+G.name+"！租來的模型已經能用了，先到「AI 專案」接第一個案子":_a3Toast();};

/* 創立公司：選 AI 公司的時候，工程師背景寫成「AI 創業者」，起手團隊寫真的會有的人 */
var _a3Start=UI.startScreen;UI.startScreen=function(){
  _a3Start();var g=$("coGrid"),S=$("styleGrid"),D=$("styleDetail"),c0=g.onclick,s0=S.onclick,was=0;
  /* 只改字，不換節點：旅宿也要用同一批卡片 */
  function cards(on){if(on===was)return;was=on;Object.keys(AISTYLE).forEach(function(x){var c=S.querySelector('[data-style="'+x+'"]'),s=on?aiStyle(x):START_STYLES[x];if(!c)return;c.querySelector("b").firstChild.nodeValue=s.name;c.querySelector("small").firstChild.nodeValue=s.tag||s.pro;});}
  function paint(){
    var ai=UI.so.co==="aico",b=S.querySelector(".spec-card.on"),k=b?b.dataset.style:"tech";
    if(!ai)return;cards(1);var s=aiStyle(k);
    D.innerHTML="<b>"+s.name+"</b>："+s.d+"開局團隊："+BIZ.aico.team.map(function(r){return ROLES[r].name;}).join("、")+'<br><span class="pro">優點：'+s.pro+'</span>'+(s.tag?"<br>":"　")+'<span class="con">缺點：'+s.con+"</span>";
  }
  function redo(){var b=S.querySelector(".spec-card.on");if(b)s0({target:b});}
  g.onclick=function(e){if(!e.target.closest("[data-co]"))return;var p=UI.so.co;cards(0);c0(e);if(p==="aico"&&UI.so.co!=="aico"&&UI.so.co!=="inn")redo();paint();};S.onclick=function(e){if(!e.target.closest("[data-style]"))return;s0(e);paint();};paint();
};
