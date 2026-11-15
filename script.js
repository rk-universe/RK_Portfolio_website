const menu=document.querySelector('nav ul');
document.querySelector('.burger').onclick=()=>menu.classList.toggle('open');
menu.onclick=()=>menu.classList.remove('open');
const links=[...document.querySelectorAll('nav ul a')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){links.forEach(l=>l.classList.toggle('on',l.getAttribute('href')==='#'+e.target.id))}}),{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('section[id]').forEach(s=>io.observe(s));
document.getElementById('yr').textContent=new Date().getFullYear();

/* theme */
const root=document.documentElement,sv=localStorage.getItem('t');
root.dataset.theme=sv||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
document.getElementById('theme').onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';root.dataset.theme=t;localStorage.setItem('t',t)};
/* typed roles */
const words=['performance-critical backend systems','trading & risk platforms','multithreaded C#/C++ apps','LLM-powered browser agents','MCP servers and AI tools'];
let wi=0,ci=0,del=false;const tp=document.getElementById('typed');
(function tick(){const w=words[wi];tp.textContent=w.slice(0,ci+=del?-1:1);let d=del?30:70;
if(!del&&ci===w.length){del=true;d=1400}else if(del&&ci===0){del=false;wi=(wi+1)%words.length;d=300}setTimeout(tick,d)})();
/* reveal + counters */
document.querySelectorAll('h2,.about p,.job,.card,.sk>div,.two>div,.stat,.contact p,.contact .btns').forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=(i%4)*80+'ms'});
const count=el=>{const to=+el.dataset.to,s=el.dataset.suf;let n=0;const st=Math.max(1,to/50);const t=setInterval(()=>{n=Math.min(to,n+st);el.textContent=Math.round(n)+s;if(n>=to)clearInterval(t)},25)};
const rio=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');const b=e.target.querySelector('b[data-to]');if(b)count(b);rio.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.rv').forEach(e=>rio.observe(e));
/* project filter */
document.querySelectorAll('.filters button').forEach(b=>b.onclick=()=>{
document.querySelectorAll('.filters button').forEach(x=>x.classList.toggle('on',x===b));
document.querySelectorAll('.card').forEach(c=>c.classList.toggle('hide',b.dataset.f!=='all'&&!c.dataset.c.split(' ').includes(b.dataset.f)))});
/* scroll bar + back to top */
const bar=document.getElementById('bar'),up=document.getElementById('up');
addEventListener('scroll',()=>{const h=document.documentElement;bar.style.width=scrollY/(h.scrollHeight-innerHeight)*100+'%';up.classList.toggle('show',scrollY>500)});
up.onclick=()=>scrollTo({top:0,behavior:'smooth'});
