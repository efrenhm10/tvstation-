
// ================= AUDIENCE FOCUS (culturally specific programming) =================
// size: share of TV homes in the core community; ad: how advertisers valued that audience
// in each era (historical undervaluation early, a premium for young multicultural viewers later);
// under: how underserved the audience is on broadcast TV (fewer competing shows = more loyalty);
// heart: how nervous conservative station owners get (mostly an early-era problem).
const AUD={
 gen:{n:'General audience',s:'',d:'Broad stories for everyone.'},
 black:{n:'Black American stories',s:'Black',size:[0.12,0.12,0.125,0.13,0.13,0.135,0.135,0.14,0.14],ad:[0.8,0.84,0.9,0.95,1,1.03,1.06,1.07,1.07],under:[1,0.95,0.7,0.7,0.8,0.75,0.6,0.55,0.55],loyal:0.9,youth:0.08,heart:0.12,
  d:'Black families and communities, told from the inside. Historically a huge, loyal and underserved audience that built upstart networks; early advertisers undervalued it.'},
 latino:{n:'Latino & Hispanic stories',s:'Latino',size:[0.07,0.08,0.095,0.11,0.13,0.15,0.165,0.18,0.19],ad:[0.76,0.8,0.86,0.93,1,1.04,1.08,1.1,1.1],under:[1,1,1,0.95,0.9,0.85,0.8,0.75,0.72],loyal:1.0,youth:0.1,heart:0.08,
  d:'Latino families, neighborhoods and ambitions. The fastest-growing audience in America and barely on English-language TV for decades.'},
 asian:{n:'Asian American stories',s:'Asian American',size:[0.02,0.025,0.03,0.035,0.04,0.045,0.05,0.055,0.06],ad:[0.85,0.88,0.92,0.96,1.02,1.06,1.1,1.12,1.12],under:[1,1,1,1,1,0.95,0.85,0.8,0.8],loyal:1.6,youth:0.06,heart:0.06,
  d:'Asian American families and lives. A small but affluent audience almost never seen on network TV until the 2010s.'},
 lgbtq:{n:'LGBTQ+ stories',s:'LGBTQ+',size:[0.04,0.045,0.05,0.055,0.06,0.07,0.08,0.09,0.1],ad:[0.55,0.62,0.72,0.85,0.95,1.02,1.06,1.08,1.08],under:[1,1,1,0.95,0.85,0.75,0.65,0.6,0.6],loyal:1.2,youth:0.12,heart:0.55,
  d:'Gay, lesbian, bisexual and trans lives. In the 1980s and early 90s sponsors fled and stations refused to air episodes; by the 2010s these shows were mainstream hits.'},
};
// Premise loglines for focused shows, by genre family. Varied, specific, not stereotypes.
const AUD_LOG={
 black:{com:['a big Philadelphia family runs a neighborhood barbershop where everyone has an opinion','four friends share a Brooklyn brownstone and the ups and downs of their twenties','an upwardly mobile couple moves back to the old block to raise their kids','a first-generation student navigates freshman year at a historically Black college'],
  dra:['a Chicago family dynasty fights to keep its funeral-home business and its secrets','a young public defender returns home to Atlanta and takes on the system that failed her father','three generations of a Detroit family live through the city\'s rise and fall','a gospel choir director holds a struggling church and a whole neighborhood together']},
 latino:{com:['three generations share one roof above the family bakery in San Antonio','a Miami family runs a chaotic quinceañera-planning business','a bilingual kid translates for her immigrant parents and gets them into trouble','a Cuban-American dad runs his household like he runs his restaurant: loudly'],
  dra:['a Los Angeles family builds a trucking empire while hiding where it came from','a young nurse from the Rio Grande Valley fights for her patients and her undocumented mother','two rival families feud over a Texas ranch for three generations','a Puerto Rican cop in the Bronx polices the neighborhood she grew up in']},
 asian:{com:['an immigrant family opens a motel off the interstate and takes on small-town America','two Korean-American sisters launch a startup out of their parents\' dry-cleaners','a Filipino-American nurse family juggles shift work, gossip and a very full house','a Chinese-American dad tries to keep his restaurant open and his kids on the honor roll'],
  dra:['a Vietnamese-American family builds a fishing business on the Gulf Coast','a Japanese-American family\'s story from internment to Silicon Valley','a Korean-American lawyer defends the clients nobody else will take in Koreatown','an Indian-American surgeon fights hospital politics and family expectations']},
 lgbtq:{com:['a gay couple tries to adopt and finds out their families are the real challenge','four friends navigate love, work and brunch in a big-city neighborhood','a lesbian couple opens a bed-and-breakfast in a very small town','a trans high-school teacher wins over a skeptical faculty lounge'],
  dra:['young people find family in New York\'s ballroom scene in the late 1980s','a closeted senator\'s son comes out in the middle of a campaign','a family drama about a father who comes out at sixty','an emergency-room doctor fights to treat patients through the AIDS crisis']},
};
const audK=s=>s&&s.aud&&s.aud!=='gen'&&AUD[s.aud]?s.aud:null;
const audE=(k,f)=>lerpK(AUD[k][f],yearF());
function audShare(k){return G.shows.filter(x=>x.status==='air'&&x.aud===k).length}
// Extra pull from a loyal core audience. Several of your own shows chasing the same
// community split it; authenticity decides whether the community embraces the show.
function audBoost(s){
 const k=audK(s);if(!k)return 0;const A=AUD[k];
 const own=Math.max(1,audShare(k));
 let b=audE(k,'size')*A.loyal*audE(k,'under')*(0.5+0.75*(s.auth??0.5))/Math.sqrt(own);
 if(k==='lgbtq')b+=0.05*Math.max(0,era('prog')-0.5); // allies
 if(G.year<2000&&clearance()<0.9)b*=1.15; // the upstart's niche: the Big Three ignore these viewers
 return b;
}
function audAd(s){const k=audK(s);return k?audE(k,'ad'):1}
function audTag(s){const k=audK(s);return k?`<span class="pill aud">${AUD[k].s}</span>`:''}

// ================= PERSONAL: YOUR CAREER & WEALTH =================
// Historical US stock market returns (approximate S&P 500 price change, %)
const MKT={1985:26,1986:15,1987:2,1988:12,1989:27,1990:-7,1991:26,1992:4,1993:7,1994:-2,1995:34,1996:20,1997:31,1998:27,1999:20,2000:-10,2001:-13,2002:-23,2003:26,2004:9,2005:3,2006:14,2007:4,2008:-38,2009:23,2010:13,2011:0,2012:13,2013:30,2014:11,2015:-1,2016:10,2017:19,2018:-6,2019:29,2020:16,2021:27,2022:-19,2023:24,2024:23};
const HOUSE={1990:-2,1991:-3,2007:-5,2008:-12,2009:-8,2010:-4,2011:-3,2012:2,2020:10,2021:17,2022:6};
const INVEST={
 cash:{n:'Savings & bonds',d:'Safe and dull: about 4–6% early, 1–3% in the 2010s.',r:y=>(y<2000?6:y<2008?4:y<2022?1.5:4.5)},
 index:{n:'Stock index fund',d:'Rides the real market: the 1987 crash, the 90s boom, the dot-com bust, 2008.',r:y=>MKT[y]??rnd(-12,25)},
 aggr:{n:'Aggressive tech & media stocks',d:'Bigger booms, much bigger busts (think 2000–2002).',r:y=>{const m=MKT[y]??rnd(-15,28);return y>=1995&&y<=1999?m*1.8:y>=2000&&y<=2002?m*2.3:y===2008?m*1.4:m*1.4+2}},
};
const LIFESTYLE=[
 {k:'la',n:'House in the Hollywood Hills',p:1.6,app:'house',fx:'Agents come to dinner: talent a bit likelier to say yes.',rep:2},
 {k:'ny',n:'Upper East Side apartment',p:1.4,app:'house',fx:'Madison Avenue dinners: advertiser confidence +3.',rep:2},
 {k:'malibu',n:'Malibu beach house',p:3.2,app:'house',fx:'The industry party house. Reputation +4.',rep:4},
 {k:'art',n:'Contemporary art collection',p:0.9,app:6,fx:'Appreciates about 6% a year.',rep:2},
 {k:'cars',n:'Classic car collection',p:0.5,app:3,fx:'Holds its value.',rep:1},
 {k:'jet',n:'Private jet share',p:3.5,app:-9,fx:'Station tours cost 30% less and work better.',rep:2},
 {k:'yacht',n:'Yacht',p:5,app:-8,fx:'Reputation +3. The tabloids love it.',rep:3},
 {k:'found',n:'Media scholarship foundation',p:2,app:null,fx:'Funds young writers from every background: prestige +3, reputation +5. Not an asset you can sell.',rep:5},
];
function initMe(){
 const bg=G.player.bg;
 G.me={salary:0.45*costInf(),bonusT:0.5,wealth:bg==='finance'?3:bg==='agent'?2:1.2,shares:0.005,contractEnd:G.t+156,rep:30,invest:'index',assets:[],log:[],offers:0,lastBonus:0,title:'President',peak:0};
}
function hasPerk(k){return !!G.me?.assets?.some(a=>a.k===k)}
function netVal(){
 const ci=costInf();const fy=G.fy[G.fy.length-1];
 const ttm=sum(G.hist.slice(-52).map(h=>h.rev-h.cost))*(52/Math.max(1,Math.min(52,G.hist.length)));
 const lib=sum(G.shows.filter(s=>s.owned).map(s=>s.totalEps||0));
 const v=clearance()*900*ci+(ttm>0?ttm*9:ttm*2)+lib*1.2*ci+empVal()+Math.max(0,G.cash)*0.6-(G.emp?.debt||0);
 return Math.max(60*ci,v);
}
function myStake(){return (G.me?.shares||0)*netVal()}
function myAssets(){return sum((G.me?.assets||[]).filter(a=>a.v!=null).map(a=>a.v))}
function netWorth(){return (G.me?.wealth||0)+myAssets()+myStake()}
function tickMe(){
 const me=G.me;if(!me)return;
 me.wealth+=me.salary/52*0.6; // after tax
 const r=INVEST[me.invest].r(G.year)/100;
 if(me.wealth>0)me.wealth*=Math.pow(1+r,1/52);
 for(const a of me.assets){if(a.v==null)continue;const L=LIFESTYLE.find(x=>x.k===a.k);const app=L.app==='house'?(HOUSE[G.year]??4):L.app;a.v*=Math.pow(1+app/100,1/52)}
 const nw=netWorth();if(nw>me.peak)me.peak=nw;
 if(G.t>=me.contractEnd&&!G.decisions.some(d=>d.key==='mycontract')&&!me.talks){me.talks=1;decide('mycontract',{})}
 // rivals come calling when you are hot
 if(me.rep>45&&!G.decisions.some(d=>d.key==='poach')&&chance(0.0035*(me.rep-40)/10))decide('poach',{});
}
function annualMe(d){
 const me=G.me;if(!me)return;
 const f=clamp((d+6)/12,0,2);const bonus=me.salary*me.bonusT*f;me.wealth+=bonus*0.6;me.lastBonus=bonus;
 let grant=0;if(G.board>=50){grant=0.0015;me.shares+=grant}
 me.rep=clamp(me.rep+d/2.5+(G.emmys-(G.fy[G.fy.length-2]?.em??0))*1.5+(clearance()>0.9?1:0)+(G.prestige>40?1:0)-(G.cash<0?4:0),0,100);
 me.log.push({y:G.year,salary:me.salary,bonus,nw:netWorth(),rep:me.rep});if(me.log.length>50)me.log.shift();
 mail('Board compensation committee',`Your ${G.year} bonus: ${fm(bonus)}`,`Target bonus is ${pct(me.bonusT)} of your ${fm(me.salary)} salary; the board paid ${pct(f)} of target after this year's review.${grant?` You were also granted ${(grant*100).toFixed(2)}% more of the company's stock.`:' No stock grant this year: board confidence is below 50.'} Your stake is now ${(me.shares*100).toFixed(2)}%, worth about ${fm(myStake())}.`);
}

// ================= EMPIRE: ACQUISITIONS & INTERNATIONAL =================
const EMP=[
 {k:'studio',n:'Production studio lot',from:1985,price:110,kind:'studio',d:'Make shows on your own lot: every owned series costs 10% less, and you rent stages to others.'},
 {k:'c_kids',n:'Kidzone (kids cable channel)',from:1985,price:70,base:0.42,kind:'cable',d:'Saturday-morning money every day of the week.'},
 {k:'c_music',n:'Amp (music video channel)',from:1985,price:45,base:0.4,kind:'cable',fade:2000,d:'Huge with teens in the 80s and 90s. Fades once music moves online.'},
 {k:'c_latino',n:'Canal Sol (Spanish-language network)',from:1986,price:55,base:0.32,kind:'cable',syn:'latino',grow:1,d:'Telenovelas and news for a fast-growing audience. Your Latino-focused shows feed it.'},
 {k:'c_sports',n:'Sports cable network',from:1987,price:240,base:1.1,kind:'cable',d:'Expensive rights, loyal viewers, big carriage fees.'},
 {k:'c_urban',n:'Pulse (Black entertainment channel)',from:1988,price:65,base:0.38,kind:'cable',syn:'black',d:'Music, comedy and reruns for Black audiences. Your Black-focused shows feed it.'},
 {k:'c_comedy',n:'Laugh Track (comedy channel)',from:1989,price:85,base:0.48,kind:'cable',synG:'com',d:'Stand-up and sitcom reruns. Your owned comedies feed it.'},
 {k:'c_life',n:'Hearth (lifestyle channel)',from:1990,price:80,base:0.45,kind:'cable',d:'Cooking, homes and TV movies.'},
 {k:'c_news',n:'24-hour news channel',from:1991,price:150,base:0.8,kind:'cable',needNews:1,d:'Needs a news division. Your bureaus and anchors power it; it boosts credibility.'},
 {k:'c_pride',n:'Spectrum (LGBTQ+ channel)',from:2004,price:55,base:0.24,kind:'cable',syn:'lgbtq',d:'The first channel made for LGBTQ+ viewers. Your LGBTQ+ shows feed it.'},
 {k:'film',n:'Film studio',from:1993,price:400,base:1.5,kind:'film',d:'Theatrical movies for your Sunday nights, plus box-office swings.'},
];
const INTL=[
 {k:'can',n:'Canada',from:1985,office:4,chan:{from:1988,price:80},size:0.6,likes:['famcom','workcom','cop'],d:'Next door and watching your shows already; local-content rules mean co-productions.'},
 {k:'uk',n:'UK & Ireland',from:1985,office:6,chan:{from:1989,price:120},size:0.9,likes:['legal','med','workcom','soap'],d:'Buys American dramas and comedies, and sells you formats.'},
 {k:'latam',n:'Latin America',from:1985,office:5,chan:{from:1991,price:100},size:1.1,likes:['soap','famcom','game'],syn:'latino',d:'Loves soaps and family comedy. Your Latino-focused shows travel especially well.'},
 {k:'eur',n:'Continental Europe',from:1985,office:8,chan:{from:1990,price:180},size:1.5,likes:['cop','scifi','soap','anim'],d:'Satellite and private TV explode after 1990.'},
 {k:'asia',n:'Asia-Pacific',from:1988,office:8,chan:{from:1993,price:200},size:1.7,likes:['scifi','teen','reality','anim'],d:'Fast-growing pay TV across Japan, Australia, India and Southeast Asia.'},
 {k:'mea',n:'Middle East & Africa',from:1995,office:6,chan:{from:1998,price:110},size:0.7,likes:['game','reality','cop'],d:'Satellite channels open the region in the late 90s.'},
];
// international TV money grows with satellite & pay TV, then streaming eats it
const INTL_CURVE=[0.6,0.8,1.1,1.4,1.6,1.7,1.5,1.25,1.1];
function initEmp(){G.emp={owned:[],intl:{},debt:0,sister:null,log:[]}}
function cableCurve(){return era('cable')/0.3}
function empItemWeek(e,a){
 const ci=costInf();
 if(e.kind==='studio'){return 0.25*ci}
 let p=e.base*ci*cableCurve()*(a.perf||1);
 if(e.kind==='film')p=e.base*ci*(a.perf||1)*(1-era('stream')*0.6);
 if(e.fade&&G.year>e.fade)p*=Math.max(0.2,1-(G.year-e.fade)*0.07);
 if(e.grow)p*=1+audE('latino','size')*3;
 if(e.syn)p*=1+0.12*audShare(e.syn);
 if(e.synG)p*=1+0.06*G.shows.filter(s=>s.owned&&GEN[s.g]?.fam===e.synG&&s.totalEps>=22).length;
 if(e.needNews)p*=G.news?0.7+G.cred/100:0.3;
 return p;
}
function libraryFor(likes){return G.shows.filter(s=>s.owned&&(s.kind==='scripted'||s.kind==='unscripted')&&s.totalEps>=13)}
function intlWeek(r,st){
 const ci=costInf();const lib=libraryFor();const cur=lerpK(INTL_CURVE,yearF());
 let rev=0,cost=0;
 if(st.office){rev+=sum(lib.map(s=>s.q*(r.likes.includes(s.g)?1.5:1)*(r.syn&&s.aud===r.syn?2:1)))*0.035*ci*r.size*cur;cost+=0.08*ci}
 if(st.chan){rev+=r.size*0.55*ci*cur*(1+lib.length*0.03)*(st.perf||1);cost+=r.size*0.2*ci}
 return {rev,cost};
}
function empWeek(){
 if(!G.emp)return {rev:0,cost:0,int:0};
 let rev=0,cost=0;
 for(const a of G.emp.owned){const e=EMP.find(x=>x.k===a.k);if(!e)continue;a.last=empItemWeek(e,a);rev+=a.last}
 for(const r of INTL){const st=G.emp.intl[r.k];if(!st)continue;const w=intlWeek(r,st);st.last=w.rev-w.cost;rev+=w.rev;cost+=w.cost}
 const sis=G.emp.sister!=null?G.rivals[G.emp.sister]:null;
 if(sis){const p=avg(sis.grid.flat().map(x=>x.pull));G.emp.sisLast=(p-35)*0.35*costInf()*(1-era('other'))/0.85;rev+=Math.max(0,G.emp.sisLast);if(G.emp.sisLast<0)cost-=G.emp.sisLast}
 const int=(G.emp.debt||0)*0.0016;cost+=int;
 return {rev,cost,int};
}
function empItemVal(e,a){if(e.kind==='studio')return e.price*costInf()*0.85;return Math.max(e.price*0.3*costInf(),(a.last??empItemWeek(e,a))*52*6)}
function empVal(){
 if(!G.emp)return 0;let v=0;
 for(const a of G.emp.owned){const e=EMP.find(x=>x.k===a.k);if(e)v+=empItemVal(e,a)}
 for(const r of INTL){const st=G.emp.intl[r.k];if(st&&st.chan)v+=r.chan.price*costInf()*1.2}
 if(G.emp.sister!=null)v+=rivalPrice(G.rivals[G.emp.sister])*0.8;
 return v;
}
function rivalPrice(r){return avg(r.grid.flat().map(x=>x.pull))*60*costInf()*(1-era('other')*0.6)}
function canBuyRival(){return G.year>=1996&&G.emp&&G.emp.sister==null&&clearance()>0.85}
function cableBuyPrice(e){if(e.kind==='studio')return e.price*costInf();return Math.max(e.price*0.6*costInf(),empItemWeek(e,{perf:1})*52*7)}
function annualEmp(){
 if(!G.emp)return;
 for(const a of G.emp.owned){a.perf=clamp((a.perf||1)*rnd(0.9,1.12),0.6,1.5)}
 for(const k in G.emp.intl){const st=G.emp.intl[k];if(st.chan)st.perf=clamp((st.perf||1)*rnd(0.9,1.12),0.6,1.5)}
 if(G.emp.debt>0){const pay=Math.min(G.emp.debt,Math.max(0,G.cash-100*costInf())*0.25);if(pay>0){G.cash-=pay;G.emp.debt-=pay;mail('Treasury',`Paid down ${fm(pay)} of acquisition debt`,`Remaining debt: ${fm(G.emp.debt)}.`)}}
}
