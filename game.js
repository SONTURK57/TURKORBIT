const c=document.getElementById('c'),x=c.getContext('2d'),ac=new(window.AudioContext||window.webkitAudioContext)(),W=2000,H=2000;
c.width=innerWidth;c.height=innerHeight;

const imgs={};
['rumx.png','serx.png','dusman3.png','dusmanboss.png'].forEach(src=>{imgs[src]=new Image();imgs[src].src=src;});

function snd(t){
if(ac.state==='suspended')ac.resume();
let o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.connect(g);g.connect(ac.destination);
o.type=t==='b'?'square':(t==='l'?'sawtooth':'sine');
o.frequency.setValueAtTime(t==='l'?880:(t==='b'?140:650),n);
o.frequency.exponentialRampToValueAtTime(t==='l'?140:(t==='b'?30:950),n+.18);
g.gain.setValueAtTime(.14,n);g.gain.exponentialRampToValueAtTime(.01,n+.18);
o.start(n);o.stop(n+.18);
}

let sv=JSON.parse(localStorage.getItem('to_save'))||{};
let p={x:1000,y:1000,vx:0,vy:0,a:0,ta:0,s:sv.s||'Phoenix',sp:sv.sp||4,d:sv.d||15,ms:sv.ms||50,sh:sv.ms||50,mh:sv.mh||100,hp:sv.mh||100,hit:0};
let cr=sv.cr||0,kl=sv.kl||0,qi=sv.qi||0,qp=sv.qp||0,pause=false,ls=[],els=[],ens=[],crs=[],pts=[],jId=null,tk=0,locked=null;
let qs=[{t:'Kristal Topla',tp:'c',m:5,r:100},{t:'Düşman Yok Et',tp:'k',m:3,r:150},{t:'Kristal Topla',tp:'c',m:10,r:200},{t:'Boss Avla',tp:'b',m:1,r:350}];
let st=Array.from({length:220},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.4,c:Math.random()>.7?'#8cf':'#fff',a:Math.random()}));
let pl=[
{x:420,y:420,r:95,c1:'#2e6bc6',c2:'#08162e',ring:true},
{x:1550,y:580,r:130,c1:'#7a2896',c2:'#180521',ring:false},
{x:880,y:1620,r:105,c1:'#1d7a68',c2:'#051c17',ring:true}
];

function save(){localStorage.setItem('to_save',JSON.stringify({s:p.s,sp:p.sp,d:p.d,ms:p.ms,mh:p.mh,cr:cr,kl:kl,qi:qi,qp:qp}));}
function qChk(tp){
let q=qs[qi%qs.length];if(tp&&q.tp===tp&&++qp>=q.m){cr+=q.r;qi++;qp=0;snd('c');}
let nq=qs[qi%qs.length];qT.innerText=nq.m+' '+nq.t;qP.innerText=qp;qM.innerText=nq.m;qR.innerText=nq.r;save();
}
function ui(){sN.innerText=p.s;cr.innerText=cr;kl.innerText=kl;sh.innerText=Math.floor(p.sh);hp.innerText=Math.floor(p.hp);dL.innerText=p.d;sL.innerText=p.ms;}
qChk();ui();

function tog(){pause=!pause;mod.style.display=pause?'block':'none';snd('c');}
function ship(n,cost){
if(cr<cost)return;cr-=cost;p.s=n;snd('c');
if(n==='Vengeance'){p.sp=5.6;p.mh=150;p.hp=150;p.d+=10;}
if(n==='Goliath'){p.sp=4.6;p.mh=250;p.hp=250;p.d+=25;p.ms+=100;p.sh=p.ms;}
save();ui();
}
function upg(t){
if(t==='d'&&cr>=100){cr-=100;p.d+=10;snd('c');}
if(t==='s'&&cr>=100){cr-=100;p.ms+=30;p.sh=p.ms;snd('c');}
if(t==='r'&&cr>=50){cr-=50;p.hp=p.mh;p.sh=p.ms;snd('c');}
save();ui();
}

let jCenter={x:76,y:innerHeight-76};
window.addEventListener('resize',()=>{c.width=innerWidth;c.height=innerHeight;jCenter={x:76,y:innerHeight-76};});

jB.ontouchstart=e=>{e.preventDefault();if(!pause){let r=jB.getBoundingClientRect();jCenter={x:r.left+r.width/2,y:r.top+r.height/2};let t=e.changedTouches[0];jId=t.identifier;mvJ(t);}};
jB.ontouchmove=e=>{e.preventDefault();if(!pause)for(let t of e.changedTouches)if(t.identifier===jId)mvJ(t);};
function rsJ(e){for(let t of e.changedTouches)if(t.identifier===jId){jId=null;jS.style.transform='translate3d(0,0,0)';p.vx=0;p.vy=0;}}
jB.ontouchend=rsJ;jB.ontouchcancel=rsJ;
function mvJ(t){
let dx=t.clientX-jCenter.x,dy=t.clientY-jCenter.y,ds=Math.hypot(dx,dy),maxR=34;
if(ds>maxR){dx=(dx/ds)*maxR;dy=(dy/ds)*maxR;}
jS.style.transform=`translate3d(${dx}px,${dy}px,0)`;
p.vx=(dx/maxR)*p.sp;p.vy=(dy/maxR)*p.sp;
if(ds>4)p.ta=Math.atan2(dy,dx);
}

// Kilitli Hedef Sistemi & Sekmesiz Lazer Ateşi
fBtn.ontouchstart=e=>{
e.preventDefault();if(pause||!ens.length)return;
if(!locked||!ens.includes(locked)||Math.hypot(locked.x-p.x,locked.y-p.y)>520){
let near=ens.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a);
if(Math.hypot(near.x-p.x,near.y-p.y)>460){locked=null;return;}
locked=near;
}
snd('l');
let a=Math.atan2(locked.y-p.y,locked.x-p.x);
p.ta=a;
let nx=p.x+Math.cos(p.a)*16,ny=p.y+Math.sin(p.a)*16;
if(p.s==='Phoenix'){
ls.push({x:nx,y:ny,vx:Math.cos(a)*13,vy:Math.sin(a)*13,l:38});
}else{
let pa=a+1.57;
ls.push({x:nx+Math.cos(pa)*5,y:ny+Math.sin(pa)*5,vx:Math.cos(a)*14,vy:Math.sin(a)*14,l:38},{x:nx-Math.cos(pa)*5,y:ny-Math.sin(pa)*5,vx:Math.cos(a)*14,vy:Math.sin(a)*14,l:38});
}
};

function lerpAngle(a,b,t){
let diff=((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;
return a+diff*t;
}

function bm(bx,by,col,n){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=Math.random()*4.5+1;pts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c:col,a:1,r:Math.random()*3+1.5});}}

setInterval(()=>{
if(pause)return;
if(ens.length<12){let b=(kl>0&&kl%5===0&&!ens.some(e=>e.b));ens.push({x:Math.random()*W,y:Math.random()*H,hp:b?250:45,mh:b?250:45,a:0,cd:0,b:b});}
if(crs.length<25)crs.push({x:Math.random()*W,y:Math.random()*H});
},1800);

function drawSprite(img,px,py,ang,size,tint){
x.save();x.translate(px,py);x.rotate(ang);
if(img&&img.complete&&img.naturalWidth>0){
x.drawImage(img,-size/2,-size/2,size,size);
if(tint){x.globalCompositeOperation='source-atop';x.fillStyle=tint;x.fillRect(-size/2,-size/2,size,size);}
}else{
x.fillStyle='#0af';x.beginPath();x.arc(0,0,size/3,0,6.28);x.fill();
}
x.restore();
}

function loop(){
tk++;
if(!pause){
if(p.sh<p.ms){p.sh+=.05;ui();}
if(locked&&(!ens.includes(locked)||Math.hypot(locked.x-p.x,locked.y-p.y)>550))locked=null;
p.a=lerpAngle(p.a,p.ta,0.18);
p.x=Math.max(35,Math.min(W-35,p.x+p.vx));p.y=Math.max(35,Math.min(H-35,p.y+p.vy));
if(Math.hypot(p.vx,p.vy)>.4&&tk%2===0){
let bx=p.x-Math.cos(p.a)*20,by=p.y-Math.sin(p.a)*20;
pts.push({x:bx+(Math.random()-.5)*4,y:by+(Math.random()-.5)*4,vx:-p.vx*.2,vy:-p.vy*.2,c:'#00e5ff',a:.7,r:2.8});
}
crs.forEach((o,i)=>{if(Math.hypot(p.x-o.x,p.y-o.y)<34){bm(o.x,o.y,'#0fc',8);crs.splice(i,1);cr+=15;snd('c');qChk('c');ui();}});
ls.forEach((l,li)=>{
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0){ls.splice(li,1);return;}
ens.forEach((e,ei)=>{
if(Math.hypot(l.x-e.x,l.y-e.y)<(e.b?45:28)){
e.hp-=p.d;bm(l.x,l.y,'#0ff',5);ls.splice(li,1);
if(e.hp<=0){if(locked===e)locked=null;bm(e.x,e.y,e.b?'#f0f':'#fa0',e.b?35:18);cr+=e.b?250:60;kl++;qChk(e.b?'b':'k');ens.splice(ei,1);snd('b');ui();}
}
});
});
ens.forEach(e=>{
let dx=p.x-e.x,dy=p.y-e.y,ds=Math.hypot(dx,dy);
if(ds<520){e.a=lerpAngle(e.a,Math.atan2(dy,dx),0.12);if(ds>105){e.x+=(dx/ds)*(e.b?1:1.5);e.y+=(dy/ds)*(e.b?1:1.5);}}
if(ds<270&&++e.cd>(e.b?55:85)){e.cd=0;els.push({x:e.x,y:e.y,vx:Math.cos(e.a)*6.5,vy:Math.sin(e.a)*6.5,d:e.b?20:10,l:50});}
});
els.forEach((l,i)=>{
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0){els.splice(i,1);return;}
if(Math.hypot(l.x-p.x,l.y-p.y)<26){
els.splice(i,1);bm(l.x,l.y,'#f60',6);snd('b');
if(p.sh>0){p.sh-=l.d;p.hit=12;}else p.hp-=l.d;
if(p.hp<=0){locked=null;alert('Geminiz imha edildi! Tamir edildiniz.');p.hp=p.mh;p.sh=p.ms;p.x=1000;p.y=1000;}
ui();
}
});
pts.forEach((pt,i)=>{pt.x+=pt.vx;pt.y+=pt.vy;pt.a-=.03;if(pt.a<=0)pts.splice(i,1);});
}

let cx=p.x-c.width/2,cy=p.y-c.height/2;
x.fillStyle='#02050d';x.fillRect(0,0,c.width,c.height);
x.save();x.translate(-cx,-cy);

x.strokeStyle='rgba(0,170,255,0.06)';x.lineWidth=1;
for(let i=0;i<=W;i+=200){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
x.strokeStyle='rgba(0,200,255,0.4)';x.lineWidth=4;x.strokeRect(0,0,W,H);

pl.forEach(o=>{
let pg=x.createRadialGradient(o.x-o.r*.3,o.y-o.r*.3,10,o.x,o.y,o.r*1.25);
pg.addColorStop(0,o.c1);pg.addColorStop(.75,o.c2);pg.addColorStop(1,'transparent');
x.fillStyle=pg;x.beginPath();x.arc(o.x,o.y,o.r*1.25,0,6.28);x.fill();
if(o.ring){x.save();x.translate(o.x,o.y);x.rotate(-.4);x.strokeStyle='rgba(150,210,255,0.22)';x.lineWidth=8;x.beginPath();x.ellipse(0,0,o.r*1.7,o.r*.35,0,0,6.28);x.stroke();x.restore();}
});

st.forEach(s=>{x.fillStyle=s.c;x.globalAlpha=.3+Math.abs(Math.sin(tk*.02+s.a*9))*.7;x.fillRect(s.x,s.y,s.r,s.r);});x.globalAlpha=1;

crs.forEach(o=>{
x.save();x.translate(o.x,o.y);x.rotate(tk*.04);
x.fillStyle='#00ffcc';x.shadowBlur=12;x.shadowColor='#00ffcc';
x.beginPath();x.moveTo(0,-9);x.lineTo(7,0);x.lineTo(0,9);x.lineTo(-7,0);x.closePath();x.fill();x.restore();
});

// Kilitli Hedef Halkası (DarkOrbit Tarzı)
if(locked){
x.save();x.translate(locked.x,locked.y);x.rotate(tk*.03);
x.strokeStyle='#ff3333';x.lineWidth=2;x.setLineDash([10,6]);
x.beginPath();x.arc(0,0,locked.b?54:34,0,6.28);x.stroke();
x.restore();
}

ens.forEach(e=>{
let w=e.b?76:42,sz=e.b?96:54;
x.fillStyle='#300';x.fillRect(e.x-w/2,e.y-sz/2-10,w,5);
x.fillStyle=e.b?'#f0f':'#f33';x.fillRect(e.x-w/2,e.y-sz/2-10,w*(e.hp/e.mh),5);
drawSprite(e.b?imgs['dusmanboss.png']:imgs['dusman3.png'],e.x,e.y,e.a,sz,null);
});

let pImg=p.s==='Phoenix'?imgs['rumx.png']:imgs['serx.png'];
let pSize=p.s==='Goliath'?68:(p.s==='Vengeance'?60:54);
let pTint=p.s==='Goliath'?'rgba(255,190,0,0.25)':null;
drawSprite(pImg,p.x,p.y,p.a,pSize,pTint);

if(p.hit>0){p.hit--;x.strokeStyle=`rgba(0,220,255,${p.hit/12})`;x.lineWidth=3;x.beginPath();x.arc(p.x,p.y,38,0,6.28);x.stroke();}

x.shadowBlur=10;x.shadowColor='#0ff';x.strokeStyle='#aff';x.lineWidth=3;
ls.forEach(l=>{x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
x.shadowColor='#f50';x.strokeStyle='#fa0';
els.forEach(l=>{x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
x.shadowBlur=0;

pts.forEach(pt=>{x.fillStyle=pt.c;x.globalAlpha=pt.a;x.beginPath();x.arc(pt.x,pt.y,pt.r,0,6.28);x.fill();});x.globalAlpha=1;
x.restore();

let mx=c.width-110,my=10,ms=100;
x.fillStyle='#061226dd';x.fillRect(mx,my,ms,ms);x.strokeStyle='#0af';x.lineWidth=1.5;x.strokeRect(mx,my,ms,ms);
x.fillStyle='#0fc';crs.forEach(o=>x.fillRect(mx+o.x/W*ms,my+o.y/H*ms,2,2));
ens.forEach(e=>{x.fillStyle=e.b?'#f0f':'#f33';x.fillRect(mx+e.x/W*ms-1,my+e.y/H*ms-1,e.b?4:3,e.b?4:3);});
x.fillStyle='#0ff';x.fillRect(mx+p.x/W*ms-2,my+p.y/H*ms-2,4,4);
requestAnimationFrame(loop);
}
loop();

