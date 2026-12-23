
// ================= THE TV YEAR: seasons, timing and planned schedule changes =================
// hut: how many people watch; rv: how strong rival lineups are (repeats in summer, big
// premieres in fall, finales in May).
const PHASES=[
 {k:'mid',n:'Midseason',m:'Jan–Apr',from:2,to:17,hut:1.04,rv:1,col:'#4d8dff',d:'Winter viewing peaks. The classic slot for midseason replacements after fall flops are cancelled.'},
 {k:'may',n:'May finales',m:'May',from:18,to:22,hut:1,rv:1.08,col:'#c4607e',d:'Rivals burn their biggest finales and May sweeps stunts. Tough time to launch anything new.'},
 {k:'sum',n:'Summer',m:'Jun–Aug',from:23,to:36,hut:0.78,rv:0.88,col:'#e8a33b',d:'Fewer people watch, but rivals air repeats. Great for reality and game shows, and for quietly building a new show.'},
 {k:'fall',n:'Fall premieres',m:'Sep–Oct',from:37,to:46,hut:1,rv:1.06,col:'#2ec4b6',d:'The new TV season: huge promotion and sampling for premieres, but every rival launches its best shows too.'},
 {k:'hol',n:'Holidays',m:'Nov–Dec',from:47,to:53,hut:0.95,rv:0.95,col:'#9b7bd8',d:'Specials and holiday movies. Family comedies and holiday TV movies do well; rivals lighten up.'},
];
function phaseOf(w=G.week){if(w<=1)return PHASES[4];return PHASES.find(p=>w>=p.from&&w<=p.to)||PHASES[0]}
// genre/timing fit on top of audience size and competition
function phaseFit(s,ph,firstEps){
 let f=1;
 if(ph.k==='sum'&&(s.g==='reality'||s.g==='game'))f*=1.12;
 if(ph.k==='sum'&&s.kind==='scripted'&&firstEps)f*=0.9; // little promotion, few people sampling new scripted shows
 if(ph.k==='sum'&&s.kind==='tvm')f*=0.92;
 if(ph.k==='hol'&&s.tvmType==='holiday')f*=1.3;
 if(ph.k==='hol'&&(s.g==='famcom'||s.g==='anim'))f*=1.04;
 if(ph.k==='fall'&&firstEps&&(s.kind==='scripted'||s.kind==='unscripted'))f*=1.12;
 if(ph.k==='may'&&s.kind==='scripted'&&s.eps-s.aired<=1&&s.aired>0)f*=1.08;
 return f;
}
function phaseWhy(s,ph){
 const w=[];
 if(ph.k==='sum'){w.push('rivals are in repeats');if(s.g==='reality'||s.g==='game')w.push('unscripted shows thrive in summer');else if(s.kind==='scripted'&&!s.last)w.push('but few people sample new scripted shows in summer')}
 if(ph.k==='fall')w.push('big premiere promotion, but rivals launch their best too');
 if(ph.k==='mid')w.push('biggest winter audiences');
 if(ph.k==='may')w.push('rivals air their finales');
 if(ph.k==='hol'){w.push('rivals lighten up for the holidays');if(s.tvmType==='holiday')w.push('a holiday movie at Christmas')}
 return w;
}
// the next game-week a phase (or a given week) starts
function nextWeekT(wk){let d=(wk-G.week+52)%52;if(d===0)d=52;return G.t+d}
function tToLabel(t){const w=((G.week-1+(t-G.t))%52)+1;const y=G.year+Math.floor((G.week-1+(t-G.t))/52);const d=new Date(y,0,1+(w-1)*7);return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function tToPhase(t){return phaseOf(((G.week-1+(t-G.t))%52)+1)}
function runOutT(s){if(s.kind!=='scripted'&&s.kind!=='unscripted')return null;if(s.hold)return null;return G.t+Math.max(0,s.eps-s.aired)}
// estimated rating for show s at slot (n,c) in the TV-year phase of game-week t
function phaseEst(s,n,c,t){
 const ph=tToPhase(t);const g=GEN[s.g];const clr=Math.max(clearance(),0.3);const h=c>>1;
 const prevId=c>0?G.sched[n][c-1]:null;const prev=prevId&&prevId!==s.id?S(prevId):null;
 let p=showPull({...s,_new:s.kind==='synd'?false:s.aired<s.eps},c)*phaseFit(s,ph,s.aired<2);
 const prevP=prev?(prev._p||basePull(prev)):28;const same=prev&&GEN[prev.g]?.fam===g?.fam;
 p=p+(prevP-p)*0.32*(same?1:0.55);
 const rv=G.rivals.map(r=>r.grid[n][h].pull*ph.rv);const hut=era('hut')*NIGHT_HUT[n]*HOUR_HUT[h]*ph.hut;
 return compete(p,rv,hut).rating*clr;
}
// best launch window for a ready show (at its best open slot)
function launchAdvice(s){
 const a=slotAdvice(s,1,true)[0];if(!a)return null;
 const opts=PHASES.map(ph=>{const t=ph.k===phaseOf().k?G.t+1:nextWeekT(ph.from);return {ph,t,r:phaseEst(s,a.n,a.c,t)}});
 if(s.kind==='tvm'){for(const o of opts){const w=((G.week-1+(o.t-G.t))%52)+1;if(SWEEPS.some(x=>w>=x[0]&&w<=x[1]))o.r*=1.15}}
 opts.sort((x,y)=>y.r-x.r);
 return {slot:a,best:opts[0],opts};
}
// ----- planned changes: G.plan["n-c"] = [{id, when:'out'|'t', t, over}]
function planKey(n,c){return n+'-'+c}
function plansFor(n,c){return (G.plan||{})[planKey(n,c)]||[]}
function addPlan(n,c,id,when,t){G.plan=G.plan||{};const k=planKey(n,c);(G.plan[k]||(G.plan[k]=[])).push({id,when,t:t||0,over:G.sched[n][c]||null});}
function dropPlan(n,c,i){const L=plansFor(n,c);L.splice(i,1);if(!L.length)delete G.plan[planKey(n,c)]}
function planDue(n,c,p){
 const cur=G.sched[n][c]&&S(G.sched[n][c]);
 if(p.when==='t')return G.t>=p.t;
 // 'out': when the current show has no new episodes left, or the slot has emptied
 if(!cur)return true;
 if(cur.kind==='tvm')return cur.aired>=cur.eps;
 if(cur.kind==='scripted'||cur.kind==='unscripted')return cur.aired>=cur.eps;
 return false;
}
function tickPlan(){
 if(!G.plan)return;
 for(const k of Object.keys(G.plan)){
  const [n,c]=k.split('-').map(Number);const L=G.plan[k];if(!L||!L.length){delete G.plan[k];continue}
  const p=L[0];if(!planDue(n,c,p))continue;
  L.shift();if(!L.length)delete G.plan[k];
  const s=S(p.id);const cur=G.sched[n][c]&&S(G.sched[n][c]);
  if(!s||s.status!=='ready'||s.shop){mail('Head of Programming',`Planned change skipped: ${NIGHTS[n]} ${CELLS[c]}`,`${s?`"${esc(s.title)}" isn't ready to air (${s.status==='air'?'it is already on elsewhere':s.shop?'it is being reworked':s.status})`:'That show no longer exists'}, so nothing changed.`);continue}
  if(cur&&p.over&&cur.id!==p.over&&p.when==='t'){mail('Head of Programming',`Planned change skipped: ${NIGHTS[n]} ${CELLS[c]}`,`You planned "${esc(s.title)}" to replace a different show, but "${esc(cur.title)}" airs there now. Nothing was bumped.`);continue}
  const others=slotOcc(s,n,c).filter(o=>!cur||o.id!==cur.id);
  if(others.length){mail('Head of Programming',`Planned change skipped: ${NIGHTS[n]} ${CELLS[c]}`,`"${esc(s.title)}" runs ${GEN[s.g].len/2} hours and would bump "${esc(others[0].title)}". Nothing was moved; schedule it yourself.`);continue}
  placeShow(s.id,n,c);
  mail('Head of Programming',`Schedule change: "${s.title}" takes over ${NIGHTS[n]} ${CELLS[c]}`,`${cur?`"${esc(cur.title)}" ${cur.aired>=cur.eps?'is out of new episodes and':''} goes back to the shelf. `:''}"${esc(s.title)}" starts this week, as planned. ${phaseOf().n} season: ${phaseOf().d}`,true);
  press('Broadcast Ledger',`${G.net.name} shuffles its ${NIGHTS[n]} lineup: "${s.title}" moves in`);
 }
}

// ================= SEASON PLANNER UI =================
function yearBar(){
 const segs=[[1,1,PHASES[4]],...PHASES.map(p=>[p.from,Math.min(p.to,52),p])];
 const cur=G.week;
 return `<div class="ybar">${segs.map(([a,b,p])=>`<div class="yseg ${phaseOf().k===p.k&&cur>=a&&cur<=b?'on':''}" style="flex:${b-a+1};background:${p.col}" title="${p.n} (${p.m}): ${p.d}">${b-a>2?`<span>${p.n}</span>`:''}</div>`).join('')}
 ${SWEEPS.map(s=>`<div class="yswp" style="left:${(s[0]-1)/52*100}%;width:${(s[1]-s[0]+1)/52*100}%" title="${s[2]} sweeps"></div>`).join('')}
 <div class="ynow" style="left:${(cur-0.5)/52*100}%" title="This week"></div></div>
 <div class="ymon">${['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map(m=>`<span>${m}</span>`).join('')}</div>
 <p class="tiny dim">Pink stripes are sweeps. The white line is this week.</p>`;
}
function phaseMeter(r,max){return `<span class="pm" style="width:${Math.max(4,Math.round(r/max*60))}px"></span>`}
function schedYear(){
 const ph=phaseOf();
 const aired=[];for(let n=0;n<7;n++)for(let c=0;c<6;c++){const id=G.sched[n][c];if(!id||(c>0&&G.sched[n][c-1]===id))continue;const s=S(id);if(s)aired.push({s,n,c})}
 const runs=aired.filter(x=>x.s.kind==='scripted'||x.s.kind==='unscripted'||x.s.kind==='tvm').map(x=>({...x,out:x.s.kind==='tvm'?G.t+Math.max(0,x.s.eps-x.s.aired):runOutT(x.s)})).sort((a,b)=>(a.out??9e9)-(b.out??9e9));
 const ready=G.shows.filter(s=>s.status==='ready'&&eligibleGrid(0).includes(s)&&!(s.kind==='tvm'&&s.aired>=s.eps));
 const planned=Object.entries(G.plan||{}).flatMap(([k,L])=>L.map((p,i)=>({k,p,i})));
 const usedIds=new Set(planned.map(x=>x.p.id));
 return `<div class="g2">
 <div class="card"><h3>The TV year</h3>${yearBar()}
  <div class="nowph" style="border-left:4px solid ${ph.col}"><b>Now: ${ph.n}</b> <span class="tiny dim">${ph.m}</span><br><span class="small">${ph.d}</span><br><span class="tiny">Viewing ${ph.hut>=1?'+':''}${Math.round((ph.hut-1)*100)}% · rival strength ${ph.rv>=1?'+':''}${Math.round((ph.rv-1)*100)}%</span></div>
  <details class="small" style="margin-top:8px"><summary>How the year works</summary><ul>${PHASES.map(p=>`<li><b style="color:${p.col}">${p.n}</b> (${p.m}): ${p.d}</li>`).join('')}</ul>
  <p class="tiny dim">Real networks plan the whole year: launch the strongest shows in fall, hold back replacements for January, save big episodes for sweeps, and use summer to try out cheap shows while rivals air repeats.</p></details></div>
 <div class="card"><h3>Planned changes</h3>${planned.length?`<table class="stack"><tbody>${planned.map(({k,p,i})=>{const [n,c]=k.split('-').map(Number);const s=S(p.id);const cur=G.sched[n][c]&&S(G.sched[n][c]);return `<tr><td><b>${esc(s?.title||'?')}</b><div class="tiny dim">${NIGHTS[n]} ${CELLS[c]}${cur?` · replaces ${esc(cur.title)}`:''}</div></td><td class="small">${p.when==='out'?`When ${cur?esc(cur.title):'the slot'} runs out${cur&&runOutT(cur)!=null?` (~${tToLabel(runOutT(cur))})`:''}`:`Week of ${tToLabel(p.t)}`}</td><td><button class="sm ghost" data-act="unplan" data-n="${n}" data-c="${c}" data-i="${i}">Cancel</button></td></tr>`}).join('')}</tbody></table>`:'<p class="small dim">Nothing planned yet. Use <b>Plan what\'s next</b> below to line up a replacement for a show that\'s running out of episodes, or schedule a ready show to launch later in the year.</p>'}
 <p class="tiny dim">Planned changes happen on their own and never bump a show you didn't choose. If something gets in the way, nothing moves and you get a memo.</p></div></div>

 <div class="card" style="margin-top:14px"><h3>Running out of new episodes</h3><p class="tiny dim">When a show's order runs out, it airs repeats in its slot, which pull fewer viewers. Line up what takes over, or renew it for more episodes.</p>
 ${runs.length?`<div class="scroll"><table class="stack"><thead><tr><th>Show</th><th>Slot</th><th>New episodes left</th><th>Runs out</th><th>Then</th><th></th></tr></thead><tbody>${runs.map(({s,n,c,out})=>{const pl=plansFor(n,c);const nx=pl[0]&&S(pl[0].id);const left=Math.max(0,s.eps-s.aired);return `<tr><td><a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a><div class="tiny dim">${kindLabel(s)}</div></td><td class="small">${NIGHTS[n]} ${CELLS[c]}</td><td>${s.shop?'<span class="tiny">Reworking</span>':s.hold?'<span class="tiny">On hold</span>':left===0?'<span class="warn">None: repeats</span>':left<=3?`<span class="warn">${left}</span>`:left}</td><td class="small">${out==null?'—':out<=G.t?'<span class="warn">Now</span>':`${tToLabel(out)}<div class="tiny" style="color:${tToPhase(out).col}">${tToPhase(out).n}</div>`}</td><td class="small">${nx?`<b>${esc(nx.title)}</b>`:left===0?'<span class="dim">Repeats</span>':'<span class="dim">Repeats until you decide</span>'}</td><td><button class="sm ${left<=3&&!nx?'pri':''}" data-act="planm" data-n="${n}" data-c="${c}">${nx?'Change':'Plan what\'s next'}</button></td></tr>`}).join('')}</tbody></table></div>`:'<p class="small dim">No series or movies on the grid yet.</p>'}</div>

 <div class="card" style="margin-top:14px"><h3>Ready to launch: best time of year</h3><p class="tiny dim">Estimated rating at each show's best open slot in each part of the year, based on today's schedule and rivals.</p>
 ${ready.length?ready.map(s=>{const A=launchAdvice(s);if(!A)return `<div class="lrow"><b>${esc(s.title)}</b> <span class="small dim">No open slot fits it. Free one up on the Week grid.</span></div>`;const max=Math.max(...A.opts.map(o=>o.r));const now=A.opts.find(o=>o.ph.k===ph.k);const wait=A.best.ph.k!==ph.k&&A.best.r>now.r*1.08&&A.best.t-G.t<=18;
  return `<div class="lrow"><div><b>${esc(s.title)}</b> <span class="tiny dim">${kindLabel(s)} · best open slot ${slotName(A.slot)}</span>${usedIds.has(s.id)?' <span class="pill">Planned</span>':''}
  <div class="phs">${PHASES.map(p=>{const o=A.opts.find(x=>x.ph.k===p.k);return `<span class="ph ${o===A.best?'best':''}" title="${phaseWhy(s,p).join('; ')}"><span style="color:${p.col}">${p.n}</span> ${phaseMeter(o.r,max)} ${f1(o.r)}</span>`}).join('')}</div>
  <div class="tiny">${wait?`Team says: <b>wait for ${A.best.ph.n.toLowerCase()}</b> (${phaseWhy(s,A.best.ph).join('; ')}).`:`Team says: <b>launch now</b>${phaseWhy(s,ph).length?` (${phaseWhy(s,ph).join('; ')})`:''}.`}</div></div>
  <div class="row" style="gap:4px"><button class="sm ${wait?'':'pri'}" data-act="place" data-id="${s.id}" data-n="${A.slot.n}" data-c="${A.slot.c}">Launch now</button>${A.best.ph.k!==ph.k?`<button class="sm ${wait?'pri':''}" data-act="planat" data-id="${s.id}" data-n="${A.slot.n}" data-c="${A.slot.c}" data-t="${A.best.t}">Plan for ${A.best.ph.n} (${tToLabel(A.best.t)})</button>`:''}</div></div>`}).join(''):'<p class="small dim">Nothing on the shelf. Order shows in the Writers\' room or buy reruns.</p>'}</div>`;
}
