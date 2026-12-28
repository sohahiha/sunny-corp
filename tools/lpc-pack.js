/* 改過 assets/lpc 裡的 people.png 或 scene.png 以後執行：node tools/lpc-pack.js。把圖重新放進 js（格子大小和排列不能變） */
var fs=require("fs"),path=require("path"),r=path.join(__dirname,"..");
[["people","data-lpc","LPCD"],["scene","data-scene","SCN"]].forEach(function(x){
  var f=path.join(r,"js",x[1]+".js"),s=fs.readFileSync(f,"utf8"),b=fs.readFileSync(path.join(r,"assets/lpc",x[0]+".png")).toString("base64");
  fs.writeFileSync(f,s.replace(new RegExp(x[2]+'\\.src="[^"]*"'),function(){return x[2]+'.src="data:image/png;base64,'+b+'"';}));console.log(x[0],Math.round(b.length/1024)+" KB");
});
