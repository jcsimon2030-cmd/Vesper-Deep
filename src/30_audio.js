// ================= AUDIO: everything is synthesized, nothing is loaded =================
// Three buses into one master: the score, the effects, and a hall they both send to (a convolution reverb whose impulse is made here, so the cave has walls).
// A compressor on the way out keeps a crowded moment from clipping. clock: a stand-in for the context's own time, set only by the offline render that
// checks levels (tools/audiotest.js).
var AU = { ctx: null, master: null, muted: false, clock: null, mus: { next: 0, step: 0, I: 0, key: 0, bpm: 66, prog: 0, phrase: null, k: 0, duck: -1 } };
function auNow(){ return AU.clock != null ? AU.clock : AU.ctx.currentTime; }
function audioInit(given){
  if(AU.ctx){ if(AU.ctx.state === 'suspended') AU.ctx.resume(); return; }
  var AC = window.AudioContext || window.webkitAudioContext; if(!AC && !given) return;
  try{
    var a = AU.ctx = given || new AC(), sr = a.sampleRate, i, c, d, u, n, lp;
    AU.out = a.createDynamicsCompressor(); AU.out.threshold.value = -15; AU.out.knee.value = 10; AU.out.ratio.value = 5; AU.out.attack.value = 0.004; AU.out.release.value = 0.22; AU.out.connect(a.destination);
    AU.master = a.createGain(); AU.master.gain.value = AU.muted ? 0 : 0.8; AU.master.connect(AU.out);
    // the hall: three seconds of noise dying away, darker as it goes
    var len = Math.floor(sr * 3), ib = a.createBuffer(2, len, sr);
    for(c = 0; c < 2; c++){ d = ib.getChannelData(c); lp = 0; for(i = 0; i < len; i++){ u = i / len; n = (Math.random() * 2 - 1) * Math.pow(1 - u, 2.8) * Math.min(1, i / (sr * 0.012)); lp += (n - lp) * (0.72 - 0.6 * u); d[i] = lp; } }
    AU.hall = a.createConvolver(); AU.hall.buffer = ib; var hg = a.createGain(); hg.gain.value = 0.5; AU.hall.connect(hg); hg.connect(AU.master);
    AU.rev = a.createGain(); AU.rev.gain.value = 1; AU.rev.connect(AU.hall);
    // a soft echo, itself heard in the hall
    var dl = a.createDelay(1); dl.delayTime.value = 0.31; var fb = a.createGain(); fb.gain.value = 0.32;
    var elp = a.createBiquadFilter(); elp.type = 'lowpass'; elp.frequency.value = 1800;
    dl.connect(elp); elp.connect(fb); fb.connect(dl); elp.connect(AU.master); var er = a.createGain(); er.gain.value = 0.35; elp.connect(er); er.connect(AU.rev);
    AU.echo = a.createGain(); AU.echo.gain.value = 0.45; AU.echo.connect(dl);
    // effects: dry, with a little of the hall on everything
    AU.fx = a.createGain(); AU.fx.gain.value = 1; AU.fx.connect(AU.master); var fr = a.createGain(); fr.gain.value = 0.14; AU.fx.connect(fr); fr.connect(AU.rev);
    // the score, through a filter that closes when he is down or the game is held
    AU.mbus = a.createBiquadFilter(); AU.mbus.type = 'lowpass'; AU.mbus.frequency.value = 9000; AU.mg = a.createGain(); AU.mg.gain.value = 0.9; AU.mbus.connect(AU.mg); AU.mg.connect(AU.master);
    var mr = a.createGain(); mr.gain.value = 0.42; AU.mbus.connect(mr); mr.connect(AU.rev);
    // wind: filtered noise
    var nb = a.createBuffer(1, sr * 2, sr); d = nb.getChannelData(0); for(i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    AU.noise = nb;
    var ns = a.createBufferSource(); ns.buffer = nb; ns.loop = true; var nf = a.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 420; nf.Q.value = 0.6;
    var ng = a.createGain(); ng.gain.value = 0.016; ns.connect(nf); nf.connect(ng); ng.connect(AU.master); ns.start();
    var l2 = a.createOscillator(); l2.frequency.value = 0.11; var l2g = a.createGain(); l2g.gain.value = 180; l2.connect(l2g); l2g.connect(nf.frequency); l2.start();
  }catch(e){ AU.ctx = null; }
}
function setMute(m){ AU.muted = m; if(AU.master) AU.master.gain.value = m ? 0 : 0.8; }
function tone(freq, dur, type, vol, slide, delay, echo){
  var a = AU.ctx; if(!a || AU.muted) return;
  var t = auNow() + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t);
  if(slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(AU.fx); if(echo) g.connect(AU.echo);
  o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, vol, freq, type, slide, delay, q){
  var a = AU.ctx; if(!a || AU.muted || !AU.noise) return;
  var t = auNow() + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = AU.noise; s.loop = true; f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq, t); f.Q.value = q || 0.8;
  if(slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(AU.fx); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
var SCALE = [261.6, 311.1, 349.2, 392, 466.2, 523.3, 622.3, 698.5];
function bellTone(hz, vol, len, delay){ [1, 2.76, 5.4, 8.9].forEach(function(m, i){ tone(hz * m, (len || 2.2) / (1 + i * 0.7), 'sine', (vol || 0.2) / (1 + i * 1.3), 0, delay || 0, true); }); }
var SFX = {
  step: function(){ noise(0.07, 0.05, 520 + Math.random() * 200, 'lowpass'); tone(90, 0.05, 'sine', 0.03); },
  jump: function(){ noise(0.12, 0.05, 700, 'bandpass', 1500); },
  jump2: function(){ noise(0.1, 0.06, 1200, 'bandpass', 2600); tone(784, 0.14, 'sine', 0.07, 1175, 0, true); tone(1568, 0.09, 'triangle', 0.035, 0, 0.03, true); noise(0.06, 0.05, 5200, 'highpass', 0, 0.01); },
  land: function(v){ noise(0.14, 0.05 + v * 0.1, 320, 'lowpass'); tone(70, 0.12, 'sine', 0.06 + v * 0.1, 40); },
  dash: function(){ noise(0.24, 0.13, 3200, 'bandpass', 500, 0, 1.4); noise(0.1, 0.05, 6500, 'highpass', 0, 0.01); tone(520, 0.2, 'sine', 0.045, 150); tone(1318, 0.16, 'sine', 0.02, 659, 0.02, true); },
  veil: function(){ tone(880, 0.3, 'sine', 0.08, 1760, 0, true); noise(0.3, 0.1, 3200, 'bandpass', 900, 0, 3); },
  wall: function(){ noise(0.1, 0.07, 900, 'bandpass'); tone(130, 0.08, 'triangle', 0.06, 200); },
  swing: function(n){ noise(0.12, 0.1, 1500 + n * 320, 'bandpass', 560, 0, 1.3); noise(0.07, 0.04, 700, 'bandpass', 2400 + n * 300, 0, 2); tone(170 - n * 18, 0.1, 'sine', 0.035, 90); },
  hit: function(){ tone(150, 0.13, 'sine', 0.17, 56); tone(210, 0.09, 'square', 0.07, 70); noise(0.08, 0.13, 2600, 'highpass'); noise(0.05, 0.1, 900, 'bandpass', 300, 0, 2); tone(990, 0.2, 'sine', 0.05, 0, 0, true); tone(1487, 0.14, 'sine', 0.022, 0, 0.005, true); },
  block: function(){ tone(830, 0.16, 'square', 0.07); tone(1245, 0.22, 'triangle', 0.08, 0, 0, true); noise(0.05, 0.1, 4000, 'highpass'); },
  windup: function(){ tone(70, 0.36, 'sawtooth', 0.07, 190); noise(0.36, 0.04, 300, 'bandpass', 1400); },
  slam: function(){ tone(82, 0.5, 'sine', 0.42, 30); noise(0.32, 0.3, 900, 'lowpass', 120); bellTone(196, 0.16, 1.4); },
  crack: function(){ noise(0.4, 0.28, 1400, 'lowpass', 200); for(var i = 0; i < 5; i++) tone(300 + Math.random() * 500, 0.1, 'square', 0.04, 80, i * 0.04); },
  shatter: function(){ noise(0.25, 0.16, 3600, 'highpass'); for(var i = 0; i < 6; i++) tone(1400 + Math.random() * 2400, 0.14, 'sine', 0.045, 0, i * 0.025, true); },
  tell: function(p){ tone(900 * (p || 1), 0.07, 'triangle', 0.09, 1400 * (p || 1)); tone(900 * (p || 1), 0.07, 'triangle', 0.09, 1400 * (p || 1), 0.1); },
  hurt: function(){ tone(240, 0.3, 'sawtooth', 0.16, 90); noise(0.2, 0.16, 800, 'lowpass'); },
  shard: function(n){ tone(SCALE[n % 8] * 4, 0.16, 'sine', 0.07, 0, 0, true); },
  heal: function(){ [0, 2, 4, 7].forEach(function(s, i){ tone(SCALE[s % 8] * (s > 6 ? 2 : 2), 0.5, 'sine', 0.09, 0, i * 0.09, true); }); },
  guard: function(){ tone(520, 0.1, 'triangle', 0.05, 780); tone(1046, 0.16, 'sine', 0.025, 0, 0.02, true); noise(0.05, 0.05, 3000, 'highpass'); },
  // the ward and the grip: a blow turned at the last moment, the ward breaking, a grip breaking, the clean note through an open one, the warning before a
  // blow (a: 1 for one that goes through a held ward), a dash taken through a blow, and through a body
  parry: function(){ tone(1568, 0.55, 'sine', 0.12, 0, 0, true); tone(2349, 0.42, 'sine', 0.07, 0, 0.012, true); tone(3136, 0.3, 'triangle', 0.035, 0, 0.03, true); noise(0.05, 0.17, 5200, 'highpass'); tone(196, 0.16, 'square', 0.06, 98); tone(98, 0.2, 'sine', 0.14, 49); },
  gbreak: function(){ noise(0.38, 0.22, 2600, 'bandpass', 280, 0, 1.1); tone(330, 0.42, 'sawtooth', 0.09, 66); for(var i = 0; i < 6; i++) tone(1300 + Math.random() * 2600, 0.12, 'sine', 0.04, 0, i * 0.022, true); },
  'break': function(){ tone(130, 0.5, 'sine', 0.28, 44); noise(0.26, 0.17, 1200, 'lowpass', 180); bellTone(261.6, 0.15, 1.8); tone(523.3, 0.3, 'triangle', 0.05, 1046.5, 0.03, true); },
  riposte: function(){ bellTone(392, 0.2, 2.6); bellTone(587.3, 0.13, 2.2, 0.05); bellTone(784, 0.09, 1.8, 0.1); tone(65, 0.6, 'sine', 0.34, 30); noise(0.5, 0.1, 6000, 'highpass', 1200, 0.02); noise(0.12, 0.16, 1800, 'bandpass', 400, 0, 1.5); },
  glint: function(a){ if(a){ tone(1480, 0.1, 'square', 0.03, 1397); tone(2093, 0.16, 'sine', 0.04, 0, 0.05, true); tone(110, 0.2, 'sawtooth', 0.045, 78); } else { tone(2093, 0.09, 'sine', 0.045, 2637); tone(3136, 0.14, 'sine', 0.028, 0, 0.05, true); } },
  slip: function(){ noise(0.22, 0.09, 1200, 'bandpass', 5200, 0, 1.6); tone(1175, 0.2, 'sine', 0.05, 1760, 0.02, true); },
  pass: function(){ noise(0.16, 0.055, 2600, 'bandpass', 900, 0, 2); tone(880, 0.12, 'sine', 0.018, 1320, 0, true); },
  // Morrow: her voice (a: which of her few notes), the blow that breaks a wind-up, her answer when she is sent, the stoop, the shelter going up and taking a blow,
  // her no when the seed is spent, and the light she lets go on what is hidden
  chirp: function(a){ var n = a || 0; tone(2300 + n * 210, 0.07, 'sine', 0.032, 3300 + n * 210, 0, true); tone(2900 + n * 120, 0.09, 'sine', 0.026, 4100, 0.09, true); },
  morrow: function(){ for(var i = 0; i < 4; i++) tone(3300 - i * 260, 0.05, 'triangle', 0.038, 0, i * 0.035, true); noise(0.12, 0.08, 3000, 'bandpass', 800, 0.1, 2); tone(196, 0.14, 'sine', 0.07, 98, 0.12); },
  mcall: function(){ tone(2100, 0.06, 'sine', 0.034, 3000, 0, true); tone(2800, 0.08, 'sine', 0.03, 3900, 0.06, true); noise(0.16, 0.04, 1400, 'bandpass', 5200, 0.02, 1.4); },
  mdive: function(){ noise(0.2, 0.07, 5200, 'bandpass', 900, 0, 1.6); tone(1800, 0.16, 'triangle', 0.028, 700, 0, true); },
  mshield: function(){ bellTone(784, 0.07, 1.4); bellTone(1174.7, 0.05, 1.2, 0.06); noise(0.3, 0.03, 900, 'bandpass', 4200, 0, 1.2); },
  mguard: function(){ bellTone(523.3, 0.16, 1.6); bellTone(784, 0.1, 1.3, 0.03); tone(90, 0.3, 'sine', 0.22, 45); noise(0.16, 0.12, 2400, 'bandpass', 500, 0, 1.4); tone(2600, 0.07, 'sine', 0.03, 1500, 0.1, true); },
  mnope: function(){ tone(1500, 0.07, 'sine', 0.03, 1150, 0, true); tone(1150, 0.1, 'sine', 0.028, 900, 0.09, true); },
  reveal: function(){ [0, 2, 4, 5, 7].forEach(function(sc, i){ tone(SCALE[sc] * 4, 0.55, 'sine', 0.032, 0, i * 0.07, true); }); noise(0.5, 0.025, 6000, 'highpass', 0, 0, 0.5); },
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
  // the Cantor's voice: an old man's held note, a little under itself, the bell humming an octave up
  hymn: function(i){ var f = [196, 233.1, 174.6, 261.6][i || 0]; tone(f, 1.2, 'triangle', 0.1, f * 0.985); tone(f * 1.005, 1.1, 'sawtooth', 0.025, f * 0.99); bellTone(f * 2, 0.08, 1.6); },
  // the Cantor's three calls, one before each song, so the ear knows which is coming before the eye does:
  // 0 the hymn, a breath drawn in on a rising fourth; 1 the long note, a low toll; 2 the peal, the high bells, close together
  ccall: function(i){
    if(!i){ tone(196, 0.5, 'triangle', 0.1, 261.6); tone(392, 0.45, 'sine', 0.03, 523.3, 0.04, true); noise(0.45, 0.05, 900, 'bandpass', 2400, 0, 1.2); }
    else if(i === 1){ bellTone(98, 0.24, 2.4); tone(65.4, 0.8, 'sine', 0.22, 49); noise(0.3, 0.06, 260, 'lowpass', 120); }
    else { bellTone(784, 0.1, 1.6); bellTone(1046.5, 0.08, 1.4, 0.07); bellTone(1568, 0.06, 1.2, 0.14); tone(110, 0.5, 'sawtooth', 0.04, 82); }
  },
  toll: function(big){ bellTone(big ? 392 : 587.3, big ? 0.15 : 0.09, big ? 1.5 : 0.9); tone(big ? 784 : 1174.7, 0.12, 'triangle', 0.035, 0, 0, true); },
  purge: function(){ noise(0.5, 0.15, 5200, 'bandpass', 1400, 0, 2.2); for(var i = 0; i < 7; i++) tone(2600 - i * 240 + Math.random() * 120, 0.06, 'square', 0.026, 0, i * 0.045); bellTone(293.7, 0.14, 2.4); },
  snap: function(){ tone(1900 + Math.random() * 600, 0.05, 'square', 0.03, 600); noise(0.03, 0.05, 5200, 'highpass'); },
  repel: function(){ bellTone(440, 0.2, 1.8); noise(0.16, 0.1, 2400, 'bandpass', 600, 0, 1.4); },
  seize: function(){ for(var i = 0; i < 9; i++) tone(1500 - i * 130, 0.035, 'square', 0.026, 0, i * 0.05); noise(0.5, 0.04, 6400, 'highpass', 0, 0.05); },
  ash: function(){ noise(0.7, 0.04, 2600, 'lowpass', 500, 0, 0.6); },
  // the shell coming off: the catch letting go, a plate leaving (a: how big), a plate landing on stone (a: how hard)
  unlatch: function(){ tone(190, 0.18, 'triangle', 0.07, 70); noise(0.12, 0.07, 900, 'bandpass', 300); },
  plate: function(a){ var b = a || 1; tone((860 + Math.random() * 520) / b, 0.07, 'triangle', 0.032, 300 / b); noise(0.04, 0.035, 3600 / b, 'bandpass'); },
  sift: function(a){ var v = a || 1; noise(0.55, 0.028 * v, 5200, 'highpass', 0, 0, 0.5); noise(0.4, 0.02 * v, 1800, 'bandpass', 900, 0.05, 2); },
  clank: function(a){ var v = a || 1; noise(0.07, 0.05 * v, 1500 + Math.random() * 1400, 'bandpass', 600, 0, 3); tone(240 + Math.random() * 220, 0.06, 'square', 0.013 * v, 120); },
  freed: function(){ [0, 2, 4].forEach(function(s, i){ tone(SCALE[s] * 2, 1.3, 'sine', 0.08, 0, i * 0.16, true); }); tone(SCALE[0], 1.6, 'triangle', 0.04, 0, 0, true); },
  ui: function(){ tone(660, 0.08, 'sine', 0.06); },
  radio: function(){ noise(0.5, 0.05, 1900, 'bandpass', 0, 0, 2.2); noise(0.18, 0.035, 3400, 'bandpass', 0, 0.32, 3); tone(1020, 0.12, 'square', 0.008, 0, 0.1); }
};
function sfx(name, a){ if(AU.ctx && !AU.muted && SFX[name]) try{ SFX[name](a); }catch(e){} }

// ---------- the score ----------
// A slow round in a minor key, written out here and played as it goes: a pad that moves through four chords, a low root under it, a plucked figure over it, and
// a tune that comes and goes. Each region has its own key and pace. When something has seen him the drum comes in under it and the figure tightens; when it
// loses him they fall away again. The Sovereign has a round of its own.
// A chord: semitones from the key's root, and whether its third is major.
var MUS_PROG = [[[0, 0], [8, 1], [3, 1], [10, 1]], [[0, 0], [5, 0], [8, 1], [7, 0]], [[0, 0], [10, 1], [8, 1], [10, 1]], [[0, 0], [3, 1], [5, 0], [0, 0]], [[0, 0], [8, 1], [5, 0], [7, 1]]];
var MUS_REG = { hollow: { key: 0, bpm: 66, prog: 0, th: 0 }, span: { key: -2, bpm: 62, prog: 1, th: 1 }, walk: { key: 3, bpm: 72, prog: 2, th: 0 }, shaft: { key: -5, bpm: 60, prog: 3, th: 1 },
  vault: { key: 5, bpm: 69, prog: 0, th: 1 }, reliq: { key: -3, bpm: 58, prog: 1, th: 0 }, sanctum: { key: -4, bpm: 64, prog: 3, th: 1 } };
// The tunes: which step of the chord's sixteen, and which note of the key (semitones above its root). Two phrases each, a call and its answer.
var MUS_TUNE = [[{ 0: 7, 3: 10, 6: 12, 12: 7 }, { 0: 15, 4: 12, 8: 10, 12: 7 }], [{ 0: 12, 6: 10, 8: 7, 14: 5 }, { 2: 3, 6: 5, 8: 7, 14: 12 }]];
var MUS_ARP = ['x..x..x...x..x..', 'x.xx.xx.x.xx.xx.', 'xxxxxxxxxxxxxxxx'], MUS_PAT = [0, 2, 1, 2, 0, 1, 2, 1];
function musHz(semi){ return 130.81 * Math.pow(2, (semi + AU.mus.key) / 12); }
function mNote(at, hz, dur, type, vol, atk, cut, send){
  var a = AU.ctx, o = a.createOscillator(), g = a.createGain(), f;
  o.type = type; o.frequency.setValueAtTime(hz, at);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + atk); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  if(cut){ f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(cut, at); f.Q.value = 0.7; o.connect(f); f.connect(g); } else o.connect(g);
  g.connect(AU.mbus); if(send) g.connect(AU.echo);
  o.start(at); o.stop(at + dur + 0.05);
}
function mPad(at, hz, dur, vol, cut){
  var a = AU.ctx, g = a.createGain(), f = a.createBiquadFilter(), i, o;
  f.type = 'lowpass'; f.Q.value = 0.5; f.frequency.setValueAtTime(cut * 0.6, at); f.frequency.linearRampToValueAtTime(cut, at + dur * 0.5); f.frequency.linearRampToValueAtTime(cut * 0.6, at + dur * 1.2);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + dur * 0.3); g.gain.setValueAtTime(vol, at + dur * 0.7); g.gain.linearRampToValueAtTime(0.0001, at + dur * 1.22);
  for(i = 0; i < 2; i++){ o = a.createOscillator(); o.type = i ? 'triangle' : 'sawtooth'; o.frequency.value = hz; o.detune.value = i ? 7 : -6; o.connect(f); o.start(at); o.stop(at + dur * 1.22 + 0.05); }
  f.connect(g); g.connect(AU.mbus);
}
function mDrum(at, vol, rim){
  var a = AU.ctx, o, g = a.createGain(), s, f;
  if(rim){
    s = a.createBufferSource(); s.buffer = AU.noise; f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5200;
    g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05); s.connect(f); f.connect(g); g.connect(AU.mbus); s.start(at, Math.random()); s.stop(at + 0.08); return;
  }
  o = a.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(112, at); o.frequency.exponentialRampToValueAtTime(46, at + 0.16);
  g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(vol, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.38); o.connect(g); g.connect(AU.mbus); o.start(at); o.stop(at + 0.42);
  s = a.createBufferSource(); s.buffer = AU.noise; f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 520; var g2 = a.createGain();
  g2.gain.setValueAtTime(vol * 0.5, at); g2.gain.exponentialRampToValueAtTime(0.0001, at + 0.09); s.connect(f); f.connect(g2); g2.connect(AU.mbus); s.start(at, Math.random()); s.stop(at + 0.12);
}
// an answer made up on the spot: a few notes of the key's five, walking by step, that start and end on a note of the chord
function musAnswer(tones){
  var PENT = [0, 3, 5, 7, 10, 12, 15], slots = [[0, 4, 8, 12], [0, 3, 6, 12], [2, 6, 8, 14], [0, 6, 10]][(Math.random() * 4) | 0], ph = {}, i, j, k = 2 + ((Math.random() * 3) | 0), n, best, c;
  for(i = 0; i < slots.length; i++){
    k = clamp(k + ((Math.random() * 3) | 0) - 1, 0, PENT.length - 1); n = PENT[k];
    if(i === 0 || i === slots.length - 1){ best = 99; for(j = 0; j < 6; j++){ c = (tones[j % 3] % 12) + (j > 2 ? 12 : 0); if(Math.abs(c - n) < Math.abs(best - n)) best = c; } n = best; }
    ph[slots[i]] = n;
  }
  return ph;
}
// how much is going on around him: 0 alone, 1 in the thick of it
function musWant(){
  var w = 0, i, e, d, hx, hy;
  if(G.mode !== 'play' || hero.dead) return 0;
  if(G.fight || G.cfight) return 1;
  hx = heroCX(); hy = heroCY();
  for(i = 0; i < enemies.length; i++){ e = enemies[i]; if(e.dead || e.dying || e.mite || e.state === 'patrol' || e.state === 'idle' || e.state === 'hang') continue; d = dist(e.x + e.w / 2, e.y + e.h / 2, hx, hy); if(d < 560) w = Math.max(w, d < 320 ? 1 : 0.6); }
  if(hero.invuln > 40) w = 1;
  return w;
}
function musStep(s, at){
  var M = AU.mus, cs = s % 16, ci = (s >> 4) & 3, I = M.I, bs = (G.fight && G.mode !== 'title' && boss && !boss.dead) || (G.cfight && G.mode !== 'title'), R, ch, tones, i, n, d, arp;
  if(cs === 0){
    // a new chord: the key and the pace follow the region from here
    R = bs ? (G.cfight ? { key: 3, bpm: 3600 / CAN_BEAT[((cantorFoe() || {}).phase || 1) - 1], prog: 4, th: 0 } : { key: -2, bpm: boss.phase === 2 ? 118 : 104, prog: 4, th: 0 }) : (MUS_REG[G.mode !== 'title' && G.region ? G.region.id : 'hollow'] || MUS_REG.hollow);
    M.key = R.key; M.bpm = R.bpm; M.prog = R.prog; M.th = R.th; M.k = 0;
  }
  d = 60 / M.bpm / 2; ch = MUS_PROG[M.prog][ci]; tones = [ch[0], ch[0] + (ch[1] ? 4 : 3), ch[0] + 7];
  if(cs === 0){
    for(i = 0; i < 3; i++) mPad(at, musHz(tones[i]), d * 16, bs ? 0.02 : 0.026, 760 + 900 * I + (bs ? 200 : 0));
    mPad(at, musHz(tones[0] + 12 + (ci % 2 ? 7 : 14)), d * 16, 0.014, 1300 + 900 * I);
    mNote(at, musHz(ch[0] - 12), d * 15, 'sine', 0.072, 0.4, 0, false); mNote(at, musHz(ch[0] - 12), d * 15, 'triangle', 0.03, 0.6, 520, false);
    M.phrase = bs ? null : (ci % 2 === 0 ? MUS_TUNE[M.th][ci >> 1] : (Math.random() < 0.4 ? musAnswer(tones) : null));
  }
  // the tune: a glass note with a ghost of itself an octave up
  if(M.phrase && M.phrase[cs] != null){ n = M.phrase[cs]; mNote(at, musHz(n + 24), 2.6, 'sine', 0.064 - 0.014 * I, 0.015, 0, true); mNote(at, musHz(n + 36), 1.2, 'sine', 0.014, 0.01, 0, true); }
  // the plucked figure: up and down the chord, tighter when there is a fight on
  arp = MUS_ARP[bs ? 2 : (I > 0.5 ? 1 : 0)];
  if(arp.charAt(cs) === 'x'){ n = tones[MUS_PAT[M.k % 8]] + 12 + (M.k % 5 === 3 ? 12 : 0); M.k++; mNote(at + Math.random() * 0.012, musHz(n), bs ? 0.34 : 0.8, 'triangle', (bs ? 0.024 : 0.038) + 0.012 * I, 0.006, 2100 + 1600 * I, true); }
  // the drum, and the root pulsing under it
  if(I > 0.2){
    if(cs % 4 === 0) mDrum(at, 0.17 * I, false);
    if(I > 0.6 && (cs === 6 || cs === 11 || cs === 14)) mDrum(at, 0.1 * I, false);
    if(I > 0.45 && cs % 2 === 1) mDrum(at, 0.028 * I, true);
    if(I > 0.3) mNote(at, musHz(ch[0] - 12), d * 0.9, 'sawtooth', 0.05 * I, 0.01, 240 + 220 * I, false);
  }
  // the Cantor keeps time out loud: a soft beat on every beat he moves on, and a bell where each of his phrases begins
  if(G.cfight && bs){ if(cs % 4 === 2) mDrum(at, 0.09 * Math.max(0.5, I), false); if(cs === 0) mNote(at, musHz(tones[0] + 24), 1.4, 'sine', 0.05, 0.004, 0, true); }
  // the Sovereign's round: the chord struck hard, off the beat as often as on it, and a bell going round over it
  if(bs){
    if(cs === 0 || cs === 3 || cs === 6 || cs === 10 || cs === 12) for(i = 0; i < 3; i++) mNote(at, musHz(tones[i]), d * 1.4, 'sawtooth', 0.026, 0.01, 1100, false);
    if(cs % 4 === 2) mNote(at, musHz(tones[(s >> 2) % 3] + 24), 0.5, 'sine', 0.03, 0.005, 0, true);
  }
}
function audioTick(){
  var a = AU.ctx, M = AU.mus, now, w, duck; if(!a) return; now = auNow();
  w = musWant(); M.I += (w - M.I) * (w > M.I ? 0.02 : 0.004);
  // held, or down: the score goes dull and far off
  duck = G.mode === 'pause' || G.mode === 'scene' || (G.mode === 'play' && (hero.dead || G.map)) ? 1 : 0;
  if(duck !== M.duck){ M.duck = duck; AU.mbus.frequency.setTargetAtTime(duck ? 520 : 9000, now, 0.25); AU.mg.gain.setTargetAtTime(duck ? 0.6 : 0.9, now, 0.25); }
  if(AU.muted){ M.next = 0; return; }
  // the Cantor's fight: the score keeps his time, half-beat for half-beat, so every blow lands on the music's beat (and a phrase on a chord)
  var cf = G.cfight && G.mode === 'play' ? cantorFoe() : null;
  if(cf && cf.grid && !hero.dead){
    var hb = CAN_BEAT[cf.phase - 1] / 2, j, at;
    if(M.cid !== cf.clkId){ M.cid = cf.clkId; M.cj = Math.ceil(cf.clk / hb) - 1; }
    for(var guard = 0; guard < 32; guard++){ j = M.cj + 1; at = now + (j * hb - cf.clk) / 60; if(at > now + 0.2) break; if(at > now - 0.03) musStep(j % 64, Math.max(at, now)); M.cj = j; }
    M.next = 0; return;
  }
  M.cid = -1;
  if(!M.next || M.next < now - 0.4) M.next = now + 0.08;   // first run, or back from a hidden tab: pick the beat up from here
  while(M.next < now + 0.2){ musStep(M.step, M.next); M.next += 60 / M.bpm / 2; M.step = (M.step + 1) % 64; }
}
