const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{for(const [name,engine,opts] of [['Firefox',firefox,{}],['Chromium',chromium,{executablePath:process.env.CHROMIUM}]]){
 const b=await engine.launch({headless:true,...opts});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768},colorScheme:'dark'}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve('GroundSurf-GPR.html'));
 await p.locator('#velocityPanel summary').first().click();await p.locator('#syntheticPicks').click();
 await p.getByText('Test velocity assumptions',{exact:true}).click();
 await p.locator('#sensitivityTime').fill('1');await p.locator('#sensitivityOffset').fill('.02');await p.locator('#runSensitivity').click();
 assert.match(await p.locator('#sensitivityResult').innerText(),/9\/9/);
 await p.locator('#sensitivityTime').fill('2');
 const original=await p.locator('#cv').evaluate(e=>e.toDataURL());
 for(const mode of ['dark','light']){
 if(await p.locator('html').getAttribute('data-appearance')!==mode)await p.locator('[data-theme-toggle]').click();
 assert.equal(await p.locator('html').getAttribute('data-appearance'),mode);
 const checks=await p.evaluate(()=>{
 const lum=c=>{const a=c.match(/[\d.]+/g).slice(0,3).map(Number).map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const ratios={};
 for(const id of ['dt','trialVelocity','hyperpicks','timingBasis','saveSensitivity','apply','runSensitivity','curveLegend','axis','msg']){
 const e=document.getElementById(id),s=getComputedStyle(e);let bg=s.backgroundColor,q=e;
 while(bg==='rgba(0, 0, 0, 0)'&&q.parentElement){q=q.parentElement;bg=getComputedStyle(q).backgroundColor}
 const a=lum(s.color),b=lum(bg);ratios[id]=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 }
 return {ratios,bg:getComputedStyle(document.body).backgroundColor,field:getComputedStyle(document.getElementById('dt')).backgroundColor};
 });
 for(const [id,r] of Object.entries(checks.ratios))assert(r>=4.5,mode+' '+id+' contrast '+r);
 assert.equal(checks.bg,mode==='dark'?'rgb(33, 33, 33)':'rgb(245, 245, 245)');
 assert.equal(checks.field,mode==='dark'?'rgb(48, 48, 48)':'rgb(255, 255, 255)');
 await p.keyboard.press('Tab');assert(await p.evaluate(()=>document.activeElement.matches(':focus-visible')&&getComputedStyle(document.activeElement).outlineStyle==='solid'));
 assert.equal(await p.locator('#cv').evaluate(e=>e.toDataURL()),original,'theme changed scientific raster');
 await p.locator('main>aside').evaluate(e=>e.scrollTop=0);await p.locator('main>section').evaluate(e=>e.scrollTop=0);
 await p.screenshot({path:path.join(process.env.QA_DIR,name+'-'+mode+'.png')});
 console.log(name,mode,'contrast min',Math.min(...Object.values(checks.ratios)).toFixed(2));
 }
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'mobile horizontal overflow');
 assert.equal(await p.locator('main>aside').evaluate(e=>getComputedStyle(e).overflowY),'visible');
 await p.screenshot({path:path.join(process.env.QA_DIR,name+'-mobile.png')});
 assert.deepEqual(errors,[]);console.log(name,'PASS theme, scientific raster, focus, mobile and sensitivity');
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
