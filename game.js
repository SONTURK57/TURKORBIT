const c=document.getElementById('c'),x=c.getContext('2d'),ac=new(window.AudioContext||window.webkitAudioContext)(),W=2000,H=2000;
c.width=innerWidth;c.height=innerHeight;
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
let p={x:1000,y:1000,vx:0,vy:0,a:0,s:sv.s||'Phoenix',sp:sv.sp||4,d:sv.d||15,ms:sv.ms||50,sh:sv.ms||50,mh:sv.mh||100,hp:sv.mh||100,hit:0};
let cr=sv.cr||0,kl=sv.kl||0,qi=sv.qi||0,qp=sv.qp||0,pause=false,ls=[],els=[],ens=[],crs=[],pts=[],jId=null,tk=0;
let qs=[{t:'Kristal Topla',tp:'c',m:5,r:100},{t:'Düşman Yok Et',tp:'k',m:3,r:150},{t:'Kristal Topla',tp:'c',m:10,r:200},{t:'Boss Avla',tp:'b',m:1,r:350}];
let st=Array.from({length:180},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.5}));
let pl=[{x:400,y:400,r:90,c:'#193c6e'},{x:1500,y:600,r:120,c:'#4a1c5c'},{x:900,y:1600,r:100,c:'#164a41'}];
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
if(n==='Goliath'){p.sp=4.5;p.mh=250;p.hp=250;p.d+=25;p.ms+=100;p.sh=p.ms;}
save();ui();
}
function upg(t){
if(t==='d'&&cr>=100){cr-=100;p.d+=10;snd('c');}
if(t==='s'&&cr>=100){cr-=100;p.ms+=30;p.sh=p.ms;snd('c');}
if(t==='r'&&cr>=50){cr-=50;p.hp=p.mh;p.sh=p.ms;snd('c');}
save();ui();
}
jB.ontouchstart=e=>{e.preventDefault();if(!pause){let t=e.changedTouches[0];jId=t.identifier;mvJ(t);}};
jB.ontouchmove=e=>{e.preventDefault();if(!pause)for(let t of e.changedTouches)if(t.identifier===jId)mvJ(t);};
function rsJ(e){for(let t of e.changedTouches)if(t.identifier===jId){jId=null;jS.style.transform='translate(0,0)';p.vx=0;p.vy=0;}}
jB.ontouchend=rsJ;jB.ontouchcancel=rsJ;
function mvJ(t){
let r=jB.getBoundingClientRect(),dx=t.clientX-(r.left+54),dy=t.clientY-(r.top+54),ds=Math.hypot(dx,dy);
if(ds>33){dx=(dx/ds)*33;dy=(dy/ds)*33;}
jS.style.transform=`translate(${dx}px,${dy}px)`;p.vx=(dx/33)*p.sp;p.vy=(dy/33)*p.sp;if(ds>3)p.a=Math.atan2(dy,dx);
}
fBtn.ontouchstart=e=>{
e.preventDefault();if(pause||!ens.length)return;
let t=ens.reduce((a,b)=>Math.hypot(b.x-p.x,b.y-p.y)<Math.hypot(a.x-p.x,a.y-p.y)?b:a);
if(Math.hypot(t.x-p.x,t.y-p.y)>450)return;
snd('l');let a=Math.atan2(t.y-p.y,t.x-p.x);p.a=a;
if(p.s==='Phoenix')ls.push({x:p.x,y:p.y,vx:Math.cos(a)*12,vy:Math.sin(a)*12,l:40});
else{let pa=a+1.57;ls.push({x:p.x+Math.cos(pa)*8,y:p.y+Math.sin(pa)*8,vx:Math.cos(a)*13,vy:Math.sin(a)*13,l:40},{x:p.x-Math.cos(pa)*8,y:p.y-Math.sin(pa)*8,vx:Math.cos(a)*13,vy:Math.sin(a)*13,l:40});}
};
function bm(bx,by,col,n){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=Math.random()*4+1;pts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c:col,a:1});}}
setInterval(()=>{
if(pause)return;
if(ens.length<12){let b=(kl>0&&kl%5===0&&!ens.some(e=>e.b));ens.push({x:Math.random()*W,y:Math.random()*H,hp:b?240:40,mh:b?240:40,a:0,cd:0,b:b});}
if(crs.length<25)crs.push({x:Math.random()*W,y:Math.random()*H});
},1800);
function loop(){
tk++;
if(!pause){
if(p.sh<p.ms){p.sh+=.05;ui();}
p.x=Math.max(30,Math.min(W-30,p.x+p.vx));p.y=Math.max(30,Math.min(H-30,p.y+p.vy));
crs.forEach((o,i)=>{if(Math.hypot(p.x-o.x,p.y-o.y)<30){bm(o.x,o.y,'#0fc',7);crs.splice(i,1);cr+=15;snd('c');qChk('c');ui();}});
ls.forEach((l,li)=>{
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0){ls.splice(li,1);return;}
ens.forEach((e,ei)=>{
if(Math.hypot(l.x-e.x,l.y-e.y)<(e.b?38:24)){
e.hp-=p.d;bm(l.x,l.y,'#0ff',5);ls.splice(li,1);
if(e.hp<=0){bm(e.x,e.y,e.b?'#f0f':'#fa0',e.b?28:15);cr+=e.b?250:60;kl++;qChk(e.b?'b':'k');ens.splice(ei,1);snd('b');ui();}
}
});
});
ens.forEach(e=>{
let dx=p.x-e.x,dy=p.y-e.y,ds=Math.hypot(dx,dy);
if(ds<500){e.a=Math.atan2(dy,dx);if(ds>95){e.x+=(dx/ds)*(e.b?1:1.5);e.y+=(dy/ds)*(e.b?1:1.5);}}
if(ds<260&&++e.cd>(e.b?55:85)){e.cd=0;els.push({x:e.x,y:e.y,vx:Math.cos(e.a)*6,vy:Math.sin(e.a)*6,d:e.b?20:10,l:50});}
});
els.forEach((l,i)=>{
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0){els.splice(i,1);return;}
if(Math.hypot(l.x-p.x,l.y-p.y)<22){
els.splice(i,1);bm(l.x,l.y,'#f60',6);snd('b');
if(p.sh>0){p.sh-=l.d;p.hit=12;}else p.hp-=l.d;
if(p.hp<=0){alert('Gemi patladı!');p.hp=p.mh;p.sh=p.ms;p.x=1000;p.y=1000;}
ui();
}
});
pts.forEach((pt,i)=>{pt.x+=pt.vx;pt.y+=pt.vy;pt.a-=.03;if(pt.a<=0)pts.splice(i,1);});
}
let cx=p.x-c.width/2,cy=p.y-c.height/2;
x.fillStyle='#040814';x.fillRect(0,0,c.width,c.height);
x.save();x.translate(-cx,-cy);
x.strokeStyle='#0af1';x.lineWidth=1;for(let i=0;i<=W;i+=200){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
x.strokeStyle='#0af6';x.lineWidth=4;x.strokeRect(0,0,W,H);
pl.forEach(o=>{x.fillStyle=o.c;x.beginPath();x.arc(o.x,o.y,o.r,0,6.28);x.fill();});
x.fillStyle='#fff';st.forEach(s=>x.fillRect(s.x,s.y,s.r,s.r));
crs.forEach(o=>{x.save();x.translate(o.x,o.y);x.rotate(tk*.04);x.fillStyle='#0fc';x.beginPath();x.moveTo(0,-8);x.lineTo(6,0);x.lineTo(0,8);x.lineTo(-6,0);x.closePath();x.fill();x.restore();});
ens.forEach(e=>{
let w=e.b?60:36;x.fillStyle='#300';x.fillRect(e.x-w/2,e.y-30,w,4);x.fillStyle=e.b?'#f0f':'#f33';x.fillRect(e.x-w/2,e.y-30,w*(e.hp/e.mh),4);
x.save();x.translate(e.x,e.y);x.rotate(e.a+1.57);if(e.b)x.scale(1.8,1.8);
x.fillStyle=e.b?'#508':'#711';x.strokeStyle=e.b?'#f8f':'#f66';x.beginPath();x.moveTo(0,-18);x.lineTo(16,8);x.lineTo(8,16);x.lineTo(0,8);x.lineTo(-8,16);x.lineTo(-16,8);x.closePath();x.fill();x.stroke();x.restore();
});
x.save();x.translate(p.x,p.y);
if(p.hit>0){p.hit--;x.strokeStyle='#0df';x.lineWidth=3;x.beginPath();x.arc(0,0,32,0,6.28);x.stroke();}
x.rotate(p.a+1.57);
let fl=(Math.hypot(p.vx,p.vy)>.2?14:6)+Math.sin(tk*.5)*4;
x.fillStyle='#0ff';x.beginPath();x.moveTo(-5,16);x.lineTo(0,16+fl);x.lineTo(5,16);x.fill();
x.fillStyle=p.s==='Goliath'?'#b80':(p.s==='Vengeance'?'#619':'#15a');
x.strokeStyle='#aef';x.lineWidth=1.5;
x.beginPath();x.moveTo(0,-26);x.lineTo(10,-6);x.lineTo(24,15);x.lineTo(7,19);x.lineTo(-7,19);x.lineTo(-24,15);x.lineTo(-10,-6);x.closePath();x.fill();x.stroke();
x.fillStyle='#0ff';x.beginPath();x.ellipse(0,-5,4,8,0,0,6.28);x.fill();x.restore();
x.strokeStyle='#8ff';x.lineWidth=3;ls.forEach(l=>{x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
x.strokeStyle='#fa0';els.forEach(l=>{x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
pts.forEach(pt=>{x.fillStyle=pt.c;x.globalAlpha=pt.a;x.fillRect(pt.x,pt.y,3,3);});x.globalAlpha=1;
x.restore();
let mx=c.width-110,my=10,ms=100;
x.fillStyle='#061226cc';x.fillRect(mx,my,ms,ms);x.strokeStyle='#0af';x.lineWidth=1.5;x.strokeRect(mx,my,ms,ms);
x.fillStyle='#0fc';crs.forEach(o=>x.fillRect(mx+o.x/W*ms,my+o.y/H*ms,2,2));
ens.forEach(e=>{x.fillStyle=e.b?'#f0f':'#f33';x.fillRect(mx+e.x/W*ms-1,my+e.y/H*ms-1,e.b?4:3,e.b?4:3);});
x.fillStyle='#0ff';x.fillRect(mx+p.x/W*ms-2,my+p.y/H*ms-2,4,4);
requestAnimationFrame(loop);
}
loop();
