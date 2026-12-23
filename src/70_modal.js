// ================= MODALS =================
const MOD={};
function openM(t,args={}){UI.modal={t,...args};renderModal()}
function closeM(){const back=UI.returnTo;UI.returnTo=null;if(back){UI.modal=typeof back==='string'?{t:back}:back;render();return}UI.modal=null;$('modal').classList.remove('on');render()}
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
function epsTxt(s){if(s.kind==='synd')return 'reruns';if(s.kind==='tvm')return s.aired>=s.eps?'already aired (repeat)':'unaired';if(s.kind==='movie')return 'film';const left=s.eps-s.aired;return left>0?`${left} new ep${left>1?'s':''} left`:'out of new episodes (repeats)'}
function lastTxt(s){const o=s.last;return o?`${f1(o.rating)} rating · ${showVerdict(s)}`:'not aired yet'}
MOD.pick=m=>{
 const cur=G.sched[m.n][m.c];const cs=cur&&S(cur);const curStart=cs?gridPos(cur):null;
 const list=eligibleGrid(m.c).filter(s=>s.id!==cur&&!(s.kind==='tvm'&&s.aired>=s.eps&&s.status!=='ready'));
 const est=list.map(s=>({s,e:slotEst(s,m.n,m.c)})).sort((a,b)=>b.e.rating-a.e.rating);
 const ready=est.filter(x=>x.s.status==='ready'),moving=est.filter(x=>x.s.status==='air');
 const best=est[0]?.s.id;
 const opt=({s,e})=>{const from=s.status==='air'?showSlot(s):'';const bump=e.occ.filter(o=>o.id!==cur);
  return `<button class="opt" data-act="place" data-id="${s.id}" data-n="${m.n}" data-c="${m.c}"><span class="gcol" style="background:${gcol(s.g)};width:10px;height:44px"></span><span style="flex:1"><b>${esc(s.title)}</b>${s.id===best?' <span class="pill okp">Best fit</span>':''}<br><span class="tiny dim">${kindLabel(s)} · ${GEN[s.g].len/2} hr · ${epsTxt(s)}</span><br><span class="tiny">Est. <b>${f1(e.rating)}</b> rating here${from?` · <span class="warn">moves from ${esc(from)}</span>`:''}${bump.length?` · <span class="bad">also bumps ${esc(bump.map(o=>o.title).join(', '))}</span>`:''}</span></span></button>`};
 return `<h2>${NIGHTS[m.n]} ${CELLS[m.c]}</h2>
 ${cs?`<div class="nowair"><span class="gcol" style="background:${gcol(cs.g)};width:10px;height:40px"></span><div style="flex:1"><div class="tiny dim">Airing now${curStart&&curStart.c!==m.c?` (from ${CELLS[curStart.c]})`:''}</div><b>${esc(cs.title)}</b><div class="tiny">${lastTxt(cs)} · ${epsTxt(cs)}</div></div><button class="sm" data-act="show" data-id="${cs.id}">Details</button><button class="sm ghost" data-act="unair" data-id="${cs.id}">Take off the air</button></div>
 <p class="small dim">Pick a show below to put here instead. You'll be asked before anything comes off.</p>`:`<p class="small dim">This slot is open. Shows are sorted by how well they'd likely do here.</p>`}
 ${ready.length?`<h4>Ready to air (${ready.length})</h4><div class="pick">${ready.map(opt).join('')}</div>`:''}
 ${moving.length?`<details ${ready.length?'':'open'} style="margin-top:10px"><summary class="small"><b>Move a show that's already on the air (${moving.length})</b></summary><div class="pick" style="margin-top:8px">${moving.map(opt).join('')}</div></details>`:''}
 ${!est.length?'<p class="dim">Nothing fits this slot. Two-hour movies must start by 8:30, hour shows by 9:30.</p>':''}
 <p class="small dim" style="margin-top:10px">Rivals here: ${G.rivals.map(r=>`${r.ab} "${esc(r.grid[m.n][m.c>>1].title)}" (${Math.round(r.grid[m.n][m.c>>1].pull)})`).join(' · ')}</p>`;
};
MOD.conflict=m=>{
 const s=S(m.id);if(!s)return null;const occ=slotOcc(s,m.n,m.c);if(!occ.length)return null;
 const sp=swapPlan(m.id,m.n,m.c);const open=slotAdvice(s,3,true);const from=gridPos(m.id);
 return `<h2>That slot is taken</h2>
 <p>You want <b>${esc(s.title)}</b> at <b>${NIGHTS[m.n]} ${CELLS[m.c]}</b>${from?` (it's on ${NIGHTS[from.n]} ${CELLS[from.c]} now)`:''}, but this is already airing there:</p>
 ${occ.map(o=>`<div class="nowair"><span class="gcol" style="background:${gcol(o.g)};width:10px;height:36px"></span><div style="flex:1"><b>${esc(o.title)}</b><div class="tiny">${esc(showSlot(o))} · ${lastTxt(o)} · ${epsTxt(o)}</div></div></div>`).join('')}
 <h4>What do you want to do?</h4>
 <div class="pick">
 ${sp?`<button class="opt" data-act="swapslots" data-id="${s.id}" data-n="${m.n}" data-c="${m.c}"><span><b>Swap them</b><br><span class="tiny dim">"${esc(s.title)}" goes to ${NIGHTS[m.n]} ${CELLS[m.c]}, "${esc(sp.o.title)}" takes ${NIGHTS[sp.from.n]} ${CELLS[sp.from.c]}. Nothing leaves the air.</span></span></button>`:''}
 ${open.map(o=>`<button class="opt" data-act="place" data-id="${s.id}" data-n="${o.n}" data-c="${o.c}"><span><b>Use an open slot: ${slotName(o)}</b><br><span class="tiny dim">Est. ${f1(o.rating)} rating. ${o.why.slice(0,1).join('')||'Open slot'}. Nothing is bumped.</span></span></button>`).join('')}
 <button class="opt" data-act="placeforce" data-id="${s.id}" data-n="${m.n}" data-c="${m.c}" style="border-color:var(--bad)"><span><b class="bad">Replace it</b><br><span class="tiny dim">${esc(occ.map(o=>'"'+o.title+'"').join(' and '))} come${occ.length>1?'':'s'} off the air and go${occ.length>1?'':'es'} back to the shelf. You can reschedule ${occ.length>1?'them':'it'} later.</span></span></button>
 </div>
 <p style="margin-top:12px"><button class="ghost" data-act="close">Cancel, change nothing</button></p>`;
};
MOD.conflictdp=m=>{
 const s=S(m.id),o=S(G.dp[m.k]);if(!s||!o)return null;
 const from=Object.keys(G.dp).find(k=>G.dp[k]===s.id);const canSwap=from&&dpOk(from,o);
 const free=Object.keys(DP).filter(k=>!G.dp[k]&&dpOk(k,s));
 return `<h2>That slot is taken</h2><p><b>${esc(o.title)}</b> airs at ${DP[m.k].time} (${lastTxt(o)}). What should happen to it?</p>
 <div class="pick">
 ${canSwap?`<button class="opt" data-act="swapdp" data-id="${s.id}" data-k="${m.k}"><span><b>Swap them</b><br><span class="tiny dim">"${esc(s.title)}" moves to ${DP[m.k].time}, "${esc(o.title)}" takes ${DP[from].time}.</span></span></button>`:''}
 ${free.map(k=>`<button class="opt" data-act="placedp" data-id="${s.id}" data-k="${k}"><span><b>Use the open slot: ${DP[k].n} ${DP[k].time}</b><br><span class="tiny dim">Nothing is bumped.</span></span></button>`).join('')}
 <button class="opt" data-act="placedp" data-force="1" data-id="${s.id}" data-k="${m.k}" style="border-color:var(--bad)"><span><b class="bad">Replace it</b><br><span class="tiny dim">"${esc(o.title)}" goes back to the shelf.</span></span></button></div>
 <p style="margin-top:12px"><button class="ghost" data-act="close">Cancel, change nothing</button></p>`;
};
MOD.pickdp=m=>{
 const list=G.shows.filter(s=>(s.status==='ready'||s.status==='air')&&dpOk(m.k,s));const cur=G.dp[m.k];
 return `<h2>${DP[m.k].n} daypart</h2><p class="small dim">${DP[m.k].time}, five days a week. ${{access:'An evening newscast here wins affiliates; a game show or reruns make money.',late:'Late-night talk shows go here. You can run two: 11:35 and 12:35. A strong 11:35 show hands viewers to the 12:35 one.',morning:'Morning shows need a news division and co-host chemistry.',day:'Daytime talk shows, panels, game shows and reruns go here. You have three daytime hours to fill.'}[DP[m.k].slot]}</p>
 ${cur?`<p>Now: <b>${esc(S(cur)?.title)}</b> <button class="sm" data-act="cleardp" data-k="${m.k}">Remove</button></p>`:''}
 <div class="pick">${list.map(s=>`<button class="opt" data-act="placedp" data-id="${s.id}" data-k="${m.k}"><b>${esc(s.title)}</b><br><span class="tiny dim">${kindLabel(s)}${s.status==='air'?` · <span class="warn">now ${esc(showSlot(s))}</span>`:''}</span></button>`).join('')||'<p class="dim">Nothing suitable. Develop a format in News & talk, or win syndicated reruns in Acquisitions.</p>'}</div>`;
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
 <div class="small">Pilot script ${stars(pi.script)} (${Math.round(pi.script*100)})</div><div class="small">Broad appeal ${stars(pi.broad)} · Edge ${Math.round(pi.edge)}</div>${p.audk&&p.audk!=='gen'?`<div class="small">Authenticity ${stars(pi.auth??0.5)}</div>`:''}
 <div class="tiny dim">Casting ideas: ${pi.sugg.map(id=>esc(T(id)?.name)).join(', ')||'open'}</div>
 ${pi.flaws.map(f=>`<div class="tiny warn">⚑ ${f.known?esc(f.t):'Coverage notes hint at an unidentified problem'}</div>`).join('')}</button>`).join('')}</div>
 <h4 style="margin-top:12px">Network notes (optional)</h4><p class="small dim">Each note trades creative integrity for commercial appeal and moves the showrunner's morale.</p>
 ${NOTES.filter(n=>!n.aud||(p.audk&&p.audk!=='gen')).map(n=>`<label style="display:flex;gap:8px;align-items:center;color:var(--ink)"><input type="checkbox" id="note-${n.id}" style="width:20px;height:20px"> ${esc(n.t)}</label>`).join('')}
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
const COMEDY_G=['famcom','workcom','anim'],DRAMA_G=['cop','med','legal','scifi','soap','teen','tvm'];
function castFit(p,role,t){
 const why=[];const cast=Object.entries(p.cast).filter(([r,id])=>id&&r!==role).map(([r,id])=>T(id)).filter(Boolean);
 const com=COMEDY_G.includes(p.g);const tape=p.tape?.[t.id];
 let tal=t.known.skill?(role==='host'?t.warmth*0.5+t.comedy*0.5:com?t.skill*0.5+t.comedy*0.5:t.skill):tape??0.42;
 let v=tal;
 if(t.known.skill||tape!=null){if(tal>0.72)why.push(role==='host'?'Natural host':com?'Great comic actor':'Strong actor')}else why.push('Talent unknown: a gamble');
 const fw={lead:0.25,co:0.15,sup:0.08,host:0.2}[role]||0.1;v+=t.fame*fw;if(t.fame>0.7)why.push('Big name: advertisers will notice');
 if(role!=='host'){
  if(com&&['Sitcom veteran','Improv comic'].includes(t.style)){v+=0.08;why.push('Built for comedy')}
  if(DRAMA_G.includes(p.g)&&['Method actor','Classically trained'].includes(t.style)){v+=0.06;why.push('Serious dramatic chops')}
  if(['teen','soap'].includes(p.g)&&t.style==='Teen idol'){v+=0.08;why.push('Young viewers love them')}
  const sc=cast.filter(c=>c.kind==='actor').map(c=>[c,styleCompat(t.style,c.style)]);
  for(const [c,x] of sc){v+=x*0.3;if(x>=0.2)why.push(`Styles mesh with ${c.name.split(' ')[0]}`);if(x<=-0.25)why.push(`Clashing styles with ${c.name.split(' ')[0]}`)}
  if((p.tone==='prestige'||p.propQ)&&(t.style==='Teen idol'||(t.fame>0.6&&t.skill<0.5&&t.known.skill))){v-=0.25;why.push(p.author?'The author would object':'The showrunner would object')}
 }
 for(const c of cast)if(t.grudges.includes(c.id)||c.grudges.includes(t.id)){v-=0.5;why.push(`Grudge with ${c.name.split(' ')[0]}`)}
 if((p.sugg||[]).includes(t.id)){v+=0.06;why.unshift("Writer's pick")}
 const cost=t.pay*(typeof t.net==='number'?1.4:1);if(role==='sup'&&cost>0.1*talentInf())v-=0.06;
 return {v,why};
}
function castRecs(p,role){
 const kind=role==='host'?['host','anchor']:['actor'];const used=Object.values(p.cast);
 const pool=G.talent.filter(t=>kind.includes(t.kind)&&!used.includes(t.id)&&(t.net==='free'||t.net==='scout'||(t.net==='P'&&(!t.showId||p.fmt!=='series'))||(typeof t.net==='number'&&t.contract<=12)||(p.aud?.[role]||[]).includes(t.id))&&!p.declined?.[t.id]&&!(t.noncompete>0));
 return pool.map(t=>({t,...castFit(p,role,t)})).sort((a,b)=>b.v-a.v).slice(0,3);
}
MOD.cast=m=>{
 const p=PJ(m.id);if(!p)return null;const roles=rolesFor(p);
 const role=m.role||roles.find(r=>!p.cast[r])||roles[0];const pool=m.pool||'alist';
 const list=castPool(p,role,pool);
 const lead=T(p.cast.lead),co=T(p.cast.co);
 const recs=castRecs(p,role);const recIds=new Set(recs.map(r=>r.t.id));
 return `<h2>Casting: "${esc(p.title)}"</h2>${p.log?`<p class="logl">${esc(p.log)}</p>`:''}<p class="small dim">${p.fmt==='series'?'Series regulars sign multi-year deals.':'Movie stars who would never commit to a series will take a three-week TV-movie shoot.'} ${p.author?`Author ${esc(p.author.name)} is watching closely.`:''}</p>
 <div class="row" style="align-items:flex-start">${roles.map(r=>{const t=T(p.cast[r]);const up=t&&r!=='lead'&&r!=='host'&&roles.includes('lead')?[r==='sup'&&roles.includes('co')?['co','Make co-lead']:null,['lead','Make lead']].filter(Boolean):[];return `<div style="display:flex;flex-direction:column;gap:4px"><button class="opt ${r===role?'sel':''}" data-act="castrole" data-id="${p.id}" data-r="${r}">${t?tface(t,36):''}<span><b>${ROLE_N[r]}</b><br><span class="tiny">${t?esc(t.name):'Open'}</span></span></button>${up.map(([to,l])=>`<button class="sm" data-act="promote" data-id="${p.id}" data-r="${r}" data-to="${to}">↑ ${l}</button>`).join('')}</div>`}).join('')}</div>
 ${roles.includes('lead')&&Object.keys(p.cast).length>1?'<p class="tiny dim">Promoting someone swaps them with whoever holds that role. The lead counts most toward the show\'s appeal.</p>':''}
 ${lead&&co?`<p class="small">${p.chemRead!=null?`Chemistry read: <b class="${p.chemRead>0.2?'good':p.chemRead<-0.2?'bad':''}">${p.chemRead>0.45?'Electric':p.chemRead>0.2?'Natural rapport':p.chemRead>-0.2?'Neutral':p.chemRead>-0.5?'Awkward':'Openly hostile'}</b>`:''} <button class="sm" data-act="chemread" data-id="${p.id}">Run a chemistry read (${fm(0.03*costInf())})</button></p>
 ${p.chemRead!=null?`<div class="meter" style="max-width:360px"><i style="left:calc(${Math.round((p.chemRead+1)*50)}% - 2px)"></i></div>`:''}`:''}
 ${recs.length?`<div class="hint"><b>Recommended for ${ROLE_N[role].toLowerCase()}</b> <span class="tiny dim">from your casting director, across every pool</span><div class="pick" style="margin-top:6px">${recs.map(({t,why})=>`<button class="opt" data-act="castpick" data-id="${p.id}" data-r="${role}" data-t="${t.id}">${tface(t,40)}<span><b>${esc(t.name)}</b> <span class="pill">${typeof t.net==='number'?'Poach from '+G.rivals[t.net].ab:t.net==='P'||t.net==='scout'?'Yours':t.tier==='A'?'A-list':'Free agent'}</span><br><span class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch)} · fame ${stars(t.fame)} · ${fm(t.pay*(typeof t.net==='number'?1.4:1))}/ep</span><br><span class="tiny">${why.slice(0,3).join(' · ')||'Solid choice'}</span></span></button>`).join('')}</div></div>`:''}
 <div class="row" style="gap:4px;margin-top:10px">${[['alist','A-list offers'],['aud','Open auditions'],['poach','Poach expiring rivals'],['roster','Your roster & prospects']].map(([k,n])=>`<button class="sm ${pool===k?'pri':''}" data-act="castpool" data-id="${p.id}" data-r="${role}" data-p="${k}">${n}</button>`).join('')}
 ${pool==='aud'?`<button class="sm" data-act="audition" data-id="${p.id}" data-r="${role}">Hold auditions (${fm(0.03*costInf())})</button>`:''}</div>
 <div class="pick" style="margin-top:8px">${list.map(t=>{const tape=p.tape?.[t.id];return `<button class="opt" data-act="castpick" data-id="${p.id}" data-r="${role}" data-t="${t.id}">${tface(t,40)}<span><b>${esc(t.name)}</b> ${recIds.has(t.id)?'<span class="pill" style="border-color:var(--good)">Recommended</span> ':''}${p.declined?.[t.id]?'<span class="pill">declined</span>':''}<br><span class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch)} · age ${t.age} · fame ${stars(t.fame)}<br>${t.known.skill?`${role==='host'?'Hosting':'Acting'} ${stars(role==='host'?t.warmth*0.5+t.comedy*0.5:t.skill)} · comedy ${stars(t.comedy)}`:tape!=null?`Audition tape ${stars(tape)}`:'Unknown talent'} · ${fm(t.pay*(typeof t.net==='number'?1.4:1))}/ep${typeof t.net==='number'?` · ${G.rivals[t.net].ab}`:''}${t.grudges.some(g=>Object.values(p.cast).includes(g))?' · <span class="bad">grudge with your cast</span>':''}</span></span></button>`}).join('')||`<p class="dim">${pool==='aud'?'Hold auditions to see unknown hopefuls.':'Nobody available here.'}</p>`}</div>`;
};
MOD.test=m=>{
 const p=PJ(m.id);if(!p||!p.test)return null;const sc=p.test.sc;
 const orders=G.year<2010?[6,13,22]:[8,10,13,22];
 const fixes=Object.keys(PFIX).filter(k=>p.fmt==='series');
 return `<h2>Focus group: "${esc(p.title)}"</h2>${p.log?`<p class="logl">${esc(p.log)}</p>`:''}<p class="tiny dim">Script ${Math.round(p.script*100)}/100${p.flaws.some(f=>f.known)?` · known flaws: ${p.flaws.filter(f=>f.known).map(f=>esc(f.t)).join('; ')}`:''}</p>
 <div class="g3" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr))">${Object.entries({overall:'Overall',pacing:'Pacing',tone:'Tone',cast:'Cast likability',concept:'Concept'}).map(([k,n])=>`<div class="card" style="padding:10px"><div class="small dim">${n}</div><b style="font-family:'Barlow Condensed';font-size:30px;color:${sc[k]>=65?'var(--good)':sc[k]<45?'var(--bad)':'var(--ink)'}">${sc[k]}</b></div>`).join('')}</div>
 <h4 style="margin-top:12px">What the room said</h4><ul>${p.test.notes.map(n=>`<li class="small">${esc(n)}</li>`).join('')}</ul>
 <p class="small dim">Focus groups are noisy. Scores are a guide, not a guarantee. Per-episode cost about ${fm(GEN[p.g].cost*TIERS[p.tier].m*costInf()+sum(rolesFor(p).map(r=>T(p.cast[r])?.pay||0))+(T(p.writerId)?.pay||0))}.</p>
 <h4>Best time slots for it</h4>${adviceHTML(projShow(p))}
 <h4>Not all there? Fix the pilot first</h4><p class="tiny dim">Each fix sends a new cut back to the focus group. Recommended fixes target the weakest scores.</p>
 <div class="pick">${fixes.map(k=>{const f=PFIX[k];const used=(p.fixUsed||[]).includes(k);const rec=f.when(sc);return `<button class="opt" data-act="pfix" data-id="${p.id}" data-k="${k}" ${used?'disabled':''} style="${rec&&!used?'border-color:var(--good)':''}"><span><b>${f.n}</b>${rec&&!used?' <span class="pill okp">Recommended</span>':''}${used?' <span class="pill">Done</span>':''}<br><span class="tiny dim">${f.d}</span><br><span class="tiny">${k==='recast'?`Reshoot ${fm(shootCost(p)*0.5)}`:`${fm(pfixCost(p,k))} · ${f.w} week${f.w>1?'s':''}`}</span></span></button>`}).join('')}</div>
 <h4 style="margin-top:12px">Your decision</h4><div class="row">${orders.map(n=>`<button class="${n===13?'pri':''}" data-act="order" data-id="${p.id}" data-n="${n}">Order ${n} episodes</button>`).join('')}<button class="ghost" data-act="scrap" data-id="${p.id}">Pass</button></div>`;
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
 const n=s.ss.n||1;const tab=m.tab||'over';const talkish=s.kind==='talk'||s.kind==='news';
 const tabs=[['over','Overview'],['people',talkish?'Hosts':s.family?'Family':'Cast & crew'],['numbers','Ratings & money'],['hist','History']];
 const P={};
 P.over=`${showStrip(s)}${showRecs(s)}
 ${s.kind==='tvm'&&s.aired>=s.eps&&!s.spun?(()=>{const R=s.tvmRes||s.last;const v=R?.rel??0;return `<div class="hint"><b>Turn it into a series?</b> ${R?`It drew a ${f1(R.rating)} rating and ${f1(R.demo)} in 18–49. Your team says: <b class="${v>0.22?'good':v>0.15?'warn':'bad'}">${v>0.27?'a clear yes, audiences loved it':v>0.22?'worth a series':v>0.15?'a gamble: try a short order':'probably not, it was soft'}</b>.`:'It has not aired yet.'} It would become a weekly ${GEN[tvmGenre(s)].n.toLowerCase()}.<div class="row" style="margin-top:6px"><button class="sm" data-act="tvmseries" data-id="${s.id}" data-n="6">Order 6 episodes (tryout)</button><button class="sm ${v>0.22?'pri':''}" data-act="tvmseries" data-id="${s.id}" data-n="13">Order 13 episodes</button></div></div>`})():s.spun?'<p class="small dim">This movie has already been turned into a series.</p>':''}
 ${s.status==='ready'&&s.kind!=='talk'&&s.kind!=='news'&&s.kind!=='synd'?`<h4>Best time slots</h4>${adviceHTML(s,{place:true})}`:''}
 ${(s.kind==='scripted'||s.kind==='unscripted'||isTalkS(s))&&(s.status==='air'||s.status==='ready')?`<p class="row" style="gap:6px;align-items:center">${s.kind==='scripted'||s.kind==='unscripted'?`<button class="sm" data-act="addcastm" data-id="${s.id}">Add a cast member</button>`:''}<button class="sm ${rwDiag(s).length?'pri':''}" data-act="rework" data-id="${s.id}">${s.shop?`Being reworked (${s.shop.until-G.t} wk)`:'Rework the show'}</button><span class="tiny dim">${s.shop?'New episodes are being rewritten.':rwDiag(s).length?`The team sees ${rwDiag(s).length} thing${rwDiag(s).length>1?'s':''} to fix.`:'Script doctor, retool, new tone, new audience.'}</span></p>`:''}
 ${talkBox(s)}${syndBox(s)}
 ${s.kind==='scripted'||s.kind==='unscripted'||s.kind==='tvm'?`<div class="row small" style="margin-top:8px"><span class="sp">${s.writerId&&T(s.writerId)?`Showrunner: <a href="#" data-act="tprof" data-id="${s.writerId}">${esc(T(s.writerId).name)}</a> (${esc(T(s.writerId).temper)}, writing ${T(s.writerId).known.skill?stars(T(s.writerId).skill):'?'}, morale ${pct(T(s.writerId).morale)})`:'<span class="warn">No showrunner. The writers\' room is drifting.</span>'}</span>${s.kind!=='tvm'&&s.status!=='cancelled'?`<button class="sm" data-act="srun" data-id="${s.id}">${s.writerId?'Replace showrunner':'Hire a showrunner'}</button>`:''}</div>`:''}`;
 P.people=` ${ppl.length?`<h4>Cast & hosts</h4><div class="pick" style="grid-template-columns:minmax(0,1fr)">${ppl.map(t=>{const i=s.cast.indexOf(t.id);const isCast=i>=0&&s.cast.length>1&&s.kind!=='talk'&&s.kind!=='news'&&s.kind!=='tvm';const role=s.hosts.includes(t.id)?'Host':i===0?'Lead':i===1?'Co-lead':'Supporting';
  return `<div class="opt" style="cursor:default">${tface(t,40)}<span class="sp"><b><a href="#" data-act="tprof" data-id="${t.id}">${esc(t.name)}</a></b> <span class="pill">${role}</span>${vetTag(t)}<br><span class="tiny">${onShowW(t)!=null?`On the show ${tenureTxt(onShowW(t))}`:''}${t.contract?` · contract ${t.contract} wk left`:''}</span><br><span class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch||'')} · acting ${t.known.skill?stars(t.skill):'?'} · fame ${stars(t.fame)} · morale ${pct(t.morale)}</span></span><span class="row" style="gap:4px">${isCast&&i>0?`${i>1?`<button class="sm" data-act="spromote" data-id="${s.id}" data-t="${t.id}" data-to="1">↑ Co-lead</button>`:''}<button class="sm pri" data-act="spromote" data-id="${s.id}" data-t="${t.id}" data-to="0">↑ Make lead</button>`:''}${i>=0&&(s.kind==='scripted'||s.kind==='unscripted')&&s.status!=='cancelled'&&s.status!=='done'?`<button class="sm" data-act="recastm" data-id="${s.id}" data-t="${t.id}" title="A new actor takes over this character">Recast</button>`:''}${s.status!=='cancelled'&&s.status!=='done'&&s.kind!=='synd'&&s.kind!=='movie'?`<button class="sm ghost" data-act="firem" data-id="${t.id}">Fire</button>`:''}</span></div>`}).join('')}</div>`:''}
 ${s.cast.length>1&&s.kind!=='talk'&&s.kind!=='news'&&s.kind!=='tvm'?'<p class="tiny dim">Promoting swaps billing with whoever holds that spot. The new lead gets a 15% raise and a morale boost; the demoted star may sulk, especially with a big ego.</p>':''}
 ${s.kind==='scripted'||s.kind==='unscripted'||s.kind==='tvm'?`<div class="row small" style="margin-top:8px"><span class="sp">${s.writerId&&T(s.writerId)?`Showrunner: <a href="#" data-act="tprof" data-id="${s.writerId}">${esc(T(s.writerId).name)}</a> (${esc(T(s.writerId).temper)}, writing ${T(s.writerId).known.skill?stars(T(s.writerId).skill):'?'}, morale ${pct(T(s.writerId).morale)})`:'<span class="warn">No showrunner. The writers\' room is drifting.</span>'}</span>${s.kind!=='tvm'&&s.status!=='cancelled'?`<button class="sm" data-act="srun" data-id="${s.id}">${s.writerId?'Replace showrunner':'Hire a showrunner'}</button>`:''}</div>`:''}
 ${s.alumni?.length?`<h4>Former cast & crew</h4><ul class="small" style="margin:0;padding-left:18px">${s.alumni.slice(-8).reverse().map(a=>`<li><b>${esc(a.name)}</b> (${esc(a.role)}) · ${tenureTxt(a.to-a.from)} on the show${a.why?`, ${esc(a.why)}`:''}</li>`).join('')}</ul>`:''}
 ${!ppl.length&&!s.family?'<p class="small dim">No cast or hosts on this show.</p>':''}${s.family?talkBox(s):''}`;
 P.numbers=` <div class="g2"><div class="kv"><span>Season</span><span>${s.season}</span><span>Episodes</span><span>${s.kind==='synd'?'Library':`${s.aired}/${s.eps} this order · ${s.totalEps} total`}</span><span>Buzz</span><span>${stars(s.buzz)}</span><span>Critics</span><span>${s.totalEps||s.aired?Math.round(s.q*100)+'/100':'Not yet reviewed'}</span><span>Edge</span><span>${Math.round(s.edge)}</span><span>Representation</span><span>${Math.round(s.rep)}</span>${audK(s)?`<span>Audience focus</span><span>${AUD[s.aud].n} · authenticity ${pct(s.auth??0.5)} · core audience +${pct(audBoost(s))}${audAd(s)<0.97?` · <span class="warn">advertisers pay ${pct(audAd(s))}</span>`:audAd(s)>1.02?` · <span class="good">ad premium ${pct(audAd(s)-1)}</span>`:''}</span>`:''}<span>Season average</span><span>${s.ss.n?`${f1(s.ss.r/n)} rating · ${f1(s.ss.d/n)} demo`:'—'}</span><span>Season P&L</span><span class="${s.ss.profit>=0?'good':'bad'}">${fm(s.ss.profit)}</span><span>Cost per new episode</span><span>${fm(costEp(s))}</span>${s.preempt?`<span>Preempted</span><span>${pct(s.preempt)} of clearance</span>`:''}${s.author?`<span>Author</span><span>${esc(s.author.name)} (${s.author.happy>0.6?'happy':s.author.happy<0.35?'furious':'uneasy'})</span>`:''}${s.notes.length?`<span>Network notes</span><span>${s.notes.length}</span>`:''}</div>
 <div><div class="small dim">Ratings history</div>${spark(s.hist.map(h=>h.r),260,60)}</div></div>
 ${showDemo(s)}`;
 P.hist=` ${s.past?.length?`<h4>Season history</h4><div class="scroll"><table><thead><tr><th>Season</th><th class="n">Avg rating</th><th class="n">18–49</th><th class="n">Profit</th></tr></thead><tbody>${s.past.slice(-10).reverse().map(p=>`<tr><td>${p.season} <span class="tiny dim">(${p.y})</span></td><td class="n">${f1(p.r)}</td><td class="n">${f1(p.d)}</td><td class="n ${p.profit>=0?'good':'bad'}">${fm(p.profit)}</td></tr>`).join('')}<tr><td><b>${s.season} (now)</b></td><td class="n">${s.ss.n?f1(s.ss.r/s.ss.n):'—'}</td><td class="n">${s.ss.n?f1(s.ss.d/s.ss.n):'—'}</td><td class="n ${s.ss.profit>=0?'good':'bad'}">${fm(s.ss.profit)}</td></tr></tbody></table></div>`:''}${s.past?.length?'':'<p class="small dim">This is the first season, so there is no history yet. Ratings so far:</p>'+spark(s.hist.map(h=>h.r),300,60)}`;
 return `<h2>${esc(s.title)} ${audTag(s)}</h2>${s.log?`<p class="logl">${esc(s.log)}</p>`:''}<p class="small">${kindLabel(s)} · ${TONES[s.tone]||''} · ${s.status==='air'?'On air '+esc(showSlot(s)):s.status} ${s.owned?'· owned by us':'· licensed'}</p>
 ${showSlotBar(s,m)}
 <div class="row segs" style="gap:4px;margin:10px 0 6px">${tabs.map(([k,l])=>`<button class="sm ${tab===k?'pri':''}" data-act="showtab" data-t="${k}">${l}</button>`).join('')}</div>
 ${P[tab]}`;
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
 const why={fired:'The board has voted you out.',bankrupt:'The network has run out of money.',retired:'You retire as the founding president.',walked:'You walk away on your own terms.',poached:`You jump ship to ${esc(G.over.to||'a rival')}.`}[G.over.why];
 const best=[...G.shows].sort((a,b)=>b.peak-a.peak)[0];
 return `<h2>${why}</h2><p>${esc(G.player.name)} ran ${esc(G.net.name)} from March 1985 to ${dateLabel()}.</p>
 <div class="kv"><span>Final clearance</span><span>${pct(clearance())}</span><span>Cash</span><span>${fm(G.cash)}</span><span>Emmys</span><span>${G.emmys}</span><span>Peabodys</span><span>${G.peabodys}</span><span>Biggest hit</span><span>${best?esc(best.title)+' (peak '+f1(best.peak)+')':'—'}</span><span>Prestige</span><span>${Math.round(G.prestige)}</span><span>Dividends paid to parent</span><span>${fm(G.dividends||0)}</span>${G.me?`<span>Your net worth</span><span><b>${fm(netWorth())}</b></span><span>Final salary</span><span>${fm(G.me.salary)}/yr</span><span>Network value</span><span>${fm(netVal())}</span>`:''}</div>
 <p style="margin-top:14px"><button class="pri" data-act="newgame">Start a new career</button></p>`;
};
MOD.help=()=>{
 const o=G.opts||{};
 const gl=[['Syndication','Once a show you own reaches about 88 episodes (four seasons), you can sell its reruns to local stations for a big one-time payment. Open the show and click "Sell into syndication". Shows licensed from outside studios can\'t be sold.'],['Rating / share','Rating is the % of all TV homes watching. Share is the % of homes with the TV on that picked you.'],['18–49','Viewers aged 18 to 49. Advertisers pay most for them, so this number drives your ad money.'],['Clearance','How much of the country has a local station carrying you. Every show\'s audience is multiplied by it.'],['Lead-in','A strong show passes viewers to the next show that night, especially a similar genre.'],['Upfront','Each May you pre-sell ads for the fall at a guaranteed 18–49 rating.'],['Make-goods','If a show misses the upfront guarantee, you owe advertisers free ad spots.'],['Scatter','Ads sold week by week at market price, outside the upfront deal.'],['Sweeps','Four weeks in Feb, May, Jul and Nov when ratings set local ad prices. Air your best stuff then.'],['Board confidence','If it hits 0 you are fired. Profit, growth, hits and awards raise it.'],['Live+3 / Live+7','From the 2000s, viewers watching on a DVR within 3 or 7 days count, but advertisers value live viewing most.']];
 return `<h2>Help & settings</h2>
 <h3>Settings</h3>
 <label for="o-diff">Difficulty</label><select id="o-diff" data-opt="diff">${Object.entries(DIFF).map(([k,v])=>`<option value="${k}" ${(o.diff||'normal')===k?'selected':''}>${v.n}: ${v.d}</option>`).join('')}</select>
 <label class="chk"><input type="checkbox" data-opt="autoMemo" ${o.autoMemo?'checked':''}> Staff handle routine memos for me. Big decisions (holdouts, breaking news, rescues, renewals) still come to you.</label>
 <label class="chk"><input type="checkbox" data-opt="monthly" ${o.monthly!==false?'checked':''}> Monthly report pop-up (the year-end report always appears)</label>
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
 <h3 style="margin-top:14px">Now</h3><p class="small">${talentSummary(t)} ${tenureLine(t)}</p>
 <h3>Work with ${esc(G.net.name)}</h3>${cr.length?`<ul class="small">${cr.map(c=>`<li>${c.txt}</li>`).join('')}</ul>`:'<p class="small dim">Nothing yet.</p>'}
 ${gr.length?`<h3>Grudges</h3><p class="small">Can't stand ${gr.map(g=>esc(g.name)).join(', ')}.</p>`:''}
 <p><button class="pri" data-act="close">Close</button></p>`;
};
// ================= MONTHLY & ANNUAL REPORTS =================
function monthName(){const d=new Date(G.year,0,1+(G.week-1)*7-14);return d.toLocaleDateString('en-US',{month:'long',year:'numeric'})}
function histRange(a,b){return G.hist.filter(h=>h.t>a&&h.t<=b)}
function showMonth(s,a,b){const H=s.hist.filter(h=>h.t>a&&h.t<=b),P=s.hist.filter(h=>h.t>a-4&&h.t<=a);return {n:H.length,r:avg(H.map(h=>h.r)),d:avg(H.map(h=>h.d)),p:sum(H.map(h=>h.p||0)),pr:P.length?avg(P.map(h=>h.r)):null}}
const delta=(a,b,fmt=f1,good=true)=>{if(b==null||!isFinite(b))return '';const v=String(fmt(Math.abs(a-b)));if(/^0(\.0)?%?$/.test(v))return '';const up=a>=b;return ` <span class="tiny ${up===good?'good':'bad'}">${up?'▲':'▼'} ${v}</span>`};
const pdelta=(a,b)=>{if(!b||!isFinite(a/b))return '';const c=a/b-1;if(Math.abs(c)<0.03)return '';return ` <span class="tiny ${c>0?'good':'bad'}">${c>0?'▲':'▼'}${Math.round(Math.abs(c)*100)}%</span>`};
function updatesNeeded(){
 const U=[];
 for(const [t,b] of nextSteps())U.push([t,b]);
 for(const s of G.shows.filter(s=>s.status==='air'&&s.kind!=='synd'&&s.kind!=='movie')){const R=teamRec(s);
  if(R.rec==='cancel'&&R.st.n>=4)U.push([`<b>${esc(s.title)}</b> is losing ${fm(-R.st.pw)} a week. Your team would cancel it.`,s.kind==='talk'||s.kind==='news'?'':`<button class="sm ghost" data-act="cancel" data-id="${s.id}">Cancel</button>`]);
  for(const c of R.cast.slice(0,1))U.push([`<b>${esc(s.title)}:</b> ${c[0]}`,c[1]])}
 if(G.makegood>5)U.push([`You owe advertisers ${Math.round(G.makegood)} free make-good spots because shows missed their ratings guarantee.`,'']);
 return U;
}
MOD.monthly=m=>{
 const a=m.a,b=m.b;const H=histRange(a,b),P=histRange(a-4,a);
 const rev=sum(H.map(h=>h.rev)),cost=sum(H.map(h=>h.cost)),pr=rev-cost,ppr=P.length?sum(P.map(h=>h.rev-h.cost)):null;
 const D=avg(H.map(h=>h.demo)),PD=P.length?avg(P.map(h=>h.demo)):null;
 const c0=H[0]?.clr??clearance(),b0=H[0]?.b??G.board;
 const shows=G.shows.filter(s=>s.status==='air'&&s.kind!=='synd'&&s.kind!=='movie').map(s=>[s,showMonth(s,a,b),teamRec(s)]).filter(x=>x[1].n);
 shows.sort((x,y)=>y[1].p-x[1].p);
 const best=shows[0],worst=shows.length>1?shows[shows.length-1]:null;
 const tag=R=>R.rec==='cancel'?['Problem','bad']:['short','final','wait'].includes(R.rec)?['Watch','warn']:['On track','good'];
 const U=updatesNeeded();
 return `<h2>Monthly report: ${monthName()}</h2><p class="small dim">From your head of programming. Turn these off in Help if you prefer.</p>
 <div class="g3" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
 <div class="kpi"><span>Profit this month</span><b class="${pr>=0?'good':'bad'}">${fm(pr)}</b>${ppr!=null?`<span class="tiny dim">last month ${fm(ppr)}</span>`:''}</div>
 <div class="kpi"><span>Revenue / costs</span><b>${fm(rev)}</b><span class="tiny dim">costs ${fm(cost)}</span></div>
 <div class="kpi"><span>Avg 18–49 rating</span><b>${f1(D)}${delta(D,PD)}</b></div>
 <div class="kpi"><span>Clearance</span><b>${pct(clearance())}${delta(clearance(),c0,v=>pct(v))}</b></div>
 <div class="kpi"><span>Board confidence</span><b>${Math.round(G.board)}${delta(G.board,b0,v=>Math.round(v))}</b></div>
 <div class="kpi"><span>Cash</span><b class="${G.cash<20?'bad':''}">${fm(G.cash)}</b></div></div>
 ${best?`<p class="small" style="margin-top:10px"><b>Top earner:</b> ${esc(best[0].title)} (${fm(best[1].p)} this month)${worst&&worst[1].p<0?` · <b>Biggest drain:</b> ${esc(worst[0].title)} (${fm(worst[1].p)})`:''}</p>`:''}
 <h3 style="margin-top:12px">How each show did</h3>
 ${shows.length?`<div class="scroll"><table class="stack"><thead><tr><th>Show</th><th class="n">Rating</th><th class="n">18–49</th><th class="n">Month P&L</th><th>Status</th></tr></thead><tbody>${shows.map(([s,M,R])=>{const [l,c]=tag(R);return `<tr><td>${gdot(s.g)}<a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a><div class="tiny dim">${esc(showSlot(s))}</div></td><td class="n">${f1(M.r)}${pdelta(M.r,M.pr)}</td><td class="n">${f1(M.d)}</td><td class="n ${M.p>=0?'good':'bad'}">${fm(M.p)}</td><td><span class="verdict ${c}"><b>${l}</b></span><div class="tiny">${R.why[0]||''}</div></td></tr>`}).join('')}</tbody></table></div>`:'<p class="dim">Nothing aired this month.</p>'}
 <h3 style="margin-top:12px">Updates needed</h3>
 ${U.length?`<ul class="upd">${U.slice(0,8).map(([t,bt])=>`<li><span class="sp">${t}</span>${bt||''}</li>`).join('')}</ul>`:'<p class="small">Nothing urgent. Keep it up.</p>'}
 <div class="row" style="margin-top:12px"><button class="pri" data-act="close">Got it</button><button data-act="report">Full season report</button><label class="chk" style="margin:0 0 0 auto"><input type="checkbox" data-opt="monthly" ${G.opts?.monthly!==false?'checked':''}> Monthly reports</label></div>`;
};
MOD.annual=m=>{
 const y=m.y;const fy=G.fy.find(f=>f.y===y)||G.fy[G.fy.length-1];if(!fy)return null;const prev=G.fy[G.fy.indexOf(fy)-1];
 const H=G.hist.filter(h=>h.y===y);
 const months=[];for(let i=0;i<H.length;i+=4){const c=H.slice(i,i+4);months.push(sum(c.map(h=>h.rev-h.cost)))}
 const mx=Math.max(0.1,...months.map(Math.abs));
 const chart=`<svg viewBox="0 0 ${months.length*24} 100" width="100%" height="110" preserveAspectRatio="none" aria-label="Profit by month">${months.map((v,i)=>`<rect x="${i*24+3}" y="${v>=0?50-v/mx*46:50}" width="18" height="${Math.max(1,Math.abs(v)/mx*46)}" fill="${v>=0?'var(--good)':'var(--bad)'}"/>`).join('')}<line x1="0" y1="50" x2="${months.length*24}" y2="50" stroke="var(--line)"/></svg>`;
 const yShows=G.shows.map(s=>{const hh=s.hist.filter(h=>G.hist.some(g=>g.t===h.t&&g.y===y));return [s,hh.length,sum(hh.map(h=>h.p||0)),avg(hh.map(h=>h.r))]}).filter(x=>x[1]>=3);
 yShows.sort((a,b)=>b[2]-a[2]);
 const emY=fy.em!=null?fy.em-(prev?.em??0):null;
 const bd=G.board-(fy.b0??G.board);
 const pri=[];
 if(clearance()<0.98)pri.push(`Grow your reach: ${pct(1-clearance())} of homes still can't watch you. Tour stations, and land a hit or launch news.`);
 const empty=G.sched.flat().filter(x=>!x).length/2;if(empty>4)pri.push(`Fill ${empty} empty primetime hours. Order new shows in the Writers' room.`);
 const freeDP=Object.keys(DP).filter(k=>!G.dp[k]).length;if(freeDP)pri.push(`${freeDP} weekday slots are empty. Talk shows are cheap and air five nights a week.`);
 if(!G.news&&G.year>=1986)pri.push('Consider founding a news division: nothing wins over local stations faster.');
 if(fy.profit<(fy.expect??0))pri.push(`Profit came in under the board's plan of ${fm(fy.expect)}. Cut money-losing shows and push ad revenue.`);
 const hot=Object.keys(GEN).filter(g=>genAvail(g)&&!['synd','movie','mag'].includes(g)).sort((a,b)=>trend(b)-trend(a)).slice(0,3).map(g=>GEN[g].n.toLowerCase());
 pri.push(`What audiences want right now: ${hot.join(', ')}. ${DECADES[decade()].d}`);
 const orig=G.shows.filter(s=>s.status==='air'&&s.kind!=='synd'&&s.kind!=='movie');
 return `<h2>Year in review: ${y}</h2><p class="small dim">${esc(G.net.name)} annual report to the president.</p>
 <div class="g3" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:10px">
 <div class="kpi"><span>Profit for the year</span><b class="${fy.profit>=0?'good':'bad'}">${fm(fy.profit)}</b><span class="tiny dim">${prev?'last year '+fm(prev.profit):'first year'}</span></div>
 <div class="kpi"><span>Board's plan</span><b>${fy.expect!=null?fm(fy.expect):'—'}</b><span class="tiny ${fy.profit>=(fy.expect??-1e9)?'good':'bad'}">${fy.profit>=(fy.expect??-1e9)?'beat it':'missed it'}</span></div>
 <div class="kpi"><span>Revenue / costs</span><b>${fm(fy.rev)}</b><span class="tiny dim">costs ${fm(fy.cost)}</span></div>
 <div class="kpi"><span>Clearance</span><b>${pct(fy.clr)}</b><span class="tiny dim">${prev?'was '+pct(prev.clr):'started at 32%'}</span></div>
 <div class="kpi"><span>Board confidence</span><b>${Math.round(G.board)}</b><span class="tiny ${bd>=0?'good':'bad'}">${bd>=0?'up':'down'} ${Math.abs(Math.round(bd))} this review</span></div>
 <div class="kpi"><span>Avg 18–49</span><b>${f1(fy.demo)}</b><span class="tiny dim">${prev?'was '+f1(prev.demo):''}</span></div>
 ${emY!=null?`<div class="kpi"><span>Emmys won</span><b>${emY}</b><span class="tiny dim">${G.emmys} all-time</span></div>`:''}
 ${G.dividends?`<div class="kpi"><span>Paid to parent</span><b>${fm(G.dividends)}</b><span class="tiny dim">lifetime dividends</span></div>`:''}</div>
 <h3 style="margin-top:14px">Profit by month</h3>${chart}
 ${yShows.length?`<h3>Shows of the year</h3><div class="scroll"><table class="stack"><thead><tr><th>Show</th><th class="n">Avg rating</th><th class="n">Weeks aired</th><th class="n">Year profit</th></tr></thead><tbody>${yShows.slice(0,12).map(([s,n,p,r],i)=>`<tr><td>${gdot(s.g)}${esc(s.title)}${s.status==='cancelled'?' <span class="tiny dim">(cancelled)</span>':''}</td><td class="n">${f1(r)}</td><td class="n">${n}</td><td class="n ${p>=0?'good':'bad'}">${fm(p)}</td></tr>`).join('')}</tbody></table></div>`:''}
 <h3 style="margin-top:14px">Your team's priorities for ${y+1}</h3><ul class="small">${pri.map(p=>`<li>${p}</li>`).join('')}</ul>
 ${orig.length?`<details><summary><b>Detailed report on every show on the air (${orig.length})</b></summary>${orig.map(s=>reportCard(s)).join('')}</details>`:''}
 <p style="margin-top:12px"><button class="pri" data-act="close">On to ${y+1}</button></p>`;
};

MOD.srun=m=>{
 const s=S(m.id);if(!s)return null;const cur=T(s.writerId);
 const ws=G.talent.filter(t=>t.kind==='writer'&&t.id!==s.writerId&&(t.net==='free'||(t.net==='P'&&!t.showId))).sort((a,b)=>(b.known.skill?b.skill:0.5)-(a.known.skill?a.skill:0.5)).slice(0,18);
 return `<h2>${cur?'Replace':'Hire'} the showrunner: "${esc(s.title)}"</h2>
 ${cur?`<p class="small">Current: <b>${esc(cur.name)}</b>, ${esc(cur.temper)} (${esc(TEMPERS[cur.temper])}). Writing ${cur.known.skill?stars(cur.skill):'?'}, morale ${pct(cur.morale)}, ${fm(cur.pay)}/wk.</p>`:'<p class="small warn">The show has no showrunner, so quality is slipping every week.</p>'}
 <p class="small dim">A new showrunner shifts the show's quality toward their own talent over the next season. <b>Pragmatists</b> cut costs, <b>Perfectionists</b> polish but spend, <b>Crowdpleasers</b> broaden the appeal, <b>Auteurs</b> raise critical standing but fight notes. Firing a showrunner rattles the cast${s.author?' and the original author':''}.</p>
 ${(()=>{const R=writerRecs({s},s.writerId);return R.length?`<h4>Recommended</h4><div class="pick" style="grid-template-columns:minmax(0,1fr)">${R.map(({w,why})=>`<button class="opt" style="border-color:var(--good)" data-act="srpick" data-id="${s.id}" data-t="${w.id}">${tface(w,40)}<span class="sp"><b>${esc(w.name)}</b> <span class="pill okp">Recommended</span> <span class="pill">${w.tier==='A'?'Star showrunner':w.tier==='U'?'Unproven':'Working writer'}</span><br><span class="tiny dim">${esc(w.temper)} · writing ${w.known.skill?stars(w.skill):'unknown'} · ${fm(w.net==='P'?w.pay:askPay(w))}/wk · signing fee ${fm(mandFee(w))}</span><br><span class="tiny">${esc(why.slice(0,3).join(' · '))}</span></span></button>`).join('')}</div><h4>Everyone available</h4>`:''})()}
 <div class="pick" style="grid-template-columns:minmax(0,1fr)">${ws.map(w=>`<button class="opt" data-act="srpick" data-id="${s.id}" data-t="${w.id}">${tface(w,40)}<span class="sp"><b>${esc(w.name)}</b> <span class="pill">${w.tier==='A'?'Star showrunner':w.tier==='U'?'Unproven':'Working writer'}</span>${w.net==='P'?' <span class="pill">under contract</span>':''}<br><span class="tiny dim">${esc(w.temper)} · writing ${w.known.skill?stars(w.skill):'unknown'} · ${fm(w.net==='P'?w.pay:askPay(w))}/wk · signing fee ${fm(mandFee(w))}${w.grudges.some(g=>s.cast.includes(g))?' · <span class="bad">grudge with the cast</span>':''}</span></span></button>`).join('')||'<p class="dim">No writers available right now.</p>'}</div>`;
};

function fireInfo(t){
 const s=t.showId&&S(t.showId);const i=s?s.cast.indexOf(t.id):-1;const host=s&&s.hosts.includes(t.id);
 const role=host?'Host':i===0?'Lead':i===1?'Co-lead':i>1?'Supporting':(s&&s.writerId===t.id?'Showrunner':'');
 const buy=t.pay*Math.min(t.contract||0,26)*0.5;const vet=(onShowW(t)||0)>=260;
 const hit=host?0.05:i===0?0.07:i===1?0.035:0.01;
 const foes=s?[...s.cast,...s.hosts].map(T).filter(x=>x&&x!==t&&(x.grudges.includes(t.id)||t.grudges.includes(x.id))):[];
 const cause=t.known?.scandal||t.scandal>0.75||t.morale<0.25;
 return {s,i,host,role,buy,vet,hit,foes,cause};
}
MOD.rework=m=>{
 const s=S(m.id);if(!s)return null;const talk=isTalkS(s);
 if(s.shop)return `<h2>Reworking "${esc(s.title)}"</h2><p>The writers are on it. New episodes in ${s.shop.until-G.t} week${s.shop.until-G.t===1?'':'s'}${s.status==='air'&&!talk?'; repeats air in its slot until then':''}.</p><p><button data-act="close">OK</button></p>`;
 const D=rwDiag(s);const rec=new Set(D.map(x=>x.fix));
 const keys=Object.keys(RW).filter(k=>rwAvail(s,k));
 const link=x=>x.fix==='srun'?`<button class="sm pri" data-act="srun" data-id="${s.id}">${T(s.writerId)?'Replace showrunner':'Hire a showrunner'}</button>`:x.fix==='cast'?`<button class="sm pri" data-act="addcastm" data-id="${s.id}">Add or recast</button>`:x.fix==='host'?`<button class="sm pri" data-act="tab" data-t="news">News & talk</button>`:x.fix==='move'?`<button class="sm pri" data-act="place" data-id="${s.id}" data-n="${x.n}" data-c="${x.c}">Move it there</button>`:RW[x.fix]?`<span class="pill okp">Fix below</span>`:'';
 return `<h2>Rework "${esc(s.title)}"</h2>
 <p class="small dim">${kindLabel(s)} · critics ${Math.round(s.q*100)}/100 · buzz ${stars(s.buzz)} · ${TONES[s.tone]||''}${s.last?` · last week ${f1(s.last.rating)} (${showVerdict(s)})`:''}</p>
 <h4>What the team sees</h4>${D.length?`<ul class="small" style="padding-left:18px;margin:4px 0 10px">${D.map(x=>`<li style="margin-bottom:6px">${x.t} ${link(x)}</li>`).join('')}</ul>`:'<p class="small">Nothing is badly broken. A rework would be a gamble.</p>'}
 <h4>Pick the fixes</h4><p class="tiny dim">Each fix can be used once a season. ${talk?'Changes take effect within a couple of weeks.':'While the writers work, the show keeps its slot and airs repeats.'}</p>
 <div class="pick" style="grid-template-columns:minmax(0,1fr)">${keys.map(k=>{const used=rwUsed(s,k);const f=RW[k];
  return `<label class="opt" style="cursor:${used?'default':'pointer'};${rec.has(k)?'border-color:var(--good)':''}"><input type="checkbox" id="rw-${k}" ${used?'disabled':''} ${rec.has(k)&&!used?'checked':''} style="width:20px;height:20px;flex:none"><span class="sp"><b>${f.n}</b>${rec.has(k)?' <span class="pill okp">Recommended</span>':''}${used?' <span class="pill">Used this season</span>':''}<br><span class="tiny dim">${f.d}</span><br><span class="tiny">${fm(rwCost(s,k))} · ${f.w} week${f.w>1?'s':''}</span>${k==='tone'?`<br><select id="rw-tonesel" style="margin-top:4px;max-width:260px">${Object.entries(TONES).filter(([t])=>t!==s.tone).map(([t,v])=>`<option value="${t}">${v}</option>`).join('')}</select>`:''}</span></label>`}).join('')}</div>
 <p style="margin-top:12px"><button class="pri" data-act="rwgo" data-id="${s.id}">Start the rework</button> <button class="ghost" data-act="close">Not now</button></p>`;
};
MOD.firec=m=>{
 const t=T(m.id);if(!t)return null;const F=fireInfo(t);const s=F.s;
 const fx=[];
 if(F.hit>0.03)fx.push(`Losing the ${F.role.toLowerCase()} hurts: buzz drops${F.i===0?' and the show takes a quality hit until someone new settles in':''}.`);else fx.push('A supporting player: most viewers won\'t notice.');
 if(F.vet)fx.push(`Fans love them (${tenureTxt(onShowW(t))} on the show): expect angry letters and a further buzz dip.`);
 if(t.fame>0.65)fx.push('A famous name: they will trash the network in interviews.');
 if(F.foes.length)fx.push(`${F.foes.map(x=>esc(x.name)).join(' and ')} won't miss them (morale up).`);
 const others=s?[...s.cast,...s.hosts].filter(x=>x!==t.id).length:0;
 if(others&&!F.foes.length)fx.push('The rest of the cast is rattled (morale down a little).');
 if(F.host&&s&&s.hosts.length<=1)fx.push('<span class="warn">They are the only host: the show needs a replacement before it can air well.</span>');
 return `<h2>Fire ${esc(t.name)}?</h2>
 <div class="nowair">${tface(t,40)}<div style="flex:1"><b>${esc(t.name)}</b> ${F.role?`<span class="pill">${F.role}</span>`:''}<div class="tiny">${s?`"${esc(s.title)}" · `:''}acting ${t.known.skill?stars(t.skill):'?'} · fame ${stars(t.fame)} · morale ${pct(t.morale)} · ${fm(t.pay)}/ep · contract ${t.contract} wk left</div></div></div>
 <ul class="small" style="padding-left:18px;margin:8px 0">${fx.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="pick">
 <button class="opt" data-act="firego" data-id="${t.id}" data-how="buy" style="border-color:var(--bad)"><span><b class="bad">Fire and write them off the show</b><br><span class="tiny dim">Buy out the contract: about ${fm(F.buy)}. The character is written out.</span></span></button>
 ${F.cause?`<button class="opt" data-act="firego" data-id="${t.id}" data-how="cause"><span><b>Fire for cause</b><br><span class="tiny dim">${t.known?.scandal?'Their scandal gives us grounds':t.morale<0.25?'They have been refusing to work':'Their behavior gives us grounds'}: no buyout, but a 1-in-4 chance their lawyers sue for more.</span></span></button>`:''}
 ${s&&!F.host&&F.i>=0&&(s.kind==='scripted'||s.kind==='unscripted')?`<button class="opt" data-act="recastm" data-id="${s.id}" data-t="${t.id}"><span><b>Recast instead</b><br><span class="tiny dim">Someone new plays the same character.</span></span></button>`:''}
 ${F.host&&s?`<button class="opt" data-act="replhost" data-id="${s.id}" data-h="${t.id}"><span><b>Replace them with a new host</b><br><span class="tiny dim">Swap in someone else in one step.</span></span></button>`:''}
 </div><p style="margin-top:12px"><button class="ghost" data-act="close">Keep them</button></p>`;
};
function recastFx(i){return i===0?{buzz:0.08,q:0.025,txt:'Recasting the lead jars viewers: buzz and quality dip for a while unless the new star is a real upgrade.'}:i===1?{buzz:0.04,q:0.012,txt:'Recasting a co-lead is noticeable: a small dip in buzz.'}:{buzz:0.01,q:0,txt:'Viewers barely notice a recast supporting role.'}}
function recastModal(s,old){
 if(!old)return null;const i=s.cast.indexOf(old.id);const role=['lead','co','sup'][Math.min(i,2)];const fx=recastFx(i);
 const pseudo={g:s.g,cast:{lead:s.cast[0],co:s.cast[1],sup:s.cast[2]},tone:s.tone,propQ:null,sugg:[],tape:{},author:s.author};delete pseudo.cast[role];
 const pool=G.talent.filter(t=>t.kind==='actor'&&!s.cast.includes(t.id)&&(t.net==='free'||(t.net==='P'&&!t.showId)||t.net==='scout'||(typeof t.net==='number'&&t.contract<=12))&&!(t.noncompete>0)&&!s.addDeclined?.[t.id]&&!(s.alumni||[]).some(a=>a.id===t.id&&G.t-a.to<104));
 const list=pool.map(t=>({t,...castFit(pseudo,role,t)})).sort((a,b)=>b.v-a.v).slice(0,16);
 const sev=old.pay*Math.min(old.contract||0,22)*0.5;
 return `<h2>Recast ${ROLE_N[role]}: "${esc(s.title)}"</h2>
 <p class="small">Replacing <b>${esc(old.name)}</b> (acting ${old.known.skill?stars(old.skill):'?'}, fame ${stars(old.fame)}, on the show ${tenureTxt(onShowW(old)||0)}). The new actor plays the same character on a three-year deal.</p>
 <p class="small dim">${fx.txt} ${sev>0.005?`Buying out the rest of ${esc(old.name)}'s contract costs about ${fm(sev)}.`:''} ${old.fame>0.6?'A famous actor pushed out will talk to the press.':''}</p>
 <div class="pick" style="grid-template-columns:minmax(0,1fr)">${list.map(({t,why},k)=>`<button class="opt" data-act="addcast" data-id="${s.id}" data-t="${t.id}" data-rc="${old.id}">${tface(t,40)}<span class="sp"><b>${esc(t.name)}</b> ${k<3?'<span class="pill" style="border-color:var(--good)">Recommended</span>':''} <span class="pill">${typeof t.net==='number'?'Poach from '+G.rivals[t.net].ab:t.net==='P'||t.net==='scout'?'Yours':t.tier==='A'?'A-list':'Free agent'}</span>${t.known.skill&&t.skill>old.skill+0.1?' <span class="pill okp">Upgrade</span>':''}<br><span class="tiny dim">${esc(t.style)} · age ${t.age} · fame ${stars(t.fame)} · acting ${t.known.skill?stars(t.skill):'?'} · ${fm(t.pay*(typeof t.net==='number'?1.4:1))}/ep</span><br><span class="tiny">${why.slice(0,3).join(' · ')}</span></span></button>`).join('')||'<p class="dim">Nobody available.</p>'}</div>`;
}
MOD.addcast=m=>{
 const s=S(m.id);if(!s)return null;
 if(m.rc)return recastModal(s,T(m.rc));
 const pseudo={g:s.g,cast:{lead:s.cast[0],co:s.cast[1],sup:s.cast[2]},tone:s.tone,propQ:null,sugg:[],tape:{},author:s.author};
 const pool=G.talent.filter(t=>t.kind==='actor'&&!s.cast.includes(t.id)&&(t.net==='free'||(t.net==='P'&&!t.showId)||t.net==='scout'||(typeof t.net==='number'&&t.contract<=12))&&!(t.noncompete>0)&&!s.addDeclined?.[t.id]&&!(s.alumni||[]).some(a=>a.id===t.id&&G.t-a.to<104));
 const list=pool.map(t=>({t,...castFit({...pseudo,cast:{lead:s.cast[0],co:s.cast[1]}},'sup',t)})).sort((a,b)=>b.v-a.v).slice(0,16);
 return `<h2>Add a cast member: "${esc(s.title)}"</h2><p class="small dim">They join as a series regular on a three-year deal. ${s.cast.length?'Current cast: '+s.cast.map(T).filter(Boolean).map(t=>esc(t.name)).join(', ')+'.':'The show has no cast right now!'} If they outshine the lead, you can promote them later.</p>
 <div class="pick" style="grid-template-columns:minmax(0,1fr)">${list.map(({t,why},i)=>`<button class="opt" data-act="addcast" data-id="${s.id}" data-t="${t.id}">${tface(t,40)}<span class="sp"><b>${esc(t.name)}</b> ${i<3?'<span class="pill" style="border-color:var(--good)">Recommended</span>':''} <span class="pill">${typeof t.net==='number'?'Poach from '+G.rivals[t.net].ab:t.net==='P'||t.net==='scout'?'Yours':t.tier==='A'?'A-list':'Free agent'}</span><br><span class="tiny dim">${esc(t.style)} · age ${t.age} · fame ${stars(t.fame)} · acting ${t.known.skill?stars(t.skill):'?'} · ${fm(t.pay*(typeof t.net==='number'?1.4:1))}/ep</span><br><span class="tiny">${why.slice(0,3).join(' · ')}</span></span></button>`).join('')||'<p class="dim">Nobody available.</p>'}</div>`;
};

MOD.planm=m=>{
 const {n,c}=m;const cur=G.sched[n][c]&&S(G.sched[n][c]);const out=cur?(cur.kind==='tvm'?G.t+Math.max(0,cur.eps-cur.aired):runOutT(cur)):G.t;const t=Math.max(out??G.t,G.t+1);
 const pl=plansFor(n,c);
 const cand=G.shows.filter(s=>s.status==='ready'&&eligibleGrid(c).includes(s)&&!(s.kind==='tvm'&&s.aired>=s.eps)).map(s=>({s,r:phaseEst(s,n,c,t)})).sort((a,b)=>b.r-a.r);
 return `<h2>What takes over ${NIGHTS[n]} ${CELLS[c]}?</h2>
 <p class="small">${cur?`<b>${esc(cur.title)}</b> ${cur.aired>=cur.eps?'is already out of new episodes and airing repeats.':`has ${cur.eps-cur.aired} new episode${cur.eps-cur.aired>1?'s':''} left, running out around <b>${tToLabel(t)}</b> (${tToPhase(t).n}).`}`:'This slot is open.'}</p>
 ${pl.length?`<p class="small">Already planned: ${pl.map((p,i)=>`<b>${esc(S(p.id)?.title||'?')}</b> <button class="sm ghost" data-act="unplan" data-n="${n}" data-c="${c}" data-i="${i}">Cancel</button>`).join(' then ')}</p>`:''}
 ${cand.length?`<h4>Ready shows, best fit first</h4><div class="pick">${cand.map(({s,r},i)=>`<button class="opt" data-act="planset" data-id="${s.id}" data-n="${n}" data-c="${c}"><span><b>${esc(s.title)}</b>${i===0?' <span class="pill okp">Best fit</span>':''}<br><span class="tiny dim">${kindLabel(s)}${s.log?' · '+esc(s.log):''}</span></span><span class="tiny">est. ${f1(r)}</span></button>`).join('')}</div>
 <p class="tiny dim">It moves in the week ${cur&&cur.aired<cur.eps?esc(cur.title)+' runs out':'after you plan it'}. ${cur?esc(cur.title)+' goes back to the shelf, where you can renew it later.':''}</p>`:'<p class="small dim">No ready shows fit this slot. Order something in the Writers\' room, or buy a TV movie or reruns.</p>'}
 ${cur&&(cur.kind==='scripted'||cur.kind==='unscripted')&&cur.owned?`<h4>Or keep it going</h4><p class="small">Order more episodes of <b>${esc(cur.title)}</b> so it doesn't fall into repeats.</p><div class="row">${(G.year<2010?[6,13]:[4,8]).map(k=>`<button data-act="moreeps" data-id="${cur.id}" data-k="${k}">+${k} episodes</button>`).join('')}</div>`:''}
 <p style="margin-top:12px"><button class="ghost" data-act="close">Close</button></p>`;
};

// ================= CELEBRITY & REALITY DESK =================
function celebDesk(){
 refreshCelebs();
 const C=G.talent.filter(t=>t.net==='celeb');
 const F=G.famOffers?.list||[];
 return `<div class="card" style="margin-top:14px"><h3>Celebrity & reality deals</h3><button class="sm" style="float:right" data-act="talkrev">Talk & reality review</button><p class="tiny dim">Stunt deals: lure a famous name into hosting a talk show, or build a reality show around a family. Agents rotate who's available every few weeks.</p>
 <h4>Celebrities taking meetings</h4><div class="pick">${C.map(t=>{const T0=CELEB_T[t.celeb.type];const ac=celebAccept(t);return `<div class="opt" style="cursor:default">${tface(t,44)}<span style="flex:1"><b>${esc(t.name)}</b> <span class="pill">${esc(T0.n)}</span><br><span class="tiny">${esc(t.celeb.label)} · age ${t.age} · fame ${stars(t.fame)}</span><br><span class="tiny dim">${T0.d}</span><br><span class="tiny">Signing fee ${fm(t.celeb.fee)} + ${fm(t.pay)}/wk · talk ability unknown until you tape a test · chance they say yes: ${ac>0.7?'good':ac>0.4?'fair':'long shot'}</span>
  <div class="row" style="gap:4px;margin-top:4px"><button class="sm pri" data-act="celebsign" data-t="${t.id}" data-f="late">Offer a late-night show</button><button class="sm" data-act="celebsign" data-t="${t.id}" data-f="daytalk">Offer a daytime show</button></div></span></div>`}).join('')}</div>
 <h4 style="margin-top:12px">Reality: families willing to be filmed</h4>${G.year<1989?'<p class="small dim">Reality TV hasn\'t been invented yet. Check back around 1989.</p>':`<div class="pick">${F.map((f,i)=>`<div class="opt" style="cursor:default"><span style="flex:1"><b>"${esc(f.title)}"</b> <span class="pill">${esc(f.type)}</span><br><span class="tiny dim">${esc(f.d)}</span><br><span class="tiny">The family: ${f.members.map(m=>`${esc(m.name.split(' ')[0])} (${esc(m.rel)})`).join(', ')}</span><br><span class="tiny">Star power ${stars(f.appeal)} · ${f.edge>=50?'edgy':'family-friendly'} · fee ${fm(f.fee)}</span>
  <div class="row" style="gap:4px;margin-top:4px"><button class="sm pri" data-act="famorder" data-i="${i}">Order ${G.year<2008?13:10} episodes</button></div></span></div>`).join('')}</div>${G.year<2000?'<p class="tiny dim">Family docusoaps don\'t really take off until the 2000s, so expect modest ratings for now.</p>':''}`}
 </div>`;
}
{const _news=TABV.news;TABV.news=()=>_news()+celebDesk()}

// ================= YEARLY TALK & REALITY REVIEW =================
MOD.talkrev=m=>{
 const L=G.shows.filter(s=>s.status==='air'&&((s.kind==='talk'||s.kind==='news')&&s.hosts?.length||s.family));
 if(!L.length)return `<h2>Talk & reality review</h2><p class="small dim">No talk shows or reality families on the air.</p><p><button data-act="close">Close</button></p>`;
 return `<h2>Talk & reality review: ${m.y||G.year}</h2><p class="small dim">Once a year research grades every host and family: how much viewers like them, how the group works together, and whether the drama level matches what audiences want right now (about ${Math.round(dramaApp(false)*100)}/100 for talk in ${G.year}).</p>
 ${L.map(s=>{const o=G.last?.dp?Object.entries(G.dp).find(([k,v])=>v===s.id):null;const rr=o&&G.last.dp[o[0]];
  if(s.family)return `<div class="card" style="margin-top:10px"><h3>${esc(s.title)}</h3>${talkBox(s)}${s.family.mood<0.35?'<p class="small warn">The family is unhappy. Ease off the drama or expect demands.</p>':''}</div>`;
  const R=talkReviewData(s);
  return `<div class="card" style="margin-top:10px"><h3>${esc(s.title)} <span class="tiny dim">${esc(FMT[s.fmt]?.n||'')} · season ${s.season}${rr?` · ${f1(rr.rating)} rating`:''}</span></h3>
  ${talkBox(s)}
  <h4>Team recommendations</h4><ul>${R.recs.map(r=>`<li class="small">${r.t} ${r.b}</li>`).join('')}</ul></div>`}).join('')}
 <p style="margin-top:12px"><button class="pri" data-act="close">Done</button></p>`;
};

// ================= SHOW DETAILS: summary strip, team take, slot bar, audience =================
function showStrip(s){
 const o=s.last;const st=seasonStats(s);
 const cell=(l,v,c='')=>`<div class="sst"><span class="tiny dim">${l}</span><b class="${c}">${v}</b></div>`;
 if(!o&&!st.n)return `<div class="sstrip">${cell('Status',s.status==='ready'?'Ready to air':s.status==='air'?'On the air':esc(s.status))}${cell('Episodes',s.kind==='synd'?'Library':`${s.aired}/${s.eps}`)}${cell('Critics',s.aired?Math.round(s.q*100)+'/100':'Not reviewed')}${cell('Buzz',stars(s.buzz))}</div><p class="tiny dim">Numbers appear after its first week on the air.</p>`;
 const pw=o?(o.rev||0)-(o.cost||0):st.pw;
 return `<div class="sstrip">${cell('Last week',o?f1(o.rating)+' rating':'—')}${cell('Share',o?Math.round(o.share*100)+'%':'—')}${cell('18–49',o?f1(o.demo):'—')}${cell('Profit/wk',fm(pw),pw>=0?'good':'bad')}${cell('Season P&L',fm(st.profit),st.profit>=0?'good':'bad')}${cell('Verdict',showVerdict(s)||'—')}</div>`;
}
function showRecs(s){
 if(s.status!=='air'||!s.last||s.kind==='synd'||s.kind==='movie')return '';
 let R;try{R=teamRec(s)}catch(e){return ''}
 if(!R)return '';
 return `<div class="hint"><b>Team's take: ${esc(R.label||'')}</b>${R.why?.length?`<ul style="margin:4px 0 0;padding-left:18px">${R.why.slice(0,4).map(w=>`<li class="small">${w}</li>`).join('')}</ul>`:''}${R.cast?.length?`<div class="tiny" style="margin-top:4px">${R.cast.slice(0,3).map(c=>typeof c==='string'?c:(c.t||'')).join(' · ')}</div>`:''}</div>`;
}
function showSlotBar(s,m){
 const btn=[];let where='';
 if(m.n!=null){where=`${NIGHTS[m.n]} ${CELLS[m.c]}`;btn.push(`<button class="sm" data-act="pick" data-n="${m.n}" data-c="${m.c}">Change what airs here</button>`)}
 else if(m.k){where=`${DP[m.k].n} · ${DP[m.k].time}`;btn.push(`<button class="sm" data-act="pickdp" data-k="${m.k}">Change what airs here</button>`)}
 else if(s.status==='air')where=showSlot(s);
 if(s.status==='air'){btn.push(`<button class="sm ghost" data-act="unair" data-id="${s.id}">Take off the air</button>`)}
 if(s.status==='ready'&&!talkishS(s)){const a=slotAdvice(s,1,true)[0];if(a)btn.push(`<button class="sm pri" data-act="place" data-id="${s.id}" data-n="${a.n}" data-c="${a.c}">Put it on ${slotName(a)}</button>`)}
 if(s.status==='ready'&&talkishS(s)&&FMT[s.fmt]?.dp){const ks=Object.keys(DP).filter(k=>DP[k].slot===FMT[s.fmt].dp);btn.push(...ks.map(k=>`<button class="sm ${G.dp[k]?'ghost':'pri'}" data-act="placedp" data-id="${s.id}" data-k="${k}">${DP[k].time}${G.dp[k]?' (taken)':''}</button>`))}
 if((s.kind==='scripted'||s.kind==='unscripted')&&s.owned&&s.status!=='cancelled'&&s.status!=='done')btn.push(m.askCancel?`<span class="small warn">Cancel for good?</span><button class="sm" style="border-color:var(--bad)" data-act="cancel" data-id="${s.id}">Yes, cancel it</button><button class="sm ghost" data-act="cancelask" data-v="0">No</button>`:`<button class="sm ghost" data-act="cancelask" data-v="1">Cancel show</button>`);
 return `<div class="slotbar"><span class="small">${where?`<b>${esc(where)}</b>`:s.status==='ready'?'<span class="warn">Not on the air</span>':esc(s.status)}</span><span class="sp"></span>${btn.join('')}</div>`;
}
const talkishS=s=>s.kind==='talk'||s.kind==='news';
function showDemo(s){
 const o=s.last;if(!o)return '';
 const yp=o.rating>0?o.demo/o.rating:0;
 const rows=[['Total viewers (rating)',f1(o.rating),Math.min(1,o.rating/20)],['Adults 18–49',f1(o.demo),Math.min(1,o.demo/10)],['Share of homes watching TV',Math.round(o.share*100)+'%',o.share],['Young-skewing',yp>0.55?'Very young':yp>0.42?'Young':yp>0.3?'Mixed':'Older',Math.min(1,yp*1.6)],['Upscale homes',o.ups!=null?Math.round(o.ups*100)+'%':'—',o.ups||0]];
 if(G.year>=2003&&o.l7)rows.push(['Live + 7 days (DVR)',f1(o.l7),Math.min(1,o.l7/20)]);
 return `<h4>Who's watching (last week)</h4><div class="hl">${rows.map(([l,v,b])=>`<div class="hlr"><span class="small">${l}</span>${bar(b,'var(--sup)')}<span class="tiny">${v}</span></div>`).join('')}</div>`;
}
