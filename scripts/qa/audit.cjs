const {chromium}=require('playwright');
const pages=[['home','/'],['about','/about/'],['works','/works/'],['w-hito','/works/hitotoshite/'],['w-share','/works/sharevalue/'],['w-op','/works/conference-2025-op/'],['w-matsu','/works/matsushita-megumi/'],['w-ed','/works/the-shift-ed/'],['w-wevima','/works/wevima/'],['w-shini','/works/shinigami-to-ningen/'],['w-photo','/works/portrait/'],['contact','/contact/'],['privacy','/privacy/'],['e404','/404.html']];
(async()=>{const b=await chromium.launch();
for(const vw of (process.argv[2]||'1920,1440,1280,1024,768,390,360,320').split(',').map(Number)){
 const ctx=await b.newContext({reducedMotion:'reduce',viewport:{width:vw,height:900}});const p=await ctx.newPage();
 const bad=[];p.on('console',m=>{if(m.type()==='error')bad.push('console:'+m.text().slice(0,80))});p.on('requestfailed',r=>bad.push('failed:'+r.url().slice(-60)));p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+':'+r.url().slice(-60))});
 console.log(`\n===== ${vw}px`);
 for(const [n,u] of pages){
  bad.length=0;
  await p.goto('http://localhost:4321'+u,{waitUntil:'networkidle'});
  await p.addStyleTag({content:'*{animation:none!important;transition:none!important}'});
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,25))}scrollTo(0,0)});await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{
   const hc=document.querySelector('.site-header .container');const cs=getComputedStyle(hc);
   const L=hc.getBoundingClientRect().left+parseFloat(cs.paddingLeft),R=hc.getBoundingClientRect().right-parseFloat(cs.paddingRight);
   const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>1&&r.height>1&&s.visibility!=='hidden'&&!e.closest('.hp,.visually-hidden')&&!e.classList.contains('visually-hidden')};
   const tag=e=>e.tagName.toLowerCase()+(typeof e.className==='string'&&e.className?'.'+e.className.trim().split(/\s+/).join('.'):'');
   const out={};
   out.overflow=document.documentElement.scrollWidth>innerWidth;
   // 画面外にはみ出す要素
   out.outside=[...document.querySelectorAll('body *')].filter(vis).filter(e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+0.5||r.left<-0.5}).slice(0,4).map(tag);
   // 本文の左端：main 直下のまとまりの中の文字要素で、左端がコンテナ左と違い、かつ列の中にもいないもの
   const lefts={};
   for(const e of [...document.querySelectorAll('main h1,main h2,main h3,main p,main .label,main dl,main ul,main form,main figure,main .video,main .back,main .meta,main a.text-link, .site-footer .brand, .contact .word, .contact .lead, .site-header .logo')].filter(vis)){const x=Math.round(e.getBoundingClientRect().left*2)/2;(lefts[x]=lefts[x]||[]).push(tag(e))}
   out.L=L;out.R=R;out.lefts=Object.fromEntries(Object.entries(lefts).map(([k,v])=>[k,[...new Set(v)].slice(0,6).join(' ')]));
   // 右端までいっぱいに伸びるはずの要素
   const full=[...document.querySelectorAll('main .video, main dl.summary, main ul.work-grid, main ul.rows, main .services ul, main nav.next, .contact .container > a, main .intro, main ul.stills')].filter(vis).map(e=>[tag(e),Math.round(e.getBoundingClientRect().left*2)/2,Math.round(e.getBoundingClientRect().right*2)/2]).filter(([t,l,r])=>Math.abs(l-L)>0.6||Math.abs(r-R)>0.6);
   out.fullBad=full;
   const hb=document.querySelector('.site-header').getBoundingClientRect().bottom;
   const first=document.querySelector('main .label, main .back');const h1=document.querySelector('main h1');
   out.top=Math.round(first.getBoundingClientRect().top-hb);out.h1top=Math.round(h1.getBoundingClientRect().top-hb);out.h1fs=getComputedStyle(h1).fontSize;out.h1lines=Math.round(h1.getBoundingClientRect().height/parseFloat(getComputedStyle(h1).lineHeight));
   out.imgBroken=[...document.images].filter(i=>!(i.complete&&i.naturalWidth>0)).map(i=>i.src.slice(-40));
   // 画像の比率が指定とずれて歪んでいないか（object-fit なしで伸びている）
   out.distort=[...document.querySelectorAll('main img')].filter(i=>{const s=getComputedStyle(i);if(s.objectFit==='cover')return false;const r=i.getBoundingClientRect();return Math.abs(r.width/r.height-i.naturalWidth/i.naturalHeight)>0.02}).map(i=>i.src.slice(-30));
   const cta=document.querySelector('.contact');const f=document.querySelector('.site-footer');
   const mainEl=document.querySelector('main');
   if(cta){const kids=[...mainEl.children].filter(vis);const before=kids[kids.indexOf(cta)-1];
    const lastInner=before?[...before.querySelectorAll('*')].filter(vis).reduce((m,e)=>Math.max(m,e.getBoundingClientRect().bottom),0):0;
    out.ctaGap=Math.round(cta.getBoundingClientRect().top-lastInner);out.footGap=Math.round(f.getBoundingClientRect().top-cta.getBoundingClientRect().bottom);}
   else{const lastInner=[...mainEl.querySelectorAll('*')].filter(vis).reduce((m,e)=>Math.max(m,e.getBoundingClientRect().bottom),0);out.ctaGap='-';out.footGap=Math.round(f.getBoundingClientRect().top-lastInner);}
   out.footBottom=Math.round(f.getBoundingClientRect().bottom+scrollY-Math.max(document.documentElement.scrollHeight,innerHeight));
   // 12列の格子に乗っているか
   const gapEl=document.createElement('div');gapEl.style.cssText='position:absolute;width:var(--col-gap)';document.body.appendChild(gapEl);const g=gapEl.getBoundingClientRect().width;gapEl.remove();
   const cw=(R-L-11*g)/12;const starts=[...Array(12)].map((_,i)=>L+i*(cw+g));const ends=starts.map(x=>x+cw);
   const on=(x,arr)=>arr.some(a=>Math.abs(a-x)<0.75);
   out.offGrid=innerWidth<=760?[]:[...document.querySelectorAll('main .pair > *, main .row > *, main .contact-page > *, main .text, main li.work-card, main .stills > li, main .summary dt, main .summary dd')].filter(vis).map(e=>{const r=e.getBoundingClientRect();return [tag(e).slice(0,28),Math.round(r.left),Math.round(r.right),on(r.left,starts),on(r.right,ends)]}).filter(x=>!x[3]||!x[4]).slice(0,5);
   out.fonts=[...document.fonts].filter(x=>x.status!=='loaded').map(x=>x.family);
   return out;});
  const offL=Object.entries(r.lefts).filter(([k])=>Math.abs(k-r.L)>0.6);
  console.log(`${n.padEnd(9)} top ${r.top} h1top ${r.h1top} h1 ${r.h1fs}×${r.h1lines}行 ctaGap ${r.ctaGap} footGap ${r.footGap}`+(r.overflow?' !!OVERFLOW':'')+(r.outside.length?' outside:'+r.outside.join(','):'')+(r.fullBad.length?' fullBad:'+JSON.stringify(r.fullBad):'')+(r.imgBroken.length?' imgBroken:'+r.imgBroken:'')+(r.distort.length?' distort:'+r.distort:'')+(bad.length?' net:'+bad.join('|'):'')+(r.fonts.length?' fonts:'+r.fonts:'')+(r.offGrid.length?' OFFGRID:'+JSON.stringify(r.offGrid):'')+(r.footBottom?' footBottom:'+r.footBottom:''));
  if(offL.length) console.log('          offL(L='+r.L+'):',JSON.stringify(Object.fromEntries(offL)));
 }
 await ctx.close();
}
await b.close()})();
