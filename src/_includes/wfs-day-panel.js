/* The per-day panel on /v3/: same shape as /v2/, but it fills our basket
   rather than Snipcart's cart.
   Step 1 (.tpick) is one choice per group, a radio; step 2 (.tppl) counts the
   kids and adults coming along and stays locked until step 1 is made. Every
   row is still a basket line with a quantity, so the basket and register()
   don't need to know the difference. */
(function(){
  var panel=document.getElementById('tix');
  if(!panel) return;
  var rows=[].slice.call(panel.querySelectorAll('.trow'));
  var picks=rows.filter(function(r){ return r.classList.contains('tpick'); });
  var people=rows.filter(function(r){ return r.classList.contains('tppl'); });
  var pplNote=document.getElementById('tPplNote');
  var sumEl=document.getElementById('tixSum'), goBtn=document.getElementById('tixGo');
  var TITLE=panel.dataset.title, DATE=panel.dataset.date;
  // capacity, teach offers and basket lines are per session; two can share DATE
  var KEY=panel.dataset.key;

  function qtyOf(r){ return parseInt(r.querySelector('.qnum').textContent,10)||0; }
  function setQty(r,n){
    n=Math.max(0,Math.min(r.classList.contains('tpick')?1:30,n));
    r.querySelector('.qnum').textContent=n;
    r.classList.toggle('on', n>0);
    if(r.classList.contains('tpick')) r.setAttribute('aria-checked', n>0?'true':'false');
    var minus=r.querySelector('.qbtn[data-step="-1"]');
    if(minus) minus.disabled=(n===0);
  }
  function picked(){ return picks.filter(function(r){ return qtyOf(r)>0; })[0]||null; }

  /* The teach option asks for something in place of money, so the box appears
     with the first place chosen and the answer is remembered per session. */
  var teachRow=panel.querySelector('.trow[data-pid$="-teach"]');
  var teachBox=document.getElementById('teachBox');
  var teachWhat=document.getElementById('teachWhat');
  var teachMsg=document.getElementById('teachMsg');

  function syncTeach(){
    if(!teachRow||!teachBox) return;
    var want=qtyOf(teachRow)>0;
    teachBox.hidden=!want;
    if(!want && teachMsg) teachMsg.hidden=true;
  }
  if(teachWhat){
    teachWhat.value = (window.wfsGetTeach && window.wfsGetTeach(KEY)) || '';
    teachWhat.addEventListener('input', function(){
      if(window.wfsSetTeach) window.wfsSetTeach(KEY, teachWhat.value);
      if(teachMsg && teachWhat.value.trim()) teachMsg.hidden=true;
    });
  }

  // step 2 opens once step 1 is made; clearing step 1 clears step 2 with it
  function syncPeople(){
    var open=!!picked();
    if(!open) people.forEach(function(r){ setQty(r,0); });
    people.forEach(function(r){ r.classList.toggle('locked', !open); });
    if(pplNote) pplNote.classList.toggle('open', open);
    showCapacity();
  }

  function plural(n, one, many){ return n+' '+(n===1?one:many); }

  function summarise(){
    var p=picked(), kits=0, money=0, n={};
    rows.forEach(function(r){
      var q=qtyOf(r), unit=parseInt(r.dataset.unit,10)||0;
      money+=q*unit;
      if(r.dataset.kind==='kit') kits+=q;
      else if(r.classList.contains('tppl')) n[r.dataset.tier]=q;
    });
    var bits=[];
    if(p){
      var extra=[];
      if(n.kids)   extra.push(plural(n.kids, 'kid', 'kids'));
      if(n.adults) extra.push(plural(n.adults, 'adult', 'adults'));
      bits.push(p.dataset.sub);
      bits.push(extra.length ? 'you + '+extra.join(', ') : 'just you');
    }
    if(kits) bits.push(plural(kits, 'kit', 'kits'));
    sumEl.innerHTML = (p||kits)
      ? '<b>'+bits.join(' · ')+' · '+(money>0?'$'+money:'Free')+'</b><small>Added to your registrations</small>'
      : '<b>Nothing selected</b><small>Choose a registration above</small>';
    goBtn.disabled = !p && !kits;
  }

  /* ---- capacity ----
   * The number here is a hint from session_counts; register() re-checks it
   * atomically at the moment of writing, so a stale page can't overbook.
   */
  var capEl=document.getElementById('tixCap');
  function regRows(){ return rows.filter(function(r){ return r.dataset.kind!=='kit'; }); }
  function regTotal(){ return regRows().reduce(function(n,r){ return n+qtyOf(r); },0); }

  function showCapacity(){
    var left=window.wfsRemaining(KEY);
    if(capEl){
      if(left===null){ capEl.textContent=''; capEl.className='tixcap'; }
      else if(left<=0){ capEl.textContent='This day is full.'; capEl.className='tixcap full'; }
      else if(left<=3){ capEl.textContent='Only '+left+(left===1?' spot':' spots')+' available.'; capEl.className='tixcap low'; }
      else { capEl.textContent=left+(left===1?' spot':' spots')+' available.'; capEl.className='tixcap'; }
    }
    var full=(left!==null && left<=0);
    picks.forEach(function(r){ r.classList.toggle('soldout', full && !qtyOf(r)); });
    people.forEach(function(r){
      r.classList.toggle('soldout', full);
      r.querySelector('.qbtn[data-step="1"]').disabled = full || r.classList.contains('locked');
    });
    return left;
  }
  document.addEventListener('wfs.counts', function(){ showCapacity(); summarise(); });

  function changed(){ syncTeach(); syncPeople(); summarise(); }

  // don't let the page offer more spots than the day has left
  function roomFor(more){
    var left=window.wfsRemaining(KEY);
    if(left!==null && regTotal()+more>left){
      window.wfsToast && window.wfsToast(
        left<=0 ? 'This day is full.' : 'Only '+left+' left for this day.');
      return false;
    }
    return true;
  }

  function choose(r){
    var was=qtyOf(r)>0;
    if(!was && !picked() && !roomFor(1)) return;
    picks.forEach(function(o){ setQty(o, 0); });
    if(!was) setQty(r, 1);
    changed();
  }

  panel.addEventListener('click', function(e){
    var pick=e.target.closest('.tpick');
    if(pick){ if(!e.target.closest('.teachbox')) choose(pick); return; }
    var b=e.target.closest('.qbtn'); if(!b) return;
    var r=b.closest('.trow');
    if(r.classList.contains('locked')) return;
    var step=parseInt(b.dataset.step,10);
    if(step>0 && r.dataset.kind!=='kit' && !roomFor(1)) return;
    setQty(r, qtyOf(r)+step);
    changed();
  });
  panel.addEventListener('keydown', function(e){
    var pick=e.target.closest('.tpick');
    if(pick && (e.key===' ' || e.key==='Enter')){ e.preventDefault(); choose(pick); }
  });

  goBtn.onclick=function(){
    // a teach place with nothing offered is just a free place by another name
    if(teachRow && qtyOf(teachRow)>0 && teachWhat && !teachWhat.value.trim()){
      if(teachMsg) teachMsg.hidden=false;
      teachWhat.focus();
      return;
    }
    // Read every quantity before writing any: each set() announces the basket,
    // and reflect() then redraws the rows from it — so rows not yet written
    // would be zeroed before their turn, and only the first choice would stick.
    var qtys=rows.map(qtyOf);
    rows.forEach(function(r, i){
      window.wfsBasket.set(r.dataset.pid, qtys[i], {
        kind:  r.dataset.kind,
        key:   KEY,
        date:  DATE,
        price: parseInt(r.dataset.unit,10)||0,
        name:  r.dataset.line,
        sub:   r.dataset.sub,
        label: panel.dataset.label,
        href:  location.pathname
      });
    });
    window.wfsOpenBasket();
  };

  // reflect what the basket already holds for this day
  function reflect(){
    var b=window.wfsBasket.read();
    var any=rows.some(function(r){ return (b[r.dataset.pid]||{}).qty>0; });
    if(any) rows.forEach(function(r){ setQty(r, (b[r.dataset.pid]||{}).qty||0); });
    changed();
  }
  document.addEventListener('wfs.basket', reflect);

  rows.forEach(function(r){ setQty(r,0); });
  reflect();

  /* Some days close for booking ahead of time (data-ahead hours before the
     start in data-time, visitor's clock). register() only refuses past dates,
     so this is the page's job. */
  var ahead=+panel.dataset.ahead||0;
  if(ahead){
    var p=DATE.split('-'), m=/^(\d{1,2})(?::(\d\d))?\s*(AM|PM)/i.exec(panel.dataset.time||'');
    var start=new Date(+p[0], +p[1]-1, +p[2], m ? (+m[1]%12)+(/pm/i.test(m[3])?12:0) : 0, m && m[2] ? +m[2] : 0);
    if(Date.now() > start.getTime()-ahead*3600e3){
      rows.forEach(function(r){ setQty(r,0); r.classList.add('soldout'); });
      panel.querySelectorAll('.qbtn').forEach(function(b){ b.disabled=true; });
      picks.forEach(function(r){ r.removeAttribute('tabindex'); });
      panel.style.pointerEvents='none';
      if(capEl){ capEl.textContent='Registration closed: we need '+ahead+' hours’ notice.'; capEl.className='tixcap full'; }
      goBtn.disabled=true;
      sumEl.innerHTML='<b>Registration closed</b><small>Booking closes '+ahead+' hours before the start</small>';
      document.addEventListener('wfs.counts', function(){
        if(capEl){ capEl.textContent='Registration closed: we need '+ahead+' hours’ notice.'; capEl.className='tixcap full'; }
        goBtn.disabled=true;
      });
    }
  }
})();
