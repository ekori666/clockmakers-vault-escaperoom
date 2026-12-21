import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  // steel wall gradient
  const wall = ctx.createLinearGradient(0,0,0,H);
  wall.addColorStop(0,'#1a2a34');
  wall.addColorStop(0.45,'#16242e');
  wall.addColorStop(1,'#0e1820');
  ctx.fillStyle = wall;
  ctx.fillRect(0,0,W,H);

  // panel seams
  ctx.strokeStyle = 'rgba(90,140,170,0.12)';
  ctx.lineWidth = 1;
  for (let x=0;x<W;x+=80){ ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
  for (let y=0;y<H;y+=60){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  // rivets
  ctx.fillStyle = 'rgba(180,200,210,0.35)';
  for (let x=40;x<W;x+=80) for (let y=40;y<H;y+=60) {
    ctx.beginPath(); ctx.arc(x,y,2.5,0,Math.PI*2); ctx.fill();
  }

  // caustic light pools
  const c1 = ctx.createRadialGradient(220,180,20,220,180,320);
  c1.addColorStop(0,'rgba(80,200,220,0.18)');
  c1.addColorStop(1,'rgba(80,200,220,0)');
  ctx.fillStyle=c1; ctx.fillRect(0,0,W,H);
  const c2 = ctx.createRadialGradient(900,260,20,900,260,260);
  c2.addColorStop(0,'rgba(220,180,100,0.14)');
  c2.addColorStop(1,'rgba(220,180,100,0)');
  ctx.fillStyle=c2; ctx.fillRect(0,0,W,H);

  // floor plates
  const floorY = H*0.78;
  const floor = ctx.createLinearGradient(0,floorY,0,H);
  floor.addColorStop(0,'#2a3a44');
  floor.addColorStop(1,'#0e141a');
  ctx.fillStyle=floor; ctx.fillRect(0,floorY,W,H-floorY);
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=1;
  for (let i=0;i<18;i++){
    const x=(i/18)*W;
    ctx.beginPath(); ctx.moveTo(x,floorY); ctx.lineTo(x-60,H); ctx.stroke();
  }
  ctx.strokeStyle='rgba(80,140,170,0.12)';
  for (let y=floorY;y<H;y+=22){ ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }

  // bubble streams
  drawBubbles(ctx,t);

  // porthole
  drawPorthole(ctx,s,t);

  // control panel + gauges
  drawControlPanel(ctx,s,t);

  // sonar chart
  drawSonarChart(ctx,s);

  // signal flags
  drawSignalFlags(ctx,s);

  // pipe manifold
  drawPipeManifold(ctx,s,t);

  // valve panel
  drawValvePanel(ctx,s);

  // oxygen gauge
  drawOxygenGauge(ctx,s,t);

  // bunk
  drawBunk(ctx,s);

  // dive helmet
  drawHelmet(ctx,s);

  // chart drawer
  drawChartDrawer(ctx,s);

  // vent
  drawVent(ctx,s);

  // fuse box
  drawFuseBox(ctx,s);

  // floor mat
  drawFloorMat(ctx,s,t);

  // specimen jars + cabinet
  drawSpecimens(ctx,s);

  // winch
  drawWinch(ctx,s,t);

  // hatch door
  drawHatch(ctx,s,t);

  // hanging lamp
  drawLamp(ctx,t);

  // dust motes
  drawDust(ctx,s,t);

  // hover glint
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
  const x=60,y=90,w=300,h=300;
  // brass ring
  ctx.fillStyle='#8a6a3a';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2+14,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#b89050';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2+6,0,Math.PI*2); ctx.fill();
  // bolts
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    ctx.fillStyle='#6a5028';
    ctx.beginPath(); ctx.arc(x+w/2+Math.cos(a)*(w/2+10), y+h/2+Math.sin(a)*(w/2+10), 4,0,Math.PI*2); ctx.fill();
  }
  // glass
  const g=ctx.createRadialGradient(x+w/2-40,y+h/2-40,10,x+w/2,y+h/2,w/2);
  g.addColorStop(0,'#0a2a44');
  g.addColorStop(1,'#04101e');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2-6,0,Math.PI*2); ctx.fill();
  // ocean gradient
  const og=ctx.createLinearGradient(x,y,x,y+h);
  og.addColorStop(0,'#0a3a5a');
  og.addColorStop(0.5,'#06243a');
  og.addColorStop(1,'#02101e');
  ctx.save();
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2-8,0,Math.PI*2); ctx.clip();
  ctx.fillStyle=og; ctx.fillRect(x,y,w,h);
  // god rays
  ctx.strokeStyle='rgba(120,200,220,0.12)';
  ctx.lineWidth=2;
  for(let i=0;i<6;i++){
    const a=-0.6+i*0.22;
    ctx.beginPath();
    ctx.moveTo(x+w/2,y+h/2-120);
    ctx.lineTo(x+w/2+Math.cos(a)*200, y+h/2+Math.sin(a)*200);
    ctx.stroke();
  }
  // whale silhouette
  ctx.fillStyle='rgba(20,40,60,0.8)';
  ctx.beginPath();
  ctx.ellipse(x+w*0.45,y+h*0.62,90,28,0.1,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x+w*0.28,y+h*0.58,22,14,-0.3,0,Math.PI*2); ctx.fill();
  // fish school
  ctx.fillStyle='rgba(180,220,240,0.5)';
  for(let i=0;i<12;i++){
    const fx=x+60+(i*18)%180;
    const fy=y+h*0.35+Math.sin(t*0.001+i)*12;
    ctx.beginPath(); ctx.ellipse(fx,fy,6,3,0.3,0,Math.PI*2); ctx.fill();
  }
  // jellyfish
  const jx=x+w*0.78, jy=y+h*0.28+Math.sin(t*0.002)*10;
  ctx.fillStyle='rgba(200,120,220,0.35)';
  ctx.beginPath(); ctx.arc(jx,jy,18,Math.PI,0); ctx.fill();
  ctx.strokeStyle='rgba(200,120,220,0.3)'; ctx.lineWidth=1;
  for(let i=0;i<5;i++){
    ctx.beginPath(); ctx.moveTo(jx-12+i*6,jy); ctx.quadraticCurveTo(jx-12+i*6, jy+24, jx-10+i*6, jy+40); ctx.stroke();
  }
  // rising bubbles
  for(let i=0;i<10;i++){
    const bx=x+40+(i*29)%220;
    const by=y+h - ((t*0.04+i*47)%h);
    ctx.fillStyle='rgba(180,230,255,0.35)';
    ctx.beginPath(); ctx.arc(bx,by, (i%3)+2,0,Math.PI*2); ctx.fill();
  }
  // glass reflection streak
  ctx.strokeStyle='rgba(255,255,255,0.18)';
  ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(x+w*0.2,y+h*0.15); ctx.lineTo(x+w*0.45,y+h*0.45); ctx.stroke();
  ctx.restore();
  // sonar stylus hook
  ctx.fillStyle='#3aa0c9';
  ctx.fillRect(x+w-18,y+h/2-4,14,8);
}

function drawControlPanel(ctx,s,t){
  const x=380,y=100,w=320,h=210;
  // panel back
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,12); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 14px system-ui'; ctx.textAlign='left';
  ctx.fillText('CONTROL PANEL', x+14, y+22);
  // depth gauge
  drawGauge(ctx, s, x+20, y+40, 110, 'DEPTH', s.foundClues.has('depthGauge')?'420':'---', '#3aa0c9');
  // oxygen gauge placeholder moved; small dial
  // sonar mini screen
  ctx.fillStyle='#0a1a22';
  ctx.fillRect(x+150,y+40,150,110);
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=2; ctx.strokeRect(x+150,y+40,150,110);
  ctx.fillStyle='#7fd1e8'; ctx.font='10px monospace'; ctx.textAlign='left';
  ctx.fillText('SONAR', x+158,y+56);
  // echo rings on mini screen
  ctx.strokeStyle='rgba(60,160,200,0.5)'; ctx.lineWidth=1.5;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(x+225,y+95, 40-i*12,0,Math.PI*2); ctx.stroke(); }
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 12px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.sonarSolved?'LOCKED':'PING', x+225, y+98);
  // switches
  for(let i=0;i<4;i++){
    ctx.fillStyle='#2a3a44';
    ctx.fillRect(x+18+i*38, y+165, 26, 26);
    ctx.fillStyle = i< (s.fuseInserted?4:0) ? '#7fff9a' : '#333';
    ctx.beginPath(); ctx.arc(x+31+i*38, y+178, 5,0,Math.PI*2); ctx.fill();
  }
}

function drawGauge(ctx,s,x,y,r,label,val,color){
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle=color; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+r/2,y+r/2,r/2,0,Math.PI*2); ctx.stroke();
  // ticks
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
  ctx.fillText(label, x+r/2, y+r+12);
}

function drawSonarChart(ctx,s){
  const x=560,y=80,w=250,h=190;
  const g=ctx.createLinearGradient(x,y,x+w,y+h);
  g.addColorStop(0,'#e8f0f4'); g.addColorStop(1,'#c9d8e0');
  ctx.fillStyle=g; roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#1a2a34'; ctx.font='bold 14px serif'; ctx.textAlign='center';
  ctx.fillText('SONAR CHART', x+w/2, y+20);
  // echo rings
  const cx=x+w/2, cy=y+h/2+10;
  ctx.strokeStyle='#3aa0c9'; ctx.lineWidth=2;
  for(let i=0;i<3;i++){ ctx.beginPath(); ctx.arc(cx,cy, 70-i*20,0,Math.PI*2); ctx.stroke(); }
  ctx.fillStyle='#c03030'; ctx.font='bold 18px serif'; ctx.textAlign='center';
  ctx.beginPath(); ctx.arc(x+50, y+70, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillText('0', x+50, y+76);
  ctx.beginPath(); ctx.arc(x+190, y+130, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillText('7', x+190, y+136);
  ctx.fillStyle='#1a2a34'; ctx.font='11px serif';
  ctx.fillText('1', cx, cy-56);
  ctx.fillText('2', cx, cy-26);
  ctx.fillText('3', cx, cy+4);
  // arrows
  ctx.strokeStyle='#3a5a8a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+w-30,y+30); ctx.lineTo(x+w-10,y+30); ctx.stroke();
}

function drawSignalFlags(ctx,s){
  const x=760,y=60,w=460,h=70;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('SIGNAL FLAGS', x+12, y+18);
  const flags=['#e05a3a','#3aa0c9','#d4a017'];
  for(let i=0;i<3;i++){
    const fx=x+120+i*110;
    ctx.fillStyle=flags[i];
    // flag triangle
    ctx.beginPath();
    ctx.moveTo(fx,y+24);
    ctx.lineTo(fx+60,y+24);
    ctx.lineTo(fx+60,y+56);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.stroke();
    // pole
    ctx.fillStyle='#8a6a3a';
    ctx.fillRect(fx-6,y+20,6,44);
  }
}

function drawPipeManifold(ctx,s,t){
  const x=180,y=320,w=150,h=130;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,10); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 11px system-ui'; ctx.textAlign='left';
  ctx.fillText('PIPES', x+10, y+16);
  // pipes
  const cols=['#e05a3a','#3aa0c9','#d4a017'];
  for(let i=0;i<3;i++){
    ctx.fillStyle=cols[i];
    ctx.fillRect(x+20,y+30+i*30, w-40, 12);
    ctx.fillStyle='rgba(255,255,255,0.2)';
    ctx.fillRect(x+20,y+30+i*30, w-40, 3);
  }
  if (s.pressureEqualised) {
    // hiss particles
    for(let i=0;i<6;i++){
      const hx=x+30+i*20;
      const hy=y+10 - (t*0.05+i*7)%20;
      ctx.fillStyle='rgba(200,230,255,0.4)';
      ctx.beginPath(); ctx.arc(hx,hy,3,0,Math.PI*2); ctx.fill();
    }
  }
}

function drawValvePanel(ctx,s){
  const x=300,y=360,w=260,h=160;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,10); ctx.stroke();
  ctx.fillStyle='#9fd6e8'; ctx.font='bold 12px system-ui'; ctx.textAlign='left';
  ctx.fillText('VALVE PANEL', x+12, y+20);
  const cols=['#e05a3a','#3aa0c9','#d4a017'];
  for(let i=0;i<3;i++){
    const vx=x+55+i*75, vy=y+95;
    ctx.fillStyle=cols[i];
    ctx.beginPath(); ctx.arc(vx,vy,28,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(vx,vy,28,0,Math.PI*2); ctx.stroke();
    ctx.fillStyle='#0a0a0a';
    ctx.fillRect(vx-4,vy-18,8,36);
  }
  ctx.fillStyle='#cfeaf2'; ctx.font='10px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.pressureEqualised?'EQUALISED':'LOCKED', x+w/2, y+h-12);
}

function drawOxygenGauge(ctx,s,t){
  const x=540,y=280,w=100,h=100;
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#e05a3a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2,0,Math.PI*2); ctx.stroke();
  const ang = 0.6 + Math.sin(t*0.001)*0.1;
  ctx.save(); ctx.translate(x+w/2,y+h/2); ctx.rotate(ang);
  ctx.fillStyle='#e05a3a'; ctx.fillRect(-3,-w/2+6,6,w/2-10);
  ctx.restore();
  ctx.fillStyle='#e8f6fa'; ctx.font='bold 10px monospace'; ctx.textAlign='center';
  ctx.fillText('O2', x+w/2, y+h/2+4);
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui';
  ctx.fillText('OXYGEN', x+w/2, y+h+12);
}

function drawBunk(ctx,s){
  const x=260,y=480,w=200,h=100;
  ctx.fillStyle='#2a3a44';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#4a5a64';
  ctx.fillRect(x+8,y+8,w-16,28); // pillow
  ctx.fillStyle='#2a4a5a';
  ctx.fillRect(x+8,y+40,w-16,50); // blanket
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('BUNK', x+10, y-6);
}

function drawHelmet(ctx,s){
  const x=470,y=480,w=80,h=80;
  ctx.fillStyle='#c0c8d0';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2-6,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#3aa0c9';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2-16,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#0a1a22';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,w/2-22,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#9fd6e8'; ctx.font='9px system-ui'; ctx.textAlign='center';
  ctx.fillText('HELMET', x+w/2, y+h+12);
}

function drawChartDrawer(ctx,s){
  const x=80,y=500,w=170,h=90;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#d4a017';
  ctx.fillRect(x+w/2-12,y+h/2-4,24,8);
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('CHART DRAWER', x+10, y-6);
}

function drawVent(ctx,s){
  const x=60,y=390,w=120,h=90;
  ctx.fillStyle='#1a1a22';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  for(let i=0;i<6;i++){
    ctx.fillStyle='#3a3a44';
    ctx.fillRect(x+8, y+8+i*12, w-16, 6);
  }
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('VENT', x+10, y-6);
}

function drawFuseBox(ctx,s){
  const x=200,y=370,w=100,h=130;
  ctx.fillStyle='#1a1a22';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle = s.fuseInserted ? '#7fff9a' : '#333';
  ctx.font='bold 11px system-ui'; ctx.textAlign='center';
  ctx.fillText(s.fuseInserted?'POWERED':'EMPTY', x+w/2, y+24);
  ctx.fillStyle='#c97a2b';
  ctx.fillRect(x+w/2-14, y+40, 28, 50);
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('FUSE BOX', x+8, y-6);
}

function drawFloorMat(ctx,s,t){
  const x=280,y=560,w=280,h=120;
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#3a2a1e'); g.addColorStop(1,'#1a1410');
  ctx.fillStyle=g; roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(180,140,80,0.4)'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,12); ctx.stroke();
  // pattern
  ctx.strokeStyle='rgba(212,160,23,0.25)';
  ctx.lineWidth=1;
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.moveTo(x+20, y+20+i*16); ctx.lineTo(x+w-20, y+20+i*16); ctx.stroke();
  }
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('FLOOR MAT', x+10, y-6);
}

function drawSpecimens(ctx,s){
  const x=1080,y=120,w=140,h=160;
  // jars
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,8); ctx.stroke();
  const cols=['#e05a3a','#3aa0c9','#d4a017','#7fff9a'];
  const nums=['12','34','56','78'];
  for(let i=0;i<4;i++){
    ctx.fillStyle=cols[i];
    ctx.beginPath(); ctx.arc(x+24+i*30, y+40, 12,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.stroke();
    ctx.fillStyle='#e8f6fa'; ctx.font='9px monospace'; ctx.textAlign='center';
    ctx.fillText(nums[i], x+24+i*30, y+43);
  }
  // cabinet
  const cx=1100,cy=300,cw=130,ch=200;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,cx,cy,cw,ch,8); ctx.fill();
  ctx.strokeStyle='#5a9ab0'; ctx.lineWidth=2; roundRect(ctx,cx,cy,cw,ch,8); ctx.stroke();
  ctx.fillStyle='#d4a017';
  ctx.fillRect(cx+cw/2-8, cy+ch/2-4, 16, 8);
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('SPECIMEN CABINET', cx+6, cy-6);
  ctx.fillText('SPECIMEN JARS', x+6, y-6);
}

function drawWinch(ctx,s,t){
  const x=1080,y=520,w=150,h=140;
  ctx.fillStyle='#1e2a32';
  roundRect(ctx,x,y,w,h,10); ctx.fill();
  ctx.strokeStyle='#b07a3a'; ctx.lineWidth=2; roundRect(ctx,x,y,w,h,10); ctx.stroke();
  ctx.fillStyle='#b07a3a';
  ctx.beginPath(); ctx.arc(x+w/2, y+50, 34,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#5a4a30';
  ctx.beginPath(); ctx.arc(x+w/2, y+50, 12,0,Math.PI*2); ctx.fill();
  // spokes
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=3;
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2 + (s.winchWound?t*0.002:0);
    ctx.beginPath();
    ctx.moveTo(x+w/2,y+50);
    ctx.lineTo(x+w/2+Math.cos(a)*30, y+50+Math.sin(a)*30);
    ctx.stroke();
  }
  ctx.fillStyle='#9fd6e8'; ctx.font='10px system-ui'; ctx.textAlign='left';
  ctx.fillText('WINCH', x+10, y-6);
  if (s.hatchGlow) {
    const g=ctx.createRadialGradient(x+w/2,y+50,4,x+w/2,y+50,60);
    g.addColorStop(0,'rgba(255,220,120,0.8)');
    g.addColorStop(1,'rgba(255,180,80,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x+w/2,y+50,60,0,Math.PI*2); ctx.fill();
  }
}

function drawHatch(ctx,s,t){
  const x=760,y=120,w=400,h=560;
  // frame
  ctx.fillStyle='#1a1410';
  ctx.fillRect(x-20,y-10,w+40,h+20);
  // door
  const g=ctx.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,'#3a2a1e');
  g.addColorStop(0.5,'#5a4030');
  g.addColorStop(1,'#2a1e14');
  ctx.fillStyle=g;
  // rounded rect
  roundRect(ctx,x,y,w,h,18); ctx.fill();
  // panels
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=2;
  roundRect(ctx,x+24,y+40,w-48,h*0.42,8); ctx.stroke();
  roundRect(ctx,x+24,y+h*0.48,w-48,h*0.38,8); ctx.stroke();
  // rivets
  ctx.fillStyle='#9a8a6a';
  for(let i=0;i<10;i++){
    ctx.beginPath(); ctx.arc(x+16, y+40+i*52, 4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-16, y+40+i*52, 4,0,Math.PI*2); ctx.fill();
  }
  // brass trim
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=4;
  roundRect(ctx,x+8,y+8,w-16,h-16,14); ctx.stroke();
  // stencilled labels
  ctx.fillStyle='rgba(212,160,23,0.7)';
  ctx.font='bold 16px system-ui'; ctx.textAlign='center';
  ctx.fillText('HATCH', x+w/2, y+30);
  ctx.fillText('PRESSURE', x+w/2, y+h-20);
  // wheel handle
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,30,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,30,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#3a2a1e';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,10,0,Math.PI*2); ctx.fill();
  // porthole window in hatch
  ctx.fillStyle='#0a2a44';
  ctx.beginPath(); ctx.arc(x+60,y+120,34,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#9a8a6a'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+60,y+120,34,0,Math.PI*2); ctx.stroke();

  // lock 1: brass key (left)
  const lx=x+80, ly=y+200;
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(lx,ly,22,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#8a6a10';
  ctx.fillRect(lx-8,ly+16,16,34);
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(lx-5,ly+24,10,18);
  if (s.lockCount>=1) { ctx.fillStyle='rgba(120,255,120,0.9)'; ctx.beginPath(); ctx.arc(lx,ly,13,0,Math.PI*2); ctx.fill(); }

  // lock 2: keypad panel
  const kx=x+150, ky=y+180;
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

  // lock 3: dial safe
  const dx=x+300, dy=y+360;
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
  const ang = (s.dialValue||0)/40*Math.PI*2 - Math.PI/2;
  ctx.save(); ctx.translate(dx,dy); ctx.rotate(ang);
  ctx.fillStyle='#d4a017'; ctx.fillRect(-5,-62,10,24);
  ctx.restore();
  ctx.fillStyle='#1a1a22'; ctx.beginPath(); ctx.arc(dx,dy,16,0,Math.PI*2); ctx.fill();
  if (s.dialSafeOpen) { ctx.fillStyle='rgba(120,255,120,0.6)'; ctx.beginPath(); ctx.arc(dx,dy,22,0,Math.PI*2); ctx.fill(); }

  // hatch keyhole glow
  if (s.hatchGlow) {
    const g=ctx.createRadialGradient(x+w/2, y+h-40, 4, x+w/2, y+h-40, 90);
    g.addColorStop(0,'rgba(255,220,120,0.95)');
    g.addColorStop(1,'rgba(255,180,80,0)');
    ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x+w/2, y+h-40, 90,0,Math.PI*2); ctx.fill();
  }

  // door open spill + bubbles
  if (s.doorOpen) {
    const g=ctx.createLinearGradient(x,y,x+w,y);
    g.addColorStop(0,'rgba(120,220,255,0.9)');
    g.addColorStop(0.6,'rgba(80,180,220,0.4)');
    g.addColorStop(1,'rgba(80,180,220,0)');
    ctx.fillStyle=g; ctx.fillRect(x,y,w,h);
    // ajar gap
    ctx.fillStyle='rgba(180,240,255,0.7)';
    ctx.fillRect(x+w-22,y,22,h);
    // bubbles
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