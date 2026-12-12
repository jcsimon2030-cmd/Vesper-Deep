// ================= ENGINE BASE: canvas, helpers, shared state =================
var VIEW_W = 960, VIEW_H = 540, RS = 1, rsCap = 1.5;   // rsCap: lowered a step at a time by bgGovern when the device cannot keep up
var cv = document.getElementById('game'), ctx = cv.getContext('2d');
var FONT = '"Palatino Linotype","Book Antiqua",Palatino,Georgia,serif';
function clamp(v, a, b){ return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t){ return a + (b - a) * t; }
function damp(a, b, k, dt){ return lerp(a, b, 1 - Math.exp(-k * dt)); }
function ease(t){ t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function easeOut(t){ t = clamp(t, 0, 1); return 1 - (1 - t) * (1 - t) * (1 - t); }
function rnd(a, b){ return a + Math.random() * (b - a); }
function h2(a, b, c){ var n = Math.sin(a * 127.1 + b * 311.7 + (c || 0) * 74.7) * 43758.5453; return n - Math.floor(n); }
function shadeColor(hex, amt){
  var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  function f(v){ return Math.round(clamp(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt), 0, 255)); }
  return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')';
}
function overlap(a, b){ return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
function dist(ax, ay, bx, by){ var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

var L = null, hero = null;
var enemies = [], shots = [], parts = [], waves = [], rocks = [], ghosts = [];
var G = { mode: 'title', t: 0, frame: 0, hitstop: 0, shakeT: 0, shakeMag: 0, shakeDX: 0, shakeDY: 0, flash: 0, vign: 0,
          banner: null, toast: null, lore: null, region: null, regionT: 0, fps: 60, showFps: true, map: false,
          time: 0, hits: 0, deaths: 0, shardCount: 0, bossDead: false, fight: false, sealOpen: false, won: false, titleT: 0, fade: 0, deadT: 0 };
var cam = { x: 0, y: 0, px: 0, py: 0, lookX: 0, lookY: 0, lookHold: 0 };
var explored = null;

function resize(){
  var ww = window.innerWidth, wh = window.innerHeight, w = Math.min(ww, wh * 16 / 9), h = w * 9 / 16;
  cv.style.width = Math.floor(w) + 'px'; cv.style.height = Math.floor(h) + 'px';
  var nrs = clamp(w * (window.devicePixelRatio || 1) / VIEW_W, 1, rsCap);
  nrs = Math.round(nrs * 4) / 4;
  if(nrs !== RS || cv.width !== Math.round(VIEW_W * nrs)){
    RS = nrs; cv.width = Math.round(VIEW_W * RS); cv.height = Math.round(VIEW_H * RS);
    if(typeof clearChunks === 'function') clearChunks();
  }
  if(typeof tLayout === 'function') tLayout();
}
window.addEventListener('resize', resize);
function shake(mag, dx, dy){ if(mag > G.shakeMag || G.shakeT <= 0){ G.shakeMag = mag; G.shakeDX = dx || 0; G.shakeDY = dy || 0; } G.shakeT = Math.max(G.shakeT, 12); }
function hitstop(n){ G.hitstop = Math.max(G.hitstop, n); }
function banner(title, sub, dur){ G.banner = { title: title, sub: sub || '', t: 0, dur: dur || 240 }; }
function toast(text, dur){ G.toast = { text: text, t: 0, dur: dur || 180 }; }
