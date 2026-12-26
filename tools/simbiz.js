/* 每一種公司各跑幾局，看活不活得下去、差距多大：node tools/simbiz.js [局數] [年數] [只跑哪幾種，逗號分開] [難度] */
var L=require("./load.js"),A=process.argv.slice(2),n=+A[0]||3,y=+A[1]||3;
var K=A[2]?A[2].split(","):["soft","build","talent","aico","event","food","shop","consult","film","cyber","edu","esport","inn","farm","ship","vet","space","realty","music","tour","toy"];
function med(a){a=a.slice().sort(function(x,z){return x-z;});return a.length?a[a.length>>1]:0;}
function m(v){var s=v<0?"-":"";v=Math.abs(v);return s+(v>=1e6?(v/1e6).toFixed(1)+"M":(v/1e3).toFixed(0)+"k");}
console.log("種類  倒閉 | 各年底 員工／估值／月收入（中位數）| 事業級 案子 目標達成日 名聲");
K.forEach(function(k){
  var R=[];for(var i=0;i<n;i++){var c=L.load({bot:true});c.__o={seed:4000+i*17,years:y,diff:A[3]||"normal",style:["tech","design","biz"][i%3],strat:"adv",co:k};
    var vm=require("vm");vm.runInContext("var __Y=[],__L=[],__em=extMonth,__bx=bizXp;bizXp=function(k,x){var L=bizL(k),a=L&&L.lv;__bx(k,x);if(L&&L.lv>a)__L.push((G.day/336).toFixed(1));};extMonth=function(i,e){__em(i,e);if(G.month===12)__Y.push([G.staff.length,valuation(),i,G.stage]);};",c);
    var r;try{r=c.runBot(c.__o);}catch(e){console.log(k,"第",i,"局出錯",e.stack.split("\n").slice(0,5).join("\n"));continue;}var G=r.G,l=G.biz&&G.biz.lines[k];
    R.push({over:G.over?G.year:0,Y:vm.runInContext("__Y",c),L:vm.runInContext("__L",c),lv:l?l.lv:0,xp:l?l.xp:0,n:l?l.n:G.stats.contracts,goal:G.biz&&G.biz.goal[k]||0,rep:G.rep,tot:l?l.tot:0,exp:l?l.exp:0,ln:Math.round(G.loan)});}
  var o=R.filter(function(r){return r.over;}),s="";for(var q=0;q<y;q++){var z=R.map(function(r){return r.Y[q];}).filter(Boolean);s+=" Y"+(q+1)+" "+med(z.map(function(v){return v[0];}))+"人/"+m(med(z.map(function(v){return v[1];})))+"/"+m(med(z.map(function(v){return v[2];})))+"/階"+med(z.map(function(v){return v[3];}))+" |";}
  console.log((k+"       ").slice(0,8),o.length+"/"+n+(o.length?"(第"+o.map(function(r){return r.over;}).join(",")+"年)":""),"|"+s,"升級(年)"+[0,1,2,3].map(function(i){return med(R.map(function(r){return +r.L[i]||99;}));}).join("/").replace(/99/g,"-"),"案"+med(R.map(function(r){return r.n;})),"目標"+R.map(function(r){return r.goal||"-";}).join(","),"名"+Math.round(med(R.map(function(r){return r.rep;}))));
});
