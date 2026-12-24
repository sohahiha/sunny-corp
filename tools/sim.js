/* 無頭平衡模擬：node tools/sim.js [局數] [年數] [難度] [開局] [策略] [--log] [--mode=模式] [--scen=劇本] [--season=賽季]
   策略：basic（1.0 玩法）adv product contract cost care global merge rush random nowar nolay nocamp。種子可用環境變數 SEED 改 */
var L=require("./load.js"),ctx=L.load({bot:true});
var raw=process.argv.slice(2),args=raw.filter(function(a){return a.indexOf("--")!==0;});
function opt(n){var a=raw.filter(function(x){return x.indexOf("--"+n+"=")===0;})[0];return a?a.split("=")[1]:undefined;}
var runs=+args[0]||1,years=+args[1]||5,diff=args[2]||"normal",style=args[3]||"tech",strat=args[4]||"adv";
for(var r=0;r<runs;r++){
  var out=ctx.runBot({seed:(+process.env.SEED||1)*1000+r,years:years,diff:diff,style:style,strat:strat,log:raw.indexOf("--log")>=0,mode:opt("mode"),scen:opt("scen"),season:opt("season"),co:opt("co")});
  console.log("局 "+(r+1)+"（"+strat+"）：",out.summary+"\n   "+out.war+"\n   "+out.camp);
}
