import { dialClick, buzz, clunk } from './audio.js';

// expected sequence: 12 left, 34 right, 56 left
export const DIAL_SEQUENCE = [12, 34, 56];

export function drawDialZoom(ctx, s, t) {
  const W=ctx.canvas.width,H=ctx.canvas.height;
  ctx.fillStyle='rgba(0,0,0,0.65)';
  ctx.fillRect(0,0,W,H);
  const pw=460, ph=560;
  const px=(W-pw)/2, py=(H-ph)/2;
  const g=ctx.createLinearGradient(px,py,px,py+ph);
  g.addColorStop(0,'#2a2a38'); g.addColorStop(1,'#14141e');
  ctx.fillStyle=g; roundRect(ctx,px,py,pw,ph,16); ctx.fill();
  ctx.strokeStyle='#9a8a6a'; ctx.lineWidth=3; roundRect(ctx,px,py,pw,ph,16); ctx.stroke();
  ctx.fillStyle='#e8d9b8'; ctx.font='bold 22px EmberSans, system-ui, sans-serif'; ctx.textAlign='center';
  ctx.fillText('Dial Safe', px+pw/2, py+36);

  // dial
  const dx=px+pw/2, dy=py+200, r=110;
  ctx.fillStyle='#2a2a33'; ctx.beginPath(); ctx.arc(dx,dy,r,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(dx,dy,r,0,Math.PI*2); ctx.stroke();
  // ticks
  for(let i=0;i<60;i++){
    const a=(i/60)*Math.PI*2 - Math.PI/2;
    const len = i%5===0 ? 12 : 6;
    ctx.strokeStyle='rgba(212,160,23,0.6)'; ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.moveTo(dx+Math.cos(a)*(r-len), dy+Math.sin(a)*(r-len));
    ctx.lineTo(dx+Math.cos(a)*r, dy+Math.sin(a)*r);
    ctx.stroke();
    if(i%5===0){
      ctx.fillStyle='#e8d9b8'; ctx.font='20px monospace'; ctx.textAlign='center';
      ctx.fillText(i, dx+Math.cos(a)*(r-22), dy+Math.sin(a)*(r-22)+3);
    }
  }
  const ang = (s.dialValue||0)/60*Math.PI*2 - Math.PI/2;
  ctx.save(); ctx.translate(dx,dy); ctx.rotate(ang+Math.PI/2);
  ctx.fillStyle='#d4a017'; ctx.fillRect(-5,-r+8,10,24);
  ctx.restore();
  ctx.fillStyle='#1a1a22'; ctx.beginPath(); ctx.arc(dx,dy,14,0,Math.PI*2); ctx.fill();

  // current value
  ctx.fillStyle='#1aff6a'; ctx.font='bold 28px monospace'; ctx.textAlign='center';
  ctx.fillText(String(s.dialValue||0).padStart(2,'0'), dx, dy+r+40);

  // sequence entered
  ctx.fillStyle='#e8d9b8'; ctx.font='19px EmberSans, system-ui, sans-serif';
  ctx.fillText('Entered: ' + (s.dialConfirmed.join('  ') || '—'), px+pw/2, py+360);

  // controls
  const btnY = py+400;
  drawButton(ctx, px+30, btnY, 120, 44, 'LEFT', '#3a5a8a', ()=>{ s.dialValue = (s.dialValue+59)%60; dialClick(); });
  drawButton(ctx, px+170, btnY, 120, 44, 'RIGHT', '#3a5a8a', ()=>{ s.dialValue = (s.dialValue+1)%60; dialClick(); });
  drawButton(ctx, px+310, btnY, 120, 44, 'CONFIRM', '#5a3a1a', ()=>confirmDial(s));
  drawButton(ctx, px+30, py+ph-70, 140, 44, 'RESET', '#3a3a3a', ()=>{ s.dialConfirmed=[]; s.dialValue=0; });
  drawButton(ctx, px+pw-170, py+ph-70, 140, 44, 'CLOSE', '#3a3a3a', ()=>{ s.phase='play'; s.zoomType=null; });

  s.zoomClicks = [];
  s.zoomClicks.push({ x:px+30, y:btnY, w:120, h:44, action:()=>{ s.dialValue=(s.dialValue+59)%60; dialClick(); } });
  s.zoomClicks.push({ x:px+170, y:btnY, w:120, h:44, action:()=>{ s.dialValue=(s.dialValue+1)%60; dialClick(); } });
  s.zoomClicks.push({ x:px+310, y:btnY, w:120, h:44, action:()=>confirmDial(s) });
  s.zoomClicks.push({ x:px+30, y:py+ph-70, w:140, h:44, action:()=>{ s.dialConfirmed=[]; s.dialValue=0; } });
  s.zoomClicks.push({ x:px+pw-170, y:py+ph-70, w:140, h:44, action:()=>{ s.phase='play'; s.zoomType=null; } });
}

function confirmDial(s) {
  const expected = DIAL_SEQUENCE[s.dialConfirmed.length];
  if (s.dialValue === expected) {
    s.dialConfirmed.push(s.dialValue);
    dialClick();
    if (s.dialConfirmed.length === DIAL_SEQUENCE.length) {
      s.dialSafeOpen = true;
      s.lockCount = (s.lockCount||0)+1;
      s.lockBursts.push({ x: 975, y: 435, t: 0, color: '#1aff6a' });
      clunk();
      // pickup items
      if (!s.items.includes('gateCrank')) { s.items.push('gateCrank'); s.flyItems.push({ id:'gateCrank', from:{x:975,y:435}, t:0 }); }
      if (!s.items.includes('emberKey')) { s.items.push('emberKey'); s.flyItems.push({ id:'emberKey', from:{x:975,y:435}, t:0 }); }
      if (!s.items.includes('heartRuby')) { s.items.push('heartRuby'); s.flyItems.push({ id:'heartRuby', from:{x:975,y:435}, t:0 }); }
    }
  } else {
    buzz();
    s.dialConfirmed = [];
    s.dialValue = 0;
  }
}

function drawButton(ctx,x,y,w,h,label,color,action){
  ctx.fillStyle=color;
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.3)'; ctx.lineWidth=1.5; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#f2e6c9'; ctx.font='bold 20px EmberSans, system-ui, sans-serif'; ctx.textAlign='center';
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