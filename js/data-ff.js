"use strict";
/* ================= 餐飲和農場：左邊分頁的內容 =================
   規則在 sys-ff.js，畫面在 ui-ff.js。想調平衡改這裡就好。
   每一項的 e 是效果，畫面上的說明和真正的加成都看它。全部加起來之後，在 sys-ff.js 的 ffE(名稱) 取用。
   餐飲：want 客人、chk 客單價、cook 廚房速度、turn 翻桌、q 味道、rv 評分、waste 食材報廢（負的是變少）、fcost 食材成本、cut 外送抽成（加減幾成）、dl 外送訂單、
         drink 飲料、hold 沒位子的客人願意等、insp 稽查通過、shop 分店生意、gas 瓦斯水電、pt 意見累積、heat 排隊熱度
   農場：v 賣價、q 品質、sp 生長速度、loss 損耗（加減幾成）、seed 種子成本、so 收成後土壤、storm 大雨的傷害、bug 蟲害、room 通路容量（幾塊田）、
         pw 水電、tour 觀光、proc 加工品銷量、raw 加工原料、insp 抽檢通過、pt 紀錄累積 */
var FF_KEYS=["food","farm"];
var FFT={want:["客人",1],chk:["客單價",1],cook:["廚房速度",1],turn:["翻桌",1],q:["品質",0],rv:["評分",0],waste:["食材報廢",1],fcost:["食材成本",1],cut:["外送抽成",1],dl:["外送訂單",1],drink:["飲料收入",1],hold:["沒位子願意等的客人",1],insp:["檢查通過率",1],shop:["分店生意",1],gas:["瓦斯水電",1],pt:["意見和紀錄",1],heat:["排隊熱度",0],
  v:["賣價",1],sp:["生長速度",1],loss:["收成後損耗",1],seed:["種子成本",1],so:["每次收成後土壤",0],storm:["大雨的傷害",1],bug:["蟲害機率",1],room:["通路多容納的田",0],pw:["水電",1],tour:["觀光收入",1],proc:["加工品銷量",1],raw:["加工原料",1]};
var FF={
/* ======================== 餐飲 ======================== */
food:{
  pt:"客人意見",unit:"則",lab:"廚房升級",same:"附近餐廳",me:"這條街",
  br:{stove:"廚房設備",hall:"外場",ck:"中央廚房",safe:"食安系統"},
  tree:{
    fan:{b:"stove",n:"新的抽油煙機",pt:40,c:900,d:"廚師終於看得到自己在炒什麼",e:{cook:.05}},
    kds:{b:"stove",n:"廚房出單螢幕",pt:90,c:2000,need:"fan",d:"點單直接跳到爐台前面，不會漏單",e:{cook:.06}},
    oven:{b:"stove",n:"萬能蒸烤箱",pt:150,c:4200,need:"kds",d:"按一個鈕，烤雞自己會好",e:{cook:.06,q:1}},
    bolt:{b:"stove",n:"急速冷凍櫃",pt:210,c:6000,need:"oven",d:"煮好馬上冷下來，隔天還是一樣好吃",e:{waste:-.2,q:1}},
    robo:{b:"stove",n:"炒菜機器人",pt:320,c:12000,need:"bolt",d:"它不會喊熱，也不會請假",e:{cook:.1}},
    qr:{b:"hall",n:"手機點餐",pt:40,c:800,d:"客人坐下來就可以點，不用舉手",e:{turn:.05}},
    pay:{b:"hall",n:"行動支付",pt:80,c:1500,need:"qr",d:"嗶一聲就好，不用找零錢",e:{turn:.04}},
    line:{b:"hall",n:"線上候位",pt:130,c:3000,need:"qr",d:"先去逛街，快輪到了手機會叫你",e:{hold:.25}},
    memb:{b:"hall",n:"會員集點",pt:180,c:4000,need:"pay",d:"集滿十點，送一碗湯",e:{want:.03}},
    fold:{b:"hall",n:"活動桌椅",pt:260,c:7500,need:"line",d:"兩人桌和六人桌，十秒就能換",e:{turn:.08}},
    sop:{b:"ck",n:"食譜標準化",pt:60,c:1200,d:"每一匙鹽都寫在牆上，誰煮都一樣",e:{q:1.5}},
    half:{b:"ck",n:"半成品配送",pt:140,c:3500,need:"sop",d:"醬汁先在總店煮好，分店加熱就好",e:{shop:.05,cook:.03}},
    vac:{b:"ck",n:"真空低溫調理",pt:200,c:5600,need:"half",d:"慢慢煮十二個小時，肉軟到不用咬",e:{q:1.5,waste:-.1}},
    cold:{b:"ck",n:"冷鏈車隊",pt:280,c:9000,need:"half",d:"從市場到廚房，一路都是四度",e:{fcost:-.03,shop:.05}},
    plant:{b:"ck",n:"自動包裝線",pt:380,c:15000,need:"cold",d:"一小時包好六百份",e:{fcost:-.03,shop:.06}},
    temp:{b:"safe",n:"冰箱溫度紀錄",pt:40,c:700,d:"半夜壞掉也會叫你起床",e:{insp:.06,waste:-.1}},
    trace:{b:"safe",n:"食材溯源",pt:100,c:2200,need:"temp",d:"每一顆蛋都知道是哪隻雞生的",e:{rv:1.5,insp:.04}},
    allerg:{b:"safe",n:"過敏標示",pt:150,c:2800,need:"trace",d:"菜單上寫清楚，大家放心點",e:{want:.02,rv:.5}},
    self:{b:"safe",n:"自主檢驗",pt:220,c:5500,need:"trace",d:"自己先驗過一次，稽查來了也不怕",e:{insp:.1,rv:1}},
    open:{b:"safe",n:"透明廚房",pt:320,c:11000,need:"self",d:"整面玻璃，客人看得到每一個步驟",e:{want:.03,rv:2}}
  },
  /* 商標和配方 */
  mk:{name:{n:"店名",c:1600,d:"別人不能取很像的名字",e:{want:.01}},logo:{n:"招牌設計",c:2400,d:"遠遠就認得出來",e:{want:.01,dl:.03}},sauce:{n:"獨家醬料",c:3600,d:"配方鎖在保險箱裡。要先完成食譜標準化",e:{chk:.02},need:function(L){return ffDone(L,"sop")?"":"先完成「食譜標準化」";}},
    dish:{n:"招牌菜配方",c:4200,d:"附近的餐廳就學不走了。要先有一道招牌菜",e:{chk:.015,rv:.5},need:function(L){return ffLive(L).length?"":"先推出一道招牌菜";}}},
  /* 認證：get 回傳 [[條件, 做到了沒], …] */
  ct:{
    clean:{n:"食安優良餐廳",c:1600,day:14,d:"門口可以貼一張綠色的貼紙",e:{want:.025,insp:.05},get:function(L){return [["有衛生管理人員",indLic("hyg")],["冰箱溫度紀錄",ffDone(L,"temp")],["顧客評分 60 分",L.rv>=60]];}},
    green:{n:"綠色餐廳",c:2800,day:21,d:"用在地食材、少丟東西",e:{want:.015,rv:1},soc:4,get:function(L){return [["食材報廢 7% 以下",fdWaste(L)<=.07],["食材用在地小農",L.ff.su.ing===2],["包材用可以回收的",L.ff.su.pack===2]];}},
    guide:{n:"美食指南推薦",c:5200,day:28,d:"祕密客會來吃三次，你不會知道是誰",e:{want:.04,chk:.03},rep:3,get:function(L){return [["顧客評分 76 分",L.rv>=76],["味道 80 分",L.q>=80],["有一道 70 分以上的招牌菜",ffLive(L).some(function(g){return g.q>=70;})],["透明廚房或研發廚房",ffDone(L,"open")||roomsOf("rdkit").length>0]];}}
  },
  /* 附近的餐廳：p 價錢（1 是這一帶的平均）、rv 評分、s 個性 */
  nb:[{n:"阿桃麵攤",t:"麵攤",p:.7,rv:63,s:"warm",d:"阿桃記得每個人要不要加辣"},{n:"轟炸雞排",t:"炸物",p:.75,rv:56,s:"cheap",d:"排隊的人都低頭看手機"},{n:"三層樓熱炒",t:"熱炒",p:1.05,rv:59,s:"plain",d:"一樓很吵，三樓更吵"},{n:"白盤子餐廳",t:"西餐",p:1.7,rv:73,s:"lux",d:"盤子很大，菜在正中間"},{n:"好多分食堂",t:"連鎖快餐",p:.85,rv:54,s:"cheap",d:"全國每一家的飯都一樣燙"},{n:"青葉小館",t:"蔬食",p:1.1,rv:66,s:"style",d:"菜單每週換一次，用手寫的"},{n:"深夜關東煮",t:"宵夜",p:.9,rv:61,s:"plain",d:"晚上十點才開，老闆不太說話"}],
  nbNew:["兩張桌子","紅磚廚房","外婆的鍋子","一百種飯糰","巷尾咖哩","鐵盤王","豆花研究室","海邊的燒烤"],
  nbS:{cheap:"愛降價",warm:"靠人情",plain:"普普通通",style:"愛換菜單",lux:"走高級路線"},
  nbT:{cheap:55,warm:63,plain:59,style:66,lux:72},nbP:{cheap:.78,warm:.8,plain:1,style:1.12,lux:1.65},nbK:{cheap:"快餐",warm:"小吃",plain:"餐廳",style:"創意料理",lux:"餐酒館"},
  na:{look:{n:"去吃一頓",d:"看清楚他們的生意，也帶回一些想法（意見 +6）",ok:"吃了一頓，寫滿兩張餐巾紙"},eat:{n:"請老闆吃飯",d:"關係 +15",ok:"兩個老闆聊到打烊"},pact:{n:"互相介紹客人",d:"12 週內客人 +1%，最多跟三家約定",ok:"說好了，客滿就介紹給對方"}},
  pact:{want:.01},copy:"做了一道跟你們一模一樣的菜",
  say:["{a}的老闆把菜單翻過來，背面還是同一份菜單","{a}門口排了一條隊，走近看，是在等公車","{a}在招牌上加了「總店」兩個字，但是只有一家","{a}今天沒有開，門上寫「去海邊」","{a}的湯變鹹了，聽說是老闆失戀","有人看到{a}的廚師，在你們店裡吃了三碗飯"],
  /* 供應商：o 每一家 [名字, 成本倍數, 說明, 效果] */
  su:{
    ing:{n:"食材",r:"採購",out:"buyer",o:[["大賣場",.9,"便宜，什麼都有",{q:-2}],["食材批發商",1,"天亮以前送到",{}],["在地小農",1.1,"菜單上可以寫農夫的名字",{q:2,rv:.5}]]},
    dri:{n:"飲料原料",r:"採購",out:"buyer",o:[["濃縮果汁",.7,"加水就好",{drink:-.08}],["一般茶葉",1,"每天早上現泡",{}],["產地直送茶葉",1.4,"老闆娘自己上山挑的",{drink:.12}]]},
    pack:{n:"外帶包材",r:"採購",out:"buyer",o:[["塑膠袋",.6,"湯有時候會漏",{dl:-.05}],["一般紙盒",1,"蓋子蓋得緊",{}],["可以回收的餐盒",1.5,"客人會洗乾淨留下來用",{dl:.05,rv:.5}]]},
    dli:{n:"外送平台",r:"外送",out:"rider",pct:1,o:[["在地小平台",.22,"抽得少，看到的人也少",{dl:-.2}],["一般外送平台",.3,"大家都在用",{}],["最大的平台",.36,"抽得多，全市都看得到你",{dl:.28}]]}
  },
  /* 品牌定位：84 天才能換一次 */
  tag:{
    none:{n:"還沒決定",d:"什麼都賣一點",e:{}},fast:{n:"平價快速",d:"坐下來三分鐘就有得吃",e:{turn:.08,chk:-.04}},home:{n:"家常溫馨",d:"像回家吃飯，會多坐一下",e:{rv:2.5,turn:-.03}},fine:{n:"精緻料理",d:"慢慢煮，慢慢吃",e:{chk:.09,q:1,turn:-.07}},
    veg:{n:"健康蔬食",d:"菜單上要有兩道清爽的菜，效果才會出來",e:{want:.04,fcost:.03},need:function(L){return L.menu.filter(function(k){return DCAT_OF[k]==="light";}).length>=2?"":"菜單上要有兩道清爽的菜";}},
    late:{n:"深夜食堂",d:"燈開到最晚，大家順便喝一杯",e:{drink:.25,want:.01,gas:.12}}
  },
  /* 競爭手段：day 有效幾天、cd 隔多久才能再做 */
  mv:{
    cut:{n:"全店打折",c:500,day:28,cd:56,d:"搶客人最快，但是附近的店可能跟著降",e:{want:.15,chk:-.1},war:.35},
    line:{n:"限量排隊活動",c:900,day:21,cd:63,d:"每天只賣五十份招牌菜。隊伍越長，越多人想來看",e:{heat:26,rv:-1},need:function(L){return ffLive(L).length?"":"先推出一道招牌菜";}},
    plat:{n:"外送平台衝排名",c:800,day:28,cd:42,d:"買首頁最上面的位置",e:{dl:.35,cut:.03},need:function(L){return roomsOf("takeo").length&&L.dl?"":"先蓋外帶窗口，打開外送";}},
    reply:{n:"回覆每一則評論",c:260,day:28,cd:28,d:"連只有一個句號的評論也回",e:{rv:3}},
    fest:{n:"辦商圈美食節",c:1800,day:14,cd:84,d:"找附近的店一起辦，大家的關係都變好",e:{want:.12},rel:12}
  }
},
/* ======================== 農場 ======================== */
farm:{
  pt:"田間紀錄",unit:"頁",lab:"栽培技術",same:"附近農場",me:"這一帶",
  br:{seed:"品種",green:"溫室設備",water:"智慧灌溉",post:"採收後處理"},
  tree:{
    sel:{b:"seed",n:"選種",pt:40,c:700,d:"只留最漂亮的那一顆當種子",e:{q:1.5}},
    graft:{b:"seed",n:"嫁接苗",pt:90,c:1800,need:"sel",d:"上半身是番茄，下半身是茄子",e:{sp:.02,bug:-.1}},
    res:{b:"seed",n:"抗病品種",pt:150,c:3200,need:"graft",d:"蟲子咬一口就走了",e:{bug:-.25}},
    sweet:{b:"seed",n:"高甜度品種",pt:230,c:6500,need:"graft",d:"小朋友以為是糖果",e:{v:.02}},
    own:{b:"seed",n:"自己的品種",pt:360,c:13000,need:"sweet",d:"用你們農場的名字命名",e:{v:.025,q:1}},
    film:{b:"green",n:"新的溫室薄膜",pt:40,c:900,d:"透光多一點，水滴少一點",e:{sp:.015}},
    fan:{b:"green",n:"通風降溫",pt:100,c:2400,need:"film",d:"夏天進去也不會昏倒",e:{q:1.5}},
    led:{b:"green",n:"補光燈",pt:170,c:4600,need:"fan",d:"晚上的溫室是粉紅色的",e:{sp:.02}},
    env:{b:"green",n:"環境控制",pt:240,c:7500,need:"fan",d:"下雨會自己關窗戶",e:{storm:-.2,pw:-.12}},
    smart:{b:"green",n:"智慧溫室",pt:360,c:14000,need:"env",d:"番茄缺水，手機會響",e:{sp:.025,q:1.5}},
    drip:{b:"water",n:"滴灌",pt:40,c:800,d:"水直接給根，一滴都不浪費",e:{sp:.015,pw:-.05}},
    tank:{b:"water",n:"蓄水池",pt:90,c:2200,need:"drip",d:"大雨先存起來，沒雨的時候用",e:{storm:-.15}},
    sens:{b:"water",n:"土壤感測器",pt:150,c:3600,need:"drip",d:"土會自己說它渴不渴",e:{so:2}},
    fert:{b:"water",n:"水肥一體",pt:210,c:5200,need:"sens",d:"肥料跟著水一起走，不會太多",e:{seed:-.12,q:1}},
    drone:{b:"water",n:"無人機巡田",pt:320,c:11000,need:"fert",d:"飛一圈五分鐘，比走路快很多",e:{bug:-.2,sp:.015}},
    cool:{b:"post",n:"田邊預冷",pt:50,c:1000,d:"採下來馬上變涼",e:{loss:-.012}},
    sort:{b:"post",n:"分級機",pt:120,c:3000,need:"cool",d:"大的一箱，小的一箱，歪的另外賣",e:{v:.015}},
    dry:{b:"post",n:"低溫乾燥機",pt:170,c:4200,need:"cool",d:"水果縮成一小片，味道變成兩倍",e:{proc:.2}},
    chain:{b:"post",n:"冷鏈出貨",pt:250,c:8000,need:"sort",d:"從田裡到貨架，一路都是冰的",e:{loss:-.015,room:3}},
    code:{b:"post",n:"履歷條碼",pt:320,c:10000,need:"sort",d:"掃一下，看得到是哪一塊田、誰種的",e:{v:.015,insp:.06}}
  },
  mk:{name:{n:"農場名字",c:1600,d:"別人不能取很像的名字",e:{v:.006}},logo:{n:"產地標章",c:2600,d:"箱子上印一個大大的章",e:{v:.006,room:1}},pack:{n:"禮盒設計",c:3200,d:"漂亮到捨不得丟。要先有一種加工品",e:{proc:.12},need:function(L){return ffLive(L).length?"":"先推出一種加工品";}},
    seed:{n:"品種權",c:5600,d:"別人想種，要先付錢。要先育成自己的品種",e:{v:.01},need:function(L){return ffDone(L,"own")?"":"先完成「自己的品種」";}}},
  ct:{
    trace:{n:"產銷履歷",c:1600,day:21,d:"每一包菜都查得到從哪裡來",e:{v:.012,insp:.06},get:function(L){return [["有栽培技師",staffOf("agron").length>0],["包裝場",roomsOf("packr").length>0],["農場評價 58 分",L.rv>=58]];}},
    eco:{n:"友善環境標章",c:2600,day:28,d:"田裡看得到青蛙和螢火蟲",e:{v:.01},soc:4,get:function(L){return [["種法是友善或有機",L.how>=1],["平均土壤 65 分",ffSoil(L)>=65],["肥料用自己做的堆肥",L.ff.su.fer===2]];}},
    exp:{n:"外銷檢疫認證",c:5200,day:28,d:"可以把水果送到很遠的地方",e:{v:.012,room:4},rep:3,get:function(L){return [["農場評價 72 分",L.rv>=72],["損耗 14% 以下",farmLoss()<=.14],["產銷履歷還有效",!!L.ff.ct.trace],["冷藏倉庫",roomsOf("coldw").length>0]];}}
  },
  nb:[{n:"阿土伯菜園",t:"菜園",p:.85,rv:63,s:"warm",d:"阿土伯會跟高麗菜說早安"},{n:"大平原農業",t:"大型農場",p:.8,rv:55,s:"cheap",d:"田大到看不到另一邊"},{n:"雲霧茶園",t:"茶園",p:1.5,rv:74,s:"lux",d:"早上十點以前都在雲裡"},{n:"紅屋頂果園",t:"果園",p:1.1,rv:64,s:"style",d:"每年都換一種新水果"},{n:"三兄弟農場",t:"農場",p:1,rv:58,s:"plain",d:"三個人都說自己是大哥"},{n:"綠手指溫室",t:"溫室",p:1.2,rv:67,s:"style",d:"連門把都是盆栽"},{n:"一車五十元",t:"菜車",p:.7,rv:50,s:"cheap",d:"喇叭聲比菜先到"}],
  nbNew:["半山腰農園","水圳邊的田","星星果園","三分地","老樹下農場","會唱歌的牛","風車菜園","小田田"],
  nbS:{cheap:"愛降價",warm:"靠人情",plain:"普普通通",style:"愛試新品種",lux:"走高級路線"},
  nbT:{cheap:53,warm:62,plain:58,style:65,lux:73},nbP:{cheap:.76,warm:.88,plain:1,style:1.14,lux:1.45},nbK:{cheap:"菜車",warm:"菜園",plain:"農場",style:"果園",lux:"精品農園"},
  na:{look:{n:"去他們田裡看看",d:"看清楚他們種什麼，也帶回一些想法（紀錄 +6）",ok:"走了一圈，鞋子全是泥巴"},eat:{n:"送一箱菜過去",d:"關係 +15",ok:"他們回送了兩箱"},pact:{n:"互相幫忙出貨",d:"12 週內通路多容納 1 塊田的貨，最多跟三家約定",ok:"說好了，忙不過來就互相幫忙"}},
  pact:{room:1},copy:"種了一批跟你們一樣的作物，連箱子都很像",
  say:["{a}的稻草人換了新衣服，比老闆的還好看","{a}說他們的西瓜會自己滾回家","{a}昨天少了一隻鵝，今天多了兩隻","{a}在路邊放了一箱菜，旁邊寫「自己投錢」","{a}的牽引機半路熄火，三座農場的人一起去推","有人看到{a}的老闆，蹲在你們田邊看了很久"],
  su:{
    sd:{n:"種苗",r:"栽培",out:"cul",o:[["自己留種",.75,"免費，長得有高有矮",{q:-2}],["一般種苗場",1,"每一株都差不多高",{}],["專業育種場",1.3,"每一株都有編號",{q:2,sp:.02}]]},
    fer:{n:"肥料",r:"栽培",out:"cul",o:[["化學肥料",.8,"長得快，土會累",{sp:.03,so:-3}],["一般肥料",1,"剛剛好",{}],["自己做的堆肥",1.15,"有一點味道，土很喜歡",{so:3,q:1}]]},
    box:{n:"包裝箱",r:"採收",out:"har",o:[["回收紙箱",.6,"上面印著別人的名字",{loss:.012}],["一般紙箱",1,"剛剛好",{}],["緩衝保鮮箱",1.5,"草莓坐在裡面很舒服",{loss:-.014}]]},
    trk:{n:"運銷",r:"採收",out:"har",o:[["搭鄰居的車",.7,"他想到才會來",{room:-2}],["一般貨運",1,"每天下午四點來收",{}],["冷藏專車",1.4,"到台北還是冰的",{room:2,loss:-.008}]]}
  },
  tag:{
    none:{n:"還沒決定",d:"種什麼賣什麼",e:{}},fresh:{n:"產地直送",d:"早上還在田裡，下午就到家",e:{loss:-.015,v:.01}},eco:{n:"友善環境",d:"種法要選友善或有機，效果才會出來",e:{v:.02,q:1,sp:-.02},need:function(L){return L.how>=1?"":"種法要選友善或有機";}},
    gift:{n:"送禮精品",d:"每一顆都包一張紙",e:{v:.04,proc:.1,room:-3}},kids:{n:"親子農場",d:"歡迎小朋友把褲子弄髒",e:{tour:.35,proc:.08,v:-.01}},bulk:{n:"大量供應",d:"一卡車一卡車地出",e:{room:6,v:-.03}}
  },
  mv:{
    dump:{n:"降價搶貨架",c:400,day:28,cd:56,d:"超市喜歡便宜的，附近的農場可能跟著降",e:{room:7,v:-.05},war:.35},
    taste:{n:"超市試吃",c:800,day:28,cd:42,d:"切成小塊，插上牙籤",e:{v:.03,room:2}},
    early:{n:"搶先上市",c:900,day:21,cd:63,d:"比別人早一週，價錢最好。會有一點不夠甜",e:{v:.06,q:-2,sp:.03}},
    story:{n:"拍一支農場影片",c:700,day:28,cd:42,d:"主角是一隻一直擋在鏡頭前面的鵝",e:{v:.02,tour:.2,proc:.1}},
    fair:{n:"辦農夫市集",c:1600,day:14,cd:84,d:"找附近的農場一起擺攤，大家的關係都變好",e:{proc:.3,v:.03},rel:12}
  },
  /* 加工品：c 開發費、p 一份賣多少、cost 包材和人工占幾成、raw 用掉幾公斤原料、n 一天大約賣幾份、mo 哪幾個月特別好賣 */
  gd:{
    box:{n:"蔬菜箱",ic:"cart",c:500,day:5,p:16,cost:.35,raw:3,n0:7,d:"當週採什麼就裝什麼，每週送到家",need:function(){return roomsOf("packr").length?"":"先蓋包裝場";},good:"打開像在拆禮物",bad:"連續三週都是地瓜"},
    dry:{n:"果乾",ic:"sun",c:900,day:8,p:11,cost:.35,raw:3,n0:8,d:"沒有加糖，越嚼越甜",need:function(){return roomsOf("barn").length||roomsOf("procs").length?"":"先蓋農機庫房或加工廠";},good:"看一部電影就吃完一包",bad:"有一點硬，我阿公咬不動"},
    pick:{n:"醬菜",ic:"dish",c:700,day:10,p:9,cost:.35,raw:3,n0:8,d:"蘿蔔、小黃瓜，跟一點辣椒",need:function(){return roomsOf("packr").length?"":"先蓋包裝場";},good:"配稀飯可以吃三碗",bad:"太鹹了，喝了兩杯水"},
    tea:{n:"茶包",ic:"coffee",c:1100,day:9,p:14,cost:.35,raw:2,n0:6,d:"香草和茶葉，泡出一整個早上",need:function(L){return L.lv>=2?"":"事業 2 級";},good:"辦公室的下午都靠它",bad:"泡第二次就沒味道了"},
    jam:{n:"果醬",ic:"drop",c:1500,day:10,p:15,cost:.4,raw:4,n0:9,d:"賣相不好的水果，煮起來最甜",need:function(){return roomsOf("procs").length?"":"先蓋加工廠";},good:"我直接用湯匙挖來吃",bad:"瓶蓋太緊，全家都打不開"},
    juice:{n:"鮮榨果汁",ic:"cup",c:1600,day:8,p:10,cost:.4,raw:3,n0:13,d:"早上榨，晚上以前要喝完",mo:[5,6,7,8,9],need:function(){return roomsOf("procs").length?"":"先蓋加工廠";},good:"喝得到果肉",bad:"搖一搖還是分成兩層"},
    gift:{n:"年節禮盒",ic:"gift",c:2200,day:14,p:42,cost:.45,raw:7,n0:4,d:"中秋和過年最好賣，平常也有人送",mo:[1,2,9,10],need:function(){return roomsOf("packr").length&&ffLive(v2L("farm")).length>=2?"":"先蓋包裝場，再推出兩種加工品";},good:"岳父終於笑了",bad:"盒子比東西大三倍"}
  },
  /* 通路客戶：rq 要求的評價、room 吃得下幾塊田的貨、v 賣價、pay 每週固定的供貨收入 */
  ac:{
    bento:{n:"巷口便當店",ic:"dish",rq:48,room:1,pay:70,d:"每天要四十顆高麗菜",e:{}},school:{n:"國小營養午餐",ic:"book",rq:56,room:2,pay:130,d:"有農藥的一根都不收",e:{},need:function(L){return L.how>=1?"":"種法要選友善或有機";}},
    bistro:{n:"白盤子餐廳",ic:"star",rq:64,room:1,pay:150,d:"主廚會親自來田裡挑",e:{v:.01}},mart:{n:"大樹超市",ic:"cart",rq:60,room:4,pay:180,d:"量大，每個月會來談一次價錢",e:{}},
    hotel:{n:"海景飯店",ic:"bed",rq:70,room:2,pay:240,d:"早餐的番茄要一樣大",e:{v:.01},need:function(){return roomsOf("coldw").length?"":"先蓋冷藏倉庫";}},depart:{n:"百貨地下街",ic:"gift",rq:78,room:2,pay:320,d:"一顆草莓一個盒子",e:{v:.015},need:function(L){return ffDone(L,"sort")?"":"先完成「分級機」";}}
  }
}
};
/* 客群：wd 平日、we 週末占幾成；like 喜歡哪一類菜 */
var FFSEG={
  work:{n:"上班族",c:"#6f9fd0",wd:.34,we:.08,like:{main:1.2,snack:.9,soup:1,light:1.05,sweet:.9},d:"中午一起來，三十分鐘要吃完"},
  stu:{n:"學生",c:"#7fae4e",wd:.2,we:.14,like:{main:1.1,snack:1.25,soup:.9,light:.7,sweet:1.2},d:"在意價錢，會為了飲料再走一趟"},
  fam:{n:"家庭",c:"#e9964c",wd:.12,we:.32,like:{main:1.1,snack:1,soup:1.2,light:.85,sweet:1.05},d:"週末來，一坐就是六個人"},
  date:{n:"情侶和朋友",c:"#df6a93",wd:.12,we:.26,like:{main:.95,snack:1.05,soup:1,light:1.05,sweet:1.3},d:"先拍照，拍完才吃"},
  old:{n:"街坊長輩",c:"#9a8fd8",wd:.16,we:.08,like:{main:1.05,snack:.85,soup:1.25,light:1,sweet:.75},d:"平日來，坐固定的位子"},
  tour:{n:"觀光客",c:"#4f9f98",wd:.06,we:.12,like:{main:1,snack:1.3,soup:1,light:.7,sweet:1.15},d:"拿著地圖找來的，會多點一道"}
};
var FFSEG_KEYS=Object.keys(FFSEG);
/* 食材價格：每一道菜看主要的那一種 */
var FFING={meat:["肉","#d9705f"],sea:["海鮮","#6f9fd0"],veg:["蔬菜","#7fae4e"],grain:["米麵","#d9a840"],milk:["蛋和奶","#efc9a0"]},FFING_KEYS=Object.keys(FFING);
var FFDISH={meat:"beef rice curry fried chicken gua braise ramen burger taco pho kimchi duck dump hotpot soup".split(" "),sea:"pine oyster seaf sushi vermi".split(" "),veg:"salad tofu veg corn wrap tomato mango taro".split(" "),grain:"bento pasta noodle pizza bowl mochi".split(" "),milk:"toast bubble pudding omu cake".split(" ")},FFDISH_OF={};
FFING_KEYS.forEach(function(g){FFDISH[g].forEach(function(k){FFDISH_OF[k]=g;});});
var FFEF=[["省著做",.7,0,"費用 −30%"],["正常做",1,9,"剛剛好"],["用心做",1.6,18,"費用 +60%，品質高很多"]];
var FFSAY={good:["我明天還要來","媽媽說這個味道是對的","吃完以後，大家安靜了一下","我把盤子拍照傳給前男友"],bad:["有點普通","第一口很好，第三口就膩了","跟隔壁那家分不出來","份量少了一點"]};
