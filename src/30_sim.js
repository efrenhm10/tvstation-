// ================= CORE MODEL =================
function clearance(){return sum(G.markets.map(m=>m.hh*m.cl))/100}
function styleCompat(a,b){return STYLE_COMPAT[a+'|'+b]??STYLE_COMPAT[b+'|'+a]??((a==='Character actor'||b==='Character actor')?0.1:0)}
function archCompat(a,b){return ARCH_COMPAT[a+'|'+b]??ARCH_COMPAT[b+'|'+a]??0}
function chem(a,b){
 if(!a||!b||a===b)return 0;
 const base=(hash([a.id,b.id].sort().join('~'))-0.5)*1.1;
 let c=base+(a.kind==='actor'&&b.kind==='actor'?styleCompat(a.style,b.style):archCompat(a.arch,b.arch));
 if(a.grudges.includes(b.id))c-=0.8;
 return clamp(c,-1,1);
}
function pairs(arr){const o=[];for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)o.push([arr[i],arr[j]]);return o}
function castScore(ids){
 const c=ids.map(T).filter(Boolean);if(!c.length)return 0.3;
 const w=c.map((t,i)=>i===0?1.6:i===1?1.2:0.8);let v=sum(c.map((t,i)=>(t.skill*0.55+t.fame*0.35+t.morale*0.1)*w[i]))/sum(w);
 if(c.length>1)v+=avg(pairs(c).map(([a,b])=>chem(a,b)))*0.15;
 return clamp(v);
}
function talkPull(s){
 const H=s.hosts.map(T).filter(Boolean);const f=FMT[s.fmt];if(!H.length||!f)return 8;
 const sk=avg(H.map(f.skill)),fame=avg(H.map(h=>h.fame)),mor=avg(H.map(h=>h.morale));
 const ch=H.length>1?avg(pairs(H).map(([a,b])=>chem(a,b))):0.15;
 const div=new Set(H.map(h=>h.arch)).size/H.length;
 let p=100*(0.42*sk+0.2*fame+0.13*(ch+1)/2+0.15*s.buzz+0.1*mor)*(H.length>1?0.94+0.12*div:1);
 if(f.news){const m=G.news?G.news.mandate:50;p*=1+(m/100)*0.18;p*=0.85+G.cred/100*0.3;p*=1+era('live')*0.45}
 else p*=1+era('live')*0.2;
 if(s.fmt==='late'&&G.year<1995)p*=1.08;
 if(s.tabloid)p*=(G.year>=1990&&G.year<2003)?1.28:1.08;
 p*=dramaFx(s)*celebPull(s);if(s.spike>G.t)p*=1.15;
 if(s.war>G.t)p*=0.62;
 p*=1+(s.edge/100)*(era('prog')-0.45)*0.2;
 return clamp(p,3,99);
}
function basePull(s){
 if(s.kind==='talk'||s.kind==='news')return talkPull(s);
 let tr=trend(s.g);
 if(s.kind==='tvm'&&s.tvmType)tr*=lerpK(TVM_TYPES[s.tvmType].trend,yearF());
 let core=(s.kind==='synd'||s.kind==='movie')?(0.55*s.q+0.45*s.broad)*0.82:0.3*s.q+0.28*s.broad+0.22*castScore(s.cast)+0.2*s.buzz;
 let p=100*core*tr;
 p*=1+(s.rep/100)*(era('prog')-0.35)*0.3;
 p*=1+audBoost(s);
 p*=1+(s.edge/100)*(era('prog')-0.45)*0.25;
 if(G.year<1995&&s.edge>38&&s.kind!=='synd')p*=1+0.12*(1995-G.year)/10; // the upstart counter-programming edge
 if(s.season>4)p*=1-0.045*(s.season-4)*(1+s.fatigue);
 if(s.fatigue&&s.season>1)p*=0.92;
 if(s.stunt===G.t)p*=1.22;
 if(s.family)p*=famPull(s)*dramaFx(s);if(s.spike>G.t&&s.kind!=='talk')p*=1.15;
 if(s.kind==='tvm'&&s.mini)p*=1.08;
 if(s.kind==='tvm'&&s.tvmType==='musical')p*=1+era('live');
 if(G.year>=2012&&s.reboot)p*=1.15; // IP nostalgia
 return p;
}
function showPull(s,cell){
 let p=basePull(s);const h=cell>>1;const g=GEN[s.g];
 p*=g.best.includes(h)?1.05:0.94;
 if(h===2&&s.edge>50)p*=1.05;
 if(h===0&&s.edge>55&&G.year<2000)p*=0.9;
 if(!s._new&&s.kind!=='synd'&&s.kind!=='talk'&&s.kind!=='news')p*=(s.kind==='movie'?0.75:0.58)*Math.max(0.45,1-(s.reruns||0)*0.025);
 return clamp(p,3,99);
}
function compete(p,rv,hut){
 const bc=1-era('other');const w=p**2.2;const tot=w+sum(rv.map(x=>x**2.2));
 return {share:bc*w/tot,rating:hut*bc*(w/tot)*100};
}
function demoOf(s,rating,dpk){
 const g=GEN[s.g]||GEN.mag;let base=dpk?DP[dpk].demo:g.demo;
 let d=rating*base*(0.75+0.5*s.youth)*(1-0.55*era('youthGone'));
 if(G.year<1995&&s.edge>40)d*=1.12;
 return d;
}
function adMult(s){
 const g=GEN[s.g]||GEN.mag;
 const ups=clamp(g.ups+(s.tone==='prestige'?0.12:0)+s.q*0.1-(s.tabloid?0.15:0)-(s.kind==='news'&&G.news?G.news.mandate/400:0));
 let m=(0.8+0.6*(ups-0.4));
 m*=1-Math.max(0,s.edge/100-era('prog')*0.85)*0.7; // brand safety
 m*=audAd(s);
 if(s.kind==='talk'||s.kind==='news'||s.g==='reality'||s.tvmType==='musical')m*=1+era('live')*0.5; // live / un-skippable premium
 return {m,ups};
}
// demo credited to advertisers (sales currency shifts from Live to C3)
function soldDemo(s,demo){
 const g=GEN[s.g]||GEN.mag;const dvr=era('dvr')*g.dvr;
 if(G.year>=2008)return demo*(1+dvr*0.35);
 if(G.year>=2005)return demo*(1+dvr*0.15);
 return demo;
}
function costEp(s){
 const ci=costInf();
 if(s.kind==='talk'||s.kind==='news')return FMT[s.fmt].cost*ci+sum(s.hosts.map(T).filter(Boolean).map(t=>t.pay));
 if(s.kind==='movie'||s.kind==='synd')return s.costBase*ci;
 const castPay=sum(s.cast.map(T).filter(Boolean).map(t=>t.pay))+(s.writerId&&T(s.writerId)?T(s.writerId).pay:0);
 return s.costBase*TIERS[s.tier].m*s.costMult*ci*(s.owned&&G.emp?.owned.some(a=>a.k==='studio')?0.9:1)+castPay;
}
function dpPull(s){return s.kind==='talk'||s.kind==='news'?talkPull(s):basePull(s)}
const affBase=clr=>clr**2.5*3+0.03; // network compensation & distribution grow with reach
function airedCells(){const m={};for(let n=0;n<7;n++)for(let c=0;c<6;c++){const id=G.sched[n][c];if(id)(m[id]||(m[id]=[])).push([n,c])}return m}

// ================= WEEKLY SIMULATION =================
function ssAdd(s,o){const q=s.ss;q.rel=(q.rel||0)+(o.rel||0);q.ups=(q.ups||0)+(o.ups||0);q.rev=(q.rev||0)+(o.rev||0);q.cost=(q.cost||0)+(o.cost||0);q.l7=(q.l7||0)+(o.l7||o.rating);q.sh=(q.sh||0)+(o.share||0)}
function simulateWeek(){
 const strike=G.strike&&G.strike.until>G.t;
 const clr=clearance();
 const cells=airedCells();
 for(const s of G.shows){s._new=false;s._p=0}
 for(const id in cells){
  const s=S(id);if(!s)continue;
  if(s.kind==='talk'||s.kind==='news')s._new=!(strike&&G.strike.talk);
  else if(s.kind==='synd')s._new=false;
  else s._new=s.aired<s.eps&&!s.hold&&!(strike&&(s.kind==='scripted'||s.kind==='tvm')&&!s.banked);
 }
 const PH=phaseOf();
 const res={shows:{},nights:[],rivals:[[],[],[]],units:0,demoUnits:0,value:0,ratingSum:0,cells:0,shareSum:0};
 for(let n=0;n<7;n++){
  const acc=G.dp.access&&S(G.dp.access);
  let prevP=acc?dpPull(acc)*0.8:30,prevFam=acc?GEN[acc.g]?.fam:null;const night=[];
  for(let c=0;c<6;c++){
   const id=G.sched[n][c];const s=id&&S(id);const h=c>>1;
   const hut=era('hut')*NIGHT_HUT[n]*HOUR_HUT[h]*PH.hut;
   const rv=G.rivals.map(r=>r.grid[n][h].pull*PH.rv);
   if(!s){night.push(null);prevP=28;prevFam=null;
    rv.forEach((p,i)=>res.rivals[i].push(compete(p,rv.filter((_,j)=>j!==i),hut).rating));continue}
   const start=c===0||G.sched[n][c-1]!==id;
   if(start){const b=showPull(s,c)*phaseFit(s,PH,s._new&&s.aired<2);const compat=prevFam===(GEN[s.g]?.fam)?1:0.55;s._p=b+(prevP-b)*0.32*compat}
   const p=s._p;
   const cm=compete(p,rv,hut);
   const rating=cm.rating*clr*(1-s.preempt);
   // rivals' national rating
   rv.forEach((rp,i)=>{const others=rv.filter((_,j)=>j!==i);const withUs=compete(rp,[...others,p],hut).rating,without=compete(rp,others,hut).rating;res.rivals[i].push(withUs*clr+without*(1-clr))});
   night.push({id,rating,share:cm.share});
   const o=res.shows[id]||(res.shows[id]={cells:0,rating:0,share:0,n,c});
   o.cells++;o.rating+=rating;o.share+=cm.share;
   prevP=p;prevFam=GEN[s.g]?.fam;
  }
  res.nights.push(night);
 }
 const base=AD_BASE*adInf()*scarcity()*(0.7+G.adConf/100*0.6);
 let costProg=0,revDay=0,costDay=0;
 for(const id in res.shows){
  const s=S(id),o=res.shows[id];
  o.rating/=o.cells;o.share/=o.cells;o.rel=o.share/(1-era('other'));
  o.demo=demoOf(s,o.rating);
  o.l7=o.rating*(1+era('dvr')*(GEN[s.g]?.dvr||0.1));
  const am=adMult(s);o.ups=am.ups;
  o.sold=soldDemo(s,o.demo);
  const units=o.cells*6;
  o.value=units*o.sold*am.m;
  res.units+=units;res.demoUnits+=units*o.sold;res.value+=o.value;res.ratingSum+=o.rating*o.cells;res.cells+=o.cells;res.shareSum+=o.share*o.cells;
  // cost
  if(s._new){o.cost=costEp(s);s.aired++;s.totalEps++;s.reruns=0}
  else{o.cost=s.kind==='synd'?costEp(s):costEp(s)*0.12;s.reruns=(s.reruns||0)+1}
  if(s.kind==='talk'||s.kind==='news'){o.cost=costEp(s)/5}
  costProg+=o.cost;
 }
 // ----- ad sales: upfront guarantees, make-goods and scatter
 const units=res.units;const D=units?res.demoUnits/units:0;const adm=res.demoUnits?res.value/res.demoUnits:1;
 let revUp=0,revSc=0,mgUsed=0;
 const up=G.upfront&&G.t>=G.upfront.from&&G.t<G.upfront.to?G.upfront:null;
 let sc=units;
 if(up&&units){
  const uu=units*up.frac;revUp=uu*up.guar*up.price*adm;sc=units-uu;
  if(D<up.guar)G.makegood+=uu*Math.min(1.5,(up.guar-D)/Math.max(D,0.15));
 }
 mgUsed=Math.min(G.makegood,sc*0.75);G.makegood-=mgUsed;sc-=mgUsed;
 revSc=sc*D*base*G.scatter*adm;
 const revPrime=revUp+revSc;
 for(const id in res.shows){const o=res.shows[id];o.rev=res.value?revPrime*o.value/res.value:0}
 // ----- dayparts
 res.dp={};let lateP=30;
 for(const k in DP){
  const s=G.dp[k]&&S(G.dp[k]);if(!s)continue;
  let p=dpPull(s);
  if(k==='late'){const sun=G.sched[0][5];const lead=sun&&S(sun)?S(sun)._p||p:30;p=p+(lead-p)*0.15;lateP=p}
  if(k==='late2')p=p+(lateP-p)*0.2;
  const cm=compete(p,G.rivals.map(r=>r.dp[k]),DP[k].hut*era('hut')/0.62);
  const rating=cm.rating*clr*(1-s.preempt);
  const demo=demoOf(s,rating,k);
  const am=adMult(s);
  const rev=5*DP[k].hours*12*soldDemo(s,demo)*base*DP[k].price*am.m*G.scatter;
  let cost=costEp(s);
  if(s.kind==='synd')cost=s.costBase*costInf();
  if(s.kind==='scripted'||s.kind==='unscripted')cost=costEp(s)*(s.g==='game'?5:1);
  res.dp[k]={id:s.id,rating,share:cm.share,rel:cm.share/(1-era('other')),demo,rev,cost,ups:am.ups};
  revDay+=rev;costDay+=cost;
 }
 // ----- fixed costs
 const ci=costInf();
 const overhead=(0.35+clr**2*1.3+0.012*G.talent.filter(t=>t.net==='P').length)*ci*(G.player.style==='counter'?0.8:1);
 const holding=sum(G.talent.filter(t=>t.net==='P'&&t.deal==='holding').map(t=>t.pay*0.25));
 const staff=(G.execs.length*0.02+G.scouts.length*0.025)*ci+sum(G.execs.filter(e=>e.task).map(()=>0.03*ci))+sum(G.scouts.filter(e=>e.task).map(()=>0.035*ci));
 const news=G.news?(0.45+G.news.bureaus*0.14+G.news.intl*0.22)*ci*(G.player.bg==='news'?0.75:1):0;
 const affComp=sum(G.markets.map(m=>m.comp))+affBase(clr)*ci;
 const promo=0.06*res.cells/2*ci;
 let streamRev=0,streamCost=0;
 if(G.stream){streamRev=G.stream.subs*0.0021*adInf();streamCost=G.stream.cost*ci}
 const E=empWeek();
 const rev=revPrime+revDay+streamRev+E.rev;
 const cost=costProg+costDay+overhead+holding+staff+news+affComp+promo+streamCost+E.cost;
 G.cash+=rev-cost;
 G.yearFin.rev+=rev;G.yearFin.cost+=cost;
 const avgRating=res.cells?res.ratingSum/res.cells:0;
 res.avgShare=res.cells?res.shareSum/res.cells:0;
 res.bc=1-era('other');res.avgRel=res.avgShare/res.bc;
 res.fin={empRev:E.rev,empCost:E.cost,rev,cost,revUp,revSc,revDay,streamRev,costProg,costDay,overhead,holding,staff,news,affComp,promo,streamCost,mgUsed,D,avgRating,clr};
 G.hist.push({t:G.t,y:G.year,w:G.week,rev,cost,demo:D,rating:avgRating,clr,cash:G.cash,b:G.board});
 if(G.hist.length>260)G.hist.shift();
 // record per show
 for(const id in res.shows){
  const s=S(id),o=res.shows[id];
  s.last={...o,t:G.t,isNew:s._new};
  s.hist.push({t:G.t,r:o.rating,d:o.demo,p:o.rev-o.cost});if(s.hist.length>60)s.hist.shift();
  s.ss.r+=o.rating;s.ss.d+=o.demo;s.ss.n++;s.ss.profit+=o.rev-o.cost;ssAdd(s,o);
  s.peak=Math.max(s.peak,o.rating);
 }
 for(const k in res.dp){const o=res.dp[k],s=S(o.id);s.last={...o,t:G.t,dp:k,isNew:true};s.hist.push({t:G.t,r:o.rating,d:o.demo,p:o.rev-o.cost});if(s.hist.length>60)s.hist.shift();s.ss.r+=o.rating;s.ss.d+=o.demo;s.ss.n++;s.ss.profit+=o.rev-o.cost;ssAdd(s,o);s.peak=Math.max(s.peak,o.rating)}
 // rival rows for ticker
 res.rivalAvg=res.rivals.map(a=>avg(a));
 G.last=res;
 return res;
}
