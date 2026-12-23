
// ================= TALK SHOW DEPTH: drama dial, host likability, panel dynamics =================
const DRAMA_LV=[[0,'Calm & friendly','Warm, no fights. Advertisers love it; can feel sleepy.'],[35,'Lively debate','Spirited disagreement. The safe middle.'],[65,'Fireworks','Producers stoke fights and confrontations. Buzz and clips, but sponsors and serious hosts squirm.']];
function dramaLabel(d){return d>=65?'Fireworks':d>=35?'Lively debate':'Calm & friendly'}
// how much audiences want conflict right now (0..1)
function dramaApp(news){const a=lerpK([0.35,0.5,0.72,0.74,0.55,0.62,0.7,0.66,0.6],yearF());return news?a*0.45:a}
function talkDefaults(s){if(s.drama==null)s.drama=s.tabloid?72:s.kind==='news'?12:s.fmt==='late'?30:s.fmt==='daytalk'?45:s.family?55:25;if(!s.hl)s.hl={};if(!s.hlY)s.hlY={}}
function dramaFx(s){
 if(s.drama==null)return 1;const d=s.drama/100;
 if(s.kind==='news')return 1-Math.max(0,d-0.35)*0.4;
 const app=dramaApp(false);
 return 1+(d-0.35)*(app-0.45)*0.5-Math.max(0,d-app-0.2)*0.15;
}
function famPull(s){if(!s.family)return 1;const F=s.family;const ml=avg(F.members.map(m=>m.like))||0.5;return 0.8+F.appeal*0.35+ml*0.25+(s.family.fresh>G.t?0.12:0)}
function celebPull(s){
 const H=(s.hosts||[]).map(T).filter(t=>t&&t.celeb);if(!H.length)return 1;let m=1;
 for(const h of H){const age=G.t-(h.onShowT??G.t);
  if(h.celeb.type==='alist')m*=1+0.2*Math.max(0,1-age/40);
  if(h.celeb.type==='washed')m*=1+(h.celeb.comeback?0.15:0.08);
  if(h.celeb.type==='spouse')m*=1+0.14*Math.max(0.3,1-age/52)*(0.6+(s.drama||40)/100);
  if(h.celeb.type==='influencer')m*=1+0.1*era('stream');
 }
 return m;
}
// likability of one host on one show, 0..1
function hostLikeRaw(s,h){
 const H=s.hosts.map(T).filter(Boolean);const f=FMT[s.fmt]||FMT.daytalk;
 const others=H.filter(o=>o!==h);const ch=others.length?avg(others.map(o=>chem(h,o))):0.1;
 const d=(s.drama??40)/100;
 let v=0.32*f.skill(h)+0.24*h.warmth+0.14*h.fame+0.15*(ch+1)/2+0.1*h.morale+(hash(h.id+'like')-0.5)*0.12;
 if(h.arch==='Provocative firebrand')v+=(d-0.45)*0.25-(h.warmth<0.4?0.06:0);
 if(h.arch==='Warm veteran'||h.arch==='Relatable parent')v+=(0.45-d)*0.12;
 if(h.celeb?.type==='spouse')v+=(d-0.5)*0.15;
 if(h.celeb?.type==='washed'&&h.celeb.comeback)v+=0.08;
 if(h.known?.scandal&&h.scandal>0.5)v-=0.08;
 return clamp(v,0.03,0.98);
}
function dynamics(s){
 const H=s.hosts.map(T).filter(Boolean);if(H.length<2)return null;
 const P=pairs(H).map(([a,b])=>({a,b,c:chem(a,b)}));
 const ch=avg(P.map(p=>p.c));const div=new Set(H.map(h=>h.arch)).size/H.length;const d=(s.drama??40)/100;
 const fire=P.filter(p=>p.c<-0.15).length/P.length;
 // feuding pairs read as entertaining when drama is high and the era wants it
 const sc=clamp(0.5+ch*0.45+(div-0.75)*0.3+fire*(d-0.5)*0.5*(dramaApp(s.kind==='news')+0.3),0,1);
 const best=[...P].sort((x,y)=>y.c-x.c)[0],worst=[...P].sort((x,y)=>x.c-y.c)[0];
 return {sc,ch,div,best,worst,fire,label:sc>=0.72?'Electric':sc>=0.56?'Comfortable':sc>=0.4?'Awkward':'Toxic'};
}
function tickTalk(){
 for(const s of G.shows){
  if(s.status!=='air')continue;
  const isT=s.kind==='talk'||s.kind==='news';
  if(isT&&s.hosts?.length){talkDefaults(s);
   for(const h of s.hosts.map(T).filter(Boolean)){const r=hostLikeRaw(s,h);s.hl[h.id]=s.hl[h.id]==null?r:s.hl[h.id]*0.9+r*0.1;if(s.hlY[h.id]==null)s.hlY[h.id]=s.hl[h.id];
    // drama and morale
    const d=s.drama/100;
    if(h.arch==='Serious journalist'||h.arch==='Warm veteran')h.morale=clamp(h.morale-Math.max(0,d-0.5)*0.008);
    if(h.arch==='Provocative firebrand')h.morale=clamp(h.morale+(d-0.4)*0.005);
   }
   if(s.drama>65&&!s.tabloid)G.adConf=clamp(G.adConf-0.06,0,100);
   const H=s.hosts.map(T).filter(Boolean);
   if(H.length>1){
    const P=pairs(H).map(([a,b])=>({a,b,c:chem(a,b)})).sort((x,y)=>x.c-y.c);const w=P[0];
    const heat=(s.drama/100)*0.05+(w.c<-0.1?0.025:0);
    if(chance(heat))decide('onairFight',{s:s.id,a:w.a.id,b:w.b.id});
    else if(w.c<-0.15&&chance(0.02))decide('hostLeak',{s:s.id,a:w.a.id,b:w.b.id});
    const top=[...H].sort((x,y)=>(s.hl[y.id]||0)-(s.hl[x.id]||0))[0];
    if(top!==H[0]&&(s.hl[top.id]||0)>(s.hl[H[0].id]||0)+0.12&&!top.faveAsked&&chance(0.02)){top.faveAsked=G.t;decide('fanFave',{s:s.id,h:top.id})}
   }
   const fb=H.find(h=>h.arch==='Provocative firebrand'||h.celeb?.type==='spouse');
   if(fb&&chance(0.008+s.drama/100*0.02))decide('hotTake',{s:s.id,h:fb.id});
   const angry=H.find(h=>h.morale<0.35&&h.ego>0.55);
   if(angry&&chance(0.04))decide('walkoff',{s:s.id,h:angry.id});
   const cel=H.find(h=>h.celeb&&!h.celeb.evt&&G.t-(h.onShowT??G.t)>10);
   if(cel&&chance(0.02)){cel.celeb.evt=1;decide(cel.celeb.type==='washed'?'comeback':'celebDiva',{s:s.id,h:cel.id})}
  }
  if(s.family){talkDefaults(s);const F=s.family;
   for(const m of F.members){m.like=clamp(m.like*0.97+(m.base+(m.role==='Wildcard'?(s.drama-50)/300:0))*0.03)}
   F.mood=clamp(F.mood-(s.drama/100)*0.006+0.002);
   if(s._new&&chance(0.022+s.drama/100*0.025)){const k=pick(['famFight','famArrest','famSplit','famSpin','famRaise'].filter(k=>!(F.done||[]).includes(k)||k==='famFight'));if(k)decide(k,{s:s.id})}
  }
 }
}
function hostTrend(s,h){const a=s.hlY?.[h.id],b=s.hl?.[h.id];if(a==null||b==null)return 0;return b-a}
function talkReviewData(s){
 talkDefaults(s);const H=s.hosts.map(T).filter(Boolean);const dy=dynamics(s);const app=dramaApp(s.kind==='news');const recs=[];
 const rows=H.map(h=>({h,like:s.hl[h.id]??hostLikeRaw(s,h),tr:hostTrend(s,h)})).sort((a,b)=>b.like-a.like);
 const f=FMT[s.fmt];
 if(rows.length>1){const lo=rows[rows.length-1],hi=rows[0];
  if(lo.like<0.45||lo.like<hi.like-0.2)recs.push({t:`Viewers aren't warming to <b>${esc(lo.h.name)}</b> (${Math.round(lo.like*100)}/100). Time to rotate them out?`,b:`<button class="sm pri" data-act="replhost" data-id="${s.id}" data-h="${lo.h.id}">Rotate ${esc(lo.h.name.split(' ')[0])} out</button>`});
  if(hi.h.id!==s.hosts[0]&&hi.like>(rows.find(r=>r.h.id===s.hosts[0])?.like||0)+0.08)recs.push({t:`<b>${esc(hi.h.name)}</b> is the audience favorite. Give them the lead chair?`,b:`<button class="sm" data-act="hostlead" data-id="${s.id}" data-h="${hi.h.id}">Make ${esc(hi.h.name.split(' ')[0])} the lead</button>`});
 }
 for(const r of rows){const yrs=(G.t-(r.h.onShowT??G.t))/52;if(yrs>=7&&r.tr<-0.03)recs.push({t:`<b>${esc(r.h.name)}</b> has been on ${Math.floor(yrs)} years and is slipping. A graceful exit now beats a messy one later.`,b:`<button class="sm" data-act="replhost" data-id="${s.id}" data-h="${r.h.id}">Plan a successor</button>`});if(r.h.contract<=26&&r.like>0.6)recs.push({t:`Fan favorite <b>${esc(r.h.name)}</b> has ${r.h.contract} weeks left on their contract. Lock them up before a rival calls.`,b:''})}
 if(dy){const missing=ARCH.filter(a=>!H.some(h=>h.arch===a));
  if(dy.div<0.75)recs.push({t:`Two hosts play the same role, so the table feels redundant. Add a ${esc(missing[0]||'new voice')} instead.`,b:''});
  if(dy.label==='Toxic')recs.push({t:`The panel is toxic: <b>${esc(dy.worst.a.name)}</b> and <b>${esc(dy.worst.b.name)}</b> can't stand each other${s.drama>=60?', and even fight-loving viewers are tuning out':''}.`,b:`<button class="sm" data-act="replhost" data-id="${s.id}" data-h="${(s.hl[dy.worst.a.id]||0)<(s.hl[dy.worst.b.id]||0)?dy.worst.a.id:dy.worst.b.id}">Replace the less-liked one</button>`});
  if(H.length<f.seats[1])recs.push({t:`There's room for ${f.seats[1]-H.length} more seat${f.seats[1]-H.length>1?'s':''}. Missing voices: ${missing.slice(0,2).map(esc).join(', ')}.`,b:`<button class="sm" data-act="addhost" data-id="${s.id}">Add a seat</button>`});
 }
 const d=s.drama/100;
 if(s.kind!=='news'){if(d<app-0.25)recs.push({t:`Audiences right now want more fireworks than you're giving them (they're at ${Math.round(app*100)}, you're at ${s.drama}).`,b:`<button class="sm" data-act="talkdrama" data-id="${s.id}" data-v="${Math.min(100,s.drama+25)}">Turn up the drama</button>`});
  if(d>app+0.2)recs.push({t:`The fighting is more than audiences want right now, and it's costing advertiser goodwill.`,b:`<button class="sm" data-act="talkdrama" data-id="${s.id}" data-v="${Math.max(0,s.drama-25)}">Dial it down</button>`})}
 else if(d>0.4)recs.push({t:'Shouting matches are eroding the news division\'s credibility.',b:`<button class="sm" data-act="talkdrama" data-id="${s.id}" data-v="15">Calm it down</button>`});
 if(!recs.length)recs.push({t:'The team says: keep this group together. It works.',b:''});
 return {rows,dy,app,recs};
}
function talkBox(s){
 if(!(s.kind==='talk'||s.kind==='news'||s.family))return '';talkDefaults(s);
 const lv=DRAMA_LV.map(([v,n,d])=>`<button class="sm ${dramaLabel(s.drama)===n?'pri':''}" data-act="talkdrama" data-id="${s.id}" data-v="${v===0?15:v===35?45:78}" title="${d}">${n}</button>`).join('');
 const app=dramaApp(s.kind==='news');
 let h=`<h4>Producer's mandate: how much drama?</h4><div class="row" style="gap:4px">${lv}</div><p class="tiny dim">Now: <b>${dramaLabel(s.drama)}</b> (${s.drama}/100). Audiences in ${G.year} want about ${Math.round(app*100)}/100.${s.kind==='news'?' News viewers punish shouting.':''}</p>`;
 if(s.family){const F=s.family;h+=`<h4>The ${esc(F.name)} family</h4><p class="tiny dim">${esc(F.type)} · family mood ${pct(F.mood)}${F.mood<0.35?' <span class="warn">unhappy: they may quit or demand more</span>':''}</p><div class="hl">${F.members.map(m=>`<div class="hlr"><span><b>${esc(m.name)}</b> <span class="tiny dim">${esc(m.rel)} · ${esc(m.role)}</span></span>${bar(m.like,m.like>0.6?'var(--good)':m.like<0.4?'var(--bad)':'var(--sup)')}<span class="tiny">${Math.round(m.like*100)}</span></div>`).join('')}</div>${(()=>{const top=[...F.members].sort((a,b)=>b.like-a.like)[0];const r=[];if(top&&top.like>0.68)r.push(`<b>${esc(top.name)}</b> is the breakout: viewers can't get enough. Feature them more, or think about a spinoff.`);if(F.mood<0.4)r.push(`The family is fed up with how they're being edited. <button class="sm" data-act="talkdrama" data-id="${s.id}" data-v="${Math.max(0,s.drama-25)}">Ease off the drama</button>`);else if(s.drama<dramaApp(false)*100-20)r.push(`It's a bit too sweet for ${G.year} audiences. <button class="sm" data-act="talkdrama" data-id="${s.id}" data-v="${s.drama+25}">Stir things up</button>`);return r.length?`<ul>${r.map(x=>`<li class="small">${x}</li>`).join('')}</ul>`:''})()}`;return h}
 const R=talkReviewData(s);
 h+=`<h4>How viewers feel about the hosts</h4><div class="hl">${R.rows.map(r=>`<div class="hlr"><span><b>${esc(r.h.name)}</b> <span class="tiny dim">${esc(r.h.arch)}${r.h.celeb?' · '+esc(r.h.celeb.label):''}</span></span>${bar(r.like,r.like>0.62?'var(--good)':r.like<0.42?'var(--bad)':'var(--sup)')}<span class="tiny">${Math.round(r.like*100)} ${r.tr>0.02?'<span class="good">▲</span>':r.tr<-0.02?'<span class="bad">▼</span>':''}</span></div>`).join('')}</div>`;
 if(R.dy)h+=`<p class="small">Group dynamics: <b class="${R.dy.sc>=0.56?'good':R.dy.sc<0.4?'bad':''}">${R.dy.label}</b> (${Math.round(R.dy.sc*100)}/100). Best pair: ${esc(R.dy.best.a.name.split(' ')[0])} & ${esc(R.dy.best.b.name.split(' ')[0])}. ${R.dy.worst.c<-0.1?`Friction: ${esc(R.dy.worst.a.name.split(' ')[0])} vs ${esc(R.dy.worst.b.name.split(' ')[0])}.`:''}</p>`;
 return h;
}

// ================= CELEBRITY & REALITY DESK =================
const CELEB_T={
 alist:{n:'A-list star',from:1985,d:'Instant buzz and advertiser interest. Very expensive, hard to land, and may not be any good at talk.'},
 washed:{n:'Washed-up star',from:1985,d:'Cheap and hungry for a comeback. Nostalgia pulls older viewers; scandal risk is high. A hit could revive their career.'},
 spouse:{n:'Famous spouse',from:1985,d:'Married (or formerly married) to someone famous. Tabloid curiosity and drama, but polarizing.'},
 athlete:{n:'Retired athlete',from:1985,d:'Warm and recognizable, with a built-in male audience. Rarely funny.'},
 musician:{n:'Pop star',from:1985,d:'Young fans and big guest bookings. Unpredictable schedules.'},
 reality:{n:'Reality TV breakout',from:2001,d:'Cheap, loud and young-skewing. Advertisers are wary.'},
 influencer:{n:'Social media star',from:2012,d:'Huge online following that may or may not turn up on TV.'},
};
const SPOUSE_OF=['a rock legend','an NFL quarterback','a pop diva','a disgraced senator','a billionaire developer','a movie action hero','a famous TV preacher','a heavyweight champ','a country superstar','a late-night icon'];
const WASHED_FROM=['a 70s sitcom','a cancelled cop show','a teen heartthrob run','a one-hit-wonder band','a cult sci-fi series','a blockbuster in the 80s','a beloved kids\' show','a variety hour'];
const FAM_T=[
 {k:'rock',n:'Rock-star family',from:1995,appeal:0.85,edge:60,youth:0.75,d:'An aging rocker, his chaotic family and their mansion.'},
 {k:'athlete',n:'Famous athlete\'s family',from:1990,appeal:0.7,edge:35,youth:0.55,d:'Life at home with a sports legend.'},
 {k:'southern',n:'Big Southern clan',from:1990,appeal:0.72,edge:40,youth:0.5,d:'A huge, loud, loving family business down South.'},
 {k:'social',n:'Wealthy socialites',from:1995,appeal:0.78,edge:55,youth:0.65,d:'Rich, glamorous and constantly feuding.'},
 {k:'shop',n:'Small-town family business',from:1989,appeal:0.6,edge:20,youth:0.4,d:'Three generations running a quirky family shop.'},
 {k:'pageant',n:'Pageant family',from:2005,appeal:0.7,edge:50,youth:0.6,d:'A stage parent and kids chasing crowns.'},
 {k:'exwife',n:'A celebrity\'s ex-wife and kids',from:1998,appeal:0.76,edge:55,youth:0.6,d:'The ex-wife of someone famous, rebuilding in public.'},
 {k:'immig',n:'Multi-generation immigrant family',from:1995,appeal:0.62,edge:25,youth:0.5,d:'Grandparents, parents and teens balancing two cultures under one roof.'},
 {k:'big',n:'Super-sized family',from:2004,appeal:0.68,edge:25,youth:0.45,d:'Parents and a dozen kids. Heartwarming chaos.'},
];
const FAM_ROLES=[['Head of the house','Dad','m'],['Heart of the family','Mom','f'],['Wildcard','Teen',''],['Peacemaker','Sibling',''],['Breakout','Kid',''],['Matriarch','Grandma','f'],['Storyteller','Grandpa','m']];
const isFem=first=>FIRST.indexOf(first)%2===1;
const firstOf=g=>pick(FIRST.filter((_,i)=>g==='f'?i%2===1:g==='m'?i%2===0:true));
function mkCeleb(type){
 const o={src:'celeb'};
 if(type==='alist')Object.assign(o,{fame:rnd(0.85,0.98),ego:0.25,skill:rnd(0.25,0.9),comedy:rnd(0.2,0.9),arch:pick(['Pop-culture comedian','Warm veteran','Sardonic satirist'])});
 if(type==='washed')Object.assign(o,{fame:rnd(0.35,0.55),skill:rnd(0.3,0.85),scandal:0.3,warmth:rnd(0.4,0.9),age:ri(48,68),arch:pick(['Warm veteran','Sardonic satirist','Pop-culture comedian'])});
 if(type==='spouse')Object.assign(o,{fame:rnd(0.5,0.75),skill:rnd(0.15,0.65),scandal:0.2,ego:0.1,arch:pick(['Relatable parent','Provocative firebrand'])});
 if(type==='athlete')Object.assign(o,{fame:rnd(0.6,0.85),comedy:rnd(0.1,0.45),warmth:rnd(0.5,0.9),cred:rnd(0.3,0.6),arch:pick(['Warm veteran','Relatable parent'])});
 if(type==='musician')Object.assign(o,{fame:rnd(0.65,0.9),ego:0.2,scandal:0.15,age:ri(22,40),arch:'Pop-culture comedian'});
 if(type==='reality')Object.assign(o,{fame:rnd(0.4,0.65),scandal:0.3,warmth:rnd(0.3,0.8),age:ri(22,35),arch:pick(['Provocative firebrand','Pop-culture comedian'])});
 if(type==='influencer')Object.assign(o,{fame:rnd(0.35,0.6),age:ri(19,30),skill:rnd(0.1,0.7),arch:pick(['Pop-culture comedian','Relatable parent'])});
 const t=mkTalent('host','A',o);t.known.skill=false;
 if(type==='spouse'&&chance(0.75)&&!isFem(t.name.split(' ')[0]))t.name=firstOf('f')+' '+t.name.split(' ').slice(1).join(' ');
 const label=type==='spouse'?`${isFem(t.name.split(' ')[0])?pick(['Wife','Ex-wife']):pick(['Husband','Ex-husband'])} of ${pick(SPOUSE_OF)}`:type==='washed'?`Star of ${pick(WASHED_FROM)}`:CELEB_T[type].n;
 t.celeb={type,label,fee:({alist:6,washed:0.6,spouse:1.2,athlete:2,musician:3,reality:0.8,influencer:1})[type]*talentInf()*rnd(0.8,1.25)};
 t.pay=({alist:0.5,washed:0.06,spouse:0.1,athlete:0.15,musician:0.25,reality:0.06,influencer:0.08})[type]*talentInf()*rnd(0.8,1.2);
 t.net='celeb';t.celebUntil=G.t+10;
 return t;
}
function refreshCelebs(force){
 G.talent=G.talent.filter(t=>!(t.net==='celeb'&&t.celebUntil<=G.t));
 const have=G.talent.filter(t=>t.net==='celeb');
 if(have.length<3||force){const types=Object.keys(CELEB_T).filter(k=>CELEB_T[k].from<=G.year);const want=['alist','washed','spouse',pick(types),pick(types)];
  for(const tp of want.slice(0,5-have.length))mkCeleb(tp)}
 if(!G.famOffers||G.famOffers.until<=G.t){const L=FAM_T.filter(f=>f.from<=G.year);G.famOffers={until:G.t+12,list:shuffle([...L]).slice(0,3).map(f=>mkFamily(f))}}
}
function mkFamily(f){
 const sur=mkName().split(' ').pop();const n=ri(3,6);
 const roles=shuffle([...FAM_ROLES]).slice(0,n);if(!roles.some(r=>r[0]==='Wildcard'))roles[0]=FAM_ROLES[2];
 const used=new Set();const members=roles.map(([role,rel,g])=>{const b=rnd(0.3,0.85);let f,k=0;do{f=firstOf(g)}while(used.has(f)&&k++<30);used.add(f);return {name:f+' '+sur,role,rel,base:b,like:b}});
 const fee=(0.4+f.appeal*0.8)*costInf()*rnd(0.8,1.3);
 return {k:f.k,type:f.n,d:f.d,name:sur,members,appeal:clamp(f.appeal+rnd(-0.12,0.12)),edge:f.edge,youth:f.youth,fee,mood:0.75,
  title:pick([`Life with the ${sur}s`,`The ${sur}s`,`Meet the ${sur}s`,`All in with the ${sur}s`,`At Home with the ${sur}s`,`${sur} Family Values`,`Keeping It ${sur}`])};
}
function celebAccept(t){
 const tp=t.celeb.type;const base={alist:0.12,washed:0.85,spouse:0.7,athlete:0.55,musician:0.35,reality:0.85,influencer:0.6}[tp];
 return clamp(base+clearance()*0.3+G.prestige/300+(hasPerk?.('la')?0.05:0)-(tp==='alist'&&G.year<1990?0.08:0),0.05,0.95);
}
function launchFamily(F){
 const s=mkShow({title:F.title,g:'reality',kind:'unscripted',tone:'soapy',q:clamp(0.45+F.appeal*0.3+rnd(-0.08,0.08)),broad:clamp(0.4+F.appeal*0.3),youth:F.youth,edge:F.edge,rep:0,buzz:0.15+F.appeal*0.2,cast:[],eps:G.year<2008?13:10,costBase:GEN.reality.cost*0.7,log:F.d});
 s.owned=true;s.family={name:F.name,type:F.type,members:F.members,appeal:F.appeal,mood:F.mood,fresh:G.t+10,done:[]};s.drama=55;
 press('Broadcast Ledger',`${G.net.name} orders "${s.title}", a fly-on-the-wall look at the ${F.name} family`);
 return s;
}
// ----- yearly talk & reality review
function queueTalkReview(){if(G.shows.some(s=>s.status==='air'&&((s.kind==='talk'||s.kind==='news')&&s.hosts?.length||s.family)))queueReport({k:'talkrev',y:G.year})}
function resetTalkYear(){for(const s of G.shows)if(s.hl){s.hlY={...s.hl}}}

// ================= TALK & REALITY DRAMA EVENTS =================
MAJOR_EVT.push('onairFight','fanFave','walkoff','comeback','famSplit','famSpin','famRaise');
const grudge=(a,b)=>{if(a&&b&&!a.grudges.includes(b.id))a.grudges.push(b.id)};
const ungrudge=(a,b)=>{if(a&&b){a.grudges=a.grudges.filter(x=>x!==b.id);b.grudges=b.grudges.filter(x=>x!==a.id)}};
Object.assign(EVT,{
 onairFight:{make:c=>({title:`On-air blowup on "${sn(c.s)}"`,body:`${nm(c.a)} and ${nm(c.b)} got into a screaming match live on the air. The clip is everywhere, the switchboard is jammed, and both are refusing to sit together tomorrow.`,from:'Executive producer',
  choices:[{l:'Lean in: promote the clip',d:'Big buzz and ratings bump; sponsors and the two hosts are unhappy'},{l:'Make peace: producers mediate',d:'Calms it down; may not stick'},{l:`Suspend ${nm(c.a)} for a week`,d:'Sends a message; they may hold a grudge'},{l:'Ignore it',d:'Let it blow over'}],def:1}),
  resolve:(c,i)=>{const s=S(c.s),a=T(c.a),b=T(c.b);if(!s||!a||!b)return '';
   if(i===0){s.buzz=clamp(s.buzz+0.12);s.spike=G.t+3;G.adConf=clamp(G.adConf-2,0,100);a.morale=clamp(a.morale-0.05);b.morale=clamp(b.morale-0.05);grudge(a,b);grudge(b,a);press('TV Tattler',`WATCH: ${a.name} and ${b.name} go at it on "${s.title}"`);return 'The clip ran on every entertainment show. Ratings will spike, but the feud is now personal.'}
   if(i===1){G.cash-=0.08;if(chance(0.6)){ungrudge(a,b);a.morale=clamp(a.morale+0.06);b.morale=clamp(b.morale+0.06);return 'They hugged it out on air the next day. Viewers loved it.'}return 'They nodded through the meeting and went right back to sniping.'}
   if(i===2){a.morale=clamp(a.morale-0.18);grudge(a,b);s.drama=Math.max(0,s.drama-10);if(a.ego>0.7&&chance(0.4)){press('TV Tattler',`${a.name} blasts network bosses after suspension`);G.adConf=clamp(G.adConf-1,0,100)}return `${esc(a.name)} sat out a week, fuming.`}
   return 'It faded in a few days.'}},
 hostLeak:{make:c=>({title:`${nm(c.a)} is leaking about ${nm(c.b)}`,body:`A tabloid ran a "source close to the show" story calling ${nm(c.b)} a diva who bullies staff. Everyone knows it came from ${nm(c.a)}.`,from:'Head of PR',
  choices:[{l:`Back ${nm(c.b)} publicly`,d:`${nm(c.a)} is furious`},{l:`Quietly side with ${nm(c.a)}`,d:`${nm(c.b)} may walk`},{l:'Fine them both and gag the set',d:'Costs morale, ends the leaks'}],def:2}),
  resolve:(c,i)=>{const s=S(c.s),a=T(c.a),b=T(c.b);if(!s||!a||!b)return '';
   if(i===0){a.morale=clamp(a.morale-0.15);b.morale=clamp(b.morale+0.1);grudge(a,b);return `${esc(b.name)} is grateful. ${esc(a.name)} is not.`}
   if(i===1){b.morale=clamp(b.morale-0.2);grudge(b,a);if(b.morale<0.3&&chance(0.4)){fire(b,'walked out');return `${esc(b.name)} walked off the show.`}return `${esc(b.name)} is miserable but staying, for now.`}
   a.morale=clamp(a.morale-0.08);b.morale=clamp(b.morale-0.08);s.drama=Math.max(0,s.drama-8);return 'The leaks stopped. The set is tense but quiet.'}},
 fanFave:{make:c=>({title:`Viewers are falling for ${nm(c.h)}`,body:`${nm(c.h)} is outscoring the lead host of "${sn(c.s)}" with viewers. Their agent wants a raise and a bigger role.`,from:'Research department',
  choices:[{l:'Promote them to lead and give a raise',d:'40% raise; the current lead may sulk'},{l:'Give a raise, keep the seating',d:'25% raise'},{l:'Say no',d:'They may start shopping themselves around'}],def:1}),
  resolve:(c,i)=>{const s=S(c.s),h=T(c.h);if(!s||!h)return '';
   if(i===0){h.pay*=1.4;h.morale=clamp(h.morale+0.2);const old=T(s.hosts[0]);s.hosts=[h.id,...s.hosts.filter(x=>x!==h.id)];if(old){old.morale=clamp(old.morale-0.15);if(old.ego>0.7)grudge(old,h)}return `${esc(h.name)} takes the lead chair.`}
   if(i===1){h.pay*=1.25;h.morale=clamp(h.morale+0.1);return 'Done. They\'re happy.'}
   h.morale=clamp(h.morale-0.2);if(chance(0.3))h.contract=Math.min(h.contract,20);return `${esc(h.name)} is hurt. Their agent is taking calls.`}},
 hotTake:{make:c=>({title:`${nm(c.h)} said WHAT on air?`,body:`On "${sn(c.s)}", ${nm(c.h)} made a remark that has advocacy groups demanding an apology and two sponsors "reviewing" their buys. It is also the most-talked-about moment of the week.`,from:'Standards & practices',
  choices:[{l:'Stand by them',d:'Buzz up, sponsors pull back'},{l:'On-air apology',d:'Damage contained; they resent it'},{l:'Suspend them for two weeks',d:'Sponsors relax; fans of the host revolt'}],def:1}),
  resolve:(c,i)=>{const s=S(c.s),h=T(c.h);if(!s||!h)return '';
   if(i===0){s.buzz=clamp(s.buzz+0.1);G.adConf=clamp(G.adConf-4,0,100);G.fccHeat=(G.fccHeat||0)+1;return 'The controversy fed itself for a week. Sponsors are skittish.'}
   if(i===1){h.morale=clamp(h.morale-0.1);G.adConf=clamp(G.adConf+1,0,100);return 'A carefully worded apology. Advertisers exhaled.'}
   h.morale=clamp(h.morale-0.25);s.buzz=clamp(s.buzz-0.05);G.adConf=clamp(G.adConf+2,0,100);return `Fans picketed outside the studio demanding ${esc(h.name)} back.`}},
 walkoff:{make:c=>({title:`${nm(c.h)} walked off the set mid-show`,body:`Unhappy for months, ${nm(c.h)} unclipped their mic during a live segment of "${sn(c.s)}" and left. Their agent says they won't be back without changes.`,from:'Executive producer',
  choices:[{l:'Bring them back with a 30% raise',d:'Morale restored'},{l:'Dock their pay and order them back',d:'They may quit'},{l:'Let them go',d:'Replace them'}],def:0}),
  resolve:(c,i)=>{const s=S(c.s),h=T(c.h);if(!s||!h)return '';
   if(i===0){h.pay*=1.3;h.morale=clamp(h.morale+0.3);return `${esc(h.name)} is back, smiling for the cameras.`}
   if(i===1){if(chance(0.45)){fire(h,'walked out');return `${esc(h.name)} quit for good. Find a replacement in News & talk.`}h.morale=clamp(h.morale+0.05);return 'They came back, grumbling.'}
   fire(h,'walked out');return `${esc(h.name)} is gone. Open the show to add a new host.`}},
 celebDiva:{make:c=>({title:`Celebrity demands on "${sn(c.s)}"`,body:`${nm(c.h)} wants a bigger dressing room, approval over guests, and a private jet to tapings. Staff are threatening to quit over their behavior.`,from:'Executive producer',
  choices:[{l:'Give them what they want',d:'Costs money; staff morale suffers'},{l:'Push back politely',d:'They may sulk or walk'},{l:'Leak their demands to the press',d:'Embarrasses them; buzz up'}],def:1}),
  resolve:(c,i)=>{const s=S(c.s),h=T(c.h);if(!s||!h)return '';
   if(i===0){G.cash-=0.3*talentInf();h.morale=clamp(h.morale+0.2);for(const o of s.hosts.map(T))if(o&&o!==h)o.morale=clamp(o.morale-0.08);return 'The star is happy. Nobody else is.'}
   if(i===1){h.morale=clamp(h.morale-0.12);if(h.ego>0.8&&chance(0.25)){fire(h,'walked out');return `${esc(h.name)} quit in a huff. The tabloids are thrilled.`}return 'They grumbled but showed up.'}
   s.buzz=clamp(s.buzz+0.08);h.morale=clamp(h.morale-0.25);grudge(h,{id:'net'});return 'The rider list became a late-night punchline.'}},
 comeback:{make:c=>{const s=S(c.s);const good=(s?.hl?.[c.h]||0)>0.55;c.good=good;return {title:good?`${nm(c.h)}'s comeback is real`:`${nm(c.h)} is struggling`,body:good?`Magazine covers are calling ${nm(c.h)}'s show the comeback of the year. Their old fans are back, and Hollywood is calling again: they want to cut down to three days a week for a film.`:`Old habits: ${nm(c.h)} showed up late and unprepared twice this month, and the tabloids smell a relapse story.`,from:'Head of talent',
  choices:good?[{l:'Celebrate it: big promo campaign',d:'Buzz up'},{l:'Allow the film schedule',d:'They\'re grateful; fewer live shows'},{l:'Hold them to the contract',d:'They may resent it'}]:[{l:'Get them help, quietly',d:'Costs money; may save the show'},{l:'Lay down the law',d:'Shape up or ship out'},{l:'Cut ties now',d:'Fire them'}],def:0}},
  resolve:(c,i)=>{const s=S(c.s),h=T(c.h);if(!s||!h)return '';
   if(c.good){h.celeb.comeback=true;h.fame=clamp(h.fame+0.15);if(i===0){G.cash-=0.2;s.buzz=clamp(s.buzz+0.12);return 'The comeback narrative is everywhere.'}if(i===1){h.morale=clamp(h.morale+0.2);s.buzz=clamp(s.buzz-0.03);return 'They\'re loyal for life now.'}h.morale=clamp(h.morale-0.15);return 'They\'re showing up, but the warmth is gone.'}
   if(i===0){G.cash-=0.15;if(chance(0.65)){h.morale=clamp(h.morale+0.2);h.celeb.comeback=true;return 'They got sober and came back stronger. A real redemption story.'}return 'It didn\'t take. The problems continue.'}
   if(i===1){if(chance(0.5)){h.morale=clamp(h.morale+0.05);return 'They straightened up, for now.'}fire(h,'fired');return 'Another no-show. They are off the show.'}
   fire(h,'fired');return 'Cut loose. The press is unkind to everyone.'}},
 famFight:{make:c=>{const s=S(c.s);const F=s?.family;if(!F)return null;const a=pick(F.members),b=pick(F.members.filter(m=>m!==a));if(!b)return null;c.a=a.name;c.b=b.name;return {title:`Family fight on "${sn(c.s)}"`,body:`${esc(a.name)} (${a.rel}) and ${esc(b.name)} (${b.rel}) had a blowout at the dinner table, and the cameras got all of it. The family wants it cut.`,from:'Reality producer',
  choices:[{l:'Air every second',d:'Ratings spike; family mood drops'},{l:'Cut it down, keep the highlights',d:'A compromise'},{l:'Cut it entirely',d:'The family trusts you more'}],def:1}},
  resolve:(c,i)=>{const s=S(c.s);const F=s?.family;if(!F)return '';
   if(i===0){s.spike=G.t+2;s.buzz=clamp(s.buzz+0.08);F.mood=clamp(F.mood-0.18);return 'Water-cooler gold. The family isn\'t speaking to the producers.'}
   if(i===1){s.buzz=clamp(s.buzz+0.03);F.mood=clamp(F.mood-0.05);return 'A tense but fair edit.'}
   F.mood=clamp(F.mood+0.1);return 'The family appreciated it.'}},
 famArrest:{make:c=>{const s=S(c.s);const F=s?.family;if(!F)return null;const m=F.members.find(m=>m.role==='Wildcard')||pick(F.members);c.m=m.name;(F.done||(F.done=[])).push('famArrest');return {title:`${esc(m.name)} arrested`,body:`${esc(m.name)} from "${sn(c.s)}" was arrested over the weekend. Paparazzi photos are everywhere. Sponsors are calling.`,from:'Head of PR',
  choices:[{l:'Build an episode around it',d:'Huge ratings; sponsors flee'},{l:'Pause production a week',d:'Shows respect; loses a week'},{l:`Write ${esc(m.name)} out of the show`,d:'Sponsors stay; fans split'}],def:1}},
  resolve:(c,i)=>{const s=S(c.s);const F=s?.family;if(!F)return '';const m=F.members.find(x=>x.name===c.m);
   if(i===0){s.spike=G.t+3;s.buzz=clamp(s.buzz+0.12);G.adConf=clamp(G.adConf-3,0,100);return 'The "legal drama" episode was the most-watched of the season.'}
   if(i===1){F.mood=clamp(F.mood+0.08);return 'The family is grateful.'}
   if(m)F.members=F.members.filter(x=>x!==m);G.adConf=clamp(G.adConf+1,0,100);return `${esc(c.m)} is off the show.`}},
 famSplit:{make:c=>{const s=S(c.s);const F=s?.family;if(!F)return null;(F.done||(F.done=[])).push('famSplit');return {title:`The ${esc(F.name)} parents are splitting up`,body:`They told the producers before they told the kids. They'll allow it on camera, for more money.`,from:'Reality producer',
  choices:[{l:'Film the divorce (pay up)',d:'A ratings event; critics call it exploitative'},{l:'Give them privacy',d:'The show loses its heart for a while'}],def:0}},
  resolve:(c,i)=>{const s=S(c.s);const F=s?.family;if(!F)return '';
   if(i===0){G.cash-=0.25*costInf();s.spike=G.t+4;s.buzz=clamp(s.buzz+0.15);G.prestige=Math.max(0,G.prestige-2);return 'The divorce special drew the show\'s biggest audience ever.'}
   F.mood=clamp(F.mood+0.15);s.q=clamp(s.q-0.04);return 'A classy choice. The show feels a bit flat.'}},
 famSpin:{make:c=>{const s=S(c.s);const F=s?.family;if(!F)return null;const m=[...F.members].sort((a,b)=>b.like-a.like)[0];c.m=m.name;(F.done||(F.done=[])).push('famSpin');return {title:`${esc(m.name)} wants their own show`,body:`Viewers love ${esc(m.name)} (${Math.round(m.like*100)}/100 with audiences). Their new manager is pitching a spinoff, and a cable channel is interested.`,from:'Head of alternative programming',
  choices:[{l:'Order a spinoff (6 episodes)',d:'A new show on the shelf'},{l:'Give them more screen time instead',d:'Raises the main show'},{l:'Pass',d:'They might leave for cable'}],def:1}},
  resolve:(c,i)=>{const s=S(c.s);const F=s?.family;if(!F)return '';const m=F.members.find(x=>x.name===c.m);
   if(i===0&&m){const ns=launchFamily({...F,title:`${m.name.split(' ')[0]} Takes ${pick(['Vegas','Hollywood','Manhattan','Miami','Nashville'])}`,members:[{...m}],appeal:clamp(F.appeal*0.9+m.like*0.2),d:`${m.name} strikes out on their own.`,type:F.type});ns.eps=6;F.members=F.members.filter(x=>x!==m);return `"${ns.title}" is on the shelf.`}
   if(i===1&&m){m.like=clamp(m.like+0.05);s.buzz=clamp(s.buzz+0.05);return 'More screen time for the breakout.'}
   if(m&&chance(0.4)){F.members=F.members.filter(x=>x!==m);return `${esc(c.m)} left for a cable deal.`}return 'They stayed, for now.'}},
 famRaise:{make:c=>{const s=S(c.s);const F=s?.family;if(!F)return null;(F.done||(F.done=[])).push('famRaise');return {title:`The ${esc(F.name)}s want a raise`,body:`Now that they're famous, the family has hired an agent. They want double their fee per episode, or they'll take the show to cable.`,from:'Business affairs',
  choices:[{l:'Pay up',d:'Costs per episode rise 30%'},{l:'Meet halfway',d:'Costs up 15%; family a bit sour'},{l:'Call their bluff',d:'They might walk'}],def:1}},
  resolve:(c,i)=>{const s=S(c.s);const F=s?.family;if(!F)return '';
   if(i===0){s.costMult=(s.costMult||1)*1.3;F.mood=clamp(F.mood+0.15);return 'The family is happy.'}
   if(i===1){s.costMult=(s.costMult||1)*1.15;F.mood=clamp(F.mood-0.03);return 'Deal done.'}
   if(chance(0.35+(1-F.mood)*0.3)){s.eps=s.aired;F.mood=0.2;press('Broadcast Ledger',`The ${F.name}s walk away from "${s.title}"`);return 'They walked. This is the last episode.'}F.mood=clamp(F.mood-0.1);return 'They blinked. Same deal, worse mood.'}},
});
