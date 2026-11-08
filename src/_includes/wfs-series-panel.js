/* The series sign-up page: the same job as wfs-day-panel.js, but for several
   dates at once. Steps 1 (one registration type, a radio) and 2 (kids and
   adults coming along) are chosen once in #seriesChoose and apply to every
   date ticked in step 3. Each date carries hidden per-type rows (.tcarrier)
   with its own ids and prices, so the basket still gets one line per date and
   type and each date is checked against its own capacity. */
(function(){
  var box=document.getElementById('seriesChoose');
  if(!box) return;
  var UNIT=window.WFS_SERIES_UNIT||'day';   // e.g. "Friday", set by series.njk
  var picks=[].slice.call(box.querySelectorAll('.tpick'));
  var people=[].slice.call(box.querySelectorAll('.tppl'));
  var dates=[].slice.call(box.querySelectorAll('.tdate'));
  var pplNote=document.getElementById('tPplNote');
  var sumEl=document.getElementById('tixSum'), goBtn=document.getElementById('tixGo');
  var teachBox=document.getElementById('teachBox');
  var teachWhat=document.getElementById('teachWhat');
  var teachMsg=document.getElementById('teachMsg');

  var tier=null;                       // the step-1 choice, e.g. "standard"
  var count={kids:0, adults:0};        // step 2
  function party(){ return 1+count.kids+count.adults; }
  function checkOf(d){ return d.querySelector('.tdcheck'); }
  function ticked(){ return dates.filter(function(d){ return checkOf(d).checked; }); }
  function carrier(d, t){ return d.querySelector('.tcarrier[data-tier="'+t+'"]'); }
  function carriers(d){ return [].slice.call(d.querySelectorAll('.tcarrier')); }

  // A date that has passed keeps its heading but can't be chosen.
  dates.forEach(function(d){
    if(window.wfsIsPast && window.wfsIsPast(d.dataset.date)){
      d.classList.add('past');
      checkOf(d).disabled=true;
      d.querySelector('.tixcap').textContent='This '+UNIT+' has passed.';
    }
  });
  dates=dates.filter(function(d){ return !d.classList.contains('past'); });

  if(teachWhat){
    // pre-fill from whatever was offered for any of these dates before
    dates.some(function(d){
      var t=window.wfsGetTeach && window.wfsGetTeach(d.dataset.key);
      if(t){ teachWhat.value=t; return true; }
    });
    teachWhat.addEventListener('input', function(){
      if(teachMsg && teachWhat.value.trim()) teachMsg.hidden=true;
    });
  }

  function draw(){
    picks.forEach(function(r){
      var on=(r.dataset.tier===tier);
      r.classList.toggle('on', on);
      r.setAttribute('aria-checked', on?'true':'false');
    });
    if(!tier) count={kids:0, adults:0};
    people.forEach(function(r){
      var n=count[r.dataset.tier]||0;
      r.querySelector('.qnum').textContent=n;
      r.classList.toggle('on', n>0);
      r.classList.toggle('locked', !tier);
      r.querySelector('.qbtn[data-step="-1"]').disabled=(!tier || n===0);
      r.querySelector('.qbtn[data-step="1"]').disabled=!tier;
    });
    if(pplNote) pplNote.classList.toggle('open', !!tier);
    if(teachBox){
      teachBox.hidden=(tier!=='teach');
      if(tier!=='teach' && teachMsg) teachMsg.hidden=true;
    }
    dates.forEach(function(d){ d.classList.toggle('on', checkOf(d).checked); });
    summarise();
  }

  function plural(n, one, many){ return n+' '+(n===1?one:many); }

  function summarise(){
    var ds=ticked(), money=0;
    if(tier) ds.forEach(function(d){
      var c=carrier(d, tier); money+=c ? (parseInt(c.dataset.unit,10)||0) : 0;
    });
    var ready=!!tier && ds.length>0;
    if(ready){
      var extra=[];
      if(count.kids)   extra.push(plural(count.kids, 'kid', 'kids'));
      if(count.adults) extra.push(plural(count.adults, 'adult', 'adults'));
      var sub=box.querySelector('.tpick[data-tier="'+tier+'"]').dataset.sub;
      sumEl.innerHTML='<b>'+sub+' · '+(extra.length?'you + '+extra.join(', '):'just you')+' · '
        +plural(ds.length, UNIT, UNIT+'s')+' · '+(money>0?'$'+money:'Free')+'</b><small>Added to your registrations</small>';
    } else {
      sumEl.innerHTML='<b>Nothing selected</b><small>'
        +(tier ? 'Choose the '+UNIT+'s you’d like to come to' : 'Choose a registration above')+'</small>';
    }
    goBtn.disabled=!ready;
  }

  // capacity is per session (data-key); register() re-checks it atomically, this is a hint
  function showCapacity(){
    dates.forEach(function(d){
      var left=window.wfsRemaining(d.dataset.key), cap=d.querySelector('.tixcap');
      if(left===null){ cap.textContent=''; cap.className='tixcap'; return; }
      if(left<=0){ cap.textContent='Full'; cap.className='tixcap full'; }
      else if(left<=3){ cap.textContent='Only '+left+' left'; cap.className='tixcap low'; }
      else { cap.textContent=left+' spots'; cap.className='tixcap'; }
      var full=left<=0 && !checkOf(d).checked;
      d.classList.toggle('soldout', full);
      checkOf(d).disabled=full;
    });
  }
  document.addEventListener('wfs.counts', function(){ showCapacity(); summarise(); });

  // would a group of n fit on every date in ds? names the first that wouldn't
  function fits(ds, n){
    for(var i=0;i<ds.length;i++){
      var left=window.wfsRemaining(ds[i].dataset.key);
      if(left!==null && n>left){
        window.wfsToast && window.wfsToast(left<=0
          ? ds[i].querySelector('b').textContent+' is full.'
          : 'Only '+left+' left on '+ds[i].querySelector('b').textContent+'.');
        return false;
      }
    }
    return true;
  }

  function choose(r){
    tier = (tier===r.dataset.tier) ? null : r.dataset.tier;
    if(tier) ticked().forEach(function(d){
      // a date can lack a type (free-only days have no paid ones)
      if(!carrier(d, tier)){ checkOf(d).checked=false; }
    });
    draw();
  }

  box.addEventListener('click', function(e){
    var pick=e.target.closest('.tpick');
    if(pick){ choose(pick); return; }
    var b=e.target.closest('.qbtn'); if(!b) return;
    var r=b.closest('.trow');
    if(!tier) return;
    var step=parseInt(b.dataset.step,10), t=r.dataset.tier;
    if(step>0 && !fits(ticked(), party()+1)) return;
    count[t]=Math.max(0, Math.min(9, (count[t]||0)+step));
    draw();
  });
  box.addEventListener('keydown', function(e){
    var pick=e.target.closest('.tpick');
    if(pick && (e.key===' ' || e.key==='Enter')){ e.preventDefault(); choose(pick); }
  });
  box.addEventListener('change', function(e){
    var cb=e.target.closest('.tdcheck'); if(!cb) return;
    var d=cb.closest('.tdate');
    if(cb.checked){
      if(tier && !carrier(d, tier)){
        cb.checked=false;
        window.wfsToast && window.wfsToast('That registration type isn’t offered on '+d.querySelector('b').textContent+'.');
      } else if(!fits([d], party())){
        cb.checked=false;
      }
    }
    draw();
  });

  goBtn.onclick=function(){
    if(tier==='teach' && teachWhat && !teachWhat.value.trim()){
      if(teachMsg) teachMsg.hidden=false;
      teachWhat.focus();
      return;
    }
    // Work out every quantity before writing any: each set() announces the
    // basket, and reflect() then redraws from it — so lines not yet written
    // would be read back as zero before their turn.
    var plan=dates.map(function(d){
      var on=checkOf(d).checked;
      return carriers(d).map(function(c){
        if(!on) return 0;
        if(c.dataset.tier===tier) return 1;
        return count[c.dataset.tier]||0;   // kids / adults; other types 0
      });
    });
    dates.forEach(function(d, di){
      var key=d.dataset.key;
      if(tier==='teach' && checkOf(d).checked && teachWhat && window.wfsSetTeach){
        window.wfsSetTeach(key, teachWhat.value);
      }
      carriers(d).forEach(function(c, ci){
        window.wfsBasket.set(c.dataset.pid, plan[di][ci], {
          kind:  c.dataset.kind,
          key:   key,
          date:  d.dataset.date,
          price: parseInt(c.dataset.unit,10)||0,
          name:  c.dataset.line,
          sub:   c.dataset.sub,
          label: d.dataset.label,
          href:  location.pathname
        });
      });
    });
    window.wfsOpenBasket();
  };

  // reflect what the basket already holds for these dates: the first date found
  // with a registration sets steps 1 and 2, and every such date is ticked
  function reflect(){
    var b=window.wfsBasket.read(), seen=false;
    dates.forEach(function(d){
      var main=null, n={kids:0, adults:0};
      carriers(d).forEach(function(c){
        var q=(b[c.dataset.pid]||{}).qty||0;
        if(!q) return;
        if(c.dataset.tier in n) n[c.dataset.tier]=q; else main=c.dataset.tier;
      });
      checkOf(d).checked=!!main;
      if(main && !seen){ seen=true; tier=main; count=n; }
    });
    showCapacity();
    draw();
  }
  document.addEventListener('wfs.basket', reflect);

  showCapacity();
  reflect();
})();
