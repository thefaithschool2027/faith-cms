/* The Faith School — site script. Developed by Syed Muhammad Tayyab */
{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* intro splash: blue crest, once per visit */
const sp=$('#splash');
/* stays up while the page loads its photos and data, at least ~1.4s, at most 7s */
if(sp&&!root_hasNoIntro()){let gone=false;const hide=()=>{if(gone)return;gone=true;sp.classList.add('out');try{sessionStorage.setItem('faith-intro','1')}catch(e){}setTimeout(()=>{sp.remove();dispatchEvent(new Event('faith:intro-done'))},700)};
 const ready=()=>setTimeout(hide,Math.max(reduce?0:1400-performance.now(),250));
 if(document.readyState==='complete')ready();else addEventListener('load',ready);
 setTimeout(hide,7000);sp.addEventListener('click',hide)}
function root_hasNoIntro(){return document.documentElement.classList.contains('no-intro')}

/* theme */
const root=document.documentElement,tb=$('#theme');
const ic={moon:'<path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10z"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>'};
const setT=t=>{root.dataset.theme=t;if(tb){tb.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${ic[t==='dark'?'sun':'moon']}</svg>`;tb.setAttribute('aria-label',t==='dark'?'Switch to light theme':'Switch to dark theme')}store.set('faith-theme',t)};
setT(root.dataset.theme||'light');
if(tb)tb.addEventListener('click',()=>setT(root.dataset.theme==='dark'?'light':'dark'));

/* navigation */
const menu=$('#menu'),bg=$('#burger');
/* "All pages" button: hover on desktop, tap/click everywhere, Esc or outside click to close */
const ap=$('#allPages');let apT,apAt=0;
const apPos=()=>{if(!ap||!bg)return;if(matchMedia('(max-width:760px)').matches){ap.style.top=ap.style.right='';return}
 const h=$('header.site').getBoundingClientRect(),b=bg.getBoundingClientRect();ap.style.top=Math.round(h.bottom-6)+'px';ap.style.right=Math.max(16,Math.round(innerWidth-b.right))+'px'};
addEventListener('scroll',()=>{if(ap&&!ap.hidden)apPos()},{passive:true});
const apSet=open=>{if(!ap||!bg)return;clearTimeout(apT);if(open===!ap.hidden)return;if(open){apPos();apAt=Date.now()}ap.hidden=!open;bg.setAttribute('aria-expanded',open);bg.classList.toggle('on',open);document.documentElement.classList.toggle('allp-open',open&&matchMedia('(max-width:760px)').matches)};
if(bg&&ap){
 bg.addEventListener('click',e=>{e.stopPropagation();const o=ap.hidden||(Date.now()-apAt<500);apSet(o);if(o&&e.detail===0){const f=$('.allp-a',ap);f&&f.focus()}});
 const hover=matchMedia('(hover:hover) and (pointer:fine)');
 const enter=()=>{if(hover.matches){clearTimeout(apT);apSet(true)}},leave=()=>{if(hover.matches){clearTimeout(apT);apT=setTimeout(()=>apSet(false),260)}};
 [bg,ap].forEach(el=>{el.addEventListener('mouseenter',enter);el.addEventListener('mouseleave',leave)});
 $('.allp-x',ap).addEventListener('click',()=>{apSet(false);bg.focus({preventScroll:true})});
 document.addEventListener('click',e=>{if(!ap.hidden&&!e.target.closest('#allPages')&&!e.target.closest('#burger'))apSet(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!ap.hidden){apSet(false);bg.focus({preventScroll:true})}});
 addEventListener('resize',()=>{if(!ap.hidden){apPos();document.documentElement.classList.toggle('allp-open',matchMedia('(max-width:760px)').matches)}});
}
$$('.dd>button').forEach(b=>b.addEventListener('click',()=>{const d=b.parentElement,o=!d.classList.contains('open');$$('.dd').forEach(x=>x.classList.remove('open'));d.classList.toggle('open',o);b.setAttribute('aria-expanded',o)}));
document.addEventListener('click',e=>{if(!e.target.closest('.dd'))$$('.dd').forEach(x=>{x.classList.remove('open');$('button',x).setAttribute('aria-expanded',false)})});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){$$('.dd').forEach(x=>x.classList.remove('open'));closeDrawer()}});

const topBtn=$('#topBtn');
addEventListener('scroll',()=>topBtn.classList.toggle('show',scrollY>600),{passive:true});
topBtn.addEventListener('click',()=>scrollTo({top:0}));
const io=new IntersectionObserver(es=>es.forEach(x=>{if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}}),{threshold:.08});
$$('.rv').forEach(el=>io.observe(el));

/* branch tabs */
const tabs=$$('.tabs button');
const pick=id=>{if(!$('#p-'+id))return;tabs.forEach(t=>t.setAttribute('aria-selected',t.dataset.b===id));$$('.bpanel').forEach(p=>p.hidden=p.id!=='p-'+id)};
tabs.forEach(t=>t.addEventListener('click',()=>{pick(t.dataset.b);try{history.replaceState(null,'','#'+t.dataset.b)}catch(e){}}));
const bs=$('#branchSel');
const fromHash=()=>{const h=location.hash.slice(1);if(h)pick(h);if(bs&&[...bs.options].some(o=>o.value===h))bs.value=h};
addEventListener('hashchange',fromHash);fromHash();
const find=$('#find');
if(find)find.addEventListener('submit',e=>{e.preventDefault();location.href='/branches#'+$('#findSel').value});

/* forms: admission & contact enquiries are saved to the school's admin inbox */
$$('form.f').forEach(f=>f.addEventListener('submit',async e=>{e.preventDefault();
 const ok=$('.ok',f),btn=$('button[type=submit]',f),fd=new FormData(f),data=Object.fromEntries(fd.entries());
 const sel=$('[name=campus]',f);if(sel&&sel.selectedIndex>-1)data.campus=sel.options[sel.selectedIndex].text;
 data.type=f.dataset.type||'admission';
 if(data.type==='franchise'){data.campus=[data.city,data.model].filter(Boolean).join(' — ');data.className=data.building||'';data.message=[data.background?'Background: '+data.background:'',data.message||''].filter(Boolean).join('\n');
  if(!data.city||data.city.trim().length<2){ok.style.display='block';ok.textContent='Please enter your proposed city or area.';$('[name=city]',f).focus();return}}
 if(!data.name||data.name.trim().length<2){ok.style.display='block';ok.textContent='Please enter your name.';$('[name=name]',f).focus();return}
 if(!/^[+\d][\d\s\-()]{6,}$/.test((data.phone||'').trim())){ok.style.display='block';ok.textContent='Please enter a valid phone number.';$('[name=phone]',f).focus();return}
 btn.disabled=true;const label=btn.textContent;btn.textContent='Sending…';
 try{const r=await fetch('/api/enquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error(j.error||'Could not send. Please call the school office.');
  ok.style.display='block';ok.textContent=data.type==='franchise'?`Thank you, ${data.name}! Your franchise enquiry has been received — our franchise team will call you within 2 working days.`:`Thank you, ${data.name}! Your ${data.type==='contact'?'message':'enquiry'} has been received — the ${data.campus||'school'} office will contact you soon.`;f.reset()}
 catch(err){ok.style.display='block';ok.textContent=err.message}
 finally{btn.disabled=false;btn.textContent=label}}));

/* ---------- uniform shop ---------- */
let list=store.get('faith-uniform',[]),favs=store.get('faith-favs',[]);
const cnt=$('#cartCnt'),drawer=$('#drawer');
const prodName=id=>{const p=$(`.prod[data-id="${id}"] h3`);return p?p.textContent:id};
const sync=()=>{
 $$('.prod').forEach(p=>{const id=p.dataset.id,inL=list.find(x=>x.id===id),a=$('.add',p),f=$('.fav',p);
  if(a){a.dataset.in=!!inL;a.textContent=inL?'✓ On your checklist':'Add to checklist'}
  if(f)f.setAttribute('aria-pressed',favs.includes(id))});
 if(cnt)cnt.textContent=list.length;
 const box=$('#listBox');if(!box)return;
 box.innerHTML=list.length?list.map(x=>`<div class="row"><div><b>${prodName(x.id)}</b><br><small>Size: ${x.size||'not chosen'}</small></div><button class="x" data-rm="${x.id}" aria-label="Remove ${prodName(x.id)}">Remove</button></div>`).join(''):'<p class="empty">Your checklist is empty. Add items from the uniform list.</p>';
 store.set('faith-uniform',list);store.set('faith-favs',favs)};
document.addEventListener('click',e=>{
 const s=e.target.closest('.sizes button');
 if(s){const g=s.parentElement;$$('button',g).forEach(b=>b.setAttribute('aria-pressed',b===s));const id=s.closest('.prod').dataset.id;$$(`.prod[data-id="${id}"] .sizes button`).forEach(b=>b.setAttribute('aria-pressed',b.textContent===s.textContent));const it=list.find(x=>x.id===id);if(it)it.size=s.textContent;sync();return}
 const a=e.target.closest('.add');
 if(a){const p=a.closest('.prod'),id=p.dataset.id,i=list.findIndex(x=>x.id===id);if(i>-1)list.splice(i,1);else{const sz=$('.sizes button[aria-pressed=true]',p);list.push({id,size:sz?sz.textContent:''})}sync();return}
 const f=e.target.closest('.fav');
 if(f){const id=f.closest('.prod').dataset.id;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];sync();return}
 const r=e.target.closest('[data-rm]');if(r){list=list.filter(x=>x.id!==r.dataset.rm);sync();return}
});
const openDrawer=()=>{if(!drawer)return;drawer.classList.add('open');$('.panel',drawer).focus()};
function closeDrawer(){if(drawer)drawer.classList.remove('open')}
const cb=$('#cartBtn');if(cb)cb.addEventListener('click',openDrawer);
$$('[data-close]').forEach(b=>b.addEventListener('click',closeDrawer));
const clr=$('#clearList');if(clr)clr.addEventListener('click',()=>{list=[];sync()});
const cpy=$('#copyList');if(cpy)cpy.addEventListener('click',async()=>{const t='Faith School uniform checklist:\n'+list.map(x=>`- ${prodName(x.id)}${x.size?' (size '+x.size+')':''}`).join('\n');try{await navigator.clipboard.writeText(t);cpy.textContent='Copied ✓'}catch(e){cpy.textContent='Copy not allowed here'}setTimeout(()=>cpy.textContent='Copy list',2000)});

/* filters for the full grid */
$$('.filters button').forEach(b=>b.addEventListener('click',()=>{const g=b.dataset.f;$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));
 $$('#pgrid .prod').forEach(p=>p.hidden=!(g==='all'||p.dataset.g.split(' ').includes(g)))}));

/* moving, draggable product rail */
$$('.rail').forEach(rail=>{
 const items=[...rail.children];
 items.forEach(it=>{const c=it.cloneNode(true);c.setAttribute('aria-hidden','true');$$('button,a',c).forEach(x=>x.tabIndex=-1);rail.appendChild(c)});
 let paused=reduce,hover=false,down=false,sx=0,sl=0,moved=0,last=0,pos=0,setting=false;
 const speed=.5;
 const half=()=>rail.scrollWidth/2;
 const apply=()=>{const h=half();if(h>0){pos=((pos%h)+h)%h}setting=true;rail.scrollLeft=pos};
 rail.addEventListener('scroll',()=>{if(setting){setting=false;return}pos=rail.scrollLeft;const h=half();if(pos>=h||pos<=0){pos=((pos%h)+h)%h||1;setting=true;rail.scrollLeft=pos}},{passive:true});
 const loop=t=>{const dt=last?Math.min(t-last,50):16;last=t;
  if(!paused&&!hover&&!down&&!document.hidden){pos+=speed*dt/16;apply()}
  requestAnimationFrame(loop)};
 requestAnimationFrame(loop);
 rail.addEventListener('mouseenter',()=>hover=true);rail.addEventListener('mouseleave',()=>hover=false);
 rail.addEventListener('focusin',()=>hover=true);rail.addEventListener('focusout',()=>hover=false);
 rail.addEventListener('touchstart',()=>{hover=true},{passive:true});rail.addEventListener('touchend',()=>setTimeout(()=>hover=false,1500),{passive:true});
 rail.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;down=true;moved=0;sx=e.clientX;sl=pos;rail.classList.add('drag')});
 addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;moved=Math.max(moved,Math.abs(dx));pos=sl-dx;apply()});
 addEventListener('pointerup',()=>{if(down){down=false;rail.classList.remove('drag')}});
 rail.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();moved=0}},true);
 rail.addEventListener('dragstart',e=>e.preventDefault());
 const nav=rail.parentElement.querySelector('.rail-nav');
 if(nav){const step=()=>(rail.children[0].getBoundingClientRect().width+22)*1;
  const glide=d=>{const from=pos,to=pos+d,t0=performance.now();paused||(hover=true);const st=t=>{const k=Math.min((t-t0)/400,1),e=1-Math.pow(1-k,3);pos=from+(to-from)*e;apply();if(k<1)requestAnimationFrame(st);else hover=false};requestAnimationFrame(st)};
  $('[data-dir=prev]',nav).addEventListener('click',()=>glide(-step()));
  $('[data-dir=next]',nav).addEventListener('click',()=>glide(step()));
  const pp=$('.pp',nav);if(pp){const lab=()=>{pp.textContent=paused?'▶ Play':'❚❚ Pause';pp.setAttribute('aria-pressed',paused)};lab();pp.addEventListener('click',()=>{paused=!paused;lab()})}}
});
sync();

/* lightbox for real photos */
const lbx=$('#lightbox');
if(lbx){let grp=[],k=0,last=null;const im=$('img',lbx),cap=$('.lb-c',lbx);
 const show=()=>{im.src=grp[k].dataset.src;im.alt=($('img',grp[k])||{}).alt||'';cap.textContent=`${k+1} / ${grp.length}`};
 const open=b=>{const g=b.dataset.lb;grp=[...new Set($$(`[data-lb="${g}"]`).map(x=>x.dataset.src))].map(src=>$$(`[data-lb="${g}"]`).find(x=>x.dataset.src===src));k=grp.findIndex(x=>x.dataset.src===b.dataset.src);last=b;show();lbx.hidden=false;$('.lb-x',lbx).focus()};
 const close=()=>{lbx.hidden=true;if(last)last.focus()};
 document.addEventListener('click',e=>{const b=e.target.closest('button[data-lb]');if(b)open(b)});
 $('.lb-x',lbx).addEventListener('click',close);lbx.addEventListener('click',e=>{if(e.target===lbx)close()});
 $('.lb-p',lbx).addEventListener('click',()=>{k=(k-1+grp.length)%grp.length;show()});$('.lb-n',lbx).addEventListener('click',()=>{k=(k+1)%grp.length;show()});
 document.addEventListener('keydown',e=>{if(lbx.hidden)return;if(e.key==='Escape')close();if(e.key==='ArrowRight'){k=(k+1)%grp.length;show()}if(e.key==='ArrowLeft'){k=(k-1+grp.length)%grp.length;show()}});}

/* core values: link cards and tree gears */
const vset=k=>{$$('.vg,.vcard').forEach(x=>x.classList.toggle('on',x.dataset.v===k))};
$$('.vcard,.vg').forEach(x=>{x.addEventListener('mouseenter',()=>vset(x.dataset.v));x.addEventListener('focus',()=>vset(x.dataset.v));x.addEventListener('mouseleave',()=>vset(''))});

/* ---------- social media page: live Facebook page feeds (one tab per campus) ---------- */
{
 const wall=$('#fbwall');
 if(wall){
  const frame=$('#fbFrame'),open=$('#fbOpen'),open2=$('#fbOpen2'),tabs=$$('.fb-tab',wall);let cur=tabs[0],lastW=0;
  const load=t=>{
   cur=t;tabs.forEach(b=>b.setAttribute('aria-selected',b===t));
   const href=t.dataset.href,feed=t.dataset.feed==='1',w=Math.max(180,Math.min(500,Math.floor(frame.clientWidth))),h=feed?(innerWidth<700?640:760):230;lastW=w;
   const src='https://www.facebook.com/plugins/page.php?href='+encodeURIComponent(href)+'&tabs='+(feed?'timeline':'')+'&width='+w+'&height='+h+'&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=true&lazy=true';
   frame.innerHTML='<div class="fb-loading"><span class="spin"></span>Loading posts…</div>';
   const f=document.createElement('iframe');f.title=t.querySelector('b').textContent+' on Facebook';f.width=w;f.height=h;f.style.height=h+'px';
   f.setAttribute('scrolling','no');f.setAttribute('frameborder','0');f.allow='encrypted-media; clipboard-write; web-share';f.src=src;
   f.addEventListener('load',()=>{const l=$('.fb-loading',frame);l&&l.remove()});
   frame.appendChild(f);
   if(!feed){const n=document.createElement('a');n.className='btn fb-more';n.href=href;n.target='_blank';n.rel='noopener';n.textContent='See all posts on Facebook ↗';frame.appendChild(n)}
   open.href=href;if(open2)open2.href=href;
  };
  tabs.forEach(t=>t.addEventListener('click',()=>{if(t!==cur||!frame.querySelector('iframe'))load(t)}));
  wall.addEventListener('keydown',e=>{const i=tabs.indexOf(document.activeElement);if(i<0)return;let n=-1;if(e.key==='ArrowDown'||e.key==='ArrowRight')n=(i+1)%tabs.length;if(e.key==='ArrowUp'||e.key==='ArrowLeft')n=(i-1+tabs.length)%tabs.length;if(n>-1){e.preventDefault();tabs[n].focus();load(tabs[n])}});
  // load when the wall scrolls into view, and re-fit the feed when the screen size changes
  const io=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){io.disconnect();load(cur)}},{rootMargin:'300px'});io.observe(wall);
  let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(frame.querySelector('iframe')&&Math.abs(Math.min(500,frame.clientWidth)-lastW)>40)load(cur)},400)});
 }
}

/* ---------- franchise: model buttons pre-select the form ---------- */
$$('[data-model]').forEach(a=>a.addEventListener('click',()=>{const s=$('#fr5');if(s)s.value=a.dataset.model}));

/* ---------- prospectus: auto pop-up after the intro, read online, download ---------- */
{
 const pm=$('#prosModal'),pv=$('#prosView');
 if(pm){
  let lastFocus=null;
  const lock=on=>document.documentElement.classList.toggle('pros-lock',on);
  const openM=()=>{lastFocus=document.activeElement;pm.hidden=false;lock(true);requestAnimationFrame(()=>pm.classList.add('show'));const b=$('[data-pros-read],[data-pros-dl]',pm);b&&b.focus({preventScroll:true})};
  const closeM=()=>{pm.classList.remove('show');setTimeout(()=>{pm.hidden=true;if(!pv||pv.hidden)lock(false)},220);try{localStorage.setItem('faith-pros-seen',pm.dataset.v)}catch(e){}lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})};
  /* reader */
  let cur=1,N=pv?+pv.dataset.n:0;const dir=pv?pv.dataset.dir:'';
  const pad=n=>String(n).padStart(2,'0');
  const pages=pv&&$('#pvPages'),thumbs=pv&&$('#pvThumbs');
  const show=n=>{if(!pv)return;cur=Math.max(1,Math.min(N,n));
   pages.innerHTML=`<img src="${dir}/p${pad(cur)}.webp" alt="Prospectus page ${cur} of ${N}" draggable="false">`;
   [cur+1,cur-1].forEach(k=>{if(k>=1&&k<=N){const i=new Image();i.src=`${dir}/p${pad(k)}.webp`}});
   $('#pvNum').textContent=cur;$('#pvPrev').disabled=cur===1;$('#pvNext').disabled=cur===N;
   $$('button',thumbs).forEach(b=>{const a=+b.dataset.pg===cur;b.classList.toggle('on',a);if(a)b.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'})});
   pages.scrollTop=0;pages.scrollLeft=0};
  const openV=(n=1)=>{if(!pv){const d=$('[data-pros-dl]');d&&window.open(d.href,'_blank');return}
   if(!pm.hidden){pm.classList.remove('show');pm.hidden=true;try{localStorage.setItem('faith-pros-seen',pm.dataset.v)}catch(e){}}
   pv.hidden=false;lock(true);pv.classList.remove('zoom');show(n);$('[data-pv-close]',pv).focus({preventScroll:true})};
  const closeV=()=>{pv.hidden=true;lock(false)};
  document.addEventListener('click',e=>{
   const t=e.target.closest('[data-pros-open],[data-pros-read],[data-pros-close],[data-pv-close]');if(!t)return;
   if(t.matches('[data-pros-open]')){e.preventDefault();openM()}
   else if(t.matches('[data-pros-read]')){e.preventDefault();openV(1)}
   else if(t.matches('[data-pros-close]'))closeM();
   else closeV()});
  pm.addEventListener('click',e=>{if(e.target===pm)closeM()});
  $$('[data-pros-dl]').forEach(a=>a.addEventListener('click',()=>{try{localStorage.setItem('faith-pros-seen',pm.dataset.v)}catch(e){}}));
  if(pv){
   $('#pvPrev').addEventListener('click',()=>show(cur-1));$('#pvNext').addEventListener('click',()=>show(cur+1));
   thumbs.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');b&&show(+b.dataset.pg)});
   $('#pvZoom').addEventListener('click',()=>pv.classList.toggle('zoom'));
   pages.addEventListener('dblclick',()=>pv.classList.toggle('zoom'));
   let sx=0,sy=0;pages.addEventListener('touchstart',e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
   pages.addEventListener('touchend',e=>{if(pv.classList.contains('zoom'))return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.3)show(cur+(dx<0?1:-1))},{passive:true});
  }
  document.addEventListener('keydown',e=>{
   if(pv&&!pv.hidden){if(e.key==='Escape')closeV();else if(e.key==='ArrowRight'||e.key==='PageDown')show(cur+1);else if(e.key==='ArrowLeft'||e.key==='PageUp')show(cur-1);else if(e.key==='Home')show(1);else if(e.key==='End')show(N);return}
   if(!pm.hidden&&e.key==='Escape')closeM()});
  /* first visit: open automatically once the intro animation finishes */
  let seen=false;try{seen=localStorage.getItem('faith-pros-seen')===pm.dataset.v}catch(e){seen=true}
  if(pm.dataset.auto==='1'&&!seen&&!location.pathname.startsWith('/admin')){
   let fired=false;const go=()=>{if(fired)return;fired=true;setTimeout(()=>{if(pm.hidden&&(!pv||pv.hidden))openM()},500)};
   if($('#splash')&&!root_hasNoIntro())addEventListener('faith:intro-done',go,{once:true});else if(document.readyState==='complete')setTimeout(go,900);else addEventListener('load',()=>setTimeout(go,900),{once:true});
  }
 }
}

/* ---------- study resources: category filter, search & syllabus reader ---------- */
{
 const groups=$('#resGroups');
 if(groups){
  const cats=$$('[data-res-cat]'),search=$('#resSearch'),empty=$('#resEmpty'),reset=$('#resReset');
  let activeCat='all',q='';
  const apply=()=>{
   let total=0;
   $$('[data-cat-group]',groups).forEach(g=>{
    let vis=0;
    $$('.res-card',g).forEach(c=>{
     const matchCat=activeCat==='all'||c.dataset.cat===activeCat;
     const matchQ=!q||(c.dataset.q||'').includes(q);
     const show=matchCat&&matchQ;
     c.hidden=!show;
     if(show){vis++;total++}
    });
    g.hidden=vis===0;
   });
   if(empty)empty.hidden=total>0;
  };
  cats.forEach(b=>b.addEventListener('click',()=>{
   activeCat=b.dataset.resCat;
   cats.forEach(x=>x.setAttribute('aria-pressed',x===b));
   apply();
  }));
  if(search)search.addEventListener('input',()=>{q=search.value.trim().toLowerCase();apply()});
  if(reset)reset.addEventListener('click',()=>{
   activeCat='all';q='';
   if(search)search.value='';
   cats.forEach(x=>x.setAttribute('aria-pressed',x.dataset.resCat==='all'));
   apply();
  });

  const modal=$('#resModal'),dataEl=$('#resData');
  let resMap={};
  if(dataEl){try{resMap=JSON.parse(dataEl.textContent||'{}')}catch(e){}}
  if(modal){
   let lastFocus=null;
   const titleEl=$('#resModalTitle'),gradeEl=$('#resModalGrade'),dlEl=$('#resModalDl'),bodyEl=$('#resModalBody'),closeBtn=$('#resModalClose');
   const close=()=>{modal.hidden=true;document.documentElement.classList.remove('pros-lock');lastFocus&&lastFocus.focus&&lastFocus.focus({preventScroll:true})};
   const open=id=>{
    const item=resMap[id];if(!item)return;
    lastFocus=document.activeElement;
    gradeEl.textContent=`${item.grade} · ${item.extLabel}${item.size?' · '+item.size:''}`;
    titleEl.textContent=item.title;
    dlEl.href=item.url;dlEl.setAttribute('download',item.filename);
    bodyEl.innerHTML='';
    if(item.summary){const p=document.createElement('p');p.className='res-note';p.textContent=item.summary;bodyEl.appendChild(p)}
    (item.sections||[]).forEach(sec=>{
     const box=document.createElement('div');box.className='res-sec';
     const h=document.createElement('h3');h.textContent=sec.heading;box.appendChild(h);
     if(sec.items&&sec.items.length){
      const ul=document.createElement('ul');
      sec.items.forEach(txt=>{const li=document.createElement('li');li.textContent=txt;ul.appendChild(li)});
      box.appendChild(ul);
     }
     bodyEl.appendChild(box);
    });
    modal.hidden=false;document.documentElement.classList.add('pros-lock');
    closeBtn&&closeBtn.focus({preventScroll:true});
   };
   document.addEventListener('click',e=>{const b=e.target.closest('[data-res-open]');if(b){e.preventDefault();open(b.dataset.resOpen)}});
   closeBtn&&closeBtn.addEventListener('click',close);
   modal.addEventListener('click',e=>{if(e.target===modal)close()});
   document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
  }
 }
}
}
