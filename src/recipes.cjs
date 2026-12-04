(function(root){
'use strict';
const check=(x,m)=>{if(!x)throw Error(m)};
const numeric=['zero','wow','lo','hi','gain','lateLo','lateHi','transitionStart','transitionEnd','backgroundStrength','agcWindow','agcCap'];
const flags=['timeVariable','agc'];
const choices={processingPreset:['gentle','deep','ringing','balance','custom'],background:['off','mean','median']};
const fields=[...numeric,...flags,...Object.keys(choices)];
function validate(r){
 check(r&&r.format==='groundsurf-gpr-processing-recipe-v1'&&r.engine==='adaptive-fir65-v1','Unsupported processing recipe format or engine');
 check(typeof r.name==='string'&&r.name.trim().length>0&&r.name.length<=100,'Recipe needs a name (1–100 characters)');
 const a=r.acquisition,p=r.parameters;
 check(a&&Number.isFinite(a.sampleInterval_ms)&&a.sampleInterval_ms>0&&Number.isInteger(a.samples)&&a.samples>=3,'Invalid recipe sampling reference');
 check(p&&numeric.every(k=>typeof p[k]==='number'&&Number.isFinite(p[k]))&&flags.every(k=>typeof p[k]==='boolean')&&Object.entries(choices).every(([k,v])=>v.includes(p[k])),'Invalid recipe parameters');
 const n=a.samples,dt=a.sampleInterval_ms,fs=1/(1000*dt);
 check(Number.isInteger(p.zero)&&p.zero>=0&&p.zero<n-1&&Number.isInteger(p.wow)&&p.wow>=0&&p.wow<=n&&p.gain>=0&&p.gain<=5,'Invalid crop, dewow or gain');
 check((p.lo===0&&p.hi===0)||(p.lo>=0&&p.hi>p.lo&&p.hi<fs/2),'Invalid early band');
 check(p.backgroundStrength>=0&&p.backgroundStrength<=1,'Invalid background strength');
 if(p.timeVariable)check(p.hi>0&&p.lateLo>=fs/65&&p.lateHi-p.lateLo>=2*fs/65&&p.lateHi<fs/2&&p.transitionStart>=0&&p.transitionEnd>p.transitionStart&&p.transitionEnd<=(n-p.zero-1)*dt*1e6+1e-8,'Invalid time-variable filter');
 if(p.agc)check(Number.isInteger(p.agcWindow)&&p.agcWindow>=3&&p.agcWindow<=n-p.zero&&p.agcCap>=1&&p.agcCap<=8,'Invalid RMS gain');
 return {format:r.format,engine:r.engine,name:r.name.trim(),acquisition:{sampleInterval_ms:dt,samples:n},parameters:Object.fromEntries(fields.map(k=>[k,p[k]]))};
}
function compatible(r,dt,n){r=validate(r);return r.acquisition.sampleInterval_ms===dt&&r.acquisition.samples===n}
function create(name,dt,n,parameters){return validate({format:'groundsurf-gpr-processing-recipe-v1',engine:'adaptive-fir65-v1',name,acquisition:{sampleInterval_ms:dt,samples:n},parameters})}
const api={fields,numeric,flags,validate,compatible,create};if(typeof module!=='undefined')module.exports=api;else root.GprRecipes=api;
})(globalThis);
