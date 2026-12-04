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
