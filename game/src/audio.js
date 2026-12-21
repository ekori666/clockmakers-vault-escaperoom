let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function setMuted(v) { muted = v; if (master) master.gain.value = muted ? 0 : 1; }

export function isMuted() { return muted; }

export function ensureAudio() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  } catch (e) { ctx = null; }
  return ctx;
}

function tone(freq, dur, type='sine', vol=0.25, slide=0) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
  g.gain.value = vol;
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(master);
  o.start(); o.stop(ctx.currentTime + dur);
}

export function tick() { tone(1200, 0.05, 'square', 0.08); }
export function keyJingle() { tone(660,0.12,'triangle',0.2); setTimeout(()=>tone(880,0.15,'triangle',0.2),90); }
export function beep() { tone(980,0.08,'square',0.18); }
export function buzz() { tone(140,0.25,'sawtooth',0.22,-60); }
export function dialClick() { tone(420,0.04,'square',0.12); }
export function clunk() { tone(180,0.18,'square',0.25,-80); }
export function chime() { [523,659,784,1047].forEach((f,i)=>setTimeout(()=>tone(f,0.4,'sine',0.22), i*120)); }
export function doorGroan() { tone(90,0.9,'sawtooth',0.28,-40); }

export function startAmbient() {
  if (!ctx || ambientNodes) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = 55;
  g.gain.value = 0.05;
  o.connect(g); g.connect(master);
  o.start();
  ambientNodes = { o, g };
}
export function stopAmbient() {
  if (!ambientNodes) return;
  try { ambientNodes.o.stop(); } catch(e){}
  ambientNodes = null;
}