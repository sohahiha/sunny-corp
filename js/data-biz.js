"use strict";
/* ================= 公司種類與事業線：資料 =================
   純資料，不碰 DOM。軟體設計是「本業」，不算事業線；其他每一種都是一條事業線。後來加的四種（農場、物流、寵物醫院、太空）在 data-new4.js。
   規則在 sys-biz.js 和 sys-works／talent／aico／ops／arts.js，畫面在 ui-biz.js。 */

/* ---------- 四種新工作、五個新職位 ----------
   「同時擁有所有職位」和「所有產業」的成就只算原本就有的，不然只做軟體的公司永遠拿不到 */
var ROLE_ALL=ROLE_KEYS.slice();
(function(){
  function add(k,name,short,color,out,outName,ic,desc,when,lines,sup){
    ROLES[k]={name:name,short:short,color:color,out:out,outName:outName,ic:ic,desc:desc,when:when,support:!!sup,
      unlock:function(){return !!(G&&G.biz)&&(sup?G.stage>=1&&bizKeys().length>=2:lines.some(function(b){return !!G.biz.lines[b];}));}};
    ROLE_KEYS.push(k);
  }
  add("wrk","工務人員","工務","#d08a4a","con","施工","hammer","木作、水電與結構，產出施工點數","開建造、旅宿、活動或餐飲線",["build","inn","event","food"]);
  add("agt","經紀人","經紀","#d56f9c","tal","經紀","star","帶藝人與選手、談合作，產出經紀點數","開網紅、電競或影視線",["talent","esport","film"]);
  add("mle","AI 工程師","AI","#6f8fd0","mod","模型","spark","訓練與調整模型，產出模型點數","開 AI、資安或顧問線",["aico","cyber","consult"]);
  add("crew","現場人員","現場","#6fae6a","fld","現場","bell","接待、動線、烹飪與教學，產出現場點數","開活動、餐飲、教育、旅宿或影視線",["event","food","edu","inn","film"]);
  add("prod","製作人","製作","#8d79c9","prod","排程","target","同時顧好幾條事業線：各線收入 +","小型公司，有兩條以上事業線",null,true);
})();
Object.assign(SKILLS,{
  wrk:{wood:"木作",elec:"水電",stru:"結構",lead:"監工"},agt:{scout:"發掘",nego:"談判",plan:"企劃",crisis:"危機處理"},
  mle:{lang:"語言",vis:"影像",dec:"決策",data:"資料處理"},crew:{host:"接待",flow:"動線",cook:"烹飪",teach:"教學"},prod:{plan:"排程",bud:"預算",talk:"溝通"}
});
var BIZ_OUTS=["con","tal","mod","fld"];                      // 新工作的代號

/* ---------- 公司種類 ----------
   team 開局團隊、skill 能力（還會照創辦人背景微調）、money 跟標準資金的差、first 開局送的案子、start／goal 畫面說明、
   hard 0 簡單 1 普通 2 難 3 很難、min 之後要加開時最低階級、eco 景氣影響（跟本業相比的倍率）、era 哪些時代比較熱、
   lv 五個等級的稱號、spec 5 級的專精二選一 */
var BIZ={
  build:{name:"建造工程",ic:"hammer",tone:"#f6dcb8",team:["wrk","wrk","des"],skill:[47,42,40],money:0,first:"shopfit",hard:1,min:0,d:"裝修店面、蓋房子。天氣、材料、工班和安全，讓每個工地都不一樣。",
    start:"工具組和一件店面裝潢",goal:"準時完成 3 件工程",eco:{boom:1.1,slow:.94,crisis:.88},era:["device","robo","greenage","spaceage"],
    lv:["裝修隊","工程行","營造廠","建設公司","城市建造者"],spec:{craft:["職人","所有工程品質 +8，好料費用 −15%"],mass:["量產","施工 +25%，品質最高 80"]}},
  talent:{name:"網紅經紀",ic:"camera",tone:"#f6cfdb",team:["agt","mkt","des"],skill:[46,42,40],money:0,first:"tl_ad",hard:2,min:0,d:"把素人帶成有影響力的人。他會累、會紅、會想單飛。",
    start:"一位約 3,000 粉絲的素人",goal:"把一位藝人帶到 1 萬粉絲",eco:{boom:1.04,slow:1.04,crisis:1},era:["mobile","media"],
    lv:["經紀小站","經紀工作室","經紀公司","娛樂公司","造星工廠"],spec:{family:["家人型","藝人信任成長 ×1.5，很少解約"],star:["明星型","50 萬粉以上的藝人收入 +25%"]}},
  aico:{name:"AI 公司",ic:"spark",tone:"#cfdcf6",team:["mle","eng","des"],skill:[47,42,38],money:0,first:"ai_bot",hard:2,min:0,d:"算力永遠不夠：給客戶用能賺現在的錢，拿來訓練才有明天的模型。",
    start:"租來的模型和一件客服機器人",goal:"3 位客戶每月付費",eco:{boom:1.06,slow:1.05,crisis:.98},era:["aiage","robo"],
    lv:["AI 導入小隊","應用工作室","模型公司","AI 平台","前沿實驗室"],spec:{open:["開放派","研究點數 +60%、名聲與品牌 +，月費 −20%"],pro:["專用派","AI 案報酬 +20%"]}},
  event:{name:"活動展演",ic:"mega",tone:"#fbd9c3",team:["crew","mkt","des"],skill:[47,42,40],money:0,first:"ev_fair",hard:1,min:1,d:"日期一到就要開場。準備是策略，當天是考驗。",
    start:"一場社區市集",goal:"一場活動撐過當天全部 5 個狀況",eco:{boom:1.1,slow:.88,crisis:.82},era:["media","spaceage"],
    lv:["幫手團","活動公司","策展團隊","年度盛事","城市的節日"],spec:{grand:["大場面","自辦活動收入 +25%"],safe:["零失誤","每場可以多化解 1 個狀況"]}},
  food:{name:"餐飲品牌",ic:"dish",tone:"#fce0c0",team:["crew","crew","mkt"],skill:[46,42,40],money:-20000,first:"fd_cater",hard:1,min:1,d:"開店很容易，開第十家還一樣好吃才難。",
    start:"一間開好的外送廚房",goal:"開出第二家店",eco:{boom:1.02,slow:1.06,crisis:1},era:["mobile"],
    lv:["一間小店","在地名店","連鎖品牌","餐飲集團","國民品牌"],spec:{fine:["堅持直營","直營店淨利 +15%"],chain:["全面加盟","加盟店對品質的影響減半"]}},
  shop:{name:"選物電商",ic:"cart",tone:"#dfe8c4",team:["mkt","des","sup"],skill:[46,42,40],money:-10000,first:"sh_run",hard:2,min:1,d:"猜得準就賺，猜太多就堆在倉庫。",
    start:"第一檔期的商品目錄",goal:"一個檔期賣掉八成的貨",eco:{boom:1.04,slow:.95,crisis:1.02},era:["mobile"],
    lv:["選物小舖","人氣賣家","自有品牌","會員王國","定義季節的人"],spec:{brand:["自有品牌","賣價 +8%"],member:["會員制","需求預測誤差再減三成"]}},
  consult:{name:"企業顧問",ic:"brief",tone:"#e3dcf3",team:["sal","sup","des"],skill:[46,46,42],money:0,first:"co_shop",hard:1,min:1,d:"客戶說的問題，通常不是真正的問題。",
    start:"一家生意變差的小店",goal:"找出一個案子真正的原因",eco:{boom:1,slow:1.18,crisis:1.15},era:["cloud"],
    lv:["診斷師","顧問室","顧問公司","趨勢觀察家","老闆們的老闆"],spec:{truth:["直言不諱","答對的報酬再 +10%"],stay:["長期駐點","駐點月費 +40%"]}},
  film:{name:"影視動畫",ic:"clap",tone:"#e8d3ea",team:["des","des","mkt"],skill:[47,43,40],money:0,first:"fm_img",hard:2,min:2,d:"先花錢，再祈禱。每一步都能把機率往好的方向推。",
    start:"一件形象影片代工",goal:"拍出第一部自己的作品",eco:{boom:1.03,slow:1.04,crisis:1.08},era:["media"],
    lv:["兩人劇組","製作公司","電影公司","影業","時代的眼睛"],spec:{hit:["商業強片","小賺以上的機率 +8%"],art:["影展常客","作品帶來的名聲與品牌 ×2"]}},
  cyber:{name:"資安應變",ic:"shield",tone:"#d3d8e6",team:["eng","eng","sup"],skill:[47,42,42],money:-10000,first:"cy_check",hard:0,min:2,d:"平安的時候大家覺得你沒用；出事的時候，全世界只有你。",
    start:"兩位每月付費的客戶",goal:"第一次出事時準時救援",eco:{boom:1,slow:1.06,crisis:1.12},era:["cloud","aiage"],
    lv:["值班小隊","應變中心","防護公司","國家隊","看不見的盾牌"],spec:{fast:["閃電應變","每位待命的人多顧 2 位客戶"],deep:["深度防護","客戶出事機率 −35%"]}},
  edu:{name:"教育學院",ic:"book",tone:"#fbeab8",team:["crew","des","sup"],skill:[47,42,42],money:-10000,first:"ed_mat",hard:0,min:2,d:"最慢的生意，也是最長久的。學生會用各種方式回來。",
    start:"一班 15 位學生",goal:"第一屆畢業",eco:{boom:1,slow:1.12,crisis:1.22},era:["cloud","aiage"],
    lv:["補習班","學苑","學院","企業大學","半個產業的老師"],spec:{elite:["菁英教學","畢業生來應徵的能力 +8"],mass:["人人能學","每班人數上限 +50%"]}},
  esport:{name:"電競戰隊",ic:"trophy",tone:"#d9d0f2",team:["agt","mkt","sup"],skill:[47,42,42],money:0,first:"es_test",hard:3,min:2,d:"一整季的比賽，贏的是平常。",
    start:"五位先發、兩位替補（不算員工）",goal:"打完第一季，不要墊底",eco:{boom:1.05,slow:.94,crisis:.9},era:["media"],
    lv:["新人隊","挑戰者","甲級隊","職業隊","世界強權"],spec:{skill:["鐵血訓練","每週練習效果 +30%"],fans:["全民戰隊","贊助收入 +25%"]}},
  inn:{name:"旅宿",ic:"bed",tone:"#cfe8dc",team:["wrk","crew","sup"],skill:[46,44,42],money:-25000,first:"in_fix",hard:2,min:2,d:"同一間房間，淡季求人住，旺季一房難求。",
    start:"三個房間的小民宿",goal:"撐過第一個淡季",eco:{boom:1.1,slow:.92,crisis:.85},era:["greenage"],
    lv:["小民宿","風格旅店","主題旅館","旅館集團","旅行的理由"],spec:{style:["風格旅店","房價 +12%"],group:["連鎖旅館","維護與清潔費 −25%"]}}
};
var BIZ_KEYS=Object.keys(BIZ),CO_KEYS=["soft"].concat(BIZ_KEYS),BIZ_EASY=["soft","build","edu"];      // 推薦給第一次玩的人
var CO_SOFT=CFG.soft.info;
var BIZ_HARD=["簡單","普通","難","很難"];
var BIZ_XP=[0,15,80,400,2200],BIZ_LV_PROD=[0,0,1,3,6,8];      // 幾級、抵幾款產品（公司升級用）
var BIZ_FEE=[8000,25000,80000,250000,600000,1500000,3000000,6000000];
var BIZ_SCALE=[1,1.5,2.4,3.8,6.5,11,17,25,35,48];     // 公司階級越高，自營事業一次做多大
var LEAD_STY={safe:{name:"保守",m:.85,desc:"選安全的做法，收入約 85%，很少出事"},even:{name:"平衡",m:.9,desc:"照預設，收入約 90%"},rush:{name:"衝刺",m:.95,desc:"搶快搶大，收入約 95%，比較容易出事"}};

/* ---------- 案子 ----------
   biz 哪條線、lv 事業幾級才接得到、rate 報酬倍率（建造要先扣材料）。其他欄位跟原本的案子一樣 */
(function(){
  function C(biz,list){list.forEach(function(x){
    var t={id:x[0],name:x[1],need:x[2],sizes:x[3],biz:biz,lv:x[4]||1},o=x[5]||{};for(var k in o)t[k]=o[k];
    if(biz==="build")t.rate=1.6;if(biz==="aico")t.rate=1.15;CONTRACT_TYPES.push(t);if(x[6])WANT[x[0]]=x[6];
  });}
  C("build",[["shopfit","店面裝潢",{con:.6,des:.4},[0,1],1,{ph:{demo:2,elec:3,fit:5}},{con:"wood",des:"ux"}],
    ["oldhouse","老屋翻新",{con:.7,des:.3},[0,1],1,{ph:{demo:3,wall:3,elec:2,fit:2},more:.3},{con:"wood",des:"ux"}],
    ["plumb","水電工程",{con:1},[0,1],1,{ph:{elec:8,fit:2}},{con:"elec"}],
    ["showflat","樣品屋",{des:.6,con:.4},[1],2,{ph:{elec:3,fit:7}},{con:"wood",des:"ux"}],
    ["officefit","辦公室規劃",{con:.5,des:.5},[1],2,{ph:{demo:2,elec:3,fit:5}},{con:"elec",des:"ux"}],
    ["booth","展場搭建",{con:.7,des:.3},[0,1],2,{ph:{fit:10},fix:1},{con:"wood",des:"ux"}],
    ["school","校舍補強",{con:.85,des:.15},[2],3,{ph:{demo:2,wall:6,fit:2}},{con:"stru",des:"ux"}],
    ["factory","廠房興建",{con:.8,tech:.2},[2,3],3,{ph:{base:4,wall:3,elec:3}},{con:"stru",tech:"back"}],
    ["smart","智慧大樓整合",{con:.5,tech:.4,des:.1},[2,3],3,{ph:{base:2,wall:2,elec:4,fit:2}},{con:"elec",tech:"cld",des:"ux"}],
    ["center","社區活動中心",{con:.7,des:.3},[2],3,{ph:{base:4,wall:3,fit:3},soc:3,pay:.88},{con:"stru",des:"ux"}],
    ["heritage","古蹟修復",{con:.6,des:.4},[2],4,{ph:{demo:2,wall:4,fit:4},soc:5,norush:1},{con:"wood",des:"ux"}],
    ["bridge","橋梁與車站",{con:.8,tech:.2},[3,4],5,{ph:{base:5,wall:3,elec:2},ind:"gov"},{con:"stru",tech:"back"}]]);
  C("talent",[["tl_ad","業配企劃",{tal:.6,des:.4},[0,1],1,0,{tal:"plan",des:"brand"}],["tl_social","社群代操",{mkt:.6,tal:.4},[0,1],1,0,{mkt:"soc",tal:"plan"}],["tl_show","商演安排",{tal:1},[0,1],1,0,{tal:"nego"}],
    ["tl_song","主題曲企劃",{tal:.6,des:.4},[1,2],3,0,{tal:"plan",des:"anim"}],["tl_tour","城市觀光大使",{tal:.5,mkt:.3,des:.2},[2,3],4,{ind:"gov"},{tal:"nego",mkt:"pr",des:"brand"}]]);
  C("aico",[["ai_bot","客服機器人",{mod:.6,tech:.4},[0,1],1,{cap:-20},{mod:"lang",tech:"ai"}],["ai_doc","文件整理",{mod:.7,tech:.3},[0,1],1,{cap:-20,more:.25},{mod:"data",tech:"ai"}],["ai_menu","菜單翻譯",{mod:.7,des:.3},[0],1,{cap:-20,sp:"lang"},{mod:"lang",des:"ui"}],
    ["ai_fore","銷售預測",{mod:.6,tech:.4},[1],2,{cap:-12,sp:"dec"},{mod:"dec",tech:"ai"}],["ai_line","產線瑕疵檢測",{mod:.6,tech:.4},[1,2],2,{cap:-8,sp:"vis"},{mod:"vis",tech:"ai"}],["ai_voice","語音助理",{mod:.5,tech:.3,des:.2},[1],2,{cap:-8,sp:"voi"},{mod:"lang",tech:"ai",des:"ux"}],
    ["ai_med","醫療影像輔助",{mod:.7,tech:.3},[2],3,{cap:0,sp:"vis",care:1},{mod:"vis",tech:"secu"}],["ai_tutor","教學助教",{mod:.5,des:.3,tech:.2},[2],3,{cap:-3,sp:"lang"},{mod:"lang",des:"ux",tech:"ai"}],
    ["ai_warn","災害預警",{mod:.7,tech:.3},[2,3],4,{cap:0,sp:"dec",care:1,ind:"gov"},{mod:"dec",tech:"cld"}],["ai_exp","專用模型",{mod:.8,tech:.2},[3],4,{cap:0},{mod:"data",tech:"ai"}],["ai_lang","國家語言模型",{mod:.8,tech:.2},[4],5,{cap:8,sp:"lang",ind:"gov"},{mod:"lang",tech:"cld"}]]);
  C("event",[["ev_fair","社區市集",{fld:.5,mkt:.3,des:.2},[0,1],1,{open:1},{fld:"flow",mkt:"soc"}],["ev_party","公司尾牙",{fld:.7,des:.3},[0,1],1,0,{fld:"host",des:"brand"}],["ev_wed","婚禮",{fld:.6,des:.4},[0,1],1,0,{fld:"host",des:"brand"}],
    ["ev_launch","新品發表會",{fld:.4,mkt:.3,des:.3},[1],2,0,{fld:"flow",mkt:"pr"}],["ev_run","城市路跑",{fld:.7,mkt:.3},[1,2],2,{open:1},{fld:"flow",mkt:"soc"}],["ev_comic","動漫展",{fld:.5,des:.3,mkt:.2},[2],3,0,{fld:"flow",des:"art"}],
    ["ev_concert","演唱會",{fld:.6,mkt:.2,des:.2},[2,3],3,{open:1},{fld:"flow",mkt:"ads"}],["ev_nye","跨年晚會",{fld:.6,mkt:.2,des:.2},[3],4,{open:1},{fld:"flow",mkt:"pr"}],["ev_expo","國際博覽會",{fld:.5,des:.3,mkt:.2},[4],5,{ind:"gov"},{fld:"host",des:"brand"}]]);
  C("food",[["fd_menu","菜單設計",{fld:.6,mkt:.4},[0,1],1,0,{fld:"cook",mkt:"cont"}],["fd_cater","辦公室餐飲",{fld:1},[0,1],1,0,{fld:"cook"}],["fd_open","開店顧問",{fld:.5,mkt:.5},[1],2,0,{fld:"flow",mkt:"dmk"}],["fd_school","營養午餐",{fld:1},[1,2],2,0,{fld:"cook"}],["fd_hotel","飯店早餐",{fld:.8,mkt:.2},[2,3],3,0,{fld:"cook",mkt:"cont"}]]);
  C("shop",[["sh_run","代營運網店",{mkt:.4,sup:.4,des:.2},[0,1],1,0,{mkt:"dmk",sup:"solve",des:"ui"}],["sh_live","直播帶貨",{mkt:.7,des:.3},[0,1],1,0,{mkt:"soc",des:"brand"}],["sh_bag","福袋企劃",{mkt:.5,des:.5},[0,1],1,0,{mkt:"ads",des:"brand"}],["sh_pop","百貨快閃店",{mkt:.5,des:.5},[1,2],2,0,{mkt:"ads",des:"brand"}],["sh_cross","海外代購平台",{mkt:.5,sup:.5},[2,3],3,0,{mkt:"dmk",sup:"qc"}]]);
  C("consult",[["co_shop","小店診斷",{sup:.6,des:.4},[0,1],1,0,{sup:"solve",des:"ux"}],["co_flow","流程改善",{sup:.8,des:.2},[0,1],1,0,{sup:"qc",des:"ux"}],["co_heir","接班諮詢",{sup:1},[1],1,0,{sup:"cris"}],["co_brand","品牌重生",{des:.6,sup:.4},[1,2],2,0,{des:"brand",sup:"comm"}],
    ["co_ma","併購評估",{sup:.6,des:.4},[2,3],3,0,{sup:"qc",des:"ux"}],["co_city","城市觀光策略",{sup:.5,des:.3,mkt:.2},[3],4,{ind:"gov"},{sup:"comm",des:"brand",mkt:"pr"}]]);
  C("film",[["fm_img","形象影片",{des:.7,mkt:.3},[0,1],1,0,{des:"anim",mkt:"cont"}],["fm_mv","音樂錄影帶",{des:.8,mkt:.2},[0,1],1,0,{des:"anim",mkt:"cont"}],["fm_ani","動畫短片",{des:1},[1],2,0,{des:"anim"}],["fm_edu","教學影片",{des:.6,fld:.4},[1,2],2,0,{des:"anim",fld:"teach"}],["fm_fx","電影特效",{des:.7,tech:.3},[2,3],3,0,{des:"anim",tech:"front"}]]);
  C("cyber",[["cy_check","網站健檢",{tech:.8,sup:.2},[0,1],1,{sign:.4},{tech:"secu",sup:"solve"}],["cy_class","防詐課程",{sup:.8,tech:.2},[0,1],1,{sign:.25},{sup:"comm",tech:"secu"}],["cy_save","資料救援",{tech:.9,sup:.1},[0,1],2,{sign:.35},{tech:"back"}],["cy_pen","滲透測試",{tech:1},[1,2],2,{sign:.45},{tech:"secu"}],["cy_key","關鍵設施防護",{tech:.9,sup:.1},[2,3],3,{sign:.5,ind:"gov"},{tech:"secu"}]]);
  C("edu",[["ed_mat","教材設計",{des:.6,fld:.4},[0,1],1,0,{des:"ux",fld:"teach"}],["ed_corp","企業內訓",{fld:.7,sup:.3},[0,1],1,0,{fld:"teach",sup:"comm"}],["ed_old","銀髮族手機班",{fld:.6,sup:.4},[0],1,{soc:1},{fld:"teach",sup:"solve"}],["ed_camp","兒童創作營",{fld:.6,des:.4},[1],1,0,{fld:"teach",des:"art"}],["ed_online","線上課程",{des:.6,fld:.4},[1,2],2,0,{des:"anim",fld:"teach"}],["ed_gov","職訓計畫",{fld:.7,sup:.3},[2,3],3,{ind:"gov"},{fld:"teach",sup:"comm"}]]);
  C("esport",[["es_test","遊戲平衡測試",{tal:.7,sup:.3},[0,1],1,0,{tal:"plan",sup:"qc"}],["es_cup","企業盃賽事",{tal:.5,mkt:.3,sup:.2},[0,1],1,0,{tal:"plan",mkt:"soc"}],["es_class","校園電競課",{tal:.6,mkt:.4},[0,1],1,0,{tal:"scout",mkt:"cont"}],["es_cast","賽事轉播",{tal:.5,mkt:.5},[1,2],2,0,{tal:"plan",mkt:"cont"}],["es_league","聯賽營運",{tal:.6,mkt:.2,sup:.2},[2,3],3,0,{tal:"nego",mkt:"ads"}]]);
  C("inn",[["in_fix","民宿改造",{con:.7,fld:.3},[0,1],1,0,{con:"wood",fld:"host"}],["in_trip","員工旅遊承包",{fld:.7,sup:.3},[0,1],1,0,{fld:"host",sup:"comm"}],["in_run","飯店代營運",{fld:.6,sup:.4},[1,2],2,0,{fld:"host",sup:"qc"}],["in_isle","度假村規劃",{con:.5,fld:.3,des:.2},[2,3],3,0,{con:"stru",fld:"flow",des:"ux"}]]);
})();
var TPL={};CONTRACT_TYPES.forEach(function(t){TPL[t.id]=t;});
/* 新產業與客戶字尾 */
INDS.build="營建";INDS.trav="餐旅";INDS.media="媒體";
Object.assign(IND_OF,{"裝修":"build","管委會":"build","餐酒館":"trav","小吃店":"trav","飯店":"trav","電視台":"media","唱片行":"media","出版社":"media","劇團":"media"});
var IND_BASE=IND_KEYS.slice();["build","trav","media"].forEach(function(k){IND_KEYS.push(k);});
/* 這些客戶字尾只在開了對應事業時才會出現，免得原本的公司被影響 */
var BIZ_CLIENT={build:["室內裝修","管委會"],food:["小吃店","餐酒館"],inn:["飯店","餐酒館"],event:["劇團","飯店"],talent:["電視台","唱片行"],film:["電視台","出版社","劇團"],esport:["電視台"],shop:["出版社"]};

/* ================= 建造 ================= */
var WPH={demo:{name:"拆除",out:1,rain:.6,storm:0,wind:1,cold:.9},base:{name:"地基與結構",out:1,rain:.4,storm:0,wind:.7,cold:.8},wall:{name:"防水與外牆",out:1,rain:0,storm:0,wind:.7,cold:.8},
  elec:{name:"水電",rain:1,storm:.8,wind:1,cold:1},fit:{name:"裝修",rain:1,storm:.8,wind:1,cold:1}};
var WMAT=[{name:"省料",c:.26,q:-8,w:.25},{name:"標準",c:.35,q:0,w:.1},{name:"好料",c:.46,q:7,w:.03}];
var WCREW=[{name:"正常",m:1,c:0,s:.5,desc:"照進度走"},{name:"趕工",m:1.35,c:.15,s:-2,desc:"快 35%，每天安全 −2，多付 15% 工錢"},{name:"兩班制",m:1.7,c:.4,s:-1,desc:"快 70%，每天安全 −1，多付 40% 工錢"}];
var WQUOTE=[{name:"分期計價",m:1,desc:"做到一半先收四成"},{name:"總價承包",m:1.08,desc:"報酬 +8%，漲價自己吸收"},{name:"實報實銷",m:.93,desc:"報酬 −7%，漲價由客戶付"}];
var WEQ={truck:{name:"小貨車",cost:18000,lv:1,desc:"同時多開 1 個工地"},digger:{name:"挖土機",cost:90000,lv:3,desc:"地基與結構 ×1.4"},crane:{name:"塔式起重機",cost:600000,lv:4,desc:"所有工程施工 +10%，自建工期 −15%"}};
/* 自己蓋來賣：成本、天數、全賣完的收入 */
var WDEV={flat:{name:"套房公寓",cost:1.2e6,days:56,inc:1.5e6,desc:"門檻低、賣得快"},home:{name:"家庭住宅",cost:3e6,days:84,inc:3.9e6,desc:"穩穩賣"},soc:{name:"青年社宅",cost:4e6,days:84,inc:4.4e6,safe:1,desc:"政府保證收購，社會形象 +8"},
  park:{name:"廠辦園區",cost:8e6,days:112,inc:1.04e7,desc:"企業客戶會搬進來"},tower:{name:"商辦大樓",cost:1.5e7,days:140,inc:2.1e7,big:1,desc:"賺最多，景氣影響加倍"}};
var WPRE=[{name:"預售兩成",p:.2,cut:0},{name:"預售五成",p:.5,cut:.04},{name:"預售八成",p:.8,cut:.1}];
var WECO={boom:1.15,grow:1,reco:.98,slow:.85,crisis:.7};

/* ================= 網紅 ================= */
/* g 成長、s 黏著、r 風險 0～3、ad 適合的業配 */
var TPER={food:{name:"美食",g:1.15,s:1,r:1,ad:["餐飲","旅遊"]},game:{name:"遊戲實況",g:1,s:1.15,r:2,ad:["遊戲","3C"]},know:{name:"知識科普",g:.85,s:1.15,r:1,ad:["教育","金融"]},fun:{name:"搞笑短劇",g:1.3,s:.85,r:3,ad:["生活","遊戲"]},
  look:{name:"美妝穿搭",g:1,s:1,r:2,ad:["保養","服飾"]},trav:{name:"旅遊",g:1,s:1,r:2,ad:["旅遊","餐飲"]},fit:{name:"健身",g:.85,s:1.15,r:1,ad:["健康","3C"]},hand:{name:"手作木工",g:.8,s:1.3,r:1,ad:["生活","教育"]},
  pet:{name:"寵物",g:1.15,s:1,r:0,ad:["生活","健康"]},music:{name:"音樂",g:.85,s:1.3,r:2,ad:["服飾","金融"]}};
var TSLOT={film:{name:"拍片",e:-12,desc:"粉絲成長的主力"},live:{name:"直播",e:-15,desc:"黏著 +2，有打賞"},ad:{name:"業配",e:-10,desc:"主要收入，黏著 −2"},col:{name:"合作影片",e:-10,desc:"跟另一位藝人互相帶粉絲"},study:{name:"上課",e:-4,desc:"內容力或口條成長"},rest:{name:"休息",e:35,desc:"恢復心力"},meet:{name:"見面會",e:-25,lv:3,desc:"黏著 +8，有門票與周邊收入"}};
var TWIND={short:{name:"短影音季",d:"拍片效果 ×1.4"},live:{name:"直播季",d:"直播效果 ×2"},long:{name:"長片季",d:"內容力的影響加倍"},social:{name:"社群季",d:"合作影片 ×1.5"}};
var TSCAN={wrong:{name:"真的做錯了",best:0,hint:"對方拿得出證據"},mis:{name:"被誤會",best:1,hint:"影片被剪掉了前後文"},small:{name:"小事被放大",best:3,hint:"大家其實在看熱鬧"},rumor:{name:"有人造謠",best:1,hint:"發文的帳號是新開的"}};
/* 每種炎上選每種回應的好壞：2 最好、1 可以、0 普通、-1 更糟、-2 大災難。順序：道歉、澄清、沉默、幽默、暫停活動 */
var TSCAN_M={wrong:[2,-1,-1,-2,1],mis:[-1,2,0,0,-1],small:[-1,0,1,2,-1],rumor:[-1,2,-1,0,1]},TSCAN_ACT=["道歉","說明澄清","先不回應","幽默回應","暫停活動"];
var TCAP=[0,2,4,7,11,16],TDREAM=["開一場演唱會","出一本書","買房給爸媽","環島一圈","開一間小店","幫助一百隻流浪動物"];

/* ================= AI ================= */
var ASIZE={s:{name:"小型",ud:300,cap:-8,lv:1},m:{name:"中型",ud:1500,cap:-5,lv:1},l:{name:"大型",ud:8000,cap:5,lv:2},x:{name:"旗艦",ud:40000,cap:15,lv:4}};
var ASP={lang:"語言",vis:"影像",voi:"聲音",dec:"決策"};
/* 訓練資料的四種來源，可以混搭。q 能力加減、dq 資料品質（決定幻覺率和跟預估差多少）、c 費用 */
var ADATA={pub:{name:"公開資料",q:-3,dq:40,c:.4,desc:"便宜，內容雜，錯的也多"},buy:{name:"授權資料",q:4,dq:75,c:1.4,desc:"乾淨，一年後要續約"},self:{name:"自行標註",q:7,dq:90,c:1.78,desc:"最準，也最貴。開始訓練前要先標註幾天"},own:{name:"客戶回饋",q:6,dq:65,c:0,min:3,desc:"免費，要客戶同意，可能碰到隱私問題"}};
var ATEST=[{name:"5 天",d:5,e:.06},{name:"直接上線",d:0,e:.12},{name:"10 天，加找漏洞",d:10,e:.03},{name:"20 天，加外部專家",d:20,e:.01}];
var AUNIT=[1,2,5,15,40];                   // 每種規模的客戶上線後佔多少算力
var RACK={cost:12000,u:10,fee:600},CLOUD_FEE=120;

/* ================= 活動 ================= */
var EBOX={gear:"舞台設備",flow:"動線安全",food:"餐飲",back:"備援",pr:"宣傳"},EBOX_KEYS=Object.keys(EBOX);
var EVTS=[{b:"gear",t:"音響突然沒聲音"},{b:"gear",t:"投影機一直當機"},{b:"gear",t:"主燈閃了兩下就熄了"},{b:"flow",t:"入口排隊排到馬路上"},{b:"flow",t:"有位小朋友找不到爸媽"},{b:"flow",t:"有觀眾身體不舒服"},{b:"food",t:"便當晚到四十分鐘"},{b:"food",t:"飲料只剩三箱"},{b:"food",t:"有人對花生過敏"},
  {b:"back",t:"主講人的車卡在路上"},{b:"back",t:"場地跳電"},{b:"back",t:"吉祥物的頭不見了"},{b:"pr",t:"開場前十分鐘，座位只坐了一半"},{b:"pr",t:"來了兩倍的人"},{b:"pr",t:"記者全跑去隔壁的活動"}];
var EFIX=[["照準備好的計畫走",0,0],["加錢馬上解決",.25,.03],["全員下去幫忙",.12,0]];      // [說法, 成功率, 花掉報酬的幾成]
var EOWN={s:{name:"小型售票活動",c:12000,lv:3},m:{name:"戶外音樂節",c:60000,lv:4},l:{name:"城市的節日",c:260000,lv:5}};

/* ================= 餐飲 ================= */
var FSHOP={cloud:{name:"外送廚房",cost:25000,net:2200,lv:1,wx:-.05,desc:"沒有店面，看評價"},street:{name:"街邊小店",cost:40000,net:4000,lv:1,wx:.18,desc:"熟客多，下雨生意差"},mall:{name:"百貨專櫃",cost:90000,net:10000,lv:2,wx:-.05,desc:"人多，百貨要抽成"},block:{name:"商圈店",cost:120000,net:14000,lv:3,wx:.1,desc:"看商圈興衰"},rail:{name:"車站店",cost:200000,net:26000,lv:4,wx:0,desc:"客人最多，景氣影響加倍"}};
var FCAP=[0,3,6,12,24,40];
/* 菜色：[名字, 口味, 成本, 速度]，1～5 */
var DISH={beef:["紅燒牛肉麵",5,4,3],rice:["滷肉飯",4,1,5],dump:["手工水餃",4,2,3],curry:["南洋咖哩",4,3,4],fried:["鹽酥雞",4,2,4],salad:["烤時蔬沙拉",2,2,5],soup:["剝皮辣椒雞湯",5,3,2],tofu:["麻婆豆腐",3,1,5],bento:["招牌便當",3,2,5],pasta:["白醬義大利麵",4,3,3],hotpot:["一人小火鍋",5,4,2],toast:["起司蛋吐司",3,1,5],bubble:["黑糖珍奶",4,1,5],pudding:["焦糖布丁",4,1,4],pine:["鳳梨蝦球",5,5,3],veg:["香菇素燥飯",3,1,5]};
var FMENU=[3,8];

/* ================= 電商：六個檔期，每兩個月換一次 ================= */
/* 商品 [名字, 需求倍率, 怕什麼] */
var SSEA=[{name:"年節禮盒季",goods:[["堅果禮盒",1.2],["羊毛毯",1],["桌遊",.9],["茶具組",.7]]},{name:"春季開學季",goods:[["文具組",1.2],["後背包",1],["護眼檯燈",.8],["保溫瓶",1]]},{name:"母親節檔期",goods:[["保養組",1.2],["按摩器",.8],["甜點禮盒",1.1],["圍裙",.7]]},
  {name:"盛夏檔期",goods:[["涼感被",1.1],["防曬外套",1.1],["露營燈",.8],["冰淇淋機",.7]]},{name:"秋季選物",goods:[["月餅禮盒",1.2],["帆布鞋",1],["香氛蠟燭",.9],["登山包",.8]]},{name:"雙十一到年底",goods:[["驚喜福袋",1.4],["羽絨外套",1.1],["氣炸鍋",1],["交換禮物組",1.1]]}];
var SQTY=[["不進",0],["保守",.7],["剛好",1],["大膽",1.35],["梭哈",1.8]],SCOST=60,SPRICE=100,SCLEAR=35;

/* ================= 顧問：每題四種可能原因，每個原因有自己的線索 =================
   c 原因、k 三條指向它的線索（依查的地方）、n 其他地方查到的普通線索 */
var PLACE=["訪問老闆","查帳","訪問員工","現場觀察","問客人"];
var PUZ=[
  {t:"麵包店的生意越來越差",say:"一定是對面新開的店害的。",c:[["下午沒有補烤，想買的都沒有了",{1:"來客數沒變，是每個人買得變少",3:"下班時間架上是空的，很多人看一眼就走",4:"「想買的都沒有了」"}],["新師傅換了配方，味道變了",{1:"熟客回購少了三成",2:"新師傅說「我覺得少點糖比較健康」",4:"「跟以前吃的不一樣」"}],["對面的店真的搶走客人",{1:"來客數少了一半",3:"對面排隊排到轉角",4:"「對面剛開幕買一送一」"}],["店門口在施工，沒人走得進來",{1:"從三月開始，每天早上都沒有客人",3:"圍籬把招牌整個擋住了",2:"「客人都以為我們沒開」"}]]},
  {t:"員工一直離職的公司",say:"現在的年輕人都不能吃苦。",c:[["椅子太爛，大家腰痛",{2:"「我腰痛三個月了」",3:"每個人都自己帶靠墊",1:"看診請假的天數是同業兩倍"}],["同一位主管底下走了八個人",{1:"離職的人集中在同一個部門",2:"「會議室的門一關，大家就緊張」",3:"他一走過來，全場安靜"}],["薪水比附近少兩成",{1:"四年沒有調過薪",2:"「隔壁多給六千」",4:"離職的人都在同一條街上班"}],["工作永遠做不完",{1:"加班費高得嚇人",2:"「我上次準時下班是過年」",3:"晚上九點燈還全亮"}]]},
  {t:"遊樂園的人變多，錢卻沒變多",say:"票價是不是要再漲？",c:[["遊客吃喝都自己帶",{1:"餐飲收入少了四成",3:"草地上全是野餐墊",4:"「裡面的熱狗要兩百耶」"}],["年票賣得太便宜",{1:"入園人次一半是年票",4:"「我一個月來十次」",2:"「都是熟面孔」"}],["逃票的人變多",{1:"入口計數比門票多三百人",3:"後面的圍籬有一個洞",2:"「那個洞大家都知道啊」"}],["電費漲了一倍",{1:"光旋轉木馬就吃掉三成利潤",3:"沒有人坐的設施也一直在轉",2:"「關掉怕客人覺得冷清」"}]]},
  {t:"百年糕餅店要不要改口味",say:"爸爸說不能改，兒子說一定要改。",c:[["問題不是口味，是只有一種大盒裝",{4:"「我一個人住，吃不完」",1:"過節之外幾乎沒有生意",3:"有人拿起來又放回去"}],["年輕人不知道有這家店",{4:"「原來這裡是餅店喔」",1:"客人平均六十二歲",3:"招牌的字已經看不清楚"}],["新口味試吃反應真的很好",{4:"「芋頭的還有嗎」",2:"「我自己帶新口味回家」",1:"試賣的三天，業績多兩成"}],["價格十年沒漲，越賣越虧",{1:"每賣一盒虧八元",2:"「老闆說漲價對不起客人」",3:"客人說「這麼便宜喔」"}]]},
  {t:"診所的預約越來越空",say:"是不是附近的人都變健康了？",c:[["電話沒人接",{1:"每天有四十通未接來電",2:"「掛號、批價都是我一個人」",4:"「打了三次都沒人接」"}],["等太久，大家不想來",{3:"候診區坐滿，但診間空著",4:"「約三點，五點才看到」",1:"取消率是同業三倍"}],["醫師每週三都不在",{2:"「老闆週三要打球」",1:"週三的收入是零",4:"「我只有週三有空」"}],["網路評價被洗負評",{4:"「看到評價就不敢去了」",1:"新病人少了七成，老病人沒變",3:"負評都是同一天留的"}]]},
  {t:"工廠的不良品突然變多",say:"一定是新來的作業員不專心。",c:[["供應商換了便宜的材料",{1:"上個月材料成本少了一成",3:"新的箱子上印著別家的名字",2:"「這批摸起來就怪怪的」"}],["有一台機器快壞了",{3:"七號機有奇怪的聲音",1:"不良品都來自同一條線",2:"「報修單送出去兩個月了」"}],["晚班沒有人檢查",{1:"不良品全是晚上十點後做的",2:"「組長都七點就走了」",3:"檢查表是同一枝筆一次簽完的"}],["產線速度被調太快",{1:"產量多了三成，剛好是同一週開始",2:"「手都來不及」",3:"半成品在輸送帶尾端堆成一座山"}]]},
  {t:"書店辦了很多活動，還是賺不到錢",say:"大家真的不看書了。",c:[["活動場地費比書的利潤還高",{1:"每辦一場就虧三千",2:"「場地是跟隔壁租的」",3:"活動結束大家就直接走了"}],["客人來店裡看，回家網路買",{3:"很多人拿手機拍封面",4:"「網路打七九折」",1:"來客多三成，結帳少一成"}],["咖啡很好喝，但沒有座位",{4:"「想坐都沒位子」",3:"客人端著咖啡站在走道",1:"賺錢的其實是咖啡"}],["進書全憑老闆喜好",{1:"倉庫裡有四百本詩集",2:"「老闆說那本很重要」",4:"「想找的都沒有」"}]]},
  {t:"民宿的評價掉到三顆星",say:"客人越來越難伺候。",c:[["熱水只夠兩個人洗",{4:"「第三個人洗冷水」",3:"熱水器是十五年前的",1:"退款都發生在四人房"}],["照片跟實際差太多",{4:"「照片是用廣角拍的吧」",3:"官網的窗景是別的地方",1:"新客人幾乎不會來第二次"}],["隔壁開了一間熱炒店",{4:"「半夜一點還在乾杯」",3:"窗戶關起來還是很吵",1:"負評從五月開始，剛好是它開幕"}],["打掃只剩一個人",{2:"「我一天要整理十一間」",4:"「床底下有上一組的襪子」",3:"下午四點還有六間沒整理"}]]}
];

/* ================= 影視 ================= */
var FGEN={love:{name:"愛情",m:1},scare:{name:"驚悚",m:1},laugh:{name:"喜劇",m:1},hero:{name:"動作",m:1},kid:{name:"動畫",m:1},docu:{name:"紀錄片",m:.92,cold:1},hist:{name:"歷史",m:.94,cold:1},sci:{name:"科幻",m:1},dance:{name:"歌舞",m:.94,cold:1},food:{name:"美食",m:1}};
var FSCALE={s:{name:"短片",c:20000,p:260,lv:1,d:35},m:{name:"獨立長片",c:90000,p:900,lv:2,d:63},l:{name:"商業片",c:600000,p:3200,lv:3,d:105},x:{name:"大製作",c:3500000,p:9000,lv:4,d:154}};
var FFUND=[{name:"全部自己出",s:1},{name:"找人合資",s:.5}];
var FRES=[["慘賠",.25,.3],["小賠",.3,.8],["小賺",.25,1.2],["賣座",.15,2.5],["現象級",.05,6]];

/* ================= 資安 ================= */
var CYQ=[{t:"找出入口",a:["先全部斷線",.55,1],b:["一層一層查",.75,2]},{t:"擋住攻擊",a:["直接封鎖整個網段",.55,1],b:["只隔離中毒的機器",.75,2]},{t:"恢復服務",a:["用昨天的備份",.55,1],b:["逐台確認再上線",.75,2]}];
var CYT=["檔案全部被鎖住，要求付錢","網站首頁被換成一隻貓","客戶名單在論壇上被兜售","信箱自動寄出三千封廣告","密碼是 1234，被猜中了","半夜三點，伺服器一直重開機"];

/* ================= 教育 ================= */
var ESUB={code:{name:"程式",r:"eng",era:["mobile","cloud"]},design:{name:"設計",r:"des",era:["media"]},mkt:{name:"行銷",r:"mkt",era:["mobile","media"]},wood:{name:"木工",r:"wrk",era:["greenage"]},cook:{name:"料理",r:"crew",era:[]},ai:{name:"AI 應用",r:"mle",era:["aiage","robo"]},serve:{name:"客服與溝通",r:"sup",era:[]}};
var ESIZE=[[15,"小班"],[25,"中班"],[40,"大班"],[60,"超大班"]],ECAP=[0,2,4,7,12,20],ETUI=430;

/* ================= 電競 ================= */
var ESDO={base:{name:"練基本功",desc:"實力 +，疲勞 +"},tac:{name:"練新戰術",desc:"戰術熟練 +"},scout:{name:"研究對手",desc:"看得到對手下一場的戰術"},stream:{name:"開直播",desc:"粉絲與贊助 +"},rest:{name:"休息",desc:"狀態恢復"}};
var ESTAC={rush:{name:"快攻",beat:"late"},hold:{name:"控場",beat:"rush"},late:{name:"拖後期",beat:"hold"}};
var ESTEAM=["鐵拳高校","深夜網咖","藍鯨","北境狼群","泡麵隊","零下七度","紙飛機"],ESCUP=["","新人盃","次級聯賽","甲級聯賽","職業聯賽","世界聯賽"];

/* ================= 旅宿 ================= */
var INP=[["便宜",.8],["正常",1],["偏貴",1.25],["旺季價",1.6]],INC={sun:1.1,cloud:1,rain:.9,wind:.95,cold:.85,storm:.7};
/* 1～12 月的旅遊人潮 */
var INS=[1.15,1.2,.8,.95,.85,.95,1.45,1.4,.75,.95,.75,1.15],INCAP=[0,6,14,34,90,240];
var INREV={good:["窗外看得到樹，早上是被鳥叫醒的","老闆還記得我去年住過","早餐的蛋是現煎的"],bad:["浴室要走到走廊另一頭","隔壁房間的電視聽得一清二楚","床單洗得有點硬"]};

/* ================= 小事件：每條線每隔一陣子來一件 =================
   [線, 標題, 內容, [[選項, 說明, 效果], …]]。效果：m 錢（報酬單位）、rep 名聲、bra 品牌、soc 社會形象、mor 士氣、x 事業經驗、q 這條線的特殊數值 */
var BIZEV=[
  ["build","挖到老東西","怪手停了下來，土裡露出一排舊瓷器。",[["請學者快速記錄","停工 2 天",{m:-1,soc:2,wait:2}],["通報文化單位","停工 7 天，社會形象大增",{soc:6,wait:7}],["先蓋起來再說","可能被發現",{risk:.35,soc:-6}]]],
  ["build","牆裡有一封信","拆開舊牆，掉出一封四十年前的信。是前任屋主寫給孩子的。",[["花時間找到他的家人","客戶很感動",{m:-.5,rep:2,mor:3}],["交給客戶處理","",{rep:.5}]]],
  ["build","鋼筋漲價","供應商說下個月要漲兩成。",[["照原計畫","材料變貴",{m:-3}],["先囤一批貨","現在多花一點",{m:-2,x:.5}],["改設計，少用鋼筋","設計師要加班",{mor:-2}]]],
  ["build","鄰居說太吵","住在工地對面的奶奶，每天都站在窗邊看。",[["請大家吃飯","花點錢，敦親睦鄰",{m:-1,soc:2}],["改時段施工","慢一點",{wait:2}]]],
  ["build","師傅想帶徒弟","最資深的師傅說，想把手藝教給新人。",[["當然好","施工慢一點，團隊能力成長",{grow:"wrk"}],["等忙完再說","",{mor:-1}]]],
  ["talent","藝人媽媽打電話來","「他最近都沒有好好吃飯，你們會照顧他嗎？」",[["減少行程，請他回家吃飯","全部藝人心力 +",{q:{en:12,tr:5}}],["報告近況，請她放心","",{q:{tr:2}}]]],
  ["talent","粉絲寄來一箱手作娃娃","每一隻都縫得很認真，還附了名字。",[["擺在公司，拍照感謝","黏著 +",{q:{st:3},mor:1}],["轉送給兒童醫院","社會形象 +",{soc:3}]]],
  ["talent","演算法突然改了","一覺醒來，所有人的觀看數都掉了一半。",[["大家一起研究新做法","花點錢上課",{m:-1.5,q:{ta:1}}],["照原本的做","粉絲會少一點",{q:{fan:-.05}}]]],
  ["aico","{A}學會講冷笑話","客戶傳來截圖：「{A}剛剛跟我說了一個關於烏龜的笑話。」",[["留著，挺可愛的","好感 +",{bra:1.5,mor:2}],["修掉","客戶放心",{rep:1}]]],
  ["aico","機房太熱","溫度計停在 34 度。",[["花錢加空調","",{m:-2}],["降載三天","算力少一點",{q:{heat:3}}],["開窗戶","真的有這個選項",{q:{heat:2},win:1,mor:1}]]],
  ["aico","創作者說你用了他的作品","他很生氣，也拿出了對照圖。",[["查證後付授權費","",{m:-3,soc:3,rep:1}],["下架那部分資料","模型能力少一點",{q:{cap:-1}}]]],
  ["aico","使用者對 AI 說了很難過的話","客服在紀錄裡看到，一位使用者對{A}說，他撐不下去了。",[["加上求助資訊與真人轉接","該花的錢",{m:-1.5,soc:4,mor:2}],["請專業團隊一起設計","投入更多",{m:-3,soc:7,rep:1}]]],
  ["event","求婚想插進流程","有位觀眾偷偷跑來後台，手裡拿著一個小盒子。",[["幫他安排！","全場一起尖叫",{rep:1.5,mor:2}],["結束後再幫他佈置","",{rep:.5}]]],
  ["event","最後一位觀眾捨不得走","他說，這是他爸爸生前最想來的活動。",[["陪他多坐一會兒","團隊會記得今天",{mor:3,soc:1}],["送他一張簽名海報","",{bra:.6}]]],
  ["food","美食評論家匿名來訪","店長說，今天有一位客人每道菜都點，還拿小本子寫字。",[["像平常一樣招待","看平常的品質",{foodTest:1}],["請他試吃新菜","",{m:-.6,bra:1}]]],
  ["food","奶奶的食譜","一位老奶奶說她要搬去跟女兒住，想把滷汁的配方留下來。",[["用她的名字做一道菜","招牌菜，品質 +",{q:{q:5},soc:2}],["謝謝她，請她吃飯","",{mor:1}]]],
  ["food","冰箱壞了一整晚","早上打開，裡面是溫的。",[["全部丟掉","損失一些",{m:-2}],["挑還能用的","可能出事",{risk:.4,rep:-3}]]],
  ["shop","商品被明星帶紅","昨晚有位歌手戴著它上節目，一夜之間問的人多了十倍。",[["緊急加訂","多賣一波",{m:2.5,bra:1}],["限量發售","品牌 +",{bra:3}]]],
  ["shop","整批顏色印錯","說好的墨綠，來的是螢光綠。",[["當限量版賣","有人就愛這種",{m:1,mor:1}],["退回重做","",{m:-1.5,rep:1}]]],
  ["shop","貨櫃卡在港口","同一艘船上還有三千雙黃色雨鞋。",[["加錢走空運","",{m:-2.5}],["請客人等一週","",{rep:-1}]]],
  ["consult","客戶不想聽實話","報告寫到第三頁，他說：「可以不要寫是我嗎？」",[["換個說法，但不改結論","",{rep:1.5,x:.5}],["照實寫","尊重你的人會更尊重你",{rep:2.5,m:-1}]]],
  ["consult","三年後的感謝卡","「照你說的做，我們現在有三家店了。」",[["貼在牆上","",{mor:4,bra:1}]]],
  ["film","主角理光頭來了","他說：「我覺得角色需要。」劇本裡他是髮型師。",[["改劇本","意外地好",{q:{q:2}}],["戴假髮","",{m:-.8}]]],
  ["film","下雨了，但場景更美","攝影師說：「千萬不要停。」",[["繼續拍","全隊淋濕",{q:{q:3},mor:-1}],["收工避雨","",{mor:1}]]],
  ["cyber","攻擊者留了一張求職信","「我找到你們客戶三個漏洞，請問有缺人嗎？」",[["請他來聊聊","也許是個人才",{x:1,rep:.5}],["通報，照程序走","",{rep:1.5}]]],
  ["cyber","原來是貓踩到電源","全公司衝到機房，發現一隻橘貓睡在插座旁邊。",[["幫貓做一個窩","",{mor:4}],["插座加蓋","",{rep:.5}]]],
  ["edu","最老的學生 78 歲","他坐在第一排，每次都最早到。",[["請他上台分享","全班都哭了",{soc:3,q:{w:3}}],["送他一台平板","",{m:-.6,soc:2}]]],
  ["edu","有人付不出學費","他說下個月一定補，然後把頭低了下來。",[["先上課，以後再說","社會形象 +",{m:-.6,soc:3,q:{w:1}}],["幫他申請獎助","",{soc:2}]]],
  ["esport","選手的爸爸第一次來看比賽","他以前總說：「打電動能當飯吃嗎？」",[["留最好的位子給他","全隊狀態 +",{q:{fo:12}}],["請他上台合照","粉絲 +",{q:{fan:.06}}]]],
  ["esport","隊服印錯名字","「鐵拳」印成「鐵拳頭」。",[["就這樣穿吧","意外變成流行",{q:{fan:.08},mor:1}],["連夜重印","",{m:-.8}]]],
  ["inn","客人留下一隻貓","牠坐在櫃台，好像已經在這裡上班了。",[["正式錄取","評價 +",{q:{rv:4},mor:3}],["幫牠找家","",{soc:2}]]],
  ["inn","作家想住三個月寫書","他說付不起全額，但會把這裡寫進書裡。",[["便宜租給他","品牌 +",{bra:2.5,m:.6}],["照原價","",{m:1.4}]]],
  ["inn","停電的晚上","大家都跑到大廳，有人拿出了吉他。",[["點蠟燭、煮薑茶","很難忘的一晚",{q:{rv:5},m:-.2}],["退費道歉","",{m:-1,q:{rv:1}}]]]
];

/* ---------- 事業專用的房間和家具 ----------
   ROOMS 的 biz 是哪些事業線才蓋得了（sys-biz.js 的 canBuildRoom）；家具誰都能買，擺在合適的房間才有加成 */
var FURN_BASE=FURN_KEYS.length,ROOM_BASE=ROOM_KEYS.length,FURN_BIZ=[];
(function(){
  function F(cat,id,name,cost,w,o){var T=BD.ITEMS[id]={name:name,cost:cost,w:w,h:1,cat:cat,solid:[[0,0,w,1]],turns:1,pw:cost<300?3:cost<800?5:cost<1600?8:cost<3200?12:16};for(var k in o||{})T[k]=o[k];FURN_KEYS.push(id);FURN_BIZ.push(id);}
  F("work","draft","工程圖桌",1400,2);
  F("work","editd","剪輯台",2800,2);
  F("show","helmet","安全帽架",260,1);
  F("show","cardw","名片牆",700,2,{solid:[[0,.3,2,.6]],pt:.6});
  F("show","standee","人形立牌",240,1,{solid:[[.15,.3,.7,.5]],pt:.3});
  F("care","mirror","鏡牆",1800,3,{solid:[[0,.3,3,.5]],pt:.6});
  F("rest","speaker","音響",900,1,{pt:.3});
  F("rest","piano","鋼琴",3600,2,{pt:1.2});
  F("food","stove","爐台",2400,2);
  F("tech","gpu","GPU 機櫃",3800,1);
  F("tech","esdesk","電競桌",1600,2);
  function R(k,o,min,good,need,plus){ROOMS[k]=o;ROOM_KEYS.push(k);function P(s,d){return s.split(" ").map(function(x){var a=x.split(/[:*]/);return {id:a[0],n:+a[1]||d};});}RNEED[k]={min:min,good:good,need:P(need,1),plus:P(plus,4)};}
  R("siteoffice",{name:"工務所",office:true,roles:["wrk"],bonus:.2,cost:11000,up:360,stage:0,biz:["build","inn"],tone:"#f6dcb8",ic:"hammer",desc:"工務人員產出 +20%"},[12,3,4],54,"desk:2 draft","draft*2 helmet*2 cabinet printer*2 whiteb*2 tool*1 shelf d_plant");
  R("agency",{name:"經紀部",office:true,roles:["agt"],bonus:.2,cost:10000,up:320,stage:0,biz:["talent","esport","film"],tone:"#f6cfdb",ic:"star",desc:"經紀人產出 +20%"},[12,3,4],48,"desk:2 cardw","cardw*2 standee*3 sofa*2 printer*2 armchair whiteb*1 d_poster d_trophy*2 d_plant");
  R("modellab",{name:"模型實驗室",office:true,roles:["mle"],bonus:.2,cost:18000,up:600,stage:0,biz:["aico"],tone:"#cfdcf6",ic:"spark",desc:"AI 工程師產出 +20%，可以多放 8 台機櫃，訓練更快"},[15,3,4],60,"desk:2 gpu","gpu*4 screens*2 ac*2 srv*3 whiteb*2 cabinet shelf d_plant");
  R("rehearse",{name:"排練室",cost:14000,up:420,stage:1,biz:["talent"],tone:"#ead9f4",ic:"mega",desc:"藝人進修的效果 ×1.5"},[20,4,4],64,"mirror speaker","mirror*2 speaker*3 piano*1 light*3 sofa*2 cooler*1 d_neon*2 armchair d_plant");
  R("testkit",{name:"試吃廚房",cost:14000,up:420,stage:0,biz:["food"],tone:"#fce0c0",ic:"dish",desc:"餐點品質 +4，效果越高加越多，最多 +12"},[15,3,4],54,"stove kitchen","stove*3 kitchen*2 fridge*2 dine*2 coffee*1 cabinet cooler*1 d_plant");
  R("editroom",{name:"剪輯室",cost:13000,up:400,stage:0,biz:["film"],tone:"#e8d3ea",ic:"clap",desc:"作品品質 +3，效果越高加越多，最多 +9"},[12,3,4],48,"editd","editd*3 speaker*2 screens*1 sofa*2 standee*2 divider d_lamp d_poster");
  R("esroom",{name:"電競訓練室",cost:16000,up:500,stage:0,biz:["esport"],tone:"#d9d0f2",ic:"trophy",desc:"選手練習更快、比賽戰力 +"},[20,4,4],64,"esdesk:3","esdesk*5 screens*2 speaker*2 sofa*2 vending*1 ac*1 d_neon*2 d_trophy*2 cooler*1");
  // 房間搭配：有座位的房間產出 +，跟原本的搭配同一套規則
  var N={depot:{name:"料到就開工",a:["siteoffice"],b:["warehouse","proto"],out:.05},star:{name:"藝人隨叫隨到",a:["agency"],b:["media","livestudio","rehearse","esroom"],out:.05},
    gpu:{name:"算力不塞車",a:["modellab"],b:["server","datacenter","lab"],out:.05},cut:{name:"拍完馬上剪",a:["studio","content"],b:["editroom"],out:.05},taste:{name:"香味飄過來",a:["mkt"],b:["testkit"],out:.04}};
  Object.keys(N).forEach(function(id){LAYS[id]=N[id];LAYS_KEYS.push(id);N[id].a.forEach(function(a){N[id].b.forEach(function(b){[a+"|"+b,b+"|"+a].forEach(function(p){(LAY_PAIR[p]=LAY_PAIR[p]||[]).push(id);});});});});
  ["siteoffice","agency","modellab"].forEach(function(a){LAY_OFFICE.push(a);[a+"|pantry","pantry|"+a].forEach(function(p){(LAY_PAIR[p]=LAY_PAIR[p]||[]).push("coffee");});});
  LAY_LOUD.push("rehearse","esroom");LAY_OF.modellab=LAY_OF.lab;if(LAY_GRP.tech)LAY_GRP.tech.rooms.push("modellab");SUN_NO.push("editroom","esroom");
})();
