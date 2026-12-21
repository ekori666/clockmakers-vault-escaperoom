import { HOTSPOTS } from './hotspots.js';

export function drawRoom(ctx, s, t) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  // wall gradient (teal-brown, brighter)
  const wall = ctx.createLinearGradient(0,0,0,H*0.72);
  wall.addColorStop(0,'#2a3a46');
  wall.addColorStop(0.5,'#3a3238');
  wall.addColorStop(1,'#4a3628');
  ctx.fillStyle = wall;
  ctx.fillRect(0,0,W,H*0.72);

  // wallpaper pattern
  ctx.strokeStyle = 'rgba(255,220,180,0.05)';
  ctx.lineWidth = 1;
  for (let y=0;y<H*0.72;y+=18){
    ctx.beginPath();
    ctx.moveTo(0,y);
    ctx.lineTo(W,y+Math.sin(y*0.02)*6);
    ctx.stroke();
  }
  for (let x=0;x<W;x+=40){
    ctx.beginPath();
    ctx.moveTo(x,0);
    ctx.lineTo(x+Math.sin(x*0.03)*8,H*0.72);
    ctx.stroke();
  }

  // wainscot
  const wainY = H*0.58;
  const wain = ctx.createLinearGradient(0,wainY,0,H*0.72);
  wain.addColorStop(0,'#5a3a24');
  wain.addColorStop(1,'#3a2416');
  ctx.fillStyle = wain;
  ctx.fillRect(0,wainY,W,H*0.72-wainY);
  ctx.fillStyle='rgba(0,0,0,0.25)';
  for(let x=0;x<W;x+=60){ ctx.fillRect(x,wainY,2,H*0.72-wainY); }

  // floor perspective
  const floorY = H*0.72;
  const floor = ctx.createLinearGradient(0,floorY,0,H);
  floor.addColorStop(0,'#6a4a30');
  floor.addColorStop(1,'#2a1e16');
  ctx.fillStyle = floor;
  ctx.fillRect(0,floorY,W,H-floorY);
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  for (let i=0;i<14;i++){
    const x = (i/14)*W;
    ctx.beginPath(); ctx.moveTo(x,floorY); ctx.lineTo(x-100,H); ctx.stroke();
  }
  ctx.strokeStyle='rgba(255,200,140,0.06)';
  for (let y=floorY;y<H;y+=16){
    ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke();
  }

  // window (upper left, fully visible)
  drawWindow(ctx, t);

  // hanging bulbs
  drawBulbs(ctx, t);

  // wall decor (framed gears/clocks, shelves)
  drawWallDecor(ctx);

  // poster (blueprint)
  drawPoster(ctx, s);

  // bookshelf (top right, above door)
  drawBooks(ctx, s);

  // vault door (right of centre)
  drawDoor(ctx, s, t);

  // workbench
  drawWorkbench(ctx, s, t);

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
      ctx.strokeStyle = 'rgba(255,220,120,0.95)';
      ctx.lineWidth = 2.5;
      ctx.shadowColor = 'rgba(255,200,100,0.9)';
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

function drawWindow(ctx,t){
  const x=70,y=120,w=250,h=175;
  // frame
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(x-10,y-10,w+20,h+20);
  ctx.fillStyle='#5a4030';
  ctx.fillRect(x-6,y-6,w+12,h+12);
  // glass
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#0b1a3a');
  g.addColorStop(1,'#1a2a4a');
  ctx.fillStyle=g;
  ctx.fillRect(x,y,w,h);
  // moon
  const mx=x+w*0.72, my=y+h*0.3;
  ctx.fillStyle='#f2e9c9';
  ctx.beginPath(); ctx.arc(mx,my,24,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='rgba(242,233,201,0.25)';
  ctx.beginPath(); ctx.arc(mx,my,34,0,Math.PI*2); ctx.fill();
  // clouds
  for(let i=0;i<3;i++){
    const cx = x + ((i*110 + t*6)% (w+50)) - 25;
    const cy = y + 35 + i*28;
    ctx.fillStyle='rgba(200,210,230,0.32)';
    ctx.beginPath();
    ctx.ellipse(cx,cy,36,11,0,0,Math.PI*2); ctx.fill();
  }
  // rooftops
  ctx.fillStyle='#0e1424';
  ctx.beginPath();
  ctx.moveTo(x,y+h);
  ctx.lineTo(x,y+h-36);
  ctx.lineTo(x+36,y+h-56);
  ctx.lineTo(x+84,y+h-28);
  ctx.lineTo(x+132,y+h-64);
  ctx.lineTo(x+188,y+h-40);
  ctx.lineTo(x+236,y+h-72);
  ctx.lineTo(x+w,y+h-32);
  ctx.lineTo(x+w,y+h);
  ctx.closePath(); ctx.fill();
  // frame cross
  ctx.strokeStyle='#3a2a1e'; ctx.lineWidth=6;
  ctx.beginPath(); ctx.moveTo(x+w/2,y); ctx.lineTo(x+w/2,y+h); ctx.moveTo(x,y+h/2); ctx.lineTo(x+w,y+h/2); ctx.stroke();
  // sill
  ctx.fillStyle='#5a4030';
  ctx.fillRect(x-8,y+h,w+16,8);
}

function drawBulbs(ctx,t){
  const positions=[[260,30],[620,24],[980,34]];
  for(const [bx,by] of positions){
    ctx.strokeStyle='#2a2a2a'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(bx,0); ctx.lineTo(bx,by); ctx.stroke();
    const flick = 0.88 + Math.sin(t*0.003+bx)*0.1 + (Math.random()<0.015? -0.25:0);
    ctx.fillStyle='#4a4a4a';
    ctx.fillRect(bx-6,by,12,10);
    const g=ctx.createRadialGradient(bx,by+16,2,bx,by+16,90);
    g.addColorStop(0,`rgba(255,210,130,${0.55*flick})`);
    g.addColorStop(1,'rgba(255,180,90,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(bx,by+16,90,0,Math.PI*2); ctx.fill();
    ctx.fillStyle=`rgba(255,235,190,${flick})`;
    ctx.beginPath(); ctx.arc(bx,by+16,9,0,Math.PI*2); ctx.fill();
  }
}

function drawWallDecor(ctx){
  // framed gear panels
  const panels=[[40,300,90,70],[320,300,80,60],[500,280,70,55]];
  for(const [px,py,pw,ph] of panels){
    ctx.fillStyle='rgba(40,30,20,0.5)';
    ctx.fillRect(px,py,pw,ph);
    ctx.strokeStyle='rgba(180,140,80,0.35)'; ctx.lineWidth=2;
    ctx.strokeRect(px,py,pw,ph);
    ctx.save();
    ctx.translate(px+pw/2,py+ph/2);
    ctx.strokeStyle='rgba(180,140,80,0.3)';
    ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(0,0,Math.min(pw,ph)*0.35,0,Math.PI*2); ctx.stroke();
    ctx.restore();
  }
  // gears
  const gears=[[470,110,24],[500,150,18],[900,110,22],[960,140,16]];
  for(const [gx,gy,gr] of gears){
    ctx.save();
    ctx.translate(gx,gy);
    ctx.fillStyle='rgba(120,90,50,0.2)';
    ctx.strokeStyle='rgba(180,140,80,0.3)';
    ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(0,0,gr,0,Math.PI*2); ctx.fill(); ctx.stroke();
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a)*(gr-2),Math.sin(a)*(gr-2));
      ctx.lineTo(Math.cos(a)*(gr+5),Math.sin(a)*(gr+5));
      ctx.stroke();
    }
    ctx.restore();
  }
  // shelf with jars (left of door, above workbench)
  ctx.fillStyle='#3a2416';
  ctx.fillRect(520,420,200,12);
  ctx.fillStyle='rgba(200,180,140,0.15)';
  for(let i=0;i<4;i++){
    ctx.beginPath(); ctx.arc(540+i*45,412,10,0,Math.PI*2); ctx.fill();
  }
}

function drawPoster(ctx,s){
  const x=480,y=60,w=260,h=200;
  const g=ctx.createLinearGradient(x,y,x+w,y+h);
  g.addColorStop(0,'#e8d9a8');
  g.addColorStop(1,'#c9b882');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,w,h,8);
  ctx.fill();
  ctx.strokeStyle='#8a7a5a'; ctx.lineWidth=2;
  roundRect(ctx,x,y,w,h,8); ctx.stroke();
  ctx.fillStyle='#3a2a1e';
  ctx.font='bold 15px serif';
  ctx.textAlign='center';
  ctx.fillText('GEAR BLUEPRINT', x+w/2, y+24);
  // gear diagram
  ctx.strokeStyle='#3a5a8a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(x+w*0.7,y+h*0.45,28,0,Math.PI*2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x+w*0.7,y+h*0.45,14,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    ctx.beginPath();
    ctx.moveTo(x+w*0.7+Math.cos(a)*14, y+h*0.45+Math.sin(a)*14);
    ctx.lineTo(x+w*0.7+Math.cos(a)*28, y+h*0.45+Math.sin(a)*28);
    ctx.stroke();
  }
  // circled digits
  ctx.strokeStyle='#c03030'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+58, y+88, 18,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#c03030'; ctx.font='bold 20px serif'; ctx.textAlign='center';
  ctx.fillText('0', x+58, y+95);
  ctx.beginPath(); ctx.arc(x+148, y+150, 18,0,Math.PI*2); ctx.stroke();
  ctx.fillText('7', x+148, y+157);
  // other numbers
  ctx.fillStyle='#3a2a1e'; ctx.font='13px serif';
  const nums=['3','9','4','2','8','5','1','6'];
  nums.forEach((n,i)=>{
    ctx.fillText(n, x+38+(i*26), y+128+(i%2)*18);
  });
  // arrows
  ctx.strokeStyle='#3a5a8a'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(x+200,y+58); ctx.lineTo(x+232,y+58); ctx.lineTo(x+226,y+52); ctx.moveTo(x+232,y+58); ctx.lineTo(x+226,y+64); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x+200,y+178); ctx.lineTo(x+168,y+178); ctx.lineTo(x+174,y+172); ctx.moveTo(x+168,y+178); ctx.lineTo(x+174,y+184); ctx.stroke();
}

function drawBooks(ctx,s){
  const x=830,y=60,w=220,h=120;
  // shelf back
  ctx.fillStyle='#3a2416';
  ctx.fillRect(x-6,y-6,w+12,h+12);
  ctx.fillStyle='#4a3020';
  ctx.fillRect(x,y,w,h);
  // shelf plank
  ctx.fillStyle='#5a3a24';
  ctx.fillRect(x-8,y+h,w+16,10);
  // books
  const colors=['#c03030','#3a5a8a','#3a8a5a','#d4a017','#8a4a95','#c97a2b'];
  const labels=['I','II','III','IV','V','VI'];
  const nums=['12','34','56','78','90','11'];
  let bx=x+8;
  for(let i=0;i<6;i++){
    const bw=26;
    const bh=90+(i%3)*12;
    ctx.fillStyle=colors[i];
    ctx.fillRect(bx,y+h-bh-10,bw,bh);
    ctx.strokeStyle='rgba(0,0,0,0.4)'; ctx.lineWidth=1;
    ctx.strokeRect(bx,y+h-bh-10,bw,bh);
    // band
    ctx.fillStyle='rgba(255,255,255,0.25)';
    ctx.fillRect(bx,y+h-bh+10,bw,6);
    // number
    ctx.save();
    ctx.translate(bx+bw/2, y+h-18);
    ctx.rotate(-Math.PI/2);
    ctx.fillStyle='#f2e6c9';
    ctx.font='bold 13px serif';
    ctx.textAlign='center';
    ctx.fillText(nums[i],0,0);
    ctx.restore();
    bx+=bw+4;
  }
}

function drawDoor(ctx,s,t){
  const x=740,y=140,w=360,h=500;
  // arched top
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x-18,y-10,w+36,h+18);
  // door
  const g=ctx.createLinearGradient(x,y,x+w,y);
  g.addColorStop(0,'#4a3a2a');
  g.addColorStop(0.5,'#6a5238');
  g.addColorStop(1,'#3a2a1e');
  ctx.fillStyle=g;
  // arch
  ctx.beginPath();
  ctx.moveTo(x,y+20);
  ctx.quadraticCurveTo(x+w/2,y-30,x+w,y+20);
  ctx.lineTo(x+w,y+h);
  ctx.lineTo(x,y+h);
  ctx.closePath();
  ctx.fill();
  // panels
  ctx.strokeStyle='rgba(0,0,0,0.35)'; ctx.lineWidth=2;
  roundRect(ctx,x+28,y+40,w-56,h*0.4,8); ctx.stroke();
  roundRect(ctx,x+28,y+h*0.48,w-56,h*0.38,8); ctx.stroke();
  // rivets
  ctx.fillStyle='#9a8a6a';
  for(let i=0;i<8;i++){
    ctx.beginPath(); ctx.arc(x+18, y+50+i*60, 4,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(x+w-18, y+50+i*60, 4,0,Math.PI*2); ctx.fill();
  }
  // hinges
  ctx.fillStyle='#5a4a30';
  ctx.fillRect(x-12,y+80,12,40);
  ctx.fillRect(x-12,y+260,12,40);
  ctx.fillRect(x-12,y+420,12,40);
  // brass trim
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=3;
  ctx.strokeRect(x+8,y+8,w-16,h-16);
  // wheel handle
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,26,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,26,0,Math.PI*2); ctx.stroke();
  ctx.fillStyle='#3a2a1e';
  ctx.beginPath(); ctx.arc(x+w/2,y+h/2,8,0,Math.PI*2); ctx.fill();

  // brass key lock (left)
  const lx=x+70, ly=y+130;
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(lx,ly,20,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#8a6a10';
  ctx.fillRect(lx-7,ly+14,14,30);
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(lx-4,ly+22,8,14);
  if (s.lockCount>=1) {
    ctx.fillStyle='rgba(120,255,120,0.85)';
    ctx.beginPath(); ctx.arc(lx,ly,12,0,Math.PI*2); ctx.fill();
  }
  // keypad panel
  const kx=x+130, ky=y+100;
  ctx.fillStyle='#1a1a22';
  roundRect(ctx,kx,ky,120,165,10); ctx.fill();
  ctx.strokeStyle='#5a5a6a'; ctx.lineWidth=2; roundRect(ctx,kx,ky,120,165,10); ctx.stroke();
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#0a2a1a';
  ctx.fillRect(kx+12,ky+12,96,34);
  ctx.fillStyle = s.keypadPowered ? '#0a2a1a' : '#0a1a10';
  ctx.font='bold 18px monospace'; ctx.textAlign='center';
  ctx.fillText(s.keypadPowered ? (s.keypadDigits.join('')||'----') : 'OFF', kx+60, ky+36);
  for(let r=0;r<3;r++) for(let c=0;c<3;c++){
    const num=r*3+c+1;
    ctx.fillStyle='#2a2a33';
    ctx.fillRect(kx+14+c*32, ky+56+r*30, 26,24);
    ctx.fillStyle='#c9c9d4';
    ctx.font='12px monospace'; ctx.textAlign='center';
    ctx.fillText(num, kx+27+c*32, ky+73+r*30);
  }
  ctx.fillStyle='#2a2a33'; ctx.fillRect(kx+14+32, ky+56+3*30, 26,24);
  ctx.fillStyle='#c9c9d4'; ctx.fillText('0', kx+27+32, ky+73+3*30);
  // power light
  ctx.fillStyle = s.keypadPowered ? '#1aff6a' : '#333';
  ctx.beginPath(); ctx.arc(kx+108,ky+12,5,0,Math.PI*2); ctx.fill();
  // dial safe
  const dx=x+270, dy=y+320;
  ctx.fillStyle='#2a2a33';
  ctx.beginPath(); ctx.arc(dx,dy,64,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#d4a017'; ctx.lineWidth=5; ctx.beginPath(); ctx.arc(dx,dy,64,0,Math.PI*2); ctx.stroke();
  // ticks + numbers
  for(let i=0;i<12;i++){
    const a=(i/12)*Math.PI*2 - Math.PI/2;
    ctx.strokeStyle='rgba(212,160,23,0.7)'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(dx+Math.cos(a)*52, dy+Math.sin(a)*52);
    ctx.lineTo(dx+Math.cos(a)*64, dy+Math.sin(a)*64);
    ctx.stroke();
    ctx.fillStyle='#e8d9b8'; ctx.font='10px monospace'; ctx.textAlign='center';
    ctx.fillText((i*5)%60, dx+Math.cos(a)*44, dy+Math.sin(a)*44+3);
  }
  const ang = (s.dialValue||0)/40*Math.PI*2 - Math.PI/2;
  ctx.save();
  ctx.translate(dx,dy);
  ctx.rotate(ang);
  ctx.fillStyle='#d4a017';
  ctx.fillRect(-5,-58,10,22);
  ctx.restore();
  ctx.fillStyle='#1a1a22';
  ctx.beginPath(); ctx.arc(dx,dy,14,0,Math.PI*2); ctx.fill();
  if (s.dialSafeOpen) {
    ctx.fillStyle='rgba(120,255,120,0.6)';
    ctx.beginPath(); ctx.arc(dx,dy,20,0,Math.PI*2); ctx.fill();
  }
  // keyhole glow
  if (s.keyholeGlow) {
    const g=ctx.createRadialGradient(x+w/2, y+h-30, 4, x+w/2, y+h-30, 80);
    g.addColorStop(0,'rgba(255,220,120,0.95)');
    g.addColorStop(1,'rgba(255,180,80,0)');
    ctx.fillStyle=g;
    ctx.beginPath(); ctx.arc(x+w/2, y+h-30, 80,0,Math.PI*2); ctx.fill();
  }
  // door open spill
  if (s.doorOpen) {
    const g=ctx.createLinearGradient(x,y,x+w,y);
    g.addColorStop(0,'rgba(255,240,200,0.95)');
    g.addColorStop(0.5,'rgba(255,230,180,0.5)');
    g.addColorStop(1,'rgba(255,230,180,0)');
    ctx.fillStyle=g;
    ctx.fillRect(x,y,w,h);
    // ajar gap
    ctx.fillStyle='rgba(255,250,220,0.6)';
    ctx.fillRect(x+w-18,y,18,h);
  }
}

function drawWorkbench(ctx,s,t){
  const x=80,y=470,w=500,h=170;
  // top
  const g=ctx.createLinearGradient(x,y,x,y+h);
  g.addColorStop(0,'#7a5438');
  g.addColorStop(1,'#3a2416');
  ctx.fillStyle=g;
  ctx.fillRect(x,y,w,h);
  // wood grain
  ctx.strokeStyle='rgba(0,0,0,0.18)';
  ctx.lineWidth=1;
  for(let i=0;i<8;i++){
    ctx.beginPath();
    ctx.moveTo(x, y+20+i*18);
    ctx.bezierCurveTo(x+w*0.3,y+16+i*18,x+w*0.7,y+24+i*18,x+w,y+20+i*18);
    ctx.stroke();
  }
  // front
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x,y+h,w,26);
  // legs
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x+24,y+h,18,44);
  ctx.fillRect(x+w-42,y+h,18,44);
  // lamp
  ctx.fillStyle='#2a2a2a';
  ctx.fillRect(x+410,y-62,10,62);
  ctx.fillStyle='#d4a017';
  ctx.beginPath(); ctx.arc(x+415,y-68,16,0,Math.PI*2); ctx.fill();
  const gl=ctx.createRadialGradient(x+415,y-68,2,x+415,y-68,100);
  gl.addColorStop(0,'rgba(255,210,120,0.45)');
  gl.addColorStop(1,'rgba(255,210,120,0)');
  ctx.fillStyle=gl;
  ctx.beginPath(); ctx.arc(x+415,y-68,100,0,Math.PI*2); ctx.fill();
  // gears
  ctx.save();
  ctx.translate(x+260,y+42);
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(0,0,26,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.arc(0,0,26,0,Math.PI*2); ctx.stroke();
  for(let i=0;i<6;i++){const a=i*Math.PI/3; ctx.beginPath(); ctx.moveTo(Math.cos(a)*20,Math.sin(a)*20); ctx.lineTo(Math.cos(a)*32,Math.sin(a)*32); ctx.stroke();}
  ctx.restore();
  // papers
  ctx.fillStyle='rgba(242,230,201,0.7)';
  ctx.fillRect(x+320,y+20,60,40);
  ctx.strokeStyle='rgba(0,0,0,0.2)'; ctx.strokeRect(x+320,y+20,60,40);
  // jars
  ctx.fillStyle='rgba(200,220,230,0.5)';
  for(let i=0;i<3;i++){
    ctx.beginPath(); ctx.arc(x+120+i*34,y+34,12,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='rgba(0,0,0,0.2)'; ctx.stroke();
  }
  // tools
  ctx.fillStyle='#8a8a95';
  ctx.fillRect(x+30,y+26,40,8);
  ctx.fillStyle='#c97a2b';
  ctx.fillRect(x+40,y+34,12,24);
  // drawer
  ctx.fillStyle='#3a2a1e';
  ctx.fillRect(x+120,y+92,180,62);
  ctx.strokeStyle='#6a5238'; ctx.lineWidth=2;
  ctx.strokeRect(x+120,y+92,180,62);
  ctx.fillStyle='#d4a017';
  ctx.fillRect(x+200,y+116,24,10);
}

function drawRug(ctx,s,t){
  const x=470,y=540,w=340,h=150;
  const g=ctx.createRadialGradient(x+w/2,y+h/2,10,x+w/2,y+h/2,200);
  g.addColorStop(0,'#8a3030');
  g.addColorStop(1,'#4a1818');
  ctx.fillStyle=g;
  roundRect(ctx,x,y,w,h,14); ctx.fill();
  ctx.strokeStyle='rgba(200,160,100,0.45)'; ctx.lineWidth=3;
  roundRect(ctx,x+14,y+14,w-28,h-28,10); ctx.stroke();
  ctx.strokeStyle='rgba(200,160,100,0.25)'; ctx.lineWidth=2;
  for(let i=0;i<6;i++){
    ctx.beginPath(); ctx.ellipse(x+w/2,y+h/2, 30+i*18, 15+i*9, 0,0,Math.PI*2); ctx.stroke();
  }
  ctx.fillStyle='rgba(255,230,180,0.18)';
  ctx.beginPath(); ctx.moveTo(x,y); ctx.lineTo(x+46,y); ctx.lineTo(x,y+46); ctx.closePath(); ctx.fill();
}

function drawVent(ctx,s){
  const x=70,y=430,w=120,h=90;
  ctx.fillStyle='#2a2a2a';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#5a5a5a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  for(let i=0;i<6;i++){
    ctx.fillStyle='#1a1a1a';
    ctx.fillRect(x+8, y+8+i*12, w-16, 6);
  }
  ctx.fillStyle='#9a8a6a';
  for(const [sx,sy] of [[x+10,y+10],[x+w-10,y+10],[x+10,y+h-10],[x+w-10,y+h-10]]){
    ctx.beginPath(); ctx.arc(sx,sy,3,0,Math.PI*2); ctx.fill();
  }
  if (s.ventOpen) {
    ctx.fillStyle='rgba(0,0,0,0.65)';
    ctx.fillRect(x+4,y+4,w-8,h-8);
  }
}

function drawFuseBox(ctx,s){
  const x=210,y=400,w=100,h=130;
  ctx.fillStyle='#3a3a3a';
  ctx.fillRect(x,y,w,h);
  ctx.strokeStyle='#6a6a6a'; ctx.lineWidth=2; ctx.strokeRect(x,y,w,h);
  ctx.fillStyle='#1a1a1a';
  ctx.fillRect(x+10,y+10,w-20,26);
  ctx.fillStyle = s.fuseInserted ? '#1aff6a' : '#333';
  ctx.font='10px monospace'; ctx.textAlign='center';
  ctx.fillText(s.fuseInserted?'POWERED':'EMPTY', x+w/2, y+28);
  ctx.fillStyle='#222';
  ctx.fillRect(x+35,y+52,30,60);
  if (!s.fuseInserted) {
    ctx.strokeStyle='rgba(200,200,200,0.3)'; ctx.setLineDash([4,4]);
    ctx.strokeRect(x+35,y+52,30,60); ctx.setLineDash([]);
  }
  // fuse inserted indicator
  if (s.fuseInserted) {
    ctx.fillStyle='#c97a2b';
    ctx.fillRect(x+42,y+58,16,48);
  }
}

function drawPlant(ctx,s,t){
  const x=1120,y=560,w=110,h=130;
  // pot
  ctx.fillStyle='#7a4a2a';
  ctx.beginPath();
  ctx.moveTo(x+10,y+h-20); ctx.lineTo(x+w-10,y+h-20); ctx.lineTo(x+w-20,y+h); ctx.lineTo(x+20,y+h); ctx.closePath(); ctx.fill();
  ctx.fillStyle='#5a3418';
  ctx.fillRect(x+14,y+h-24,w-28,8);
  // pot rim
  ctx.fillStyle='#8a5a34';
  ctx.fillRect(x+8,y+h-28,w-16,6);
  // soil
  ctx.fillStyle='#2a1e14';
  ctx.fillRect(x+16,y+h-26,w-32,6);
  // leaves
  const sway=Math.sin(t*0.002)*4;
  ctx.fillStyle='#2f7a4a';
  ctx.beginPath(); ctx.ellipse(x+w/2+sway, y+38, 38, 64, 0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#4aa06a';
  ctx.beginPath(); ctx.ellipse(x+w/2-16+sway, y+60, 26, 44, -0.45,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x+w/2+20+sway, y+58, 24, 40, 0.45,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#2a6a4a';
  ctx.beginPath(); ctx.ellipse(x+w/2+sway, y+24, 18, 22, 0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#6ab080';
  ctx.beginPath(); ctx.ellipse(x+w/2-8+sway, y+46, 12, 18, -0.3,0,Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x+w/2+12+sway, y+50, 12, 18, 0.3,0,Math.PI*2); ctx.fill();
}

function drawClock(ctx,s,t){
  const cx=280, cy=240, r=105;
  // ornate frame
  ctx.fillStyle='#2a1e14';
  ctx.beginPath(); ctx.arc(cx,cy,r+18,0,Math.PI*2); ctx.fill();
  const g=ctx.createRadialGradient(cx,cy,r*0.2,cx,cy,r);
  g.addColorStop(0,'#d4a017');
  g.addColorStop(1,'#6a4a10');
  ctx.fillStyle=g;
  ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#f2e6c9';
  ctx.beginPath(); ctx.arc(cx,cy,r-14,0,Math.PI*2); ctx.fill();
  // numbers
  ctx.fillStyle='#2a1e14'; ctx.font='bold 17px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
  for(let i=1;i<=12;i++){
    const a=(i/12)*Math.PI*2 - Math.PI/2;
    ctx.fillText(i, cx+Math.cos(a)*(r-30), cy+Math.sin(a)*(r-30));
  }
  // pendulum
  const pend = Math.sin(t*0.003)*14;
  ctx.strokeStyle='#5a4a30'; ctx.lineWidth=3;
  ctx.beginPath(); ctx.moveTo(cx,cy+r-12); ctx.lineTo(cx+pend, cy+r+46); ctx.stroke();
  ctx.fillStyle='#9a8a6a';
  ctx.beginPath(); ctx.arc(cx+pend, cy+r+50, 9,0,Math.PI*2); ctx.fill();
  // hands: 07:15
  const hourAng = (7/12)*Math.PI*2 - Math.PI/2 + (15/60)*(Math.PI/6);
  const minAng = (15/60)*Math.PI*2 - Math.PI/2;
  ctx.strokeStyle='#2a1e14'; ctx.lineWidth=6; ctx.lineCap='round';
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(hourAng)*r*0.5, cy+Math.sin(hourAng)*r*0.5); ctx.stroke();
  ctx.lineWidth=4;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(minAng)*r*0.75, cy+Math.sin(minAng)*r*0.75); ctx.stroke();
  const sec = (t/1000)%60;
  const secAng = (sec/60)*Math.PI*2 - Math.PI/2;
  ctx.strokeStyle='#c03030'; ctx.lineWidth=2;
  ctx.beginPath(); ctx.moveTo(cx,cy); ctx.lineTo(cx+Math.cos(secAng)*r*0.85, cy+Math.sin(secAng)*r*0.85); ctx.stroke();
  ctx.fillStyle='#2a1e14';
  ctx.beginPath(); ctx.arc(cx,cy,7,0,Math.PI*2); ctx.fill();
}

function drawDust(ctx,s,t){
  if (!s.dust) {
    s.dust = [];
    for(let i=0;i<70;i++){
      s.dust.push({x:Math.random()*1280, y:Math.random()*720, r:Math.random()*1.8+0.4, ph:Math.random()*Math.PI*2});
    }
  }
  for(const d of s.dust){
    const a = 0.18 + Math.sin(t*0.001+d.ph)*0.12;
    ctx.fillStyle = `rgba(255,230,180,${a})`;
    ctx.beginPath(); ctx.arc(d.x, d.y, d.r,0,Math.PI*2); ctx.fill();
    d.y -= 0.18; d.x += Math.sin(t*0.0005+d.ph)*0.25;
    if (d.y < 0) { d.y = 720; d.x = Math.random()*1280; }
  }
}