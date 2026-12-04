const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{for(const [name,engine,opts] of [['Firefox',firefox,{}],['Chromium',chromium,{executablePath:process.env.CHROMIUM}]]){
 const b=await engine.launch({headless:true,...opts});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve('GroundSurf-GPR.html'));
 await p.locator('#advancedProcessing summary').click();
 await p.locator('#files').setInputFiles(['DT1','HD'].map(x=>path.join(process.env.GPR_PUBLIC_DATA,'yyline3.'+x)));
 await p.waitForFunction(()=>document.querySelector('#importStatus').textContent.startsWith('Loaded'));
 await p.locator('main>aside').evaluate(e=>e.scrollTop=0);
 const initial=await p.locator('#cv').boundingBox();
 assert(initial.y>=0&&initial.y+initial.height<=768,'Radargram outside viewport');
 const a=await p.locator('main>aside').boundingBox();
 await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.wheel(0,650);
 await p.waitForFunction(()=>document.querySelector('main>aside').scrollTop>100);
 const later=await p.locator('#cv').boundingBox();
 assert(Math.abs(initial.y-later.y)<1);
 assert.equal(await p.locator('main>section').evaluate(e=>e.scrollTop),0);
 assert.equal(await p.evaluate(()=>window.scrollY),0);
 await p.screenshot({path:path.join(process.env.QA_DIR,name+'-scroll-sidebar.png')});
 await p.locator('main>section').evaluate(e=>e.scrollTop=500);
 assert(await p.locator('main>section').evaluate(e=>e.scrollTop>0));
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(150);
 assert.equal(await p.locator('main>aside').evaluate(e=>getComputedStyle(e).overflowY),'visible');
 assert(await p.evaluate(()=>document.documentElement.scrollHeight>innerHeight));
 assert.equal(errors.length,0);console.log(name,'PASS desktop independent wheel scroll, full radargram visible, survey scroll, mobile document scrolling');
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
