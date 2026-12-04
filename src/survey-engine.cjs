(function(root){
"use strict";
function requireOK(ok,msg){if(!ok)throw Error(msg)}
// Exact mean of the piecewise-linear interpolant on each regular output interval.
function means(a,k){
 requireOK(a.length>=2&&Number.isInteger(k)&&k>=1&&k<=a.length-1,'Invalid output axis');
 const out=new Float64Array(k),step=(a.length-1)/k;
 for(let i=0;i<k;i++){let x=i*step,end=(i+1)*step,sum=0;
  while(x<end-1e-10){const j=Math.min(a.length-2,Math.floor(x)),b=Math.min(end,j+1),f=x-j,g=b-j;sum+=(b-x)*(a[j]+(a[j+1]-a[j])*(f+g)/2);x=b;}
  out[i]=sum/step;
 }return out;
}
function profileGrid(line,dx,dt,depthVelocity=null,maxCells=75000){
 requireOK(Array.isArray(line)&&line.length>=3&&line[0].length>=3&&Number.isFinite(dx)&&dx!==0&&Number.isFinite(dt)&&dt>0,'Need at least three traces and samples with valid geometry');
 const n=line.length,m=line[0].length;requireOK(line.every(t=>t.length===m&&t.every(Number.isFinite)),'Nonfinite or ragged profile');
 requireOK(depthVelocity===null||Number.isFinite(depthVelocity)&&depthVelocity>0&&depthVelocity<=.299792458,'Invalid EM velocity');
 let cols=Math.min(1600,n-1),rows=Math.min(1600,m-1);
 if(cols*rows>maxCells){const f=Math.sqrt(maxCells/(cols*rows));cols=Math.max(2,Math.floor(cols*f));rows=Math.max(2,Math.floor(rows*f));while(cols*rows>maxCells){if(cols>=rows)cols--;else rows--;}}
 const length=(n-1)*Math.abs(dx),span=(m-1)*dt*(depthVelocity===null?1:depthVelocity*1e6/2);
 const first=line.map(t=>means(t,rows)),values=Array.from({length:cols},()=>new Float64Array(rows));
 for(let j=0;j<rows;j++){const v=means(Float64Array.from(first,t=>t[j]),cols);for(let i=0;i<cols;i++)values[i][j]=v[i]}
 return {cols,rows,length,span,dx:length/cols,dy:span/rows,values,domain:depthVelocity===null?'twt_ms':'depth_m'};
}
function csv(g){
 const rows=['distance_m,'+g.domain+',value'];for(let i=0;i<g.cols;i++)for(let j=0;j<g.rows;j++)rows.push([(i+.5)*g.dx,(j+.5)*g.dy,g.values[i][j]].map(v=>Number(v.toPrecision(11))).join(','));
 const text=rows.join('\n');requireOK(new TextEncoder().encode(text).length<=4*1024*1024,'Profile exceeds Studio CSV limit');return text;
}
function surveyCheck(lines){
 requireOK(lines.length>0&&lines.length<=120,'Add 1–120 survey lines');
 const d=lines[0].d,n=lines[0].line[0].length;let total=0;const ys=new Set();
 for(const l of lines){requireOK(Number.isFinite(l.x)&&Number.isFinite(l.y)&&Number.isFinite(l.s)&&l.s!==0&&l.d===d&&l.line.length>=2&&l.line.every(t=>t.length===n),'Survey requires matching sampling and retained sample count; line lengths may differ');requireOK(!ys.has(l.y),'Duplicate survey Y');ys.add(l.y);total+=l.line.length*n;}
 requireOK(total<=24000000,'Survey exceeds 24 million retained samples; divide into blocks');return {d,n,total};
}
const api={means,profileGrid,csv,surveyCheck};if(typeof module!=='undefined')module.exports=api;else root.GprSurvey=api;
})(globalThis);
