// ================= AUDIO: everything is synthesized, nothing is loaded =================
var AU = { ctx: null, master: null, muted: false, amb: null, nextChime: 0, bossBeat: 0, lastStep: 0 };
function audioInit(){
  if(AU.ctx){ if(AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return;
  try{
    var a = AU.ctx = new AC();
    AU.master = a.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.9; AU.master.connect(a.destination);
    // a soft echo bus so the cave has walls
    var dl = a.createDelay(1); dl.delayTime.value = 0.31; var fb = a.createGain(); fb.gain.value = 0.34;
    var lp = a.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1800;
    dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(AU.master);
    AU.echo = a.createGain(); AU.echo.gain.value = 0.5; AU.echo.connect(dl);
    // drone: two detuned low voices through a slowly breathing filter
    var f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 190; f.Q.value = 3;
    var g = a.createGain(); g.gain.value = 0.085; f.connect(g); g.connect(AU.master);
    [55, 55.6, 82.4, 110.3].forEach(function(hz, i){ var o = a.createOscillator(); o.type = i < 2 ? 'sawtooth' : 'triangle'; o.frequency.value = hz; var og = a.createGain(); og.gain.value = i < 2 ? 0.5 : 0.25; o.connect(og); og.connect(f); o.start(); });
    var lfo = a.createOscillator(); lfo.frequency.value = 0.07; var lg = a.createGain(); lg.gain.value = 70; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
    // wind: filtered noise
    var nb = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), d = nb.getChannelData(0); for(var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = nb;
    var ns = a.createBufferSource(); ns.buffer = nb; ns.loop = true; var nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 420; nf.Q.value = 0.6;
    var ng = a.createGain(); ng.gain.value = 0.018; ns.connect(nf); nf.connect(ng); ng.connect(AU.master); ns.start();
    var l2 = a.createOscillator(); l2.frequency.value = 0.11; var l2g = a.createGain(); l2g.gain.value = 180; l2.connect(l2g); l2g.connect(nf.frequency); l2.start();
    AU.amb = g;
  }catch(e){ AU.ctx = null; }
}
function setMute(m){ AU.muted = m; if(AU.master) AU.master.gain.value = m ? 0 : 0.9; }
function tone(freq, dur, type, vol, slide, delay, echo){
  var a = AU.ctx; if(!a || AU.muted) return;
  var t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AU.master); if(echo) g.connect(AU.echo);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq, type, slide, delay, q){
  var a = AU.ctx; if(!a || AU.muted || !AU.noise) return;
  var t = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = AU.noise; s.loop = true; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 0.8;
  if(slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
var SCALE = [261.6, 311.1, 349.2, 392, 466.2, 523.3, 622.3, 698.5];
function bellTone(hz, vol, len){ [1, 2.76, 5.4, 8.9].forEach(function(m, i){ tone(hz * m, (len || 2.2) / (1 + i * 0.7), 'sine', (vol || 0.2) / (1 + i * 1.3), 0, 0, true); }); }
var SFX = {
  step: function(){ noise(0.07, 0.05, 520 + Math.random() * 200, 'lowpass'); tone(90, 0.05, 'sine', 0.03); },
  jump: function(){ noise(0.12, 0.05, 700, 'bandpass', 1500); },
  jump2: function(){ noise(0.1, 0.06, 1200, 'bandpass', 2600); tone(784, 0.14, 'sine', 0.07, 1175, 0, true); tone(1568, 0.09, 'triangle', 0.035, 0, 0.03, true); noise(0.06, 0.05, 5200, 'highpass', 0, 0.01); },
  land: function(v){ noise(0.14, 0.05 + v * 0.1, 320, 'lowpass'); tone(70, 0.12, 'sine', 0.06 + v * 0.1, 40); },
  dash: function(){ noise(0.22, 0.14, 2400, 'bandpass', 500, 0, 1.4); tone(420, 0.18, 'sine', 0.04, 160); },
  veil: function(){ tone(880, 0.3, 'sine', 0.08, 1760, 0, true); noise(0.3, 0.1, 3200, 'bandpass', 900, 0, 3); },
  wall: function(){ noise(0.1, 0.07, 900, 'bandpass'); tone(130, 0.08, 'triangle', 0.06, 200); },
  swing: function(n){ noise(0.11, 0.1, 1700 + n * 300, 'bandpass', 600, 0, 1.2); },
  hit: function(){ tone(210, 0.1, 'square', 0.09, 70); noise(0.09, 0.14, 2600, 'highpass'); tone(990, 0.16, 'sine', 0.05, 0, 0, true); },
  block: function(){ tone(830, 0.16, 'square', 0.07); tone(1245, 0.22, 'triangle', 0.08, 0, 0, true); noise(0.05, 0.1, 4000, 'highpass'); },
  windup: function(){ tone(70, 0.36, 'sawtooth', 0.07, 190); noise(0.36, 0.04, 300, 'bandpass', 1400); },
  slam: function(){ tone(82, 0.5, 'sine', 0.42, 30); noise(0.32, 0.3, 900, 'lowpass', 120); bellTone(196, 0.16, 1.4); },
  crack: function(){ noise(0.4, 0.28, 1400, 'lowpass', 200); for(var i = 0; i < 5; i++) tone(300 + Math.random() * 500, 0.1, 'square', 0.04, 80, i * 0.04); },
  shatter: function(){ noise(0.25, 0.16, 3600, 'highpass'); for(var i = 0; i < 6; i++) tone(1400 + Math.random() * 2400, 0.14, 'sine', 0.045, 0, i * 0.025, true); },
  tell: function(p){ tone(900 * (p || 1), 0.07, 'triangle', 0.09, 1400 * (p || 1)); tone(900 * (p || 1), 0.07, 'triangle', 0.09, 1400 * (p || 1), 0.1); },
  hurt: function(){ tone(240, 0.3, 'sawtooth', 0.16, 90); noise(0.2, 0.16, 800, 'lowpass'); },
  shard: function(n){ tone(SCALE[n % 8] * 4, 0.16, 'sine', 0.07, 0, 0, true); },
  heal: function(){ [0, 2, 4, 7].forEach(function(s, i){ tone(SCALE[s % 8] * (s > 6 ? 2 : 2), 0.5, 'sine', 0.09, 0, i * 0.09, true); }); },
  guard: function(){ tone(520, 0.09, 'triangle', 0.05, 780); noise(0.04, 0.05, 3000, 'highpass'); },
  drip: function(v){ tone(1300 + Math.random() * 700, 0.07, 'sine', 0.012 + (v || 0) * 0.02, 600); },
  focus: function(){ tone(196, 0.9, 'sine', 0.05, 392); },
  burst: function(){ noise(0.4, 0.3, 500, 'bandpass', 4200, 0, 0.9); bellTone(392, 0.2, 1.6); tone(60, 0.4, 'sine', 0.3, 30); },
  bell: function(i){ bellTone(SCALE[(i * 2) % 8] * (i === 4 ? 0.25 : 1), i === 4 ? 0.4 : 0.24, i === 4 ? 4.5 : 2.6); },
  dull: function(){ tone(110, 0.25, 'triangle', 0.14, 70); noise(0.1, 0.08, 300, 'lowpass'); },
  note: function(i, soft){ bellTone(SCALE[[0, 2, 4, 5][i]] * 2, soft ? 0.07 : 0.2, soft ? 1.2 : 2); },
  solve: function(){ [0, 2, 4, 7, 4, 7].forEach(function(s, i){ tone(SCALE[s] * 2, 1.2, 'sine', 0.1, 0, i * 0.13, true); }); },
  gate: function(){ noise(0.6, 0.16, 180, 'lowpass'); tone(55, 0.6, 'sawtooth', 0.08, 40); },
  tick: function(){ tone(1500, 0.03, 'square', 0.025); },
  shoot: function(){ tone(520, 0.2, 'sawtooth', 0.06, 180); noise(0.1, 0.06, 1800, 'bandpass'); },
  reflect: function(){ tone(700, 0.18, 'square', 0.08, 1500); bellTone(784, 0.1, 0.8); },
  die: function(){ noise(0.3, 0.2, 2000, 'bandpass', 300); tone(300, 0.3, 'triangle', 0.1, 60); },
  roar: function(){ tone(96, 1.1, 'sawtooth', 0.3, 46); tone(143, 1.0, 'square', 0.12, 60); noise(1.0, 0.26, 700, 'bandpass', 250, 0, 0.7); },
  wave: function(){ noise(0.5, 0.2, 240, 'lowpass', 900); tone(50, 0.5, 'sine', 0.24, 90); },
  relic: function(){ [0, 3, 5, 7].forEach(function(s, i){ bellTone(SCALE[s] * 1, 0.16, 3); }); tone(110, 2.5, 'sine', 0.12, 220, 0, true); },
  rest: function(){ [0, 4, 7].forEach(function(s, i){ tone(SCALE[s], 1.4, 'sine', 0.08, 0, i * 0.2, true); }); },
  death: function(){ tone(196, 1.6, 'sawtooth', 0.16, 49); noise(1.2, 0.2, 1200, 'lowpass', 80); },
  toll: function(big){ bellTone(big ? 392 : 587.3, big ? 0.15 : 0.09, big ? 1.5 : 0.9); tone(big ? 784 : 1174.7, 0.12, 'triangle', 0.035, 0, 0, true); },
  purge: function(){ noise(0.5, 0.15, 5200, 'bandpass', 1400, 0, 2.2); for(var i = 0; i < 7; i++) tone(2600 - i * 240 + Math.random() * 120, 0.06, 'square', 0.026, 0, i * 0.045); bellTone(293.7, 0.14, 2.4); },
  snap: function(){ tone(1900 + Math.random() * 600, 0.05, 'square', 0.03, 600); noise(0.03, 0.05, 5200, 'highpass'); },
  repel: function(){ bellTone(440, 0.2, 1.8); noise(0.16, 0.1, 2400, 'bandpass', 600, 0, 1.4); },
  seize: function(){ for(var i = 0; i < 9; i++) tone(1500 - i * 130, 0.035, 'square', 0.026, 0, i * 0.05); noise(0.5, 0.04, 6400, 'highpass', 0, 0.05); },
  ash: function(){ noise(0.7, 0.04, 2600, 'lowpass', 500, 0, 0.6); },
  freed: function(){ [0, 2, 4].forEach(function(s, i){ tone(SCALE[s] * 2, 1.3, 'sine', 0.08, 0, i * 0.16, true); }); tone(SCALE[0], 1.6, 'triangle', 0.04, 0, 0, true); },
  ui: function(){ tone(660, 0.08, 'sine', 0.06); }
};
function sfx(name, a){ if(AU.ctx && !AU.muted && SFX[name]) try{ SFX[name](a); }catch(e){} }
function audioTick(){
  var a = AU.ctx; if(!a || AU.muted) return;
  if(a.currentTime > AU.nextChime){
    AU.nextChime = a.currentTime + 3.5 + Math.random() * 6;
    var n = SCALE[Math.floor(Math.random() * 8)] * (Math.random() < 0.5 ? 2 : 4);
    tone(n, 2.4, 'sine', 0.022, 0, 0, true); if(Math.random() < 0.4) tone(n * 1.5, 2, 'sine', 0.014, 0, 0.35, true);
  }
  if(G.fight && G.mode === 'play' && a.currentTime > AU.bossBeat){
    AU.bossBeat = a.currentTime + (boss && boss.phase === 2 ? 0.42 : 0.56);
    tone(58, 0.22, 'sine', 0.2, 34); noise(0.05, 0.03, 200, 'lowpass');
  }
}
