// ================= ACTIONS =================
function migrate(){if(!G)return;ensureWriters();if(!G.me)initMe();if(!G.emp)initEmp();G.opts=G.opts||{diff:'normal',autoMemo:false};for(const k in DP)if(!(k in G.dp))G.dp[k]=null;for(const r of G.rivals)for(const k in DP_RIVAL)if(r.dp[k]==null)r.dp[k]=rnd(...DP_RIVAL[k]);G.flags=G.flags||{};
 const onDP=new Set(Object.values(G.dp)),onPT=new Set(G.sched.flat());for(const s of G.shows)if(s.status==='air'&&!onDP.has(s.id)&&!onPT.has(s.id))s.status='ready';
 for(const s of G.shows){if(s.status!=='ready'||!(s.kind==='talk'||s.kind==='news')||!FMT[s.fmt]?.dp||!s.hosts?.length)continue;const k=Object.keys(DP).find(k=>DP[k].slot===FMT[s.fmt].dp&&!G.dp[k]);if(k){G.dp[k]=s.id;s.status='air';mail('Head of Programming',`"${s.title}" is back on the air`,`We added new weekday slots, so "${s.title}" now airs at ${DP[k].time} again.`)}}}
function save(){try{localStorage.setItem('ptu-save-v1',JSON.stringify(G))}catch(e){}}
function spend(x,what){if(G.cash-x<-60*costInf()*diff().credit){toast('The board won\'t approve that: we are past our credit line.');return false}G.cash-=x;return true}
function placeShow(id,n,c){
 const s=S(id);const len=GEN[s.g]?.len||2;
 unschedule(id);
 for(let k=c;k<c+len;k++){const o=G.sched[n][k];if(o&&o!==id){unschedule(o)}}
 for(let k=c;k<c+len;k++)G.sched[n][k]=id;
 for(const k in G.dp)if(G.dp[k]===id)G.dp[k]=null;
 s.status='air';
}
function gridPos(id){for(let n=0;n<7;n++)for(let c=0;c<6;c++)if(G.sched[n][c]===id)return {n,c};return null}
// Can show `id` trade places with the single show sitting in its target slot?
function swapPlan(id,n,c){
 const s=S(id);const from=gridPos(id);const occ=slotOcc(s,n,c);
 if(!from||occ.length!==1)return null;const o=occ[0];const lo=GEN[o.g]?.len||2;
 if(from.c+lo>6)return null;
 // o must start exactly where the target slot starts (no half-overlaps)
 if(G.sched[n][c]!==o.id||(c>0&&G.sched[n][c-1]===o.id))return null;
 for(let k=from.c;k<from.c+lo;k++){const x=G.sched[from.n][k];if(x&&x!==id&&x!==o.id)return null}
 return {o,from};
}
function placeAnnounce(id,n,c,bumped){const s=S(id);toast(`"${s.title}" now airs ${NIGHTS[n]} ${CELLS[c]}${bumped.length?`. Back on the shelf: ${bumped.map(o=>'"'+o.title+'"').join(', ')}`:''}`)}
function autoFill(){
 const ready=G.shows.filter(s=>s.status==='ready'&&eligibleGrid(0).includes(s)&&!(s.kind==='tvm'&&s.aired>=s.eps)).sort((a,b)=>basePull(b)-basePull(a));
 const done=[];
 for(const s of ready){const a=slotAdvice(s,1,true)[0];if(!a)continue;placeShow(s.id,a.n,a.c);done.push(`"${s.title}" → ${slotName(a)}`)}
 return done;
}
function offerAccept(t,p){
 if(t.noncompete>0)return 'Still under a non-compete for '+t.noncompete+' more weeks.';
 if(p.declined?.[t.id])return 'Already passed on this project.';
 if(t.net==='P'||t.net==='scout')return true;
 if(t.tier==='U'||t.tier==='C')return true;
 let c=0.35+(hasPerk('la')?0.04:0)+G.prestige/150+(G.player.bg==='agent'?0.15:0)+(p.fmt!=='series'?0.35:0)+(G.year>=2010?0.15:0);
 if(t.style==='Movie star'&&p.fmt==='series'&&G.year<2005)c-=0.45;
 if(typeof t.net==='number')c=0.55+(p.fmt!=='series'?0.2:0);
 if(chance(c))return true;
 (p.declined||(p.declined={}))[t.id]=1;return 'declined';
}
const ACT={
 cc:d=>{UI.cc[d.k]=+d.v;renderTitle()},
 start:()=>{const c=UI.cc;if(!c.name.trim()||!c.net.trim()){toast('Give yourself and your network a name');return}
  newGame({diff:c.diff,autoMemo:c.autoMemo,seed:+c.seed,player:{name:c.name.trim(),age:+c.age,bg:c.bg,style:c.style,skin:c.skin,hair:c.hair,hc:c.hc,suit:c.suit,gl:c.gl},net:{name:c.net.trim(),ab:(c.ab||c.net.slice(0,3)).toUpperCase().trim(),logo:c.logo}});
  UI.tab='desk';save();render();scrollTo(0,0)},
 load:()=>{try{G=JSON.parse(localStorage.getItem('ptu-save-v1'));migrate();render()}catch(e){toast('Could not load the save')}},
 menu:()=>openM('menu'),
 tomenu:d=>{if(d.keep==='1')save();else{try{localStorage.removeItem('ptu-save-v1')}catch(e){}}G=null;UI.modal=null;UI.tab='desk';$('modal').classList.remove('on');render();window.scrollTo(0,0)},
 talkcxl:d=>{UI.cxl=d.id||null;render()},
 talkcancel:d=>{const s=S(d.id);if(!s)return;UI.cxl=null;
  for(const k in G.dp)if(G.dp[k]===s.id)G.dp[k]=null;unschedule(s.id);s.status='cancelled';s.endT=G.t;
  for(const id of s.hosts){const t=T(id);if(t&&t.showId===s.id){t.showId=null;t.net='free';t.deal=null}}
  press('Broadcast Ledger',`${G.net.name} cancels "${s.title}"`);mail('Head of Programming',`"${s.title}" is cancelled`,`The hosts have been released and the time slot is open. Fill it from News & talk or the Schedule tab.`);
  toast(`"${s.title}" is cancelled`);save();render()},
 newgame:()=>{try{localStorage.removeItem('ptu-save-v1')}catch(e){}G=null;UI.modal=null;$('modal').classList.remove('on');render()},
 tab:d=>{if(UI.modal&&['monthly','annual','report'].includes(UI.modal.t)){UI.modal=null;$('modal').classList.remove('on')}UI.tab=d.t;render();scrollTo(0,0)},
 help:()=>openM('help'),
 tprof:d=>openM('tprof',{id:d.id}),
 report:()=>openM('report'),
 recastm:d=>{if(UI.modal&&UI.modal.t==='show')UI.returnTo={...UI.modal};openM('addcast',{id:d.id,rc:d.t})},
 addcastm:d=>{if(UI.modal&&UI.modal.t==='show')UI.returnTo={...UI.modal};openM('addcast',{id:d.id})},
 addcast:d=>{const s=S(d.id),t=T(d.t);const r=offerAccept(t,{fmt:'series',declined:s.addDeclined||(s.addDeclined={})});if(r==='declined'){toast(`${t.name}'s agent passes`);renderModal();return}if(r!==true){toast(r);return}
  if(typeof t.net==='number'){const fee=t.pay*8;if(!spend(fee))return;press('Broadcast Ledger',`${G.net.name} poaches ${t.name} from ${G.rivals[t.net].ab}`);t.pay*=1.4}
  if(t.net!=='P'&&t.net!=='scout'&&!t.pay)t.pay=askPay(t);if(t.net==='scout')t.pay=t.pay||askPay(t);
  t.net='P';t.deal='series';t.showId=s.id;t.contract=156;t.known.skill=true;t.onShowId=s.id;t.onShowT=G.t;
  const old=d.rc&&T(d.rc);const idx=old?s.cast.indexOf(old.id):-1;
  if(old&&idx>=0){const fx=recastFx(idx);const sev=old.pay*Math.min(old.contract||0,22)*0.5;G.cash-=sev;fire(old,'recast');
   s.cast.splice(Math.min(idx,s.cast.length),0,t.id);const up=clamp((t.skill-old.skill)*0.6+(t.fame-old.fame)*0.4,-0.5,0.5);
   s.buzz=clamp(s.buzz-fx.buzz+Math.max(0,up)*fx.buzz*1.5);s.q=clamp(s.q-fx.q+Math.max(0,t.skill-old.skill)*0.04);
   for(const c of s.cast.map(T).filter(Boolean))if(c!==t)c.morale=clamp(c.morale-0.03);
   if(old.fame>0.6){press('The Coast Wire',`${old.name} blasts ${G.net.name} after being recast on "${s.title}"`)}
   press('Broadcast Ledger',`"${s.title}" recasts: ${t.name} replaces ${old.name}`);toast(`${t.name} now plays ${old.name}'s role`);save();closeM();return}
  s.cast.push(t.id);
  s.buzz=clamp(s.buzz+t.fame*0.04);press('Broadcast Ledger',`${t.name} joins the cast of "${s.title}"`);toast(`${t.name} joins "${s.title}"`);save();closeM()},
 tvmseries:d=>{const s=S(d.id);const msg=tvmToSeries(s,+d.n);mail('Head of Programming',`"${s.title}" goes to series`,msg);toast(msg.replace(/<[^>]+>/g,'').slice(0,120));save();closeM()},
 raise:d=>{const t=T(d.id);if(!spend(0))return;t.pay*=1.2;t.morale=clamp(t.morale+0.25);toast(`${t.name} feels appreciated`);save();UI.modal?renderModal():render()},
 writeoff:d=>{if(UI.modal)UI.returnTo={...UI.modal};openM('firec',{id:d.id})},
 rework:d=>{if(UI.modal&&UI.modal.t!=='rework')UI.returnTo={...UI.modal};openM('rework',{id:d.id})},
 rwgo:d=>{const s=S(d.id);const keys=Object.keys(RW).filter(k=>rwAvail(s,k)&&!rwUsed(s,k)&&$('rw-'+k)?.checked);if(!keys.length){toast('Pick at least one fix');return}
  const r=startRework(s,keys,$('rw-tonesel')?.value);if(!r)return;toast(`Rework started: ${fm(r.cost)}. New episodes in ${r.weeks} week${r.weeks>1?'s':''}.`);save();closeM()},
 firem:d=>{if(UI.modal)UI.returnTo={...UI.modal};openM('firec',{id:d.id})},
 firego:d=>{const t=T(d.id);if(!t)return;const F=fireInfo(t);const s=F.s;let msg;
  if(d.how==='cause'){if(chance(0.25)){const suit=F.buy*1.5+0.1*costInf();G.cash-=suit;msg=`${t.name}'s lawyers sued; we settled for ${fm(suit)}.`;press('The Coast Wire',`${t.name} sues ${G.net.name} over firing`)}else{G.prestige+=1;msg=`${t.name} is out. The network looks decisive.`}}
  else{G.cash-=F.buy;msg=`${t.name} is out. Contract buyout: ${fm(F.buy)}.`}
  if(s){s.buzz=clamp(s.buzz-F.hit-(F.vet?0.03:0));if(F.i===0)s.q=clamp(s.q-0.02);
   for(const x of [...s.cast,...s.hosts].map(T).filter(x=>x&&x!==t))x.morale=clamp(x.morale+(F.foes.includes(x)?0.12:-0.04));
   press('The Coast Wire',`${G.net.name} fires ${t.name} from "${s.title}"`);
   if(t.fame>0.65){G.adConf=clamp(G.adConf-1,0,100);press('Late-night circuit',`${t.name} on being fired: "${G.net.name} wouldn't know talent if it bit them"`)}}
  fire(t,d.how==='cause'?'fired for cause':'fired');
  if(t.fame>0.5)t.noncompete=0;
  toast(msg+(s&&!F.host&&(s.kind==='scripted'||s.kind==='unscripted')?' Use "Add a cast member" to fill the gap.':''));save();
  if(s&&!UI.returnTo)openM('show',{id:s.id});else closeM()},
 promote:d=>{const p=PJ(d.id);const a=p.cast[d.r];if(!a)return;p.cast[d.r]=p.cast[d.to]||null;p.cast[d.to]=a;if(!p.cast[d.r])delete p.cast[d.r];p.chemRead=null;UI.modal.role=d.r;toast(`${T(a).name} is now ${ROLE_N[d.to].toLowerCase()}`);save();renderModal()},
 spromote:d=>{const s=S(d.id);const i=s.cast.indexOf(d.t),j=+d.to;if(i<=j)return;const up=T(s.cast[i]),down=T(s.cast[j]);[s.cast[i],s.cast[j]]=[s.cast[j],s.cast[i]];
  up.morale=clamp(up.morale+0.15);up.pay*=j===0?1.15:1.08;
  if(down){const hit=0.08+down.ego*0.2;down.morale=clamp(down.morale-hit);if(down.ego>0.75&&j===0)press('The Coast Wire',`${down.name} fumes after losing top billing on "${s.title}" to ${up.name}`)}
  if(j===0)press('Broadcast Ledger',`${up.name} promoted to lead of "${s.title}"`);
  toast(`${up.name} is now the ${j===0?'lead':'co-lead'}${down?`; ${down.name} moves down`:''}`);save();renderModal()},
 tips:d=>{try{localStorage.setItem('ptu-tips',d.v)}catch(e){}render()},
 goalshide:()=>{G.flags.goalsHide=1;save();render()},
 close:()=>closeM(),
 adv:d=>{
  const before=G.decisions.length;let k=0;
  const max=d.n==='ms'?30:+d.n;
  while(k<max){advanceWeek();k++;if(G.over||G.decisions.some(x=>x.block)||UI.pendingModal||G.repQ?.length)break;if(k<max&&G.decisions.length>before)break;if(d.n==='ms'&&MILESTONES.some(m=>m[0]===G.week))break}
  save();render();
  if(k>1)toast(`Advanced ${k} weeks`);
 },
 dec:d=>{resolveDecision(d.id,+d.i);save();render()},
 pick:d=>openM('pick',{n:+d.n,c:+d.c}),
 pickdp:d=>openM('pickdp',{k:d.k}),
 place:d=>{const n=+d.n,c=+d.c,s=S(d.id);const occ=slotOcc(s,n,c);
  if(occ.length){openM('conflict',{id:d.id,n,c});return}
  placeShow(d.id,n,c);placeAnnounce(d.id,n,c,[]);closeM();save()},
 placeforce:d=>{const n=+d.n,c=+d.c,s=S(d.id);const occ=slotOcc(s,n,c);placeShow(d.id,n,c);placeAnnounce(d.id,n,c,occ);closeM();save()},
 swapslots:d=>{const n=+d.n,c=+d.c;const sp=swapPlan(d.id,n,c);if(!sp){toast('Those two can\'t trade places');return}
  const s=S(d.id);unschedule(d.id);unschedule(sp.o.id);placeShow(d.id,n,c);placeShow(sp.o.id,sp.from.n,sp.from.c);
  toast(`Swapped: "${s.title}" → ${NIGHTS[n]} ${CELLS[c]}, "${sp.o.title}" → ${NIGHTS[sp.from.n]} ${CELLS[sp.from.c]}`);closeM();save()},
 autofill:()=>{const d=autoFill();toast(d.length?`Scheduled ${d.length} show${d.length>1?'s':''} into open slots. Nothing was bumped.`:'No open slot fits your ready shows. Nothing was moved.');save()},
 unair:d=>{const s=S(d.id);unschedule(d.id);for(const k in G.dp)if(G.dp[k]===d.id){G.dp[k]=null;s.status='ready'}toast(`"${s.title}" is back on the shelf`);closeM();save()},
 sv:d=>{UI.sv=d.v;render()},
 planm:d=>openM('planm',{n:+d.n,c:+d.c}),
 planset:d=>{const n=+d.n,c=+d.c;const s=S(d.id);if(!s)return;G.plan=G.plan||{};for(const k in (G.plan||{}))G.plan[k]=G.plan[k].filter(p=>p.id!==s.id);G.plan[planKey(n,c)]=[];addPlan(n,c,s.id,'out');const cur=G.sched[n][c]&&S(G.sched[n][c]);
  if(!cur||cur.aired>=cur.eps&&cur.kind!=='talk'&&cur.kind!=='news'&&cur.kind!=='synd'){tickPlan()}else toast(`"${s.title}" will take over ${NIGHTS[n]} ${CELLS[c]} when "${cur.title}" runs out`);closeM();save();render()},
 planat:d=>{const n=+d.n,c=+d.c;const s=S(d.id);if(!s)return;for(const k in (G.plan||{}))G.plan[k]=G.plan[k].filter(p=>p.id!==s.id);addPlan(n,c,s.id,'t',+d.t);toast(`"${s.title}" will launch ${NIGHTS[n]} ${CELLS[c]}, week of ${tToLabel(+d.t)}`);save();render()},
 unplan:d=>{dropPlan(+d.n,+d.c,+d.i);if(UI.modal)renderModal();save();render()},
 moreeps:d=>{const s=S(d.id);if(!s)return;const k=+d.k;const c=k*costEp(s)*0.15;if(!spend(c))return;s.eps+=k;toast(`${k} more episodes of "${s.title}" ordered`);closeM();save();render()},
 invest:d=>{G.me.invest=d.k;toast(`Your money is now in ${INVEST[d.k].n.toLowerCase()}`);save();render()},
 lbuy:d=>{const L=LIFESTYLE.find(x=>x.k===d.k);if(G.me.assets.some(a=>a.k===L.k))return;const price=L.p*costInf();if(G.me.wealth<price){toast('You can\'t afford that yet');return}G.me.wealth-=price;
  G.me.assets.push({k:L.k,paid:price,v:L.app==null?null:price,t:G.t});G.me.rep=clamp(G.me.rep+L.rep,0,100);
  if(L.k==='ny')G.adConf=clamp(G.adConf+3,0,100);if(L.k==='found'){G.prestige+=3}
  if(L.k==='yacht')press('The Coast Wire',`${G.player.name} spotted on a new yacht off Cabo`);toast(`Bought: ${L.n}`);save();render()},
 lsell:d=>{const i=G.me.assets.findIndex(a=>a.k===d.k);if(i<0)return;const a=G.me.assets[i];G.me.wealth+=a.v*0.94;G.me.assets.splice(i,1);toast(`Sold for ${fm(a.v*0.94)} after fees`);save();render()},
 empbuy:d=>{const e=EMP.find(x=>x.k===d.k);if(!e||G.emp.owned.some(a=>a.k===e.k)||G.year<e.from||(e.needNews&&!G.news))return;const price=cableBuyPrice(e);if(!spend(price))return;G.emp.owned.push({k:e.k,t:G.t,perf:rnd(0.85,1.15)});G.me.rep=clamp(G.me.rep+2,0,100);press('Broadcast Ledger',`${G.net.name} buys ${e.n.replace(/ \(.*\)/,'')}`);toast(`Bought ${e.n}`);save();render()},
 empsell:d=>{const i=G.emp.owned.findIndex(a=>a.k===d.k);if(i<0)return;const a=G.emp.owned[i],e=EMP.find(x=>x.k===a.k);const v=empItemVal(e,a);G.cash+=v;G.emp.owned.splice(i,1);press('Broadcast Ledger',`${G.net.name} sells ${e.n.replace(/ \(.*\)/,'')} for ${fm(v)}`);toast(`Sold for ${fm(v)}`);save();render()},
 groupbuy:()=>{const grp=G.markets.filter(m=>m.group&&m.cl<1);const price=sum(grp.map(m=>m.hh*(1-m.cl)))*11*costInf();if(!spend(price))return;for(const m of grp){m.cl=1;m.trust=Math.max(m.trust,60)}press('Broadcast Ledger',`${G.net.name} buys out small-market station groups; clearance jumps to ${pct(clearance())}`);toast(`Clearance now ${pct(clearance())}`);save();render()},
 rivalbuy:d=>{decide('rivalDeal',{r:+d.i});render()},
 intloff:d=>{const r=INTL.find(x=>x.k===d.k);if(G.emp.intl[r.k]?.office||G.year<r.from)return;if(!spend(r.office*costInf()))return;G.emp.intl[r.k]={office:1,t:G.t};press('Broadcast Ledger',`${G.net.name} opens an international sales office: ${r.n}`);save();render()},
 intlchan:d=>{const r=INTL.find(x=>x.k===d.k);if(!G.emp.intl[r.k]?.office||G.emp.intl[r.k].chan||G.year<r.chan.from)return;if(!spend(r.chan.price*costInf()))return;Object.assign(G.emp.intl[r.k],{chan:1,perf:rnd(0.85,1.15)});G.me.rep=clamp(G.me.rep+3,0,100);press('Broadcast Ledger',`${G.net.name} launches a channel in ${r.n}`);save();render()},
 intlsell:d=>{const r=INTL.find(x=>x.k===d.k);const v=r.chan.price*costInf()*1.1;G.cash+=v;G.emp.intl[r.k].chan=0;toast(`Sold the channel for ${fm(v)}`);save();render()},
 clear:d=>{unschedule(G.sched[+d.n][+d.c]);closeM();save()},
 placedp:d=>{const s=S(d.id);if(G.dp[d.k]&&G.dp[d.k]!==d.id&&!d.force){openM('conflictdp',{id:d.id,k:d.k});return}unschedule(d.id);for(const k in G.dp)if(G.dp[k]===d.id)G.dp[k]=null;const old=G.dp[d.k];G.dp[d.k]=d.id;s.status='air';if(old&&old!==d.id&&S(old)){S(old).status='ready';toast(`"${S(old).title}" is off the air now. Give it another slot from News & talk`)}else toast(`"${s.title}" airs at ${DP[d.k].time}`);closeM();save()},
 swapdp:d=>{const s=S(d.id);const from=Object.keys(G.dp).find(k=>G.dp[k]===d.id);const o=S(G.dp[d.k]);if(!from||!o)return;G.dp[from]=o.id;G.dp[d.k]=s.id;toast(`Swapped: "${s.title}" → ${DP[d.k].time}, "${o.title}" → ${DP[from].time}`);closeM();save()},
 cleardp:d=>{const old=G.dp[d.k];G.dp[d.k]=null;if(old&&S(old))S(old).status='ready';closeM();save()},
 hold:d=>{
  if(d.sign){const t=T(d.id);if(!t)return;if(t.noncompete>0){toast('Non-compete: wait '+t.noncompete+' weeks');return}if(t.tier==='A'&&chance(0.5)){toast(t.name+' passes on a holding deal');return}signHolding(t,1);toast('Signed '+t.name+' to a holding deal');save();render();return}
  const s=S(d.id);s.hold=!s.hold;render()},
 stunt:d=>{const s=S(d.id);if(!spend(0.4*costInf()))return;s.stunt=G.t+1;s.buzz=clamp(s.buzz+0.06);toast('Stunt booked for next week');save();render()},
 syndsell:d=>{const s=S(d.id);if(!s||s.synd||!s.owned||s.totalEps<SYND_EPS)return;const share=syndShare();const lump=syndValue(s);G.cash+=lump;s.synd=true;s.syndFor=lump;press('Broadcast Ledger',`"${s.title}" sold into syndication for ${fm(lump)}`);mail('Business affairs','Syndication sale: '+s.title,`Local stations will air reruns five days a week. We banked ${fm(lump)}${share<1?' (half, since the fin-syn rules still limit our backend)':''}.`);toast(`Sold "${s.title}" into syndication for ${fm(lump)}`);save();UI.modal?renderModal():render()},
 cancel:d=>{const s=S(d.id);unschedule(d.id);s.status='cancelled';for(const id of s.cast){const t=T(id);if(t&&t.deal!=='holding'){t.net='free';t.showId=null;t.deal=null}}const w=T(s.writerId);if(w){w.showId=null;w.net='free'}press('Broadcast Ledger',`${G.net.name} cancels "${s.title}"`);render();save()},
 rv:d=>{UI.rv=+d.i;render()},
 blind:d=>{const a=G.auctions.find(x=>x.id===d.id);const v=+$('bid-'+d.id).value;if(!(v>=a.min)){toast('Minimum bid is '+fm(a.min));return}if(v>G.cash+40){toast('Too rich for the board');return}a.playerBid=v;toast('Sealed bid submitted: '+fm(v));save();render()},
 room:d=>{const a=G.auctions.find(x=>x.id===d.id);UI.modal={t:'room',id:d.id,a};renderModal()},
 roomraise:d=>{const a=UI.modal.a;auctionStep(a,'raise');save();renderModal()},
 roomdrop:d=>{const a=UI.modal.a;auctionStep(a,'drop');save();renderModal()},
 develop:d=>openM('develop',{id:d.id}),
 devgo:d=>{
  const p=G.props.find(x=>x.id===d.id);const w=T($('d-w').value);if(!w){toast('Pick a writer');return}
  const fmt=$('d-fmt').value,tier=+$('d-tier').value,fid=+$('d-fid').value/100;
  if(!spend(mandFee(w)))return;
  const flaws=chance(0.5)?[{...pick(FLAWS),known:false}]:[];if(p.short&&fmt==='series')flaws.push({t:'Source material is too thin for multiple seasons',fx:{fatigue:1},known:true});
  const pj={id:uid('pj'),title:p.title,g:p.g,tone:p.tone,hook:p.label+' by '+p.author,src:p.type,fmt,stage:'script',until:G.t+(fmt==='series'?ri(3,5):ri(2,4)),writerId:w.id,tier,fid,notes:[],flaws,
   script:clamp(p.q*0.6+w.skill*0.4+rnd(-0.05,0.05)),broad:clamp((p.tone==='broad'?0.66:p.tone==='soapy'?0.6:0.45)+(0.5-fid)*0.25),youth:GEN[p.g].youth,edge:clamp(GEN[p.g].edge+(p.tone==='prestige'?15:p.tone==='soapy'?12:-10),0,100),rep:20+(G.flags.inclusive?15:0),buzz:p.buzz,
   author:{name:p.author,happy:fid},propQ:p.q,pot:p.pot*(p.short&&fmt!=='series'?1.06:1),cast:{},tvmType:fmt==='series'?null:'adapt',srcG:fmt==='series'?null:'tvm'};
  G.props=G.props.filter(x=>x!==p);G.projects.push(pj);
  if(fid<0.35)press('The Coast Wire',`Author ${p.author} "worried" about ${G.net.name}'s plans for "${p.title}"`);
  UI.tab='dev';closeM();save();toast('Script commissioned')},
 option:d=>{const p=G.props.find(x=>x.id===d.id);if(!spend(p.cost))return;p.optioned=true;toast('Optioned "'+p.title+'"');save();render()},
 exec:d=>{const e=G.execs.find(x=>x.id===d.id);e.task=$('ex-'+d.id).value;e.until=G.t+ri(2,3);save();render()},
 hireexec:()=>{if(!spend(0.3*costInf()))return;G.execs.push({id:uid('e'),name:pick(FIRST)+' '+pick(LAST),eye:rnd(0.3,0.85)+(G.player.bg==='theater'?0.15:0),task:null,until:0});save();render()},
 mandate:()=>{
  const M=UI.mand;const w=T($('m-w').value);if(!w){toast('Pick a writer');return}
  const aud=M.aud&&M.aud!=='gen'?M.aud:'gen';const voice=aud!=='gen'?(M.voice||'room'):null;
  if(!spend(mandFee(w)*(voice==='room'?1.15:1)))return;
  const wk=w.tier==='A'?ri(3,4):w.tier==='U'?ri(4,6):ri(3,5);
  const hook=(HOOKS[M.g]||['Original concept'])[+M.hook]||'Original concept';
  const tvm=M.fmt!=='series';
  G.projects.push({id:uid('pj'),title:'',g:M.g,tone:M.tone,hook,src:'mandate',fmt:M.fmt,stage:'writing',until:G.t+wk,writerId:w.id,tier:+M.tier,fid:0.5,notes:[],flaws:[],cast:{},pot:w.tier==='U'?rnd(0.8,1.3):rnd(0.95,1.08),tvmType:M.fmt==='tvm'?M.tvmType:M.fmt==='backdoor'?'drama':null,srcG:tvm?'tvm':null,audk:aud,voice});
  toast(`${w.name} is breaking story. Pitches in ${wk} weeks.`);save();render()},
 pitches:d=>openM('pitches',{id:d.id,sel:0}),
 mandw:d=>{UI.mand.w=d.id;render()},
 pitchsel:d=>{UI.modal.sel=+d.i;renderModal()},
 pitchgo:d=>{
  const p=PJ(d.id);const pi=p.pitches[UI.modal.sel||0];const w=T(p.writerId);
  Object.assign(p,{title:p.fmt==='tvm'?genTitle('tvm'):pi.title,log:pi.log,script:pi.script,flaws:pi.flaws,broad:pi.broad,youth:pi.youth,edge:pi.edge,rep:pi.rep,buzz:pi.buzz,auth:pi.auth});
  for(const n of NOTES){if($('note-'+n.id)?.checked){p.notes.push(n.id);for(const k of ['broad','youth','buzz'])if(n.fx[k])p[k]=clamp(p[k]+n.fx[k]);if(n.fx.edge)p.edge=clamp(p.edge+n.fx.edge,0,100);if(n.fx.rep)p.rep=clamp(p.rep+n.fx.rep,0,100);if(n.fx.auth)p.auth=clamp((p.auth??0.5)+n.fx.auth);if(w)w.morale=clamp(w.morale+n.m)}}
  if(p.notes.length>2&&w)toast(w.name+' is furious about the notes');
  p.stage='casting';p.pitches=null;closeM();save()},
 cast:d=>openM('cast',{id:d.id}),
 castrole:d=>{UI.modal.role=d.r;renderModal()},
 castpool:d=>{UI.modal.role=d.r;UI.modal.pool=d.p;renderModal()},
 audition:d=>{const p=PJ(d.id);if(!spend(0.03*costInf()))return;const host=d.r==='host';
  const ids=[];for(let i=0;i<4;i++){const t=mkTalent(host?'host':'actor','U');ids.push(t.id);(p.tape||(p.tape={}))[t.id]=clamp((host?t.warmth*0.5+t.comedy*0.5:t.skill)+rnd(-0.22,0.22))}
  (p.aud||(p.aud={}))[d.r]=ids;renderModal()},
 castpick:d=>{
  const p=PJ(d.id),t=T(d.t);const r=offerAccept(t,p);
  if(r==='declined'){toast(`${t.name}'s agent passes`);renderModal();return}
  if(r!==true){toast(r);return}
  if(typeof t.net==='number'){const fee=t.pay*8;if(!spend(fee))return;press('Broadcast Ledger',`${G.net.name} poaches ${t.name} from ${G.rivals[t.net].ab}`);t.net='free';t.pay*=1.4}
  if(t.net==='scout'){t.net='free';t.known.skill=true}
  p.cast[d.r]=t.id;
  // creator veto battles
  const w=T(p.writerId);
  if(t.kind==='actor'&&(p.tone==='prestige'||p.propQ)&&(t.style==='Teen idol'||(t.fame>0.6&&t.skill<0.5))){
   if(w)w.morale=clamp(w.morale-0.2);p.qAdj=(p.qAdj||0)-0.05;p.buzz=clamp((p.buzz||0)+0.08);
   if(p.author){p.author.happy=clamp(p.author.happy-0.3);press('The Coast Wire',`Author ${p.author.name} slams casting of ${t.name} in "${p.title}"`)}
   toast('The showrunner is livid about this casting'+(p.author?' and the author is talking to the press':''));
  }
  if(Object.values(p.cast).some(id=>id!==t.id&&t.grudges.includes(id)))toast('Warning: '+t.name+' has a known grudge with someone in this cast');
  const next=rolesFor(p).find(x=>!p.cast[x]);if(next)UI.modal.role=next;
  save();renderModal()},
 chemread:d=>{const p=PJ(d.id);if(!spend(0.03*costInf()))return;const a=T(p.cast.lead),b=T(p.cast.co);p.chemRead=chem(a,b);a.known.skill=b.known.skill=true;save();renderModal()},
 shoot:d=>{const p=PJ(d.id);if(p.rwUntil>G.t){toast('The rewrite is still in progress');return}const c=shootPrice(p);if(!spend(c))return;p.reshootHalf=false;p.stage='shooting';p.until=G.t+(p.rush?3:p.fmt==='series'?3:p.fmt==='mini'?6:4);toast(`Cameras rolling on "${p.title}"`);save();render()},
 test:d=>openM('test',{id:d.id}),
 order:d=>{const p=PJ(d.id);const s=orderSeries(p,+d.n);toast(`"${s.title}" ordered: schedule it from the shelf`);closeM();save()},
 pfix:d=>{const p=PJ(d.id);const k=d.k;if(!p||(p.fixUsed||[]).includes(k))return;
  if(k==='recast'){(p.fixUsed||(p.fixUsed=[])).push(k);p.stage='casting';p.reshootHalf=true;closeM();openM('cast',{id:p.id});toast('Swap out whoever isn\'t working, then reshoot at half price.');save();return}
  if(!spend(pfixCost(p,k)))return;const fixed=applyPilotFix(p,k);p.stage='shooting';p.until=G.t+PFIX[k].w;
  toast(`${PFIX[k].n}: a new cut goes back to the focus group in ${PFIX[k].w} week${PFIX[k].w>1?'s':''}.${fixed?' Fixing: '+fixed.toLowerCase()+'.':''}`);closeM();save()},
 rewrite:d=>{const p=PJ(d.id);if(!p||!canRewrite(p))return;if(!spend(rewriteCost(p)))return;p.rewrites=(p.rewrites||0)+1;
  p.script=clamp(p.script+rnd(0.03,0.08),0,0.95);p.rwFix=pfixFlaw(p,f=>f.fx.q||f.fx.broad||f.fx.buzz||f.fx.youth)||null;p.rwUntil=G.t+2;
  toast(`Rewrite ordered: 2 weeks.${p.rwFix?' Targeting: '+p.rwFix.toLowerCase()+'.':''}`);save();render()},
 reshoot:d=>{const p=PJ(d.id);if(!spend(shootCost(p)*0.5))return;p.qAdj=(p.qAdj||0)+0.04;const w=T(p.writerId);if(w)w.morale=clamp(w.morale-0.05);p.stage='shooting';p.until=G.t+2;closeM();save()},
 scrap:d=>{const p=PJ(d.id);G.projects=G.projects.filter(x=>x!==p);if(UI.modal)closeM();else render();save()},
 scout:d=>{const s=G.scouts.find(x=>x.id===d.id);s.task=$('sc-'+d.id).value;s.until=G.t+ri(2,3);save();render()},
 hirescout:()=>{if(!spend(0.25*costInf()))return;G.scouts.push({id:uid('s'),name:pick(FIRST)+' '+pick(LAST),skill:rnd(0.3,0.85),task:null,until:0});save();render()},
 screen:d=>{const t=T(d.id);if(!spend(0.02*costInf()))return;t.known.skill=true;t.known.scandal=true;t.tested=G.t;mkTraits(t);save();render()},
 release:d=>{const t=T(d.id);t.net='free';t.deal=null;t.contract=0;save();render()},
 tk:d=>{UI.talentKind=d.k;render()},
 foundnews:()=>{const c=25*costInf()*(G.player.bg==='news'?0.75:1);if(!spend(c))return;G.news={bureaus:1,intl:0,mandate:30};G.cred=clamp(G.cred+8,0,100);press('Broadcast Ledger',`${G.net.name} launches a national news division`);mail('News division','We are a news network now','Bureaus are open in New York, Washington and Los Angeles. Develop a morning show or evening newscast in News & talk. Affiliates are already calling.');save();render()},
 bureau:d=>{const c=(d.k==='intl'?6:4)*costInf();if(!spend(c))return;G.news[d.k]++;save();render()},
 tdev:d=>{const f=FMT[d.k];UI.tdev={fmt:d.k,hosts:[],tabloid:false,test:null,title:{morning:pick(['Rise & Shine America','The Morning Desk','Sunrise USA','Wake Up, America','Coffee & Headlines']),evening:`${G.net.ab} Evening Report`,late:'Late Show',daytalk:pick(['The Afternoon Table','The Daily Chat','Straight Talk','Speak Easy']),mag:pick(TT.mag)}[d.k]};openM('tdev')},
 tdevopen:()=>openM('tdev'),
 tdseat:d=>{const t=T(d.t);const r=offerAccept(t,{fmt:'series'});if(r==='declined'){toast(t.name+' passes');renderModal();return}if(r!==true){toast(r);return}if(t.net==='scout'){t.net='free';t.known.skill=true}UI.tdev.hosts.push(t.id);UI.tdev.test=null;
  if(UI.tdev.fmt==='late'&&UI.tdev.hosts.length===1)UI.tdev.title=pick([`Late Night with ${t.name}`,`${t.name.split(' ')[1]} After Dark`,`The ${t.name} Show`,`Tonight with ${t.name.split(' ')[0]}`]);
  if(UI.tdev.fmt==='daytalk'&&UI.tdev.hosts.length===1&&chance(0.5))UI.tdev.title=t.name.split(' ')[0]+'!';
  renderModal()},
 tdunseat:d=>{UI.tdev.hosts=UI.tdev.hosts.filter(x=>x!==d.t);UI.tdev.test=null;renderModal()},
 tdtest:()=>{if(!spend(0.15*costInf()))return;const d=UI.tdev;d.title=$('td-title').value||d.title;const H=d.hosts.map(T);const tmp={hosts:d.hosts,fmt:d.fmt,buzz:0.2,edge:d.tabloid?60:20,tabloid:d.tabloid,war:0};
  const notes=[];for(const [a,b] of pairs(H)){const c=chem(a,b);if(c<-0.2)notes.push(`${a.name} constantly interrupts ${b.name}.`);else if(c>0.3)notes.push(`Real warmth between ${a.name} and ${b.name}: viewers want to have breakfast with them.`)}
  if(avg(H.map(h=>h.warmth))<0.45)notes.push('The panel feels too stiff and rehearsed.');
  if(H.length>1&&H[1].warmth+H[1].skill>H[0].warmth+H[0].skill&&H[0].pay>H[1].pay)notes.push(`Audiences love ${H[1].name} way more than your expensive lead, ${H[0].name}.`);
  for(const h of H){if(h.cred>0.75&&FMT[d.fmt].news)notes.push(`Viewers instantly trust ${h.name}.`);if(h.comedy>0.8&&!FMT[d.fmt].news)notes.push(`${h.name}'s monologue killed.`);if(h.arch==='Provocative firebrand')notes.push(`${h.name} split the room: half loved, half walked out.`);h.known.skill=true}
  if(new Set(H.map(h=>h.arch)).size<H.length)notes.push('Two hosts play the same role; the table feels redundant.');
  if(!notes.length)notes.push('Solid but forgettable.');
  d.test={score:Math.round(clamp(talkPull(tmp)/80)*100),notes};renderModal()},
 tdlaunch:()=>{const d=UI.tdev;d.title=$('td-title')?.value||d.title;const f=FMT[d.fmt];
  const s=mkShow({title:d.title,g:d.fmt==='mag'?'mag':'mag',kind:f.news?'news':'talk',fmt:d.fmt,hosts:[...d.hosts],eps:9999,buzz:0.2+(d.test?0.05:0),edge:d.tabloid?62:d.fmt==='late'?35:15,youth:d.fmt==='late'?0.65:d.fmt==='daytalk'?0.4:0.35,tone:'broad'});
  s.tabloid=d.tabloid;
  for(const id of d.hosts){const t=T(id);t.net='P';t.deal='series';t.showId=s.id;t.contract=156}
  const free=f.dp&&Object.keys(DP).find(k=>DP[k].slot===f.dp&&!G.dp[k]);
  if(free){G.dp[free]=s.id;s.status='air'}
  press('Broadcast Ledger',`${G.net.name} launches "${s.title}"`);UI.tdev=null;closeM();save();toast(free?`"${s.title}" is on the air at ${DP[free].time}`:f.dp?`"${s.title}" is ready. All ${SLOT_N[f.dp]} slots are full: swap it in from News & talk or the Schedule tab`:`"${s.title}" is on the shelf; schedule it in primetime`)},
 srun:d=>{if(UI.modal&&['renewals','report','monthly','show','annual'].includes(UI.modal.t))UI.returnTo={...UI.modal};openM('srun',{id:d.id})},
 srpick:d=>{const s=S(d.id),w=T(d.t);const r=offerAccept(w,{fmt:'series',declined:s.srDeclined||(s.srDeclined={})});if(r==='declined'){toast(`${w.name} passes on the job`);renderModal();return}if(r!==true){toast(r);return}
  const fee=mandFee(w);if(!spend(fee))return;
  const old=T(s.writerId);if(old){fire(old);press('Broadcast Ledger',`${G.net.name} replaces showrunner ${old.name} on "${s.title}" with ${w.name}`);for(const id of s.cast){const t=T(id);if(t)t.morale=clamp(t.morale-(old.morale>0.6?0.08:0.02))}if(s.author)s.author.happy=clamp((s.author.happy??0.5)+(w.temper==='Auteur'?0.1:-0.12))}
  if(w.net!=='P')w.pay=askPay(w);w.net='P';w.deal='series';w.showId=s.id;w.contract=104;w.known.skill=true;w.morale=0.8;s.writerId=w.id;
  const target=clamp(w.skill*0.8+0.12);s.q=clamp(s.q*0.6+target*0.4+(w.temper==='Auteur'?0.04:w.temper==='Perfectionist'?0.03:0));s.buzz=clamp(s.buzz-0.02);
  if(w.temper==='Pragmatist')s.costMult*=0.92;if(w.temper==='Perfectionist')s.costMult*=1.1;if(w.temper==='Crowdpleaser')s.broad=clamp(s.broad+0.08);if(w.temper==='Auteur')s.broad=clamp(s.broad-0.04);
  mail('Head of Programming',`New showrunner on "${s.title}"`,`${esc(w.name)} (${esc(w.temper)}) takes over${old?' from '+esc(old.name):''}. Writing talent: ${stars(w.skill)}. Expect the show to move toward that level over the coming episodes.`);
  toast(`${w.name} now runs "${s.title}"`);save();closeM()},
 replhost:d=>{if(UI.modal&&['renewals','report'].includes(UI.modal.t))UI.returnTo=UI.modal.t;openM('host',{id:d.id,h:d.h})},
 addhost:d=>{if(UI.modal&&['talkrev','show'].includes(UI.modal.t))UI.returnTo={...UI.modal};openM('host',{id:d.id,h:null})},
 talkdrama:d=>{const s=S(d.id);if(!s)return;talkDefaults(s);s.drama=clamp(+d.v,0,100);toast(`"${s.title}": producers told to go for ${dramaLabel(s.drama).toLowerCase()}`);save();UI.modal?renderModal():render()},
 hostlead:d=>{const s=S(d.id),h=T(d.h);if(!s||!h)return;const old=T(s.hosts[0]);s.hosts=[h.id,...s.hosts.filter(x=>x!==h.id)];h.morale=clamp(h.morale+0.15);h.pay*=1.15;if(old&&old!==h){old.morale=clamp(old.morale-0.12);if(old.ego>0.75&&!old.grudges.includes(h.id))old.grudges.push(h.id)}toast(`${h.name} takes the lead chair on "${s.title}"`);save();UI.modal?renderModal():render()},
 celebsign:d=>{const t=T(d.t);if(!t||t.net!=='celeb')return;if(G.dp&&!Object.keys(DP).some(k=>DP[k].slot===FMT[d.f].dp))return;
  if(t.celebTried){toast(`${t.name}'s agent isn't taking your calls this month`);return}
  if(!chance(celebAccept(t))){t.celebTried=1;press('TV Tattler',`${t.name} turns down ${G.net.name}'s talk-show offer`);toast(`${t.name} said no. Try again when the agents rotate.`);render();return}
  if(!spend(t.celeb.fee))return;
  t.net='P';t.deal='holding';t.contract=156;t.showId=null;
  const last=t.name.split(' ').pop(),first=t.name.split(' ')[0];
  UI.tdev={fmt:d.f,hosts:[t.id],tabloid:false,test:null,title:d.f==='late'?pick([`Late Night with ${t.name}`,`${first} After Dark`,`The ${last} Show`]):pick([`${first}!`,`The ${t.name} Show`,`Afternoons with ${first}`])};
  press('Broadcast Ledger',`${t.celeb.label}: ${t.name} signs with ${G.net.name} for a ${d.f==='late'?'late-night':'daytime'} show`);mail('Head of talent',`${t.name} said yes`,`${esc(t.name)} (${esc(t.celeb.label)}) signed for ${fm(t.celeb.fee)}. Add co-hosts if you want a panel, tape a test broadcast to see if they can actually do this, then launch.`);
  openM('tdev');save()},
 famorder:d=>{const F=G.famOffers?.list?.[+d.i];if(!F)return;if(!spend(F.fee))return;const s=launchFamily(F);G.famOffers.list.splice(+d.i,1);toast(`"${s.title}" is on the shelf: schedule it`);save();render()},
 talkrev:()=>openM('talkrev',{y:G.year}),
 hostpick:d=>{const s=S(d.id),t=T(d.t);const r=offerAccept(t,{fmt:'series'});if(r==='declined'){toast(t.name+' passes');return}if(r!==true){toast(r);return}
  if(d.h){const old=T(d.h);if(old){fire(old);if(old.fame>0.45||old.warmth>0.7){s.buzz=clamp(s.buzz-0.06);press('The Coast Wire',`Fans launch campaign to bring back ${old.name} to "${s.title}"`);mail('Viewer mail',`Fans demand ${old.name} back`,'Thousands of letters. The tabloids are calling it a betrayal.')}}}
  t.net='P';t.deal='series';t.showId=s.id;t.contract=156;t.known.skill=true;s.hosts.push(t.id);s.war=s.war>G.t?s.war-6:0;closeM();save()},
 tour:d=>{const m=G.markets[+d.i];if(!spend((m.group?0.3:0.15)*costInf()*(hasPerk('jet')?0.7:1)))return;m.interest=clamp(m.interest+rnd(10,20)*(G.player.style==='diplomat'?1.3:1)*(hasPerk('jet')?1.15:1),0,100);m.cd=8;toast(`Station owners in ${m.n} enjoyed the steak dinner`);save();render()},
 comp:d=>{const m=G.markets[+d.i];m.comp+=0.03*costInf()*(m.group?2:1);m.interest=clamp(m.interest+22,0,100);toast(`Compensation offered in ${m.n}: +${fm(0.03*costInf()*(m.group?2:1))}/wk`);save();render()},
 buy:d=>{const m=G.markets[+d.i];const price=m.hh*14*costInf();if(!spend(price))return;m.cl=1;m.oo=true;m.trust=100;press('Broadcast Ledger',`${G.net.name} buys a station in ${m.n}`);save();render()},
 renew:()=>{
  const list=G.shows.filter(s=>(s.kind==='scripted'||s.kind==='unscripted')&&s.owned&&s.status!=='cancelled'&&s.status!=='done');
  for(const s of list){const v=$('rn-'+s.id)?.value;if(!v||v==='keep')continue;
   if(v==='cancel'){ACT.cancel({id:s.id});continue}
   const wasHit=(s.ss.n?(s.ss.rel||0)/s.ss.n:0)>0.27||(s.last?.rel||0)>0.27;archiveSeason(s);s.season++;s.eps=+v;s.aired=0;s.ss={r:0,d:0,n:0,profit:0};s.hold=false;
   if(wasHit){s.costMult*=1.15;mail('Business affairs',`"${s.title}" is a hit, and everyone knows it`,'Agents, the studio and the guilds want their share. Next season costs 15% more per episode.')}
   const w=T(s.writerId);s.q=clamp(s.q+rnd(-0.05,0.03)+(w?(w.skill-0.6)*0.05:-0.03));
   for(const id of s.cast){const t=T(id);if(t){t.pay=Math.max(t.pay*1.08,askPay(t)*0.85);if(+v>=22&&G.year>=2013&&t.tier==='A')t.morale=clamp(t.morale-0.1)}}
  }
  UI.modal=null;$('modal').classList.remove('on');save();render();toast('Renewal decisions locked')},
 upf:d=>{UI.modal.f=+d.f;UI.modal.g=d.g;renderModal()},
 upgo:d=>{const proj=projectedDemo();const lv={cons:[0.85,1],proj:[1,1.12],aggr:[1.2,1.25]}[d.g];const fr=+d.f;
  const from=G.t+(38-G.week);G.upfront=fr>0&&proj>0.05?{frac:fr,guar:proj*lv[0]*0.92,price:upfrontPrice(lv[1]),from,to:from+52}:null;
  if(G.upfront){G.adConf=clamp(G.adConf+3,0,100);press('Madison Ave Weekly',`${G.net.name} books ${pct(fr)} of its inventory at the upfronts`)}
  UI.modal=null;$('modal').classList.remove('on');save();render()},
 show:d=>openM('show',{id:d.id}),
};
function onInput(e){
 const el=e.target;
 if(el.dataset.cc){const k=el.dataset.cc;let v=el.type==='checkbox'?el.checked:el.value;if(k==='diff'){$('ccdf').textContent=DIFF[v].d}if(['age','hair','seed'].includes(k))v=+v;if(k==='gl')v=v==='1';UI.cc[k]=v;
  if(k==='age')$('ccage').textContent=v;
  $('ccface').innerHTML=face(UI.cc,96);document.querySelector('.title .art').innerHTML=crt();
  if(k==='bg')$('ccbg').textContent=BACKGROUNDS[v].d;if(k==='style')$('ccst').textContent=MGMT[v].d;return}
 if(el.dataset.opt&&G){const k=el.dataset.opt;G.opts[k]=el.type==='checkbox'?el.checked:el.value;if(k==='tips'){try{localStorage.setItem('ptu-tips',el.checked?'1':'0')}catch(x){}}save();renderGame();return}
 if(el.dataset.m&&e.type==='change'){const k=el.dataset.m;UI.mand[k]=el.value;if(k==='g'){UI.mand.hook=0;if(!SCRIPTED.includes(el.value))UI.mand.fmt='series'}render();return}
 if(el.dataset.actInput==='mandate'){G.news.mandate=+el.value;$('manl').textContent=G.news.mandate<35?'Hard-hitting investigative':G.news.mandate>65?'Tabloid & sensational':'Balanced';if(e.type==='change')save();return}
 if(el.dataset.actInput==='tdtab'){UI.tdev.tabloid=el.checked;UI.tdev.test=null;return}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 if(b.tagName==='A')e.preventDefault();
 const f=ACT[b.dataset.act];if(!f)return;
 try{f(b.dataset,b)}catch(err){console.error(err);toast('Something went wrong: '+err.message)}
});
document.addEventListener('input',onInput);
document.addEventListener('change',onInput);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.modal&&!['renewals','upfront','over'].includes(UI.modal.t))closeM()});
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'&&UI.modal&&!['renewals','upfront','over'].includes(UI.modal.t))closeM()});

for(const [k,f] of [['mandate','g_mand'],['develop','g_mand'],['scout','g_scout'],['blind','g_bid'],['room','g_bid'],['option','g_bid']]){const o=ACT[k];ACT[k]=(d,b)=>{if(G)G.flags[f]=1;return o(d,b)}}
// ================= BOOT =================
window.__ptu={get G(){return G},UI,ACT,advanceWeek,newGame,resolveDecision,EVT,render};
function boot(data){
 if(data&&data.G&&data.G.v){G=data.G;UI.tab=data.tab||'desk';migrate()}
 render();
}
window.claude?.hot?.snapshot?.(()=>G?{G,tab:UI.tab}:{});
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot(window.claude?.hot?.data??{});
