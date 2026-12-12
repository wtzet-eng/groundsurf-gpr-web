(function(root){
"use strict";
const C=0.299792458;
function requireOK(ok,msg){if(!ok)throw Error(msg)}
function clean(p){requireOK(Array.isArray(p)&&p.length>=5&&p.every(q=>q.length===2&&q.every(Number.isFinite)&&q[1]>0),'Use at least five finite, positive corrected-time picks.');return p}
function cmp(p){
 clean(p);requireOK(p.every(q=>q[0]>=0)&&new Set(p.map(q=>q[0])).size>=5,'Use at least five distinct full antenna separations.');
 const a=p.map(q=>q[0]**2), b=p.map(q=>q[1]**2),m=a.reduce((s,x)=>s+x,0)/a.length,n=b.reduce((s,x)=>s+x,0)/b.length;
 const slope=a.reduce((s,x,i)=>s+(x-m)*(b[i]-n),0)/a.reduce((s,x)=>s+(x-m)**2,0),inter=n-slope*m;
 requireOK(slope>0&&inter>0,'Nonphysical CMP moveout fit.');
 const v=1/Math.sqrt(slope),t0=Math.sqrt(inter);requireOK(v<=C,'Velocity exceeds speed of light.');
 const rms=Math.sqrt(p.reduce((s,[x,t])=>s+(Math.sqrt(t0*t0+(x/v)**2)-t)**2,0)/p.length);
 return {v,t0,depth:v*t0/2,rms};
}
function travel(x,x0,z,v,h){return (Math.hypot(x-x0-h/2,z)+Math.hypot(x-x0+h/2,z))/v}
function hyperbola(p,h){
 clean(p);requireOK(Number.isFinite(h)&&h>=0,'Enter full antenna separation in metres.');
 const xs=p.map(q=>q[0]),ts=p.map(q=>q[1]),lo=Math.min(...xs),hi=Math.max(...xs),span=hi-lo,tmin=Math.min(...ts);
 requireOK(span>0&&new Set(xs).size>=5,'Pick at least five distinct positions.');
 const bounds=[[lo,hi],[.005,Math.max(.05,C*Math.max(...ts)/2)],[.015,C]];
 function err(q){return p.reduce((s,[x,t])=>s+(travel(x,...q,h)-t)**2,0)/p.length}
 let best=null,loss=Infinity;
 for(let i=0;i<=24;i++)for(let j=0;j<=60;j++){
   const x0=lo+span*i/24,v=.015+(C-.015)*j/60;
   const z=Math.sqrt(Math.max(.005**2,(tmin*v/2)**2-(h/2)**2));
   for(const f of [.65,.85,1,1.15,1.35]){const q=[x0,Math.max(.005,Math.min(bounds[1][1],z*f)),v],e=err(q);if(e<loss){best=q;loss=e}}
 }
 let step=[span/20,Math.max(.02,best[1]/8),.01];
 for(let k=0;k<200;k++){let improved=false;for(let i=0;i<3;i++)for(const sign of [-1,1]){let q=best.slice();q[i]=Math.max(bounds[i][0],Math.min(bounds[i][1],q[i]+sign*step[i]));const e=err(q);if(e<loss){best=q;loss=e;improved=true}}if(!improved)step=step.map(x=>x/2);if(Math.max(...step)<1e-7)break}
 const [x0,depth,v]=best;
 requireOK(new Set(xs.filter(x=>x<x0)).size>=2&&new Set(xs.filter(x=>x>x0)).size>=2,'Fit must be constrained by at least two picks on both sides of apex.');
 requireOK(v>.01501&&v<C-.00001,'Velocity at search boundary: fit not accepted.');
 return {x0,depth,v,t0:travel(x0,x0,depth,v,h),rms:Math.sqrt(loss)};
}
function fromApex(x0,t0,v,h){
 requireOK([x0,t0,v,h].every(Number.isFinite)&&t0>0&&v>0&&v<=C&&h>=0,'Enter a positive time, physical velocity and antenna separation.');
 const r=t0*v/2,half=h/2;
 requireOK(r>half,'Trial velocity too low for this apex time and antenna separation.');
 return {x0,t0,v,depth:Math.sqrt((r-half)*(r+half)),offset:h};
}
// Deterministic assumption sensitivity, not a statistical confidence interval.
function sensitivity(p,h,timeNs,offsetM){
 clean(p);requireOK(p.length<=100&&new Set(p.map(q=>q[0])).size===p.length,'Use 5–100 distinct positions, one pick per position.');
 requireOK([h,timeNs,offsetM].every(Number.isFinite)&&h>=0&&timeNs>=0&&offsetM>=0&&offsetM<=h&&h+offsetM<=20&&timeNs<=100,'Check nonnegative timing and separation bounds; separation uncertainty cannot exceed nominal separation.');
 const nominal=hyperbola(p,h),scenarios=[];
 for(const dt of [...new Set([0,-timeNs,timeNs])])for(const dh of [...new Set([0,-offsetM,offsetM])]){
  try{
   const fit=dt===0&&dh===0?nominal:hyperbola(p.map(([x,t])=>[x,t+dt]),h+dh);
   scenarios.push({timeCorrectionNs:dt,separationM:h+dh,status:'fit',fit});
  }catch(e){scenarios.push({timeCorrectionNs:dt,separationM:h+dh,status:'rejected',reason:e.message});}
 }
 const valid=scenarios.filter(r=>r.status==='fit'),bounds=k=>[Math.min(...valid.map(r=>r.fit[k])),Math.max(...valid.map(r=>r.fit[k]))];
 return {schema:'groundsurf.gpr.diffraction-sensitivity.v1',classification:'assumption-sensitivity-not-confidence-interval',picks:p.map(q=>q.slice()),nominalSeparationM:h,timeCorrectionBoundNs:timeNs,separationBoundM:offsetM,nominal,scenarios,accepted:valid.length,velocityMPerNs:bounds('v'),depthM:bounds('depth'),limitations:'Discrete refits of the same picks under additive corrected-time and full-separation perturbations. Not a confidence interval, independent validation or bounds over all possible scenarios. Does not account for picking variability, topography, out-of-plane targets or heterogeneous velocity. Rejected scenarios excluded from reported ranges.'};
}
const api={cmp,hyperbola,travel,fromApex,sensitivity};if(typeof module!=='undefined')module.exports=api;else root.GprVelocity=api;
})(globalThis);
