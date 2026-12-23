/* 從程式碼產生 建築發展建造.md：node tools/doc-build.js　（文字寫在這裡，數字由程式碼算出來） */
var L=require("./load.js"),vm=require("vm"),fs=require("fs"),path=require("path"),c=L.load();
vm.runInContext('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:1});',c);
function v(s){return vm.runInContext(s,c);}
var o=[],K=Object.keys;function w(){for(var i=0;i<arguments.length;i++)o.push(arguments[i]);}
function n(x){return Math.round(x).toLocaleString("en-US");}function $(x){return "$"+n(x);}
function T(h,rows){w("| "+h.join(" | ")+" |","|"+h.map(function(){return "---|";}).join(""));rows.forEach(function(r){w("| "+r.map(function(x){return x===undefined||x===null||x===""?"—":String(x).replace(/\|/g,"／");}).join(" | ")+" |");});w("");}
var ST=v("STAGES"),RM=v("ROOMS"),RK=v("ROOM_KEYS"),RE=v("RESEARCH"),RO=v("ROLES"),P=v("PLOTS"),BASE=v("PLOT_BASE"),FL=v("FLOORS"),LC=v("ROOM_LV_COST"),DY=v("ROOM_DAYS"),DE=v("DECO"),TH=v("THEMES"),CI=v("CITIES"),CO=v("COUNTRIES"),SI=v("SITE_TYPES"),FA=v("FACT");
var POS={T1:"北 1",T2:"北 2",T3:"北 3",T4:"北 4",M1:"中 1",M2:"中 2",M3:"中 3",M4:"中 4",L1:"南 1",L2:"南 2",L3:"南 3",L4:"南 4"};
function big(k){return P[k].h>=8;}
function seats(k,l){return v('seatCount("'+k+'",'+l+')');}
var bigs=BASE.filter(big),smalls=BASE.filter(function(k){return !big(k);}),per=bigs.reduce(function(a,k){return a+seats(k,3);},0),nF=FL.length-1;
var types=RK.length,slots=BASE.length*nF-1;

w("# 晴光小公司：建築發展建造","","整理日期：2026-12-23。數字由 `node tools/doc-build.js` 直接從遊戲程式算出來。","",
"這份寫的是遊戲裡**已經做好**的建築、佈局、加蓋與公司園區。還沒做的放在最後一節，分開寫。","","## 一眼看完","");
T(["項目","數量"],[["可以蓋的房間",types+" 種，另外有固定的老闆辦公室和大廳"],["房間等級","最高 3 級"],["樓層",nF+" 層（一樓加上可以加租的 "+(nF-1)+" 層）"],["可以蓋房間的位置","全部 "+slots+" 個（一樓 "+(BASE.length-1)+" 個，二樓以上每層 "+BASE.length+" 個）"],["大房間全蓋成 3 級辦公區時的座位",n(per*nF)+" 個（每層 "+per+" 個）"],["隔壁搭配",v("LAYS_KEYS.length")+" 種，另有 "+v("LAY_GRP_KEYS.length")+" 種樓層特色"],["電梯","3 級，二樓以上要用"],["裝飾",K(DE).length+" 種，每個房間最多 "+v("DECO_MAX")+" 件"],["辦公室主題",K(TH).length+" 種"],["公司園區",v("LOT_KEYS.length")+" 塊地、"+(v("CB_KEYS.length")-1)+" 種大樓、"+Object.keys(v("MARKS")).length+" 選 1 的地標、"+v("CL_KEYS.length")+" 種大樓搭配"],["外地據點","最多 9 個，"+K(SI).length+" 種類型，最高 4 級"]]);

w("## 1. 總部長什麼樣子","","每一層的格局都一樣，中間是走廊。大房間什麼都能蓋；小房間只能蓋不需要大空間的種類。","","```text",
"┌────────┬─────────┬──┬────────┬────────┐",
"│ 北 1 大│ 北 2 大 │走│ 北 3 大│ 北 4 大│",
"├────────┴─────────┤  ├────────┴────────┤",
"│       走廊       │廊│       走廊      │",
"├────────┬─────────┤  ├────────┬────────┤",
"│ 中 1 大│ 中 2 大 │  │ 中 3 大│ 中 4 大│",
"├────────┴─────────┴──┴────────┴────────┤",
"│                 走廊                  │",
"├───────┬───────┬────────┬───────┬──────┤",
"│ 南 1  │ 南 2  │  大廳  │ 南 3  │ 南 4 │",
"│  小   │ 老闆  │        │  小   │  小  │",
"└───────┴───────┴────────┴───────┴──────┘","```","",
"二樓以上的「南 2」是普通小房間，大廳會變成電梯廳。","","開局時已經有「"+K(v("G.rooms")).map(function(k){return POS[k]+" "+RM[v("G.rooms")[k].type].name;}).join("」和「")+"」。","");
T(["一樓位置","大小","什麼時候能用","1 級座位","2 級座位","3 級座位"],BASE.map(function(k){return [POS[k],P[k].fixed?"固定":big(k)?"大":"小",ST[P[k].stage].name].concat(P[k].fixed?["","",""]:[1,2,3].map(function(l){return seats(k,l);}));}));
w("座位數是蓋成辦公區或部門時的數字。小房間也能蓋產品管理室這類小型辦公室。","");

w("## 2. 加蓋樓層","","加租的樓層租下後，整層的房間馬上可以蓋，不用再一間一間解鎖。每多一層，每月多付當時月租的 35%。","");
T(["樓層","需要的公司階級","一次付清","每月多付（剛達到該階級時）","增加的位置","大房間全蓋辦公區的座位"],FL.slice(1).map(function(f,i){return [(i+1)+" 樓",ST[f.stage].name,f.cost?$(f.cost):"—",i?$(ST[f.stage].rent*.35):"已含在月租",i?BASE.length+" 個":(BASE.length-1)+" 個",per];}));
w("三層全部租下一共 "+$(FL.slice(2).reduce(function(a,f){return a+f.cost;},0))+"。","");

w("## 3. 跟著公司一起長大","","每升一階會多出什麼：","");
T(["公司階級","月租","新開放的空間","新開放的房間","造價倍率"],ST.map(function(s,i){var p=BASE.filter(function(k){return P[k].stage===i&&!P[k].fixed;}).map(function(k){return "一樓"+POS[k];}),f=[];FL.forEach(function(x,j){if(x&&j>1&&x.stage===i)f.push("可以租 "+j+" 樓");});
  return [s.name,$(s.rent),p.concat(f).join("、"),RK.filter(function(k){return RM[k].stage===i;}).map(function(k){return RM[k].name+(RM[k].res?"＊":"");}).join("、"),"×"+(1+i*.08).toFixed(2)];}));
w("＊ 還要先完成對應的研究，見下一節。公司到「"+ST[2].name+"」後，房間才能升到 3 級。各階級的升級條件寫在 `已完成功能.md` 第 3 節。","");

w("## 4. 全部房間","","造價是基礎價，實際價格要再乘上一節的倍率。格式是 1 級／2 級／3 級，每次升級另外付錢。","");
function rows(ks){return ks.map(function(k){var r=RM[k];return [r.name,r.big?"大":"都可以",ST[r.stage].name+(r.res?"＋研究「"+RE[r.res].name+"」":""),[1,2,3].map(function(l){return $(Math.round(r.cost*LC[l]/100)*100);}).join("／"),[1,2,3].map(function(l){return $(r.up*(1+.7*(l-1)));}).join("／"),r.desc];});}
var H=["房間","空間","開放條件","造價","每月維護","作用"];
var G1=["open","dev","studio","sales","mkt","support","pmroom","opsroom","legal","finroom","datalab","seccenter","content","hwtest"],G2=["pantry","lounge","canteen","gym","clinic","nursery","garden","hr","classroom","library"],G3=["lab","uxlab","proto","innolab","server","datacenter","warehouse","solar"],G4=["meeting","media","livestudio","showroom","press","museum","board","gops"];
var all=G1.concat(G2,G3,G4);if(all.length!==types||RK.some(function(k){return all.indexOf(k)<0;}))throw new Error("房間分類漏了："+RK.filter(function(k){return all.indexOf(k)<0;}));
[["辦公與部門（有座位）",G1],["照顧員工",G2],["研發與設備",G3],["對外與管理",G4]].forEach(function(g){w("### "+g[0],"");T(H,rows(g[1]));});

w("### 升級後差在哪裡","");
var LR=v("LAB_RP"),SC=v("SERVER_CAP"),DC=v("DC_CAP"),CS=v("CSIZE");
T(["房間","1 級","2 級","3 級"],[
["辦公區與部門","一半座位","四分之三座位","全部座位"],
["會議室"].concat([1,2,3].map(function(l){return "能接"+CS[l].name+"案";})),
["茶水間"].concat([12,24,36].map(function(x){return "供 "+x+" 人";})),["休憩室"].concat([14,28,42].map(function(x){return "供 "+x+" 人";})),["員工餐廳"].concat([16,32,48].map(function(x){return "供 "+x+" 人";})),
["人資室"].concat([1,2,3].map(function(l){return "應徵者 +"+l*2+" 人、能力 +"+l*3;})),
["研發實驗室"].concat([1,2,3].map(function(l){return "每天基本 "+LR[l]+" 研究點數";})),
["機房"].concat([1,2,3].map(function(l){return "負載 "+n(SC[l]);})),["資料中心"].concat([1,2,3].map(function(l){return "負載 "+n(DC[l]);})),
["攝影棚"].concat([1,2,3].map(function(l){return "行銷效果 +"+(40+l*10)+"%";}))]);
w("只給一種職位坐的部門，每升一級再多 4% 產出。","");

w("## 5. 施工規則","");
T(["工程","工期","說明"],[["新蓋",DY[1]+" 天","付 1 級造價"],["升到 2 級",DY[2]+" 天","造價是 1 級的 "+LC[2]+" 倍"],["升到 3 級",DY[3]+" 天","造價是 1 級的 "+LC[3]+" 倍"],["互換位置","馬上","每月第一次免費，再搬要付 $2,000 起，隨公司階級變高。裝修中的房間和老闆辦公室不能搬"],["拆掉","馬上","退回 "+Math.round(v("REFUND")*100)+"% 裝修費，裡面的裝飾會收進倉庫。裝修中的房間不能拆"]]);
w("- **升級施工時房間不能用**，坐在裡面的人會暫時沒座位，產出只剩大約三分之一。升級前的預覽會寫出幾個人沒座位、產出大約少多少。","- 沒座位的人會窩在大廳工作。","- 太陽能設施每級讓房間維護費少 6%，最多少 36%；「"+RE.green.name+"」研究再打八折。","");

w("## 6. 佈局：房間放在哪裡","","上下左右的房間算隔壁，隔著走廊對面也算。大廳和電梯廳隔開的「南 2」和「南 3」不算。在遊戲的「辦公室 → 佈局」可以看整層的狀況。","","### 隔壁搭配","","兩種房間放在隔壁就成立。表格是兩間都 1 級的效果；兩間都 2 級是 1.25 倍，都 3 級是 1.5 倍。產出只加給坐在那兩間裡的人，單一房間最多 +15%。","");
var LY=v("LAYS"),LO=v("LAY_OFFICE");function rn(l){return l.join()===LO.join()?"任何辦公部門":l.map(function(t){return RM[t].name;}).join("、");}
T(["搭配","房間","隔壁","效果"],v("LAYS_KEYS").map(function(k){return [LY[k].name,rn(LY[k].a),rn(LY[k].b),v('layFx(LAYS["'+k+'"],1)')];}));
w("第一次完成新的搭配會得到研究點數，並記進圖鑑。","","### 安靜與吵鬧","","- **比較吵**："+rn(v("LAY_LOUD"))+"。","- **需要安靜**："+rn(v("LAY_QUIET"))+"。","- 吵的放在需要安靜的旁邊：部門產出 −5%，研發實驗室的研究點數 −4%，其他房間士氣 −0.6。","","### 樓層特色","","同一層有 "+v("LAY_NEED[0]")+" 間同類房間就成立，"+v("LAY_NEED[1]")+" 間效果加倍。每層只算最多的那一類。","");
T(["特色","效果","算哪些房間"],v("LAY_GRP_KEYS").map(function(g){return [v("LAY_GRP")[g].name,v('(function(q){return layFx({rp:q.rp,mor:q.mor,bid:q.bid,brand:q.brand},1);})(LAY_GRP["'+g+'"])'),rn(v("LAY_GRP")[g].rooms)];}));
w("### 員工心願","","員工有時會希望某兩種房間當鄰居。70 天內做到，全公司士氣 +5，還有一筆獎金；沒做到不會扣分。","","### 電梯","","二樓以上才需要。樓上的人比載客量多就要排隊，樓上的人產出最多 −5%；故障時 −6%。","");
T(["等級","可以載","升級費","故障"],[1,2,3].map(function(l){return [l+" 級",v("LIFT_CAP["+l+"]")+" 人",l>1?$(v("LIFT_COST["+l+"]")):"—",l<3?"會":"不會"];}));
w("### 開幕與建築事件","","新樓層和"+rn(v("OPEN_BIG"))+"第一次完工時，可以選簡單剪綵、員工開放日，或邀請客戶與媒體。平常也會遇到漏水、冷氣戰爭、消防檢查、客戶參觀、房間票選，外地據點會遇到當地節慶和天災。","");
w("## 7. 裝飾、主題與辦公室分數","","辦公室分數看五項：舒適、效率、創意、品牌、永續。裝飾選好後會自動擺放。收起來會進倉庫，可以免費再擺，或用四成價錢賣掉。","");
T(["分數（每項最多 50）","換到什麼","上限"],[["舒適","每 10 分士氣 +1","+4"],["效率","每 10 分全公司產出 +0.6%","+3%"],["創意","每 10 分新人成長 +1%","+5%"],["品牌","每 10 分每月品牌知名度約 +0.17","約 +0.84"],["永續","每 10 分社會形象目標 +5","+25"]]);
w("五項加起來再除以 2.5 就是總分，總分決定辦公室評級，效果會累積：","");T(["評級","總分","效果"],v("OFF_RANK").map(function(x){return [x.n,x.s,x.d];}));
var AT={com:"舒適",eff:"效率",cre:"創意",brd:"品牌",grn:"永續"};function at(x){return K(AT).filter(function(k){return x[k];}).map(function(k){return AT[k]+" +"+x[k];}).join("、");}
T(["裝飾","價格","加分","取得條件"],K(DE).map(function(k){var d=DE[k];return [d.name,$(d.cost),at(d),d.war?"商戰："+d.how:"直接買"];}));
T(["主題","價格","效果"],K(TH).map(function(k){var t=TH[k];return [t.name,t.cost?$(t.cost):"免費",t.d];}));

w("## 8. 外地據點","","總部以外的建築。台灣的分公司要「"+ST[5].name+"」，海外據點要「"+ST[6].name+"」。每個城市一個，籌備 21 天。部分劇本會提早開放。","");
T(["據點類型","作用"],K(SI).map(function(k){return [SI[k].name,SI[k].desc];}));
function r3(x){return Math.round(x/1000)*1000;}
T(["城市","類型","造價","1 級／4 級每月費用","薪資","應徵者能力","擅長職位"],K(CI).filter(function(k){return k!=="taipei";}).map(function(k){var x=CI[k];return [x.name+"（"+CO[x.c].name+"）",x.type,$(r3(260000*x.rent)),$(18000*x.rent)+"／"+$(45000*x.rent),"×"+x.wage,(x.talent>=0?"+":"")+x.talent,x.clus.roles.map(function(r){return RO[r].name;}).join("、")];}));
w("- 造價是第一個據點的價錢。擅長的職位在當地產出 +5%。宜居的城市士氣比較高。","- 可容納人數：1 級 12 人、2 級 18 人、3 級 24 人、4 級 30 人。","- 每多一個據點，下一個貴 12%。升級費是造價的 60%，再乘上目前等級。","- 關閉據點要付兩個月費用，裡面的人會回總部。","");
w("### 工廠","","有硬體產品時使用，在「全球」的供應鏈裡設定，不佔辦公室空間。","");
T(["生產方式","一次付清","每月費用","說明"],K(FA).map(function(k){var f=FA[k];return [f.name,f.cost?$(f.cost):"—",f.mon?$(f.mon):"—",f.desc];}));

var CB=v("CB"),CK=v("CB_KEYS"),CZ=v("CZ"),CL=v("CL"),CW=v("CWAY"),MK=v("MARKS"),CGX=v("CG"),CS=v("CSTAR");function cn(l){return l.map(function(t){return t==="hq"?"總部":CB[t].name;}).join("、");}
w("## 9. 公司園區：總部旁邊的大樓","","成為「"+ST[CZ.core.stage].name+"」後，可以買下總部四周的土地，蓋自己的園區。從「辦公室 → 園區」或左上角的「園區」按鈕進去。","","### 土地","","```text",
"        A       B       C       D       E","  1   西區    西區   中庭區   東區    東區","  2   西區   中庭區   總部   中庭區   東區","  3   西區    西區   中庭區   東區    東區","══════════════ 馬路 ══════════════","```","");
T(["區域","價格","開放階級","幾塊地"],v("CZ_KEYS").map(function(z){return [CZ[z].name,$(CZ[z].cost),ST[CZ[z].stage].name,v('LOT_KEYS.filter(function(k){return LOTS[k].z==="'+z+'";}).length')+" 塊"];}));
w("要先買中庭區，才能買另外兩區。每塊地蓋一棟大樓。","","### 大樓","","表格是 1 級、沒有鄰居加成時的數字。2 級的效果是 "+v("CLV[2]")+" 倍，3 級是 "+v("CLV[3]")+" 倍。","");
T(["大樓","類別","造價","最多","作用"],CK.filter(function(t){return !CB[t].one;}).map(function(t){return [CB[t].name,CGX[CB[t].grp]?CGX[CB[t].grp].name:"—",$(CB[t].cost),CB[t].max+" 棟",v('campDesc("'+t+'",1,1)')];}));
w("- 擴建到 2 級要造價的 "+v("CLC[2]")+" 倍，3 級要 "+v("CLC[3]")+" 倍。施工 "+v("CDAY[1]")+"、"+v("CDAY[2]")+"、"+v("CDAY[3]")+" 天。**擴建時原本的樓層照常使用**。","- 每月維護費約是造價的 0.6%，等級越高越貴。","- 拆掉退三成。兩塊地可以對調，搬遷費是兩棟造價的 5%。","");
T(["施工方式","說明"],K(CW).map(function(k){return [CW[k].name,CW[k].desc];}));
w("### 大樓的鄰居","","上下左右算隔壁。每一組搭配讓**兩棟的效果各 +"+Math.round(v("CL_UP")*100)+"%**，單棟最高 148%。","");
T(["搭配","大樓","隔壁"],v("CL_KEYS").map(function(k){return [CL[k].name,cn(CL[k].a),cn(CL[k].b)];}));
w("- **比較吵**："+cn(v("CB_LOUD"))+"。","- **需要安靜**："+cn(v("CB_QUIET"))+"。放在吵的旁邊，效果 −"+Math.round(v("CL_DOWN")*100)+"%。","","### 園區特色","","同一類大樓蓋好 "+v("CG_NEED[0]")+" 棟就成立，"+v("CG_NEED[1]")+" 棟加倍。可以同時有好幾種。","");
T(["特色","效果"],v("CG_KEYS").map(function(g){return [CGX[g].name,v('campFx(CG["'+g+'"].fx,1)')];}));
w("### 進駐員工","","研發、創意、商務大樓可以派人進去上班，不佔總部座位。專長對的人在裡面產出更高。","","### 開放參觀","","蓋好訪客中心就能開放，可以只開週末或每天開。有門票收入，也會多一些粉絲。每天開放時全公司產出 −1.5%。訪客人數看吸引力、公司品牌、季節和天氣；超過接待上限的人進不來。","","### 園區星級","","每棟每級 1 分、地標 8 分、每組搭配 1 分、每種特色 3 分，太吵一處扣 2 分。獎勵會累積。","");
T(["星級","分數","獎勵"],CS.map(function(x,i){return i?["★".repeat(i),x.s,x.d]:null;}).filter(Boolean));
w("### 地標","","整個園區只能選一座，造價 "+$(CB.mark.cost)+"，施工 "+v("MARK_DAY")+" 天。要成為「"+ST[8].name+"」，而且園區有三顆星。","");
T(["地標","效果"],K(MK).map(function(k){return [MK[k].name,v('campFx(MARKS["'+k+'"].fx)')+"、"+v("campFx(CB.mark.fx)")];}));

w("## 10. 建議的建造順序","","這是依房間作用整理的建議，不是遊戲規定。","");
T(["時期","先蓋","原因"],[
[ST[0].name,"南 3 蓋會議室，中 3 蓋第二間辦公區","這時只有兩個空位。會議室才能接中型案子，辦公區才坐得下 6 個人"],
[ST[1].name,"北 2 蓋辦公區，南 1 蓋茶水間，北 3 蓋研發實驗室","下一階要 14 個人，座位先夠；研究會解鎖新產品"],
[ST[2].name,"辦公區升到 3 級，空位蓋人資室、員工餐廳、機房或攝影棚","中 2、中 3、北 2 都升到 3 級剛好 26 個座位，夠升下一階"],
[ST[3].name,"租二樓，蓋展示中心、記者會廳、太陽能設施","房間多了，維護費也會變重"],
[ST[4].name+"之後","董事會會議室、資料中心；成為"+ST[5].name+"後租三樓","照顧投資人，也撐得住大量使用者"],
[ST[6].name+"之後","全球營運中心、海外據點、中庭區的研發和創意大樓；成為"+ST[7].name+"後租四樓","海外收入會變成主力；園區大樓讓公司坐得下更多人"],
[ST[7].name+"之後","買西區和東區，把合得來的大樓放在一起，再蓋地標","三顆星才能蓋地標"]]);
w("**記得留一個大房間給公司博物館。** 升到最後一階「"+ST[9].name+"」一定要有它。","");

w("## 11. 還沒做的加蓋內容","","下面是《未來功能設計規劃》第 9、11 章提過，但目前遊戲裡**沒有**，或只做了簡單版的部分：","");
T(["內容","目前狀況"],[
["走進園區大樓看裡面","沒有。大樓只有外觀，員工名單在土地卡片上"],
["自由擺放家具","沒有。裝飾由系統自動擺"],
["走進海外據點看辦公室","簡單版。只有街景和當地日夜，不能在裡面蓋房間"],
["搬遷到新大樓","沒有。只能在同一棟加租樓層"]]);
var s=o.join("\n");if(/undefined|NaN|\[object/.test(s)){var i=s.search(/undefined|NaN|\[object/);throw new Error("文件有空值："+s.slice(i-150,i+40));}
fs.writeFileSync(path.join(__dirname,"../建築發展建造.md"),s.replace(/\n/g,"\r\n"));console.log("寫好了，共 "+o.length+" 行");
