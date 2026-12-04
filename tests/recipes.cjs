const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium,firefox}=require(process.env.PLAYWRIGHT_MODULE);
(async()=>{for(const [name,engine,opts] of [['Firefox',firefox,{}],['Chromium',chromium,{executablePath:process.env.CHROMIUM}]]){
 const b=await engine.launch({headless:true,...opts});
 try{
 const c=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url='file://'+path.resolve('GroundSurf-GPR.html'),files=['DT1','HD'].map(x=>path.join(process.env.GPR_PUBLIC_DATA,'yyline3.'+x)),get=id=>p.locator('#'+id).inputValue(),click=id=>p.locator('#'+id).click(),msg=id=>p.locator('#'+id).innerText();
 async function load(){await p.locator('#files').setInputFiles(files);await p.waitForFunction(()=>document.querySelector('#importStatus').textContent.startsWith('Loaded'))}
 async function open(id){await p.locator('#'+id).evaluate(e=>e.open=true)}
 await p.goto(url);await load();await p.locator('#processingPreset').selectOption('deep');await p.locator('#wow').fill('51');await click('apply');await open('recipePanel');await p.locator('#recipeName').fill('Tagliamento trial');await click('saveRecipe');assert((await msg('recipeStatus')).includes('Saved'));
 await p.locator('#keepRecipe').check();const [download]=await Promise.all([p.waitForEvent('download'),click('exportRecipe')]);const dest=path.join(process.env.QA_DIR,name+'-saved-recipe.json');await download.saveAs(dest);const r=JSON.parse(fs.readFileSync(dest,'utf8'));assert.equal(r.parameters.wow,51);assert(r.parameters.timeVariable);
 await p.locator('#wow').fill('43');await click('loadRecipe');assert.equal(await get('wow'),'51');await click('apply');const img=await p.locator('#cv').evaluate(e=>e.toDataURL());await load();assert.equal(await get('wow'),'51');assert((await msg('recipeStatus')).includes('Loaded'));assert(!(await p.locator('#reviewed').isChecked()));await click('apply');assert.equal(await p.locator('#cv').evaluate(e=>e.toDataURL()),img);
 await p.reload();await load();await open('recipePanel');await p.locator('#importRecipe').setInputFiles(dest);await p.waitForFunction(()=>document.querySelector('#recipeStatus').textContent.includes('Imported'));await click('loadRecipe');assert.equal(await get('wow'),'51');await click('apply');
 // Reject incompatible recipe on synthetic sampling; preserve its raw data.
 await click('demo');await open('recipePanel');await click('loadRecipe');assert((await msg('recipeStatus')).includes('different sample interval'));assert((await msg('name')).includes('Synthetic'));
 assert.deepEqual(errors,[]);console.log(name,'PASS save/export/import, exact repeat preview, reuse, reset reviews, incompatible sampling rejection');
 }finally{await b.close()}
}})().catch(e=>{console.error(e);process.exit(1)});
