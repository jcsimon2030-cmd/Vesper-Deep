import base64,glob,sys,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
js='\n'.join(open(f,encoding='utf-8').read() for f in sorted(glob.glob(root+'/src/*.js')))
debug='--debug' in sys.argv
if debug:
    js=js.replace('\nboot();','\nboot();\nwindow.__g={G:G,CLAW:CLAW,clawPick:clawPick,NPC_LORE:NPC_LORE,npcLore:npcLore,cantorSong:cantorSong,CAN_BEAT:CAN_BEAT,get morrow(){return morrow},get parts(){return parts},arena:{cx:ARENA.cx,floor:FLOOR_Y},AU:AU,audioInit:audioInit,audioTick:audioTick,sfx:sfx,SFX:SFX,gripBreak:gripBreak,gripMax:gripMax,foeStrike:foeStrike,foeBox:foeBox,get hero(){return hero},get L(){return L},get boss(){return boss},get enemies(){return enemies},get shots(){return shots},held:held,get h(){return held},get touch(){return {TS:TS,stick:stick,down:tDown,geo:tGeo,ptr:tPtr,on:touchOn,drop:hudDrop}},get dust(){return {motes:motes,tolls:tolls,swarms:swarms,freed:freed,shards:shards,grains:grains}},get flown(){return flown},birdFrame:birdFrame,cantorFrame:cantorFrame,get waves(){return waves},painted:painted,respawn:respawn,solid:function(x,y){return isSolidV(L,tileAt(L,x,y))},floor:function(x,y){return dustFloor(x,y)},killEnemy:killEnemy,pressed:pressed,cam:cam,act:act,T:T,setGate:function(a,b){setGate(L,a,b)},startPlay:startPlay,sceneOpen:sceneOpen,stepHero:stepHero,makeHero:makeHero,setBridge:function(a,b){setBridge(L,a,b)},tick:tick,get titleSel(){return titleSel},get titleCX(){return titleCX},writeSave:writeSave,hitEnemy:hitEnemy,hurtHero:hurtHero,get drips(){return drips},items:function(){return items},cell:function(c,n,i,X,Y,S){var o=ctx;ctx=c.getContext("2d");ctx.save();ctx.translate(X,Y);ctx.scale(S,S);drawCell(n,i,0,1,HERO_SC,1,{sx:1,sy:1,rot:0});ctx.restore();ctx=o;},pose:function(){var f=heroFrame(hero,G.t),a=hero.atk;return {k:f.s+":"+f.i,sw:!!f.ham,atk:a?a.kind+":"+(a.dirn||"")+":"+(a.n||0)+":"+a.t+":"+(a.air?1:0):"",fl:hero.flash,gr:hero.onGround,wall:hero.wall,dash:hero.dashT,inv:hero.invuln};},step:function(n){for(var i=0;i<(n||1);i++){if(tick()!=="hold")["jump","jumpAlt","dash","attack","heavy","burst","down","up","left","right","focus","call","claw"].forEach(function(k){pressed[k]=false;});}render(G.t,1/60,1);}};')
    js=js.replace('function frame(now){\n  requestAnimationFrame(frame);','function frame(now){\n  requestAnimationFrame(frame); if(window.__man) return;')
    js=js.replace('\nboot();','\nif(!/[?&]scenes/.test(location.search)) SCENES_ON = false;\nboot();',1)
for n in (8,9,10):
    b=base64.b64encode(open(root+'/art/asset%d.webp'%n,'rb').read()).decode()
    js=js.replace('@@ASSET%d@@'%n,'data:image/webp;base64,'+b)
import re
js=js.replace('@@META@@',open(root+'/art/meta.json').read())
js=js.replace('@@RIG@@',open(root+'/art/rig.json').read())
js=js.replace('@@FRAMES@@',open(root+'/art/frames.json').read())
js=js.replace('@@FREE@@',open(root+'/art/free.json').read())
js=js.replace('@@SHED@@',open(root+'/art/shed.json').read())
js=js.replace('@@MORROW@@',open(root+'/art/morrow.json').read())
js=js.replace('@@NPCS@@',open(root+'/art/npcs.json').read())
js=js.replace('@@BIRDS@@',open(root+'/art/birds.json').read())
js=js.replace('@@SOVEREIGN@@',open(root+'/art/sovereign.json').read())
js=js.replace('@@CANTOR@@',open(root+'/art/cantor.json').read())
js=re.sub(r'@@ART:(\w+)@@',lambda m:'data:image/webp;base64,'+base64.b64encode(open(root+'/art/'+m.group(1)+'.webp','rb').read()).decode(),js)
html=open(root+'/shell.html',encoding='utf-8').read().replace('/*CODE*/',js)
os.makedirs(root+'/dist',exist_ok=True)
out=root+'/debug.html' if debug else root+'/dist/Vesper_Deep.html'
open(out,'w',encoding='utf-8').write(html); print(out,len(html))
