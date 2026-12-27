import puppeteer from 'puppeteer-core';
const CHROME='/home/hatch/workspace/tools/shorts-stack/.cache/puppeteer/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let fail=0;
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-gpu']});
for(const [w,h,touch,name] of [[1440,900,false,'desktop'],[390,844,true,'mobile']]){
 const page=await browser.newPage();await page.setViewport({width:w,height:h,isMobile:touch,hasTouch:touch});
 let err='';page.on('pageerror',e=>err=e.message);page.on('console',m=>{if(m.type()==='error')err+=m.text()});
 await page.goto('file:///home/hatch/workspace/saucepin-liquid-nav/submission/index.html',{waitUntil:'load'});await sleep(600);
 const info=await page.evaluate(()=>{const r=document.querySelector('.shell').getBoundingClientRect();return{apps:document.querySelectorAll('.app').length,left:Math.round(r.left),right:Math.round(r.right),backdrop:getComputedStyle(document.querySelector('.bar')).backdropFilter,scale:document.querySelector('feDisplacementMap')?.getAttribute('scale'),overflow:document.documentElement.scrollWidth-innerWidth}});
 console.log(name,JSON.stringify(info),'err=',err);
 if(info.apps!==8||info.left<0||info.right>w||info.overflow>0||err)fail++;
 // hover magnification desktop / tap start both
 const box=await page.evaluate(()=>{const r=document.querySelector('[data-id="music"]').getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}});
 if(!touch){await page.mouse.move(box.x,box.y);await sleep(700);
  const sc=await page.evaluate(()=>document.querySelector('[data-id="music"] .tile').style.transform);console.log(' hover transform',sc);
  const m=/scale\(([\d.]+)\)/.exec(sc);if(!m||+m[1]<1.3)fail++;}
 await page.screenshot({path:`submission/slim-${name}.png`});
 await page.evaluate(()=>document.querySelector('#startBtn').click());await sleep(400);
 await page.keyboard.type('mus');await sleep(300);
 const res=await page.evaluate(()=>[...document.querySelectorAll('#res button')].map(e=>e.textContent.trim()));
 console.log(' start filter',res.join(','));if(res.join()!=='Music')fail++;
 if(!touch)await page.screenshot({path:'submission/slim-start.png'});
 // calendar + tray smoke
 await page.evaluate(()=>document.querySelector('#clockBtn').click());await sleep(300);
 const cal=await page.evaluate(()=>!!document.querySelector('.days .today'));console.log(' calendar today',cal);if(!cal)fail++;
 await page.evaluate(()=>document.querySelector('#trayBtn').click());await sleep(300);
 const tog=await page.evaluate(()=>document.querySelectorAll('.tog').length);console.log(' tray toggles',tog);if(tog!==6)fail++;
 await page.close();
}
await browser.close();console.log(fail?'FAIL '+fail:'ALL PASS');process.exit(fail?1:0);
