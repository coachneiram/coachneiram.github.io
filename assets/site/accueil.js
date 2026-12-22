{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
// Prix : seule source, à modifier ici
const PRIX={a90:[840,590],hebdo:{6:[250,175],12:[220,155]},mensuel:[210,150],ligne:150};
let duo=0,mois=12;
const put=(id,p,s)=>{const e=$(id);e.textContent=p;const m=document.createElement('small');m.textContent=s;e.append(m)};
const draw=()=>{const pp=duo?', par personne':'';
 put('#p1',duo?PRIX.a90[1]+' €':PRIX.a90[0]/3+' € / mois',duo?'en tout, par personne':'3 fois, '+PRIX.a90[0]+' € en tout');
 put('#p2',PRIX.hebdo[mois][duo]+' € / mois','sur '+mois+' mois'+pp);
 put('#p3',PRIX.mensuel[duo]+' € / mois','3 mois minimum'+pp);
 put('#p4',PRIX.ligne+' € / mois',duo?'3 mois minimum, tarif seul':'3 mois minimum')};
const group=(sel,fn)=>{const b=$$(sel+' button');b.forEach((x,i)=>x.addEventListener('click',()=>{b.forEach(y=>y.setAttribute('aria-pressed',y===x));fn(i)}))};
group('#duo',i=>{duo=i;draw()});group('#eng',i=>{mois=[6,12][i];draw()});draw();
group('#tabs',i=>$$('#phone img').forEach((m,j)=>m.classList.toggle('on',i===j)));
$$('[data-c]').forEach(a=>a.addEventListener('click',()=>{const h=a.dataset.c==='Suivi Hebdomadaire'?', '+mois+' mois':'';const d=duo&&!/ligne|Analyse/.test(a.dataset.c)?', à deux':'';$('#choix').value=a.dataset.c+h+d;$('#sel').textContent='Ton choix : '+a.dataset.n+h+d;$('#sel').hidden=false}));
// Une carte cadeau choisie sur cartes-cadeaux.html arrive ici avec ?carte=…
try{const c=new URLSearchParams(location.search).get('carte');if(c){const t=c.slice(0,120);$('#choix').value=t;$('#sel').textContent='Ton choix : '+t;$('#sel').hidden=false}}catch(e){}
// Secours : si l'envoi traîne (panne de FormSubmit), la demande part par WhatsApp en un geste
{const f=$('#f'),m=document.createElement('p'),l=document.createElement('a');let t;m.className='msg';m.hidden=true;m.setAttribute('role','status');l.style.color='inherit';l.rel='noopener';l.textContent='Envoyer ma demande sur WhatsApp';m.append("L'envoi est trop long. ",l,' ou appelle le 06\u00a075\u00a035\u00a090\u00a069.');f.querySelector('[type=submit]').after(m);
f.addEventListener('submit',()=>{const d=new FormData(f),v=k=>String(d.get(k)||'').trim();l.href='https://wa.me/33675359069?text='+encodeURIComponent(['Bonjour Marien, je voudrais mon appel offert.','Prénom : '+v('prenom'),'Téléphone : '+v('telephone'),'Objectif : '+v('objectif'),v('choix')&&'Formule : '+v('choix'),v('parrainage')&&'De la part de : '+v('parrainage')].filter(Boolean).join('\n'));clearTimeout(t);t=setTimeout(()=>{m.hidden=false},8000)});
addEventListener('pageshow',()=>{clearTimeout(t);m.hidden=true})}
// Anciennes adresses du site : chaque ancre mène au bon endroit
const ANCRES={formules:'#prix',services:'#prix',comparer:'#prix',comparatif:'#prix',binome:'#prix',trouver:'quelle-formule.html',offrir:'cartes-cadeaux.html','f-feuvert':'feu-vert.html',resultats:'#avis',competition:'#avis',apropos:'#coach',faq:'#questions',demande:'#contact',pourquoi:'#methode',outils:'#plateforme','espace-membres':'#plateforme',programmes:'programmes.html',appli:'appli.html',parrainage:'parrainage.html',invitee:'parrainage.html#invitee',reseaux:'#reseaux',nav:'#top'};
const aller=()=>{const h=location.hash.slice(1),v=Object.hasOwn(ANCRES,h)?ANCRES[h]:'';if(h==='binome')$$('#duo button')[1].click();if(v&&v!=='#'+h){location.replace(v);return}const d=h&&document.getElementById(h);if(d&&d.matches('details.of')){d.open=true;d.scrollIntoView()}};
addEventListener('hashchange',aller);aller();
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,ph=$('#phone');
let pas=0;const dire=n=>{pas=n;window.disques=n;$$('.ph4 p').forEach((e,i)=>e.classList.toggle('on',i===n));$('#plus').hidden=n===3;$('#fin').hidden=$('#zero').hidden=n!==3;if(n===3)$('#fin').focus({preventScroll:true});navigator.vibrate?.(18)};window.disques=0;
$('#plus').addEventListener('click',()=>dire(pas+1));$('#zero').addEventListener('click',()=>{dire(0);$('#plus').focus({preventScroll:true})});
if(!calm&&matchMedia('(hover:hover)').matches)$('.app').addEventListener('pointermove',e=>{const r=$('.app').getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;ph.style.transform=`rotateY(${x*50}deg) rotateX(${-y*22}deg)`});
}
