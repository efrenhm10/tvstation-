
// ================= REWORKING A SHOW (retools, script doctors, new direction) =================
// Each fix can be used once per season. Fixes that need time put the show "in the shop":
// it keeps its slot but airs repeats until the new episodes are ready.
const RW={
 doctor:{n:'Bring in a script doctor',d:'Punch up the writing. Critics and viewers notice.',c:0.12,w:2,talk:0},
 retool:{n:'Retool the premise',d:'A creative overhaul: new direction, new hook, fresh press. A gamble: it can come out better or worse.',c:0.5,w:4,talk:0},
 tone:{n:'Change the tone',d:'Pick a new tone below.',c:0.2,w:3,talk:0},
 younger:{n:'Retarget younger viewers',d:'Younger storylines and characters for the 18–49 demo.',c:0.15,w:2,talk:0},
 safer:{n:'Make it advertiser-safe',d:'Tone down sex and violence: ad rates recover, critics shrug.',c:0.05,w:1,talk:1},
 edgier:{n:'Push it edgier',d:'Cut through the clutter: younger, buzzier, riskier for sponsors.',c:0.08,w:1,talk:1},
 consult:{n:'Bring in writers from the community',d:'For audience-focused shows that feel inauthentic.',c:0.2,w:2,talk:0,aud:1},
 revamp:{n:'New set, segments & producers',d:'A fresh look and new recurring bits.',c:0.3,w:2,talk:2},
 direction:{n:'Flip the editorial direction',d:'Go tabloid for ratings, or upscale for advertisers.',c:0.05,w:1,talk:2},
};
const isTalkS=s=>s.kind==='talk'||s.kind==='news';
function rwAvail(s,k){
 const f=RW[k];const talk=isTalkS(s);
 if(talk&&f.talk===0)return false;if(!talk&&f.talk===2)return false;
 if(f.aud&&!audK(s))return false;if(k==='direction'&&s.kind==='news')return false;
 return true;
}
function rwUsed(s,k){return s.rw&&s.rw.season===s.season&&s.rw.used.includes(k)}
function rwCost(s,k){return RW[k].c*costInf()*(TIERS[s.tier]?.m||1)}
function rwDiag(s){
 const out=[];const talk=isTalkS(s);const st=s.ss?.n?seasonStats(s):null;
 if(!talk){
  const w=T(s.writerId);
  if(!w)out.push({t:'No showrunner: quality is slipping every week.',fix:'srun'});
  else if(w.known.skill&&w.skill<0.45)out.push({t:`Showrunner ${esc(w.name)} isn't strong enough for this show.`,fix:'srun'});
  if(s.q<0.5)out.push({t:`Critics say the writing is weak (${Math.round(s.q*100)}/100).`,fix:'doctor'});
  if(s.season>=5||s.fatigue>0)out.push({t:`It's getting stale${s.season>=5?` in season ${s.season}`:''}. A retool can freshen it.`,fix:'retool'});
  if(trend(s.g)<0.85)out.push({t:`${GEN[s.g].n}s are out of fashion right now. A new tone or premise could help.`,fix:'tone'});
  if(s.youth<0.45&&(!st||st.young<0.95))out.push({t:'Its audience skews old, so advertisers pay less for it.',fix:'younger'});
  if(castScore(s.cast)<0.42)out.push({t:'The cast isn\'t strong enough to carry it.',fix:'cast'});
  if(audK(s)&&(s.auth??0.5)<0.45)out.push({t:`The ${AUD[s.aud].s} audience it was made for doesn't find it authentic.`,fix:'consult'});
 }else{
  if(s.buzz<0.25)out.push({t:'Nobody is talking about it. A revamp would get it noticed.',fix:'revamp'});
  const H=s.hosts.map(T).filter(Boolean);if(H.length&&avg(H.map(h=>h.morale))<0.45)out.push({t:'The hosts are unhappy, and it shows on air.',fix:'revamp'});
  if(!H.length)out.push({t:'It has no host.',fix:'host'});
 }
 if(s.edge>era('prog')*85+6)out.push({t:'Too racy for today\'s advertisers: its ad rates are discounted.',fix:'safer'});
 if(s.status==='air'&&!talk){const p=gridPos(s.id);const best=slotAdvice(s,1,true)[0];if(p&&best){const cur=slotEst(s,p.n,p.c);if(best.rating>cur.rating*1.25)out.push({t:`It would likely do better at ${slotName(best)} (est. ${f1(best.rating)} vs ${f1(cur.rating)} now).`,fix:'move',n:best.n,c:best.c})}}
 return out;
}
function rwApply(s,k,tone){
 const w=T(s.writerId);const hit=x=>{if(w)w.morale=clamp(w.morale-x*(w.temper==='Auteur'?1.8:1))};
 if(k==='doctor'){s.q=clamp(s.q+rnd(0.05,0.1),0,0.93);hit(0.08);return 'sharper scripts'}
 if(k==='retool'){const fans=(s.last?.rel||0)>0.2;s.q=clamp(s.q+rnd(-0.04,0.13),0.1,0.93);s.broad=clamp(s.broad+rnd(-0.05,0.1));s.fatigue=0;s.buzz=clamp(s.buzz+(fans?-0.03:0.07));hit(0.12);return fans?'a new direction (some loyal fans are grumbling)':'a new direction and a burst of press'}
 if(k==='tone'&&tone&&tone!==s.tone){s.tone=tone;if(tone==='prestige'){s.edge=clamp(s.edge+12,0,100);s.broad=clamp(s.broad-0.06);s.q=clamp(s.q+0.02)}else if(tone==='broad'){s.edge=clamp(s.edge-15,0,100);s.broad=clamp(s.broad+0.1)}else{s.edge=clamp(s.edge+8,0,100);s.broad=clamp(s.broad+0.05);s.buzz=clamp(s.buzz+0.04)}hit(0.1);return `a ${TONES[tone].toLowerCase()} tone`}
 if(k==='younger'){s.youth=clamp(s.youth+0.12);s.q=clamp(s.q-0.01);hit(0.05);return 'younger storylines'}
 if(k==='safer'){s.edge=clamp(s.edge-18,0,100);s.broad=clamp(s.broad+0.05);s.q=clamp(s.q-0.01);hit(0.08);return 'advertiser-safe content'}
 if(k==='edgier'){s.edge=clamp(s.edge+15,0,100);s.youth=clamp(s.youth+0.06);s.q=clamp(s.q+0.02);s.broad=clamp(s.broad-0.05);s.buzz=clamp(s.buzz+0.03);return 'a sharper edge'}
 if(k==='consult'){s.auth=clamp((s.auth??0.5)+0.25);s.q=clamp(s.q+0.01);return 'more authentic storytelling'}
 if(k==='revamp'){s.buzz=clamp(s.buzz+0.1);for(const h of s.hosts.map(T).filter(Boolean))h.morale=clamp(h.morale+0.06);return 'a new set and segments'}
 if(k==='direction'){s.tabloid=!s.tabloid;return s.tabloid?'a tabloid direction':'an upscale direction'}
 return '';
}
function startRework(s,keys,tone){
 const cost=sum(keys.map(k=>rwCost(s,k)));if(!spend(cost))return false;
 const weeks=Math.max(...keys.map(k=>RW[k].w));
 if(!s.rw||s.rw.season!==s.season)s.rw={season:s.season,used:[]};s.rw.used.push(...keys);
 s.shop={until:G.t+weeks,keys,tone,prevHold:!!s.hold};
 if(s.status==='air'&&!isTalkS(s))s.hold=true;
 press('Broadcast Ledger',`${G.net.name} sends "${s.title}" back to the writers' room for a rework`);
 return {cost,weeks};
}
function tickRework(){
 for(const s of G.shows){if(!s.shop||G.t<s.shop.until)continue;
  const res=s.shop.keys.map(k=>rwApply(s,k,s.shop.tone)).filter(Boolean);s.hold=s.shop.prevHold;s.shop=null;
  mail('Head of Programming',`"${s.title}" is back from its rework`,`The new episodes feature ${res.join(', ')}. Critics now rate it ${Math.round(s.q*100)}/100. ${s.status==='air'?'New episodes resume this week.':'It\'s ready to schedule.'}`,true);
 }
}
