const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();
for(const vw of [1440,1024,768,390,360,320]){const p=await (await b.newContext({reducedMotion:'reduce',viewport:{width:vw,height:800}})).newPage();await p.goto('http://localhost:4321/about/',{waitUntil:'networkidle'});
const r=await p.evaluate(()=>{const hc=document.querySelector('.site-header .container');const cs=getComputedStyle(hc);const L=hc.getBoundingClientRect().left+parseFloat(cs.paddingLeft),R=hc.getBoundingClientRect().right-parseFloat(cs.paddingRight);
const q=s=>document.querySelector(s).getBoundingClientRect();const rect=document.querySelector('.icons a:last-child svg rect').getBoundingClientRect();
const navs=[...document.querySelectorAll('.nav ul a')].map(a=>a.getBoundingClientRect());const ic=[...document.querySelectorAll('.icons a')].map(a=>a.getBoundingClientRect());
return {L:+L.toFixed(1),R:+R.toFixed(1),logoL:+q('.logo img').left.toFixed(1),navL:+navs[0].left.toFixed(1),navR:+navs[3].right.toFixed(1),iconGlyphR:+(rect.right+0.8).toFixed(1),logoMid:+(q('.logo img').top+q('.logo img').height/2).toFixed(1),navMid:+(navs[0].top+navs[0].height/2).toFixed(1),iconMid:+(ic[0].top+ic[0].height/2).toFixed(1),headerH:Math.round(q('.site-header').height),overflow:document.documentElement.scrollWidth>innerWidth,tap:Math.round(navs[0].height)}});
console.log(vw,JSON.stringify(r));}
await b.close()})();
