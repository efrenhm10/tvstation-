// ================= UTILITIES =================
const R=Math.random;
const rnd=(a,b)=>a+R()*(b-a);
const ri=(a,b)=>Math.floor(rnd(a,b+1));
const pick=a=>a[Math.floor(R()*a.length)];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const chance=p=>R()<p;
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sum=a=>a.reduce((x,y)=>x+y,0);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const fm=x=>{const s=x<0?'−':'';x=Math.abs(x);return s+(x>=1000?'$'+(x/1000).toFixed(2)+'B':x>=1?'$'+x.toFixed(1)+'M':'$'+Math.round(x*1000)+'K')};
const pct=x=>Math.round(x*100)+'%';
const f1=x=>(+x).toFixed(1);
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return (h>>>0)/4294967295}
let G=null;
const uid=p=>p+(G.uid++).toString(36);
const T=id=>G.talent.find(t=>t.id===id);
const S=id=>G.shows.find(s=>s.id===id);
const PJ=id=>G.projects.find(p=>p.id===id);
const yearF=()=>G.year+(G.week-1)/52;

// ================= ERA CURVES =================
const YRS=[1985,1990,1995,2000,2005,2010,2015,2020,2025];
function lerpK(arr,y){if(y<=YRS[0])return arr[0];for(let i=1;i<YRS.length;i++){if(y<=YRS[i]){const t=(y-YRS[i-1])/5;return arr[i-1]+(arr[i]-arr[i-1])*t}}return arr[arr.length-1]}
const ERA={
 other:[0.15,0.25,0.35,0.45,0.55,0.60,0.66,0.72,0.76], // share of viewing to cable + streaming
 stream:[0,0,0,0,0.01,0.05,0.18,0.33,0.45],
 cable:[0.15,0.25,0.35,0.45,0.54,0.55,0.48,0.39,0.31],
 dvr:[0,0,0,0.01,0.10,0.40,0.50,0.42,0.30],
 hut:[0.62,0.61,0.60,0.58,0.56,0.54,0.50,0.45,0.40],
 prog:[0.2,0.3,0.4,0.5,0.55,0.65,0.75,0.85,0.82],   // cultural openness
 youthGone:[0,0.02,0.05,0.1,0.18,0.28,0.4,0.5,0.56], // 18-49 who left linear TV
 live:[0,0,0,0,0.05,0.2,0.35,0.45,0.5],               // premium on live / news / events
};
const era=k=>lerpK(ERA[k],yearF());
const AD_BASE=0.04; // $M per 18-49 rating point per 30-second spot, 1985
const adInf=()=>Math.pow(1.04,G.year-1985)*(G.flags.recession>G.t?0.85:1);
// fragmentation makes each remaining broadcast viewer (especially 18-49) worth more
const scarcity=()=>Math.pow(0.85/(1-era('other')),0.8)*Math.pow(1/(1-0.55*era('youthGone')),0.6);
const costInf=()=>Math.pow(1.045,G.year-1985);
const talentInf=()=>costInf()*(1+Math.max(0,G.year-2012)*0.06); // peak TV salary crunch
const DECADES={
 1980:{acc:'#ff4545',n:'The Upstart Rebellion',d:'The Big Three own America with safe family sitcoms and glossy soaps. Edgy comedies, gritty cop shows and irreverent hosts hook young viewers the old guard ignores.'},
 1990:{acc:'#2ec4b6',n:'Must-see ensembles & talk chaos',d:'Youth culture explodes. Ensemble sitcoms and teen dramas command huge ad rates; tabloid daytime talk draws ratings, FCC heat and boycotts. Cable starts bidding for talent and books.'},
 2000:{acc:'#4d8dff',n:'Reality wave & anti-hero prestige',d:'Strikes and ballooning budgets fuel cheap reality juggernauts while cable steals critical acclaim. DVRs arrive and advertisers start paying on Live+3.'},
 2010:{acc:'#ff6b9a',n:'Peak TV & cord-cutting',d:'Streamers with blank checks inflate salaries and auctions. Orders shrink to 8–13 episodes. Live news, events, IP reboots and viral talent keep affiliates alive.'},
 2020:{acc:'#e8843b',n:'Streaming wars',d:'Linear audiences keep shrinking. Live events, news and nostalgic reboots are the last appointment television.'},
};
const decade=()=>Math.min(2020,Math.floor(G.year/10)*10);
const salesMetric=()=>G.year<2005?'Live':G.year<2008?'Live+SD':'C3';

// ================= GENRES =================
const GEN={
 famcom:{n:'Family sitcom',len:1,cost:0.3,demo:0.46,ups:0.35,youth:0.42,dvr:0.3,edge:5,fam:'com',col:'com',best:[0],trend:[1.3,1.22,1.0,0.85,0.7,0.85,0.8,0.72,0.66]},
 workcom:{n:'Ensemble sitcom',len:1,cost:0.32,demo:0.56,ups:0.5,youth:0.62,dvr:0.35,edge:18,fam:'com',col:'com',best:[0,1],trend:[0.95,1.1,1.4,1.22,1.0,1.12,0.9,0.8,0.8]},
 anim:{n:'Animated comedy',len:1,cost:0.35,demo:0.62,ups:0.4,youth:0.82,dvr:0.3,edge:35,fam:'com',col:'com',best:[0],trend:[0.55,1.15,1.05,1.05,1.0,0.95,0.85,0.8,0.75]},
 cop:{n:'Cop procedural',len:2,cost:0.72,demo:0.45,ups:0.45,youth:0.42,dvr:0.45,edge:38,fam:'dra',col:'dra',best:[1,2],trend:[1.1,0.98,1.05,1.2,1.35,1.25,1.1,0.95,0.95]},
 med:{n:'Medical drama',len:2,cost:0.75,demo:0.52,ups:0.55,youth:0.5,dvr:0.6,edge:25,fam:'dra',col:'dra',best:[1,2],trend:[0.8,0.85,1.3,1.15,1.25,1.0,0.95,0.95,0.9]},
 legal:{n:'Legal drama',len:2,cost:0.72,demo:0.45,ups:0.62,youth:0.4,dvr:0.55,edge:20,fam:'dra',col:'dra',best:[2],trend:[0.95,1.15,1.1,1.15,1.0,0.85,0.8,0.75,0.75]},
 soap:{n:'Primetime soap',len:2,cost:0.8,demo:0.55,ups:0.45,youth:0.55,dvr:0.65,edge:40,fam:'dra',col:'soap',best:[1,2],trend:[1.35,1.1,0.95,0.8,1.15,0.9,1.05,0.85,0.8]},
 teen:{n:'Teen drama',len:2,cost:0.6,demo:0.66,ups:0.4,youth:0.92,dvr:0.6,edge:30,fam:'dra',col:'soap',best:[0,1],trend:[0.65,0.95,1.25,1.15,0.95,1.0,0.85,0.8,0.75]},
 scifi:{n:'Sci-fi & fantasy',len:2,cost:0.9,demo:0.58,ups:0.5,youth:0.72,dvr:0.7,edge:25,fam:'dra',col:'sci',best:[0,1],trend:[0.75,0.8,1.0,0.95,1.05,1.1,1.2,1.15,1.1]},
 reality:{n:'Reality competition',len:2,cost:0.38,demo:0.6,ups:0.35,youth:0.75,dvr:0.2,edge:35,fam:'unsc',col:'real',best:[0,1],trend:[0.35,0.42,0.55,1.45,1.5,1.25,1.0,0.95,0.9],from:1989},
 game:{n:'Game show',len:1,cost:0.14,demo:0.4,ups:0.3,youth:0.4,dvr:0.08,edge:0,fam:'unsc',col:'real',best:[0],trend:[0.9,0.85,0.7,1.3,0.9,0.8,0.85,0.9,0.85]},
 variety:{n:'Variety & sketch',len:2,cost:0.55,demo:0.5,ups:0.4,youth:0.58,dvr:0.15,edge:35,fam:'unsc',col:'real',best:[0,1],trend:[0.8,0.75,0.8,0.7,0.65,0.7,0.75,0.75,0.7]},
 mag:{n:'News magazine',len:2,cost:0.38,demo:0.38,ups:0.65,youth:0.3,dvr:0.06,edge:10,fam:'news',col:'news',best:[2],trend:[1.0,1.15,1.25,1.2,1.0,0.9,0.85,0.8,0.78],news:1},
 tvm:{n:'TV movie',len:4,cost:0.45,demo:0.48,ups:0.45,youth:0.5,dvr:0.25,edge:25,fam:'mov',col:'tvm',best:[0],trend:[1.4,1.32,1.15,0.85,0.65,0.55,0.5,0.46,0.45]},
 movie:{n:'Theatrical movie',len:4,cost:0.2,demo:0.45,ups:0.45,youth:0.5,dvr:0.2,edge:25,fam:'mov',col:'mov',best:[0],trend:[1.15,1.05,0.9,0.75,0.6,0.55,0.5,0.45,0.42]},
 synd:{n:'Syndicated reruns',len:1,cost:0.05,demo:0.4,ups:0.35,youth:0.4,dvr:0.05,edge:5,fam:'com',col:'synd',best:[0],trend:[1,1,1,0.95,0.85,0.75,0.65,0.6,0.55]},
};
const SCRIPTED=['famcom','workcom','anim','cop','med','legal','soap','teen','scifi'];
const UNSCRIPTED=['reality','game','variety'];
const genAvail=g=>!GEN[g].from||G.year>=GEN[g].from;
const trend=g=>lerpK(GEN[g].trend,yearF());
// TV movie flavours shift with the era
const TVM_TYPES={
 drama:{n:'Disease-of-the-week drama',trend:[1.25,1.15,0.95,0.7,0.5,0.4,0.35,0.3,0.3]},
 truecrime:{n:'Ripped-from-the-headlines true crime',trend:[1.3,1.35,1.3,0.95,0.75,0.6,0.7,0.75,0.75]},
 adapt:{n:'Prestige adaptation / miniseries',trend:[1.2,1.2,1.1,1.0,0.95,0.85,0.95,0.9,0.85]},
 holiday:{n:'Holiday rom-com',trend:[0.7,0.75,0.8,0.9,1.0,1.2,1.3,1.3,1.25]},
 reunion:{n:'Nostalgic cast reunion',trend:[0.5,0.6,0.75,0.85,0.95,1.15,1.35,1.4,1.35]},
 musical:{n:'Live musical event',trend:[0.4,0.4,0.45,0.5,0.6,0.9,1.4,1.3,1.2],from:2008},
};
const COLS={com:'var(--com)',dra:'var(--dra)',soap:'var(--soap)',sci:'var(--sci)',real:'var(--real)',news:'var(--news)',mov:'var(--mov)',tvm:'var(--tvm)',talk:'var(--talk)',synd:'var(--synd)'};
const gcol=g=>COLS[GEN[g]?.col||'talk'];
const TONES={prestige:'Prestige & dark',broad:'Advertiser-safe broad',soapy:'Soapy & sensational'};
const TIERS={1:{n:'Lean',m:0.75,q:0},2:{n:'Standard',m:1,q:0.04},3:{n:'Lavish',m:1.45,q:0.09}};

// ================= DAYPARTS & FORMATS =================
const DP={
 morning:{n:'Morning',time:'7–9 AM',slot:'morning',hours:2,hut:0.2,price:0.32,demo:0.42},
 day10:{n:'Mid-morning',time:'10–11 AM',slot:'day',hours:1,hut:0.18,price:0.26,demo:0.3},
 daytime:{n:'Early afternoon',time:'1–2 PM',slot:'day',hours:1,hut:0.24,price:0.28,demo:0.32},
 day3:{n:'Afternoon',time:'3–4 PM',slot:'day',hours:1,hut:0.22,price:0.3,demo:0.36},
 access:{n:'Access / evening news',time:'6:30–8 PM',slot:'access',hours:1,hut:0.5,price:0.55,demo:0.4},
 late:{n:'Late night',time:'11:35 PM',slot:'late',hours:1,hut:0.22,price:0.45,demo:0.58},
 late2:{n:'Late late night',time:'12:35 AM',slot:'late',hours:1,hut:0.1,price:0.4,demo:0.66},
};
const DP_RIVAL={morning:[55,72],day10:[40,58],daytime:[45,62],day3:[48,66],access:[50,68],late:[52,76],late2:[40,60]};
const SLOT_N={morning:'morning',day:'daytime',access:'access',late:'late-night'};
const DIFF={easy:{n:'Relaxed',d:'Forgiving board, extra seed money, a bigger credit line and four emergency rescues. Best for learning.',board:0.5,calls:4,credit:1.6,cash:50},
 normal:{n:'Standard',d:'The intended challenge.',board:1,calls:2,credit:1,cash:0},
 hard:{n:'Cutthroat',d:'Impatient board, tight credit and one rescue.',board:1.3,calls:1,credit:0.7,cash:-25}};
const diff=()=>DIFF[G.opts?.diff]||DIFF.normal;
const FMT={
 morning:{n:'Morning show',dp:'morning',news:1,cost:0.8,seats:[2,3],skill:h=>h.warmth*0.45+h.cred*0.25+h.comedy*0.1+h.skill*0.2},
 evening:{n:'Evening newscast',dp:'access',news:1,cost:0.65,seats:[1,1],skill:h=>h.cred*0.55+h.warmth*0.25+h.skill*0.2},
 late:{n:'Late-night talk',dp:'late',news:0,cost:0.5,seats:[1,2],skill:h=>h.comedy*0.55+h.warmth*0.2+h.skill*0.25},
 daytalk:{n:'Daytime talk / panel',dp:'day',news:0,cost:0.4,seats:[1,4],skill:h=>h.warmth*0.4+h.comedy*0.25+h.cred*0.1+h.skill*0.25},
 mag:{n:'Primetime news magazine',dp:null,news:1,cost:0.38,seats:[1,2],skill:h=>h.cred*0.6+h.warmth*0.2+h.skill*0.2},
};
const ARCH=['Serious journalist','Relatable parent','Provocative firebrand','Pop-culture comedian','Warm veteran','Sardonic satirist'];
const ARCH_COMPAT={'Serious journalist|Pop-culture comedian':0.15,'Relatable parent|Warm veteran':0.2,'Provocative firebrand|Provocative firebrand':-0.35,'Serious journalist|Provocative firebrand':-0.15,'Sardonic satirist|Serious journalist':0.12,'Relatable parent|Pop-culture comedian':0.15,'Warm veteran|Serious journalist':0.18,'Sardonic satirist|Sardonic satirist':-0.2};

// ================= TALENT DATA =================
const FIRST=['James','Maria','David','Linda','Michael','Patricia','Robert','Susan','Carlos','Denise','Kevin','Angela','Marcus','Grace','Tony','Rita','Victor','Nina','Raymond','Joan','Andre','Keiko','Frank','Lorraine','Hector','Diane','Samuel','Yvonne','Elliot','Sofia','Dwayne','Beatrice','Omar','Claire','Gus','Priya','Walter','Tamara','Rafael','Helen','Isaac','Monica','Leon','Ruth','Desmond','Carmen','Phil','Wendy','Jerome','Alana','Mitch','Gloria','Nathan','Iris','Reggie','Paula','Calvin','Mei','Stan','Lucille','Darius','Erin','Felix','Bonnie','Theo','Naomi','Lamar','Vera','Hank','Jade','Ruben','Tess','Malik','Dana','Ivan','Sheila','Arturo','Kim','Boyd','Esther'];
const LAST=['Calloway','Brennan','Okafor','Reyes','Whitfield','Nakamura','Delgado','Hartley','Pryor','Lindqvist','Abernathy','Castellano','Monroe','Fairbanks','Osei','Kowalski','Vance','Thibodeaux','Sterling','Mbeki','Quinlan','Ashford','Navarro','Pemberton','Lockhart','Haddad','Galloway','Rourke','Bellamy','Takeda','Sandoval','Merriweather','Crane','Dubois','Garrity','Holloway','Esposito','Kincaid','Marlowe','Prescott','Rasmussen','Valentine','Winslow','Yates','Zamora','Bishop','Chandler','Draper','Ellison','Fontaine','Okonkwo','Park','Lindgren','Moreau','Agarwal','Brandt','Costa','Duarte','Farrow','Gentry'];
const AGENCIES=['Pacific Talent Group','Morrow & Steele','Liberty Artists','Westbrook Agency','Crescent Management','Northstar Talent'];
const STYLES=['Method actor','Classically trained','Sitcom veteran','Improv comic','Teen idol','Character actor','Movie star'];
const STYLE_COMPAT={'Method actor|Sitcom veteran':-0.45,'Method actor|Classically trained':0.2,'Improv comic|Sitcom veteran':0.3,'Method actor|Improv comic':-0.25,'Teen idol|Teen idol':0.2,'Movie star|Movie star':-0.35,'Classically trained|Teen idol':-0.2,'Method actor|Teen idol':-0.15,'Classically trained|Movie star':0.1};
const TEMPERS={Auteur:'Fights for vision; brilliant with prestige, bristles at notes',Pragmatist:'Delivers on time and on budget',Perfectionist:'Slow and expensive, but polished',Crowdpleaser:'Instinct for broad, commercial hooks'};
const GROUNDS={
 theater:{n:'Off-Broadway, regional theater & drama schools',d:'Raw, classically trained actors: big dramatic range, low ego, weak sitcom timing.',kind:'actor'},
 comedy:{n:'Stand-up clubs & improv troupes',d:'Fast-talking comics and ensemble players for late-night desks, panels and sitcoms. Wildcard scandal risk.',kind:'mix'},
 local:{n:'Local affiliates & regional news',d:'Hungry local anchors and weather personalities: cheap, camera-ready, trusted in the heartland.',kind:'anchor'},
 viral:{n:'Pageants, soaps & music videos',d:'Polarizing, high-buzz personalities who bring young viewers but spook traditional advertisers.',kind:'mix'},
};
function groundName(k){if(k==='viral')return G.year>=2007?'Social media & viral stars':G.year>=2000?'Reality-TV alumni':GROUNDS.viral.n;if(k==='comedy'&&G.year>=2008)return 'Stand-up clubs, podcasts & improv';return GROUNDS[k].n}
const SLUSH={
 indie:{n:'Indie & small-press novels',kind:'book'},
 offb:{n:'Off-Broadway & regional plays',kind:'play'},
 spec:{n:'Unproduced spec scripts',kind:'spec'},
 foreign:{n:'Obscure foreign formats',kind:'format'},
};

// ================= MARKETS =================
const MARKETS=[
 ['New York',7.5,0.15,1],['Los Angeles',5.2,0.15,1],['Chicago',3.3,0.3,1],['Philadelphia',2.8,0.3,1],['San Francisco',2.4,0.1,0],['Boston',2.2,0.2,0],
 ['Detroit',1.9,0.4,0],['Dallas–Fort Worth',1.8,0.6,1],['Washington, DC',1.8,0.3,1],['Houston',1.6,0.55,1],['Cleveland',1.5,0.45,0],['Atlanta',1.4,0.6,0],
 ['Miami',1.3,0.35,1],['Seattle',1.3,0.2,0],['Minneapolis',1.4,0.4,0],['Tampa',1.2,0.55,0],['St. Louis',1.1,0.6,0],['Denver',1.1,0.45,0],
 ['Phoenix',1.0,0.6,1],['Pittsburgh',1.1,0.5,0],['Sacramento',1.0,0.4,0],['Baltimore',1.0,0.4,0],['Indianapolis',0.9,0.65,0],['Portland',0.9,0.25,0],
 ['Southeast small markets',13,0.85,0,1],['Midwest small markets',13,0.75,0,1],['Plains & Mountain small markets',8,0.85,0,1],['Northeast small markets',7,0.45,0,1],['Texas & Gulf small markets',7.3,0.8,0,1],['West small markets',5,0.55,0,1],
];
const RIVALS=[{name:'Meridian Broadcasting',ab:'MBC',col:'#5b8def'},{name:'Atlas Television Network',ab:'ATN',col:'#e2b04d'},{name:'Pinnacle Broadcasting',ab:'PBN',col:'#c4607e'}];
const CABLE=[{n:'Starline (premium cable)',from:1990,mult:1.1},{n:'Vantage (basic cable)',from:1996,mult:0.95},{n:'Cascade+ (streamer)',from:2013,mult:1.7},{n:'Orbit Stream (tech streamer)',from:2016,mult:2.1}];

// ================= NAME / TITLE GENERATORS =================
const CITY=['Chicago','Boston','Miami','Phoenix','Seattle','Baltimore','Denver','Austin','Pittsburgh','Portland','Detroit','New Orleans','Cleveland','San Diego','Memphis','Tucson','Savannah'];
const NOUN=['Fortune','Hearts','Glory','Shadows','Grace','Thunder','Harbor','Silence','Danger','Honor','Ambition','Fire','Destiny','Secrets','Luck','Truth','Roses','Steel','Lights','Diamonds'];
const ADJ=['Final','Lost','Last','Silent','Bright','Crooked','Golden','Iron','Wild','Midnight','Hidden','Broken'];
const TT={
 cop:['{City} Blue','Precinct {N}','{Last} & {Last}','The {Adj} Beat','Night Watch','{City} Homicide','Badge of {Noun}','Major Crimes: {City}','The {Adj} Shift'],
 med:['{City} General','Code {Color}','St. {Last}\'s','Trauma Unit {N}','The Night Shift','Critical Hours','Mercy {Noun}','County Memorial'],
 legal:['{Last} v. {Last}','Reasonable Doubt','The Defenders of {City}','Courtroom {N}','Due Process','Partners at {Last}','Objection!','Burden of Proof'],
 famcom:['The {Last}s','{First} Knows Best','Full {Noun}','Home Sweet {Noun}','My Two {Noun}s','Raising the {Last}s','Suburban {Noun}','Our {Adj} House'],
 workcom:['Night Desk','Shift Happens','{City} Diner','Corporate Ladder','The Staff Room','Channel {N} News Team','The {Last} Building','Coffee & {Noun}','Friends of {First}'],
 anim:['The {Last} Family','{First} & the Mutants','Suburbia Squared','Tooned Out','Planet {Last}'],
 soap:['{City} Heights','The {Last} Inheritance','Secrets of {City}','Velvet {Noun}','Silver {Noun}','Riverside Lane','House of {Last}','Empire of {Noun}'],
 teen:['{City} High','Senior Year','The Bay Kids','Summer at {Last} Point','Varsity {Noun}','Homeroom {N}'],
 scifi:['Beyond {Noun}','The {Adj} Frontier','Station {Greek}','Timeslip','Signal from {Noun}','Starward','The {Adj} Files'],
 reality:['Survive the {Noun}','The Big {Noun}','America\'s Next {Noun}','{Noun} Island','The Final {N}','House of Strangers'],
 game:['Spin for {Noun}','Double Jackpot','Know It All','The {Adj} Wheel','Answer Rush','Million-Dollar {Noun}'],
 variety:['Saturday {Noun} Hour','The {Last} Variety Hour','Late Laughs','Sketchbook','Live from Studio {N}'],
 mag:['Inside Report','Prime Focus','The Investigators','Spotlight Tonight','Hour of Truth','The Ledger'],
 tvm:['A Mother\'s {Noun}','Deadly {Noun}','The {Last} Story','Shattered {Noun}','Murder in {City}','Christmas in {City}','Return to {City} Heights','Innocent {Noun}'],
};
const COLORS=['Blue','Red','Black','Gray','White'];
const GREEK=['Omega','Delta','Sigma','Theta','Kappa'];
function genTitle(g){
 const pat=pick(TT[g]||TT.workcom);
 return pat.replace(/\{City\}/g,()=>pick(CITY)).replace(/\{Noun\}/g,()=>pick(NOUN)).replace(/\{Adj\}/g,()=>pick(ADJ)).replace(/\{Last\}/g,()=>pick(LAST)).replace(/\{First\}/g,()=>pick(FIRST)).replace(/\{N\}/g,()=>ri(2,99)).replace(/\{Color\}/g,()=>pick(COLORS)).replace(/\{Greek\}/g,()=>pick(GREEK));
}
const HOOKS={
 cop:['Small-town detectives','Undercover vice squad','Cold case unit','Partners from opposite worlds'],
 med:['Gritty night-shift ER','Rural clinic doctors','Elite surgical residency','Military field hospital'],
 legal:['Public defenders','Big-firm power players','Prosecutors vs. the mob','Ex-con turned lawyer'],
 famcom:['Blended family chaos','Single parent juggling it all','Three generations under one roof','Blue-collar family, no filter'],
 workcom:['Struggling local TV station','Twenty-somethings in a coffeehouse','Small-town newspaper','Dysfunctional ad agency'],
 anim:['Dysfunctional cartoon family','Talking-animal satire','Teen misfit superheroes'],
 soap:['Oil-rich family feud','Wine country dynasty','Fashion empire betrayal','Political family secrets'],
 teen:['Rich kids, poor kids','Small-town football','Boarding school secrets','Garage band dreams'],
 scifi:['Deep-space crew','Time travelers fix history','Alien next door','Government paranormal unit'],
 reality:['Castaways compete','Talent search','Dating competition','Strangers share a house'],
 game:['Trivia ladder','Big-money wheel','Celebrity panel'],
 variety:['Sketch comedy troupe','Music & comedy hour'],
};
const LOG={
 cop:['a burned-out detective is partnered with the rookie who arrested her brother','two cops from opposite sides of the tracks work the city\'s most dangerous beat','a precinct of misfits is the last line between a city and its mob'],
 med:['a brilliant surgeon with a secret addiction runs the busiest ER in the state','young doctors survive 36-hour shifts, impossible patients and each other','a big-city doctor is exiled to a clinic where every patient knows her name'],
 legal:['a disgraced attorney rebuilds her career one impossible client at a time','a powerhouse firm discovers its biggest client is a killer','a public defender takes on the cases no one else will touch'],
 famcom:['a widowed dad raises three kids with help from his outrageous in-laws','two families merge under one roof and nobody is happy about it','a working mom keeps a chaotic household from flying apart'],
 workcom:['the worst-rated local news team in America refuses to give up','six friends navigate love and rent from the same coffeehouse couch','a tiny ad agency pitches big clients with zero budget'],
 anim:['a hopeless suburban dad drags his family into ever-bigger disasters','a town of talking animals mirrors everything wrong with America'],
 soap:['two dynasties fight over an empire built on lies','a family matriarch will do anything to keep her children\'s secrets buried','a glamorous widow returns to the town that ruined her'],
 teen:['a scholarship kid crashes the world of the wealthiest teens in town','a small-town team carries the hopes of everyone who never left'],
 scifi:['a ragtag crew is stranded on the far side of the galaxy','two agents investigate cases the government swears never happened','a time traveler must fix history without erasing herself'],
 reality:['strangers compete for a life-changing prize while the cameras never stop','ordinary people get one shot at stardom'],
 game:['contestants race the clock for a jackpot that grows every night'],
 variety:['a troupe of unknowns tackles the week\'s news with sketches and music'],
};
const FLAWS=[
 {t:'Great dialogue, but the lead character is unlikable',fx:{broad:-0.1}},
 {t:'Too expensive to shoot on location',fx:{cost:1.2}},
 {t:'Pacing sags after the first act',fx:{q:-0.05}},
 {t:'Premise may not sustain beyond one season',fx:{fatigue:1}},
 {t:'Tone swings wildly between comedy and tragedy',fx:{q:-0.04,broad:-0.04}},
 {t:'Feels derivative of a rival hit',fx:{buzz:-0.08}},
 {t:'Ensemble too large for the budget',fx:{cost:1.12}},
 {t:'Content will spook conservative affiliates',fx:{edge:18}},
 {t:'Skews old: weak with 18–49',fx:{youth:-0.15}},
 {t:'Lead role demands a rare kind of actor',fx:{castdep:1}},
];
const NOTES=[
 {id:'younger',t:'Demand a younger cast for the 18–49 demo',fx:{youth:0.15,q:-0.03},m:-0.12},
 {id:'soften',t:'Tone down the violence and sex for sponsors',fx:{edge:-20,broad:0.08,q:-0.04},m:-0.15},
 {id:'romance',t:'Add a will-they-won\'t-they romance',fx:{broad:0.07,q:-0.02},m:-0.08},
 {id:'episodic',t:'Make it episodic (case-of-the-week) for syndication',fx:{broad:0.06,q:-0.04,synd:1},m:-0.1},
 {id:'rep',t:'Broaden the cast\'s representation',fx:{rep:25,q:0.01},m:0},
 {id:'star',t:'Write in a part for a bankable star',fx:{buzz:0.1,cost:1.12},m:-0.06},
 {id:'edgy',t:'Push it edgier to cut through the clutter',fx:{edge:20,q:0.03,youth:0.08,broad:-0.06},m:0.06},
 {id:'cross',t:'Broaden it for a crossover audience',fx:{broad:0.08,auth:-0.25},m:-0.12,aud:1},
 {id:'consult',t:'Bring in community consultants',fx:{auth:0.15,q:0.01},m:0,aud:1},
];
const BACKGROUNDS={
 news:{n:'Former news producer',d:'Credibility starts higher and the news division costs 25% less.'},
 agent:{n:'Former talent agent',d:'Talent asks 15% less and A-listers are likelier to say yes.'},
 adexec:{n:'Madison Avenue ad executive',d:'Advertisers trust you sooner; upfront prices are 10% higher.'},
 finance:{n:'Wall Street financier',d:'An extra $30M of seed money and a more patient board.'},
 theater:{n:'Theater & literary producer',d:'Creative execs read the slush pile better; prestige starts higher.'},
};
const MGMT={
 visionary:{n:'Visionary',d:'Pilots test higher, but development costs 10% more.'},
 counter:{n:'Bean counter',d:'Overhead is 20% lower; talent morale recovers slower.'},
 showman:{n:'Showman',d:'Buzz builds faster, and scandals swing harder.'},
 diplomat:{n:'Diplomat',d:'Affiliates and talent warm to you faster.'},
};
const SKIN=['#f6d5b8','#e8b98f','#c98e62','#a26a43','#7a4a2c','#4e2f1c'];
const HAIRC=['#1b1410','#3b2416','#6b4423','#a8743a','#d9b26b','#8a8a8a','#b0402a'];
const SUIT=['#22303f','#3a3f47','#5a2a2a','#2f4a3a','#4a3d6b','#7a6a55','#1d1d22'];
const HAIRS=['Short crop','Side part','Bob','Long','Curly','Bald','Bun'];
const LOGOC=['#ff4545','#2ec4b6','#4d8dff','#f4c95d','#ff6b9a','#ffffff'];
const NIGHTS=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const CELLS=['8:00','8:30','9:00','9:30','10:00','10:30'];
const NIGHT_HUT=[1,1,0.98,1.05,0.86,0.8,1.04];
const HOUR_HUT=[0.93,1,0.94];
const SWEEPS=[[6,9,'February'],[18,21,'May'],[28,31,'July'],[45,48,'November']];
const MILESTONES=[[6,'February sweeps'],[18,'May sweeps'],[20,'Upfronts & renewals'],[28,'July sweeps'],[37,'Emmy Awards'],[38,'Fall premieres'],[45,'November sweeps'],[52,'Board annual review']];
const inSweeps=(w=G.week)=>SWEEPS.find(s=>w>=s[0]&&w<=s[1]);
