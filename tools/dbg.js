var fs=require('fs');var src=fs.readFileSync(__dirname+'/../src/10_core.js','utf8');
var C=new Function(src+'\nreturn {T:T,buildLevel:buildLevel,tileAt:tileAt,makeHero:makeHero,stepHero:stepHero};')();
var L=C.buildLevel(),T=48; for(var i=0;i<L.grid.length;i++) if(L.grid[i]===4) L.grid[i]=0;
var p=C.makeHero(43.5*T,50*T);p.onGround=true;
for(var f=0;f<80;f++){var ev={};C.stepHero(L,p,{dir:1,jump:false,jumpP:false,dashP:false,down:false,up:false},ev); if(f%6==0||ev.hazard) console.log(f,(p.x/T).toFixed(2),((p.y+p.h)/T).toFixed(2),p.onGround,ev.hazard||'');}
