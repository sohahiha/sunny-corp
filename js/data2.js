"use strict";
/* ================= 擴充資料表 =================
   在 data.js、core.js 之後載入，把新內容加進原本的表格。只放資料，不放規則。 */
var CAT_BASE=CAT_KEYS.slice(),RES_BASE=RES_KEYS.slice(),PLOT_BASE=PLOT_KEYS.slice();   // 1.0 版原有的內容

/* ================= 新職位 =================
   support:true 的職位不產出點數，而是看「夠不夠用」（cov），影響全公司。 */
(function(){
  function add(k,name,short,color,out,outName,ic,desc,when,test,sup){ROLES[k]={name:name,short:short,color:color,out:out,outName:outName,ic:ic,desc:desc,when:when,unlock:test,support:sup!==false};ROLE_KEYS.push(k);}
  add("pm","產品經理","產品","#ae9bd6","pm","統籌","target","產品方向與排程：開發更快、評分更高","小型公司",function(){return G.stage>=1;});
  add("ops","營運","營運","#9bbd74","ops","協調","gear","流程與跨部門協調：全公司產出與組織能力 +","小型公司",function(){return G.stage>=1;});
  add("res","研究員","研究","#6fb0c4","rp","研究","flask","專心做研究，直接產出研究點數","研發實驗室",function(){return roomsOf("lab").length>0;},false);
  add("hrs","人資專員","人資","#e0a58c","hrs","人資","people","招募、留才與培訓：離職率 −、培訓費 −","人資室",function(){return roomsOf("hr").length>0;});
  add("data","資料分析師","數據","#5f9fd8","data","分析","chart","市場潛力與行銷效果 +，看得懂對手","研究「數據分析」",function(){return !!G.research.done.data;});
  add("cre","內容創作者","內容","#e58fb0","mkt","內容","camera","做內容累積熱度，品牌好感 +","行銷部 2 級或內容工作室",function(){return roomLvSum("mkt")>=2||roomsOf("content").length>0;},false);
  add("sec","資安工程師","資安","#6d78a8","sec","防護","lock","降低漏洞、當機與外洩風險","中型企業",function(){return G.stage>=2;});
  add("law","法務","法務","#8f8478","law","法務","brief","合約、專利、法規與併購","中型企業",function(){return G.stage>=2;});
  add("fin","財務","財務","#d8b04a","fin","財務","money","利息、稅務與預算控制","中型企業",function(){return G.stage>=2;});
  add("hwe","硬體工程師","硬體","#5aa58c","tech","技術","chip","也產出技術點數，硬體良率與評分 +","研究「硬體實驗室」",function(){return !!G.research.done.hw;},false);
  add("scm","供應鏈專員","供應","#c98a4a","scm","供應","box","採購、庫存與物流：供貨更穩","研究「硬體實驗室」",function(){return !!G.research.done.hw&&G.stage>=2;});
  add("exe","高階主管","高管","#4b4a6a","exe","策略","crown","組織能力 +，帶領分公司與子公司","大型企業",function(){return G.stage>=3;});
})();
var ROLE_BASE=["eng","des","sal","mkt","sup"];

/* 每個職位的專長：做相關專案會變熟，太久沒用會生疏 */
var SKILLS={
  eng:{front:"前端",back:"後端",mob:"行動",cld:"雲端",ai:"AI",secu:"資安"},
  des:{ui:"介面",brand:"品牌",anim:"動畫",art:"遊戲美術",ux:"使用者研究"},
  sal:{cold:"陌生開發",ent:"企業銷售",nego:"談判",succ:"客戶成功"},
  mkt:{soc:"社群",ads:"廣告",cont:"內容",pr:"公關",dmk:"數據行銷"},
  sup:{solve:"問題處理",comm:"社群維護",qc:"品質控管",cris:"危機溝通"},
  pm:{plan:"規劃",talk:"溝通",mkt:"市場",data:"數據"},ops:{flow:"流程",coord:"協調",vend:"供應商",auto:"自動化"},
  res:{base:"基礎研究",appl:"應用研究",pat:"專利",era:"前瞻科技"},hrs:{rec:"招募",trn:"培訓",cul:"文化",care:"關懷"},
  data:{mod:"建模",viz:"視覺化",exp:"實驗",mkt:"市場"},cre:{vid:"影片",wri:"寫作",live:"直播",comm:"社群"},
  sec:{def:"防禦",red:"攻擊測試",audit:"稽核",priv:"隱私"},law:{con:"合約",ip:"智財",reg:"法規",ma:"併購"},
  fin:{bud:"預算",tax:"稅務",inv:"投資",risk:"風險"},hwe:{cir:"電路",mech:"機構",firm:"韌體",qa:"測試"},
  scm:{buy:"採購",stk:"庫存",ship:"物流",risk:"風險"},exe:{str:"策略",lead:"領導",ext:"對外",ma:"併購"}
};
/* 專案類型想要的專長 */
var WANT={
  tool:{tech:"mob",des:"ui"},game:{tech:"mob",des:"art"},web:{tech:"front",des:"ux"},social:{tech:"back",des:"ui"},saas:{tech:"cld",des:"ux"},hw:{tech:"back",des:"ui"},ai:{tech:"ai",des:"ux"},
  video:{tech:"cld",des:"anim"},live:{tech:"back",des:"anim"},edu:{tech:"front",des:"ux"},fintech:{tech:"secu",des:"ux"},health:{tech:"secu",des:"ux"},home:{tech:"back",des:"ui"},wear:{tech:"mob",des:"ui"},
  car:{tech:"secu",des:"ui"},robot:{tech:"ai",des:"ux"},entai:{tech:"ai",des:"ux"},creator:{tech:"front",des:"brand"},gplat:{tech:"cld",des:"art"},cgame:{tech:"cld",des:"art"},sat:{tech:"back",des:"ui"},energy:{tech:"cld",des:"ui"},
  site:{tech:"front",des:"ui"},brand:{des:"brand",tech:"front"},shop:{tech:"front",des:"ux"},app:{tech:"mob",des:"ui"},system:{tech:"back",des:"ui"},campaign:{mkt:"ads"},art:{des:"art"},cs:{sup:"solve"},platform:{tech:"cld",des:"ux"},
  consult:{tech:"back",mkt:"dmk"},dx:{tech:"cld",des:"ux",sup:"qc"},si:{tech:"back",des:"ui"},cmig:{tech:"cld"},aiad:{tech:"ai",des:"ux"},contentsv:{des:"brand",mkt:"cont"},opsv:{sup:"qc",tech:"back"},gov:{tech:"secu",des:"ux"},nation:{tech:"secu",des:"ux",sup:"qc"},gplan:{tech:"cld",des:"ux"}
};
Object.assign(TRAITS,{
  leader:{name:"天生領袖",desc:"當主管時帶人效果 +"},frugal:{name:"精打細算",desc:"薪水要求比較低"},global:{name:"國際派",desc:"願意外派，海外適應快"},
  creative:{name:"點子王",desc:"容易提出新產品想法"},calm:{name:"處變不驚",desc:"危機時士氣不受影響"},gossip:{name:"八卦王",desc:"交友快，但也容易傳壞消息"}
});
TRAIT_KEYS.push("leader","frugal","global","creative","calm","gossip");
var GOALS={promo:"當上主管",pay:"存第一桶金",family:"工作與家庭平衡",startup:"有一天自己創業",master:"成為業界頂尖",abroad:"到國外工作"};
var HOBBIES=["爬山","烘焙","攝影","桌遊","慢跑","養貓","樂團","釣魚","園藝","看展","打羽球","收集公仔"];
var MGR_STYLES={inspire:{name:"激勵型",desc:"團隊士氣 +"},strict:{name:"嚴格型",desc:"產出 +，士氣 −"},innov:{name:"創新型",desc:"成長 +"},steady:{name:"穩健型",desc:"疲勞 −"},politic:{name:"政治型",desc:"對外關係好，但官僚 +"}};
var DEPT_GOALS={none:{name:"不設目標",desc:"照平常做"},growth:{name:"成長",desc:"產出 +6%，疲勞 +12%"},quality:{name:"品質",desc:"品質 +5%，產出 −4%"},cost:{name:"成本",desc:"房間維護費 −，士氣 −2"},innov:{name:"創新",desc:"能力成長 +20%，產出 −3%"},stable:{name:"穩定",desc:"士氣 +3，產出 −2%"}};
var CH_REC=[
  {id:"job",name:"人力銀行",cost:0,desc:"一般管道，什麼人都有"},
  {id:"campus",name:"校園徵才",cost:1500,desc:"年輕、能力低、潛力高，薪水便宜"},
  {id:"hunter",name:"獵頭公司",cost:9000,desc:"人少，但能力明顯比較高"},
  {id:"refer",name:"員工推薦",cost:600,desc:"忠誠度高，士氣越好推薦越多"},
  {id:"social",name:"社群徵才",cost:2500,desc:"設計、行銷、內容類的人比較多"},
  {id:"alumni",name:"校友網絡",cost:1200,desc:"找回離職的老同事"}
];

/* ================= 公司文化 ================= */
var CULTURE={
  pace:{name:"工作節奏",a:"準時生活",b:"高速衝刺"},auth:{name:"決策方式",a:"由上而下",b:"員工自主"},risk:{name:"風險態度",a:"穩健保守",b:"大膽實驗"},
  qual:{name:"品質標準",a:"快速上市",b:"精雕細琢"},voice:{name:"對外態度",a:"低調務實",b:"高調品牌"},soc:{name:"社會責任",a:"利潤優先",b:"永續公益"}
};
var CULT_KEYS=Object.keys(CULTURE);
var PROGRAMS={
  okr:{name:"目標管理制度",cost:40,cul:{auth:-4,pace:3},desc:"組織能力 +4，官僚 +",org:4},
  propose:{name:"員工提案制度",cost:35,cul:{auth:6,risk:3},desc:"員工更常提出新點子"},
  review:{name:"設計評審會",cost:30,cul:{qual:6,pace:-2},desc:"品質優先，速度稍慢"},
  ship:{name:"每週上線日",cost:20,cul:{qual:-5,pace:5},desc:"快速推出，技術債累積較快"},
  fail:{name:"失敗分享會",cost:25,cul:{risk:6,auth:2},desc:"產品失敗時士氣不會掉"},
  audit:{name:"風險審查會",cost:30,cul:{risk:-6},desc:"事故機率 −"},
  talk:{name:"公開演講計畫",cost:45,cul:{voice:6},desc:"品牌專業度 +"},
  quiet:{name:"專注日（不開會）",cost:10,cul:{voice:-3,pace:-4},desc:"疲勞 −"},
  volunteer:{name:"公益假",cost:55,cul:{soc:7},desc:"社會形象 +"},
  lean:{name:"成本競賽",cost:0,cul:{soc:-5,pace:3},desc:"維護費 −8%，士氣 −2"},
  mentor:{name:"師徒制",cost:40,cul:{auth:1,qual:2},desc:"新人成長 +15%"}
};

/* ================= 新房間 ================= */
(function(){
  function add(k,o){ROOMS[k]=o;ROOM_KEYS.push(k);}
  add("pmroom",{name:"產品管理室",office:true,roles:["pm"],bonus:.2,cost:12000,up:360,stage:1,tone:"#d9d0ea",ic:"target",desc:"產品經理專用，評分與版本效率 +"});
  add("opsroom",{name:"營運室",office:true,roles:["ops"],bonus:.2,cost:10000,up:320,stage:1,tone:"#d5e4c0",ic:"gear",desc:"營運人員專用，跨部門協調更順"});
  add("gym",{name:"健身房",cost:14000,up:420,stage:1,tone:"#cfe5c4",ic:"heart",desc:"疲勞恢復 +、生病機率 −"});
  add("library",{name:"圖書館",cost:11000,up:260,stage:1,tone:"#ead7b4",ic:"book",desc:"研究點數 +6%、專長成長更快"});
  add("legal",{name:"法務室",office:true,roles:["law"],bonus:.2,cost:18000,up:500,stage:2,tone:"#ddd3c4",ic:"brief",desc:"法務專用，合約與專利更有利"});
  add("finroom",{name:"財務室",office:true,roles:["fin"],bonus:.2,cost:18000,up:500,stage:2,tone:"#f1e0ab",ic:"money",desc:"財務專用，利息與稅務支出 −"});
  add("datalab",{name:"資料分析室",office:true,roles:["data"],bonus:.2,cost:20000,up:560,stage:1,res:"data",tone:"#bcd6ea",ic:"chart",desc:"分析師專用，市場預測更準"});
  add("seccenter",{name:"資安中心",office:true,roles:["sec"],bonus:.25,cost:30000,up:800,stage:2,res:"secu",tone:"#c9cddd",ic:"lock",desc:"資安專用，漏洞與事故 −"});
  add("content",{name:"內容工作室",office:true,big:true,roles:["cre"],bonus:.25,cost:24000,up:700,stage:2,tone:"#f3cdd9",ic:"camera",desc:"內容創作者專用，社群與品牌好感 +"});
  add("uxlab",{name:"使用者研究室",cost:22000,up:560,stage:2,res:"ux",tone:"#e6d6ee",ic:"people",desc:"新產品評分 +0.08／級、流失 −"});
  add("classroom",{name:"培訓教室",cost:20000,up:480,stage:2,tone:"#f2dfb8",ic:"book",desc:"培訓費 −15%／級，上課多 +1 能力"});
  add("clinic",{name:"諮商與醫務室",cost:16000,up:460,stage:2,tone:"#d8f1df",ic:"heart",desc:"生病機率 −15%／級、離職率 −8%／級"});
  add("nursery",{name:"托育空間",cost:20000,up:620,stage:2,tone:"#fde3c6",ic:"home",desc:"有家庭的員工士氣 +、離職 −"});
  add("showroom",{name:"展示中心",big:true,cost:42000,up:1100,stage:2,tone:"#d6e7f0",ic:"star",desc:"客戶信任與品牌信任 +"});
  add("garden",{name:"屋頂花園",cost:26000,up:520,stage:2,tone:"#cfe5c4",ic:"tree",desc:"士氣 +2／級、舒適與永續分數 +3／級"});
  add("solar",{name:"太陽能設施",cost:38000,up:200,stage:2,res:"green",tone:"#c9dcea",ic:"spark",desc:"房間維護費 −6%／級、永續形象 +"});
  add("livestudio",{name:"直播間",cost:26000,up:640,stage:2,res:"immersive",tone:"#e9d3e8",ic:"camera",desc:"每天累積產品熱度與粉絲"});
  add("proto",{name:"原型工坊",cost:36000,up:900,stage:2,res:"hw",tone:"#e6d4ae",ic:"chip",desc:"硬體產品開發點數 −7%／級"});
  add("hwtest",{name:"硬體測試室",office:true,big:true,roles:["hwe","scm"],bonus:.2,cost:40000,up:1000,stage:2,res:"hw",tone:"#c3e3d3",ic:"chip",desc:"硬體工程師與供應鏈專用，良率 +"});
  add("warehouse",{name:"物流倉庫",big:true,cost:46000,up:900,stage:2,res:"sensor",tone:"#d8c39c",ic:"box",desc:"硬體庫存緩衝，斷貨影響 −"});
  add("press",{name:"記者會廳",big:true,cost:70000,up:1500,stage:3,tone:"#e8c9c0",ic:"mega",desc:"上市熱度 +15%／級、危機處理更有利"});
  add("innolab",{name:"創新實驗室",big:true,cost:80000,up:1900,stage:3,tone:"#d6e7f0",ic:"spark",desc:"內部創業團隊的基地"});
  add("museum",{name:"公司博物館",big:true,cost:90000,up:1200,stage:3,tone:"#eadcc0",ic:"crown",desc:"展示公司歷史，忠誠與好感 +"});
  add("datacenter",{name:"資料中心",big:true,cost:160000,up:4200,stage:3,res:"cloud",tone:"#c5cad6",ic:"server",desc:"大量伺服器容量，供雲端與 AI 使用"});
  add("board",{name:"董事會會議室",big:true,cost:120000,up:2000,stage:4,tone:"#d9c3a0",ic:"meeting",desc:"投資人滿意度 +"});
  add("gops",{name:"全球營運中心",big:true,cost:240000,up:5000,stage:6,tone:"#bcd6ea",ic:"globe",desc:"海外營運效率 +8%／級"});
})();
var DC_CAP=[0,400000,900000,1800000];

/* ================= 公司階級（上市之後） ================= */
STAGES.push(
  {name:"全國企業",rent:190000,loan:4000000,fee:3000000,req:{staff:70,rep:60,revenue:7000000,org:45,floors:2},desc:"可以在國內各城市開分公司，也能試著把產品賣到海外"},
  {name:"跨國企業",rent:240000,loan:8000000,fee:9000000,req:{staff:95,rep:62,revenue:18000000,cities:3,countries:3,org:55},desc:"開放海外辦公室、合資與收購本土公司"},
  {name:"全球集團",rent:320000,loan:16000000,fee:25000000,req:{staff:150,revenue:38000000,cities:5,countries:8,overseas:22,subs:2,org:58},desc:"多產業生態系：子公司、平台與供應鏈"},
  {name:"產業領袖",rent:400000,loan:30000000,fee:60000000,req:{revenue:62000000,countries:10,patents:20,standards:3,trust:65,first:1},desc:"制定標準的公司，整個產業看你怎麼走"},
  {name:"傳奇企業",rent:480000,loan:50000000,fee:120000000,req:{revenue:80000000,overseas:30,morale:70,museum:1,heir:1,years:10},desc:"公司已經比任何一個人都長久"}
);
var STAGE_UNLOCK=["","建立部門、實驗室、人資與客服","攝影棚、餐廳、智慧硬體、客戶競標與公司定位","AI 助理、超大型案、加開樓層、併購與內部創業","股價、股東會、公開財報、併購市場","國內分公司、海外上架與代理、戰略級專案","海外辦公室、合資、收購本土公司、全球營運中心","子公司分拆上市、開放平台、產業聯盟","制定產業標準、專利授權談判、基金會","接班、公司歷史書與傳承"];

/* ================= 外包：服務、產業、客戶 ================= */
CONTRACT_TYPES.push(
  {id:"consult",name:"數位顧問",need:{tech:.5,mkt:.5},sizes:[1,2],stage:2},
  {id:"si",name:"系統整合",need:{tech:.95,des:.05},sizes:[2,3],stage:2},
  {id:"contentsv",name:"品牌內容服務",need:{des:.6,mkt:.4},sizes:[1,2],stage:2},
  {id:"opsv",name:"客服營運代管",need:{sup:.8,tech:.2},sizes:[2,3],stage:2},
  {id:"cmig",name:"雲端遷移",need:{tech:1},sizes:[1,2,3],res:"cloud"},
  {id:"dx",name:"企業數位轉型",need:{tech:.7,des:.2,sup:.1},sizes:[2,3],stage:3},
  {id:"gov",name:"公共服務系統",need:{tech:.7,des:.3},sizes:[2,3],stage:3,ind:"gov"},
  {id:"aiad",name:"AI 導入專案",need:{tech:.9,des:.1},sizes:[2,3],res:"ai"},
  {id:"nation",name:"國家級基礎建設",need:{tech:.75,des:.2,sup:.05},sizes:[4],stage:5,ind:"gov"},
  {id:"gplan",name:"跨國平台計畫",need:{tech:.7,des:.3},sizes:[4],stage:5}
);
CSIZE.push({name:"戰略級",pts:[9000,14000],days:[100,140],ppp:30,lead:2600,room:3,stage:5,rep:12});
var INDS={fin:"金融",med:"醫療",edu:"教育",ret:"零售",mfg:"製造",ent:"娛樂",gov:"政府",agri:"農業",log:"物流",eng:"能源"};
var IND_KEYS=Object.keys(INDS);
var IND_OF={"銀行":"fin","保險":"fin","醫院":"med","製藥":"med","診所":"med","牙醫":"med","補習班":"edu","書店":"edu","學院":"edu","食品":"ret","百貨":"ret","咖啡":"ret","烘焙":"ret","花店":"ret","豆花":"ret","單車行":"ret",
  "建設":"mfg","汽車":"mfg","重工":"mfg","旅行社":"ent","民宿":"ent","瑜珈":"ent","影業":"ent","電信":"eng","電力":"eng","物流":"log","航空":"log","農場":"agri","生技":"agri","市政府":"gov","公共局":"gov"};
CLIENT_L.push("學院","重工","影業","電力","生技","市政府","公共局");CLIENT_S.push("農場");
var IND_CAT={fintech:"fin",health:"med",edu:"edu",web:"ret",hw:"mfg",robot:"mfg",game:"ent",video:"ent",energy:"eng",car:"mfg",saas:"fin"};     // 產業經驗幫得上忙的產品
var CLIENT_P={price:{name:"價格敏感",desc:"報酬 −8%，對品質不挑"},quality:{name:"品質至上",desc:"品質影響加倍"},speed:{name:"速度優先",desc:"期限短，提早完成有獎金"},rel:{name:"重視關係",desc:"信任累積更快，常介紹客戶"}};
var CLIENT_PK=Object.keys(CLIENT_P);
var PAYH={early:{name:"付款爽快",d:0},month:{name:"月結",d:0},late:{name:"常常拖款",d:14}};

/* ================= 新產品類型 ================= */
(function(){
  function add(k,o,names){CATS[k]=o;CAT_KEYS.push(k);PNAME_B[k]=names;}
  add("edu",{name:"線上教育",ic:"book",need:{tech:.5,des:.5},pts:1.2,base:9000,arpu:.12,load:.6,decay:.16,aud:{stu:1.35,work:1.15,fam:1.1,biz:.9},desc:"訂閱穩定、品牌好，內容品質要顧",res:"subs",stage:2,reg:"content"},["學堂","課堂","語言","自習室"]);
  add("creator",{name:"創作者工具",ic:"camera",need:{tech:.5,des:.5},pts:1.3,base:14000,arpu:.085,load:.8,decay:.24,aud:{stu:1.3,work:1.1,fam:.7,biz:.9},desc:"剪輯、繪圖、排版，競爭激烈",res:"commu",stage:2},["剪輯","畫布","工作室","編輯器"]);
  add("health",{name:"健康科技",ic:"heart",need:{tech:.6,des:.4},pts:1.5,base:10000,arpu:.13,load:.6,decay:.15,aud:{stu:.8,work:1.1,fam:1.35,biz:.9},desc:"有社會價值，醫療法規比較嚴",res:"health",stage:2,reg:"privacy"},["健康","睡眠","藥盒","體脂"]);
  add("wear",{name:"穿戴裝置",ic:"clock",need:{tech:.6,des:.4},pts:1.5,base:7000,arpu:.2,load:.2,decay:.42,aud:{stu:1.1,work:1.25,fam:1,biz:.7},desc:"品牌加分，但一年就要換代",res:"sensor",stage:2,hw:true,reg:"safety"},["手錶","戒指","眼鏡","耳環"]);
  add("video",{name:"影音平台",ic:"camera",need:{tech:.55,des:.45},pts:1.7,base:60000,arpu:.03,load:1.6,decay:.2,aud:{stu:1.35,work:1.05,fam:1.1,biz:.4},desc:"創作者生態強，版權與伺服器成本高",res:"reco",stage:3,plat:true,reg:"content"},["影音","TV","短片","放映室"]);
  add("live",{name:"直播平台",ic:"mega",need:{tech:.6,des:.4},pts:1.6,base:34000,arpu:.045,load:2.2,decay:.3,aud:{stu:1.4,work:1,fam:.7,biz:.4},desc:"即時互動與打賞，審核壓力大",res:"immersive",stage:3,plat:true,reg:"content"},["直播","開台","現場"]);
  add("fintech",{name:"金融科技",ic:"money",need:{tech:.75,des:.25},pts:1.6,base:8000,arpu:.2,load:.5,decay:.13,aud:{stu:.8,work:1.3,fam:1,biz:1.25},desc:"收入高，最看信任與法規",res:"fintech",stage:3,reg:"finance"},["錢包","支付","理財","記帳通"]);
  add("home",{name:"智慧家居",ic:"home",need:{tech:.6,des:.4},pts:1.6,base:6000,arpu:.24,load:.4,decay:.28,aud:{stu:.6,work:1,fam:1.45,biz:.7},desc:"硬體加服務，買一台會再買第二台",res:"iot",stage:3,hw:true,reg:"privacy"},["門鎖","燈泡","溫控","管家機"]);
  add("energy",{name:"永續能源管理",ic:"spark",need:{tech:.8,des:.2},pts:1.7,base:260,arpu:6.5,load:14,decay:.1,aud:{stu:.2,work:.7,fam:.8,biz:1.5},desc:"企業與政策市場，壽命很長",res:"energy",stage:3,ent:true,reg:"green"},["電網","碳管家","節能"]);
  add("car",{name:"車用軟體",ic:"box",need:{tech:.75,des:.25},pts:2,base:1200,arpu:1.7,load:3,decay:.15,aud:{stu:.4,work:1.2,fam:1.2,biz:1.2},desc:"跟車廠合作，安全要求很高",res:"car",stage:4,ent:true,reg:"safety"},["車機","導航","座艙"]);
  add("entai",{name:"企業 AI",ic:"spark",need:{tech:.85,des:.15},pts:2,base:320,arpu:7.5,load:36,decay:.15,aud:{stu:.2,work:.8,fam:.2,biz:1.55},desc:"高價合約，客戶很在意資料安全",res:"agent",stage:4,ent:true,reg:"ai"},["智腦","代理人","AI 中台"]);
  add("robot",{name:"機器人服務",ic:"chip",need:{tech:.75,des:.25},pts:2.4,base:800,arpu:3.4,load:6,decay:.2,aud:{stu:.3,work:.8,fam:1.1,biz:1.45},desc:"製造、物流、照護，成本與工安要控管",res:"robot",stage:4,hw:true,ent:true,reg:"safety"},["機器人","搬運手","巡檢犬"]);
  add("gplat",{name:"遊戲平台",ic:"game",need:{tech:.6,des:.4},pts:2.2,base:40000,arpu:.06,load:1.2,decay:.12,aud:{stu:1.4,work:1.1,fam:.8,biz:.3},desc:"開發者越多越強，抽成是學問",res:"devplat",stage:4,plat:true,reg:"antitrust"},["遊戲庫","玩家站","遊戲城"]);
  add("cgame",{name:"雲端遊戲",ic:"cloud",need:{tech:.65,des:.35},pts:2,base:26000,arpu:.08,load:4,decay:.24,aud:{stu:1.35,work:1.1,fam:.9,biz:.3},desc:"不用主機就能玩，伺服器成本很重",res:"edge",stage:4},["雲玩","串流機","隨開即玩"]);
  add("sat",{name:"衛星通訊",ic:"globe",need:{tech:.85,des:.15},pts:3,base:3600,arpu:.68,load:4,decay:.1,aud:{stu:.6,work:1,fam:1,biz:1.4},desc:"全球都收得到，投入非常大",res:"space",stage:6,reg:"trade"},["星鏈網","衛星通","天線"]);
})();
CATS.hw.hw=true;CATS.saas.ent=true;["social","web","game","ai"].forEach(function(k){CATS[k].plat=true;});
CATS.social.reg="content";CATS.ai.reg="ai";CATS.hw.reg="safety";CATS.web.reg="consumer";CATS.saas.reg="privacy";
(function(){                            // 對手在新類型的強項
  var S=[{saas:1,entai:6.2,edu:5.4,video:6,gplat:5.6,fintech:5.4},{fintech:6.2,edu:5.8,energy:5.6,home:5.4},{live:6.4,video:6.2,gplat:6.2,cgame:6,creator:5.8},{creator:6.3,health:5.8,edu:5.6,entai:5.8},{home:6.4,wear:6.2,car:6.4,robot:6.4,energy:6,sat:6.2}];
  RIVALS.forEach(function(r,i){Object.keys(S[i]).forEach(function(c){if(!r.str[c])r.str[c]=S[i][c];});});
})();

/* 企劃選項 */
var BMODELS={
  std:{name:"標準",u:1,a:1,r:0,desc:"這類產品最常見的做法"},free:{name:"免費＋廣告",u:1.35,a:.7,r:0,desc:"使用者多、每人賺少，隱私觀感 −",not:["saas","entai","energy","car","robot","hw","wear","home"]},
  sub:{name:"訂閱制",u:.82,a:1.18,r:.25,desc:"流失較低、收入穩",res:"subs"},buy:{name:"一次買斷",u:.9,a:1.15,r:-.15,desc:"初期收入高，後面靠新客",only:["tool","game","hw","wear","home","creator"]},
  cut:{name:"平台抽成",u:1.05,a:1.02,r:.05,desc:"適合有商家或開發者的產品",only:["web","gplat","video","live","social","creator"]},ent:{name:"企業授權",u:.75,a:1.3,r:.3,desc:"跟公司簽約，穩定但成長慢",only:["saas","entai","energy","tool","ai","car","edu","robot"]}
};
var PRICES={low:{name:"平價",u:1.18,a:.84,desc:"使用者 +18%，收入／人 −16%"},mid:{name:"中等",u:1,a:1,desc:"跟市場一樣"},high:{name:"高價",u:.8,a:1.22,desc:"使用者 −20%，收入／人 +22%，要有好評分撐"}};
var SELLS={quality:{name:"品質",aud:"biz"},price:{name:"價格",aud:"fam"},speed:{name:"速度",aud:"work"},design:{name:"設計",aud:"stu"},social:{name:"社群感",aud:"stu"},ai:{name:"AI",aud:"work"},privacy:{name:"隱私",aud:"biz"},green:{name:"永續",aud:"fam"}};
var DEVM={own:{name:"自己做",pts:1,cost:0,q:0,desc:"全部自己來"},out:{name:"部分外包",pts:.65,cost:9,q:-.25,desc:"點數 −35%，花錢、品質 −"},open:{name:"開源合作",pts:.85,cost:0,q:0,desc:"點數 −15%，好感 +，但沒有專利"},lic:{name:"授權技術",pts:.75,cost:5,q:.05,desc:"點數 −25%，付授權費"}};
var LAUNCHM={normal:{name:"一般上市",desc:"直接推出"},quiet:{name:"低調上架",desc:"首日少，但評價壓力小"},beta:{name:"公開測試",desc:"多 7 天，技術債 −、評分更穩"},global:{name:"全球同步",desc:"海外同時上市，要有海外市場"},pilot:{name:"企業試點",desc:"先給客戶試用，信任 +",only:"biz"}};
var DEVICES={phone:"手機",pc:"電腦",web:"網頁",console:"主機",wear:"穿戴",car:"車載",robot:"機器人"};
var DEV_BASE={tool:"phone",game:"phone",web:"web",social:"phone",saas:"web",hw:"phone",ai:"phone",video:"phone",live:"phone",edu:"web",fintech:"phone",health:"phone",home:"phone",wear:"wear",car:"car",robot:"robot",entai:"web",creator:"pc",gplat:"pc",cgame:"web",sat:"pc",energy:"web"};
/* 更新種類：k 佔原開發點數的比例 */
var UPD={
  big:{name:"大版本",k:.2,desc:"新功能：新鮮度 +40，評分可能上升，技術債 +5"},patch:{name:"小更新",k:.06,desc:"修 bug：技術債 −8、新鮮度 +8"},
  refac:{name:"重構",k:.14,desc:"技術債 −55，沒有新功能"},pack:{name:"擴充內容",k:.12,desc:"新鮮度 +25、熱度 +",only:["game","video","edu","live","gplat","cgame","creator"]},
  port:{name:"平台移植",k:.15,desc:"多一種裝置，市場潛力 +10%"},aiup:{name:"加入 AI 功能",k:.18,desc:"收入 +10%，伺服器與隱私風險 +",res:"ai"},
  remake:{name:"重製版",k:.5,desc:"老產品重新上市，新鮮度回滿、技術債歸零"}
};
/* 產品之間的互相加成 */
var SYN=[["social","game"],["social","video"],["social","web"],["social","live"],["video","creator"],["live","creator"],["hw","home"],["hw","wear"],["wear","health"],["home","energy"],["saas","entai"],["saas","fintech"],["web","fintech"],["ai","tool"],["ai","home"],["ai","edu"],["gplat","game"],["gplat","cgame"],["car","ai"],["robot","ai"],["sat","car"],["edu","video"],["saas","tool"]];

/* ================= 科技樹：六大分支 ================= */
var BRANCH={soft:"軟體工程",prod:"產品與設計",biz:"商業與市場",org:"組織與人才",hwr:"硬體與製造",aif:"AI 與未來"};
(function(){
  var B={agile:"soft",design:"prod",ecom:"biz",social:"soft",cloud:"soft",data:"biz",qa:"soft",brand:"biz",bot:"aif",hw:"hwr",talent:"org",green:"org",ai:"aif",global:"biz"};
  Object.keys(B).forEach(function(k){RESEARCH[k].b=B[k];});
  function add(b,k,name,cost,need,desc,o){RESEARCH[k]=Object.assign({name:name,cost:cost,need:need,desc:desc,b:b},o||{});RES_KEYS.push(k);}
  add("prod","ux","使用者研究",240,["design"],"評分 +0.15，可蓋使用者研究室、做問卷訪談");
  add("org","remote","遠端協作",220,[],"開放混合與遠端辦公，遠端產出 +");
  add("soft","ci","持續整合",260,["qa"],"更新的工作量 −20%，技術債累積 −30%");
  add("soft","secu","資安防護",300,["cloud"],"事故機率 −35%，可蓋資安中心");
  add("biz","subs","訂閱經濟",300,["ecom"],"解鎖「線上教育」、訂閱制與組合包");
  add("org","know","知識管理",320,["remote"],"組織能力 +6，有人離職時影響較小");
  add("org","divers","多元招募",320,["talent"],"應徵者 +2，海外人才願意加入");
  add("biz","commu","社群營運",360,["social","brand"],"解鎖「創作者工具」，開放粉絲社群與投票");
  add("biz","channel","通路策略",400,["brand"],"行銷疲勞 −30%，開放體驗門市與聯名");
  add("hwr","sensor","感測器",400,["hw"],"解鎖「穿戴裝置」與物流倉庫");
  add("prod","a11y","無障礙設計",320,["ux"],"家庭客群市場 +10%，社會形象 +");
  add("org","lead","領導力培訓",420,["talent"],"每位主管多帶 3 人");
  add("soft","micro","微服務",420,["cloud","ci"],"機房容量 +30%，當機影響減半");
  add("hwr","iot","智慧家居標準",500,["sensor"],"解鎖「智慧家居」");
  add("org","exp","員工體驗",500,["know"],"士氣 +3，離職率 −15%");
  add("biz","pricing","價格最佳化",520,["data"],"產品收入 +6%，看得到定價建議");
  add("soft","privacy","隱私工程",520,["secu"],"品牌信任 +，隱私法規更容易合規");
  add("prod","immersive","沉浸式介面",600,["ux"],"解鎖「直播平台」與直播間，娛樂類評分 +0.2");
  add("aif","ml","機器學習",600,["data"],"推薦與預測更準：市場潛力 +5%");
  add("hwr","battery","電池技術",650,["sensor"],"硬體產品變舊速度 −15%");
  add("prod","health","健康資料標準",650,["ux","data"],"解鎖「健康科技」");
  add("prod","reco","個人化推薦",700,["ux","data"],"流失 −15%，解鎖「影音平台」");
  add("hwr","recycle","回收材料",700,["green","sensor"],"硬體成本 −5%，永續形象 +");
  add("biz","gbrand","全球品牌",700,["global"],"海外品牌成長 +30%");
  add("biz","fintech","金融技術",800,["ecom","secu"],"解鎖「金融科技」");
  add("prod","behav","行為設計",800,["reco"],"產品收入 +8%，但社會形象慢慢下降");
  add("hwr","resil","供應鏈韌性",800,["sensor"],"供應中斷影響減半");
  add("aif","aisafe","AI 安全",900,["ai"],"AI 法規合規 +，AI 產品信任 +");
  add("soft","edge","邊緣運算",900,["micro"],"海外營運效率 +8%，解鎖「雲端遊戲」");
  add("hwr","energy","能源管理",1000,["green","battery"],"解鎖「永續能源管理」");
  add("aif","nlp","自然語言",1000,["ml"],"海外在地化速度 +50%");
  add("soft","devplat","開發者平台",1100,["micro","data"],"產品可以開放平台，解鎖「遊戲平台」");
  add("hwr","autofac","自動化工廠",1100,["sensor"],"工廠可以升級自動化");
  add("hwr","car","車用電子",1200,["battery"],"解鎖「車用軟體」");
  add("aif","vision","電腦視覺",1200,["ml"],"工廠良率 +，健康與車用評分 +0.15");
  add("aif","gen","生成式 AI",1400,["ai","ml"],"所有開發點數 −8%");
  add("hwr","robot","機器人",1500,["battery","ai"],"解鎖「機器人服務」");
  add("aif","agent","AI 代理人",2400,["gen"],"解鎖「企業 AI」，客服處理量 +30%");
  add("aif","space","太空通訊",4500,["edge"],"解鎖「衛星通訊」");
  add("aif","quantum","量子運算",6000,["agent"],"研究點數 +25%，公司專業形象大增");
  RES_KEYS.forEach(function(k){if(!RESEARCH[k].spec&&RESEARCH[k].cost>=500&&RES_BASE.indexOf(k)<0)RESEARCH[k].cost=Math.round(RESEARCH[k].cost*1.6/50)*50;});   // 後期科技要花更久
  // 專精：每條分支一項，整局最多選 3 項
  add("soft","sp_soft","專精：工程文化",1600,["ci","micro"],"技術產出 +8%",{spec:1});
  add("prod","sp_prod","專精：產品美學",1600,["ux","reco"],"所有產品評分 +0.25",{spec:1});
  add("biz","sp_biz","專精：商業帝國",1600,["pricing","channel"],"產品收入 +7%",{spec:1});
  add("org","sp_org","專精：理想職場",1600,["exp","lead"],"組織能力 +10、士氣 +3",{spec:1});
  add("hwr","sp_hw","專精：垂直整合",1600,["battery","autofac"],"硬體類收入 +15%",{spec:1});
  add("aif","sp_ai","專精：AI 原生公司",1600,["gen"],"AI 類市場 +15%，開發點數 −5%",{spec:1});
})();
var SPEC_MAX=3;

/* ================= 時代 ================= */
var ERAS=[
  {id:"mobile",name:"行動網路",hot:["tool","game","social"],cold:[],tip:"手機 App、社群、行動支付"},
  {id:"cloud",name:"雲端服務",hot:["saas","web","edu"],cold:["tool"],tip:"訂閱、資料中心"},
  {id:"media",name:"影音內容",hot:["video","live","creator","game"],cold:["web"],tip:"直播、短影音、創作者"},
  {id:"aiage",name:"AI 助理",hot:["ai","entai","edu"],cold:["tool","social"],tip:"個人化、自動化、代理人"},
  {id:"device",name:"智慧硬體",hot:["hw","wear","home","car"],cold:["game"],tip:"穿戴、家居、車載"},
  {id:"robo",name:"機器人",hot:["robot","car","entai"],cold:["saas"],tip:"製造、物流、照護"},
  {id:"greenage",name:"永續科技",hot:["energy","health","home"],cold:["hw","video"],tip:"碳管理、回收、能源"},
  {id:"spaceage",name:"太空與新材料",hot:["sat","robot","energy"],cold:["cgame"],tip:"衛星、通訊、新製造"}
];

/* ================= 國家與城市 =================
   size 市場規模（台灣＝1）、price 價格敏感、lang 在地化難度、reg 法規嚴格度、stab 穩定、fxv 匯率波動。
   這些是為了遊戲平衡設定的相對數值，不代表真實統計。 */
var COUNTRIES={
  tw:{name:"台灣",lon:121,lat:24,tz:8,size:1,grow:.02,price:.5,tax:.12,lang:0,reg:{privacy:1,content:1,labor:1,trade:0},stab:.95,fxv:.01,comp:5.4,pref:{hw:1.1,game:1.05},pay:"超商、行動支付、信用卡"},
  jp:{name:"日本",lon:138,lat:37,tz:9,size:2.6,grow:.01,price:.35,tax:.16,lang:.7,reg:{privacy:2,content:1,labor:2,trade:1},stab:.97,fxv:.03,comp:6,pref:{game:1.35,robot:1.3,tool:1.1,social:.9},pay:"便利商店、電子票證"},
  kr:{name:"韓國",lon:128,lat:36,tz:9,size:1.5,grow:.015,price:.45,tax:.15,lang:.6,reg:{privacy:2,content:1,labor:2,trade:1},stab:.93,fxv:.03,comp:6.2,pref:{game:1.3,live:1.35,wear:1.15,video:1.1},pay:"信用卡、行動支付"},
  sg:{name:"新加坡",lon:104,lat:1,tz:8,size:.45,grow:.025,price:.3,tax:.08,lang:.15,reg:{privacy:2,content:2,labor:1,trade:0},stab:.99,fxv:.015,comp:5.6,pref:{fintech:1.4,saas:1.25,entai:1.2},pay:"信用卡、轉帳"},
  vn:{name:"越南",lon:107,lat:16,tz:7,size:.8,grow:.07,price:.85,tax:.1,lang:.55,reg:{privacy:1,content:2,labor:1,trade:1},stab:.85,fxv:.04,comp:4.8,pref:{social:1.25,game:1.2,web:1.2,hw:.8},pay:"貨到付款、電子錢包"},
  in:{name:"印度",lon:78,lat:21,tz:5,size:2.8,grow:.065,price:.95,tax:.15,lang:.45,reg:{privacy:1,content:2,labor:1,trade:2},stab:.82,fxv:.045,comp:5.4,pref:{fintech:1.3,edu:1.35,video:1.2,wear:.8},pay:"即時轉帳、電子錢包"},
  au:{name:"澳洲",lon:134,lat:-25,tz:10,size:.75,grow:.02,price:.35,tax:.15,lang:.2,reg:{privacy:2,content:1,labor:2,trade:1},stab:.97,fxv:.03,comp:5.3,pref:{health:1.2,energy:1.35,edu:1.1},pay:"信用卡"},
  us:{name:"美國",lon:-98,lat:39,tz:-6,size:5.5,grow:.025,price:.4,tax:.16,lang:.3,reg:{privacy:1,content:1,labor:1,trade:2},stab:.9,fxv:.02,comp:7,pref:{saas:1.25,ai:1.2,video:1.15,cgame:1.1},pay:"信用卡、訂閱扣款"},
  ca:{name:"加拿大",lon:-105,lat:56,tz:-5,size:.95,grow:.02,price:.4,tax:.14,lang:.3,reg:{privacy:2,content:1,labor:2,trade:1},stab:.97,fxv:.025,comp:5.8,pref:{ai:1.2,health:1.15,energy:1.1},pay:"信用卡、轉帳"},
  uk:{name:"英國",lon:-2,lat:54,tz:0,size:1.7,grow:.015,price:.4,tax:.15,lang:.25,reg:{privacy:3,content:2,labor:2,trade:1},stab:.93,fxv:.03,comp:6.1,pref:{fintech:1.35,edu:1.15,game:1.05},pay:"簽帳卡、行動支付"},
  de:{name:"德國",lon:10,lat:51,tz:1,size:2,grow:.012,price:.35,tax:.18,lang:.5,reg:{privacy:3,content:2,labor:3,trade:1},stab:.96,fxv:.02,comp:6,pref:{car:1.4,robot:1.25,energy:1.25,social:.8},pay:"轉帳、發票付款"},
  br:{name:"巴西",lon:-52,lat:-12,tz:-3,size:1.5,grow:.045,price:.8,tax:.19,lang:.55,reg:{privacy:2,content:1,labor:2,trade:2},stab:.8,fxv:.06,comp:5,pref:{social:1.35,live:1.2,web:1.1,saas:.85},pay:"即時支付、分期"}
};
var COUNTRY_KEYS=Object.keys(COUNTRIES);
/* talent 應徵者能力加減、n 應徵人數、wage 薪資、rent 租金、clus 聚落加成 */
var CITIES={
  taipei:{name:"台北",c:"tw",lon:121.5,lat:25,type:"首都科技城",talent:0,n:1,wage:1,rent:1,clus:{roles:["eng","mkt"],cats:["web","ai"]},life:.6,innov:.7,comp:.7,dis:"颱風",fest:"跨年煙火"},
  hsinchu:{name:"新竹",c:"tw",lon:121,lat:24.8,type:"科學城",talent:4,n:.8,wage:1.08,rent:.8,clus:{roles:["hwe","eng","res"],cats:["hw","wear"]},life:.55,innov:.85,comp:.8,dis:"強風",fest:"科學園區日"},
  taichung:{name:"台中",c:"tw",lon:120.7,lat:24.1,type:"製造城市",talent:-1,n:.9,wage:.9,rent:.6,clus:{roles:["hwe","scm","ops"],cats:["hw","robot"]},life:.75,innov:.5,comp:.4,dis:"地震",fest:"爵士音樂節"},
  tainan:{name:"台南",c:"tw",lon:120.2,lat:23,type:"大學城",talent:-2,n:1,wage:.84,rent:.5,clus:{roles:["res","des"],cats:["edu","energy"]},life:.85,innov:.6,comp:.3,dis:"豪雨",fest:"古都藝術季"},
  kaohsiung:{name:"高雄",c:"tw",lon:120.3,lat:22.6,type:"港口城市",talent:-2,n:.9,wage:.86,rent:.5,clus:{roles:["scm","sup","cre"],cats:["game","home"]},life:.8,innov:.5,comp:.35,dis:"颱風",fest:"港都燈會"},
  tokyo:{name:"東京",c:"jp",lon:139.7,lat:35.7,type:"創意城市",talent:5,n:1.2,wage:1.45,rent:1.9,clus:{roles:["des","cre"],cats:["game","robot"]},life:.7,innov:.8,comp:.9,dis:"地震",fest:"電玩展"},
  osaka:{name:"大阪",c:"jp",lon:135.5,lat:34.7,type:"製造城市",talent:2,n:1,wage:1.25,rent:1.3,clus:{roles:["hwe","sal"],cats:["hw","home"]},life:.75,innov:.6,comp:.6,dis:"地震",fest:"夏日祭典"},
  seoul:{name:"首爾",c:"kr",lon:127,lat:37.5,type:"創意城市",talent:4,n:1.1,wage:1.25,rent:1.4,clus:{roles:["cre","mkt"],cats:["live","game"]},life:.6,innov:.8,comp:.9,dis:"寒流",fest:"流行音樂節"},
  singapore:{name:"新加坡",c:"sg",lon:103.8,lat:1.3,type:"金融城市",talent:5,n:.8,wage:1.6,rent:2,clus:{roles:["fin","law","sal"],cats:["fintech","saas"]},life:.85,innov:.75,comp:.8,dis:"豪雨",fest:"金融科技節"},
  hcmc:{name:"胡志明市",c:"vn",lon:106.7,lat:10.8,type:"新興市場城市",talent:-3,n:1.4,wage:.5,rent:.45,clus:{roles:["eng","sup"],cats:["social","web"]},life:.6,innov:.55,comp:.4,dis:"淹水",fest:"春節花市"},
  bangalore:{name:"班加羅爾",c:"in",lon:77.6,lat:13,type:"遠端人才重鎮",talent:2,n:1.6,wage:.55,rent:.5,clus:{roles:["eng","data","sup"],cats:["saas","entai"]},life:.5,innov:.75,comp:.7,dis:"停電",fest:"科技峰會"},
  sydney:{name:"雪梨",c:"au",lon:151.2,lat:-33.9,type:"宜居城市",talent:3,n:.8,wage:1.5,rent:1.6,clus:{roles:["des","ops"],cats:["energy","health"]},life:.95,innov:.6,comp:.5,dis:"野火",fest:"燈光音樂節"},
  sf:{name:"舊金山",c:"us",lon:-122.4,lat:37.8,type:"創新之都",talent:9,n:1.3,wage:2.1,rent:2.6,clus:{roles:["eng","pm","res"],cats:["ai","entai","saas"]},life:.65,innov:1,comp:1,dis:"地震",fest:"開發者大會"},
  newyork:{name:"紐約",c:"us",lon:-74,lat:40.7,type:"金融城市",talent:7,n:1.3,wage:1.95,rent:2.5,clus:{roles:["fin","mkt","law"],cats:["fintech","video"]},life:.65,innov:.85,comp:1,dis:"暴雪",fest:"廣告週"},
  toronto:{name:"多倫多",c:"ca",lon:-79.4,lat:43.7,type:"大學城",talent:5,n:1,wage:1.5,rent:1.5,clus:{roles:["res","data"],cats:["ai","health"]},life:.85,innov:.8,comp:.6,dis:"暴雪",fest:"影展"},
  london:{name:"倫敦",c:"uk",lon:-.1,lat:51.5,type:"金融城市",talent:6,n:1.2,wage:1.7,rent:2.2,clus:{roles:["fin","law","cre"],cats:["fintech","edu"]},life:.7,innov:.8,comp:.9,dis:"大霧",fest:"設計節"},
  berlin:{name:"柏林",c:"de",lon:13.4,lat:52.5,type:"創意城市",talent:4,n:1.1,wage:1.4,rent:1.3,clus:{roles:["des","sec"],cats:["car","energy"]},life:.85,innov:.8,comp:.6,dis:"寒流",fest:"新創週"},
  saopaulo:{name:"聖保羅",c:"br",lon:-46.6,lat:-23.5,type:"新興市場城市",talent:-1,n:1.3,wage:.7,rent:.7,clus:{roles:["mkt","sup"],cats:["social","live"]},life:.55,innov:.6,comp:.5,dis:"豪雨",fest:"嘉年華"}
};
var CITY_KEYS=Object.keys(CITIES);
var ENTRY={
  online:{name:"純線上上架",cost:60000,mon:8000,eff:.34,ctl:.3,days:10,desc:"便宜又快，但在地化和客服不足"},
  agent:{name:"代理商合作",cost:160000,mon:16000,eff:.62,cut:.32,ctl:.5,days:25,desc:"代理商懂市場，要分掉三成多"},
  license:{name:"授權品牌",cost:90000,mon:3000,eff:.42,cut:.6,ctl:.15,days:20,desc:"坐著收授權金，品質由別人決定"},
  office:{name:"海外辦公室",cost:600000,mon:60000,eff:1,ctl:.95,days:45,desc:"成本最高、掌握度最好，要在當地開據點",stage:6},
  jv:{name:"合資公司",cost:420000,mon:34000,eff:.85,cut:.4,ctl:.65,days:35,desc:"夥伴出一半錢，也可能意見不合",stage:6},
  buy:{name:"收購本土公司",cost:2600000,mon:70000,eff:1.1,ctl:.85,days:15,desc:"馬上有品牌和團隊，要花力氣整合",stage:6}
};
var SITE_TYPES={
  general:{name:"綜合辦公室",roles:[],desc:"沒有特別加成"},rd:{name:"研發中心",roles:["eng","res","hwe"],desc:"研發職位產出 +12%，研究點數 +"},design:{name:"設計中心",roles:["des","cre"],desc:"設計與內容產出 +12%"},
  sales:{name:"業務辦公室",roles:["sal","mkt"],desc:"業務與行銷產出 +12%"},support:{name:"客服中心",roles:["sup"],desc:"客服產出 +15%，海外客服覆蓋 +"},data:{name:"資料中心據點",roles:["sec","data"],desc:"伺服器容量 +20%"},
  factory:{name:"製造基地",roles:["hwe","scm"],desc:"工廠產能 +25%"},inno:{name:"創新實驗室",roles:["pm","res"],desc:"內部創業成功率 +"},train:{name:"培訓中心",roles:["hrs"],desc:"全公司成長 +8%"},hub:{name:"遠端協作站",roles:["ops"],desc:"遠端員工產出 +6%"}
};

/* ================= 經濟、法規、全球事件 ================= */
var ECON={
  grow:{name:"穩定成長",pot:1,pay:1,wage:1,fund:1,ma:1,next:["boom","grow","slow"],w:[.4,.3,.3],desc:"市場正常擴大"},
  boom:{name:"繁榮",pot:1.1,pay:1.08,wage:1.08,fund:1.3,ma:1.25,next:["grow","slow"],w:[.45,.55],desc:"消費強、募資容易，人才變貴"},
  slow:{name:"衰退",pot:.9,pay:.92,wage:.95,fund:.7,ma:.8,next:["reco","crisis"],w:[.75,.25],desc:"客戶砍預算，人才與公司都變便宜"},
  crisis:{name:"金融危機",pot:.8,pay:.85,wage:.9,fund:.45,ma:.6,next:["reco"],w:[1],desc:"倒閉潮，但也是便宜收購的時候"},
  reco:{name:"復甦",pot:.98,pay:1,wage:.97,fund:1,ma:.9,next:["grow","boom"],w:[.7,.3],desc:"新機會慢慢出現"}
};
var REGS={
  labor:{name:"勞動與工時",fine:.05,desc:"加班越多風險越高"},privacy:{name:"隱私與資料",fine:.08,desc:"看資料收集程度與資安"},ai:{name:"AI 安全",fine:.07,desc:"有 AI 產品才會管到你"},
  antitrust:{name:"平台反壟斷",fine:.09,desc:"平台、組合包與高市占率會被盯上"},content:{name:"內容審核",fine:.06,desc:"社群、影音、直播、教育"},consumer:{name:"消費者保護",fine:.05,desc:"客服處理率太低會被投訴"},
  green:{name:"環保與碳排",fine:.05,desc:"工廠、機房與硬體"},finance:{name:"金融與上市揭露",fine:.07,desc:"上市公司、金融科技"},safety:{name:"產品安全",fine:.06,desc:"硬體、車用、機器人"},trade:{name:"跨境貿易",fine:.06,desc:"海外市場與供應鏈"}
};
var REG_KEYS=Object.keys(REGS);
var GEV={
  crisis:{name:"國際金融動盪",warn:28,len:112,pot:.9,desc:"企業縮手，募資變難",ch:[{t:"保留現金",sub:"支出審慎，組織能力 +",e:"org"},{t:"逆勢投資",sub:"花 5% 現金，景氣回來時品牌大增",e:"brand"}]},
  pandemic:{name:"疫情與遠端浪潮",warn:21,len:140,pot:1,hot:["video","edu","health","web"],desc:"大家待在家，線上服務需求大增，辦公室要調整",ch:[{t:"全面遠端",sub:"士氣 +，產出暫時 −",e:"remote"},{t:"分流上班",sub:"照常運作，病假 +",e:"sick"}]},
  energy:{name:"能源價格飆漲",warn:21,len:98,up:1.5,desc:"維護費與機房成本上升",ch:[{t:"節能計畫",sub:"花錢換設備，維護費影響減半",e:"save"},{t:"照常營運",sub:"多付電費"}]},
  chip:{name:"晶片短缺",warn:28,len:126,supply:.7,desc:"硬體產品供貨困難",ch:[{t:"提前囤貨",sub:"花錢，影響減半",e:"stock"},{t:"等市場恢復",sub:"供貨 −30%"}]},
  quake:{name:"天然災害",warn:0,len:56,region:true,desc:"某個國家受災，當地營運中斷",ch:[{t:"捐款並支援員工",sub:"花錢，好感與社會形象 +",e:"donate"},{t:"先顧好營運",sub:"社會形象 −",e:"cold"}]},
  tradewar:{name:"國際貿易衝突",warn:35,len:168,overseas:.85,supply:.9,desc:"關稅提高，海外成本上升",ch:[{t:"分散供應商",sub:"花錢，供應影響減半",e:"stock"},{t:"轉嫁給消費者",sub:"海外使用者 −"}]},
  breakthrough:{name:"新科技突破",warn:14,len:112,rp:1.25,desc:"學界公開重要成果，研究速度 +25%",ch:[{t:"成立專案小組",sub:"花錢，馬上得到研究點數",e:"rp"},{t:"持續觀察",sub:""}]},
  social:{name:"消費意識抬頭",warn:21,len:112,desc:"大家更在意企業的社會責任",ch:[{t:"公開永續報告",sub:"花錢，社會形象大增",e:"soc"},{t:"不特別回應",sub:"社會形象低的話，品牌會受傷",e:"ignore"}]},
  games:{name:"國際運動盛事",warn:42,len:35,hot:["live","video","social","web"],desc:"全世界都在看直播，流量大增",ch:[{t:"贊助賽事",sub:"花大錢，知名度大增",e:"sponsor"},{t:"搭話題行銷",sub:"小成本，熱度 +",e:"hype"}]}
};
var GEV_KEYS=Object.keys(GEV);

/* ================= 供應鏈 ================= */
var SUPPLIERS=[
  {id:"s1",name:"大安電子",c:"tw",price:1,q:1,lead:1,cap:1,rel:.95,green:.6,desc:"穩定普通，什麼都做"},{id:"s2",name:"南方精密",c:"vn",price:.82,q:.93,lead:1.15,cap:1.3,rel:.86,green:.35,desc:"便宜、產能大，品質普通"},
  {id:"s3",name:"櫻井零件",c:"jp",price:1.22,q:1.12,lead:.95,cap:.8,rel:.98,green:.8,desc:"貴，但品質最好"},{id:"s4",name:"萊茵機電",c:"de",price:1.28,q:1.1,lead:1.2,cap:.8,rel:.97,green:.95,desc:"環保標準高"},
  {id:"s5",name:"德干電路",c:"in",price:.78,q:.9,lead:1.25,cap:1.5,rel:.82,green:.3,desc:"最便宜，風險也最高"},{id:"s6",name:"漢江模組",c:"kr",price:1.1,q:1.06,lead:.9,cap:1.1,rel:.94,green:.6,desc:"交期快"},
  {id:"s7",name:"灣區晶片",c:"us",price:1.4,q:1.18,lead:1.05,cap:.7,rel:.93,green:.7,desc:"有獨家晶片，評分 +"},{id:"s8",name:"循環材料社",c:"tw",price:1.12,q:.98,lead:1.05,cap:.6,rel:.92,green:1,desc:"回收材料，永續形象 +"}
];
var LOGIS={sea:{name:"海運",cost:1,sp:.94,desc:"最便宜，慢"},air:{name:"空運",cost:1.35,sp:1.04,desc:"貴，新品供貨快"},mix:{name:"海空混合",cost:1.15,sp:1,desc:"折衷"}};
var STOCKP={lean:{name:"精簡庫存",cost:.85,buf:.4,desc:"省錢，怕斷貨"},norm:{name:"一般庫存",cost:1,buf:.65,desc:"剛剛好"},high:{name:"高庫存",cost:1.25,buf:.9,desc:"不怕斷貨，倉儲貴"}};
var FACT={oem:{name:"代工",desc:"不用出錢蓋廠，利潤較薄"},jv:{name:"合資工廠",cost:900000,mon:26000,margin:.1,cap:1.2,desc:"跟夥伴各出一半"},own:{name:"自建工廠",cost:2200000,mon:60000,margin:.2,cap:1.6,desc:"利潤最好，但沒訂單也要付錢"}};

/* ================= 投資人、併購、公司定位 ================= */
var INVT={
  growth:{name:"成長派",desc:"要看到收入快速成長"},profit:{name:"獲利派",desc:"要看到每月都有盈餘"},tech:{name:"技術派",desc:"支持研發，喜歡專利"},brand:{name:"品牌派",desc:"在意名聲與公關"},patient:{name:"耐心派",desc:"長期持有，不太干涉"},short:{name:"短期派",desc:"會催你上市或出售"}
};
var INV_NAMES=["曙光創投","青田資本","北辰基金","遠山投資","藍圖合夥","千帆資本","合歡基金","光年創投"];
var MATYPE={
  talent:{name:"人才型",desc:"得到一批好手"},tech:{name:"技術型",desc:"得到專利與研究點數"},market:{name:"市場型",desc:"得到使用者與收入"},channel:{name:"通路型",desc:"行銷效果與海外通路 +"},defend:{name:"防禦型",desc:"不讓對手買走，對手變弱"},pivot:{name:"轉型型",desc:"帶你進入新產業"}
};
var MA_NAMES=["豆芽實驗室","雲梯科技","一期一會工作室","綠洲軟體","方格子互動","鯨落網路","紙飛機數位","半糖科技","島嶼數據","白鷺系統","十三號車庫","晨跑科技","木棉互動","拾光影音","山城機電","海月物聯"];
var POSI={
  inno:{name:"產品創新者",good:"評分 +0.2、研究 +10%",bad:"開發點數 +5%"},cost:{name:"成本效率者",good:"房租與維護 −10%",bad:"士氣 −3"},ent:{name:"企業服務商",good:"外包報酬 +10%、客戶信任 +",bad:"產品市場 −5%"},plat:{name:"平台生態系",good:"產品加成與平台收入 +20%",bad:"法規壓力 +"},
  lux:{name:"品牌精品",good:"每人收入 +12%",bad:"市場潛力 −10%"},scale:{name:"全球規模者",good:"海外收入 +12%",bad:"組織能力 −5"},care:{name:"員工幸福企業",good:"離職 −40%、應徵者 +3",bad:"福利費 +15%"},acq:{name:"快速併購者",good:"併購價 −10%、整合更快",bad:"士氣 −2、利息 +"}
};
var POS_KEYS=Object.keys(POSI);

/* ================= 行銷通路 ================= */
CAMPAIGNS[0].dim={like:.4};CAMPAIGNS[1].dim={like:1};CAMPAIGNS[2].dim={pro:.6,trust:.4};
CAMPAIGNS.push(
  {name:"搜尋廣告",cost:6000,boost:.08,brand:.5,dim:{}},{name:"內容行銷",cost:5000,boost:.045,brand:.8,dim:{like:.8,pro:.8}},{name:"口碑推薦計畫",cost:4000,boost:.05,brand:.4,dim:{trust:1.1}},
  {name:"展覽與贊助",cost:30000,boost:.12,brand:3,dim:{pro:1.6,soc:.6},stage:2},{name:"產品發表會",cost:60000,boost:.24,brand:5,dim:{pro:1,like:1},stage:2},
  {name:"體驗門市",cost:130000,boost:.3,brand:4,dim:{like:1.5,lux:2},stage:3,res:"channel"},{name:"品牌聯名",cost:50000,boost:.2,brand:3,dim:{like:1.4,lux:1.4},stage:2,res:"channel"}
);
var BDIM={like:"好感度",trust:"信任度",pro:"專業度",lux:"精品感",soc:"社會形象"};
var CRISES={
  leak:{name:"資料外洩",ch:"trust",text:"使用者資料疑似外洩，記者正在打電話來。"},bug:{name:"產品大當機",ch:"trust",text:"「{p}」連續當機，社群上全是抱怨。"},labor:{name:"加班文化爆料",ch:"soc",text:"離職員工在網路上寫了長文，描述公司的加班情況。"},
  ad:{name:"廣告失言",ch:"like",text:"新廣告的一句台詞被認為冒犯了一些人。"},supply:{name:"供應商爭議",ch:"soc",text:"供應商被踢爆工作環境不良，你的品牌也被點名。"},creator:{name:"創作者爭議",ch:"like",text:"平台上的知名創作者出事，大家在問你們怎麼處理。"},smear:{name:"被對手抹黑",ch:"trust",text:"有人放消息說你們的評分是買來的，看起來是對手做的。"},layoff:{name:"裁員風波",ch:"soc",text:"最近的資遣上了新聞，標題不太好看。"}
};

/* ================= 角色 ================= */
var CHARS={
  cofound:{name:"沈以恆",role:"共同創辦人",want:"希望公司記得當初的樣子",ic:"spark"},mentor:{name:"顧明哲",role:"導師型投資人",want:"想看到你穩穩地長大",ic:"money"},client:{name:"鄭總",role:"難搞但重要的客戶",want:"品質和面子都要",ic:"brief"},
  press:{name:"林記者",role:"《數位生活週刊》記者",want:"追一篇有深度的公司報導",ic:"mega"},rival:{name:"藍鯨執行長 Vera",role:"對手 CEO",want:"不想輸給新人",ic:"crown"},prof:{name:"葉教授",role:"大學教授",want:"讓研究走出校園",ic:"flask"},
  gov:{name:"陳主任",role:"數位發展單位",want:"要有成功案例可以報告",ic:"office"},fan:{name:"阿布",role:"社群領袖",want:"希望產品聽使用者的話",ic:"chat"},supply:{name:"老周",role:"供應商老闆",want:"想要長期穩定的訂單",ic:"box"},doc:{name:"蘇老師",role:"企業顧問",want:"相信好公司是帶出來的",ic:"book"}
};
var CHAR_KEYS=Object.keys(CHARS);

/* ================= 模式、劇本、結局、賽季 ================= */
var MODES={
  normal:{name:"經營模式",desc:"標準完整體驗"},story:{name:"故事模式",desc:"事件與角色更多，負債可以撐 4 個月",ev:1.6,debt:4,exp:-.2},challenge:{name:"挑戰模式",desc:"對手更積極、成本 +10%",rival:.3,cost:1.1,exp:.15},
  sandbox:{name:"沙盒模式",desc:"自訂資金、科技與規模，不會倒閉、不列入排行",debt:999,sandbox:1},fast:{name:"快速模式",desc:"賺得快、升級條件低，適合短時間玩",rev:1.35,req:.7,era:2},gen:{name:"世代模式",desc:"每 2 年換一個時代，看看公司能走多遠",era:2},expert:{name:"專家模式",desc:"稅、法規、供應鏈全開而且更嚴格",reg:1.5,tax:1.25,cost:1.04}
};
var SCENARIOS=[
  {id:"garage",name:"車庫創業",d:"只有 $15,000，但團隊能力很高。",goal:"第 2 年結束前升級為中型企業",set:{money:15000,skill:14},test:function(){return G.stage>=2;},limit:2},
  {id:"family",name:"家族企業轉型",d:"員工多、年資久、技術老舊，每月開銷很大。",goal:"第 3 年結束前推出評分 7.5 以上的產品，而且沒有資遣任何人",set:{stage:1,money:160000,rep:34,staff:9,old:1,debt:1},test:function(){return G.stats.bestScore>=7.5&&!G.stats.fired;},limit:3},
  {id:"phoenix",name:"產品失敗後重生",d:"上一款產品賠光了錢，名聲也受傷。",goal:"第 3 年結束前名聲達到 50",set:{money:28000,rep:2,brand:22,trust:15,failed:1},test:function(){return G.rep>=50;},limit:3},
  {id:"abroad",name:"海外市場開拓",d:"一開始就能進軍海外，本地市場卻很小。",goal:"第 4 年結束前海外收入占比超過 40%",set:{stage:3,money:1600000,rep:42,brand:30,staff:18,global:1,homeCut:.55,res:["agile","design","ecom","cloud","data","qa","brand","global"]},test:function(){return overseasShare()>=.4;},limit:4},
  {id:"hwdream",name:"硬體夢",d:"從智慧硬體開始，供應鏈與庫存是關鍵。",goal:"第 4 年結束前硬體類產品累計收入 $5M",set:{stage:2,money:420000,rep:34,staff:12,res:["agile","design","qa","hw","sensor"]},test:function(){return sum(G.products,function(p){return CATS[p.cat].hw?p.rev:0;})>=5e6;},limit:4},
  {id:"happyco",name:"幸福企業",d:"福利不能低於員工旅遊等級，而且不能加班。",goal:"第 4 年結束前當上大型企業，平均士氣 80 以上",set:{money:70000,noOT:1,minPerk:2},test:function(){return G.stage>=3&&avgMorale()>=80;},limit:4},
  {id:"capital",name:"資本狂潮",d:"投資人塞錢給你，但只留 45% 股份，而且很沒耐心。",goal:"第 4 年結束前上市",set:{money:900000,equity:.45,inv:2,econ:"boom"},test:function(){return G.stage>=4;},limit:4},
  {id:"winter",name:"經濟寒冬",d:"開局就是金融危機。",goal:"撐過 2 年而且帳上有 $200,000",set:{econ:"crisis",money:52000},test:function(){return G.year>2&&G.money>=200000;},limit:2,atEnd:1},
  {id:"aiera",name:"AI 時代",d:"直接進入 AI 時代，所有對手都很強。",goal:"第 5 年結束前 AI 助理評分贏過所有對手",set:{stage:1,money:200000,rep:28,staff:7,era:3,rivalAi:1,res:["agile","design"]},test:function(){return G.products.some(function(p){return p.status==="live"&&p.cat==="ai"&&p.score>rivalBest("ai");});},limit:5},
  {id:"small",name:"小而美",d:"員工上限 12 人，追求利潤與幸福。",goal:"第 5 年結束時平均士氣 80 以上，累計盈餘 $1M",set:{cap:12},test:function(){return avgMorale()>=80&&(G.stats.profit||0)>=1e6;},limit:5,atEnd:1}
];
var ENDINGS=[
  {id:"world",name:"全球第一",d:"估值第一，海外市場也站穩了",t:function(){return G.ach.no1&&countryCount()>=6&&overseasShare()>=.15;}},
  {id:"standard",name:"產業標準制定者",d:"別人照著你的標準做事",t:function(){return (G.stats.standards||0)>=2&&G.patents.length>=6;}},
  {id:"change",name:"產品改變世界",d:"有一款神作，用的人超過三百萬",t:function(){return G.products.some(function(p){return p.score>=9&&p.peak>=3e6;});}},
  {id:"heir",name:"創辦人退休傳承",d:"把公司交給準備好的人",t:function(){return G.heir&&G.flags.retired;}},
  {id:"happyend",name:"員工幸福企業",d:"大家都想在這裡上班",t:function(){return G.staff.length>=20&&avgMorale()>=80;}},
  {id:"tiny",name:"小而美長壽公司",d:"不大，但活得很久也很好",t:function(){return G.year>=8&&G.staff.length<=20&&G.money>0;}},
  {id:"indep",name:"保持獨立",d:"一直沒有把公司交到別人手上",t:function(){return G.stage>=4&&!G.stock&&G.equity>=.8;}},
  {id:"ring",name:"上市敲鐘",d:"從三個人走到交易所",t:function(){return !!G.stock;}},
  {id:"sold",name:"高價出售",d:"有人出了讓人心動的價錢",t:function(){return !!G.flags.soldOut;}},
  {id:"legendp",name:"倒閉但留下傳奇產品",d:"公司不在了，大家還記得那款產品",t:function(){return G.over==="bankrupt"&&G.stats.bestScore>=8.5;}},
  {id:"fall",name:"創業未半",d:"這次沒成功，經驗還在",t:function(){return G.over==="bankrupt";}},
  {id:"going",name:"路還很長",d:"公司還在成長",t:function(){return true;}}
];
var SEASONS=[
  {id:"s_ai",name:"AI 季",d:"AI 與工具類市場 +20%，其他 −5%",hot:["ai","entai","tool"]},{id:"s_green",name:"永續季",d:"房間維護費 +20%，永續形象收益加倍",green:1},{id:"s_game",name:"遊戲季",d:"遊戲與直播類市場 +25%",hot:["game","live","gplat","cgame"]},{id:"s_happy",name:"員工幸福季",d:"士氣對產出的影響更大",mor:1}
];
/* 裝飾與主題 */
var THEMES={
  start:{name:"新創風",cost:0,wall:null,d:"最一開始的樣子"},tech:{name:"科技風",cost:40000,hall:["#d9ebf7","#a9d0ec","#ffffff"],d:"效率 +",eff:3},design:{name:"設計風",cost:40000,hall:["#fce0e8","#f5b6c9","#ffffff"],d:"創意 +",cre:3},finance:{name:"沉穩風",cost:60000,hall:["#d9c3a0","#b08a5e","#f0e0c0"],d:"品牌 +",brd:3},
  gamey:{name:"遊戲風",cost:40000,hall:["#e8def6","#c8b2e8","#ffffff"],d:"舒適 +",com:3},eco:{name:"永續風",cost:50000,hall:["#e0eec4","#a9d67c","#ffffff"],d:"永續 +",grn:3},future:{name:"未來風",cost:120000,hall:["#d8f1df","#a3dbb6","#ffffff"],d:"創意與效率 +",cre:2,eff:2}
};
var DECO={
  plant:{name:"大盆栽",cost:600,s:"plant0",com:.4,grn:.6},plant2:{name:"圓球盆栽",cost:500,s:"plant1",com:.4,grn:.5},sofa:{name:"沙發",cost:2400,s:"sofa",com:1},arm:{name:"單人椅",cost:1200,s:"armchair",com:.6},lamp:{name:"落地燈",cost:900,s:"floorlamp",com:.5,cre:.2},
  rack:{name:"雜誌架",cost:800,s:"rack",cre:.5},cooler:{name:"飲水機",cost:1500,s:"cooler",eff:.5,com:.3},vending:{name:"販賣機",cost:4200,s:"vending",com:.9},trophy:{name:"獎盃櫃",cost:6000,s:"trophy",brd:1.4},poster:{name:"產品海報架",cost:2200,s:"poster",brd:.9,cre:.3},
  model:{name:"產品模型",cost:5200,s:"model",brd:1,cre:.6},neon:{name:"霓虹招牌",cost:7800,s:"neon",brd:1.3,cre:.5},game:{name:"大型機台",cost:9000,s:"arcade",com:1.2,cre:.6},board:{name:"白板牆",cost:3000,s:"whiteb",eff:.9,cre:.5},sort:{name:"分類回收站",cost:1000,s:"bin",grn:.8},
  xmas:{name:"節慶聖誕樹",cost:3500,s:"xmas",com:1.2},lantern:{name:"春節燈籠",cost:2000,s:"lantern",com:.9,brd:.2},statue:{name:"創辦人小雕像",cost:26000,s:"statue",brd:2.4}
};

/* ================= 圖示補充 ================= */
Object.assign(ICONS,{
  gear:SV+'<circle cx="12" cy="12" r="3.4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/></svg>',
  globe:SV+'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  heart:SV+'<path d="M12 20S4 15 4 9.5A4 4 0 0 1 12 8a4 4 0 0 1 8 1.5C20 15 12 20 12 20z"/></svg>',
  book:SV+'<path d="M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2zM5 18a2 2 0 0 1 2-2h12"/></svg>',
  tree:SV+'<path d="M12 21v-6M12 3l6 8h-3l3 4H6l3-4H6z"/></svg>',
  clock:SV+'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  group:SV+'<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/></svg>',
  search:SV+'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>'
});
