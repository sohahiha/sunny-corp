"use strict";
/* ================= 商戰：資料表 =================
   版圖階梯、商戰類型、策略與克制、對手人格、事件、賽季。規則在 sys-war.js，畫面在 ui-war.js。 */

/* ---------- 九個層級 ----------
   pw 對手平均戰力、cost 標準預算、fame 勝利地位值、rev 整個市場每月可分的收入、rd 回合數、gap 回合間隔天數 */
var WLV=[null,
  {name:"小鎮",title:"小鎮新星",boss:"小鎮之光",pw:42,cost:2500,fame:10,rev:2600,rd:3,gap:2,perk:"當地客戶主動上門，每月案源點數 +25"},
  {name:"城市",title:"城市挑戰者",boss:"城市之光",pw:54,cost:8000,fame:18,rev:8000,rd:3,gap:2,perk:"開據點便宜 10%"},
  {name:"縣市",title:"縣市領袖",boss:"都會霸主",pw:63,cost:26000,fame:30,rev:24000,rd:4,gap:3,perk:"物流與客服更順，客服容量 +6%"},
  {name:"省／州",title:"省州強權",boss:"省州龍頭",pw:70,cost:80000,fame:48,rev:70000,rd:4,gap:3,perk:"高階人才想加入，應徵者能力 +3"},
  {name:"國家",title:"全國企業",boss:"國家冠軍",pw:76,cost:240000,fame:75,rev:190000,rd:5,gap:3,perk:"海外門票，進軍費用 −15%"},
  {name:"大區",title:"區域霸主",boss:"跨國新勢力",pw:81,cost:650000,fame:110,rev:480000,rd:5,gap:4,perk:"跨國品牌，海外收入 +5%"},
  {name:"洲際",title:"洲際集團",boss:"洲際霸主",pw:85,cost:1500000,fame:160,rev:1100000,rd:6,gap:4,perk:"全球供應鏈與專利優勢，授權收入 +15%"},
  {name:"全球",title:"全球前十",boss:"世界級集團",pw:89,cost:3600000,fame:230,rev:2600000,rd:6,gap:4,perk:"平台生態成形，產品收入 +3%"},
  {name:"世界王座",title:"全球第一企業",boss:"傳奇企業",pw:93,cost:8000000,fame:400,rev:4000000,rd:6,gap:4,perk:"全球品牌，市場潛力 +4%"}
];
/* 地區個性：這個市場特別看重什麼（對應戰力項目） */
var WTRAIT={word:{name:"重視口碑",c:"prod"},local:{name:"重視在地信任",c:"fit"},media:{name:"重視聲量",c:"brand"},fin:{name:"重視財力",c:"cash"},make:{name:"重視通路與供應",c:"chan"},tech:{name:"重視技術",c:"tech"},talent:{name:"重視人才",c:"team"}};
/* id: [名稱, 層級, 上一層, 市場大小, 個性, 對應國家, 經度, 緯度] */
var WREG={
  t1:["榕樹社區",1,"c1",1,"local","tw",121.55,25.05],t2:["河岸老街",1,"c1",1.1,"word","tw",121.45,25.17],t3:["竹林小鎮",1,"c2",.9,"tech","tw",121.0,24.75],t4:["山腳小鎮",1,"c3",.9,"word","tw",120.75,24.15],t5:["海口小鎮",1,"c4",1,"make","tw",120.3,22.65],
  c1:["台北市",2,"m1",1.4,"media","tw",121.55,25.05],c2:["新竹市",2,"m2",1,"tech","tw",120.97,24.8],c3:["台中市",2,"m3",1.1,"word","tw",120.68,24.15],c4:["高雄市",2,"m4",1.1,"make","tw",120.32,22.65],
  m1:["大台北都會圈",3,"p1",1.5,"media","tw",121.55,25.0],m2:["桃竹苗都會圈",3,"p1",1.1,"tech","tw",121.0,24.75],m3:["中彰投都會圈",3,"p2",1.1,"make","tw",120.7,24.05],m4:["南高屏都會圈",3,"p3",1.2,"local","tw",120.4,22.85],
  p1:["北台灣",4,"n_tw",1.4,"fin","tw",121.3,24.9],p2:["中台灣",4,"n_tw",1,"make","tw",120.8,24.0],p3:["南台灣",4,"n_tw",1.1,"local","tw",120.5,22.95],
  n_tw:["台灣",5,"s_ea",1,"word","tw"],n_jp:["日本",5,"s_ea",2,"word","jp"],n_kr:["韓國",5,"s_ea",1.4,"media","kr"],n_vn:["越南",5,"s_se",1.1,"local","vn"],n_sg:["新加坡",5,"s_se",.9,"fin","sg"],n_in:["印度",5,"s_sa",1.9,"make","in"],n_au:["澳洲",5,"s_oc",1.1,"word","au"],
  n_us:["美國",5,"s_nw",3,"media","us"],n_ca:["加拿大",5,"s_ne",1.3,"local","ca"],n_uk:["英國",5,"s_we",1.6,"fin","uk"],n_de:["德國",5,"s_we",1.7,"tech","de"],n_br:["巴西",5,"s_sc",1.5,"media","br"],
  s_ea:["東亞",6,"k_as",1.6,"tech",["tw","jp","kr"]],s_se:["東南亞",6,"k_as",1.1,"local",["sg","vn"]],s_sa:["南亞",6,"k_as",1.2,"make",["in"]],s_oc:["澳紐",6,"k_oc",.8,"word",["au"]],
  s_nw:["北美西部",6,"k_na",1.6,"tech",["us"]],s_ne:["北美東部",6,"k_na",1.6,"fin",["us","ca"]],s_we:["西歐",6,"k_eu",1.5,"word",["uk","de"]],s_sc:["南美東部",6,"k_sa",1,"media",["br"]],
  k_as:["亞洲",7,"g",1.7,"tech",["tw","jp","kr","sg","vn","in"]],k_na:["北美洲",7,"g",1.7,"fin",["us","ca"]],k_eu:["歐洲",7,"g",1.5,"word",["uk","de"]],k_sa:["南美洲",7,"g",.9,"media",["br"]],k_oc:["大洋洲",7,"g",.6,"local",["au"]],k_af:["非洲",7,"g",.8,"local",[]],
  g:["全球市場",8,"x",1.5,"media",null],x:["世界王座",9,null,1,"media",null]
};
var WREG_KEYS=Object.keys(WREG);

/* ---------- 戰力七項、戰況五項 ---------- */
var WCOMP={prod:"產品",brand:"品牌",team:"團隊",chan:"通路",tech:"技術",cash:"資金",fit:"在地"};
var WIDX={mom:"市占勢頭",voice:"品牌聲量",word:"產品口碑",hold:"通路控制",cash:"資金耐力"};
/* ---------- 十種商戰。w 戰力權重、ix 戰況權重、roles 參戰部門、rooms 有加成的房間、fav 適合的策略流派 ---------- */
var WTYPE={
  prod:{name:"產品戰",ic:"prod",lv:1,d:"比評分、更新速度和口碑",win:"搶到使用者與市占",lose:"產品弱點被看見",w:{prod:.34,team:.2,tech:.14,brand:.1,fit:.12,cash:.1},ix:{mom:.22,voice:.13,word:.4,hold:.12,cash:.13},roles:["eng","des","pm"],rooms:["dev","studio","uxlab","lab"],fav:["up","client"]},
  price:{name:"價格戰",ic:"coin",lv:1,d:"降價、促銷、補貼搶市場",win:"市占升得最快",lose:"利潤與價格形象受傷",w:{cash:.34,chan:.18,prod:.14,brand:.1,team:.1,fit:.14},ix:{mom:.38,voice:.12,word:.12,hold:.13,cash:.25},roles:["sal","mkt","fin"],rooms:["sales","finroom"],fav:["price","chan"]},
  brand:{name:"品牌戰",ic:"mega",lv:1,d:"廣告、公關、發表會與社群",win:"知名度和人才吸引力上升",lose:"可能被反噬成公關危機",w:{brand:.36,team:.18,prod:.14,cash:.14,fit:.12,chan:.06},ix:{mom:.2,voice:.4,word:.18,hold:.08,cash:.14},roles:["mkt","des","cre"],rooms:["mkt","media","press","content"],fav:["brand"]},
  client:{name:"客戶爭奪戰",ic:"brief",lv:2,d:"搶大客戶、政府合約與企業專案",win:"拿到長期合約",lose:"損失投標成本與名聲",need:"meeting",w:{chan:.28,team:.24,brand:.16,prod:.12,fit:.12,cash:.08},ix:{mom:.2,voice:.1,word:.22,hold:.34,cash:.14},roles:["sal","sup","pm"],rooms:["meeting","sales","showroom"],fav:["client","chan"]},
  chan:{name:"通路戰",ic:"cart",lv:2,d:"爭奪商店、平台與合作夥伴",win:"穩定收入與地區版圖",lose:"被通路排擠",w:{chan:.36,cash:.16,team:.16,brand:.12,fit:.14,prod:.06},ix:{mom:.2,voice:.08,word:.1,hold:.46,cash:.16},roles:["sal","ops","mkt"],rooms:["sales","showroom","support"],fav:["chan","client"]},
  talent:{name:"人才戰",ic:"staff",lv:3,d:"比薪資、福利、文化與雇主品牌",win:"得到關鍵人才，削弱對手",lose:"薪資上漲、同事不安",need:"hr",w:{team:.42,brand:.16,cash:.2,fit:.12,tech:.1},ix:{mom:.16,voice:.24,word:.26,hold:.12,cash:.22},roles:["hrs","exe","ops"],rooms:["hr","clinic","gym"],fav:["poach","client"]},
  tech:{name:"專利與技術戰",ic:"scroll",lv:3,d:"研發、專利、授權與訴訟",win:"技術優勢與授權收入",lose:"付賠償金",need:"patent",w:{tech:.44,team:.18,cash:.18,prod:.12,brand:.08},ix:{mom:.16,voice:.12,word:.32,hold:.14,cash:.26},roles:["res","law","eng"],rooms:["lab","legal","innolab"],fav:["sue","up"]},
  supply:{name:"供應鏈戰",ic:"gear",lv:3,d:"爭奪零件、產能與物流",win:"成本下降、供貨穩定",lose:"缺貨與延期",need:"hw",w:{chan:.24,cash:.24,team:.18,tech:.14,prod:.1,fit:.1},ix:{mom:.2,voice:.06,word:.16,hold:.36,cash:.22},roles:["scm","ops","hwe"],rooms:["warehouse","proto","hwtest"],fav:["supply","chan"]},
  eco:{name:"生態平台戰",ic:"cloud",lv:4,d:"比開發者、創作者和商家的規模",win:"形成護城河",lose:"生態流失與法規壓力",need:"plat",w:{prod:.24,tech:.22,brand:.16,chan:.16,team:.14,cash:.08},ix:{mom:.26,voice:.12,word:.24,hold:.26,cash:.12},roles:["eng","pm","cre"],rooms:["datacenter","server","content"],fav:["eco","brand"]},
  cap:{name:"資本與併購戰",ic:"bank",lv:4,d:"募資、股價、收購與反收購",win:"直接拿走對手版圖",lose:"負債與控制權受損",need:"stock",w:{cash:.46,brand:.14,team:.16,tech:.08,chan:.1,fit:.06},ix:{mom:.2,voice:.14,word:.08,hold:.18,cash:.4},roles:["fin","exe","law"],rooms:["finroom","board","legal"],fav:["cap","sue"]}
};
var WTYPE_KEYS=Object.keys(WTYPE);
var WNEED={meeting:"要先有會議室",hr:"要先有人資室",patent:"至少要有 1 項專利",hw:"要先有硬體類產品",plat:"要先有平台類產品",stock:"上市後才能打"};

/* ---------- 策略流派與克制 ---------- */
var WSCH={price:"降價",up:"產品升級",brand:"品牌造勢",chan:"通路封鎖",client:"客戶關係",poach:"人才挖角",sue:"專利法務",eco:"開放生態",supply:"供應鏈",cap:"資本"};
var WSCH_KEYS=Object.keys(WSCH);
var WBEAT={price:["chan","supply"],up:["price","supply"],brand:["up","cap"],chan:["up","client"],client:["price","poach"],poach:["sue","brand"],sue:["price","poach"],eco:["chan","sue"],supply:["eco","brand"],cap:["client","eco"]};
var WSTYLE={price:"價格獵手",up:"產品工匠",brand:"品牌造勢者",chan:"通路霸主",client:"客戶守護者",poach:"人才磁鐵",sue:"專利堡壘",eco:"生態建築師",supply:"供應鏈大師",cap:"資本巨獸"};
/* 主要策略：s 流派、c 看哪項戰力、up 自己上升、dn 對手下降、pay 資金耐力消耗、k 費用倍率、lv 解鎖層級、u 其他解鎖條件 */
var WMAIN={
  price:{name:"降價促銷",s:"price",c:"cash",up:{mom:9},dn:{mom:4,cash:3},pay:9,k:1.1,d:"最快搶市占，但很燒錢",after:"降價太多次會傷精品感"},
  sub:{name:"補貼新客",s:"price",c:"chan",up:{mom:7,voice:2},dn:{hold:3,mom:2},pay:7,k:1,d:"用優惠把對手的客人拉過來"},
  up:{name:"產品大更新",s:"up",c:"prod",up:{word:9,mom:2},dn:{word:4},pay:5,k:1,d:"口碑上升，團隊會累",tired:3},
  demo:{name:"公開比較測試",s:"up",c:"tech",up:{word:5,voice:3},dn:{word:6},pay:4,k:.9,d:"讓大家看到差別，產品不夠好會丟臉"},
  expo:{name:"發表會造勢",s:"brand",c:"brand",up:{voice:10,mom:2},dn:{voice:3},pay:8,k:1.3,d:"聲量大增，花費也高"},
  soc:{name:"社群活動",s:"brand",c:"brand",up:{voice:6,word:4},dn:{voice:3},pay:4,k:.7,d:"花小錢累積好感"},
  care:{name:"提高客服品質",s:"client",c:"fit",up:{word:6,hold:4},dn:{mom:3},pay:4,k:.8,d:"留住人，口碑穩定上升"},
  bid:{name:"搶大客戶",s:"client",c:"team",up:{hold:7,mom:4},dn:{hold:4},pay:5,k:1,lv:2,d:"拿下關鍵合約"},
  chan:{name:"通路獨家合作",s:"chan",c:"chan",up:{hold:10},dn:{hold:6},pay:8,k:1.3,lv:2,d:"把對手擋在門外，會引來監管注意",anti:2},
  shop:{name:"收購小通路",s:"chan",c:"cash",up:{hold:9,mom:4},dn:{hold:3},pay:11,k:1.8,lv:3,stage:3,d:"直接買下通路"},
  poach:{name:"挖角王牌",s:"poach",c:"team",up:{word:3,mom:3},dn:{word:8,voice:2},pay:6,k:1.1,lv:2,d:"削弱對手，關係會變差"},
  sue:{name:"專利訴訟",s:"sue",c:"tech",up:{word:2,hold:2},dn:{cash:9,word:4},pay:6,k:1.2,lv:3,u:"patent",d:"讓對手付出代價，敗訴會賠錢",risk:.18},
  open:{name:"開放生態",s:"eco",c:"tech",up:{word:5,hold:5,voice:2},dn:{hold:4},pay:3,k:.7,lv:3,u:"oss",d:"找開發者一起對抗巨頭"},
  plat:{name:"平台分潤優惠",s:"eco",c:"prod",up:{hold:7,mom:5},dn:{hold:4},pay:7,k:1.1,lv:4,u:"plat",d:"把商家和創作者拉過來"},
  sup:{name:"供應商獨家",s:"supply",c:"chan",up:{hold:6,cash:3},dn:{hold:5,mom:3},pay:6,k:1.1,lv:3,u:"hw",d:"鎖住零件與產能"},
  fund:{name:"資本增資",s:"cap",c:"cash",up:{cash:14,mom:2},dn:{cash:3},pay:0,k:.4,lv:4,u:"stock",d:"耐力大增，股份略微稀釋",dil:.004},
  ma:{name:"公開收購威脅",s:"cap",c:"cash",up:{mom:6,hold:4},dn:{cash:6,voice:4},pay:11,k:1.8,lv:4,stage:4,d:"逼對手分心防守",anti:3}
};
var WMAIN_KEYS=Object.keys(WMAIN);
var WUNL={patent:"要有專利",oss:"完成「微服務架構」或開源過產品",plat:"要有平台類產品",hw:"要有硬體類產品",stock:"要先上市"};
/* 支援策略 */
var WSUP={
  server:{name:"穩定伺服器",d:"產品口碑 +3，不怕當機",up:{word:3},k:.15},
  cheer:{name:"員工激勵",d:"本回合效果 +8%，團隊比較不累",mul:1.08,k:.25,rest:1},
  pr:{name:"公關防守",d:"對手的攻擊 −22%",guard:.22,k:.2},
  save:{name:"現金保留",d:"資金耐力 +6，本回合效果 −5%",up:{cash:6},mul:.95,k:0},
  intel:{name:"情報蒐集",d:"看到對手下一回合要出的招",intel:1,k:.15},
  law:{name:"法務防守",d:"擋住訴訟、挖角與收購，並減少監管注意",ward:["sue","poach","cap"],anti:-2,k:.2}
};
var WSUP_KEYS=Object.keys(WSUP);
var WBUD=[{name:"保守",m:.5,e:.88,l:.6,d:"花得少，輸了也傷得少"},{name:"標準",m:1,e:1,l:1,d:"平衡"},{name:"全力",m:1.9,e:1.13,l:1.4,d:"勝算明顯提高"},{name:"孤注一擲",m:3.2,e:1.26,l:2.1,d:"可能逆轉強敵，輸了會很痛"}];

/* ---------- 對手人格。c 戰力偏移、pf 偏好的流派、weak 弱點、strong 不怕的流派 ---------- */
var WPERS={
  price:{name:"價格屠夫",d:"降價、促銷、搶市占",bad:"利潤低、品牌弱",c:{cash:4,chan:5,brand:-9,prod:-3},pf:{price:3,chan:1,client:.6},weak:["brand","up"],strong:["price"]},
  brand:{name:"品牌大師",d:"廣告、公關、形象",bad:"成本高，產品普通",c:{brand:11,prod:-6,cash:-3},pf:{brand:3,client:1,poach:.6},weak:["up","poach"],strong:["brand"]},
  tech:{name:"技術狂人",d:"專利、研發、產品評分",bad:"行銷和客服弱",c:{tech:11,prod:5,brand:-8,fit:-5},pf:{up:2.4,sue:1.8,eco:.6},weak:["brand","chan"],strong:["sue"]},
  chan:{name:"通路之王",d:"商店、平台、合作夥伴",bad:"產品創新慢",c:{chan:12,prod:-6,tech:-4},pf:{chan:3,client:1,supply:.8},weak:["eco","up"],strong:["chan"]},
  poach:{name:"人才獵手",d:"挖角、薪資戰",bad:"文化與忠誠低",c:{team:9,fit:-6,cash:-2},pf:{poach:3,up:1,brand:.6},weak:["client","poach"],strong:["up"]},
  cap:{name:"資本巨獸",d:"併購、燒錢、股價",bad:"債務與整合問題",c:{cash:13,fit:-8,prod:-3},pf:{cap:3,chan:1.2,price:.8},weak:["brand","eco"],strong:["cap","price"]},
  local:{name:"在地守護者",d:"口碑、關係、信任",bad:"擴張慢",c:{fit:13,brand:3,cash:-9,tech:-5},pf:{client:3,brand:.8,up:.6},weak:["chan","cap"],strong:["client"]},
  fast:{name:"快速新創",d:"爆紅、社群、速度",bad:"資金與組織不穩",c:{brand:6,prod:4,cash:-12},pf:{brand:2.2,up:1.6,price:.6},weak:["price","cap"],strong:["poach"]},
  fine:{name:"品質精品",d:"高評分、高定價",bad:"市場小、成本高",c:{prod:11,brand:4,chan:-8,cash:-3},pf:{up:2.6,client:1.2},weak:["chan","price"],strong:["up"]},
  eco:{name:"生態平台",d:"使用者、開發者、抽成",bad:"法規與客服壓力",c:{chan:6,tech:6,fit:-7},pf:{eco:3,chan:1,cap:.8},weak:["sue","client"],strong:["eco"]}
};
var WPERS_KEYS=Object.keys(WPERS);
var WFIX={"藍鯨科技":"eco","麥穗數位":"price","星火互動":"fast","北極狐軟體":"fine","巨石集團":"cap"};
/* 固定對手會出現在哪些地區 */
var WFIX_AT={"藍鯨科技":["m1","p1","n_tw","s_ea"],"麥穗數位":["c3","m3","p2","n_tw"],"星火互動":["c1","m2","p1","n_tw"],"北極狐軟體":["c2","m1","p3","n_tw"],"巨石集團":["m4","p2","p3","n_tw","s_ea"]};
/* 情報挖到的破綻：s 是特別有效的流派 */
var WWOUND=[{t:"主力產品的使用者抱怨連連",s:"up"},{t:"關鍵客戶想換合作對象",s:"client"},{t:"好幾位主管想離職",s:"poach"},{t:"供應商最近常常延遲",s:"supply"},{t:"帳上現金快不夠了",s:"price"},{t:"新品準備不足，怕被比較",s:"brand"},{t:"有專利爭議還沒解決",s:"sue"},{t:"通路夥伴對抽成很不滿",s:"eco"},{t:"大股東想賣股票",s:"cap"},{t:"偏遠地區的貨架常常空著",s:"chan"}];

/* ---------- 名稱 ---------- */
var WN_A=["巷口","轉角","海風","稻香","山嵐","晨露","青石","小燈泡","綠豆","橘子","老街","燕子","木屐","雲朵","風箏","螢火","石板","月台","芒果","蒲公英"],WN_B=["工作室","數位","資訊","軟體","互動","科技"],
  WN_C=["金穗","遠山","東昇","合眾","立群","聯達","新陸","啟明","宏圖","群峰","信實","長虹","九曲","安瀾","博遠","昭陽"],WN_D=["企業","科技","集團","實業","系統","國際"],
  WN_G=["北境系統","大洋聯合","赤道網路","銀河工業","晨星控股","鐵橋集團","極光運算","海角數據","三稜鏡科技","遠航通訊","紅杉林實業","白帆軟體","鋼琴鍵科技","風車能源","雪峰資本","沙丘網路","羅盤集團","燈塔媒體","珊瑚海科技","季風物流","高原機電","彗星互動","琥珀金融","玄武岩工業","天際線集團","蜂巢平台","磁石科技","潮汐雲端","子午線系統","翡翠灣集團","火山口實驗室","灰狼軟體","藍鴿通訊","金羊毛控股","黑曜石科技","銅鐘集團","楓葉網路","熱帶魚互動","冰川資料","蒼鷹航太","黃銅齒輪","紫藤健康","麋鹿家居","大草原食品科技","鯨歌影音","火車頭實業","水晶球分析","日晷精機","彩虹橋支付","針葉林能源"];
var WCOL=["#c0705f","#7a9e5a","#5f8fb8","#b58a3e","#8a6fb0","#4f9a8c","#c77a9a","#7c7467","#d08a4e","#5a6fa8","#9a5f7a","#6aa3a0"];
var WCEO=["林","何","賴","方","紀","邵","溫","莫","尹","孟"];
/* 對手執行長會說的話 */
var WTALK={start:["「這塊市場，我們經營很久了。」","「歡迎來挑戰，但別太勉強。」","「有意思，來比比看。」","「我們會用成績說話。」"],up:["「這一季我們準備得很充分。」","「看來你們還需要一點時間。」"],down:["「……這招沒有料到。」","「先開會，馬上開會。」","「他們的產品，我們買一套回來研究。」"],win:["「精彩的比賽，下次再來。」"],lose:["「這次是你們贏了，我們會回來的。」","「輸得心服口服。」"],nem:["「又是你們。這次不會一樣。」","「老對手，好久不見。」"]};

/* ---------- 戰前準備 ---------- */
var WPREP={
  ver:{name:"推出試用版",c:"prod",v:3.5,k:.18,days:4,d:"產品 +"},expo:{name:"辦發表會",c:"brand",v:4,k:.25,days:3,d:"品牌 +"},hire:{name:"找顧問特訓",c:"team",v:3.5,k:.18,days:4,d:"團隊 +"},
  deal:{name:"簽通路合作",c:"chan",v:4,k:.22,days:4,d:"通路 +"},serv:{name:"準備客服與伺服器",c:"fit",v:3.5,k:.14,days:3,d:"在地 +"},war:{name:"儲備現金",c:"cash",v:4,k:.3,days:2,d:"資金 +，開戰後退回一半"}
};
var WPREP_KEYS=Object.keys(WPREP);

/* ---------- 防禦 ---------- */
var WDEF={team:{name:"在地團隊",c:"team"},cs:{name:"客服與社群",c:"fit"},brand:{name:"品牌活動",c:"brand"},chan:{name:"通路合約",c:"chan"},law:{name:"專利與法務",c:"tech"},cash:{name:"現金儲備",c:"cash"}};
/* ---------- 聯盟 ---------- */
var WALLY={chan:{name:"通路聯盟",c:"chan"},tech:{name:"技術聯盟",c:"tech"},std:{name:"產業標準聯盟",c:"tech"},local:{name:"地區合作夥伴",c:"fit"},sup:{name:"供應鏈聯盟",c:"chan"},brand:{name:"品牌聯名",c:"brand"},anti:{name:"反巨頭聯盟",c:"team"}};
/* 借力打力 */
var WPROXY={inv:{name:"投資對手的對手",d:"花錢，對方戰力 −4",k:.9,v:4},lic:{name:"授權技術給挑戰者",d:"要有專利，對方戰力 −4",k:.3,v:4,pat:1},hunt:{name:"挖走關鍵員工",d:"對方戰力 −3，得到一位新同事",k:.7,v:3,hire:1},news:{name:"把真實情報交給媒體",d:"要有情報，對方戰力 −5，有機會反傷名聲",k:.3,v:5,intel:1},oss:{name:"支持開源生態",d:"對平台型對手最有效",k:.5,v:3,plat:1}};

/* ---------- 戰中轉折：e 是影響。my／op 調整戰況，cost 是預算比例 ---------- */
var WEV={
  bug:{t:"產品突然故障",d:"最忙的時候，服務停了十五分鐘。",ch:[{t:"全員搶修並道歉",s:"花一點錢，把傷害壓到最低",cost:.12,my:{word:-1}},{t:"先觀察狀況",s:"省錢，口碑會掉",my:{word:-6}}]},
  viral:{t:"意外爆紅",d:"有人把你們的產品拍成影片，一夜之間到處都在轉傳。",ch:[{t:"加碼宣傳",s:"花錢把熱度接住",cost:.15,my:{voice:7,mom:3}},{t:"順其自然",s:"不花錢",my:{voice:4}}]},
  poach:{t:"關鍵員工收到挖角信",d:"對手開出很高的薪水，想挖走一位參戰的同事。",ch:[{t:"加薪留人",s:"花錢，團隊更團結",cost:.12,my:{word:2}},{t:"用公司文化說服對方",s:"士氣越高越容易成功",roll:"mor",ok:{word:3},no:{word:-5,mom:-2}}]},
  supply:{t:"供應商突然斷貨",d:"通路的貨架開始變空。",ch:[{t:"改用備用供應商",s:"花錢補貨",cost:.14,my:{hold:-1}},{t:"請客人稍等",s:"通路控制下降",my:{hold:-6}}]},
  media:{t:"媒體報導對手的問題",d:"記者查到對手的客訴紀錄，跑來問你的看法。",ch:[{t:"只談自己的產品",s:"穩穩加分",my:{word:3},op:{voice:-3}},{t:"順勢追打",s:"傷害更大，但可能被說沒風度",roll:"half",ok:null,op:{voice:-7},no:{voice:-5}}]},
  law:{t:"主管機關來關心",d:"有人檢舉這場競爭有不公平的地方。",ch:[{t:"主動提供資料",s:"花一點時間",cost:.08,my:{mom:-1},anti:-4},{t:"交給法務處理",s:"法務越強越有利",roll:"law",ok:{hold:2},no:{hold:-5,voice:-2}}]},
  meme:{t:"變成網路迷因",d:"你們的廣告台詞被做成了一堆梗圖。",ch:[{t:"跟著一起玩",s:"好感上升",my:{voice:5,word:1}},{t:"請大家不要亂改",s:"聲量下降",my:{voice:-4}}]},
  ceo:{t:"對手執行長說錯話",d:"直播裡的一句話，讓很多使用者很不高興。",ch:[{t:"推出轉換優惠",s:"花錢接住想換的人",cost:.12,my:{mom:6},op:{voice:-3}},{t:"不回應，專心做事",s:"大家覺得你們很穩",my:{word:3},op:{voice:-3}}]},
  order:{t:"客戶突然追加訂單",d:"有大客戶看好你們，想把量加倍。",ch:[{t:"接下來，大家辛苦一點",s:"通路控制 +，團隊會累",my:{hold:6,mom:2},tired:5},{t:"量力而為",s:"保住品質",my:{word:3}}]}
};
var WEV_KEYS=Object.keys(WEV);
/* ---------- 賽季 ---------- */
var WCUP={
  town:{name:"小鎮盃",lv:1,d:"在地公司的友誼賽"},city:{name:"城市爭霸",lv:2,d:"各城市的代表公司齊聚"},inno:{name:"產業創新獎",lv:2,d:"只看一種產品類型"},nat:{name:"全國品牌大賽",lv:5,d:"全國知名品牌同台"},world:{name:"全球企業錦標賽",lv:7,d:"世界級集團的年度盛會"}
};
var WFMT={ko:{name:"淘汰賽",d:"連續擊敗 3 家對手，輸一場就出局",n:3},pt:{name:"積分賽",d:"打 4 場，勝 3 分、平 1 分，7 分以上奪冠",n:4},reg:{name:"地區賽",d:"打 2 場，勝利會增加指定地區的市占",n:2},ind:{name:"產業賽",d:"只能派指定類型的產品，打 2 場",n:2},up:{name:"逆襲賽",d:"對手都比你強，打 2 場，獎勵加倍",n:2}};
/* 傳奇對手 */
var WLEG={
  old:{name:"百年巨輪集團",p:"cap",d:"歷史悠久的全球巨頭，什麼場面都見過。",rw:"特別裝飾「商戰王座」與大量地位"},
  ai:{name:"零號實驗室",p:"tech",d:"沒有人見過創辦人的神秘 AI 新創。",rw:"一筆研究點數與一項專利"},
  ex:{name:"再起科技",p:"poach",d:"前員工創立的公司，很熟悉你們的習慣。",rw:"一位頂尖人才加入"},
  uni:{name:"星環聯盟",p:"eco",d:"好幾家公司組成的產業聯盟。",rw:"知名度與專業度大增"},
  sea:{name:"限定快閃公司",p:"fast",d:"只在這一季出現的神秘公司。",rw:"特別裝飾「季節獎盃」與獎金"}
};
/* ---------- 多公司混戰 ---------- */
var WMEL={market:{name:"新市場開放",type:"chan",d:"政府開放了新市場，好幾家公司同時搶進。"},gov:{name:"政府大型合約",type:"client",d:"公開招標，三家公司進入決選。"},std:{name:"產業標準制定戰",type:"tech",d:"誰的規格成為標準，誰就能收授權金。",lv:5},show:{name:"產業展覽大獎",type:"brand",d:"評審會選出今年最亮眼的公司。"},season:{name:"全球產品發表季",type:"prod",d:"所有人都選在同一週發表新品。",lv:5}};
var WSTD=["技術規格","平台抽成規範","資料格式","AI 安全標準","永續認證"];
/* 東山再起 */
var WCOME={small:{name:"專注小地區",d:"三個月內，小鎮和城市的在地戰力 +8"},prod:{name:"推出新產品",d:"得到 60 研究點數，產品戰力 +5"},friend:{name:"找夥伴幫忙",d:"所有盟友與友善公司關係 +12，拿到一筆周轉金"},team:{name:"培養新團隊",d:"全體士氣 +8，能力慢慢提升"},job:{name:"從外包重新累積",d:"案源點數大增，馬上有新案子"}};
/* 稱號：由高到低檢查 */
var WTITLE=[["king","全球第一企業"],["exking","前世界冠軍"],["top10","全球前十"],["top50","全球前五十"],["k","洲際集團"],["as","亞洲新勢力"],["na","北美挑戰者"],["eu","歐洲領袖"],["s","區域霸主"],["n","全國品牌"],["p","省州強權"],["m","縣市領袖"],["c","城市之光"],["c0","城市挑戰者"],["t","小鎮新星"],["none","無名小公司"]];
/* 晉級任務 */
var WGRADE=[{k:"慘敗",c:"bad"},{k:"惜敗",c:"bad"},{k:"平手",c:""},{k:"險勝",c:"good"},{k:"勝利",c:"good"},{k:"大勝",c:"good"}];

/* 特別裝飾：打贏特定對手才能擺 */
Object.assign(DECO,{warcup:{name:"商戰獎盃牆",cost:12000,s:"trophy",brd:2,war:"cup",how:"贏得任一賽季"},throne:{name:"商戰王座",cost:60000,s:"statue",brd:3.6,war:"throne",how:"擊敗百年巨輪集團，或成為全球第一"},seacup:{name:"季節獎盃",cost:9000,s:"trophy",brd:1.6,com:.6,war:"sea",how:"擊敗限定快閃公司"},warmap:{name:"戰情看板",cost:8000,s:"whiteb",eff:1.3,cre:.6,war:"win",how:"贏得 5 場商戰"}});
