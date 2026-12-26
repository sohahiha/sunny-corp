"use strict";
/* ================= 八種做過別行的創辦人、七個新劇本、四個新結局、會讓某些事業變冷的時代 ================= */
/* 加成的名稱（用 sty 讀取，規則在 sys-scen8.js）：safe 工地安全、wxn 多看幾天天氣、tech 技術案的報酬、fans 第一位藝人的粉絲、gpu 開 AI 線送的機櫃、
   res 研究點數、trust 客戶信任成長、shop2 第二家店的價錢、cls 第一個班多幾人、grow 新人成長、y1 第一年的收入、film 影片品質、bizc 事業支出、
   form 選手狀態、rest 恢復疲勞、war 商戰、room 多幾間房、peek 看得到之後幾個月的旅遊人潮、lead 找案子要花的力氣、biz 最適合哪一行 */
Object.assign(START_STYLES,{
  foreman:{name:"工地主任",ic:"hammer",team:["eng","des"],skill:[46,45],first:"site",tag:"工地安全、看得到五天天氣",d:"在工地帶過二十幾個人，最知道下雨天會少賺多少。",
    pro:"建造工程的安全從 75 開始、天氣預報多看 2 天",con:"技術類的案子報酬 −10%",fx:{safe:75,wxn:2,tech:.9,biz:"build"}},
  manager:{name:"藝人經紀人",ic:"star",team:["mkt","des"],skill:[46,44],first:"campaign",tag:"第一位藝人就有 8,000 粉",d:"帶過兩位歌手和一隻會跳舞的狗，三個都還會寄卡片給你。",
    pro:"開網紅經紀時，第一位藝人就有 8,000 位粉絲，信任 +15",con:"每位主管少帶 1 個人；開發新產品的工作量 +5%",fx:{fans:8000,span:-1,dev:1.05,biz:"talent"}},
  scholar:{name:"AI 研究員",ic:"chip",team:["eng","eng","des"],skill:[48,42,36],first:"site",tag:"送 2 櫃機器、研究 +15%",d:"論文寫了六篇，其中一篇有人看完。",
    pro:"開 AI 公司時送 2 個機櫃；研究點數 +15%",con:"不太會跟人聊天，客戶的信任成長 −20%",fx:{gpu:2,res:1.15,trust:.8,biz:"aico"}},
  cart:{name:"餐車老闆",ic:"food",team:["des","sup"],skill:[44,46],first:"cs",tag:"第二家店 −30%、士氣 +4",d:"一台餐車開了六年，記得每一位熟客不吃什麼。",
    pro:"餐飲的第二家店便宜 30%；大家的士氣 +4",con:"名聲只有 4，沒有人知道你想開公司",rep:4,fx:{shop2:.7,mor:4,biz:"food"}},
  tutor:{name:"補習班老師",ic:"book",team:["sup","eng"],skill:[47,44],first:"cs",tag:"新人學得快",d:"站在講台上十年，看一眼就知道誰還沒有聽懂。",
    pro:"教育線的第一個班多 5 位學生；進公司一年內的新人，成長 +25%",con:"第一年的收入 −10%",fx:{cls:5,grow:1.25,y1:.9,biz:"edu"}},
  director:{name:"導演",ic:"camera",team:["des","mkt"],skill:[48,43],first:"campaign",tag:"影片品質 +6",d:"拍過一部片，三百個人看過，其中兩百位是親戚。",
    pro:"影視作品的品質 +6；品牌 +4",con:"什麼都要最好的，事業的支出 +5%",brand:7,fx:{film:6,bizc:1.05,biz:"film"}},
  athlete:{name:"退役選手",ic:"trophy",team:["mkt","sup"],skill:[45,45],first:"cs",tag:"恢復快、會打商戰",d:"打了八年比賽，最會的事情是輸了以後怎麼站起來。",
    pro:"戰隊選手的狀態起伏比較小；大家恢復疲勞快 20%；商戰的戰力 +3",con:"研究點數 −15%",fx:{form:1,rest:12,war:3,res:.85,biz:"esport"}},
  innkeep:{name:"民宿主人",ic:"home",team:["sup","des"],skill:[47,44],first:"cs",tag:"多一間房、先看得到旺季",d:"把老家整理成民宿，早餐是自己煎的蛋。",
    pro:"開旅宿時多 1 間房；看得到之後 3 個月的旅遊人潮；品牌好感 +5",con:"比較慢熟，找案子要多花 15% 的力氣",fx:{room:1,peek:1,lead:1.15,biz:"inn"}}
});
/* 時代往前走，有些事業會變冷：收入 −7% */
var ERA_COLD={aiage:["consult"],device:["film"],robo:["food"],greenage:["shop"]};
SCENARIOS.push(
  {id:"hands",name:"一雙手起家",d:"只有 $30,000 和三位工地的老朋友。先從小工程做起。",goal:"第 4 年結束前，把自己蓋的房子全部賣完一次",set:{money:30000},line:"build",test:function(){return !!G.stats.devDone;},limit:4},
  {id:"faded",name:"過氣天團",d:"五個人以前站在最大的舞台上，現在很累，也很久沒有說話了。",goal:"第 3 年結束前，讓其中三位回到 10 萬粉絲",set:{money:150000,rep:20,brand:18},line:"talent",test:function(){var L=bizL("talent");return !!L&&L.art.filter(function(a){return a.fans>=1e5;}).length>=3;},limit:3},
  {id:"gpucold",name:"算力寒冬",d:"全世界都在搶機器，一個機櫃的價錢變成三倍。",goal:"第 4 年結束前，同時有 250 位上線客戶",set:{money:120000},line:"aico",test:function(){var L=bizL("aico");return !!L&&L.live.length>=250;},limit:4},
  {id:"summer",name:"最後一個夏天",d:"海邊的小旅館，房東說秋天就要收回去了。",goal:"第 1 年 8 月結束前，累計賺到 $60,000",set:{money:90000,rep:14},line:"inn",test:function(){return (G.stats.profit||0)>=60000;},limit:1,until:8},
  {id:"allsorts",name:"什麼都做一點",d:"可以同時做 8 種事業，但是每一種最高只能到 3 級。",goal:"第 5 年結束前，完成 5 件整包案",set:{stage:2,money:420000,rep:36,staff:12,res:["agile","design"]},lines:["build","food","film"],test:function(){return (G.stats.pack||0)>=5;},limit:5},
  {id:"onething",name:"只做一件事",d:"一輩子只選一種事業，做到最好。軟體案子還是可以接，讓大家有飯吃。",goal:"第 6 年結束前，那一種事業升到 5 級，而且公司比同一行的對手都大",set:{stage:1,money:150000,rep:26,staff:6},test:function(){var k=bizKeys()[0];return !!k&&bizKeys().length===1&&bizL(k).lv>=5&&G.riv.l.every(function(r){return r.b!==k||r.val<valuation();});},limit:6},
  {id:"champ",name:"冠軍之前",d:"一支沒有人看好的戰隊，和三年的時間。",goal:"第 3 年結束前，拿下甲級聯賽以上的冠軍",set:{money:140000,rep:14},line:"esport",test:function(){return (G.stats.cups||0)>=1;},limit:3}
);
(function(){
  var i=ENDINGS.findIndex(function(e){return e.id==="world";});
  ENDINGS.splice(i<0?0:i,0,
    {id:"builder",name:"城市的作者",d:"建造做到 5 級，蓋過 30 棟。走在路上，每個轉角都是你們的作品",t:function(){var L=bizL("build");return !!L&&L.lv>=5&&L.n>=30;}},
    {id:"launch",name:"他們都從這裡出發",d:"教育或網紅做到 5 級，有 20 位以上的人從這裡成名",t:function(){return ["edu","talent"].some(function(k){var L=bizL(k);return !!L&&L.lv>=5;})&&(G.stats.famous||0)+Math.floor(((bizL("edu")||{}).grad||0)/400)>=20;}},
    {id:"kindai",name:"讓機器替人著想",d:"AI 公司做到 5 級，很少出錯，也沒有人因為它丟掉工作",t:function(){var L=bizL("aico");return !!L&&L.lv>=5&&L.live.length>=10&&sum(L.live,function(c){return c.e;})/L.live.length<.015&&!G.stats.fired;}},
    {id:"hundred",name:"百業集團",d:"八種事業，全部都做到 4 級以上",t:function(){return bizKeys().length>=8&&bizKeys().every(function(k){return bizL(k).lv>=4;});}});
})();
