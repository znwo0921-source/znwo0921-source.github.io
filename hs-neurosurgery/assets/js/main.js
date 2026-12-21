(function(){
  // Live KST Status (with substitute holiday normal opening!)
  var C=window.__CLINIC, DAY=['일','월','화','수','목','금','토'];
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
        if(h&&!h.closed&&!find(C.holidays,k))return(i===1?'내일':(d.getUTCMonth()+1)+'/'+d.getUTCDate()+'('+DAY[w]+')')+' '+h.open+' 진료';
      }return '';
    }
    function calc(){
      var hol=find(C.holidays,ymd); if(hol)return['is-closed','오늘은 '+hol+' 휴진 · '+nextOpen()];
      var sub=find(C.substitutes,ymd), tag=sub?' ('+sub+' 정상 진료)':'';
      var h=C.hours.filter(function(x){return x.day===n.w;})[0];
      if(!h||h.closed)return['is-closed','오늘('+DAY[n.w]+') 휴진 · '+nextOpen()];
      var o=toMin(h.open),c=toMin(h.close);
      if(n.min<o)return['is-closed','진료 시작 전 · 오늘 '+h.open+'~'+h.close+tag];
      if(n.min>=c)return['is-closed','오늘 진료 종료 · '+nextOpen()];
      if(h.lunch&&n.min>=toMin(h.lunch[0])&&n.min<toMin(h.lunch[1]))return['is-closed','점심시간 '+h.lunch[0]+'~'+h.lunch[1]+tag];
      return['is-open','진료 중 · 오늘 '+h.close+'까지'+tag];
    }
    var el=document.getElementById('hs-status');
    if(el){var s=calc();el.className='hs-status-live '+s[0];el.querySelector('.st-txt').textContent=s[1];}
    document.querySelectorAll('.hours tr[data-day="'+n.w+'"]').forEach(function(r){r.classList.add('is-today');});
  }

  // Header scroll
  var hd=document.querySelector('.hs-header');
  function onSc(){hd&&hd.classList.toggle('is-scrolled',window.scrollY>40);}
  window.addEventListener('scroll',onSc,{passive:true}); onSc();

  // 3-Slide Hero Carousel + WCAG Pause
  var slides=document.querySelectorAll('.hs-slide'), dots=document.querySelectorAll('[data-hs-dot]'), hData=window.__HS_HERO||[], hIdx=0, paused=false;
  function showHero(i){
    if(!slides.length) return;
    hIdx=(i+slides.length)%slides.length;
    slides.forEach(function(s,k){s.classList.toggle('is-active',k===hIdx);});
    dots.forEach(function(d,k){d.setAttribute('aria-selected',k===hIdx?'true':'false');});
    if(hData[hIdx]){
      var h1=document.getElementById('hs-h1'), sub=document.getElementById('hs-sub');
      if(h1)h1.innerHTML=hData[hIdx].h1;
      if(sub)sub.textContent=hData[hIdx].sub;
    }
  }
  dots.forEach(function(d,k){d.addEventListener('click',function(){showHero(k);});});
  var pBtn=document.getElementById('hs-pause');
  if(pBtn)pBtn.addEventListener('click',function(){paused=!paused;pBtn.textContent=paused?'재생':'일시정지';});
  if(slides.length>1)setInterval(function(){if(!paused)showHero(hIdx+1);},8500);

  // Equipment 7-Item Showcase
  var eq=window.__HS_EQ||[], eqI=0, eqDots=document.querySelectorAll('[data-eq-dot]');
  function showEq(i){
    if(!eq.length)return;
    eqI=(i+eq.length)%eq.length;
    var d=eq[eqI];
    var c=document.getElementById('eq-cnt'), cat=document.getElementById('eq-cat'), nm=document.getElementById('eq-name'), ds=document.getElementById('eq-desc'), im=document.getElementById('eq-img');
    if(c)c.textContent=(eqI+1)+' / '+eq.length;
    if(cat)cat.textContent=d.cat; if(nm)nm.textContent=d.name; if(ds)ds.textContent=d.desc;
    if(im){im.src=d.img;im.alt=d.name;}
    eqDots.forEach(function(x,k){x.setAttribute('aria-selected',k===eqI?'true':'false');});
  }
  var ep=document.getElementById('eq-prev'), en=document.getElementById('eq-next');
  if(ep)ep.addEventListener('click',function(){showEq(eqI-1);});
  if(en)en.addEventListener('click',function(){showEq(eqI+1);});
  eqDots.forEach(function(x,k){x.addEventListener('click',function(){showEq(k);});});

  // Center-Mode Facility Carousel
  var fac=window.__HS_FAC||[], fI=0;
  function showFac(i){
    if(!fac.length)return;
    fI=(i+fac.length)%fac.length;
    var prev=fac[(fI-1+fac.length)%fac.length], cur=fac[fI], next=fac[(fI+1)%fac.length];
    var lp=document.getElementById('fac-left'), mn=document.getElementById('fac-main'), rp=document.getElementById('fac-right');
    var t=document.getElementById('fac-title'), s=document.getElementById('fac-sub'), n=document.getElementById('fac-cnt');
    if(lp)lp.src=prev.img; if(mn){mn.src=cur.img;mn.alt=cur.cap;} if(rp)rp.src=next.img;
    if(t)t.textContent=cur.cap; if(s)s.textContent=cur.sub; if(n)n.textContent=(fI+1)+' / '+fac.length;
  }
  var fl=document.getElementById('fac-prev'), fr=document.getElementById('fac-next');
  if(fl)fl.addEventListener('click',function(){showFac(fI-1);});
  if(fr)fr.addEventListener('click',function(){showFac(fI+1);});

  // YouTube inline play on http(s) / direct link on file://
  document.querySelectorAll('[data-yt-id]').forEach(function(el){
    el.addEventListener('click',function(e){
      if(location.protocol==='http:'||location.protocol==='https:'){
        e.preventDefault();
        var id=el.getAttribute('data-yt-id');
        el.innerHTML='<iframe src="https://www.youtube.com/embed/'+id+'?autoplay=1" title="YouTube" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%"></iframe>';
      }
    });
  });

  // Copy address & Top
  document.querySelectorAll('[data-copy]').forEach(function(b){
    b.addEventListener('click',function(){
      if(navigator.clipboard)navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function(){b.textContent='주소가 복사되었습니다';setTimeout(function(){b.textContent='주소 복사';},2000);});
    });
  });
  var topB=document.getElementById('hs-top'); if(topB)topB.addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});

  // Mobile Drawer
  var mb=document.querySelector('.hs-menu-btn'), dr=document.getElementById('hs-drawer');
  if(mb&&dr){
    mb.addEventListener('click',function(){dr.hidden=false;});
    dr.querySelector('.hs-drawer-close').addEventListener('click',function(){dr.hidden=true;});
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
