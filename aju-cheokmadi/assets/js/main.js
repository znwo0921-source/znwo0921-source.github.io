(function(){
  // Live KST status
  var C = window.__CLINIC, DAY=['일','월','화','수','목','금','토'];
  var pad=function(n){return(n<10?'0':'')+n;}, toMin=function(s){var a=s.split(':');return +a[0]*60+ +a[1];};
  var find=function(l,k){for(var i=0;i<(l||[]).length;i++)if(l[i][0]===k)return l[i][1];return null;};
  if(C){
    var m=/[?&]now=([0-9T:\-]+)/.exec(location.search), n;
    if(m){var p=m[1].split(/[-T:]/).map(Number);n={y:p[0],mo:p[1],d:p[2],w:new Date(Date.UTC(p[0],p[1]-1,p[2])).getUTCDay(),min:(p[3]||0)*60+(p[4]||0)};}
    else{var t=new Date(Date.now()+9*3600e3);n={y:t.getUTCFullYear(),mo:t.getUTCMonth()+1,d:t.getUTCDate(),w:t.getUTCDay(),min:t.getUTCHours()*60+t.getUTCMinutes()};}
    var ymd=n.y+'-'+pad(n.mo)+'-'+pad(n.d);
    function nextOpen(){
      for(var i=1;i<=14;i++){
        var d=new Date(Date.UTC(n.y,n.mo-1,n.d+i)),w=d.getUTCDay();
        var k=d.getUTCFullYear()+'-'+pad(d.getUTCMonth()+1)+'-'+pad(d.getUTCDate());
        var h=C.hours.filter(function(x){return x.day===w;})[0];
        if(h&&!h.closed&&!find(C.holidays,k))return(i===1?'내일':(d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+DAY[w]+')')+' '+h.open;
      }return '';
    }
    function calc(){
      var hol=find(C.holidays,ymd); if(hol)return['is-closed',hol+' 휴진'];
      var h=C.hours.filter(function(x){return x.day===n.w;})[0];
      if(!h||h.closed)return['is-closed','오늘 휴진 · '+nextOpen()];
      var o=toMin(h.open),c=toMin(h.close);
      if(n.min<o)return['is-closed','진료 전 · '+h.open+' 시작'];
      if(n.min>=c)return['is-closed','진료 종료 · '+nextOpen()+' 진료'];
      if(h.lunch&&n.min>=toMin(h.lunch[0])&&n.min<toMin(h.lunch[1]))return['is-closed','점심 '+h.lunch[0]+'~'+h.lunch[1]];
      return['is-open','진료 중 · '+h.close+'까지'];
    }
    var el=document.getElementById('gc-status');
    if(el){var s=calc();el.className='gc-status '+s[0];el.querySelector('.st-txt').textContent=s[1];}
    document.querySelectorAll('.hours tr[data-day="'+n.w+'"]').forEach(function(r){r.classList.add('is-today');});
  }

  // Header scroll
  var hd=document.querySelector('.gc-header');
  function onSc(){hd&&hd.classList.toggle('is-scrolled',window.scrollY>40);}
  window.addEventListener('scroll',onSc,{passive:true}); onSc();

  // Clinic carousel rotation
  var cData = window.__CAROUSEL || [], cStart = 0;
  function renderCarousel(){
    var track = document.getElementById('gc-track'); if(!track || !cData.length) return;
    var html = '';
    for(var i=0;i<3;i++){
      var it = cData[(cStart + i) % cData.length];
      html += '<a class="gc-clinic-card" href="'+it.href+'"><img src="'+it.img+'" alt="'+it.title+'"><div class="gc-clinic-card-body"><h3>'+it.title+'</h3><p>'+it.desc+'</p><span class="go">자세히 보기 →</span></div></a>';
    }
    track.innerHTML = html;
  }
  var cp=document.getElementById('gc-prev'), cn=document.getElementById('gc-next');
  if(cp) cp.addEventListener('click', function(){ cStart=(cStart-1+cData.length)%cData.length; renderCarousel(); });
  if(cn) cn.addEventListener('click', function(){ cStart=(cStart+1)%cData.length; renderCarousel(); });

  // 5-Tab Specialty Switcher
  document.querySelectorAll('[data-gc-tab]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var id = btn.getAttribute('data-gc-tab');
      document.querySelectorAll('[data-gc-tab]').forEach(function(b){ b.setAttribute('aria-selected', b===btn?'true':'false'); });
      document.querySelectorAll('.gc-tab-panel').forEach(function(p){ p.classList.toggle('is-active', p.id === id); });
    });
  });

  // YouTube inline embed on http(s) / safe direct open on file://
  document.querySelectorAll('[data-yt-id]').forEach(function(el){
    el.addEventListener('click', function(e){
      if(location.protocol === 'http:' || location.protocol === 'https:'){
        e.preventDefault();
        var id = el.getAttribute('data-yt-id');
        el.innerHTML = '<iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1" title="YouTube video" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%"></iframe>';
      }
    });
  });

  // Top scroll button
  var topBtn=document.getElementById('gc-top');
  if(topBtn)topBtn.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

  // Mobile Drawer
  var mb=document.querySelector('.gc-menu-btn'), dr=document.getElementById('gc-drawer');
  if(mb&&dr){
    mb.addEventListener('click',function(){dr.hidden=false;});
    dr.querySelector('.gc-drawer-close').addEventListener('click',function(){dr.hidden=true;});
    dr.addEventListener('click',function(e){if(e.target.closest('a'))dr.hidden=true;});
  }

  // Fees Search & Filter
  var app=document.querySelector('[data-fees]');
  if(app){
    var q=app.querySelector('#fees-query'), tabs=app.querySelectorAll('.fees-tabs button'), groups=app.querySelectorAll('.fee-group'), cnt=app.querySelector('#fees-count'), cat='ALL';
    function apply(){
      var term=(q?q.value:'').trim().toLowerCase(), shown=0;
      groups.forEach(function(g){
        var cm=cat==='ALL'||g.getAttribute('data-cat')===cat, gs=0;
        g.querySelectorAll('.fee-row').forEach(function(r){
          var hit=cm&&(!term||r.textContent.toLowerCase().indexOf(term)>=0);
          r.hidden=!hit; if(hit){gs++;shown++;}
        });
        g.hidden=gs===0;
      });
      if(cnt)cnt.textContent='표시 중 '+shown+'개 항목';
    }
    tabs.forEach(function(tb){tb.addEventListener('click',function(){cat=tb.getAttribute('data-cat');tabs.forEach(function(x){x.setAttribute('aria-pressed',x===tb?'true':'false');});apply();});});
    if(q)q.addEventListener('input',apply);
    var pr=app.querySelector('#fees-print'); if(pr)pr.addEventListener('click',function(){window.print();});
  }
})();
