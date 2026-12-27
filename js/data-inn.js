"use strict";
/* ================= 旅宿：房型與服務、服務創新、在地市場的內容 =================
   只有「新開的旅宿」會用到（L.v2=1）。規則在 sys-inn3.js，畫面在 ui-inn.js。想調平衡改這裡就好。 */

/* ---------- 客人 ---------- wd 平日占幾成、we 週末占幾成、like 喜歡哪種房型 */
var IHSEG={
  biz:{n:"商務客",c:"#6f9fd0",wd:.30,we:.06,like:{single:1.15,double:1,family:.6,suite:1.1},d:"平日來，要安靜、要能工作"},
  cpl:{n:"情侶",c:"#df6a93",wd:.16,we:.28,like:{single:.4,double:1.2,family:.7,suite:1.25},d:"週末來，看氣氛，也愛拍照"},
  fam:{n:"家庭",c:"#e9964c",wd:.10,we:.30,like:{single:.2,double:.75,family:1.35,suite:.95},d:"週末和寒暑假來，房間要大"},
  bag:{n:"背包客",c:"#7fae4e",wd:.16,we:.10,like:{single:1.3,double:.9,family:.9,suite:.4},d:"在意價錢，會寫很長的評論"},
  grp:{n:"旅行團",c:"#d9a840",wd:.12,we:.10,like:{single:.7,double:1.15,family:1.15,suite:.5},d:"一次來很多人，吃得也多"},
  old:{n:"銀髮族",c:"#9a8fd8",wd:.10,we:.05,like:{single:1,double:1.1,family:.8,suite:1},d:"平日來，住得久，淡季也會來"},
  intl:{n:"外國旅客",c:"#4f9f98",wd:.06,we:.11,like:{single:.8,double:1.1,family:1,suite:1.2},d:"從很遠的地方來，會多花一點"}
};
var IHSEG_KEYS=Object.keys(IHSEG);

/* ---------- 房型設計 ---------- slot 最多放幾樣設施 */
var IHSLOT={single:2,double:3,family:4,suite:5};
var IHTYPE=["single","double","family","suite"];
var IHP=[["便宜一成",.9],["建議價",1],["貴一成",1.1],["貴兩成",1.2]];
/* 設施：c 一間多少錢、like 誰會喜歡 */
var IHAM={
  desk:{n:"大書桌和快速網路",c:260,ic:"ihdesk",like:["biz","intl"],d:"桌子夠大，視訊不會斷"},
  tub:{n:"浴缸",c:620,ic:"ihtub",like:["cpl","old"],d:"泡完澡再看星星"},
  proj:{n:"投影機",c:420,ic:"ihproj",like:["cpl","bag"],d:"整面牆都是電影"},
  kid:{n:"兒童床和玩具箱",c:320,ic:"ihkid",like:["fam"],d:"小孩不想回家，爸媽也不想"},
  mini:{n:"小冰箱和茶包",c:240,ic:"ihmini",like:["fam","grp","intl"],d:"半夜也有冰水和熱茶"},
  rail:{n:"扶手和止滑墊",c:220,ic:"ihrail",like:["old"],d:"爺爺奶奶洗澡比較安全"},
  lock:{n:"大型置物櫃",c:260,ic:"ihlock",like:["bag","grp"],d:"再大的背包都放得進去"},
  view:{n:"觀景窗座位",c:560,ic:"ihview",like:["cpl","intl","old"],d:"窗邊的位子，坐著就是一個下午"}
};
var IHAM_KEYS=Object.keys(IHAM);

/* ---------- 服務方案 ----------
   c 籌備費、day 籌備天數、p 建議賣多少錢、cost 成本占幾成、like 誰會買、need 還缺什麼（空字串就可以做） */
var IHSV={
  bcn:{n:"中式早餐",ic:"dish",c:700,day:5,p:16,cost:.42,like:["fam","grp","old"],d:"豆漿、蛋餅、熱粥。六點就有香味",need:function(){return ihBfNeed();},good:"蛋餅是現煎的，我吃了三份",bad:"豆漿涼掉了"},
  bwe:{n:"西式早餐",ic:"coffee",c:800,day:5,p:19,cost:.42,like:["biz","cpl","intl"],d:"麵包、炒蛋、咖啡",need:function(){return ihBfNeed();},good:"麵包剛出爐，咖啡可以續杯",bad:"麵包有一點硬"},
  blo:{n:"在地早餐",ic:"dish",c:1100,day:8,p:24,cost:.45,like:["bag","intl","cpl"],d:"跟附近的老店合作，每天不一樣",need:function(){return ihBfNeed();},good:"這家老店我找了好久，原來你們有",bad:"每天都一樣，沒有寫的那麼特別"},
  shut:{n:"機場接送",ic:"truck",c:1500,day:7,p:38,cost:.48,like:["intl","biz","old"],d:"舉著名牌在出口等",need:function(){return indItem("parkc")?"":"先放一個停車格";},good:"半夜到，司機還是笑著等我",bad:"在出口等了四十分鐘"},
  late:{n:"延遲退房",ic:"moon",c:300,day:3,p:20,cost:.1,like:["cpl","biz","bag"],d:"可以睡到下午兩點。房務會比較趕",clean:.95,good:"睡到自然醒，這才叫放假",bad:"說好兩點，十一點就來敲門"},
  tour:{n:"在地導覽",ic:"map",c:900,day:8,p:32,cost:.45,like:["intl","grp","old"],d:"帶大家走巷子，講老房子的故事",good:"導覽的人是在這裡長大的，什麼都知道",bad:"走得太快，一半的人沒跟上"},
  craft:{n:"手作體驗",ic:"pen",c:1200,day:10,p:34,cost:.45,like:["fam","cpl"],d:"捏一個杯子，烤好再寄到家裡",good:"我女兒捏的恐龍，現在放在客廳",bad:"材料不夠，大家輪流等"},
  wash:{n:"洗衣服務",ic:"drop",c:400,day:4,p:14,cost:.3,like:["biz","bag"],d:"晚上收，早上折好放門口",need:function(){return roomsOf("laundry").length?"":"先蓋洗衣房";},good:"襯衫燙得比我家裡的還平",bad:"少了一隻襪子"},
  pet:{n:"寵物友善",ic:"paw",c:800,day:6,p:26,cost:.35,like:["cpl","fam"],d:"有小床和飯碗。房務要多清一點毛",clean:.95,dem:.015,good:"我的狗也有自己的名牌",bad:"房間裡還有上一隻貓的味道"},
  whole:{n:"包棟方案",ic:"key",c:1800,day:10,p:30,cost:.3,like:["grp","fam"],d:"整棟都給同一群人。團體訂單的價錢 +10%",lv:2,good:"二十個人的同學會，沒有人吵到別人",bad:"人太多，熱水不夠用"},
  stay:{n:"長住方案",ic:"calendar",c:900,day:7,p:18,cost:.25,like:["old","biz"],d:"住一週以上打折。淡季的客人 +6%",low:.06,good:"住了三個星期，跟阿姨變成朋友",bad:"住第二週就沒有人來換毛巾了"},
  photo:{n:"旅拍服務",ic:"star",c:1600,day:9,p:46,cost:.45,like:["cpl","fam","intl"],d:"攝影師跟著走一個下午。照片會傳出去，知名度 +",lv:2,bra:.12,good:"照片美到我媽問是不是去國外",bad:"等了兩週才收到照片"}
};
var IHSV_KEYS=Object.keys(IHSV);
var IHEF=[["省著做",.7,0,"籌備費 −30%"],["正常做",1,9,"剛剛好"],["用心做",1.6,18,"籌備費 +60%，品質高很多"]];      // [名字, 籌備費倍數, 品質, 說明]
var IHSP=[["便宜",.8],["建議價",1],["貴一點",1.25]];

/* ---------- 服務創新 ---------- pt 要多少住客意見、c 多少錢 */
var IHBR={smart:"智慧化",care:"服務品質",name:"品牌行銷"};
var IHIN={
  selfin:{b:"smart",n:"自助入住機",pt:50,c:1500,d:"客人自己報到。櫃台的工作少 20%"},
  elock:{b:"smart",n:"智慧門鎖",pt:110,c:2600,need:"selfin",d:"手機就是鑰匙。先付錢才有密碼，取消少 15%"},
  rctl:{b:"smart",n:"智慧房控",pt:180,c:5200,need:"elock",d:"沒人的房間自己關冷氣，水電 −20%"},
  disp:{b:"smart",n:"房務派工系統",pt:240,c:7000,need:"selfin",d:"房務知道下一間要去哪裡，打掃快 15%"},
  dyn:{b:"smart",n:"動態定價工具",pt:350,c:12000,need:"rctl",d:"每天算出剛好的價錢，房租 +4%"},
  std:{b:"care",n:"清潔標準化",pt:50,c:1000,d:"每一間照同一張表打掃，評價 +2"},
  mann:{b:"care",n:"服務禮儀培訓",pt:110,c:2200,need:"std",d:"記得客人的名字，評價 +2"},
  cplt:{b:"care",n:"客訴處理流程",pt:160,c:3000,need:"mann",d:"出事的時候，評價只會掉一半"},
  lang:{b:"care",n:"多語服務",pt:220,c:5500,need:"mann",d:"外國旅客多一半"},
  acc:{b:"care",n:"無障礙設施",pt:320,c:11000,need:"cplt",d:"銀髮族和家庭多三成，稽查更容易過"},
  memb:{b:"name",n:"會員系統",pt:60,c:1400,d:"直接找你訂的人 +8%"},
  loyal:{b:"name",n:"常客方案",pt:130,c:2400,need:"memb",d:"淡季也有老朋友來，淡季的客人 +5%"},
  soci:{b:"name",n:"社群經營",pt:160,c:3000,need:"memb",d:"每天有人分享照片，知名度每週 +"},
  ally:{b:"name",n:"在地聯盟",pt:220,c:5000,need:"soci",d:"跟餐廳和景點互相介紹，服務方案多賣 20%"},
  collab:{b:"name",n:"聯名合作",pt:320,c:9500,need:"ally",d:"跟在地品牌一起出東西，伴手禮多賣四成"}
};
var IHIN_KEYS=Object.keys(IHIN);

/* ---------- 品牌商標 ---------- */
var IHMK={
  name:{n:"旅宿名字",c:2200,d:"別人不能用很像的名字。直接訂房 +3%"},
  sign:{n:"招牌設計",c:3000,d:"遠遠就認得出來。客人 +1%"}
};
/* ---------- 品質認證 ---------- 兩年有效，到期前要複評 */
var IHCT={
  host:{n:"好客民宿",c:1800,day:14,d:"客人 +2.5%，名聲 +2",get:function(L){return [["評價 66 分",L.rv>=66],["3 間以上客房",L.rooms>=3],["櫃台和房務人手夠",covOf("rec")>=.7&&covOf("hkp")>=.7]];}},
  green:{n:"環保旅宿標章",c:3600,day:21,d:"客人 +1.5%，水電 −5%，社會形象 +4",get:function(L){return [["智慧房控",ihDone(L,"rctl")],["自己的洗衣房",roomsOf("laundry").length>0],["備品用大瓶補充",L.su.amen===2]];}},
  star:{n:"星級評鑑",c:5200,day:21,d:"每一顆星，房租 +1.5%、名聲 +1",get:function(L){return ihStarNext(L);}}
};
/* 每一顆星要做到的事 */
var IHSTAR=[
  [["旅館業登記",function(){return indLic("hotel");}],["5 間以上客房",function(L){return L.rooms>=5;}]],
  [["有早餐",function(L){return innBrk(L);}],["評價 62 分",function(L){return L.rv>=62;}]],
  [["10 間以上客房",function(L){return L.rooms>=10;}],["消防安檢",function(){return indLic("fire");}],["評價 68 分",function(L){return L.rv>=68;}]],
  [["20 間以上客房",function(L){return L.rooms>=20;}],["溫泉池可以用",function(L){return ihSpa(L);}],["評價 75 分",function(L){return L.rv>=75;}]],
  [["宴會廳",function(){return roomsOf("banq").length>0;}],["3 間以上套房",function(L){return ihCount("suite")>=3;}],["評價 82 分",function(L){return L.rv>=82;}]]
];
var IHCT_DAYS=672;

/* ---------- 附近的旅宿 ---------- p 價錢（1 是這一帶的平均）、rv 評價、s 個性 */
var IHNB=[
  {n:"老街青旅",t:"青年旅館",rm:12,p:.7,rv:58,s:"cheap",d:"上下舖，交誼廳很吵也很好玩"},
  {n:"山腳下民宿",t:"民宿",rm:5,p:.95,rv:66,s:"warm",d:"老闆娘會煮薑湯"},
  {n:"海風旅店",t:"旅店",rm:18,p:1,rv:61,s:"plain",d:"離車站很近，牆壁很薄"},
  {n:"日出商旅",t:"商務旅館",rm:30,p:1.1,rv:64,s:"biz",d:"櫃台永遠有人，電梯永遠在一樓"},
  {n:"花布小館",t:"精品旅店",rm:8,p:1.25,rv:72,s:"style",d:"每一間房的花布都不一樣"},
  {n:"松林度假村",t:"度假村",rm:60,p:1.6,rv:78,s:"lux",d:"大廳有一整棵松樹"},
  {n:"方塊旅館",t:"連鎖旅館",rm:24,p:.82,rv:55,s:"cheap",d:"全國每一家都長得一模一樣"}
];
var IHNB_NEW=["轉角小旅","稻田邊的家","白牆旅店","貓的客棧","鐵道旁旅館","月台二號","小巷旅人","晨霧山莊"];
var IHNB_S={cheap:"愛降價",warm:"靠人情",plain:"普普通通",biz:"搶商務客",style:"愛改裝",lux:"走高級路線"};

/* ---------- 供應 ---------- m 成本倍數、rv 評價 */
var IHSU={
  lin:{n:"布草洗滌",r:"房務",out:"hkp",o:[["巷口洗衣店",.8,-2,"便宜，偶爾有小黃點"],["一般洗衣廠",1,0,"每天早上來收"],["飯店專用洗滌",1.35,2.5,"床單摸起來像新的"]]},
  food:{n:"早餐食材",r:"早餐",out:"bfc",o:[["量販店",.85,-1.5,"便宜，什麼都有"],["食材批發商",1,0,"天亮以前送到"],["在地小農",1.3,2,"菜單上可以寫農夫的名字"]]},
  amen:{n:"房間備品",r:"房務",out:"hkp",o:[["小包裝",.85,-1,"便宜，垃圾比較多"],["一般備品",1,0,"客人常常帶走"],["大瓶補充",1.1,1.5,"環保，標章會看這一項"]]},
  ota:{n:"訂房網站",r:"訂房",out:"rsv",o:[["在地訂房平台",.12,0,"抽得少，看到的人也少（客人 −6%）",.94],["大型訂房網站",.18,0,"大家都在用",1],["國際訂房網站",.23,0,"抽得多，外國旅客會看到你（客人 +6%）",1.06]]}
};
var IHSU_KEYS=Object.keys(IHSU);
var IHSAY_NB=["{a}把牆重新漆了一次，顏色跟昨天一樣","{a}的老闆說，他昨天夢到客滿","{a}門口多了一隻石獅子，另一隻還在路上","{a}在招牌上加了一行「全新床墊」，床墊是去年的","有人看到{a}的房務，跑來問你們的薪水","{a}的早餐多了一顆蛋"];

/* ================= 員工上限、訂單、家具分類（規則在 sys-inn4.js） ================= */
/* 員工上限＝base＋每 room 間客房多 1 位＋每個更衣櫃多 lock 位 */
var IHCAP={base:3,room:2,lock:4};
/* 只做旅宿的公司用不到的辦公室房間 */
var IHNOROOM=["open","meeting","sales","mkt","hr","finroom","legal","siteoffice"];
/* 也用不到的職位：工地和拍片的人 */
var IHNOROLE=["wrk","crew"];
/* 訂單的樣子：t 客人類型、n 住幾晚、m 比平常房價多少、all 整棟包下來、k 房間數打折 */
var IHORD={
  in2_tour:{t:"旅行團",n:[1,2],m:1},in2_guide:{t:"在地小旅行",n:[1,2],m:1.12,k:.7},in2_crew:{t:"劇組",n:[3,6],m:.98},in2_long:{t:"商務長住",n:[7,14],m:.85,k:.6},in2_corp:{t:"員工旅遊",n:[1,2],m:1.05},
  in2_wed:{t:"婚宴包棟",n:[1,2],m:1.25,all:1},in2_conf:{t:"研討會",n:[2,3],m:1.1},in2_vip:{t:"貴賓",n:[2,3],m:1.6,k:.5},in2_fest:{t:"節慶活動",n:[4,7],m:1.05},in2_game:{t:"選手村",n:[10,18],m:1}
};
/* 來問的次數（跟接案公司比）：剛開張 first，名聲每高 1 分少 dn，最低 rate；桌上最多 max 張；開張那天至少 open 張 */
var IHASK={first:.8,dn:.015,rate:.2,max:4,open:3};
/* 每種規模要幾間房、幾天後入住 */
var IHOS=[[1,3],[4,8],[9,18],[20,40],[40,80]],IHOLEAD=[[3,10],[6,16],[12,28],[18,36],[24,40]];
/* 取消條款：dep 訂金、m 總價、free 入住前幾天可以全退、cx 每天取消的機率 */
var IHPOL={
  flex:{n:"彈性",dep:.1,m:1.03,free:3,cx:.014,d:"入住前 3 天都能全退。總價 +3%，但是比較多人取消"},
  std:{n:"一般",dep:.3,m:1,free:7,cx:.006,d:"入住前 7 天可以全退，之後取消就不退訂金"},
  strict:{n:"不能退",dep:.5,m:.94,free:9999,cx:.002,d:"先收一半，取消一律不退。總價 −6%"}
};
/* 旅宿不會想擺的裝飾 */
var IHNOFURN=["d_model","d_poster"];
/* 建造時的家具分類：代號、名字、從哪些房間整理 */
var IHFCAT=[["ihf1","大廳家具",["ihall","gift"]],["ihf2","客房家具",["guest"]],["ihf3","餐廳家具",["bfroom","banq","canteen","pantry"]],["ihf4","後場設備",["linen","laundry","fixroom","staffrm","boss"]],["ihf5","休閒設施",["spa","lounge","gym"]],["ihdeco","裝飾",[]],["ihout","室外",[]]];
