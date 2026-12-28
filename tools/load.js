/* 在 Node 裡載入遊戲規則（不含畫面）。sim.js 與 test.js 共用；bot:true 會一起載入機器人 */
var fs=require("fs"),vm=require("vm"),path=require("path");
var FILES=["cfg-core","cfg-soft","data-soft-dept","cfg-inn","data-inn-dept","cfg-food","cfg-farm","cfg-build","cfg-ship","cfg-toy","cfg-esport","cfg-cyber","data-cyber3","cfg-edu","cfg-vet","data-hosp","cfg-space","data","core","data2","events","sys-core","sys-world","sys-story","data-war","sys-war","sys-layout","sys-campus","build-core","sys-space","data-furn","sys-furn","sys-stairs","sys-grow","data-biz","data-real","data-new4","data-new8","cfg-ind","data-inn","data-inn2","data-inn3","data-ff","data-ff2","data-ai2","data-ai4","data-ai5","data-ai-dept","sys-biz","sys-real","sys-works","sys-talent","sys-aico","sys-ai3","sys-ops","sys-arts","sys-farm","sys-ship","sys-vet","sys-orbit","sys-house","sys-music","sys-tour","sys-toy","data-job","sys-job","data-saga","data-saga2","data-saga3","sys-saga","sys-kit","data-xmas","sys-xmas","data-ipo","sys-ipo","data-pol","sys-pol","data-rival","sys-rival","data-dis","sys-dis","data-long","sys-long","data-guide","data-tower","sys-tower","sys-lift","sys-seat","data-pack","sys-pack","data-draw","sys-draw","data-team","sys-team","data-scen8","sys-scen8","sys-real2","sys-ind","sys-inn2","sys-inn3","sys-food2","sys-farm2","sys-inn4","sys-inn5","sys-ff","sys-ff2","sys-ind2-a","sys-ind2-b","sys-ind2-c","sys-ind2-d","sys-hosp","data-cyber2","sys-cyber2","sys-cyber3","sys-inn6","sys-inn-dept","sys-soft-dept","sys-ai2","data-ai3","sys-shop","sys-ai4","sys-ai5","sys-ai-dept","data-hosp-events100","data-cyber-events100","data-inn-events100","data-soft-events100","data-ai-events100","sys-events100"];
exports.FILES=FILES;
exports.load=function(o){
  var ctx={console:console,Math:Math,JSON:JSON,Date:Date,Buffer:Buffer};vm.createContext(ctx);
  function run(f){vm.runInContext(fs.readFileSync(path.join(__dirname,f),"utf8"),ctx,{filename:f});}
  FILES.forEach(function(f){run("../js/"+f+".js");if(f==="cfg-soft"&&o&&o.patch)vm.runInContext(o.patch,ctx);});      // patch：測試用，載入前先改設定檔
  if(o&&o.old)vm.runInContext("CFG_NEW={};",ctx);      // old：旅宿、餐飲、農場用原本的玩法開局（舊存檔的樣子）
  if(o&&o.bot){run("bot.js");run("bot-biz.js");run("bot-ind.js");}
  if(o&&o.save)run("../js/save.js");
  return ctx;
};
