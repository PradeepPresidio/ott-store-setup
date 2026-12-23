const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const CHOICES={who:['all','o','d'],biz:['company','prop'],store:['all','g','a'],theme:['auto','light','dark']};
const KEY='ott-setup-1',IDS=new Set(PHASES.flatMap(p=>p.steps.flatMap(s=>s.do.map((_,i)=>s.id+'.'+i))));
let S={who:'all',biz:'company',store:'all',theme:'auto',done:[]},open=new Set();
// Saved data and links come from outside this page, so only known values are taken.
function clean(x){const o={...S};for(const k in CHOICES)if(CHOICES[k].includes(x?.[k]))o[k]=x[k];if(Array.isArray(x?.done))o.done=[...new Set(x.done.filter(i=>IDS.has(i)))];return o}
try{S=clean(JSON.parse(localStorage.getItem(KEY)))}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const storeOk=x=>!x||S.store==='all'||x===S.store,bizOk=x=>!x||x===S.biz;
// The steps that count for the chosen business and stores, numbered in order.
function steps(){let n=0;return PHASES.map((p,i)=>({...p,i,steps:storeOk(p.store)?p.steps.filter(s=>storeOk(s.store)&&bizOk(s.only)).map(s=>({...s,n:++n,ids:s.do.map((_,k)=>s.id+'.'+k)})):[]})).filter(p=>p.steps.length)}
const has=i=>S.done.includes(i),fin=s=>s.ids.every(has),mine=w=>S.who==='all'||S.who===w;
const WHO={o:'Owner',d:'Developer'},who=s=>{const w=new Set(s.do.map(d=>d[0]));return w.size>1?'Owner and developer':WHO[[...w][0]]};
function card(s){const f=fin(s),note=s.note&&(s.note.all||s.note[S.biz]);
 return `<details class="step${f?' fin':''}" id="${s.id}"${open.has(s.id)?' open':''}><summary><span class="n" aria-hidden="true">${f?'✓':s.n}</span><span class="st"><h3>${esc(s.t)}${f?'<span class="sr"> (done)</span>':''}</h3><span>${who(s)} · ${esc(s.time)}</span></span><svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 9l7 7 7-7"/></svg></summary><div class="in"><p>${esc(s.why)}</p>
 ${note?`<div class="note">${esc(note)}</div>`:''}
 <ul class="todo">${s.do.map(([w,t],k)=>`<li><label class="${mine(w)?'':'other'}"><input type="checkbox" data-id="${s.id}.${k}"${has(s.id+'.'+k)?' checked':''}><span>${esc(t)}</span><b class="tag ${w}">${WHO[w]}</b></label></li>`).join('')}</ul>
 ${s.path?`<div class="path" aria-label="Where to find it">${s.path.map(x=>`<b>${esc(x)}</b>`).join('<i aria-hidden="true">›</i>')}</div>`:''}
 ${s.vals?`<table class="vals"><tbody>${s.vals.map(([a,b])=>`<tr><td>${esc(a)}</td><td><code>${esc(b)}</code></td><td><button class="btn" data-copy="${esc(b)}" aria-label="Copy ${esc(a)}">Copy</button></td></tr>`).join('')}</tbody></table>`:''}
 ${s.warn?`<div class="warn"><b>Careful</b>${esc(s.warn)}</div>`:''}
 ${s.links?`<div class="links">${s.links.map(([t,u])=>`<a class="btn" href="${esc(u)}" target="_blank" rel="noopener">${esc(t)} ↗</a>`).join('')}</div>`:''}
 ${(s.img||[]).filter(i=>bizOk(i[3])).map(([f,c,by])=>`<figure><button data-img="img/${f}.jpg" data-cap="${esc(c)}" aria-label="Enlarge picture: ${esc(c)}"><img src="img/${f}.jpg" alt="${esc(c)}" loading="lazy"></button><figcaption>${esc(c)} Picture: ${esc(by)}</figcaption></figure>`).join('')}
 ${s.src?`<p class="src">Source: ${s.src.map(([t,u])=>`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>`).join(', ')}</p>`:''}</div></details>`}
function nextOf(all){for(const s of all)if(!fin(s)){const k=s.do.findIndex(([w],i)=>mine(w)&&!has(s.ids[i]));if(k>=0)return{s,t:s.do[k][1]}}return null}
function head(P){const all=P.flatMap(p=>p.steps),ids=all.flatMap(s=>s.do.map(([w],k)=>mine(w)?s.ids[k]:null).filter(Boolean)),d=ids.filter(has).length;
 $('#cnt').textContent=`${d} of ${ids.length} done${S.who==='o'?' for the owner':S.who==='d'?' for the developer':''}`;$('#fill').style.width=(ids.length?d/ids.length*100:0)+'%';
 const nx=nextOf(all),early=all.filter(s=>s.wait&&!fin(s)&&!['go','t12','gver','gpay','aenr'].includes(s.id));
 $('#next').innerHTML=nx?`<div><p>Do this next</p><h2>${esc(nx.t)}</h2><p>Step ${nx.s.n}: ${esc(nx.s.t)}</p></div><a class="btn p" href="#${nx.s.id}">Open step ${nx.s.n}</a>`:`<div><h2>Everything here is done</h2><p>${S.who==='all'?'The app is ready for the stores.':'Check with the other side for what is left.'}</p></div>`;
 $('#early').hidden=!early.length;$('#early ul').innerHTML=early.map(s=>`<li><a href="#${s.id}">${esc(s.t)}: ${esc(s.time.toLowerCase())}</a></li>`).join('');
 $('#nav').innerHTML=P.map(p=>{const k=p.steps.filter(fin).length;return `<a href="#p${p.i}" class="${k===p.steps.length?'fin':''}"><span>${esc(p.t)}</span><small>${k===p.steps.length?'Done':k+'/'+p.steps.length}</small></a>`}).join('')+'<hr><a href="#costs">What it costs</a><a href="#words">Words explained</a>'}
function draw(){const P=steps();
 $('#main').innerHTML=`<section class="box next" id="next"></section>
 <section class="box"><h2 style="font-size:18px">Three rules</h2><ul class="rules"><li><b>Every account belongs to the business.</b> The developer is invited as a user.</li><li><b>The owner signs, pays and shows ID in person.</b> The developer can sit beside them, but cannot do it for them.</li><li><b>Nobody shares passwords, codes or ID scans.</b> Not by chat, not by e-mail.</li></ul></section>
 <section class="box" id="early"><h2 style="font-size:18px">Start these early</h2><p style="margin:4px 0 0;color:var(--mute)">They depend on other people and take the longest.</p><ul class="early"></ul></section>
 ${P.map(p=>`<section class="phase sect" id="p${p.i}"><h2>${esc(p.t)}</h2><p>${esc(p.s)}</p>${p.steps.map(card).join('')}</section>`).join('')}
 <section class="box sect" id="costs"><h2>What it costs</h2><div class="scroll"><table class="t"><thead><tr><th>For</th><th>Price</th><th>When</th></tr></thead><tbody>${COSTS.filter(c=>storeOk(c[3])).map(c=>`<tr><td>${esc(c[0])}</td><td>${esc(c[1])}</td><td>${esc(c[2])}</td></tr>`).join('')}</tbody></table></div><p class="src" style="margin-top:10px">Store prices are before local tax. Google has announced a lower share for plans. We found no date for India yet.</p></section>
 <section class="box sect" id="words"><h2>Words explained</h2><dl>${WORDS.map(([a,b])=>`<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></section>`;
 head(P);for(const g of $$('[data-k]'))for(const b of $$('button',g))b.setAttribute('aria-pressed',S[g.dataset.k]===b.dataset.v)}
function theme(){S.theme==='auto'?delete document.documentElement.dataset.theme:document.documentElement.dataset.theme=S.theme}
let tt;const toast=t=>{$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(tt);tt=setTimeout(()=>$('#toast').classList.remove('on'),2600)};
async function copy(t,m){try{await navigator.clipboard.writeText(t);toast(m)}catch{prompt('Copy this:',t)}}
function goTo(){const id=decodeURIComponent(location.hash.slice(1)),e=/^[a-z0-9]+$/i.test(id)&&document.getElementById(id);if(!e)return;if(e.matches('details')){e.open=true;open.add(id)}e.scrollIntoView()}
document.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;
 const g=b.closest('[data-k]');if(g){S[g.dataset.k]=b.dataset.v;save();theme();draw();return}
 if(b.dataset.copy)return copy(b.dataset.copy,'Copied');
 if(b.dataset.img){const d=$('#big');$('img',d).src=b.dataset.img;$('img',d).alt=$('p',d).textContent=b.dataset.cap;d.showModal();return}
 if(b.closest('dialog'))return $('#big').close();
 if(b.matches('a[href^="#"]')&&b.hash===location.hash){e.preventDefault();goTo()}});
$('#big').addEventListener('click',e=>{if(e.target===e.currentTarget)e.currentTarget.close()});
document.addEventListener('toggle',e=>{if(e.target.matches?.('.step'))e.target.open?open.add(e.target.id):open.delete(e.target.id)},true);
document.addEventListener('change',e=>{const id=e.target.dataset?.id;if(!id)return;S.done=S.done.filter(x=>x!==id);if(e.target.checked)S.done.push(id);save();
 const P=steps(),s=P.flatMap(p=>p.steps).find(s=>s.ids.includes(id)),d=document.getElementById(s.id),f=fin(s);d.classList.toggle('fin',f);$('.n',d).textContent=f?'✓':s.n;head(P)});
$('#share').onclick=()=>{const u=new URL(location.href);u.hash='s='+[S.biz,S.store,...S.done].join(',');copy(u.href,'Link copied. It carries the ticks and nothing else.')};
$('#reset').onclick=()=>{if(confirm('Clear all ticks on this device?')){S.done=[];save();draw()}};
let sent=null;function fromLink(){if(!location.hash.startsWith('#s='))return;const [biz,store,...done]=decodeURIComponent(location.hash.slice(3)).split(',');sent=clean({biz,store,done});history.replaceState(null,'',location.pathname);
 if(S.done.length)$('#got').hidden=false;else use()}
function use(){S={...S,biz:sent.biz,store:sent.store,done:sent.done};save();$('#got').hidden=true;draw();toast('Progress loaded')}
$('#use').onclick=use;$('#skip').onclick=()=>$('#got').hidden=true;
addEventListener('hashchange',()=>location.hash.startsWith('#s=')?fromLink():goTo());
theme();draw();fromLink();goTo();
