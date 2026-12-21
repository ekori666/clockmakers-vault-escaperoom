import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const wall = ctx.createLinearGradient(0,0,0,H);
  wall.addColorStop(0,'#1a2a34');
  wall.addColorStop(0.5,'#16242e');
  wall.addColorStop(1,'#0e1820');
  ctx.fillStyle = wall;
  ctx.fillRect(0,0,W,H);

  ctx.strokeStyle = 'rgba(90,140,170,0.12)';
  ctx.lineWidth = 1;
  for (let x=0;x<W;x+=72){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y=0;y<H;y+=56){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  ctx.fillStyle = 'rgba(180,200,210,0.35)';
  for (let x=36;x<W;x+=72) for (let y=36;y<H;y+=56) {
    ctx.beginPath(); ctx.arc(x,y,2.5,0,Math.PI*2); ctx.fill();
  }

  const c1 = ctx.createRadialGradient(188,206,20,188,206,220);
  c1.addColorStop(0,'rgba(80,200,220,0.22)');
  c1.addColorStop(1,'rgba(80,200,220,0)');
  ctx.fillStyle=c1; ctx.fillRect(0,0,W,H);
  const c2 = ctx.createRadialGradient(980,300,20,980,300,260);
  c2.addColorStop(0,'rgba(220,180,100,0.16)');
  c2.addColorStop(1,'rgba(220,180,100,0)');
  ctx.fillStyle=c2; ctx.fillRect(0,0,W,H);

  const floorY = 620;
  const floor = ctx.createLinearGradient(0,floorY,0,H);
  floor.addColorStop(0,'#2a3a44');
  floor.addColorStop(1,'#0e141a');
  ctx.fillStyle=floor; ctx.fillRect(0,floorY,W,H-floorY);
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1;
  for (let i=0;i<18;i++){
    const x=(i/18)*W;
    ctx.beginPath(); ctx.moveTo(x,floorY); ctx.lineTo(x-60,H); ctx.stroke();
  }

  drawBubbles(ctx,t);

  // left zone
  drawPorthole(ctx,s,t);
  drawDiveHelmet(ctx,s);
  drawVent(ctx,s);
  drawChartDrawer(ctx,s);
  drawBunk(ctx,s);
  drawFloorMat(ctx,s);

  // centre zone
  drawSonarChart(ctx,s);
  drawSignalFlags(ctx,s);
  drawControlPanel(ctx,s,t);
  drawSpecimenJars(ctx,s);
  drawValvePanel(ctx,s);
  drawFuseBox(ctx,s);

  // right zone
  drawHatch(ctx,s,t);

  drawLamp(ctx,t);
  drawDust(ctx,s,t);

  if (s.hoverHotspotId) {
    const h = HOTSPOTS.find(x=>x.id===s.hoverHotspotId);
    if (h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(120,220,255,0.95)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(80,200,255,0.9)';
      ctx.shadowBlur = 14;
      roundRect(ctx, h.x-5, h.y-5, h.w+10, h.h+10, 10);
      ctx.stroke();
      ctx.restore();
    }
  }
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

function drawPorthole(ctx,s,t){
  const cx=188, cy=206, r=112;
  const x=cx-r, y=cy-r, w=r*2, h=r*2;
  // brass ring
  ctx.fillStyle='#8a6a3a';
  ctx.beginPath(); ctx.arc(cx,cy,r+14,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#b89050';
  ctx.beginPath(); ctx.arc(cx,cy,r+6,0,Math.PI*2); ctx.fill();
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    ctx.fillStyle='#6a5028';
    ctx.beginPath(); ctx.arc(cx+Math.cos(a)*(r+10), cy+Math.sin(a)*(r+10), 4,0,Math.PI*2); ctx.fill();
  }
  ctx.save();
  ctx.beginPath(); ctx.arc(cx,cy,r-6,0,Math.PI*2); ctx.clip();
  const og=ctx.createLinearGradient(x,y,x,y+h);
  og.addColorStop(0,'#0a3a5a');
  og.addColorStop(0.5,'#06243a');
  og.addColorStop(1,'#02101e');
  ctx.fillStyle=og; ctx.fillRect(x,y,w,h);
  // god rays
  ctx.strokeStyle='rgba(120,200,220,0.16)';
  ctx.lineWidth=2;
  for(let i=0;i<7;i++){
    const a=-0.7+i*0.22;
    ctx.beginPath();
    ctx.moveTo(cx,cy-100);
    ctx.lineTo(cx+Math.cos(a)*180, cy+Math.sin(a)*180);
    ctx.stroke();
  }
  // whale silhouette upper
  ctx.fillStyle='rgba(20,40,60,0.88)';
  ctx.beginPath(); ctx.ellipse(cx,cy-30,100,40,0.05,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx-95,cy-38,26,18,-0.3,0,Math.PI*2); ctx.fill();
  // fish school mid
  ctx.fillStyle='rgba(180,220,240,0.65)';
  for(let i=0;i<10;i++){
    const fx=x+40+(i*23)%160;
    const fy=cy+10+Math.sin(t*0.001+i)*14;
    ctx.beginPath(); ctx.ellipse(fx,fy,9,4,0.3,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(fx-9,fy); ctx.lineTo(fx-15,fy-4); ctx.lineTo(fx-15,fy+4); ctx.closePath(); ctx.fill();
  }
  // jellyfish
  const jx=x+w*0.75, jy=y+h*0.22+Math.sin(t*0.002)*8;
  ctx.fillStyle='rgba(200,120,220,0.4)';
  ctx.beginPath(); ctx.arc(jx,jy,16,Math.PI,0); ctx.fill();
  ctx.strokeStyle='rgba(200,120,220,0.35)'; ctx.lineWidth=1;
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.moveTo(jx-12+i*5,jy); ctx.quadraticCurveTo(jx-12+i*5, jy+24, jx-10+i*5, jy+40); ctx.stroke();
  }
  // green wavy kelp strands at bottom (only)
  ctx.strokeStyle='rgba(60,180,110,0.75)';
  ctx.lineWidth=3;
  for(let i=0;i<10;i++){
    const kx=x+14+i*24;
    ctx.beginPath();
    ctx.moveTo(kx, cy+82);
    for(let j=0;j<7;j++){
      ctx.quadraticCurveTo(kx+Math.sin(j)*8, cy+82-j*15, kx+Math.cos(j)*5, cy+82-(j+1)*15);
    }
    ctx.stroke();
  }
  // pink/orange coral branching lines at bottom corners
  ctx.strokeStyle='rgba(220,120,150,0.7)';
  ctx.lineWidth=2;
  for(let side=0;side<2;side++){
    const baseX = side===0 ? x+24 : x+w-24;
    const dir = side===0 ? 1 : -1;
    for(let i=0;i<4;i++){
      ctx.beginPath();
      ctx.moveTo(baseX, cy+78);
      ctx.quadraticCurveTo(baseX+dir*10, cy+60, baseX+dir*6, cy+44-i*6);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(baseX+dir*6, cy+44-i*6);
      ctx.lineTo(baseX+dir*14, cy+38-i*6);
      ctx.stroke();
    }
  }
  // rising bubbles
  for(let i=0;i<12;i++){
    const bx=x+30+(i*29)% (w-60);
    const by=y+h - ((t*0.04+i*47)%(h-20));
    ctx.fillStyle='rgba(180,230,255,0.35)';
    ctx.beginPath(); ctx.arc(bx,by, (i%3)+2,0,Math.PI*2); ctx.fill();
  }
  // glass reflection
  ctx.strokeStyle='rgba(255,255,255,0.2)';
  ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x+w*0.18,y+h*0.12); ctx.lineTo(x+w*0.48,y+h*0.48); ctx.stroke();
  ctx.restore();
  // sonar stylus hook
  ctx.fillStyle='#3aa0c9';
  ctx.fillRect(x+w-18,cy-4,14,8);
}

function drawDiveHelmet(ctx,s){
  const x=292,y=86,w=80,h=80;
  // dome
  ctx.fillStyle='#b89050';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2-4,w/2-4,Math.PI,0); ctx.fill();
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2-4,w/2-4,Math.PI,0); ctx.stroke();
  ctx.fillStyle='#8a6a3a';
  ctx.fillRect(x+8,y+h/2-4,w-16,18);
  // face window
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2-2,w/2-14,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#c0c8d0'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2-2,w/2-14,0,Math.PI*2); ctx.stroke();
  // barred window (grid, not a single plus)
  ctx.strokeStyle='#c0c8d0'; ctx.lineWidth=2;
  for(let i=-1;i<=1;i++){
    const xx=x+w/2+i*8;
    ctx.beginPath(); ctx.moveTo(xx,y+h/2-14); ctx.lineTo(xx,y+h/2+10); ctx.stroke();
    const yy=y+h/2-2+i*8;
    ctx.beginPath(); ctx.moveTo(x+w/2-12,yy); ctx.lineTo(x+w/2+12,yy); ctx.stroke();
  }
  // side valve
  ctx.fillStyle='#3aa0c9';
  ctx.beginPath(); ctx.arc(x+8,y+h/2+6,5,0,Math.PI*2); ctx.fill();
  // hose curve
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x+8,y+h/2+11); ctx.quadraticCurveTo(x-10,y+h/2+30,x+4,y+h/2+44); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui'; ctx.textAlign='center';
  ctx.fillText('HELMET', x+w/2, y+h+12);
}

function drawVent(ctx,s){
  const x=32,y=332,w=150,h=96;
  ctx.fillStyle='#1a1a22';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  for(let i=0;i<6;i++){
    ctx.fillStyle='#3a3a44';
    ctx.fillRect(x+8, y+12+i*12, w-16, 6);
  }
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('VENT', x+8, y+12);
  // screws
  ctx.fillStyle='#9a9a9a';
  for(let sx of [x+10,x+w-10]) for(let sy of [y+10,y+h-10]){
    ctx.beginPath(); ctx.arc(sx,sy,3,0,Math.PI*2); ctx.fill();
  }
}

function drawChartDrawer(ctx,s){
  const x=200,y=332,w=150,h=96;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#d4a017';
  ctx.fillRect(x+w/2-12,y+h/2-4,24,8);
  // charts/books stacked on top edge inside panel
  ctx.fillStyle='#c9a06a';
  ctx.fillRect(x+12, y+18, w-24, 12);
  ctx.fillStyle='#8a6a3a';
  ctx.fillRect(x+16, y+14, w-32, 10);
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('CHART DRAWER', x+8, y+12);
}

function drawBunk(ctx,s){
  const x=16,y=436,w=352,h=82;
  ctx.fillStyle='#2a3a44';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('BUNK', x+8, y+14);
  // pillow
  ctx.fillStyle='#6a7a84';
  roundRect(ctx,x+12,y+24,w*0.32,h*0.35,6); ctx.fill();
  // folded blanket
  ctx.fillStyle='#2a4a5a';
  roundRect(ctx,x+12+w*0.34,y+24,w*0.6,h*0.5,6); ctx.fill();
  ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=1;
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.moveTo(x+12+w*0.34, y+30+i*8); ctx.lineTo(x+w-12, y+30+i*8); ctx.stroke();
  }
  // book
  ctx.fillStyle='#c97a2b';
  ctx.fillRect(x+14, y+h-20, 40, 12);
  ctx.fillStyle='#e8d9b8';
  ctx.fillRect(x+16, y+h-18, 36, 8);
}

function drawFloorMat(ctx,s){
  const x=16,y=526,w=352,h=88;
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#3a2a1e'); g.addColorStop(1,'#1a1410');
  ctx.fillStyle=g; roundRect(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='rgba(180,140,80,0.4)'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,10); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('FLOOR MAT', x+8, y+14);
  ctx.strokeStyle='rgba(212,160,23,0.25)';
  ctx.lineWidth=1;
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.moveTo(x+16, y+28+i*9); ctx.lineTo(x+w-16, y+28+i*9); ctx.stroke();
  }
  // border pattern
  ctx.strokeStyle='rgba(212,160,23,0.4)'; ctx.lineWidth=2;
  ctx.strokeRect(x+8,y+8,w-16,h-16);
  // diamond centre
  ctx.fillStyle='rgba(212,160,23,0.35)';
  ctx.beginPath();
  ctx.moveTo(x+w/2, y+28);
  ctx.lineTo(x+w/2+16, y+h/2);
  ctx.lineTo(x+w/2, y+h-12);
  ctx.lineTo(x+w/2-16, y+h/2);
  ctx.closePath(); ctx.fill();
}

function drawSonarChart(ctx,s){
  const x=384,y=70,w=400,h=148;
  const g=ctx.createLinearGradient(x,y,x+w,y+h);
  g.addColorStop(0,'#e8f0f4'); g.addColorStop(1,'#c9d8e0');
  ctx.fillStyle=g; roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#1a2a34'; ctx.font='bold 14px serif'; ctx.textAlign='center';
  ctx.fillText('SONAR CHART', x+w/2, y+20);
  const cx=x+w/2, cy=y+h/2+8;
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=2;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(cx,cy, 68-i*20,0,Math.PI*2); ctx.stroke(); }
  ctx.fillStyle='#c03030'; ctx.font='bold 18px serif'; ctx.textAlign='center';
  ctx.beginPath(); ctx.arc(x+60, y+68, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillText('0', x+60, y+74);
  ctx.beginPath(); ctx.arc(x+w-60, y+92, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillText('7', x+w-60, y+98);
  ctx.fillStyle='#1a2a34'; ctx.font='11px serif';
  ctx.fillText('1', cx, cy-54);
  ctx.fillText('2', cx, cy-24);
  ctx.fillText('3', cx, cy+6);
}

function drawSignalFlags(ctx,s){
  const x=384,y=226,w=400,h=54;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('SIGNAL FLAGS', x+12, y+18);
  const flags=['#e05a3a','#3aa0c9','#d4a017'];
  for(let i=0;i<3;i++){
    const fx=x+120+i*75;
    ctx.fillStyle=flags[i];
    ctx.beginPath();
    ctx.moveTo(fx,y+22);
    ctx.lineTo(fx+50,y+22);
    ctx.lineTo(fx+50,y+46);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.stroke();
    ctx.fillStyle='#8a6a3a';
    ctx.fillRect(fx-6,y+18,6,32);
  }
  ctx.fillStyle='#cfeaf2'; ctx.font='10px system-ui'; ctx.textAlign='right';
  ctx.fillText('Order: red, teal, amber', x+w-12, y+18);
}

function drawControlPanel(ctx,s,t){
  const x=384,y=288,w=400,h=128;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,10); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('CONTROL PANEL', x+12, y+16);
  drawGauge(ctx, s, x+16, y+24, 80, 'DEPTH', s.foundClues.has('depthGauge')?'420':'---', '#3aa0c9');
  // sonar mini
  ctx.fillStyle='#0a1a22';
  ctx.fillRect(x+120,y+24,100,80);
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=2; ctx.strokeRect(x+120,y+24,100,80);
  ctx.fillStyle='#7fd1e8'; ctx.font='10px monospace'; ctx.textAlign='center';
  ctx.fillText('SONAR', x+170,y+40);
  ctx.strokeStyle='rgba(60,160,200,0.5)'; ctx.lineWidth=1.5;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x+170,y+68, 30-i*8,0,Math.PI*2); ctx.stroke(); }
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 11px system-ui';
  ctx.fillText(s.sonarSolved?'LOCKED':'PING', x+170, y+71);
  drawOxygenGauge(ctx, x+280, y+24, 80, s, t);
  // indicator lights row, clear of text
  for(let i=0;i<4;i++){
    ctx.fillStyle='#2a3a44';
    ctx.fillRect(x+24+i*20, y+h-14, 16, 12);
    ctx.fillStyle = s.fuseInserted ? '#7fff9a' : '#333';
    ctx.beginPath(); ctx.arc(x+32+i*20, y+h-8, 3,0,Math.PI*2); ctx.fill();
  }
}

function drawGauge(ctx,s,x,y,r,label,val,color){
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=color; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<12;i++){
    const a=(i/12)*Math.PI*2 - Math.PI/2;
    ctx.strokeStyle='rgba(200,220,240,0.4)'; ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(x+r/2+Math.cos(a)*(r/2-8), y+r/2+Math.sin(a)*(r/2-8));
    ctx.lineTo(x+r/2+Math.cos(a)*(r/2), y+r/2+Math.sin(a)*(r/2));
    ctx.stroke();
  }
  const ang = s.fuseInserted ? 1.2 : -0.8;
  ctx.save(); ctx.translate(x+r/2,y+r/2); ctx.rotate(ang);
  ctx.fillStyle=color; ctx.fillRect(-3,-r/2+6,6,r/2-10);
  ctx.restore();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 11px monospace'; ctx.textAlign='center';
  ctx.fillText(val, x+r/2, y+r/2+4);
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui';
  ctx.fillText(label, x+r/2, y+r+8);
}

function drawOxygenGauge(ctx,x,y,r,s,t){
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.stroke();
  const ang = 0.6 + Math.sin(t*0.001)*0.1;
  ctx.save(); ctx.translate(x+r/2,y+r/2); ctx.rotate(ang);
  ctx.fillStyle='#e05a3a'; ctx.fillRect(-3,-r/2+6,6,r/2-10);
  ctx.restore();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 10px monospace'; ctx.textAlign='center';
  ctx.fillText('O2', x+r/2, y+r/2+4);
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui';
  ctx.fillText('OXYGEN', x+r/2, y+r+8);
}

function drawSpecimenJars(ctx,s){
  const x=384,y=424,w=400,h=78;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 11px system-ui'; ctx.textAlign='left';
  ctx.fillText('SPECIMEN JARS', x+10, y+16);
  const cols=['#e05a3a','#3aa0c9','#d4a017','#7fff9a'];
  const nums=['12','34','56','99'];
  for(let i=0;i<4;i++){
    const jx=x+60+i*78, jy=y+46;
    // jar glass body
    ctx.fillStyle='rgba(200,220,230,0.35)';
    ctx.beginPath(); ctx.ellipse(jx,jy,20,24,0,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,0.4)'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.ellipse(jx,jy,20,24,0,0,Math.PI*2); ctx.stroke();
    // coloured liquid
    ctx.fillStyle=cols[i];
    ctx.globalAlpha=0.5;
    ctx.beginPath(); ctx.ellipse(jx,jy+6,16,14,0,0,Math.PI*2); ctx.fill();
    ctx.globalAlpha=1;
    // specimen silhouette
    ctx.fillStyle='rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.arc(jx,jy,7,0,Math.PI*2); ctx.fill();
    // lid
    ctx.fillStyle='#8a6a3a';
    ctx.fillRect(jx-14,jy-26,28,6);
    // number label
    ctx.fillStyle='#e8f6fa'; ctx.font='bold 13px monospace'; ctx.textAlign='center';
    ctx.fillText(nums[i], jx, jy+6);
  }
  // specimen cabinet door integrated at right end
  const cx=x+w-56, cy=y+14;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,cx,cy,50,44,6); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,cx,cy,50,44,6); ctx.stroke();
  ctx.fillStyle='#d4a017';
  ctx.fillRect(cx+19,cy+18,12,6);
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui'; ctx.textAlign='center';
  ctx.fillText('CABINET', cx+25, y+h-10);
}

function drawValvePanel(ctx,s){
  const x=384,y=510,w=262,h=104;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 11px system-ui'; ctx.textAlign='left';
  ctx.fillText('VALVE PANEL', x+8, y+14);
  ctx.fillStyle='#cfeaf2'; ctx.font='bold 9px system-ui'; ctx.textAlign='right';
  ctx.fillText(s.pressureEqualised?'EQUALISED':'LOCKED', x+w-8, y+14);
  // pipes inside top edge
  const cols=['#e05a3a','#3aa0c9','#d4a017'];
  for(let i=0;i<3;i++){
    ctx.fillStyle=cols[i];
    ctx.fillRect(x+8, y+18+i*4, w-16, 3);
  }
  ctx.fillStyle='#9fd6e8'; ctx.font='8px system-ui'; ctx.textAlign='right';
  ctx.fillText('PIPES', x+w-8, y+30);
  // wheels
  for(let i=0;i<3;i++){
    const vx=x+46+i*78, vy=y+58;
    ctx.fillStyle=cols[i];
    ctx.beginPath(); ctx.arc(vx,vy,20,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(vx,vy,20,0,Math.PI*2); ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.lineWidth=2;
    for(let k=0;k<4;k++){
      const a=k*Math.PI/2;
      ctx.beginPath();
      ctx.moveTo(vx,vy);
      ctx.lineTo(vx+Math.cos(a)*18, vy+Math.sin(a)*18);
      ctx.stroke();
    }
    ctx.fillStyle='#f0f0f0';
    ctx.beginPath(); ctx.arc(vx,vy,5,0,Math.PI*2); ctx.fill();
    const names=['RED','TEAL','AMBER'];
    ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui'; ctx.textAlign='center';
    ctx.fillText(names[i], vx, y+h-16);
  }
  // pressure gauge fully inside panel + label
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+w-26, y+26, 12,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x+w-26, y+26, 12,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='7px system-ui'; ctx.textAlign='center';
  ctx.fillText('PRESSURE', x+w-26, y+44);
}

function drawFuseBox(ctx,s){
  const x=648,y=510,w=136,h=104;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 10px system-ui'; ctx.textAlign='left';
  ctx.fillText('FUSE BOX', x+8, y+14);
  ctx.fillStyle = s.fuseInserted ? '#7fff9a' : '#333';
  ctx.font='bold 10px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.fuseInserted?'POWERED':'EMPTY', x+w/2, y+30);
  ctx.fillStyle='#c97a2b';
  ctx.fillRect(x+w/2-14, y+38, 28, 28);
  ctx.fillStyle='rgba(255,255,255,0.3)';
  ctx.fillRect(x+w/2-14, y+38, 28, 6);
  // winch drum icon + label fully inside fuse panel
  ctx.fillStyle='#b07a3a';
  ctx.beginPath(); ctx.arc(x+24, y+h-30, 12,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#5a4a30';
  ctx.beginPath(); ctx.arc(x+24, y+h-30, 5,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui'; ctx.textAlign='left';
  ctx.fillText('WINCH', x+44, y+h-26);
  // short cable to hatch edge (horizontal only)
  ctx.strokeStyle='rgba(180,160,120,0.6)'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+24, y+h-30); ctx.lineTo(800, y+h-30); ctx.stroke();
}

function drawHatch(ctx,s,t){
  const x=800,y=70,w=464,h=544;
  // frame
  ctx.fillStyle='#1a1410';
  ctx.fillRect(x-20,y-10,w+40,h+20);
  // door
  const g=ctx.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,'#3a2a1e');
  g.addColorStop(0.5,'#5a4030');
  g.addColorStop(1,'#2a1e14');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,w,h,18); ctx.fill();
  // panel seams
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=2;
  roundRect(ctx,x+24,y+40,w-48,h*0.42,8); ctx.stroke();
  roundRect(ctx,x+24,y+h*0.48,w-48,h*0.38,8); ctx.stroke();
  // brushed highlights
  ctx.strokeStyle='rgba(255,220,160,0.08)';
  ctx.lineWidth=1;
  for(let i=0;i<14;i++){
    ctx.beginPath(); ctx.moveTo(x+20, y+36+i*38); ctx.lineTo(x+w-20, y+36+i*38); ctx.stroke();
  }
  // scratches
  ctx.strokeStyle='rgba(0,0,0,0.25)';
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.moveTo(x+40+i*70, y+60); ctx.lineTo(x+55+i*70, y+120); ctx.stroke();
  }
  // rivets
  ctx.fillStyle='#9a8a6a';
  for(let i=0;i<10;i++){
    ctx.beginPath(); ctx.arc(x+16, y+40+i*52, 4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-16, y+40+i*52, 4,0,Math.PI*2); ctx.fill();
  }
  // brass trim
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=4;
  roundRect(ctx,x+8,y+8,w-16,h-16,14); ctx.stroke();
  // stencils
  ctx.fillStyle='rgba(212,160,23,0.85)';
  ctx.font='bold 20px system-ui'; ctx.textAlign='center';
  ctx.fillText('HATCH', x+w/2, y+32);
  ctx.fillText('PRESSURE', x+w/2, y+h-14);
  ctx.font='bold 11px system-ui';
  ctx.fillText('NO STEP', x+w/2, y+h/2+70);
  // warning stripes top+bottom (diagonal yellow/black bands)
  for(let band=0;band<2;band++){
    const by = band===0 ? y+12 : y+h-20;
    ctx.save();
    ctx.beginPath(); ctx.rect(x+12, by, w-24, 16); ctx.clip();
    ctx.translate(x+12, by);
    ctx.rotate(-Math.PI/6);
    for(let i=-4;i<30;i++){
      ctx.fillStyle = i%2===0 ? 'rgba(224,180,40,0.9)' : 'rgba(20,20,20,0.9)';
      ctx.fillRect(i*18, -40, 12, 100);
    }
    ctx.restore();
  }
  // big spoked wheel centred behind locks
  const whx=x+w/2, why=y+h/2-30;
  ctx.fillStyle='rgba(180,140,80,0.55)';
  ctx.beginPath(); ctx.arc(whx,why,148,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=4;
  ctx.beginPath(); ctx.arc(whx,why,148,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    ctx.strokeStyle='#d4a017'; ctx.lineWidth=3;
    ctx.beginPath();
    ctx.moveTo(whx,why);
    ctx.lineTo(whx+Math.cos(a)*144, why+Math.sin(a)*144);
    ctx.stroke();
  }
  ctx.fillStyle='#3a2a1e';
  ctx.beginPath(); ctx.arc(whx,why,24,0,Math.PI*2); ctx.fill();
  // hatch porthole with fish
  ctx.fillStyle='#0a2a44';
  ctx.beginPath(); ctx.arc(x+60,y+120,34,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#9a8a6a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+60,y+120,34,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='rgba(180,220,240,0.35)';
  for(let i=0;i<3;i++){
    ctx.beginPath(); ctx.ellipse(x+50+i*8, y+120, 6,3,0.2,0,Math.PI*2); ctx.fill();
  }
  // hinges right side
  ctx.fillStyle='#5a4a30';
  ctx.fillRect(x+w-2,y+80,14,40);
  ctx.fillRect(x+w-2,y+260,14,40);
  ctx.fillRect(x+w-2,y+420,14,40);

  // lock 1: brass key lock on mounting plate
  const lx=x+80, ly=y+200;
  ctx.fillStyle='#2a2a33';
  roundRect(ctx,lx-30,ly-30,60,70,6); ctx.fill();
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(lx,ly,22,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#8a6a10';
  ctx.fillRect(lx-8,ly+16,16,34);
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(lx-5,ly+24,10,18);
  if (s.lockCount>=1) { ctx.fillStyle='rgba(120,255,120,0.9)'; ctx.beginPath(); ctx.arc(lx,ly,13,0,Math.PI*2); ctx.fill(); }

  // lock 2: keypad panel on mounting plate
  const kx=x+150, ky=y+180;
  ctx.fillStyle='#2a2a33';
  roundRect(ctx,kx-8,ky-8,146,186,10); ctx.fill();
  ctx.fillStyle='#1a1a22';
  roundRect(ctx,kx,ky,130,170,10); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; roundRect(ctx,kx,ky,130,170,10); ctx.stroke();
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#0a2a1a';
  ctx.fillRect(kx+14,ky+14,102,36);
  ctx.fillStyle = s.keypadPowered ? '#0a2a1a' : '#0a1a10';
  ctx.font='bold 20px monospace'; ctx.textAlign='center';
  const code = s.keypadSolved ? '4207' : (s.keypadDigits.join('')||'----');
  ctx.fillText(code, kx+65, ky+40);
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const num=r*3+c+1;
    ctx.fillStyle='#2a2a33';
    ctx.fillRect(kx+16+c*34, ky+60+r*30, 28,26);
    ctx.fillStyle='#c9c9d4'; ctx.font='12px monospace'; ctx.textAlign='center';
    ctx.fillText(num, kx+30+c*34, ky+78+r*30);
  }
  ctx.fillStyle='#2a2a33'; ctx.fillRect(kx+16+34, ky+60+3*30, 28,26);
  ctx.fillStyle='#c9c9d4'; ctx.fillText('0', kx+30+34, ky+78+3*30);
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#333';
  ctx.beginPath(); ctx.arc(kx+118,ky+14,5,0,Math.PI*2); ctx.fill();
  if (s.keypadSolved) { ctx.fillStyle='rgba(120,255,120,0.2)'; ctx.fillRect(kx,ky,130,170); }

  // lock 3: dial safe on mounting plate
  const dx=x+300, dy=y+360;
  ctx.fillStyle='#2a2a33';
  ctx.beginPath(); ctx.arc(dx,dy,82,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#2a2a33';
  ctx.beginPath(); ctx.arc(dx,dy,70,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=6; ctx.beginPath(); ctx.arc(dx,dy,70,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<12;i++){
    const a=(i/12)*Math.PI*2 - Math.PI/2;
    ctx.strokeStyle='rgba(212,160,23,0.7)'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(dx+Math.cos(a)*56, dy+Math.sin(a)*56);
    ctx.lineTo(dx+Math.cos(a)*70, dy+Math.sin(a)*70);
    ctx.stroke();
    ctx.fillStyle='#e8d9b8'; ctx.font='10px monospace'; ctx.textAlign='center';
    ctx.fillText((i*5)%60, dx+Math.cos(a)*46, dy+Math.sin(a)*46+3);
  }
  const ang = (s.dialValue||0)/60*Math.PI*2 - Math.PI/2;
  ctx.save(); ctx.translate(dx,dy); ctx.rotate(ang);
  ctx.fillStyle='#d4a017'; ctx.fillRect(-5,-62,10,24);
  ctx.restore();
  ctx.fillStyle='#1a1a22'; ctx.beginPath(); ctx.arc(dx,dy,16,0,Math.PI*2); ctx.fill();
  if (s.dialSafeOpen) { ctx.fillStyle='rgba(120,255,120,0.6)'; ctx.beginPath(); ctx.arc(dx,dy,22,0,Math.PI*2); ctx.fill(); }

  if (s.hatchGlow) {
    const g=ctx.createRadialGradient(x+w/2, y+h-40, 4, x+w/2, y+h-40, 90);
    g.addColorStop(0,'rgba(255,220,120,0.95)');
    g.addColorStop(1,'rgba(255,180,80,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x+w/2, y+h-40, 90,0,Math.PI*2); ctx.fill();
  }

  if (s.doorOpen) {
    const g=ctx.createLinearGradient(x,y,x+w,y);
    g.addColorStop(0,'rgba(120,220,255,0.9)');
    g.addColorStop(0.6,'rgba(80,180,220,0.4)');
    g.addColorStop(1,'rgba(80,180,220,0)');
    ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
    ctx.fillStyle='rgba(180,240,255,0.7)';
    ctx.fillRect(x+w-22,y,22,h);
    for(let i=0;i<18;i++){
      const bx=x+w-10 - (i*13)%40;
      const by=y + (t*0.06+i*31)%h;
      ctx.fillStyle='rgba(220,250,255,0.6)';
      ctx.beginPath(); ctx.arc(bx,by, (i%4)+2,0,Math.PI*2); ctx.fill();
    }
  }
}

function drawLamp(ctx,t){
  const bx=640, by=20;
  ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(bx,0); ctx.lineTo(bx,by); ctx.stroke();
  const flick = 0.9 + Math.sin(t*0.004)*0.08 + (Math.random()<0.02?-0.2:0);
  ctx.fillStyle='#4a4a4a';
  ctx.fillRect(bx-8,by,16,12);
  const g=ctx.createRadialGradient(bx,by+20,2,bx,by+20,120);
  g.addColorStop(0,`rgba(120,200,220,${0.45*flick})`);
  g.addColorStop(1,'rgba(80,160,200,0)');
  ctx.fillStyle=g; ctx.beginPath(); ctx.arc(bx,by+20,120,0,Math.PI*2); ctx.fill();
  ctx.fillStyle=`rgba(200,240,255,${flick})`;
  ctx.beginPath(); ctx.arc(bx,by+20,10,0,Math.PI*2); ctx.fill();
}

function drawBubbles(ctx,t){
  for(let i=0;i<24;i++){
    const bx = 120 + (i*47)%900;
    const by = (t*0.03 + i*61)%720;
    ctx.fillStyle='rgba(160,220,240,0.25)';
    ctx.beginPath(); ctx.arc(bx,by, (i%3)+1.5,0,Math.PI*2); ctx.fill();
  }
}

function drawDust(ctx,s,t){
  for(let i=0;i<40;i++){
    const dx=(i*37)%1280;
    const dy=(i*53 + t*0.02)%720;
    ctx.fillStyle='rgba(180,220,240,0.12)';
    ctx.beginPath(); ctx.arc(dx,dy,1.2,0,Math.PI*2); ctx.fill();
  }
}