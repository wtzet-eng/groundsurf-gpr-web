(function(root){
'use strict';
// Bounded, deterministic spectrum scout. It describes the record, not the antenna.
function spectrum(line,fs){
 const n=line[0].length,L=2**Math.floor(Math.log2(Math.min(n,2048)));
 if(L<32)return null;
 const bins=new Float64Array(L/2),count=Math.min(12,line.length);
 for(let a=0;a<count;a++){
  const t=line[Math.round(a*(line.length-1)/Math.max(1,count-1))],r=new Float64Array(L),im=new Float64Array(L);
  let mean=0;for(let i=0;i<L;i++)mean+=t[i]/L;
  for(let i=0,j=0;i<L;i++){
   r[j]=(t[i]-mean)*(.5-.5*Math.cos(2*Math.PI*i/(L-1)));
   let bit=L>>1;while(bit&&(j&bit)){j^=bit;bit>>=1}j^=bit;
  }
  for(let len=2;len<=L;len*=2)for(let start=0;start<L;start+=len)for(let k=0;k<len/2;k++){
   let x=start+k,y=x+len/2,c=Math.cos(-2*Math.PI*k/len),s=Math.sin(-2*Math.PI*k/len),u=r[y]*c-im[y]*s,v=r[y]*s+im[y]*c;
   r[y]=r[x]-u;im[y]=im[x]-v;r[x]+=u;im[x]+=v;
  }
  let sum=0;for(let i=1;i<bins.length;i++)sum+=r[i]**2+im[i]**2;
  if(sum>0)for(let i=1;i<bins.length;i++)bins[i]+=(r[i]**2+im[i]**2)/sum;
 }
 let k=1;for(let i=2;i<bins.length;i++)if(bins[i]>bins[k])k=i;
 let sum=bins.reduce((a,b)=>a+b,0);
 if(!sum||k<3||k>=.9*bins.length||bins[k]<.025*sum)return null;
 return k*fs/L;
}
function suggestions(line,dt,meta={}){
 if(!line.length||line[0].length<3||!Number.isFinite(dt)||dt<=0)throw Error('Valid sample interval and profile required');
 const n=line[0].length,fs=1/(1000*dt),nyq=fs/2,peak=spectrum(line,fs);
 const nominal=Number(meta.nominalMHz);
 const f=nominal>0&&nominal<.8*nyq?nominal:peak;
 const basis=nominal>0&&nominal<.8*nyq?'nominal antenna frequency':peak?'dominant recorded spectral peak':'no reliable frequency estimate';
 let zero=0,zeroReason='No verified time-zero pick: retain all samples. Inspect first arrivals.';
 if(Number.isFinite(meta.timeZeroPoint)&&meta.timeZeroPoint>=0&&meta.timeZeroPoint<n-1){
  zero=Math.min(n-2,Math.round(meta.timeZeroPoint));zeroReason='Instrument TIMEZERO AT POINT '+meta.timeZeroPoint+'; rounded trial crop. Verify sample-index convention and first arrival.';
 }
 let wow=0,lo=0,hi=0;
 if(f){
  const maxOdd=n%2?n:n-1;
  wow=Math.min(maxOdd,Math.max(3,2*Math.round((3*fs/f-1)/2)+1));
  const l=.3*f,h=Math.min(1.8*f,.9*nyq);
  // Current 65-tap Hamming FIR cannot resolve narrow low-frequency bands.
  if(l>=fs/65&&h-l>=2*fs/65){lo=Number(l.toPrecision(3));hi=Number(h.toPrecision(3));if(hi>=nyq||hi<=lo)lo=hi=0}
 }
 let early=0,late=0,ct=0;
 const a0=Math.max(0,zero),span=n-a0,win=Math.max(1,Math.floor(span/4));
 for(let k=0;k<line.length;k+=Math.max(1,Math.ceil(line.length/24))){
  const t=line[k];let a=0,b=0,aa=0,bb=0;
  for(let i=0;i<win;i++){const u=t[a0+i],v=t[n-win+i];a+=u;b+=v;aa+=u*u;bb+=v*v}
  early+=Math.max(0,aa/win-(a/win)**2);late+=Math.max(0,bb/win-(b/win)**2);ct++;
 }
 const gain=ct&&late>0&&early>4*late?.5:0;
 return {zero,wow,lo,hi,gain,peak,frequency:f,basis,nyq,zeroReason,
 wowReason:f?'About three periods at '+Number(f.toPrecision(4))+' MHz; review low-frequency signal preservation.':'Off: no reliable frequency estimate.',
 bandReason:lo?'Broad trial band around '+Number(f.toPrecision(4))+' MHz; below Nyquist. Compare with unfiltered data.':'Off: frequency unknown or band too narrow for current 65-tap filter.',
 gainReason:gain?'Late-window RMS is lower than early-window RMS; mild trial gain, not amplitude compensation.':'Off: preserve amplitudes unless inspection supports gain.'};
}
const api={suggestions,spectrum};if(typeof module!=='undefined')module.exports=api;else root.GprSuggestions=api;
})(globalThis);
