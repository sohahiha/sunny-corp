"use strict";
/* ================= 醫院科別系統：資料（九大系、74 科） =================
   載入順序：cfg-vet.js 之後、cfg-ind.js 之前。這裡只把科別、專科醫師職位、專科空間、
   專科家具、科別案子與指標併進 CFG.vet，cfg-ind.js 會照一般流程裝進遊戲表。
   規則在 sys-hosp.js，畫面在 ui-hosp.js，家具像素在 pixel-hosp.js。
   分階段解鎖（tier）：0 診所、1 地區醫院、2 區域醫院、3 醫學中心。
   每科欄位：id、sys 九大系、name、tier、room 所需空間、dem 每週病人需求基數、
   cap 每位專科醫師每週量能、fee 每位病人平均收入基數、self 自費比例、
   cost 正式開設成本、tags 次專科/特色標籤、src 病人來源、inp 住院比例、op 手術比例、
   lic 需要的證照（醫學中心旗艦科別要醫院評鑑）。 */
var HOSP_SYS=["一、內科系","二、外科系","三、婦幼系","四、五官皮膚系","五、身心復健急重症系","六、牙科系","七、中醫系","八、影像檢驗病理系","九、跨科中心與後勤"];
var HOSP_TIER=["診所","地區醫院","區域醫院","醫學中心"];
/* [id,sys,name,tier,room,dem,cap,fee,self,cost,tags,src,inp,op,lic] */
var HOSP_RAW=[
["gim",0,"一般內科",0,"petroom",26,30,14,.18,3000,"慢性病追蹤、健檢異常追蹤","社區居民、家醫轉介",.02,0],
["fam",0,"家庭醫學科",0,"petroom",30,34,13,.15,3000,"預防保健、疫苗、轉診協調","社區居民、健檢篩檢",.01,0],
["cardio",0,"心臟血管內科",2,"hpcath",20,24,95,.35,28000,"心導管、心臟超音波、心衰竭","急診胸痛、家醫轉介",.08,.25],
["gi",0,"肝膽胃腸科",2,"hpendo",22,26,72,.3,22000,"胃鏡、大腸鏡、腹部超音波、肝炎追蹤","健檢異常、家醫轉介",.04,.18],
["pulm",0,"胸腔內科",2,"hpendo",18,24,64,.22,18000,"支氣管鏡、肺功能、睡眠呼吸中止","咳嗽久治不癒、急診轉介",.06,.08],
["neph",0,"腎臟內科",2,"hpdial",16,20,88,.2,26000,"洗腎、腹膜透析、腎臟超音波","糖尿病轉介、長期洗腎合約",.05,.1],
["endo",0,"新陳代謝暨內分泌科",2,"hpspecclinic",24,30,58,.28,16000,"糖尿病、甲狀腺、減重門診","健檢篩檢、家醫轉介",.02,0],
["hemeonc",0,"血液腫瘤科",2,"hpchemo",14,18,120,.3,30000,"化療、標靶治療、骨髓檢查","病理確診、跨科轉診",.1,.05],
["rheum",0,"過敏免疫風濕科",2,"hpspecclinic",16,22,66,.3,16000,"免疫治療、關節超音波、過敏門診","家醫轉介、皮膚科轉介",.03,0],
["infect",0,"感染科",2,"hpspecclinic",16,24,60,.15,16000,"抗生素管理、疫苗門診、院內感染管制","急診、病房會診",.08,0],
["neuro",0,"神經內科",2,"hpneuro",18,24,68,.25,18000,"腦波、神經傳導、失智評估","家醫轉介、急診中風",.05,0],
["geri",0,"高齡醫學科",2,"hpspecclinic",18,24,54,.2,14000,"周全性評估、多重用藥、衰弱症","社區長者、家屬轉介",.04,0],
["gensurg",1,"一般外科",0,"hpop",16,20,85,.3,12000,"疝氣、膽囊、甲狀腺手術","急診腹痛、門診轉介",.12,.5],
["cvs",1,"心臟血管外科",2,"hpop",10,12,180,.35,45000,"開心手術、主動脈手術、血管繞道","心臟內科轉介、急診",.25,.8],
["thoracic",1,"胸腔外科",2,"hpop",10,12,150,.3,36000,"肺癌手術、食道手術","胸腔內科轉介、健檢發現",.2,.7],
["colorectal",1,"大腸直腸外科",2,"hpop",14,16,130,.3,32000,"大腸癌手術、痔瘡、大腸鏡","健檢篩檢、腸胃科轉介",.15,.6],
["neurosurg",1,"神經外科",2,"hprob",10,12,190,.35,48000,"腦瘤手術、脊椎手術、機器人手術","急診外傷、神經內科轉介",.22,.75],
["ortho",1,"骨科部",1,"hportho",24,28,70,.35,18000,"關節置換、運動傷害、骨折","急診外傷、社區居民",.08,.35],
["uro",1,"泌尿科",2,"hpendo",20,24,76,.4,22000,"攝護腺、結石、膀胱鏡","健檢篩檢、家醫轉介",.06,.3],
["plastic",1,"整形外科",2,"hpaesth",14,16,140,.75,30000,"重建手術、燒傷、美容手術","急診外傷、自費客群",.06,.5],
["breast",1,"乳房外科",2,"hpspecclinic",16,20,84,.45,20000,"乳房超音波、乳癌手術、篩檢","健檢篩檢、婦產科轉介",.05,.3],
["pedsurg",1,"小兒外科",2,"hpop",10,14,110,.25,26000,"小兒疝氣、先天異常矯正","小兒科轉介、急診",.12,.55],
["trauma",1,"創傷科",2,"hptrauma",12,16,105,.15,28000,"大量傷患、外傷手術、急救","急診分流、救護車",.18,.6],
["transplant",1,"移植外科",3,"hptrans",6,8,320,.4,90000,"肝臟移植、腎臟移植、器官捐贈","腎臟科與肝膽科轉介",.4,.9,"hpeval"],
["obgyn",2,"婦產科部",1,"hpdeliv",22,26,78,.45,24000,"產科、婦科、婦科腫瘤、婦女泌尿","社區居民、健檢篩檢",.1,.3],
["peds",2,"小兒科部",1,"hpchild",28,34,42,.18,14000,"一般兒科、小兒心臟、小兒神經、疫苗","社區家庭、學校轉介",.04,0],
["nicu",2,"新生兒科",2,"hpnicu",8,10,150,.2,36000,"新生兒加護、早產兒照護","產房、婦產科轉介",.3,0],
["repro",2,"生殖醫學中心",3,"hpivf",10,12,260,.92,70000,"試管嬰兒、凍卵、人工授精","婦產科轉介、自費客群",.01,.2,"hpeval"],
["ent",3,"耳鼻喉科",1,"hpent",26,32,52,.3,14000,"人工電子耳、鼻內視鏡、聽力檢查","社區居民、家醫轉介",.02,.12],
["ophth",3,"眼科",1,"hpeye",26,32,64,.5,18000,"近視雷射、白內障、視網膜","健檢篩檢、自費客群",.02,.2],
["derm",3,"皮膚科",1,"hpderm",28,36,56,.55,12000,"雷射美容、皮膚腫瘤、過敏","社區居民、自費客群",.01,.05],
["psych",4,"精神科",2,"hppsych",18,24,58,.3,18000,"身心門診、成癮治療、司法鑑定","家醫轉介、急診會診",.08,0],
["rehab",4,"復健科部",1,"hprehabr",22,28,48,.25,12000,"物理治療、職能治療、語言治療","骨科與神經科轉介、術後病人",.03,0],
["emerg",4,"急診醫學科",1,"hper",34,40,66,.12,20000,"檢傷分級、急救、大量傷患","救護車、夜間急診",.1,.05],
["critical",4,"重症醫學科",2,"hpicu",10,12,170,.12,36000,"加護照護、呼吸器、葉克膜","急診與病房轉介",.45,0],
["anes",4,"麻醉科",1,"hpop",14,18,95,.25,18000,"全身麻醉、術前評估、術後止痛","各外科手術排程",.02,.4],
["pain",4,"疼痛科",2,"hppain",16,20,82,.55,20000,"神經阻斷、慢性疼痛、癌症疼痛","骨科與神經科轉介",.01,.15],
["occmed",4,"職業醫學科",2,"hpocc",14,20,60,.45,14000,"勞工健檢、職業病認定、復工評估","企業合約、勞工轉介",.01,0],
["dent",5,"一般牙科",0,"hpdent",26,30,58,.55,10000,"補牙、拔牙、洗牙","社區居民、校園檢查",0,.08],
["peddent",5,"兒童牙科",1,"hpdent",20,24,52,.5,12000,"兒童塗氟、舒眠治療、溝隙封填","社區家庭、校園檢查",0,.03],
["endod",5,"牙髓病科",2,"hpdent",14,16,92,.6,16000,"根管治療、顯微牙髓","一般牙科轉介",0,.05],
["perio",5,"牙周病科",2,"hpdent",16,20,84,.6,16000,"牙周手術、植牙周圍炎","一般牙科轉介",0,.12],
["orthod",5,"齒顎矯正科",2,"hpdent",14,16,150,.95,24000,"隱形矯正、傳統矯正","自費客群、兒童牙科轉介",0,0],
["oms",5,"口腔顎面外科",2,"hpdent",10,12,140,.5,26000,"智齒手術、正顎手術、口腔腫瘤","牙科轉介、急診外傷",.05,.4],
["prostho",5,"贗復補綴科",2,"hpdentlab",14,16,160,.9,24000,"假牙、植牙贗復、全口重建","一般牙科轉介、自費客群",0,.05],
["operd",5,"牙體復形科",2,"hpdent",16,20,88,.65,16000,"美學補綴、瓷牙貼片","一般牙科轉介、自費客群",0,.03],
["specdent",5,"特殊需求者牙科",3,"hpdent",8,10,96,.3,30000,"身心障礙牙科、全身麻醉牙科","社福轉介、跨科會診",.03,.1],
["oralpath",5,"口腔診斷病理科",3,"hppath",8,10,90,.35,28000,"口腔癌篩檢、切片診斷","牙科轉介、健檢篩檢",.01,.05],
["tcmint",6,"中醫內科",0,"hptcm",24,30,44,.35,8000,"中藥調理、慢性病輔助","社區居民、家醫轉介",0,0],
["acu",6,"針灸科",0,"hpacu",24,30,46,.4,8000,"針灸、電針、拔罐","社區居民、復健轉介",0,0],
["tcmgyn",6,"中醫婦科",1,"hptcm",16,22,48,.45,10000,"調經、產後調理、不孕調理","婦產科轉介、自費客群",0,0],
["tcmped",6,"中醫兒科",1,"hptcm",16,22,42,.4,10000,"小兒推拿、過敏體質調理","社區家庭",0,0],
["tcmtrauma",6,"中醫傷科",1,"hpacu",20,26,48,.4,10000,"推拿、整復、運動傷害","骨科轉介、社區居民",0,0],
["tcmspec",6,"中醫特色專科",2,"hptcm",14,18,66,.55,18000,"中醫減重、癌症輔助、失眠調理","自費客群、腫瘤科轉介",0,0],
["raddx",7,"放射診斷科",1,"hpimg",24,30,78,.3,24000,"X 光、電腦斷層、磁振造影、超音波","各科檢查單、健檢",.01,0],
["radonc",7,"放射腫瘤科",2,"hplinac",10,12,210,.3,60000,"直線加速器、放射治療、腫瘤多科團隊","腫瘤科與外科轉介",.05,0],
["nucmed",7,"核子醫學科",2,"hpnuc",10,12,190,.4,48000,"PET、骨骼掃描、放射性碘治療","腫瘤科轉介、健檢",.02,0],
["pathanat",7,"解剖病理科",2,"hppath",12,16,86,.2,24000,"切片診斷、免疫染色、分子病理","手術與內視鏡檢體",0,0],
["labmed",7,"臨床病理科/醫事檢驗部",1,"hplab",30,40,12,.15,12000,"抽血檢驗、微生物培養、輸血檢驗","各科檢驗單、健檢",0,0],
["proton",7,"質子治療中心",3,"hpproton",6,8,380,.7,120000,"質子治療、兒童腫瘤放射治療","放射腫瘤科轉介、自費客群",.03,0,"hpeval"],
["healthmgmt",8,"健康管理中心",1,"hpcheck",22,26,120,.9,26000,"高階健檢、企業健檢、癌症篩檢","企業合約、自費客群",0,0],
["sleep",8,"睡眠醫學中心",2,"hpsleep",12,14,110,.7,24000,"睡眠檢查、睡眠呼吸中止、失眠門診","家醫與胸腔科轉介",.02,0],
["genetics",8,"基因醫學",3,"hpgenetic",8,10,240,.8,55000,"基因檢測、遺傳諮詢、精準醫療","腫瘤科轉介、自費客群",0,0,"hpeval"],
["childdev",8,"兒童發展評估",2,"hpchilddev",14,18,72,.45,16000,"早療評估、發展篩檢、親職諮詢","小兒科轉介、學校轉介",0,0],
["dementia",8,"失智共照",2,"hpdementia",14,18,64,.3,16000,"失智評估、家屬支持、社區共照","神經內科轉介、社區據點",.02,0],
["travelmed",8,"旅遊醫學",2,"hpspecclinic",12,16,70,.75,12000,"旅遊疫苗、高山症諮詢、潛水醫學","自費客群、企業外派",0,0],
["intlmed",8,"國際醫療中心",3,"hpintl",10,12,300,.95,80000,"國際病人、醫療觀光、遠距會診","海外轉介、自費客群",.05,.1,"hpeval"],
["aesthetic",8,"美容醫學中心",2,"hpaesth",18,22,180,.97,36000,"微整形、雷射、體雕","自費客群、口碑轉介",0,.08],
["pharmacy",8,"藥劑部",0,"hppharm",30,40,9,.2,6000,"調劑、用藥指導、臨床藥學","各科處方、門診病人",0,0],
["nursing",8,"護理部",0,"hpstation",30,40,7,.1,6000,"病房照護、傷口照護、衛教","住院病人、各科病房",0,0],
["nutrition",8,"營養科",1,"hpnutri",16,22,46,.5,10000,"減重營養、糖尿病飲食、管灌營養","內分泌科轉介、健檢客群",0,0],
["resp",8,"呼吸治療科",2,"hpresp",12,16,72,.15,18000,"呼吸器管理、肺復健、氧氣治療","加護病房與胸腔科轉介",.1,0],
["clinpsy",8,"臨床心理室",2,"hpclinpsy",14,18,68,.55,14000,"心理衡鑑、心理治療、壓力調適","精神科轉介、自費客群",0,0],
["social",8,"社會工作室",2,"hpsocial",14,20,36,.1,8000,"出院準備、經濟補助、家屬支持","病房轉介、社區資源",0,0]
];
var HOSP_DEPT={},HOSP_KEYS=[];
HOSP_RAW.forEach(function(a){
  var d={id:a[0],sys:a[1],name:a[2],tier:a[3],room:a[4],dem:a[5],cap:a[6],fee:a[7],self:a[8],cost:a[9],
    tags:a[10].split("、"),src:a[11],inp:a[12],op:a[13],lic:a[14]||null};
  d.role={gensurg:"hpsur",raddx:"hprad",labmed:"hplb",rehab:"hprehab",pharmacy:"hppha",nursing:"hpns"}[d.id]||"hd_"+d.id;
  HOSP_DEPT[d.id]=d;HOSP_KEYS.push(d.id);
});
/* 專科醫師與專科人員的顯示名稱（其餘是「科名＋醫師」） */
var HOSP_ROLE_NAME={nutrition:"營養師",resp:"呼吸治療師",clinpsy:"臨床心理師",social:"社會工作師"};
var HOSP_ROLE_SHORT={nutrition:"營養",resp:"呼治",clinpsy:"臨心",social:"社工"};
var HOSP_HUE=["blue","red","pink","gold","green","purple","leaf","grey","orange"];
/* 專科空間：[id,sys,name,tier,need,plus,dim,cost,up,desc]；roles 由科別自動補 */
var HOSP_ROOM_RAW=[
["hpspecclinic",0,"專科門診室",1,"desk hpexam hpmon","desk*2 hpexam*2 hpmon*2 cabinet armchair*2",[4,3],9000,320,"內分泌、風濕免疫、感染、乳房外科等專科門診共用的診間，掛號後由家醫轉診進來"],
["hpcath",0,"心導管室",2,"hpm_cath desk hpmon","hpm_cath*1 hpm_echo*1 hpmon*2 cabinet",[5,3],42000,1400,"心導管檢查與支架置放的地方，心臟血管內科的招牌"],
["hpdial",0,"透析室",2,"hpm_dial:2 hpbed","hpm_dial*6 hpbed*4 hpmon*2 cabinet",[5,3],36000,1200,"洗腎病人一週來三次，床位和洗腎機就是量能"],
["hpendo",0,"內視鏡室",2,"hpm_endo hpexam desk","hpm_endo*2 hpexam*2 hpmon*2 cabinet",[4,3],28000,950,"胃鏡、大腸鏡、支氣管鏡、膀胱鏡都在這裡做"],
["hpchemo",0,"化療室",2,"hpm_chemochair:2 hpdrip","hpm_chemochair*4 hpdrip*3 hpmon*1 cabinet",[4,3],24000,850,"腫瘤病人坐著打化療，護理師要盯著輸液反應"],
["hpneuro",0,"神經檢查室",2,"hpm_neuro desk hpexam","hpm_neuro*2 desk*2 hpmon*1 cabinet",[4,3],22000,800,"腦波、神經傳導和失智評估在這裡做"],
["hportho",1,"骨科診療室",1,"desk hpexam hpm_trauma","desk*2 hpexam*2 hpmon*1 cabinet armchair*2",[4,3],16000,560,"骨折固定、關節注射、運動傷害評估"],
["hptrauma",1,"創傷急救室",2,"hpexam:2 hpmon hpm_trauma","hpexam*3 hpmon*3 hpdrip*2 cabinet",[5,3],34000,1150,"大量傷患送進來先在這裡分級急救"],
["hprob",1,"機器人手術室",2,"hpm_robot hpopbed hplamp","hpm_robot*1 hpmon*2 medcab*2 cabinet",[5,4],90000,2600,"手術機器人輔助的精密手術，神經外科和泌尿科都想用"],
["hptrans",1,"移植中心",3,"hpm_transplant desk hpmon","hpm_transplant*2 hpmon*2 cabinet armchair*2",[5,3],80000,2400,"器官保存、移植評估和捐贈協調的中心"],
["hpdeliv",2,"產房",1,"hpm_deliv hpmon","hpm_deliv*2 hpmon*2 hpdrip*1 cabinet",[4,3],26000,900,"產婦生產的地方，半夜也會有人按鈴"],
["hpchild",2,"兒童病房",1,"hpbed:2 armchair","hpbed*4 armchair*3 d_plant cabinet",[4,3],18000,640,"小朋友住院的病房，牆上要有能讓他們不哭的東西"],
["hpnicu",2,"新生兒加護病房",2,"hpm_incub:2 hpmon","hpm_incub*4 hpmon*3 hpdrip*2 cabinet",[5,3],52000,1700,"早產兒住在保溫箱裡，一床一位護理師盯著"],
["hpivf",2,"生殖醫學實驗室",3,"hpm_ivf desk hpmon","hpm_ivf*2 desk*2 cabinet armchair*2",[5,3],70000,2200,"試管嬰兒的胚胎培養室，溫度和空氣都要精準"],
["hpent",3,"耳鼻喉檢查室",1,"hpm_entunit desk","hpm_entunit*2 desk*2 cabinet armchair*2",[4,3],18000,620,"鼻內視鏡、聽力檢查和人工電子耳評估"],
["hpeye",3,"眼科檢查室",1,"hpm_slit desk","hpm_slit*2 hpm_laser*1 desk*2 cabinet",[4,3],24000,820,"裂隙燈檢查視力，近視雷射也在這裡評估"],
["hpderm",3,"皮膚科治療室",1,"hpm_dermlaser hpexam desk","hpm_dermlaser*2 hpexam*2 cabinet armchair*2",[4,3],20000,700,"雷射美容和皮膚腫瘤切除都在這裡"],
["hppsych",4,"精神科病房",2,"hpbed:2 hpf_couch","hpbed*4 hpf_couch*2 d_plant cabinet",[5,3],26000,900,"急性期病人住院的地方，也做身心門診會談"],
["hpspeech",4,"語言治療室",1,"desk armchair:2","desk*2 armchair*4 d_plant cabinet",[3,3],9000,320,"語言治療師陪病人把話一句一句說回來"],
["hppain",4,"疼痛治療室",2,"hpm_echo hpexam desk","hpm_echo*1 hpexam*2 hpmon*1 cabinet",[4,3],24000,820,"超音波導引神經阻斷，慢性疼痛病人的希望"],
["hpocc",4,"職業醫學檢查室",2,"hpm_occ desk hpexam","hpm_occ*2 desk*2 cabinet armchair*2",[4,3],18000,620,"勞工健檢、肺功能和職業病認定"],
["hpdent",5,"牙科診療室",0,"hpm_dentchair desk","hpm_dentchair*3 desk*2 cabinet armchair*2",[4,3],16000,560,"牙科診療椅一張一位病人，牙醫師坐在旁邊"],
["hpdentlab",5,"牙科技工室",2,"hpf_dentlab desk","hpf_dentlab*2 desk*2 cabinet",[4,3],20000,700,"假牙和植牙贗復在這裡製作調整"],
["hptcm",6,"中醫診療室",0,"desk hpexam hpf_herbcab","desk*2 hpexam*2 hpf_herbcab*2 armchair*2",[4,3],10000,360,"把脈、開藥，中藥櫃就在旁邊"],
["hpacu",6,"針灸室",0,"hpm_acu:2","hpm_acu*4 armchair*2 d_plant cabinet",[4,3],9000,320,"針灸床一張一位病人，推拿整復也在這裡"],
["hplinac",7,"放射治療室",2,"hpm_linac desk hpmon","hpm_linac*1 hpmon*2 cabinet",[5,4],95000,2800,"直線加速器治療腫瘤，牆要夠厚"],
["hpproton",7,"質子治療中心",3,"hpm_proton desk hpmon","hpm_proton*1 hpmon*2 cabinet armchair*2",[6,4],160000,4500,"質子治療精準打腫瘤，醫學中心的旗艦設備"],
["hpnuc",7,"核子醫學檢查室",2,"hpm_pet desk hpmon","hpm_pet*1 hpm_nuc*1 hpmon*2 cabinet",[5,3],78000,2400,"PET 和伽瑪攝影看身體裡的代謝變化"],
["hppath",7,"病理科實驗室",2,"hpm_path desk","hpm_path*2 desk*2 cabinet fridge*1",[4,3],26000,900,"切片、染色、判讀，癌症診斷的最後一關"],
["hpsleep",8,"睡眠檢查室",2,"hpm_sleep hpmon","hpm_sleep*3 hpmon*3 armchair*1 cabinet",[4,3],22000,760,"病人在這裡睡一晚，儀器記錄整夜的呼吸"],
["hpgenetic",8,"基因醫學實驗室",3,"hpm_gene desk","hpm_gene*2 desk*2 cabinet fridge*1",[5,3],64000,2000,"基因定序和遺傳諮詢，精準醫療的起點"],
["hpchilddev",8,"兒童發展評估室",2,"hpf_kidtable armchair:2","hpf_kidtable*2 armchair*4 d_plant cabinet",[4,3],12000,440,"小朋友在這裡玩著做發展評估"],
["hpdementia",8,"失智共照中心",2,"desk armchair:2 d_plant","desk*2 armchair*4 d_plant cabinet",[4,3],12000,440,"失智評估、家屬支持和社區共照的據點"],
["hpintl",8,"國際醫療中心",3,"desk armchair:2 d_plant","desk*3 armchair*4 d_plant cabinet screens*1",[5,3],48000,1600,"國際病人接待、翻譯和遠距會診"],
["hpaesth",8,"美容醫學中心",2,"hpf_aesth desk armchair","hpf_aesth*3 desk*2 armchair*3 d_plant",[5,3],36000,1250,"微整形、雷射、體雕，自費客群的門面"],
["hpnutri",8,"營養諮詢室",1,"desk hpf_nutri armchair","desk*2 hpf_nutri*1 armchair*3 cabinet",[3,3],8000,300,"營養師拿著食物模型，陪病人改飲食"],
["hpresp",8,"呼吸治療室",2,"hpm_vent hpbed hpmon","hpm_vent*3 hpbed*2 hpmon*2 cabinet",[4,3],28000,950,"呼吸器管理和肺復健訓練"],
["hpclinpsy",8,"臨床心理室",2,"hpf_couch desk","hpf_couch*2 desk*2 d_plant cabinet",[3,3],9000,320,"心理衡鑑和心理治療的安靜房間"],
["hpsocial",8,"社會工作室",2,"desk armchair:2","desk*2 armchair*4 cabinet d_plant",[3,3],7000,260,"出院準備、補助申請和家屬會談"]
];
var HOSP_ROOM={},HOSP_ROOM_KEYS=[];
HOSP_ROOM_RAW.forEach(function(a){
  HOSP_ROOM[a[0]]={id:a[0],sys:a[1],name:a[2],tier:a[3],need:a[4],plus:a[5],dim:a[6],cost:a[7],up:a[8],desc:a[9]};
  HOSP_ROOM_KEYS.push(a[0]);
});
/* 專科家具：[id,name,cost,w,h,seat]，seat=1 表示有人坐在這件家具工作 */
var HOSP_FURN_RAW=[
["hpm_cath","心導管攝影機",18000,2,2],["hpm_dial","洗腎機",6000,2,1],["hpm_endo","內視鏡主機",5000,1,1],
["hpm_echo","心臟超音波機",7000,1,1],["hpm_vent","呼吸器",4500,1,1],["hpm_incub","新生兒保溫箱",8000,2,1],
["hpm_deliv","產檯",6000,2,2],["hpm_dentchair","牙科診療椅",5500,2,2,1],["hpm_acu","針灸床",1200,2,1],
["hpm_linac","直線加速器",45000,2,2],["hpm_pet","PET 掃描儀",50000,2,2],["hpm_nuc","伽瑪攝影機",32000,2,2],
["hpm_proton","質子治療機",90000,2,2],["hpm_sleep","睡眠監測床",3500,2,1],["hpm_laser","近視雷射儀",26000,2,2],
["hpm_robot","手術機器人系統",60000,2,2],["hpm_slit","裂隙燈",4000,1,1,1],["hpm_entunit","耳鼻喉治療台",4500,2,1,1],
["hpm_dermlaser","皮膚雷射儀",9000,1,1],["hpm_ivf","胚胎培養箱",16000,2,1],["hpm_gene","基因定序儀",28000,2,1],
["hpm_path","病理切片工作台",6000,2,1,1],["hpm_chemochair","化療輸液椅",1800,2,1],["hpm_neuro","腦波檢查儀",5500,1,1],
["hpm_occ","肺功能檢查儀",6000,1,1],["hpm_transplant","器官保存箱",12000,1,1],["hpm_trauma","急救推車",2500,1,1],
["hpm_anesthesia","麻醉機",8000,1,1],["hpf_couch","諮商沙發",900,2,1],["hpf_kidtable","兒童評估桌",800,2,1,1],
["hpf_herbcab","中藥櫃",1100,2,1],["hpf_dentlab","牙科技工台",2500,2,1,1],["hpf_aesth","美容治療床",2000,2,1],
["hpf_nutri","食物模型展示櫃",700,2,1]
];
var HOSP_FURN={};
HOSP_FURN_RAW.forEach(function(a){HOSP_FURN[a[0]]={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4],seat:a[5]||0};});

/* ---------- 併進 CFG.vet（cfg-ind.js 之後會裝進遊戲表） ---------- */
(function(){
  var C=CFG.vet;
  /* 專科醫師／專科人員職位：次專科以技能標籤呈現（spec 專長就是第一個特色標籤） */
  HOSP_KEYS.forEach(function(id){
    var d=HOSP_DEPT[id];if(d.role.indexOf("hd_")!==0)return;
    var pay=d.sys===5?1.5:d.sys===6?1.15:d.sys===8&&d.tier>=2?1.35:[1.25,1.45,1.65,1.9][d.tier];
    if(id==="aesthetic"||id==="intlmed"||id==="repro"||id==="proton")pay=1.9;
    C.roles.push({id:d.role,layer:"support",w:[.5,.4,.3,.22][d.tier],pay:pay,wear:"coat",hue:HOSP_HUE[d.sys],
      skills:{spec:d.tags[0],care:"照護",calm:"安撫",talk:"說明"},
      name:HOSP_ROLE_NAME[id]||d.name+"醫師",short:HOSP_ROLE_SHORT[id]||d.name.slice(0,2),
      color:["#5b9fd8","#c9584e","#df6a93","#d9a840","#5fb08a","#9469c4","#5fae4d","#8a93a5","#e97b34"][d.sys],
      out:"hsp",outName:"專科醫療",ic:"heart",
      desc:d.name+"的專科醫師，特色是"+d.tags.join("、")+"。病人來源："+d.src,
      when:HOSP_TIER[d.tier]+"，蓋好"+(HOSP_ROOM[d.room]?HOSP_ROOM[d.room].name:"專科空間"),
      cov:function(){return 42;},
      when2:(function(dept){return function(){return typeof hospRoleOpen==="function"&&hospRoleOpen(dept);};})(id)});
  });
  /* 復健科部的物理／職能／語言治療師 */
  [["hd_pt","物理治療師","物治","hprehabr","物理治療"],["hd_ot","職能治療師","職治","hprehabr","職能治療"],["hd_st","語言治療師","語治","hpspeech","語言治療"]].forEach(function(a){
    C.roles.push({id:a[0],layer:"support",w:.45,pay:.95,wear:"apron",hue:"orange",
      skills:{spec:a[4],move:"活動度",calm:"鼓勵",plan:"計畫"},name:a[1],short:a[2],color:"#e97b34",
      out:"hsp",outName:"專科醫療",ic:"spark",desc:"復健科部的"+a[1]+"，陪病人把功能一步一步練回來",
      when:"蓋好"+(HOSP_ROOM[a[3]]?HOSP_ROOM[a[3]].name:"復健室"),cov:function(){return 40;},
      when2:(function(rm){return function(){return typeof hospTherapistOpen==="function"&&hospTherapistOpen(rm);};})(a[3])});
  });
  /* 專科空間 */
  HOSP_ROOM_KEYS.forEach(function(id){
    var r=HOSP_ROOM[id],roles=[];
    HOSP_KEYS.forEach(function(k){var d=HOSP_DEPT[k];if(d.room===id&&roles.indexOf(d.role)<0)roles.push(d.role);});
    if(id==="hprehabr")roles.push("hd_pt","hd_ot");
    if(id==="hpspeech")roles.push("hd_st");
    if(roles.indexOf("hpns")<0)roles.push("hpns");
    if(r.sys===8&&roles.indexOf("hpreg")<0)roles.push("hpreg");
    C.rooms.push({id:id,layer:"support",size:[r.dim[0]*r.dim[1],Math.min(r.dim[0],r.dim[1]),Math.max(r.dim[0],r.dim[1])],
      good:r.dim[0]*r.dim[1]+6,need:r.need,plus:r.plus,dim:r.dim,name:r.name,office:true,roles:roles,
      bonus:.15,cost:r.cost,up:r.up,stage:r.tier===0?0:r.tier===1?1:2,tone:["#d9ebf7","#fce0e8","#fce0e8","#f7e6c8","#d8f1df","#e8def6","#e0eec4","#d5d6f0","#f8bc8e"][r.sys],
      ic:"heart",desc:r.desc});
  });
  /* 專科家具 */
  HOSP_FURN_RAW.forEach(function(a){
    var f={id:a[0],name:a[1],cost:a[2],w:a[3],h:a[4]};
    if(a[5]){f.seat=[a[3]/2,a[4]-.5];f.face=0;f.stand=1;f.solid=[[0,0,a[3],a[4]-1]];}
    C.furniture.push(f);
  });
  /* 科別案子 */
  [["hp2_dial","洗腎長期合約",{med:.8,hrc:.2},[2,3],3,"care"],
   ["hp2_flu","流感疫苗門診",{med:.7,hrc:.3},[0,1],1,"care"],
   ["hp2_dentschool","校園牙科檢查",{med:.7,hrc:.3},[0,1],1,"calm"],
   ["hp2_tcm","中醫社區巡迴",{med:.8,hrc:.2},[0,1],1,"talk",1],
   ["hp2_birth","產後照護合作",{med:.8,hrc:.2},[1,2],2,"care"],
   ["hp2_erdrill","大量傷患演習",{med:.8,hrc:.2},[1,2],2,"calm",1],
   ["hp2_tumor","腫瘤多科團隊",{med:.85,hrc:.15},[2,3],3,"care"],
   ["hp2_sleep","企業睡眠篩檢",{med:.7,hrc:.3},[1,2],3,"care"],
   ["hp2_aesth","美容醫學會員方案",{med:.6,hrc:.4},[1,2],3,"talk"],
   ["hp2_childdev","早期療育評估",{med:.8,hrc:.2},[1,2],3,"calm",1],
   ["hp2_gene","基因檢測合作",{med:.85,hrc:.15},[2,3],4,"care"],
   ["hp2_intlcare","國際病人照護",{med:.8,hrc:.2},[3,4],4,"talk"]
  ].forEach(function(a){
    var c={id:a[0],name:a[1],need:a[2],sizes:a[3],lv:a[4],want:{med:a[5],hrc:"talk"}};if(a[6])c.soc=a[6];
    C.contracts.push(c);
  });
  /* 科別指標 */
  C.kpis.push(
    {id:"dept",name:"已開設科別",f:" 科",tip:"正式開設的科別數。科別越齊全，轉診越順、評鑑越加分。",get:function(){return typeof hospKpi==="function"?hospKpi("dept"):null;}},
    {id:"ref",name:"跨科轉診",f:" 人次/週",tip:"家醫篩檢、急診分流、腫瘤多科團隊每週轉進專科的病人。",get:function(){return typeof hospKpi==="function"?hospKpi("ref"):null;}},
    {id:"deptrev",name:"科別收入",f:"money",tip:"各科門診與處置每週帶進來的收入（健保加自費）。",get:function(){return typeof hospKpi==="function"?hospKpi("rev"):null;}});
  /* 玩法說明補一列科別 */
  C.tutorial.guide.l.push(["科別","九大系 74 科分階段解鎖：診所先有家醫、一般內外、牙科、中醫；地區醫院加婦兒急診影像檢驗；區域醫院加次專科與重症；醫學中心加移植、質子、生殖、國際醫療。蓋好專科空間、招到專科醫師，就能試營運，付開設成本後正式開設。",1]);
})();
