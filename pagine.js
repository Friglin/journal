// Edgebook · pagine.js — Calendario, Disciplina, Impostazioni, revisione settimanale EOW, elenco dei trade.
// I file JS sono script classici caricati in ordine da index.html e condividono le stesse variabili globali:
// l'ordine conta (core.js → home.js → pagine.js → analisi.js → simula.js → ottimizza.js → scheda.js).
// ───────────────────────── CALENDARIO ─────────────────────────
function renderCal() {
  const el=$('v-cal'); if (!S.loaded) { el.innerHTML=skeleton(); return; }
  const m=curModel(), ts=filtered(m,true), now=new Date(); if (!S.calM) S.calM=now.getFullYear()+'-'+p2(now.getMonth()+1);
  const [Y,M]=S.calM.split('-').map(Number), first=new Date(Y,M-1,1), last=new Date(Y,M,0), byDay={};
  ts.forEach(t=>{ if (t.d.getFullYear()===Y && t.d.getMonth()===M-1) { const k=iso(t.d); (byDay[k]=byDay[k]||[]).push(t); } });
  const U=usdOn(), dayU = k => byDay[k] ? usdSum(byDay[k],m) : 0;
  const dayR = k => byDay[k] ? byDay[k].reduce((s,t)=>s+m.rOf(t),0) : 0, ks=Object.keys(byDay), mx=Math.max(1,...ks.map(k=>Math.abs(dayR(k))));
  const mt=ts.filter(t=>t.d>=first && t.d<=last), a=agg(mt,m), pos=ks.filter(k=>dayR(k)>0).length, neg=ks.filter(k=>dayR(k)<0).length;
  // a parità di R decide il risultato in $ (se c'è)
  const tie=(x,y)=>U?dayU(x)-dayU(y):0, best=ks.slice().sort((x,y)=>dayR(y)-dayR(x)||tie(y,x))[0], worst=ks.slice().sort((x,y)=>dayR(x)-dayR(y)||tie(x,y))[0];
  let h='<div class="stat-h rise"><div><div class="eyebrow">'+S.file+' · R per giorno</div><h1>'+words('Calendario')+'</h1></div><span class="mut num">'+mt.length+' trade</span></div>'+fbar(20);
  h+='<div class="card wide calcard rise" style="--d:60ms"><div class="cal-h"><button type="button" class="icon-btn" data-cal="-1" aria-label="Mese precedente">'+ic('chev',18,2).replace('<svg','<svg style="transform:rotate(180deg)"')+'</button>'+
     '<div><b>'+MESI_F[M-1].replace(/^./,c=>c.toUpperCase())+' '+Y+'</b><span class="'+sgn(a.R)+'">'+fmtR(a.R)+(U?' · '+fmtU(usdSum(mt,m)):'')+' · '+pos+(pos===1?' giorno verde':' giorni verdi')+' · '+neg+(neg===1?' rosso':' rossi')+'</span></div>'+
     '<button type="button" class="icon-btn" data-cal="1" aria-label="Mese successivo">'+ic('chev',18,2)+'</button></div>'+
     '<div class="cal-g"><span class="cw">Lun</span><span class="cw">Mar</span><span class="cw">Mer</span><span class="cw">Gio</span><span class="cw">Ven</span><span class="cw">Sett.</span>';
  let d=addDays(first, -((first.getDay()+6)%7)), wi=0;
  while (d<=last) { let wR=0, wn=0, wU=0;
    for (let i=0;i<5;i++) { const x=addDays(d,i), k=iso(x), inM=x.getMonth()===M-1, g=byDay[k]||[], r=dayR(k); wR+=r; wn+=g.length; if (U) wU+=dayU(k);
      h+='<button type="button" class="cd'+(inM?'':' out')+(g.length?(r>0?' p':r<0?' n':' z'):'')+(k===S.calSel?' sel':'')+(k===iso(now)?' td':'')+'" style="--a:'+(g.length?(.25+.75*Math.abs(r)/mx).toFixed(2):0)+';--k:'+(wi*5+i)+'" data-cday="'+k+'"'+(inM?'':' disabled')+'>'+
        '<span class="cn">'+x.getDate()+'</span>'+(g.length?'<b>'+fmtN(r,1,true)+'</b>'+(U?'<span class="cu">'+fmtUk(dayU(k))+'</span>':'')+'<span class="ct">'+g.length+(g.length===1?' trade':' trade')+'</span>':'')+'</button>'; }
    h+='<div class="cd wk'+(wn?(wR>0?' p':wR<0?' n':''):'')+'"><span class="cn">S'+(wi+1)+'</span>'+(wn?'<b>'+fmtN(wR,1,true)+'</b>'+(U?'<span class="cu">'+fmtUk(wU)+'</span>':'')+'<span class="ct">'+wn+' trade</span>':'')+'</div>';
    d=addDays(d,7); wi++; }
  h+='</div></div>';
  if (mt.length) h+='<div class="kgrid">'+kpi('Win rate', numEl(a.wr*100,0)+'<small>%</small>', a.w+' vinti su '+(a.w+a.l), 120)+kpi('Giorni verdi', numEl(ks.length?100*pos/ks.length:0,0)+'<small>%</small>', pos+' su '+ks.length+' giornate', 150)+
    kpi('Giorno migliore', best?fmtR(dayR(best)):'–', best?withU(dayLbl(best), U?dayU(best):NaN):'', 180, best?sgn(dayR(best)):'')+kpi('Giorno peggiore', worst&&dayR(worst)<0?fmtR(dayR(worst)):'–', worst&&dayR(worst)<0?withU(dayLbl(worst), U?dayU(worst):NaN):'Nessun giorno in perdita', 210, worst?sgn(dayR(worst)):'')+'</div>';
  if (S.calSel && byDay[S.calSel]) h+=calDayCard(S.calSel, 'rise');
  else if (mt.length) h+=calHint();
  enter(el,h);
}

// trade del giorno scelto nel calendario
function calDayCard(k, cls) {
  const m=curModel(), g=filtered(m,true).filter(t=>iso(t.d)===k); if (!g.length) return '';
  const R=g.reduce((s,t)=>s+m.rOf(t),0), U=usdOn();
  return '<div class="card wide '+(cls||'')+'" id="cal-day" style="--d:120ms"><div class="card-h"><div class="h2">'+dayLbl(k)+'</div><span class="sub '+sgn(R)+'">'+fmtR(R,2)+(U?' · '+fmtU(usdSum(g,m)):'')+'</span></div>'+g.map(t=>trow(t,m,true)).join('')+'</div>';
}
const calHint = () => '<p class="nsrc" id="cal-day">'+ic('cal',14,2)+'Tocca un giorno: con un trade si apre, con più trade vedi l\'elenco qui sotto.</p>';
// scelta di un giorno senza ridisegnare la pagina: la card entra e la pagina scende fino a lei
function calPick(k, scroll) {
  S.calSel=k; document.querySelectorAll('#v-cal [data-cday]').forEach(b=>b.classList.toggle('sel', b.dataset.cday===k));
  const cell=k && document.querySelector('#v-cal [data-cday="'+k+'"]'); if (cell) { cell.classList.remove('pick'); void cell.offsetWidth; cell.classList.add('pick'); }
  const old=$('cal-day'), html=k ? calDayCard(k, 'cd-in') : calHint(); if (!old) { renderCurrent(true); return; }
  const swap=()=>{ const w=document.createElement('div'); w.innerHTML=html; const el=w.firstElementChild; if (!el) return; old.replaceWith(el);
    if (k && scroll) smoothScroll(el.getBoundingClientRect().top+scrollY-84); };
  if (!k && old.classList.contains('card') && !reduceMotion()) { old.classList.add('cd-out'); setTimeout(swap, 200); } else swap();
}
// scorrimento morbido (ease-in-out, durata in base alla distanza); si ferma se tocchi lo schermo
let scrAnim=0;
const scrStop = () => cancelAnimationFrame(scrAnim);
['touchstart','wheel','keydown'].forEach(ev=>addEventListener(ev, scrStop, { passive:true }));
function smoothScroll(y) {
  scrStop(); const max=document.documentElement.scrollHeight-innerHeight, y0=scrollY, dy=Math.max(0,Math.min(y,max))-y0; if (Math.abs(dy)<2) return;
  if (reduceMotion()) { scrollTo({ top:y0+dy, behavior:'instant' }); return; }
  const ms=Math.min(950, 480+Math.abs(dy)*0.45), t0=performance.now(), ease=t=>t<.5 ? 4*t*t*t : 1-Math.pow(-2*t+2,3)/2;
  const step=now=>{ const p=Math.min(1,(now-t0)/ms); scrollTo({ top:y0+dy*ease(p), behavior:'instant' }); if (p<1) scrAnim=requestAnimationFrame(step); };
  scrAnim=requestAnimationFrame(step);
}

// ───────────────────────── DISCIPLINA ─────────────────────────
// Solo trade reali (Journal). Regole del piano giorno per giorno, trade validi ed errori, ed esecuzione:
// RR teorico (quello che scrivi nel trade) contro RR reale (PnL ÷ rischio delle Impostazioni). La differenza misura
// costi (commissioni e slippage) e size diversa dal previsto. L'RR reale si vede solo in questa pagina.
const dcard = (title, sub, body, cls) => '<div class="card '+(cls||'')+'"><div class="card-h"><h2 class="h2">'+title+'</h2>'+(sub?'<span class="sub">'+sub+'</span>':'')+'</div>'+body+'</div>';
function renderDisc() {
  const el=$('v-disc'), J=rowsOf('Journal');
  let h='<div class="stat-h"><div><div class="eyebrow">Journal · trade reali</div><h1>'+words('Disciplina')+'</h1></div></div>';
  if (!J) { el.innerHTML=h+skeleton();
    if (!S.discLoad) { S.discLoad=true; fetchFile('Journal').then(()=>{ S.discLoad=false; if (S.tab==='disc') renderCurrent(); }).catch(()=>{ S.discLoad=false; if (S.tab==='disc') el.innerHTML=h+emptyState('Journal non raggiungibile', 'Non riesco a leggere il foglio: riprova tra poco.'); }); }
    return; }
  const per=S.dper||'m', now=new Date(), ts=inRange(J, periodRange(per,0,'JOURNAL'));
  const lbl={ w:wkLbl('JOURNAL').toLowerCase(), m:MESI_F[now.getMonth()]+' '+now.getFullYear(), '3m':'ultimi 3 mesi', y:String(now.getFullYear()), all:'da sempre' }[per];
  h+='<div class="perseg">'+seg('dper',[{v:'w',l:'Sett.'},{v:'m',l:'Mese'},{v:'3m',l:'3M'},{v:'y',l:'Anno'},{v:'all',l:'Tutto'}],per)+'</div>';
  if (!ts.length) { enter(el, h+emptyState('Nessun trade reale', 'Nel periodo scelto ('+lbl+') non ci sono trade nel Journal.')); return; }
  const ex=discExec(ts);
  h+=rows2([discRules(ts, lbl), discErr(ts)]);
  h+=ex.html;
  enter(el, h, ex.after);
}
function discRules(ts, lbl) {
  const D=discDays(ts), okN=D.filter(d=>d.ok).length, lim=planLoss(), P=PL(); let run=0, best=0, cur=0;
  for (let i=D.length-1;i>=0 && D[i].ok;i--) run++; D.forEach(d=>{ cur=d.ok?cur+1:0; best=Math.max(best,cur); });
  const rule=(lbl2,ok,tot,bad,hint)=>{ const all=ok===tot; return '<div class="rule '+(all?'ok':'ko')+'">'+ic(all?'check':'alert',16,2.2)+'<div><b>'+lbl2+'</b><span>'+(tot?ok+' su '+tot+' '+hint:'nessun caso nel periodo')+(bad.length?' · non rispettata: '+bad.slice(-6).map(dayShort).join(', ')+(bad.length>6?' e altre '+(bad.length-6):''):'')+'</span></div></div>'; };
  const okR=D.filter(d=>d.ok).reduce((s,d)=>s+d.R,0)/Math.max(1,okN), koN=D.length-okN, koR=D.filter(d=>!d.ok).reduce((s,d)=>s+d.R,0)/Math.max(1,koN);
  return dcard('Giornate in regola', lbl,
    '<div class="ds-lead"><b class="num">'+okN+' su '+D.length+'</b><span>giornate in regola</span></div><div class="ds-bar"><i style="width:'+(100*okN/D.length)+'%"></i></div>'+
    '<p class="ds-note">'+(okN===D.length?'Ogni giornata ha rispettato tutte le regole.':'Una giornata è in regola quando rispetta tutte le regole qui sotto.')+(run>1?' Sei a <b>'+run+' di fila</b>.':'')+(best>1?' Record: <b>'+best+'</b>.':'')+'</p>'+
    '<div class="rules">'+
    rule('Solo trade validi', D.filter(d=>d.valid).length, D.length, D.filter(d=>!d.valid).map(d=>d.k), 'giornate senza errori')+
    (P.maxN ? rule('Massimo '+P.maxN+(P.maxN===1?' trade':' trade')+' al giorno', D.filter(d=>d.max2).length, D.length, D.filter(d=>!d.max2).map(d=>d.k), 'giornate') : '')+
    (P.sw ? rule('Stop dopo il TP', D.filter(d=>d.hadWin && d.tp).length, D.filter(d=>d.hadWin).length, D.filter(d=>d.hadWin && !d.tp).map(d=>d.k), 'giornate con un TP') : '')+
    (P.sll ? rule('Stop dopo '+(P.sll===1?'la prima perdita':P.sll+' perdite'), D.filter(d=>d.hadL && d.sl).length, D.filter(d=>d.hadL).length, D.filter(d=>d.hadL && !d.sl).map(d=>d.k), 'giornate con '+(P.sll===1?'una perdita':P.sll+' perdite')) : '')+
    (isFinite(lim)&&lim>0 ? rule('Perdita massima −'+fmtN(lim,1)+' R al giorno', D.filter(d=>d.loss).length, D.length, D.filter(d=>!d.loss).map(d=>d.k), 'giornate') : '')+
    (P.uno ? rule('Un trade alla volta', D.filter(d=>d.uno).length, D.length, D.filter(d=>!d.uno).map(d=>d.k), 'giornate') : '')+'</div>'+
    (okN && koN ? '<div class="ds-cost"><div><span>Giornata in regola</span><b class="'+sgn(okR)+' num">'+fmtN(okR,2,true)+' R</b><em>in media · '+okN+' giornate</em></div><div><span>Giornata fuori regola</span><b class="'+sgn(koR)+' num">'+fmtN(koR,2,true)+' R</b><em>in media · '+koN+' giornate</em></div></div>' : ''));
}
function discErr(ts) {
  const tr=ts.filter(t=>t.exe), val=tr.filter(t=>t.exe==='Trade valido'), er=tr.filter(t=>t.exe==='Errore'), rr=t=>isFinite(t.rr)?t.rr:0, av=a=>a.reduce((s,t)=>s+rr(t),0)/a.length;
  if (!tr.length) return dcard('Trade validi ed errori', '', '<div class="empty-row">Nessun trade con l\'esecuzione indicata nel periodo.</div>');
  let b='<div class="ds-lead"><b class="num">'+pct(val.length/tr.length)+'</b><span>trade validi · '+val.length+' su '+tr.length+'</span></div><div class="ds-bar"><i style="width:'+(100*val.length/tr.length)+'%"></i></div>';
  if (val.length && er.length) { const dv=av(val)-av(er);
    b+='<div class="ds-cost"><div><span>Trade valido</span><b class="'+sgn(av(val))+' num">'+fmtN(av(val),2,true)+' R</b><em>in media · '+val.length+' trade</em></div><div><span>Trade con errori</span><b class="'+sgn(av(er))+' num">'+fmtN(av(er),2,true)+' R</b><em>in media · '+er.length+' trade</em></div></div>'+
      '<p class="ds-note">'+(dv>0?'Ogni errore ti costa in media <b>'+fmtN(dv,2)+' R</b> rispetto a un trade fatto bene.':'In questo periodo i trade con errori sono andati bene lo stesso: è fortuna, non un motivo per ripeterli.')+'</p>'; }
  if (er.length) b+='<div style="height:6px"></div>'+bdRows(er, jModel, t=>t.errs.length?t.errs:['Non specificato'], [...L.errs,'Non specificato'], 0, 'Journal');
  else b+='<p class="ds-note">Nessun errore nel periodo.</p>';
  return dcard('Trade validi ed errori', 'esecuzione del piano', b);
}
// esecuzione: quanto vale davvero in R ogni trade, dal PnL scritto e dal rischio delle Impostazioni. La differenza tra RR
// reale e teorico mette insieme commissioni, slippage e size: senza il numero di contratti di ogni trade non si possono
// separare in modo affidabile, quindi non si stimano.
// rischio per R dei trade (mediana di |PnL ÷ RR|, RR di almeno ±0,5): serve solo a capire se il rischio impostato è sbagliato
function riskSeen(P) { const v=P.filter(t=>Math.abs(t.rr)>=0.5).map(t=>Math.abs(t.pnl/t.rr)).sort((x,y)=>x-y);
  return v.length>=3 ? v[Math.floor(v.length/2)] : NaN; }
function discExec(ts) {
  const k=riskUsd(), P=ts.filter(t=>isFinite(t.pnl) && isFinite(t.rr)), miss=ts.length-P.length;
  if (!k) return { html: dcard('RR teorico e RR reale', 'esecuzione', '<p class="ds-note">Imposta il <b>rischio per trade</b> nelle Impostazioni: serve per trasformare il PnL di ogni trade in R e confrontarlo con l\'RR che scrivi.</p><button type="button" class="btn sec sm" data-nav="set">Apri le Impostazioni</button>', 'wide') };
  if (!P.length) return { html: dcard('RR teorico e RR reale', 'esecuzione', '<p class="ds-note">Nessun trade del periodo ha il PnL scritto. Aggiungilo nei trade (campo «PnL su un conto») per vedere quanto ti costano slippage, commissioni e size.</p>', 'wide') };
  const rp=t=>t.pnl/k, gap=t=>rp(t)-t.rr, sum=(a,f)=>a.reduce((s,t)=>s+f(t),0);
  const Rt=sum(P,t=>t.rr), Rp=sum(P,rp), G=Rp-Rt;
  // con pochi trade nel periodo il rischio visto nei trade si guarda su tutto il Journal
  const Pall=(rowsOf('Journal')||[]).filter(t=>isFinite(t.pnl) && isFinite(t.rr)), rsP=riskSeen(P), rs=isFinite(rsP)?rsP:riskSeen(Pall), rsAll=!isFinite(rsP);
  // rischio di ogni trade: |PnL ÷ RR|, sui trade con RR di almeno ±0,5 (commissioni e slippage comprese)
  const RK=P.filter(t=>Math.abs(t.rr)>=0.5).map(t=>({ t, r:Math.abs(t.pnl/t.rr) })), band=0.1;
  const inB=RK.filter(x=>Math.abs(x.r/k-1)<=band).length, over=RK.filter(x=>x.r>k*(1+band)).length, under=RK.length-inB-over;
  const avR=RK.length ? RK.reduce((s,x)=>s+x.r,0)/RK.length : NaN;
  const Ls=P.filter(t=>t.rr<=-0.95 && t.rr>=-1.05), Ws=P.filter(t=>t.rr>0), Bs=P.filter(t=>t.rr===0);
  const lossR=Ls.length ? -sum(Ls,rp)/Ls.length : NaN, winG=Ws.length ? sum(Ws,gap)/Ws.length : NaN, beU=Bs.length ? sum(Bs,t=>t.pnl)/Bs.length : NaN;
  // esempio preso dai tuoi trade: l'ultimo con PnL e RR di almeno ±0,5
  const exT=P.slice().reverse().find(t=>Math.abs(t.rr)>=0.5), exR=exT&&rp(exT);
  const mx=Math.max(Math.abs(Rt),Math.abs(Rp),1e-9), bar=(v,cls)=>'<div class="rr-track"><i class="'+cls+(v<0?' neg':'')+'" style="width:'+(100*Math.abs(v)/mx).toFixed(1)+'%"></i></div>';
  const near=Math.abs(G)<0.05*Math.max(1,Math.abs(Rt)), good=G>=0, nT=P.length, tr=n=>n+(n===1?' trade':' trade');
  const head = near ? 'Il conto torna con quello che hai scritto' : good ? 'Sul conto è entrato più di quanto hai scritto' : 'Sul conto è entrato meno di quanto hai scritto';
  // il rischio delle Impostazioni non torna con i trade: tutto il resto della pagina sarebbe fuori scala
  const bad = isFinite(rs) && Math.abs(rs/k-1)>0.25;
  const warn = bad ? '<div class="rr-warn">'+ic('alert',18,2.2)+'<div><b>Il rischio impostato non torna con i tuoi trade</b><span>Nelle Impostazioni il rischio è <b>'+usd(k)+'</b>, ma dal PnL dei tuoi trade ogni R vale circa <b>'+usd(rs)+'</b>'+(rsAll?' (su tutto il Journal)':'')+'. Se rischi davvero circa '+usd(rs)+' a trade aggiorna il rischio: i numeri qui sotto tornano. Se invece rischi '+usd(k)+', il PnL scritto è più basso del previsto: controlla che sia quello di un solo conto.</span><button type="button" class="btn sec sm" data-nav="set">Apri le Impostazioni</button></div></div>' : '';
  // con pochi trade il dettaglio dice più di ogni media
  const list = nT<=6 ? '<div class="rr-list">'+P.map(t=>'<div><span>'+t.d.getDate()+' '+MESI[t.d.getMonth()]+' · '+esc(t.a)+'</span><span>scritto <b class="'+sgn(t.rr)+'">'+fmtN(t.rr,2,true)+' R</b></span><span>'+fmtU(t.pnl)+' = <b class="'+sgn(rp(t))+'">'+fmtN(rp(t),2,true)+' R</b></span></div>').join('')+'</div>' : '';
  let h=dcard('RR teorico e RR reale', tr(nT)+' con PnL'+(miss?' · '+miss+' senza, esclusi':'')+' · rischio '+usd(k),
    warn+'<div class="rr-cmp">'+
      '<div class="rr-row"><div class="rr-l"><b>RR teorico</b><span>quello che scrivi nel trade</span></div>'+bar(Rt,'t')+'<b class="num rr-v '+sgn(Rt)+'">'+fmtN(Rt,1,true)+' R</b></div>'+
      '<div class="rr-row"><div class="rr-l"><b>RR reale</b><span>il PnL diviso '+usd(k)+'</span></div>'+bar(Rp,'r')+'<b class="num rr-v '+sgn(Rp)+'">'+fmtN(Rp,1,true)+' R</b></div></div>'+
    '<div class="rr-verdict '+(near||good?'ok':'ko')+'">'+ic(near||good?'trendUp':'trendDn',18,2.2)+'<div><b>'+head+'</b><span>'+(near?'Differenza di '+fmtU(G*k)+' in '+tr(nT)+'.':fmtU(G*k)+' in '+tr(nT)+' ('+fmtN(G,2,true)+' R)'+(nT>1?', in media '+fmtU(G*k/nT)+' a trade':'')+'.')+'</span></div></div>'+
    list+
    '<details class="rr-how"><summary>'+ic('chev',15,2.2)+'Come si legge</summary><div>'+
      '<p><b>RR teorico</b> è l\'RR che scrivi tu: −1 allo stop, +2 a 2R; con la gestione in prova +3 a target pieno e +1,5 se il resto torna a +1R. È quello che avresti con un rischio sempre esattamente di '+usd(k)+' e senza costi.</p>'+
      '<p><b>RR reale</b> è quanto è entrato davvero sul conto, misurato in R: PnL ÷ '+usd(k)+'. Una loss da −$230 vale −1,15 R, non −1.</p>'+
      (exT?'<p class="rr-ex"><b>Esempio dal tuo Journal</b> · '+exT.d.getDate()+' '+MESI[exT.d.getMonth()]+' '+esc(exT.a)+': hai scritto <b>'+fmtN(exT.rr,2,true)+' R</b>, il PnL è '+fmtU(exT.pnl)+' → '+fmtU(exT.pnl)+' ÷ '+usd(k)+' = <b>'+fmtN(exR,2,true)+' R</b>.</p>':'')+
      '<p>La differenza mette insieme <b>commissioni</b>, <b>slippage</b> e <b>size</b> diversa dal previsto. Più è vicina a 0, più la tua esecuzione è precisa.</p></div></details>', 'wide');
  const side=[];
  side.push(dcard('Rischio per trade', 'obiettivo '+usd(k)+' ± 10%',
    (RK.length ? '<div class="ds-lead"><b class="num">'+pct(inB/RK.length)+'</b><span>dei trade nel range '+usd(k*(1-band))+'–'+usd(k*(1+band))+'</span></div>'+
      '<div class="rk-bar"><i class="un" style="width:'+(100*under/RK.length)+'%"></i><i class="in" style="width:'+(100*inB/RK.length)+'%"></i><i class="ov" style="width:'+(100*over/RK.length)+'%"></i></div>'+
      '<div class="rk-leg"><span><i class="un"></i>Sotto: '+under+'</span><span><i class="in"></i>Nel range: '+inB+'</span><span><i class="ov"></i>Sopra: '+over+'</span></div>'+
      '<p class="ds-note">Rischio medio <b>'+usd(avR)+'</b> ('+fmtN((avR/k-1)*100,0,true)+'% rispetto a '+usd(k)+'). Si calcola come PnL ÷ RR, sui trade con RR di almeno ±0,5: commissioni e slippage sono compresi, quindi le loss tendono a sembrare un po\' sopra e i vincenti un po\' sotto.</p>'
    : '<div class="empty-row">Servono trade con RR di almeno ±0,5.</div>')));
  side.push(dcard('Loss e trade vincenti', 'quanto pesano davvero',
    '<div class="ds-cost">'+
      '<div><span>Una loss piena (−1 R)</span><b class="num '+(lossR>1.02?'neg':'')+'">'+(isFinite(lossR)?'−'+fmtN(lossR,2)+' R':'–')+'</b><em>'+(isFinite(lossR)?'in media '+usd(lossR*k)+' · '+Ls.length+' loss':'nessuna loss con PnL')+'</em></div>'+
      '<div><span>Un trade vincente</span><b class="num '+sgn(winG)+'">'+(isFinite(winG)?fmtN(winG,2,true)+' R':'–')+'</b><em>'+(isFinite(winG)?'RR reale meno teorico · '+Ws.length+' trade':'nessun trade vincente con PnL')+'</em></div></div>'+
    (Bs.length ? '<p class="ds-note">I pareggi (RR 0) ti lasciano in media <b class="'+sgn(beU)+'">'+fmtU(beU)+'</b> ('+Bs.length+' trade): commissioni e slippage.</p>' : '')+
    '<p class="ds-note">'+(!isFinite(lossR)?'':lossR>1.1?'Le loss ti costano più di 1,1 R: controlla lo stop e la size prima di entrare.':lossR<0.9?'Le loss costano meno di 1 R: rischi meno di '+usd(k)+' a trade, oppure il rischio nelle Impostazioni è troppo alto.':'Le loss restano vicine a 1 R: la size è sotto controllo.')+'</p>'));
  h+=rows2(side);
  // andamento mese per mese: si vede se stai migliorando
  const ms=[...new Set(P.map(t=>t.ym))].sort();
  if (ms.length>1) { let tb='<div class="tbl-wrap"><table class="ex-t"><tr><th>Mese</th><th>Trade</th><th>RR teorico</th><th>RR reale</th><th>Differenza</th><th>Rischio medio</th></tr>';
    ms.slice().reverse().forEach(ym=>{ const g=P.filter(t=>t.ym===ym), a=sum(g,t=>t.rr), b2=sum(g,rp), rk=g.filter(t=>Math.abs(t.rr)>=0.5).map(t=>Math.abs(t.pnl/t.rr)), mo=+ym.slice(5)-1;
      tb+='<tr><td>'+MESI_F[mo].replace(/^./,c=>c.toUpperCase())+'</td><td class="num">'+g.length+'</td><td class="num">'+fmtN(a,1,true)+'</td><td class="num">'+fmtN(b2,1,true)+'</td><td class="num '+sgn(b2-a)+'"><b>'+fmtN(b2-a,2,true)+'</b></td><td class="num">'+(rk.length?usd(rk.reduce((x,y)=>x+y,0)/rk.length):'–')+'</td></tr>'; });
    h+=dcard('Mese per mese', 'più la differenza è vicina a 0, più l\'esecuzione è precisa · rischio = PnL ÷ RR', tb+'</table></div>', 'wide'); }
  // rischio reale trade per trade
  const last=RK.slice(-40);
  if (last.length>=3) h+=dcard('Rischio trade per trade', 'ultimi '+last.length+' · rischio = PnL ÷ RR · barra = differenza da '+usd(k), '<div class="chart" id="c-rk"></div>', 'wide');
  // trade da rivedere: quelli che hanno perso più R rispetto all'RR scritto
  const worst=P.filter(t=>gap(t)<-0.1).sort((a,b)=>gap(a)-gap(b)).slice(0,5);
  if (worst.length) h+=dcard('Trade da rivedere', 'quelli che ti sono costati di più', worst.map(t=>'<button type="button" class="trow" data-open="Journal:'+t.row+'"><span class="badge '+(t.out==='Win'?'w':t.out==='Loss'?'l':'')+'">'+esc(t.a)+'</span><span class="tmain"><span class="t1"><span class="tt">'+esc(t.idea||'Trade')+'</span></span><span class="t2">'+t.d.getDate()+' '+MESI[t.d.getMonth()]+' · teorico '+fmtN(t.rr,2,true)+' · reale '+fmtN(rp(t),2,true)+(Math.abs(t.rr)>=0.5?' · rischio '+usd(Math.abs(t.pnl/t.rr)):'')+'</span></span><span class="tres"><b class="neg">'+fmtN(gap(t),2,true)+' R</b><span>'+fmtU(gap(t)*k)+'</span></span>'+ic('chev',16,2)+'</button>').join(''), 'wide');
  const after = () => { const c=$('c-rk'); if (!c) return;
    barChart(c, last.map(x=>{ const d=x.r-k, o=d>k*band, u=d<-k*band; return { v:d, l:x.t.d.getDate()+' '+MESI[x.t.d.getMonth()], cls:(d>=0?'p':'n')+(o?' ov':u?' un':' z'), tip:' · '+x.t.d.getDate()+' '+MESI[x.t.d.getMonth()]+' '+x.t.a+' · rischio '+usd(x.r)+' (RR '+fmtN(x.t.rr,2,true)+', PnL '+fmtU(x.t.pnl)+')' }; }),
      { h:170, fmt:v=>(v>=0?'+':'')+usd(v), tickFmt:v=>(v>0?'+':'')+fmtN(v,0), aria:'Rischio per trade rispetto al rischio impostato' }); };
  return { html:h, after };
}

// ───────────────────────── IMPOSTAZIONI ─────────────────────────
function renderSet() {
  const el=$('v-set'), C=CFG, sec=(t,s,b,d)=>'<div class="card wide set rise" style="--d:'+d+'ms"><div class="card-h"><div class="h2">'+t+'</div>'+(s?'<span class="sub">'+s+'</span>':'')+'</div>'+b+'</div>';
  const fld2=(l,inp,hint)=>'<div class="field"><label>'+l+'</label>'+inp+(hint?'<span class="hint">'+hint+'</span>':'')+'</div>';
  let h='<div class="stat-h rise"><div><div class="eyebrow">'+APP+'</div><h1>'+words('Impostazioni')+'</h1></div></div>';
  h+=sec('Profilo','',fld2('Il tuo nome','<input class="inp" data-cfg="name" value="'+esc(C.name)+'" maxlength="30">')+
     '<div class="field"><span class="flabel">Tema</span>'+seg('cfg-theme',[{v:'auto',l:'Automatico'},{v:'light',l:'Chiaro'},{v:'dark',l:'Scuro'}],C.theme)+'</div>'+
     '<div class="field"><span class="flabel">Animazioni</span>'+seg('cfg-motion',[{v:'full',l:'Complete'},{v:'auto',l:'Come il sistema'},{v:'reduce',l:'Ridotte'}],C.motion||'full')+
     '<span class="hint">«Come il sistema» le riduce se nel PC o nel telefono è attivo «riduci movimento» (su Windows: effetti di animazione disattivati).</span></div>',40);
  h+=sec('Sessione','ora italiana','<div class="g2">'+fld2('Primo ingresso','<input class="inp" type="time" data-cfg="s0" value="'+esc(C.s0)+'">')+fld2('Ultimo ingresso','<input class="inp" type="time" data-cfg="s1" value="'+esc(C.s1)+'">')+'</div>'+
     '<p class="hint" style="margin:-4px 0 12px">Orari con Wall Street che apre alle 15:30; con GC nel piano la sessione parte alle 14:30, quando apre l\'oro. Nelle settimane del cambio d\'ora, quando apre alle 14:30, l\'app sposta da sola la sessione e le fasce orarie. Nel foglio scrivi sempre l\'ora reale.</p>',70);
  h+=sec('Prop firm e dollari','copy trading',propSet(fld2),85);
  h+=sec('Costi','risultati dell\'EOW',costSet(fld2),92);
  h+=sec('Il mio piano','uguale su telefono e PC',planSumHtml()+
     '<div class="pl-acts"><button type="button" class="btn sm" data-act="planedit">'+ic('gear',16,2)+'Modifica il piano</button><button type="button" class="btn sec sm" data-nav="opt">'+ic('target',16,2)+'Ottimizza</button></div>'+
     '<p class="hint" style="margin:12px 0 8px">L\'EOW si apre con tutto il piano nei filtri: mercati, setup, SMT, LVN, news, orari, giorni e regole del giorno. Disciplina e riepilogo di oggi usano le sue regole del giorno.</p>'+
     '<button type="button" class="btn sec sm" data-act="cfgapply">Applica subito ai filtri dell\'EOW</button>',100);
  h+=sec('Note dei trade','come scriverle',noteSetHtml(),130);
  h+=sec('Checklist pre-sessione','una voce per riga',fld2('','<textarea class="inp" rows="6" data-cfg="check">'+esc(C.check.join('\n'))+'</textarea>','Compare nella Panoramica finché la sessione è aperta e si azzera ogni giorno.'),160);
  h+=sec('Collegamento','',(viaScript()?'<p class="mut">L\'app gira dentro Apps Script: nessun indirizzo da impostare.</p>':
     '<p class="mut" style="margin:0 0 12px">Collegata a <b>…'+esc(store.get('api','').slice(-24))+'</b></p><button type="button" class="btn sec sm" data-act="setup">Cambia indirizzo e chiave</button>')+
     ' <button type="button" class="btn sec sm" data-act="cacheclear">Svuota i dati salvati</button>',190);
  enter(el,h);
}
// sezione Note dei trade: le regole di scrittura (file .md da scaricare o copiare, per Claude in un'altra sessione) e il controllo
// delle note dell'EOW: quante si leggono e quali no
function noteSetHtml() { const E=rowsOf('EOW');
  let b='<p class="hint" style="margin:0 0 12px">Ottimizza legge il percorso scritto nelle note dell\'EOW («raggiunge 2.4rr, torna a 1.5rr…») per simulare stop a BE, trailing e parziali. Le regole per scriverle sono in un file da dare a Claude quando gli fai scrivere le note.</p>'+
    '<div class="pl-acts"><a class="btn sm" href="'+NOTE_RULES+'" download="regole-note.md">'+ic('book',16,2)+'Scarica le regole (.md)</a><button type="button" class="btn sec sm" data-act="notecopy">'+ic('list',16,2)+'Copia il testo</button></div>';
  if (!E) return b+'<p class="hint" style="margin:12px 0 0">Apri l\'EOW una volta per controllare le sue note.</p>';
  const ts=E.filter(t=>String(t.raw.Note||'').trim()), bad=ts.filter(t=>!notePath(t.raw.Note)), ver=ts.filter(t=>{ const q=notePath(t.raw.Note); return q && q.chk; });
  b+='<div class="nset '+(bad.length?'bad':'ok')+'">'+ic(bad.length?'alert':'check',16,2.4)+'<span>Note dell\'EOW lette: <b>'+(ts.length-bad.length)+' su '+ts.length+'</b>'+(bad.length?' · da correggere:':'')+'</span></div>';
  if (ver.length) b+='<div class="nset bad">'+ic('alert',16,2.4)+'<span><b>'+ver.length+'</b> '+(ver.length===1?'nota segnata':'note segnate')+' «da verificare» (grafico ed EOW non tornano): '+ver.slice(0,6).map(t=>esc(t.a)+' '+t.d.getDate()+' '+MESI[t.d.getMonth()]).join(', ')+(ver.length>6?'…':'')+'</span></div>';
  if (bad.length) b+='<div class="nbad">'+bad.slice(0,8).map(t=>{ const c=noteCheck(t.raw.Note); return '<div><b>'+esc(t.a)+' · '+t.d.getDate()+' '+MESI[t.d.getMonth()]+' · '+esc(String(t.raw.Ora||'').slice(0,5))+'</b><span>«'+esc((c.bad||'').slice(0,60))+'» · '+esc(c.why)+'</span></div>'; }).join('')+(bad.length>8?'<p class="hint">e altre '+(bad.length-8)+'.</p>':'')+'</div>';
  return b; }
async function noteCopy() { try { const r=await fetch(NOTE_RULES, { cache:'no-cache' }); if (!r.ok) throw 0; await navigator.clipboard.writeText(await r.text()); toast('Regole delle note copiate: incollale a Claude'); }
  catch(e) { toast('Non riesco a copiarle: usa «Scarica le regole»', true); } }
// sezione Prop firm: rischio a conto, conti in copy trading con le loro date e i payout ricevuti
// Costi dei trade dell'EOW (vedi costR in core.js): lordi o al netto, contratti, commissione e slittamento sugli stop
function costSet(fld2) { const C=costCfg(), rt=costRT(), tk=costTks(), te=costTke(), ex=(m,sl)=>{ const pv=COST_PV[m][C.k==='mini'?0:1], t=COST_TK[m]*pv; return [(rt+te*t)/(sl*pv), (rt+(te+tk)*t)/(sl*pv)]; };
  const es=ex('ES',5), nq=ex('NQ',20), f2=x=>fmtN(x,2);
  return '<div class="field"><span class="flabel">Risultati dell\'EOW</span>'+seg('ccfg-on',[{v:'',l:'Lordi'},{v:'1',l:'Al netto dei costi'}],C.on?'1':'')+
    '<span class="hint">Valgono in Panoramica, Analisi, Calendario, revisione e Ottimizza. Il Journal ha già i risultati veri (PnL e RR dei trade). Li cambi anche dai Filtri.</span></div>'+
    '<div class="field"><span class="flabel">Contratti</span>'+seg('ccfg-k',[{v:'micro',l:'Micro'},{v:'mini',l:'Mini'}],C.k)+'<span class="hint">Micro: MES, MNQ, MGC. Mini: ES, NQ, GC.</span></div>'+
    fld2('Commissione a contratto, andata e ritorno ($)','<input class="inp" inputmode="decimal" data-cost="c" value="'+esc(C.c)+'" placeholder="'+(C.k==='mini'?'3,78':'1,22')+'">','Vuoto = Topstep ('+(C.k==='mini'?'3,78':'1,22')+' $).')+
    '<div class="flabel" style="margin-top:4px">Slittamento</div><div class="g2">'+fld2('Entrata (tick)','<input class="inp" inputmode="decimal" data-cost="e" value="'+esc(C.e)+'" placeholder="0,5">','Ingresso a mercato alla chiusura della candela: di base mezzo tick (metà dello spread), su ogni trade.')+
    fld2('Uscita (tick)','<input class="inp" inputmode="decimal" data-cost="s" value="'+esc(C.s)+'" placeholder="1">','Su stop, stop spostato, trailing e chiusura delle 21:59; nelle parziali solo sulla metà che esce così. Al target niente (ordine limite).')+'</div>'+
    '<p class="hint" style="margin:0">Il costo in R non dipende da quanti contratti apri: è (commissione + slittamento) ÷ (stop in punti × valore del punto), quindi pesa di più sugli stop stretti. Con questi valori: ES con stop di 5 punti '+f2(es[0])+' R al target e '+f2(es[1])+' R in stop; NQ con stop di 20 punti '+f2(nq[0])+' e '+f2(nq[1])+' R. Resta una stima: non conta i target solo toccati e non eseguiti, né l\'arrotondamento dei contratti; il confronto vero è con il Journal.</p>'; }
function costChanged(re) { syncTouch('cost'); S._opt=null; if (re) renderCurrent(true); }
function propSet(fld2) {
  const P=CFG.prop, k=riskUsd(), n=nAcc();
  let b='<div class="g2">'+fld2('Rischio per trade, su un conto ($)','<input class="inp" inputmode="decimal" data-cfg="risk" value="'+esc(CFG.risk)+'" placeholder="es. 200">','Vale per i trade senza PnL scritto (RR × rischio) e per l\'EOW.')+
    '<div class="field"><span class="flabel">Conti attivi</span><div class="stepper"><button type="button" class="icon-btn" data-act="nacc" data-d="-1" aria-label="Un conto in meno"'+(n<=1?' disabled':'')+'>−</button>'+
      '<b class="num" id="nacc">'+n+'</b><button type="button" class="icon-btn" data-act="nacc" data-d="1" aria-label="Un conto in più">+</button></div><span class="hint">Conti su cui copi ogni trade.</span></div></div>'+
    '<div class="field"><span class="flabel">Dollari da mostrare</span>'+seg('pcfg-view',[{v:'tot',l:'Totale dei conti'},{v:'one',l:'Un conto'}],P.view)+'</div>';
  b+='<div class="prop-sum">'+ic('shield',17,2)+'<span>'+(n>1?'Copi su <b>'+n+' conti</b>: ':'Un conto: ')+(k?'con '+usd(k)+' a conto rischi <b>'+usd(k*n)+'</b> a trade. ':'')+
    (n>1?'Il PnL di ogni trade conta '+n+' volte nel totale.':'')+'</span></div>';
  b+='<p class="hint" style="margin:12px 0 0">'+(S.noSync?'Aggiorna Code.gs alla versione nuova per avere le stesse impostazioni su telefono e PC.':viaScript()?'':'Rischio e numero di conti sono salvati anche nel foglio: li ritrovi uguali su telefono e PC.')+'</p>';
  return b;
}
function propChanged(rerender) { syncTouch('prop'); if (rerender && S.tab==='set') renderCurrent(true); }
// rischio e conti uguali su tutti i dispositivi, salvati nello script (appSettings). Ogni impostazione ha la sua data
// di modifica e per ciascuna vince la più recente: cambiare il rischio sul PC non riporta indietro i conti cambiati sul telefono.
// Prima di salvare si rilegge il server e si uniscono le due versioni.
const SYNC_KEYS=['risk','prop','rev','revX','piano','nwMan','cost']; let pushT=0;
const syncTs = () => (CFG.syncTs = CFG.syncTs || {});
function syncTouch(k) { syncTs()[k]=Date.now(); saveCfg(); pushSettings(); }
function syncMerge(o) {
  const T=syncTs(), oT=(o && o.ts) || {}; let changed=false, newer=!o;
  SYNC_KEYS.forEach(k=>{ const st=o ? (oT[k] || 0) : 0, lt=T[k] || 0;
    if (o && (k in o) && st>lt) { CFG[k]=o[k]; T[k]=st; changed=true; } else if (lt>st) newer=true; });
  if (changed) { normProp(); normPiano(); gcSess(true); saveCfg(); if (S.loaded && !S.sheet) renderCurrent(true); }
  return newer;
}
function pushSettings() { if (S.noSync) return; clearTimeout(pushT); pushT=setTimeout(async ()=>{
  try { syncMerge(await call('appSettings')); const out={ t:Date.now(), ts:Object.assign({}, syncTs()) }; SYNC_KEYS.forEach(k=>{ out[k]=CFG[k]; });
    await call('appSettings', out); } catch(e) { if (/sconosciuta/i.test(e.message||'')) S.noSync=true; } }, 600); }
async function pullSettings() {
  try { if (syncMerge(await call('appSettings'))) pushSettings(); } catch(e) { if (/sconosciuta/i.test(e.message||'')) S.noSync=true; }
}
// GC nel piano: il primo ingresso della sessione passa da solo alle 14:30 (apertura di GC); senza GC (solo ES/NQ) non parte
// prima delle 15:30 (torna all'orario di prima, se era dopo)
function gcSess(quiet) { const has=PL().asset.includes('GC');
  if (has && mins(CFG.s0)>GC_OPEN) { CFG.s0Pre=CFG.s0; CFG.s0='14:30'; cfgChanged('s0'); if (!quiet) toast('Sessione dalle 14:30: GC è nel piano'); }
  else if (!has && mins(CFG.s0)<930) {   // solo ES/NQ: la sessione parte dall'apertura di Wall Street, 15:30
    const b = CFG.s0Pre && mins(CFG.s0Pre)>=930 ? CFG.s0Pre : '15:30'; delete CFG.s0Pre; CFG.s0=b; cfgChanged('s0'); if (!quiet) toast('Sessione dalle '+b+': nel piano non c\'è GC'); } }
function cfgChanged(k) {
  if (k==='risk') syncTouch('risk');
  if (k==='name') USER=CFG.name.trim()||'trader';
  if (k==='s0'||k==='s1') SESS=[mins(CFG.s0), mins(CFG.s1)];
  if (k==='theme' || k==='motion') applyTheme();
  saveCfg();
}

// ───────────────────────── REVISIONE SETTIMANALE (EOW) ─────────────────────────
// Ogni weekend la settimana appena finita si rivede nell'EOW: prima ES da lunedì a venerdì, poi NQ, poi GC (se è nel piano o
// se nell'EOW ci sono trade su GC). Parte il venerdì dopo la
// fine della sessione (Impostazioni → sessione) e resta finché non è completa, anche nei giorni dopo. Ogni giorno mostra le
// news USD e le scrive nel trade (Red se c'è almeno un evento ad alto impatto, Orange se medio, anche fuori sessione).
// Lo stato (CFG.rev) è sincronizzato tra i dispositivi come rischio e conti: { wk: lunedì, ES:[giorni fatti], NQ:[…], GC:[…], fin }.
const revMkDef = () => { const E=rowsOf('EOW')||[]; return L.asset.filter(a=>a!=='GC' || PL().asset.includes('GC') || E.some(t=>mktOf(t.a)==='GC')); };
// backtest di settimane passate (CFG.revX, sincronizzato): { custom:true, wk, mk:[mercati scelti], queue:[settimane dopo], … come CFG.rev }.
// Finché è in corso prende il posto della revisione normale, poi questa torna da sola.
const revCur = () => { const x=CFG.revX; return x && x.custom && !x.fin && x.wk ? x : null; };
const revMk = v => { const x = v ? (v.custom ? v : null) : revCur(); return x ? x.mk : revMkDef(); };
function revWeek() {   // lunedì della settimana da rivedere
  const r=romeDate(Date.now()), mon=pdIso(weekOf(iso(r))), wd=(r.getDay()+6)%7;
  const after = wd>4 || (wd===4 && r.getHours()*60+r.getMinutes() >= sessOf(iso(r))[1]);
  return iso(addDays(mon, after ? 0 : -7));
}
// CFG.rev: { wk, ES:[giorni fatti], NQ:[…], GC:[…], fin, go: iniziata, seen:[mercati già aperti] (nq: vecchio «passata a NQ»),
// pos:{a,d} giorno su cui sei, pause }
function revState() { const x=revCur(); if (x) { x.mk.forEach(a=>{ if (!Array.isArray(x[a])) x[a]=[]; }); return x; }
  const wk=revWeek(); let v=CFG.rev;
  if (!v || v.wk!==wk) v={ wk, fin:false };
  revMkDef().forEach(a=>{ if (!Array.isArray(v[a])) v[a]=[]; });
  if (v.fin && !revMkDef().every(a=>v[a].length===5)) v.fin=false;   // si è aggiunto un mercato (es. GC nel piano): manca la sua parte
  return v; }
const revDone = v => revMk().reduce((n,a)=>n+v[a].length, 0), revTot = () => revMk().length*5;
const revSeen = (v, a) => a===revMk()[0] || (v.seen||[]).includes(a) || (a==='NQ' && v.nq) || v[a].length>0;
const revStarted = v => revDone(v)>0 || !!v.go;
const revDays = wk => [0,1,2,3,4].map(i=>iso(addDays(pdIso(wk),i)));
const revDue = () => !revState().fin;
function revSave(v) { if (v.custom) { CFG.revX=v; syncTouch('revX'); } else { CFG.rev=v; syncTouch('rev'); } }
// fine di una settimana: nel backtest si passa alla prossima della coda, se c'è
function revFinish(v) {
  if (v.custom) S.revShow={ wk:v.wk, mk:v.mk.slice(), next:v.queue && v.queue.length ? v.queue[0] : '' };   // riepilogo della settimana appena fatta
  if (v.custom && v.queue && v.queue.length) { const nx={ custom:true, wk:v.queue[0], queue:v.queue.slice(1), mk:v.mk, go:true, fin:false };
    revSave(nx); setTimeout(confetti, 200); return; }
  v.fin=true; revSave(v);
  if (v.custom) { setTimeout(confetti, 200); } else { S.revJust=true; setTimeout(confetti, 200); } }
const wkLbl2 = wk => { const a=pdIso(wk), b=addDays(a,4); return a.getDate()+(a.getMonth()!==b.getMonth()?' '+MESI[a.getMonth()]:'')+'–'+b.getDate()+' '+MESI[b.getMonth()]; };
function revPos(v) {   // dove sei: l'asset e il giorno scelti, se no il primo giorno ancora da fare
  const days=revDays(v.wk);
  if (v.pos && revMk().includes(v.pos.a) && days.includes(v.pos.d)) return { wk:v.wk, a:v.pos.a, d:v.pos.d };
  for (const a of revMk()) { const d=days.find(x=>!v[a].includes(x)); if (d) return { wk:v.wk, a, d }; }
  const mk=revMk(); return { wk:v.wk, a:mk[mk.length-1], d:days[4] };
}
S.revLater = (()=>{ try { return sessionStorage.getItem('tj.revLater')===revWeek(); } catch(e) { return false; } })();
// news della settimana: dall'archivio dello script (newsWeek), intanto dal calendario già scaricato
S.nw = (()=>{ try { return JSON.parse(localStorage.getItem('tj.nw')||'{}')||{}; } catch(e) { return {}; } })();
const nwP={};
// news di una settimana in memoria, se complete: almeno un evento da lunedì a venerdì (il vecchio Code.gs poteva lasciare
// nell'archivio solo gli eventi della domenica dopo, per esempio il cambio dell'ora USA, e la settimana sembrava senza news)
const nwFull = ev => ev.some(e=>{ const g=pdIso(e.day).getDay(); return g>=1 && g<=5; });
const nwEv = wk => { const c=S.nw[wk]; if (!c || !c.ev || !c.ev.length) return null; const ev=c.ev.map(mapEv); return nwFull(ev) ? ev : null; };
// dal calendario già scaricato (settimana in corso e prossima): solo se ha la settimana vera, non solo la sua domenica
const nwCal = wk => { const ev=newsEvents().filter(e=>weekOf(e.day)===wk); return ev.length && nwFull(ev) ? ev : null; };
function revNewsLoad(wk) {
  const c=S.nw[wk], end=pdIso(wk).getTime()+5*dayMs;
  if ((c && c.got>end+6*3600000 && nwEv(wk)) || nwP[wk]) return;   // già preso a settimana finita
  nwP[wk]=call('newsWeek', wk).then(d=>{ if (!d || !Array.isArray(d.ev)) throw new Error('lo script ha risposto senza news');
    if (!nwFull(d.ev.map(mapEv))) throw new Error('lo script ha dato le news incomplete: aggiorna Code.gs'); S.nwErr=''; const o=Object.assign({}, S.nw, { [wk]:{ ev:d.ev, got:Date.now() } }); S.nw={};
    // tiene le 20 settimane scaricate più di recente (non le 20 più recenti: una settimana vecchia appena chiesta resta)
    Object.keys(o).sort((a,b)=>(o[b].got||0)-(o[a].got||0)).slice(0,20).forEach(k=>{ S.nw[k]=o[k]; }); try { localStorage.setItem('tj.nw', JSON.stringify(S.nw)); } catch(e) {} if (S.sheet==='form') formNewsAuto(); })
    .catch(e=>{ S.nwErr = /sconosciuta/i.test(e.message||'') ? 'OLD' : (e.message||String(e)); S.nwErrWk=wk; if (S.sheet==='form') formNewsAuto(); })
    .finally(()=>{ setTimeout(()=>{ delete nwP[wk]; }, 60000); if (S.tab==='list' && !S.sheet) renderCurrent(true); });
}
function revNews(wk) {
  const a=nwEv(wk); if (a) return a;
  return nwCal(wk);
}
// news già scritta nei trade di quel giorno (EOW e Journal, qualsiasi mercato): quella più frequente, a pari merito la più forte.
// Serve quando il calendario di una settimana passata non c'è (ForexFactory blocca lo script sulle settimane vecchie). skipRow:
// riga EOW da non contare (il trade che si sta modificando)
const NEWS_W = { 'Red News':3, 'Orange News':2, 'No News Day':1 };
function sheetDay(dIso, skipRow) {
  const want=dIso.split('-').reverse().join('/'), n={}, mk={};
  ['EOW','Journal'].forEach(f=>{ const D=S.data[f]||cacheGet(f); if (!D || !D.h) return; const di=D.h.indexOf('Data')+1, ni=D.h.indexOf('News')+1, ai=D.h.indexOf('Asset')+1; if (!di || !ni) return;
    D.rows.forEach(a=>{ if (f==='EOW' && a[0]===skipRow) return; const v=String(a[ni]||'').trim();
      if (NEWS_W[v] && String(a[di]).trim()===want) { n[v]=(n[v]||0)+1; (mk[v]=mk[v]||new Set()).add(mktOf(ai?a[ai]:'')); } }); });
  const k=Object.keys(n).sort((x,y)=>n[y]-n[x] || NEWS_W[y]-NEWS_W[x])[0]||'';
  return { c:k, mk:k ? L.asset.filter(x=>mk[k].has(x)) : [] }; }
const sheetCat = (dIso, skipRow) => sheetDay(dIso, skipRow).c;
// news di un giorno: dal calendario (archivio della settimana o calendario scaricato), se no quella scelta per quel giorno nella
// revisione (CFG.nwMan, sincronizzata), se no dagli altri trade di quel giorno
function newsCatSrc(dIso, skipRow) { const ev=revNews(weekOf(dIso));
  if (ev) return { c:catOf(ev.filter(e=>e.day===dIso)), src:'cal' };
  const m=(CFG.nwMan||{})[dIso]; if (NEWS_W[m]) return { c:m, src:'man' };
  const c=sheetCat(dIso, skipRow); return { c, src:c?'trade':'' }; }
// news scelta a mano per un giorno senza calendario: vale per tutti i mercati; si tengono gli ultimi 60 giorni
function setNwMan(dIso, c) { const o=Object.assign({}, CFG.nwMan||{}, { [dIso]:c }); CFG.nwMan={};
  Object.keys(o).sort().slice(-60).forEach(k=>{ CFG.nwMan[k]=o[k]; }); syncTouch('nwMan'); }
// il giorno su ForexFactory, da aprire nel browser (lo script non può leggerlo: Cloudflare blocca i programmi)
const ffDayUrl = dIso => { const x=pdIso(dIso); return 'https://www.forexfactory.com/calendar?day='+['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'][x.getMonth()]+x.getDate()+'.'+x.getFullYear(); };
const newsCatOf = dIso => newsCatSrc(dIso).c;
const catOf = ev => ev.some(e=>e.cur==='USD' && e.imp==='High') ? 'Red News' : ev.some(e=>e.cur==='USD' && e.imp==='Medium') ? 'Orange News' : 'No News Day';
const catCls = c => c==='Red News'?'hi':c==='Orange News'?'md':'';
const catLbl = c => ({ 'Red News':'Red', 'Orange News':'Orange', 'No News Day':'Nessuna news' })[c] || c;
const revAsset = t => mktOf(t.a);
const mkList = a => a.length<2 ? a.join('') : a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const revTrades = (a, d) => S.file==='EOW' ? all().filter(t=>iso(t.d)===d && revAsset(t)===a) : [];
const dayName = d => { const x=pdIso(d); return GIORNI[x.getDay()].replace(/^./,c=>c.toUpperCase())+' '+x.getDate(); };

// carta in Home finché la revisione non è fatta
function revHomeCard() {
  if (!revDue() || S.revLater) return '';
  const v=revState(), days=revDays(v.wk), n=revDone(v), mk=revMk(), d0=pdIso(days[0]), d4=pdIso(days[4]);
  return '<div class="rv-hero rise"><div class="rv-top"><span>'+(v.custom?'Backtest':'Revisione')+' · '+d0.getDate()+(d0.getMonth()!==d4.getMonth()?' '+MESI[d0.getMonth()]:'')+'–'+d4.getDate()+' '+MESI_F[d4.getMonth()]+'</span><em>'+n+' / '+revTot()+' giorni</em></div>'+
    '<div class="rv-t">'+(v.custom?(v.pause?'Backtest in pausa':'Riprendiamo il backtest'):v.pause?'Revisione in pausa':n||revStarted(v)?'Riprendiamo la revisione':'Pronto a rivedere la settimana?')+'</div>'+
    '<p>'+(revStarted(v)?'Sei a '+revPos(v).a+', '+dayName(revPos(v).d).toLowerCase()+'. ':'Iniziamo da ES, come al solito. ')+'Le news di ogni giorno sono già compilate.</p>'+
    '<div class="rv-bars">'+days.map((d,i)=>'<span class="'+(mk.every(a=>v[a].includes(d))?'on':mk.some(a=>v[a].includes(d))?'half':'')+'"><i></i>'+['Lun','Mar','Mer','Gio','Ven'][i]+'</span>').join('')+'</div>'+
    '<div class="rv-acts"><button type="button" class="btn rv-w" data-act="rvgo">'+(revStarted(v)?'Riprendi da '+revPos(v).a:'Inizia da ES')+ic('chev',18,2.2)+'</button><button type="button" class="btn rv-g" data-act="rvlater">Più tardi</button></div></div>';
}

// i trade di un mercato nella settimana che il piano avrebbe preso: regole del piano (setup, LVN, SMT, news, orari, regole del
// giorno, gestione) applicate a quel mercato da solo, anche se nel piano ci sono altri mercati o non c'è (scelta dell'utente)
function revPlan(wk, mks) {
  const P=Object.assign({}, PL(), { asset:mks.slice() }), out=[], take=dayRules(P);
  all().forEach(t=>{ if (!t.d || t.d.getDay()%6===0 || weekOf(iso(t.d))!==wk || !mks.includes(revAsset(t))) return;
    const mx=isFinite(t.max)?t.max:t.best; if (!isFinite(mx)) return;
    const x={ t, mx, wk, day:iso(t.d), band:bandOf(t), pb:String(t.raw['Candele PB']??'').trim() }; if (!optPass(P,x)) return;
    const r=optR(null,x,P.g); if (take(t, r, P.g)) out.push({ t, r:netR(t, r, P.g) }); });
  return { ts:out, R:out.reduce((s,o)=>s+o.r,0) };
}
// carta «con le regole del piano» per un mercato: quanti trade, quanti R e quali
function revPlanCard(wk, a) {
  const P=PL(), pl=revPlan(wk, [a]), wd=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'];
  return '<div class="rv-plan"><div class="rv-plh">'+esc(a)+' con le regole del piano<em>'+esc(mgTxt(P.g,true))+' · '+esc(dayRuleTxt())+'</em></div>'+
    '<div class="rv-sum g"><div><b>'+pl.ts.length+'</b><span>trade presi</span></div><div><b class="'+sgn(pl.R)+'">'+fmtRc(pl.R,1)+'</b><span>risultato</span></div><div><b>'+(pl.ts.filter(o=>o.r>0).length)+'/'+pl.ts.length+'</b><span>vincenti</span></div></div>'+
    (pl.ts.length ? '<div class="rv-pl">'+pl.ts.map(o=>'<div><span>'+wd[o.t.d.getDay()]+' '+o.t.d.getDate()+'</span><span>'+esc(o.t.a)+' · '+esc(String(o.t.raw.Ora).slice(0,5))+'</span><span>'+esc(o.t.idea||'')+'</span><b class="'+sgn(o.r)+'">'+fmtRc(o.r,1)+'</b></div>').join('')+'</div>'
      : '<p class="mut">Nessun trade di questa settimana rispetta il piano.</p>')+'</div>';
}

// recap di fine settimana (tutti i mercati fatti), minimal (richiesta dell'utente: «confusionale»): un numero grande = la
// settimana col tuo piano (i suoi mercati e le sue regole, come il Calendario), accanto tutti i trade con la stessa uscita
// e una frase su cosa hanno fatto le regole; poi i giorni (barre su e giù dallo zero) e ogni mercato da solo col piano.
// Tutto con l'uscita del piano, così l'unica differenza tra i due numeri sono le regole.
function revRecap(wk, mks) {
  const P=PL(), pm=(P.asset.length?P.asset:mks).filter(a=>L.asset.includes(a)), days=revDays(wk), wd=['Dom','Lun','Mar','Mer','Gio','Ven','Sab'];
  const rOf=t=>netR(t, optR(null, planX(t), P.g), P.g), ok=t=>isFinite(isFinite(t.max)?t.max:t.best);
  const ts=all().filter(t=>t.d && mks.includes(revAsset(t)) && weekOf(iso(t.d))===wk && ok(t)), Rall=ts.reduce((s,t)=>s+rOf(t),0);
  const pl=revPlan(wk, pm), n=pl.ts.length, w=pl.ts.filter(o=>o.r>0).length, d=pl.R-Rall;
  // cosa hanno fatto le regole: risparmiato, lasciato fuori o niente
  const said = !ts.length ? 'Nessun trade questa settimana.' : Math.abs(d)<.05 ? 'Le regole del piano non hanno cambiato il risultato.'
    : d>0 ? 'Le regole del piano ti hanno risparmiato <b class="pos">'+fmtRc(d,1)+'</b>.' : 'Le regole del piano hanno lasciato fuori <b class="neg">'+fmtRc(-d,1).replace('+','')+'</b>.';
  // giorni: R col piano, barra su (verde) o giù (rossa) dallo zero, news del giorno scritta sotto
  const dR=days.map(x=>{ const g=pl.ts.filter(o=>iso(o.t.d)===x); return { d:x, n:g.length, R:g.reduce((s,o)=>s+o.r,0), c:newsCatSrc(x).c }; });
  // zero proporzionale: solo guadagni → zero in fondo (o a sinistra); guadagni e perdite → lo spazio si divide in proporzione
  const axis=v=>{ const up=Math.max(0,...v), dn=Math.max(0,...v.map(x=>-x)), t=Math.max(1e-9, up+dn); return { z:dn/t*100, k:(up||dn)?100/t:0 }; }, ad=axis(dR.filter(x=>x.n).map(x=>x.R));
  // mercati: ognuno da solo con le regole del piano (scelta dell'utente), barra a destra o a sinistra dello zero
  const per=mks.map(a=>{ const g=ts.filter(t=>revAsset(t)===a), q=revPlan(wk,[a]); return { a, n:g.length, R:g.reduce((s,t)=>s+rOf(t),0), pn:q.ts.length, pR:q.R }; });
  const am=axis(per.filter(x=>x.pn).map(x=>x.pR));
  const best=pl.ts.slice().sort((x,y)=>y.r-x.r)[0];
  const tag=c=>c==='Red News'?'<em class="rc-n hi">Red</em>':c==='Orange News'?'<em class="rc-n md">Orange</em>':'<em class="rc-n"></em>';
  return '<div class="card rc rise">'+
    '<div class="rc-top"><span class="rc-badge">'+ic('check',16,2.8)+'</span><div><div class="eyebrow">Recap · '+mkList(mks)+'</div><div class="rc-t">Settimana '+wkLbl2(wk)+'</div></div></div>'+
    '<div class="rc-hero"><div class="rc-main"><span class="rc-l">Col tuo piano</span><b class="'+sgn(pl.R)+'">'+numEl(pl.R,1,true)+' R</b>'+
        '<span class="rc-s">'+n+' trade · '+w+' vint'+(w===1?'o':'i')+' · '+esc(mkList(pm))+' · '+esc(mgTxt(P.g,true))+'</span></div>'+
      '<div class="rc-alt"><span class="rc-l">Tutti i trade</span><b class="'+sgn(Rall)+'">'+numEl(Rall,1,true)+' R</b><span class="rc-s">'+ts.length+' trade</span></div>'+
      '<p class="rc-say">'+said+'</p></div>'+
    '<div class="rc-sec">Giorni · col piano</div><div class="rc-days" style="--z:'+ad.z+'%">'+dR.map((x,i)=>'<div style="--k:'+i+'"><div class="rc-col">'+(x.n?'<i class="'+sgn(x.R)+'" style="--h:'+Math.abs(x.R)*ad.k+'%"></i>':'')+'</div>'+
      '<b class="'+(x.n?sgn(x.R):'')+'">'+(x.n?fmtRc(x.R,1):'–')+'</b><span>'+wd[pdIso(x.d).getDay()]+'</span>'+tag(x.c)+'</div>').join('')+'</div>'+
    '<div class="rc-sec">Mercati · ognuno da solo col piano</div><div class="rc-mk" style="--z:'+am.z+'%">'+per.map((x,i)=>'<div style="--k:'+i+'"><span class="rc-a">'+x.a+'</span>'+
      '<div class="rc-track">'+(x.pn?'<i class="'+sgn(x.pR)+'" style="--w:'+Math.abs(x.pR)*am.k+'%"></i>':'')+'</div>'+
      '<b class="'+(x.pn?sgn(x.pR):'')+'">'+(x.pn?fmtRc(x.pR,1):'–')+'</b><span class="rc-of">'+x.pn+' di '+x.n+' trade</span></div>').join('')+'</div>'+
    (best && best.r>0 ? '<div class="rc-best">'+ic('target',15,2.2)+'<span>Miglior trade</span><b>'+esc(best.t.a)+' · '+wd[best.t.d.getDay()]+' '+best.t.d.getDate()+' · '+esc(String(best.t.raw.Ora).slice(0,5))+(best.t.idea?' · '+esc(best.t.idea):'')+'</b><em class="pos">'+fmtRc(best.r,1)+'</em></div>' : '')+
    '<details class="rvn-more rc-pl"><summary>'+ic('chev',15,2.4)+'Vedi i trade del piano</summary>'+mks.map(a=>revPlanCard(wk, a)).join('')+'</details></div>';
}

// fine di una settimana del backtest di settimane passate: trade per mercato e quelli che il piano avrebbe preso
function renderRevShow() {
  const o=S.revShow, wk=o.wk;
  enter($('v-list'), '<div class="stat-h rise"><div><div class="eyebrow">Backtest di una settimana passata · EOW</div><h1>'+words('Settimana '+wkLbl2(wk))+'</h1></div></div>'+
    revRecap(wk, o.mk)+
    '<div class="rv-foot"><button type="button" class="btn" data-act="rvshowok">'+(o.next ? 'Avanti · settimana '+wkLbl2(o.next) : 'Fatto · torna ai trade')+ic('chev',18,2.2)+'</button></div>'); countUp($('v-list'), 350);
}

// pagina Trade dell'EOW durante la revisione
function renderReview() {
  const el=$('v-list'), v=revState(), days=revDays(v.wk), m=curModel(); revNewsLoad(v.wk);
  const nev=revNews(v.wk), dev = d => nev ? nev.filter(e=>e.day===d) : null, cat = d => newsCatSrc(d).c;
  // giorno senza calendario: scelta della news con un tocco, guardando il giorno su ForexFactory
  // news presa dai trade già scritti quel giorno (es. ES e NQ quando si fa il backtest di GC): basta quella, niente scelta a mano
  const manPick = (d, ns) => ns.src==='trade' ? (()=>{ const mk=sheetDay(d).mk, oth=mk.filter(x=>x!==revPos(v).a);
      return '<p class="mut">Presa dai trade '+mkList(oth.length?oth:mk)+' già scritti per questo giorno.</p>'; })() :
    '<p class="mut">'+(ns.src==='man' ? 'Calendario di questa settimana non disponibile. Vale per tutti i mercati: puoi cambiarla qui.' :
      'Calendario di questa settimana non disponibile e nessun trade già scritto per questo giorno. Guarda il giorno su ForexFactory e scegli la news: vale per tutti i mercati.')+'</p>'+
    '<div class="rv-man"><div class="rv-mc">'+['Red News','Orange News','No News Day'].map(x=>'<button type="button" class="chip '+catCls(x)+(ns.c===x?' on':'')+'" data-act="rvnman" data-c="'+x+'">'+catLbl(x)+'</button>').join('')+'</div>'+
    '<a class="lnk" href="'+ffDayUrl(d)+'" target="_blank" rel="noopener">'+ic('ext',14,2.2)+'ForexFactory · '+dayName(d).toLowerCase()+'</a></div>';
  const d0=pdIso(days[0]), d4=pdIso(days[4]), wkL=d0.getDate()+(d0.getMonth()!==d4.getMonth()?' '+MESI[d0.getMonth()]:'')+'–'+d4.getDate()+' '+MESI_F[d4.getMonth()];
  const chip = d => { const c=cat(d); return c ? '<span class="ncat '+catCls(c)+'">'+catLbl(c)+'</span>' : '<span class="ncat">…</span>'; };
  const sum = a => { const ts=all().filter(t=>revAsset(t)===a && weekOf(iso(t.d))===v.wk), R=ts.reduce((s,t)=>s+m.rOf(t),0);
    return { n:ts.length, R, empty:days.filter(d=>!ts.some(t=>iso(t.d)===d)).length }; };
  let h='<div class="stat-h rise"><div><div class="eyebrow">'+(v.custom?'Backtest di una settimana passata · EOW'+(v.queue&&v.queue.length?' · poi altre '+v.queue.length:''):'Revisione settimanale · EOW')+'</div><h1>'+words('Settimana '+wkL)+'</h1></div></div>';
  const noNews = !nev ? '<p class="rv-note">'+(S.nwErr==='OLD' ? 'Per le news delle settimane passate aggiorna Code.gs (Distribuisci → Nuova versione).' : S.nwErr ? 'News non disponibili ('+esc(S.nwErr)+'): scegli tu il tipo di news nel trade.' : 'Carico le news della settimana…')+'</p>' : '';
  const started = revStarted(v);
  if (v.fin) {   // appena completata
    h+=revRecap(v.wk, revMk())+'<p class="rv-note c">Settimana rivista. La carta in Home torna venerdì prossimo dopo le '+esc(CFG.s1)+'.</p>'+
      '<div class="rv-acts rc-acts"><button type="button" class="btn" data-nav="stats">Vai all\'analisi</button><button type="button" class="btn sec" data-act="rvall">Vedi i trade</button></div>';
    enter(el,h); countUp(el, 350); return;
  }
  if (!started) {
    h+='<div class="card rv-start rise"><span class="rv-ic">'+ic('cal',24,2)+'</span><div class="rv-t">Pronto a rivedere la settimana?</div><p>Iniziamo da <b>'+revMk()[0]+'</b> come al solito, poi passiamo a '+mkList(revMk().slice(1))+'.</p></div>';
    h+='<h2 class="sect">Il percorso · '+revTot()+' giorni</h2><div class="card rv-path rise"><div class="rv-ph on">1 · '+revMk()[0]+' <em>si parte da qui</em></div>'+
      days.map(d=>'<div class="rv-pr"><span>'+dayName(d)+'</span>'+chip(d)+'</div>').join('')+
      revMk().slice(1).map((a,i)=>'<div class="rv-ph">'+(i+2)+' · '+a+' <em>stessi 5 giorni, news già pronte</em></div>').join('')+'</div>'+noNews+
      '<p class="rv-note">News USD dal calendario ForexFactory: Red se c\'è almeno un evento ad alto impatto, Orange se ce n\'è uno a medio impatto, altrimenti No News Day.</p>'+
      '<div class="rv-foot"><button type="button" class="btn" data-act="rvstart">Inizia da '+revMk()[0]+' · '+dayName(days[0]).toLowerCase()+ic('chev',18,2.2)+'</button>'+
      '<div class="rv-links"><button type="button" class="lnk" data-act="rvpick">Backtest di settimane passate</button><button type="button" class="lnk" data-act="rvpause">Più tardi: mostra i trade</button><button type="button" class="lnk" data-act="rvskip">Già fatta: segna come completata</button></div></div>';
    enter(el,h); return;
  }
  const p=revPos(v);
  const mk=revMk(), ia=mk.indexOf(p.a);
  if (!revSeen(v, p.a)) {   // mercato prima finito: passaggio al successivo
    const pa=mk[ia-1], s=sum(pa);
    h+='<div class="card rv-start rise"><span class="rv-ic ok">'+ic('check',22,2.6)+'</span><div class="rv-t">'+pa+' fatto</div>'+
      '<div class="rv-plh">Tutti i trade '+pa+'</div><div class="rv-sum g">'+'<div><b>'+s.n+'</b><span>trade</span></div><div><b class="'+sgn(s.R)+'">'+fmtRc(s.R,0)+'</b><span>'+esc(tgtTxt())+'</span></div><div><b>'+s.empty+'</b><span>giorni senza trade</span></div></div>'+
      revPlanCard(v.wk, pa)+
      '<p>Ora tocca a <b>'+p.a+'</b>: stessi giorni, stesse news.</p><button type="button" class="btn" data-act="rvmk" data-a="'+p.a+'">Passa a '+p.a+' · '+dayName(days[0]).toLowerCase()+ic('chev',18,2.2)+'</button></div>';
    enter(el,h); return;
  }
  const a=p.a, d=p.d, k=ia*5+days.indexOf(d)+1, done=v[a], ev=dev(d), c=cat(d), ts=revTrades(a,d);
  h='<div class="rv-bar rise"><div><span>'+(v.custom?'Backtest '+a+' · settimana '+wkLbl2(v.wk)+(v.queue&&v.queue.length?' (poi altre '+v.queue.length+')':'')+' · giorno ':'Revisione '+a+' · giorno ')+k+' di '+revTot()+'</span><i><b style="width:'+(revDone(v)/revTot()*100)+'%"></b></i></div>'+
    '<button type="button" class="lnk" data-act="rvpause">'+ic('pause',14,2.4)+'Pausa</button></div>';
  h+='<div class="rv-assets rise">'+mk.map(x=>'<button type="button" class="chip'+(x===a?' on':'')+'" data-rva="'+x+'">'+x+' <em>'+v[x].length+'/5</em></button>').join('')+'</div>';
  h+='<div class="rv-days rise">'+days.map((x,i)=>{ const n=revTrades(a,x).length, ok=done.includes(x);
    const nc=catCls(cat(x))||(cat(x)?'ok':'');
    return '<button type="button" class="'+(x===d?'cur':ok?'ok':'')+'" data-rvd="'+x+'" style="--k:'+i+'">'+(nc?'<i class="rvd-n '+nc+'" title="'+esc(cat(x))+'"></i>':'')+['Lun','Mar','Mer','Gio','Ven'][i]+'<span>'+(ok?(n?n+' trade':'nessuno'):x===d?'ora':n?n+' trade':'–')+'</span></button>'; }).join('')+'</div>';
  h+='<div class="stat-h rise"><h1>'+words(GIORNI[pdIso(d).getDay()].replace(/^./,ch=>ch.toUpperCase())+' '+pdIso(d).getDate()+' '+MESI_F[pdIso(d).getMonth()])+'</h1></div>';
  const key = ev ? ev.filter(e=>e.imp==='High'||e.imp==='Medium'||e.imp==='Holiday'||e.trump) : [];
  // carta della giornata con lo stile della pagina News: colore e stato grande in alto, poi le news sulla linea del tempo
  const ns=newsCatSrc(d), cc = c==='Red News'?'hi':c==='Orange News'?'md':c?'ok':'', nH=key.filter(e=>e.imp==='High').length, nM=key.filter(e=>e.imp==='Medium').length, nS=key.filter(e=>e.imp!=='Holiday' && inSess(e)).length;
  const big = c==='Red News'?'Giornata Red':c==='Orange News'?'Giornata Orange':c?'Nessuna news':'News da scegliere';
  const sub = ev ? (key.length ? [nH?nH+(nH===1?' ad alto impatto':' ad alto impatto'):'', nM?nM+(nM===1?' a impatto medio':' a impatto medio'):'', nS?nS+' in sessione':''].filter(Boolean).join(' · ') : 'Nessuna news USD ad alto o medio impatto')
    : ns.src==='trade' ? 'dai trade '+mkList(sheetDay(d).mk)+' già scritti' : ns.src==='man' ? 'scelta da te per questo giorno' : 'calendario non disponibile';
  h+='<div class="card rv-news rvn '+(cc?'rvn-'+cc:'')+' rise"><div class="rvn-glow"></div><div class="card-h"><span class="eyebrow">News del giorno</span>'+(ev?'<span class="rvn-src">'+ic('cal',13,2.2)+'ForexFactory</span>':'')+'</div>'+
    '<div class="rvn-state"><span class="rvn-ic">'+ic(cc==='ok'?'check':cc?'alert':'clock',20,2.4)+'</span><div><b>'+big+'</b><em>'+esc(sub)+'</em></div></div>'+
    (!ev ? (S.nwErr && S.nwErrWk===v.wk || ns.src ? (ns.src==='trade' ? '' : manPick(d, ns)) : noNews) : key.length ? (()=>{ const tm={}; key.forEach(e=>{ const k=e.tbd?'—':e.hm, w=e.imp==='High'?3:e.imp==='Medium'?2:1; tm[k]=tm[k]||{ n:0, w:0 }; tm[k].n++; tm[k].w=Math.max(tm[k].w,w); });
      return '<div class="rvn-times">'+Object.entries(tm).map(([k,o],i)=>'<span class="'+(o.w===3?'hi':o.w===2?'md':'')+'" style="--k:'+i+'"><i></i>'+k+(o.n>1?' <em>×'+o.n+'</em>':'')+'</span>').join('')+'</div>'+
        '<details class="rvn-more"><summary>'+ic('chev',15,2.4)+'Vedi le '+key.length+(key.length===1?' news':' news')+'</summary><div class="nlist rvn-list">'+key.map((e,i)=>nrow(e,0,null).replace('class="nrow','style="--k:'+i+'" class="nrow')).join('')+'</div></details>'; })() : '')+
    ((ev || newsCatSrc(d).src==='man') && c && ts.some(t=>t.raw.News!==c) ? (()=>{ const w=ts.filter(t=>t.raw.News!==c);
      return '<div class="rv-fix"><span>'+(w.length===1?'1 trade già salvato ha':w.length+' trade già salvati hanno')+' «'+esc(catLbl(w[0].raw.News||'')||'vuota')+'»'+(w.some(t=>t.raw.News!==w[0].raw.News)?' o altro':'')+'</span>'+
        '<button type="button" class="mini" data-act="rvfixnews" data-c="'+esc(c)+'">Correggi in '+esc(catLbl(c))+'</button></div>'; })() : '')+'</div>';
  h+='<div class="dayh rise"><span>Trade '+a+' di questo giorno</span><span>'+(ts.length?ts.length+(ts.length===1?' inserito':' inseriti'):'nessuno')+'</span></div>';
  if (ts.length) h+='<div class="dayc rise">'+ts.map(t=>trow(t,m,true)).join('')+'</div>';
  const last = k===revTot(), nextD = days[days.indexOf(d)+1];
  h+='<div class="rv-foot"><button type="button" class="btn sec" data-act="rvadd">'+ic('plus',18,2.4)+(ts.length?'Aggiungi un altro trade':'Aggiungi un trade')+'</button>'+
    '<button type="button" class="btn" data-act="rvnext">'+(done.includes(d)?'Giorno già fatto · ':'Giorno fatto · ')+(last?'chiudi la revisione':nextD?'avanti a '+GIORNI[pdIso(nextD).getDay()]:'avanti a '+(mk[ia+1]||mk[0]))+ic('chev',18,2.2)+'</button>'+
    '<p class="rv-note c">Nessun setup? «Giorno fatto» lo segna come giorno senza trade.</p></div>';
  enter(el,h);
}
function revClick(b) {
  if (b.dataset.act==='rvpick') { openRevPick(); return true; }
  if (S.sheet==='revpick' && b.closest('#sh-body, #sh-foot')) {
    const P=S.rvp;
    if (b.dataset.rvw) { const w=b.dataset.rvw; P.w = P.w.includes(w) ? P.w.filter(x=>x!==w) : P.w.concat(w); renderRevPick(); return true; }
    if (b.dataset.rvm) { const a=b.dataset.rvm, m = P.m.includes(a) ? P.m.filter(x=>x!==a) : L.asset.filter(x=>P.m.includes(x)||x===a);
      if (!m.length) { toast('Scegli almeno un mercato', true); return true; } P.m=m; renderRevPick(); return true; }
    if (b.dataset.act==='rvxgo') { if (!P.w.length) { toast('Scegli almeno una settimana', true); return true; }
      const w=P.w.slice().sort(); revSave({ custom:true, wk:w[0], queue:w.slice(1), mk:P.m.slice(), go:true, fin:false });
      S.rvp=null; S.revAll=false; closeSheet(); navTo('list:EOW'); renderCurrent(true); window.scrollTo({ top:0 }); toast('Backtest: '+w.length+(w.length===1?' settimana':' settimane')+' · '+mkList(P.m)); return true; }
    if (b.dataset.act==='rvxstop') { revSave({ custom:true, fin:true }); S.rvp=null; closeSheet(); toast('Backtest interrotto: i trade già inseriti restano'); renderCurrent(true); return true; }
  }
  const v=revState();
  // pausa: la revisione resta dov'è (giorno compreso) su tutti i dispositivi; Trade torna all'elenco normale
  if (b.dataset.act==='rvpause') { v.pause=true; revSave(v); S.revLater=false; toast('Revisione in pausa: la riprendi da qui quando vuoi'); renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  if (b.dataset.act==='rvgo' || b.dataset.act==='rvback') { if (v.pause) { v.pause=false; revSave(v); } S.revAll=false; navTo('list:EOW'); renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  if (b.dataset.act==='rvlater') { S.revLater=true; try { sessionStorage.setItem('tj.revLater', v.wk); } catch(e) {} renderCurrent(true); return true; }
  if (b.dataset.act==='rvstart') { v.go=true; v.pos=null; revSave(v); renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  if (b.dataset.act==='rvall') { S.revAll=true; renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  if (b.dataset.act==='rvskip') { revMk().forEach(a=>{ v[a]=revDays(v.wk); }); revFinish(v); S.revAll=true; toast('Revisione segnata come fatta'); renderCurrent(true); return true; }
  const seen = a => { if (!(v.seen||[]).includes(a)) v.seen=[...(v.seen||[]), a]; };
  if (b.dataset.act==='rvmk' || b.dataset.act==='rvnq') { const a=b.dataset.a||'NQ'; seen(a); v.pos={ a, d:revDays(v.wk)[0] }; revSave(v); renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  if (b.dataset.rva) { const a=b.dataset.rva, days=revDays(v.wk); seen(a); v.pos={ a, d:days.find(x=>!v[a].includes(x)) || days[0] }; revSave(v); renderCurrent(true); return true; }
  if (b.dataset.rvd) { const p=revPos(v); v.pos={ a:p.a, d:b.dataset.rvd }; revSave(v); renderCurrent(true); return true; }
  const inRev = S.tab==='list' && S.file==='EOW' && revDue() && !S.revAll && !v.pause && revStarted(v);
  if (b.dataset.act==='rvadd' || (b.id==='fab' && inRev)) { const p=revPos(v), c=newsCatOf(p.d);
    openForm(null, { Asset:p.a, Data:p.d, News: c || undefined }); return true; }
  if (b.dataset.act==='rvshowok') { S.revShow=null; renderCurrent(true); return true; }
  if (b.dataset.act==='rvnman') { setNwMan(revPos(v).d, b.dataset.c); renderCurrent(true); return true; }
  if (b.dataset.act==='rvfixnews') {   // trade del giorno salvati con una news diversa dal calendario: si scrive quella giusta
    const p=revPos(v), c=b.dataset.c, ts=revTrades(p.a,p.d).filter(t=>t.raw.News!==c); b.disabled=true;
    Promise.all(ts.map(t=>{ const r=t.raw; return callW('updateTrade', 'EOW', r._row, { News:c }, { Asset:r.Asset, Data:r.Data, Ora:String(r.Ora).slice(0,5) }).then(()=>{ r.News=c; }); }))
      .then(()=>toast(ts.length===1?'News corretta':'News corretta in '+ts.length+' trade'))
      .catch(e=>toast('Non salvato: '+errTxt(e), true))
      .finally(()=>{ touchRows(); renderCurrent(true); fetchedAt.EOW=0; fetchFile('EOW').then(d=>{ if (S.file==='EOW') { applyData(d); if (!S.sheet) renderCurrent(true); } }).catch(()=>{}); });
    return true; }
  if (b.dataset.act==='rvnext') { const p=revPos(v), days=revDays(v.wk);
    if (!v[p.a].includes(p.d)) v[p.a]=[...v[p.a], p.d];
    const fin = revMk().every(a=>days.every(d=>v[a].includes(d)));
    v.pos=null; seen(p.a);
    const nx=days[days.indexOf(p.d)+1]; if (!fin && nx && v[p.a].includes(nx) === false) v.pos={ a:p.a, d:nx };
    if (fin) revFinish(v); else revSave(v); renderCurrent(true); window.scrollTo({ top:0 }); return true; }
  return false;
}

// scelta delle settimane passate da backtestare: le ultime 16 settimane chiuse con i trade già nell'EOW per mercato
function openRevPick() { S.sheet='revpick'; S.rvp = S.rvp || { w:[], m:L.asset.slice() };
  $('sh-sub').textContent='EOW · revisione guidata'; $('sh-title').innerHTML=words('Backtest di settimane passate'); renderRevPick(); openSheet(); }
function renderRevPick() {
  const P=S.rvp, E=rowsOf('EOW')||[], cur=revWeek(), weeks=[...Array(16)].map((_,i)=>iso(addDays(pdIso(cur),-7*i))), x=revCur();
  const cnt=(wk,a)=>E.filter(t=>weekOf(iso(t.d))===wk && mktOf(t.a)===a).length;
  let h='<p class="hint" style="margin:0 0 14px">Scegli una o più settimane e i mercati: la revisione guidata le ripercorre una alla volta, dalla più vecchia, con le news di ogni giorno. I trade finiscono nel foglio nel posto giusto: settimana, poi ES, NQ e GC, poi data e ora.</p>';
  if (x) h+='<div class="rvp-on">'+ic('cal',16,2.2)+'<span>Backtest in corso: settimana del '+wkLbl2(x.wk)+(x.queue&&x.queue.length?' e altre '+x.queue.length:'')+' · '+mkList(x.mk)+'. Se ne inizi un altro, questo si ferma.</span><button type="button" class="btn sec sm" data-act="rvxstop">Interrompi</button></div>';
  h+='<div class="flabel">Mercati</div><div class="chips" style="margin-bottom:16px">'+L.asset.map(a=>'<button type="button" class="chip'+(P.m.includes(a)?' on':'')+'" data-rvm="'+a+'">'+a+'</button>').join('')+'</div>';
  h+='<div class="flabel">Settimane</div><div class="rvp-wk">'+weeks.map(wk=>{ const on=P.w.includes(wk), c=L.asset.map(a=>[a,cnt(wk,a)]);
    return '<button type="button" class="rvp-w'+(on?' on':'')+'" data-rvw="'+wk+'"><span class="rvp-c">'+ic('check',14,2.6)+'</span><b>'+wkLbl2(wk)+(wk===cur?' <em>ultima</em>':'')+'</b>'+
      '<span class="rvp-n">'+c.map(([a,n])=>'<i class="'+(n?'':'z')+'">'+a+' '+n+'</i>').join('')+'</span></button>'; }).join('')+'</div>';
  $('sh-body').innerHTML=h;
  $('sh-foot').innerHTML='<button type="button" class="btn" data-act="rvxgo"'+(P.w.length?'':' disabled')+'>'+ic('play',16,2.2)+(P.w.length?'Inizia · '+P.w.length+(P.w.length===1?' settimana':' settimane'):'Scegli le settimane')+'</button>'; }

// ───────────────────────── TRADE ─────────────────────────
const isFlash = t => t.raw===S.flash && performance.now()-S.flashT < 1800;
// R senza zeri inutili: −1 R, +2 R, +2,84 R
const fmtRc = (x, dec=2) => fmtN(x, dec, true).replace(/,?0+$/, '').replace(/,$/, '')+' R';
const NEWS_S = { 'No News Day':'No news', 'Red News':'Red news', 'Orange News':'Orange news' };
// riga di un trade: idea in alto, sotto ora · direzione · news; a destra l'R e, più piccoli, i dollari (Journal) o il max (EOW).
// Niente «Loss» o «Real 2rr»: lo dicono già colore e segno, e il TP è nel dettaglio del trade
function tline(t, f, o) {
  const E=f==='EOW', r=o.r, when=(o.date?t.d.getDate()+' '+MESI[t.d.getMonth()]+' · ':'')+String(t.raw.Ora).slice(0,5);
  const sub = t.raw._pending ? 'Salvo…' : E ? 'max '+fmtN(t.max,1)+' R' : usdOn(false) ? fmtU(usdT(t,r), isEst(t)) : '';
  const cell=(c,v)=>'<span class="tc '+c+'">'+(v?esc(v):'<i>–</i>')+'</span>';
  const pc = !o.cols ? '' : cell('c-news', NEWS_S[t.news]||t.news)+(E ? cell('c-x1', t.smt==='SMT a favore'?'a favore':t.smt==='SMT a sfavore'?'a sfavore':'')+cell('c-x2', t.lvn==='Si'?'da LVN':'')+cell('c-num', isFinite(t.max)?fmtN(t.max,1)+' R':'')
    : cell('c-x1', isFinite(t.hold)?hhmm(t.hold):'')+cell('c-x2', t.tp||'')+cell('c-num', usdOn(false)?fmtU(usdT(t,r), isEst(t)):''));
  return (o.cols?'<span class="tc c-ora num">'+esc(when)+'</span>':'')+'<span class="badge '+(o.w?'w':o.l?'l':'')+'">'+esc(t.a)+'</span>'+
    '<span class="tmain"><span class="t1"><span class="tt">'+esc(t.idea||t.dir||'Trade')+'</span>'+(o.tag?'<em class="ftag '+f+'">'+(E?'EOW':'Journal')+'</em>':'')+'</span>'+
    '<span class="t2">'+esc([when, t.dir, NEWS_S[t.news]||t.news].filter(Boolean).join(' · '))+'</span></span>'+(o.cols?cell('c-dir', t.dir):'')+pc+
    '<span class="tres"><b class="'+(t.raw._pending?'mut':sgn(r))+'">'+fmtRc(r, E?0:2)+'</b>'+(sub?'<span>'+sub+'</span>':'')+'</span>'+ic('chev',16,2);
}
function trow(t, m, noDate, open) {
  return '<button type="button" class="trow'+(t.raw._pending?' pend':'')+(isFlash(t)?' new" style="animation-delay:-'+Math.round(performance.now()-S.flashT)+'ms':'')+'" '+(open?'data-open="'+open+':'+(t.row||'')+'"':'data-row="'+(t.row||'')+'"')+'>'+
    tline(t, S.file, { r:m.rOf(t), w:m.isWin(t), l:m.isLoss(t), date:!noDate, cols:!!open||noDate==='cols' })+'</button>';
}
// Elenco dei trade (pagina Trade e fondo dell'Analisi). Regole di disposizione (16/11/2026, l'utente: «disposti in modo
// confusionario soprattutto da PC»):
//  1. una sola direzione di lettura, dall'alto in basso, dal più recente: mai due colonne di giorni affiancate (prima su PC la
//     funzione masonry li metteva su due colonne e l'ordine saltava a zig-zag);
//  2. tre livelli: settimana (intervallo, numero di trade, vinti, R) → giorno (nome e R del giorno) → trade;
//  3. su PC ogni trade è una riga con colonne allineate e intestate una volta per settimana: ora, mercato, setup, direzione, news,
//     poi SMT, LVN e max (EOW) oppure durata, TP e dollari (Journal), e l'esito sempre a destra;
//  4. numeri allineati a destra con cifre tabellari; il colore solo sull'esito; i campi vuoti sono un trattino;
//  5. sul telefono resta la riga compatta di prima (due righe di testo, esito a destra).
function tradeList(ts, m, o) { o=o||{}; const E=S.type==='EOW', wd=d=>GIORNI[d.getDay()].replace(/^./,c=>c.toUpperCase())+' '+d.getDate()+' '+MESI_F[d.getMonth()], yr=new Date().getFullYear();
  const weeks=[]; ts.forEach(t=>{ const wk=weekOf(iso(t.d)); let w=weeks[weeks.length-1]; if (!w || w.wk!==wk) weeks.push(w={ wk, days:[], ts:[] });
    const k=iso(t.d); let d=w.days[w.days.length-1]; if (!d || d.k!==k) w.days.push(d={ k, ts:[] }); d.ts.push(t); w.ts.push(t); });
  const head='<div class="tl-head"><span>Ora</span><span></span><span>Setup</span><span>Direzione</span><span>News</span>'+(E?'<span>SMT</span><span>LVN</span><span>Max</span>':'<span>Durata</span><span>TP</span><span>'+(usdOn(false)?'Dollari':'')+'</span>')+'<span>Esito</span><span></span></div>';
  return weeks.map((w,i)=>{ const a=agg(w.ts,m), d0=pdIso(w.wk);
    return '<div class="tl wide rise" style="--d:'+Math.min(60+i*40,400)+'ms"><div class="tl-wk"><b>Settimana '+wkLbl2(w.wk)+(d0.getFullYear()!==yr?' '+d0.getFullYear():'')+'</b><span>'+a.n+' trade · '+a.w+' vint'+(a.w===1?'o':'i')+'</span><em class="num '+sgn(a.R)+'">'+fmtRc(a.R,E?0:2)+(usdOn()&&!E?'<small>'+fmtU(usdSum(w.ts,m))+'</small>':'')+'</em></div>'+
      '<div class="tl-card">'+head+w.days.map(d=>{ const R=d.ts.reduce((s,t)=>s+m.rOf(t),0);
        return '<div class="tl-day"><span>'+wd(d.ts[0].d)+'</span><b class="num '+sgn(R)+'">'+fmtRc(R,E?0:2)+'</b></div>'+d.ts.map(t=>trow(t,m,'cols',o.open)).join(''); }).join('')+'</div></div>'; }).join(''); }
function renderList() {
  const el=$('v-list'); if (!S.loaded) { el.innerHTML=skeleton(); return; }
  if (S.file==='EOW' && S.revShow) { renderRevShow(); return; }
  const rv = S.file==='EOW' && (revDue() || S.revJust);
  if (rv && !S.revAll && !(revDue() && revState().pause)) { renderReview(); return; }
  const m=curModel(), E=S.type==='EOW', base=filtered(m);
  let ts=base.slice().reverse();
  if (S.lo) ts=ts.filter(t=> S.lo==='Win'?m.isWin(t): S.lo==='Loss'?m.isLoss(t): !m.isWin(t)&&!m.isLoss(t));
  const oo=[{v:'',l:'Tutti'},{v:'Win',l:'Vinti'},{v:'Loss',l:'Persi'}]; if (!E) oo.push({v:'BE',l:'Pareggio'});
  let html='<div class="stat-h rise"><div><h1>'+words('Trade')+'</h1></div><span class="mut num">'+ts.length+' su '+S.rows.length+'</span></div>'+fbar(20);
  if (rv && revDue()) { const v=revState(), p=revPos(v);
    html+='<button type="button" class="card rv-back rise" data-act="rvback">'+ic(v.pause?'pause':'cal',18,2.2)+'<span><b>'+(v.custom?(v.pause?'Backtest in pausa':'Backtest di settimane passate in corso'):v.pause?'Revisione in pausa':'Revisione della settimana in corso')+'</b><em>'+(revStarted(v)?'Riprendi da '+p.a+', '+dayName(p.d).toLowerCase()+' · ':'')+revDone(v)+' / '+revTot()+' giorni</em></span>'+ic('chev',16,2)+'</button>'; }
  if (S.file==='EOW' && !(rv && revDue())) html+='<button type="button" class="card rv-back rise" data-act="rvpick">'+ic('cal',18,2.2)+'<span><b>Backtest di settimane passate</b><em>Scegli le settimane e i mercati da aggiungere all\'EOW</em></span>'+ic('chev',16,2)+'</button>';
  html+='<div class="toolbar rise" style="--d:40ms" data-lf="1">'+oo.map(o=>'<button type="button" class="chip'+(S.lo===o.v?' on':'')+'" data-k="lo" data-v="'+o.v+'">'+o.l+'</button>').join('')+'</div>';
  if (!ts.length) html+=emptyState('Nessun trade', S.rows.length?'Nessun trade con questi filtri.':'Il foglio '+S.file+' è vuoto: inserisci il primo trade.', S.rows.length?null:'Nuovo trade');
  html+=tradeList(ts.slice(0,S.lmore), m);
  if (ts.length>S.lmore) html+='<button type="button" class="tl-more" data-act="more">'+ic('chev',15,2.4)+'<span>Mostra altri '+Math.min(60,ts.length-S.lmore)+' trade</span></button>';
  enter(el, html);
}


// questo file è stato letto tutto: versione (la scrive tools/build.py)
EB_V['pagine.js'] = '2026-12-19.2';
