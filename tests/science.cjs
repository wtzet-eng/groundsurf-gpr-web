const assert=require('node:assert/strict'),{cmp,hyperbola,travel}=require('../src/velocity-engine.cjs'),{means,profileGrid,csv,surveyCheck}=require('../src/survey-engine.cjs');
const p=Array.from({length:15},(_,i)=>[i*.3,Math.sqrt(40**2+(i*.3/.1)**2)]);const r=cmp(p);assert(Math.abs(r.v-.1)<1e-12);assert(Math.abs(r.depth-2)<1e-12);
for(const h of [0,.38,1]){const p=Array.from({length:21},(_,i)=>[i*.2,travel(i*.2,2,1.5,.095,h)]);const r=hyperbola(p,h);assert(Math.abs(r.v-.095)<.0001);assert(Math.abs(r.depth-1.5)<.003)}
assert.throws(()=>cmp([[0,40],[1,40],[2,40],[3,40],[4,40]]));assert.throws(()=>hyperbola([[0,1],[0,2],[0,3],[0,4],[0,5]],.38));
assert.deepEqual([...means([0,2,4,6,8],2)],[2,6]);
let line=Array.from({length:5},(_,i)=>Float32Array.from({length:5},(_,j)=>i+2*j));
let g=profileGrid(line,-.5,4e-7,null,4);assert.equal(g.cols,2);assert.equal(g.rows,2);assert.equal(g.length,2);assert.equal(g.span,1.6e-6);assert.deepEqual(g.values.map(a=>[...a]),[[3,7],[5,9]]);assert(csv(g).startsWith('distance_m,twt_ms,value'));
let d=profileGrid(line,.5,4e-7,.1,4);assert(Math.abs(d.span-.08)<1e-12);assert(csv(d).startsWith('distance_m,depth_m,value'));
let a={line,d:4e-7,s:.5,x:0,y:0};assert.equal(surveyCheck([a,{...a,y:1}]).total,50);assert.throws(()=>surveyCheck([a,a]));assert.throws(()=>surveyCheck([a,{...a,y:1,d:1}]));
let big=Array.from({length:358},()=>new Float32Array(2048).fill(1));g=profileGrid(big,.098859,3.862674e-7);assert(g.cols*g.rows<=75000);assert(g.rows<=1600&&g.cols<=1600);assert(g.values.every(t=>t.every(v=>Math.abs(v-1)<1e-8)));assert(csv(g).length<4*1024*1024);
console.log('Velocity, CMP, finite-offset geometry, survey guards and exact regular-bin average tests passed.');

const {suggestions}=require('../src/suggestions.cjs');
const tone=Array.from({length:8},()=>Float32Array.from({length:512},(_,j)=>Math.sin(2*Math.PI*100*j/1250)));
const rec=suggestions(tone,8e-7,{nominalMHz:100,timeZeroPoint:64.89});
assert.equal(rec.zero,65);assert.equal(rec.wow,37);assert.equal(rec.lo,30);assert.equal(rec.hi,180);assert(Math.abs(rec.peak-100)<3);
const noHeader=suggestions(tone,8e-7);assert.equal(noHeader.zero,0);assert.equal(noHeader.basis,'dominant recorded spectral peak');
const noSignal=suggestions([new Float32Array(512)],8e-7);assert.equal(noSignal.wow,0);assert.equal(noSignal.hi,0);assert.equal(noSignal.gain,0);
const short=suggestions([new Float32Array(3)],8e-7,{timeZeroPoint:1.9});assert.equal(short.zero,1);
const decaying=Array.from({length:4},()=>Float32Array.from({length:512},(_,j)=>Math.sin(2*Math.PI*100*j/1250)*Math.exp(-j/100)));
assert.equal(suggestions(decaying,8e-7,{nominalMHz:100}).gain,.5);
assert.equal(suggestions(tone,8e-7,{nominalMHz:10}).hi,0);
console.log('Suggested settings: spectral peak, nominal frequency, header crop, missing metadata, quiet signal, mild gain and FIR resolution checks passed.');

const {filterKernel,convolveAt,lateWeight,removeBackground,rmsGain,suggestAdvanced}=require('../src/enhancement.cjs');
const fs=1250,k=filterKernel(fs,30,180),kl=filterKernel(fs,25,126);
assert(k.every((v,i)=>Math.abs(v-k[k.length-1-i])<1e-14));
function response(kernel,f){return Math.abs(kernel.reduce((sum,v,i)=>sum+v*Math.cos(2*Math.PI*f*(i-32)/fs),0))}
assert(response(k,100)>.9);assert(response(k,350)<.02);
assert(response(kl,160)<response(k,160)*.15);assert(response(kl,70)>.85);
assert.equal(lateWeight(0,20,60),0);assert(Math.abs(lateWeight(40,20,60)-.5)<1e-12);assert.equal(lateWeight(80,20,60),1);
const clutter=Array.from({length:9},(_,i)=>Float32Array.from({length:100},(_,j)=>Math.sin(j*.4)+(i===4&&j===40?3:0)));
const removed=removeBackground(clutter,'median',1);assert(Math.abs(removed[4][40]-3)<1e-6);assert(removed[3].every(v=>Math.abs(v)<1e-9));assert(Math.abs(clutter[4][40]-Math.sin(16)-3)<1e-6);
const half=removeBackground(clutter,'median',.5);assert(Math.abs(half[0][3]-.5*clutter[0][3])<1e-7);
const balanced=rmsGain([new Float32Array(20).fill(1),new Float32Array(20).fill(.01)],5,3);
assert(balanced[1].every(v=>v<=.030000001&&v>.01));assert(rmsGain([new Float32Array(20)],5,3)[0].every(v=>v===0));
const a2=suggestAdvanced(rec,8e-7,500,65);assert(a2.usable&&a2.lateHi<rec.hi&&a2.lateLo>=fs/65);
console.log('Adaptive filtering: FIR response, smooth crossfade, coherent median suppression, preserved input, bounded gain and suggestions passed.');
const R=require('../src/recipes.cjs');
const params={zero:65,wow:37,lo:30,hi:180,gain:.5,lateLo:21,lateHi:126,transitionStart:87,transitionEnd:260,backgroundStrength:.5,agcWindow:62,agcCap:3,timeVariable:true,agc:false,processingPreset:'deep',background:'off'};
const saved=R.create('Survey A',8e-7,500,params);
assert.deepEqual(R.validate(JSON.parse(JSON.stringify(saved))),saved);
assert(R.compatible(saved,8e-7,500));assert(!R.compatible(saved,4e-7,500));assert(!R.compatible(saved,8e-7,499));
assert.throws(()=>R.validate({...saved,parameters:{...params,zero:499}}));
assert.throws(()=>R.validate({...saved,parameters:{...params,lateHi:900}}));
assert.throws(()=>R.validate({...saved,parameters:{...params,agc:true,agcWindow:999}}));
assert(!('x' in R.validate({...saved,x:123,parameters:{...params,x:456}}).parameters));
console.log('Recipe JSON round trip, sampling compatibility, parameter validation and geometry exclusion passed.');
