// La pile d'avis. Les textes viennent de la page (figures .av) : sans 3D, ils restent affichés tels quels.
addEventListener('DOMContentLoaded',()=>{
 const sec=document.querySelector('.pile');if(!sec||!window.THREE)return;
 const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,src=document.querySelector(sec.dataset.source||'.pile .av');
 const L=[...src.querySelectorAll('figure')].map(f=>{const c=f.querySelector('figcaption').textContent.trim(),v=c.indexOf(',');return{q:f.querySelector('blockquote').textContent.trim(),nom:c.slice(0,v),date:c.slice(v+1).trim()}}),N=L.length;
 if(!N)return;
 const S=document.createElement('div');S.className='pile-s';
 S.innerHTML='<canvas aria-hidden="true"></canvas><div class="pile-m"><div class="pile-q" aria-hidden="true"><blockquote></blockquote><p></p></div></div><p class="pile-v" aria-live="polite"></p>';
 const C=document.createElement('div');C.className='pile-c';C.setAttribute('role','group');C.setAttribute('aria-label','Choisir un avis');
 C.innerHTML='<button class="btn" type="button" aria-label="Avis précédent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 15l7-7 7 7"/></svg></button><span class="pile-n"></span><button class="btn" type="button" aria-label="Avis suivant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></button>';
 const cv=S.firstChild,Q=S.querySelector('.pile-q'),bq=Q.firstChild,sig=Q.lastChild,dit=S.querySelector('.pile-v'),num=C.querySelector('.pile-n');
 let r;try{r=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
 const place=sec.querySelector('[data-scene]');place.append(S);const pc=sec.querySelector('[data-choix]')||place;pc.append(C);
 let curseur=null;if(N>10){curseur=document.createElement('input');Object.assign(curseur,{type:'range',min:1,max:N,value:1,className:'pile-r'});curseur.setAttribute('aria-label','Parcourir les avis');pc.append(curseur)}
 sec.classList.add('vive');
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputEncoding=T.sRGBEncoding;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
 const s=new T.Scene(),FOV=20,cam=new T.PerspectiveCamera(FOV,1,.1,200);
 // Studio : fond jaune et panneaux lumineux, pour que l'acier noir accroche la lumière
 const e=new T.Scene();e.add(new T.Mesh(new T.BoxGeometry(30,30,30),new T.MeshBasicMaterial({color:0x3a3420,side:T.BackSide})));
 for(const [w,h,x,y,z,k] of [[14,2.2,0,11,6,8],[2.4,16,-12,1,5,6],[2,14,12,0,3,3.5],[12,1.2,0,-9,9,1.6]]){const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(k,k,k*.94),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)}
 const reflets=()=>{s.environment=new T.PMREMGenerator(r).fromScene(e,.02).texture};reflets();
 cv.addEventListener('webglcontextrestored',()=>setTimeout(()=>{reflets();lum.shadow.map=null;reveil();rendu()},0));
 const lum=new T.DirectionalLight(0xffffff,1.1);lum.position.set(-4,8,14);lum.castShadow=true;lum.shadow.mapSize.set(2048,2048);Object.assign(lum.shadow.camera,{left:-11,right:11,top:13,bottom:-13,near:.5,far:40});lum.shadow.bias=-.0006;lum.shadow.radius=4;s.add(lum);
 const mur=new T.Mesh(new T.PlaneGeometry(60,40),new T.ShadowMaterial({opacity:.13}));mur.position.z=-2.6;mur.receiveShadow=true;s.add(mur);
 const acier=new T.MeshStandardMaterial({color:0xdfe1e4,metalness:1,roughness:.16}),noir=new T.MeshStandardMaterial({color:0x030303,metalness:.35,roughness:.34,envMapIntensity:.5}),cable=new T.MeshStandardMaterial({color:0x080808,roughness:.5}),jaune=new T.MeshStandardMaterial({color:0xff9d00,roughness:.28,metalness:.05});
 const LP=4,HP=.5,DP=1.5,PAS=HP+.035,FA=DP/2,B=.045;
 function pave(l,h,d,b){const f=new T.Shape(),x=l/2-b,y=h/2-b,q=.05;f.moveTo(-x+q,-y);f.lineTo(x-q,-y);f.quadraticCurveTo(x,-y,x,-y+q);f.lineTo(x,y-q);f.quadraticCurveTo(x,y,x-q,y);f.lineTo(-x+q,y);f.quadraticCurveTo(-x,y,-x,y-q);f.lineTo(-x,-y+q);f.quadraticCurveTo(-x,-y,-x+q,-y);const g=new T.ExtrudeGeometry(f,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-2*b)/2);return g}
 const incline=new T.Group(),tour=new T.Group(),pile=new T.Group();s.add(incline);incline.add(tour);tour.add(pile);
 const ombre=(m,a=true,b=true)=>{m.castShadow=a;m.receiveShadow=b;return m};
 const gp=pave(LP,HP,DP,B),trou=new T.CircleGeometry(.105,32),bague=new T.RingGeometry(.1,.15,40),etq=new T.PlaneGeometry(3.6,.36),mTrou=new T.MeshBasicMaterial({color:0x000000});
 function plaque(a){const c=document.createElement('canvas');c.width=900;c.height=90;const x=c.getContext('2d');
  x.textBaseline='middle';x.fillStyle='#fff';try{x.fontStretch='expanded'}catch(_){}
  let t=60;do{x.font=`800 ${t}px Archivo, Arial`;t-=2}while(x.measureText(a.nom.toUpperCase()).width>370);x.textAlign='left';x.fillText(a.nom.toUpperCase(),8,48);
  t=38;do{x.font=`600 ${t}px Archivo, Arial`;t-=2}while(x.measureText(a.date).width>370);x.textAlign='right';x.fillText(a.date,892,49);
  const m=new T.CanvasTexture(c);m.encoding=T.sRGBEncoding;m.anisotropy=8;return m}
 const P=[];
 const socle=ombre(new T.Mesh(pave(LP+.5,.42,DP+.4,.06),noir));socle.position.y=-HP/2-.24;pile.add(socle);
 const haut=N*PAS+16;for(const d of [-1,1]){const t=ombre(new T.Mesh(new T.CylinderGeometry(.065,.065,haut,28),acier));t.position.set(d*1.88,haut/2-HP/2,-.12);pile.add(t)}
 const monte=new T.Group();pile.add(monte);
 {const f=ombre(new T.Mesh(new T.CylinderGeometry(.045,.045,16,16),cable));f.position.y=8.4;monte.add(f);const a=ombre(new T.Mesh(new T.CylinderGeometry(.15,.2,.34,32),acier));a.position.y=HP/2+.17;monte.add(a);const b=ombre(new T.Mesh(new T.CylinderGeometry(.09,.09,.34,24),acier));b.position.y=HP/2+.48;monte.add(b)}
 const goup=new T.Group();{const t=ombre(new T.Mesh(new T.CylinderGeometry(.075,.075,1,24),acier));t.rotation.x=Math.PI/2;t.position.z=-.5;goup.add(t);const c=new T.Mesh(new T.CylinderGeometry(.13,.15,.16,32),acier);c.rotation.x=Math.PI/2;c.position.z=.06;goup.add(ombre(c));const b=ombre(new T.Mesh(new T.SphereGeometry(.24,40,28),jaune));b.position.z=.33;goup.add(b)}pile.add(goup);
 // Mouvement
 let W=0,H=0,K=100,dist=10,PX=0,vu=false,lance=false,tourne=false,dernier=0,change=true;
 let sel=-1,cible=0,phase='attente',tp=0,lev=0,vlev=0,gap=2,camY=0,vcam=0,gy=0,gz=1.3,choc=0,survol=-1,yaw=calm?-.14:-.6,vyaw=0,sx=0,plisse=0;
 const base=i=>(N-1-i)*PAS,doux=t=>t<0?0:t>1?1:t*t*(3-2*t);
 function texte(i){const a=L[i],mots=a.q.split(/ (?=\S)/);bq.textContent='';mots.forEach((m,k)=>{const o=document.createElement('span'),n=document.createElement('span');o.className='m';o.style.setProperty('--i',k);n.textContent=m;o.append(n);bq.append(o,' ')});Q.style.setProperty('--p',Math.min(28,520/mots.length)+'ms');sig.textContent=a.nom+', '+a.date;dit.textContent=a.q+' '+sig.textContent;
  let t=W<600?25:36;const max=H*.72;do{bq.style.fontSize=t+'px';t-=1}while(t>14&&Q.offsetHeight>max);bq.classList.toggle('long',t<19);gap=(Q.offsetHeight+(W<600?64:92))/K}
 function compteur(){num.textContent=(cible+1)+' / '+N;if(curseur){curseur.value=cible+1;curseur.setAttribute('aria-valuetext',L[cible].nom+', '+L[cible].date)}}
 function choisir(i){i=(i+N)%N;cible=i;compteur();if(!P.length)return;if(calm){Q.className='pile-q la';texte(i);sel=i;lev=gap;phase='ouvert';gy=base(i);gz=0;camY=but();rendu();return}
  if(phase==='ouvert'||phase==='monte'){if(i===sel)return;phase='chute';vlev=0;Q.className='pile-q part'}reveil()}
 function but(){const g=lev;return sel<0?Math.max(base(0)-3.2,(N-1)*PAS/2):base(sel)-HP/2+g/2}
 function taille(){W=S.clientWidth;H=S.clientHeight;if(!W)return;r.setSize(W,H,false);PX=Math.min(W-(W<600?34:120),W<600?420:600);K=PX/LP;dist=H/2/K/Math.tan(FOV*Math.PI/360);cam.aspect=W/H;cam.position.set(0,0,dist+FA);cam.far=dist+80;cam.updateProjectionMatrix();S.style.setProperty('--lq',Math.round(3.25*K)+'px');if(W!==largeur){largeur=W;reserve()}Q.parentNode.style.perspective=(dist*K)+'px';if(sel>=0){texte(sel);if(phase==='ouvert')lev=calm?gap:lev}change=true}
 // Hauteur réservée une fois par largeur : l'avis le plus long tient toujours entre deux plaques, sans faire sauter la page
 let largeur=0;function reserve(){const c=Q.cloneNode(true);c.style.transform='none';c.style.visibility='hidden';c.className='pile-q la';const b=c.firstChild,l=L.reduce((a,x)=>x.q.length>a.q.length?x:a);b.className=l.q.length>260?'long':'';b.style.fontSize='15px';b.textContent=l.q;c.lastChild.textContent=l.nom+', '+l.date;S.lastElementChild.before(c);const h=c.offsetHeight+(W<600?64:92)+1.5*K;c.remove();S.style.minHeight=Math.ceil(h)+'px'}
 function avance(d){let bouge=false;tp+=d;
  if(phase==='pose'){let fini=true;for(let k=N-1;k>=0;k--){const p=P[k];const t0=(N-1-k)*Math.min(.075,.8/N);if(tp<t0){fini=false;continue}if(p.y>0||p.v){p.v-=34*d;p.y+=p.v*d;if(p.y<=0){p.y=0;if(p.v<-3){p.v*=-.16;choc=Math.min(1,choc+.35)}else p.v=0}const u=P[k+1];if(u&&p.y<u.y){p.y=u.y;p.v=u.v}if(p.y>0||p.v)fini=false}}monte.position.y=base(0)+P[0].y;bouge=true;if(fini){phase='vise';tp=0}}
  else if(phase==='chute'){vlev-=60*d;lev+=vlev*d;if(lev<=0){lev=0;choc=1;phase='sort';tp=0}bouge=true}
  else if(phase==='sort'){gz=doux(tp/.1)*1.3;if(tp>.1){phase='vise';tp=0}bouge=true}
  else if(phase==='vise'){const b=base(cible),q=1-Math.exp(-d*24);gy+=(b-gy)*q;gz+=(1.3-gz)*q;if(Math.abs(b-gy)<.04){gy=b;sel=cible;Q.className='pile-q';texte(sel);phase='entre';tp=0}bouge=true}
  else if(phase==='entre'){const t=Math.min(1,tp/.17);gz=1.3*(1-t*t);if(t>=1){gz=0;choc=.45;if(sel!==cible){phase='sort'}else{phase='monte';vlev=0;Q.className='pile-q'}tp=0}bouge=true}
  else if(phase==='monte'||phase==='ouvert'){const a=(gap-lev)*95-vlev*13;vlev+=a*d;lev+=vlev*d;if(phase==='monte'&&lev>gap*.72){Q.className='pile-q la';phase='ouvert'}if(Math.abs(gap-lev)>.002||Math.abs(vlev)>.004)bouge=true;else{lev=gap;vlev=0}}
  const c=but();vcam+=((c-camY)*60-vcam*15.5)*d;camY+=vcam*d;if(Math.abs(c-camY)>.002||Math.abs(vcam)>.004)bouge=true;
  if(choc>.004){choc*=Math.exp(-d*7);plisse+=d*60;bouge=true}else choc=0;
  const b=S.getBoundingClientRect(),pr=Math.max(0,Math.min(1,(innerHeight-b.top)/(innerHeight+b.height))),am=W<600?.62:1,cy=am*(-.62+pr*.95)+sx*.2;vyaw+=((cy-yaw)*42-vyaw*12)*d;yaw+=vyaw*d;if(Math.abs(cy-yaw)>.001||Math.abs(vyaw)>.002)bouge=true;
  P.forEach((p,k)=>{const z=(k===sel&&phase!=='chute'&&gz<.3?.2:0)+(k===survol&&k!==sel?.16:0);if(Math.abs(z-p.z)>.002){p.z+=(z-p.z)*(1-Math.exp(-d*14));bouge=true}});
  return bouge}
 function rendu(){const v=choc*.05*Math.sin(plisse*.9);
  P.forEach((p,k)=>{const l=sel>=0&&k<=sel?lev:0;p.g.position.set(0,base(k)+p.y+l,p.z);p.g.rotation.z=choc*.012*Math.sin(plisse*.8+k*1.7)});
  if(phase!=='pose')monte.position.y=base(0)+(sel>=0?lev:P[0].y);
  goup.position.set(0,gy+(sel>=0&&gz<.02?lev:0),FA+.02+gz+(sel>=0?P[sel].z*(gz<.3?1:0):0));goup.visible=phase!=='pose'&&phase!=='attente';
  const px=.1;incline.rotation.x=px;tour.rotation.y=yaw;pile.position.y=-camY+v;r.render(s,cam);
  if(sel>=0){const g=base(sel)-HP/2+lev/2-.0175;Q.style.transform=`translateZ(${-FA*K}px) rotateX(${-px}rad) rotateY(${yaw}rad) translate3d(0,${((camY-g)-v)*K}px,${.45*K}px) translateY(-50%) translateY(${W<600?-9:-13}px)`}}
 function boucle(t){if(!vu){tourne=false;return}const d=Math.min(.034,(t-dernier)/1000||.016);dernier=t;const b=avance(d/2)|avance(d/2);if(b||change){change=false;rendu();requestAnimationFrame(boucle)}else tourne=false}
 function reveil(){change=true;if(!tourne&&vu&&!calm){tourne=true;dernier=performance.now();requestAnimationFrame(boucle)}else if(calm&&P.length)rendu()}
 const [av,ap]=C.querySelectorAll('button');av.onclick=()=>choisir(cible-1);ap.onclick=()=>choisir(cible+1);if(curseur)curseur.oninput=()=>choisir(curseur.value-1);
 const ray=new T.Raycaster(),pt=new T.Vector2();
 const vise=x=>{const b=S.getBoundingClientRect();pt.set((x.clientX-b.left)/W*2-1,1-(x.clientY-b.top)/H*2);ray.setFromCamera(pt,cam);const h=ray.intersectObjects(P.map(p=>p.m))[0];return h?h.object.userData.i:-1};
 let bas=null;
 S.addEventListener('pointerdown',x=>{bas=[x.clientX,x.clientY]});
 S.addEventListener('pointermove',x=>{if(x.pointerType==='mouse'){const b=S.getBoundingClientRect();sx=(x.clientX-b.left)/W*2-1;const i=vise(x);if(i!==survol){survol=i;S.classList.toggle('vise',i>=0)}reveil()}});
 S.addEventListener('pointerleave',()=>{sx=0;survol=-1;reveil()});
 S.addEventListener('pointerup',x=>{if(!bas)return;const dx=x.clientX-bas[0],dy=x.clientY-bas[1];bas=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)return choisir(cible+(dx<0?1:-1));if(Math.hypot(dx,dy)<8){const i=vise(x);if(i>=0)choisir(i)}});
 addEventListener('scroll',()=>{if(vu)reveil()},{passive:true});
 (document.fonts?Promise.race([document.fonts.load('800 60px Archivo'),new Promise(k=>setTimeout(k,2500))]).catch(()=>0):Promise.resolve()).then(()=>{
  L.forEach((a,i)=>{const g=new T.Group(),m=ombre(new T.Mesh(gp,noir));m.userData.i=i;g.add(m);const t=new T.Mesh(etq,new T.MeshStandardMaterial({map:plaque(a),transparent:true,roughness:.6,metalness:0,envMapIntensity:.9}));t.position.z=FA+.004;g.add(t);const o=new T.Mesh(trou,mTrou);o.position.z=FA+.003;g.add(o);const b=new T.Mesh(bague,acier);b.position.z=FA+.005;g.add(b);pile.add(g);P.push({g,m,y:calm?0:7,v:0,z:0})});
  camY=but();gy=base(0);compteur();
  new ResizeObserver(()=>{taille();if(calm&&sel>=0)choisir(sel);else reveil();if(calm)rendu()}).observe(S);
  taille();
  if(calm)choisir(cible);
  new IntersectionObserver(x=>{vu=x[x.length-1].isIntersecting;if(vu)reveil()},{rootMargin:'60px'}).observe(S);
  new IntersectionObserver((x,o)=>{if(x.some(y=>y.isIntersecting)&&!lance){lance=true;o.disconnect();if(!calm){phase='pose';tp=0;reveil()}}},{threshold:.3}).observe(S);
 });
});
