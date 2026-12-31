const c=document.getElementById('c'),x=c.getContext('2d'),ac=new(window.AudioContext||window.webkitAudioContext)(),W=2000,H=2000;
c.width=innerWidth;c.height=innerHeight;

// GEMİLER: fiyat, hız, can, hasar çarpanı, ek kalkan, atış aralığı (küçük = hızlı), namlu sayısı, boy
const SHIPS={
RUMX:{lv:1,price:0,   sp:4.2,mh:100,dm:1,  sb:0,  cd:18,gun:1,size:72, info:'Dengeli başlangıç gemisi'},
GULX:{lv:3,price:500, sp:6,  mh:130,dm:1.2,sb:20, cd:14,gun:2,size:76, info:'En hızlı avcı'},
SAMX:{lv:6,price:1500,sp:5.2,mh:200,dm:1.5,sb:50, cd:15,gun:2,size:82, info:'Güçlü savaş uçağı'},
NAZX:{lv:10,price:4000,sp:4.4,mh:320,dm:2,  sb:100,cd:16,gun:3,size:90, info:'Ağır silahlı'},
SERX:{lv:15,price:9000,sp:3.8,mh:500,dm:2.6,sb:200,cd:20,gun:4,size:110,info:'Dev zırhlı'}
};
// DÜŞMANLAR: lv=çıktığı seviye, hp=can, v=hız, range=durduğu mesafe, d=mermi hasarı, cd=atış aralığı,
// bv=mermi hızı, fan=atış açıları, size=boy, cr/xp=ödül
const FOES={
korsan:      {name:'Korsan',       lv:1,hp:45, v:1.5,range:170,d:10,cd:85, bv:6.5,fan:[0],     size:64, cr:60, xp:20,col:'#f55'},
ksenomanta:  {name:'Ksenomanta',   lv:3,hp:40, v:2.6,range:110,d:7, cd:55, bv:7,  fan:[0],     size:72, cr:80, xp:30,col:'#b7f'},
aegiskuantum:{name:'Aegis Kuantum',lv:6,hp:130,v:1.1,range:300,d:22,cd:120,bv:10, fan:[0],     size:88, cr:160,xp:55,col:'#8ef'},
vexboss:     {name:'VEX',     boss:true,lv:1,hp:450,v:.8, range:240,d:12,cd:80, bv:5,  fan:[0,.785,1.571,2.356,3.142,3.927,4.712,5.498],size:160,cr:350, xp:180,col:'#fb3'},
azkharboss:  {name:'AZKHAR',  boss:true,lv:8,hp:700,v:1.3,range:200,d:16,cd:60, bv:7.5,fan:[-.4,-.2,0,.2,.4],size:190,cr:600, xp:300,col:'#f4a'},
// Nebula Bölgesi
nebulanpc:{name:'Nebula Avcısı',lv:6,hp:60,v:1.8,range:180,d:14,cd:70,bv:7.5,fan:[0],size:92,cr:90,xp:30,col:'#9df'},
nebulaprizma:{name:'Nebula Prizma',lv:6,hp:90,v:1.3,range:260,d:20,cd:95,bv:9,fan:[-.08,.08],size:96,cr:130,xp:45,col:'#c9f'},
nebulabuzul:{name:'Nebula Buzul',lv:6,hp:170,v:0.8,range:210,d:24,cd:110,bv:5.5,fan:[-.3,0,.3],size:100,cr:190,xp:65,col:'#cff'},
nebulaboss:{name:'BUZ EJDERİ',boss:true,lv:6,hp:750,v:1.2,range:230,d:20,cd:70,bv:7,fan:[-.5,-.25,0,.25,.5],size:200,cr:600,xp:300,col:'#8cf'},
nebulaboss2:{name:'NEBULA KOMUTANI',boss:true,lv:6,hp:620,v:1.9,range:190,d:17,cd:40,bv:9,fan:[-.12,0,.12],size:170,cr:550,xp:280,col:'#eef'},
// Kızıl Uçurum
kizilizci:{name:'Kızıl İzci',lv:12,hp:70,v:2.7,range:140,d:14,cd:45,bv:8,fan:[0],size:84,cr:140,xp:45,col:'#fd4'},
kizilnpc:{name:'Kızıl Muhafız',lv:12,hp:140,v:1.1,range:200,d:20,cd:90,bv:7,fan:[-.1,.1],size:92,cr:200,xp:70,col:'#fa5'},
kizil2:{name:'Kızıl Halka',lv:12,hp:160,v:1,range:250,d:22,cd:120,bv:6,fan:[0,1.571,3.142,4.712],size:104,cr:240,xp:80,col:'#f96'},
kiziltonton:{name:'Kızıl Tonton',lv:12,hp:240,v:0.7,range:280,d:30,cd:130,bv:8,fan:[-.15,0,.15],size:120,cr:320,xp:110,col:'#f66'},
kizilboss:{name:'KIZIL AKREP',boss:true,lv:12,hp:1100,v:1.4,range:210,d:28,cd:65,bv:8,fan:[-.6,-.3,0,.3,.6],size:210,cr:1200,xp:500,col:'#f42'}
};
const DAYANIKLILIK=2.5; // düşman canı çarpanı: büyütürsen daha zor ölürler
const foeImg={};
// Saydam boşlukları kırpıp görseli küçültür (daha net ve hızlı çizim)
function trim(img){
const w=384,h=Math.round(img.naturalHeight*w/img.naturalWidth),cv=document.createElement('canvas');cv.width=w;cv.height=h;
const g=cv.getContext('2d');g.drawImage(img,0,0,w,h);
const a=g.getImageData(0,0,w,h).data;let x0=w,y0=h,x1=0,y1=0;
for(let i=0;i<w*h;i++)if(a[i*4+3]>20){let X=i%w,Y=(i/w)|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;
out.getContext('2d').drawImage(cv,x0,y0,out.width,out.height,0,0,out.width,out.height);
return out;
}
Object.keys(FOES).forEach(n=>{const i=new Image();i.onload=()=>{foeImg[n]=trim(i);};i.src=n+'.png';});
function drawFoe(e){
const t=FOES[e.type],s=foeImg[e.type],y=e.y-t.size*.5-8,w=e.b?100:48;
if(s){const hh=t.size*s.height/s.width;x.save();x.translate(e.x,e.y);x.rotate(e.a);x.drawImage(s,-t.size/2,-hh/2,t.size,hh);x.restore();}
else{x.fillStyle=t.col;x.beginPath();x.arc(e.x,e.y,e.r,0,6.28);x.fill();}
x.fillStyle='#300';x.fillRect(e.x-w/2,y,w,e.b?6:4);x.fillStyle=t.col;x.fillRect(e.x-w/2,y,w*Math.max(0,e.hp/e.mh),e.b?6:4);
x.textAlign='center';x.font=(e.b?'bold 13px':'10px')+' sans-serif';x.fillText(t.name,e.x,y-4);
}

// Gemi görsellerinin siyah arka planını siler ve boşlukları kırpar
function clean(img){
const w=448,h=Math.round(img.naturalHeight*w/img.naturalWidth),cv=document.createElement('canvas');cv.width=w;cv.height=h;
const g=cv.getContext('2d');g.drawImage(img,0,0,w,h);
const d=g.getImageData(0,0,w,h),a=d.data,seen=new Uint8Array(w*h),q=[];
const add=i=>{if(!seen[i]&&Math.max(a[i*4],a[i*4+1],a[i*4+2])<14){seen[i]=1;q.push(i);}};
for(let i=0;i<w;i++){add(i);add((h-1)*w+i);}
for(let j=0;j<h;j++){add(j*w);add(j*w+w-1);}
while(q.length){let i=q.pop();a[i*4+3]=0;if(i%w>0)add(i-1);if(i%w<w-1)add(i+1);if(i>=w)add(i-w);if(i<w*(h-1))add(i+w);}
let x0=w,y0=h,x1=0,y1=0;
for(let i=0;i<w*h;i++)if(a[i*4+3]){let X=i%w,Y=(i/w)|0;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);}
g.putImageData(d,0,0);
const out=document.createElement('canvas');out.width=x1-x0+1;out.height=y1-y0+1;
out.getContext('2d').drawImage(cv,x0,y0,out.width,out.height,0,0,out.width,out.height);
return out;
}
const sprites={};
Object.keys(SHIPS).forEach(n=>{
const i=new Image();
i.onload=()=>{sprites[n]=clean(i);const t=document.getElementById('img'+n);if(t)t.src=sprites[n].toDataURL();};
i.src=n+'.png'; // dosya adı büyük harfli olmalı
});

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
// Eski kayıtlardaki gemi adlarını yenilerine çevir
const OLD={Phoenix:'RUMX',Vengeance:'SERX',Goliath:'NAZX',ALIX:'NAZX'};
let owned=[...new Set(['RUMX',...(sv.own||[]),sv.s||'RUMX'].map(n=>OLD[n]||n))].filter(n=>SHIPS[n]);
let cur=OLD[sv.s]||sv.s;if(!SHIPS[cur])cur='RUMX';
let p={x:1000,y:1000,vx:0,vy:0,a:0,ta:0,s:cur,d:sv.d||15,ms:sv.ms||50,hit:0};
// SEVİYE SİSTEMİ: L. seviyeye ulaşmak için toplam 50*L*(L-1) XP gerekir
let xp=sv.xp!==undefined?sv.xp:(sv.kl||0)*20; // eski leşlerin XP'si sayılır
const xpFor=l=>50*l*(l-1);
const level=()=>Math.floor((1+Math.sqrt(1+xp/12.5))/2);
const guc=()=>1+(level()-1)*.03; // her seviye +%3 hasar
p.sp=SHIPS[cur].sp;p.mh=SHIPS[cur].mh;p.hp=p.mh;
const maxSh=()=>p.ms+SHIPS[p.s].sb;
p.sh=maxSh();
let cr=sv.cr||0,kl=sv.kl||0,qi=sv.qi||0,qp=sv.qp||0,pause=false,ls=[],els=[],ens=[],crs=[],pts=[],jId=null,tk=0,locked=null;
let qs=[{t:'Kristal Topla',tp:'c',m:5,r:100},{t:'Düşman Yok Et',tp:'k',m:3,r:150},{t:'Kristal Topla',tp:'c',m:10,r:200},{t:'Boss Avla',tp:'b',m:1,r:350}];
let st=Array.from({length:220},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+.4,c:Math.random()>.7?'#8cf':'#fff',a:Math.random()}));
// HARİTALAR: lv=giriş seviyesi, foes/bosses=düşmanlar, hp/dmg/odul=çarpanlar, portals=[x,y,hedef harita]
const MAPS=[
{name:'Anadolu Sektörü',lv:1,bg:'#02050d',grid:'rgba(0,170,255,0.06)',foes:['korsan','ksenomanta','aegiskuantum'],bosses:['vexboss','azkharboss'],hp:1,dmg:1,odul:1,
portals:[[1850,1000,1]],
planets:[{x:420,y:420,r:95,c1:'#2e6bc6',c2:'#08162e',ring:true},{x:1550,y:580,r:130,c1:'#7a2896',c2:'#180521'},{x:880,y:1620,r:105,c1:'#1d7a68',c2:'#051c17',ring:true}]},
{name:'Nebula Bölgesi',lv:6,bg:'#0c0418',grid:'rgba(190,90,255,0.08)',foes:['nebulanpc','nebulaprizma','nebulabuzul'],bosses:['nebulaboss','nebulaboss2'],hp:1.3,dmg:1.3,odul:1.6,
portals:[[150,1000,0],[1000,150,2]],
planets:[{x:600,y:500,r:170,c1:'#b0369a',c2:'#21051d',ring:true},{x:1500,y:1400,r:120,c1:'#4a45c0',c2:'#0a0826'},{x:450,y:1650,r:70,c1:'#d06a9a',c2:'#2a0815'}]},
{name:'Kızıl Uçurum',lv:12,bg:'#140303',grid:'rgba(255,80,60,0.08)',foes:['kizilizci','kizilnpc','kizil2','kiziltonton'],bosses:['kizilboss'],hp:1.8,dmg:1.8,odul:2.5,
portals:[[1000,1850,1]],
planets:[{x:1000,y:700,r:220,c1:'#c0391b',c2:'#1c0402'},{x:300,y:1400,r:90,c1:'#e08a20',c2:'#271003',ring:true},{x:1700,y:400,r:75,c1:'#8a2020',c2:'#170303'}]}
];
let harita=MAPS[sv.map]?sv.map:0,portalBekle=90;


function save(){localStorage.setItem('to_save',JSON.stringify({map:harita,xp:xp,own:owned,s:p.s,d:p.d,ms:p.ms,cr:cr,kl:kl,qi:qi,qp:qp}));}
function qChk(tp){
let q=qs[qi%qs.length];if(tp&&q.tp===tp&&++qp>=q.m){cr+=q.r;qi++;qp=0;snd('c');}
let nq=qs[qi%qs.length];qT.innerText=nq.m+' '+nq.t;qP.innerText=qp;qM.innerText=nq.m;qR.innerText=nq.r;save();
}
function ui(){sN.innerText=p.s;document.getElementById('cr').innerText=cr;document.getElementById('kl').innerText=kl;sh.innerText=Math.floor(p.sh);hp.innerText=Math.floor(p.hp);dL.innerText=p.d;sL.innerText=p.ms;}

let firing=false,cool=0,shake=0,lastHit=999,msg='',msgT=0,txt=[];
function say(m){msg=m;msgT=150;}
function tog(){firing=false;jId=null;p.vx=0;p.vy=0;jS.style.transform='translate3d(0,0,0)';pause=!pause;if(pause)hangar();mod.style.display=pause?'block':'none';snd('c');}
function hangar(){
let ships=document.getElementById('ships');
if(!ships){ // telefonda eski index.html kaldıysa listeyi kendimiz ekleriz
mod.querySelectorAll('.r').forEach(r=>{if(r.innerHTML.includes('ship('))r.remove();});
ships=document.createElement('div');ships.id='ships';mod.querySelector('h3').after(ships);
mod.style.maxHeight='85vh';mod.style.overflowY='auto';mod.style.touchAction='pan-y';
}
ships.innerHTML=Object.entries(SHIPS).map(([n,v])=>{
let has=owned.includes(n),kilit=!has&&level()<v.lv,label=n===p.s?'Kullanımda':(has?'Seç':(kilit?'Seviye '+v.lv:v.price+' Cr'));
return `<div class="r"><img id="img${n}" width="56" src="${sprites[n]?sprites[n].toDataURL():n+'.png'}" alt=""><span><b>${n}</b> ${v.info}<small>Can ${v.mh} · Hız ${v.sp} · Hasar x${v.dm}</small></span><button class="${n===p.s||kilit?'on':(has?'own':'buy')}" onclick="ship('${n}')">${label}</button></div>`;
}).join('');
}
// Alınan gemiler arasında ücretsiz geçiş yapılır
function ship(n){
if(n===p.s)return;
if(!owned.includes(n)){
if(level()<SHIPS[n].lv){say('Seviye '+SHIPS[n].lv+' gerekli');tog();return;}
if(cr<SHIPS[n].price){say('Yetersiz kredi');tog();return;}
cr-=SHIPS[n].price;owned.push(n);
}
let oran=p.hp/p.mh; // gemi değiştirmek bedava tamir olmasın
p.s=n;p.sp=SHIPS[n].sp;p.mh=SHIPS[n].mh;p.hp=p.mh*oran;p.sh=Math.min(p.sh,maxSh());
snd('c');save();ui();hangar();
}
qChk();ui();
function upg(t){
if(t==='d'&&cr>=100){cr-=100;p.d+=10;snd('c');}
if(t==='s'&&cr>=100){cr-=100;p.ms+=30;p.sh=maxSh();snd('c');}
if(t==='r'&&cr>=50){cr-=50;p.hp=p.mh;p.sh=maxSh();snd('c');}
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

// Savaş: basılı tut = otomatik ateş, düşmana dokun = kilitlen
const dist=e=>Math.hypot(e.x-p.x,e.y-p.y);
function shoot(){
if(!locked||!ens.includes(locked)){
let near=ens.filter(e=>dist(e)<460).sort((a,b)=>dist(a)-dist(b))[0];
if(!near)return;locked=near;
}
if(dist(locked)>520)return;
let want=Math.atan2(locked.y-p.y,locked.x-p.x);
if(Math.abs(angDiff(p.a,want))>0.15)return; // burun hedefe dönmeden ateş yok
const v=SHIPS[p.s];
let a=p.a,pa=a+Math.PI/2,nose=v.size/2,crit=Math.random()<.12;
let dmg=p.d*v.dm*guc()*(crit?2:1)/v.gun;
for(let i=0;i<v.gun;i++){
let o=(i-(v.gun-1)/2)*5;
ls.push({x:p.x+Math.cos(a)*nose+Math.cos(pa)*o,y:p.y+Math.sin(a)*nose+Math.sin(pa)*o,vx:Math.cos(a)*14,vy:Math.sin(a)*14,l:45,t:locked,d:dmg,crit:crit});
}
cool=v.cd;
snd('l');
}
fBtn.ontouchstart=e=>{e.preventDefault();if(!pause)firing=true;};
fBtn.ontouchend=fBtn.ontouchcancel=()=>{firing=false;};
c.addEventListener('touchstart',e=>{
if(pause)return;
for(let t of e.changedTouches){
let wx=t.clientX+p.x-c.width/2,wy=t.clientY+p.y-c.height/2;
let hit=ens.find(en=>Math.hypot(en.x-wx,en.y-wy)<en.r+14);
if(hit){locked=hit;snd('c');}
}
});

function angDiff(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
function lerpAngle(a,b,t){
return a+angDiff(a,b)*t;
}

function bm(bx,by,col,n){for(let i=0;i<n;i++){let a=Math.random()*6.28,s=Math.random()*4.5+1;pts.push({x:bx,y:by,vx:Math.cos(a)*s,vy:Math.sin(a)*s,c:col,a:1,r:Math.random()*3+1.5});}}

function spawn(){
if(ens.length<12){
const M=MAPS[harita];
const L=level();
const want=qs[qi%qs.length].tp==='b'||(kl>0&&kl%5===0);
const boss=want&&!ens.some(e=>e.b);
const list=(boss?M.bosses:M.foes).filter(k=>L>=FOES[k].lv||(boss&&M.bosses.length===1));
const type=list[Math.floor(Math.random()*list.length)],t=FOES[type];
let ex,ey;do{ex=Math.random()*W;ey=Math.random()*H;}while(Math.hypot(ex-p.x,ey-p.y)<550);
// Güçlendikçe düşman da dayanıklılaşır (yükseltmeler yine avantaj sağlar)
const can=Math.round(t.hp*DAYANIKLILIK*(1+(L-1)*.08)*Math.pow(p.d*SHIPS[p.s].dm/15,.75)*M.hp);
ens.push({type:type,x:ex,y:ey,hp:can,mh:can,a:0,cd:0,b:boss,r:t.size*.36,dk:M.dmg,odul:M.odul});
if(boss)say(t.name+' GELDİ!');
}
if(crs.length<25)crs.push({x:Math.random()*W,y:Math.random()*H});
}
setInterval(()=>{if(!pause)spawn();},1800);

function portalKontrol(){
if(portalBekle>0){portalBekle--;return;}
const g=MAPS[harita].portals.find(q=>Math.hypot(p.x-q[0],p.y-q[1])<55);
if(!g)return;
const hedef=g[2],M=MAPS[hedef];
if(level()<M.lv){say(M.name+': Seviye '+M.lv+' gerekli');portalBekle=150;return;}
// hedef haritada geri dönüş portalının yanında, merkeze doğru belir
const d=M.portals.find(q=>q[2]===harita),a=Math.atan2(H/2-d[1],W/2-d[0]);
harita=hedef;p.x=d[0]+Math.cos(a)*150;p.y=d[1]+Math.sin(a)*150;
ens=[];crs=[];els=[];ls=[];pts=[];txt=[];locked=null;portalBekle=90;
for(let i=0;i<7;i++)spawn();
say(M.name);snd('c');save();
}

function drawShip(){
const s=sprites[p.s],len=SHIPS[p.s].size;if(!s)return;
const hh=len*s.height/s.width;
x.save();x.translate(p.x,p.y);x.rotate(p.a);x.drawImage(s,-len/2,-hh/2,len,hh);x.restore();
}

function gainXp(n){
const eski=level();xp+=n;
if(level()>eski){
cr+=level()*100;p.hp=p.mh;p.sh=maxSh();
say('SEVİYE '+level()+'! +'+level()*100+' Cr');snd('c');bm(p.x,p.y,'#fd0',40);
}
save();ui();
}
function damage(e,d,crit){
e.hp-=d;
txt.push({x:e.x+(Math.random()-.5)*30,y:e.y-30,s:Math.round(d),c:crit?'#fd0':'#fff',a:1});
if(e.hp<=0){
if(locked===e)locked=null;bm(e.x,e.y,FOES[e.type].col,e.b?35:18);shake=e.b?18:6;
cr+=Math.round(FOES[e.type].cr*(e.odul||1));kl++;gainXp(Math.round(FOES[e.type].xp*(e.odul||1)));qChk(e.b?'b':'k');ens.splice(ens.indexOf(e),1);snd('b');ui();
}
}

// ÖZEL YETENEKLER (süreler saniye x 60)
const SK={
rocket:{t:'ROKET',col:'#e70',cd:8*60,left:0,bottom:114},
guard:{t:'KALKAN',col:'#07c',cd:20*60,left:0,bottom:174},
boost:{t:'HIZ',col:'#093',cd:15*60,left:0,bottom:234}
};
let guardT=0,boostT=0;
function useSkill(k){
const s=SK[k];if(pause||s.left>0)return;
if(k==='rocket'){
let t=locked&&ens.includes(locked)&&dist(locked)<600?locked:ens.filter(e=>dist(e)<600).sort((a,b)=>dist(a)-dist(b))[0];
if(!t){say('Menzilde düşman yok');return;}
locked=t;
ls.push({x:p.x,y:p.y,vx:Math.cos(p.a)*9,vy:Math.sin(p.a)*9,l:110,t:t,d:p.d*SHIPS[p.s].dm*guc()*5,crit:true,rocket:true});
}
if(k==='guard')guardT=4*60;
if(k==='boost')boostT=3*60;
s.left=s.cd;snd('l');
}
Object.entries(SK).forEach(([k,s])=>{
const b=document.createElement('button');
b.style.cssText=`position:fixed;right:37px;bottom:${s.bottom}px;z-index:9;width:54px;height:54px;border-radius:50%;background:${s.col};border:2px solid #fff8;color:#fff;font-weight:bold;font-size:10px;padding:0`;
b.textContent=s.t;
b.ontouchstart=e=>{e.preventDefault();useSkill(k);};
document.body.insertBefore(b,document.getElementById('mod'));
s.el=b;
});
function skillTick(){
if(guardT>0)guardT--;
if(boostT>0)boostT--;
Object.values(SK).forEach(s=>{
if(s.left>0)s.left--;
const label=s.left>0?Math.ceil(s.left/60)+' sn':s.t;
if(s.el.textContent!==label){s.el.textContent=label;s.el.style.opacity=s.left>0?.4:1;}
});
}

function update(){
tk++;
if(pause)return;
lastHit++;
skillTick();
portalKontrol();
if(lastHit>180&&p.sh<maxSh()){p.sh=Math.min(maxSh(),p.sh+maxSh()*.003);ui();}
if(locked&&(!ens.includes(locked)||dist(locked)>550))locked=null;
if(cool>0)cool--;
if(firing&&cool<=0)shoot();
// Ateş ederken hareket yönü ne olursa olsun burun hedefe bakar
if(firing&&!locked)locked=ens.filter(e=>dist(e)<460).sort((a,b)=>dist(a)-dist(b))[0]||null;
if(firing&&locked)p.ta=Math.atan2(locked.y-p.y,locked.x-p.x);
p.a=lerpAngle(p.a,p.ta,firing&&locked?0.35:0.18);
const hiz=boostT>0?1.8:1;
p.x=Math.max(35,Math.min(W-35,p.x+p.vx*hiz));p.y=Math.max(35,Math.min(H-35,p.y+p.vy*hiz));
if(Math.hypot(p.vx,p.vy)>.4&&tk%2===0){
let bx=p.x-Math.cos(p.a)*SHIPS[p.s].size*.45,by=p.y-Math.sin(p.a)*SHIPS[p.s].size*.45;
pts.push({x:bx+(Math.random()-.5)*4,y:by+(Math.random()-.5)*4,vx:-p.vx*.2,vy:-p.vy*.2,c:'#00e5ff',a:.7,r:2.8});
}
crs=crs.filter(o=>{
if(Math.hypot(p.x-o.x,p.y-o.y)>=34)return true;
bm(o.x,o.y,'#0fc',8);cr+=15;snd('c');gainXp(5);qChk('c');ui();return false;
});
ls=ls.filter(l=>{
if(l.t&&ens.includes(l.t)){let a=Math.atan2(l.t.y-l.y,l.t.x-l.x),v=l.rocket?9:14;l.vx=Math.cos(a)*v;l.vy=Math.sin(a)*v;}
if(l.rocket)pts.push({x:l.x,y:l.y,vx:(Math.random()-.5),vy:(Math.random()-.5),c:'#f80',a:.8,r:3});
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0)return false;
let e=ens.find(e=>Math.hypot(l.x-e.x,l.y-e.y)<e.r);
if(!e)return true;
if(l.rocket){
bm(l.x,l.y,'#fa0',30);shake=10;snd('b');
ens.filter(o=>o!==e&&Math.hypot(o.x-l.x,o.y-l.y)<110).forEach(o=>damage(o,l.d/2,false));
}else bm(l.x,l.y,'#0ff',5);
damage(e,l.d,l.crit);
return false;
});
ens.forEach(e=>{
let dx=p.x-e.x,dy=p.y-e.y,ds=Math.hypot(dx,dy)||1;
const t=FOES[e.type];
if(ds<560){
e.a=lerpAngle(e.a,Math.atan2(dy,dx),0.12);
let m=ds>t.range+30?1:(ds<t.range-30?-1:0),side=m===0?.7:0;
e.x+=(dx/ds)*t.v*m-(dy/ds)*t.v*side;e.y+=(dy/ds)*t.v*m+(dx/ds)*t.v*side;
}
if(ds<t.range+140&&++e.cd>t.cd){
e.cd=0;
t.fan.forEach(o=>els.push({x:e.x+Math.cos(e.a+o)*e.r,y:e.y+Math.sin(e.a+o)*e.r,vx:Math.cos(e.a+o)*t.bv,vy:Math.sin(e.a+o)*t.bv,d:Math.round(t.d*(e.dk||1)),l:Math.round((t.range+200)/t.bv),col:t.col}));
}
});
els=els.filter(l=>{
l.x+=l.vx;l.y+=l.vy;if(--l.l<=0)return false;
if(Math.hypot(l.x-p.x,l.y-p.y)>=26)return true;
if(guardT>0){bm(l.x,l.y,'#0df',4);return false;}
bm(l.x,l.y,'#f60',6);snd('b');lastHit=0;shake=5;
let soak=Math.min(p.sh,l.d);p.sh-=soak;p.hp-=l.d-soak;
txt.push({x:p.x+(Math.random()-.5)*30,y:p.y-34,s:'-'+l.d,c:soak>0?'#0df':'#f44',a:1});
if(soak>0)p.hit=12;
ui();return false;
});
if(p.hp<=0){
guardT=boostT=0;
bm(p.x,p.y,'#f80',40);p.hp=p.mh;p.sh=maxSh();p.x=1000;p.y=1000;locked=null;els=[];
ens=ens.filter(e=>dist(e)>550);say('GEMİN İMHA EDİLDİ - Üsse döndün');ui();
}
pts=pts.filter(pt=>{pt.x+=pt.vx;pt.y+=pt.vy;pt.a-=.03;return pt.a>0;});
txt=txt.filter(t=>{t.y-=.8;t.a-=.025;return t.a>0;});
}

let last=0,acc=0;
function loop(now=0){
acc+=Math.min(now-last,100);last=now;
while(acc>=1000/60){update();acc-=1000/60;}

let cx=p.x-c.width/2,cy=p.y-c.height/2;
x.fillStyle=MAPS[harita].bg;x.fillRect(0,0,c.width,c.height);
x.save();x.translate(-cx,-cy);
if(shake>.5){x.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.85;}

x.strokeStyle=MAPS[harita].grid;x.lineWidth=1;
for(let i=0;i<=W;i+=200){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(W,i);x.stroke();}
x.strokeStyle='rgba(0,200,255,0.4)';x.lineWidth=4;x.strokeRect(0,0,W,H);

MAPS[harita].planets.forEach(o=>{
let pg=x.createRadialGradient(o.x-o.r*.3,o.y-o.r*.3,10,o.x,o.y,o.r*1.25);
pg.addColorStop(0,o.c1);pg.addColorStop(.75,o.c2);pg.addColorStop(1,'transparent');
x.fillStyle=pg;x.beginPath();x.arc(o.x,o.y,o.r*1.25,0,6.28);x.fill();
if(o.ring){x.save();x.translate(o.x,o.y);x.rotate(-.4);x.strokeStyle='rgba(150,210,255,0.22)';x.lineWidth=8;x.beginPath();x.ellipse(0,0,o.r*1.7,o.r*.35,0,0,6.28);x.stroke();x.restore();}
});

st.forEach(s=>{x.fillStyle=s.c;x.globalAlpha=.3+Math.abs(Math.sin(tk*.02+s.a*9))*.7;x.fillRect(s.x,s.y,s.r,s.r);});x.globalAlpha=1;

MAPS[harita].portals.forEach(([px,py,hd])=>{
const acik=level()>=MAPS[hd].lv,col=acik?'#0ff':'#f55';
x.save();x.translate(px,py);
const g=x.createRadialGradient(0,0,5,0,0,60);g.addColorStop(0,col);g.addColorStop(1,'transparent');
x.globalAlpha=.45;x.fillStyle=g;x.beginPath();x.arc(0,0,60,0,6.28);x.fill();x.globalAlpha=1;
x.strokeStyle=col;x.lineWidth=4;
[[46,1],[34,-1.5],[22,2]].forEach(([r,h])=>{x.save();x.rotate(tk*.02*h);x.setLineDash([r*.9,r*.5]);x.beginPath();x.arc(0,0,r,0,6.28);x.stroke();x.restore();});
x.textAlign='center';x.fillStyle='#fff';x.font='bold 12px sans-serif';x.fillText(MAPS[hd].name,0,-68);
if(!acik){x.fillStyle=col;x.fillText('Seviye '+MAPS[hd].lv,0,-54);}
x.restore();
});

crs.forEach(o=>{
x.save();x.translate(o.x,o.y);x.rotate(tk*.04);
x.fillStyle='#00ffcc';x.shadowBlur=12;x.shadowColor='#00ffcc';
x.beginPath();x.moveTo(0,-9);x.lineTo(7,0);x.lineTo(0,9);x.lineTo(-7,0);x.closePath();x.fill();x.restore();
});

// Kilitli Hedef Halkası (DarkOrbit Tarzı)
if(locked){
x.save();x.translate(locked.x,locked.y);x.rotate(tk*.03);
x.strokeStyle='#ff3333';x.lineWidth=2;x.setLineDash([10,6]);
x.beginPath();x.arc(0,0,locked.r+10,0,6.28);x.stroke();
x.restore();
}

ens.forEach(drawFoe);

drawShip();
if(guardT>0){x.strokeStyle='#0df';x.lineWidth=4;x.fillStyle='rgba(0,200,255,.15)';x.beginPath();x.arc(p.x,p.y,SHIPS[p.s].size*.65,0,6.28);x.fill();x.stroke();}

if(p.hit>0){p.hit--;x.strokeStyle=`rgba(0,220,255,${p.hit/12})`;x.lineWidth=3;x.beginPath();x.arc(p.x,p.y,SHIPS[p.s].size*.6,0,6.28);x.stroke();}

// Geminin üstünde kalkan (mavi) ve can (yeşil) çubukları
[[p.sh/maxSh(),'#0df',-SHIPS[p.s].size*.6-10],[p.hp/p.mh,'#0f8',-SHIPS[p.s].size*.6-4]].forEach(([k,col,dy])=>{
x.fillStyle='#123';x.fillRect(p.x-30,p.y+dy,60,4);x.fillStyle=col;x.fillRect(p.x-30,p.y+dy,60*Math.max(0,k),4);});

x.shadowBlur=10;x.shadowColor='#0ff';x.strokeStyle='#aff';x.lineWidth=3;
ls.forEach(l=>{x.strokeStyle=l.rocket?'#fb0':'#aff';x.lineWidth=l.rocket?7:3;x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
x.lineWidth=3;
x.shadowColor='#f50';x.strokeStyle='#fa0';
els.forEach(l=>{x.strokeStyle=x.shadowColor=l.col||'#fa0';x.beginPath();x.moveTo(l.x,l.y);x.lineTo(l.x-l.vx*2,l.y-l.vy*2);x.stroke();});
x.shadowBlur=0;

pts.forEach(pt=>{x.fillStyle=pt.c;x.globalAlpha=pt.a;x.beginPath();x.arc(pt.x,pt.y,pt.r,0,6.28);x.fill();});x.globalAlpha=1;
x.textAlign='center';x.font='bold 14px sans-serif';
txt.forEach(t=>{x.globalAlpha=t.a;x.fillStyle=t.c;x.fillText(t.s,t.x,t.y);});x.globalAlpha=1;
x.restore();
if(msgT>0){msgT--;x.textAlign='center';x.font='bold 18px sans-serif';x.fillStyle='#fd0';x.fillText(msg,c.width/2,c.height*.3);}

const L=level(),oran=(xp-xpFor(L))/(xpFor(L+1)-xpFor(L));
x.fillStyle='#061226dd';x.fillRect(10,80,190,18);x.fillStyle='#a6f';x.fillRect(10,80,190*oran,18);
x.fillStyle='#fff';x.font='bold 11px sans-serif';x.textAlign='center';x.fillText('Seviye '+L+'  ·  '+(xp-xpFor(L))+'/'+(100*L)+' XP',105,93);

x.textAlign='left';x.fillStyle='#9cf';x.font='bold 11px sans-serif';x.fillText(MAPS[harita].name,12,112);

let mx=c.width-110,my=10,ms=100;
x.fillStyle='#061226dd';x.fillRect(mx,my,ms,ms);x.strokeStyle='#0af';x.lineWidth=1.5;x.strokeRect(mx,my,ms,ms);
x.fillStyle='#fff';MAPS[harita].portals.forEach(q=>x.fillRect(mx+q[0]/W*ms-3,my+q[1]/H*ms-3,6,6));
x.fillStyle='#0fc';crs.forEach(o=>x.fillRect(mx+o.x/W*ms,my+o.y/H*ms,2,2));
ens.forEach(e=>{x.fillStyle=e.b?'#f0f':'#f33';x.fillRect(mx+e.x/W*ms-1,my+e.y/H*ms-1,e.b?4:3,e.b?4:3);});
x.fillStyle='#0ff';x.fillRect(mx+p.x/W*ms-2,my+p.y/H*ms-2,4,4);
requestAnimationFrame(loop);
}
loop();

