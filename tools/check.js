// Headless level checker: walks the reachability graph with the real hero movement code.
var fs=require('fs'), zlib=require('zlib');
var src=fs.readFileSync(__dirname+'/../src/10_core.js','utf8');
var C=new Function(src+'\nreturn {T:T,buildLevel:buildLevel,tileAt:tileAt,isSolidV:isSolidV,makeHero:makeHero,stepHero:stepHero,setGate:setGate,setBridge:setBridge};')();
var T=C.T, L=C.buildLevel();
function png(file,w,h,buf){ // minimal RGB PNG writer
  function crc(b){var c,t=png.t||(png.t=(function(){var a=[];for(var n=0;n<256;n++){c=n;for(var k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;a[n]=c>>>0;}return a;})());c=0xffffffff;for(var i=0;i<b.length;i++)c=t[(c^b[i])&255]^(c>>>8);return (c^0xffffffff)>>>0;}
  function chunk(type,data){var len=Buffer.alloc(4);len.writeUInt32BE(data.length);var td=Buffer.concat([Buffer.from(type),data]);var cr=Buffer.alloc(4);cr.writeUInt32BE(crc(td));return Buffer.concat([len,td,cr]);}
  var raw=Buffer.alloc((w*3+1)*h);for(var y=0;y<h;y++){raw[y*(w*3+1)]=0;buf.copy(raw,y*(w*3+1)+1,y*w*3,(y+1)*w*3);}
  var ih=Buffer.alloc(13);ih.writeUInt32BE(w,0);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=2;
  fs.writeFileSync(file,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',ih),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
function draw(file, marks){
  var S=8, w=L.W*S, h=L.H*S, buf=Buffer.alloc(w*h*3);
  var col={0:[40,70,90],1:[12,16,24],2:[40,70,90],3:[230,60,140],4:[230,170,60],5:[250,250,120],6:[180,120,255],7:[120,255,255]};
  for(var r=0;r<L.H;r++)for(var c=0;c<L.W;c++){var v=L.grid[r*L.W+c];
    for(var y=0;y<S;y++)for(var x=0;x<S;x++){ var k=col[v]; if(v===2&&y<2) k=[150,200,120]; if((c%10===0&&x===0)||(r%10===0&&y===0)) k=[k[0]+30,k[1]+30,k[2]+30]; var o=((r*S+y)*w+c*S+x)*3; buf[o]=k[0];buf[o+1]=k[1];buf[o+2]=k[2]; }}
  function dot(px,py,rgb,sz){ var cx=Math.round(px/T*S), cy=Math.round(py/T*S); for(var y=-sz;y<=sz;y++)for(var x=-sz;x<=sz;x++){var X=cx+x,Y=cy+y;if(X<0||Y<0||X>=w||Y>=h)continue;var o=(Y*w+X)*3;buf[o]=rgb[0];buf[o+1]=rgb[1];buf[o+2]=rgb[2];}}
  var ec={slime:[90,230,90],shrieker:[190,140,255],sentinel:[0,255,0],spitter:[255,120,255],boss:[255,0,0],elixir:[255,40,40],relic:[0,255,255],way:[255,200,120],bulb:[255,0,255],lore:[120,120,160],exit:[0,200,80],bell:[255,255,0],tone:[255,160,0],lever:[255,255,255]};
  L.shards.forEach(function(p){dot(p[0],p[1],[240,200,60],0);});
  (marks||[]).forEach(function(m){dot(m[0],m[1],m[2],0);});
  L.ents.forEach(function(e){dot(e.px,e.py-T/2,ec[e.type]||[255,255,255],1);});
  png(file,w,h,buf);
}
var mode=process.argv[2]||'map';
if(mode==='map'){ draw(process.argv[3]||'map.png'); process.exit(0); }

function standable(c,r){ var v=C.tileAt(L,c,r); if(!(C.isSolidV(L,v)||v===2||v===7)) return false; var a=C.tileAt(L,c,r-1), b=C.tileAt(L,c,r-2); function free(x){return x===0||x===2||x===7;} return free(a)&&free(b); }
var items=[];
L.ents.forEach(function(e){ if(['elixir','relic','way','exit','lore','lever','bell','tone'].indexOf(e.type)>=0) items.push({x:e.px,y:e.py-28,name:e.uid}); });
L.shards.forEach(function(p,i){ items.push({shard:true,x:p[0],y:p[1],name:'shard'+i+'@'+(p[0]/T-0.5).toFixed(1)+','+(p[1]/T-0.5).toFixed(1)}); });
function buildScripts(){
  var S=[];
  [-1,1].forEach(function(d){
    [3,10,30,120].forEach(function(wk){ S.push({dir:d,walk:wk}); });
    S.push({dir:d,walk:40,dash:0});
    [0,6,14].forEach(function(ja){ [3,9,40].forEach(function(h){
      [null,0,8,18,30].forEach(function(da){
        var base={dir:d,jumpAt:ja,hold:h}; if(da!=null) base.dash=ja+da;
        S.push(base);
        if(da==null){ [10,22].forEach(function(st){ S.push({dir:d,jumpAt:ja,hold:h,stop:st}); }); [14,26].forEach(function(rv){ S.push({dir:d,jumpAt:ja,hold:h,rev:rv}); }); }
      }); }); });
    // wall climbs: leap at a wall, kick from each slide; steer either across (chute) or back, then finish in some direction
    [0,8].forEach(function(ja){ [1,2,3,4,5,6,8].forEach(function(n){ [-1,0,1].forEach(function(fin){ ['across','back'].forEach(function(m){ [0,1].forEach(function(dsh){
      S.push({dir:d,jumpAt:ja,hold:40,wc:m,n:n,fin:fin,wdash:dsh}); }); }); }); }); });
  });
  // the second jump: pressed at some point in the air, held short or long, steering on, back or dead, with or without a dash after it
  [-1,1].forEach(function(d){
    [0,10].forEach(function(ja){ [9,40].forEach(function(h){ [8,18,30,44].forEach(function(dj){ [9,40].forEach(function(h2){ ['same','rev','stop'].forEach(function(st){ [null,10].forEach(function(dd){
      S.push({dir:d,jumpAt:ja,hold:h,dj:dj,h2:h2,djs:st,djd:dd}); }); }); }); }); }); });
    // stepping off an edge and jumping out of the fall
    [4,14,28].forEach(function(aj){ [9,40].forEach(function(h2){ ['same','rev'].forEach(function(st){ S.push({dir:d,walk:400,airj:aj,h2:h2,djs:st}); }); }); });
    // off the top of a wall climb
    [0,8].forEach(function(ja){ [1,2,3,4,5,6,8].forEach(function(n){ [-1,1].forEach(function(fin){ ['across','back'].forEach(function(m){ S.push({dir:d,jumpAt:ja,hold:40,wc:m,n:n,fin:fin,wdash:0,wdj:12}); }); }); }); });
  });
  [3,9,40].forEach(function(h){ S.push({dir:0,jumpAt:0,hold:h}); [10,24].forEach(function(dj){ S.push({dir:0,jumpAt:0,hold:h,dj:dj,h2:40,djs:'same',djd:null}); }); });
  S.push({dir:0,drop:true,walk:1});
  return S;
}
var scripts=buildScripts();
function runPhase(veil, startNodes){
  var seen={}, queue=[], got={}, edges={}, sims=0;
  function key(c,r){return c+','+r;}
  startNodes.forEach(function(n){ seen[key(n[0],n[1])]=1; queue.push(n); });
  function sim(c,r,s){
    var p=C.makeHero((c+0.5)*T, r*T); p.onGround=true; p.veil=veil; p.coyote=6;
    var air=false, jumpT=-1, dashDone=false, wj=0, lastJ=-99, steer=s.dir, finMode=false, lastKick=0, djT=-1, hold=s.hold, airT=0, finT=-1;
    for(var fr=0; fr<700; fr++){
      var inp={dir:steer, up:false, down:false, jump:false, jumpP:false, dashP:false};
      if(!s.wc){
        if(s.rev!=null && jumpT>=0 && fr-jumpT>=s.rev) inp.dir=-s.dir;
        if(s.stop!=null && jumpT>=0 && fr-jumpT>=s.stop) inp.dir=0;
      }
      if(s.drop && fr===0){ inp.down=true; inp.jumpP=true; }
      if(s.jumpAt!=null){
        if(jumpT<0 && fr>=s.jumpAt && (p.onGround||p.coyote>0)){ inp.jumpP=true; jumpT=fr; lastJ=fr; }
        if(jumpT>=0 && fr-lastJ<hold) inp.jump=true;
      }
      if(!p.onGround) airT++; else airT=0;
      // second jump
      if(djT<0 && !p.onGround && !p.wall && p.coyote<=0 && ((s.dj!=null && jumpT>=0 && fr-jumpT>=s.dj) || (s.airj!=null && airT>=s.airj) || (s.wdj!=null && finMode && fr-finT>=s.wdj))){ inp.jumpP=true; djT=fr; lastJ=fr; hold=s.h2||40; if(jumpT<0) jumpT=fr; }
      if(djT>=0){ if(fr-lastJ<hold) inp.jump=true; if(s.djs==='rev') inp.dir=-s.dir; else if(s.djs==='stop') inp.dir=0; if(s.djd!=null && !dashDone && fr>=djT+s.djd){ inp.dashP=true; dashDone=true; } }
      if(s.wc && jumpT>=0 && p.wall && wj<s.n && fr-lastJ>=3){
        inp.jumpP=true; inp.jump=true; lastJ=fr; wj++; lastKick=-p.wall;
        steer = s.wc==='across' ? lastKick : -lastKick;
        if(wj>=s.n){ finMode=true; finT=fr; steer = s.fin*lastKick; if(s.wdash){ dashDone=false; s._dashAt=fr+10; } }
      }
      if(s.wc && s.wdash && finMode && !dashDone && fr>=s._dashAt){ inp.dashP=true; dashDone=true; }
      if(!s.wc && s.dash!=null && !dashDone && fr>=s.dash){ inp.dashP=true; dashDone=true; }
      var ev={}; C.stepHero(L,p,inp,ev);
      if(ev.hazard) return null;
      for(var i=0;i<items.length;i++){ var it=items[i]; if(got[it.name]) continue; if(it.x>p.x-12&&it.x<p.x+p.w+12&&it.y>p.y-12&&it.y<p.y+p.h+12) got[it.name]=1; }
      if(!p.onGround) air=true;
      if(p.onGround && p.dashT<=0 && (air || (s.jumpAt==null && fr>s.walk))){
        if(s.jumpAt!=null && jumpT<0) continue;
        if(s.airj!=null && !air) return null;
        var cc=Math.floor((p.x+p.w/2)/T), rr=Math.round((p.y+p.h)/T);
        if(standable(cc,rr)) return [cc,rr];
        var cl=Math.floor(p.x/T), cr=Math.floor((p.x+p.w-1)/T);
        if(standable(cl,rr)) return [cl,rr]; if(standable(cr,rr)) return [cr,rr];
        return null;
      }
    }
    return null;
  }
  while(queue.length){
    var n=queue.shift(), k=key(n[0],n[1]); edges[k]=[];
    for(var s=0;s<scripts.length;s++){
      var to=sim(n[0],n[1],scripts[s]); sims++;
      if(!to) continue;
      var tk=key(to[0],to[1]); if(edges[k].indexOf(tk)<0) edges[k].push(tk);
      if(!seen[tk]){ seen[tk]=1; queue.push(to); }
    }
  }
  return {seen:seen, got:got, edges:edges, sims:sims};
}
function openTiles(kind){ for(var i=0;i<L.grid.length;i++) if(L.grid[i]===kind) L.grid[i]=0; }
var fail=0;
function report(name,res,yes,no){
  console.log('== '+name+': '+Object.keys(res.seen).length+' nodes, '+res.sims+' sims');
  var miss=items.filter(function(it){return !res.got[it.name];});
  console.log('  unreached key items:', miss.filter(function(i){return !i.shard;}).map(function(i){return i.name;}).join(' ')||'none');
  console.log('  unreached shards:', miss.filter(function(i){return i.shard;}).map(function(i){return i.name;}).join(' ')||'none');
  (yes||[]).forEach(function(e){ if(!res.got[e]){ console.log('  !! EXPECTED reachable but is not: '+e); fail++; } });
  (no||[]).forEach(function(e){ if(res.got[e]){ console.log('  !! EXPECTED gated but reachable: '+e); fail++; } });
}
function canReturn(res, target){
  var rev={}; Object.keys(res.edges).forEach(function(a){ res.edges[a].forEach(function(b){ (rev[b]=rev[b]||[]).push(a); }); });
  var ok={}, q=[target]; ok[target]=1; while(q.length){ var x=q.shift(); (rev[x]||[]).forEach(function(a){ if(!ok[a]){ok[a]=1;q.push(a);} }); }
  var bad=Object.keys(res.seen).filter(function(k){return !ok[k];});
  console.log('  nodes that cannot get back to '+target+': '+(bad.length? bad.length+' e.g. '+bad.slice(0,30).join(' | '):'none'));
  if(bad.length) fail++;
  if(!res.seen[target]){ console.log('  !! target node not in graph'); fail++; }
}
var start=[[L.spawn.c,L.spawn.r]], marks=[], t0=Date.now();
function markRes(res,rgb){ Object.keys(res.seen).forEach(function(k){var a=k.split(',');marks.push([(+a[0]+0.5)*T,(+a[1]-0.3)*T,rgb]);}); }
// Phase 0: nothing struck or broken at all: the hero must not be able to strand himself
var p0=runPhase(false,start);
report('phase 0 (nothing opened)',p0,['way@5,50'],['relic@147,45']);
canReturn(p0,'5,50');
// Phase 1: no Veil. Weak stone broken, vault bells rung (timed gate and bridge counted as usable)
openTiles(4); C.setGate(L,'tg1',true); C.setBridge(L,'br1',true);
var p1=runPhase(false,start);
console.log('dbg',['65,46','66,46','67,46','70,44','72,44','73,44','75,44','57,44','83,47']. map(function(k){return k+':'+(p1.seen[k]?1:0);}).join(' ')); console.log(JSON.stringify(L.shards.slice(36,42)));
report('phase 1 (no Veil)',p1,['relic@147,45','lever@99,15','elixir@42,55','elixir@94,35','way@100,50','way@156,45','tone@150,21'],['elixir@5,39','elixir@120,51','elixir@161,21','way@116,59','exit@163,59']);
canReturn(p1,'147,45'); canReturn(p1,'5,50');
// Phase 1b: same, but the bridge is gone again and the timed gate shut: everything must still get home or onward
C.setGate(L,'tg1',false); C.setBridge(L,'br1',false);
// Phase 2: Veil, lever pulled, hymn solved, Great Bell struck
C.setGate(L,'tg1',true); C.setBridge(L,'br1',true); C.setGate(L,'short',true); C.setGate(L,'sq',true); C.setGate(L,'seal',true);
var p2=runPhase(true,start);
report('phase 2 (Veil)',p2,['elixir@5,39','elixir@120,51','elixir@161,21','way@116,59'],['exit@163,59']);
canReturn(p2,'5,50');
C.setGate(L,'exit',true);
var p3=runPhase(true,start);
report('phase 3 (Sovereign fallen)',p3,['exit@163,59']);
markRes(p3,[255,90,90]); markRes(p2,[255,255,0]); markRes(p1,[0,255,0]);
draw(process.argv[3]||'reach.png',marks);
console.log(fail? 'FAIL '+fail : 'PASS', 'time',((Date.now()-t0)/1000).toFixed(1)+'s');
