/* 從程式碼產生 建築發展建造.md：node tools/doc-build.js　（文字寫在這裡，數字由程式碼算出來） */
var L=require("./load.js"),vm=require("vm"),fs=require("fs"),path=require("path"),c=L.load();
vm.runInContext('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:1});',c);
function v(s){return vm.runInContext(s,c);}
var o=[],K=Object.keys;function w(){for(var i=0;i<arguments.length;i++)o.push(arguments[i]);}
function n(x){return Math.round(x).toLocaleString("en-US");}function $(x){return "$"+n(x);}
function T(h,rows){w("| "+h.join(" | ")+" |","|"+h.map(function(){return "---|";}).join(""));rows.forEach(function(r){w("| "+r.map(function(x){return x===undefined||x===null||x===""?"—":String(x).replace(/\|/g,"／");}).join(" | ")+" |");});w("");}
var ST=v("STAGES"),RM=v("ROOMS"),RK=v("ROOM_KEYS"),RE=v("RESEARCH"),RO=v("ROLES"),FL=v("FLOORS"),DY=v("ROOM_DAYS"),DE=v("DECO"),TH=v("THEMES"),CI=v("CITIES"),CO=v("COUNTRIES"),SI=v("SITE_TYPES"),FA=v("FACT");
var S0=v("({land:yardCells(),room:SP.reg.R1.n,seats:totalSeats(),rent:rentNow(),up:upkeepMonthly()})"),YM=v("YARD_MAX"),YL=v("YARD"),COST=v("BD.COST"),IT=v("BD.ITEMS"),FK=v("FURN_KEYS"),FC=v("FURN_CATS"),NEED=v("RNEED"),GR=v("BD.FLOORS"),RC=v("RENT_CELL"),CC=v("CARE_CELL"),CR=v("CARE_ROOM"),RING=v("YARD_RING"),LIT=v("BD.LIT"),nF=FL.length-1;
var types=RK.length;

w("# 白日夢想家：建築發展建造","","整理日期：2026-12-24。數字由 `node tools/doc-build.js` 直接從遊戲程式算出來。","",
"這份寫的是遊戲裡**已經做好**的建築、佈局、加蓋與公司園區。還沒做的放在最後一節，分開寫。","","## 一眼看完","");
T(["項目","數量"],[["可以蓋的房間",types+" 種，另外有老闆辦公室和走道"],["房間效果","0%～"+Math.round(v("POW_MAX")*100)+"%，看家具齊不齊、面積和加分家具"],["家具",FK.length+" 種，分 "+FC.length+" 類；其中 "+K(DE).length+" 種是裝飾"],["地板",(GR.length-2)+" 種，另外有「照用途」自動鋪"],["樓層",nF+" 層（一樓加上可以加蓋的 "+(nF-1)+" 層）"],["土地","開局 "+S0.land+" 格，最多 "+YL.length+" 塊、"+n(YL.reduce(function(a,q){return a+q.w*q.h;},0))+" 格"],["座位","看放了幾張走得到的辦公桌，沒有固定數量"],["隔壁搭配",v("LAYS_KEYS.length")+" 種，另有 "+v("LAY_GRP_KEYS.length")+" 種樓層特色"],["電梯","3 級，二樓以上要用"],["辦公室主題",K(TH).length+" 種"],["公司園區",v("LOT_KEYS.length")+" 塊地、"+(v("CB_KEYS.length")-1)+" 種大樓、"+Object.keys(v("MARKS")).length+" 選 1 的地標、"+v("CL_KEYS.length")+" 種大樓搭配"],["外地據點","最多 9 個，"+K(SI).length+" 種類型，最高 4 級"]]);

w("## 1. 自由建造","","總部沒有固定格局。開局是一塊 "+S0.land+" 格的地，上面有一間 "+S0.room+" 格的小工作室和 "+S0.seats+" 張辦公桌，老闆先和大家坐同一間。其他地方都是空地，自己決定怎麼蓋。","","### 建造模式","","按地圖左下角的「建造」或 B 鍵進去，時間會先暫停，也可以邊蓋邊跑。蓋和拆都馬上完成。","");
T(["工具","價錢","說明"],[["圍房間","每格牆 "+$(COST.wall),"拖出方框，一次圍好四面牆"],["拉牆","每格 "+$(COST.wall),"從格點拖到格點，轉彎變成 L 型"],["裝門",$(COST.door),"裝在牆上。每間房間至少要一扇"],["裝窗",$(COST.win),"只能裝在外牆。一扇窗照亮 "+LIT+" 格"],["家具","看第 5 節","從分類清單挑，點地圖放下，R 轉向"],["地板","每格 "+$(Math.min.apply(null,GR.slice(2).map(function(g){return g.cost;})))+"～"+$(Math.max.apply(null,GR.slice(2).map(function(g){return g.cost;}))),"可以整間換，也可以一格一格換"],["搬動","免費","把家具移到別的位置"],["拆除","退 "+Math.round(v("REFUND")*100)+"%","拆牆、門、窗、家具，或把整間拆掉。裝飾會收進倉庫，不退錢"],["買地","看下面","點標了價格的空地"]]);
w("- 牆蓋在格線上，不佔空間。圍起來、而且全部在自己的地上，就會變成一間房間。","- 靠戶外的牆會自動變成外牆。會讓房間敞開的拆法不能做。窗外蓋了新房間，那扇窗會封起來。","- **員工照牆和門走路**。沒有門，或門走不到的房間會標紅色警告，裡面的桌子不算座位。","- 拆掉有人坐的桌子，那個人會自動換到別的空位；被圍住的人會移到最近走得到的地方。","- 會把通道堵死的家具放不下去。","- 同一天內可以復原和重做。","","### 新手教學","","開局接到第一個案子後，會問要不要帶你做：拉出第一面牆、把房間圍起來、裝門、放第一張桌子。第 10 天左右再教第一次買地。教學看的是實際蓋出來的東西，所以蓋在別的地方也算。之後可以在「辦公室 → 怎麼蓋」重看。","","### 房間用途","","放了辦公桌的房間自動變成開放辦公區。其他用途點房間指定：付裝修費、等 "+DY[1]+" 天，再把必要的家具擺齊就能用。每種用途要多大、要放什麼，看第 4 節。","");
w("### 買地","","土地切成 "+YL.length+" 塊，要從自己的地旁邊開始買，離起點越遠越貴。買下來是空地，樓上的樓板也會跟著變大。","");
T(["離起點幾塊","每格價錢"],RING.slice(1).map(function(r,i){return [i+1,$(r*v("YARD_CELL"))];}));
T(["公司階級","最多幾塊地"],ST.map(function(s,i){return [s.name,YM[Math.min(i,YM.length-1)]];}));
w("### 每月租金和維護","","租金照土地的格數收，維護照室內的格數收，再加上每間房間的設備保養。公司越大，每一格越貴。開局每月租金 "+$(S0.rent)+"、維護 "+$(S0.up)+"。升級公司和買地以前，畫面會先寫出之後要付多少。","");
T(["公司階級","每格土地的月租","每格室內的清潔水電","房間設備保養"],ST.map(function(s,i){return [s.name,$(RC[i]),$(CC[i]),"第 4 節的數字 × "+CR[i]];}));
w("### 以前的存檔","","以前固定的房間會自動換成牆、門和辦公桌，缺的家具和窗戶會自動補上，裝飾擺回原本的房間。座位數、位置和效果都不會比以前差。這種「老租約」的租金照原本的談好，也不收清潔水電，不用也不能另外買地；公司升級時會像以前一樣多給隔好的空房間。牆和家具一樣可以改。","");

w("## 2. 加蓋樓層","","新的樓層是一整片空樓板，大小跟一樓的地一樣，外牆已經蓋好，房間自己隔。每多一層，每月多付當時月租的 35%。","","一樓要有放**樓梯和電梯**的地方：樓梯和電梯各 1 格，前面再留 2 格出入口。第一次加蓋時選位置，每一層都在同一個地方。樓上的人上班時會從大門走進來，走到樓梯口或電梯再上樓；樓梯口被牆圍住，樓上就不能用。之後可以付錢整座搬走，每層 "+$(v("CORE_MOVE"))+" 起，隨公司階級變貴。","");
T(["樓層","需要的公司階級","一次付清"],FL.slice(1,5).map(function(f,i){return [(i+1)+" 樓",ST[f.stage].name,f.cost?$(f.cost):"—"];}));
w("這三層全部蓋好一共 "+$(FL.slice(2,5).reduce(function(a,f){return a+f.cost;},0))+"。","");
w("### 5 樓以上：高樓","","5 樓以上是比較瘦的塔樓，開工前先選大小："+Object.keys(v("TPLATE")).map(function(k){var P=v("TPLATE")[k];return P.n+" "+P.w+"×"+P.h;}).join("、")+"。每層大約蓋 "+v("TOW_DAY")+" 天，下雨變慢、颱風停工。一次排好幾層比較便宜，趕工快四成但貴 25%。","");
T(["公司階級","最高幾樓"],ST.map(function(s,i){return [s.name,v("TOW_CAP")[i]+" 樓"];}));
T(["開工前要準備","多少錢","幾天","什麼時候要"],Object.keys(v("TPREP")).map(function(k){var P=v("TPREP")[k];return [P.n,$(P.c),P.d,"蓋 "+P.from+" 樓以前"];}));
w("標準大小的造價：5～8 樓每層 "+$(FL[5].cost)+"、9～14 樓 "+$(FL[9].cost)+"、15～20 樓 "+$(FL[15].cost)+"、21 樓以上 "+$(FL[21].cost)+"。空樓層的月費只算一半，租出去的樓層不用付。13 樓和 25 樓以前，各要先多一層避難層。","","- **每一層的用途**："+Object.keys(v("TUSE")).map(function(k){return v("TUSE")[k];}).join("、")+"。蓋好的樓層可以照抄到別層，也可以存成樣板。","- **租客**："+Object.keys(v("TENANT")).length+" 種，每種都有好處和小麻煩。電梯太擠、隔壁太吵，他們會搬走。","- **頂樓**：6 選 1，"+Object.keys(v("TROOF")).map(function(k){return v("TROOF")[k].n;}).join("、")+"。","- **安全**：避難層、消防電梯、減震器、灑水器。遇到地震、颱風、停電會有一次疏散。","");

w("## 3. 跟著公司一起長大","","每升一階會多出什麼：","");
T(["公司階級","新開放的空間","新開放的房間","裝修費倍率"],ST.map(function(s,i){var p=i&&YM[i]>YM[i-1]?["土地上限 "+YM[i]+" 塊"]:[],f=[];FL.forEach(function(x,j){if(x&&j>1&&j<5&&x.stage===i)f.push("可以加蓋 "+j+" 樓");});if(v("TOW_CAP")[i]>4)f.push("最高可以蓋到 "+v("TOW_CAP")[i]+" 樓");
  return [s.name,p.concat(f).join("、"),RK.filter(function(k){return RM[k].stage===i;}).map(function(k){return RM[k].name+(RM[k].res?"＊":"")+(RM[k].biz?"◇":"");}).join("、"),"×"+(1+i*.08).toFixed(2)];}));
w("＊ 還要先完成對應的研究，見下一節。◇ 是事業專用，開了對應的事業才蓋得到。各階級的升級條件寫在 `已完成功能.md` 第 3 節。","");

function PT(p){return Math.round(p*100)+"%";}
w("## 4. 房間用途和效果","","房間沒有等級。每一間的效果這樣算：","","```text","效果 ＝ 必要家具齊全的比例 ×（100% ＋ 面積加成 ＋ 家具加成），最多 "+PT(v("POW_MAX")),"```","",
"- **必要家具**：第一樣沒有就完全不能用；其他缺了會打折。長會議桌、長餐桌各算兩張一般的桌子。","- **面積加成**：從最少的格數開始算，大到「寬敞」的格數時加滿 "+PT(v("POW_AREA"))+"。","- **家具加成**：放「加分家具」，每件 +3%～+16%，越貴的加越多，合計最多 +"+PT(v("POW_FURN"))+"。同一種超過上限的件數不再加。","- 房間太小，面板會提醒擴大或換用途。面板也會列出還缺什麼，按一下就能自動擺好。","- 開放辦公區和老闆辦公室沒有大小之分，固定 100%。","","### 效果高低差在哪裡","");
var LR=v("LAB_RP"),SC=v("SERVER_CAP"),DC=v("DC_CAP"),CS=v("CSIZE");
T(["房間","100%","200%","300%"],[["會議室"].concat([1,2,3].map(function(l){return "能接"+CS[l].name+"案";})),["茶水間"].concat([12,24,36].map(function(x){return "供 "+x+" 人";})),["休憩室"].concat([14,28,42].map(function(x){return "供 "+x+" 人";})),["員工餐廳"].concat([16,32,48].map(function(x){return "供 "+x+" 人";})),
["人資室"].concat([1,2,3].map(function(l){return "應徵者 +"+l*2+" 人、能力 +"+l*3;})),["研發實驗室"].concat([1,2,3].map(function(l){return "每天基本 "+LR[l]+" 研究點數";})),["機房"].concat([1,2,3].map(function(l){return "負載 "+n(SC[l]);})),["資料中心"].concat([1,2,3].map(function(l){return "負載 "+n(DC[l]);})),["攝影棚"].concat([1,2,3].map(function(l){return "行銷效果 +"+(40+l*10)+"%";}))]);
w("中間的數字照比例算。只給一種職位坐的部門，效果從 100% 到 300%，產出最多再多 8%；座位只看桌子數量。隔壁搭配也會跟著兩間的效果變大。","","### 每種用途的作用和價錢","","裝修費是基礎價，實際價格要再乘第 3 節的倍率。每月維護是新創工作室時、效果 100% 和 300% 的數字，之後照第 1 節的倍率變貴。","");
function rows(ks){return ks.map(function(k){var r=RM[k];return [r.name,ST[r.stage].name+(r.res?"＋研究「"+RE[r.res].name+"」":""),$(r.cost),$(r.up)+"～"+$(r.up*2.4),r.desc];});}
function items(l){return l.map(function(x){return IT[x.id].name+(x.n>1?" ×"+x.n:"");}).join("、");}
function needs(ks){return ks.map(function(k){var q=NEED[k];return [RM[k].name,q.min[0]+" 格，"+q.min[1]+"×"+q.min[2],k==="open"?"—":q.good+" 格",items(q.need),q.plus.length?items(q.plus):"—"];});}
var H=["房間","開放條件","裝修費","每月維護","作用"];
var G1=["open","dev","studio","sales","mkt","support","pmroom","opsroom","legal","finroom","datalab","seccenter","content","hwtest"],G2=["pantry","lounge","canteen","gym","clinic","nursery","garden","hr","classroom","library"],G3=["lab","uxlab","proto","innolab","server","datacenter","warehouse","solar"],G6=v("ROOM_KEYS").filter(function(k){return RM[k].ind;}),G5=v("ROOM_KEYS").filter(function(k){return RM[k].biz&&!RM[k].ind;}),G4=["meeting","media","livestudio","showroom","press","museum","board","gops"];
var all=G1.concat(G2,G3,G4,G5,G6);if(all.length!==types||RK.some(function(k){return all.indexOf(k)<0;}))throw new Error("房間分類漏了："+RK.filter(function(k){return all.indexOf(k)<0;}));
var GS=[["辦公與部門（有座位）",G1],["照顧員工",G2],["研發與設備",G3],["對外與管理",G4],["事業專用（開了對應的事業才蓋得到）",G5],["旅宿、餐飲、農場專屬（用這一行開公司才蓋得到）",G6]];GS.forEach(function(g){w("**"+g[0]+"**","");T(H,rows(g[1]));});
w("### 每種用途要多大、要放什麼","","「最少」是格數和放得下的長方形。「加分家具」寫的是最多算幾件。","");GS.forEach(function(g){w("**"+g[0]+"**","");T(["房間","最少","寬敞","必要家具","加分家具"],needs(g[1]));});
var BIG=v("BIG_ROOMS");w("**重要房間**有 "+BIG.length+" 種："+BIG.map(function(k){return RM[k].name;}).join("、")+"。裝修好、家具也擺齊就算落成，會寫進公司史；裝修費在財務裡獨立一類。","");

w("## 5. 家具、地板和施工","","### 家具","","一共 "+FK.length+" 種。加成是放在合適的房間裡時，效果多幾 %。","");
FC.forEach(function(c){w("**"+c[1]+"**","");T(["家具","價錢","大小","加成","其他"],FK.filter(function(k){return IT[k].cat===c[0];}).map(function(k){var x=IT[k],z=[];if(x.seat)z.push("一張桌子就是一個座位");if(x.pt)z.push("裝飾 +"+x.pt);if(x.gr)z.push("綠化 +"+x.gr);if(x.lit)z.push("照亮 "+x.lit+" 格");if(x.hush)z.push("隔音 +"+x.hush);if(x.out)z.push("可以放室外");if(x.deco&&DE[x.deco].war)z.push("商戰："+DE[x.deco].how);return [x.name,$(x.cost),x.w+"×"+x.h,"+"+x.pw+"%",z.join("、")];}));});
w("### 地板","");T(["地板","每格價錢","主題"],GR.slice(1).map(function(g,i){return [g.name,g.cost?$(g.cost):"免費",g.th?"配合同名主題，整間套用時牆面也一起換":""];}));
w("### 施工規則","");
T(["工程","工期","說明"],[["牆、門、窗、地板、家具","馬上","見第 1 節"],["指定用途",DY[1]+" 天","付裝修費。老闆辦公室和走道免費、馬上好"],["讓效果變高","馬上","擴大房間，或放加分家具，不用另外付升級費"],["互換位置","馬上","兩間對調用途，家具跟著搬，牆和辦公桌留在原地。每月第一次免費，再搬要付 $2,000 起，隨公司階級變高。裝修中的房間和老闆辦公室不能搬"],["取消用途","馬上","退回 "+Math.round(v("REFUND")*100)+"% 裝修費，家具留在原地。裝修中不能取消"]]);
w("- 沒座位的人會站在走道或空房間工作，產出只剩大約三分之一。","- 太陽能設施每 100% 效果讓維護費少 6%，最多少 36%；「"+RE.green.name+"」研究再打八折。","");
w("## 6. 佈局：房間放在哪裡","","共用一面牆，或隔著走道面對面的房間算隔壁。在遊戲的「辦公室 → 佈局」可以看整層的狀況；點一間房間，面板也會寫出它合得來、合不來的鄰居。","","### 隔壁搭配","","兩種房間放在隔壁就成立。表格是兩間效果都 100% 時的數字；都 200% 是 1.25 倍，都 300% 是 1.5 倍。產出只加給坐在那兩間裡的人，單一房間最多 +15%。","");
var LY=v("LAYS"),LO=v("LAY_OFFICE");function rn(l){return l.join()===LO.join()?"任何辦公部門":l.map(function(t){return RM[t].name;}).join("、");}
T(["搭配","房間","隔壁","效果"],v("LAYS_KEYS").map(function(k){return [LY[k].name,rn(LY[k].a),rn(LY[k].b),v('layFx(LAYS["'+k+'"],1)')];}));
w("第一次完成新的搭配會得到研究點數，並記進圖鑑。","","### 安靜與吵鬧","","- **比較吵**："+rn(v("LAY_LOUD"))+"。","- **需要安靜**："+rn(v("LAY_QUIET"))+"。","- 吵的放在需要安靜的旁邊：部門產出 −5%，研發實驗室的研究點數 −4%，其他房間士氣 −0.6。","","### 樓層特色","","同一層有 "+v("LAY_NEED[0]")+" 間同類房間就成立，"+v("LAY_NEED[1]")+" 間效果加倍。每層只算最多的那一類。","");
T(["特色","效果","算哪些房間"],v("LAY_GRP_KEYS").map(function(g){return [v("LAY_GRP")[g].name,v('(function(q){return layFx({rp:q.rp,mor:q.mor,bid:q.bid,brand:q.brand},1);})(LAY_GRP["'+g+'"])'),rn(v("LAY_GRP")[g].rooms)];}));
w("### 員工心願","","員工有時會希望某兩種房間當鄰居。70 天內做到，全公司士氣 +5，還有一筆獎金；沒做到不會扣分。","","### 電梯","","二樓以上才需要。樓上的人比載客量多就要排隊，樓上的人產出最多 −5%；故障時 −6%。","");
T(["等級","可以載","升級費","故障"],[1,2,3].map(function(l){return [l+" 級",v("LIFT_CAP["+l+"]")+" 人",l>1?$(v("LIFT_COST["+l+"]")):"—",l<3?"會":"不會"];}));
w("5 樓以上可以裝更多台，最多 6 台客梯和 1 台貨梯，每一台可以決定停哪些樓，也可以按「幫我分區」。擁擠程度是「要搭的人 ÷ 可以載的人」：100% 以下沒有影響，最多讓那一層的人產出 −8%。","");
T(["種類","特色","加價"],Object.keys(v("LTYPE")).map(function(k){var L=v("LTYPE")[k];return [L.n,L.t,L.c?$(L.c):"—"];}));
T(["調度方式","效果"],Object.keys(v("LMODE")).map(function(k){var L=v("LMODE")[k];return [L.n,L.t];}));
T(["保養","效果"],v("LSVC").map(function(L){return [L.n,L.t];}));
w("### 開幕與建築事件","","新樓層和"+rn(v("OPEN_BIG"))+"第一次完工時，可以選簡單剪綵、員工開放日，或邀請客戶與媒體。平常也會遇到漏水、冷氣戰爭、消防檢查、客戶參觀、房間票選，外地據點會遇到當地節慶和天災。","");
w("## 7. 主題、採光與辦公室分數","","辦公室分數是五項相加，滿分 100：","");
var OM=v("OS_MAX");
T(["分數","滿分","怎麼算","換到什麼（滿分時）"],[["採光",OM.sun,"房間照到光的面積比例。一扇窗照亮 "+LIT+" 格，落地燈和補光燈最多補到一半。機房、倉庫這類不需要陽光的房間不算","全公司產出 +3%"],["綠化",OM.green,"盆栽、灌木、花圃、庭園樹和屋頂花園。空間越大，需要越多","社會形象目標 +25"],["裝飾",OM.deco,"裝飾和好看的家具。同一種放第 4 件起只算一半","每月品牌知名度約 +0.84"],["擁擠度",OM.space,"平均每人幾格。6 格以下是 0 分，14 格滿分","士氣 +4"],["噪音",OM.quiet,"從滿分開始扣：吵的房間在安靜的房間或辦公室旁邊、一間辦公室塞超過 12 張桌子。書架和隔音屏風可以抵銷","新人成長 +5%"]]);w("總分決定辦公室評級，效果會累積：","");T(["評級","總分","效果"],v("OFF_RANK").map(function(x){return [x.n,x.s,x.d];}));
w("裝飾有 "+K(DE).length+" 種，全部能自己擺位置，價錢在第 5 節。收起來會進倉庫，可以免費再擺，或用四成價錢賣掉。","");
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
[ST[0].name,"跟著教學在工作室旁邊圍第一間房間，再蓋一間會議室","會議室才能接中型案子；座位夠了才請得動 6 個人"],
[ST[1].name,"買臨街的兩塊地，蓋辦公區、茶水間和研發實驗室","下一階要 14 個人，座位先夠；研究會解鎖新產品"],
[ST[2].name,"往北買地，蓋人資室、員工餐廳、機房或攝影棚","人多了要有人照顧，產品也需要伺服器"],
[ST[3].name,"加蓋二樓，蓋展示中心、記者會廳、太陽能設施","房間多了，維護費也會變重"],
[ST[4].name+"之後","董事會會議室、資料中心；成為"+ST[5].name+"後加蓋三樓","照顧投資人，也撐得住大量使用者"],
[ST[6].name+"之後","全球營運中心、海外據點、中庭區的研發和創意大樓；成為"+ST[7].name+"後加蓋四樓","海外收入會變成主力；園區大樓讓公司坐得下更多人"],
[ST[7].name+"之後","買西區和東區，把合得來的大樓放在一起，再蓋地標","三顆星才能蓋地標"]]);
w("**記得留一塊夠大的地方給公司博物館。** 升到最後一階「"+ST[9].name+"」一定要有它。","");

w("## 11. 還沒做的加蓋內容","","下面是《未來功能設計規劃》第 9、11 章提過，但目前遊戲裡**沒有**，或只做了簡單版的部分：","");
T(["內容","目前狀況"],[
["走進園區大樓看裡面","沒有。大樓只有外觀，員工名單在土地卡片上"],
["走進海外據點看辦公室","簡單版。只有街景和當地日夜，不能在裡面蓋房間"],
["搬遷到新大樓","沒有。只能在原地買地和加蓋樓層"]]);
var s=o.join("\n");if(/undefined|NaN|\[object/.test(s)){var i=s.search(/undefined|NaN|\[object/);throw new Error("文件有空值："+s.slice(i-150,i+40));}
fs.writeFileSync(path.join(__dirname,"../建築發展建造.md"),s.replace(/\n/g,"\r\n"));console.log("寫好了，共 "+o.length+" 行");
