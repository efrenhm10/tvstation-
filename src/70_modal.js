// ================= MODALS =================
const MOD={};
function openM(t,args={}){UI.modal={t,...args};renderModal()}
function closeM(){const back=UI.returnTo;UI.returnTo=null;if(back){UI.modal={t:back};renderModal();render();return}UI.modal=null;$('modal').classList.remove('on');render()}
function renderModal(){
 const m=UI.modal;const el=$('modal');
 if(!m||!G||!MOD[m.t]){el.classList.remove('on');return}
 const html=MOD[m.t](m);if(html==null){UI.modal=null;el.classList.remove('on');return}
 const lock=['renewals','upfront','over'].includes(m.t);
 $('mbox').innerHTML=(lock?'':'<button class="x sm ghost" data-act="close" aria-label="Close">✕</button>')+html;
 el.classList.add('on');
}
function eligibleGrid(c){
 return G.shows.filter(s=>(s.status==='ready'||s.status==='air')&&!['talk'].includes(s.kind)&&!(s.kind==='news'&&s.fmt!=='mag')&&c+(GEN[s.g]?.len||2)<=6);
}
const SLOT_OK={morning:s=>s.fmt==='morning'||s.kind==='synd',day:s=>s.fmt==='daytalk'||s.g==='game'||s.kind==='synd',access:s=>s.fmt==='evening'||s.g==='game'||s.kind==='synd',late:s=>s.fmt==='late'||s.kind==='synd'};
const dpOk=(k,s)=>SLOT_OK[DP[k].slot](s);
MOD.pick=m=>{
 const cur=G.sched[m.n][m.c];const list=eligibleGrid(m.c);
 return `<h2>${NIGHTS[m.n]} ${CELLS[m.c]}</h2>${cur?`<p>Now: <b>${esc(S(cur)?.title)}</b> <button class="sm" data-act="clear" data-n="${m.n}" data-c="${m.c}">Remove from schedule</button></p>`:''}
 <div class="pick">${list.map(s=>{const p=showPull(Object.assign(Object.create(null),s,{_new:s.kind==='synd'?false:s.aired<s.eps}),m.c);return `<button class="opt" data-act="place" data-id="${s.id}" data-n="${m.n}" data-c="${m.c}"><span class="gcol" style="background:${gcol(s.g)};width:12px;height:40px"></span><span><b>${esc(s.title)}</b><br><span class="tiny dim">${kindLabel(s)} · ${GEN[s.g].len/2} hr · strength ${Math.round(p)}${s.status==='air'?' · now '+esc(showSlot(s)):''}</span></span></button>`}).join('')||'<p class="dim">Nothing fits this slot. Two-hour movies must start by 8:30, hour shows by 9:30.</p>'}</div>
 <p class="small dim">Rivals here: ${G.rivals.map(r=>`${r.ab} "${esc(r.grid[m.n][m.c>>1].title)}" (${Math.round(r.grid[m.n][m.c>>1].pull)})`).join(' · ')}</p>`;
};
MOD.pickdp=m=>{
 const list=G.shows.filter(s=>(s.status==='ready'||s.status==='air')&&dpOk(m.k,s));const cur=G.dp[m.k];
 return `<h2>${DP[m.k].n} daypart</h2><p class="small dim">${DP[m.k].time}, five days a week. ${{access:'An evening newscast here wins affiliates; a game show or reruns make money.',late:'Late-night talk shows go here. You can run two: 11:35 and 12:35. A strong 11:35 show hands viewers to the 12:35 one.',morning:'Morning shows need a news division and co-host chemistry.',day:'Daytime talk shows, panels, game shows and reruns go here. You have three daytime hours to fill.'}[DP[m.k].slot]}</p>
 ${cur?`<p>Now: <b>${esc(S(cur)?.title)}</b> <button class="sm" data-act="cleardp" data-k="${m.k}">Remove</button></p>`:''}
 <div class="pick">${list.map(s=>`<button class="opt" data-act="placedp" data-id="${s.id}" data-k="${m.k}"><b>${esc(s.title)}</b><br><span class="tiny dim">${kindLabel(s)}</span></button>`).join('')||'<p class="dim">Nothing suitable. Develop a format in News & talk, or win syndicated reruns in Acquisitions.</p>'}</div>`;
};
MOD.room=m=>{
 const a=G.auctions.find(x=>x.id===m.id)||m.a;if(!a)return null;
 if(!a.inRoom)auctionStep(a,'enter');
 const done=a.done;
 return `<h2>Bidding room</h2><p><b>${esc(a.prop.title)}</b> · ${esc(a.prop.label)}</p><p class="small dim">Estimated value ${fm(a.value)}. In the room: ${a.bidders.map(b=>esc(b.n)).join(', ')}.</p>
 <div class="card" style="background:var(--bg2)"><div class="stat"><b style="font-size:34px">${fm(a.cur)}</b><span>${a.lead==='you'?'You lead':a.lead?esc(a.lead)+' leads':'No bids'}</span></div>
 <div class="small" style="margin-top:8px;max-height:160px;overflow-y:auto">${a.log.slice().reverse().map(l=>`<div>${esc(l)}</div>`).join('')}</div></div>
 ${done?`<p class="${done==='won'?'good':'bad'}"><b>${done==='won'?'Sold to you!':done==='lost'?'You dropped out.':'You walked away.'}</b></p><button class="pri" data-act="close">Leave the room</button>`:
 `<div class="row" style="margin-top:12px"><button class="pri" data-act="roomraise" data-id="${a.id}">${a.lead?'Raise to '+fm(a.cur*1.12):'Bid '+fm(a.cur)}</button><button data-act="roomdrop" data-id="${a.id}">Drop out</button></div>`}`;
};
MOD.develop=m=>{
 const p=G.props.find(x=>x.id===m.id);if(!p)return null;
 const series=UNSCRIPTED.includes(p.g)?'<option value="series">Series</option>':`<option value="series">Series (pilot first)</option><option value="tvm" ${p.short?'selected':''}>2-hour TV movie</option><option value="mini">2-night sweeps miniseries</option><option value="backdoor">Backdoor pilot movie</option>`;
 return `<h2>Develop "${esc(p.title)}"</h2><p class="small">${esc(p.label)} by ${esc(p.author)} · ${GEN[p.g].n} · ${TONES[p.tone]}${p.short?' · <b>This material is thin for a full series; it shines as a movie or miniseries.</b>':''}</p>
 <label for="d-w">Showrunner / screenwriter</label><select id="d-w">${writerOpts()}</select>
 <div class="g2" style="gap:10px"><div><label for="d-fmt">Format</label><select id="d-fmt">${series}</select></div>
 <div><label for="d-tier">Budget tier</label><select id="d-tier">${[1,2,3].map(t=>`<option value="${t}" ${t===2?'selected':''}>${TIERS[t].n}</option>`).join('')}</select></div></div>
 <label for="d-fid">Adaptation: network notes ↔ faithful to the source</label><input type="range" id="d-fid" min="0" max="100" value="60">
 <p class="small dim">Faithful keeps the author happy and wins critics; network notes broaden the appeal for advertisers but risk ruining what made it special.</p>
 <button class="pri" data-act="devgo" data-id="${p.id}">Start the script</button>`;
};
MOD.pitches=m=>{
 const p=PJ(m.id);if(!p)return null;const w=T(p.writerId);
 const sel=m.sel??0;
 return `<h2>Pitch meeting: ${esc(GEN[p.g].n)}</h2><p class="small dim">${w?esc(w.name)+' ('+(w.tier==='A'?'star showrunner':w.tier==='U'?'unproven writer':'working writer')+')':''} brief: ${esc(p.hook)}, ${TONES[p.tone].toLowerCase()}.</p>
 <div class="g3">${p.pitches.map((pi,i)=>`<button class="opt ${sel===i?'sel':''}" style="display:block;min-height:0" data-act="pitchsel" data-id="${p.id}" data-i="${i}"><b>${esc(pi.title)}</b><p class="small">${esc(pi.log)}</p>
 <div class="small">Pilot script ${stars(pi.script)} (${Math.round(pi.script*100)})</div><div class="small">Broad appeal ${stars(pi.broad)} · Edge ${Math.round(pi.edge)}</div>
 <div class="tiny dim">Casting ideas: ${pi.sugg.map(id=>esc(T(id)?.name)).join(', ')||'open'}</div>
 ${pi.flaws.map(f=>`<div class="tiny warn">⚑ ${f.known?esc(f.t):'Coverage notes hint at an unidentified problem'}</div>`).join('')}</button>`).join('')}</div>
 <h4 style="margin-top:12px">Network notes (optional)</h4><p class="small dim">Each note trades creative integrity for commercial appeal and moves the showrunner's morale.</p>
 ${NOTES.map(n=>`<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="note-${n.id}" style="width:20px;height:20px"> ${esc(n.t)}</label>`).join('')}
 <p style="margin-top:12px"><button class="pri" data-act="pitchgo" data-id="${p.id}">Greenlight this pitch for casting</button></p>`;
};
function castPool(p,role,pool){
 const kind=role==='host'?['host','anchor']:['actor'];
 const used=Object.values(p.cast);
 const base=G.talent.filter(t=>kind.includes(t.kind)&&!used.includes(t.id));
 if(pool==='alist')return base.filter(t=>t.net==='free'&&t.fame>0.45).sort((a,b)=>b.fame-a.fame).slice(0,14);
 if(pool==='aud')return (p.aud?.[role]||[]).map(T).filter(t=>t&&!used.includes(t.id)&&t.net==='free');
 if(pool==='poach')return base.filter(t=>typeof t.net==='number'&&t.contract<=12).sort((a,b)=>b.fame-a.fame).slice(0,14);
 if(pool==='roster')return base.filter(t=>(t.net==='P'&&(!t.showId||p.fmt!=='series'))||t.net==='scout');
 return [];
}
MOD.cast=m=>{
 const p=PJ(m.id);if(!p)return null;const roles=rolesFor(p);
 const role=m.role||roles.find(r=>!p.cast[r])||roles[0];const pool=m.pool||'alist';
 const list=castPool(p,role,pool);
 const lead=T(p.cast.lead),co=T(p.cast.co);
 return `<h2>Casting: "${esc(p.title)}"</h2><p class="small dim">${p.fmt==='series'?'Series regulars sign multi-year deals.':'Movie stars who would never commit to a series will take a three-week TV-movie shoot.'} ${p.author?`Author ${esc(p.author.name)} is watching closely.`:''}</p>
 <div class="row" style="align-items:flex-start">${roles.map(r=>{const t=T(p.cast[r]);const up=t&&r!=='lead'&&r!=='host'&&roles.includes('lead')?[r==='sup'&&roles.includes('co')?['co','Make co-lead']:null,['lead','Make lead']].filter(Boolean):[];return `<div style="display:flex;flex-direction:column;gap:4px"><button class="opt ${r===role?'sel':''}" data-act="castrole" data-id="${p.id}" data-r="${r}">${t?tface(t,36):''}<span><b>${ROLE_N[r]}</b><br><span class="tiny">${t?esc(t.name):'Open'}</span></span></button>${up.map(([to,l])=>`<button class="sm" data-act="promote" data-id="${p.id}" data-r="${r}" data-to="${to}">↑ ${l}</button>`).join('')}</div>`}).join('')}</div>
 ${roles.includes('lead')&&Object.keys(p.cast).length>1?'<p class="tiny dim">Promoting someone swaps them with whoever holds that role. The lead counts most toward the show\'s appeal.</p>':''}
 ${lead&&co?`<p class="small">${p.chemRead!=null?`Chemistry read: <b class="${p.chemRead>0.2?'good':p.chemRead<-0.2?'bad':''}">${p.chemRead>0.45?'Electric':p.chemRead>0.2?'Natural rapport':p.chemRead>-0.2?'Neutral':p.chemRead>-0.5?'Awkward':'Openly hostile'}</b>`:''} <button class="sm" data-act="chemread" data-id="${p.id}">Run a chemistry read (${fm(0.03*costInf())})</button></p>
 ${p.chemRead!=null?`<div class="meter" style="max-width:360px"><i style="left:calc(${Math.round((p.chemRead+1)*50)}% - 2px)"></i></div>`:''}`:''}
 <div class="row" style="gap:4px;margin-top:10px">${[['alist','A-list offers'],['aud','Open auditions'],['poach','Poach expiring rivals'],['roster','Your roster & prospects']].map(([k,n])=>`<button class="sm ${pool===k?'pri':''}" data-act="castpool" data-id="${p.id}" data-r="${role}" data-p="${k}">${n}</button>`).join('')}
 ${pool==='aud'?`<button class="sm" data-act="audition" data-id="${p.id}" data-r="${role}">Hold auditions (${fm(0.03*costInf())})</button>`:''}</div>
 <div class="pick" style="margin-top:8px">${list.map(t=>{const tape=p.tape?.[t.id];return `<button class="opt" data-act="castpick" data-id="${p.id}" data-r="${role}" data-t="${t.id}">${tface(t,40)}<span><b>${esc(t.name)}</b> ${p.declined?.[t.id]?'<span class="pill">declined</span>':''}<br><span class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch)} · age ${t.age} · fame ${stars(t.fame)}<br>${t.known.skill?`${role==='host'?'Hosting':'Acting'} ${stars(role==='host'?t.warmth*0.5+t.comedy*0.5:t.skill)} · comedy ${stars(t.comedy)}`:tape!=null?`Audition tape ${stars(tape)}`:'Unknown talent'} · ${fm(t.pay*(typeof t.net==='number'?1.4:1))}/ep${typeof t.net==='number'?` · ${G.rivals[t.net].ab}`:''}${t.grudges.some(g=>Object.values(p.cast).includes(g))?' · <span class="bad">grudge with your cast</span>':''}</span></span></button>`}).join('')||`<p class="dim">${pool==='aud'?'Hold auditions to see unknown hopefuls.':'Nobody available here.'}</p>`}</div>`;
};
MOD.test=m=>{
 const p=PJ(m.id);if(!p||!p.test)return null;const sc=p.test.sc;
 const orders=G.year<2010?[6,13,22]:[8,10,13,22];
 return `<h2>Focus group: "${esc(p.title)}"</h2>
 <div class="g3" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${Object.entries({overall:'Overall',pacing:'Pacing',tone:'Tone',cast:'Cast likability',concept:'Concept'}).map(([k,n])=>`<div class="card" style="padding:10px"><div class="small dim">${n}</div><b style="font-family:'Barlow Condensed';font-size:30px;color:${sc[k]>=65?'var(--good)':sc[k]<45?'var(--bad)':'var(--ink)'}">${sc[k]}</b></div>`).join('')}</div>
 <h4 style="margin-top:12px">What the room said</h4><ul>${p.test.notes.map(n=>`<li class="small">${esc(n)}</li>`).join('')}</ul>
 <p class="small dim">Focus groups are noisy. Scores are a guide, not a guarantee. Per-episode cost about ${fm(GEN[p.g].cost*TIERS[p.tier].m*costInf()+sum(rolesFor(p).map(r=>T(p.cast[r])?.pay||0))+(T(p.writerId)?.pay||0))}.</p>
 <h4>Best time slots for it</h4>${adviceHTML(projShow(p))}
 <div class="row">${orders.map(n=>`<button class="${n===13?'pri':''}" data-act="order" data-id="${p.id}" data-n="${n}">Order ${n} episodes</button>`).join('')}<button data-act="reshoot" data-id="${p.id}">Reshoot (${fm(shootCost(p)*0.5)})</button><button class="ghost" data-act="scrap" data-id="${p.id}">Pass</button></div>`;
};
MOD.renewals=m=>{
 const list=G.shows.filter(s=>(s.kind==='scripted'||s.kind==='unscripted')&&s.owned&&s.status!=='cancelled'&&s.status!=='done');
 const opts=G.year<2010?[13,22]:[8,10,13,22];
 const recs=list.map(s=>[s,teamRec(s)]);
 const tot=sum(list.map(s=>s.ss.profit||0));const nC=recs.filter(x=>x[1].rec==='cancel').length,nR=recs.filter(x=>['full','renew','final','short'].includes(x[1].rec)).length;
 const sel=(s,R)=>{const def=R.rec==='cancel'?'cancel':s.aired<s.eps&&R.rec!=='full'?'keep':R.rec==='full'?opts[opts.length-1]:R.rec==='short'||R.rec==='final'?opts[0]:R.rec==='wait'?(s.aired<s.eps?'keep':opts[0]):opts[opts.length-2];
  return `<div class="row" style="margin-top:8px"><label for="rn-${s.id}" style="margin:0">Your decision</label><select id="rn-${s.id}" style="width:auto;flex:1">${s.aired<s.eps?`<option value="keep" ${def==='keep'?'selected':''}>Keep airing this order</option>`:''}${opts.map(o=>`<option value="${o}" ${def===o?'selected':''}>Renew: ${o} episodes</option>`).join('')}<option value="cancel" ${def==='cancel'?'selected':''}>Cancel</option></select></div>`};
 return `<h2>Renewal meeting, ${G.year}</h2><p class="small">Your programming team's season report. Their recommendation is already picked for each show: change anything you disagree with, then confirm.</p>
 ${list.length?`<div class="kv" style="margin-bottom:10px"><span>Series reviewed</span><span>${list.length}</span><span>Season profit, all series</span><span class="${tot>=0?'good':'bad'}">${fm(tot)}</span><span>Team recommends</span><span>${nR} renew · ${nC} cancel${list.length-nR-nC?` · ${list.length-nR-nC} wait and see`:''}</span></div>
 ${recs.map(([s,R])=>reportCard(s,sel(s,R))).join('')}`:'<p class="dim">No series to review this year.</p>'}
 <p><button class="pri" data-act="renew">Confirm decisions</button></p>`;
};
MOD.report=()=>{
 const list=G.shows.filter(s=>s.status==='air'&&s.kind!=='synd'&&s.kind!=='movie'&&s.kind!=='tvm').concat(G.shows.filter(s=>s.status==='ready'&&(s.kind==='scripted'||s.kind==='unscripted')&&s.ss.n));
 const tot=sum(list.map(s=>s.ss.profit||0));
 return `<h2>Season report</h2><p class="small">How every show is doing this season, and what your team would do. Renew-or-cancel decisions are made at the upfront in May; you can cancel or change the cast any time.</p>
 ${list.length?`<div class="kv" style="margin-bottom:10px"><span>Shows</span><span>${list.length}</span><span>Season profit, these shows</span><span class="${tot>=0?'good':'bad'}">${fm(tot)}</span></div>${list.map(s=>reportCard(s,(s.kind==='scripted'||s.kind==='unscripted')&&teamRec(s).rec==='cancel'?`<p style="margin-top:8px"><button class="sm ghost" data-act="cancel" data-id="${s.id}">Cancel now</button></p>`:'')).join('')}`:'<p class="dim">Nothing original on the air yet.</p>'}
 <p><button class="pri" data-act="close">Close</button></p>`;
};
function upfrontPrice(prem){return AD_BASE*adInf()*scarcity()*(0.7+G.adConf/100*0.6)*prem*(G.player.bg==='adexec'?1.1:1)*(0.82+clearance()*0.25)}
MOD.upfront=m=>{
 const proj=projectedDemo();const sel=m.g||'proj';const fr=m.f??0.5;
 const lv={cons:[0.85,1,'Conservative'],proj:[1,1.12,'Research projection'],aggr:[1.2,1.25,'Aggressive']};
 return `<h2>Upfront presentation, ${G.year}</h2><p>Your research department projects the current schedule at <b>${f1(proj)}</b> in 18–49 (${salesMetric()}). ${proj<0.3?'<span class="warn">That is almost nothing: fill your schedule or sell little.</span>':''} Advertisers sitting in the hall: ${G.adConf>60?'eager':G.adConf>35?'curious':'skeptical'}.</p>
 <label>Share of next season's primetime inventory to sell now</label><div class="row">${[0,0.25,0.5,0.65,0.8].map(f=>`<button class="sm ${fr===f?'pri':''}" data-act="upf" data-f="${f}" data-g="${sel}">${pct(f)}</button>`).join('')}</div>
 <label>Ratings guarantee</label><div class="pick">${Object.entries(lv).map(([k,[mul,prem,n]])=>`<button class="opt ${sel===k?'sel':''}" data-act="upf" data-f="${fr}" data-g="${k}"><span><b>${n}</b><br><span class="tiny dim">Guarantee ${f1(proj*mul*0.92)} · price ×${prem.toFixed(2)}</span></span></button>`).join('')}</div>
 <p class="small dim">Upfront money is locked in at a premium, but if you deliver less than the guarantee you owe make-good spots. Unsold inventory goes to the volatile scatter market.</p>
 <p class="small">Estimated upfront commitments: <b>${fm(proj*lv[sel][0]*upfrontPrice(lv[sel][1])*fr*6*(G.sched.flat().filter(Boolean).length||1)*34)}</b> over the season.</p>
 <button class="pri" data-act="upgo" data-f="${fr}" data-g="${sel}">Close the deals</button>`;
};
MOD.show=m=>{
 const s=S(m.id);if(!s)return null;const ppl=[...s.cast,...s.hosts].map(T).filter(Boolean);
 const n=s.ss.n||1;
 return `<h2>${esc(s.title)}</h2><p class="small">${kindLabel(s)} · ${TONES[s.tone]||''} · ${s.status==='air'?'On air '+esc(showSlot(s)):s.status} ${s.owned?'· owned by us':'· licensed'}</p>
 <div class="g2"><div class="kv"><span>Season</span><span>${s.season}</span><span>Episodes</span><span>${s.kind==='synd'?'Library':`${s.aired}/${s.eps} this order · ${s.totalEps} total`}</span><span>Buzz</span><span>${stars(s.buzz)}</span><span>Critics</span><span>${s.totalEps||s.aired?Math.round(s.q*100)+'/100':'Not yet reviewed'}</span><span>Edge</span><span>${Math.round(s.edge)}</span><span>Representation</span><span>${Math.round(s.rep)}</span><span>Season average</span><span>${s.ss.n?`${f1(s.ss.r/n)} rating · ${f1(s.ss.d/n)} demo`:'—'}</span><span>Season P&L</span><span class="${s.ss.profit>=0?'good':'bad'}">${fm(s.ss.profit)}</span><span>Cost per new episode</span><span>${fm(costEp(s))}</span>${s.preempt?`<span>Preempted</span><span>${pct(s.preempt)} of clearance</span>`:''}${s.author?`<span>Author</span><span>${esc(s.author.name)} (${s.author.happy>0.6?'happy':s.author.happy<0.35?'furious':'uneasy'})</span>`:''}${s.notes.length?`<span>Network notes</span><span>${s.notes.length}</span>`:''}</div>
 <div><div class="small dim">Ratings history</div>${spark(s.hist.map(h=>h.r),260,60)}</div></div>
 ${ppl.length?`<h4>Cast & hosts</h4><div class="pick" style="grid-template-columns:minmax(0,1fr)">${ppl.map(t=>{const i=s.cast.indexOf(t.id);const isCast=i>=0&&s.cast.length>1&&s.kind!=='talk'&&s.kind!=='news';const role=s.hosts.includes(t.id)?'Host':i===0?'Lead':i===1?'Co-lead':'Supporting';
  return `<div class="opt" style="cursor:default">${tface(t,40)}<span class="sp"><b><a href="#" data-act="tprof" data-id="${t.id}">${esc(t.name)}</a></b> <span class="pill">${role}</span><br><span class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch||'')} · acting ${t.known.skill?stars(t.skill):'?'} · fame ${stars(t.fame)} · morale ${pct(t.morale)}</span></span>${isCast&&i>0?`<span class="row" style="gap:4px">${i>1?`<button class="sm" data-act="spromote" data-id="${s.id}" data-t="${t.id}" data-to="1">↑ Co-lead</button>`:''}<button class="sm pri" data-act="spromote" data-id="${s.id}" data-t="${t.id}" data-to="0">↑ Make lead</button></span>`:''}</div>`}).join('')}</div>
 ${s.cast.length>1&&s.kind!=='talk'&&s.kind!=='news'?'<p class="tiny dim">Promoting swaps billing with whoever holds that spot. The new lead gets a 15% raise and a morale boost; the demoted star may sulk, especially with a big ego.</p>':''}`:''}
 ${s.status==='ready'&&s.kind!=='talk'&&s.kind!=='news'&&s.kind!=='synd'?`<h4>Best time slots</h4>${adviceHTML(s,{place:true})}`:''}
 ${s.writerId&&T(s.writerId)?`<p class="small">Showrunner: ${esc(T(s.writerId).name)} (${esc(T(s.writerId).temper)}, morale ${pct(T(s.writerId).morale)})</p>`:''}`;
};
MOD.tdev=()=>{
 const d=UI.tdev;if(!d)return null;const f=FMT[d.fmt];
 const kinds=f.news?(d.fmt==='morning'?['anchor','host']:['anchor']):['host'];
 const pool=G.talent.filter(t=>kinds.includes(t.kind)&&(t.net==='free'||t.net==='scout'||(t.net==='P'&&!t.showId))&&!d.hosts.includes(t.id)).sort((a,b)=>b.fame-a.fame).slice(0,24);
 const H=d.hosts.map(T).filter(Boolean);
 return `<h2>New ${esc(f.n.toLowerCase())}</h2>${dpAdvice(d.fmt)}<label for="td-title">Title</label><input type="text" id="td-title" value="${esc(d.title)}" maxlength="40">
 <p class="small dim">${f.seats[1]>1?`Up to ${f.seats[1]} seats. Balance archetypes: the Serious Journalist, the Relatable Parent, the Provocative Firebrand, the Pop-Culture Comedian.`:'A solo chair: credibility, timing and warmth are everything.'}</p>
 ${d.fmt==='daytalk'?`<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="td-tab" ${d.tabloid?'checked':''} data-act-input="tdtab" style="width:20px;height:20px"> Tabloid confrontation format (huge in the 90s; FCC heat and advertiser boycotts)</label>`:''}
 <h4>Seats</h4><div class="row">${H.map(h=>`<div class="opt sel">${tface(h,36)}<span class="small"><b>${esc(h.name)}</b><br><span class="tiny">${esc(h.arch)}</span></span><button class="sm ghost" data-act="tdunseat" data-t="${h.id}" aria-label="Remove">✕</button></div>`).join('')||'<span class="dim">Empty</span>'}</div>
 ${d.test?`<div class="card" style="margin-top:10px;background:var(--bg2)"><b>Test broadcast: ${d.test.score}/100</b><ul>${d.test.notes.map(n=>`<li class="small">${esc(n)}</li>`).join('')}</ul></div>`:''}
 <div class="row" style="margin-top:10px"><button data-act="tdtest" ${H.length<f.seats[0]?'disabled':''}>Tape a test broadcast (${fm(0.15*costInf())})</button><button class="pri" data-act="tdlaunch" ${H.length<f.seats[0]?'disabled':''}>Launch${f.dp?(Object.keys(DP).some(k=>DP[k].slot===f.dp&&!G.dp[k])?' into a free '+SLOT_N[f.dp]+' slot':' (all '+SLOT_N[f.dp]+' slots full: goes to the shelf)'):' (to shelf)'}</button></div>
 ${H.length<f.seats[1]?`<h4 style="margin-top:14px">Available ${kinds.join(' / ')}s</h4><div class="pick">${pool.map(t=>`<button class="opt" data-act="tdseat" data-t="${t.id}">${tface(t,40)}<span><b>${esc(t.name)}</b>${t.net==='scout'?' <span class="pill">prospect</span>':''}<br><span class="tiny dim">${esc(t.arch)} · fame ${stars(t.fame)}<br>${t.known.skill?`Credibility ${stars(t.cred)} · warmth ${stars(t.warmth)} · comedy ${stars(t.comedy)}`:'Untested'} · ${fm(t.pay)}/wk</span></span></button>`).join('')}</div>`:''}`;
};
MOD.host=m=>{
 const s=S(m.id);if(!s)return null;const f=FMT[s.fmt];const kinds=f.news?['anchor','host']:['host'];
 const pool=G.talent.filter(t=>kinds.includes(t.kind)&&(t.net==='free'||t.net==='scout'||(t.net==='P'&&!t.showId))).sort((a,b)=>b.fame-a.fame).slice(0,24);
 return `<h2>${m.h?'Replace '+esc(T(m.h)?.name):'Add a seat'}: ${esc(s.title)}</h2>${m.h?'<p class="small dim">Swapping a co-host mid-season stings less than recasting a drama, but fans of a fired favorite will make noise.</p>':''}
 <div class="pick">${pool.map(t=>`<button class="opt" data-act="hostpick" data-id="${s.id}" data-h="${m.h||''}" data-t="${t.id}">${tface(t,40)}<span><b>${esc(t.name)}</b><br><span class="tiny dim">${esc(t.arch)} · fame ${stars(t.fame)} · ${t.known.skill?`cred ${stars(t.cred)} warmth ${stars(t.warmth)} comedy ${stars(t.comedy)}`:'untested'} · ${fm(t.pay)}/wk</span></span></button>`).join('')}</div>`;
};
MOD.over=()=>{
 const why={fired:'The board has voted you out.',bankrupt:'The network has run out of money.',retired:'You retire as the founding president.'}[G.over.why];
 const best=[...G.shows].sort((a,b)=>b.peak-a.peak)[0];
 return `<h2>${why}</h2><p>${esc(G.player.name)} ran ${esc(G.net.name)} from March 1985 to ${dateLabel()}.</p>
 <div class="kv"><span>Final clearance</span><span>${pct(clearance())}</span><span>Cash</span><span>${fm(G.cash)}</span><span>Emmys</span><span>${G.emmys}</span><span>Peabodys</span><span>${G.peabodys}</span><span>Biggest hit</span><span>${best?esc(best.title)+' (peak '+f1(best.peak)+')':'—'}</span><span>Prestige</span><span>${Math.round(G.prestige)}</span><span>Dividends paid to parent</span><span>${fm(G.dividends||0)}</span></div>
 <p style="margin-top:14px"><button class="pri" data-act="newgame">Start a new career</button></p>`;
};
MOD.help=()=>{
 const o=G.opts||{};
 const gl=[['Rating / share','Rating is the % of all TV homes watching. Share is the % of homes with the TV on that picked you.'],['18–49','Viewers aged 18 to 49. Advertisers pay most for them, so this number drives your ad money.'],['Clearance','How much of the country has a local station carrying you. Every show\'s audience is multiplied by it.'],['Lead-in','A strong show passes viewers to the next show that night, especially a similar genre.'],['Upfront','Each May you pre-sell ads for the fall at a guaranteed 18–49 rating.'],['Make-goods','If a show misses the upfront guarantee, you owe advertisers free ad spots.'],['Scatter','Ads sold week by week at market price, outside the upfront deal.'],['Sweeps','Four weeks in Feb, May, Jul and Nov when ratings set local ad prices. Air your best stuff then.'],['Board confidence','If it hits 0 you are fired. Profit, growth, hits and awards raise it.'],['Live+3 / Live+7','From the 2000s, viewers watching on a DVR within 3 or 7 days count, but advertisers value live viewing most.']];
 return `<h2>Help & settings</h2>
 <h3>Settings</h3>
 <label for="o-diff">Difficulty</label><select id="o-diff" data-opt="diff">${Object.entries(DIFF).map(([k,v])=>`<option value="${k}" ${(o.diff||'normal')===k?'selected':''}>${v.n}: ${v.d}</option>`).join('')}</select>
 <label class="chk"><input type="checkbox" data-opt="autoMemo" ${o.autoMemo?'checked':''}> Staff handle routine memos for me. Big decisions (holdouts, breaking news, rescues, renewals) still come to you.</label>
 <label class="chk"><input type="checkbox" data-opt="tips" ${tipsOn()?'checked':''}> Show a tip at the top of each tab</label>
 <h3 style="margin-top:16px">How to play, in six steps</h3>
 <ol class="small">
 <li><b>Fill the schedule.</b> In <b>Schedule & sweeps</b>, click a slot and pick a show. You start with old movies and reruns.</li>
 <li><b>Make new shows.</b> In the <b>Writers' room</b>, issue a mandate. Weeks later, pick a pitch, cast it, shoot a pilot, then order it to series.</li>
 <li><b>Add cheap weekday shows.</b> In <b>News & talk</b>, build a talk show. It fills a daytime or late-night slot five days a week.</li>
 <li><b>Grow your reach.</b> In <b>Affiliates & sales</b>, tour stations. Hits and a news division make stations switch to you.</li>
 <li><b>Press Next week.</b> Read the ratings on the Exec desk. Cancel shows that lose money; renew the ones that win.</li>
 <li><b>Change with the times.</b> What works in 1985 stops working later: watch the Media landscape card and the trade press.</li></ol>
 <h3 style="margin-top:16px">Words you'll see</h3>
 <div class="kv small">${gl.map(([a,b])=>`<span><b>${a}</b></span><span>${b}</span>`).join('')}</div>
 <p style="margin-top:14px"><button class="pri" data-act="close">Back to the game</button></p>`;
};
MOD.tprof=m=>{
 const t=T(m.id);if(!t)return '<p>That person is no longer in the business.</p>';
 const cr=credits(t);const where=t.net==='P'?(t.deal==='holding'?'Holding deal with us':'Under contract with us'):typeof t.net==='number'?`Under contract at ${G.rivals[t.net].ab}`:t.net==='scout'?'Scouted prospect':t.net==='gone'?'Retired':'Free agent';
 const gr=t.grudges.map(T).filter(Boolean);
 const sk=t.known.skill?(t.kind==='anchor'?t.cred:t.kind==='host'?t.comedy*0.5+t.warmth*0.5:t.skill):null;
 return `<div class="row">${tface(t,80)}<div class="sp"><h2 style="margin:0">${esc(t.name)}</h2><div class="small dim">${tRole(t)} · ${t.kind==='actor'?esc(t.style):t.kind==='writer'?esc(t.temper):esc(t.arch)} · age ${t.age}</div><div class="small">${where}${t.net==='P'?` · ${t.contract} weeks left · ${fm(t.pay)}/wk`:` · asks ${fm(t.pay)}/wk`}</div></div></div>
 <div class="kv" style="margin-top:12px"><span>Fame</span><span>${stars(t.fame)}</span><span>Talent</span><span>${sk==null?'Unknown until they work for you or screen-test':stars(sk)}</span><span>Morale</span><span>${pct(t.morale)}</span><span>Ego</span><span>${t.ego>0.75?'Big':t.ego>0.45?'Normal':'Low'}</span><span>Agent</span><span>${esc(t.agent||'None')}</span></div>
 <h3 style="margin-top:14px">Now</h3><p class="small">${talentSummary(t)}</p>
 <h3>Work with ${esc(G.net.name)}</h3>${cr.length?`<ul class="small">${cr.map(c=>`<li>${c.txt}</li>`).join('')}</ul>`:'<p class="small dim">Nothing yet.</p>'}
 ${gr.length?`<h3>Grudges</h3><p class="small">Can't stand ${gr.map(g=>esc(g.name)).join(', ')}.</p>`:''}
 <p><button class="pri" data-act="close">Close</button></p>`;
};
