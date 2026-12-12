const test=require('node:test'),assert=require('node:assert/strict');
const {travel,sensitivity}=require('../../src/velocity-engine.cjs');
const picks=Array.from({length:15},(_,i)=>{const x=-1.4+i*.2;return [x,travel(x,0,1.5,.095,.38)]});
test('known finite-offset synthetic diffraction: nominal and nine scenarios',()=>{
 const before=JSON.stringify(picks),r=sensitivity(picks,.38,1,.02);
 assert.equal(JSON.stringify(picks),before);assert.equal(r.scenarios.length,9);assert.equal(r.accepted,9);
 assert.ok(Math.abs(r.nominal.v-.095)<1e-5);assert.ok(Math.abs(r.nominal.depth-1.5)<1e-4);
 assert.ok(r.velocityMPerNs[0]<.095&&r.velocityMPerNs[1]>.095);
 assert.ok(r.depthM[0]<1.5&&r.depthM[1]>1.5);
 assert.equal(r.classification,'assumption-sensitivity-not-confidence-interval');
 assert.deepEqual(r,sensitivity(picks,.38,1,.02));
});
test('fixed assumptions produce one scenario; invalid bounds and duplicate picks rejected',()=>{
 const r=sensitivity(picks,.38,0,0);assert.equal(r.scenarios.length,1);assert.equal(r.velocityMPerNs[0],r.velocityMPerNs[1]);
 for(const args of [[.38,-1,0],[.38,1,.4],[.38,NaN,0]])assert.throws(()=>sensitivity(picks,...args));
 assert.throws(()=>sensitivity([...picks,picks[0]],.38,1,.02));
});
test('rejected corrected-time scenarios preserved rather than silently dropped',()=>{
 const r=sensitivity(picks,.38,40,0);assert.ok(r.accepted<r.scenarios.length);assert.ok(r.scenarios.some(x=>x.status==='rejected'&&x.reason));
});
