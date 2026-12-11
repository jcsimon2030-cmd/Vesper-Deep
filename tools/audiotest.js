// Renders the score and the effects offline and measures them: node tools/audiotest.js [out.wav]
// Three passages (alone in the Nave, a fight, the Sovereign), each with the effects that go with it. Fails on clipping, on silence, on a passage
// far louder or quieter than the others, or on any error. The levels are measured; nobody has listened to it.
const { chromium } = require('playwright'); const fs = require('fs'); const wav = process.argv[2];
(async()=>{
  const b = await chromium.launch({ args:['--autoplay-policy=no-user-gesture-required'] }); const p = await b.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.stack.slice(0,300))); p.on('console',m=>{ if(m.type()==='error') errs.push(m.text()); });
  await p.goto('file://'+__dirname+'/../debug.html'); await p.waitForTimeout(1600); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const r = await p.evaluate(async(wantWav)=>{
    const g=window.__g, AU=g.AU, SR=44100, SEG=[['alone in the Nave',0,32],['a fight',32,58],['the Sovereign',58,90]], T=90;
    window.__man=true; g.step(5);
    const off=new OfflineAudioContext(2, SR*T, SR); AU.ctx=null; AU.muted=false; AU.mus.next=0; AU.mus.step=0; AU.mus.I=0; AU.mus.duck=-1; AU.clock=0; g.audioInit(off);
    if(AU.ctx!==off) return { err:'offline context was not taken' };
    const calm=['step','step','jump','step','land','swing','step','dash','step','jump2','drip','chirp','step','shard','mcall','mdive','shard','shard','reveal','mnope'], fight=['swing','hit','toll','swing','hit','toll','glint','parry','break','swing','hit','riposte','purge','dash','pass','guard','block','swing','hit','toll','unlatch','plate','plate','sift','freed','mcall','mdive','morrow','slip','mshield','mguard','hurt','gbreak'],
      bossfx=['roar','swing','hit','toll','slam','wave','shatter','swing','hit','glint','parry','break','shoot','reflect','hit','toll','dash','burst','hit','riposte','crack'];
    let used={}, n=0, voices=0; const boss=g.boss, hero=g.hero, G=g.G; G.mode='play';
    for(let f=0; f<T*60; f++){ const t=f/60; AU.clock=t;
      if(t<32){ G.fight=false; hero.invuln=0; if(f%24===0){ const k=calm[(n++)%calm.length]; g.sfx(k,k==='land'?0.5:(n%3)); used[k]=1; } }
      else if(t<58){ G.fight=false; hero.invuln=t<54?100:0; if(f%14===0){ const k=fight[(n++)%fight.length]; g.sfx(k,1); used[k]=1; } }
      else { G.fight=true; if(boss){ boss.dead=false; boss.phase=t>74?2:1; } hero.invuln=0; if(f%16===0){ const k=bossfx[(n++)%bossfx.length]; g.sfx(k,1); used[k]=1; } }
      g.audioTick(); }
    const inten=AU.mus.I;
    const buf=await off.startRendering(); AU.clock=null;
    const L=buf.getChannelData(0), R=buf.getChannelData(1), out={ segs:[], used:Object.keys(used).length, inten };
    let peak=0, clip=0, dc=0; for(let i=0;i<L.length;i++){ const a=Math.max(Math.abs(L[i]),Math.abs(R[i])); if(a>peak) peak=a; if(a>=0.999) clip++; dc+=L[i]; }
    out.peak=peak; out.clip=clip; out.dc=dc/L.length; out.nan=L.some(v=>v!==v)?1:0;
    const db=x=>20*Math.log10(Math.max(1e-9,x));
    for(const [name,t0,t1] of SEG){ let s=0, pk=0, lo=0, hi=0, y1=0, y2=0, minw=1e9, maxw=0; const a=t0*SR, z=t1*SR, kl=2*Math.PI*200/SR, kh=2*Math.PI*2500/SR;
      for(let i=a;i<z;i++){ const m=(L[i]+R[i])/2; s+=m*m; const ab=Math.abs(m); if(ab>pk) pk=ab; y1+=(m-y1)*kl; lo+=y1*y1; y2+=(m-y2)*kh; const h=m-y2; hi+=h*h; }
      for(let w=a;w+SR<=z;w+=SR){ let ws=0; for(let i=w;i<w+SR;i++){ const m=(L[i]+R[i])/2; ws+=m*m; } ws=Math.sqrt(ws/SR); if(ws<minw) minw=ws; if(ws>maxw) maxw=ws; }
      const rms=Math.sqrt(s/(z-a)); out.segs.push({ name, rms:+db(rms).toFixed(1), peak:+db(pk).toFixed(1), low:+db(Math.sqrt(lo/(z-a))).toFixed(1), high:+db(Math.sqrt(hi/(z-a))).toFixed(1), quietest:+db(minw).toFixed(1), loudest:+db(maxw).toFixed(1) }); }
    out.peakDb=+db(peak).toFixed(2);
    if(wantWav){ // 22 kHz mono 16-bit, base64
      const N=Math.floor(L.length/2), dv=new DataView(new ArrayBuffer(44+N*2)); const W=(o,s)=>{ for(let i=0;i<s.length;i++) dv.setUint8(o+i,s.charCodeAt(i)); };
      W(0,'RIFF'); dv.setUint32(4,36+N*2,true); W(8,'WAVEfmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true); dv.setUint32(24,SR/2,true); dv.setUint32(28,SR,true); dv.setUint16(32,2,true); dv.setUint16(34,16,true); W(36,'data'); dv.setUint32(40,N*2,true);
      for(let i=0;i<N;i++){ const m=(L[i*2]+R[i*2]+L[i*2+1]+R[i*2+1])/4; dv.setInt16(44+i*2,Math.max(-1,Math.min(1,m))*32767,true); }
      let bin=''; const u8=new Uint8Array(dv.buffer); for(let i=0;i<u8.length;i+=8192) bin+=String.fromCharCode.apply(null,u8.subarray(i,i+8192)); out.wav=btoa(bin); }
    return out; }, !!wav);
  if(r.err){ console.log('FAILED', r.err); await b.close(); return; }
  if(r.wav){ fs.writeFileSync(wav, Buffer.from(r.wav,'base64')); delete r.wav; }
  let bad=[]; const S=r.segs;
  if(r.clip) bad.push(r.clip+' samples at full scale'); if(r.nan) bad.push('NaN in the output'); if(r.peakDb>-0.3) bad.push('peak '+r.peakDb+' dB'); if(Math.abs(r.dc)>0.002) bad.push('DC offset '+r.dc);
  S.forEach(s=>{ if(s.rms<-40) bad.push(s.name+' is nearly silent ('+s.rms+' dB)'); if(s.quietest<-55) bad.push(s.name+' has a dead second ('+s.quietest+' dB)'); if(s.rms>-10) bad.push(s.name+' is very loud ('+s.rms+' dB)'); });
  if(S[1].rms<=S[0].rms) bad.push('the fight is no louder than being alone'); if(S[2].rms-S[0].rms>16) bad.push('the Sovereign is '+(S[2].rms-S[0].rms).toFixed(1)+' dB over the calm passage');
  if(errs.length) bad.push('errors '+JSON.stringify(errs.slice(0,3)));
  S.forEach(s=>console.log(s.name.padEnd(20), 'rms', s.rms, 'dB  peak', s.peak, 'dB  below 200 Hz', s.low, ' above 2.5 kHz', s.high, ' quietest second', s.quietest, ' loudest', s.loudest));
  console.log('overall peak', r.peakDb, 'dB, samples at full scale', r.clip, ', effects played', r.used, ', intensity at the end', r.inten.toFixed(2));
  console.log(bad.length?'FAILED\n  '+bad.join('\n  '):'ALL PASS'); await b.close();
})();
