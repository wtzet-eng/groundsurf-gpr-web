const {chromium}=require(process.env.PLAYWRIGHT_MODULE),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{const b=await chromium.connectOverCDP('http://127.0.0.1:19387');try{
 const p=b.contexts()[0].pages().find(p=>p.url().endsWith('GroundSurf-GPR.html'));assert(p);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.reload();
 assert.equal(await p.evaluate(()=>typeof require),'undefined');assert.equal(await p.evaluate(()=>typeof process),'undefined');
 assert.match(await p.locator('#name').innerText(),/Synthetic/);
 await p.locator('#velocityPanel > summary').click();await p.locator('#syntheticPicks').click();
 assert.match(await p.locator('#hyperresult').innerText(),/0.095/);
 await p.getByText('Test velocity assumptions',{exact:true}).click();await p.locator('#sensitivityTime').fill('1');await p.locator('#sensitivityOffset').fill('.02');await p.locator('#runSensitivity').click();
 assert.match(await p.locator('#sensitivityResult').innerText(),/9\/9 fitted scenarios/);
 const initial=await p.locator('html').getAttribute('data-appearance');await p.locator('[data-theme-toggle]').click();assert.notEqual(await p.locator('html').getAttribute('data-appearance'),initial);
 await p.screenshot({path:path.join(process.env.QA_DIR,'Ubuntu-beta2-desktop.png')});
 assert.deepEqual(errors,[]);console.log('PASS exact staged app: sandboxed renderer globals absent, diffraction, sensitivity, theme, no page errors');
 }finally{await b.close()}})().catch(e=>{console.error(e);process.exit(1)});
