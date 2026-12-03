/* The series sign-up page: the same job as wfs-day-panel.js, but for several
   dates at once. Steps 1 (one registration type, a radio) and 2 (kids and
   adults coming along) are chosen once in #seriesChoose and apply to every
   date ticked in step 3. Each date carries hidden per-type rows (.tcarrier)
   with its own ids and prices, so the basket still gets one line per date and
   type and each date is checked against its own capacity.

   Two optional extras, from the series config (window.WFS_SERIES):
   - calendar: step 3 is drawn as month grids with shortcut buttons ("Every
     Mon", "All of November"). The .tdate rows stay the source of truth; the
     calendar only ticks and reads their checkboxes.
   - single: one date per registration. Ticking a date unticks the others,
     and the calendar has no shortcut buttons.
   - cap (monthCap): per type, the most a group pays for one calendar month.
     Once a month's days would cost at least that, those days go in the basket
     as $0 "-pass" lines and the money goes on one month line
     ("pass-SLUG-YYYY-MM-TYPE"), which has its own Snipcart product. */
(function(){
  var box=document.getElementById('seriesChoose');
  if(!box) return;
  var UNIT=window.WFS_SERIES_UNIT||'day';   // e.g. "Friday", set by series.njk
  var CFG=window.WFS_SERIES||{};
  var CAP=CFG.cap||{};
  // the month price for month m ("2026-11") and type t; a month can override
  function capOf(m, t){ return ((CFG.capFor||{})[m] || CAP)[t] || null; }
  var picks=[].slice.call(box.querySelectorAll('.tpick'));
  var people=[].slice.call(box.querySelectorAll('.tppl'));
  var dates=[].slice.call(box.querySelectorAll('.tdate'));
  var pplNote=document.getElementById('tPplNote');
  var sumEl=document.getElementById('tixSum'), goBtn=document.getElementById('tixGo');
  var teachBox=document.getElementById('teachBox');
  var teachWhat=document.getElementById('teachWhat');
  var teachMsg=document.getElementById('teachMsg');
  var cal=document.getElementById('tCal');

  var tier=null;                       // the step-1 choice, e.g. "standard"
  var count={kids:0, adults:0};        // step 2
  function party(){ return 1+count.kids+count.adults; }
  function checkOf(d){ return d.querySelector('.tdcheck'); }
  // single mode: d is now the only ticked date
  function only(d){
    if(!CFG.single) return;
    dates.forEach(function(x){ if(x!==d) checkOf(x).checked=false; });
  }
  function ticked(){ return dates.filter(function(d){ return checkOf(d).checked; }); }
  function carrier(d, t){ return d.querySelector('.tcarrier[data-tier="'+t+'"]'); }
  function carriers(d){ return [].slice.call(d.querySelectorAll('.tcarrier')); }
  function nameOf(d){ return d.querySelector('b').textContent; }

  var MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
  var WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  function ym(d){ return d.dataset.date.slice(0,7); }
  function monthName(m){ return MONTHS[parseInt(m.slice(5,7),10)-1]; }
  function dow(d){ var p=d.dataset.date.split('-'); return new Date(Date.UTC(+p[0],+p[1]-1,+p[2])).getUTCDay(); }

  /* Registration closes aheadHours before a day starts ("10 AM to 12 PM" ->
     10:00 on its date, visitor's clock). The page enforces it; register()
     itself only refuses dates already past. */
  function startOf(d){
    var p=d.dataset.date.split('-'), m=/^(\d{1,2})(?::(\d\d))?\s*(AM|PM)/i.exec(d.dataset.time||'');
    var h=m ? (+m[1]%12)+(/pm/i.test(m[3])?12:0) : 0, mi=m && m[2] ? +m[2] : 0;
    return new Date(+p[0], +p[1]-1, +p[2], h, mi);
  }
  function closed(d){
    return !!CFG.aheadHours && Date.now() > startOf(d).getTime()-CFG.aheadHours*3600e3;
  }

  // A date that has passed, or closed for booking, keeps its heading but can't be chosen.
  dates.forEach(function(d){
    var past=window.wfsIsPast && window.wfsIsPast(d.dataset.date);
    if(past || closed(d)){
      d.classList.add('past');
      if(!past) d.classList.add('closed');
      checkOf(d).disabled=true;
      d.querySelector('.tixcap').textContent = past ? 'This '+UNIT+' has passed.' : 'Registration closed';
    }
  });
  var allDates=dates;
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

  /* ---- money: per day, capped per month ---- */
  function unitOf(d, t){ var c=carrier(d, t); return c ? (parseInt(c.dataset.unit,10)||0) : 0; }
  // {ym: {days:[...], full:$, cap:$|null, capped:bool, pay:$}} for the ticked dates
  function months(){
    var out={};
    if(!tier) return out;
    ticked().forEach(function(d){
      var m=ym(d);
      (out[m]=out[m]||{days:[], full:0}).days.push(d);
      out[m].full+=unitOf(d, tier);
    });
    Object.keys(out).forEach(function(m){
      var o=out[m], cap=capOf(m, tier);
      o.cap = cap ? cap : null;
      o.capped = !!cap && o.full>=cap && !!carrier(o.days[0], 'pass');
      o.pay = o.capped ? cap : o.full;
    });
    return out;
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
    drawCal();
    summarise();
  }

  function plural(n, one, many){ return n+' '+(n===1?one:many); }

  function summarise(){
    var ds=ticked(), ms=months(), money=0, capNote=[];
    Object.keys(ms).sort().forEach(function(m){
      var o=ms[m]; money+=o.pay;
      if(o.capped && o.full>o.pay) capNote.push(monthName(m)+': $'+o.full+' → $'+o.pay+' month price');
      else if(o.capped) capNote.push(monthName(m)+' at the month price');
      else if(o.cap && o.full>0) capNote.push('$'+(o.cap-o.full)+' more in '+monthName(m)+' and it caps at $'+o.cap);
    });
    var ready=!!tier && ds.length>0;
    if(ready){
      var extra=[];
      if(count.kids)   extra.push(plural(count.kids, 'kid', 'kids'));
      if(count.adults) extra.push(plural(count.adults, 'adult', 'adults'));
      var sub=box.querySelector('.tpick[data-tier="'+tier+'"]').dataset.sub;
      sumEl.innerHTML='<b>'+sub+' · '+(extra.length?'you + '+extra.join(', '):'just you')+' · '
        +plural(ds.length, UNIT, UNIT+'s')+' · '+(money>0?'$'+money:'Free')+'</b><small>'
        +(capNote.length ? capNote.join(' · ') : 'Added to your registrations')+'</small>';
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
      d.dataset.left = (left===null ? '' : left);
      if(left===null){ cap.textContent=''; cap.className='tixcap'; return; }
      if(left<=0){ cap.textContent='Full'; cap.className='tixcap full'; }
      else if(left<=3){ cap.textContent='Only '+left+' left'; cap.className='tixcap low'; }
      else { cap.textContent=left+' spots'; cap.className='tixcap'; }
      var full=left<=0 && !checkOf(d).checked;
      d.classList.toggle('soldout', full);
      checkOf(d).disabled=full;
    });
    drawCal();
  }
  document.addEventListener('wfs.counts', function(){ showCapacity(); summarise(); });

  // would a group of n fit on every date in ds? names the first that wouldn't
  function fits(ds, n, quiet){
    for(var i=0;i<ds.length;i++){
      var left=window.wfsRemaining(ds[i].dataset.key);
      if(left!==null && n>left){
        if(!quiet) window.wfsToast && window.wfsToast(left<=0
          ? nameOf(ds[i])+' is full.'
          : 'Only '+left+' left on '+nameOf(ds[i])+'.');
        return false;
      }
    }
    return true;
  }
  // can this date be ticked right now? (quiet: for the shortcut buttons)
  function tickable(d, quiet){
    if(checkOf(d).disabled) return false;
    if(tier && !carrier(d, tier)){
      if(!quiet) window.wfsToast && window.wfsToast('That registration type isn’t offered on '+nameOf(d)+'.');
      return false;
    }
    return fits([d], party(), quiet);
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
    var day=e.target.closest('.tcday[data-key]');
    if(day){ toggleDay(day.dataset.key); return; }
    var sc=e.target.closest('.tcshort');
    if(sc){ shortcut(sc); return; }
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
    if(cb.checked && !tickable(d)) cb.checked=false;
    if(cb.checked) only(d);
    draw();
  });

  /* ---- calendar ---- */
  function byKey(k){ return dates.filter(function(d){ return d.dataset.key===k; })[0]; }
  function toggleDay(k){
    var d=byKey(k); if(!d) return;
    var cb=checkOf(d);
    if(!cb.checked && !tickable(d)) return;
    cb.checked=!cb.checked;
    if(cb.checked) only(d);
    draw();
  }
  // a shortcut ticks every open date it covers; pressed again, it unticks them
  function shortcut(btn){
    var m=btn.dataset.month, wd=btn.dataset.dow;
    var set=dates.filter(function(d){
      return ym(d)===m && (wd==null || wd==='' || dow(d)===+wd);
    });
    var allOn=set.length && set.every(function(d){ return checkOf(d).checked; });
    var skipped=[];
    set.forEach(function(d){
      if(allOn){ checkOf(d).checked=false; return; }
      if(checkOf(d).checked) return;
      if(tickable(d, true)) checkOf(d).checked=true; else skipped.push(nameOf(d));
    });
    if(skipped.length) window.wfsToast && window.wfsToast('Skipped (full): '+skipped.join(', '));
    draw();
  }

  function drawCal(){
    if(!cal || !CFG.calendar) return;
    cal.hidden=false;
    document.getElementById('tDates').hidden=true;
    var ms={};
    allDates.forEach(function(d){ (ms[ym(d)]=ms[ym(d)]||[]).push(d); });
    var ss=months();
    var html='';
    Object.keys(ms).sort().forEach(function(m){
      var ds=ms[m], open=ds.filter(function(d){ return !d.classList.contains('past'); });
      var y=+m.slice(0,4), mo=+m.slice(5,7)-1;
      var first=new Date(Date.UTC(y,mo,1)).getUTCDay();          // 0 = Sunday
      var lead=(first+6)%7;                                      // Monday-first grid
      var len=new Date(Date.UTC(y,mo+1,0)).getUTCDate();
      var at={}; ds.forEach(function(d){ at[+d.dataset.date.slice(8,10)]=d; });
      var o=ss[m];
      html+='<div class="tcmonth"><div class="tcmhead"><b>'+monthName(m)+'</b>';
      if(o && o.capped) html+='<span class="tccap on">Month price ✓</span>';
      else if(capOf(m, tier)) html+='<span class="tccap">Month price $'+capOf(m, tier)+'</span>';
      html+='</div>';
      if(open.length && !CFG.single){
        // one shortcut per weekday this program meets, then the whole month
        var wds={}; open.forEach(function(d){ wds[dow(d)]=1; });
        html+='<div class="tcshorts">';
        [1,2,3,4,5,6,0].forEach(function(w){
          if(wds[w]) html+='<button type="button" class="tcshort" data-month="'+m+'" data-dow="'+w+'">Every '+WD[w]+'</button>';
        });
        html+='<button type="button" class="tcshort all" data-month="'+m+'" data-dow="">All of '+monthName(m)+'</button></div>';
      }
      html+='<div class="tcgrid">';
      ['M','T','W','T','F','S','S'].forEach(function(h){ html+='<div class="tch">'+h+'</div>'; });
      for(var i=0;i<lead;i++) html+='<div class="tcblank"></div>';
      for(var n=1;n<=len;n++){
        var d=at[n];
        if(!d){ html+='<div class="tcnum">'+n+'</div>'; continue; }
        var past=d.classList.contains('past'), on=checkOf(d).checked;
        var left=d.dataset.left, full=(left!=='' && left!=null && +left<=0 && !on);
        var cls='tcday'+(on?' on':'')+(past?' past':'')+(full?' full':'');
        var note = d.classList.contains('closed') ? 'closed' : past ? 'past' : full ? 'full' : (left!=='' && left!=null && +left<=3) ? left+' left' : '';
        html+='<button type="button" class="'+cls+'"'+(past||full?' disabled':' data-key="'+d.dataset.key+'"')
          +' aria-pressed="'+(on?'true':'false')+'" title="'+esc(nameOf(d)+(d.dataset.focus?' — '+d.dataset.focus:''))+'">'
          +'<span class="tcn">'+n+'</span>'
          +'<span class="tct">'+esc(shortTime(d.dataset.time))+'</span>'
          +(d.dataset.focus?'<span class="tcf">'+esc(d.dataset.focus)+'</span>':'')
          +(note?'<span class="tcl">'+note+'</span>':'')
          +'</button>';
      }
      html+='</div>';
      // the chosen days' focus, spelled out (the squares are too small on a phone)
      var on=ds.filter(function(d){ return checkOf(d).checked; });
      if(on.length) html+='<ul class="tclist">'+on.map(function(d){
        return '<li><b>'+esc(nameOf(d))+'</b> · '+esc(d.dataset.time||'')+(d.dataset.focus?' · '+esc(d.dataset.focus):'')+'</li>';
      }).join('')+'</ul>';
      html+='</div>';
    });
    cal.innerHTML=html;
  }
  // "10 AM to 12 PM" -> "10am–12pm", small enough for a calendar square
  function shortTime(t){ return String(t||'').replace(' to ','–').replace(/ AM/g,'am').replace(/ PM/g,'pm'); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  /* ---- into the basket ---- */
  function passId(m, t){ return 'pass-'+CFG.slug+'-'+m+'-'+t; }

  goBtn.onclick=function(){
    if(tier==='teach' && teachWhat && !teachWhat.value.trim()){
      if(teachMsg) teachMsg.hidden=false;
      teachWhat.focus();
      return;
    }
    var ms=months();
    // Work out every quantity before writing any: each set() announces the
    // basket, and reflect() then redraws from it — so lines not yet written
    // would be read back as zero before their turn.
    var plan=dates.map(function(d){
      var on=checkOf(d).checked, capped=on && ms[ym(d)] && ms[ym(d)].capped;
      return carriers(d).map(function(c){
        if(!on) return 0;
        var t=c.dataset.tier;
        if(t==='pass') return capped ? 1 : 0;
        if(t===tier) return capped ? 0 : 1;
        return count[t]||0;   // kids / adults; other types 0
      });
    });
    // month lines: one per capped month, none for the rest
    var passes=[];
    var monthsHere={}; allDates.forEach(function(d){ monthsHere[ym(d)]=d; });
    Object.keys(monthsHere).forEach(function(m){
      Object.keys(CAP).forEach(function(t){
        var on=!!(ms[m] && ms[m].capped && t===tier);
        passes.push({id:passId(m,t), qty:on?1:0, m:m, t:t, price:capOf(m,t), first:(ms[m]||{days:[monthsHere[m]]}).days[0]});
      });
    });
    passes.forEach(function(p){
      window.wfsBasket.set(p.id, p.qty, {
        kind:  'pass',
        key:   null,
        date:  p.first.dataset.date,
        price: p.price,
        name:  CFG.title+' · '+monthName(p.m),
        sub:   'Month price · every '+UNIT+' you chose in '+monthName(p.m),
        month: p.m,
        href:  location.pathname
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
          href:  location.pathname,
          // a $0 day under a month line: removing that line removes these too
          pass:  c.dataset.tier==='pass' ? passId(ym(d), tier) : undefined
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
        if(c.dataset.tier in n) n[c.dataset.tier]=q;
        else if(c.dataset.tier==='pass'){
          // the type is on the month line that covers this day
          var t=Object.keys(CAP).filter(function(t){ return (b[passId(ym(d),t)]||{}).qty>0; })[0];
          main=t||'pass';
        }
        else main=c.dataset.tier;
      });
      checkOf(d).checked=!!main;
      if(main && main!=='pass' && !seen){ seen=true; tier=main; count=n; }
    });
    showCapacity();
    draw();
  }
  document.addEventListener('wfs.basket', reflect);

  showCapacity();
  reflect();

  // a date chip on the homepage links here as #d-KEY: start with that day ticked
  var want=/^#d-(.+)$/.exec(location.hash||'');
  if(want){
    var d=byKey(want[1]);
    if(d && !checkOf(d).checked && tickable(d, true)){ checkOf(d).checked=true; only(d); draw(); }
    box.scrollIntoView({block:'start'});
  }
})();
