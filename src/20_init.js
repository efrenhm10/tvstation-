// ================= GENERATORS =================
function mkName(){let n,k=0;do{n=pick(FIRST)+' '+pick(LAST)}while(G.talent.some(t=>t.name===n)&&k++<50);return n}
function askPay(t){
 let p;
 if(t.kind==='actor')p=0.008+t.fame**2*0.11+t.skill*0.01;
 else if(t.kind==='writer')p=0.015+t.skill**2*0.05+t.fame*0.01;
 else p=0.01+t.fame**2*0.13+t.skill*0.01;
 if(G.player.bg==='agent')p*=0.85;
 return p*talentInf();
}
function mkTalent(kind,tier='B',o={}){
 const fame=o.fame??{A:rnd(0.75,0.95),B:rnd(0.45,0.7),C:rnd(0.2,0.45),U:rnd(0.02,0.14)}[tier];
 const t={id:uid('t'),name:mkName(),kind,tier,age:o.age??ri(tier==='U'?21:27,tier==='A'?58:50),
  skill:clamp(o.skill??(tier==='A'?rnd(0.6,0.95):tier==='U'?rnd(0.15,0.95):rnd(0.35,0.85))),
  comedy:clamp(o.comedy??rnd(0.15,0.9)),warmth:clamp(o.warmth??rnd(0.2,0.9)),cred:clamp(o.cred??rnd(0.15,0.9)),
  fame,ego:clamp(fame*0.6+rnd(0,0.45)+(o.ego||0)),morale:0.75,scandal:clamp(rnd(0,0.32)+(o.scandal||0)),
  style:kind==='actor'?(o.style||pick(STYLES)):null,arch:(kind==='host'||kind==='anchor')?(o.arch||pick(ARCH)):null,
  temper:kind==='writer'?pick(Object.keys(TEMPERS)):null,
  net:'free',showId:null,deal:null,contract:0,pay:0,agent:pick(AGENCIES),grudges:[],known:{skill:tier!=='U',scandal:false},
  traits:[],rumors:[],seed:R(),fame0:fame,tenure:0,src:o.src||null};
 if(t.style==='Movie star'){t.fame=Math.max(t.fame,0.7);t.ego=clamp(t.ego+0.15)}
 if(t.style==='Teen idol'){t.age=ri(18,26);t.skill=clamp(t.skill-0.12)}
 if(t.style==='Sitcom veteran')t.comedy=clamp(t.comedy+0.2);
 if(t.style==='Improv comic')t.comedy=clamp(t.comedy+0.25);
 if(t.style==='Classically trained'||t.style==='Method actor')t.skill=clamp(t.skill+0.08);
 t.pay=askPay(t);
 mkTraits(t);
 G.talent.push(t);
 return t;
}
function mkTraits(t){
 const tr=[],ru=[];
 if(t.kind==='actor'){if(t.skill>0.75)tr.push('Electric screen presence');if(t.comedy>0.75)tr.push('Razor comic timing');if(t.skill<0.35&&t.known.skill)tr.push('Limited range')}
 if(t.kind==='host'||t.kind==='anchor'){if(t.warmth>0.72)tr.push('Great teleprompter warmth');if(t.cred>0.72)tr.push('Commands authority on camera');if(t.comedy>0.72)tr.push('Quick on their feet')}
 if(t.kind==='writer'){if(t.skill>0.75)tr.push('Award-winning scripts');tr.push(t.temper)}
 if(t.fame>0.7)tr.push('Household name');
 if(t.ego>0.75)tr.push('High-maintenance');
 if(t.scandal>0.45&&chance(0.75))ru.push('Rumored party habits');
 if(t.ego>0.6&&chance(0.6))ru.push('Rumored to clash with writers');
 if(chance(0.12)){ru.push('Still under a non-compete clause');t.noncompete=ri(3,8)}
 if(chance(0.15))ru.push(pick(['Rumored to be difficult on set','Tabloids sniffing around','Rumored to be shopping a solo deal']));
 t.traits=tr;t.rumors=ru;
}
function mkRivalShow(){const pool=[...SCRIPTED,'game','mag','variety',...(G.year>=1999?['reality','reality']:[])];const g=pick(pool);return {title:genTitle(g),g,pull:rnd(46,78),age:ri(0,5),edge:GEN[g].edge+rnd(-10,5)}}
function mkRival(r,i){
 return {...r,i,aggr:rnd(0.85,1.25),prestige:rnd(45,70),grid:Array.from({length:7},()=>Array.from({length:3},()=>mkRivalShow())),
  dp:Object.fromEntries(Object.entries(DP_RIVAL).map(([k,[a,b]])=>[k,rnd(a,b)])),lateHost:null};
}
function mkProp(type,src){
 const g=type==='format'?pick([...SCRIPTED,...UNSCRIPTED.filter(genAvail)]):type==='play'?pick(['famcom','workcom','legal','soap','med','tvm']):type==='headline'?'tvm':pick(SCRIPTED);
 const isAuction=src==='auction';
 const q=isAuction?rnd(0.5,0.92):rnd(0.15,0.97);
 const p={id:uid('p'),type,src,g:g==='tvm'?pick(['soap','legal','med']):g,tone:pick(Object.keys(TONES)),q,buzz:isAuction?rnd(0.35,0.8):0,
  pot:isAuction?rnd(0.9,1.1):(chance(0.18)?rnd(1.2,1.5):rnd(0.75,1.05)),
  author:pick(FIRST)+' '+pick(LAST),authorEgo:rnd(0.2,0.9),short:type==='play'?chance(0.45):chance(0.25),title:'',optioned:false};
 const bookT=['The {Adj} Season','{Noun} of {City}','A House Called {Noun}','The {Last} Affair','Ladies of {City}','The {Adj} Hour','Blood & {Noun}','Daughters of {Noun}'];
 const playT=['{Adj} Night in {City}','The {Last} Variations','Rooms of {Noun}','Kitchen {Noun}','A {Adj} Proposal','Uptown {Noun}'];
 if(type==='format')p.title=genTitle(p.g)+' (from a hit '+pick(['British','Australian','Dutch','Israeli','Japanese','Swedish','Korean','Argentine'])+' format)';
 else{const pat=pick(type==='play'?playT:bookT);p.title=pat.replace(/\{City\}/g,()=>pick(CITY)).replace(/\{Noun\}/g,()=>pick(NOUN)).replace(/\{Adj\}/g,()=>pick(ADJ)).replace(/\{Last\}/g,()=>pick(LAST))}
 if(type==='spec')p.title=genTitle(p.g);
 p.label={book:isAuction?'Bestselling novel':'Indie novel',play:isAuction?'Hit Broadway play':'Off-Broadway play',format:isAuction?'Acclaimed foreign format':'Obscure foreign format',spec:'Spec script',headline:'Headline story'}[type];
 return p;
}

// ================= NEW GAME =================
function newGame(cfg){
 G={v:1,uid:1,t:0,year:1985,week:10,player:cfg.player,net:cfg.net,cash:0,
  board:cfg.player.bg==='finance'?68:60,prestige:cfg.player.bg==='theater'?18:8,cred:cfg.player.bg==='news'?38:18,adConf:cfg.player.bg==='adexec'?48:34,
  markets:[],rivals:[],talent:[],shows:[],projects:[],props:[],auctions:[],execs:[],scouts:[],
  sched:Array.from({length:7},()=>Array(6).fill(null)),dp:Object.fromEntries(Object.keys(DP).map(k=>[k,null])),opts:{diff:cfg.diff||'normal',autoMemo:!!cfg.autoMemo},
  news:null,decisions:[],mail:[],press:[],upfront:null,makegood:0,hist:[],last:null,flags:{},
  year0:{rev:0,cost:0},yearFin:{rev:0,cost:0},fy:[],emmys:0,peabodys:0,strike:null,stream:null,sweepsLog:[],over:null,scatter:1,rep:0,cultural:0,heart:50,
  seen:{}};
 G.cash=cfg.seed+(cfg.player.bg==='finance'?30:0)+diff().cash;G.seed=G.cash;
 initMe();initEmp();
 G.markets=MARKETS.map(([n,hh,cons,start,group])=>({n,hh,cons,group:!!group,cl:start?1:(group?0.1:0),interest:start?0:rnd(8,32),trust:start?60:40,cd:0,comp:0,oo:false}));
 G.rivals=RIVALS.map(mkRival);
 // talent pool
 for(let i=0;i<8;i++)mkTalent('actor','A');
 for(let i=0;i<22;i++)mkTalent('actor','B');
 for(let i=0;i<22;i++)mkTalent('actor','C');
 for(let i=0;i<5;i++)mkTalent('writer','A',{skill:rnd(0.7,0.95)});
 for(let i=0;i<8;i++)mkTalent('writer','B',{skill:rnd(0.45,0.75)});
 for(let i=0;i<6;i++)mkTalent('writer','U');
 for(let i=0;i<4;i++)mkTalent('host','A');
 for(let i=0;i<6;i++)mkTalent('host','B');
 for(let i=0;i<5;i++)mkTalent('host','C');
 for(let i=0;i<3;i++)mkTalent('anchor','A',{cred:rnd(0.7,0.95)});
 for(let i=0;i<6;i++)mkTalent('anchor','B');
 for(let i=0;i<4;i++)mkTalent('anchor','C');
 // rivals hold many stars
 for(const t of G.talent){if(t.tier!=='U'&&chance(t.tier==='A'?0.5:0.35)){t.net=ri(0,2);t.contract=ri(10,150)}}
 // grudges
 const famous=G.talent.filter(t=>t.fame>0.4&&t.kind!=='writer');
 for(let i=0;i<14;i++){const a=pick(famous),b=pick(famous);if(a!==b&&!a.grudges.includes(b.id)){a.grudges.push(b.id);b.grudges.push(a.id)}}
 // staff
 for(let i=0;i<2;i++)G.execs.push({id:uid('e'),name:pick(FIRST)+' '+pick(LAST),eye:rnd(0.35,0.7)+(cfg.player.bg==='theater'?0.2:0),task:null,until:0});
 for(let i=0;i<2;i++)G.scouts.push({id:uid('s'),name:pick(FIRST)+' '+pick(LAST),skill:rnd(0.35,0.75),task:null,until:0});
 // starter library: a vintage movie package and a rerun package
 const mv=mkShow({title:'Vintage Hollywood Movie Night',g:'movie',kind:'movie',q:0.42,broad:0.6,eps:26,costBase:0.12,owned:false});mv.status='ready';
 const sy=mkShow({title:'Reruns: The Happy Hartleys (1974–79)',g:'synd',kind:'synd',q:0.4,broad:0.62,eps:9999,costBase:0.04,owned:false});sy.status='ready';sy.license=G.t+104;
 // opening auctions
 spawnAuction('book');spawnAuction('play');spawnAuction('synd');
 // welcome
 const p=G.player;
 mail('Board of Directors','Welcome aboard, '+p.name.split(' ')[0],`The ink is dry. ${esc(G.net.name)} has ${fm(G.cash)} of seed money, UHF affiliates covering about ${pct(clearance())} of US homes, and a board that expects a credible network within five years. The Big Three cover 98% of the country. Nobody on Madison Avenue takes us seriously yet.`);
 mail('Head of Programming','Your first week: what to do',`<b>1.</b> Schedule something now. We own a vintage movie package and a rerun package: put the movies on a primetime night and the reruns in Access.<br><b>2.</b> Commission original shows in the <b>Writers' room</b> (custom mandates) or win a bestseller in <b>Acquisitions</b>. Fall premieres are week 38.<br><b>3.</b> Send scouts out from <b>Talent & casting</b>.<br><b>4.</b> Watch the <b>Affiliates</b> tab: a breakout hit or an evening newscast is the fastest way to win stations.`);
 press('Broadcast Ledger',`Upstart "${G.net.name}" launches with ${pct(clearance())} clearance; Big Three shrug`);
 G.seen[decade()]=1;
}
function mkShow(o){
 const s={id:uid('sh'),title:o.title,g:o.g,kind:o.kind||'scripted',tone:o.tone||'broad',q:o.q??0.5,broad:o.broad??0.5,youth:o.youth??GEN[o.g].youth,edge:o.edge??GEN[o.g].edge,rep:o.rep??20,buzz:o.buzz??0.2,
  cast:o.cast||[],hosts:o.hosts||[],writerId:o.writerId||null,author:o.author||null,tier:o.tier||2,eps:o.eps??13,aired:0,totalEps:o.totalEps||0,season:1,costBase:o.costBase??GEN[o.g].cost,costMult:o.costMult||1,
  status:'ready',hold:false,hist:[],ss:{r:0,d:0,n:0,profit:0},peak:0,owned:o.owned!==false,synd:false,fatigue:o.fatigue||0,tvmType:o.tvmType||null,backdoor:!!o.backdoor,preempt:0,fmt:o.fmt||null,log:o.log||'',hook:o.hook||'',aud:o.aud||'gen',auth:o.auth??0.5,war:0,createdT:G.t,last:null,notes:o.notes||[],epsynd:!!o.epsynd,mini:!!o.mini};
 G.shows.push(s);return s;
}

// ================= MAIL / PRESS / DECISIONS =================
function mail(from,title,body,urgent=false){G.mail.unshift({id:uid('m'),from,title,body,y:G.year,w:G.week,urgent,read:false});if(G.mail.length>120)G.mail.length=120}
function press(src,h){G.press.unshift({src,h,y:G.year,w:G.week});if(G.press.length>80)G.press.length=80}
const MAJOR_EVT=['depart','capital','backdoor','spinoff','holdout','succession','headline','breaking','groupSwitch','walk','renewals','upfront'];
function decide(key,ctx={}){
 const e=EVT[key];if(!e)return;
 const d=e.make(ctx);if(!d)return;
 const D={id:uid('d'),key,ctx,t:G.t,y:G.year,w:G.week,...d};
 if(G.opts?.autoMemo&&!d.block&&!MAJOR_EVT.includes(key)){const i=d.def??d.choices.length-1;const b0=G.board;const res=e.resolve(ctx,i,D);softenBoard(b0);mail(d.from||'Office of the President','Handled by staff: '+d.title,`Your staff chose "${esc(d.choices[i].l)}". ${res||''}`);return}
 G.decisions.push(D);
 if(UI.auto)return;
 toast('New decision: '+d.title);
}
function resolveDecision(id,i){
 const d=G.decisions.find(x=>x.id===id);if(!d)return;
 G.decisions=G.decisions.filter(x=>x!==d);
 const b0=G.board;const res=EVT[d.key].resolve(d.ctx,i,d);softenBoard(b0);
 if(res)mail(d.from||'Office of the President',d.title+': '+d.choices[i].l,res);
 if(!UI.auto){render();if(res)toast(res.replace(/<[^>]+>/g,'').slice(0,140))}
}
