const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),rich=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const CHOICES={biz:['company','prop'],theme:['auto','light','dark']},KEY='ott-setup-3',IDS=new Set(PARTS.flatMap(p=>p.steps.map(s=>s.id)));
let S={biz:'company',theme:'auto',done:[],sent:[]};
const NIDS=new Set(NEED.flatMap(g=>g[1].map(x=>x[0])));
// Saved data may be old or damaged, so only known values are taken.
try{const x=JSON.parse(localStorage.getItem(KEY));for(const k in CHOICES)if(CHOICES[k].includes(x?.[k]))S[k]=x[k];if(Array.isArray(x?.done))S.done=[...new Set(x.done.filter(i=>IDS.has(i)))];if(Array.isArray(x?.sent))S.sent=[...new Set(x.sent.filter(i=>NIDS.has(i)))]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},ok=x=>!x||x===S.biz,has=id=>S.done.includes(id);
const steps=()=>{let n=0;return PARTS.map((p,i)=>({t:p.t,i,steps:p.steps.filter(s=>ok(s.only)).map(s=>({...s,n:++n}))}))},all=()=>steps().flatMap(p=>p.steps);
let open=new Set();
const pic=x=>{const i=x.indexOf(':'),f=x.slice(0,i),c=x.slice(i+1);return `<figure><button data-img="img/${f}.jpg" data-cap="${esc(c)}" aria-label="Enlarge picture: ${esc(c)}"><img src="img/${f}.jpg" alt="${esc(c)}" loading="lazy"></button><figcaption>${esc(c)}</figcaption></figure>`};
function card(s){const d=has(s.id),note=s.note?.[S.biz];
 return `<details class="step${d?' fin':''}" id="${s.id}"${open.has(s.id)?' open':''}><summary><span class="n" aria-hidden="true">${d?'✓':s.n}</span><span class="st"><h3>${esc(s.t)}${d?'<span class="sr"> (done)</span>':''}</h3><span>${esc(s.time)}</span></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></summary>
 <div class="in"><p>${esc(s.why)}</p>${s.we?`<p class="we"><b>What we do</b>${esc(s.we)}</p>`:''}${note?`<p class="note">${esc(note)}</p>`:''}
 <h4>What you do</h4><ol class="how">${s.how.filter(h=>ok(h[3])).map(([a,b,p,,l])=>`<li><strong>${rich(a)}</strong>${b?`<span>${rich(b)}</span>`:''}${s.links?.[l]?`<a class="btn p" href="${esc(s.links[l][1])}" target="_blank" rel="noopener">${esc(s.links[l][0])} ↗</a>`:''}${p?pic(p):''}</li>`).join('')}</ol>
 ${s.warn?`<p class="warn"><b>Important</b>${esc(s.warn)}</p>`:''}
 ${s.stuck?`<p class="note"><b>If something goes wrong</b>${esc(s.stuck)}</p>`:''}
 <p class="ok"><b>You are done when</b>${esc(s.done)}${s.tell?`<br>Then send us ${esc(s.tell).replace(/^that/,'a message that')}`:''}</p>
 <button class="btn ${d?'':'p'}" data-done="${s.id}">${d?'Mark as not done':'I have done this'}</button>
 ${s.src?`<p class="src">Official pages: ${s.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}</p>`:''}</div></details>`}
function draw(){const A=all(),d=A.filter(s=>has(s.id)).length,nx=A.find(s=>!has(s.id)),early=A.filter(s=>s.early&&!has(s.id));
 $('#cnt').textContent=`${d} of ${A.length} steps done`;$('#fill').style.width=d/A.length*100+'%';
 $('#next').innerHTML=nx?`<div><p>${d?'Your next step':'Start here'}</p><h2>${esc(nx.t)}</h2></div><button class="btn p" data-go="${nx.id}">Show me how</button>`:'<div><h2>You have done everything</h2><p>We take it from here.</p></div>';
 $('#early').innerHTML=early.length?`<b>These need long waits, so start them as soon as you can:</b> ${early.map(s=>`<a href="#${s.id}">${esc(s.t)}</a>`).join(', ')}.`:'';
 $('#list').innerHTML=steps().map(p=>`<section class="part"><h2>${esc(p.t)}</h2>${p.steps.map(card).join('')}</section>`).join('');
 need();
 for(const g of $$('[data-k]'))for(const b of $$('button',g))b.setAttribute('aria-pressed',S[g.dataset.k]===b.dataset.v)}
const needs=()=>NEED.map(([t,x])=>[t,x.filter(i=>ok(i[3]))]);
function need(){const n=new Map(all().map(s=>[s.id,s.n]));
 $('#need').innerHTML=needs().map(([t,x])=>`<h3>${esc(t)}</h3><ul class="todo">${x.map(([id,w,st])=>`<li><label><input type="checkbox" data-need="${id}"${S.sent.includes(id)?' checked':''}><span>${esc(w)}</span></label>${n.has(st)?`<a href="#${st}">Step ${n.get(st)}</a>`:''}</li>`).join('')}</ul>`).join('');count()}
const count=()=>{const x=needs().flatMap(g=>g[1]);$('#sent').textContent=`${x.filter(i=>S.sent.includes(i[0])).length} of ${x.length} sent`};
document.addEventListener('change',e=>{const id=e.target.dataset?.need;if(!id)return;S.sent=S.sent.filter(x=>x!==id);if(e.target.checked)S.sent.push(id);save();count()});
$('#copy').onclick=async e=>{const b=e.currentTarget,t=needs().map(([h,x])=>h+'\n'+x.map(i=>(S.sent.includes(i[0])?'[x] ':'[ ] ')+i[1]).join('\n')).join('\n\n');try{await navigator.clipboard.writeText(t);b.textContent='Copied';setTimeout(()=>b.textContent='Copy the list',2000)}catch{prompt('Copy this list:',t)}};
const theme=()=>{S.theme==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=S.theme};
function show(id){if(!IDS.has(id)||!document.getElementById(id))return;open=new Set([id]);draw();const e=document.getElementById(id);$('summary',e).focus({preventScroll:true});e.scrollIntoView()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;const g=b.closest('[data-k]');
 if(g){S[g.dataset.k]=b.dataset.v;save();theme();draw();$(`[data-k=${g.dataset.k}] [data-v=${b.dataset.v}]`).focus();return}
 if(b.dataset.go)return show(b.dataset.go);
 if(b.dataset.done){const id=b.dataset.done;if(has(id)){S.done=S.done.filter(x=>x!==id);save();draw();$(`[data-done="${id}"]`).focus({preventScroll:true});return}
  S.done.push(id);save();const A=all(),i=A.findIndex(s=>s.id===id),nx=A.slice(i+1).find(s=>!has(s.id))||A.find(s=>!has(s.id));if(nx)show(nx.id);else{open.clear();draw();$('#next').scrollIntoView({block:'center'})}return}
 if(b.dataset.img){const d=$('#big');$('img',d).src=b.dataset.img;$('img',d).alt=$('p',d).textContent=b.dataset.cap;d.showModal();return}
 if(b.closest('dialog'))return $('#big').close();
 if(b.matches('a[href^="#"]')&&IDS.has(b.hash.slice(1))){e.preventDefault();history.replaceState(null,'',b.hash);show(b.hash.slice(1))}});
$('#big').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.step'))e.target.open?open.add(e.target.id):open.delete(e.target.id)},true);
$('#reset').onclick=()=>{if(confirm('Start again? This clears your progress on this device.')){S.done=[];S.sent=[];save();open.clear();draw();scrollTo(0,0)}};
addEventListener('hashchange',()=>show(location.hash.slice(1)));
$('#we').innerHTML=WE.map(x=>`<li>${esc(x)}</li>`).join('');$('#costs').innerHTML=COSTS.map(([a,b])=>`<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('');
theme();draw();if(location.hash)show(location.hash.slice(1));
