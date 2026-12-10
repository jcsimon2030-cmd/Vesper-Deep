const fs=require('fs');const vm=require('vm');const src=fs.readFileSync(__dirname+'/../src/10_core.js','utf8');
const c={};vm.createContext(c);vm.runInContext(src+';this.L=buildLevel();',c);const L=c.L;
for(let y=38;y<=50;y++){let s='';for(let x=66;x<=80;x++)s+=c.tileAt(L,x,y);console.log(y,s);}
