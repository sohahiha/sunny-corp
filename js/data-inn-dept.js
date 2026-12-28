"use strict";
/* ================= 旅宿部門樹：資料（八大系、44 部門） =================
   載入順序：cfg-inn.js 之後、cfg-ind.js 之前。這裡只把部門職位、部門空間、
   部門家具、部門訂單與指標併進 CFG.inn，cfg-ind.js 會照一般流程裝進遊戲表。
   規則在 sys-inn-dept.js，畫面在 ui-inn-dept.js，家具像素在 pixel-inn-dept.js。
   分階段解鎖（lv＝事業等級，rm＝至少幾間客房）：
     1 小旅宿起步：前廳櫃檯、客房清潔、訂房中心（開局自動開設）
     2 成長：禮賓、總機、PA、布巾洗衣、失物招領、百匯、茶坊、宴會後勤、
       業務、行銷公關、親子、商店街、機電、木工泥作、財務、採購、倉儲、人資、安管
     3 後期：行政樓層、中西餐廳、酒吧、客房餐飲、宴會廳與各廚房、烘焙、
       收益管理、健身水域、Spa、花藝、弱電、節能、夜間稽核、資訊室
     4 旗艦：日式餐廳、鐵板燒廚房、屠宰前置
   每部門欄位：id、sys 八大系、name、lv、rm、room 專屬空間、alt 替代空間、
   role 主力職位（算人數與量能）、tags 次項目（部門內容／技能／案型）、
   rev 收入特性、cost 正式開設成本、dem 每月案量需求基數、cap 每位主力每月量能、
   fee 每案平均收入、fx 與既有旅宿機制的整合加成說明。
   狀態（sys-inn-dept）：未解鎖 → 可開設（等級與房數到了）→ 試營運（蓋好空間＋
   招到主力，收入半額）→ 已開設（付開設成本，收入全額＋整合加成生效）。
   舊存檔第一次讀入時，依既有空間與員工自動對應已開部門，不重複收費。 */
var IDP_SYS=["一、客務前廳","二、房務環境","三、餐飲部","四、業務行銷收益",
  "五、休閒設施","六、工程工務","七、財務採購資材","八、行政人資安管"];
var IDP_LV=["","小旅宿","成長期","後期","旗艦期","旅館品牌"];
/* [id,sys,name,lv,rm,room,alt,role,tags,rev,cost,dem,cap,fee,fx] */
var IDP_RAW=[
["front",0,"前廳櫃檯",1,0,"ihall","","recep","入住退房、排房、帳務結算、外幣兌換","加購與外幣手續費",0,24,34,7,"櫃台人手直接算進接待覆蓋；開設後評價目標 +1"],
["concierge",0,"禮賓部",2,0,"concroom","","concierge","行李服務、接駁安排、代訂餐廳票券、旅遊諮詢、門口迎賓","代訂佣金與接駁費",5000,18,22,26,"入住率 +2%、平均房價 +1.5%、評價目標 +2"],
["exec",0,"貴賓接待・行政樓層",3,10,"execlounge","","butler","行政櫃檯、VIP 管家、專屬餐飲、延遲退房禮遇","行政樓層房價溢價",16000,12,14,72,"平均房價 +3%、評價目標 +2，貴賓訂單價錢更好"],
["operator",0,"總機與電話中心",2,0,"telroom","","operator","電話轉接、晨喚服務、客服派單、遺失物通報","客服派單服務費",4500,20,26,10,"取消率 −8%，半夜也有人接電話，評價目標 +0.5"],
["hk",1,"客房清潔組",1,0,"linen","","maid","客房清掃、開床 Turndown、備品補充、查房","房務品質（房費的根基）",0,26,36,6,"打掃速度 +8%、評價目標 +2，清不完的房間變少"],
["pa",1,"公共區域組 PA",2,0,"paroom","","paclean","大廳走廊、電梯、公廁、會議廳清潔、地板保養","公共區域保養費",4000,18,24,14,"打掃速度 +4%、評價目標 +1.5，大廳永遠亮晶晶"],
["laundry",1,"布巾洗衣房",2,0,"laundry","","washop","床單毛巾洗燙、修補、制服管理、房客付費送洗","房客送洗與制服洗滌",6000,20,24,20,"備品清洗費 −10%、打掃速度 +6%（洗衣房本身另有 −35%）"],
["lost",1,"失物招領與庫房",2,0,"lostroom","","hkstore","失物登記保管、備品庫房、盤點領用","寄回失物的郵資與保管費",3500,10,16,12,"評價目標 +0.5，失物事件處理得好，客人會回來"],
["floral",1,"花藝景觀組",3,0,"floroom","","florist","大廳插花、植栽養護、庭園景觀、婚宴花藝","婚宴與節慶花藝費",9000,10,14,42,"評價目標 +1、平均房價 +0.8%，拍照打卡的人變多"],
["cnrest",2,"中餐廳",3,0,"cnrest","","fnbsvc","合菜桌菜、港式飲茶、宴席包廂、外帶年菜","中餐餐飲收入",14000,30,26,46,"餐飲收入進部門帳；中廚開設後本部門收入 +15%"],
["westrest",2,"西餐廳",3,0,"westrest","","fnbsvc","排餐套餐、沙拉吧、紅酒單、主廚餐桌","西餐餐飲收入",14000,26,24,52,"餐飲收入進部門帳；西廚開設後本部門收入 +15%"],
["jprest",2,"日式餐廳",4,14,"jprest","","fnbsvc","板前壽司、懷石套餐、清酒單、包廂","日料餐飲收入",22000,20,18,78,"高客單餐飲；鐵板燒廚房開設後本部門收入 +15%"],
["buffet",2,"自助百匯",2,0,"bfroom","","bfcook","早餐百匯、午晚餐自助、現煎台、甜點吧","百匯餐券收入",7000,34,30,30,"與既有早餐機制同一套：早餐房價與評價加成照舊，百匯另有餐券收入"],
["bar",2,"酒吧酒廊",3,0,"barroom","","bartender","調酒、威士忌、現場音樂、雪茄室","酒水收入",12000,20,20,48,"夜間消費進部門帳；安管開設後醉客事件比較好處理"],
["cafe",2,"大廳茶坊咖啡廳",2,0,"caferoom","","barista","手沖咖啡、下午茶、輕食、伴手禮甜點","咖啡與下午茶收入",6000,28,26,24,"大廳停留時間變長，評價目標 +0.5"],
["rmsvc",2,"客房餐飲 Room Service",3,8,"rmsroom","","rmsvc","24 小時送餐、宵夜菜單、慶生蛋糕、送餐車","客房送餐收入",9000,22,22,36,"送餐進部門帳，評價目標 +0.5"],
["banquet",2,"宴會廳",3,0,"banq","","banqsvc","婚宴、會議茶歇、尾牙春酒、外燴","婚宴與會議收入",18000,14,16,95,"團體訂單價錢 +8%（宴會廳本身另有 +20%），婚宴包場訂單出現"],
["cnkit",2,"中廚",3,0,"cnkit","","cnchef","熱炒、燒臘、港點、湯品、宴席大菜","支援中餐廳與宴會",11000,16,18,34,"中餐廳收入 +15%，宴會收入 +10%"],
["westkit",2,"西廚",3,0,"westkit","","westchef","冷盤、熱湯、排餐、醬汁、早餐熱食","支援西餐廳與百匯",11000,16,18,34,"西餐廳收入 +15%，百匯收入 +8%"],
["bakery",2,"烘焙點心房",3,0,"bakeroom","","baker","麵包、甜點、喜餅、生日蛋糕、下午茶點心","烘焙與喜餅收入",10000,22,22,32,"喜餅蛋糕訂單出現，茶坊收入 +10%"],
["banqkit",2,"宴會廚房",3,0,"banqkit","","banqchef","婚宴出菜、會議茶歇、外燴備餐、試菜","支援宴會廳",12000,12,14,52,"宴會收入 +15%，婚宴包場價錢更好"],
["empcant",2,"員工餐廳",2,0,"empcant","","empcook","員工三餐、夜班宵夜、節慶加菜","員工餐費分攤",5000,16,20,10,"每週士氣 +，大家吃飽比較不想走"],
["butcher",2,"屠宰前置",4,0,"butchroom","","butcher","肉品分切、熟成、海鮮前置、冷鏈品管","食材前置與外賣半成品",16000,12,14,44,"食材成本 −5%，各餐廳收入 +5%"],
["jpkit",2,"日本料理・鐵板燒廚房",4,14,"jpkit","","jpchef","鐵板燒、壽司前置、生魚片、炭烤","支援日式餐廳",20000,12,12,62,"日式餐廳收入 +15%"],
["stew",2,"餐飲後勤 Stewarding",2,0,"stewroom","","steward","餐具清洗消毒、廚房清潔、銀器瓷器盤點","餐具租賃與損耗回收",4500,16,20,14,"各餐廳與宴會收入 +10%，破損少、稽查好過"],
["sales",3,"業務部",2,0,"salesoff","","insales","企業簽約戶、旅行社團體、婚宴會議 MICE","簽約戶與團體訂房",7000,16,18,44,"入住率 +3%，團體訂單價錢 +10%，淡季多 +2%"],
["resvctr",3,"訂房中心",1,0,"ihall","","resv","電話與官網訂房、OTA 房量控管、團體房控","訂房服務費",0,22,30,8,"OTA 佣金 −15%、直接訂房 +4 個百分點、取消率 −5%"],
["revenue",3,"收益管理部",3,12,"yieldroom","","revmgr","動態房價、OCC 與 ADR 預測、促銷分析、競品監控","收益優化（房費溢價）",15000,12,12,58,"平均房價 +4%、OTA 佣金 −10%，RevPAR 直接變好"],
["mktpr",3,"行銷公關部",2,0,"mktroom","","prspec","品牌經營、社群、KOL 合作、節慶專案、危機處理","專案與聯名收入",8000,14,16,40,"入住率 +3%、直接訂房 +3 個百分點，淡季多 +2%，KOL 入住訂單出現"],
["fitness",4,"健身水域",3,0,"poolroom","spa","lifeguard","健身房、室內外泳池、三溫暖溫泉、救生與水質","會員與入場收入",16000,24,22,34,"平均房價 +1.5%（溫泉池本身另有 +12%），稽查更容易過"],
["spatherapy",4,"芳療美容 Spa",3,10,"sparoom","","therapist","精油按摩、臉部護理、身體去角質、雙人療程","Spa 療程收入",14000,18,16,58,"平均房價 +2%，療癒假期團訂單出現"],
["kids",4,"親子娛樂",2,0,"kidsroom","","kidsanim","兒童遊戲室、電玩桌遊、DIY 手作、夜間表演駐唱","親子活動與表演收入",7000,20,20,28,"入住率 +2%，家庭客評價目標 +1"],
["shops",4,"特約商店街與藝廊",2,0,"gift","","shopclerk","伴手禮精品、便利商店、畫廊、租車櫃檯","商店租金與抽成",8000,16,18,44,"租金進部門帳（伴手禮區本身的銷售照舊）"],
["mech",5,"機電空調",2,0,"fixroom","","fixer","配電、冰水主機與中央空調、給排水、發電機","外包維修承攬",6000,14,16,30,"水電費 −8%、整修費 −10%，房間老舊變慢"],
["weak",5,"弱電通訊",3,0,"weakroom","","weaktech","Wi-Fi、電視影音、門禁感應鎖、監視器、消防警報","弱電維護合約",11000,12,14,40,"水電費 −3%、評價目標 +0.5，稽查更容易過"],
["carp",5,"木工泥作油漆",2,0,"carproom","","ihcarp","家具修繕、補漆、地毯更換、防水工程","修繕承攬收入",5500,14,16,30,"整修費 −15%，每週修掉一點老舊，評價目標 +0.5"],
["energy",5,"設施保養與節能",3,0,"energyroom","","energytech","電梯泳池鍋爐檢修、能源管理監控、節能改善","節能顧問與保養合約",12000,12,14,46,"水電費 −12%（與機電合計上限 −20%）"],
["finance",6,"財務會計",2,0,"finoff","","ihacct","應收月結、應付供應商、總帳稅務、成本控制","財務顧問與月結服務",7000,14,16,34,"部門營運成本 −10%，帳算得清楚"],
["nightaudit",6,"夜間稽核",3,10,"auditroom","","auditor","每日營收結算、房帳餐飲核對、日結報表","帳務追回",10000,12,14,40,"每月追回約 1.5% 房租的帳務差異，評價目標 +0.5"],
["purch",6,"採購部",2,0,"purchroom","","ihbuyer","食材採購、備品採購、工程發包議價","議價節省與回扣入帳",6500,14,16,36,"食材成本 −8%、備品清洗費 −6%"],
["warehouse",6,"收貨倉儲",2,0,"whroom","","whkeep","驗收、乾貨與冷凍庫存、領料管理、盤點","倉儲管理費",6000,14,18,24,"食材成本 −5%、備品清洗費 −4%，少丟一點東西"],
["hr",7,"人力資源",2,0,"hroff","","ihhr","招募、排班考勤薪資、教育訓練、員工福利與宿舍","訓練課程收入",7000,14,16,30,"每週士氣 +，稽查更容易過，新人上手快"],
["security",7,"安全衛生",2,0,"secroom","","ihguard","巡邏、門禁、消防演習、醉客與醫療急救、災害疏散","安管合約收入",7500,16,18,28,"稽查更容易過，評價目標 +1，醉客與消防事件處理得好"],
["it",7,"資訊室 IT",3,0,"itroom","","ittech","PMS 訂房系統、POS、門卡系統、官網資安","系統維護合約",12000,12,12,48,"直接訂房 +2 個百分點、取消率 −5%，評價目標 +0.5"]
];
var IDP_DEPT={},IDP_KEYS=[];
IDP_RAW.forEach(function(a){
  IDP_DEPT[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],rm:a[4],room:a[5],alt:a[6],role:a[7],
    tags:a[8].split("、"),rev:a[9],cost:a[10],dem:a[11],cap:a[12],fee:a[13],fx:a[14]};
  IDP_KEYS.push(a[0]);
});
/* 部門專屬空間：[id,sys,name,lv,dim,station,stationName,feature,featureName,featureW,kind,cost,up,desc]
   station 是主力職位的工作台（2×2，有座位），feature 是部門招牌家具。
   既有空間（ihall／linen／laundry／bfroom／banq／gift／spa／fixroom）直接沿用。 */
var IDP_ROOM_RAW=[
["concroom",0,"禮賓服務台",2,"5,3","hdconc","禮賓櫃檯","hdlugg","行李推車與接駁牌",2,"counter",5200,180,"行李、接駁、代訂餐廳票券都在這裡，門口迎賓的笑容最重要"],
["execlounge",0,"行政酒廊",3,"6,4","hdexec","行政櫃檯","hdsofa","行政酒廊沙發與茶點台",3,"lounge",26000,780,"行政樓層的專屬空間：管家、茶點、安靜的沙發，貴賓不想下樓"],
["telroom",0,"電話中心",2,"5,3","hdtel","話務座位","hdphone","總機交換台",2,"phone",4800,160,"轉接、晨喚、客服派單。半夜電話響，有人接就安心一半"],
["paroom",1,"公共區域清潔間",2,"5,3","hdpa","PA 工作台","hdmop","洗地機與地板保養車",2,"cart",4200,150,"大廳、走廊、電梯、公廁的清潔裝備都在這裡，地板亮不亮看這間"],
["lostroom",1,"失物招領庫房",2,"6,3","hdlost","失物登記台","hdlostshelf","失物保管架",3,"shelf",4000,140,"客人忘記的東西登記編號放好，寄回去的時候附一張小卡片"],
["floroom",1,"花藝工作室",3,"5,3","hdflor","插花工作台","hdflower","花材冷藏櫃",2,"flower",9000,300,"大廳的花、婚宴的花、庭園的植栽，都從這張工作台出去"],
["cnrest",2,"中餐廳",3,"6,4","hdsvc","中餐服務站","hdround","圓桌與轉盤",3,"table",24000,720,"合菜圓桌、港式推車、包廂。年菜外帶的訂單貼滿牆"],
["westrest",2,"西餐廳",3,"6,4","hdsvc2","西餐服務站","hdwine","紅酒櫃與餐桌",3,"table",24000,720,"排餐、沙拉吧、紅酒單。燈光調暗一點，牛排就貴一點"],
["jprest",2,"日式餐廳",4,"6,4","hdsvc3","日料服務站","hdsushi","板前壽司檯",3,"counter",34000,980,"板前座位看師傅捏壽司，清酒單比菜單還厚"],
["barroom",2,"酒吧酒廊",3,"6,4","hdbar","吧檯","hdbottle","酒牆與調酒台",3,"bar",22000,660,"調酒、威士忌、現場音樂。夜深了，這裡才剛開始"],
["caferoom",2,"大廳茶坊咖啡廳",2,"5,4","hdcafe","咖啡吧檯","hdcake","甜點櫃",2,"coffee",12000,380,"手沖咖啡和下午茶，大廳的香氣有一半是這裡的"],
["rmsroom",2,"客房餐飲備餐室",3,"5,3","hdrms","送餐備餐台","hdtray","保溫送餐車",2,"tray",10000,320,"宵夜和慶生蛋糕從這裡出發，送餐車在走廊上不會出聲"],
["cnkit",2,"中廚房",3,"6,4","hdwok","中廚灶台","hdsteam","蒸籠與燒臘爐",2,"stove",20000,620,"熱炒的鑊氣、燒臘的脆皮、港點的蒸籠，一進門就餓了"],
["westkit",2,"西廚房",3,"6,4","hdgrill","西廚爐台","hdcoldline","冷盤工作檯",3,"stove",20000,620,"冷盤、熱湯、排餐、醬汁。擺盤像畫，出餐要快"],
["bakeroom",2,"烘焙點心房",3,"5,4","hdbake","烘焙工作台","hdoven","層爐烤箱",2,"oven",16000,500,"麵包天亮前出爐，喜餅和生日蛋糕的訂單排到下個月"],
["banqkit",2,"宴會廚房",3,"6,4","hdbanqk","宴會出菜台","hdheat","保溫出菜櫃",2,"tray",22000,680,"婚宴一桌一桌出菜，試菜的時候新人最認真"],
["empcant",2,"員工餐廳",2,"6,4","hdempc","員工餐打菜台","hdempc2","員工餐桌椅",3,"table",11000,360,"員工三餐和夜班宵夜。吃得好，大家才留得住"],
["butchroom",2,"屠宰前置室",4,"5,4","hdbutch","分切工作台","hdcold","熟成冷藏櫃",2,"cold",24000,720,"肉品分切、熟成、海鮮前置。冷鏈品管一刻不能斷"],
["jpkit",2,"鐵板燒廚房",4,"6,4","hdteppan","鐵板燒檯","hdknif","刀具與炭烤台",2,"stove",30000,900,"鐵板滋滋作響，師傅的刀在手上轉，客人看得忘了吃"],
["stewroom",2,"餐飲後勤洗滌間",2,"6,3","hdstew","餐具洗滌台","hddish","消毒櫃與銀器架",3,"dish",8000,260,"餐具清洗消毒、銀器瓷器盤點。破損率低，成本就低"],
["salesoff",3,"業務辦公室",2,"6,3","hdsales","業務座位","hdchart","簽約戶牆",3,"chart",8000,260,"企業簽約戶、旅行社、婚宴會議的名單貼滿牆，電話打不停"],
["yieldroom",3,"收益管理室",3,"6,3","hdrev","收益分析座位","hdrevwall","OCC 與 ADR 監控牆",3,"chart",14000,440,"動態房價、入住率與平均房價預測。螢幕上的曲線就是錢"],
["mktroom",3,"行銷公關室",2,"6,3","hdpr","行銷座位","hdprwall","社群與品牌牆",3,"chart",9000,300,"社群、KOL、節慶專案。危機來的時候，這裡先冷靜"],
["poolroom",4,"健身房與泳池",3,"7,5","hdlife","救生員座椅","hdpool","室內泳池",4,"pool",42000,1250,"健身房、泳池、三溫暖。救生員的哨子一響，大家都乖"],
["sparoom",4,"芳療 Spa 室",3,"6,4","hdspa","芳療床","hdoil","精油與香氛櫃",2,"spabed",26000,780,"精油按摩、臉部護理。門一關，外面的世界先等一下"],
["kidsroom",4,"親子娛樂室",2,"6,4","hdkids","活動帶領台","hdplay","遊戲墊與桌遊櫃",3,"kids",13000,400,"兒童遊戲、電玩桌遊、DIY 手作，晚上還有駐唱表演"],
["weakroom",5,"弱電機房",3,"5,3","hdweak","弱電工作台","hdrack","網路與監視機櫃",2,"server",15000,480,"Wi-Fi、門禁感應鎖、監視器、消防警報的線都在這裡"],
["carproom",5,"木工泥作工坊",2,"5,4","hdcarp","木工工作台","hdpaint","油漆與地毯架",3,"machine",10000,330,"家具修繕、補漆、地毯、防水。房間舊了先找這裡"],
["energyroom",5,"機電與節能控制室",3,"5,4","hdenergy","能源監控座位","hdboiler","鍋爐與冰水主機",3,"machine",22000,700,"電梯、泳池、鍋爐檢修和能源監控，電表跑慢一點就是賺"],
["finoff",6,"財務會計室",2,"5,3","hdfin","會計座位","hdsafe","金庫與憑證櫃",2,"safe",9000,300,"應收月結、應付供應商、總帳稅務。數字對不起來睡不著"],
["auditroom",6,"夜間稽核室",3,"6,3","hdaudit","夜間稽核座位","hdledger","日結報表牆",3,"chart",11000,360,"半夜結算整天的營收，房帳餐飲一筆一筆核對"],
["purchroom",6,"採購辦公室",2,"6,3","hdpurch","採購座位","hdsample","樣品與報價牆",3,"shelf",8000,270,"食材、備品、工程發包。議價的時候笑容和數字一樣重要"],
["whroom",6,"收貨倉庫與冷凍庫",2,"6,4","hdwh","驗收工作台","hdfreeze","冷凍庫與乾貨架",3,"cold",14000,460,"驗收、乾貨冷凍庫存、領料。先進先出，寫在牆上"],
["hroff",7,"人力資源室",2,"6,3","hdhr","人資座位","hdtrain","訓練與排班牆",3,"chart",9000,300,"招募、排班考勤、教育訓練、員工福利。面試在這裡進行"],
["secroom",7,"安全衛生室",2,"6,3","hdsec","安管座位","hdcctv","監視畫面牆",3,"cctv",11000,370,"巡邏、門禁、消防演習、急救與疏散。半夜這裡的燈不熄"],
["itroom",7,"資訊室",3,"5,3","hdit","資訊座位","hdpms","PMS 與 POS 主機櫃",2,"server",16000,520,"訂房系統、POS、門卡、官網資安。系統穩，櫃檯就不慌"]
];
var IDP_ROOM={},IDP_ROOM_KEYS=[];
IDP_ROOM_RAW.forEach(function(a){
  IDP_ROOM[a[0]]={id:a[0],sys:a[1],name:a[2],lv:a[3],dim:a[4].split(",").map(Number),
    station:a[5],stationName:a[6],feature:a[7],featureName:a[8],featureW:a[9],kind:a[10],
    cost:a[11],up:a[12],desc:a[13]};
  IDP_ROOM_KEYS.push(a[0]);
});
/* 部門家具：工作台（有座位）＋招牌家具，另加既有空間的部門家具 */
var IDP_FURN={},IDP_FURN_RAW=[];
IDP_ROOM_RAW.forEach(function(a){
  var r=IDP_ROOM[a[0]];
  IDP_FURN_RAW.push([r.station,r.stationName,950,2,2,1,r.kind]);
  IDP_FURN_RAW.push([r.feature,r.featureName,r.featureW>=4?5200:r.featureW===3?2600:1800,r.featureW,r.dim[0]*r.dim[1]>=24?2:1,0,r.kind]);
});
[["hdfx","外幣牌價與結帳台",1600,2,1,0,"chart"],["hdlinen","備品與開床用品櫃",1500,2,1,0,"shelf"],
 ["hdiron","燙衣機與修補台",2400,2,2,1,"machine"],["hdbuffet","百匯餐台",3200,3,2,0,"table"],
 ["hdwedding","婚宴拱門與主桌",3600,3,2,0,"flower"],["hdgallery","藝廊畫牆與租車櫃檯",2400,3,1,0,"shelf"],
 ["hdsauna","三溫暖與蒸氣室",4200,3,2,0,"pool"],["hdmech","配電盤與發電機",3400,3,2,0,"machine"]
].forEach(function(a){IDP_FURN_RAW.push(a);});
IDP_FURN_RAW.forEach(function(a){
  IDP_FURN[a[0]]={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4],seat:a[5]||0,kind:a[6]};
});
/* 部門訂單對應部門（sys-inn-dept 用來擋未試營運部門的訂單、結案歸戶） */
var IDP_TPL_DEPT={idp_wed:"banquet",idp_corp:"sales",idp_tour:"sales",idp_fest:"mktpr",
  idp_kol:"mktpr",idp_exec:"exec",idp_spa:"spatherapy",idp_kids:"kids",idp_dine:"cnrest",
  idp_cake:"bakery",idp_mice:"sales",idp_onsen:"fitness",idp_vip:"concierge",idp_long:"revenue"};
var IDP_TPL_OLD={in2_tour:"sales",in2_guide:"concierge",in2_crew:"front",in2_long:"resvctr",
  in2_corp:"sales",in2_wed:"banquet",in2_conf:"banquet",in2_vip:"exec",in2_fest:"mktpr",in2_game:"sales"};

/* ---------- 併進 CFG.inn（cfg-ind.js 之後會裝進遊戲表） ---------- */
(function(){
  var C=CFG.inn;
  /* 部門主力職位：產出對齊既有機制（rec 接待／hkp 房務／rsv 訂房／bfc 餐飲／fixr 維修），
     部門還沒到等級或空間沒蓋好就招不到，招募頁會寫明條件。制服沿用既有 wear 類型。 */
  function role(id,dept,name,short,color,out,outName,ic,wear,hue,pay,w,skills,desc,desk){
    var d=IDP_DEPT[dept],roomName=IDP_ROOM[d.room]?IDP_ROOM[d.room].name:
      {ihall:"接待大廳",linen:"布草清潔間",laundry:"洗衣房",bfroom:"早餐餐廳",banq:"宴會廳",gift:"伴手禮區",fixroom:"維修間"}[d.room]||"部門空間";
    var x={id:id,layer:"support",w:w,pay:pay,wear:wear,hue:hue,skills:skills,
      name:name,short:short,color:color,out:out,outName:outName,ic:ic,desc:desc,
      when:"事業 "+d.lv+" 級、蓋好"+roomName,
      when2:(function(dd){return function(){
        return typeof idpRoleOpen==="function"&&idpRoleOpen(dd);};})(dept)};
    if(desk)x.desk=1;
    C.roles.push(x);
  }
  role("concierge","concierge","禮賓員","禮賓","#c9a24a","rec","接待","key","vest","gold",1.05,.8,
    {lug:"行李",book:"代訂",tour:"旅遊諮詢",greet:"迎賓"},"行李、接駁、代訂餐廳票券都找他。客人還沒開口，他已經準備好了");
  role("butler","exec","VIP 管家","管家","#8a6ab8","rec","接待","star","vest","purple",1.35,.45,
    {vip:"貴賓接待",tea:"專屬餐飲",memo:"喜好紀錄",calm:"應變"},"記得貴賓喝什麼茶、枕頭要多高。行政樓層的靈魂");
  role("operator","operator","話務員","話務","#6f9fd0","rec","接待","bell","headset","blue",.85,.8,
    {call:"轉接",wake:"晨喚",dispatch:"派單",calm:"應變"},"轉接、晨喚、客服派單。聲音永遠溫柔，半夜也一樣",1);
  role("paclean","pa","PA 清潔員","PA","#7cc0a2","hkp","房務","bed","maid","green",.72,1,
    {floor:"地板保養",hall:"公共區域",fast:"速度",eye:"細心"},"大廳、走廊、電梯、公廁都歸他。地板亮，客人就覺得乾淨");
  role("washop","laundry","洗衣員","洗衣","#5fb8c9","hkp","房務","drop","apron","blue",.78,.9,
    {wash:"洗燙",mend:"修補",uniform:"制服管理",fast:"速度"},"床單毛巾洗燙修補、制服管理，房客的襯衫也燙得筆挺");
  role("hkstore","lost","庫房管理員","庫房","#a8a29a","hkp","房務","search","clip","grey",.8,.7,
    {lost:"失物登記",stock:"盤點",eye:"細心",memo:"紀錄"},"失物登記保管、備品盤點。客人忘記的東西，他都找得到");
  role("florist","floral","花藝師","花藝","#df6a93","rec","接待","star","apron","pink",.95,.5,
    {flower:"插花",plant:"植栽",garden:"庭園",wed:"婚宴花藝"},"大廳的花每天換，婚宴的花最用心。拍照的人都會停下來");
  role("fnbsvc","cnrest","餐飲服務員","餐服","#e9964c","bfc","餐飲","dish","vest","orange",.82,1.1,
    {serve:"桌邊服務",menu:"菜單",wine:"酒水",calm:"應變"},"中西日餐廳的桌邊服務。記得常客不吃香菜");
  role("bartender","bar","調酒師","調酒","#9a5aa8","bfc","餐飲","coffee","vest","purple",1.05,.6,
    {mix:"調酒",wine:"威士忌",show:"花式調酒",talk:"聊天"},"吧檯後面的表演者。客人點的不只是酒，是一整晚的心情");
  role("barista","cafe","咖啡師","咖啡","#a9744f","bfc","餐飲","coffee","apron","orange",.85,.8,
    {coffee:"手沖",latte:"拉花",tea:"下午茶",bake:"輕食"},"手沖、拉花、下午茶。大廳的香氣有一半是他的");
  role("rmsvc","rmsvc","客房餐飲員","送餐","#e6c15a","bfc","餐飲","dish","vest","gold",.85,.8,
    {tray:"送餐",night:"宵夜",cake:"慶生蛋糕",fast:"速度"},"半夜送宵夜、慶生送蛋糕，推車在走廊上不會出聲");
  role("banqsvc","banquet","宴會服務員","宴會","#c9584e","rec","接待","star","vest","red",.9,.9,
    {wed:"婚宴",meet:"會議茶歇",out:"外燴",calm:"應變"},"婚宴、尾牙、會議茶歇。一桌一桌顧好，新人只管笑");
  role("cnchef","cnkit","中廚主廚","中廚","#d94f45","bfc","餐飲","dish","chef","red",1.3,.5,
    {wok:"熱炒",bbq:"燒臘",dim:"港點",soup:"湯品"},"鑊氣、燒臘、港點。年菜訂單一來，整個廚房都醒了");
  role("westchef","westkit","西廚主廚","西廚","#5a7ab0","bfc","餐飲","dish","chef","blue",1.3,.5,
    {cold:"冷盤",steak:"排餐",sauce:"醬汁",soup:"熱湯"},"冷盤、熱湯、排餐。擺盤像畫，出餐要快");
  role("baker","bakery","烘焙師","烘焙","#e0a458","bfc","餐飲","dish","chef","gold",1.05,.6,
    {bread:"麵包",cake:"蛋糕",cookie:"喜餅",dessert:"甜點"},"天亮前麵包出爐，喜餅和生日蛋糕排到下個月");
  role("banqchef","banqkit","宴會主廚","宴廚","#b0524a","bfc","餐飲","dish","chef","red",1.25,.5,
    {banq:"宴席大菜",taste:"試菜",out:"外燴",fast:"出菜速度"},"婚宴出菜的指揮。試菜那天，新人比他還緊張");
  role("empcook","empcant","員工餐廚師","員餐","#7fae4e","bfc","餐飲","dish","chef","green",.85,.7,
    {meal:"員工餐",night:"夜班宵夜",cost:"成本",fresh:"食材"},"員工三餐和夜班宵夜。大家吃得好，才留得住");
  role("butcher","butcher","肉品分切師","分切","#a03a4a","bfc","餐飲","dish","apron","red",1.1,.45,
    {cut:"分切",age:"熟成",sea:"海鮮前置",cold:"冷鏈品管"},"分切、熟成、海鮮前置。刀工和品管一樣重要");
  role("jpchef","jpkit","日料主廚","日料","#4a8a7a","bfc","餐飲","dish","chef","green",1.45,.4,
    {teppan:"鐵板燒",sushi:"壽司",sashimi:"生魚片",grill:"炭烤"},"鐵板燒和板前壽司。刀在手上轉，客人看得忘了吃");
  role("steward","stew","餐飲後勤員","後勤","#8a9a5a","hkp","房務","drop","apron","leaf",.75,.8,
    {dish:"餐具消毒",silver:"銀器盤點",clean:"廚房清潔",stock:"損耗管理"},"餐具清洗消毒、銀器瓷器盤點。破損少，餐廳就賺得多");
  role("insales","sales","業務專員","業務","#d9a840","rsv","訂房","calendar","suit","gold",1.1,.8,
    {corp:"企業簽約",group:"旅行社團體",mice:"婚宴會議",talk:"談判"},"企業簽約戶、旅行社團體、婚宴會議都靠他跑出來",1);
  role("revmgr","revenue","收益經理","收益","#5a9a4a","rsv","訂房","calendar","suit","leaf",1.4,.45,
    {price:"動態定價",occ:"入住率預測",adr:"平均房價",promo:"促銷分析"},"盯著 OCC 和 ADR 調房價。賣太便宜和賣不掉一樣可惜",1);
  role("prspec","mktpr","行銷公關專員","公關","#df6a93","rsv","訂房","mega","suit","pink",1.1,.6,
    {brand:"品牌",social:"社群",kol:"KOL 合作",crisis:"危機處理"},"社群、KOL、節慶專案。危機來的時候，他先冷靜",1);
  role("lifeguard","fitness","救生員","救生","#4fb2c9","rec","接待","drop","cap","blue",.9,.6,
    {rescue:"救生",water:"水質檢測",gym:"健身指導",safe:"安全"},"泳池和健身房的安全守門員，水質每天測");
  role("therapist","spatherapy","芳療師","芳療","#b48ad9","rec","接待","star","apron","purple",1.05,.55,
    {oil:"精油按摩",face:"臉部護理",body:"身體療程",calm:"放鬆"},"精油按摩、臉部護理。客人睡著，就是最好的評價");
  role("kidsanim","kids","親子活動員","親子","#f2b84b","rec","接待","star","cap","gold",.85,.7,
    {play:"兒童遊戲",diy:"手作",show:"表演駐唱",safe:"安全"},"帶小孩玩、做手作、晚上駐唱。爸媽終於可以好好吃飯");
  role("shopclerk","shops","商店街店員","商店","#c98a4a","rec","接待","gift","vest","orange",.8,.8,
    {gift:"伴手禮",rent:"櫃位管理",art:"藝廊",car:"租車服務"},"伴手禮、藝廊、租車櫃檯。客人退房前最後一站");
  role("weaktech","weak","弱電技師","弱電","#5a7ab0","fixr","維修","tool","cap","blue",1.1,.6,
    {wifi:"Wi-Fi",lock:"門禁感應鎖",cctv:"監視器",fire:"消防警報"},"Wi-Fi、門鎖、監視器、消防警報。線路圖都在他腦子裡");
  role("ihcarp","carp","木工泥作技師","木工","#a9744f","fixr","維修","tool","cap","orange",1,.7,
    {wood:"家具修繕",paint:"補漆",carpet:"地毯",water:"防水"},"家具修繕、補漆、地毯、防水。房間舊了先找他");
  role("energytech","energy","設施節能技師","節能","#4a9a6a","fixr","維修","tool","cap","green",1.15,.55,
    {lift:"電梯保養",boiler:"鍋爐",pool:"泳池設備",energy:"能源監控"},"電梯、鍋爐、泳池設備和能源監控，電表跑慢一點就是賺");
  role("ihacct","finance","會計","會計","#6a7a8a","rsv","訂房","scroll","clip","grey",1.05,.7,
    {ar:"應收月結",ap:"應付供應商",tax:"總帳稅務",cost:"成本控制"},"月結、稅務、成本控制。數字對不起來，他睡不著",1);
  role("auditor","nightaudit","夜間稽核員","夜稽","#5f6fa8","ngt","夜班","moon","vest","purple",1.05,.5,
    {audit:"營收結算",ledger:"帳務核對",report:"日結報表",calm:"應變"},"半夜把整天的房帳餐飲核對完，天亮前報表放在館長桌上",1);
  role("ihbuyer","purch","採購專員","採購","#c07a3a","rsv","訂房","cart","clip","orange",1,.65,
    {food:"食材採購",stock:"備品採購",bid:"工程發包",nego:"議價"},"食材、備品、工程發包。議價的時候笑容和數字一樣重要",1);
  role("whkeep","warehouse","倉管員","倉管","#8a7a5a","hkp","房務","cart","cap","gold",.8,.8,
    {check:"驗收",cold:"冷凍庫存",issue:"領料",stock:"盤點"},"驗收、冷凍庫存、領料。先進先出，寫在牆上也記在心裡");
  role("ihhr","hr","人資專員","人資","#7a9ab8","rec","接待","people","suit","blue",1,.6,
    {hire:"招募",shift:"排班考勤",train:"教育訓練",care:"員工福利"},"招募、排班、訓練、福利。大家的心事也先找他",1);
  role("ihguard","security","安管員","安管","#4a5a6a","ngt","夜班","shield","cap","grey",.9,.8,
    {patrol:"巡邏",door:"門禁",fire:"消防演習",aid:"急救疏散"},"巡邏、門禁、消防演習、急救。半夜的大廳靠他安心");
  role("ittech","it","資訊專員","資訊","#4a8ab8","rsv","訂房","server","headset","blue",1.2,.5,
    {pms:"訂房系統",pos:"POS",card:"門卡系統",sec:"官網資安"},"訂房系統、POS、門卡、官網資安。系統穩，櫃檯就不慌",1);
  /* 部門空間：roles 補部門主力＋相關職位，每種職位都有地方坐 */
  var EXTRA={concroom:["concierge","recep"],execlounge:["butler","concierge","recep"],
    telroom:["operator","recep","nite"],paroom:["paclean","maid"],lostroom:["hkstore","maid"],
    floroom:["florist","paclean"],cnrest:["fnbsvc","cnchef"],westrest:["fnbsvc","westchef"],
    jprest:["fnbsvc","jpchef"],barroom:["bartender","fnbsvc"],caferoom:["barista","baker"],
    rmsroom:["rmsvc","fnbsvc"],cnkit:["cnchef","steward"],westkit:["westchef","steward"],
    bakeroom:["baker","barista"],banqkit:["banqchef","banqsvc"],empcant:["empcook","ihhr"],
    butchroom:["butcher","cnchef","westchef"],jpkit:["jpchef","fnbsvc"],stewroom:["steward","paclean"],
    salesoff:["insales","resv","innbr"],yieldroom:["revmgr","resv"],mktroom:["prspec","innbr"],
    poolroom:["lifeguard","therapist"],sparoom:["therapist","lifeguard"],kidsroom:["kidsanim","concierge"],
    weakroom:["weaktech","fixer","ittech"],carproom:["ihcarp","fixer"],energyroom:["energytech","fixer","weaktech"],
    finoff:["ihacct","auditor","fin"],auditroom:["auditor","ihacct","nite"],
    purchroom:["ihbuyer","whkeep"],whroom:["whkeep","ihbuyer","hkstore"],
    hroff:["ihhr","innmgr","hrs"],secroom:["ihguard","nite","weaktech"],itroom:["ittech","weaktech","resv"]};
  IDP_ROOM_KEYS.forEach(function(id){
    var r=IDP_ROOM[id];
    C.rooms.push({id:id,layer:"support",size:[r.dim[0]*r.dim[1],Math.min(r.dim[0],r.dim[1]),Math.max(r.dim[0],r.dim[1])],
      good:r.dim[0]*r.dim[1]+8,need:r.station+":2 "+r.feature,plus:r.station+"*4 "+r.feature+"*2 sofa*1 d_plant",
      dim:r.dim,name:r.name,office:true,roles:EXTRA[id]||[],bonus:.15,cost:r.cost,up:r.up,
      stage:r.lv<=2?0:r.lv===3?1:2,
      tone:["#d5e4f5","#d8f1df","#fce0c0","#f8da8a","#cfe6ee","#f6dcb8","#e6dcf0","#d8e2f0"][r.sys],
      ic:["bell","bed","dish","calendar","drop","tool","scroll","shield"][r.sys],desc:r.desc});
  });
  /* 既有空間補上部門職位座位與部門家具 */
  var SEAT={ihall:["concierge","butler","insales","operator"],linen:["paclean","hkstore"],
    laundry:["washop"],bfroom:["fnbsvc","steward","barista"],banq:["banqsvc","banqchef","florist"],
    gift:["shopclerk"],spa:["lifeguard","therapist"],fixroom:["weaktech","ihcarp","energytech"],
    staffrm:["ihhr","empcook"]};
  var PLUS={ihall:" hdfx*1",linen:" hdlinen*1",laundry:" hdiron*2",bfroom:" hdbuffet*2",
    banq:" hdwedding*1",gift:" hdgallery*2",spa:" hdsauna*1",fixroom:" hdmech*1"};
  C.rooms.forEach(function(x){
    if(x.name&&SEAT[x.id])SEAT[x.id].forEach(function(r){
      if(x.roles&&x.roles.indexOf(r)<0)x.roles.push(r);});
    if(x.name&&PLUS[x.id]&&x.plus.indexOf(PLUS[x.id].trim().split("*")[0])<0)x.plus+=PLUS[x.id];
  });
  /* 部門家具 */
  IDP_FURN_RAW.forEach(function(a){
    var f={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4]};
    if(a[5]){f.seat=[a[3]/2,a[4]-.8];f.face=0;f.wall=1;f.solid=[[0,0,a[3],a[4]-1]];if(/^hd(wok|teppan|spa|iron|life)$/.test(a[0]))f.stand=1;}
    else if(a[3]>=2){f.pt=.7;f.wall=1;}
    C.furniture.push(f);
  });
  /* 部門訂單：部門試營運／開設後才會出現（sys-inn-dept 擋），結案歸戶部門案量與收入。
     訂單的住宿型態（幾晚、幾間、價錢倍數）在 sys-inn-dept 補進 IHORD。 */
  [["idp_wed","婚宴包場",{rec:.5,bfc:.5},[1,2],3,{rec:"calm",bfc:"egg"},1.25],
   ["idp_corp","企業簽約訂房",{rsv:.6,rec:.4},[1,2],2,{rsv:"talk",rec:"desk"},1.1],
   ["idp_tour","旅行社團體訂房",{rsv:.6,hkp:.4},[0,1,2],2,{rsv:"talk",hkp:"fast"},1.05],
   ["idp_fest","節慶專案住宿",{rsv:.5,rec:.5},[1,2],2,{rsv:"web",rec:"sell"},1.15],
   ["idp_kol","KOL 入住拍攝",{rec:.6,rsv:.4},[0,1],2,{rec:"lang",rsv:"web"},1.2],
   ["idp_exec","行政樓層貴賓團",{rec:.7,hkp:.3},[2,3],3,{rec:"lang",hkp:"eye"},1.35],
   ["idp_spa","Spa 療癒假期團",{rec:.5,hkp:.5},[1,2],3,{rec:"calm",hkp:"eye"},1.2],
   ["idp_kids","親子夏令營住宿",{rec:.5,hkp:.5},[1,2],2,{rec:"sell",hkp:"fast"},1.1],
   ["idp_dine","餐廳包場加住宿",{bfc:.5,rec:.5},[1,2],3,{bfc:"egg",rec:"desk"},1.2],
   ["idp_cake","喜餅試吃加住宿",{bfc:.5,rsv:.5},[0,1],3,{bfc:"bread",rsv:"talk"},1.1],
   ["idp_mice","會議茶歇住宿",{rsv:.5,rec:.5},[2,3],3,{rsv:"data",rec:"desk"},1.2],
   ["idp_onsen","溫泉養生團",{hkp:.5,rec:.5},[1,2],3,{hkp:"bath",rec:"calm"},1.15],
   ["idp_vip","國際貴賓接待",{rec:.7,rsv:.3},[2,3],3,{rec:"lang",rsv:"talk"},1.3],
   ["idp_long","企業派駐長住",{rsv:.5,hkp:.5},[1,2],3,{rsv:"data",hkp:"eye"},1.1]
  ].forEach(function(a){
    C.contracts.push({id:a[0],name:a[1],need:a[2],sizes:a[3],lv:a[4],want:a[5],rate:a[6]});
  });
  /* 部門指標 */
  C.kpis.push(
    {id:"dept",name:"已開設部門",f:" 個",tip:"正式開設的部門數（八大系共 44 個）。試營運收入半額，開設後全額＋整合加成。",
      get:function(){return typeof idpKpi==="function"?idpKpi("dept"):null;}},
    {id:"deptrev",name:"部門月收入",f:"money",tip:"上個月各部門帶進來的收入（餐飲、宴會、Spa、商店租金、洗衣等部門服務＋部門訂單）。",
      get:function(){return typeof idpKpi==="function"?idpKpi("rev"):null;}});
  /* 玩法說明補一列部門 */
  C.tutorial.guide.l.push(["部門樹","八大系 44 個部門分事業等級解鎖：小旅宿先有前廳櫃檯、客房清潔、訂房中心；成長加禮賓、總機、PA、洗衣、百匯、業務、行銷公關、工程、財務採購、人資安管；後期行政樓層、各國餐廳與廚房、宴會婚宴、收益管理、泳池溫泉、Spa、夜間稽核；旗艦加日式餐廳與鐵板燒。蓋好部門空間、招到主力職位先試營運（收入半額），付開設成本後收入全額，加成也才生效（收益管理拉平均房價、訂房中心降 OTA 佣金、房務品質影響評價與打掃、工程節能降維護費、夜間稽核追回帳務差異）。到「服務創新 → 部門總覽」看條件。",1]);
})();
