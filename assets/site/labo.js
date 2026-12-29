{
const $=s=>document.querySelector(s);
// Lien d'invitation : le code part avec le paiement (client_reference_id) et quitte l'adresse avant la mesure d'audience
const p=new URLSearchParams(location.search);let ami=p.get('ami')||'';
if(p.has('ami')){p.delete('ami');history.replaceState(null,'',location.pathname+(p.size?'?'+p:'')+location.hash)}
try{if(/^[a-z0-9]{10}$/.test(ami))sessionStorage.setItem('labo-ami',ami);else ami=sessionStorage.getItem('labo-ami')||''}catch(e){}
const a=$('#ab');
if(/^[a-z0-9]{10}$/.test(ami)){$('#inv').hidden=false;if(a.href.startsWith('https://buy.stripe.com/')){const u=new URL(a.href);u.searchParams.set('client_reference_id',ami);a.href=u}}
const d=new Date(),n=new Date(d.getFullYear(),d.getMonth()+1,1);n.setDate(Math.min(d.getDate(),new Date(n.getFullYear(),n.getMonth()+1,0).getDate()));
$('#dp').textContent='le '+n.toLocaleDateString('fr-FR',{day:'numeric',month:'long'});
// 3 vraies questions des modules
const Q=[
["Tu te couches à 23\u00a0h. Quand prendre ton dernier café\u00a0?",["Avant 21\u00a0h","Avant 19\u00a0h","Avant 17\u00a0h","Vers 14\u00a0h au plus tard"],3,"Pour une tasse, compte environ 9\u00a0heures avant le coucher. Tu peux t'endormir sans problème et dormir moins bien quand même."],
["Tu sors d'une séance sans avoir senti le muscle gonfler. Qu'en conclus-tu\u00a0?",["La séance n'a servi à rien","Rien de spécial","Il fallait des séries de 50","Il faut refaire la même demain"],1,"Le gonflement est une sensation passagère. Ce qui compte, c'est l'effort réel de tes fibres."],
["Ta collègue mange équilibré, mais elle a rayé les bananes à cause de leur index glycémique. Que lui dis-tu\u00a0?",["Elle a raison, trop de sucre","Seulement après le sport","La portion et le reste de l'assiette comptent davantage","Des bonbons à index bas, c'est mieux"],2,"Une banane apporte des fibres et des vitamines. L'index glycémique change d'une personne à l'autre."]];
const z=$('#qz');let k=0,ok=0;
const el=(t,x,c)=>{const e=document.createElement(t);if(x)e.textContent=x;if(c)e.className=c;return e};
const pose=(focus)=>{const [q,c,b,x]=Q[k];z.replaceChildren(el('p',`Question ${k+1} sur ${Q.length}`,'n'));const h=el('h2',q);h.tabIndex=-1;const l=el('div','','c'),r=el('div','','e');r.setAttribute('aria-live','polite');z.append(h,l,r);
 c.forEach((t,i)=>{const y=el('button',t);y.type='button';l.append(y);y.onclick=()=>{[...l.children].forEach((o,j)=>{o.disabled=true;if(j===b){o.className='ok';o.append(' (bonne réponse)')}else if(j===i)o.className='ko'});if(i===b)ok++;
  r.append(el('b',i===b?'Oui, c\'est ça.':`Pas tout à fait. Bonne réponse : ${c[b]}.`),el('span',x));r.id='qe';const s=el('button',k<Q.length-1?'Question suivante':'Voir mon résultat','btn');s.type='button';s.setAttribute('aria-describedby','qe');z.append(s);s.onclick=()=>{k++;k<Q.length?pose(true):fin()};s.focus({preventScroll:true});s.scrollIntoView({block:'nearest'})}});
 if(focus)h.focus({preventScroll:true})};
const fin=()=>{const h=el('h2',ok===3?'3 sur 3. Tu en sais déjà un bout.':`${ok} sur 3. Tu viens d'apprendre ${ok===2?'une chose':ok===1?'deux choses':'trois choses'}.`);h.tabIndex=-1;const b=el('a','Voir l\'abonnement','btn');b.href='#prix';
 z.replaceChildren(h,el('p',"Pose ces 3 questions à un ami, pour voir. Elles viennent de 3 modules du Labo, où chaque quiz réussi ouvre la leçon suivante."),b);h.focus({preventScroll:true})};
pose(false);
}
