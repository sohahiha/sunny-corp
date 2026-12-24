/* 從程式碼產生 建築發展建造.md：node tools/doc-build.js　（文字寫在這裡，數字由程式碼算出來） */
var L=require("./load.js"),vm=require("vm"),fs=require("fs"),path=require("path"),c=L.load();
vm.runInContext('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:1});',c);
function v(s){return vm.runInContext(s,c);}
var o=[],K=Object.keys;function w(){for(var i=0;i<arguments.length;i++)o.push(arguments[i]);}
function n(x){return Math.round(x).toLocaleString("en-US");}function $(x){return "$"+n(x);}
function T(h,rows){w("| "+h.join(" | ")+" |","|"+h.map(function(){return "---|";}).join(""));rows.forEach(function(r){w("| "+r.map(function(x){return x===undefined||x===null||x===""?"—":String(x).replace(/\|/g,"／");}).join(" | ")+" |");});w("");}
var ST=v("STAGES"),RM=v("ROOMS"),RK=v("ROOM_KEYS"),RE=v("RESEARCH"),RO=v("ROLES"),P=v("PLOTS"),BASE=v("PLOT_BASE"),FL=v("FLOORS"),LC=v("ROOM_LV_COST"),DY=v("ROOM_DAYS"),DE=v("DECO"),TH=v("THEMES"),CI=v("CITIES"),CO=v("COUNTRIES"),SI=v("SITE_TYPES"),FA=v("FACT");
var S0=v("({land:yardCells(),room:SP.reg.R1.n,seats:totalSeats(),rent:rentNow()})"),YM=v("YARD_MAX"),YS=v("YARD_STD"),YL=v("YARD"),COST=v("BD.COST"),IT=v("BD.ITEMS"),MIN=v("ROOM_MIN"),nF=FL.length-1;
var types=RK.length;

w("# 白日夢想家：建築發展建造","","整理日期：2026-12-24。數字由 `node tools/doc-build.js` 直接從遊戲程式算出來。","",
"這份寫的是遊戲裡**已經做好**的建築、佈局、加蓋與公司園區。還沒做的放在最後一節，分開寫。","","## 一眼看完","");
T(["項目","數量"],[["可以蓋的房間",types+" 種，另外有老闆辦公室和走道"],["房間等級","最高 3 級"],["樓層",nF+" 層（一樓加上可以加租的 "+(nF-1)+" 層）"],["土地","開局 "+S0.land+" 格，最多 "+YL.length+" 塊、"+YS[3]+" 格"],["座位","看放了幾張走得到的辦公桌，沒有固定數量"],["隔壁搭配",v("LAYS_KEYS.length")+" 種，另有 "+v("LAY_GRP_KEYS.length")+" 種樓層特色"],["電梯","3 級，二樓以上要用"],["裝飾",K(DE).length+" 種，每個房間最多 "+v("DECO_MAX")+" 件"],["辦公室主題",K(TH).length+" 種"],["公司園區",v("LOT_KEYS.length")+" 塊地、"+(v("CB_KEYS.length")-1)+" 種大樓、"+Object.keys(v("MARKS")).length+" 選 1 的地標、"+v("CL_KEYS.length")+" 種大樓搭配"],["外地據點","最多 9 個，"+K(SI).length+" 種類型，最高 4 級"]]);

w("## 1. 自由建造","","總部沒有固定格局。開局是一塊 "+S0.land+" 格的地，上面有一間 "+S0.room+" 格的小工作室和 "+S0.seats+" 張辦公桌，老闆先和大家坐同一間。其他地方都是空地，自己決定怎麼蓋。","","### 建造模式","","按地圖左下角的「建造」或 B 鍵進去，時間會先暫停，也可以邊蓋邊跑。蓋和拆都馬上完成。","");
T(["工具","價錢","說明"],[["圍房間","每格牆 "+$(COST.wall),"拖出方框，一次圍好四面牆"],["拉牆","每格 "+$(COST.wall),"從格點拖到格點，轉彎變成 L 型"],["裝門",$(COST.door),"裝在牆上。每間房間至少要一扇"]].concat(K(IT).filter(function(k){return !IT[k].fix;}).map(function(k){return [IT[k].name,$(IT[k].cost),IT[k].seat?"一張桌子就是一個座位":"擺設"];})).concat([["拆除","退 "+Math.round(v("REFUND")*100)+"%","拆牆、門、家具，或把整間拆掉"]]));
w("- 牆蓋在格線上，不佔空間。圍起來、而且全部在自己的地上，就會變成一間房間。","- 靠戶外的牆會自動變成外牆。會讓房間敞開的拆法不能做。","- **員工照牆和門走路**。沒有門，或門走不到的房間會標紅色警告，裡面的桌子不算座位。","- 拆掉有人坐的桌子，那個人會自動換到別的空位；被圍住的人會移到最近走得到的地方。","- 會把通道堵死的家具放不下去。","- 同一天內可以復原和重做。","","### 房間用途","","放了辦公桌的房間自動變成開放辦公區。其他用途點房間指定，要付裝修費，也要夠大：","");
T(["用途","至少要多大"],[["有座位的辦公室和部門",MIN.office+" 格"],["一般房間",MIN.small+" 格，而且放得下 3×4 的方形"],["大型設施（第 4 節空間寫 48 格的）",MIN.big+" 格，而且最窄的地方有 6 格"],["走道","不限，免費"]]);
w("### 買地","","土地切成 "+YL.length+" 塊，要從自己的地旁邊開始買，離起點越遠越貴。買下來是空地，樓上的樓板也會跟著變大。","");
T(["公司階級","最多幾塊地"],ST.map(function(s,i){return [s.name,YM[Math.min(i,YM.length-1)]];}));
w("### 租金","","每月租金照土地大小收：階級的月租 × 目前的格數 ÷ 該階級的基準格數。開局 "+$(S0.rent)+"。","");
T(["公司階級","基準格數","剛好這麼大時的月租"],ST.map(function(s,i){return [s.name,YS[i],$(s.rent)];}));
w("### 以前的存檔","","以前固定的房間會自動換成牆、門和辦公桌，座位數、位置、等級和裝飾都不變。這種「老租約」的租金照原本的談好，不用也不能另外買地；公司升級時會像以前一樣多給隔好的空房間。牆和家具一樣可以改。","");

w("## 2. 加蓋樓層","","加租的樓層是一整片空樓板，大小跟一樓的地一樣，外牆和電梯已經蓋好，房間自己隔。每多一層，每月多付當時月租的 35%。","");
T(["樓層","需要的公司階級","一次付清","每月多付（剛達到該階級、土地是基準大小時）"],FL.slice(1).map(function(f,i){return [(i+1)+" 樓",ST[f.stage].name,f.cost?$(f.cost):"—",i?$(ST[f.stage].rent*.35):"已含在月租"];}));
w("三層全部租下一共 "+$(FL.slice(2).reduce(function(a,f){return a+f.cost;},0))+"。","");

w("## 3. 跟著公司一起長大","","每升一階會多出什麼：","");
T(["公司階級","新開放的空間","新開放的房間","造價倍率"],ST.map(function(s,i){var p=i&&YM[i]>YM[i-1]?["土地上限 "+YM[i]+" 塊"]:[],f=[];FL.forEach(function(x,j){if(x&&j>1&&x.stage===i)f.push("可以租 "+j+" 樓");});
  return [s.name,p.concat(f).join("、"),RK.filter(function(k){return RM[k].stage===i;}).map(function(k){return RM[k].name+(RM[k].res?"＊":"");}).join("、"),"×"+(1+i*.08).toFixed(2)];}));
w("＊ 還要先完成對應的研究，見下一節。公司到「"+ST[2].name+"」後，房間才能升到 3 級。各階級的升級條件寫在 `已完成功能.md` 第 3 節。","");

w("## 4. 全部房間","","造價是基礎價，實際價格要再乘上一節的倍率。格式是 1 級／2 級／3 級，每次升級另外付錢。","");
function rows(ks){return ks.map(function(k){var r=RM[k];return [r.name,(r.office?MIN.office:r.big?MIN.big:MIN.small)+" 格",ST[r.stage].name+(r.res?"＋研究「"+RE[r.res].name+"」":""),[1,2,3].map(function(l){return $(Math.round(r.cost*LC[l]/100)*100);}).join("／"),[1,2,3].map(function(l){return $(r.up*(1+.7*(l-1)));}).join("／"),r.desc];});}
var H=["房間","空間","開放條件","造價","每月維護","作用"];
var G1=["open","dev","studio","sales","mkt","support","pmroom","opsroom","legal","finroom","datalab","seccenter","content","hwtest"],G2=["pantry","lounge","canteen","gym","clinic","nursery","garden","hr","classroom","library"],G3=["lab","uxlab","proto","innolab","server","datacenter","warehouse","solar"],G4=["meeting","media","livestudio","showroom","press","museum","board","gops"];
var all=G1.concat(G2,G3,G4);if(all.length!==types||RK.some(function(k){return all.indexOf(k)<0;}))throw new Error("房間分類漏了："+RK.filter(function(k){return all.indexOf(k)<0;}));
[["辦公與部門（有座位）",G1],["照顧員工",G2],["研發與設備",G3],["對外與管理",G4]].forEach(function(g){w("### "+g[0],"");T(H,rows(g[1]));});

w("### 升級後差在哪裡","");
var LR=v("LAB_RP"),SC=v("SERVER_CAP"),DC=v("DC_CAP"),CS=v("CSIZE");
T(["房間","1 級","2 級","3 級"],[
["會議室"].concat([1,2,3].map(function(l){return "能接"+CS[l].name+"案";})),
["茶水間"].concat([12,24,36].map(function(x){return "供 "+x+" 人";})),["休憩室"].concat([14,28,42].map(function(x){return "供 "+x+" 人";})),["員工餐廳"].concat([16,32,48].map(function(x){return "供 "+x+" 人";})),
["人資室"].concat([1,2,3].map(function(l){return "應徵者 +"+l*2+" 人、能力 +"+l*3;})),
["研發實驗室"].concat([1,2,3].map(function(l){return "每天基本 "+LR[l]+" 研究點數";})),
["機房"].concat([1,2,3].map(function(l){return "負載 "+n(SC[l]);})),["資料中心"].concat([1,2,3].map(function(l){return "負載 "+n(DC[l]);})),
["攝影棚"].concat([1,2,3].map(function(l){return "行銷效果 +"+(40+l*10)+"%";}))]);
w("只給一種職位坐的部門，每升一級再多 4% 產出。座位只看桌子數量，跟等級無關；開放辦公區不用升級。隔壁搭配也會跟著兩間的等級變大。","");

w("## 5. 施工規則","");
T(["工程","工期","說明"],[["牆、門、家具","馬上","見第 1 節"],["指定用途",DY[1]+" 天","付 1 級造價。老闆辦公室和走道免費、馬上好"],["升到 2 級",DY[2]+" 天","造價是 1 級的 "+LC[2]+" 倍"],["升到 3 級",DY[3]+" 天","造價是 1 級的 "+LC[3]+" 倍"],["互換位置","馬上","兩間對調用途和等級，牆和桌子留在原地。每月第一次免費，再搬要付 $2,000 起，隨公司階級變高。裝修中的房間和老闆辦公室不能搬"],["取消用途","馬上","退回 "+Math.round(v("REFUND")*100)+"% 裝修費，裡面的裝飾會收進倉庫。裝修中不能取消"]]);
w("- **升級施工時房間不能用**，坐在裡面的人會暫時沒座位，產出只剩大約三分之一。升級前的預覽會寫出幾個人沒座位、產出大約少多少。","- 沒座位的人會站在走道或空房間工作。","- 太陽能設施每級讓房間維護費少 6%，最多少 36%；「"+RE.green.name+"」研究再打八折。","");

w("## 6. 佈局：房間放在哪裡","","共用一面牆，或隔著走道面對面的房間算隔壁。在遊戲的「辦公室 → 佈局」可以看整層的狀況。","","### 隔壁搭配","","兩種房間放在隔壁就成立。表格是兩間都 1 級的效果；兩間都 2 級是 1.25 倍，都 3 級是 1.5 倍。產出只加給坐在那兩間裡的人，單一房間最多 +15%。","");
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
[ST[0].name,"在工作室旁邊圍一間會議室，再加放辦公桌","會議室才能接中型案子；座位夠了才請得動 6 個人"],
[ST[1].name,"買臨街的兩塊地，蓋辦公區、茶水間和研發實驗室","下一階要 14 個人，座位先夠；研究會解鎖新產品"],
[ST[2].name,"往北買地，蓋人資室、員工餐廳、機房或攝影棚","人多了要有人照顧，產品也需要伺服器"],
[ST[3].name,"租二樓，蓋展示中心、記者會廳、太陽能設施","房間多了，維護費也會變重"],
[ST[4].name+"之後","董事會會議室、資料中心；成為"+ST[5].name+"後租三樓","照顧投資人，也撐得住大量使用者"],
[ST[6].name+"之後","全球營運中心、海外據點、中庭區的研發和創意大樓；成為"+ST[7].name+"後租四樓","海外收入會變成主力；園區大樓讓公司坐得下更多人"],
[ST[7].name+"之後","買西區和東區，把合得來的大樓放在一起，再蓋地標","三顆星才能蓋地標"]]);
w("**記得留一塊夠大的地方給公司博物館。** 升到最後一階「"+ST[9].name+"」一定要有它。","");

w("## 11. 還沒做的加蓋內容","","下面是《未來功能設計規劃》第 9、11 章提過，但目前遊戲裡**沒有**，或只做了簡單版的部分：","");
T(["內容","目前狀況"],[
["走進園區大樓看裡面","沒有。大樓只有外觀，員工名單在土地卡片上"],
["用途需要的家具","簡單版。辦公桌、書架、飲水機、盆栽可以自己擺；其他房間的擺設會照用途自動出現，裝飾也由系統擺"],
["房間大小和家具影響效果","沒有。目前只看等級、座位和鄰居"],
["走進海外據點看辦公室","簡單版。只有街景和當地日夜，不能在裡面蓋房間"],
["搬遷到新大樓","沒有。只能在同一棟加租樓層"]]);
var s=o.join("\n");if(/undefined|NaN|\[object/.test(s)){var i=s.search(/undefined|NaN|\[object/);throw new Error("文件有空值："+s.slice(i-150,i+40));}
fs.writeFileSync(path.join(__dirname,"../建築發展建造.md"),s.replace(/\n/g,"\r\n"));console.log("寫好了，共 "+o.length+" 行");
