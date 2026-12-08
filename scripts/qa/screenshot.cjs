const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const out=process.argv[2];const widths=process.argv[3].split(',').map(Number);const pages=JSON.parse(process.argv[4]);
for(const vw of widths){const c=await b.newContext({reducedMotion:'reduce',viewport:{width:vw,height:900},deviceScaleFactor:1});const p=await c.newPage();
 for(const [n,u] of pages){await p.goto('http://localhost:4321'+u,{waitUntil:'networkidle'});await p.addStyleTag({content:'.rise,.load>*{animation:none!important}'});await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)});await p.waitForTimeout(300);
  await p.screenshot({path:`${out}/${n}-${vw}.png`,fullPage:true});}
 await c.close();}
await b.close()})();
