addEventListener('DOMContentLoaded',()=>{
 if(!window.THREE)return;
 const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const profil=[[.13,-.1],[.33,-.1],[.36,-.07],[.74,-.07],[.79,-.14],[.96,-.14],[1,-.1],[1,.1],[.96,.14],[.79,.14],[.74,.07],[.36,.07],[.33,.1],[.13,.1]].map(p=>new T.Vector2(...p));
 function lettres(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d');x.fillStyle='#ffd60a';x.fillRect(0,0,1024,1024);x.fillStyle='#000';x.font='800 118px Archivo, Arial';x.textAlign='center';x.textBaseline='middle';
  const R=386;for(const [mot,a0] of [['COACH',-Math.PI/2],['NEIRAM',Math.PI/2]]){const pas=.27;[...mot].forEach((l,i)=>{const a=a0+(i-(mot.length-1)/2)*pas;x.save();x.translate(512+R*Math.cos(a),512+R*Math.sin(a));x.rotate(a+Math.PI/2);x.fillText(l,0,0);x.restore()})}
  const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
 function scene(cv,o){
  let r;try{r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){cv.hidden=true;return}
  r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=T.sRGBEncoding;
  const s=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.1,50);
  // studio : trois panneaux lumineux qui se reflètent dans l'acier
  const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(20,20,20),new T.MeshBasicMaterial({color:0x2a2a2e,side:T.BackSide})));
  for(const [w,h,x,y,z,k] of [[9,3,0,9,2,9],[3,9,-9,2,3,5],[3,8,9,0,5,4]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
  const pm=new T.PMREMGenerator(r);s.environment=pm.fromScene(e,.03).texture;
  const l=new T.DirectionalLight(0xffffff,.75);l.position.set(-3,6,6);s.add(l);
  const acier=new T.MeshStandardMaterial({color:0xd4d6da,metalness:1,roughness:.22}),gomme=new T.MeshStandardMaterial({color:0x0b0b0d,roughness:.42,metalness:0,envMapIntensity:.55}),face=new T.MeshStandardMaterial({map:lettres(),roughness:.7,envMapIntensity:.42});
  const g=new T.Group();s.add(g);
  const cyl=(rad,len,x,m)=>{const c=new T.Mesh(new T.CylinderGeometry(rad,rad,len,48),m);c.rotation.z=Math.PI/2;c.position.x=x;g.add(c)};
  cyl(.055,2.5,0,acier);for(const d of [-1,1]){cyl(.17,.12,d*1.18,acier);cyl(.115,1.3,d*1.85,acier);cyl(.125,.05,d*2.5,gomme)}
  const paires=[];for(let i=0;i<3;i++){const t=[1,.88,.76][i],pr=[-1,1].map(d=>{const p=new T.Group(),m=new T.Mesh(new T.LatheGeometry(profil,96),gomme);m.rotation.z=Math.PI/2;p.add(m);
    for(const f of [-1,1]){const a=new T.Mesh(new T.RingGeometry(.35,.755,96),face);a.rotation.y=f*Math.PI/2;a.position.x=f*.078;p.add(a);const h=new T.Mesh(new T.RingGeometry(.12,.31,64),acier);h.rotation.y=f*Math.PI/2;h.position.x=f*.104;p.add(h)}
    p.scale.set(1,t,t);p.rotation.x=i*.5;g.add(p);return p});paires.push({pr,x:1.39+i*.295,v:0})}
  let W=0,H=0,vu=true,ry=0,rx=0,drag=null,t0=performance.now();
  const size=()=>{W=cv.clientWidth;H=cv.clientHeight;r.setSize(W,H,false);cam.aspect=W/H;o.cam(cam,W/H);cam.updateProjectionMatrix()};
  new ResizeObserver(()=>{size();rendu(performance.now())}).observe(cv);
  new IntersectionObserver(x=>{const a=vu;vu=x[0].isIntersecting;if(vu&&!a)boucle()},{rootMargin:'80px'}).observe(cv);
  cv.addEventListener('pointerdown',x=>{drag=[x.clientX,x.clientY];cv.setPointerCapture(x.pointerId)});
  cv.addEventListener('pointermove',x=>{if(!drag)return;ry+=(x.clientX-drag[0])*.007;rx+=(x.clientY-drag[1])*.004;rx=Math.max(-.6,Math.min(.6,rx));drag=[x.clientX,x.clientY];if(calm)rendu(performance.now())});
  for(const n of ['pointerup','pointercancel'])cv.addEventListener(n,()=>drag=null);
  function rendu(t){const c=o.charge((t-t0)/1000);
   paires.forEach((p,i)=>{const b=Math.max(0,Math.min(1,c-i));p.v=calm?b:p.v+(b-p.v)*.12;const q=1-Math.pow(1-p.v,3);p.pr.forEach((m,k)=>{m.visible=p.v>.01;m.position.x=(k?1:-1)*(p.x+(1-q)*(2.7-p.x));const e=[1,.88,.76][i]*Math.min(1,q*2.5);m.scale.set(Math.min(1,q*2.5),e,e)})});
   const a=o.pose(calm?0:(t-t0)/1000);g.rotation.set(a[0]+rx,a[1]+ry,a[2]);g.position.y=a[3]||0;
   {const roule=calm?0:scrollY*.0025;paires.forEach((p,i)=>p.pr.forEach(m=>m.rotation.x=roule+i*.5))}
   r.render(s,cam)}
  function boucle(){if(!vu)return;if(!drag){ry*=.97;rx*=.95}rendu(performance.now());if(!calm)requestAnimationFrame(boucle)}
  size();boucle();if(calm)for(const n of ['scroll','click'])addEventListener(n,()=>rendu(performance.now()),{passive:true})}
 const ok=document.fonts?document.fonts.load('800 118px Archivo').catch(()=>0):Promise.resolve();
 ok.then(()=>{
  const recul=(c,a)=>c.position.set(0,.25,1.7+Math.max(1.42/.268,2.95/(.268*a)));
  scene(document.querySelector('#bar1'),{cam:recul,charge:t=>calm?2:Math.max(0,Math.min(2,(t-.25)*2.2)),pose:t=>[.1,-.55+Math.sin(t*.5)*.07,.03,0]});
  let n0=0,choc=-9;
  scene(document.querySelector('#bar2'),{cam:recul,charge:t=>{if(window.disques!==n0){n0=window.disques;choc=t}return n0},pose:t=>{const d=t-choc-.12,b=d>0&&d<1.4?-.16*Math.exp(-d*4)*Math.sin(d*16):0;return [.12,.5+Math.sin(t*.4)*.12,b*.35,b]}});
 });
});
