// Aide de la page Le Labo : répond avec la FAQ de la page, sans IA, sans envoi et sans enregistrement.
{
const MAIL='coachingbymarien@gmail.com',N=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const VIDE=new Set('les des une que qui quoi est sont pour pas dans avec sur par plus mes mon tes ton ses son comment pourquoi quand quel quelle fait faire faut peut peux veux dois etre avoir suis cest cela cette ces aux vers mais donc car tout tous toute tres bien moi toi vous nous labo parlez parler abordez'.split(' '));
const M=s=>[...new Set(N(s).split(' ').filter(m=>(m.length>2||/^\d+$/.test(m))&&!VIDE.has(m)).map(m=>(/.{4}(er|ez)$/.test(m) ? m.slice(0, -2) : m.replace(/(ee?s?|s|x)$/, '')).slice(0,7)))];
const F=[...document.querySelectorAll('.faq details')].map(d=>({q:d.querySelector('summary').textContent,r:d.querySelector('p').textContent,m:d.dataset.m||''}));
F.push({q:'Combien ça coûte\u00a0?',r:"20\u00a0€ par mois, sans engagement. Tu paies à l'inscription, puis chaque mois à la même date, jusqu'à ce que tu arrêtes.",m:'prix tarif cout payer paiement euros mensuel 20 cher prelevement carte',prix:1});
F.push({q:'Quels sujets sont traités\u00a0?',r:"Quatre thèmes\u00a0: ton corps, l'entraînement, l'alimentation et le quotidien (sommeil, position assise, mental). La liste des 12\u00a0modules et des dossiers est sur cette page.",m:'sujet theme module contenu programme sommeil nutrition muscle cardio proteine regime dormir liste lecon apprendre maigrir'});
F.push({q:'Il y a un essai gratuit\u00a0?',r:"Non. Sur cette page, tu peux jouer 3\u00a0vraies questions et lire une leçon entière sans payer. Ensuite, c'est 20\u00a0€ par mois, sans engagement.",m:'gratuit essai tester essayer',prix:1});
if(!document.querySelector('#ab[aria-disabled=true]'))F.push({q:"Comment je m'abonne\u00a0?",r:"Appuie sur «\u00a0M'abonner\u00a0», paie par carte sur la page sécurisée de Stripe, puis ouvre le lien reçu par e-mail. Tu commences tout de suite.",m:'abonne inscrire inscription commencer rejoindre ouverture acheter',prix:1});
F.push({q:'Je peux offrir Le Labo en cadeau\u00a0?',r:"Pas pour l'instant\u00a0: l'abonnement se prend à son propre nom, avec sa propre adresse e-mail.",m:'offrir cadeau noel anniversaire'});
F.push({q:'Mes données sont protégées\u00a0?',r:"Cette aide n'envoie et n'enregistre rien. Pour l'abonnement, la page «\u00a0Confidentialité\u00a0», en bas du site, dit ce qui est gardé et combien de temps.",m:'donnee traitement confidentialite rgpd prive protege securite personnel'});
if(document.querySelector('#ab[aria-disabled=true]'))F.push({q:"C'est quand l'ouverture\u00a0?",r:"La date n'est pas encore fixée. Elle sera annoncée sur cette page.",m:'ouverture ouvre date inscrire inscription bientot disponible abonner'});
for(const f of F){f.c=new Set(M(f.m.split(' ').slice(0,2).join(' ')));f.h=new Set(M(f.q+' '+f.m));f.b=new Set(M(f.r))}
const idf=m=>Math.log(1+F.length/(F.filter(f=>f.h.has(m)||f.b.has(m)).length||.5));
const rep=t=>{const q=N(t.slice(0,300)),k=M(t);
 if(/\b(suicid\w*|me tuer|en finir(?! avec (les|mes|ces) (regimes?|kilos|courbatures|idees recues|mythes)\b)|mourir|mutil\w*|scarifi\w*|envie de disparaitre|disparaitre pour|plus (envie de )?vivre|marre de (la )?vi(e|vre)|plus etre la|suis a bout|envie de mort|me faire du mal)\b/.test(q))return{t:"Tu comptes, et tu n'as pas à porter ça sans aide. Appelle le 3114\u00a0: c'est gratuit, jour et nuit. En danger immédiat, appelle le 15 ou le 112."};
 if(/\b(malaise\w*|evanoui\w*|syncope|manque d air|crise cardiaque|infarctus|avc|mal (a|pour) respirer|(arrive|peux) (pas|plus) (a )?respirer|respire (plus|mal)|etouffe\w*|coeur (qui )?(s emballe|s arrete|bat (trop|tres) )|palpitation\w*|paralys\w*|(douleur\w*|mal|serre\w*|oppress\w*|brul\w*) (\w+ ){0,3}poitrine|poitrine (\w+ ){0,3}(serre\w*|mal|douleur\w*|oppress\w*))/.test(q))return{t:"Si ça t'arrive maintenant, arrête tout et appelle le 15 ou le 112. Si c'est passé, parles-en à un médecin."};
 if(/\b(douleur\w*|j ai mal(?! (dormi|compris|lu|repondu|vu))|mal (au|aux|a la|a l|a mon|a ma)|(fait|font|fais) (tres |trop |super )?mal|(dos|genou\w*|nuque|cou|epaule\w*|cheville\w*|poignet\w*|hanche\w*|coude\w*) (est |reste |sont )?(bloque\w*|coince\w*|gonfle\w*|enfle\w*)|bless\w*|vertige\w*|nausee\w*|fievre|enceinte|grossesse|allait\w*|diabet\w*|asthm\w*|epilep\w*|cancer|arthrose|sciatique|lumbago|lombalgie|tension arterielle|hypertension|medicament\w*|antidepress\w*|traitement(?! (de |des )?(mes |ma |les )?donnees)|maladie|malade|hernie|fractur\w*|entorse|tendinite|opere\w*|operation|anorexi\w*|boulimi\w*|vomi\w*|depress\w*|pacemaker|probleme de coeur|mon coeur)\b/.test(q))return{t:"Je ne peux pas répondre à une question de santé personnelle. Demande à ton médecin. Le Labo donne des connaissances générales."};
 if(/^(bonjour|salut|coucou|hello|bonsoir|merci)\b/.test(q)&&k.length<2)return{t:'Salut\u00a0! Pose ta question sur Le Labo.'};
 const ex=F.find(f=>N(f.q)===q);if(ex)return{t:ex.r,prix:ex.prix};
 const tot=k.reduce((s,m)=>s+idf(m),0)||1,[a]=F.map(f=>({f,n:k.reduce((s,m)=>s+idf(m)*(f.h.has(m)?1:f.b.has(m)?.7:0),0)/tot+(k.some(m=>f.c.has(m))?.1:0)})).sort((x,y)=>y.n-x.n);
 return a.n>=.5?{t:a.f.r,prix:a.f.prix}:{t:"Je n'ai pas de réponse sûre à ça. Écris-moi, je te réponds par e-mail.",mail:1}};
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;if(t==='button')e.type='button';return e};
const fond=el('div','','af'),p=el('div','','ap'),h=el('div','','h'),ti=el('div'),x=el('button','×','x'),l=el('div','','l'),f=el('form'),i=el('input'),go=el('button','Envoyer');
fond.hidden=p.hidden=true;p.setAttribute('role','dialog');p.setAttribute('aria-label','Poser une question sur Le Labo');x.setAttribute('aria-label','Fermer');l.setAttribute('aria-live','polite');i.type='text';i.maxLength=300;i.placeholder='Ta question';i.setAttribute('aria-label','Ta question');i.autocomplete='off';i.enterKeyHint='send';go.type='submit';
ti.append(el('b','Une question ?'),el('span','Réponses automatiques'));h.append(ti,x);f.append(i,go);p.append(h,l,f);document.body.append(fond,p);
let d=null;const souris=matchMedia('(hover: hover) and (pointer: fine)').matches;
const dire=(t,c)=>{const m=el('div',t,'m'+(c?' '+c:''));l.append(m);return m};
const idees=()=>["Comment j'arrête ?",'Il me faut une salle de sport ?','Combien de temps ça me prend ?'].forEach(q=>{const b=el('button',q);b.onclick=()=>poser(q);l.append(b)});
const poser=q=>{q=q.trim();if(!q)return;l.querySelectorAll('button').forEach(b=>b.remove());const u=dire(q,'u'),r=rep(q);dire(r.t);
 if(r.mail){const a=el('a','Écrire un e-mail');a.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Le Labo : ma question');l.append(a)}
 if(r.prix){const b=el('button',"Voir l'abonnement");b.onclick=()=>{fermer();document.querySelector('#prix').scrollIntoView()};l.append(b)}
 i.value='';l.scrollTop=u.offsetTop-l.offsetTop-12};
const ouvrir=b=>{d=b;p.hidden=fond.hidden=false;document.body.classList.add('ao');if(!l.children.length){dire('Pose ta question sur Le Labo, je te réponds tout de suite.');idees()}(souris?i:x).focus()};
const fermer=()=>{p.hidden=fond.hidden=true;document.body.classList.remove('ao');d&&d.focus({preventScroll:true})};
document.querySelectorAll('[data-aq]').forEach(b=>b.onclick=()=>p.hidden?ouvrir(b):fermer());
x.onclick=fond.onclick=fermer;f.onsubmit=e=>{e.preventDefault();poser(i.value)};p.onkeydown=e=>{if(e.key==='Escape')fermer();if(e.key==='Tab'){const s=[...p.querySelectorAll('button,a[href],input')],j=s.indexOf(document.activeElement);if(e.shiftKey?j<=0:j===s.length-1){e.preventDefault();s[e.shiftKey?s.length-1:0].focus()}}};
if(window.visualViewport){const v=visualViewport,s=()=>document.documentElement.style.setProperty('--cl',Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+'px');v.addEventListener('resize',s);v.addEventListener('scroll',s)}
}
