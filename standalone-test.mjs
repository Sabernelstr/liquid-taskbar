import puppeteer from 'puppeteer-core';
const CHROME='/home/hatch/workspace/tools/shorts-stack/.cache/puppeteer/chrome-headless-shell/linux-159.0.8154.112/chrome-headless-shell-linux64/chrome-headless-shell';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const browser=await puppeteer.launch({executablePath:CHROME,args:['--no-sandbox','--disable-gpu']});
let fail=0;
for(const [w,h,touch] of [[1440,900,false],[390,844,true],[360,740,true]]){
 const page=await browser.newPage();await page.setViewport({width:w,height:h,isMobile:touch,hasTouch:touch});
 let err='';page.on('pageerror',e=>err=e.message);
 await page.goto('file:///home/hatch/workspace/saucepin-liquid-nav/submission/index.html',{waitUntil:'load'});await sleep(700);
 const info=await page.evaluate(()=>{const r=document.querySelector('.lt-shell').getBoundingClientRect();
  return{apps:document.querySelectorAll('[data-app-id]').length,icons:document.querySelectorAll('[data-app-id] .app-tile').length,
  left:Math.round(r.left),right:Math.round(r.right),
  backdrop:getComputedStyle(document.querySelector('.lt-bar')).backdropFilter,
  displacement:document.querySelector('feDisplacementMap')?.getAttribute('scale')}});
 const ok=info.apps===8&&info.icons===8&&info.left>=0&&info.right<=w&&!err;
 if(!ok)fail++;
 console.log(w,ok?'PASS':'FAIL',JSON.stringify(info),'err=',err);
 await page.evaluate(()=>document.querySelector('[aria-label="Start"]').click());await sleep(450);
 await page.keyboard.type('mus');await sleep(350);
 const res=await page.evaluate(()=>[...document.querySelectorAll('.lt-start-app small')].map(e=>e.textContent));
 console.log(' start filter',res.join(',')); if(res.join()!=='Music')fail++;
 await page.screenshot({path:`submission/standalone-${w}.png`});
 await page.close();
}
await browser.close();process.exit(fail?1:0);
