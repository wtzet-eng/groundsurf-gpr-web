(function(root){
'use strict';
const check=(x,m)=>{if(!x)throw Error(m)};
function filterKernel(fs,lo,hi){
 check(Number.isFinite(fs)&&fs>0&&lo>=0&&hi>lo&&hi<fs/2,'Band must be below Nyquist');
 const radius=32;
 return Float64Array.from({length:65},(_,i)=>{const k=i-radius;return (.54+.46*Math.cos(Math.PI*k/radius))*(k?(Math.sin(2*Math.PI*hi*k/fs)-Math.sin(2*Math.PI*lo*k/fs))/(Math.PI*k):2*(hi-lo)/fs)});
}
function convolveAt(trace,k,j){
 let sum=0;const r=(k.length-1)/2;
 for(let i=0;i<k.length;i++){const p=j+i-r;if(p>=0&&p<trace.length)sum+=k[i]*trace[p]}
 return sum;
}
function lateWeight(t,begin,end){
 check(Number.isFinite(begin)&&Number.isFinite(end)&&begin>=0&&end>begin,'Review time-variable transition');
 const x=Math.max(0,Math.min(1,(t-begin)/(end-begin)));return .5-.5*Math.cos(Math.PI*x);
}
function removeBackground(line,mode,strength){
 check(['off','mean','median'].includes(mode)&&Number.isFinite(strength)&&strength>=0&&strength<=1,'Review background removal');
 if(mode==='off'||strength===0)return line;
 check(line.length>=3,'Background removal requires at least three traces');
 const n=line[0].length,ref=new Float64Array(n),ntr=line.length;
 // Exact whole-line median: refuse expensive operations rather than silently subsample.
 check(mode!=='median'||n*ntr<=3000000,'Median background preview supports up to 3 million cells; use mean or a shorter line.');
 if(mode==='mean'){for(const tr of line)for(let j=0;j<n;j++)ref[j]+=tr[j]/ntr}
 else {const vals=new Float64Array(ntr);for(let j=0;j<n;j++){for(let i=0;i<ntr;i++)vals[i]=line[i][j];vals.sort();ref[j]=(vals[Math.floor((ntr-1)/2)]+vals[Math.floor(ntr/2)])/2}}
 return line.map(t=>Float64Array.from(t,(v,j)=>v-strength*ref[j]));
}
function rmsGain(line,window,maxGain){
 check(Number.isInteger(window)&&window>=3&&window<=line[0].length&&maxGain>=1&&maxGain<=8,'Review RMS gain window and cap');
 const n=line[0].length;let energy=0,ct=0;
 for(const t of line)for(const v of t){energy+=v*v;ct++}
 const target=Math.sqrt(energy/ct);if(!target)return line;
 return line.map(t=>{const sums=new Float64Array(n+1);for(let i=0;i<n;i++)sums[i+1]=sums[i]+t[i]*t[i];
 return Float32Array.from(t,(v,j)=>{const l=Math.max(0,j-Math.floor(window/2)),r=Math.min(n,j+Math.ceil(window/2)),rms=Math.sqrt(Math.max(0,(sums[r]-sums[l])/(r-l)));return v*Math.max(1/maxGain,Math.min(maxGain,target/(rms||target/maxGain)))})});
}
function suggestAdvanced(rec,dt,n,crop=0){
 const fs=1/(1000*dt),span=Math.max(0,n-1-crop)*dt*1e6;
 const low=rec.lo?Math.max(fs/65*1.001,rec.lo*.7):0,high=rec.hi?rec.hi*.7:0;
 const usable=rec.lo>0&&high-low>=2.002*fs/65;
 const round=x=>Number(x.toPrecision(5));
 return {lateLo:usable?round(low):0,lateHi:usable?round(high):0,transitionStart:round(span*.25),transitionEnd:round(span*.75),agcWindow:Math.max(3,Math.min(n-crop,Math.round((rec.frequency?5*fs/rec.frequency:(n-crop)/8)))),agcCap:3,backgroundStrength:.5,usable};
}
const api={filterKernel,convolveAt,lateWeight,removeBackground,rmsGain,suggestAdvanced};if(typeof module!=='undefined')module.exports=api;else root.GprEnhancement=api;
})(globalThis);
