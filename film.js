/* ============ THE FILM — من أمريكا إلى السعودية ============ */
(()=>{
const film=document.getElementById('film');if(!film)return;
const cv=document.getElementById('filmCv'),ctx=cv.getContext('2d');
const capEl=document.getElementById('filmCap'),chT=document.getElementById('filmChT'),
      bar=document.getElementById('filmBar'),hint=document.getElementById('filmHint');
let W=0,H=0,p=0,vis=false,raf=null,last=0,curCh=-1;
const car=new Image();car.src='jb-gt.webp';
const R=Math.min(devicePixelRatio||1,1.75);
function size(){W=cv.width=Math.round(film.clientWidth*R);H=cv.height=Math.round(document.querySelector('.film-stage').clientHeight*R);}
size();addEventListener('resize',()=>{size();draw(performance.now()/1000);});

const TAU=Math.PI*2;
const lerp=(a,b,t)=>a+(b-a)*t;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const seg=(q,a,b)=>cl((q-a)/(b-a));
const eo=t=>1-Math.pow(1-t,3);
const eio=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
const eob=t=>{const c=1.9;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)};
const GOLD='#d4af6e',GOLD2='#e9cf9a';

/* stars */
const STARS=[];for(let i=0;i<110;i++)STARS.push({x:Math.random(),y:Math.random()*0.6,r:Math.random()*1.4+0.4,tw:Math.random()*6});
function stars(a,t){ctx.fillStyle='#fff';STARS.forEach(s=>{ctx.globalAlpha=a*(0.35+0.65*Math.abs(Math.sin(t*0.9+s.tw)));ctx.fillRect(s.x*W,s.y*H,s.r*R,s.r*R);});ctx.globalAlpha=1;}
function sky(c1,c2,c3){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,c1);g.addColorStop(0.62,c2);g.addColorStop(1,c3);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function sun(x,y,r,c,glow){const g=ctx.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,glow);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(x-r*4,y-r*4,r*8,r*8);ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill();}
function ridge(baseY,amp,f1,f2,ph,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-4,H+4);for(let x=-4;x<=W+4;x+=7*R){const y=baseY+Math.sin(x/(f1*R)+ph)*amp+Math.sin(x/(f2*R)+ph*1.7)*amp*0.45;ctx.lineTo(x,y);}ctx.lineTo(W+4,H+4);ctx.closePath();ctx.fill();}
function waves(baseY,amp,f,sp,color){ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-4,H+4);for(let x=-4;x<=W+4;x+=8*R){const y=baseY+Math.sin(x/(f*R)+sp)*amp+Math.sin(x/(f*0.31*R)+sp*1.6)*amp*0.55;ctx.lineTo(x,y);}ctx.lineTo(W+4,H+4);ctx.closePath();ctx.fill();}
function saguaro(x,y,s,c){ctx.strokeStyle=c;ctx.lineWidth=3.2*R;ctx.lineCap='round';
 ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x,y-s);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x,y-s*0.55);ctx.lineTo(x-s*0.16,y-s*0.55);ctx.lineTo(x-s*0.16,y-s*0.78);ctx.stroke();
 ctx.beginPath();ctx.moveTo(x,y-s*0.4);ctx.lineTo(x+s*0.16,y-s*0.4);ctx.lineTo(x+s*0.16,y-s*0.62);ctx.stroke();}
function tower(x,base,s,c){ctx.fillStyle=c;ctx.beginPath();
 ctx.moveTo(x-.10*s,base);ctx.lineTo(x-.055*s,base-.72*s);ctx.quadraticCurveTo(x-.045*s,base-s,x,base-s);ctx.quadraticCurveTo(x+.045*s,base-s,x+.055*s,base-.72*s);ctx.lineTo(x+.10*s,base);ctx.closePath();
 ctx.moveTo(x-.034*s,base-.58*s);ctx.quadraticCurveTo(x-.028*s,base-.87*s,x,base-.87*s);ctx.quadraticCurveTo(x+.028*s,base-.87*s,x+.034*s,base-.58*s);ctx.closePath();
 ctx.fill('evenodd');}
function mesa(x,y,s,c){ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(x-s,y);ctx.lineTo(x-s*0.72,y-s*0.42);ctx.lineTo(x-s*0.3,y-s*0.42);ctx.lineTo(x-s*0.2,y-s*0.6);ctx.lineTo(x+s*0.35,y-s*0.6);ctx.lineTo(x+s*0.45,y-s*0.4);ctx.lineTo(x+s*0.8,y-s*0.4);ctx.lineTo(x+s,y);ctx.closePath();ctx.fill();}
function palm(x,y,s,c){ctx.strokeStyle=c;ctx.lineCap='round';ctx.lineWidth=2.6*R;
 ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+.02*s,y-.5*s,x+.05*s,y-.85*s);ctx.stroke();
 const tx=x+.05*s,ty=y-.85*s;ctx.lineWidth=1.5*R;
 for(let i=0;i<6;i++){const a=Math.PI*(0.92-i*0.23);ctx.beginPath();ctx.moveTo(tx,ty);ctx.quadraticCurveTo(tx+Math.cos(a)*.2*s,ty+Math.sin(a)*.2*s-.05*s,tx+Math.cos(a)*.3*s,ty+Math.sin(a)*.3*s+.06*s);ctx.stroke();}}
function ship(cx,cy,s,night,t){
 ctx.save();ctx.translate(cx,cy+Math.sin(t*1.1)*3.5*R);
 ctx.fillStyle=night?'#0b0b13':'#171722';
 ctx.beginPath();ctx.moveTo(-.52*s,-.05*s);ctx.lineTo(-.44*s,.13*s);ctx.lineTo(.44*s,.13*s);ctx.lineTo(.5*s,-.05*s);ctx.closePath();ctx.fill();
 ctx.fillRect(-.5*s,-.09*s,s,.05*s);
 const cols=['#7d2433','#21545e','#8a6a3a','#3e4a68'];
 for(let i=0;i<4;i++){const bx=-.34*s+i*.17*s;for(let j=0;j<2+(i%2);j++){ctx.fillStyle=cols[(i+j)%4];ctx.globalAlpha=night?0.5:0.85;ctx.fillRect(bx,-.09*s-(j+1)*.062*s,.15*s,.055*s);}}
 ctx.globalAlpha=1;ctx.fillStyle=night?'#101018':'#1e1e2a';ctx.fillRect(.28*s,-.3*s,.14*s,.21*s);
 ctx.fillRect(.30*s,-.36*s,.05*s,.07*s);
 if(night){ctx.fillStyle='#ffd98a';for(let i=0;i<3;i++)ctx.fillRect(.295*s+i*.035*s,-.26*s,.02*s,.02*s);}
 ctx.restore();}
function crane(x,y,s,c,trol){ctx.strokeStyle=c;ctx.lineWidth=3*R;
 ctx.beginPath();ctx.moveTo(x-s*.3,y);ctx.lineTo(x-s*.3,y-s);ctx.moveTo(x+s*.3,y);ctx.lineTo(x+s*.3,y-s);ctx.moveTo(x-s*.3,y-s);ctx.lineTo(x+s*1.1,y-s);ctx.stroke();
 ctx.lineWidth=1.5*R;ctx.beginPath();ctx.moveTo(x-s*.3,y-s*0.55);ctx.lineTo(x+s*.3,y-s);ctx.moveTo(x+s*.3,y-s*0.55);ctx.lineTo(x-s*.3,y-s);ctx.stroke();
 const tx=x-s*.3+trol*s*1.4;
 ctx.beginPath();ctx.moveTo(tx,y-s);ctx.lineTo(tx,y-s*.55);ctx.stroke();
 ctx.fillStyle=c;ctx.fillRect(tx-.06*s,y-s*.62,.12*s,.07*s);}
function arm(bx,by,a1,a2,l1,l2,c){const x1=bx+Math.cos(a1)*l1,y1=by+Math.sin(a1)*l1,x2=x1+Math.cos(a1+a2)*l2,y2=y1+Math.sin(a1+a2)*l2;
 ctx.strokeStyle=c;ctx.lineCap='round';ctx.lineWidth=4.5*R;
 ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(x1,y1);ctx.stroke();
 ctx.lineWidth=3.5*R;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
 ctx.fillStyle=c;ctx.beginPath();ctx.arc(bx,by,4*R,0,TAU);ctx.arc(x1,y1,3.4*R,0,TAU);ctx.fill();
 return[x2,y2];}

/* sparks */
let sparks=[];
function burst(x,y,n,pw){for(let i=0;i<n;i++)sparks.push({x,y,vx:(Math.random()-.5)*240*R*(pw||1),vy:-Math.random()*220*R*(pw||1),life:1});}
function tickSparks(dt){sparks=sparks.filter(s=>s.life>0);sparks.forEach(s=>{s.vy+=560*R*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.life-=dt*1.5;ctx.globalAlpha=Math.max(0,s.life);ctx.fillStyle='#ffd98a';ctx.fillRect(s.x,s.y,2.2*R,2.2*R);});ctx.globalAlpha=1;}

/* ===== scene 1: Casa Grande desert dawn ===== */
function sDesert(q,t){
 sky('#0b1026','#3a2b4d','#c96f3a');
 stars(cl(1-q*2.5),t);
 sun(W*0.5,lerp(H*0.86,H*0.5,eio(q)),H*0.055,'#ffd9a0','rgba(255,160,80,.35)');
 ridge(H*0.62,H*0.05,190,63,0,'#241a33');
 ridge(H*0.72,H*0.06,150,47,2.2,'#191224');
 /* distant Lucid AMP-1 grows */
 const fs=lerp(0.35,1,eo(q))*W*0.16,fx=W*0.5,fy=H*0.78;
 ctx.fillStyle='#0d0a16';
 ctx.fillRect(fx-fs,fy-fs*0.34,fs*2,fs*0.34);
 for(let i=0;i<5;i++)ctx.fillRect(fx-fs+i*fs*0.4,fy-fs*0.44,fs*0.2,fs*0.1);
 ctx.fillRect(fx+fs*0.6,fy-fs*0.62,fs*0.09,fs*0.3);
 if(q>0.5){ctx.fillStyle='rgba(255,217,138,'+((q-0.5)*1.4)+')';for(let i=0;i<6;i++)ctx.fillRect(fx-fs*0.85+i*fs*0.3,fy-fs*0.24,fs*0.09,fs*0.07);}
 ridge(H*0.86,H*0.05,120,41,4.1,'#100b1a');
 const off=(1-q)*W*0.15;
 saguaro(W*0.12+off,H*0.88,H*0.14,'#0a0712');
 saguaro(W*0.82+off*0.6,H*0.9,H*0.18,'#0a0712');
 saguaro(W*0.62+off*0.8,H*0.86,H*0.1,'#0a0712');
}

/* ===== scene 2: press hall ===== */
let lastSlam=-1,shake=0;
function sPress(q,t){
 sky('#0c0c16','#161624','#0a0a10');
 const cx=W/2;
 /* back wall windows */
 ctx.fillStyle='rgba(90,80,110,.12)';
 for(let i=0;i<5;i++)ctx.fillRect(W*(0.08+i*0.18),H*0.12,W*0.1,H*0.16);
 /* light cones */
 for(let i=0;i<3;i++){const lx=W*(0.25+i*0.25);const g=ctx.createLinearGradient(0,0,0,H*0.8);g.addColorStop(0,'rgba(255,230,170,.16)');g.addColorStop(1,'rgba(255,230,170,0)');ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(lx-8*R,0);ctx.lineTo(lx+8*R,0);ctx.lineTo(lx+W*0.14,H*0.8);ctx.lineTo(lx-W*0.14,H*0.8);ctx.closePath();ctx.fill();
  ctx.fillStyle='#ffe6aa';ctx.fillRect(lx-12*R,0,24*R,5*R);}
 /* conveyor */
 const beltY=H*0.8;
 ctx.strokeStyle='rgba(170,158,132,.55)';ctx.lineWidth=2.4*R;
 ctx.beginPath();ctx.moveTo(0,beltY);ctx.lineTo(W,beltY);ctx.stroke();
 ctx.strokeStyle='rgba(170,158,132,.3)';
 for(let i=0;i<14;i++){const rx=((t*0.06+i/14)%1)*W;ctx.beginPath();ctx.arc(rx,beltY+7*R,3.4*R,0,TAU);ctx.stroke();}
 /* panels gliding right-to-left */
 for(let i=0;i<3;i++){const px=W*1.15-((t*0.055+i*0.38)%1.7)*W*1.5;const pw=W*0.13,ph=H*0.1;
  ctx.strokeStyle='rgba(233,207,154,.85)';ctx.lineWidth=2*R;
  ctx.beginPath();ctx.moveTo(px,beltY);ctx.lineTo(px,beltY-ph);ctx.quadraticCurveTo(px+pw*0.5,beltY-ph*1.35,px+pw,beltY-ph*0.9);ctx.lineTo(px+pw,beltY);ctx.stroke();
  ctx.fillStyle='rgba(212,175,110,.08)';ctx.fill();}
 /* press machine */
 const prX=W*0.3,prW=W*0.24,prTop=H*0.16;
 const cyc=(t*0.55)%1;let ram;
 if(cyc<0.12){ram=eo(cyc/0.12);if(lastSlam!==Math.floor(t*0.55)){lastSlam=Math.floor(t*0.55);burst(prX,beltY-H*0.02,34,1.4);shake=8*R;}}
 else if(cyc<0.4)ram=1;else ram=1-eio((cyc-0.4)/0.6);
 /* columns with gold edges */
 ctx.fillStyle='#1c1c2a';ctx.fillRect(prX-prW/2,prTop,prW,H*0.06);
 ctx.fillRect(prX-prW/2,prTop,prW*0.13,beltY-prTop);ctx.fillRect(prX+prW*0.37,prTop,prW*0.13,beltY-prTop);
 ctx.fillStyle='rgba(212,175,110,.5)';
 ctx.fillRect(prX-prW/2,prTop,2.5*R,beltY-prTop);ctx.fillRect(prX+prW*0.5-2.5*R,prTop,2.5*R,beltY-prTop);
 ctx.fillRect(prX-prW/2,prTop,prW,2.5*R);
 /* ram */
 const ramY=prTop+H*0.06+(beltY-H*0.2-prTop)*ram;
 ctx.fillStyle='#2e2e3e';ctx.fillRect(prX-prW*0.4,prTop+H*0.06,prW*0.8,(beltY-H*0.2-prTop)*ram+H*0.03);
 ctx.fillStyle='rgba(212,175,110,.95)';ctx.fillRect(prX-prW*0.4,ramY+H*0.03,prW*0.8,3.5*R);
 /* stamped panel under ram flashes on slam */
 if(ram>0.96){ctx.fillStyle=`rgba(255,220,150,${(ram-0.96)*6})`;ctx.fillRect(prX-prW*0.34,beltY-H*0.045,prW*0.68,H*0.02);}
 ctx.strokeStyle='rgba(233,207,154,.7)';ctx.lineWidth=1.8*R;
 ctx.beginPath();ctx.moveTo(prX-prW*0.34,beltY);ctx.lineTo(prX-prW*0.34,beltY-H*0.04);ctx.quadraticCurveTo(prX,beltY-H*0.075,prX+prW*0.34,beltY-H*0.035);ctx.lineTo(prX+prW*0.34,beltY);ctx.stroke();
 /* robot arms */
 const[tx1,ty1]=arm(W*0.68,H*0.72,-2.2+Math.sin(t*0.8)*0.35,0.9+Math.sin(t*1.1)*0.3,W*0.09,W*0.07,'#46465c');
 arm(W*0.85,H*0.74,-1.9+Math.cos(t*0.7)*0.4,1.1+Math.sin(t*0.9+2)*0.3,W*0.08,W*0.06,'#3c3c4e');
 if(Math.random()<0.08)burst(tx1,ty1,3,0.5);
 /* floor reflection */
 const g=ctx.createLinearGradient(0,beltY,0,H);g.addColorStop(0,'rgba(212,175,110,.09)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,beltY,W,H-beltY);
}

/* ===== scene 3: the port ===== */
function sPort(q,t){
 sky('#1a1430','#5a3350','#d98a4a');
 sun(W*0.72,H*0.6,H*0.045,'#ffb37a','rgba(255,140,70,.3)');
 const seaY=H*0.66;
 ctx.fillStyle='#241c38';ctx.fillRect(0,seaY,W,H-seaY);
 for(let i=0;i<24;i++){const wy=seaY+((i*37+t*30)%(H-seaY));ctx.strokeStyle='rgba(255,180,120,'+(0.05+0.06*Math.sin(t*2+i))+')';ctx.lineWidth=1.4*R;const wl=W*(0.05+((i*97)%100)/140);const wx=((i*173+t*14)%W);ctx.beginPath();ctx.moveTo(wx,wy);ctx.lineTo(wx+wl,wy);ctx.stroke();}
 /* quay */
 ctx.fillStyle='#0e0b18';ctx.fillRect(0,seaY-6*R,W,6*R);
 /* container stacks */
 const cols=['#7d2433','#21545e','#8a6a3a','#3e4a68','#5d3a5e'];
 for(let i=0;i<7;i++){const bx=W*0.03+i*W*0.062;const hgt=1+((i*7)%3);for(let j=0;j<hgt;j++){ctx.fillStyle=cols[(i+j)%5];ctx.globalAlpha=.8;ctx.fillRect(bx,seaY-6*R-(j+1)*H*0.045,W*0.055,H*0.04);}}
 ctx.globalAlpha=1;
 /* cranes */
 crane(W*0.42,seaY-6*R,H*0.3,'#151020',seg(q,0.1,0.8));
 crane(W*0.66,seaY-6*R,H*0.24,'#100c1a',seg(q,0.3,0.95));
 /* ship docked right */
 ship(W*0.86,seaY-H*0.02,W*0.42,false,t);
 /* hanging container from crane 1 */
 const tr=seg(q,0.1,0.8);const hx=W*0.42-H*0.3*0.3+tr*H*0.3*1.4;const sway=Math.sin(t*1.4)*4*R;
 ctx.fillStyle='#8a6a3a';ctx.fillRect(hx-H*0.036+sway,seaY-6*R-H*0.36*0.62+seg(q,0.5,0.9)*H*0.1,H*0.072,H*0.042);
 /* gulls */
 ctx.strokeStyle='rgba(20,15,30,.9)';ctx.lineWidth=1.6*R;
 for(let i=0;i<4;i++){const gx=((t*0.02+i*0.23)%1.2)*W-W*0.1,gy=H*(0.14+0.06*Math.sin(t*1.3+i*2));ctx.beginPath();ctx.arc(gx-4*R,gy,4*R,Math.PI*1.15,Math.PI*1.85);ctx.arc(gx+4*R,gy,4*R,Math.PI*1.15,Math.PI*1.85);ctx.stroke();}
}

/* ===== scene 4: ocean crossing ===== */
function sOcean(q,t){
 const day=cl(1-seg(q,0.3,0.6)); // 1 day → 0 night
 const dusk=seg(q,0.25,0.45)*(1-seg(q,0.5,0.65));
 const cTop=`rgb(${lerp(8,110,day)|0},${lerp(10,160,day)|0},${lerp(30,220,day)|0})`;
 const cMid=dusk>0.3?'#7a3d56':`rgb(${lerp(12,140,day)|0},${lerp(30,190,day)|0},${lerp(48,235,day)|0})`;
 const cBot=dusk>0.3?'#e0813f':`rgb(${lerp(16,180,day)|0},${lerp(40,215,day)|0},${lerp(70,245,day)|0})`;
 sky(cTop,cMid,cBot);
 stars(cl(seg(q,0.55,0.75)),t);
 if(day>0.03)sun(W*0.3,lerp(H*0.16,H*0.75,seg(q,0,0.5)),H*0.05,'#fff3d0','rgba(255,230,160,'+(0.4*day)+')');
 if(day<0.95){const ma=cl(seg(q,0.6,0.8));sun(W*0.72,lerp(H*0.85,H*0.2,seg(q,0.6,0.95)),H*0.032,'rgba(235,240,255,'+ma+')','rgba(200,210,255,'+(0.25*ma)+')');}
 const seaY=H*0.58;
 waves(seaY,H*0.02,150,t*1.1,`rgba(${lerp(10,30,day)|0},${lerp(20,90,day)|0},${lerp(45,140,day)|0},1)`);
 /* ship crossing center-right → center-left */
 const sx=lerp(W*0.68,W*0.3,eio(q));
 ship(sx,seaY-H*0.01,W*0.4,day<0.4,t);
 /* wake foam */
 ctx.strokeStyle=`rgba(255,255,255,${0.25+0.2*day})`;ctx.lineWidth=1.6*R;
 for(let i=0;i<5;i++){const wy=seaY+H*0.055+i*H*0.012+Math.sin(t*2+i)*2*R;const wl=W*(0.1+i*0.03);ctx.globalAlpha=0.5-i*0.09;ctx.beginPath();ctx.moveTo(sx+W*0.18,wy);ctx.quadraticCurveTo(sx+W*0.18+wl*0.5,wy+3*R,sx+W*0.18+wl,wy);ctx.stroke();}
 ctx.globalAlpha=1;
 waves(seaY+H*0.09,H*0.025,110,t*1.5+3,`rgba(${lerp(6,18,day)|0},${lerp(14,60,day)|0},${lerp(30,100,day)|0},1)`);
 waves(seaY+H*0.22,H*0.035,80,t*1.9+6,`rgba(${lerp(4,10,day)|0},${lerp(8,36,day)|0},${lerp(18,64,day)|0},1)`);
 /* birds at dusk */
 if(dusk>0.2){ctx.strokeStyle='rgba(30,20,40,.8)';ctx.lineWidth=1.6*R;for(let i=0;i<3;i++){const gx=W*(0.3+i*0.12)+t*8%40,gy=H*(0.2+0.05*Math.sin(t+i*2));ctx.beginPath();ctx.arc(gx-4*R,gy,4*R,Math.PI*1.15,Math.PI*1.85);ctx.arc(gx+4*R,gy,4*R,Math.PI*1.15,Math.PI*1.85);ctx.stroke();}}
}

/* ===== scene 5: arrival in Saudi ===== */
function truck(x,y,s,roll){
 ctx.fillStyle='#141420';
 ctx.beginPath();ctx.moveTo(x-s*0.52,y);ctx.lineTo(x-s*0.52,y-s*0.34);ctx.lineTo(x-s*0.38,y-s*0.34);ctx.lineTo(x-s*0.3,y-s*0.14);ctx.lineTo(x-s*0.3,y);ctx.closePath();ctx.fill();
 ctx.fillStyle='#3a2c1c';ctx.fillRect(x-s*0.28,y-s*0.3,s*0.74,s*0.3);
 ctx.strokeStyle='rgba(212,175,110,.6)';ctx.lineWidth=1.4*R;
 ctx.strokeRect(x-s*0.28,y-s*0.3,s*0.74,s*0.3);
 ctx.beginPath();ctx.moveTo(x-s*0.28,y-s*0.15);ctx.lineTo(x+s*0.46,y-s*0.15);ctx.stroke();
 ctx.fillStyle='#ffd98a';ctx.fillRect(x-s*0.5,y-s*0.3,s*0.05,s*0.05);
 ctx.fillStyle='#0a0a10';
 [-0.36,-0.05,0.32].forEach(dx=>{ctx.beginPath();ctx.arc(x+s*dx,y,s*0.085,0,TAU);ctx.fill();
  ctx.strokeStyle='#4a4653';ctx.lineWidth=1.4*R;const a=roll;ctx.beginPath();ctx.moveTo(x+s*dx,y);ctx.lineTo(x+s*dx+Math.cos(a)*s*0.07,y+Math.sin(a)*s*0.07);ctx.stroke();});
}
function sArrival(q,t){
 sky('#2b1a3e','#8a4a52','#e8a24f');
 sun(W*0.24,H*0.42,H*0.05,'#ffd9a0','rgba(255,170,90,.4)');
 const seaY=H*0.55;
 waves(seaY,H*0.015,170,t*0.8,'#3a2b4d');
 waves(seaY+H*0.06,H*0.02,130,t*1.1+2,'#241a38');
 /* shoreline + road */
 ctx.fillStyle='#1c1226';ctx.beginPath();ctx.moveTo(0,H*0.62);ctx.lineTo(W,H*0.68);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
 const roadY=H*0.8;
 ctx.fillStyle='#0e0a16';ctx.fillRect(0,roadY,W,H-roadY);
 ctx.strokeStyle='rgba(233,207,154,.5)';ctx.lineWidth=2*R;ctx.setLineDash([16*R,20*R]);ctx.lineDashOffset=-t*140*R;
 ctx.beginPath();ctx.moveTo(0,roadY+H*0.06);ctx.lineTo(W,roadY+H*0.06);ctx.stroke();ctx.setLineDash([]);
 /* skyline far */
 const sk=H*0.62,drift=(1-q)*W*0.05;
 tower(W*0.68+drift,sk,H*0.3,'#170f22');
 mesa(W*0.3+drift*0.7,sk,H*0.16,'#150e20');
 palm(W*0.16+drift*1.4,roadY+4*R,H*0.12,'#0d0916');
 palm(W*0.5+drift*1.2,roadY+4*R,H*0.1,'#0d0916');
 palm(W*0.9+drift,roadY+4*R,H*0.13,'#0d0916');
 /* KAEC gate far left with green accent */
 ctx.fillStyle='#120c1c';ctx.fillRect(W*0.03+drift*0.4,sk-H*0.12,W*0.09,H*0.12);
 ctx.fillStyle='#1f7a3d';ctx.fillRect(W*0.05+drift*0.4,sk-H*0.17,W*0.008,H*0.05);
 ctx.beginPath();ctx.moveTo(W*0.05+drift*0.4,sk-H*0.17);ctx.lineTo(W*0.068+drift*0.4,sk-H*0.158);ctx.lineTo(W*0.05+drift*0.4,sk-H*0.146);ctx.closePath();ctx.fill();
 /* convoy: kits arrive */
 const x1=lerp(W*1.15,W*0.16,eio(seg(q,0.05,0.9)));
 truck(x1,roadY+H*0.045,W*0.16,t*6);
 const x2=lerp(W*1.35,W*0.34,eio(seg(q,0.05,0.9)));
 truck(x2,roadY+H*0.115,W*0.13,t*6+2);
}

/* ===== scene 6: KAEC assembly line ===== */
let frames=[];
function bodyPath(cx,cy,s){
 ctx.beginPath();
 ctx.moveTo(cx-s*0.47,cy+s*0.16);
 ctx.lineTo(cx-s*0.48,cy+s*0.02);
 ctx.quadraticCurveTo(cx-s*0.44,cy-s*0.08,cx-s*0.32,cy-s*0.1);
 ctx.quadraticCurveTo(cx-s*0.16,cy-s*0.22,cx-s*0.02,cy-s*0.23);
 ctx.quadraticCurveTo(cx+s*0.16,cy-s*0.24,cx+s*0.3,cy-s*0.13);
 ctx.quadraticCurveTo(cx+s*0.44,cy-s*0.04,cx+s*0.47,cy+s*0.05);
 ctx.lineTo(cx+s*0.46,cy+s*0.16);
 ctx.closePath();
}
function sAssembly(q,t,dt){
 sky('#07070c','#0d0d14','#08080c');
 const cx=W*0.5,cy=H*0.56,S=Math.min(W*0.5,H*0.72);
 /* tunnel frames flying past */
 if(Math.random()<0.06)frames.push({s:0.06});
 frames.forEach(f=>f.s+=f.s*dt*2.4+dt*0.05);frames=frames.filter(f=>f.s<1.5);
 frames.forEach(f=>{const a=Math.min(1,f.s*4)*Math.max(0,1.4-f.s)*0.5;
  ctx.strokeStyle=`rgba(212,175,110,${a})`;ctx.lineWidth=(1+f.s*2.4)*R;
  ctx.strokeRect(cx-W*f.s*0.55,cy-H*f.s*0.5,W*f.s*1.1,H*f.s);});
 /* conveyor floor */
 ctx.strokeStyle='rgba(150,140,120,.22)';ctx.lineWidth=1.4*R;
 for(let i=0;i<5;i++){const off=((t*0.05+i/5)%1);const y=cy+S*0.2+(H-cy-S*0.2)*off*off;
  ctx.beginPath();ctx.moveTo(cx-W*0.5*off,y);ctx.lineTo(cx+W*0.5*off,y);ctx.stroke();}
 /* the car builds itself */
 const bodyA=seg(q,0,0.12);
 const cxp=cx,cyp=cy;
 /* battery pack rises */
 const bat=seg(q,0.12,0.3);
 if(bat>0){const by=cyp+S*0.16+ (1-eob(bat))*S*0.5;
  ctx.fillStyle='rgba(40,40,52,'+bodyA+')';ctx.fillRect(cxp-S*0.36,by-S*0.05,S*0.72,S*0.09);
  ctx.strokeStyle='rgba(212,175,110,'+(0.5*bodyA)+')';ctx.lineWidth=1.2*R;
  for(let i=0;i<8;i++){ctx.beginPath();ctx.moveTo(cxp-S*0.36+i*S*0.09,by-S*0.05);ctx.lineTo(cxp-S*0.36+i*S*0.09,by+S*0.04);ctx.stroke();}}
 /* body outline */
 if(bodyA>0){ctx.strokeStyle=`rgba(233,207,154,${bodyA})`;ctx.lineWidth=2.4*R;bodyPath(cxp,cyp,S);ctx.stroke();}
 /* wheels fly in with overshoot + spin */
 const wl=seg(q,0.3,0.48);
 if(wl>0){const e=eob(wl);
  [[-1,-0.24],[1,0.24]].forEach(([sd,off])=>{
   const wx=lerp(cxp+sd*W*0.7,cxp+off*S,e),wy=cyp+S*0.16;
   ctx.save();ctx.translate(wx,wy);ctx.rotate((1-e)*6*sd);
   ctx.fillStyle='#0c0c12';ctx.beginPath();ctx.arc(0,0,S*0.105,0,TAU);ctx.fill();
   ctx.strokeStyle='#5d5966';ctx.lineWidth=1.6*R;ctx.beginPath();ctx.arc(0,0,S*0.105,0,TAU);ctx.stroke();
   for(let i=0;i<5;i++){const a=i/5*TAU;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(Math.cos(a)*S*0.075,Math.sin(a)*S*0.075);ctx.stroke();}
   ctx.fillStyle=GOLD;ctx.beginPath();ctx.arc(0,0,S*0.016,0,TAU);ctx.fill();
   ctx.restore();});}
 /* glass roof drops */
 const gl=seg(q,0.48,0.62);
 if(gl>0){const gy=cyp+(1-eob(gl))*-H*0.5;
  ctx.strokeStyle=`rgba(180,210,235,${0.85*gl})`;ctx.lineWidth=2*R;
  ctx.beginPath();ctx.moveTo(cxp-S*0.2,gy-S*0.15);ctx.quadraticCurveTo(cxp-S*0.02,gy-S*0.26,cxp+S*0.18,gy-S*0.14);ctx.stroke();}
 /* paint sweep: gold flows over the body */
 const pt=seg(q,0.62,0.8);
 if(pt>0){ctx.save();bodyPath(cxp,cyp,S);ctx.clip();
  const g=ctx.createLinearGradient(cxp-S*0.5,0,cxp+S*0.5,0);g.addColorStop(0,'#8a6a3a');g.addColorStop(0.5,'#d4af6e');g.addColorStop(1,'#6e532c');
  ctx.fillStyle=g;ctx.fillRect(cxp-S*0.5,cyp-S*0.3,S*pt,S*0.6);
  ctx.fillStyle='rgba(255,240,200,.35)';ctx.fillRect(cxp-S*0.5+S*pt-4*R,cyp-S*0.3,4*R,S*0.6);
  ctx.restore();}
 /* final glow */
 const glw=seg(q,0.8,0.95);
 if(glw>0){ctx.strokeStyle=`rgba(233,207,154,${glw})`;ctx.lineWidth=2.6*R;ctx.shadowColor='rgba(212,175,110,.8)';ctx.shadowBlur=26*R*glw;bodyPath(cxp,cyp,S);ctx.stroke();ctx.shadowBlur=0;}
 /* robot arms work the line */
 const[ax1,ay1]=arm(W*0.12,H*0.75,-1.7+Math.sin(t*1.2)*0.3,0.8+Math.sin(t*1.6)*0.25,W*0.07,W*0.055,'#3a3a4a');
 arm(W*0.88,H*0.75,-1.4+Math.cos(t*1.1)*0.3,-0.9+Math.sin(t*1.4+1)*0.25,W*0.07,W*0.055,'#33333f');
 if(q<0.8&&Math.random()<0.12)burst(Math.random()<0.5?ax1:cxp+(Math.random()-0.5)*S*0.6,Math.random()<0.5?ay1:cyp-S*0.05,4,0.5);
}

/* ===== scene 7: the gate opens ===== */
function sRollout(q,t){
 sky('#0a0810','#141018','#0a0810');
 const cx=W*0.5,gy=H*0.78;
 const open=eo(seg(q,0.05,0.5));
 /* warm light behind gate */
 const lg=ctx.createRadialGradient(cx,gy,0,cx,gy,W*0.5);
 lg.addColorStop(0,`rgba(255,220,150,${0.14+open*0.5})`);lg.addColorStop(1,'rgba(0,0,0,0)');
 ctx.fillStyle=lg;ctx.fillRect(0,0,W,H);
 /* light beams */
 if(open>0.05){for(let i=-2;i<=2;i++){ctx.save();ctx.translate(cx,gy);ctx.rotate(i*0.16);const bg=ctx.createLinearGradient(0,0,0,-H*0.8);bg.addColorStop(0,`rgba(255,225,160,${open*0.16})`);bg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(-8*R,0);ctx.lineTo(8*R,0);ctx.lineTo(W*0.16,-H*0.8);ctx.lineTo(-W*0.16,-H*0.8);ctx.closePath();ctx.fill();ctx.restore();}}
 /* gate doors */
 const gw=W*0.34,gh=H*0.62,gy0=gy-gh;
 ctx.fillStyle='#181219';
 ctx.fillRect(cx-gw-open*gw,gy0,gw,gh);
 ctx.fillRect(cx+open*gw,gy0,gw,gh);
 ctx.strokeStyle='rgba(212,175,110,.35)';ctx.lineWidth=1.6*R;
 ctx.strokeRect(cx-gw-open*gw,gy0,gw,gh);ctx.strokeRect(cx+open*gw,gy0,gw,gh);
 ctx.fillStyle='rgba(212,175,110,.5)';ctx.fillRect(cx-gw-open*gw+gw-5*R,gy0,5*R,gh);ctx.fillRect(cx+open*gw,gy0,5*R,gh);
 /* floor */
 ctx.fillStyle='#0d0a12';ctx.fillRect(0,gy,W,H-gy);
 const fg=ctx.createLinearGradient(0,gy,0,H);fg.addColorStop(0,`rgba(255,220,150,${open*0.18})`);fg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=fg;ctx.fillRect(0,gy,W,H-gy);
 /* the car rolls out toward us */
 const roll=seg(q,0.3,0.9);
 if(roll>0&&car.complete&&car.naturalWidth){
  const sc=lerp(0.32,1,eio(roll));
  const cw=Math.min(W*0.62,H*1.1)*sc,ch=cw/2;
  const cy2=gy-ch*0.28+Math.sin(t*2)*1.2*R*sc;
  ctx.save();
  ctx.shadowColor=`rgba(255,220,150,${0.5*open})`;ctx.shadowBlur=50*R*open;
  ctx.drawImage(car,cx-cw/2,cy2-ch/2,cw,ch);
  ctx.restore();
  /* shadow + headlights */
  ctx.fillStyle=`rgba(0,0,0,${0.4*roll})`;ctx.beginPath();ctx.ellipse(cx,gy+4*R,cw*0.42,ch*0.12,0,0,TAU);ctx.fill();
  if(roll>0.5){const ha=(roll-0.5)*2;ctx.fillStyle=`rgba(255,240,200,${ha})`;
   ctx.beginPath();ctx.arc(cx-cw*0.42,cy2+ch*0.05,3.2*R*sc,0,TAU);ctx.fill();
   const hg=ctx.createRadialGradient(cx-cw*0.42,cy2+ch*0.05,0,cx-cw*0.42,cy2+ch*0.05,30*R*sc);hg.addColorStop(0,`rgba(255,240,200,${0.4*ha})`);hg.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=hg;ctx.beginPath();ctx.arc(cx-cw*0.42,cy2+ch*0.05,30*R*sc,0,TAU);ctx.fill();}
 }
 if(open>0.4&&Math.random()<0.08)burst(cx+(Math.random()-0.5)*gw,gy-Math.random()*gh*0.5,2,0.4);
}

/* ===== scene 8: home — Saudi night road ===== */
function sHome(q,t){
 sky('#05060f','#0b1024','#101a30');
 stars(0.9,t);
 sun(W*0.76,H*0.22,H*0.034,'#e8ecf8','rgba(190,200,255,.28)');
 const hz=H*0.52;
 /* far skyline drifts slowly (car driving left → world moves right) */
 const sp=eio(seg(q,0,0.35))*0.6+0.4;
 const drift=(q*W*1.6*sp)% (W*1.4);
 ctx.save();ctx.translate(drift*0.15,0);
 tower(W*0.3,hz,H*0.34,'#0a0d1c');tower(W*1.05,hz,H*0.26,'#090c19');
 ctx.fillStyle='#0a0d1c';for(let i=0;i<6;i++)ctx.fillRect(W*(0.5+i*0.12),hz-H*(0.05+((i*13)%10)/100),W*0.05,H*(0.05+((i*13)%10)/100));
 mesa(W*0.72,hz,H*0.2,'#0b0e1d');mesa(W*1.5,hz,H*0.16,'#0a0d1a');
 ctx.restore();
 ctx.save();ctx.translate(drift*0.5,0);
 palm(W*0.15,hz+6*R,H*0.13,'#070a14');palm(W*0.55,hz+6*R,H*0.11,'#070a14');palm(W*0.95,hz+6*R,H*0.14,'#070a14');palm(W*1.35,hz+6*R,H*0.12,'#070a14');
 ctx.restore();
 /* road */
 ctx.fillStyle='#08070e';ctx.fillRect(0,hz,W,H-hz);
 const cx=W*0.5;
 ctx.strokeStyle='rgba(212,175,110,.4)';ctx.lineWidth=2*R;
 ctx.beginPath();ctx.moveTo(cx-W*0.06,hz);ctx.lineTo(cx-W*0.5,H);ctx.moveTo(cx+W*0.06,hz);ctx.lineTo(cx+W*0.5,H);ctx.stroke();
 const dashSpd=t*0.9*(0.4+eio(seg(q,0,0.35)));
 ctx.strokeStyle='rgba(233,207,154,.55)';
 for(let i=0;i<9;i++){const off=((dashSpd+i/9)%1);const y=hz+(H-hz)*off*off;const w2=lerp(2,W*0.03,off*off);
  ctx.lineWidth=lerp(1,4,off)*R;ctx.beginPath();ctx.moveTo(cx-w2/2,y);ctx.lineTo(cx+w2/2,y);ctx.stroke();}
 /* the car cruising home */
 const driveIn=seg(q,0.05,0.4);
 if(car.complete&&car.naturalWidth){
  const cw=lerp(W*0.2,Math.min(W*0.5,H*0.9),eio(driveIn)),ch=cw/2;
  const cx2=cx-W*0.06,cy2=H*0.78+Math.sin(t*2.4)*1.4*R;
  /* headlight beams */
  const ba=cl(driveIn*1.4);
  const bg=ctx.createLinearGradient(cx2-cw*0.5,0,cx2-cw*1.1,0);bg.addColorStop(0,`rgba(255,240,200,${0.22*ba})`);bg.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=bg;ctx.beginPath();ctx.moveTo(cx2-cw*0.42,cy2);ctx.lineTo(cx2-cw*1.1,cy2-ch*0.45);ctx.lineTo(cx2-cw*1.1,cy2+ch*0.6);ctx.closePath();ctx.fill();
  ctx.save();ctx.shadowColor='rgba(212,175,110,.35)';ctx.shadowBlur=34*R;
  ctx.drawImage(car,cx2-cw/2,cy2-ch/2,cw,ch);ctx.restore();
  ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.ellipse(cx2,cy2+ch*0.42,cw*0.4,ch*0.1,0,0,TAU);ctx.fill();
 }
 /* darkening for the title */
 const tq=seg(q,0.68,0.9);
 if(tq>0){ctx.fillStyle=`rgba(3,3,8,${tq*0.55})`;ctx.fillRect(0,0,W,H);}
}

/* ===== engine ===== */
const SC=[
 {a:0,b:0.10,ch:'الفصل الأول',cap:'في صحراء أريزونا… تبدأ الحكاية',f:sDesert},
 {a:0.10,b:0.22,ch:'الفصل الثاني',cap:'ألواح ومحرّكات وبطاريات… تُصنع بدقّة',f:sPress},
 {a:0.22,b:0.34,ch:'الفصل الثالث',cap:'تُحمَّل العدة إلى الميناء',f:sPort},
 {a:0.34,b:0.52,ch:'الفصل الرابع',cap:'ليلًا ونهارًا… تعبر الرحلة المحيط',f:sOcean},
 {a:0.52,b:0.62,ch:'الفصل الخامس',cap:'حتى تلمس الشاحنات رمل بلدنا',f:sArrival},
 {a:0.62,b:0.80,ch:'الفصل السادس',cap:'وبأيدٍ سعودية… تتجمّع قطعةً قطعة',f:sAssembly},
 {a:0.80,b:0.90,ch:'الفصل السابع',cap:'افتحوا البوابة',f:sRollout},
 {a:0.90,b:1.01,ch:'الفصل الأخير',cap:'من أرضنا… إلى أرضنا',big:true,f:sHome},
];
const roadEl=document.getElementById('road');
let hintGone=false;
const endEl=document.getElementById('filmEnd');
function calc(){const r=film.getBoundingClientRect();p=cl(-r.top/(r.height-innerHeight));
 const inFilm=r.top<innerHeight*0.5&&r.bottom>innerHeight*0.5;
 if(roadEl){roadEl.style.opacity=inFilm?'0':'1';roadEl.style.pointerEvents=inFilm?'none':'';}
 if(!hintGone&&p>0.004){hintGone=true;hint.classList.add('off');setTimeout(()=>hint.style.display='none',700);}
 if(hintGone&&p<=0.004){hintGone=false;hint.style.display='';requestAnimationFrame(()=>hint.classList.remove('off'));}}
addEventListener('scroll',calc,{passive:true});calc();
function draw(t){
 const dt=Math.min(0.05,t-last||0.016);last=t;
 let idx=SC.findIndex(s=>p<s.b);if(idx<0)idx=SC.length-1;
 const sc=SC[idx],q=cl((p-sc.a)/(sc.b-sc.a));
 if(idx!==curCh){
  curCh=idx;
  chT.textContent=sc.ch;
  capEl.classList.remove('on');
  setTimeout(()=>{if(curCh===idx){capEl.textContent=sc.cap;capEl.classList.toggle('big',!!sc.big);capEl.classList.add('on');}},260);
 }
 bar.style.width=(p*100)+'%';
 endEl.classList.toggle('on',idx===SC.length-1&&q>0.68);
 ctx.setTransform(1,0,0,1,0,0);
 ctx.fillStyle='#050508';ctx.fillRect(0,0,W,H);
 if(shake>0.4){ctx.translate((Math.random()-0.5)*shake,(Math.random()-0.5)*shake);shake*=0.86;}
 /* camera push-in */
 const z=1+q*0.045;
 ctx.translate(W/2,H*0.55);ctx.scale(z,z);ctx.translate(-W/2,-H*0.55);
 sc.f(q,t,dt);
 ctx.setTransform(1,0,0,1,0,0);
 tickSparks(dt);
 /* cinematic cuts: fade to black at scene edges */
 const fade=1-Math.min(cl(q/0.06),cl((1-q)/0.06));
 if(fade>0&&idx<SC.length-1){ctx.fillStyle=`rgba(3,3,6,${fade})`;ctx.fillRect(0,0,W,H);}
 /* letterbox */
 ctx.fillStyle='#000';ctx.fillRect(0,0,W,H*0.075);ctx.fillRect(0,H*0.925,W,H*0.075);
 /* vignette */
 const vg=ctx.createRadialGradient(W/2,H/2,H*0.35,W/2,H/2,H*0.95);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.42)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
}
function loop(now){draw(now/1000);if(vis)raf=requestAnimationFrame(loop);}
const fio=new IntersectionObserver(es=>es.forEach(e=>{
 if(e.isIntersecting){if(!vis){vis=true;last=performance.now()/1000;raf=requestAnimationFrame(loop);}}
 else{vis=false;if(raf)cancelAnimationFrame(raf);}
}),{threshold:0});
fio.observe(film);
})();
