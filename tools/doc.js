/* 從程式碼產生 已完成功能.md：node tools/doc.js　（文字說明寫在這裡，表格和數字都由程式碼算出來） */
var L=require("./load.js"),vm=require("vm"),fs=require("fs"),path=require("path"),c=L.load();
vm.runInContext('newGame({name:"a",color:"sun",style:"tech",diff:"normal",seed:1});',c);
vm.runInContext(fs.readFileSync(path.join(__dirname,"../js/data-snd.js"),"utf8"),c);
function v(s){return vm.runInContext(s,c);}
var o=[],K=Object.keys;function w(){for(var i=0;i<arguments.length;i++)o.push(arguments[i]);}
function n(x){return Number(x).toLocaleString("en-US");}function $(x){return "$"+n(x);}
function T(h,rows){w("| "+h.join(" | ")+" |","|"+h.map(function(){return "---|";}).join(""));rows.forEach(function(r){w("| "+r.map(function(x){return x===undefined||x===null||x===""?"—":String(x).replace(/\|/g,"／");}).join(" | ")+" |");});w("");}
function names(s){var x=v(s);return K(x).map(function(k){return x[k].name;}).join("、");}
var ST=v("STAGES"),RO=v("ROLES"),RM=v("ROOMS"),C=v("CATS"),RE=v("RESEARCH"),CO=v("COUNTRIES"),CI=v("CITIES"),BR=v("BRANCH");
function resName(k){return k?RE[k].name:"";}
function req(q){if(!q)return "起點";var m={staff:"員工 {}",rep:"名聲 {}",revenue:"上月收入 ${}",products:"產品 {} 款",valuation:"估值 ${}",org:"組織能力 {}",floors:"樓層 {}",cities:"{} 個城市有據點",countries:"{} 個海外市場",overseas:"海外收入 {}%",subs:"子公司 {} 家",patents:"專利 {} 項",standards:"產業標準 {} 項",trust:"品牌信任 {}",first:"估值超越所有對手",morale:"平均士氣 {}",museum:"有企業博物館",heir:"有接班人",years:"經營滿 {} 年"};
  return K(q).map(function(k){if(!m[k])throw new Error("沒有說明的升級條件："+k);return m[k].replace("{}",n(q[k]));}).join("、");}
var evN=v("EVENTS.length"),chN=K(v("CHAINS")).length;
w("# 白日夢想家：已完成功能清單（2.0）","","整理日期：2026-12-26。表格和數字由 `node tools/doc.js` 直接從程式碼產生。","",
"2.0 是照《白日夢想家-全球經營大作-未來功能設計規劃》做的大改版，之後再加上《白日夢想家-商戰系統與全球排名設計規劃》的商戰系統。辦公室改成自由建造：自己買地、拉牆、裝門窗、擺家具、加蓋樓層。以前的存檔都可以直接讀。","","## 一眼看完","");
T(["項目","1.0","2.0","項目","1.0","2.0"],[["公司階級",5,ST.length,"自家產品類型",7,K(C).length],["員工職位",5,K(RO).length,"研究項目",14,K(RE).length],["員工特質",10,K(v("TRAITS")).length,"可蓋的房間",14,K(RM).length],["樓層",1,v("FLOORS.length-1"),"外包案類型",9,v("CONTRACT_TYPES.length")],["國家與地區","台灣",K(CO).length,"城市","—",K(CI).length],["隨機事件",20,evN,"連續故事","—",chN],["成就",24,v("ACH.length"),"結局",1,v("ENDINGS.length")],["遊戲模式",1,K(v("MODES")).length,"劇本","—",v("SCENARIOS.length")],["管理分頁",9,13,"存檔欄位","1 自動＋3 手動","3 自動＋5 手動"]]);
w("遊戲仍然是純網頁，雙擊 `index.html` 就能玩，不用安裝，也沒有圖檔或音檔。","","---","",
"## 規劃書對照","","✔ 已完成　◐ 做了精簡版　✘ 沒有做","");
T(["規劃章節","狀態","說明"],[
["7 公司成長階段","✔",ST.length+" 個階級、成長的代價（組織能力與官僚）、8 種公司定位"],
["8 世界地圖與市場","✔","像素世界地圖、7 種圖層、"+K(CO).length+" 個國家、"+K(CI).length+" 個城市、6 種進入方式、在地化、時區"],
["9 多辦公室與集團","✔","10 種據點、部門主管、子公司、內部創業"],
["10 員工與文化","◐","職位、技能、目標、關係、主管、6 個文化軸都有；技能是數值成長，沒有可以點的技能樹畫面"],
["11 辦公室","✔","自由建造、買地、蓋到 "+v("FLOORS.length-1")+" 層樓、"+K(RM).length+" 種房間、"+v("FURN_KEYS.length")+" 種家具、地板、窗戶與採光、主題、遠端、隔壁搭配、樓層特色、樓梯與電梯、公司園區"],
["12 外包與客戶","✔","客戶關係、投標、談條件、5 種合約、產業專長、維護收入、比稿、需求變更、急件、沒說出口的需求、連載客戶"],
["13 產品與平台","✔","生命週期、商業模式、定價、賣點、技術債、7 種更新、平台生態"],
["14 研發與專利","✔","6 個科技分支、專利、授權、產業標準、8 個時代"],
["15 製造與供應鏈","✔","8 家供應商、代工與工廠、庫存、物流"],
["16、17 行銷、公關、客服","✔","6 項品牌資產、10 種行銷、8 種危機、粉絲、隱私政策"],
["18 財務與資本","✔","現金流預測、信用、投資人、股市財報、股利、增資、併購、創投"],
["19、20 對手與大環境","✔","對手人格與 5 種互動、景氣循環、10 類法規、9 種全球事件"],
["21 劇情","✔","10 個角色、"+chN+" 條多段故事、"+v("Object.keys(SAGA).length")+" 種行業各一條故事線（各 3 種結局）、公司年表、歷史書"],
["22、23 目標與模式","✔","年度目標、"+v("ACH.length")+" 個成就、"+v("SCENARIOS.length")+" 個劇本、4 個主題季、7 種模式、"+v("ENDINGS.length")+" 種結局、傳承"],
["24 非同步競爭","◐","分享碼、參訪、本週挑戰、本機排行。沒有伺服器，所以沒有線上排行榜與共同專案"],
["25 模組","◐","可新增產品、客戶、科技、對手、事件，有編輯器和檢查。沒有工作坊平台"],
["26 介面","✔","顧問提醒、自動化、分段教學、全域搜尋、員工篩選與比較"],
["27 美術與聲音","✔","四季、天氣、節慶、新房間家具、情境音樂、接案和公司音效、環境音、拍照、海報"],
["28、29 技術與測試","✔","舊存檔升級、損壞存檔復原、世界種子、自動測試、多策略模擬"],
["31 在地化與無障礙","◐","文字大小、色盲友善、高對比、減少動畫、音效文字都有。語言只提供文字包匯出匯入，沒有內建翻譯"],
["30 發行與商業模式","✘","Steam、手機、主機上架與擴充包不屬於遊戲程式，沒有做"]]);
w("---","","## 1. 開局","","- 先選公司種類，"+(v("BIZ_KEYS.length")+1)+" 種都能直接選，見第 17 節。","- 自訂公司名稱（最多 6 個字）和 "+v("BRAND_COLORS.length")+" 種代表色："+v('BRAND_COLORS.map(function(b){return b.name;}).join("、")')+"。","- 可以選自由經營、劇本，或從「紀錄與排行」開始本週挑戰。","- 「更多設定」可調對手強度、事件頻率、負債寬限、主題季與世界種子。同一個種子、同樣的操作會得到同樣的結果。","- 有過完整紀錄後，可以帶著傳承開局。","");
T(["創辦人背景","優點","缺點"],K(v("START_STYLES")).map(function(k){var s=v("START_STYLES")[k];return [s.name,s.pro,s.con];}));
T(["難度","起始資金"],K(v("DIFFS")).map(function(k){var d=v("DIFFS")[k];return [d.name,$(d.money)];}));
T(["模式","說明"],K(v("MODES")).map(function(k){var d=v("MODES")[k];return [d.name,d.desc];}));
T(["劇本","開局狀況","目標"],v("SCENARIOS").map(function(s){return [s.name,s.d,s.goal];}));
T(["主題季","效果"],v("SEASONS").map(function(s){return [s.name,s.d];}));
w("## 2. 時間","","- 一個月 28 天，一年 12 個月。平日 09:00 上班，12:00～13:00 午餐，週末休息。","- 速度有暫停、1×、2×、4×，也能快轉到明天。下班後和週末會自動加快。","- 每月結算，每季換任務與市場風向，每年換年度目標。","");
w("## 3. 公司階級","");T(["階級","升級條件","升級費","每格土地的月租","貸款額度"],ST.map(function(s,i){return [s.name,req(s.req),s.fee?$(s.fee):"—",$(v("RENT_CELL")[i]),$(s.loan)];}));
w("公司越大越需要管理。**組織能力**來自主管、營運人員、高階主管、制度與研究；**官僚程度**會拖慢所有人的產出。","","**公司定位**（中型企業後選一個，要跟實際作風相符）","");
T(["定位","好處","代價"],K(v("POSI")).map(function(k){var p=v("POSI")[k];return [p.name,p.good,p.bad];}));
w("## 4. 員工與組織","");T(["職位","用途"],K(RO).map(function(k){return [RO[k].name,RO[k].desc];}));
T(["特質","效果"],K(v("TRAITS")).map(function(k){var t=v("TRAITS")[k];return [t.name,t.desc];}));
w("- **個人檔案**：能力、潛力、技能、職涯目標（"+names("GOALS")+"）、興趣、學歷、經歷與同事關係。","- **招募管道**："+names("CH_REC")+"。","- **管理**：加薪、全體加薪、上課、稱讚、股票選擇權、遠端工作、外派、資遣、培養接班人。離職的人會進校友名單，之後可以找回來。","- **名單**：依職位、狀態篩選，依能力、士氣、疲勞等排序，並比較兩個人。","- **主管**：人多的部門要有主管，風格有"+names("MGR_STYLES")+"。部門可以設定目標："+names("DEPT_GOALS")+"。","- **公司文化**：6 個軸（"+names("CULTURE")+"），由工時、福利、制度和你的選擇慢慢形成。","");
T(["管理制度","每人每月","效果"],K(v("PROGRAMS")).map(function(k){var p=v("PROGRAMS")[k];return [p.name,$(p.cost),p.desc];}));
T(["工時","下班"],v("HOURS").map(function(h){return [h.name,v("fmtClock("+h.end+")")];}));w("福利（每人每月）："+v("PERKS").map(function(p){return p.cost?p.name+" $"+p.cost:p.name;}).join("、")+"。","");
w("**自動化**（預設都關，會記錄做了什麼，也能設每月上限）："+K(v("AUTO")).map(function(k){return v("AUTO")[k];}).join("、")+"。","");
w("## 5. 辦公室","","- 開局是一塊 "+v("yardCells()")+" 格的地和一間 "+v("SP.reg.R1.n")+" 格的小工作室。之後自己買地、圍房間、裝門、放辦公桌。","- **建造模式**：圍房間、拉牆、裝門、裝窗、放家具、換地板、搬動、拆除、買地，可以復原。沒有門或走不進去的房間會標紅色警告。","- **新手教學**：一步一步帶你拉第一面牆、放第一張桌子，之後再帶你買第一塊地。","- **座位**：有幾張走得到的辦公桌，就有幾個座位。拆掉桌子，坐在那裡的人會自動換位置。","- **租金和維護**：租金照土地格數收，維護照室內格數和房間設備收，公司越大每格越貴。","- **加蓋**：可以加蓋 2～4 樓，左上角的按鈕切換樓層。樓上的人會從大門走進來，走樓梯或搭電梯上去。","- **以前的存檔**：固定房間自動換成牆、門和桌子，家具自動補齊，座位、位置、效果和租金都不變。","- **房間效果**：看必要家具齊不齊、面積和加分家具，最高 "+v("POW_MAX")*100+"%。面板會寫出怎麼算、還缺什麼。用途可以取消（退三成裝修費），也能跟其他房間對調，每月第一次免費。",
"- **佈局**：共用一面牆，或隔著走道面對面的房間算隔壁。有 "+v("LAYS_KEYS.length")+" 種房間搭配、吵鬧與安靜的房間，以及 "+v("LAY_GRP_KEYS.length")+" 種樓層特色。員工會提出佈局心願。詳細數字在 `建築發展建造.md`。",
"- **公司園區**：成為「"+ST[v("CZ.core.stage")].name+"」後可以買總部旁邊的 "+v("LOT_KEYS.length")+" 塊地，蓋 "+(v("CB_KEYS.length")-1)+" 種大樓和 "+K(v("MARKS")).length+" 選 1 的地標。有 "+v("CL_KEYS.length")+" 種大樓搭配、園區特色、星級、員工進駐和開放參觀。","- 二樓以上要顧電梯載客量，電梯會故障，也能升級。新樓層和大型設施完工時可以辦開幕活動。","- **高樓**：全國企業以後可以蓋 5 樓以上，最高 "+v("FLOORS.length-1")+" 樓。可以把樓層租給 "+K(v("TENANT")).length+" 種租客，選 "+K(v("TROOF")).length+" 種頂樓其中一種。有 "+v("TOWEV.length")+" 件高樓的事、"+v("LIFTEV.length")+" 件電梯裡的小事和 "+v("TSTORY.length")+" 段租客的故事。","- **電梯**：最多 6 台客梯和 1 台貨梯，可以分區、升級、保養、改成消防電梯，也會故障。","- **整棟大樓**：剖面圖看得到每一層在做什麼、哪裡太擠，電梯會上上下下。","- **辦公室分數**：採光、綠化、裝飾、擁擠度、噪音五項加起來滿分 100，總分決定辦公室評級。"+K(v("DECO")).length+" 種裝飾都能自己擺位置，收起來會進倉庫，可以免費再擺。","- **紀錄**：買地、加蓋和重要房間落成會寫進公司史，有專屬的成就，財務也分開列。","");
T(["房間","基礎裝修費","開放階級","最少空間","作用"],v("ROOM_KEYS").filter(function(k){return RM[k].cost;}).map(function(k){var r=RM[k];return [r.name,$(r.cost),ST[r.stage].name,v("RNEED")[k].min[0]+" 格",r.desc];}));
w("**裝飾（"+K(v("DECO")).length+" 種）**："+names("DECO")+"。","","**主題（"+K(v("THEMES")).length+" 種）**："+names("THEMES")+"。","");
w("## 6. 外包案與客戶","");T(["規模","工作點數","期限","會議室"],v("CSIZE").map(function(s){return [s.name,s.pts?s.pts.map(n).join("～"):"—",s.days.join("～")+" 天",s.room?"效果 "+s.room*100+"%":"不需要"];}));
w("- 案子類型："+v("CONTRACT_TYPES.filter(function(t){return !t.biz;})").map(function(t){return t.name;}).join("、")+"。開了事業線還會多 "+v("CONTRACT_TYPES.filter(function(t){return t.biz;}).length")+" 種，見第 17 節。","- 客戶會記得你。每家都有產業、個性（"+names("CLIENT_P")+"）、付款習慣、信任與滿意度，熟客會介紹案子。","- 大型案子要投標：選報價、交期、品質，跟別家公司競爭，會先看到得標機率。","- 合約條件："+names("TERMS")+"。","- 做越多同產業的案子，該產業的經驗越高。產業有："+K(v("INDS")).map(function(k){return v("INDS")[k];}).join("、")+"。","");
JOBDOC();SAGADOC();
w("## 7. 自家產品","");T(["類型","說明","解鎖條件"],K(C).map(function(k){var x=C[k],q=[];if(x.res)q.push("研究「"+resName(x.res)+"」");if(x.stage)q.push(ST[x.stage].name);return [x.name,x.desc,q.join("＋")||"一開始就有"];}));
T(["規模","基本點數","市場潛力","評分加減"],v("PSIZE").map(function(s){return [s.name,n(s.pts),"×"+s.pot,s.score>0?"+"+s.score:s.score];}));
w("- **商業模式**："+names("BMODELS")+"。　**定價**："+names("PRICES")+"。","- **賣點**："+names("SELLS")+"。　**開發方式**："+names("DEVM")+"。　**上市方式**："+names("LAUNCHM")+"。","- **更新**："+names("UPD")+"。","- **指標**：使用者、每月收入、滿意度、留存、付費率、每人月收入、獲客成本、技術債、市占，並可在「組合比較」並排看。","- 產品會經過導入、成長、成熟、衰退；同類太多會互搶使用者，互補的產品會互相加分。","- 技術債太高會當機、流失使用者。失敗的產品會留下經驗，也能分拆成子公司或開放平台給外部開發者。","");
T(["行銷活動","基本費用","立即增加的使用者"],v("CAMPAIGNS").map(function(x){return [x.name,$(x.cost),x.boost?"市場潛力的 "+Math.round(x.boost*100)+"%":"—"];}));
w("## 8. 研究、專利與時代","");K(BR).forEach(function(b){w("**"+BR[b]+"**","");T(["項目","點數","效果","前置研究"],K(RE).filter(function(k){return RE[k].b===b;}).map(function(k){var r=RE[k];return [r.name,n(r.cost),r.desc,(r.need||[]).map(resName).join("、")];}));});
w("- 完成的研究可以申請專利，之後授權收費、提告或公開。後期可以推動產業標準。","- 時代會輪替，改變熱門與退燒的產品："+names("ERAS")+"。","");
w("## 9. 財務與資本","","- 每月收支圖、上月與本月帳目、3／6／12 個月現金流預測（保守、照目前、樂觀）、應收帳款、稅。","- 信用評等影響貸款利率，借款分 25%、50%、100% 額度。","- 投資人有不同性格（"+names("INVT")+"），滿意度太低會要求改變。","- 上市後有股價、分析師預期、每季財報、買回股票、增資、股利與市場派壓力。","- 收購公司前可以做盡職調查。併購類型："+names("MATYPE")+"。併購後有整合壓力。","- 子公司可以選"+v("SUB_AUTO").map(function(x){return x.name;}).join("、")+"，也能增資、獨立上市或出售。","- 可以成立內部創業小組，或投資外部新創。","");
w("## 10. 全球","");T(["國家","市場規模","競爭","稅率","穩定度","喜歡的產品"],K(CO).map(function(k){var x=CO[k];return [x.name,"×"+x.size,x.comp,Math.round(x.tax*100)+"%",Math.round(x.stab*100)+"%",K(x.pref).filter(function(p){return x.pref[p]>1;}).map(function(p){return C[p].name;}).join("、")];}));
T(["城市","特色","人才","薪資","租金","擅長職位"],K(CI).map(function(k){var x=CI[k];return [x.name+"（"+CO[x.c].name+"）",x.type,(x.talent>=0?"+":"")+x.talent,"×"+x.wage,"×"+x.rent,x.clus.roles.map(function(r){return RO[r].name;}).join("、")];}));
T(["進入方式","基本費用","說明"],K(v("ENTRY")).map(function(k){var x=v("ENTRY")[k];return [x.name,$(x.cost),x.desc];}));
T(["據點類型","效果"],K(v("SITE_TYPES")).map(function(k){var x=v("SITE_TYPES")[k];return [x.name,x.desc];}));
w("- 地圖圖層：我的市場、市場規模、人才、成本、風險、競爭、供應鏈。地圖輪廓是示意，不是精確國界。","- 據點有當地時間和日夜街景。亞太、歐非、美洲都有據點時，可以全天接力。","");
w("## 11. 市場、對手與大環境","","- 對手有人格，會出新品、降價、挖角、併購。你可以"+names("RACT")+"。","- 景氣："+names("ECON")+"。","- 全球事件："+names("GEV")+"。","- 法規："+names("REGS")+"。合規度太低會被罰，也能改善或遊說。","- 品牌有知名度、好感度、信任度、專業度、精品感、社會形象六項，另有粉絲社群。","- 公關危機："+names("CRISES")+"。","");
T(["供應商","地點","價格","品質","準時","環保"],v("SUPPLIERS").map(function(s){return [s.name,CO[s.c].name,"×"+s.price,"×"+s.q,Math.round(s.rel*100)+"%",Math.round(s.green*100)+"%"];}));
w("生產方式："+names("FACT")+"。運送："+names("LOGIS")+"。庫存："+names("STOCKP")+"。","");
w("## 12. 故事與公司史","");T(["角色","身分","想要的事","交情夠時的幫助"],K(v("CHARS")).map(function(k){var x=v("CHARS")[k];return [x.name,x.role,x.want,v("CHAR_PERK")[k]];}));
w("- 多段故事："+names("CHAINS")+"。","- 隨機事件共 "+evN+" 種，涵蓋員工、資金、產品、對手、海外與節慶。","- 年表會記下大事，買地、加蓋、重要房間落成也有自己的一類，可依類別查看。可以存成歷史書（文字）、年表海報、公司名片、產品海報、據點海報（圖片）和月報表（CSV）。","- 紀念牆收錄傳奇員工，校友名單可以查看離職的同事。","");
w("## 13. 目標、成就與結局","","- 每季 3 個任務、每年 2 個年度目標，另有劇本目標與本週挑戰。","- 總分由十項組成："+v('scoreParts().map(function(x){return x[0];}).join("、")')+"。","");
T(["結局","條件大意"],v("ENDINGS").map(function(e){return [e.name,e.d];}));
w("<details><summary>全部 "+v("ACH.length")+" 個成就</summary>","");T(["成就","條件"],v("ACH").map(function(a){return [a[1],a[3]?"（隱藏成就）":a[2]];}));w("</details>","");
w("## 14. 介面","","- 14 個分頁：總覽、員工、組織、專案、產品、辦公室、研發、財務、市場、商戰、目標、全球、集團、公司史。","- 顧問提醒會說明原因、好處和優先程度，並直接帶你過去處理。","- 新手提示在第一次遇到該功能時才出現，可以關掉或重看。","- 設定：文字大小四段、色盲友善、加強對比、減少動畫、低效能模式、音效文字提示。","- 有手機和平板版面。","");
T(["操作","功能"],[["空白鍵","暫停或繼續"],["1／2／3","切換 1×／2×／4×"],["/","搜尋員工、產品、客戶、國家、研究與分頁"],["[ 和 ]","切換分頁"],["Esc","關閉視窗"],["拖曳、滾輪、雙指","移動與縮放"],["B","建造模式。R 轉向、Ctrl+Z 復原、Ctrl+Y 重做、Esc 取消"],["點地圖上的位置","鏡頭移過去並放大；按「全區」回到整層"]]);
w("## 15. 畫面與聲音","","- 全部是程式畫的像素風。每種家具都有自己的圖，擺在哪裡就畫在哪裡。","- 戶外有四季、下雨與颱風等天氣、聖誕與春節布置，主題會改變走廊與大廳。","- 員工會上下班、吃午餐、休息，只有目前樓層的人會畫出來。","- 音樂是即時合成，會隨階級、日夜、時代與公司狀況變化。","- 拍照模式會藏起介面，照片可以存檔。","");
w("**聲音**：全部用程式即時合成，沒有音檔。","","- **接案**："+Object.keys(v("SND_JOB_CUE")).map(function(k){return v("SND_JOB_CUE")[k].replace("♪ ","");}).join("、")+"，各有自己的聲音。","- **公司**："+(v("BIZ_KEYS.length")+1)+" 種公司各有招牌聲（選公司、開張、升級）、短音效（有事要決定、做完案子）和上班時的聲音，例如工地敲打、出菜鈴、學校鐘聲。","- **環境音**：雨、風、打雷、鳥叫、蟲鳴、打字、滑鼠、腳步、開門、電梯、說話。看畫面上有誰才有聲音，鏡頭越近，屋裡越清楚、外面越小聲。暫停或開視窗時，辦公室會安靜下來。","- 設定裡可以分開調音樂、音效、環境音。快轉時只播重要的聲音，很多事同時發生會排隊播。","");
/* ---------- 商戰 ---------- */
w("## 16. 商戰與全球排名","","從小鎮一路打到世界第一。商戰是市場競爭，不是員工打架；完全不打也能正常經營。","","### 規劃書對照","");
T(["規劃章節","狀態","說明"],[
["1～3 定位與原則","✔","實力重要但策略能逆轉、獎勵遞減防止刷弱對手、輸了可以復仇"],
["4 地理階梯","✔",(v("WLV.length")-1)+" 個層級、"+v("WREG_KEYS.length")+" 個地區、晉級條件與晉級好處"],
["5 地位與稱號","✔","地位值、地區排名、"+v("WTITLE.length")+" 個稱號"],
["6 商戰地圖","✔","像素地圖、縮放、版圖染色、每月收益與維護費、相鄰加成"],
["7、8 對手與情報","✔",v("WPERS_KEYS.length")+" 種人格、對手會成長、挑戰列表、情報"],
["9 商戰類型","✔",v("WTYPE_KEYS.length")+" 種"],
["10、11 準備與回合","✔","預算、團隊、產品、戰前行動、3～6 回合、自動指揮"],
["12 策略與克制","✔",v("WMAIN_KEYS.length")+" 種主要策略、"+v("WSUP_KEYS.length")+" 種支援策略、流派克制、公司商戰風格"],
["13～15 部門、產品、資金","✔","職位、房間、產品評分、品牌、現金都算進戰力；員工會累，也會成長"],
["16～18 結算、獎勵、失敗","✔","6 種勝負等級、輸贏原因、"+K(v("WREW")).length+" 種獎勵、撤退、復仇、東山再起"],
["19 守擂","✔","對手會來挑戰，可以布置防守、迎戰、談判或撤退"],
["20 聯盟","✔",K(v("WALLY")).length+" 種聯盟、"+K(v("WPROXY")).length+" 種借力打力"],
["21 產業戰與混戰","✔","產業戰、"+K(v("WMEL")).length+" 種多公司混戰、標準制定"],
["22 全球第一","✔","全球排名表、六階段王座戰、登頂後守王座"],
["23 賽季與傳奇對手","✔",K(v("WCUP")).length+" 種賽季、"+K(v("WFMT")).length+" 種賽制、"+K(v("WLEG")).length+" 位傳奇對手"],
["24、25 事件與對手決策","✔",v("WEV_KEYS.length")+" 種戰中轉折、宿敵、對手會記住你常用的招"],
["26 平衡","✔","勝率評估、模擬測試"],
["27、28 介面與演出","◐","地圖、戰況、結算、新聞、音樂都有。辦公室演出是開會聚集和彩帶，沒有為每種商戰各做一套動作"],
["29、30 整合與存檔","✔","財務、研究、辦公室、成就、年表、裝飾都接上；舊存檔會自動補上商戰資料"],
["31 開發階段","◐","四個階段都做了，只有線上的非同步排行榜沒做，因為遊戲沒有伺服器"],
["32～36 驗收與附錄","✔","附錄列的策略、稱號和 21 個成就都有"]]);
w("### 層級","");T(["層級","贏了的稱號","守門對手","回合","標準預算","晉級好處"],v("WLV").slice(1).map(function(x){return [x.name,x.title,x.boss,x.rd,$(x.cost),x.perk];}));
w("### 商戰類型","");T(["類型","開放層級","內容","贏了","輸了"],v("WTYPE_KEYS").map(function(k){var x=v("WTYPE")[k];return [x.name,x.lv,x.d,x.win,x.lose];}));
w("### 主要策略","");T(["策略","流派","效果與代價"],v("WMAIN_KEYS").map(function(k){var x=v("WMAIN")[k];return [x.name,v("WSCH")[x.s],x.d+(x.after?"，"+x.after:"")];}));
T(["支援策略","效果"],v("WSUP_KEYS").map(function(k){var x=v("WSUP")[k];return [x.name,x.d];}));
T(["流派","剋制"],v("WSCH_KEYS").map(function(k){return [v("WSCH")[k],v("WBEAT")[k].map(function(x){return v("WSCH")[x];}).join("、")];}));
w("### 對手人格","");T(["人格","拿手","弱點"],v("WPERS_KEYS").map(function(k){var x=v("WPERS")[k];return [x.name,x.d,x.bad];}));
T(["傳奇對手","來歷","獎勵"],K(v("WLEG")).map(function(k){var x=v("WLEG")[k];return [x.name,x.d,x.rw];}));
w("- **勝利獎勵**："+names("WREW")+"。","- **賽季**："+names("WCUP")+"。賽制有"+names("WFMT")+"。","- **聯盟**："+names("WALLY")+"。　**借力打力**："+names("WPROXY")+"。","- **防守**："+names("WDEF")+"。　**東山再起**："+names("WCOME")+"。","- **稱號**："+v('WTITLE.map(function(x){return x[1];}).join("、")')+"。","- **朋友的公司**：收到名片後，可以把它加進來當商戰對手。","");
BIZDOC();
BIGDOC();
w("## 18. 存檔、分享與模組","","- 每天自動存檔，另外保留月初和年初各一份，以及 5 個手動欄位。可以匯出、匯入。","- 1.0 的存檔會自動升級。存檔損壞時不會影響目前的遊戲，並提示改讀其他自動存檔。","- **分享碼**：公司名片、每週成績、模組都能變成一段文字給朋友。收到名片後可以參訪、比較，並一年合作一次。分享碼不含個人資料。","- **模組**：在遊戲裡的編輯器修改範本（JSON 文字）就能新增內容，儲存前會檢查格式與數值。模組只有資料，不會執行程式；使用模組的成績會分開排行。","- **文字包**：可以匯出名稱與說明，改寫後再貼回來。","");
w("## 19. 已知限制","","- 沒有伺服器，所以沒有線上排行榜、雲端存檔、帳號或即時多人。","- 排行和分享碼的檢查只能擋住不小心改到，擋不住刻意作弊。","- 朋友的公司可以用名片變成商戰對手，但那是名片當時的數值，不是跟真人即時對打。","- 商戰勝率只用電腦玩家測過。玩得好的電腦玩家大約第 5～6 年可以登上世界王座，亂玩的會停在中段。","- 12 種新公司後期賺得比軟體設計少很多：電腦玩家第 3 年的估值大約是軟體公司的一成到九成，第 5 年剩 3%～22%，最低的是企業顧問。","- 網紅公司起步最難：電腦玩家玩兩年，大約一成的局會倒閉。","- 內建文字只有繁體中文。文字包能改名稱與說明，但不包含事件內文和按鈕。","- 數值用電腦玩家模擬調整過，還沒有真人長時間試玩。","- 模擬的電腦玩家在第 5～6 年可以到「全球集團」或「產業領袖」。「傳奇企業」要經營滿 10 年並蓋好公司博物館。模擬大多停在「產業領袖」；七項條件已分開確認都達得到，但還沒有完整走過一次。","");
w("## 20. 檔案與工具","");
T(["檔案","內容"],[["`js/data-ai2.js`、`js/data-ai3.js`、`js/sys-ai2.js`、`js/ui-ai2.js`","AI 公司的專屬框架：單價、研發、基準榜、用語表、規則、三個專屬分頁和頂列"],["`js/data-ai4.js`、`js/sys-ai3.js`、`js/ui-ai3.js`","模型工坊：取名和版本、規格、資料混搭、訓練和損失曲線、評測報告、故事裡的模型名"],["`js/cfg-core.js`","行業設定檔：格式說明、裝進遊戲、檢查"],["`js/cfg-inn.js`、`js/cfg-food.js`、`js/cfg-farm.js`、`js/cfg-ind.js`","旅宿、餐飲、農場的設定檔，和裝進遊戲的程式"],["`js/sys-ind.js`、`js/sys-inn2.js`、`js/sys-food2.js`、`js/sys-farm2.js`","三個行業的新規則（只給新開的公司）"],["`js/sys-shop.js`、`js/ui-shop.js`","開局小店和接手教學（店的內容在設定檔的 start.shop）"],["`js/data-inn.js`、`js/sys-inn3.js`、`js/ui-inn.js`","旅宿的三個專屬分頁"],["`js/sys-inn4.js`、`js/ui-inn2.js`","旅宿的員工上限、團體訂單、對帳表、家具清單"],["`js/data-inn2.js`、`js/sys-inn5.js`、`js/ui-inn3.js`","旅宿的用語表；文化、招募、成就、結局、分館的規則；換字和創辦人的畫面"],["`js/data-inn3.js`、`js/sys-inn6.js`、`js/ui-inn4.js`","旅宿的競爭（搶客人）和班表：數字、規則、畫面"],["`js/data-ff.js`、`js/data-ff2.js`、`js/sys-ff.js`、`js/sys-ff2.js`、`js/ui-ff.js`","餐飲和農場的專屬分頁：資料、用語表、規則、畫面"],["`js/ui-ind.js`、`js/pixel-ind.js`","三個行業的畫面、教學和像素圖"],["`js/cfg-soft.js`","軟體設計的設定檔：職位、空間、家具、案子、產品、事件、指標、成長階段、教學"],["`js/ui-cfg.js`","指標面板"],["`js/data.js`、`js/data2.js`","共用的數值與資料表（1.0、2.0）"],["`js/core.js`、`js/events.js`","基本規則與事件"],["`js/sys-core.js`","舊存檔升級、員工、組織、產品、研究、專利、樓層"],["`js/data-tower.js`、`js/sys-tower.js`、`js/sys-lift.js`","高樓、出租、頂樓和電梯的資料與規則"],["`js/data-real.js`、`js/sys-real.js`、`js/sys-real2.js`、`js/ui-real.js`","更像現實：各行業的花費、這個月的帳、行情、收不到的尾款、軟體驗收與保固"],["`js/pixel-tower.js`、`js/ui-tower.js`","高樓的圖、剖面圖和視窗"],["`js/sys-world.js`","景氣、市場、據點、投資人、股市、併購、對手、供應鏈"],["`js/sys-story.js`","角色、故事、成就、結局、劇本、模組、分享碼"],["`js/data-war.js`、`js/sys-war.js`","商戰資料表、商戰規則"],["`js/sys-layout.js`、`js/ui-layout.js`","房間佈局、電梯、開幕、倉庫"],["`js/build-core.js`、`js/sys-space.js`","牆、房間偵測、走路；土地、租金維護、座位、舊存檔轉換"],["`js/data-furn.js`、`js/sys-furn.js`","家具、地板、房間需求表；房間效果、採光、辦公室分數"],["`js/sys-stairs.js`、`js/sys-grow.js`","樓梯和電梯；擴建的公司史、財務分類、成就"],["`js/ui-build.js`、`js/ui-furn.js`、`js/ui-tutor.js`、`css/build-mode.css`","建造模式、家具清單、新手教學"],["`js/pixel-build.js`、`js/pixel-space.js`、`js/pixel-furn.js`、`js/pixel-yard.js`","牆、地板、家具和戶外的畫面"],["`js/sys-campus.js`、`js/ui-campus.js`、`js/pixel-campus.js`、`css/campus.css`","公司園區的規則、地圖與面板、大樓的圖"],["`js/ui-war.js`、`css/war.css`","商戰分頁、版圖地圖與戰況畫面"],["`js/data-saga.js`、`js/sys-saga.js`、`js/ui-saga.js`","行業故事："+(v("BIZ_KEYS.length")+1)+" 條故事的文字；規則、結局的好處、存檔；畫面"],["`js/data-snd.js`、`js/sound.js`","音效資料；什麼時候播、環境音"],["`js/save.js`、`js/audio.js`、`js/main.js`","存檔、聲音、主迴圈"],["`js/ui.js`、`js/ui-plus.js`","主要介面與各分頁"],["`js/ui-world.js`、`js/ui-more.js`","世界地圖；公司史、開局、設定、搜尋、分享"],["`js/office.js`、`js/pixel*.js`","地圖操作與像素畫面"],["`css/plus.css`","2.0 新介面的樣式"],["`js/data-biz.js`","公司種類、事業案子、專用房間和家具的資料"],["`js/data-new4.js`、`js/sys-farm.js`、`js/sys-ship.js`、`js/sys-vet.js`、`js/sys-orbit.js`、`js/ui-new4.js`、`js/pixel-new4.js`、`js/data-saga2.js`","農場、物流、寵物醫院、太空：資料；各自的規則；操作畫面；房間和家具的圖；四條故事"],["`js/sys-biz.js`","事業線共用的規則：開線、經驗、負責人、待辦、組合技"],["`js/sys-works.js`、`js/sys-talent.js`、`js/sys-aico.js`","建造、網紅、AI"],["`js/sys-ops.js`、`js/sys-arts.js`","活動、餐飲、電商、教育、旅宿；顧問、影視、資安、電競"],["`js/data-job.js`、`js/sys-job.js`、`js/ui-job.js`","接案玩法：比稿、需求變更、急件、沒說出口的需求、連載客戶的文字、規則、畫面"],["`js/sys-kit.js`、`js/ui-kit.js`","大更新共用的底：事件卡、效果、紀念品、存檔"],["`js/data-xmas.js`、`js/sys-xmas.js`、`js/ui-xmas.js`、`js/pixel-xmas.js`、`css/xmas.css`","聖誕節"],["`js/data-ipo.js`、`js/sys-ipo.js`、`js/ui-ipo.js`","上市、股票、董事會、經營權"],["`js/data-pol.js`、`js/sys-pol.js`、`js/ui-pol.js`","政策和抗議"],["`js/data-rival.js`、`js/sys-rival.js`、`js/ui-rival.js`","行業對手"],["`js/data-dis.js`、`js/sys-dis.js`、`js/ui-dis.js`","天災"],["`js/data-new8.js`、`js/sys-house.js`、`js/sys-music.js`、`js/sys-tour.js`、`js/sys-toy.js`、`js/ui-new8.js`、`js/pixel-new8.js`、`js/data-saga3.js`","房屋仲介、音樂唱片、旅行社、玩具工廠：資料；各自的規則；畫面；圖；故事"],["`js/data-guide.js`、`js/ui-guide.js`","遊戲內的玩法說明：文字；畫面"],["`js/sys-seat.js`、`js/ui-seat.js`","員工自動入座：規則；畫面"],["`js/data-pack.js`、`js/sys-pack.js`、`js/ui-pack.js`","整包案、分潤、轉包、合作、公益案、作品牆"],["`js/data-draw.js`、`js/sys-draw.js`、`js/ui-draw.js`","圖紙模式、標案、海外工程、夜市和重建、旅宿的客房設計和分館"],["`js/data-team.js`、`js/sys-team.js`、`js/ui-team.js`","網紅團體、周邊、盛典、海外出道，AI 檢查點，餐飲聯名，紀錄片和海報，電競比賽畫面"],["`js/data-scen8.js`、`js/sys-scen8.js`、`js/ui-scen8.js`","8 種新背景、7 個新劇本、4 個新結局、時代變冷"],["`js/data-long.js`、`js/sys-long.js`、`js/ui-long.js`","年度主題、大時代、後期的事、王朝、新劇本和結局"],["`js/pixel-big.js`","抗議、天災和紀念品的圖"],["`js/ui-biz.js`、`js/pixel-biz.js`、`css/biz.css`","「專案 → 事業」的畫面、開局的公司種類、專用房間和家具的圖"]]);
w("| 工具 | 用法 |","|---|---|","| 規則測試 | `node tools/test.js`（可加組別，例如 `node tools/test.js save`） |","| 建造測試 | `node tools/test-build.js` |","| 平衡模擬 | `node tools/sim.js 局數 年數 難度 背景 策略`，策略有 "+vm.runInContext(fs.readFileSync(path.join(__dirname,"bot.js"),"utf8")+';Object.keys(STRATS).join("、")',c)+" |","| 各種公司的平衡模擬 | `node tools/simbiz.js 局數 年數 公司種類 難度` |","| 更新這份文件 | `node tools/doc.js` |","");
/* ---------- 接案玩法 ---------- */
function JOBDOC(){
  var P=v("PDIR"),R=v("RUSH"),pc=function(x){return Math.round(x*100)+"%";};
  w("### 接案玩法","","- **比稿**：中型以上大約三成的案子要先提案，小案子偶爾也會。完成 3 件案子以後才會遇到，信任 70 以上的客戶不用比。看業務打聽到的線索，猜客戶喜歡哪個方向；花一點錢先拜訪，可以多聽到一條明確的線索。猜中的話最容易選上，報酬比一般案子多兩成；沒選上不用付錢。客戶的喜好會記住，下次遇到會提醒你。","");
  T(["提案方向","說明","效果"],v("PDIR_K").map(function(k){return [P[k].name,P[k].desc,P[k].sub];}));
  w("- **需求變更**：做到一半，客戶可能想多做、少做或提早（"+v("CHGS.length")+" 種情況）。可以收費改、免費改，或照合約。不想一直被問，可以在「專案」設定："+K(v("CHG_RULE")).map(function(k){return v("CHG_RULE")[k];}).join("、")+"。三天沒回答，會用第一個做法。",
    "- **急件**：報酬 ×"+R.pay+"，"+R.days+" 個上班日內要做完（週末不算），遲到每天多扣 "+pc(R.late)+"。接了會排到最前面並開始趕工：速度 +"+pc(R.sp-1)+"，做的人每天多累 "+R.fat+"，可以隨時停。建造、活動、顧問的案子沒有急件。",
    "- **沒說出口的需求**：客戶有時候有話沒說完（"+v("HIDS.length")+" 種）。業務能力越高、信任越高，越問得出來；差一點的話，可以請他吃飯再問。做進去工作量 +"+pc(v("HID_W"))+"，品質夠好就多拿 "+pc(v("HID_PAY"))+"。",
    "- **連載客戶**：同一位客戶會回來四次，故事會繼續，中間會問你一次意見，結局跟著你的回答走。三次沒接或沒做好，故事就停在那裡。走完會變成簽維護合約的老客戶。故事可以在「專案 → 客戶」回顧。",
    "- 需求變更、沒說出口的需求，一週最多跳出來問 2 次，公司大了或開了事業就只有 1 次。","");
  w("**"+v("SERIAL.length")+" 個連載故事**："+v("SERIAL.map(function(D){return D.name;})").join("、")+"。","");
}
/* ---------- 行業故事 ---------- */
function SAGADOC(){
  var S=v("SAGA"),PK=function(E){return v("sagaPkText")(E);};
  w("### 行業故事","","每一種公司都有一條自己的故事，共 "+K(S).length+" 條。每條 5 幕，最後是 3 種結局之一。","",
    "- 開張大約 "+v("SAGA_GAP[0]")+" 天後開始，最快大約半年走完。軟體公司也有自己的一條；加開別種事業，那一行的故事也會開始，同時最多走 "+v("SAGA_ACT")+" 條。",
    "- 前四幕各有 3 個選項，信任分別 +2、+1、+0。讓人信任的做法通常比較花錢，賺錢的做法信任不會增加。選項的位置每一幕不一樣。",
    "- 兩幕之間做完指定數量的案子，信任再 +1。沒做完也會繼續，只是比較晚。",
    "- 信任 "+v("SAGA_T")+" 以上，結局看第五幕怎麼選；不到的話會走到第三種結局，也有小小的好處。",
    "- 結局的好處一直有效，要那條事業線還開著。有些結局，故事裡的人會來應徵。",
    "- 進度在「專案 → 事業」和「公司史 → 角色」，隨時可以回顧。收掉事業線，故事停在原地，重新開會接下去。","");
  T(["公司","故事","主角","三種結局","結局的好處"],K(S).map(function(k){var E=S[k].ends;return [v("sagaName")(k),S[k].name,S[k].who+"（"+S[k].role+"）",[E.a,E.b,E.c].map(function(e){return e.t;}).join("／"),[E.a,E.b,E.c].map(PK).join("／")];}));
}
/* ---------- 聖誕超級大更新：聖誕節、上市、政策、抗議、對手、天災、上市後的十年 ---------- */
function BIGDOC(){
  function bz(l){return l.map(function(k){return k==="soft"?"軟體設計":v("BIZ")[k].name;}).join("、");}
  w("## 17-2. 聖誕超級大更新","","### 聖誕節","","每年 12 月。左邊「總覽」會多出聖誕的分頁。","","- **聖誕月曆**：24 格，每天可以打開一格。","- **聖誕市集**："+v("XSTALL_KEYS.length")+" 種攤位，自己訂價和派人。","- **聖誕派對**："+K(v("XTHEMES")).length+" 種主題、"+K(v("XPROGS")).length+" 種節目。","- **交換禮物**："+v("XGIFT.length")+" 種禮物，送錯會有點尷尬。","- **限定案子**："+(v("BIZ_KEYS.length")+1)+" 種公司各一件。","- **神秘客戶 N.P. 物流**：每年一封信，一共 5 封。","- **平安夜小故事**："+(v("BIZ_KEYS.length")+1)+" 種公司各一篇。","- **雪球大戰**：跟對手打雪球，猜對方的動作。","");
  w("### 上市","","成為大型企業以後，可以選要不要上市。要上市得走 6 步：選承銷商、查帳、說明書、路演、定價、敲鐘。不上市也能一直玩下去。畫面在「財務 → 股市」。","");
  T(["承銷商","特色"],v("IPO_UWK").map(function(k){var x=v("IPO_UW")[k];return [x.n,x.t];}));
  w("- **敲鐘的人**："+K(v("IPO_BELL")).map(function(k){return v("IPO_BELL")[k].n;}).join("、")+"，每一種的好處不同。","- **股價**：看公司實力、心情和每季財測。做到說過的話會漲，說太滿會跌。","- **董事會**："+v("DIR_KEYS.length")+" 位候選人選 5 位。大量資遣、賣子公司、大型收購和下市要他們投票。","- **股東大會**：每年 3 月，"+v("PROP_KEYS.length")+" 種提案、"+v("GIFTS.length")+" 種紀念品。","- **股市事件**："+v("SEV_KEYS.length")+" 種。","- **買別家的股票**：買到 5% 要公開，20% 有一席董事，51% 變成子公司。","- **經營權大戰**：你的股份太少、股東又不滿意的時候，會有人來搶公司。一共 6 週，輸了還可以搶回來。","- **下市**：可以自己買回全部股份。股價一直太低，也會被交易所下市。","");
  w("### 公司政策","","「組織 → 政策」，10 項，每項三種做法。改了以後要一段時間才會生效。","");
  T(["政策","做法一","做法二","做法三"],v("POL_KEYS").map(function(k){var x=v("POL")[k];return [x.n].concat(x.o.map(function(a){return a[0]+(a[1]?"（"+a[1]+"）":"");}));}));
  w("### 抗議","","六種人會看你的政策："+v("POLG_KEYS").map(function(k){return v("POLG")[k].name;}).join("、")+"。對他們好就不會有抗議；一直忽略，會從連署走到上街和罷工。可以談判、送熱茶、改政策。一共 "+v("PROT.length")+" 種。","");
  T(["抗議","誰","哪種公司"],v("PROT").map(function(q){return [q.t,v("POLG")[q.g].name,q.biz?bz([].concat(q.biz)):"全部"];}));
  w("### 競爭對手","","除了原本的 5 家主要對手，市場上還會有很多行業對手，最多 45 家。它們會開業、長大、上市、合併、倒閉，也會記得你對它們做過的事。畫面在「市場 → 對手」。","","- **對手會做的事**："+v("RACT_KEYS.length")+" 種。","");
  w("### 天災","","大約五年一次，只影響某些行業。每次有三個決定：先顧人、先顧錢、先顧信用。損失有上限，不會因為天災倒閉。「市場 → 風險」可以做準備，也可以整個關掉。","");
  T(["天災","受影響","反而變忙","幾天前知道"],v("DIS_KEYS").map(function(k){var x=v("DIS")[k];return [x.n,bz(x.hit),bz(x.good),x.warn||"沒有預警"];}));
  T(["平常的準備","效果"],v("DPREP_KEYS").map(function(k){var x=v("DPREP")[k];return [x.n,x.t];}));
  w("### 上市後的十年","","上市集團以後（不上市就是大型集團），每年 1 月抽 3 個主題讓你選 1 個。做到有永久的好處，沒做到不會扣分。進度在「目標」。","");
  T(["年度主題","目標","做到之後"],v("YTH_KEYS").map(function(k){var x=v("YTH")[k];return [x.n,x.g,x.r];}));
  w("**大時代**：每一局會遇到 4 個，每個大約兩年，有開頭、轉折和結果。","");T(["大時代","三種開頭"],v("CHAP_KEYS").map(function(k){var x=v("CHAP")[k];return [x.n,x.a[2].map(function(c){return c[0];}).join("／")];}));
  w("**後期的事**：第 4 年以後，一共 "+v("LATE.length")+" 件，每件兩種選擇。","");var lg={};v("LATE").forEach(function(e){(lg[e[1]]=lg[e[1]]||[]).push(e[2]);});T(["種類","事件"],K(lg).map(function(k){return [k,lg[k].join("、")];}));
  w("**王朝模式**：成為傳奇企業以後，每年可以多加一條規則，最多 10 級。","");T(["等級","規則"],v("DYN").map(function(d,i){return [i+1,d[0]];}));
}
/* ---------- 公司種類與事業線 ---------- */
function BIZDOC(){
  var B=v("BIZ"),BK=v("BIZ_KEYS"),S0=v("CO_SOFT"),HD=v("BIZ_HARD"),CT=v("CONTRACT_TYPES"),RMs=v("ROOMS"),PLAY={
    build:"工程分成好幾道工序，室外的要看天氣。每件選報價方式、材料和工班，還要顧工地安全。4 級可以自己蓋來賣，選要預售多少。新建物要等執照，工序可以包給下包商，土地可以先買著放",
    talent:"藝人不算員工。每週排三格行程：拍片、直播、業配、合作、上課、休息、見面會。要顧心力、信任和風險，炎上時選怎麼回應。拍片要花錢，紅了以後需要專屬剪輯，也能出聯名商品",
    aico:"算力分給客戶、訓練、研究。案子交付前決定測多久，上線後每月收費。可以租模型，也可以自己練；市場一直進步，舊模型會被追過。收費分固定、照用量、保底加用量，客戶會越用越多",
    event:"每場有 10 格預算，分到 5 個箱子。做完就開場，當天要過 5 關，每關都能選怎麼處理。戶外場怕下雨。3 級起可以自己主辦，票會慢慢賣。場地和保險可以選，戶外大場要辦路權",
    food:"開店、排菜單、研發新菜。展店太快品質會掉。2 級起可以開放加盟。每家店各自算營業額、食材、抽成、店租和人事，生意不好真的會賠，可以談租約或收店",
    shop:"一年六個檔期。每種商品決定進多少、賣多少錢、廣告做多大。要付抽成、運費和退貨，賣不完要出清；冷門的檔期會賠",
    consult:"客戶說的通常不是真正的原因。去五個地方查線索，再下判斷；次數有限。收費可以選固定、照成果或照時間。之後能陪客戶改 8 週，做出成功案例；3 級起會有客戶請你長期駐點",
    film:"選規模、題材和出資方式，拍完看票房，結果從慘賠到現象級都有。同一時間拍一部。可以選卡司，也能不上戲院直接賣給串流",
    cyber:"每月收費的客戶越多，越需要人待命。出事時要選快一點，還是穩一點。平常把時間分給監控、補漏洞、教客戶；每位客戶有安全分數",
    edu:"開班、選科目和人數，教材會過時。口碑好就招得滿，畢業生會回來應徵。先招生兩週再上課，人太少會賠，可以合班或取消；教得好會有人續報",
    esport:"一年兩季，1 月和 7 月開打。每週選練習方式，比賽前選戰術，三種戰術互相剋。可以請教練、在轉會期買賣選手，選手會受傷也會變老",
    inn:"蓋房間、升級、訂價。12 個月的淡旺季不同，天氣和評價也有影響。訂房網站會抽成，可以接旅行團、提供早餐；裝修時有些房間不能住",
    farm:"每塊田選作物，作物有季節、怕雨怕冷。熟了可以現在收，也可以等行情漲、放冷藏庫。同一種種太多土壤會累，要種毛豆或休耕。可以選種法，也能簽契作或自己賣",
    ship:"買六種車、排九條路線。準時就走會空車，裝滿才走會遲到。準時的路線客人越來越多。車會磨損、會拋錨，油價會變，雙十一貨會爆量",
    vet:"候診室滿的時候，看樣子決定先救誰，最急的不一定最吵。重病的動物會住院，每週看牠好了沒有。可以開夜間急診、買設備。老朋友會慢慢變老",
    space:"造火箭、裝客戶的東西、做測試，再決定今天要不要發射。畫面上的成功率沒有算進還沒找到的問題。天氣會影響，失敗會學到更多。3 級起可以有自己的衛星，5 級可以去月球",
    realty:"客人說的話和真正想要的常常不一樣，從手上的房子挑一間帶他去看，沒看上也會多一條線索。還要顧議價、屋況、代管和幫建商賣新房子",
    music:"每週錄出試聽帶，大家聽完猜哪一首會紅。選宣傳方式發單曲，紅的歌會慢慢退燒，湊滿可以出專輯、開演唱會",
    tour:"排四天的行程，太趕客人會累，排太少會無聊。選給誰參加、訂多少錢，派遊覽車每週出團，路上會有人走丟、下雨、遊覽車拋錨",
    toy:"選種類、主題和特色設計玩具，先請小朋友試玩。三站產線有一站卡住就全部變慢，品檢太鬆會被退貨，耶誕節賣得最好"};
  BK.forEach(function(k){if(!PLAY[k])throw new Error("沒有說明的公司種類："+k);});
  function role(l){var m={},r=[];l.forEach(function(x){if(!m[x])r.push(x);m[x]=(m[x]||0)+1;});return r.map(function(x){return RO[x].name+(m[x]>1?" ×"+m[x]:"");}).join("、");}
  w("## 17. 公司種類與事業線","","創立公司時選主業，"+(BK.length+1)+" 種都能直接選。長大後可以加開別的，最多 8 條。軟體的案子和產品，每一種公司都能做。畫面在「專案 → 事業」。","");
  T(["公司種類","開局團隊","標準資金","一開始就有","第一個目標","難度"],[[S0.name,"看創辦人背景",$(v("DIFFS.normal.money")),S0.start,S0.goal,HD[S0.hard]]].concat(BK.map(function(k){var b=B[k];return [b.name,role(b.team),$(v("DIFFS.normal.money")+b.money),b.start,b.goal,HD[b.hard]];})));
  w("### 每一行在玩什麼","");T(["事業","玩法","5 個等級","5 級二選一的專精","之後加開的條件"],BK.map(function(k){var b=B[k];return [b.name,PLAY[k],b.lv.join(" → "),K(b.spec).map(function(s){return b.spec[s][0]+"（"+b.spec[s][1]+"）";}).join("、"),ST[b.min].name];}));
  var CG=v("COGUIDE"),GA=v("GUIDE_ALL");
  w("### 每一行的詳細玩法","","遊戲裡也看得到：開局選公司時按「玩法說明」，開業後在「專案 → 事業」最下面。「幾級」是事業要升到幾級才會出現。","");
  ["soft"].concat(BK).forEach(function(k){var g=CG[k];w("#### "+(k==="soft"?S0.name:B[k].name),"","**一輪怎麼玩**："+g.flow.join(" → "),"");T(["玩法","說明","幾級"],g.l.map(function(x){return [x[0],x[1],x[2]||1];}));w("**提醒**："+g.tip.join(""),"");});
  w("### 每一種公司都有的玩法","");T(["玩法","說明"],GA.map(function(x){return [x[0],x[1]];}));
  w("### 整包案","","一位客戶把整件事交給你，照順序做。自己沒有的那一段可以轉包。","");T(["整包案","客戶","順序"],v("PACKS").map(function(P){return [P.n,P.who,P.s.map(function(x){return x[1]+"（"+(x[0]==="soft"?"軟體":B[x[0]].name)+"）";}).join(" → ")];}));
  w("### 圖紙委託","","建造 2 級以後會有人拿空地來，一共 "+v("DRB.length")+" 種。","","評分看：房間大小、家具、窗戶和安靜、動線、預算。也可以交給設計師畫。","");
  var CR=v("CROP"),VE=v("VEH"),RO2=v("ROUTE"),RZ=v("RSZ"),SO=v("SCOWN"),EQ=v("VTEQ");
  w("### 農場、物流、寵物醫院、太空的數字","","錢都是 1 級公司、標準難度的數字，公司越大會跟著變大。","");
  T(["作物","幾天熟","可以種的月份","事業幾級","收成後土壤","特色"],K(CR).map(function(k){var x=CR[k];return [x.n,x.d,x.mo.length===12?"整年":x.mo.join("、"),x.lv,(x.so>0?"+":"")+x.so,x.t];}));
  T(["車","價錢","一天載幾件","每月固定花費","事業幾級"],K(VE).map(function(k){var x=VE[k];return [x.n,$(x.c),x.cap,$(x.run),x.lv];}));
  T(["路線","一天幾件","一件多少","事業幾級","特色"],K(RO2).map(function(k){var x=RO2[k];return [x.n,x.dem,"$"+x.fee,x.lv,x.d];}));
  T(["獸醫設備","價錢","事業幾級","說明"],K(EQ).map(function(k){var x=EQ[k];return [x.n,$(x.c),x.lv,x.d];}));
  T(["火箭","零件","可以載多重","基本成功率","事業幾級"],K(RZ).map(function(k){var x=RZ[k];return [x.n,$(x.c),x.cap||"到月球，獎金 "+$(x.win),x.r+"%",x.lv];}));
  T(["自己的衛星","價錢","每月收入","重量"],K(SO).map(function(k){var x=SO[k];return [x.n,$(x.c),$(x.inc),x.w];}));
  w("### 共用規則","","- **事業等級**：累積經驗 "+v("BIZ_XP").slice(1).map(n).join("／")+" 升到 2～5 級。等級越高，案子和玩法越多。主業的經驗 +10%。","- **公司升級**：事業等級可以抵產品數，2～5 級分別抵 "+v("BIZ_LV_PROD").slice(2).join("／")+" 款，所以不做軟體也能一路升級。","- **開辦費**：從 "+$(v("BIZ_FEE[0]"))+" 到 "+$(v("BIZ_FEE[7]"))+"，看公司階級。收掉時退三成，經驗留一半，之後重開比較快。","- **負責人**：可以交給員工管，選保守、平衡或衝刺。收入比自己管少一點，但不用一直點。","- **待辦**：要你決定的事會放在「等你決定」，過期就用第一個做法，不會卡住。","- **景氣和時代**：每一行受影響的程度不同，多開幾條可以分散風險。第三條以後，每多一條全部收入 −4%，請製作人可以抵銷。","- **小事件**：一共 "+v("BIZEV.length")+" 件，只會碰到自己有開的事業。","");
  var FR=v("FREAL"),SK=v("SKIND"),CF=v("CFEE");
  w("### 更像現實的花費","","每一行都有現實中最花錢的那件事。「專案 → 事業」的「這個月的帳」看得到每一筆。標準難度的新遊戲從第 "+v("REAL_FREE")+" 天開始算；輕鬆難度算一半；舊存檔分 "+v("REAL_DAYS")+" 天慢慢加上來。","");
  T(["店型","每月營業額","抽成","店租","店員與水電"],K(FR).map(function(k){var x=FR[k];return [v("FSHOP")[k].name,$(x.r),x.cut?x.who+" "+Math.round(x.cut*100)+"%":"沒有",x.rent?$(x.rent):"沒有",$(x.run)];}));
  T(["商品種類","成本（賣 $100）","退貨","賣不完收回","特色"],K(SK).map(function(k){var x=SK[k];return [x.name,"$"+x.c,Math.round(x.r*100)+"%","$"+x.s,x.d];}));
  T(["顧問收費","結果"],CF.map(function(x){return [x[0],x[1]];}));
  w("- **行情**：食材和廣告每個月會漲跌，颱風後食材變貴，11、12 月廣告最貴。","- **收不到的尾款**：到期時有 "+Math.round(v("DEBT.p")*100)+"% 會說「再等等」。拖第二次，可以慢慢催、打折結清或請法務。輕鬆難度不會發生。","- **被挖角**：名師、顧問和 AI 工程師會收到別家的邀請。","- **軟體案**：中型以上要驗收，品質差的上線後要保固，大型以上可以選照時間算。","- **互相幫忙**：餐飲讓旅宿早餐便宜 25%；網紅讓電商廣告便宜 20%，藝人也能客串電影；建造讓收店少賠一個月店租；電商讓戰隊周邊多賣 25%；AI 讓資安補漏洞更有效。","");
  w("### 事業案子","","一共 "+CT.filter(function(t){return t.biz;}).length+" 種。後面的數字是事業要幾級才接得到，沒寫就是 1 級。","");T(["事業","案子"],BK.map(function(k){return [B[k].name,CT.filter(function(t){return t.biz===k;}).map(function(t){return t.name+(t.lv>1?"（"+t.lv+"）":"");}).join("、")];}));
  w("### 專用房間","","開了對應的事業才蓋得到，大小和家具見 `建築發展建造.md`。","");T(["房間","哪些事業","作用"],v("ROOM_KEYS").filter(function(k){return RMs[k].biz;}).map(function(k){return [RMs[k].name,RMs[k].biz.map(function(b){return B[b].name;}).join("、"),RMs[k].desc];}));
  w("### 組合技","","兩條線都到 3 級就會成立。","");T(["事業","名字","效果"],v("COMBO").map(function(c){return [B[c[0]].name+"＋"+B[c[1]].name,c[2],c[3]];}));
}
var s=o.join("\n");if(/undefined|NaN|\[object/.test(s)){var i=s.search(/undefined|NaN|\[object/);throw new Error("文件有空值："+s.slice(i-120,i+40));}
fs.writeFileSync(path.join(__dirname,"../已完成功能.md"),s.replace(/\n/g,"\r\n"));console.log("寫好了，共 "+o.length+" 行");
