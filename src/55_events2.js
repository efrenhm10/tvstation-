
// ================= PERSONAL, EMPIRE & AUDIENCE EVENTS =================
MAJOR_EVT.push('mycontract','poach','rivalDeal');
Object.assign(EVT,{
 mycontract:{make:c=>{const b=G.board,me=G.me;
  c.raise=b>72?0.35:b>58?0.18:b>42?0.06:b>25?0:-0.2;c.len=b>25?156:52;
  return {title:c.len<100?'The board offers you a one-year probation deal':'Your contract is up: the board makes an offer',
   body:`Your ${fm(me.salary)}-a-year deal has run out. With board confidence at ${Math.round(b)}/100, the compensation committee offers ${c.raise>=0?`a ${pct(c.raise)} raise`:`a ${pct(-c.raise)} pay cut`} on a ${c.len/52}-year deal (${fm(me.salary*(1+c.raise))} a year). Your industry reputation is ${Math.round(me.rep)}/100, which is your leverage.`,
   from:'Board compensation committee',block:true,choices:[
    {l:'Sign the offer',d:`${fm(me.salary*(1+c.raise))}/yr for ${c.len/52} year${c.len>52?'s':''}`},
    {l:'Push for a bigger deal',d:`Odds about ${pct(clamp(0.3+me.rep/220+(b-50)/150,0.05,0.9))}. If they balk, confidence drops`},
    {l:'Take more stock instead of a raise',d:'Salary stays flat; +0.5% of the company'},
    {l:'Walk away',d:'Ends this game: you leave on your own terms'}]}},
  resolve:(c,i)=>{const me=G.me;me.talks=0;
   if(i===3){G.over={why:'walked',t:G.t};return 'You clean out your office.'}
   if(i===2){me.shares+=0.005;me.contractEnd=G.t+c.len;return `Done: salary stays ${fm(me.salary)}, and your stake rises to ${(me.shares*100).toFixed(2)}%.`}
   if(i===1){const p=clamp(0.3+me.rep/220+(G.board-50)/150,0.05,0.9);
    if(chance(p)){me.salary*=1+c.raise+0.25;me.bonusT=Math.min(1.2,me.bonusT+0.1);me.contractEnd=G.t+156;press('Broadcast Ledger',`${G.player.name} lands a rich new deal at ${G.net.name}`);return `They blinked. ${fm(me.salary)} a year, a bigger bonus target and three years.`}
    G.board=clamp(G.board-6,0,100);me.salary*=1+c.raise;me.contractEnd=G.t+c.len;return `The board refused to budge and resents being squeezed (confidence −6). You signed their original offer.`}
   me.salary*=1+c.raise;me.contractEnd=G.t+c.len;return `Signed: ${fm(me.salary)} a year.`}},
 poach:{make:c=>{const me=G.me;
  const opts=[...G.rivals.filter((r,i)=>i!==G.emp?.sister).map(r=>r.name),...CABLE.filter(x=>G.year>=x.from).map(x=>x.n.replace(/ \(.*\)/,''))];
  c.who=c.who||pick(opts);const streamer=CABLE.some(x=>x.n.startsWith(c.who)&&x.from>=2013);
  c.sal=c.sal||me.salary*rnd(1.6,2.4)*(streamer?1.3:1);c.sign=c.sign||c.sal*rnd(0.6,1.5);
  return {title:`${c.who} wants you`,body:`${c.who} has quietly offered you their top job: ${fm(c.sal)} a year plus a ${fm(c.sign)} signing bonus (you make ${fm(me.salary)}). Word is already leaking to the trades, and your board knows.`,from:'Your agent',choices:[
   {l:'Turn it down',d:'Loyalty: board confidence +3, reputation +2'},
   {l:'Use it to get a raise',d:`Odds about ${pct(clamp(0.35+G.board/200,0.1,0.85))}: a raise, or the board calls your bluff`},
   {l:`Take the job`,d:'Ends this game: you jump to the competition'}]}},
  resolve:(c,i)=>{const me=G.me;if(i<2)me.offers=(me.offers||0)+1;
   if(i===0){G.board=clamp(G.board+3,0,100);me.rep=clamp(me.rep+2,0,100);return 'You stay. The board is touched.'}
   if(i===1){if(chance(clamp(0.35+G.board/200,0.1,0.85))){const old=me.salary;me.salary=Math.max(me.salary*1.3,c.sal*0.75);G.board=clamp(G.board-2,0,100);return `The board matched most of it: salary up from ${fm(old)} to ${fm(me.salary)}.`}
    G.board=clamp(G.board-8,0,100);me.rep=clamp(me.rep-2,0,100);return 'The board called your bluff and told you to take it if you want it. You stayed, a little smaller. Confidence −8.'}
   me.wealth+=c.sign*0.6;G.over={why:'poached',to:c.who,t:G.t};return `You sign with ${c.who}.`}},
 rivalDeal:{make:c=>{const r=G.rivals[c.r];c.price=c.price||rivalPrice(r);c.fcc=G.year<2004?0.35:0.2;
  return {title:`Buy ${r.name}?`,body:`Bankers say ${r.name} can be had for about ${fm(c.price)}. The parent company will finance 75%; you put up ${fm(c.price*0.25)} in cash and carry the rest as debt. Owning two networks needs FCC approval (about ${pct(1-c.fcc)} likely); a rejection costs a 3% break-up fee. As sister networks you stop fighting each other head to head, and you keep their profits.`,from:'Investment bankers',choices:[{l:'Make the offer',d:`${fm(c.price*0.25)} cash + ${fm(c.price*0.75)} debt`},{l:'Walk away',d:'Nothing happens'}],def:1}},
  resolve:(c,i)=>{if(i===1)return 'Maybe another year.';const r=G.rivals[c.r];
   if(!spend(c.price*0.25))return 'We could not raise the cash.';
   if(chance(c.fcc)){const fee=c.price*0.03;G.cash-=fee;G.cash+=c.price*0.25;press('Broadcast Ledger',`FCC blocks ${G.net.name}'s bid for ${r.name}`);return `The FCC blocked the deal. We paid a ${fm(fee)} break-up fee.`}
   G.emp.debt+=c.price*0.75;G.emp.sister=c.r;r.sister=true;
   for(const row of r.grid)for(const x of row)x.pull*=0.85;for(const k in r.dp)r.dp[k]*=0.9;r.aggr*=0.5;
   for(const m of G.markets)if(m.cl<1){m.cl=Math.max(m.cl,0.8);m.interest=clamp(m.interest+20,0,100)}
   G.me.rep=clamp(G.me.rep+8,0,100);press('Broadcast Ledger',`${G.net.name} swallows ${r.name} in a ${fm(c.price)} deal`);
   return `It's done. ${r.name} is now our sister network: its schedule stops attacking ours, its profits flow to us, and its affiliates help clear our weak markets.`}},
 audStereo:{make:c=>({title:`Advocates say "${sn(c.s)}" trades in stereotypes`,body:`Community groups and critics say our ${AUD[S(c.s)?.aud]?.s||''} show was written by people who don't know the community, and it shows. Viewers it was made for are tuning out.`,from:'Head of Publicity',choices:[{l:'Hire writers & consultants from the community',d:`About ${fm(0.3*costInf())}. Authenticity up a lot`},{l:'Defend the show',d:'Prestige −2; the core audience keeps drifting'},{l:'Retool it for a crossover audience',d:'Broader appeal, less authenticity'}],def:0}),
  resolve:(c,i)=>{const s=S(c.s);if(!s)return '';
   if(i===0){if(!spend(0.3*costInf()))return '';s.auth=clamp((s.auth??0.4)+0.32);s.q=clamp(s.q+0.015);return 'New voices in the room. The next episodes land, and advocates notice.'}
   if(i===1){G.prestige=Math.max(0,G.prestige-2);s.auth=clamp((s.auth??0.4)-0.05);return 'The statement goes over badly.'}
   s.broad=clamp(s.broad+0.06);s.auth=clamp((s.auth??0.4)-0.1);return 'Retooled. More casual viewers, fewer devoted ones.'}},
 audPreempt:{make:c=>{const s=S(c.s);const n=G.markets.filter(m=>m.cons>0.6&&m.cl>0).length;return {title:`Stations refuse to air "${sn(c.s)}"`,body:`Owners of affiliates in ${n||'several'} conservative markets say this week's ${AUD[s?.aud]?.s||''} storyline is "not right for our viewers" and plan to preempt it. A few sponsors are wavering too.`,from:'Head of Affiliate Relations',choices:[{l:'Stand by the episode',d:'Heartland trust down; prestige, buzz and authenticity up'},{l:'Offer those stations a substitute episode',d:'Keeps the peace; critics grumble'},{l:'Recut the episode for everyone',d:'Authenticity and prestige down'}],def:1}},
  resolve:(c,i)=>{const s=S(c.s);if(!s)return '';
   if(i===0){heartland(-4);G.prestige+=3;s.buzz=clamp(s.buzz+0.05);s.auth=clamp((s.auth??0.5)+0.04);press('Broadcast Ledger',`${G.net.name} airs "${s.title}" episode despite affiliate revolt`);return 'It airs everywhere we can. Critics cheer; some station owners fume.'}
   if(i===1){heartland(1);G.prestige=Math.max(0,G.prestige-1);return 'Those stations air a rerun instead. The controversy fades.'}
   s.auth=clamp((s.auth??0.5)-0.12);s.edge=clamp(s.edge-8,0,100);G.prestige=Math.max(0,G.prestige-2);return 'Recut. The writers are furious and the community notices what was cut.'}},
});
function tickAud(){
 if(G.decisions.length>=7)return;
 for(const s of G.shows){const k=audK(s);if(!k||s.status!=='air')continue;
  if((s.auth??0.5)<0.4&&chance(0.012)){decide('audStereo',{s:s.id});return}
  if(chance(0.03*AUD[k].heart*Math.max(0,0.75-era('prog'))*(1+s.edge/100))){decide('audPreempt',{s:s.id});return}}
}
function audAwards(){
 const el=G.shows.filter(s=>audK(s)&&(s.auth??0)>0.6&&s.q>0.55&&(s.ss?.n||s.aired)>=6&&s.status!=='cancelled');
 for(const s of el)if(chance(0.4)){G.prestige+=2;s.buzz=clamp(s.buzz+0.05);mail('Head of Publicity',`"${s.title}" wins a media award`,`Advocacy and media groups honor "${esc(s.title)}" for authentic ${AUD[s.aud].s} storytelling. Prestige +2.`);press('The Coast Wire',`"${s.title}" honored for its ${AUD[s.aud].s} storytelling`)}
}
