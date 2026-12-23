// ================= UI STATE =================
const UI={tab:'desk',modal:null,auto:false,pendingModal:null,rv:0,cc:{name:'Jordan Avery',age:38,bg:'news',style:'visionary',skin:2,hair:1,hc:0,suit:0,gl:false,net:'Horizon Broadcasting',ab:'HBN',logo:0,seed:150,diff:'easy',autoMemo:true},talentKind:'actor',mand:{g:'workcom',hook:0,tone:'broad',tier:2,fmt:'series',tvmType:'drama',w:null},tdev:null};
const $=id=>document.getElementById(id);
function toast(msg){const box=$('toast');const el=document.createElement('div');el.textContent=msg;box.appendChild(el);while(box.children.length>3)box.firstChild.remove();setTimeout(()=>el.remove(),4500)}

// ================= ART =================
function face(o,sz=56){
 const s=SKIN[o.skin%6],h=HAIRC[o.hc%7],su=SUIT[o.suit%7],hs=o.hair%7;
 const back={2:'<path d="M15 40c-3-17 4-28 17-28s20 11 17 28c-2 0-4-2-4-6 0-8-4-13-13-13s-13 5-13 13c0 4-2 6-4 6z"/>',3:'<path d="M14 56c-5-26 1-44 18-44s23 18 18 44c-3-4-4-12-5-20-1-8-5-12-13-12s-12 4-13 12c-1 8-2 16-5 20z"/>',4:'<circle cx="19" cy="24" r="8"/><circle cx="26" cy="16" r="9"/><circle cx="38" cy="16" r="9"/><circle cx="45" cy="24" r="8"/><circle cx="32" cy="13" r="9"/>'}[hs]||'';
 const front={0:'<path d="M19 27c0-10 6-15 13-15s13 5 13 15c-2-5-6-8-13-8s-11 3-13 8z"/>',1:'<path d="M18 29c-1-11 6-17 14-17 9 0 15 6 14 16-3-6-9-8-18-7-4 1-7 3-10 8z"/>',2:'<path d="M19 27c1-9 6-13 13-13s12 4 13 13c-4-4-8-5-13-5s-9 1-13 5z"/>',3:'<path d="M19 27c1-9 6-13 13-13s12 4 13 13c-5-5-9-6-13-6s-8 1-13 6z"/>',4:'',5:'<path d="M19 30c0-3 1-5 2-6M45 30c0-3-1-5-2-6" stroke-width="3" stroke="'+h+'" fill="none"/>',6:'<circle cx="32" cy="9" r="6"/><path d="M19 27c0-10 6-14 13-14s13 4 13 14c-3-5-7-7-13-7s-10 2-13 7z"/>'}[hs]||'';
 return `<svg class="face" viewBox="0 0 64 64" width="${sz}" height="${sz}" aria-hidden="true"><rect width="64" height="64" rx="10" fill="#26323f"/><g fill="${h}">${back}</g><path d="M7 64c2-13 12-18 25-18s23 5 25 18z" fill="${su}"/><path d="M25 46l7 9 7-9z" fill="#eef1f4"/><rect x="27" y="38" width="10" height="9" rx="3" fill="${s}"/><ellipse cx="32" cy="29" rx="12.5" ry="14.5" fill="${s}"/><g fill="${h}">${front}</g><circle cx="27" cy="30" r="1.6" fill="#1b1410"/><circle cx="37" cy="30" r="1.6" fill="#1b1410"/><path d="M28 37q4 3 8 0" stroke="#5a2a20" stroke-width="1.6" fill="none" stroke-linecap="round"/>${o.gl?'<g fill="none" stroke="#111" stroke-width="1.4"><rect x="22" y="26.5" width="9" height="7" rx="2"/><rect x="33" y="26.5" width="9" height="7" rx="2"/><path d="M31 29h2"/></g>':''}</svg>`;
}
function tface(t,sz=40){if(!t)return '';const a=Math.floor(t.seed*1e7);return face({skin:a%6,hair:(a>>3)%7,hc:t.age>58?5:(a>>6)%7,suit:(a>>9)%7,gl:(a>>12)%5===0},sz)}
function logo(sz=40,ab,col){ab=ab??G.net.ab;col=col??LOGOC[G.net.logo];return `<svg viewBox="0 0 80 48" width="${sz*1.66}" height="${sz}" aria-hidden="true"><rect x="1" y="1" width="78" height="46" rx="10" fill="#0b0f14" stroke="${col}" stroke-width="2"/><circle cx="16" cy="24" r="9" fill="${col}"/><circle cx="16" cy="24" r="4" fill="#0b0f14"/><text x="49" y="32" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="24" fill="${col}">${esc(ab)}</text></svg>`}
function crt(){
 const c=UI.cc,col=LOGOC[c.logo];
 const bars=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'].map((b,i)=>`<rect x="${92+i*44}" y="96" width="44" height="170" fill="${b}"/>`).join('');
 const low=['#0000c0','#131313','#c000c0','#131313','#00c0c0','#131313','#c0c0c0'].map((b,i)=>`<rect x="${92+i*44}" y="266" width="44" height="26" fill="${b}"/>`).join('');
 return `<svg viewBox="0 0 520 520" role="img" aria-label="A 1985 wood-grain television showing color bars and your network's logo">
 <defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8a5a32"/><stop offset="1" stop-color="#4b2a14"/></linearGradient>
 <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <pattern id="scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="2" fill="#000" opacity=".18"/></pattern>
 <radialGradient id="glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient>
 <clipPath id="scr"><rect x="92" y="96" width="308" height="196" rx="26"/></clipPath></defs>
 <circle cx="250" cy="220" r="250" fill="url(#glow)"/>
 <ellipse cx="260" cy="470" rx="220" ry="18" fill="#000" opacity=".45"/>
 <path d="M200 58L140 0M300 58L380 4" stroke="#b8bec6" stroke-width="5" stroke-linecap="round"/><circle cx="140" cy="2" r="7" fill="#d5d9de"/><circle cx="380" cy="6" r="7" fill="#d5d9de"/>
 <ellipse cx="250" cy="62" rx="56" ry="14" fill="#2b2f35"/>
 <rect x="40" y="62" width="440" height="330" rx="34" fill="url(#wood)"/>
 <path d="M60 90q200-18 400 0M60 140q200-14 400 4M60 330q200 10 400-6" stroke="#3b200e" stroke-width="2" fill="none" opacity=".5"/>
 <rect x="70" y="80" width="352" height="234" rx="34" fill="#15171a"/>
 <g clip-path="url(#scr)">${bars}${low}
  <rect x="92" y="96" width="308" height="196" fill="url(#scan)"/>
  <circle cx="246" cy="180" r="62" fill="#0b0f14" stroke="${col}" stroke-width="5"/>
  <text x="246" y="194" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="44" fill="${col}">${esc((c.ab||'NEW').slice(0,4))}</text>
  <text x="246" y="226" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="16" fill="#e9eef3">1985</text>
  <rect x="92" y="96" width="308" height="196" fill="url(#glass)"/></g>
 <rect x="428" y="96" width="34" height="200" rx="10" fill="#2a1a0e"/>
 <circle cx="445" cy="124" r="11" fill="#c9ccd1"/><circle cx="445" cy="124" r="3" fill="#555"/><circle cx="445" cy="162" r="11" fill="#c9ccd1"/><circle cx="445" cy="162" r="3" fill="#555"/>
 ${[0,1,2,3,4,5].map(i=>`<rect x="434" y="${196+i*14}" width="22" height="5" rx="2" fill="#140c06"/>`).join('')}
 <rect x="70" y="330" width="380" height="40" rx="10" fill="#2a1a0e"/><text x="90" y="356" font-family="Barlow Condensed" font-weight="600" font-size="17" fill="#d9b26b">CHANNEL ${esc(c.ab||'')}</text>
 <rect x="90" y="392" width="20" height="62" rx="4" fill="#2a1a0e"/><rect x="410" y="392" width="20" height="62" rx="4" fill="#2a1a0e"/></svg>`;
}

// ================= TITLE / CHARACTER CREATION =================
function hasSave(){try{return !!localStorage.getItem('ptu-save-v1')}catch(e){return false}}
function renderTitle(){
 const c=UI.cc;
 const sw=(key,arr)=>`<div class="sw">${arr.map((col,i)=>`<button aria-label="${key} ${i+1}" class="${c[key]===i?'sel':''}" style="background:${col}" data-act="cc" data-k="${key}" data-v="${i}"></button>`).join('')}</div>`;
 $('app').innerHTML=`<div class="title"><div class="art">${crt()}</div><div class="form">
 <h1>Prime Time Upstart</h1>
 <p>March 1985. The Big Three own 98% of American living rooms. You've just been named founding president of a brand-new fourth broadcast network: no hits, patchy UHF affiliates and skeptical advertisers. You have until 2030 to build an empire, if the board doesn't fire you first.</p>
 ${hasSave()?'<p><button class="pri" data-act="load">Continue saved game</button></p>':''}
 <h3>Your executive</h3>
 <div class="row" style="align-items:flex-start"><div id="ccface">${face(c,96)}</div><div class="sp">
 <label for="cc-name">Name</label><input type="text" id="cc-name" data-cc="name" value="${esc(c.name)}" maxlength="30">
 <label for="cc-age">Age: <span id="ccage">${c.age}</span></label><input type="range" id="cc-age" data-cc="age" min="28" max="62" value="${c.age}"></div></div>
 <label>Skin tone</label>${sw('skin',SKIN)}
 <div class="g2" style="gap:8px"><div><label for="cc-hair">Hair</label><select id="cc-hair" data-cc="hair">${HAIRS.map((h,i)=>`<option value="${i}" ${c.hair===i?'selected':''}>${h}</option>`).join('')}</select></div>
 <div><label for="cc-gl">Glasses</label><select id="cc-gl" data-cc="gl"><option value="0">No</option><option value="1" ${c.gl?'selected':''}>Yes</option></select></div></div>
 <label>Hair colour</label>${sw('hc',HAIRC)}
 <label>Suit</label>${sw('suit',SUIT)}
 <label for="cc-bg">Background</label><select id="cc-bg" data-cc="bg">${Object.entries(BACKGROUNDS).map(([k,b])=>`<option value="${k}" ${c.bg===k?'selected':''}>${b.n}</option>`).join('')}</select>
 <p class="small dim" id="ccbg">${BACKGROUNDS[c.bg].d}</p>
 <label for="cc-style">Management style</label><select id="cc-style" data-cc="style">${Object.entries(MGMT).map(([k,b])=>`<option value="${k}" ${c.style===k?'selected':''}>${b.n}</option>`).join('')}</select>
 <p class="small dim" id="ccst">${MGMT[c.style].d}</p>
 <h3 style="margin-top:18px">Your network</h3>
 <div class="g2" style="gap:8px"><div><label for="cc-net">Network name</label><input type="text" id="cc-net" data-cc="net" value="${esc(c.net)}" maxlength="32"></div>
 <div><label for="cc-ab">Call letters</label><input type="text" id="cc-ab" data-cc="ab" value="${esc(c.ab)}" maxlength="4"></div></div>
 <label>Logo colour</label>${sw('logo',LOGOC)}
 <label for="cc-seed">Seed money</label><select id="cc-seed" data-cc="seed"><option value="200" ${c.seed==200?'selected':''}>Deep-pocketed owner: $200M</option><option value="150" ${c.seed==150?'selected':''}>Standard: $150M</option><option value="100" ${c.seed==100?'selected':''}>Shoestring: $100M</option></select>
 <h3 style="margin-top:18px">How hard?</h3>
 <label for="cc-diff">Difficulty</label><select id="cc-diff" data-cc="diff">${Object.entries(DIFF).map(([k,v])=>`<option value="${k}" ${c.diff===k?'selected':''}>${v.n}</option>`).join('')}</select>
 <p class="small dim" id="ccdf">${DIFF[c.diff].d}</p>
 <label class="chk"><input type="checkbox" id="cc-am" data-cc="autoMemo" ${c.autoMemo?'checked':''}> Staff handle routine memos for me (you still decide the big ones)</label>
 <p style="margin-top:18px"><button class="pri" data-act="start" style="min-height:48px;font-size:18px">Sign the papers and go on air</button></p>
 </div></div>`;
}

// ================= HEADER / LAYOUT =================
const TABS=[['desk','Exec desk'],['sched','Schedule & sweeps'],['acq','Acquisitions'],['dev',"Writers' room"],['talent','Talent & casting'],['news','News & talk'],['aff','Affiliates & sales'],['emp','Empire'],['me','You'],['inbox','Inbox & press']];
function dateLabel(){const d=new Date(G.year,0,1+(G.week-1)*7);d.setDate(d.getDate()-((d.getDay()+6)%7));return d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})}
function tickerHTML(){
 const it=[];const L=G.last;
 if(L){for(const id in L.shows){const s=S(id),o=L.shows[id];if(s)it.push(`<em>${esc(G.net.ab)}</em>${esc(s.title)} ${f1(o.rating)}/${Math.round(o.share*100)} · 18–49 ${f1(o.demo)}`)}
  G.rivals.forEach((r,i)=>it.push(`<em>${r.ab}</em>primetime avg ${f1(L.rivalAvg[i]||0)}`));}
 for(const p of G.press.slice(0,5))it.push(`<em>${esc(p.src)}</em>${esc(p.h)}`);
 if(!it.length)it.push('<em>NIELSEN</em>No ratings yet: schedule some programming');
 const s=it.join('');return `<div class="ticker" aria-label="Nielsen and trade ticker"><div>${s}${s}</div></div>`;
}
function renderGame(){
 document.documentElement.style.setProperty('--acc',DECADES[decade()].acc);
 const L=G.last?.fin;const pl=L?L.rev-L.cost:0;const blocked=G.decisions.some(d=>d.block);
 const urgent=G.decisions.length;
 $('app').innerHTML=`<div id="top"><div class="hdr">
 <div class="logo">${logo(34)}<div class="stat"><b style="font-size:19px">${esc(G.net.name)}</b><span>Week of ${dateLabel()} · ${DECADES[decade()].n}</span></div></div>
 <div class="sp"></div>
 <div class="stat"><b class="${G.cash<0?'bad':''}">${fm(G.cash)}</b><span>Cash</span></div>
 <div class="stat"><b class="${pl>=0?'good':'bad'}">${L?(pl>=0?'+':'')+fm(pl):'—'}</b><span>Last week</span></div>
 <div class="stat"><b>${pct(clearance())}</b><span>Clearance</span></div>
 <div class="stat"><b class="${G.board<25?'bad':G.board<45?'warn':''}">${Math.round(G.board)}</b><span>Board</span></div>
 <div class="row" style="gap:6px"><button class="pri" data-act="adv" data-n="1" ${blocked||G.over?'disabled':''}>Next week</button><button data-act="adv" data-n="4" ${blocked||G.over?'disabled':''}>+4 weeks</button><button data-act="adv" data-n="ms" ${blocked||G.over?'disabled':''} title="Advance to the next milestone">To milestone</button><button class="ghost" data-act="help">Help</button><button data-act="menu" title="Go back to the start screen">Start screen</button><claude-share></claude-share></div>
 </div>${tickerHTML()}
 <nav class="tabs" role="tablist">${TABS.map(([k,n])=>`<button role="tab" class="${UI.tab===k?'on':''}" data-act="tab" data-t="${k}">${n}${k==='inbox'&&urgent?`<span class="badge">${urgent}</span>`:''}</button>`).join('')}</nav></div>
 <main id="main">${blocked?`<div class="card hot" style="margin-bottom:14px"><b>Time is paused.</b> ${G.decisions.filter(d=>d.block).map(d=>`<button class="sm pri" data-act="dec" data-id="${d.id}" data-i="0">${esc(d.choices[0].l)}</button>`).join(' ')}</div>`:''}${tipBar()}${TABV[UI.tab]()}</main>`;
}
function render(){
 if(!G){renderTitle();return}
 renderGame();
 if(G.over&&!UI.modal)UI.modal={t:'over'};
 if(UI.pendingModal&&!UI.modal){UI.modal={t:UI.pendingModal};UI.pendingModal=null}
 if(!UI.modal&&!UI.auto&&G.repQ?.length&&!G.over){const r=G.repQ.shift();UI.modal={t:r.k,...r};try{localStorage.setItem('ptu-save-v1',JSON.stringify(G))}catch(e){}}
 renderModal();
}

// ================= SMALL WIDGETS =================
const bar=(v,col)=>`<div class="bar"><i style="width:${Math.round(clamp(v)*100)}%;${col?'background:'+col:''}"></i></div>`;
const gdot=g=>`<span class="gcol" style="background:${gcol(g)}"></span>`;
function showSlot(s){
 for(let n=0;n<7;n++)for(let c=0;c<6;c++)if(G.sched[n][c]===s.id)return NIGHTS[n]+' '+CELLS[c];
 for(const k in G.dp)if(G.dp[k]===s.id)return DP[k].n+' '+DP[k].time;return '';
}
function kindLabel(s){if(s.kind==='talk'||s.kind==='news')return FMT[s.fmt].n;if(s.kind==='tvm')return s.mini?'Miniseries':s.backdoor?'Backdoor pilot':'TV movie';return GEN[s.g].n}
function spark(arr,w=120,h=28,col='var(--sup)'){
 if(arr.length<2)return '';const mx=Math.max(...arr,0.1);const pts=arr.map((v,i)=>`${(i/(arr.length-1)*w).toFixed(1)},${(h-2-v/mx*(h-4)).toFixed(1)}`).join(' ');
 return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="${col}" stroke-width="2"/></svg>`;
}
function stars(v){const n=Math.round(clamp(v)*5);return '★'.repeat(n)+'☆'.repeat(5-n)}
function dchoices(d){return `<div class="row" style="margin-top:6px">${d.choices.map((c,i)=>`<button class="sm ${i===0?'pri':''}" data-act="dec" data-id="${d.id}" data-i="${i}" title="${esc(c.d)}">${esc(c.l)}</button>`).join('')}</div>${d.choices.some(c=>c.d)?`<p class="tiny dim">${d.choices.filter(c=>c.d).map(c=>esc(c.l)+': '+esc(c.d)).join(' · ')}</p>`:''}`}
function decCard(d){return `<div class="mail u"><b>${esc(d.title)}</b> <span class="tiny dim">${esc(d.from||'')} · week ${d.w}, ${d.y}</span><p class="small">${d.body}${d.ctx?.id&&T(d.ctx.id)&&!d.body.includes('tprof')?`<br>${talentSummary(T(d.ctx.id))} <a href="#" data-act="tprof" data-id="${d.ctx.id}">Full profile</a>`:''}</p>${dchoices(d)}</div>`}

// ================= TAB: EXEC DESK =================
const TABV={};
TABV.desk=()=>{
 const p=G.player,L=G.last,F=L?.fin;
 const shows=L?Object.keys(L.shows).map(id=>[S(id),L.shows[id]]).filter(x=>x[0]):[];
 const dps=L?Object.entries(L.dp||{}).map(([k,o])=>[S(o.id),o,k]).filter(x=>x[0]):[];
 const avgUps=shows.length?avg(shows.map(x=>x[1].ups)):0.4;
 const liveShare=shows.length?avg(shows.map(x=>x[1].rating/x[1].l7)):1;
 const rows=[...shows.map(([s,o])=>`<tr><td>${gdot(s.g)}<a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a>${o.cells&&s.last?.isNew===false?' <span class="pill">rerun</span>':''}</td><td>${NIGHTS[o.n]} ${CELLS[o.c]}</td><td class="n">${f1(o.rating)} / ${Math.round(o.share*100)}</td><td class="n">${f1(o.demo)}</td><td class="n">${f1(o.rating)} → ${f1(o.l7)}</td><td class="n">${pct(o.ups)}</td><td class="n ${o.rev-o.cost>=0?'good':'bad'}">${fm(o.rev-o.cost)}</td></tr>`),
  ...dps.map(([s,o,k])=>`<tr><td><span class="gcol" style="background:var(--talk)"></span><a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a></td><td>${DP[k].n}</td><td class="n">${f1(o.rating)} / ${Math.round(o.share*100)}</td><td class="n">${f1(o.demo)}</td><td class="n">live</td><td class="n">${pct(o.ups)}</td><td class="n ${o.rev-o.cost>=0?'good':'bad'}">${fm(o.rev-o.cost)}</td></tr>`)].join('');
 const H=G.hist.slice(-52);
 const mx=Math.max(0.5,...H.map(h=>Math.abs(h.rev-h.cost)));
 const plBars=H.map((h,i)=>{const v=h.rev-h.cost;const y=v>=0?50-v/mx*46:50;return `<rect x="${i*6}" y="${y.toFixed(1)}" width="5" height="${Math.max(1,Math.abs(v)/mx*46).toFixed(1)}" fill="${v>=0?'var(--good)':'var(--bad)'}"/>`}).join('');
 const rivalRows=L?[[G.net.ab,F.avgRating,LOGOC[G.net.logo]],...G.rivals.map((r,i)=>[r.ab,L.rivalAvg[i]||0,r.col])]:[];
 const rmx=Math.max(1,...rivalRows.map(r=>r[1]));
 const D=DECADES[decade()];
 const ms=[];for(let k=0,w=G.week,y=G.year;k<60&&ms.length<4;k++){w++;if(w>52){w=1;y++}const m=MILESTONES.find(x=>x[0]===w);if(m)ms.push(`<li>Week ${w}, ${y}: ${m[1]} <span class="dim">(${k+1} wk)</span></li>`)}
 return `<div class="g2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));margin-bottom:14px">${nextCard()}${goalsCard()}</div><div class="g2" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr))">
 <div class="card"><div class="row">${face(p,72)}<div class="sp"><h2 style="margin:0">${esc(p.name)}</h2><div class="small dim">President, ${esc(G.net.name)} · age ${p.age+G.year-1985}</div><div class="small">${BACKGROUNDS[p.bg].n} · ${MGMT[p.style].n}</div></div></div>
 <label>Board confidence ${Math.round(G.board)}/100</label><div class="meter"><i style="left:calc(${Math.round(G.board)}% - 2px)"></i></div>
 <div class="g3" style="margin-top:12px;grid-template-columns:repeat(2,minmax(0,1fr))">
 ${[['Prestige',G.prestige],['News credibility',G.cred],['Advertiser confidence',G.adConf],['Affiliate trust',avg(G.markets.filter(m=>m.cl>0).map(m=>m.trust))]].map(([n,v])=>`<div><div class="small dim">${n} <b style="color:var(--ink)">${Math.round(v)}</b></div>${bar(v/100)}</div>`).join('')}</div>
 <p class="small dim" style="margin-top:10px">Emmys won: ${G.emmys} · Peabodys: ${G.peabodys} · Seasons on air: ${G.year-1985}</p></div>
 <div class="card ${G.decisions.length?'hot':''}"><h3>Corporate & FCC desk ${G.decisions.length?`<span class="pill r">${G.decisions.length} need sign-off</span>`:''}</h3>
 ${G.decisions.length?G.decisions.slice(0,3).map(decCard).join('')+(G.decisions.length>3?`<p><a href="#" data-act="tab" data-t="inbox">${G.decisions.length-3} more in the inbox</a></p>`:''):'<p class="dim">No memos waiting. Unanswered memos are decided by your staff after three weeks.</p>'}</div></div>
 <div class="card" style="margin-top:14px"><div class="row"><h3 style="margin:0">Live Nielsen ratings: last week</h3><span class="sp"></span>${G.last?'<button class="sm" data-act="report">Season report & recommendations</button>':''}</div>
 ${rows?`<div class="scroll"><table class="stack"><thead><tr><th>Show</th><th>Slot</th><th class="n">Rating / share</th><th class="n">18–49</th><th class="n">Live → L+7</th><th class="n">Upscale</th><th class="n">Weekly P&L</th></tr></thead><tbody>${rows}</tbody></table></div>`:'<p class="dim">Nothing aired yet. Open <a href="#" data-act="tab" data-t="sched">Schedule & sweeps</a> and fill a night.</p>'}
 ${F?`<p class="small dim">Primetime average ${f1(F.avgRating)} household rating · ${f1(F.D)} in 18–49 (${salesMetric()} currency) · revenue ${fm(F.rev)} vs costs ${fm(F.cost)}${F.mgUsed>0.5?` · ${Math.round(F.mgUsed)} spots used for make-goods`:''}</p>`:''}</div>
 <div class="g2" style="margin-top:14px">
 <div class="card"><h3>Network vs the Big Three</h3>${rivalRows.map(r=>`<div class="row small" style="margin:6px 0"><b style="width:46px">${esc(r[0])}</b><div class="sp"><div class="bar" style="height:14px"><i style="width:${r[1]/rmx*100}%;background:${r[2]}"></i></div></div><span style="width:40px;text-align:right">${f1(r[1])}</span></div>`).join('')||'<p class="dim">No data yet.</p>'}
 <h4 style="margin-top:14px">Demographics</h4>
 <div class="small">Household income tiers</div>
 ${[['Upscale',avgUps],['Middle',clamp(1-avgUps-0.25)],['Lower',0.25]].map(([n,v])=>`<div class="row small"><span style="width:70px">${n}</span><div class="sp">${bar(v,'var(--com)')}</div><span style="width:40px;text-align:right">${pct(v)}</span></div>`).join('')}
 <div class="small" style="margin-top:8px">Live vs time-shifted</div>
 <div class="row small"><span style="width:70px">Live</span><div class="sp">${bar(liveShare,'var(--acc)')}</div><span style="width:40px;text-align:right">${pct(liveShare)}</span></div>
 <div class="row small"><span style="width:70px">DVR/VOD</span><div class="sp">${bar(1-liveShare,'var(--sup)')}</div><span style="width:40px;text-align:right">${pct(1-liveShare)}</span></div></div>
 <div class="card"><h3>Weekly profit, last 52 weeks</h3><svg viewBox="0 0 312 100" width="100%" height="100" preserveAspectRatio="none" aria-label="Weekly profit bars"><line x1="0" y1="50" x2="312" y2="50" stroke="var(--line)"/>${plBars}</svg>
 <div class="row small dim"><span>18–49 trend</span>${spark(H.map(h=>h.demo),220,30)}</div>
 <h4 style="margin-top:12px">Coming up</h4><ul class="small" style="margin:0;padding-left:18px">${ms.join('')}</ul></div>
 <div class="card"><h3>Media landscape, ${G.year}</h3><p class="small"><b>${D.n}.</b> ${D.d}</p>
 ${[['Big four broadcast',1-era('other'),'var(--acc)'],['Cable',era('cable'),'var(--sup)'],['Streaming',era('stream'),'var(--soap)'],['DVR homes',era('dvr'),'var(--com)'],['Cultural openness',era('prog'),'var(--news)']].map(([n,v,c])=>`<div class="row small"><span style="width:130px">${n}</span><div class="sp">${bar(v,c)}</div><span style="width:40px;text-align:right">${pct(v)}</span></div>`).join('')}
 <p class="small dim">Ads sold on ${salesMetric()}. Hot genres now: ${Object.keys(GEN).filter(g=>genAvail(g)&&!['synd','movie'].includes(g)).sort((a,b)=>trend(b)-trend(a)).slice(0,3).map(g=>GEN[g].n.toLowerCase()).join(', ')}.</p></div></div>`;
};

// ================= TAB: SCHEDULE =================
function health(s){const o=s.last;if(!o||o.rel==null)return ['hn','new'];return o.rel>0.27?['hg','hit']:o.rel>0.18?['hf','fine']:o.rel>0.12?['hw','soft']:['hb','struggling']}
function cellTag(s){
 if(s.kind==='synd')return 'Reruns';if(s.kind==='movie')return 'Movie';
 if(s.kind==='tvm')return s.aired>=s.eps?'Repeat':'Premieres';
 if(s.shop)return '<span class="ctag">Reworking</span>';const left=s.eps-s.aired;if(!s.last)return 'Premieres';if(left<=0)return '<span class="ctag warn">Repeats</span>';if(left<=2)return `<span class="ctag warn">${left} new left</span>`;if(s.hold)return '<span class="ctag">On hold</span>';return `${s.aired}/${s.eps}`;
}
function needsSlot(){return G.shows.filter(s=>s.status==='ready'&&((eligibleGrid(0).includes(s)&&!(s.kind==='tvm'&&s.aired>=s.eps))||s.kind==='talk'||(s.kind==='news'&&s.fmt!=='mag')))}
function schedCheck(){
 let open=0;for(let n=0;n<7;n++)for(let c=0;c<6;c+=2)if(!G.sched[n][c]&&!G.sched[n][c+1])open++;
 const air=G.shows.filter(s=>s.status==='air');
 const low=air.filter(s=>(s.kind==='scripted'||s.kind==='unscripted')&&s.eps-s.aired<=2);
 const weak=air.filter(s=>s.kind!=='synd'&&health(s)[0]==='hb');
 const dpOpen=Object.keys(DP).filter(k=>!G.dp[k]).length;
 return {open,low,weak,dpOpen};
}
function readyChip(s){
 const talk=s.kind==='talk'||s.kind==='news';
 if(talk){const ks=Object.keys(DP).filter(k=>!G.dp[k]&&dpOk(k,s));
  return `<div class="chip">${gdot(s.g)}<div style="flex:1;min-width:0"><a href="#" data-act="show" data-id="${s.id}"><b>${esc(s.title)}</b></a><div class="tiny dim">${kindLabel(s)} · weekdays</div><div class="tiny">${ks.length?`Open: ${DP[ks[0]].time}`:'<span class="warn">All its slots are full</span>'}</div></div>${ks.length?`<button class="sm pri" data-act="placedp" data-id="${s.id}" data-k="${ks[0]}">Air it</button>`:`<button class="sm" data-act="tab" data-t="news">News & talk</button>`}</div>`}
 const a=s.kind==='synd'?null:slotAdvice(s,1,true)[0];
 return `<div class="chip">${gdot(s.g)}<div style="flex:1;min-width:0"><a href="#" data-act="show" data-id="${s.id}"><b>${esc(s.title)}</b></a><div class="tiny dim">${kindLabel(s)} · ${GEN[s.g].len/2} hr · ${epsTxt(s)}</div><div class="tiny">${a?`Best open slot: <b>${slotName(a)}</b> (est. ${f1(a.rating)})`:s.kind==='synd'?'Click any open slot on the grid':'<span class="warn">No open slot fits</span>'}</div></div>${a?`<button class="sm pri" data-act="place" data-id="${s.id}" data-n="${a.n}" data-c="${a.c}">Put it there</button>`:''}</div>`;
}
function onAirRows(){
 const order=s=>{const p=gridPos(s.id);if(p)return p.n*10+p.c;const k=Object.keys(DP).indexOf(Object.keys(G.dp).find(k=>G.dp[k]===s.id));return 100+k};
 return G.shows.filter(s=>s.status==='air').sort((a,b)=>order(a)-order(b));
}
TABV.sched=()=>{
 const L=G.last;const sw=inSweeps();const v=UI.sv||'grid';
 const tabs=`<div class="row segs" style="gap:4px;margin-bottom:12px">${[['grid','Week grid'],['year','Season planner'],['list','Everything on the air'],['rivals','Rivals & sweeps']].map(([k,n])=>`<button class="sm ${v===k?'pri':''}" data-act="sv" data-v="${k}">${n}</button>`).join('')}<span class="sp"></span><span class="pill" style="border-color:${phaseOf().col};color:${phaseOf().col}" title="${phaseOf().d}">${phaseOf().n}</span>${sw?`<span class="pill r">${sw[2]} sweeps: week ${G.week-sw[0]+1} of 4</span>`:`<span class="pill">Next sweeps: ${(SWEEPS.find(s=>s[0]>G.week)||SWEEPS[0])[2]}</span>`}<button class="sm" data-act="report">Season report</button></div>`;
 if(v==='list')return tabs+schedList(sw);
 if(v==='rivals')return tabs+schedRivals();
 if(v==='year')return tabs+schedYear();
 let grid=`<div class="hd"></div>${CELLS.map(c=>`<div class="hd">${c}</div>`).join('')}`;
 for(let n=0;n<7;n++){
  grid+=`<div class="nt">${NIGHTS[n]}</div>`;
  for(let c=0;c<6;c++){
   const id=G.sched[n][c];
   if(id&&c>0&&G.sched[n][c-1]===id)continue;
   let span=1;while(id&&c+span<6&&G.sched[n][c+span]===id)span++;
   const s=id&&S(id);
   if(s){const o=L?.shows[id];const h=health(s);grid+=`<button class="cell full ${h[0]}" style="grid-column:span ${span};background:${gcol(s.g)}" data-act="pick" data-n="${n}" data-c="${c}" title="${esc(s.title)}: ${h[1]}"><b>${esc(s.title)}</b><span class="tiny">${cellTag(s)}</span>${plansFor(n,c)[0]&&S(plansFor(n,c)[0].id)?`<span class="tiny nextup">Next: ${esc(S(plansFor(n,c)[0].id).title)}</span>`:''}${o?`<br><span class="rt">${f1(o.rating)}</span> <span class="tiny">· ${f1(o.demo)} demo</span>`:''}</button>`}
   else grid+=`<button class="cell" data-act="pick" data-n="${n}" data-c="${c}">Open<br><span class="tiny">+ add</span></button>`;
  }
 }
 const dps=Object.keys(DP).map(k=>{const s=G.dp[k]&&S(G.dp[k]);const o=L?.dp?.[k];return `<button class="cell ${s?'full '+health(s)[0]:''}" style="${s?'background:var(--talk)':''};min-height:70px" data-act="pickdp" data-k="${k}"><b>${DP[k].n} · ${DP[k].time}</b>${s?esc(s.title):'Open<br><span class="tiny">+ add</span>'}${o?`<br><span class="rt">${f1(o.rating)} · ${f1(o.demo)} demo</span>`:''}</button>`}).join('');
 const need=needsSlot();const ck=schedCheck();
 const canAuto=need.some(s=>s.kind!=='talk'&&s.kind!=='news'&&s.kind!=='synd');
 return tabs+`<div class="card tray"><div class="row"><h3 style="margin:0">Needs a slot${need.length?` (${need.length})`:''}</h3><span class="sp"></span>${canAuto&&ck.open?`<button class="pri" data-act="autofill">Fill open slots for me</button>`:''}</div>
 ${need.length?`<p class="tiny dim">"Put it there" and "Fill open slots" only use <b>empty</b> slots. Nothing already airing is ever taken off without asking you.</p><div class="chips">${need.map(readyChip).join('')}</div>`:'<p class="small dim">Every finished show is on the air. New ones from the Writers\' room and Acquisitions show up here.</p>'}
 <div class="checks">${[[ck.open,`open primetime hour${ck.open===1?'':'s'}`,ck.open?'warn':'good'],[ck.low.length,`show${ck.low.length===1?'':'s'} running out of new episodes`,ck.low.length?'warn':'good',ck.low],[ck.weak.length,`struggling show${ck.weak.length===1?'':'s'}`,ck.weak.length?'bad':'good',ck.weak],[ck.dpOpen,`open weekday slot${ck.dpOpen===1?'':'s'}`,ck.dpOpen?'warn':'good']].map(([nn,t,cl,arr])=>`<span class="ck ${cl}"><b>${nn}</b> ${t}${arr&&arr.length?`: ${arr.slice(0,3).map(s=>`<a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a>`).join(', ')}`:''}</span>`).join('')}</div></div>
 <div class="card" style="margin-top:14px"><h3 style="margin:0 0 4px">Primetime grid</h3>
 <p class="small dim">Click any slot to see what's there and choose what airs. Hour shows take two half-hours; movies take two hours. A strong show hands viewers to the one after it.</p>
 <div class="scroll"><div class="sched">${grid}</div></div>
 <div class="legend tiny"><span><i class="hg"></i>Hit</span><span><i class="hf"></i>Doing fine</span><span><i class="hw"></i>Soft</span><span><i class="hb"></i>Struggling</span><span><i class="hn"></i>New</span></div>
 <h4 style="margin-top:14px">Weekday time slots (Monday to Friday)</h4><div class="dps">${dps}</div></div>`;
};
function schedList(sw){
 const rows=onAirRows();const vault=G.shows.filter(s=>s.kind==='tvm'&&s.aired>=s.eps&&s.status==='ready');
 const row=s=>{const canStunt=sw&&s.stunt!==G.t+1&&s.kind!=='synd'&&s.kind!=='movie';const canSynd=s.owned&&!s.synd&&s.totalEps>=88;const h=health(s);
  return `<tr><td>${gdot(s.g)}<a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a><div class="tiny dim">${kindLabel(s)}</div></td><td>${esc(showSlot(s))}</td><td>${s.last?`${f1(s.last.rating)} <span class="tiny ${h[0]==='hg'?'good':h[0]==='hb'?'bad':h[0]==='hw'?'warn':'dim'}">${h[1]}</span>`:'<span class="dim">new</span>'}</td><td>${epsTxt(s)}</td><td><div class="row" style="gap:4px">
  ${(s.kind==='scripted'||s.kind==='unscripted')?`<button class="sm" data-act="hold" data-id="${s.id}" title="Air repeats and save new episodes for later">${s.hold?'Resume new eps':'Hold new eps'}</button>`:''}
  ${canStunt?`<button class="sm pri" data-act="stunt" data-id="${s.id}" title="Big guest star, wedding or cliffhanger for next week">Sweeps stunt (${fm(0.4*costInf())})</button>`:''}
  ${canSynd?`<button class="sm" data-act="syndsell" data-id="${s.id}">Sell to syndication</button>`:''}
  ${s.kind==='scripted'||s.kind==='unscripted'||isTalkS(s)?`<button class="sm" data-act="rework" data-id="${s.id}">${s.shop?'Reworking':'Rework'}</button>`:''}
  <button class="sm ghost" data-act="unair" data-id="${s.id}" title="Back to the shelf, not cancelled">Take off air</button>
  ${(s.kind==='scripted'||s.kind==='unscripted')?`<button class="sm ghost" data-act="cancel" data-id="${s.id}">Cancel</button>`:''}</div></td></tr>`};
 return `<div class="card"><h3>Everything on the air (${rows.length})</h3><p class="tiny dim">In schedule order: primetime Sunday to Saturday, then weekday slots. "Take off air" puts a show back on the shelf; "Cancel" ends it for good.</p>
 ${rows.length?`<div class="scroll"><table class="stack"><thead><tr><th>Show</th><th>Airs</th><th>Last week</th><th>Episodes</th><th></th></tr></thead><tbody>${rows.map(row).join('')}</tbody></table></div>`:'<p class="dim">Nothing on the air yet.</p>'}</div>
 <div class="card" style="margin-top:14px"><h3>Movie vault (${vault.length})</h3><p class="tiny dim">TV movies that have already aired. Repeat one to fill a hole, or turn a hit into a series.</p>
 ${vault.length?`<div class="chips">${vault.map(s=>{const a=slotAdvice(s,1,true)[0];const r=s.tvmRes||s.last;return `<div class="chip">${gdot(s.g)}<div style="flex:1;min-width:0"><a href="#" data-act="show" data-id="${s.id}"><b>${esc(s.title)}</b></a><div class="tiny dim">${kindLabel(s)}${r?` · drew ${f1(r.rating)}`:''}</div></div>${a?`<button class="sm" data-act="place" data-id="${s.id}" data-n="${a.n}" data-c="${a.c}" title="${slotName(a)}">Repeat ${slotName(a)}</button>`:''}${!s.spun?`<button class="sm ${r?.rel>0.22?'pri':''}" data-act="show" data-id="${s.id}">Make it a series?</button>`:''}</div>`}).join('')}</div>`:'<p class="small dim">No aired movies yet.</p>'}</div>`;
}
function schedRivals(){
 const rv=G.rivals[UI.rv];
 return `<div class="g2"><div class="card"><h3>Rival lineups</h3><div class="row" style="gap:4px">${G.rivals.map((r,i)=>`<button class="sm ${UI.rv===i?'pri':''}" data-act="rv" data-i="${i}">${r.ab}</button>`).join('')}</div>
 <div class="scroll"><table style="margin-top:8px"><thead><tr><th>Night</th><th>8 PM</th><th>9 PM</th><th>10 PM</th></tr></thead><tbody>${rv.grid.map((row,n)=>`<tr><td><b>${NIGHTS[n]}</b></td>${row.map(x=>`<td class="small">${gdot(x.g)}${esc(x.title)}<div class="tiny dim">strength ${Math.round(x.pull)}</div></td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
 <div class="card"><h3>Sweeps tracker</h3>${G.sweepsLog.length?G.sweepsLog.slice(-8).map(x=>`<div class="row small"><span style="width:120px">${x.n} ${x.y}</span><div class="sp">${bar(x.d/Math.max(...G.sweepsLog.map(y=>y.d),0.1),'var(--acc)')}</div><span style="width:80px;text-align:right">${f1(x.d)} <span class="${x.ch>=0?'good':'bad'}">${x.ch>=0?'▲':'▼'}${Math.abs(Math.round(x.ch*100))}%</span></span></div>`).join(''):'<p class="dim">No sweeps completed yet. Sweeps run in February, May, July and November.</p>'}
 <p class="small dim">During sweeps, stunt episodes and two-hour TV movie events pay off most: local ad rates and advertiser renewals are set by these four weeks. Stunt buttons are in "Everything on the air".</p></div></div>`;
}
// ================= TAB: ACQUISITIONS =================
TABV.acq=()=>{
 const owned=G.props.filter(p=>p.optioned);const slush=G.props.filter(p=>!p.optioned);
 return `<div class="card"><h3>Live auctions</h3><p class="small dim">Rival networks${G.year>=1990?', cable channels':''}${G.year>=2013?' and streamers':''} bid against you. Blind auctions take one sealed bid; open auctions are live rounds in the bidding room. Authors favor prestigious networks.</p>
 <div class="g3">${G.auctions.map(a=>{const p=a.prop;return `<div class="pj"><span class="pill">${esc(p.label)}</span> <span class="pill ${a.mode==='open'?'r':''}">${a.mode==='open'?'Open auction':'Blind auction'}</span><b style="margin-top:6px">${esc(p.title)}</b>
  <div class="small">${p.g&&GEN[p.g]?gdot(p.g)+GEN[p.g].n:''}${p.tone?' · '+TONES[p.tone]:''}</div>
  <div class="small dim">${p.buzz!=null&&p.type!=='synd'&&p.type!=='movie'?`Buzz ${stars(p.buzz)} · `:''}${p.short?'Works best as a TV movie or miniseries · ':''}Est. value ${fm(a.value)} · closes in ${a.ends-G.t} wk</div>
  ${a.mode==='blind'?`<div class="row" style="margin-top:6px"><input type="number" id="bid-${a.id}" min="${a.min}" step="0.1" value="${a.playerBid||(+a.value.toFixed(1))}" style="width:110px" aria-label="Sealed bid in millions"><button class="sm pri" data-act="blind" data-id="${a.id}">${a.playerBid?'Update':'Submit'} sealed bid ($M)</button></div>${a.playerBid?`<div class="tiny good">Your sealed bid: ${fm(a.playerBid)}</div>`:''}`:`<button class="sm pri" style="margin-top:6px" data-act="room" data-id="${a.id}">Enter the bidding room</button>`}</div>`}).join('')||'<p class="dim">No auctions open this week.</p>'}</div></div>
 <div class="g2" style="margin-top:14px">
 <div class="card"><h3>Optioned properties</h3>${owned.length?owned.map(p=>`<div class="pj"><b>${esc(p.title)}</b><div class="small">${esc(p.label)} by ${esc(p.author)} · ${gdot(p.g)}${GEN[p.g].n} · ${TONES[p.tone]}</div><div class="small dim">Buzz ${stars(p.buzz)}${p.src==='slush'?' · Scout\'s read '+stars(p.hint):''}${p.short?' · Best as a TV movie/miniseries':''}</div><button class="sm pri" style="margin-top:6px" data-act="develop" data-id="${p.id}">Develop</button></div>`).join(''):'<p class="dim">You own no books, plays or formats yet.</p>'}</div>
 <div class="card"><h3>Slush pile scouting</h3><p class="small dim">Creative executives dig through low-cost material for ${fm(0.03*costInf())}/week. Zero buzz, but hidden sleeper potential.</p>
 ${G.execs.map(e=>`<div class="row" style="margin:6px 0"><b style="width:140px">${esc(e.name)}</b><span class="small dim" style="width:90px">Eye ${stars(e.eye)}</span>${e.task?`<span class="small">Reading ${SLUSH[e.task].n.toLowerCase()} · back in ${e.until-G.t} wk</span>`:`<select id="ex-${e.id}" style="width:auto;flex:1" aria-label="Slush source">${Object.entries(SLUSH).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('')}</select><button class="sm" data-act="exec" data-id="${e.id}">Assign</button>`}</div>`).join('')}
 <button class="sm ghost" data-act="hireexec">Hire another creative exec (${fm(0.3*costInf())})</button>
 ${slush.length?`<h4 style="margin-top:12px">Finds awaiting an option</h4>${slush.map(p=>`<div class="pj"><b>${esc(p.title)}</b><div class="small">${esc(p.label)} · ${gdot(p.g)}${GEN[p.g].n} · ${TONES[p.tone]}${p.short?' · Short-form':''}</div><div class="small dim">Exec's read ${stars(p.hint)} · option ${fm(p.cost)} · expires in ${p.exp-G.t} wk</div><button class="sm pri" style="margin-top:6px" data-act="option" data-id="${p.id}">Option it</button></div>`).join('')}`:''}</div></div>`;
};

// ================= TAB: WRITERS' ROOM =================
function writerOpts(sel){
 const ws=G.talent.filter(t=>t.kind==='writer'&&(t.net==='free'||(t.net==='P'&&!t.showId))).sort((a,b)=>b.skill*(b.known.skill?1:0.5)-a.skill*(a.known.skill?1:0.5));
 return ws.map(w=>`<option value="${w.id}" ${sel===w.id?'selected':''}>${esc(w.name)}: ${w.tier==='A'?'Star showrunner':w.tier==='U'?'Unproven staff writer':'Working writer'} (${w.temper}) · fee ${fm(mandFee(w))}${w.net==='P'?' · under contract':''}</option>`).join('');
}
function writerFit(w,o){
 // o: {g, tone, tier, aud, s (existing show)}
 const why=[];let v=(w.known.skill?w.skill:0.5)*1.4;
 if(w.known.skill&&w.skill>0.72)why.push('Proven, top-tier scripts');else if(!w.known.skill)why.push('Unknown quantity: could be brilliant');
 const tone=o.tone||o.s?.tone;
 if(w.temper==='Auteur'&&tone==='prestige'){v+=0.18;why.push('Auteur: made for prestige')}
 if(w.temper==='Auteur'&&tone==='broad'){v-=0.1;why.push('Auteur may fight broad notes')}
 if(w.temper==='Crowdpleaser'&&(tone==='broad'||tone==='soapy')){v+=0.15;why.push('Crowdpleaser: commercial instincts')}
 if(w.temper==='Pragmatist'&&(+o.tier===1||(o.s&&o.s.ss?.profit<0))){v+=0.14;why.push(o.s?'Pragmatist: will cut the losses':'Pragmatist: suits a lean budget')}
 if(w.temper==='Perfectionist'&&+o.tier===3){v+=0.12;why.push('Perfectionist: will use a lavish budget well')}
 const fam=GEN[o.g||o.s?.g]?.fam;const past=G.shows.filter(x=>x.writerId===w.id||(x.alumni||[]).some(a=>a.id===w.id&&a.role==='Showrunner'));
 const hit=past.find(x=>GEN[x.g]?.fam===fam&&(x.peak||0)>0);if(hit){v+=0.12;why.push(`Ran our "${hit.title}"`)}
 if(o.s&&w.grudges.some(g=>o.s.cast.includes(g))){v-=0.35;why.push('Grudge with the cast')}
 if(o.s){const cast=o.s.cast.map(T).filter(Boolean);if(cast.some(t=>t.ego>0.8)&&w.ego>0.75){v-=0.1;why.push('Two big egos on one set')}}
 const fee=mandFee(w);if(G.cash<fee*4){v-=0.2;why.push('Pricey for our cash right now')}
 if(w.net==='P'){v+=0.08;why.push('Already under contract: cheap')}
 if(w.tier==='U'&&o.aud&&o.aud!=='gen'){v+=0.05;why.push('Fresh voice')}
 return {v,why};
}
function writerRecs(o,exclude){
 const ws=G.talent.filter(t=>t.kind==='writer'&&t.id!==exclude&&(t.net==='free'||(t.net==='P'&&!t.showId)));
 return ws.map(w=>({w,...writerFit(w,o)})).sort((a,b)=>b.v-a.v).slice(0,3);
}
function mandFee(w){return w.net==='P'?0.02:(w.tier==='A'?0.45:w.tier==='U'?0.06:0.18)*talentInf()}
TABV.dev=()=>{
 const M=UI.mand;const gens=[...SCRIPTED,...UNSCRIPTED.filter(genAvail)];
 if(!gens.includes(M.g))M.g='workcom';
 const hooks=HOOKS[M.g]||['Original concept'];
 const lanes=[['writing','Breaking story'],['pitches','Pitches ready'],['script','Script in progress'],['casting','Casting'],['shooting','Shooting'],['tested','Test results']];
 const card=p=>{const st=p.stage;let act='';
  if(st==='pitches')act=`<button class="sm pri" data-act="pitches" data-id="${p.id}">Hear the pitches</button>`;
  if(st==='casting'){const done=rolesFor(p).every(r=>p.cast[r]);const rw=p.rwUntil>G.t;act=`<button class="sm" data-act="cast" data-id="${p.id}">Casting room</button>${rw?`<span class="pill">Rewriting · ${p.rwUntil-G.t} wk</span>`:done?`<button class="sm pri" data-act="shoot" data-id="${p.id}">${p.reshootHalf?'Reshoot':'Shoot'} ${p.fmt==='series'?'pilot':'it'} (${fm(shootPrice(p))})</button>`:''}${canRewrite(p)?`<button class="sm" data-act="rewrite" data-id="${p.id}" title="The writers do another pass: better script, and they go after a known flaw">Rewrite script (${fm(rewriteCost(p))})</button>`:''}`}
  if(st==='tested')act=`<button class="sm pri" data-act="test" data-id="${p.id}">Read the report</button>`;
  return `<div class="pj"><span class="tiny">${gdot(p.srcG==='tvm'?'tvm':p.g)}${p.fmt==='series'?(GEN[p.g]?.n||''):p.fmt==='mini'?'Miniseries':p.fmt==='backdoor'?'Backdoor pilot':'TV movie'}</span><b>${esc(p.title||p.hook)}</b>${audK({aud:p.audk})?audTag({aud:p.audk}):''}${p.log&&st!=='writing'&&st!=='pitches'?`<div class="tiny logl">${esc(p.log)}</div>`:''}<div class="tiny dim">${p.until>G.t?`${p.until-G.t} wk left`:''} ${p.writerId?esc(T(p.writerId)?.name||''):''}</div>${p.script!=null&&(st==='casting'||st==='script')?`<div class="tiny">Script ${Math.round(p.script*100)}/100${p.flaws?.some(f=>f.known)?` · <span class="warn">${p.flaws.filter(f=>f.known).map(f=>esc(f.t)).join('; ')}</span>`:''}</div>`:''}${p.title&&st!=='writing'?(()=>{const a=slotAdvice(projShow(p),1)[0];return a?`<div class="tiny">Best slot: <b>${slotName(a)}</b></div>`:''})():''}<div class="row" style="gap:4px;margin-top:4px">${act}<button class="sm ghost" data-act="scrap" data-id="${p.id}">Scrap</button></div></div>`};
 return `<div class="card"><h3>The pitch & writers' room mandate</h3><p class="small dim">Spot a gap in the schedule and order a concept from scratch. Star showrunners are fast and reliable with big egos; unproven writers are cheap, slow and wildly unpredictable.</p>
 <div class="g3">
 <div><label for="m-g">Genre</label><select id="m-g" data-m="g">${gens.map(g=>`<option value="${g}" ${M.g===g?'selected':''}>${GEN[g].n} (trend ${stars(trend(g)/1.5)})</option>`).join('')}</select></div>
 <div><label for="m-hook">Premise hook</label><select id="m-hook" data-m="hook">${hooks.map((h,i)=>`<option value="${i}" ${+M.hook===i?'selected':''}>${h}</option>`).join('')}</select></div>
 <div><label for="m-tone">Target tone</label><select id="m-tone" data-m="tone">${Object.entries(TONES).map(([k,v])=>`<option value="${k}" ${M.tone===k?'selected':''}>${v}</option>`).join('')}</select></div>
 <div><label for="m-tier">Budget tier</label><select id="m-tier" data-m="tier">${[1,2,3].map(t=>`<option value="${t}" ${+M.tier===t?'selected':''}>${TIERS[t].n} (×${TIERS[t].m} cost)</option>`).join('')}</select></div>
 <div><label for="m-fmt">Format</label><select id="m-fmt" data-m="fmt"><option value="series" ${M.fmt==='series'?'selected':''}>Series (pilot first)</option>${SCRIPTED.includes(M.g)?`<option value="backdoor" ${M.fmt==='backdoor'?'selected':''}>Backdoor pilot (2-hour TV movie)</option><option value="tvm" ${M.fmt==='tvm'?'selected':''}>Standalone TV movie</option>`:''}</select></div>
 ${M.fmt==='tvm'?`<div><label for="m-tt">TV movie type</label><select id="m-tt" data-m="tvmType">${Object.entries(TVM_TYPES).filter(([k,v])=>!v.from||G.year>=v.from).map(([k,v])=>`<option value="${k}" ${M.tvmType===k?'selected':''}>${v.n} (${stars(lerpK(v.trend,yearF())/1.4)})</option>`).join('')}</select></div>`:''}
 </div>
 <div class="g3" style="margin-top:4px">
 <div><label for="m-aud">Whose story is it?</label><select id="m-aud" data-m="aud">${Object.entries(AUD).map(([k,v])=>`<option value="${k}" ${(M.aud||'gen')===k?'selected':''}>${v.n}</option>`).join('')}</select></div>
 ${M.aud&&M.aud!=='gen'?`<div><label for="m-voice">Writers' room</label><select id="m-voice" data-m="voice"><option value="room" ${M.voice!=='staff'?'selected':''}>Hire writers from that community (+15% fee)</option><option value="staff" ${M.voice==='staff'?'selected':''}>Our usual staff writers</option></select></div>`:''}
 </div>
 ${M.aud&&M.aud!=='gen'?`<div class="hint"><b>${AUD[M.aud].n}.</b> ${AUD[M.aud].d}<br><span class="tiny">Right now: core audience about ${pct(audE(M.aud,'size'))} of TV homes · advertisers pay ${pct(audE(M.aud,'ad'))} of the normal rate · ${audE(M.aud,'under')>0.85?'barely served by anyone, so viewers will be fiercely loyal':audE(M.aud,'under')>0.68?'still underserved':'other networks now compete for these viewers'}${AUD[M.aud].heart*Math.max(0,0.75-era('prog'))>0.08?' · <span class="warn">some conservative station owners may refuse episodes</span>':''}${audShare(M.aud)?` · you already air ${audShare(M.aud)} show${audShare(M.aud)>1?'s':''} for this audience, which splits it`:''}. ${M.voice==='staff'?'<span class="warn">Without writers from the community, the show risks feeling inauthentic.</span>':'Writers who know the community make it feel real: more loyalty, critics and awards.'}</span></div>`:''}
 <label for="m-w">Writer</label><select id="m-w" data-m="w">${writerOpts(M.w)}</select>
 <div class="recs"><span class="tiny dim">Recommended showrunners for this brief:</span>${writerRecs({g:M.g,tone:M.tone,tier:M.tier,aud:M.aud}).map(({w,why},i)=>`<button class="sm ${M.w===w.id?'pri':''}" data-act="mandw" data-id="${w.id}" title="${esc(why.join(' · '))}"><b>${esc(w.name)}</b> <span class="tiny">${w.tier==='A'?'Star':w.tier==='U'?'Unproven':'Working'} · ${esc(w.temper)} · ${fm(mandFee(w))}</span><br><span class="tiny dim">${esc(why.slice(0,2).join(' · '))}</span></button>`).join('')}</div>
 <div class="hint"><b>Where a show like this could air</b> (based on your current schedule and the rivals): ${adviceHTML(mandShow(),{max:2})}</div>
 <p style="margin-top:10px"><button class="pri" data-act="mandate">Issue the mandate</button></p></div>
 <div class="card" style="margin-top:14px"><h3>Development pipeline</h3><div class="lane">${lanes.map(([k,n])=>`<div><h4>${n}</h4>${G.projects.filter(p=>p.stage===k).map(card).join('')||'<span class="tiny dim">Empty</span>'}</div>`).join('')}</div></div>`;
};

// ================= TAB: TALENT =================
TABV.talent=()=>{
 const roster=G.talent.filter(t=>t.net==='P');
 const pros=G.talent.filter(t=>t.net==='scout');
 const kinds={actor:'Actors',writer:'Writers & showrunners',host:'Talk hosts',anchor:'News anchors'};
 const market=G.talent.filter(t=>t.kind===UI.talentKind&&t.net!=='P'&&t.net!=='scout'&&t.net!=='gone').sort((a,b)=>b.fame-a.fame).slice(0,30);
 return `<div class="g2"><div class="card"><h3>Talent scouts</h3><p class="small dim">Send scouts to hunting grounds for ${fm(0.035*costInf())}/week. They return in 2–3 weeks with prospects whose real talent is hidden until a screen test.</p>
 ${G.scouts.map(s=>`<div class="row" style="margin:6px 0"><b style="width:140px">${esc(s.name)}</b>${s.task?`<span class="small">At ${esc(groundName(s.task).toLowerCase())} · back in ${s.until-G.t} wk</span>`:`<select id="sc-${s.id}" style="width:auto;flex:1" aria-label="Hunting ground">${Object.keys(GROUNDS).map(k=>`<option value="${k}">${esc(groundName(k))}</option>`).join('')}</select><button class="sm" data-act="scout" data-id="${s.id}">Send</button>`}</div>`).join('')}
 <details class="small"><summary class="dim">What each ground finds</summary>${Object.entries(GROUNDS).map(([k,g])=>`<p><b>${esc(groundName(k))}</b>: ${g.d}</p>`).join('')}</details>
 <button class="sm ghost" data-act="hirescout">Hire another scout (${fm(0.25*costInf())})</button></div>
 <div class="card"><h3>Scouting reports</h3>${pros.length?pros.map(t=>`<div class="pj"><div class="row">${tface(t,44)}<div class="sp"><b>${esc(t.name)}</b><div class="tiny dim">${t.kind==='actor'?esc(t.style):esc(t.arch)} · age ${t.age} · from ${esc(groundName(t.src||'theater').toLowerCase())}</div></div></div>
 <div class="chips" style="margin-top:4px">${t.traits.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}${t.rumors.map(x=>`<span class="pill" style="border-color:var(--warn)">⚑ ${esc(x)}</span>`).join('')}</div>
 <div class="small" style="margin-top:4px">${t.known.skill?`Screen test: talent ${stars(t.kind==='anchor'?t.cred:t.kind==='host'?t.comedy*0.5+t.warmth*0.5:t.skill)} · ${t.scandal>0.45?'<span class="bad">real baggage</span>':'clean'}`:'Talent unknown until screen-tested'}</div>
 <div class="row" style="gap:4px;margin-top:6px">${t.known.skill?'':`<button class="sm" data-act="screen" data-id="${t.id}">Screen test (${fm(0.02*costInf())})</button>`}<button class="sm pri" data-act="hold" data-id="${t.id}" data-sign="1">Sign 1-year holding deal (${fm(askPay(t)*0.25)}/wk)</button></div></div>`).join(''):'<p class="dim">No prospects. Send a scout out.</p>'}</div></div>
 <div class="card" style="margin-top:14px"><h3>Your roster</h3>${roster.length?`<div class="scroll"><table class="stack"><thead><tr><th>Talent</th><th>Role</th><th>Show</th><th>Morale</th><th class="n">Contract</th><th class="n">Pay/wk</th><th></th></tr></thead><tbody>${roster.map(t=>`<tr><td><div class="row" style="gap:8px">${tface(t,34)}<div><a href="#" data-act="tprof" data-id="${t.id}"><b>${esc(t.name)}</b></a><div class="tiny dim">${t.kind==='actor'?esc(t.style):t.kind==='writer'?esc(t.temper):esc(t.arch)}${t.ego>0.75?' · big ego':''}</div></div></div></td><td>${t.kind}${t.deal==='holding'?' · holding deal':''}</td><td>${t.showId&&S(t.showId)?`${esc(S(t.showId).title)}${onShowW(t)!=null?`<div class="tiny dim">${tenureTxt(onShowW(t))} on the show</div>`:''}`:'—'}</td><td style="min-width:90px">${bar(t.morale,t.morale<0.4?'var(--bad)':t.morale<0.6?'var(--warn)':'var(--good)')}</td><td class="n ${t.contract<=8?'warn':''}">${t.contract} wk</td><td class="n">${fm(t.pay)}</td><td>${t.showId?`<button class="sm ghost" data-act="firem" data-id="${t.id}">Fire</button>`:`<button class="sm ghost" data-act="release" data-id="${t.id}">Release</button>`}</td></tr>`).join('')}</tbody></table></div>`:'<p class="dim">Nobody under contract yet.</p>'}</div>
 <div class="g2" style="margin-top:14px"><div class="card"><h3>Relationship web</h3>${relWeb(roster)}</div>
 <div class="card"><h3>Free agents & rival contracts</h3><div class="row" style="gap:4px">${Object.entries(kinds).map(([k,n])=>`<button class="sm ${UI.talentKind===k?'pri':''}" data-act="tk" data-k="${k}">${n}</button>`).join('')}</div>
 <div style="max-height:420px;overflow-y:auto;margin-top:8px">${market.map(t=>`<div class="row" style="padding:6px 0;border-bottom:1px solid var(--line)">${tface(t,34)}<div class="sp"><b class="small">${esc(t.name)}</b> <span class="pill">${t.tier==='A'?'A-list':t.tier==='U'?'Unknown':t.tier+'-list'}</span><div class="tiny dim">${t.kind==='actor'?esc(t.style):t.kind==='writer'?esc(t.temper):esc(t.arch)} · fame ${stars(t.fame)} · ${typeof t.net==='number'?`${G.rivals[t.net].ab}, contract ${t.contract} wk`:'free agent'} · asks ${fm(t.pay)}/wk</div></div>${t.net==='free'&&t.kind!=='writer'?`<button class="sm" data-act="hold" data-id="${t.id}" data-sign="1">Holding deal</button>`:''}</div>`).join('')}</div></div></div>`;
};
function relWeb(roster){
 const ns=roster.filter(t=>t.kind!=='writer').slice(0,14);if(ns.length<2)return '<p class="dim">Sign at least two performers to see chemistry and grudges.</p>';
 const W=360,H=300,cx=W/2,cy=H/2,r=110;
 const pos=ns.map((t,i)=>[cx+r*Math.cos(i/ns.length*Math.PI*2-Math.PI/2),cy+r*Math.sin(i/ns.length*Math.PI*2-Math.PI/2)]);
 let lines='';
 for(let i=0;i<ns.length;i++)for(let j=i+1;j<ns.length;j++){const a=ns[i],b=ns[j];const same=a.showId&&a.showId===b.showId;const g=a.grudges.includes(b.id);if(!same&&!g)continue;const c=chem(a,b);const col=g||c<-0.2?'var(--bad)':c>0.25?'var(--good)':'var(--dim)';lines+=`<line x1="${pos[i][0]}" y1="${pos[i][1]}" x2="${pos[j][0]}" y2="${pos[j][1]}" stroke="${col}" stroke-width="${g?3:2}" ${g?'stroke-dasharray="5 4"':''}/>`}
 const nodes=ns.map((t,i)=>`<circle cx="${pos[i][0]}" cy="${pos[i][1]}" r="7" fill="${t.morale<0.4?'var(--bad)':'var(--sup)'}"/><text x="${pos[i][0]}" y="${pos[i][1]+(pos[i][1]<cy?-12:20)}" text-anchor="middle" font-size="12" fill="var(--ink)">${esc(t.name.split(' ')[0])}</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:${W}px" role="img" aria-label="Chemistry and grudges between your performers">${lines}${nodes}</svg><p class="tiny dim">Lines join co-stars on the same show: green crackles, red clashes, dashed red is a known grudge. A red dot is low morale.</p>`;
}

// ================= TAB: NEWS & TALK =================
TABV.news=()=>{
 const N=G.news;const ci=costInf();
 const talk=G.shows.filter(s=>(s.kind==='talk'||s.kind==='news')&&s.status!=='cancelled');
 const slotUse=['day','late'].map(sl=>{const ks=Object.keys(DP).filter(k=>DP[k].slot===sl);return `${SLOT_N[sl]} ${ks.filter(k=>G.dp[k]).length} of ${ks.length} slots used`}).join(' · ');
 const airBtns=s=>{if(s.status==='air'||!FMT[s.fmt].dp)return '';const ks=Object.keys(DP).filter(k=>DP[k].slot===FMT[s.fmt].dp);return `<div class="row" style="gap:4px;margin-top:6px"><span class="small">Air it:</span>${ks.map(k=>`<button class="sm ${G.dp[k]?'ghost':'pri'}" data-act="placedp" data-id="${s.id}" data-k="${k}" title="${G.dp[k]?'Replaces '+esc(S(G.dp[k])?.title||''):'Free slot'}">${DP[k].time}${G.dp[k]?' (swap)':''}</button>`).join('')}</div>`};
 return `<div class="g2"><div class="card"><h3>News division</h3>
 ${N?`<p class="small">Bureaus: domestic level ${N.bureaus}, international level ${N.intl}. Weekly cost ${fm((0.45+N.bureaus*0.14+N.intl*0.22)*ci*(G.player.bg==='news'?0.75:1))}.</p>
 <div class="row"><button class="sm" data-act="bureau" data-k="bureaus" ${N.bureaus>=5?'disabled':''}>Open domestic bureaus (${fm(4*ci)})</button><button class="sm" data-act="bureau" data-k="intl" ${N.intl>=4?'disabled':''}>Open foreign bureaus (${fm(6*ci)})</button></div>
 <label for="n-man">Editorial mandate: <b id="manl">${N.mandate<35?'Hard-hitting investigative':N.mandate>65?'Tabloid & sensational':'Balanced'}</b></label>
 <div class="row small"><span>Investigative</span><input class="sp" type="range" id="n-man" min="0" max="100" value="${N.mandate}" data-act-input="mandate"><span>Tabloid</span></div>
 <p class="small dim">Investigative journalism wins Peabodys and upscale advertisers; tabloid is cheaper to fill and spikes ratings but erodes credibility and blue-chip sponsors.</p>`
 :`<p>A news division is expensive (${fm(25*ci*(G.player.bg==='news'?0.75:1))} to build bureaus, then a weekly budget), but nothing convinces reluctant local affiliates faster. It also unlocks morning shows, evening newscasts, primetime magazines and full breaking-news coverage.</p><button class="pri" data-act="foundnews">Found the news division</button>`}
 <label>News credibility ${Math.round(G.cred)}/100</label>${bar(G.cred/100,'var(--news)')}</div>
 <div class="card"><h3>Develop a talk or news format</h3><p class="small dim">Cast hosts seat by seat, tape a test broadcast for focus-group notes, then launch. You can run as many talk shows as you have slots: ${slotUse}. Develop one format at a time; launch it and start the next.</p>
 <div class="row">${Object.entries(FMT).map(([k,f])=>`<button class="sm" data-act="tdev" data-k="${k}" ${f.news&&!N?'disabled title="Needs a news division"':''}>${f.n}</button>`).join('')}</div>
 ${UI.tdev?`<p class="small" style="margin-top:8px">In development: <b>${esc(FMT[UI.tdev.fmt].n)}</b> · <a href="#" data-act="tdevopen">open</a></p>`:''}</div></div>
 <div class="card" style="margin-top:14px"><h3>Your talk & news shows</h3>${talk.length?talk.map(s=>{const H=s.hosts.map(T).filter(Boolean);return `<div class="pj"><div class="row"><b class="sp">${esc(s.title)}</b><span class="pill">${FMT[s.fmt].n}</span><span class="pill">Season ${s.season}</span><span class="pill">${s.status==='air'?esc(showSlot(s)):'Not scheduled'}</span>${s.war>G.t?'<span class="pill r">Late-night war</span>':''}${s.tabloid?'<span class="pill">Tabloid</span>':''}</div>
 <div class="row" style="margin-top:6px">${H.map(h=>`<div class="row" style="gap:6px">${tface(h,34)}<div><div class="small"><b>${esc(h.name)}</b></div><div class="tiny dim">${esc(h.arch)} · morale ${pct(h.morale)}${onShowW(h)!=null?` · ${tenureTxt(onShowW(h))} on air`:''}</div></div><button class="sm ghost" data-act="replhost" data-id="${s.id}" data-h="${h.id}">Replace</button></div>`).join('')||'<span class="bad small">No host!</span>'}<button class="sm" data-act="addhost" data-id="${s.id}" ${H.length>=FMT[s.fmt].seats[1]?'disabled':''}>Add seat</button></div>
 ${airBtns(s)}<div class="row" style="gap:6px;margin-top:6px">${UI.cxl===s.id?`<span class="small warn">Cancel "${esc(s.title)}" for good? The hosts are released.</span><button class="sm" style="border-color:var(--bad)" data-act="talkcancel" data-id="${s.id}">Yes, cancel it</button><button class="sm ghost" data-act="talkcxl" data-id="">Keep it</button>`:`<button class="sm ghost" data-act="talkcxl" data-id="${s.id}">Cancel show</button>`}</div>${s.last?`<p class="small dim">Last week ${f1(s.last.rating)} rating · ${f1(s.last.demo)} in 18–49 · ${fm((s.last.rev||0)-(s.last.cost||0))}/wk</p>`:''}</div>`}).join(''):'<p class="dim">No talk or news shows yet.</p>'}</div>`;
};

// ================= TAB: AFFILIATES & SALES =================
TABV.aff=()=>{
 const clr=clearance();const ci=costInf();const up=G.upfront;
 const D=G.hist.slice(-4).map(h=>h.demo);
 const ms=[...G.markets].sort((a,b)=>b.hh-a.hh);
 return `<div class="g2"><div class="card"><h3>National clearance ${pct(clr)}</h3>${bar(clr,'var(--acc)')}
 <p class="small dim">The Big Three reach about 98% of homes. Every market you add multiplies the audience of every show. Stations switch when you land a hit, launch credible news, program more nights and avoid content that spooks heartland owners.</p>
 <div class="kv"><span>Avg affiliate trust</span><span>${Math.round(avg(G.markets.filter(m=>m.cl>0).map(m=>m.trust)))}</span><span>Owned stations</span><span>${G.markets.filter(m=>m.oo).length}</span><span>Affiliate comp & distribution</span><span>${fm(sum(G.markets.map(m=>m.comp))+affBase(clr)*ci)}/wk</span></div></div>
 <div class="card"><h3>Ad sales</h3>
 <div class="kv"><span>Sales currency</span><span>${salesMetric()}</span><span>Advertiser confidence</span><span>${Math.round(G.adConf)}/100</span><span>Scatter market</span><span>${G.scatter>1.08?'Hot':G.scatter<0.92?'Soft':'Normal'} (×${G.scatter.toFixed(2)})</span>
 <span>Upfront deal</span><span>${up&&G.t<up.to?`${pct(up.frac)} of inventory, guaranteed ${f1(up.guar)} in 18–49 ${G.t<up.from?'(starts in fall)':''}`:'None: everything sells as scatter'}</span>
 <span>Delivered (4 wk)</span><span class="${up&&avg(D)<up.guar?'bad':''}">${D.length?f1(avg(D)):'—'}</span><span>Make-goods owed</span><span class="${G.makegood>5?'bad':''}">${Math.round(G.makegood)} spots</span></div>
 <p class="small dim">If you under-deliver against an upfront guarantee you owe advertisers free "make-good" spots, which eat your scatter inventory. Unpaid make-goods are refunded in cash at season's end.</p>
 ${G.stream?`<h4>Streaming service</h4><p class="small">${Math.round(G.stream.subs).toLocaleString()}K subscribers · ${fm(G.stream.subs*0.0021*adInf())}/wk revenue</p>`:''}</div></div>
 <div class="card" style="margin-top:14px"><h3>Markets</h3><div class="scroll"><table class="stack"><thead><tr><th>Market</th><th class="n">Homes</th><th>Status</th><th>Interest / trust</th><th>Leans</th><th></th></tr></thead><tbody>
 ${ms.map(m=>{const full=m.cl>=1;const price=m.hh*14*ci;return `<tr><td><b>${esc(m.n)}</b></td><td class="n">${m.hh}%</td><td>${m.oo?'Owned & operated':full?'Cleared':m.cl>0?`${pct(m.cl)} cleared`:'No affiliate'}</td><td style="min-width:110px">${full?bar(m.trust/100,m.trust<25?'var(--bad)':'var(--good)'):bar(m.interest/100,'var(--warn)')}<span class="tiny dim">${full?'trust':'interest'} ${Math.round(full?m.trust:m.interest)}</span></td><td class="small">${m.cons>0.6?'Heartland':m.cons<0.35?'Coastal':'Mixed'}</td>
 <td><div class="row" style="gap:4px">${!full?`<button class="sm" data-act="tour" data-i="${G.markets.indexOf(m)}" ${m.cd>0?'disabled':''}>${m.cd>0?'Toured':'Station tour ('+fm((m.group?0.3:0.15)*ci)+')'}</button><button class="sm" data-act="comp" data-i="${G.markets.indexOf(m)}">Offer comp</button>${!m.group?`<button class="sm ghost" data-act="buy" data-i="${G.markets.indexOf(m)}">Buy station (${fm(price)})</button>`:''}`:''}</div></td></tr>`}).join('')}</tbody></table></div></div>`;
};

// ================= TAB: YOU =================
TABV.me=()=>{
 const me=G.me,P=G.player;const nw=netWorth(),st=myStake(),as=myAssets();const yrs=G.t/52;
 const cl=me.contractEnd-G.t;const inv=INVEST[me.invest];const yr=inv.r(G.year);
 const nwH=me.log.map(l=>l.nw).concat([nw]);
 return `<div class="g2"><div class="card"><h3>${esc(P.name)}</h3><p class="small dim">${esc(me.title)} of ${esc(G.net.name)} · ${typeof P.age==='number'?`age ${P.age} · `:''}${esc(BACKGROUNDS[P.bg]?.n||'')} · ${tenureTxt(G.t)} in the job</p>
 <div class="kv"><span>Industry reputation</span><span>${bar(me.rep/100,me.rep>60?'var(--good)':me.rep<25?'var(--bad)':'var(--warn)')}<span class="tiny dim">${Math.round(me.rep)}/100 · ${me.rep>60?'rivals are circling with offers':me.rep>45?'people take your calls':'still proving yourself'}</span></span>
 <span>Board confidence</span><span>${Math.round(G.board)}/100</span>
 <span>Contract</span><span class="${cl<26?'warn':''}">${cl>0?`${tenureTxt(cl)} left (renewal talks when it runs out)`:'Up for renewal now'}</span>
 <span>Offers turned down</span><span>${me.offers||0}</span></div>
 <p class="tiny dim">Reputation rises with good board reviews, Emmys, clearance and prestige, and falls with losses. High reputation brings poaching offers from rivals, which you can take, refuse, or use as leverage.</p></div>
 <div class="card"><h3>Your pay</h3><div class="kv"><span>Salary</span><span><b>${fm(me.salary)}</b> a year</span><span>Bonus target</span><span>${pct(me.bonusT)} of salary (paid on the board review)</span><span>Last bonus</span><span>${me.lastBonus?fm(me.lastBonus):'—'}</span>
 <span>Company stock</span><span>${(me.shares*100).toFixed(2)}% of the network</span><span>Network valued at</span><span>${fm(netVal())}</span><span>Your stake</span><span><b>${fm(st)}</b></span></div>
 <p class="tiny dim">Pay is taxed at about 40%. The board grants you more stock each year its confidence is 50 or above.</p></div></div>
 <div class="g2" style="margin-top:14px"><div class="card"><h3>Net worth: ${fm(nw)}</h3>
 <div class="kv"><span>Cash & investments</span><span>${fm(me.wealth)}</span><span>Homes & collections</span><span>${fm(as)}</span><span>Company stock</span><span>${fm(st)}</span><span>All-time high</span><span>${fm(me.peak||nw)}</span></div>
 ${nwH.length>1?`<div class="small dim" style="margin-top:8px">Net worth by year</div>${spark(nwH,300,50,'var(--good)')}`:''}
 <h4>How your money is invested</h4><div class="pick" style="grid-template-columns:minmax(0,1fr)">${Object.entries(INVEST).map(([k,v])=>`<button class="opt ${me.invest===k?'sel':''}" data-act="invest" data-k="${k}"><span><b>${v.n}</b>${me.invest===k?' <span class="pill okp">Current</span>':''}<br><span class="tiny dim">${v.d}</span></span></button>`).join('')}</div>
 <p class="tiny">This year so far your portfolio is ${yr>=0?'<span class="good">up':'<span class="bad">down'} about ${Math.abs(Math.round(yr))}%</span> on an annual basis.</p></div>
 <div class="card"><h3>Lifestyle & giving</h3><p class="tiny dim">Bought with your own money, not the network's. Homes and art can grow in value; jets and yachts lose it.</p>
 <div class="pick" style="grid-template-columns:minmax(0,1fr)">${LIFESTYLE.map(L=>{const own=me.assets.find(a=>a.k===L.k);const price=L.p*costInf();
  return `<div class="opt" style="cursor:default"><span class="sp"><b>${esc(L.n)}</b>${own?' <span class="pill okp">Yours</span>':''}<br><span class="tiny dim">${esc(L.fx)}</span><br><span class="tiny">${own?(own.v!=null?`Worth ${fm(own.v)} (paid ${fm(own.paid)})`:`Endowed ${dateYear(own.t)}`):`Costs ${fm(price)}`}</span></span>${own?(own.v!=null?`<button class="sm" data-act="lsell" data-k="${L.k}">Sell</button>`:''):`<button class="sm ${me.wealth>=price?'pri':''}" data-act="lbuy" data-k="${L.k}" ${me.wealth>=price?'':'disabled'}>Buy</button>`}</div>`}).join('')}</div></div></div>
 ${me.log.length?`<div class="card" style="margin-top:14px"><h3>Career record</h3><div class="scroll"><table><thead><tr><th>Year</th><th class="n">Salary</th><th class="n">Bonus</th><th class="n">Net worth</th><th class="n">Reputation</th></tr></thead><tbody>${me.log.slice(-15).reverse().map(l=>`<tr><td>${l.y}</td><td class="n">${fm(l.salary)}</td><td class="n">${fm(l.bonus)}</td><td class="n">${fm(l.nw)}</td><td class="n">${Math.round(l.rep)}</td></tr>`).join('')}</tbody></table></div></div>`:''}`;
};
function syndCard(){
 const L=G.shows.filter(s=>s.owned&&(s.kind==='scripted'||s.kind==='unscripted')&&s.status!=='done').sort((a,b)=>(b.synd?-1:b.totalEps)-(a.synd?-1:a.totalEps));
 return `<div class="card" style="margin-top:14px"><h3>Syndication: selling reruns</h3><p class="tiny dim">Shows you own can be sold to local stations as five-day-a-week reruns once they reach ${SYND_EPS} episodes (about four seasons). It's a one-time payment, and the show can keep airing new episodes on your network.</p>
 ${L.length?`<div class="scroll"><table class="stack"><thead><tr><th>Show</th><th>Episodes</th><th class="n">Worth now</th><th></th></tr></thead><tbody>${L.map(s=>`<tr><td><a href="#" data-act="show" data-id="${s.id}">${esc(s.title)}</a><div class="tiny dim">${kindLabel(s)} · ${s.status==='air'?'on air':s.status==='cancelled'?'cancelled':'on the shelf'}</div></td><td style="min-width:140px">${s.synd?'<span class="good">Sold</span>':`${bar(Math.min(1,s.totalEps/SYND_EPS),s.totalEps>=SYND_EPS?'var(--good)':'var(--sup)')}<span class="tiny dim">${s.totalEps} of ${SYND_EPS}</span>`}</td><td class="n">${s.synd?(s.syndFor?fm(s.syndFor):'—'):fm(syndValue(s))}</td><td>${!s.synd&&s.totalEps>=SYND_EPS?`<button class="sm pri" data-act="syndsell" data-id="${s.id}">Sell</button>`:''}</td></tr>`).join('')}</tbody></table></div>`:'<p class="small dim">You don\'t own any series yet. Shows you develop in the Writers\' room are yours; licensed shows are not.</p>'}</div>`;
}
const dateYear=t=>1985+Math.floor((t+9)/52);
// ================= TAB: EMPIRE =================
TABV.emp=()=>{
 const E=G.emp,ci=costInf();const pend=G.decisions.filter(d=>d.key==='rivalDeal');
 const owned=E.owned.map(a=>({a,e:EMP.find(x=>x.k===a.k)})).filter(x=>x.e);
 const avail=EMP.filter(e=>!E.owned.some(a=>a.k===e.k));
 const wk=sum(owned.map(x=>x.a.last||0))+sum(INTL.map(r=>E.intl[r.k]?.last||0))+(E.sister!=null?E.sisLast||0:0);
 const grp=G.markets.filter(m=>m.group&&m.cl<1);const gPrice=sum(grp.map(m=>m.hh*(1-m.cl)))*11*ci;
 return `${pend.length?`<div class="card hot">${pend.map(decCard).join('')}</div>`:''}
 <div class="g2"><div class="card"><h3>Your media company</h3><div class="kv"><span>Network value</span><span><b>${fm(netVal())}</b></span><span>Other businesses</span><span>${fm(empVal())}</span><span>Their profit</span><span class="${wk>=0?'good':'bad'}">${fm(wk)}/wk</span><span>Acquisition debt</span><span class="${E.debt>0?'warn':''}">${fm(E.debt)}${E.debt>0?` (interest ${fm(E.debt*0.0016)}/wk)`:''}</span>${E.sister!=null?`<span>Sister network</span><span>${esc(G.rivals[E.sister].name)}</span>`:''}</div>
 <p class="tiny dim">Businesses are bought with network cash and their profits land in your weekly results. Cable channels boom through the 90s and 2000s and shrink with cord-cutting. Some feed off your shows: a Spanish-language channel grows with your Latino-focused shows, a comedy channel with your owned sitcoms.</p></div>
 <div class="card"><h3>Owned businesses (${owned.length})</h3>${owned.length?`<div class="scroll"><table class="stack"><thead><tr><th>Business</th><th class="n">Profit/wk</th><th class="n">Value</th><th></th></tr></thead><tbody>${owned.map(({a,e})=>`<tr><td><b>${esc(e.n)}</b><div class="tiny dim">since ${dateYear(a.t)}</div></td><td class="n ${(a.last||0)>=0?'good':'bad'}">${fm(a.last||empItemWeek(e,a))}</td><td class="n">${fm(empItemVal(e,a))}</td><td><button class="sm ghost" data-act="empsell" data-k="${e.k}">Sell</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="small dim">Nothing yet. A cheap cable channel is a good first buy.</p>'}</div></div>
 ${syndCard()}
 <div class="card" style="margin-top:14px"><h3>Buy a business</h3><div class="chips">${avail.map(e=>{const ok=G.year>=e.from&&!(e.needNews&&!G.news);const price=cableBuyPrice(e);
  return `<div class="chip" style="align-items:flex-start"><div style="flex:1;min-width:0"><b>${esc(e.n)}</b><div class="tiny dim">${esc(e.d)}</div><div class="tiny">${ok?`Price ${fm(price)} · earns about ${fm(empItemWeek(e,{}))}/wk now`:e.needNews&&G.year>=e.from?'<span class="warn">Launch a news division first</span>':`Available from ${e.from}`}</div></div>${ok?`<button class="sm ${G.cash>price?'pri':''}" data-act="empbuy" data-k="${e.k}">Buy</button>`:''}</div>`}).join('')}</div></div>
 <div class="g2" style="margin-top:14px"><div class="card"><h3>Station groups</h3>${G.year<1987?'<p class="small dim">Station groups start selling from 1987.</p>':grp.length?`<p class="small">Buy out the independent station groups in ${grp.length} small-market region${grp.length>1?'s':''} and clear them all at once.</p><p><button class="${G.cash>gPrice?'pri':''}" data-act="groupbuy">Buy station groups (${fm(gPrice)})</button></p>`:'<p class="small dim">Every small-market group already carries you.</p>'}
 <h3 style="margin-top:14px">Rival networks</h3>${E.sister!=null?`<p class="small">You own <b>${esc(G.rivals[E.sister].name)}</b>. The FCC won't let you own a third network.</p>`:canBuyRival()?G.rivals.map((r,i)=>`<div class="row small" style="margin:6px 0"><span class="sp"><b>${esc(r.name)}</b> <span class="tiny dim">about ${fm(rivalPrice(r))}</span></span><button class="sm" data-act="rivalbuy" data-i="${i}" ${pend.length?'disabled':''}>Explore a deal</button></div>`).join(''):`<p class="small dim">${G.year<1996?'The FCC won\'t consider network mergers until the 1996 Telecom Act era.':'Reach 85% clearance before the banks will finance a merger.'}</p>`}</div>
 <div class="card"><h3>International</h3><p class="tiny dim">A sales office licenses your owned shows abroad (series with 13+ episodes). A channel is a bigger bet that grows with satellite and pay TV, then fades with streaming.</p>
 <div class="scroll"><table class="stack"><thead><tr><th>Region</th><th>Status</th><th class="n">Net/wk</th><th></th></tr></thead><tbody>${INTL.map(r=>{const st=E.intl[r.k]||{};const okO=G.year>=r.from,okC=G.year>=r.chan.from;
  return `<tr><td><b>${esc(r.n)}</b><div class="tiny dim">${esc(r.d)}</div></td><td class="small">${st.chan?'Channel + sales':st.office?'Sales office':okO?'Not there yet':`From ${r.from}`}</td><td class="n ${(st.last||0)>=0?'good':'bad'}">${st.office||st.chan?fm(st.last||0):'—'}</td><td><div class="row" style="gap:4px">${okO&&!st.office?`<button class="sm" data-act="intloff" data-k="${r.k}">Sales office (${fm(r.office*ci)})</button>`:''}${st.office&&!st.chan?(okC?`<button class="sm" data-act="intlchan" data-k="${r.k}">Launch channel (${fm(r.chan.price*ci)})</button>`:`<span class="tiny dim">Channel from ${r.chan.from}</span>`):''}${st.chan?`<button class="sm ghost" data-act="intlsell" data-k="${r.k}">Sell channel</button>`:''}</div></td></tr>`}).join('')}</tbody></table></div></div></div>`;
};

// ================= TAB: INBOX =================
TABV.inbox=()=>`<div class="g2"><div class="card ${G.decisions.length?'hot':''}"><h3>Needs your sign-off</h3>${G.decisions.length?G.decisions.map(decCard).join(''):'<p class="dim">All clear.</p>'}
 <h3 style="margin-top:16px">Memos</h3>${G.mail.slice(0,40).map(m=>`<div class="mail ${m.urgent?'u':''}"><b>${esc(m.title)}</b> <span class="tiny dim">${esc(m.from)} · week ${m.w}, ${m.y}</span><p class="small">${m.body}</p></div>`).join('')}</div>
 <div class="card"><h3>Trade press</h3>${G.press.slice(0,50).map(p=>`<div class="mail"><span class="tiny dim">${esc(p.src)} · week ${p.w}, ${p.y}</span><div>${esc(p.h)}</div></div>`).join('')}</div></div>`;

// ================= GUIDANCE =================
const TIPS={
 desk:'This is your home base. Work down the <b>What to do next</b> list, then press <b>Next week</b>. Ratings and money update every week.',
 emp:'Grow beyond one network: buy cable channels, a studio, station groups, even a rival network, and open offices and channels abroad. Everything here is paid for with network cash, and the profits show up in your weekly results.',
 me:'This is you: your pay, bonus, company stock and net worth. Pick how your money is invested, buy a house or start a foundation. Keep your reputation high and rivals will try to hire you away.',
 sched:'Start with "Needs a slot": every finished show waits there with its best open slot. "Put it there" and "Fill open slots for me" only use empty slots, so nothing gets bumped. Click a grid slot to see what airs there or swap. The coloured edge on each show tells you how it\'s doing.',
 acq:'Buy rights to books, plays and formats. A <b>blind auction</b> is one secret bid; an <b>open auction</b> is live rounds. Cheaper: send an exec to the slush pile for unknown material. When you own something, press <b>Develop</b>.',
 dev:'Order a brand-new show: choose genre, premise, tone, budget and a writer, then <b>Issue the mandate</b>. Pitches come back in a few weeks. Pick one, cast it, shoot the pilot, read the test, then order it to series. It lands on your shelf, ready to schedule.',
 talent:'Scouts find unknown actors and hosts. Screen-test them to see their real talent, then sign a cheap holding deal so rivals can\'t grab them. Your roster shows morale and contract length.',
 news:'Talk and news shows are cheap and air every weekday. Pick a format, add hosts, tape a test, then launch. It drops into a free slot by itself: three daytime hours and two late-night hours. A news division is expensive but wins affiliates fast.',
 aff:'<b>Clearance</b> is how much of the country can watch you: more clearance means bigger ratings for every show. Win stations with hits, news, station tours and comp payments.',
 inbox:'Decisions waiting for you, plus memos and the trade press. Ignored memos are decided by staff after three weeks. Turn on <b>Staff handle routine memos</b> in Help to cut this down.'
};
function tipsOn(){try{return localStorage.getItem('ptu-tips')!=='0'}catch(e){return true}}
function tipBar(){return tipsOn()&&TIPS[UI.tab]?`<div class="tip"><span class="tipi" aria-hidden="true">?</span><p>${TIPS[UI.tab]}</p><button class="sm ghost" data-act="tips" data-v="0">Hide tips</button></div>`:''}
function goals(){
 const f=G.flags;
 return [
  ['Put the movie package or reruns on the schedule',G.sched.flat().some(Boolean)||Object.values(G.dp).some(Boolean),'sched'],
  ['Order a new show in the Writers\' room',f.g_mand||G.projects.length>0,'dev'],
  ['Send a talent scout out',f.g_scout||G.scouts.some(s=>s.task),'talent'],
  ['Bid in an auction or option a slush-pile find',f.g_bid||G.props.some(p=>p.optioned),'acq'],
  ['Launch a daytime or late-night talk show',G.shows.some(s=>s.kind==='talk'),'news'],
  ['Make it to your first sweeps (May)',G.sweepsLog.length>0,null]];
}
function goalsCard(){
 if(G.flags.goalsHide)return '';const gs=goals();const n=gs.filter(g=>g[1]).length;
 if(n===gs.length&&G.t>30)return '';
 return `<div class="card"><div class="row"><h3 style="margin:0">Getting started</h3><span class="pill">${n} of ${gs.length}</span><span class="sp"></span><button class="sm ghost" data-act="goalshide">Hide</button></div>
 <ol class="goals">${gs.map(([t,ok,tab])=>`<li class="${ok?'done':''}"><span class="ck" aria-hidden="true">${ok?'✓':''}</span><span class="sp">${t}</span>${!ok&&tab?`<button class="sm" data-act="tab" data-t="${tab}">Go</button>`:''}</li>`).join('')}</ol></div>`;
}
function nextSteps(){
 const L=[];const add=(t,btn)=>L.push([t,btn]);const go=(t,lab='Go')=>`<button class="sm" data-act="tab" data-t="${t}">${lab}</button>`;
 const nd=G.decisions.filter(d=>!d.block).length;
 if(nd)add(`<b>${nd} memo${nd>1?'s':''}</b> need${nd>1?'':'s'} your answer`,go('inbox','Answer'));
 for(const p of G.projects){const nm=esc(p.title||p.hook);
  if(p.stage==='pitches')add(`Writers are back with pitches for <b>${nm}</b>`,`<button class="sm pri" data-act="pitches" data-id="${p.id}">Hear pitches</button>`);
  if(p.stage==='casting'){const done=rolesFor(p).every(r=>p.cast[r]);add(done?`<b>${nm}</b> is cast and ready to shoot`:`<b>${nm}</b> needs a cast`,done?`<button class="sm pri" data-act="shoot" data-id="${p.id}">Shoot (${fm(shootPrice(p))})</button>`:`<button class="sm pri" data-act="cast" data-id="${p.id}">Casting room</button>`)}
  if(p.stage==='tested')add(`Test results are in for <b>${nm}</b>`,`<button class="sm pri" data-act="test" data-id="${p.id}">Read report</button>`)}
 for(const s of G.shows.filter(s=>s.owned&&!s.synd&&(s.kind==='scripted'||s.kind==='unscripted')&&s.totalEps>=SYND_EPS).slice(0,2))add(`<b>${esc(s.title)}</b> can be sold into syndication for about ${fm(syndValue(s))}`,`<button class="sm pri" data-act="show" data-id="${s.id}">Sell it</button>`);
 const ready=G.shows.filter(s=>s.status==='ready'&&(s.kind!=='tvm'||s.aired<s.eps)&&s.kind!=='movie');
 for(const s of ready.slice(0,3))add(`<b>${esc(s.title)}</b> is ready to air but not scheduled`,go(s.kind==='talk'||(s.kind==='news'&&s.fmt!=='mag')?'news':'sched','Schedule'));
 const pros=G.talent.filter(t=>t.net==='scout').length;if(pros)add(`Scouts brought back <b>${pros} prospect${pros>1?'s':''}</b>`,go('talent','See them'));
 const finds=G.props.filter(p=>!p.optioned).length;if(finds)add(`Your execs found <b>${finds} project${finds>1?'s':''}</b> in the slush pile`,go('acq','Look'));
 const idleS=G.scouts.filter(s=>!s.task).length;if(idleS)add(`${idleS} talent scout${idleS>1?'s are':' is'} idle`,go('talent','Send out'));
 const idleE=G.execs.filter(e=>!e.task).length;if(idleE)add(`${idleE} creative exec${idleE>1?'s are':' is'} idle`,go('acq','Assign'));
 const soon=G.auctions.filter(a=>!a.playerBid&&a.ends-G.t<=2&&!a.done);if(soon.length)add(`Auction for <b>${esc(soon[0].prop.title)}</b> closes in ${Math.max(1,soon[0].ends-G.t)} wk`,go('acq','Bid'));
 const sw=SWEEPS.find(s=>s[0]>G.week);if(sw&&sw[0]-G.week<=3)add(`<b>${sw[2]} sweeps</b> start in ${sw[0]-G.week} wk: schedule TV movies and stunt episodes`,go('sched'));
 const freeDP=Object.keys(DP).filter(k=>!G.dp[k]&&DP[k].slot!=='morning'&&(DP[k].slot!=='access'||!G.news));
 if(freeDP.length&&!UI.tdev&&G.cash>15&&L.length<5)add(`${freeDP.length} weekday time slot${freeDP.length>1?'s are':' is'} empty. Talk shows are cheap and air five days a week`,go('news','Develop one'));
 const empty=G.sched.flat().filter(x=>!x).length/2;
 if(empty>12&&!ready.length&&G.projects.length<3)add(`${empty} primetime hours are empty. Order more shows`,go('dev','Writers\' room'));
 if(G.cash<20)add(`<span class="bad">Cash is low.</span> Cancel shows losing money (see Weekly P&L below) or sell reruns`,go('sched','Shelf'));
 return L;
}
function nextCard(){
 const L=nextSteps();
 return `<div class="card nexts"><h3>What to do next</h3>${L.length?`<ul>${L.slice(0,7).map(([t,b])=>`<li><span class="sp">${t}</span>${b}</li>`).join('')}</ul>`:'<p>All caught up. Press <b>Next week</b>, or <b>+4 weeks</b> to move faster.</p>'}</div>`;
}

// ================= TALENT PROFILE =================
function tRole(t){return t.kind==='actor'?'actor':t.kind==='writer'?'showrunner':t.kind==='host'?'host':'anchor'}
function credits(t){
 return G.shows.filter(s=>s.cast?.includes(t.id)||s.hosts?.includes(t.id)||s.writerId===t.id).map(s=>{
  const role=s.writerId===t.id?'Showrunner':s.hosts?.includes(t.id)?'Host':s.cast[0]===t.id?'Lead':'Supporting';
  const st=s.status==='air'?'on air':s.status==='cancelled'?'cancelled':s.status==='done'?'ended':'on the shelf';
  return {s,role,st,txt:`<b>${esc(s.title)}</b> (${esc(kindLabel(s))}, ${role.toLowerCase()}, ${st}${s.peak?`, peak rating ${f1(s.peak)}`:''})`}});
}
function showVerdict(s){const o=s?.last;if(!o||o.rel==null)return '';return o.rel>0.27?'<span class="good">a hit</span>':o.rel>0.18?'doing fine':o.rel>0.12?'<span class="warn">soft</span>':'<span class="bad">struggling</span>'}
function talentSummary(t){
 const s=t.showId&&S(t.showId);const cr=credits(t);
 const cur=s?`${t.kind==='writer'?'Runs':'Stars in'} <b>${esc(s.title)}</b> (${esc(kindLabel(s))}${s.status==='air'?', '+esc(showSlot(s)):''})${s.last?`: last week ${f1(s.last.rating)} rating, ${f1(s.last.demo)} in 18–49, ${showVerdict(s)}`:''}.`:'Not on a show right now.';
 const past=cr.filter(c=>c.s!==s);
 return `${cur}${past.length?`<br>Other work for us: ${past.map(c=>c.txt).join('; ')}.`:''}<br>Fame ${stars(t.fame)} · morale ${pct(t.morale)}${t.ego>0.75?' · big ego':''} · now paid ${fm(t.pay)}/wk.`;
}

// ================= SLOT ADVISOR =================
function projShow(p){
 const series=p.fmt==='series';
 return {id:'_proj',g:series?p.g:'tvm',kind:series?(UNSCRIPTED.includes(p.g)?'unscripted':'scripted'):'tvm',q:p.test?p.test.sc.overall/100:(p.script??0.5),broad:p.broad??0.5,youth:p.youth??0.5,edge:p.edge??GEN[p.g]?.edge??20,rep:p.rep??30,buzz:p.buzz??0.2,cast:rolesFor(p).map(r=>p.cast?.[r]).filter(Boolean),hosts:[],season:1,fatigue:0,_new:true,tvmType:p.tvmType,mini:p.fmt==='mini',stunt:null,tone:p.tone};
}
function mandShow(){const M=UI.mand;return projShow({fmt:M.fmt==='series'?'series':'tvm',g:M.g,script:0.55,broad:M.tone==='broad'?0.7:M.tone==='soapy'?0.6:0.4,youth:GEN[M.g]?.youth,edge:(GEN[M.g]?.edge||20)+(M.tone==='prestige'?12:M.tone==='soapy'?8:-6),rep:30,buzz:0.15,cast:{},tvmType:M.tvmType,tone:M.tone})}
const HOUR_L=['8 PM','9 PM','10 PM'];
function slotOcc(s,n,c){const len=GEN[s.g]?.len||2;return [...new Set(G.sched[n].slice(c,c+len).filter(x=>x&&x!==s.id))].map(S).filter(Boolean)}
function slotEst(s,n,c){
 const g=GEN[s.g];const clr=Math.max(clearance(),0.3);
 const fam={com:'comedy',dra:'drama',mov:'movie',soap:'soap',sci:'sci-fi',real:'reality'};
 const occ=slotOcc(s,n,c);
 const h=c>>1;const prevId=c>0?G.sched[n][c-1]:null;const prev=prevId&&prevId!==s.id?S(prevId):null;
 const isNew=s.id==='_proj'?true:s.kind==='synd'?false:s.aired<s.eps;
 const PH=phaseOf();let p=showPull({...s,_new:isNew},c)*phaseFit(s,PH,isNew&&s.aired<2);
 const prevP=prev?(prev._p||basePull(prev)):28;const same=prev&&GEN[prev.g]?.fam===g?.fam;
 p=p+(prevP-p)*0.32*(same?1:0.55);
 const rv=G.rivals.map(r=>r.grid[n][h].pull*PH.rv);const hut=era('hut')*NIGHT_HUT[n]*HOUR_HUT[h]*PH.hut;
 const rating=compete(p,rv,hut).rating*clr;
 const why=[];
 if(prev&&prevP>45)why.push(`follows your ${prev.last?.rel>0.27?'hit ':''}"${esc(prev.title)}"${same?`, which hands it a ${fam[g.fam]||''} audience`:''}`);
 const weak=rv.indexOf(Math.min(...rv));if(rv[weak]<52)why.push(`${G.rivals[weak].ab}'s "${esc(G.rivals[weak].grid[n][h].title)}" is weak here`);
 else if(Math.min(...rv)>66)why.push('tough competition from all three rivals');
 if(g?.best?.includes(h))why.push(`${HOUR_L[h]} is the natural hour for a ${g.n.toLowerCase()}`);
 if(h===2&&s.edge>50)why.push('edgy shows play best at 10 PM');
 if(h===0&&s.edge>55&&G.year<2000)why.push('a bit racy for 8 PM');
 if(NIGHT_HUT[n]>=1.04)why.push('big-audience night');
 return {n,c,rating,why,occ};
}
// Real shows: only suggest OPEN slots, so "Put it there" never bumps anything.
// Development projections may also mention weak shows they could replace.
function slotAdvice(s,max=3,openOnly=s.id!=='_proj'){
 const len=GEN[s.g]?.len||2;const out=[];
 const starts=len>=4?[0,2]:len===2?[0,2,4]:[0,1,2,3,4,5];
 for(let n=0;n<7;n++)for(const c of starts){
  if(c+len>6)continue;
  const occ=slotOcc(s,n,c);
  if(openOnly&&occ.length)continue;
  if(occ.find(o=>o.status==='air'&&(!o.last||o.last.rel==null||o.last.rel>0.15||o.kind==='movie'&&!o.last)))continue;
  out.push(slotEst(s,n,c));
 }
 out.sort((a,b)=>b.rating-a.rating);
 const pickd=[];for(const o of out){if(pickd.some(x=>x.n===o.n&&Math.abs(x.c-o.c)<2))continue;pickd.push(o);if(pickd.length>=max)break}
 return pickd;
}
const slotName=o=>`${NIGHTS[o.n]} ${CELLS[o.c]}`;
function adviceHTML(s,opts={}){
 const A=slotAdvice(s,opts.max||3);if(!A.length)return s.id==='_proj'?'<p class="small dim">Your primetime grid is full of shows that are working. Something would have to move.</p>':'<p class="small dim">No open slot fits it right now. Take a weak show off the air first, or click a slot on the Schedule grid to swap.</p>';
 return `<ul class="slots">${A.map((o,i)=>`<li><b>${slotName(o)}</b> <span class="tiny dim">est. ${f1(o.rating)} rating</span>${o.occ.length?` <span class="pill">replaces ${esc(o.occ.map(x=>x.title).join(', '))}</span>`:''}<div class="tiny">${o.why.length?o.why.slice(0,2).join('; '):'open slot, average competition'}</div>${opts.place&&s.id!=='_proj'?`<button class="sm ${i===0?'pri':''}" data-act="place" data-id="${s.id}" data-n="${o.n}" data-c="${o.c}">Put it here</button>`:''}</li>`).join('')}</ul>`;
}
function dpAdvice(fmt){
 const sl=FMT[fmt]?.dp;if(!sl)return '';
 const ks=Object.keys(DP).filter(k=>DP[k].slot===sl);
 const r=ks.map(k=>{const rv=G.rivals.map(x=>x.dp[k]||50);const est=compete(55,rv,DP[k].hut*era('hut')/0.62).rating;const w=Math.min(...rv);return {k,est,why:[w<50?'rivals are weak here':Math.min(...rv)>65?'strong rival shows':'',DP[k].hut>=0.22?'big audience':DP[k].hut<=0.12?'small but young audience':''].filter(Boolean)}}).sort((a,b)=>b.est-a.est);
 return `<p class="small"><b>Best slot for this format:</b> ${r.map((o,i)=>`${i?'':'<b>'}${DP[o.k].time}${i?'':'</b>'}${G.dp[o.k]?' (taken)':''}${o.why.length?` <span class="tiny dim">(${o.why.join(', ')})</span>`:''}`).join(' · ')}</p>`;
}

// ================= SEASON REPORT =================
function seasonStats(s){
 const q=s.ss,n=q.n||0;const L=s.last||{};
 const st={n,r:n?q.r/n:L.rating||0,d:n?q.d/n:L.demo||0,rel:n&&q.rel!=null?q.rel/n:L.rel??null,ups:n&&q.ups!=null?q.ups/n:L.ups??0.4,profit:q.profit||0,pw:n?(q.profit||0)/n:0,l7:n&&q.l7?q.l7/n:L.l7||0,share:n&&q.sh!=null?q.sh/n:L.share||0};
 const H=s.hist.map(h=>h.r);const a=avg(H.slice(-6)),b=avg(H.slice(-12,-6));st.trend=H.length>=10&&b>0?a/b-1:null;
 const F=G.last?.fin;st.young=st.r>0&&F&&F.avgRating>0?(st.d/st.r)/(F.D/F.avgRating):1;
 st.live=st.l7>0?Math.min(1,st.r/st.l7):1;
 return st;
}
function lineupMedian(){const r=G.shows.filter(s=>(s.kind==='scripted'||s.kind==='unscripted')&&s.ss.n>=3&&s.status!=='cancelled').map(s=>s.ss.rel!=null?s.ss.rel/s.ss.n:s.last?.rel||0).sort((a,b)=>a-b);return r.length?r[Math.floor(r.length/2)]:0}
function teamRec(s){
 const st=seasonStats(s);const ci=costInf();const why=[],cast=[];const talk=s.kind==='talk'||s.kind==='news';
 let rec;
 const rel=st.rel??0;const hit=rel>0.25||st.pw>0.35*ci;const good=rel>0.17||st.pw>0;
 if(st.n<3&&!talk){rec='wait';why.push('Too early to judge: fewer than three airings so far.')}
 else if(hit){rec='full';why.push(rel>0.25?`A genuine hit: ${pct(st.share)} share, ${f1(st.d)} in 18–49.`:`A money-maker: ${fm(st.pw)} profit a week.`);if(st.pw<0)why.push(clearance()<0.9?`Still loses ${fm(-st.pw)} a week: the audience is big, but only ${pct(clearance())} of the country can see it yet. It pays off as you add stations.`:`Still loses ${fm(-st.pw)} a week. Expensive to make: consider a cheaper renewal or selling it into syndication later.`)}
 else if(good&&s.season>=7&&(st.trend??0)<-0.08){rec='final';why.push('Still profitable but aging and slipping. A short final season sends it off with a farewell bump.')}
 else if(good){rec='renew';why.push(st.pw>0?`Pays its way: ${fm(st.pw)} profit a week.`:'Solid audience for the slot.')}
 else if(!talk&&clearance()<0.75&&st.pw>-0.12*ci&&rel>=lineupMedian()&&rel>0.09){rec='short';why.push(`One of your better performers. While the network is still growing its reach, keeping your strongest shows beats starting over with an empty slot.`)}
 else if(st.pw<0&&rel>0.14&&(st.young>1.1||s.q>0.7)){rec='short';why.push(st.young>1.1?'Loses money, but its audience skews young, which advertisers prize. Renew a short order and keep costs down.':'Loses money, but critics love it and it builds prestige. A short order limits the damage.')}
 else{rec='cancel';why.push(`Loses ${fm(-st.pw)} a week on a ${pct(st.share)} share.`)}
 if(!talk&&s.owned&&!s.synd&&s.totalEps<88&&s.totalEps>=40&&rec!=='cancel')why.push(`${88-s.totalEps} more episodes until it can be sold into syndication, a big payday.`);
 if(!talk&&s.owned&&s.totalEps>=88&&!s.synd)why.push(`Has enough episodes to sell into syndication now, for about ${fm(syndValue(s))}: open the show and click "Sell into syndication".`);
 if(st.trend!=null&&Math.abs(st.trend)>0.1)why.push(st.trend>0?`Trending up ${Math.round(st.trend*100)}% over the last six weeks.`:`Trending down ${Math.round(-st.trend*100)}% over the last six weeks.`);
 // people
 const ppl=(talk?s.hosts:s.cast).map(T).filter(Boolean);const lead=ppl[0];
 const val=t=>(talk?(FMT[s.fmt]?.skill(t)||t.skill):t.skill)*0.6+t.fame*0.4;
 if(!talk&&lead)for(const t of ppl.slice(1))if(val(t)>val(lead)+0.12)cast.push([`${esc(t.name)} is outshining the lead, ${esc(lead.name)}. Consider making them the lead.`,`<button class="sm" data-act="spromote" data-id="${s.id}" data-t="${t.id}" data-to="0">Make ${esc(t.name.split(' ')[0])} lead</button>`]);
 for(const [a,b] of pairs(ppl))if(chem(a,b)<-0.3){const out=a.fame<b.fame?a:b;cast.push([`${esc(a.name)} and ${esc(b.name)} clash on screen and off.`,talk?`<button class="sm" data-act="replhost" data-id="${s.id}" data-h="${out.id}">Replace ${esc(out.name.split(' ')[0])}</button>`:`<button class="sm ghost" data-act="writeoff" data-id="${out.id}">Write ${esc(out.name.split(' ')[0])} off</button>`]);break}
 for(const t of ppl)if(t.morale<0.38)cast.push([`${esc(t.name)} is unhappy (morale ${pct(t.morale)}) and could walk or leak to the press.`,`<button class="sm" data-act="raise" data-id="${t.id}">Give a 20% raise (${fm(t.pay*0.2)}/wk)</button>`]);
 if(!talk&&(s.kind==='scripted'||s.kind==='unscripted')){const w=T(s.writerId);
  if(!w)cast.push(['The show has no showrunner, so quality slips every week.',`<button class="sm pri" data-act="srun" data-id="${s.id}">Hire a showrunner</button>`]);
  else if(w.morale<0.35||(w.known.skill&&w.skill<0.5&&(['cancel','short'].includes(rec)||(st.trend??0)<-0.1))||(st.trend??0)<-0.2)cast.push([`Showrunner ${esc(w.name)} ${w.morale<0.35?`is burned out (morale ${pct(w.morale)})`:w.known.skill&&w.skill<0.5?'is not a strong writer':'has lost the thread'}. A new showrunner could turn it around.`,`<button class="sm" data-act="srun" data-id="${s.id}">Replace showrunner</button>`]);}
 for(const t of ppl){const w=onShowW(t);if(w!=null&&w>=312&&(t.age>62||t.fame>0.8))cast.push([`${esc(t.name)} has been on the show ${tenureTxt(w)}${t.age>62?' and may retire soon':' and could be tempted away'}. Start thinking about who could step up.`,''])}
 for(const t of ppl)if(t.contract>0&&t.contract<=10)cast.push([`${esc(t.name)}'s contract ends in ${t.contract} weeks.`,'']);
 if(['cancel','short','final'].includes(rec)||(st.trend??0)<-0.12){const D=rwDiag(s).filter(x=>RW[x.fix]);if(D.length&&!s.shop)cast.push([`A rework could help: ${D[0].t}`,`<button class="sm" data-act="rework" data-id="${s.id}">Rework the show</button>`])}
 if(talk&&ppl.length&&avg(ppl.map(val))<0.45&&rec!=='full')cast.push(['The hosts are not connecting. A stronger host could turn this around.',`<button class="sm" data-act="replhost" data-id="${s.id}" data-h="${ppl[0].id}">Replace ${esc(ppl[0].name.split(' ')[0])}</button>`]);
 const L={wait:'Keep watching',full:'Renew: full season',renew:'Renew',final:'Renew: final season',short:'Renew: short order',cancel:'Cancel'};
 if(talk)L.full=L.renew=L.final=L.short='Keep it on the air';L.cancel=talk?'Take it off the air':'Cancel';
 return {rec,label:L[rec],why,cast,st};
}
const REC_COL={full:'good',renew:'good',final:'warn',short:'warn',wait:'',cancel:'bad'};
function reportCard(s,sel){
 const R=teamRec(s),st=R.st;
 const stat=(l,v,c='')=>`<div><div class="tiny dim">${l}</div><b class="${c}">${v}</b></div>`;
 const dbar=(l,v,txt,col)=>`<div class="row small" style="gap:8px"><span style="width:104px">${l}</span><div class="sp">${bar(v,col)}</div><span style="width:96px;text-align:right">${txt}</span></div>`;
 return `<div class="rep"><div class="row" style="gap:8px">${gdot(s.g)}<b style="font-size:17px">${esc(s.title)}</b><span class="tiny dim">${esc(kindLabel(s))}${s.kind==='scripted'||s.kind==='unscripted'?` · season ${s.season} · ${s.aired}/${s.eps} aired`:''} · ${s.status==='air'?esc(showSlot(s)):'off the schedule'}</span><span class="sp"></span><span class="verdict ${REC_COL[R.rec]}">Team says: <b>${R.label}</b></span></div>
 <div class="g3" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-top:8px">
 ${stat('Avg rating / share',st.n||s.last?`${f1(st.r)} / ${Math.round(st.share*100)}`:'—')}${stat('18–49 rating',st.n||s.last?f1(st.d):'—')}${stat('Trend',st.trend==null?'—':(st.trend>=0?'▲ ':'▼ ')+Math.abs(Math.round(st.trend*100))+'%',st.trend==null?'':st.trend>=0?'good':'bad')}
 ${stat('Season profit',fm(st.profit),st.profit>=0?'good':'bad')}${stat('Per week',(st.pw>=0?'+':'')+fm(st.pw),st.pw>=0?'good':'bad')}${stat('Cost per new ep',fm(costEp(s)))}</div>
 <div style="margin-top:8px">${dbar('Young (18–49)',clamp(st.young/2),st.young>1.15?'skews young':st.young<0.85?'skews older':'average','var(--com)')}${dbar('Upscale homes',st.ups,pct(st.ups),'var(--news)')}${s.kind!=='talk'&&s.kind!=='news'&&era('dvr')>0.03?dbar('Watched live',st.live,pct(st.live),'var(--acc)'):''}</div>
 <ul class="small" style="margin:8px 0 0;padding-left:18px">${R.why.map(w=>`<li>${w}</li>`).join('')}</ul>
 ${R.cast.length?`<div class="small" style="margin-top:6px"><b>Cast notes</b>${R.cast.map(([t,b])=>`<div class="row" style="gap:8px;margin-top:4px"><span class="sp">${t}</span>${b}</div>`).join('')}</div>`:''}
 ${sel||''}</div>`;
}

// ================= TENURE =================
function tenureTxt(w){w=Math.max(0,Math.round(w));if(w<8)return w<=1?'just joined':`${w} weeks`;if(w<52)return `${Math.round(w/4.33)} months`;const y=Math.floor(w/52),m=Math.round((w%52)/4.33);return `${y} yr${y>1?'s':''}${m?` ${m} mo`:''}`}
function onShowW(t){return t.showId&&t.onShowT!=null?G.t-t.onShowT:null}
function tenureLine(t){const w=onShowW(t);if(w==null)return '';const yr=G.year-Math.floor(w/52);return `On the show ${tenureTxt(w)} (since ${yr}).`}
function vetTag(t){const w=onShowW(t);return w!=null&&w>=260?' <span class="pill" style="border-color:var(--warn)">Fan favorite</span>':w!=null&&w<13?' <span class="pill">New</span>':''}
