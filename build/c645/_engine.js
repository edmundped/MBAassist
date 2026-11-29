/* ================= MBA645 COURSE ENGINE =================
   The course's own learning modules (lectures, cases, practice), built from the MBA645 materials.
   Kept apart from the Managerial Economics warm-up: own data (C645_MODULES), own progress
   (localStorage "mbaassist-mba645-v1"), own views. Routes under #econprep/:
     mod/<id>            module player (one card at a time)
     flash/<id|w1|all>   flashcards          quiz/<id|w1>   quiz run
     practise · shelf · me                    the course's Practise, Shelf and Progress tabs
   Card kinds: idea plain eg ghana mcq calc sort match order truefalse explore fig reflect bridge
   ======================================================== */
const C645_KEY="mbaassist-mba645-v1";
function c645Default(){ return {v:1,mods:{},m:{},flash:{},act:{},quiz:{},xsolved:{},opened:[]}; }
function c645Load(){ try{ return Object.assign(c645Default(),JSON.parse(localStorage.getItem(C645_KEY)||"{}")); }catch(_){ return c645Default(); } }
let C645=c645Load();
function c645Save(){ try{ localStorage.setItem(C645_KEY,JSON.stringify(C645)); }catch(_){} }
let CPLAY={id:null,pos:0};           /* module player position (also saved per module) */
let CQUIZ=null;                      /* current quiz run */
let CFLASH=null;                     /* current flashcard run */

const c645Mods=w=>C645_MODULES.filter(m=>!m.retired&&(!w||m.week===w)).sort((a,b)=>(a.week>b.week?1:a.week<b.week?-1:0)||a.order-b.order);
const c645Mod=id=>C645_MODULES.find(m=>m.id===id);
const c645MS=id=>C645.mods[id]||(C645.mods[id]={pos:0});
const C645_KIND={lecture:"Lecture",case:"Case",practice:"Practice"};
function c645ModState(m){ const s=C645.mods[m.id]||{}; if(s.done) return "done"; if(s.pos>0) return "started"; return "new"; }
function c645WeekProgress(w){ const ms=c645Mods(w); return {n:ms.filter(m=>c645ModState(m)==="done").length,of:ms.length}; }
function c645Next(w){ const ms=c645Mods(w); return ms.find(m=>c645ModState(m)==="started")||ms.find(m=>c645ModState(m)==="new")||null; }
function c645Record(id,right){
  const r=C645.m[id]||(C645.m[id]={n:0,s:0}), first=r.n===0, missed=r.n>0&&r.s===0;
  r.n++; if(right) r.s++; r.at=Date.now(); c645Save();
  if(typeof momentumAnswer==="function"){ momentumAnswer("mba645",first,right,missed); if(typeof devBuzz==="function") devBuzz(right); }
}
const c645Shuffle=(n,seed)=>{ const o=[...Array(n).keys()]; let s=seed||Date.now(); const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; }; for(let k=n-1;k>0;k--){ const j=Math.floor(rnd()*(k+1)); [o[k],o[j]]=[o[j],o[k]]; } return o; };
const cmd=s=>pmd(s||"").replace(/\n\n/g,"</p><p>");

/* ---------- module player ---------- */
function c645ModView(id){
  const m=c645Mod(id); if(!m) return c645Home();
  const ms=c645MS(id); if(CPLAY.id!==id){ CPLAY={id,pos:Math.min(ms.pos||0,m.cards.length)}; }
  const total=m.cards.length+1, pos=CPLAY.pos, card=m.cards[pos];
  const dots=`<span class="cprog" aria-hidden="true"><i style="width:${((pos+1)/total*100).toFixed(1)}%"></i></span>`;
  const body=card?c645Card(m,card,pos):c645ModEnd(m);
  return `<div class="cplayer"><div class="pdeck-top"><a class="pback pexit" href="#econprep/week/${m.week}" aria-label="Close and go back to the weekend">✕</a>${dots}<span class="cpos">${Math.min(pos+1,total)}/${total}</span></div>
  <p class="pdeck-title">${esc(m.n)} · ${esc(m.t)}</p>
  <div class="ccard" id="ccard">${body}</div>
  ${card?`<p class="kbd-hint">Keys: ← → move · 1–4 answer · Esc close</p><div class="pdeck-nav"><button class="pprev" data-c645-nav="-1" type="button" ${pos===0?"disabled":""} aria-label="Previous card">‹ Back</button><button class="pnext" data-c645-nav="1" type="button">${pos===m.cards.length-1?"Finish":"Next"} ›</button></div>`:""}</div>`;
}
function c645ModEnd(m){
  const ms=c645MS(m.id); const fl=(m.flash||[]).length, qz=(m.quiz||[]).length;
  const nxt=c645Mods(m.week).find(x=>x.id!==m.id&&c645ModState(x)!=="done");
  return `<div class="cend"><p class="pc-kicker">Module complete</p><h2>${esc(m.t)}</h2>
  <p>Lock it in while it's fresh: ${fl} flashcards and a ${qz}-question quiz.</p>
  <div class="cend-acts"><a class="pbtn primary" href="#econprep/flash/${m.id}"><b>Flashcards</b><span>${fl} cards · about ${Math.ceil(fl/4)} min</span></a>
  <a class="pbtn primary" href="#econprep/quiz/${m.id}"><b>Quiz</b><span>${qz} questions${(C645.quiz[m.id]||{}).best!==undefined?` · best ${C645.quiz[m.id].best}/${qz}`:""}</span></a></div>
  ${nxt?`<a class="pbtn ghost" href="#econprep/mod/${nxt.id}"><b>Next: ${esc(nxt.n)} · ${esc(nxt.t)}</b></a>`:""}
  <button class="plink" data-c645-restart="${m.id}" type="button">Go through it again</button></div>`;
}
function c645Card(m,c,pos){
  const key=m.id+":"+pos, st=C645.act[key]||{};
  const K=(t)=>`<p class="pc-kicker">${t}</p>`;
  switch(c.k){
    case "idea": return `${K("Key idea")}${c.h?`<h3>${pmd(c.h)}</h3>`:""}<div class="ctext"><p>${cmd(c.p)}</p></div>`;
    case "plain": return `${K("In plain terms")}<p class="cplain">${pmd(c.p)}</p>${c.formula?`<p class="pformula">${esc(c.formula)}</p>`:""}`;
    case "ghana": return `${K("In Ghana and Africa")}${c.h?`<h3>${pmd(c.h)}</h3>`:""}<div class="ctext"><p>${cmd(c.p)}</p></div>`;
    case "bridge": return `${K("Where this goes next")}<div class="ctext"><p>${cmd(c.p)}</p></div>`;
    case "reflect": return `${K("Think about it")}<h3>${pmd(c.q)}</h3>${c.hint?`<details class="chint"><summary>A nudge</summary><p>${pmd(c.hint)}</p></details>`:""}<p class="pfine">No answer to submit. Jot your thoughts, or raise it with your group.</p>`;
    case "fig": return `${K("Picture it")}<figure class="cfig">${c.svg||""}<figcaption>${pmd(c.caption||"")}</figcaption></figure>`;
    case "explore": return `${K("Explore it")}${typeof ECONX!=="undefined"&&ECONX[c.x]?econxOne(c.x,true):`<p class="pfine">Interactive coming soon.</p>`}`;
    case "eg": return `${K(c.h||"Worked example")}<p class="pprob">${pmd(c.problem)}</p><ol class="csteps">${(c.steps||[]).map((s,i)=>`<li class="${i<(st.shown||0)?"on":""}"><b>${pmd(s[0])}</b><span>${pmd(s[1])}</span></li>`).join("")}</ol>${(st.shown||0)<(c.steps||[]).length?`<button class="cbtn" data-c645-step="${key}" type="button">${st.shown?"Next step":"Show the first step"}</button>`:""}`;
    case "mcq": { const ord=st.ord||(st.ord=c645Shuffle(c.a.length,pos*7+3)); C645.act[key]=st;
      return `${K("Quick check")}<p class="pq-q">${pmd(c.q)}</p><div class="pq-a">${ord.map(a=>{ let cl=""; if(st.pick!==undefined){ if(a===c.c) cl="right"; else if(a===st.pick) cl="wrong"; } return `<button class="${cl}" data-c645-mcq="${key}" data-a="${a}" type="button" ${st.pick!==undefined?"disabled":""}>${pmd(c.a[a])}</button>`; }).join("")}</div>${st.pick!==undefined?`<div class="pverdict ${st.pick===c.c?"y":"n"}"><b>${st.pick===c.c?"Correct.":"Not quite."}</b> ${pmd(c.e||"")}</div>`:""}`; }
    case "calc": { const done=st.ans!==undefined, ok=done&&Math.abs(st.ans-c.ans)<=(c.tol||0.001)+1e-9;
      return `${K("Work it out")}${c.context?`<p class="ccalc-context">${pmd(c.context)}</p>`:""}<p class="pq-q">${pmd(c.q)}</p>
      <form class="ccalc" data-c645-calc="${key}"><label class="sr" for="cc-${key}">Your answer</label>${c.unit&&c.unit!=="%"?`<span class="cunit">${esc(c.unit)}</span>`:""}<input id="cc-${key}" inputmode="decimal" autocomplete="off" value="${done?esc(String(st.raw)):""}" ${done?"disabled":""} placeholder="Your answer">${c.unit==="%"?`<span class="cunit">%</span>`:""}<button class="cbtn" type="submit" ${done?"disabled":""}>Check</button></form>
      ${done?`<div class="pverdict ${ok?"y":"n"}"><b>${ok?"Correct.":"Not quite."}</b> The answer is ${c.unit&&c.unit!=="%"?esc(c.unit)+" ":""}${EX.n(c.ans,c.ans%1?2:0)}${c.unit==="%"?"%":""}. ${pmd(c.e||"")}</div><ol class="csteps all">${(c.steps||[]).map(s=>`<li class="on"><b>${pmd(s[0])}</b><span>${pmd(s[1])}</span></li>`).join("")}</ol>`:`<button class="plink" data-c645-reveal="${key}" type="button">Show me the working</button>`}`; }
    case "truefalse": { st.v=st.v||{}; C645.act[key]=st;
      return `${K("True or false?")}<ul class="ctf">${c.items.map((it,i)=>{ const p=st.v[i]; return `<li class="${p===undefined?"":p===it.v?"ok":"no"}"><p>${pmd(it.s)}</p><div class="ctf-b"><button data-c645-tf="${key}" data-i="${i}" data-v="1" type="button" ${p!==undefined?"disabled":""} class="${p===true?"sel":""}">True</button><button data-c645-tf="${key}" data-i="${i}" data-v="0" type="button" ${p!==undefined?"disabled":""} class="${p===false?"sel":""}">False</button></div>${p!==undefined?`<p class="ctf-why"><b>${p===it.v?"Right.":"Not quite."}</b> ${it.v?"True":"False"}: ${pmd(it.why||"")}</p>`:""}</li>`; }).join("")}</ul>`; }
    case "sort": return `${K("Sort it")}${c645SortHTML(c,key,st)}`;
    case "match": return `${K("Match them")}${c645MatchHTML(c,key,st)}`;
    case "order": return `${K("Put in order")}${c645OrderHTML(c,key,st)}`;
    default: return `<div class="ctext"><p>${pmd(c.p||"")}</p></div>`;
  }
}

/* sort: drag chips into boxes (or tap a chip, then tap a box) */
function c645SortHTML(c,key,st){
  st.place=st.place||{}; const ord=st.ord||(st.ord=c645Shuffle(c.items.length,c.items.length*13+key.length)); C645.act[key]=st;
  const checked=!!st.checked;
  const chip=i=>{ const it=c.items[i], p=st.place[i], ok=checked&&p===it.bin; return `<button class="cchip${st.sel===i?" sel":""}${checked?(ok?" ok":" no"):""}" data-c645-chip="${key}" data-i="${i}" type="button" ${checked&&ok?"disabled":""} draggable="false">${esc(it.t)}</button>`; };
  const tray=ord.filter(i=>st.place[i]===undefined);
  return `<p class="pq-q">${pmd(c.prompt||"Sort each item into the right box.")}</p>
  <div class="ctray" data-c645-bin="${key}" data-bin="">${tray.map(chip).join("")||`<span class="pfine">All placed.</span>`}</div>
  <div class="cbins ${c.bins.length>2?"many":""}">${c.bins.map(([id,l])=>`<div class="cbin" data-c645-bin="${key}" data-bin="${esc(id)}"><p>${esc(l)}</p><div class="cbin-in">${ord.filter(i=>st.place[i]===id).map(chip).join("")}</div></div>`).join("")}</div>
  ${checked?`<div class="pverdict ${c.items.every((it,i)=>st.place[i]===it.bin)?"y":"n"}">${c.items.every((it,i)=>st.place[i]===it.bin)?`<b>All correct.</b>`:`<b>${c.items.filter((it,i)=>st.place[i]===it.bin).length} of ${c.items.length} right.</b> Tap a red item to move it, then check again.`}</div><ul class="cwhy">${c.items.map((it,i)=>`<li class="${st.place[i]===it.bin?"ok":"no"}"><b>${esc(it.t)}</b> → ${esc((c.bins.find(b=>b[0]===it.bin)||[])[1]||"")}${it.why?`: ${pmd(it.why)}`:""}</li>`).join("")}</ul>`:""}
  <button class="cbtn" data-c645-check="${key}" type="button" ${tray.length?"disabled":""}>${checked?"Check again":"Check"}</button>`;
}
/* match: tap an item on the left, then its partner on the right */
function c645MatchHTML(c,key,st){
  st.pair=st.pair||{}; const ord=st.ord||(st.ord=c645Shuffle(c.pairs.length,c.pairs.length*17+key.length)); C645.act[key]=st;
  const checked=!!st.checked, used=new Set(Object.values(st.pair).map(Number));
  return `<p class="pq-q">${pmd(c.prompt||"Match each item to its partner.")}</p>
  <div class="cmatch"><div>${c.pairs.map((p,i)=>{ const r=st.pair[i]; const ok=checked&&Number(r)===i; return `<button class="cml${st.selL===i?" sel":""}${r!==undefined?" paired":""}${checked?(ok?" ok":" no"):""}" data-c645-ml="${key}" data-i="${i}" type="button">${r!==undefined?`<span class="cmn">${Object.keys(st.pair).indexOf(String(i))+1}</span>`:""}${pmd(p[0])}</button>`; }).join("")}</div>
  <div>${ord.map(j=>{ const left=Object.keys(st.pair).find(k=>Number(st.pair[k])===j); const ok=checked&&left!==undefined&&Number(left)===j; return `<button class="cmr${left!==undefined?" paired":""}${checked&&left!==undefined?(ok?" ok":" no"):""}" data-c645-mr="${key}" data-j="${j}" type="button">${left!==undefined?`<span class="cmn">${Object.keys(st.pair).indexOf(left)+1}</span>`:""}${pmd(c.pairs[j][1])}</button>`; }).join("")}</div></div>
  ${checked?`<div class="pverdict ${c.pairs.every((p,i)=>Number(st.pair[i])===i)?"y":"n"}">${c.pairs.every((p,i)=>Number(st.pair[i])===i)?"<b>All matched.</b>":`<b>${c.pairs.filter((p,i)=>Number(st.pair[i])===i).length} of ${c.pairs.length} right.</b> Tap a red item to unpair it and try again.`}</div>`:""}
  <button class="cbtn" data-c645-check="${key}" type="button" ${Object.keys(st.pair).length<c.pairs.length?"disabled":""}>Check</button>`;
}
/* Keep the learner's order stable across rerenders, including a correct answer. */
function c645OrderHTML(c,key,st){
  if(!st.list){ st.list=c645Shuffle(c.items.length,c.items.length*11+key.length); if(st.list.every((v,i)=>v===i)) st.list.reverse(); }
  const ord=st.list; C645.act[key]=st;
  const checked=!!st.checked;
  return `<p class="pq-q">${pmd(c.prompt||"Put these in order.")}</p><ol class="corder" data-c645-olist="${key}">${ord.map((i,pos)=>`<li class="${checked?(i===pos?"ok":"no"):""}" data-i="${i}"><button class="cgrip" data-c645-grip="${key}" data-pos="${pos}" type="button" aria-label="Move item ${pos+1} of ${ord.length}" title="Drag to reorder. Arrow keys move this item; Home and End move to the ends."><span aria-hidden="true">⋮⋮</span></button><span class="ctxt">${pmd(c.items[i])}</span><span class="carr"><button data-c645-mv="${key}" data-pos="${pos}" data-d="-1" type="button" aria-label="Move item ${pos+1} up" ${pos===0?"disabled":""}>↑</button><button data-c645-mv="${key}" data-pos="${pos}" data-d="1" type="button" aria-label="Move item ${pos+1} down" ${pos===ord.length-1?"disabled":""}>↓</button></span></li>`).join("")}</ol><span class="corder-status" role="status" aria-live="polite"></span>
  ${checked?`<div class="pverdict ${ord.every((v,i)=>v===i)?"y":"n"}">${ord.every((v,i)=>v===i)?"<b>Right order.</b> ":`<b>${ord.filter((v,i)=>v===i).length} of ${ord.length} in the right place.</b> Move the red ones and check again. `}${ord.every((v,i)=>v===i)?pmd(c.why||""):""}</div>`:""}
  <button class="cbtn" data-c645-check="${key}" type="button">${checked?"Check again":"Check"}</button>`;
}
function c645MoveOrder(key,from,to){
  const st=C645.act[key]; if(!st||from===to||to<0||to>=st.list.length) return;
  const [item]=st.list.splice(from,1); st.list.splice(to,0,item); st.checked=false;
  c645Save(); c645Rerender(true);
  const ol=[...document.querySelectorAll('[data-c645-olist]')].find(x=>x.dataset.c645Olist===key);
  if(ol){ ol.children[to].querySelector('.cgrip').focus({preventScroll:true}); ol.nextElementSibling.textContent=`Item moved to position ${to+1} of ${st.list.length}.`; }
}

/* ---------- flashcards (light Leitner: Again comes back soon, Got it moves a box up) ---------- */
function c645FlashPool(scope){ const ms=scope==="all"?c645Mods():scope&&scope.startsWith("w")&&!c645Mod(scope)?c645Mods(scope):[c645Mod(scope)].filter(Boolean);
  const out=[]; ms.forEach(m=>(m.flash||[]).forEach((f,i)=>out.push({id:m.id+":"+i,f:f.f,b:f.b,mod:m}))); return out; }
function c645FlashStart(scope){
  const pool=c645FlashPool(scope), now=Date.now();
  const due=pool.filter(c=>{ const s=C645.flash[c.id]; return !s||s.due<=now; });
  const list=(due.length?due:pool).map(c=>c.id);
  const ord=c645Shuffle(list.length,now%997); CFLASH={scope,ids:ord.map(i=>list[i]),pos:0,flip:false,got:0,again:0};
}
function c645FlashView(scope){
  if(!CFLASH||CFLASH.scope!==scope) c645FlashStart(scope);
  const F=CFLASH, pool=c645FlashPool(scope), back=c645Mod(scope)?`#econprep/mod/${scope}`:"#econprep/practise";
  const mastered=pool.filter(c=>(C645.flash[c.id]||{}).box>=3).length;
  const top=`<div class="pdeck-top"><a class="pback pexit" href="${back}" aria-label="Close flashcards">✕</a><span class="cprog" aria-hidden="true"><i style="width:${F.ids.length?(F.pos/F.ids.length*100).toFixed(0):100}%"></i></span><span class="cpos">${Math.min(F.pos+1,F.ids.length)}/${F.ids.length}</span></div><p class="pdeck-title">Flashcards · ${esc(c645Mod(scope)?c645Mod(scope).t:scope==="all"?"All of MBA645":(prepWeek(scope)||{}).n||"")}</p>`;
  if(F.pos>=F.ids.length) return `${top}<div class="ccard cend"><p class="pc-kicker">Round done</p><h2>${F.got} got it · ${F.again} to see again</h2><p>${mastered} of ${pool.length} cards mastered (three "got it"s in a row).</p><div class="cend-acts"><button class="pbtn primary" data-c645-flashagain="${scope}" type="button"><b>Another round</b><span>Cards marked "again" come first</span></button><a class="pbtn ghost" href="${back}"><b>Done</b></a></div></div>`;
  const c=pool.find(x=>x.id===F.ids[F.pos]);
  return `${top}<button class="cflash${F.flip?" flip":""}" data-c645-flip="1" type="button" aria-label="${F.flip?"Showing the answer":"Tap to show the answer"}"><span class="cf-in"><span class="cf-f"><small>${esc(c.mod.n)}</small><b>${pmd(c.f)}</b><em>Tap to turn over</em></span><span class="cf-b"><small>${esc(c.mod.n)}</small><span>${pmd(c.b)}</span></span></span></button>
  <div class="cflash-acts">${F.flip?`<button class="pbtn ghost" data-c645-fl="again" type="button"><b>Again</b><span>Show me soon</span></button><button class="pbtn primary" data-c645-fl="got" type="button"><b>Got it</b><span>Space it out</span></button>`:`<p class="kbd-hint" style="display:block;text-align:center">Tap the card, or press Space</p>`}</div>`;
}

/* ---------- quiz ---------- */
function c645QuizPool(scope){ const ms=c645Mod(scope)?[c645Mod(scope)]:c645Mods(scope==="all"?null:scope); const out=[]; ms.forEach(m=>(m.quiz||[]).forEach(q=>out.push(Object.assign({mod:m},q)))); return out; }
function c645QuizStart(scope){
  let pool=c645QuizPool(scope); const n=c645Mod(scope)?pool.length:Math.min(15,pool.length);
  pool.sort((a,b)=>{ const ra=C645.m[a.i]||{n:0,s:0}, rb=C645.m[b.i]||{n:0,s:0}; const ba=!ra.n?1:ra.s<ra.n?0:2, bb=!rb.n?1:rb.s<rb.n?0:2; return ba-bb||Math.random()-.5; });
  const ids=pool.slice(0,n).map(q=>q.i); const sh=c645Shuffle(ids.length,Date.now()%991);
  CQUIZ={scope,ids:sh.map(i=>ids[i]),pos:0,picks:{},ord:{}};
}
function c645QuizView(scope){
  if(!CQUIZ||CQUIZ.scope!==scope) c645QuizStart(scope);
  const Q=CQUIZ, pool=c645QuizPool(scope), back=c645Mod(scope)?`#econprep/mod/${scope}`:"#econprep/practise";
  const top=`<div class="pdeck-top"><a class="pback pexit" href="${back}" aria-label="Leave the quiz">✕</a><span class="cprog" aria-hidden="true"><i style="width:${(Q.pos/Math.max(1,Q.ids.length)*100).toFixed(0)}%"></i></span><span class="cpos">${Math.min(Q.pos+1,Q.ids.length)}/${Q.ids.length}</span></div><p class="pdeck-title">Quiz · ${esc(c645Mod(scope)?c645Mod(scope).t:(prepWeek(scope)||{}).n||"MBA645")}</p>`;
  if(Q.pos>=Q.ids.length){
    const right=Q.ids.filter(i=>Q.picks[i]===pool.find(q=>q.i===i).c).length;
    if(!Q.scored){ Q.scored=1; const r=C645.quiz[scope]||(C645.quiz[scope]={}); r.best=Math.max(r.best||0,right); r.last=right; r.of=Q.ids.length; r.at=Date.now(); c645Save(); if(right===Q.ids.length&&typeof momentumAward==="function") momentumAward("mba645","c645:quiz100:"+scope,25,"Perfect quiz"); }
    const wrong=Q.ids.filter(i=>Q.picks[i]!==pool.find(q=>q.i===i).c).map(i=>pool.find(q=>q.i===i));
    return `${top}<div class="ccard cend"><p class="pc-kicker">Quiz done</p><h2>${right} of ${Q.ids.length} correct</h2>${wrong.length?`<p>Worth another look:</p><ul class="cwhy">${wrong.map(q=>`<li class="no"><b>${pmd(q.q)}</b><br>${pmd(q.a[q.c])}. ${pmd(q.e||"")}</li>`).join("")}</ul>`:`<p>Clean sweep.</p>`}<div class="cend-acts"><button class="pbtn primary" data-c645-quizagain="${scope}" type="button"><b>Try again</b><span>Missed questions come first</span></button><a class="pbtn ghost" href="${back}"><b>Done</b></a></div></div>`;
  }
  const q=pool.find(x=>x.i===Q.ids[Q.pos]); const ord=Q.ord[q.i]||(Q.ord[q.i]=c645Shuffle(q.a.length,Q.pos*31+7)); const pk=Q.picks[q.i];
  return `${top}<div class="ccard"><p class="pc-kicker">${esc(q.mod.n)}</p><p class="pq-q">${pmd(q.q)}</p><div class="pq-a">${ord.map(a=>{ let cl=""; if(pk!==undefined){ if(a===q.c) cl="right"; else if(a===pk) cl="wrong"; } return `<button class="${cl}" data-c645-q="${q.i}" data-a="${a}" type="button" ${pk!==undefined?"disabled":""}>${pmd(q.a[a])}</button>`; }).join("")}</div>${pk!==undefined?`<div class="pverdict ${pk===q.c?"y":"n"}"><b>${pk===q.c?"Correct.":"Not quite."}</b> ${pmd(q.e||"")}</div>`:""}</div>
  ${pk!==undefined?`<div class="pdeck-nav"><button class="pnext" data-c645-qnext="1" type="button">${Q.pos+1<Q.ids.length?"Next question":"See result"} ›</button></div>`:""}`;
}

/* ---------- course pages ---------- */
function c645NextDue(){ const today=momDay(); for(const w of PREP_WEEKS) for(const s of w.sessions) if(s.due&&s.due>=today) return {w,s}; return null; }
function c645Countdown(){
  const today=new Date(); today.setHours(0,0,0,0); const nd=c645NextDue(); if(!nd) return "";
  const days=Math.round((new Date(nd.s.due+"T00:00:00")-today)/864e5);
  const dueToday=nd.w.sessions.filter(s=>s.due===nd.s.due);
  return `<div class="res-count live"><b>${days===0?"Today":days===1?"Tomorrow":days}</b><span>${days>1?"days until<br>":""}${dueToday.map(s=>esc(s.t.split(/[:(]/)[0].trim())).join(" · ")}${days===0?" due":""}</span></div>`;
}
function c645Home(nm){
  const cur=PREP_WEEKS.find(w=>prepWeekStatus(w)==="now")||PREP_WEEKS.find(w=>prepWeekStatus(w)==="next")||PREP_WEEKS[0];
  const nx=c645Next(cur.id);
  return `<header class="res-hero"><p class="eyebrow">${nm?`Akwaaba, ${esc(nm)} · `:""}${esc(PREP.course)} · Fall 2026</p><h1>${esc(PREP.title)}</h1>
  <p class="res-sub">Four weekends of microeconomics applied to Africa's resources and markets. Each weekend has its lectures and cases as short interactive modules, with flashcards and quizzes.</p></header>
  ${c645Countdown()}
  ${nx?`<a class="res-next" href="#econprep/mod/${nx.id}"><div><span class="eyebrow">${c645ModState(nx)==="started"?"Continue":"Start"} · ${esc(cur.n)}</span><b>${esc(nx.n)}: ${esc(nx.t)}</b><small>${nx.mins||20} min · ${nx.cards.length} cards</small></div><span class="res-next-go" aria-hidden="true">→</span></a>`:""}
  <p class="res-note">Need a Managerial Economics refresher? <a class="plink" href="#econprep/warmup">Open the warm-up</a></p>
  <h2 class="res-h2">Weekends</h2>
  <div class="wgrid">${PREP_WEEKS.map(w=>{ const st=prepWeekStatus(w), p=c645WeekProgress(w.id); const due=w.sessions.filter(s=>s.due&&s.due>=momDay())[0];
    return `<a class="wcard st-${st}" href="#econprep/week/${w.id}"><span class="wtag">${PREP_WEEK_LABEL[st]}</span><span class="wn">${esc(w.n)} · ${prepWeekDates(w)}</span><b>${esc(w.t)}</b>${p.of?`<span class="wprog"><span class="pmeter" aria-hidden="true"><i style="width:${p.n/p.of*100}%"></i></span>${p.n} of ${p.of} modules done</span>`:`<span class="wprog">Materials added when shared</span>`}${due&&st!=="done"?`<small>Due ${new Date(due.due+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}: ${esc(due.t.split(/[:(]/)[0].trim())}</small>`:""}</a>`; }).join("")}</div>
  ${typeof momentumStrip==="function"?momentumStrip("mba645"):""}
  ${prepIntegrity()}`;
}
function c645WeekView(id){
  const w=prepWeek(id); if(!w) return c645Home();
  const ms=c645Mods(id), p=c645WeekProgress(id), st=prepWeekStatus(w);
  const res=prepWeekRes(w).filter(r=>String(r.kind).startsWith("MBA645"));
  const days={Fri:"Friday",Sat:"Saturday",Sun:"Sunday"}; let cur="", rows="";
  w.sessions.forEach(s=>{ if(s.d!==cur){ cur=s.d; rows+=`<li class="wday">${days[s.d]||s.d}</li>`; }
    const mods=ms.filter(m=>(m.sessions||[]).includes(s.t)||(s.mod&&s.mod.includes(m.id)));
    rows+=`<li class="wsess${s.due?" due":""}"><p class="wst">${s.due?`<span class="wdue">Due</span>`:""}${esc(s.t)}</p>${(s.pts||[]).length?`<ul>${s.pts.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}${(s.mod||[]).length?`<div class="wtopics">${s.mod.map(mid=>{const m=c645Mod(mid);return m?`<a class="wres wmod" href="#econprep/mod/${mid}">${esc(m.n)}</a>`:"";}).join("")}</div>`:""}</li>`; });
  const card=m=>{ const s=c645ModState(m), q=C645.quiz[m.id]; return `<li><a class="cmod s-${s}" href="#econprep/mod/${m.id}"><span class="cmod-k">${esc(C645_KIND[m.kind]||m.kind)}</span><b>${esc(m.n)}: ${esc(m.t)}</b><small>${m.mins||20} min · ${m.cards.length} cards${q?` · quiz best ${q.best}/${q.of}`:""}</small><span class="cmod-st">${s==="done"?"Done ✓":s==="started"?"Continue →":"Start →"}</span></a><span class="cmod-more"><a href="#econprep/flash/${m.id}">Flashcards</a><a href="#econprep/quiz/${m.id}">Quiz</a></span></li>`; };
  return `<div class="ptopbar"><a class="pback" href="#econprep" aria-label="Back to the course">‹</a><div><p class="eyebrow">${esc(w.n)} · ${prepWeekDates(w)}</p><b>${esc(w.t)}</b></div><span class="pchip">${PREP_WEEK_LABEL[st]}</span></div>
  ${ms.length?`<section class="wready"><div><b>${p.n} of ${p.of}</b> modules done</div><div class="pmeter" aria-hidden="true"><i style="width:${p.of?p.n/p.of*100:0}%"></i></div>
    <div class="prow"><a class="pbtn ghost" href="#econprep/flash/${id}"><b>All ${esc(w.n)} flashcards</b></a><a class="pbtn ghost" href="#econprep/quiz/${id}"><b>Mixed ${esc(w.n)} quiz</b></a></div></section>
  <h2 class="res-h2">Learn</h2><ol class="cmods">${ms.map(card).join("")}</ol>`:`<p class="res-note">Lectures and cases for ${esc(w.n)} will appear here as modules once they're shared.</p>`}
  <h2 class="res-h2">Sessions and deadlines</h2><ol class="wsessions">${rows}</ol>
  ${res.length?`<h2 class="res-h2">Readings and cases</h2><div class="pshelf">${res.map(x=>`<a class="pres" href="#econprep/res/${x.id}"><span class="eyebrow">${esc(x.kind)}</span><b>${esc(x.t)}</b><small>${esc(x.source||"")}${x.mins?` · ${x.mins} min`:""}</small></a>`).join("")}</div>`:""}
  <p class="pfine">Timetable from the syllabus, which may change. Check Canvas for updates. Modules explain the lecture and case materials in our own words; graded work must be your own.</p>`;
}
function c645Practise(){
  const ws=PREP_WEEKS.filter(w=>c645Mods(w.id).length);
  return `${prepHead("Practise","Flashcards and quizzes","Short rounds across the weekends. Missed questions and cards you marked \"again\" come back first.")}
  <div class="pcards"><a class="pcard" href="#econprep/flash/all"><b>All flashcards</b><span>${c645FlashPool("all").length} cards · due ones first</span></a><a class="pcard" href="#econprep/quiz/all"><b>Mixed quiz</b><span>15 questions from every module</span></a></div>
  ${ws.map(w=>`<p class="eyebrow sec-label">${esc(w.n)}</p><ol class="ptlist">${c645Mods(w.id).map(m=>{ const q=C645.quiz[m.id]; const fl=c645FlashPool(m.id), ms=fl.filter(c=>(C645.flash[c.id]||{}).box>=3).length; return `<li class="crow"><span class="ptname">${esc(m.n)}: ${esc(m.t)}<small>${ms}/${fl.length} cards mastered${q?` · quiz best ${q.best}/${q.of}`:""}</small></span><span class="crow-b"><a href="#econprep/flash/${m.id}">Cards</a><a href="#econprep/quiz/${m.id}">Quiz</a></span></li>`; }).join("")}</ol>`).join("")}`;
}
function c645Me(){
  const ms=c645Mods(), done=ms.filter(m=>c645ModState(m)==="done").length;
  const fl=c645FlashPool("all"), mast=fl.filter(c=>(C645.flash[c.id]||{}).box>=3).length;
  const solved=Object.keys(C645.xsolved||{}).length;
  return `${prepHead("Progress","How you're doing",`${done} of ${ms.length} modules done · ${mast} of ${fl.length} flashcards mastered · ${solved} challenges solved`)}
  ${typeof momentumStrip==="function"?momentumStrip("mba645"):""}
  <section class="pblock"><p class="eyebrow">Modules</p><ol class="ptlist">${ms.map(m=>{ const q=C645.quiz[m.id]; const s=c645ModState(m); return `<li><a class="ptrow" href="#econprep/mod/${m.id}"><span class="ptdot" aria-hidden="true" style="${s==="done"?"background:var(--ok);border-color:var(--ok)":s==="started"?"border-color:var(--pc)":""}"></span><span class="ptname">${esc(m.n)}: ${esc(m.t)}<small>${(prepWeek(m.week)||{}).n||""}${q?` · quiz best ${q.best}/${q.of}`:""}</small></span><span class="pchip">${s==="done"?"Done":s==="started"?"In progress":"To do"}</span></a></li>`; }).join("")}</ol></section>
  ${navigator.vibrate?`<button class="devtoggle" data-dev="buzz" type="button">Vibrate when I answer <b>${MOM.buzz?"On":"Off"}</b></button>`:""}
  <div class="pnote"><b>Saved on this device only.</b> Use <i>Save a backup file</i> in the ☰ menu to move your progress to another phone or laptop.</div>`;
}

/* ---------- events ---------- */
function c645Rerender(keepScroll){ const y=window.scrollY; renderPrep(); if(keepScroll) window.scrollTo(0,y); }
function c645Go(d){ const m=c645Mod(CPLAY.id); if(!m) return; CPLAY.pos=Math.max(0,Math.min(m.cards.length,CPLAY.pos+d)); const ms=c645MS(m.id); ms.pos=Math.max(ms.pos||0,CPLAY.pos);
  if(CPLAY.pos>=m.cards.length&&!ms.done){ ms.done=1; ms.at=Date.now(); if(typeof momentumAward==="function") momentumAward("mba645","c645:mod:"+m.id,30,m.n+" complete"); if(typeof momentumStudy==="function") momentumStudy("mba645",true); }
  c645Save(); renderPrep(); window.scrollTo({top:0}); }
function c645Card4(key){ const [id,pos]=key.split(":"); const m=c645Mod(id); return m?m.cards[+pos]:null; }
document.addEventListener("click",e=>{
  const el=e.target.closest("[data-c645-nav],[data-c645-step],[data-c645-mcq],[data-c645-reveal],[data-c645-tf],[data-c645-chip],[data-c645-bin],[data-c645-check],[data-c645-ml],[data-c645-mr],[data-c645-mv],[data-c645-flip],[data-c645-fl],[data-c645-flashagain],[data-c645-q],[data-c645-qnext],[data-c645-quizagain],[data-c645-restart]");
  if(!el||!el.closest("#econprepView")) return; const d=el.dataset;
  if(d.c645Nav){ c645Go(+d.c645Nav); return; }
  if(d.c645Restart){ const ms=c645MS(d.c645Restart); ms.pos=0; Object.keys(C645.act).forEach(k=>{ if(k.startsWith(d.c645Restart+":")) delete C645.act[k]; }); CPLAY={id:null,pos:0}; c645Save(); renderPrep(); window.scrollTo({top:0}); return; }
  if(d.c645Step){ const st=C645.act[d.c645Step]||(C645.act[d.c645Step]={}); st.shown=(st.shown||0)+1; c645Save(); c645Rerender(true); return; }
  if(d.c645Mcq){ const c=c645Card4(d.c645Mcq), st=C645.act[d.c645Mcq]; if(st.pick!==undefined) return; st.pick=+d.a; c645Record("c:"+d.c645Mcq,st.pick===c.c); c645Save(); c645Rerender(true); return; }
  if(d.c645Reveal){ const c=c645Card4(d.c645Reveal), st=C645.act[d.c645Reveal]||(C645.act[d.c645Reveal]={}); st.ans=NaN; st.raw="—"; c645Save(); c645Rerender(true); return; }
  if(d.c645Tf){ const c=c645Card4(d.c645Tf), st=C645.act[d.c645Tf]; const i=+d.i; if(st.v[i]!==undefined) return; st.v[i]=d.v==="1"; c645Record("tf:"+d.c645Tf+":"+i,st.v[i]===c.items[i].v); c645Save(); c645Rerender(true); return; }
  /* sort: tap chip, then tap a box (or the tray) */
  if(d.c645Chip!==undefined&&!e.target.closest("[data-c645-bin]>.cbin-in>.cchip.ok")){ const st=C645.act[d.c645Chip]; const i=+d.i;
    /* a chip is already selected and you tap another chip inside a box (or the tray): drop the selected chip there */
    const hostBin=el.closest("[data-c645-bin]"); if(st.sel!==undefined&&st.sel!==i&&hostBin){ if(hostBin.dataset.bin) st.place[st.sel]=hostBin.dataset.bin; else delete st.place[st.sel]; st.sel=undefined; st.checked=false; c645Save(); c645Rerender(true); return; }
    if(st.checked){ const c=c645Card4(d.c645Chip); if(st.place[i]!==c.items[i].bin){ delete st.place[i]; st.checked=false; st.sel=i; c645Save(); c645Rerender(true); return; } }
    st.sel=st.sel===i?undefined:i; c645Save(); c645Rerender(true); return; }
  if(d.c645Bin!==undefined){ const st=C645.act[d.c645Bin]; if(st&&st.sel!==undefined){ if(d.bin) st.place[st.sel]=d.bin; else delete st.place[st.sel]; st.sel=undefined; st.checked=false; c645Save(); c645Rerender(true); } return; }
  if(d.c645Check){ const c=c645Card4(d.c645Check), st=C645.act[d.c645Check]; st.checked=true;
    let ok=false; if(c.k==="sort") ok=c.items.every((it,i)=>st.place[i]===it.bin); else if(c.k==="match") ok=c.pairs.every((p,i)=>Number(st.pair[i])===i); else if(c.k==="order") ok=st.list.every((v,i)=>v===i);
    if(!st.recorded){ st.recorded=1; c645Record("x:"+d.c645Check,ok); } c645Save(); c645Rerender(true); return; }
  if(d.c645Ml){ const st=C645.act[d.c645Ml], i=+d.i; if(st.pair[i]!==undefined){ delete st.pair[i]; st.checked=false; st.selL=undefined; } else st.selL=st.selL===i?undefined:i; c645Save(); c645Rerender(true); return; }
  if(d.c645Mr){ const st=C645.act[d.c645Mr], j=+d.j; const left=Object.keys(st.pair).find(k=>Number(st.pair[k])===j);
    if(left!==undefined){ delete st.pair[left]; st.checked=false; } else if(st.selL!==undefined){ st.pair[st.selL]=j; st.selL=undefined; st.checked=false; } c645Save(); c645Rerender(true); return; }
  if(d.c645Mv){ c645MoveOrder(d.c645Mv,+d.pos,+d.pos+(+d.d)); return; }
  if(d.c645Flip){ CFLASH.flip=!CFLASH.flip; renderPrep(); return; }
  if(d.c645Fl){ const id=CFLASH.ids[CFLASH.pos], s=C645.flash[id]||(C645.flash[id]={box:0,due:0});
    if(d.c645Fl==="got"){ s.box=Math.min(5,(s.box||0)+1); s.due=Date.now()+[0,1,2,4,7,14][s.box]*864e5; CFLASH.got++; if(s.box===3&&typeof momentumAward==="function") momentumAward("mba645","c645:fl:"+id,3,"Flashcard mastered"); }
    else { s.box=0; s.due=Date.now(); CFLASH.again++; CFLASH.ids.push(id); }
    CFLASH.pos++; CFLASH.flip=false; c645Save(); renderPrep(); return; }
  if(d.c645Flashagain){ CFLASH=null; renderPrep(); return; }
  if(d.c645Q){ const q=c645QuizPool(CQUIZ.scope).find(x=>x.i===d.c645Q); if(CQUIZ.picks[q.i]!==undefined) return; CQUIZ.picks[q.i]=+d.a; c645Record(q.i,+d.a===q.c); renderPrep(); return; }
  if(d.c645Qnext){ CQUIZ.pos++; renderPrep(); window.scrollTo({top:0}); return; }
  if(d.c645Quizagain){ CQUIZ=null; renderPrep(); return; }
});
document.addEventListener("submit",e=>{ const f=e.target.closest("[data-c645-calc]"); if(!f) return; e.preventDefault();
  const key=f.dataset.c645Calc, c=c645Card4(key), raw=f.querySelector("input").value.trim(); const v=parseFloat(raw.replace(/[, GH₵$%]/g,"").replace(/^−/,"-")); if(!isFinite(v)) return;
  const st=C645.act[key]||(C645.act[key]={}); st.ans=v; st.raw=raw; c645Record("calc:"+key,Math.abs(v-c.ans)<=(c.tol||0.001)+1e-9); c645Save(); c645Rerender(true); });
/* drag-and-drop for sort chips and order rows (pointer events; taps still work) */
(function(){
  let drag=null;
  document.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button!==0) return;
    const chip=e.target.closest(".cchip:not([disabled])"), row=e.target.closest(".corder li");
    if(!chip&&!row) return; if(!e.target.closest("#econprepView")) return;
    if(row&&e.target.closest("button,a,input,select")&&!e.target.closest('.cgrip')) return;
    const src=chip||row; const r=src.getBoundingClientRect();
    drag={chip,src,x0:e.clientX,y0:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,moved:false,ghost:null,id:e.pointerId};
  });
  document.addEventListener("pointermove",e=>{
    if(!drag||e.pointerId!==drag.id) return;
    if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<8) return;
    if(!drag.moved){ drag.moved=true; const g=drag.src.cloneNode(true); g.classList.add("cghost"); g.style.width=drag.src.getBoundingClientRect().width+"px"; document.body.appendChild(g); drag.ghost=g; drag.src.classList.add("cdragging"); }
    e.preventDefault(); drag.ghost.style.transform=`translate(${e.clientX-drag.dx}px,${e.clientY-drag.dy}px)`;
    document.querySelectorAll(".cbin.over,.ctray.over").forEach(x=>x.classList.remove("over"));
    const under=document.elementFromPoint(e.clientX,e.clientY); const bin=under&&under.closest("[data-c645-bin]"); if(drag.chip&&bin) bin.classList.add("over");
    if(!drag.chip){
      const ol=drag.src.closest('.corder'); ol.querySelectorAll('.cdrop-before,.cdrop-after').forEach(x=>x.classList.remove('cdrop-before','cdrop-after'));
      const li=under&&under.closest('.corder li');
      if(li&&li!==drag.src&&li.parentNode===ol){ const after=e.clientY>li.getBoundingClientRect().top+li.getBoundingClientRect().height/2; li.classList.add(after?'cdrop-after':'cdrop-before'); }
      const edge=64; if(e.clientY<edge) window.scrollBy(0,-18); else if(e.clientY>window.innerHeight-edge) window.scrollBy(0,18);
    }
  },{passive:false});
  document.addEventListener("pointerup",e=>{
    if(!drag||e.pointerId!==drag.id) return; const D=drag; drag=null;
    if(!D.moved) return; if(D.ghost) D.ghost.remove(); D.src.classList.remove("cdragging");
    document.querySelectorAll(".cbin.over,.ctray.over").forEach(x=>x.classList.remove("over"));
    const under=document.elementFromPoint(e.clientX,e.clientY);
    if(D.chip){ const bin=under&&under.closest("[data-c645-bin]"); const key=D.chip.dataset.c645Chip, st=C645.act[key];
      if(bin&&st){ const i=+D.chip.dataset.i; if(bin.dataset.bin) st.place[i]=bin.dataset.bin; else delete st.place[i]; st.sel=undefined; st.checked=false; c645Save(); c645Rerender(true); } }
    else { const li=under&&under.closest(".corder li"); const ol=D.src.closest(".corder"); ol.querySelectorAll('.cdrop-before,.cdrop-after').forEach(x=>x.classList.remove('cdrop-before','cdrop-after')); if(li&&li!==D.src&&li.parentNode===ol){ const from=[...ol.children].indexOf(D.src), at=[...ol.children].indexOf(li), after=e.clientY>li.getBoundingClientRect().top+li.getBoundingClientRect().height/2; const to=at+(after?1:0)-(from<at?1:0); c645MoveOrder(ol.dataset.c645Olist,from,to); } }
    const sup=ev=>{ ev.stopPropagation(); ev.preventDefault(); }; document.addEventListener("click",sup,{capture:true,once:true}); setTimeout(()=>document.removeEventListener("click",sup,{capture:true}),50);
  });
  document.addEventListener("pointercancel",()=>{ if(drag&&drag.ghost) drag.ghost.remove(); if(drag) drag.src.classList.remove("cdragging"); document.querySelectorAll('.cdrop-before,.cdrop-after,.cbin.over,.ctray.over').forEach(x=>x.classList.remove('cdrop-before','cdrop-after','over')); drag=null; });
})();
/* keyboard in the module player: arrows move, Space flips flashcards */
document.addEventListener("keydown",e=>{
  const grip=e.target.closest('.cgrip');
  if(grip&&['ArrowUp','ArrowDown','Home','End'].includes(e.key)){ e.preventDefault(); const key=grip.dataset.c645Grip, from=+grip.dataset.pos, n=C645.act[key].list.length; c645MoveOrder(key,from,e.key==='Home'?0:e.key==='End'?n-1:from+(e.key==='ArrowUp'?-1:1)); return; }
  if(!document.querySelector(".cplayer,.cflash")) return; const t=e.target; if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return;
  if(e.key==="ArrowRight"&&document.querySelector(".cplayer")){ e.preventDefault(); c645Go(1); }
  else if(e.key==="ArrowLeft"&&document.querySelector(".cplayer")){ e.preventDefault(); c645Go(-1); }
  else if(e.key===" "&&document.querySelector(".cflash")&&!(CFLASH&&CFLASH.flip)){ e.preventDefault(); CFLASH.flip=true; renderPrep(); }
});
