{
const $=s=>document.querySelector(s),F=[[220,55,'1 séance déduite',"Exemple avec 12 mois d'engagement."],[210,55,'Réduction','Suivi « Chaque mois avec moi ».'],[150,37.5,'25 % de réduction','Coaching en ligne.']],e=n=>n.toLocaleString('fr-FR',{minimumFractionDigits:n%1?2:0})+'\u00a0€';let id;
const B=[...document.querySelectorAll('#fo button')];B.forEach((x,i)=>x.addEventListener('click',()=>{B.forEach(y=>y.setAttribute('aria-pressed',y===x));const [p,r,l,n]=F[i];$('#a').textContent=e(p);$('#b').textContent='−\u00a0'+e(r);$('#l').textContent=l.replace(' %','\u00a0%');$('#n').textContent=n.replace('« ','«\u00a0').replace(' »','\u00a0»');
 cancelAnimationFrame(id);const t0=performance.now(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;const k=t=>{const q=calm?1:Math.min(1,(t-t0)/600),v=p-r*(1-Math.pow(1-q,3));$('#c').textContent=e(q<1?Math.round(v):p-r);if(q<1)id=requestAnimationFrame(k)};k(t0)}));
}
