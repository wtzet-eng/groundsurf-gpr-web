const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,headless:true});const c=await b.newContext({viewport:{width:1440,height:950},acceptDownloads:true});const p=await c.newPage();const errors=[];p.on('pageerror',e=>errors.push(e.message));const out=process.env.QA_DIR;
 const click=id=>p.locator('#'+id).click(),text=id=>p.locator('#'+id).innerText(),fill=(id,v)=>p.locator('#'+id).fill(String(v)),check=id=>p.locator('#'+id).check();
 const dl=async(id,name)=>{const [f]=await Promise.all([p.waitForEvent('download'),click(id)]);await f.saveAs(path.join(out,name));return f.suggestedFilename()};
 await p.goto('file://'+path.resolve('GroundSurf-GPR.html'));assert((await text('name')).includes('Synthetic'));
 await p.locator('#velocityPanel summary').click();await click('syntheticPicks');assert((await text('hyperresult')).includes('0.095'));await p.screenshot({path:path.join(out,'01-diffraction-fit.png')});await click('useFit');await check('depthReview');
 await p.locator('summary').filter({hasText:'Compile parallel lines'}).click();await click('demoGrid');assert((await text('list')).includes('7 lines'));await p.locator('#surveyPanel').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(out,'02-survey-3d.png')});
 await p.locator('#surveyView').selectOption('slice');await p.locator('#surveyDomain').selectOption('depth');await check('depthReview');assert((await text('sliceinfo')).includes('depth'));await p.screenshot({path:path.join(out,'03-survey-slice.png')});
 await dl('cube','synthetic-survey.sgy');await dl('surveyManifest','synthetic-survey-review.json');await p.locator('#exportSource').selectOption('survey');await p.locator('#transferDomain').selectOption('depth');await dl('studio','synthetic-depth.csv');await dl('transferManifest','synthetic-depth.review.json');assert((await text('transferinfo')).includes('Studio'));
 await p.locator('[data-theme-toggle]').click();await p.locator('#surveyView').selectOption('planes');await p.screenshot({path:path.join(out,'04-light-mode.png')});
 await click('clear');const source=process.env.GPR_PUBLIC_DATA;
 await p.locator('#files').setInputFiles([path.join(source,'yyline3.DT1'),path.join(source,'yyline3.HD')]);await p.waitForFunction(()=>document.querySelector('#name').textContent.includes('yyline3'));
 await fill('dt','0.0000008');await fill('zero',65);await fill('wow',63);await fill('lo',25);await fill('hi',200);await fill('gain',.5);await click('apply');await fill('reviewNote','Trial crop from published instrument header; nominal chainage in local frame.');await check('reviewed');
 await p.locator('#geometryBasis').selectOption('trial');await check('geometryReview');await p.locator('#exportSource').selectOption('current');await p.locator('#transferDomain').selectOption('time');
 await dl('studio','Tagliamento-twt.csv');await dl('transferManifest','Tagliamento-twt.review.json');await dl('save','Tagliamento-full.sgy');await p.screenshot({path:path.join(out,'05-real-transfer.png')});
 assert.deepEqual(errors,[]);await b.close();console.log('Browser: diffraction, survey planes, depth slice, SEG-Y, profile CSV/JSON, themes and field import passed');
})().catch(e=>{console.error(e);process.exit(1)});
