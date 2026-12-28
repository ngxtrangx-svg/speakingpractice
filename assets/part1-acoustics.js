/* Local-only acoustic comparison. No speech recognition / external APIs. */
const ShadowEngine=(()=>{
 const sr=8000,hop=160,size=512,clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 const mean=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:0;
 const quantile=(a,p)=>{if(!a.length)return 0;const s=[...a].sort((x,y)=>x-y);return s[Math.round((s.length-1)*p)]};
 const med=a=>quantile(a,.5);
 const fft=(re,im)=>{for(let i=1,j=0;i<re.length;i++){let bit=re.length>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}for(let n=2;n<=re.length;n<<=1){let a=-2*Math.PI/n;for(let i=0;i<re.length;i+=n){for(let j=0;j<n/2;j++){let c=Math.cos(a*j),s=Math.sin(a*j),u=i+j,v=u+n/2,x=re[v]*c-im[v]*s,y=re[v]*s+im[v]*c;re[v]=re[u]-x;im[v]=im[u]-y;re[u]+=x;im[u]+=y}}}};
 const mel=x=>2595*Math.log10(1+x/700),hz=x=>700*(10**(x/2595)-1);
 const edges=Array.from({length:26},(_,i)=>hz(mel(100)+(mel(3800)-mel(100))*i/25)*size/sr);
 const filters=Array.from({length:24},(_,i)=>Array.from({length:size/2+1},(_,k)=>Math.max(0,Math.min((k-edges[i])/(edges[i+1]-edges[i]),(edges[i+2]-k)/(edges[i+2]-edges[i+1])))));
 function features(samples,rate,start=0,end=samples.length/rate){
  // Average adjacent samples when downsampling; preserve absolute offset within the audio clip.
  const len=Math.max(0,Math.floor((Math.min(end,samples.length/rate)-start)*sr));if(len<1000)throw Error('Đoạn audio quá ngắn.');
  const x=new Float32Array(len),ratio=rate/sr,off=start*rate;
  for(let i=0;i<len;i++){let a=Math.floor(off+i*ratio),b=Math.min(samples.length,Math.max(a+1,Math.floor(off+(i+1)*ratio)));let s=0;for(let j=a;j<b;j++)s+=samples[j]||0;x[i]=s/(b-a||1);}
  const frames=[];
  for(let c=0;c<x.length;c+=hop){
   const raw=new Float64Array(size),re=new Float64Array(size),im=new Float64Array(size);let power=0,avg=0;
   for(let k=0;k<size;k++){let ix=c+k-size/2, v=x[ix]||0;raw[k]=v;avg+=v;power+=v*v;}
   avg/=size;const rms=Math.sqrt(power/size),db=20*Math.log10(Math.max(rms,1e-7));
   for(let k=0;k<size;k++){raw[k]-=avg;re[k]=(raw[k]-.96*(raw[k-1]||0))*(.54-.46*Math.cos(2*Math.PI*k/(size-1)));}
   fft(re,im);const spec=Array.from({length:size/2+1},(_,k)=>re[k]*re[k]+im[k]*im[k]);const m=filters.map(f=>Math.log(1e-9+f.reduce((a,v,k)=>a+v*spec[k],0)));
   const mf=Array.from({length:12},(_,i)=>mean(m.map((v,k)=>v*Math.cos(Math.PI*(i+1)*(k+.5)/24))));
   // Normalised autocorrelation; select earliest strong local peak to limit octave errors.
   const corr=[];let max=0;
   if(rms>.0003){for(let lag=15;lag<=125;lag++){let ab=0,aa=0,bb=0;for(let k=75;k<380;k++){const a=raw[k],b=raw[k+lag];ab+=a*b;aa+=a*a;bb+=b*b;}const v=ab/Math.sqrt(aa*bb+1e-14);corr[lag]=v;if(v>max)max=v;}}
   let lag=0;if(max>.67){for(let i=16;i<125;i++){if(corr[i]>=corr[i-1]&&corr[i]>=corr[i+1]&&corr[i]>.67&&corr[i]>=max*.91){lag=i;break;}}}
   let f0=null;if(lag){const a=corr[lag-1],b=corr[lag],d=corr[lag+1],den=a-2*b+d;const delta=Math.abs(den)>1e-5?clamp(.5*(a-d)/den,-.5,.5):0;f0=sr/(lag+delta);}
   frames.push({t:start+c/sr,db,mf,f0});
  }
  const peak=quantile(frames.map(f=>f.db),.95),threshold=Math.max(-68,peak-29);
  let first=frames.findIndex(f=>f.db>threshold),last=frames.length-1;while(last>=0&&frames[last].db<=threshold)last--;
  if(first<0||last-first<4||peak<-65)throw Error('Không phát hiện đủ tiếng nói. Hãy thử ghi lại gần micro hơn.');
  first=Math.max(0,first-3);last=Math.min(frames.length-1,last+3);let out=frames.slice(first,last+1);
  // Limit DTW memory without losing temporal positions for normal sentence lengths.
  const stride=Math.max(1,Math.ceil(out.length/650));out=out.filter((_,i)=>i%stride===0);
  const centre=med(out.filter(f=>f.f0&&f.db>threshold).map(f=>f.f0));
  const avgMf=out[0].mf.map((_,j)=>mean(out.filter(f=>f.db>threshold).map(f=>f.mf[j])));
  const scale=avgMf.map((v,j)=>Math.max(.18,Math.sqrt(mean(out.filter(f=>f.db>threshold).map(f=>(f.mf[j]-v)**2)))));
  const energyMed=med(out.filter(f=>f.db>threshold).map(f=>f.db));
  out.forEach(f=>{f.p=f.f0&&f.db>threshold&&centre?12*Math.log2(f.f0/centre):null;f.energy=f.db-energyMed;f.silent=f.db<=threshold;f.z=f.mf.map((v,j)=>clamp((v-avgMf[j])/scale[j],-4,4));});
  // Isolated octave spikes are not useful pitch evidence.
  for(let i=1;i<out.length-1;i++){const [a,b,c]=[out[i-1].p,out[i].p,out[i+1].p];if(a!=null&&b!=null&&c!=null&&Math.abs(a-c)<3&&Math.abs(b-(a+c)/2)>8)out[i].p=null;}
  return {frames:out,start:out[0].t,end:out.at(-1).t+hop/sr*stride,voiced:out.filter(f=>f.p!=null).length};
 }
 const distance=(a,b)=>a.silent&&b.silent?.25:Math.sqrt(mean(a.z.map((v,i)=>(v-b.z[i])**2)))+(a.silent!==b.silent?.7:0);
 function align(ref,rec){
  const a=ref.frames,b=rec.frames,n=a.length,m=b.length,W=m+1;
  const dp=new Float32Array((n+1)*(m+1));dp.fill(Infinity);dp[0]=0;const path=new Uint8Array(dp.length);
  for(let i=1;i<=n;i++)for(let j=Math.max(1,Math.floor((i/n-.34)*m));j<=Math.min(m,Math.ceil((i/n+.34)*m));j++){
   const k=i*W+j,cost=distance(a[i-1],b[j-1]),d=dp[k-W-1],u=dp[k-W]+.3,l=dp[k-1]+.3;
   if(d<=u&&d<=l){dp[k]=cost+d;path[k]=1}else if(u<=l){dp[k]=cost+u;path[k]=2}else{dp[k]=cost+l;path[k]=3}
  }
  if(!Number.isFinite(dp[n*W+m]))throw Error('Không căn được hai đoạn audio.');
  const map=Array.from({length:n},()=>[]);let i=n,j=m;
  while(i&&j){map[i-1].push(j-1);let p=path[i*W+j];if(p===1){i--;j--}else if(p===2)i--;else if(p===3)j--;else break;}
  const pairs=[];let last=0;
  for(let k=0;k<n;k++){const js=map[k];let index=js.length?Math.round(mean(js)):last;index=clamp(index,0,m-1);last=index;pairs.push({ref:a[k],rec:b[index],index,dist:distance(a[k],b[index])});}
  return pairs;
 }
 function compare(ref,rec,times,words){
  const pairs=align(ref,rec);
  const pitchPairs=pairs.filter(v=>v.ref.p!=null&&v.rec.p!=null),pitchCoverage=pitchPairs.length/Math.max(1,ref.voiced);
  const pitchErr=mean(pitchPairs.map(v=>Math.min(15,Math.abs(v.ref.p-v.rec.p))));
  const pitchScore=pitchPairs.length>=5&&pitchCoverage>=.28?Math.round(clamp(100-8*pitchErr-20*(1-Math.min(1,pitchCoverage)),0,100)):null;
  const ratio=(rec.end-rec.start)/Math.max(.05,ref.end-ref.start),pace=Math.round(clamp(100-65*Math.abs(Math.log(ratio)),0,100));
  const metrics=times.map(([s,e],i)=>{
   const ps=pairs.filter(v=>v.ref.t>=s&&v.ref.t<=e),speech=ps.filter(v=>!v.ref.silent&&!v.rec.silent);
   if(!speech.length)return {i,available:false,refStart:s,refEnd:e};
   const recStart=Math.min(...ps.map(p=>p.rec.t)),recEnd=Math.min(rec.end,Math.max(...ps.map(p=>p.rec.t))+.04),rs=ps.map(p=>p.ref),cs=[...new Map(ps.map(p=>[p.index,p.rec])).values()];
   const rdb=quantile(rs.map(p=>p.energy),.75),cdb=quantile(cs.map(p=>p.energy),.75);
   const durRatio=(recEnd-recStart)/Math.max(.045,(e-s)*ratio);
   const rp=rs.map(p=>p.p).filter(x=>x!=null),cp=cs.map(p=>p.p).filter(x=>x!=null);
   const emphasis=clamp((cdb-rdb)*.7+6*Math.log2(Math.max(.12,durRatio))+(rp.length>=3&&cp.length>=3?(quantile(cp,.8)-quantile(rp,.8))*.65:0),-25,25);
   const pp=ps.filter(p=>p.ref.p!=null&&p.rec.p!=null),pitchDelta=pp.length>=3?med(pp.map(p=>p.rec.p-p.ref.p)):null;
   const trend=pp.length>=4?{ref:mean(pp.slice(-2).map(p=>p.ref.p))-mean(pp.slice(0,2).map(p=>p.ref.p)),rec:mean(pp.slice(-2).map(p=>p.rec.p))-mean(pp.slice(0,2).map(p=>p.rec.p))}:null;
   const acoustic=mean(speech.map(p=>p.dist));const match=Math.round(clamp(100-28*acoustic,0,100));
   return {i,available:true,refStart:s,refEnd:e,recStart,recEnd,emphasis,durRatio,match,pitchDelta,trend,sampleCount:speech.length};
  });
  const available=metrics.filter(x=>x.available&&x.sampleCount>=3),stress=available.length?Math.round(clamp(100-4.3*mean(available.map(x=>Math.abs(x.emphasis))),0,100)):null;
  return {pairs,metrics,pitchScore,stress,pace,ratio,pitchCoverage,match:available.length?Math.round(mean(available.map(x=>x.match))):null,ref,rec};
 }
 return {features,compare};
})();
if(typeof module!=='undefined')module.exports=ShadowEngine;
