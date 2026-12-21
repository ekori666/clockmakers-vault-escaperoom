import { beep, buzz } from './audio.js';

export const KEYPAD_CODE = '0715';

export function openKeypad(s) { s.keypadDigits = []; }

export function pressKey(s, digit) {
  if (s.keypadDigits.length >= 4) return;
  s.keypadDigits.push(String(digit));
  beep();
  if (s.keypadDigits.length === 4) {
    const code = s.keypadDigits.join('');
    if (code === KEYPAD_CODE) {
      s.keypadSolved = true;
      s.keypadShake = 0;
      s.lockCount = (s.lockCount||0)+1;
      s.lockBursts.push({ x: 820, y: 380, t: 0, color: '#1aff6a' });
      beep(); beep();
    } else {
      s.keypadShake = 12;
      s.keypadWrong = true;
      buzz();
      setTimeout(()=>{ if (s.keypadDigits) s.keypadDigits = []; s.keypadWrong=false; }, 600);
    }
  }
}

export function clearKeypad(s) { s.keypadDigits = []; }

export function drawKeypadZoom(ctx, s, t) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  // dim
  ctx.fillStyle='rgba(0,0,0,0.65)';
  ctx.fillRect(0,0,W,H);
  const pw=420, ph=520;
  const px=(W-pw)/2, py=(H-ph)/2;
  // panel
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'#2a2a38');
  g.addColorStop(1,'#14141e');
  ctx.fillStyle=g;
  roundRect(ctx,px,py,pw,ph,16); ctx.fill();
  ctx.strokeStyle='#7a7a8a'; ctx.lineWidth=3; roundRect(ctx,px,py,pw,ph,16); ctx.stroke();
  // title
  ctx.fillStyle='#e8d9b8'; ctx.font='bold 22px system-ui'; ctx.textAlign='center';
  ctx.fillText('Keypad Panel', px+pw/2, py+36);
  // screen
  const sx=px+40, sy=py+60, sw=pw-80, sh=60;
  ctx.fillStyle = s.keypadPowered ? '#0a2a1a' : '#000';
  ctx.fillRect(sx,sy,sw,sh);
  ctx.strokeStyle = s.keypadPowered ? '#1aff6a' : '#444'; ctx.lineWidth=2; ctx.strokeRect(sx,sy,sw,sh);
  let shake = s.keypadShake||0;
  ctx.save();
  ctx.translate(shake>0 ? (Math.random()-0.5)*shake : 0, 0);
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#555';
  ctx.font='bold 34px monospace'; ctx.textAlign='center';
  const txt = s.keypadDigits.join('') || (s.keypadPowered?'----':'OFF');
  ctx.fillText(txt, sx+sw/2, sy+42);
  ctx.restore();
  if (s.keypadShake>0) s.keypadShake = Math.max(0, s.keypadShake-1);
  // keys
  const keySize=74, gap=16;
  const gx=px+50, gy=py+150;
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const num=r*3+c+1;
    const kx=gx+c*(keySize+gap), ky=gy+r*(keySize+gap);
    drawKey(ctx,kx,ky,keySize,num,()=>pressKey(s,num));
  }
  // 0 key
  drawKey(ctx, gx+1*(keySize+gap), gy+3*(keySize+gap), keySize, 0, ()=>pressKey(s,0));
  // clear button
  drawButton(ctx, px+40, py+ph-70, 140, 44, 'CLEAR', '#5a3a1a', ()=>clearKeypad(s));
  drawButton(ctx, px+pw-180, py+ph-70, 140, 44, 'CLOSE', '#3a3a3a', ()=>{ s.phase='play'; s.zoomType=null; });
  // store click regions
  s.zoomClicks = s.zoomClicks || [];
  // rebuild click map each frame
  s.zoomClicks = [];
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const num=r*3+c+1;
    s.zoomClicks.push({ x:gx+c*(keySize+gap), y:gy+r*(keySize+gap), w:keySize, h:keySize, action:()=>pressKey(s,num) });
  }
  s.zoomClicks.push({ x:gx+1*(keySize+gap), y:gy+3*(keySize+gap), w:keySize, h:keySize, action:()=>pressKey(s,0) });
  s.zoomClicks.push({ x:px+40, y:py+ph-70, w:140, h:44, action:()=>clearKeypad(s) });
  s.zoomClicks.push({ x:px+pw-180, y:py+ph-70, w:140, h:44, action:()=>{ s.phase='play'; s.zoomType=null; } });
}

function drawKey(ctx,x,y,size,num,action){
  const g=ctx.createLinearGradient(x,y,x,y+size);
  g.addColorStop(0,'#3a3a48');
  g.addColorStop(1,'#1a1a24');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,size,size,10); ctx.fill();
  ctx.strokeStyle='#6a6a7a'; ctx.lineWidth=2; roundRect(ctx,x,y,size,size,10); ctx.stroke();
  ctx.fillStyle='#e8d9b8'; ctx.font='bold 26px monospace'; ctx.textAlign='center';
  ctx.fillText(num, x+size/2, y+size/2+9);
}

function drawButton(ctx,x,y,w,h,label,color,action){
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText(label, x+w/2, y+h/2+6);
}

function roundRect(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y);
  ctx.lineTo(x+w-r,y);
  ctx.quadraticCurveTo(x+w,y,x+w,y+r);
  ctx.lineTo(x+w,y+h-r);
  ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  ctx.lineTo(x+r,y+h);
  ctx.quadraticCurveTo(x,y+h,x,y+h-r);
  ctx.lineTo(x,y+r);
  ctx.quadraticCurveTo(x,y,x+r,y);
  ctx.closePath();
}