const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{
 for(const [name,engine,opts] of [['Chromium',chromium,{executablePath:process.env.CHROMIUM}],['Firefox',firefox,{}]]){
 const b=await engine.launch({headless:true,...opts});
 try{
 const p=await b.newPage({viewport:{width:1440,height:950},acceptDownloads:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve('GroundSurf-GPR.html'));
 await p.locator('#velocityPanel summary').first().click();
 await p.locator('#syntheticPicks').click();
 await p.getByText('Test velocity assumptions',{exact:true}).click();
 await p.locator('#runSensitivity').click();
 assert.match(await p.locator('#sensitivityResult').innerText(),/Enter both/);
 await p.locator('#sensitivityTime').fill('1');await p.locator('#sensitivityOffset').fill('.02');
 await p.locator('#runSensitivity').click();
 assert.match(await p.locator('#sensitivityResult').innerText(),/9\/9 fitted scenarios/);
 assert.match(await p.locator('#sensitivityResult').innerText(),/not a confidence interval/);
 const [d]=await Promise.all([p.waitForEvent('download'),p.locator('#saveSensitivity').click()]);
 const dest=path.join(process.env.QA_DIR,name+'-sensitivity.json');await d.saveAs(dest);
 const r=JSON.parse(fs.readFileSync(dest));assert.equal(r.depthAssignmentAllowed,false);assert.equal(r.source.synthetic,true);assert.equal(r.scenarios.length,9);
 await p.screenshot({path:path.join(process.env.QA_DIR,name+'-sensitivity.png')});
 await p.locator('#sensitivityTime').fill('2');assert(await p.locator('#saveSensitivity').isDisabled());
 await p.locator('#runSensitivity').click();assert(!(await p.locator('#saveSensitivity').isDisabled()));
 await p.locator('#clearPicks').click();assert(await p.locator('#saveSensitivity').isDisabled());
 await p.locator('#runSensitivity').click();assert.match(await p.locator('#sensitivityResult').innerText(),/Fit and review/);
 assert.deepEqual(errors,[]);console.log(name+' PASS sensitivity, export, stale-result invalidation, no page errors');
 }finally{await b.close();}
 }
})().catch(e=>{console.error(e);process.exit(1)});
