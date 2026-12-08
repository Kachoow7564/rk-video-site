const {chromium}=require('playwright');
const pages=['/','/about/','/works/','/works/matsushita-megumi/','/works/the-shift-ed/','/works/conference-2025-op/','/privacy/'];
(async()=>{const b=await chromium.launch();
for(const vw of [1440,768,390,360,320]){const p=await (await b.newContext({reducedMotion:'reduce',viewport:{width:vw,height:800}})).newPage();console.log('=====',vw);
 const seen=new Set();
 for(const u of pages){await p.goto('http://localhost:4321'+u,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
  const r=await p.evaluate(()=>[...document.querySelectorAll('main .display')].map(e=>{const range=document.createRange();const lines=[];let cur=null,last=null;
    const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let n;while(n=walker.nextNode()){for(let i=0;i<n.length;i++){range.setStart(n,i);range.setEnd(n,i+1);const rc=range.getBoundingClientRect();if(!rc.width)continue;const y=Math.round(rc.top);if(last===null||Math.abs(y-last)>4){lines.push('');last=y}lines[lines.length-1]+=n.data[i];}}
    const er=e.getBoundingClientRect();return {t:lines.join(' / '),n:lines.length,over:er.right>innerWidth-19.5||e.scrollWidth>e.clientWidth+1,fs:parseFloat(getComputedStyle(e).fontSize).toFixed(1)}}));
  for(const x of r){if(x.n>1||x.over){const k=x.t;if(!seen.has(k)){seen.add(k);console.log(`  ${x.fs}px ${x.over?'!!OVER ':''}${x.t}`)}}}
 }}
await b.close()})();
