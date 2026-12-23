// ================= AUCTIONS =================
function spawnAuction(type){
 type=type||pick(['book','book','play','format','synd','movie','book','play']);
 const boom=1+Math.max(0,G.year-2012)*0.22;let prop,value;
 if(type==='synd'){const g=pick(['famcom','workcom','cop','legal','med']);const y2=G.year-ri(1,4);
  prop={type,g:'synd',og:g,title:genTitle(g)+' ('+(y2-ri(5,9))+'–'+y2+')',q:rnd(0.45,0.82),broad:rnd(0.5,0.82),label:'Off-network syndication rights to a proven hit'};
  value=rnd(2,6.5)*costInf()*(0.5+prop.q);}
 else if(type==='movie'){const n=ri(14,24);
  prop={type,g:'movie',title:pick(['Studio blockbuster package','Classic film vault','Action & thriller bundle','Award-winner package','Family films collection'])+` (${n} films)`,q:rnd(0.45,0.82),broad:rnd(0.5,0.82),eps:n,label:'Theatrical movie package'};
  value=rnd(2.2,6)*costInf()*(G.year>2004?0.55:1);}
 else{prop=mkProp(type,'auction');value=(type==='book'?rnd(0.7,2.6):type==='play'?rnd(0.5,2):rnd(0.4,1.6))*costInf()*boom*(0.6+prop.buzz)*(0.6+prop.q*0.6)}
 const mode=type==='synd'||type==='movie'?'open':pick(['blind','open']);
 const bidders=[...G.rivals.map(r=>({n:r.name,ab:r.ab,max:value*rnd(0.6,1.35)*r.aggr})),...CABLE.filter(c=>G.year>=c.from&&type!=='synd').map(c=>({n:c.n,ab:'cable',max:value*rnd(0.5,1.3)*c.mult}))];
 G.auctions.push({id:uid('a'),prop,mode,value,min:+(value*0.45).toFixed(2),ends:G.t+ri(2,4),bidders,cur:0,lead:null,playerBid:0,log:[],out:false});
}
function authorPref(a){return (a.prop.type==='book'||a.prop.type==='play')?1+(G.prestige-40)/300:1}
function winAuction(a,price){
 G.cash-=price;G.auctions=G.auctions.filter(x=>x!==a);
 const p=a.prop;
 if(p.type==='synd'){const s=mkShow({title:'Reruns: '+p.title,g:'synd',kind:'synd',q:p.q,broad:p.broad,eps:9999,costBase:0.02,owned:false});s.license=G.t+156;s.og=p.og}
 else if(p.type==='movie'){mkShow({title:p.title,g:'movie',kind:'movie',q:p.q,broad:p.broad,eps:p.eps,costBase:0.03,owned:false})}
 else{p.optioned=true;G.props.push(p)}
 press('Broadcast Ledger',`${G.net.name} wins the bidding for "${p.title}" at ${fm(price)}`);
 mail('Acquisitions','You won "'+p.title+'"',`Final price ${fm(price)}. ${p.type==='synd'||p.type==='movie'?'It is on your shelf, ready to schedule.':'It is in your optioned properties: develop it from Acquisitions.'}`);
}
function loseAuction(a,winner,price){
 G.auctions=G.auctions.filter(x=>x!==a);
 const cable=winner.ab==='cable';
 press(cable?'The Coast Wire':'Broadcast Ledger',`${winner.n} ${cable?'outbids the broadcast networks':'wins the bidding war'} for "${a.prop.title}" (${fm(price)})`);
 if(cable&&G.year>=2013&&!G.flags.streamAuction){G.flags.streamAuction=1;mail('Acquisitions','Streamers are writing blank checks','Tech-backed streamers just paid far above any network valuation. Book and play options are heading into the tens of millions.')}
}
function closeBlind(a){
 const top=a.bidders.map(b=>({b,bid:b.max*rnd(0.82,1)})).sort((x,y)=>y.bid-x.bid)[0];
 const mine=a.playerBid*authorPref(a);
 if(a.playerBid>0&&(!top||mine>top.bid)){winAuction(a,a.playerBid);mail('Acquisitions','Sealed bids opened: you won','Your sealed bid of '+fm(a.playerBid)+' beat '+(top?top.b.n+"'s "+fm(top.bid):'nobody')+'.')}
 else{if(a.playerBid>0)mail('Acquisitions','Sealed bids opened: outbid',`${top.b.n} bid ${fm(top.bid)} against your ${fm(a.playerBid)}${authorPref(a)>1.02?' (the author liked our prestige, but not enough)':''}.`);loseAuction(a,top?top.b:{n:'A rival',ab:''},top?top.bid:a.min)}
}
function tickAuctions(){
 for(const a of [...G.auctions]){
  if(a.ends<=G.t){
   if(a.mode==='blind')closeBlind(a);
   else{const top=[...a.bidders].sort((x,y)=>y.max-x.max)[0];loseAuction(a,top,Math.max(a.min,a.cur||top.max*0.8))}
  }
 }
 if(G.auctions.length<5&&chance(0.38))spawnAuction();
 // slush offers expire
 G.props=G.props.filter(p=>p.optioned||p.exp>G.t);
}
// open auction room: player raises
function auctionStep(a,act){
 if(act==='enter'){a.cur=a.min;const op=a.bidders.filter(b=>b.max>=a.min).sort((x,y)=>y.max-x.max)[0];a.lead=op?op.n:null;a.log=[op?`${op.n} opens at ${fm(a.min)}`:'No opening bids. The floor is yours.'];a.inRoom=true;return}
 if(act==='drop'){
  if(a.lead&&a.lead!=='you'){const b=a.bidders.find(x=>x.n===a.lead);loseAuction(a,b,a.cur);a.done='lost'}
  else{G.auctions=G.auctions.filter(x=>x!==a);a.done='walked'}
  return;
 }
 if(act==='raise'){
  const next=+(a.cur*(a.lead?1.12:1)).toFixed(2);
  if(next>G.cash+40){toast('The board won\'t approve a bid that large');return}
  a.cur=next;a.lead='you';a.log.push(`You bid ${fm(next)}`);
  const eff=next*authorPref(a);
  const willing=a.bidders.filter(b=>b.max>=eff*1.06&&chance(0.7));
  if(willing.length){const b=pick(willing);a.cur=+(next*rnd(1.05,1.14)).toFixed(2);a.lead=b.n;a.log.push(`${b.n} raises to ${fm(a.cur)}`)}
  else{a.log.push('Going once… going twice… sold!');winAuction(a,next);a.done='won'}
 }
}

// ================= DEVELOPMENT =================
function mkPitch(p,w){
 const g=p.g;const unproven=w.tier==='U';
 let script=unproven?clamp(rnd(0.1,1)*0.62+w.skill*0.38):clamp(0.32+w.skill*0.42+rnd(0,0.24));
 if(w.temper==='Auteur'&&p.tone==='prestige')script+=0.05;
 if(w.temper==='Crowdpleaser'&&p.tone==='broad')script+=0.04;
 if(G.player.style==='visionary')script+=0.03;
 const flaws=shuffle([...FLAWS]).slice(0,ri(unproven?1:0,2)).map(f=>({...f,known:chance(unproven?0.45:0.7)}));
 const broad=clamp((p.tone==='broad'?0.68:p.tone==='soapy'?0.6:0.45)+rnd(-0.1,0.1)+(w.temper==='Crowdpleaser'?0.06:0));
 const free=G.talent.filter(t=>t.kind==='actor'&&(t.net==='free'||t.net==='P')&&!t.showId);
 return {id:uid('pi'),title:genTitle(g),log:(LOG[g]?cap(pick(LOG[g])):'A fresh take on '+GEN[g].n.toLowerCase())+'.',script:clamp(script),flaws,broad,
  youth:clamp(GEN[g].youth+rnd(-0.1,0.1)),edge:clamp(GEN[g].edge+(p.tone==='prestige'?18:p.tone==='soapy'?14:-12)+rnd(-8,8),0,100),rep:ri(8,45)+(G.flags.inclusive?15:0),
  sugg:shuffle(free).slice(0,2).map(t=>t.id),buzz:unproven?0.05:0.15+w.fame*0.15,...audPitch(p,g)};
}
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
function audPitch(p,g){
 const k=p.audk&&p.audk!=='gen'?p.audk:null;if(!k)return {auth:0.5};
 const fam=GEN[g]?.fam==='com'||g==='anim'?'com':'dra';const L=AUD_LOG[k]?.[fam];
 const o={auth:p.voice==='staff'?rnd(0.18,0.5):rnd(0.62,0.95),rep:ri(70,95),youth:clamp(GEN[g].youth+AUD[k].youth+rnd(-0.08,0.08))};
 if(L)o.log=cap(pick(L))+'.';
 return o;
}
function rolesFor(p){if(p.g==='reality'||p.g==='game')return ['host'];if(p.g==='variety')return ['host','sup'];return ['lead','co','sup']}
const ROLE_N={lead:'Lead',co:'Co-lead',sup:'Supporting',host:'Host'};
function tickDevelopment(){
 for(const p of G.projects){
  if(p.until>G.t)continue;
  if(p.stage==='writing'){
   const w=T(p.writerId);const n=w&&w.tier!=='U'?3:ri(2,3);
   p.pitches=Array.from({length:n},()=>mkPitch(p,w||mkTalent('writer','U')));p.stage='pitches';
   mail("Writers' room",`${w?w.name:'Your writers'} are back with ${n} pitches`,`The ${GEN[p.g].n.toLowerCase()} mandate (${esc(p.hook)}) is ready. Open the Writers' room to hear the pitches.`,true);
  }else if(p.stage==='script'){p.stage='casting';mail("Writers' room",`Script locked: "${p.title}"`,`The ${p.fmt==='series'?'pilot':'teleplay'} script is done (script score ${Math.round(p.script*100)}). Time to cast it.`)}
  else if(p.stage==='shooting'){
   if(p.fmt==='series')makeTest(p);
   else finishMovie(p);
  }
 }
}
function projQuality(p){
 const w=T(p.writerId);const cast=rolesFor(p).map(r=>T(p.cast[r])).filter(Boolean);
 const ck=cast.length?avg(cast.map(t=>p.g==='reality'||p.g==='game'?t.warmth*0.5+t.comedy*0.3+t.fame*0.2:(['famcom','workcom','anim'].includes(p.g)?t.skill*0.5+t.comedy*0.5:t.skill))):0.3;
 const actors=cast.filter(t=>t.kind==='actor');
 const ch=actors.length>1?avg(pairs(actors).map(([a,b])=>chem(a,b))):0;
 let q=p.script*0.45+(w?w.skill:0.4)*0.18+ck*0.25+(ch+1)/2*0.1+TIERS[p.tier].q;
 if(p.propQ)q+=(p.fid-0.5)*0.12*p.propQ+(p.propQ-0.5)*0.1*p.fid;
 if(w&&w.temper==='Auteur'&&p.tone==='prestige')q+=0.04;
 if(w&&w.temper==='Perfectionist')q+=0.03;
 if(w)q-=Math.max(0,0.5-w.morale)*0.12;
 for(const f of p.flaws)q+=f.fx.q||0;
 for(const n of p.notes)q+=(NOTES.find(x=>x.id===n)?.fx.q)||0;
 q+=p.qAdj||0;
 if(p.flaws.some(f=>f.fx.castdep))q+=(ck-0.6)*0.15;
 return clamp(q*(p.pot||1)+rnd(-0.04,0.04),0.05,0.99);
}
function makeTest(p){
 p.qTrue=projQuality(p);
 const cast=rolesFor(p).map(r=>T(p.cast[r])).filter(Boolean);
 const lik=avg(cast.map(t=>t.fame*0.4+t.warmth*0.3+t.skill*0.3))||0.4;
 const noise=()=>rnd(-12,12);
 const sc={overall:clamp(Math.round(100*(0.5*p.qTrue+0.3*p.broad+0.2*lik)+noise()),5,99),pacing:clamp(Math.round(100*p.qTrue+noise()),5,99),tone:clamp(Math.round(100*(p.broad*0.6+p.qTrue*0.4)+noise()),5,99),cast:clamp(Math.round(100*lik+noise()),5,99),concept:clamp(Math.round(100*(p.script*0.7+p.buzz*0.3)+noise()),5,99)};
 const notes=[];
 const lead=T(p.cast.lead)||T(p.cast.host),co=T(p.cast.co),sup=T(p.cast.sup);
 if(sup&&co&&sup.skill+sup.fame*0.3>co.skill+co.fame*0.3)notes.push(`Audiences love ${sup.name} way more than the co-lead: "give them more scenes."`);
 if(lead&&co){const c=chem(lead,co);notes.push(c>0.25?`${lead.name} and ${co.name} crackle together: the room lit up.`:c<-0.2?`${lead.name} and ${co.name} feel like strangers; their scenes drag.`:`Mixed feelings on the ${lead.name.split(' ')[0]}/${co.name.split(' ')[0]} pairing.`)}
 notes.push(pick(['Women 25–34 scored it 20 points higher than men 18–24.','Loved the first act, hated the ending.','"Too slow in the middle", but the same group asked for more character moments.','Older viewers found it confusing; younger viewers found it predictable.','Several viewers said they would "definitely watch next week".','The dial dipped every time the B-plot came on.']));
 if(p.edge>55)notes.push('A third of the room called it "too much for network TV"; the rest said it was the only thing that felt new.');
 for(const f of p.flaws){if(!f.known){f.known=true;notes.push('Focus group exposed a hidden flaw: '+f.t.toLowerCase()+'.')}}
 p.test={sc,notes};p.stage='tested';
 mail('Research department',`Test screening results: "${p.title}"`,`Overall score ${sc.overall}/100. Open the Writers' room for the full focus-group report and your order decision.`,true);
}
function finishMovie(p){
 const q=projQuality(p);
 const s=mkShow({log:p.log,hook:p.hook,aud:p.audk,auth:p.auth,title:p.title,g:'tvm',kind:'tvm',tone:p.tone,q,broad:p.broad,youth:p.youth,edge:p.edge,rep:p.rep,buzz:p.buzz+(p.fmt==='mini'?0.1:0),cast:rolesFor(p).map(r=>p.cast[r]).filter(Boolean),writerId:p.writerId,author:p.author,tier:p.tier,eps:p.fmt==='mini'?2:1,costBase:0,tvmType:p.tvmType,backdoor:p.fmt==='backdoor',mini:p.fmt==='mini'});
 s.prodPaid=true;s.srcG=p.srcG||p.g;s.proj={g:p.srcG||p.g,tone:p.tone,script:p.script,flaws:p.flaws,notes:p.notes,tier:p.tier,writerId:p.writerId,propQ:p.propQ,fid:p.fid};
 for(const id of s.cast){const t=T(id);if(t&&t.deal!=='holding'){t.net='free';t.showId=null}}
 G.projects=G.projects.filter(x=>x!==p);
 mail('Movies & specials',`In the can: "${p.title}"`,`Your ${p.fmt==='mini'?'two-night miniseries':p.fmt==='backdoor'?'backdoor pilot movie':'TV movie'} is finished and sitting in the vault. Schedule it in a two-hour primetime block, ideally during sweeps.`);
}
function orderSeries(p,eps){
 const cast=rolesFor(p).map(r=>p.cast[r]).filter(Boolean);
 const g=p.g;const kind=UNSCRIPTED.includes(g)?'unscripted':'scripted';
 let cm=1,buzz=p.buzz,edge=p.edge,youth=p.youth,broad=p.broad,rep=p.rep,fatigue=0;
 for(const f of p.flaws){cm*=f.fx.cost||1;if(f.fx.fatigue)fatigue=0.6}
 if(G.player.style==='visionary')cm*=1.1;
 const s=mkShow({log:p.log,hook:p.hook,aud:p.audk,auth:p.auth,title:p.title,g,kind,tone:p.tone,q:p.qTrue,broad,youth,edge,rep,buzz:buzz+(p.test?p.test.sc.overall/400:0),cast,writerId:p.writerId,author:p.author,tier:p.tier,eps,costBase:GEN[g].cost,costMult:cm,fatigue,notes:p.notes,epsynd:p.notes.includes('episodic')});
 for(const id of cast){const t=T(id);if(!t)continue;t.net='P';t.deal='series';t.showId=s.id;t.contract=t.tier==='U'?312:t.tier==='C'?208:t.tier==='B'?156:ri(52,104)}
 const w=T(p.writerId);if(w){w.net='P';w.deal='series';w.showId=s.id;w.contract=Math.max(w.contract,156)}
 G.projects=G.projects.filter(x=>x!==p);
 press('Broadcast Ledger',`${G.net.name} orders ${eps} episodes of "${p.title}"`);
 return s;
}
function shootCost(p){
 const base=(p.fmt==='series'?GEN[p.g].cost*2.2:p.fmt==='mini'?GEN.tvm.cost*3.6:p.fmt==='backdoor'?GEN.tvm.cost*2.6:GEN.tvm.cost*2.1)*TIERS[p.tier].m*costInf()*(G.player.style==='visionary'?1.1:1);
 let m=1;for(const f of p.flaws)m*=f.fx.cost||1;for(const n of p.notes)m*=NOTES.find(x=>x.id===n)?.fx.cost||1;
 const castFees=sum(rolesFor(p).map(r=>T(p.cast[r])).filter(Boolean).map(t=>t.pay*(p.fmt==='series'?1:3)));
 return base*m+castFees;
}

// ================= SCOUTING =================
function tickScouting(){
 for(const sc of G.scouts){
  if(!sc.task||sc.until>G.t)continue;
  const k=sc.task;sc.task=null;const n=ri(2,3);const found=[];
  for(let i=0;i<n;i++){
   let t;const good=sc.skill*0.3;
   if(k==='theater')t=mkTalent('actor','U',{skill:clamp(rnd(0.35,0.95)+good*0.3),comedy:rnd(0.1,0.55),ego:-0.15,style:pick(['Classically trained','Method actor','Character actor']),src:k});
   else if(k==='comedy')t=mkTalent(chance(0.5)?'host':'actor','U',{comedy:clamp(rnd(0.55,0.98)),skill:rnd(0.3,0.8),scandal:0.15,style:'Improv comic',arch:pick(['Pop-culture comedian','Sardonic satirist']),src:k});
   else if(k==='local')t=mkTalent('anchor','U',{cred:clamp(rnd(0.45,0.95)+good*0.2),warmth:rnd(0.45,0.95),fame:rnd(0.05,0.2),arch:pick(['Serious journalist','Warm veteran','Relatable parent']),src:k});
   else t=mkTalent(chance(0.5)?'actor':'host','U',{fame:rnd(0.25,0.5),skill:rnd(0.15,0.6),scandal:0.3,ego:0.2,style:'Teen idol',arch:'Provocative firebrand',src:k});
   t.age=k==='viral'?ri(19,27):t.age;t.youthful=true;
   t.net='scout';t.scoutT=G.t;t.pay=askPay(t);mkTraits(t);found.push(t);
  }
  mail('Talent scouting',`${sc.name} is back from ${groundName(k).toLowerCase()}`,`Found ${n} prospects: ${found.map(t=>esc(t.name)).join(', ')}. Screen-test them before rivals get tipped off.`);
 }
 for(const e of G.execs){
  if(!e.task||e.until>G.t)continue;
  const k=e.task;e.task=null;const n=ri(2,3);const got=[];
  for(let i=0;i<n;i++){const p=mkProp(SLUSH[k].kind,'slush');p.cost=rnd(0.03,0.15)*costInf();p.exp=G.t+8;
   p.hint=clamp(p.q*p.pot+(R()-0.5)*(1-e.eye)*0.9);G.props.push(p);got.push(p)}
  mail('Creative development',`${e.name} dug through ${SLUSH[k].n.toLowerCase()}`,`${n} finds worth an option: ${got.map(p=>'"'+esc(p.title)+'"').join(', ')}. Options expire in 8 weeks.`);
 }
 // prospects expire / poach
 for(const t of G.talent.filter(t=>t.net==='scout')){
  if(t.tested&&!t.poachAsked&&G.t-t.tested>=3){t.poachAsked=1;decide('poach',{id:t.id})}
  else if(G.t-t.scoutT>12){t.net=chance(0.5)?ri(0,2):'free';t.contract=ri(52,150)}
 }
}

// ================= AFFILIATES =================
function edgeOver(){
 const ids=Object.keys(airedCells());if(!ids.length)return 0;
 return Math.max(0,avg(ids.map(id=>S(id)?.edge||0))/100-era('prog')*0.9);
}
function tickAffiliates(res){
 const perf=(res.avgRel-0.18)*20;
 const nights=G.sched.filter(n=>n.filter(Boolean).length>=4).length;
 const newsB=G.news?0.35+G.news.bureaus*0.12+G.cred/250:0;
 const evening=G.dp.access&&S(G.dp.access)?.fmt==='evening'?0.45:0;
 const hit=Object.keys(res.shows).some(id=>res.shows[id].rel>0.27)?0.6:0;
 const eo=edgeOver();const dip=G.player.style==='diplomat'?1.25:1;
 for(const m of G.markets){
  if(m.cl<1){
   let d=(perf*0.6+newsB+evening+nights*0.05+hit-m.cons*eo*3+(G.prestige-30)/200+rnd(-0.6,0.6))*dip*0.7;
   if(G.rivals.length&&G.year>=1993&&G.year<=1996)d+=0.15; // switch frenzy
   m.interest=clamp(m.interest+d,0,100);
   if(m.interest>=72&&chance(0.12)){
    if(m.group){m.cl=Math.min(1,m.cl+0.1);m.interest-=25;mail('Affiliate relations',`More stations sign in the ${m.n}`,`Another wave of local stations joins ${esc(G.net.name)}. Clearance there is now ${pct(m.cl)}.`)}
    else{m.cl=1;m.trust=55;mail('Affiliate relations',`${m.n} station switches to ${esc(G.net.name)}`,`A ${m.n} station is ditching its old affiliation to carry our lineup. National clearance: ${pct(clearance())}.`);press('Broadcast Ledger',`${m.n} station defects to upstart ${G.net.name}`)}
   }
  }
  if(m.cl>0&&!m.oo){
   const hrs=G.sched.flat().filter(Boolean).length/2;
   m.trust=clamp(m.trust+(perf*0.25+newsB*0.5+Math.min(hrs,15)*0.02-0.12-m.cons*eo*2+rnd(-0.4,0.4))*dip,0,100);
   if(m.trust<15&&chance(0.06)&&!G.decisions.some(d=>d.key==='affThreat'&&d.ctx.m===m.n))decide('affThreat',{m:m.n});
  }
  if(m.cd>0)m.cd--;
 }
}

// ================= TALENT =================
function tickTalent(res){
 for(const t of G.talent){
  if(t.noncompete)t.noncompete--;
  if(typeof t.net==='number'){t.contract--;if(t.contract<=0){t.net='free';t.contract=0}}
  if(t.net!=='P')continue;
  t.tenure++;
  if(t.contract>0)t.contract--;
  const s=t.showId&&S(t.showId);
  if(s&&t.onShowId!==s.id){t.onShowT=t.onShowId===undefined?Math.max(s.createdT??G.t,G.t-(t.tenure||0)):G.t;t.onShowId=s.id}
  if(!s&&t.onShowId){t.onShowId=null}
  let target=0.7;
  if(s&&s.last&&s.last.t===G.t){target+=((s.last.rel||0)-0.18)*1.2;if(s.notes.length&&t.kind==='writer')target-=0.06*s.notes.length}
  if(t.deal==='holding')target-=0.05+(G.t-(t.signT||0))/600;
  t.morale=clamp(t.morale+(target-t.morale)*(G.player.style==='counter'?0.03:0.06));
  // breakout fame
  if(s&&s.last&&s.last.t===G.t&&(s.last.rel||0)>0.24&&t.kind!=='writer'){
   t.fame=clamp(t.fame+0.004+t.skill*0.012*(G.player.style==='showman'?1.3:1));
   if(t.fame0<0.4&&t.fame>0.58&&!t.heldOut&&s.status==='air'&&(t.kind==='actor')){t.heldOut=1;decide('holdout',{id:t.id,s:s.id})}
  }
  if(t.deal==='holding'&&t.contract<=0){t.net='free';t.deal=null;mail('Business affairs',`Holding deal expired: ${t.name}`,'We never found a show for them. Their agent is taking meetings elsewhere.')}
  if(t.deal==='series'&&t.contract===0&&s&&s.status==='air'&&!t.renegAsked){t.renegAsked=1;decide('contract',{id:t.id})}
  // scandal roll
  if(s&&s.status==='air'&&chance(t.scandal*0.0045*(G.player.style==='showman'?1.4:1))){decide('scandal',{id:t.id,s:s.id});t.scandal=clamp(t.scandal-0.2)}
 }
}

// ================= SHOWS =================
function archiveSeason(s){if(!s.ss?.n)return;(s.past||(s.past=[])).push({season:s.season,y:G.year,r:s.ss.r/s.ss.n,d:s.ss.d/s.ss.n,profit:s.ss.profit,n:s.ss.n,cast:(s.kind==='talk'||s.kind==='news'?s.hosts:s.cast).length});if(s.past.length>40)s.past.shift()}
function tickShows(res){
 const cells=airedCells();
 for(const s of G.shows){
  if(s.status==='air'&&(s.kind==='scripted'||s.kind==='unscripted')&&!s.writerId)s.q=clamp(s.q-0.004);
  if(s.last&&s.last.t===G.t){
   const target=clamp(0.12+(s.last.rel||0)*1.2+s.q*0.15);
   s.buzz=clamp(s.buzz+(target-s.buzz)*(G.player.style==='showman'?0.12:0.08));
  }else s.buzz=clamp(s.buzz*0.985);
  // TV movies come off the schedule once aired
  if(s.kind==='tvm'&&s.aired>=s.eps&&cells[s.id]&&s.last&&s.last.t===G.t&&s.last.isNew){
   unschedule(s.id);s.status='ready';
   const o=s.last;
   press('Broadcast Ledger',`"${s.title}" draws a ${f1(o.rating)} rating${o.rel>0.27?', a sweeps triumph':''} for ${G.net.name}`);
   if(s.tvmType==='truecrime'&&G.prestige>5)G.prestige-=1;
   if(!s.tvmRes)s.tvmRes={rating:o.rating,demo:o.demo,share:o.share,rel:o.rel};
   if(s.backdoor&&!s.bdAsked){s.bdAsked=1;decide('backdoor',{s:s.id,demo:o.demo,share:o.share,rel:o.rel})}
   else if(!s.backdoor&&!s.spun&&!s.soAsked&&(o.rel??0)>0.22&&s.tvmType!=='musical'){s.soAsked=1;decide('spinoff',{s:s.id,demo:o.demo,share:o.share,rel:o.rel})}
  }
  if(s.license&&s.license<=G.t&&s.status!=='done'){unschedule(s.id);for(const k in G.dp)if(G.dp[k]===s.id)G.dp[k]=null;s.status='done';mail('Acquisitions',`License expired: ${s.title}`,'The syndication rights have run out.')}
  if(s.kind==='movie'&&s.aired>=s.eps&&!s.vaultNote){s.vaultNote=1;mail('Programming',`${s.title}: every film has aired`,'From here on we are airing repeats of the package. Ratings will sag.')}
 }
}
function unschedule(id){for(let n=0;n<7;n++)for(let c=0;c<6;c++)if(G.sched[n][c]===id)G.sched[n][c]=null;const s=S(id);if(s&&s.status==='air'&&!Object.values(G.dp).includes(id))s.status='ready'}

// ================= RIVALS =================
function tickRivals(res){
 for(const r of G.rivals){
  for(let n=0;n<7;n++)for(let h=0;h<3;h++){const x=r.grid[n][h];x.pull=clamp(x.pull+rnd(-0.6,0.55),30,85)}
  for(const k in r.dp)r.dp[k]=clamp(r.dp[k]+rnd(-0.4,0.4),30,85);
 }
 // counter-programming against our hits
 for(const id in res.shows){const o=res.shows[id];if(o.rel>0.3&&chance(0.12)){const r=pick(G.rivals);const x=r.grid[o.n][o.c>>1];x.pull=clamp(x.pull+4,30,88);press('Broadcast Ledger',`${r.ab} moves "${x.title}" to fight ${G.net.name}'s ${S(id).title}`)}}
}
function refreshRivals(){
 for(const r of G.rivals){
  for(let n=0;n<7;n++)for(let h=0;h<3;h++){const x=r.grid[n][h];x.age++;if(x.age>4)x.pull-=rnd(1,4);
   if(x.pull<52||x.age>8||chance(0.12)){r.grid[n][h]=mkRivalShow();r.grid[n][h].pull=rnd(44,76)}}
 }
}

// ================= CALENDAR =================
function projectedDemo(){
 const clr=clearance();let u=0,d=0;
 for(let n=0;n<7;n++)for(let c=0;c<6;c++){const s=G.sched[n][c]&&S(G.sched[n][c]);if(!s)continue;
  const was=s._new;s._new=true;const p=showPull(s,c);s._new=was;
  const h=c>>1;const cm=compete(p,G.rivals.map(r=>r.grid[n][h].pull),era('hut')*NIGHT_HUT[n]*HOUR_HUT[h]);
  d+=soldDemo(s,demoOf(s,cm.rating*clr));u++}
 return u?d/u:0;
}
function tickCalendar(res){
 const w=G.week;
 const sw=inSweeps(w);
 if(sw&&w===sw[0]){G.sweeps={n:sw[2],start:G.t,d:[]};mail('Research department',`${sw[2]} sweeps begin`,'For four weeks local stations set their ad rates off our numbers and advertisers decide whether to renew. Stunt your shows from the Schedule tab and air your best TV movies.')}
 if(G.sweeps&&res.units){G.sweeps.d.push(res.fin.D)}
 if(sw&&w===sw[1]&&G.sweeps){
  const d=avg(G.sweeps.d);const prev=G.sweepsLog.length?G.sweepsLog[G.sweepsLog.length-1].d:d*0.9;
  const ch=prev?(d-prev)/prev:0;G.sweepsLog.push({n:sw[2],y:G.year,d,ch});if(G.sweepsLog.length>24)G.sweepsLog.shift();
  const delta=clamp(ch*30,-8,8);G.adConf=clamp(G.adConf+delta,0,100);
  for(const m of G.markets)if(m.cl>0)m.trust=clamp(m.trust+delta,0,100);
  mail('Research department',`${sw[2]} sweeps final: ${f1(d)} in 18–49`,`${ch>=0?'Up':'Down'} ${Math.abs(Math.round(ch*100))}% from the last sweeps. Advertiser confidence ${delta>=0?'rises':'falls'} to ${Math.round(G.adConf)}; affiliates ${delta>=0?'are pleased':'are grumbling'}.`);
  press('Broadcast Ledger',`${G.net.name} ${ch>=0?'climbs':'slips'} in ${sw[2]} sweeps`);
  G.sweeps=null;
 }
 if(w===20){decide('renewals',{});decide('upfront',{})}
 if(w===37)emmys();
 if(w===38){
  refreshRivals();
  for(const s of G.shows)if((s.kind==='talk'||s.kind==='news')&&s.status!=='cancelled'&&s.status!=='done'&&s.ss.n){archiveSeason(s);s.season++;s.ss={r:0,d:0,n:0,profit:0};s.succAsked=0}
  if(G.makegood>1){const owed=G.makegood*(G.last?.fin.D||1)*AD_BASE*adInf()*0.6;G.cash-=owed;mail('Ad sales',`Unpaid make-goods settled: ${fm(owed)}`,'We ran out of inventory to make good on last season\'s guarantees, so advertisers got cash back.');G.makegood=0}
  G.scatter=rnd(0.85,1.25);
  press('Broadcast Ledger',`Fall season ${G.year} premieres; ${G.rivals.map(r=>r.ab).join(', ')} unveil new lineups`);
 }
 if(w===8||w===34)G.scatter=clamp(G.scatter+rnd(-0.15,0.15),0.75,1.35);
 if(w===52){boardReview();queueReport({k:'annual',y:G.year});queueTalkReview()}
 if(w%13===0)prune();
 if(w===45&&G.year%2===0)decide('breaking',{kind:G.year%4===0?'election':'midterm'});
}
function emmys(){
 const steal=G.year>=2000?0.3+Math.min(0.3,(G.year-2000)*0.02):0; // cable & streaming dominate prestige categories
 const elig=G.shows.filter(s=>s.ss.n>0&&s.status!=='cancelled'&&s.q>0.5);
 const score=(s,k)=>s.q*(s.tone==='prestige'?1.12:s.tone==='soapy'?0.9:1)+G.prestige/1500+s.rep/600*era('prog')+rnd(-0.06,0.06);
 const cats=[['Outstanding drama series',s=>s.kind==='scripted'&&GEN[s.g].fam==='dra'],['Outstanding comedy series',s=>s.kind==='scripted'&&GEN[s.g].fam==='com'],['Outstanding TV movie or miniseries',s=>s.kind==='tvm'],['Outstanding reality competition',s=>s.g==='reality']];
 let noms=0,wins=0;const lines=[];
 for(const [n,f] of cats){
  if(n.includes('reality')&&G.year<2003)continue;
  const mine=elig.filter(f).map(s=>({s,v:score(s)})).sort((a,b)=>b.v-a.v).slice(0,2);
  const field=Array.from({length:6},()=>rnd(0.72,1.0)+steal*0.25*(n.includes('drama')||n.includes('movie')?1:0.5));
  for(const m of mine){
   const rank=field.filter(v=>v>m.v).length;
   if(rank<5){noms++;if(rank===0){wins++;m.s.buzz=clamp(m.s.buzz+0.15);lines.push(`<b>WIN</b> ${n}: "${esc(m.s.title)}"`)}else lines.push(`Nominated, ${n.toLowerCase()}: "${esc(m.s.title)}"`)}
  }
 }
 const actors=elig.filter(s=>s.kind==='scripted'||s.kind==='tvm').flatMap(s=>s.cast.slice(0,2).map(id=>[T(id),s])).filter(([t])=>t).map(([t,s])=>({t,s,v:t.skill*0.8+s.q*0.25+rnd(-0.08,0.08)})).sort((a,b)=>b.v-a.v).slice(0,3);
 for(const a of actors){const field=Array.from({length:6},()=>rnd(0.78,1.02)+steal*0.15);const rank=field.filter(v=>v>a.v).length;
  if(rank<5){noms++;if(rank===0){wins++;a.t.fame=clamp(a.t.fame+0.08);a.t.morale=clamp(a.t.morale+0.15);lines.push(`<b>WIN</b> Lead performance: ${esc(a.t.name)}, "${esc(a.s.title)}"`)}else lines.push(`Nominated, lead performance: ${esc(a.t.name)}`)}}
 if(G.news&&G.news.mandate<40&&G.cred>55&&chance(0.4)){G.peabodys++;G.prestige+=3;lines.push('<b>Peabody Award</b> for our news division\'s investigative reporting')}
 G.emmys+=wins;G.prestige=clamp(G.prestige+wins*4+noms*0.5,0,100);
 mail('Awards desk',`Emmy night: ${noms} nominations, ${wins} wins`,lines.length?lines.join('<br>'):(steal?'Cable and streaming dramas swept the major categories again. ':'')+'Nothing for us this year.');
 press('The Coast Wire',wins?`${G.net.name} takes home ${wins} Emmy${wins>1?'s':''}`:(steal>0.3?'Cable and streaming dominate the Emmys; broadcast shut out':`Emmys: ${pick(G.rivals).ab} dominates`));
}
function queueReport(r){if(!G.repQ)G.repQ=[];G.repQ=G.repQ.filter(x=>!(x.k==='monthly'&&r.k==='monthly'));G.repQ.push(r)}
function boardReview(){
 const yrs=G.year-1985;const fy=G.yearFin;const profit=fy.rev-fy.cost;const b0=G.board;
 const plan=(-80+Math.min(yrs,8)*20)*costInf()*((1-era('other'))/0.85+0.25)/1.25;
 const lastP=G.fy.length?G.fy[G.fy.length-1].profit:-Infinity;
 const lastO=G.fy.length?G.fy[G.fy.length-1].other??era('other'):era('other');
 const expect=Math.max(plan,lastP>0?lastP*0.88*(1-era('other'))/(1-lastO):plan); // the parent company wants growth every year
 const last=G.fy[G.fy.length-1];
 const clrGain=clearance()-(last?last.clr:0.29);
 let d=clamp((profit-expect)/Math.max(25*costInf(),Math.abs(expect)*0.06),-15,15)+(profit>0?2:0)+clrGain*60+(G.prestige-(last?last.prestige:G.prestige))*0.3;
 if(G.cash<0)d-=8;
 const hrs=G.sched.flat().filter(Boolean).length/2;if(G.year>=1986&&hrs<10){d-=(10-hrs)*1.2;mail('Board chair','We are a network, not a movie channel',`The board expects a real primetime schedule. We program only ${hrs} hours a week.`)}
 G.board=clamp(G.board+d,0,100);
 annualMe(d);
 G.fy.push({b0,expect,em:G.emmys,pk:G.peabodys,y:G.year,other:era('other'),rev:fy.rev,cost:fy.cost,profit,clr:clearance(),board:G.board,prestige:G.prestige,demo:avg(G.hist.slice(-52).map(h=>h.demo))});
 const chair=G.flags.chair||(G.flags.chair=pick(FIRST)+' '+pick(LAST));
 mail('Board chair '+chair,`Annual review ${G.year}: confidence ${d>=0?'up':'down'} ${Math.abs(Math.round(d))}`,`Revenue ${fm(fy.rev)}, costs ${fm(fy.cost)}, ${profit>=0?'profit':'loss'} of ${fm(Math.abs(profit))} against a plan of ${fm(expect)}. Clearance is ${pct(clearance())}. Board confidence now ${Math.round(G.board)}/100. ${G.board<25?'<b>Several directors are asking whether you are the right person for this job.</b>':G.board>75?'The board is delighted.':''}`,G.board<25);
 G.yearFin={rev:0,cost:0};
 // the parent conglomerate sweeps surplus cash upstream
 const reserve=200*costInf();
 if(G.cash>reserve){const div=(G.cash-reserve)*0.85;G.cash-=div;G.dividends=(G.dividends||0)+div;mail('Parent company treasury',`Dividend upstreamed: ${fm(div)}`,`Corporate swept ${fm(div)} of surplus cash to the parent company, leaving a ${fm(reserve)} operating reserve. Lifetime dividends: ${fm(G.dividends)}.`)}
}
function prune(){
 // retire dead shows and the surplus free-agent pool so saves stay small
 const vault=G.shows.filter(s=>s.kind==='tvm'&&s.aired>=s.eps&&s.status!=='air').sort((a,b)=>b.createdT-a.createdT);
 const dropS=new Set(vault.slice(10).map(s=>s.id));
 for(const s of G.shows){if((s.status==='cancelled'||s.status==='done')&&!(s.owned&&!s.synd&&s.totalEps>=88)&&G.t-(s.endT??(s.endT=G.t))>26)dropS.add(s.id)}
 for(const s of G.shows)if(dropS.has(s.id))for(const id of [...s.cast,...s.hosts]){const t=T(id);if(t&&t.showId===s.id){t.showId=null;if(t.net==='P'&&t.deal==='series'){t.net='free';t.deal=null}}}
 G.shows=G.shows.filter(s=>!dropS.has(s.id));
 const inUse=new Set();for(const s of G.shows){s.cast.forEach(x=>inUse.add(x));s.hosts.forEach(x=>inUse.add(x));if(s.writerId)inUse.add(s.writerId)}for(const p of G.projects){Object.values(p.cast).forEach(x=>inUse.add(x));if(p.writerId)inUse.add(p.writerId)}
 const free=G.talent.filter(t=>t.net==='free'&&!inUse.has(t.id)&&t.kind!=='writer').sort((a,b)=>b.fame+b.skill*0.3-(a.fame+a.skill*0.3));
 const drop=new Set(free.slice(170).map(t=>t.id));
 if(drop.size)G.talent=G.talent.filter(t=>!drop.has(t.id));
}
// keep a healthy pool of writers available to hire: stars, working writers and unproven new voices
function ensureWriters(){
 const avail=G.talent.filter(t=>t.kind==='writer'&&(t.net==='free'||(t.net==='P'&&!t.showId)));
 const want={A:4,B:6,U:5};
 for(const tier of ['A','B','U']){let have=avail.filter(t=>t.tier===tier).length;while(have<want[tier]){mkTalent('writer',tier,tier==='A'?{skill:rnd(0.7,0.93)}:tier==='B'?{skill:rnd(0.45,0.75)}:{});have++}}
 // trim the oldest surplus free writers so the list stays readable
 const free=G.talent.filter(t=>t.kind==='writer'&&t.net==='free').sort((a,b)=>b.skill-a.skill);
 if(free.length>30){const drop=new Set(free.slice(30).map(t=>t.id));G.talent=G.talent.filter(t=>!drop.has(t.id))}
}
function newYear(){resetTalkYear();
 annualEmp();audAwards();if(typeof G.player.age==='number')G.player.age++;
 for(const t of G.talent){t.age++;if(t.age>72&&chance(0.4)){if(t.net==='P'){mail('Business affairs',`${t.name} retires`,'After a long career, they are hanging it up.');const s=t.showId&&S(t.showId);if(s){s.cast=s.cast.filter(x=>x!==t.id);s.hosts=s.hosts.filter(x=>x!==t.id)}}t.net='gone'}}
 G.talent=G.talent.filter(t=>t.net!=='gone'||t.showId);

 for(let i=0;i<4;i++)mkTalent('actor','U');
 for(let i=0;i<3;i++)mkTalent('actor',pick(['B','C']));
 mkTalent('writer',pick(['B','U']));mkTalent('host',pick(['B','C']));mkTalent('anchor','C');
 if(chance(0.5))mkTalent('actor','A');
 if(chance(0.4))mkTalent('writer','A',{skill:rnd(0.7,0.92)});
 for(const t of G.talent)if(t.net==='free'||typeof t.net==='number')t.pay=askPay(t)*(typeof t.net==='number'?1:1);
 const dc=decade();if(!G.seen[dc]){G.seen[dc]=1;const D=DECADES[dc];mail('Head of Research',`A new era: ${D.n}`,D.d,true);press('The Coast Wire',`The ${dc}s: ${D.n}`)}
}

// ================= BOARD / GAME OVER =================
function softenBoard(b0){if(b0!=null&&G.board<b0)G.board=clamp(b0+(G.board-b0)*diff().board,0,100)}
function tickBoard(res){
 const ci=costInf();
 if(G.cash<-60*ci*diff().credit){G.debtWeeks=(G.debtWeeks||0)+1;G.board=clamp(G.board-1.5,0,100);if(G.debtWeeks===1)mail('Board of Directors','We are past our credit line','The network is deep in the red. Cut costs or raise revenue immediately.',true)}
 else G.debtWeeks=0;
 if(G.cash<5&&(G.flags.calls||0)<diff().calls&&!G.decisions.some(d=>d.key==='capital'))decide('capital',{});
 if(G.stream){G.stream.subs=Math.max(0,G.stream.subs+G.stream.subs*rnd(0.002,0.012)+G.shows.filter(s=>s.owned&&s.totalEps>20).length*0.4-(G.year>2022?G.stream.subs*0.004:0))}
 G.prestige=clamp(G.prestige-(G.prestige-25)*0.003,0,100);G.cred=clamp(G.cred,0,100);G.adConf=clamp(G.adConf,0,100);
 softenBoard(G._b0);
 if(G.board<=0)G.over={why:'fired',t:G.t};
 else if(G.cash<-200*ci*diff().credit||G.debtWeeks>26)G.over={why:'bankrupt',t:G.t};
 else if(G.year>=2030)G.over={why:'retired',t:G.t};
}

// ================= RANDOM EVENTS =================
function tickRandom(res){
 const pend=()=>G.decisions.length;
 let n=0;const add=(k,c)=>{if(n<2&&pend()<7){decide(k,c);n++}};
 const onAir=G.shows.filter(s=>s.status==='air');
 for(const s of onAir){
  const cast=s.cast.map(T).filter(Boolean);
  for(const t of [...cast,...s.hosts.map(T).filter(Boolean)]){const yrs=(G.t-(t.onShowT??G.t))/52;if(yrs<4||(t.departAsked&&G.t-t.departAsked<52))continue;const p=0.002+(yrs-4)*0.0015+(t.kind==='actor'&&t.fame>0.75&&G.year<2010?0.002:0)+(t.morale<0.45?0.003:0)+(t.age>64?0.004:0);if(chance(p)){t.departAsked=G.t;add('depart',{s:s.id,id:t.id});break}}
  if(cast.length>1&&s.kind==='scripted'&&chance(0.035)){const bad=pairs(cast).find(([a,b])=>chem(a,b)<-0.25);if(bad)add('feud',{s:s.id,a:bad[0].id,b:bad[1].id})}
  if(s.writerId&&s.notes.length&&T(s.writerId)&&T(s.writerId).morale<0.45&&chance(0.08))add('walk',{s:s.id});
  if(s.edge>era('prog')*100+8&&chance(0.03))add('sponsor',{s:s.id});
  if((s.edge>58||s.tabloid)&&chance(0.014*(G.year>=2004&&G.year<=2007?3:1)))add('fcc',{s:s.id});
  if(s.edge>50&&chance(0.02))add('affComplaint',{s:s.id});
  if((s.fmt==='late'||s.fmt==='daytalk')&&chance(0.05))add('booking',{s:s.id});
  if(s.kind==='talk'&&!s.succAsked&&chance(0.03)){const h=s.hosts.map(T).find(h=>h&&(h.age>=60||h.tenure>=470));if(h){s.succAsked=1;add('succession',{s:s.id,h:h.id})}}
  if(G.year>=1997&&s.writerId&&T(s.writerId)?.skill>0.7&&s.last&&(s.last.rel||0)>0.2&&chance(0.012))add('cablePoach',{s:s.id});
 }
 if(chance(0.03))add('breaking',{kind:pick(['hurricane','crisis','disaster','trial','scandal','space'])});
 if(chance(0.025))add('headline',{});
 if(G.year>=1987&&G.year<=2002&&res.avgRel>0.2&&clearance()<0.92&&chance(0.012))add('groupSwitch',{});
 if(chance(0.008))add('guild',{});
 // overdue decisions resolve themselves
 for(const d of [...G.decisions]){if(!d.block&&G.t-d.t>=3){mail(d.from||'Office of the President',d.title+' (no response)','You never answered, so your staff went with: '+d.choices[d.def??d.choices.length-1].l+'.');resolveDecision(d.id,d.def??d.choices.length-1)}}
}

// ================= TIMELINE =================
const TIMELINE=[
 [1985,30,'tl_vcr'],[1987,12,'tl_fairness'],[1988,10,'tl_strike88'],[1989,30,'tl_rep89'],[1990,5,'tl_cable'],[1991,4,'tl_gulf'],[1992,20,'tl_singlemom'],
 [1994,22,'tl_switch'],[1995,30,'tl_finsyn'],[1996,8,'tl_telecom'],[1997,15,'tl_comingout'],[1997,40,'tl_vchip'],[1999,33,'tl_millionaire'],[2001,37,'tl_911'],
 [2002,10,'tl_dvr'],[2004,6,'tl_indecency'],[2005,40,'tl_web'],[2007,45,'tl_strike07'],[2008,40,'tl_recession'],[2010,15,'tl_social'],[2012,14,'tl_library'],
 [2014,8,'tl_diversity'],[2015,30,'tl_peaktv'],[2017,42,'tl_metoo'],[2019,20,'tl_streamwar'],[2020,12,'tl_pandemic'],[2020,24,'tl_copshows'],[2022,30,'tl_backlash'],[2023,19,'tl_strike23'],[2024,30,'tl_live'],
];
function tickTimeline(){for(const [y,w,k] of TIMELINE)if(G.year===y&&G.week===w&&!G.seen[k]){G.seen[k]=1;decide(k,{})}}

// ================= ADVANCE =================
function advanceWeek(){
 if(G.over)return;
 if(G.decisions.some(d=>d.block))return;
 G._b0=G.board;G.t++;G.week++;if(G.week>52){G.week=1;G.year++;newYear()}
 tickTimeline();
 tickDevelopment();
 tickScouting();
 tickAuctions();
 const res=simulateWeek();
 tickAffiliates(res);
 tickTalent(res);
 tickShows(res);
 tickPlan();
 tickTalk();
 if(G.t%4===0)ensureWriters();
 tickRivals(res);
 tickCalendar(res);
 tickRandom(res);
 tickRework();tickSyndNotice();
 tickAud();
 tickBoard(res);
 tickMe();
 weeklyPress(res);
 if(G.t%4===0&&G.week!==52&&G.opts?.monthly!==false&&G.hist.length>=2)queueReport({k:'monthly',a:G.t-4,b:G.t});
 if(G.strike&&G.strike.until===G.t){mail('Business affairs','The strike is over','Production resumes next week.');G.strike=null}
}
function weeklyPress(res){
 const ids=Object.keys(res.shows);if(!ids.length)return;
 if(chance(0.35)){const id=pick(ids),s=S(id),o=res.shows[id];
  press('Broadcast Ledger',o.rel>0.27?`"${s.title}" is a bona fide hit for ${G.net.name}: ${f1(o.rating)} rating, ${f1(o.demo)} in 18–49`:o.rel<0.1?`"${s.title}" sinks to a ${f1(o.rating)}; cancellation watch begins`:`"${s.title}" holds steady at ${f1(o.rating)}`)}
 if(chance(0.2))press('Madison Ave Weekly',G.scatter>1.1?'Scatter market is hot: buyers paying premiums for late inventory':G.scatter<0.9?'Soft scatter market: networks discount unsold spots':`Buyers eye ${G.net.name}'s ${salesMetric()} delivery`);
}
