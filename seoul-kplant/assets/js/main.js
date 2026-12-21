(function(){
  // 1. Live KST Status Pill
  var C = window.__CLINIC;
  var DAY = ['일','월','화','수','목','금','토'];
  var pad = function(n){ return (n<10?'0':'')+n; };
  var toMin = function(s){ var a=s.split(':'); return +a[0]*60+ +a[1]; };
  var find = function(list,k){ for(var i=0;i<(list||[]).length;i++) if(list[i][0]===k) return list[i][1]; return null; };
  if(C){
    var m = /[?&]now=([0-9T:\-]+)/.exec(location.search);
    var n;
    if(m){ var p=m[1].split(/[-T:]/).map(Number); n={y:p[0],mo:p[1],d:p[2],w:new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay(),min:(p[3]||0)*60+(p[4]||0)}; }
    else { var t=new Date(Date.now()+9*3600e3); n={y:t.getUTCFullYear(),mo:t.getUTCMonth()+1,d:t.getUTCDate(),w:t.getUTCDay(),min:t.getUTCHours()*60+t.getUTCMinutes()}; }
    var ymd = n.y+'-'+pad(n.mo)+'-'+pad(n.d);
    function nextOpen(){
      for(var i=1;i<=14;i++){
        var d=new Date(Date.UTC(n.y,n.mo-1,n.d+i)),w=d.getUTCDay();
        var k=d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
        var h=C.hours.filter(function(x){return x.day===w;})[0];
        if(h && !h.closed && !find(C.holidays,k)) return (i===1?'내일':(d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+DAY[w]+')')+' '+h.open+' 진료';
      }
      return '';
    }
    function calc(){
      var hol=find(C.holidays,ymd);
      if(hol) return ['is-closed', hol+' 휴진 · '+nextOpen()];
      var h=C.hours.filter(function(x){return x.day===n.w;})[0];
      if(!h || h.closed) return ['is-closed', '오늘 휴진 · '+nextOpen()];
      var o=toMin(h.open),c=toMin(h.close);
      if(n.min<o) return ['is-closed', '진료 전 · '+h.open+' 시작'];
      if(n.min>=c) return ['is-closed', '진료 종료 · '+nextOpen()];
      if(h.lunch && n.min>=toMin(h.lunch[0]) && n.min<toMin(h.lunch[1])) return ['is-closed', '점심 '+h.lunch[0]+'~'+h.lunch[1]];
      return ['is-open', '진료 중 · '+h.close+'까지'];
    }
    var pill=document.getElementById('status-pill');
    if(pill){ var st=calc(); pill.className='bnf-status-pill '+st[0]; pill.querySelector('.st-txt').textContent=st[1]; }
    document.querySelectorAll('.hours tr[data-day="'+n.w+'"]').forEach(function(r){ r.classList.add('is-today'); });
  }

  // 2. Hero Carousel
  var slides = document.querySelectorAll('.bnf-slide');
  var hTitles = window.__HERO_SLIDES || [];
  var hIdx = 0;
  function showHero(i){
    if(!slides.length) return;
    hIdx = (i + slides.length) % slides.length;
    slides.forEach(function(s, k){ s.classList.toggle('is-active', k === hIdx); });
    var cnt = document.getElementById('hero-cnt');
    if(cnt) cnt.textContent = (hIdx + 1) + ' / ' + slides.length;
    if(hTitles[hIdx]){
      var h1 = document.getElementById('hero-h1');
      var ld = document.getElementById('hero-lead');
      if(h1) h1.innerHTML = hTitles[hIdx].h1;
      if(ld) ld.textContent = hTitles[hIdx].lead;
    }
  }
  var hp = document.getElementById('hero-prev'), hn = document.getElementById('hero-next');
  if(hp) hp.addEventListener('click', function(){ showHero(hIdx - 1); });
  if(hn) hn.addEventListener('click', function(){ showHero(hIdx + 1); });
  if(slides.length > 1) setInterval(function(){ showHero(hIdx + 1); }, 8500);

  // 3. Space Tabs
  var spTabs = document.querySelectorAll('[data-space-tab]');
  var spData = window.__SPACES || [];
  spTabs.forEach(function(btn, idx){
    btn.addEventListener('click', function(){
      spTabs.forEach(function(b, k){ b.setAttribute('aria-selected', k === idx ? 'true' : 'false'); });
      var d = spData[idx]; if(!d) return;
      var img = document.getElementById('space-img');
      var ttl = document.getElementById('space-title');
      var desc = document.getElementById('space-desc');
      if(img){ img.src = d.img; img.alt = d.label; }
      if(ttl) ttl.textContent = d.label;
      if(desc) desc.textContent = d.desc;
    });
  });

  // 4. Equipment Slider
  var eqData = window.__EQUIPMENT || [];
  var eqIdx = 0;
  var eqDots = document.querySelectorAll('[data-eq-dot]');
  function showEq(i){
    if(!eqData.length) return;
    eqIdx = (i + eqData.length) % eqData.length;
    var d = eqData[eqIdx];
    var img = document.getElementById('eq-img'), tag = document.getElementById('eq-tag'), ttl = document.getElementById('eq-title'), desc = document.getElementById('eq-desc');
    if(img){ img.src = d.img; img.alt = d.name; }
    if(tag) tag.textContent = d.tag;
    if(ttl) ttl.textContent = d.name;
    if(desc) desc.textContent = d.desc;
    eqDots.forEach(function(dot, k){ dot.setAttribute('aria-selected', k === eqIdx ? 'true' : 'false'); });
  }
  var ep = document.getElementById('eq-prev'), en = document.getElementById('eq-next');
  if(ep) ep.addEventListener('click', function(){ showEq(eqIdx - 1); });
  if(en) en.addEventListener('click', function(){ showEq(eqIdx + 1); });
  eqDots.forEach(function(dot, k){ dot.addEventListener('click', function(){ showEq(k); }); });

  // 5. Scroll to Top
  var topBtn = document.getElementById('bnf-top');
  if(topBtn) topBtn.addEventListener('click', function(){ window.scrollTo({ top: 0, behavior: 'smooth' }); });

  // 5. Mobile Drawer
  var mb = document.querySelector('.bnf-menu-btn'), dr = document.getElementById('bnf-drawer');
  if(mb && dr){
    mb.addEventListener('click', function(){ dr.hidden = false; });
    dr.querySelector('.bnf-drawer-close').addEventListener('click', function(){ dr.hidden = true; });
    dr.addEventListener('click', function(e){ if(e.target.closest('a')) dr.hidden = true; });
  }

  // 6. Fees Search & Filter
  var app = document.querySelector('[data-fees]');
  if(app){
    var q = app.querySelector('#fees-query'), tabs = app.querySelectorAll('.fees-tabs button'), groups = app.querySelectorAll('.fee-group'), countEl = app.querySelector('#fees-count');
    var cat = 'ALL';
    function applyFees(){
      var term = (q ? q.value : '').trim().toLowerCase(), shown = 0;
      groups.forEach(function(g){
        var cm = cat === 'ALL' || g.getAttribute('data-cat') === cat, gs = 0;
        g.querySelectorAll('.fee-row').forEach(function(r){
          var hit = cm && (!term || r.textContent.toLowerCase().indexOf(term) >= 0);
          r.hidden = !hit; if(hit){ gs++; shown++; }
        });
        g.hidden = gs === 0;
      });
      if(countEl) countEl.textContent = '표시 중 ' + shown + '개 항목';
    }
    tabs.forEach(function(tb){ tb.addEventListener('click', function(){ cat = tb.getAttribute('data-cat'); tabs.forEach(function(x){ x.setAttribute('aria-pressed', x===tb?'true':'false'); }); applyFees(); }); });
    if(q) q.addEventListener('input', applyFees);
    var pr = app.querySelector('#fees-print'); if(pr) pr.addEventListener('click', function(){ window.print(); });
  }
})();
