{
const T=2000,k=document.querySelector('#k'),f=document.querySelector('.f'),B=[...document.querySelectorAll('.ml button')];let v=T-450,id;
B.forEach(b=>b.addEventListener('click',()=>{b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');const m=B.filter(x=>x.getAttribute('aria-pressed')==='true').reduce((a,x)=>a+ +x.dataset.k,0),fi=T-m,de=v,t0=performance.now();f.style.strokeDashoffset=100-m/T*100;f.style.strokeLinecap=m?'round':'butt';cancelAnimationFrame(id);
const s=t=>{const q=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,(t-t0)/700);v=Math.round(de+(fi-de)*(1-Math.pow(1-q,3)));k.textContent=v.toLocaleString('fr-FR');if(q<1)id=requestAnimationFrame(s)};s(t0)}));
}
