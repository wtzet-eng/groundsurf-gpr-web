const assert=require('node:assert/strict'),path=require('node:path');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{for(const [name,engine,opts] of [['Firefox',firefox,{}],['Chromium',chromium,{executablePath:process.env.CHROMIUM}]]){
 const b=await engine.launch({headless:true,...opts});
 try{
 const p=await b.newPage({viewport:{width:1366,height:768}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve('GroundSurf-GPR.html'));
 await p.locator('#velocityPanel > summary').click();
 const cv=p.locator('#cv'),raw=await cv.evaluate(e=>e.toDataURL());
 await p.locator('#placeTrial').click();
 let box=await cv.boundingBox();await p.mouse.click(box.x+box.width*7.8/16,box.y+box.height*31.84/120);
 assert((await p.locator('#curveLegend').innerText()).includes('Cyan dashed'));
 let first=await cv.evaluate(e=>e.toDataURL());assert.notEqual(first,raw);
 await p.locator('#trialVelocity').fill('0.075');assert.notEqual(await cv.evaluate(e=>e.toDataURL()),first);
 assert((await p.locator('#trialInfo').innerText()).includes('0.075'));
 await p.locator('#trialVelocity').fill('0.095');await p.screenshot({path:path.join(process.env.QA_DIR,name+'-trial-hyperbola.png')});
 await p.locator('#syntheticPicks').click();assert((await p.locator('#curveLegend').innerText()).includes('Orange solid'));
 assert((await p.locator('#hyperresult').innerText()).includes('0.095'));
 await p.screenshot({path:path.join(process.env.QA_DIR,name+'-fitted-hyperbola.png')});
 await p.locator('#files').setInputFiles(['DT1','HD'].map(x=>path.join(process.env.GPR_PUBLIC_DATA,'yyline3.'+x)));
 await p.waitForFunction(()=>document.querySelector('#importStatus').textContent.startsWith('Loaded'));
 assert(!(await p.locator('#curveLegend').innerText()).includes('Orange solid'));
 await p.locator('#placeTrial').click();box=await cv.boundingBox();await p.mouse.click(box.x+box.width*.5,box.y+box.height*.25);
 assert((await p.locator('#curveLegend').innerText()).includes('Cyan dashed'));
 assert(!(await p.locator('#reviewed').isChecked()));
 await p.locator('#clearTrial').click();assert(!(await p.locator('#curveLegend').innerText()).includes('Cyan dashed'));
 assert.deepEqual(errors,[]);console.log(name,'PASS visible trial curve, live velocity adjustment, numerical fit overlay, real-data trial, clear and review preservation');
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
