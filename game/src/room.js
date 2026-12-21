import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  // wall
  const wall = ctx.createLinearGradient(0,0,0,H*0.72);
  wall.addColorStop(0,'#1a1f2e');
  wall.addColorStop(0.6,'#2a2633');
  wall.addColorStop(1,'#3a2e28');
  ctx.fillStyle = wall;
  ctx.fillRect(0,0,W,H*0.72);

  // floor perspective
  const floorY = H*0.72;
  const floor = ctx.createLinearGradient(0,floorY,0,H);
  floor.addColorStop(0,'#5a4030');
  floor.addColorStop(1,'#2a1e16');
  ctx.fillStyle = floor;
  ctx.fillRect(0,floorY,W,H-floorY);
  // floor planks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 1;
  for (let i=0;i<12;i++){
    const x = (i/12)*W;
    ctx.beginPath(); ctx.moveTo(x,floorY); ctx.lineTo(x-80,H); ctx.stroke();
  }
  ctx.strokeStyle='rgba(255,200,140,0.08)';
  for (let y=floorY;y<H;y+=18){
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
  }

  // window
  drawWindow(ctx, s, t);

  // hanging bulbs
  drawBulbs(ctx, t);

  // scattered wall gears/clocks
  drawWallDecor(ctx);

  // poster
  drawPoster(ctx, s);

  // bookshelf
  drawBooks(ctx, s);

  // vault door (right of centre)
  drawDoor(ctx, s, t);

  // workbench
  drawWorkbench(ctx, s);

  // rug
  drawRug(ctx, s, t);

  // vent
  drawVent(ctx, s);

  // fuse box
  drawFuseBox(ctx, s);

  // plant
  drawPlant(ctx, s, t);

  // wall clock
  drawClock(ctx, s, t);

  // dust motes
  drawDust(ctx, s, t);

  // hover glint
  if (s.hoverHotspotId) {
    const h = HOTSPOTS.find(x=>x.id===s.hoverHotspotId);
    if (h) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,220,120,0.9)';
      ctx.lineWidth = 2;
      ctx.shadowColor = 'rgba(255,200,100,0.8)';
      ctx.shadowBlur = 12;
      roundRect(ctx, h.x-4, h.y-4, h.w+8, h.h+8, 10);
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

function drawWindow(ctx,s,t){
  const x=60,y=60,w=280,h=200;
  // frame
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(x-8,y-8,w+16,h+16);
  // glass
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#0b1a3a');
  g.addColorStop(1,'#1a2a4a');
  ctx.fillStyle=g;
  ctx.fillRect(x,y,w,h);
  // moon
  const mx=x+w*0.7, my=y+h*0.3;
  ctx.fillStyle='#f2e9c9';
  ctx.beginPath(); ctx.arc(mx,my,26,0,Math.PI*2); ctx.fill();
  // clouds
  const ct = (t*0.02)%1;
  for(let i=0;i<3;i++){
    const cx = x + ((i*120 + t*8)% (w+60)) - 30;
    const cy = y + 40 + i*30;
    ctx.fillStyle='rgba(200,210,230,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx,cy,40,12,0,0,Math.PI*2); ctx.fill();
  }
  // rooftops
  ctx.fillStyle='#0e1424';
  ctx.beginPath();
  ctx.moveTo(x,y+h);
  ctx.lineTo(x,y+h-40);
  ctx.lineTo(x+40,y+h-60);
  ctx.lineTo(x+90,y+h-30);
  ctx.lineTo(x+140,y+h-70);
  ctx.lineTo(x+200,y+h-45);
  ctx.lineTo(x+260,y+h-80);
  ctx.lineTo(x+w,y+h-35);
  ctx.lineTo(x+w,y+h);
  ctx.closePath(); ctx.fill();
  // frame cross
  ctx.strokeStyle='#3a2a1e'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(x+w/2,y); ctx.lineTo(x+w/2,y+h); ctx.moveTo(x,y+h/2); ctx.lineTo(x+w,y+h/2); ctx.stroke();
}

function drawBulbs(ctx,t){
  const positions=[[300,40],[700,30],[1000,45]];
  for(const [bx,by] of positions){
    // cord
    ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(bx,0); ctx.lineTo(bx,by); ctx.stroke();
    // flicker
    const flick = 0.85 + Math.sin(t*0.003+bx)*0.12 + (Math.random()<0.02? -0.3:0);
    // socket
    ctx.fillStyle='#4a4a4a';
    ctx.fillRect(bx-6,by,12,10);
    // glass
    const g=ctx.createRadialGradient(bx,by+18,2,bx,by+18,24);
    g.addColorStop(0,`rgba(255,220,150,${0.9*flick})`);
    g.addColorStop(1,'rgba(255,180,90,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(bx,by+18,24,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,230,180,${flick})`;
    ctx.beginPath(); ctx.arc(bx,by+18,8,0,Math.PI*2); ctx.fill();
  }
}

function drawWallDecor(ctx){
  // gears
  const gears=[[500,120,30],[460,180,22],[520,200,18],[900,100,26],[980,140,20]];
  for(const [gx,gy,gr] of gears){
    ctx.save();
    ctx.translate(gx,gy);
    ctx.strokeStyle='rgba(180,140,80,0.35)';
    ctx.fillStyle='rgba(120,90,50,0.25)';
    ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(0,0,gr,0,Math.PI*2); ctx.fill(); ctx.stroke();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a)*(gr-2),Math.sin(a)*(gr-2));
      ctx.lineTo(Math.cos(a)*(gr+6),Math.sin(a)*(gr+6));
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0,0,gr*0.4,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
  // clock faces
  ctx.save();
  ctx.strokeStyle='rgba(200,180,140,0.2)';
  ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(820,120,28,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(820,120,20,0,Math.PI*2); ctx.stroke();
  ctx.restore();
}

function drawPoster(ctx,s){
  const x=560,y=70,w=260,h=200;
  // paper
  const g=ctx.createLinearGradient(x,y,x+w,y+h);
  g.addColorStop(0,'#e8d9a8');
  g.addColorStop(1,'#c9b882');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,w,h,6);
  ctx.fill();
  ctx.strokeStyle='#8a7a5a'; ctx.lineWidth=2;
  roundRect(ctx,x,y,w,h,6); ctx.stroke();
  // title
  ctx.fillStyle='#3a2a1e';
  ctx.font='bold 14px serif';
  ctx.textAlign='center';
  ctx.fillText('GEAR BLUEPRINT', x+w/2, y+22);
  // star chart dots
  ctx.fillStyle='#3a2a1e';
  for(let i=0;i<18;i++){
    const px=x+20+(i*37)% (w-40);
    const py=y+40+(i*53)% (h-60);
    ctx.beginPath(); ctx.arc(px,py,1.5,0,Math.PI*2); ctx.fill();
  }
  // circled digits (clue) 0 and 7
  ctx.strokeStyle='#c03030'; ctx.lineWidth=2.5;
  ctx.beginPath(); ctx.arc(x+60, y+90, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#c03030'; ctx.font='bold 18px serif'; ctx.textAlign='center';
  ctx.fillText('0', x+60, y+96);
  ctx.beginPath(); ctx.arc(x+150, y+150, 16,0,Math.PI*2); ctx.stroke();
  ctx.fillText('7', x+150, y+156);
  // other numbers
  ctx.fillStyle='#3a2a1e'; ctx.font='12px serif';
  const nums=['3','9','4','2','8','5','1','6'];
  nums.forEach((n,i)=>{
    ctx.fillText(n, x+40+(i*28), y+130+(i%2)*20);
  });
  // arrows (blueprint directions)
  ctx.strokeStyle='#3a5a8a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+200,y+60); ctx.lineTo(x+230,y+60); ctx.lineTo(x+225,y+55); ctx.moveTo(x+230,y+60); ctx.lineTo(x+225,y+65); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x+200,y+180); ctx.lineTo(x+170,y+180); ctx.lineTo(x+175,y+175); ctx.moveTo(x+170,y+180); ctx.lineTo(x+175,y+185); ctx.stroke();
}

function drawBooks(ctx,s){
  const x=1040,y=80,w=200,h=300;
  // shelf
  ctx.fillStyle='#4a3020';
  ctx.fillRect(x-10,y+h,w+20,16);
  ctx.fillStyle='#3a2418';
  ctx.fillRect(x-10,y-10,w+20,16);
  // books
  const colors=['#c03030','#3a5a8a','#3a8a5a','#d4a017','#8a4a95','#c97a2b','#7fd1e8'];
  const nums=['12','34','56','78','90','11','22','33'];
  let bx=x+6;
  for(let i=0;i<8;i++){
    const bw=18+ (i%3)*4;
    const bh=120+(i%4)*25;
    ctx.fillStyle=colors[i%colors.length];
    ctx.fillRect(bx,y+h-bh-16,bw,bh);
    ctx.strokeStyle='rgba(0,0,0,0.3)'; ctx.lineWidth=1;
    ctx.strokeRect(bx,y+h-bh-16,bw,bh);
    // spine number
    ctx.save();
    ctx.translate(bx+bw/2, y+h-24);
    ctx.rotate(-Math.PI/2);
    ctx.fillStyle='#f2e6c9';
    ctx.font='bold 11px serif';
    ctx.textAlign='center';
    ctx.fillText(nums[i],0,0);
    ctx.restore();
    bx+=bw+3;
  }
}

function drawDoor(ctx,s,t){
  const x=740,y=150,w=360,h=520;
  // frame
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x-16,y-16,w+32,h+16);
  // door
  const g=ctx.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,'#4a3a2a');
  g.addColorStop(0.5,'#6a5238');
  g.addColorStop(1,'#3a2a1e');
  ctx.fillStyle=g;
  ctx.fillRect(x,y,w,h);
  // panels
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=2;
  roundRect(ctx,x+24,y+24,w-48,h*0.45,8); ctx.stroke();
  roundRect(ctx,x+24,y+h*0.5,w-48,h*0.4,8); ctx.stroke();
  // bolts
  ctx.fillStyle='#9a8a6a';
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.arc(x+16, y+40+i*80, 4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-16, y+40+i*80, 4,0,Math.PI*2); ctx.fill();
  }
  // brass key lock (left side)
  const lx=x+60, ly=y+120;
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(lx,ly,18,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#8a6a10';
  ctx.fillRect(lx-6,ly+12,12,26);
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(lx-3,ly+20,6,12);
  if (s.lockOpened?.key) {
    // open indicator
    ctx.fillStyle='rgba(120,255,120,0.8)';
    ctx.beginPath(); ctx.arc(lx,ly,10,0,Math.PI*2); ctx.fill();
  }
  // keypad panel
  const kx=x+120, ky=y+100;
  ctx.fillStyle='#1a1a22';
  roundRect(ctx,kx,ky,110,150,8); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; roundRect(ctx,kx,ky,110,150,8); ctx.stroke();
  // screen
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#0a2a1a';
  ctx.fillRect(kx+10,ky+10,90,30);
  ctx.fillStyle = s.keypadPowered ? '#0a2a1a' : '#0a1a10';
  ctx.font='bold 16px monospace';
  ctx.textAlign='center';
  ctx.fillText(s.keypadPowered ? (s.keypadDigits.join('')||'----') : 'OFF', kx+55, ky+32);
  // keys
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const num = r*3+c+1;
    ctx.fillStyle='#2a2a33';
    ctx.fillRect(kx+12+c*30, ky+50+r*28, 24,22);
    ctx.fillStyle='#c9c9d4';
    ctx.font='12px monospace'; ctx.textAlign='center';
    ctx.fillText(num, kx+24+c*30, ky+66+r*28);
  }
  ctx.fillStyle='#2a2a33'; ctx.fillRect(kx+12+30, ky+50+3*28, 24,22);
  ctx.fillStyle='#c9c9d4'; ctx.fillText('0', kx+24+30, ky+66+3*28);
  // dial safe
  const dx=x+260, dy=y+300;
  ctx.fillStyle='#2a2a33';
  ctx.beginPath(); ctx.arc(dx,dy,60,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#9a8a6a'; ctx.lineWidth=4; ctx.beginPath(); ctx.arc(dx,dy,60,0,Math.PI*2); ctx.stroke();
  // dial
  const ang = (s.dialValue||0)/40*Math.PI*2;
  ctx.save();
  ctx.translate(dx,dy);
  ctx.rotate(ang);
  ctx.fillStyle='#d4a017';
  ctx.fillRect(-4,-52,8,20);
  ctx.restore();
  ctx.fillStyle='#1a1a22';
  ctx.beginPath(); ctx.arc(dx,dy,12,0,Math.PI*2); ctx.fill();
  if (s.dialSafeOpen) {
    ctx.fillStyle='rgba(120,255,120,0.6)';
    ctx.beginPath(); ctx.arc(dx,dy,18,0,Math.PI*2); ctx.fill();
  }
  // keyhole glow
  if (s.keyholeGlow) {
    const g=ctx.createRadialGradient(x+w/2, y+h-40, 4, x+w/2, y+h-40, 60);
    g.addColorStop(0,'rgba(255,220,120,0.9)');
    g.addColorStop(1,'rgba(255,180,80,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(x+w/2, y+h-40, 60,0,Math.PI*2); ctx.fill();
  }
  // door open spill (win)
  if (s.doorOpen) {
    const g=ctx.createLinearGradient(x,y,x+w,y);
    g.addColorStop(0,'rgba(255,230,180,0.9)');
    g.addColorStop(1,'rgba(255,230,180,0)');
    ctx.fillStyle=g;
    ctx.fillRect(x,y,w,h);
  }
}

function drawWorkbench(ctx,s){
  const x=80,y=470,w=500,h=170;
  // top
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#6a4a30');
  g.addColorStop(1,'#3a2a1e');
  ctx.fillStyle=g;
  ctx.fillRect(x,y,w,h);
  // front
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x,y+h,w,24);
  // legs
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x+20,y+h,16,40);
  ctx.fillRect(x+w-36,y+h,16,40);
  // gears on top
  ctx.save();
  ctx.translate(x+260,y+40);
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(0,0,24,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(0,0,24,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<6;i++){const a=i*Math.PI/3; ctx.beginPath(); ctx.moveTo(Math.cos(a)*18,Math.sin(a)*18); ctx.lineTo(Math.cos(a)*30,Math.sin(a)*30); ctx.stroke();}
  ctx.restore();
  // lamp
  ctx.fillStyle='#2a2a2a';
  ctx.fillRect(x+420,y-60,8,60);
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(x+424,y-64,14,0,Math.PI*2); ctx.fill();
  const gl=ctx.createRadialGradient(x+424,y-64,2,x+424,y-64,80);
  gl.addColorStop(0,'rgba(255,200,100,0.35)');
  gl.addColorStop(1,'rgba(255,200,100,0)');
  ctx.fillStyle=gl;
  ctx.beginPath(); ctx.arc(x+424,y-64,80,0,Math.PI*2); ctx.fill();
  // drawer
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(x+120,y+90,180,60);
  ctx.strokeStyle='#6a5238'; ctx.lineWidth=2;
  ctx.strokeRect(x+120,y+90,180,60);
  ctx.fillStyle='#d4a017';
  ctx.fillRect(x+200,y+112,20,8);
}

function drawRug(ctx,s,t){
  const x=470,y=540,w=340,h=150;
  const g=ctx.createRadialGradient(x+w/2,y+h/2,10,x+w/2,y+h/2,200);
  g.addColorStop(0,'#8a3030');
  g.addColorStop(1,'#4a1818');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,w,h,12); ctx.fill();
  ctx.strokeStyle='rgba(200,160,100,0.4)'; ctx.lineWidth=3;
  roundRect(ctx,x+12,y+12,w-24,h-24,8); ctx.stroke();
  // pattern
  ctx.strokeStyle='rgba(200,160,100,0.25)'; ctx.lineWidth=2;
  for(let i=0;i<5;i++){
    ctx.beginPath(); ctx.ellipse(x+w/2,y+h/2, 40+i*20, 20+i*10, 0,0,Math.PI*2); ctx.stroke();
  }
  // corner lift hint
  ctx.fillStyle='rgba(255,230,180,0.15)';
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+40,y); ctx.lineTo(x,y+40); ctx.closePath(); ctx.fill();
}

function drawVent(ctx,s){
  const x=70,y=430,w=120,h=90;
  ctx.fillStyle='#2a2a2a';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#5a5a5a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  // slats
  for(let i=0;i<6;i++){
    ctx.fillStyle='#1a1a1a';
    ctx.fillRect(x+8, y+8+i*12, w-16, 6);
  }
  // screws
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(x+10,y+10,3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+w-10,y+10,3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+10,y+h-10,3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.arc(x+w-10,y+h-10,3,0,Math.PI*2); ctx.fill();
  if (s.ventOpen) {
    ctx.fillStyle='rgba(0,0,0,0.6)';
    ctx.fillRect(x+4,y+4,w-8,h-8);
  }
}

function drawFuseBox(ctx,s){
  const x=210,y=400,w=100,h=130;
  ctx.fillStyle='#3a3a3a';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#6a6a6a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#1a1a1a';
  ctx.fillRect(x+10,y+10,w-20,24);
  ctx.fillStyle = s.fuseInserted ? '#1aff6a' : '#333';
  ctx.font='10px monospace'; ctx.textAlign='center';
  ctx.fillText(s.fuseInserted?'POWERED':'EMPTY', x+w/2, y+26);
  // slot
  ctx.fillStyle='#222';
  ctx.fillRect(x+35,y+50,30,60);
  if (!s.fuseInserted) {
    ctx.strokeStyle='rgba(200,200,200,0.3)'; ctx.setLineDash([4,4]);
    ctx.strokeRect(x+35,y+50,30,60); ctx.setLineDash([]);
  }
}

function drawPlant(ctx,s,t){
  const x=1120,y=560,w=110,h=130;
  // pot
  ctx.fillStyle='#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(x+10,y+h-20); ctx.lineTo(x+w-10,y+h-20); ctx.lineTo(x+w-20,y+h); ctx.lineTo(x+20,y+h); ctx.closePath(); ctx.fill();
  // soil
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x+14,y+h-24,w-28,8);
  // leaves
  ctx.fillStyle='#3a8a5a';
  const sway=Math.sin(t*0.002)*4;
  ctx.beginPath(); ctx.ellipse(x+w/2+sway, y+40, 34, 60, 0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#4aa06a';
  ctx.beginPath(); ctx.ellipse(x+w/2-12+sway, y+60, 22, 40, -0.4,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x+w/2+16+sway, y+55, 20, 36, 0.4,0,Math.PI*2); ctx.fill();
}

function drawClock(ctx,s,t){
  const cx=280, cy=260, r=110;
  // case
  ctx.fillStyle='#2a1e14';
  ctx.beginPath(); ctx.arc(cx,cy,r+14,0,Math.PI*2); ctx.fill();
  const g=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,r);
  g.addColorStop(0,'#d4a017');
  g.addColorStop(1,'#6a4a10');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f2e6c9';
  ctx.beginPath(); ctx.arc(cx,cy,r-12,0,Math.PI*2); ctx.fill();
  // numbers
  ctx.fillStyle='#2a1e14'; ctx.font='bold 16px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  for(let i=1;i<=12;i++){
    const a=(i/12)*Math.PI*2 - Math.PI/2;
    ctx.fillText(i, cx+Math.cos(a)*(r-28), cy+Math.sin(a)*(r-28));
  }
  // pendulum
  const pend = Math.sin(t*0.003)*12;
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(cx,cy+r-10); ctx.lineTo(cx+pend, cy+r+40); ctx.stroke();
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(cx+pend, cy+r+44, 8,0,Math.PI*2); ctx.fill();
  // hands: 07:15
  const hourAng = (7/12)*Math.PI*2 - Math.PI/2 + (15/60)*(Math.PI/6);
  const minAng = (15/60)*Math.PI*2 - Math.PI/2;
  ctx.strokeStyle='#2a1e14'; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(hourAng)*r*0.5, cy+Math.sin(hourAng)*r*0.5); ctx.stroke();
  ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(minAng)*r*0.75, cy+Math.sin(minAng)*r*0.75); ctx.stroke();
  // second hand
  const sec = (t/1000)%60;
  const secAng = (sec/60)*Math.PI*2 - Math.PI/2;
  ctx.strokeStyle='#c03030'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(secAng)*r*0.85, cy+Math.sin(secAng)*r*0.85); ctx.stroke();
  ctx.fillStyle='#2a1e14';
  ctx.beginPath(); ctx.arc(cx,cy,6,0,Math.PI*2); ctx.fill();
}

function drawDust(ctx,s,t){
  if (!s.dust) {
    s.dust = [];
    for(let i=0;i<60;i++){
      s.dust.push({x:Math.random()*1280, y:Math.random()*720, r:Math.random()*1.6+0.4, ph:Math.random()*Math.PI*2});
    }
  }
  for(const d of s.dust){
    const a = 0.15 + Math.sin(t*0.001+d.ph)*0.1;
    ctx.fillStyle = `rgba(255,230,180,${a})`;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r,0,Math.PI*2); ctx.fill();
    d.y -= 0.15; d.x += Math.sin(t*0.0005+d.ph)*0.2;
    if (d.y < 0) { d.y = 720; d.x = Math.random()*1280; }
  }
}