/* Webber, the PHONE site. One script for every page in m/; each page names itself in
   <body data-page="...">. Same account and sign-up as the desktop page (../index.html):
   same localStorage keys, same events, same dashboard. If you change where sign-ups go,
   change SIGNUP here AND in ../index.html. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)}, $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var RM=false; try{ RM=matchMedia('(prefers-reduced-motion: reduce)').matches }catch(e){}
var PAGE=document.body.getAttribute('data-page')||'home';
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]}) }
function money(n){ return '$'+Math.round(n).toLocaleString('en-US') }
function kfmt(n){ return n>=1e6?'$'+(n/1e6).toFixed(1)+'M':n>=1e4?'$'+Math.round(n/1000)+'k':money(n) }

/* ===== account: identical to the desktop page ===== */
var AKEY='webber.account', PORTAL='../portal/index.html';
var OP={emails:[]};
var SIGNUP={url:'', email:'ezra@webber.works'};
function acct(){ try{return JSON.parse(localStorage.getItem(AKEY)||'null')}catch(e){return null} }
function saveAcct(a){ try{ localStorage.setItem(AKEY,JSON.stringify(a)) }catch(e){} paintTop() }
function isOp(a){ return !!a && OP.emails.indexOf((a.email||'').trim().toLowerCase())>-1 }
function sendLead(kind,data){
  if(!SIGNUP.url) return false;
  var o={kind:kind,at:new Date().toISOString(),bay:BAY,page:location.href.split('#')[0]};
  for(var k in data) if(Object.prototype.hasOwnProperty.call(data,k)) o[k]=data[k];
  try{ fetch(SIGNUP.url,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}) }catch(e){}
  return true;
}

/* ===== the three kinds of shop (same figures as the desktop page) ===== */
var BAYS={
  resto:{l:'Restomod',shop:'Whitcomb Fabrication',avg:[90000,10000,250000,1000],enq:[10,2,120,1],miss:[21,0,50,1],jobs:[8,1,60,1],past:[60,0,2000,10],close:.05,qwin:.02,rep:.01,updWk:5,specWk:3},
  mod:{l:'Performance',shop:'Northline Performance',avg:[6500,1000,40000,250],enq:[40,5,300,5],miss:[21,0,50,1],jobs:[110,5,600,5],past:[500,0,5000,50],close:.15,qwin:.06,rep:.03,updWk:3,specWk:3},
  detail:{l:'Detail & PPF',shop:'Glasshouse Detail Co.',avg:[1800,300,12000,100],enq:[50,5,400,5],miss:[21,0,50,1],jobs:[300,10,1500,10],past:[800,0,6000,50],close:.25,qwin:.08,rep:.06,updWk:2,specWk:2}
};
var TIERS=[{name:'Never Miss a Lead',setup:3500,mo:497},{name:'Booked-Solid Shop System',setup:9997,mo:1497},{name:'Build Shop Autopilot',setup:14997,mo:1997}];
var BAY='resto', V={};
try{ var sb=localStorage.getItem('webber.bay'); if(BAYS[sb]) BAY=sb }catch(e){}
function defaults(){ var b=BAYS[BAY]; ['avg','enq','miss','jobs','past'].forEach(function(k){ V[k]=b[k][0] }) }
defaults();
function recTier(){ return BAY==='resto' ? 2 : (V.avg>=10000 ? 2 : 1) }
function model(){
  var b=BAYS[BAY], eY=V.enq*12, miss=V.miss/100;
  var A=eY*miss*b.close*V.avg, B=eY*(1-miss)*0.5*b.qwin*V.avg;
  var C=(BAY==='detail') ? V.jobs*0.12*0.5*V.avg : V.jobs*V.avg*0.03;
  var D=V.past*b.rep*V.avg*0.5;
  var tot=A+B+C+D, win=tot*0.4, t=TIERS[recTier()], y1=t.setup+12*t.mo;
  return {A:A,B:B,C:C,D:D,tot:tot,win:win,y1:y1,mult:win/y1,t:t,specH:b.specWk*52,updH:b.updWk*52};
}
function setBay(k){ if(!BAYS[k]) return; BAY=k; try{ localStorage.setItem('webber.bay',k) }catch(e){} defaults() }

var ICON={
  call:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2"/>',
  ask:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 114 2c-.9.6-1.5 1.1-1.5 2.2M12 17h.01"/>',
  cal:'<path d="M4 6h16v14H4zM8 3v5M16 3v5M4 11h16"/>',
  photo:'<path d="M4 7h4l2-2h4l2 2h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  chase:'<path d="M20 11A8 8 0 005.5 7M4 4v4h4M4 13a8 8 0 0014.5 4M20 20v-4h-4"/>',
  star:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  inbox:'<path d="M3 13h5l1.5 3h5L16 13h5M5 5h14l2 8v6H3v-6z"/>',
  shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/>',
  doc:'<path d="M6 3h9l4 4v14H6zM9 12h7M9 16h7"/>',
  heart:'<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>'
};
function ico(k){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+ICON[k]+'</svg>' }

/* ===== the pages, in menu order ===== */
var PAGES=[
  ['fix','fix.html','What we build'],
  ['number','number.html','Your number'],
  ['pricing','pricing.html','Pricing'],
  ['guarantee','guarantee.html','The guarantee'],
  ['days','days.html','The 21 days'],
  ['faq','faq.html','Questions']
];

/* ===== top bar + menu ===== */
function paintTop(){
  var h=$('topAuth'); if(!h) return;
  var a=acct();
  if(a && a.email){
    var ini=(a.name||a.business||a.email||'?').trim().charAt(0).toUpperCase();
    h.innerHTML='<a class="pill" href="'+(isOp(a)?'#':PORTAL)+'"><span class="av">'+esc(ini)+'</span>Dashboard</a>';
  } else h.innerHTML='<button class="pill" type="button" data-in>Sign in</button>';
  wire(h);
}
function buildChrome(){
  var top=document.createElement('header'); top.className='top';
  top.innerHTML='<a class="logo" href="./" aria-label="Webber home">WEBBER<i>.</i></a><span class="sp"></span><span id="topAuth"></span>'+
    '<button class="mbtn" type="button" id="mOpen" aria-expanded="false" aria-controls="menu">Menu<span aria-hidden="true"><i></i><i></i></span></button>';
  document.body.insertBefore(top,document.body.firstChild);
  var m=document.createElement('div'); m.className='menu'; m.id='menu'; m.setAttribute('role','dialog'); m.setAttribute('aria-modal','true'); m.setAttribute('aria-label','Menu');
  m.innerHTML='<button class="x" type="button" id="mClose" aria-label="Close menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+
    '<p class="mk">Webber</p><ol>'+
    '<li><a href="./" style="--i:0"'+(PAGE==='home'?' aria-current="page"':'')+'><small>00</small>Home</a></li>'+
    PAGES.map(function(p,i){ return '<li><a href="'+p[1]+'" style="--i:'+(i+1)+'"'+(PAGE===p[0]?' aria-current="page"':'')+'><small>0'+(i+1)+'</small>'+p[2]+'</a></li>' }).join('')+
    '</ol><div class="mf"><button class="btn pri wide" type="button" data-up="Menu">Try it free <span class="ar">&rarr;</span></button>'+
    '<a class="lnk" href="../?desktop=1">Full desktop site</a></div>';
  document.body.appendChild(m);
  var open=$('mOpen');
  function set(on){
    m.classList.toggle('on',on); open.setAttribute('aria-expanded',on?'true':'false');
    document.documentElement.style.overflow=on?'hidden':'';
    if(on) setTimeout(function(){ $('mClose').focus() },80); else open.focus({preventScroll:true});
  }
  open.onclick=function(){ set(true) };
  $('mClose').onclick=function(){ set(false) };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ if(m.classList.contains('on')) set(false); closeSheet() } });
  var last=0;
  addEventListener('scroll',function(){ var y=scrollY; if((y>8)!==(last>8)) top.classList.toggle('sc',y>8); last=y },{passive:true});
  paintTop();
}

/* ===== sign-up and sign-in, in a bottom sheet ===== */
var sheet, veil, lastFocus;
function ensureSheet(){
  if(sheet) return;
  veil=document.createElement('div'); veil.className='veil';
  sheet=document.createElement('div'); sheet.className='sheet'; sheet.setAttribute('role','dialog'); sheet.setAttribute('aria-modal','true');
  document.body.appendChild(veil); document.body.appendChild(sheet);
  veil.onclick=closeSheet;
}
function openSheet(html,label){
  ensureSheet(); lastFocus=document.activeElement;
  sheet.setAttribute('aria-label',label);
  sheet.innerHTML='<div class="grab" aria-hidden="true"></div><button class="x" type="button" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>'+html;
  sheet.querySelector('.x').onclick=closeSheet;
  requestAnimationFrame(function(){ veil.classList.add('on'); sheet.classList.add('on') });
  document.documentElement.style.overflow='hidden';
  return sheet;
}
function closeSheet(){
  if(!sheet||!sheet.classList.contains('on')) return;
  veil.classList.remove('on'); sheet.classList.remove('on'); document.documentElement.style.overflow='';
  if(lastFocus&&lastFocus.focus) lastFocus.focus({preventScroll:true});
}
function suForm(){
  return '<form class="su" novalidate>'+
    '<div class="s1"><p class="step">Step 1 of 2</p>'+
      '<input name="name" autocomplete="given-name" placeholder="First name" aria-label="First name" style="margin-top:8px">'+
      '<input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Email" aria-label="Email" style="margin-top:10px">'+
      '<button class="btn pri wide" type="submit" style="margin-top:12px">Continue <span class="ar">&rarr;</span></button></div>'+
    '<div class="s2" hidden><p class="step">Step 2 of 2</p>'+
      '<input name="shop" autocomplete="organization" placeholder="Shop name" aria-label="Shop name" style="margin-top:8px">'+
      '<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="Mobile, for the demo text" aria-label="Mobile number for the demo text" style="margin-top:10px">'+
      '<button class="btn pri wide" type="submit" style="margin-top:12px">Set up my demo line <span class="ar">&rarr;</span></button></div>'+
    '<p class="err" role="alert" hidden></p>'+
    '<p class="fine">Used only to set up your demo and talk to you about it.</p></form>';
}
function doneHtml(a){
  return '<div class="done"><span class="seal" aria-hidden="true">済</span><h3>You&rsquo;re in, '+esc((a.name||'').split(/\s+/)[0])+'.</h3>'+
    '<p class="small">We&rsquo;ll text your demo line to '+esc(a.phone||'your mobile')+'.</p>'+
    (a.sent?'':'<a class="lnk" href="'+mailHref(a)+'">Send us your details by email</a>')+
    '<a class="btn pri" href="'+PORTAL+'">Open your dashboard <span class="ar">&rarr;</span></a>'+
    '<p class="small" role="status">Opening your dashboard&hellip;</p></div>';
}
function mailHref(a){
  var body='Name: '+(a.name||'')+'\nShop: '+(a.business||'')+'\nEmail: '+(a.email||'')+'\nMobile for the demo text: '+(a.phone||'')+'\nType of shop: '+BAY;
  return 'mailto:'+SIGNUP.email+'?subject='+encodeURIComponent('Demo line — '+(a.business||a.name||''))+'&body='+encodeURIComponent(body);
}
function mountSu(host,intent){
  host.innerHTML=suForm();
  var f=host.querySelector('form'), s1=f.querySelector('.s1'), s2=f.querySelector('.s2'), err=f.querySelector('.err');
  function el(n){ return f.querySelector('[name="'+n+'"]') }
  function bad(msg,inp){ err.textContent=msg; err.hidden=false; if(inp){ inp.classList.add('bad'); inp.focus() } }
  function step2(){ s1.hidden=true; s2.hidden=false; setTimeout(function(){ el('shop').focus() },60) }
  f.addEventListener('input',function(e){ e.target.classList.remove('bad'); err.hidden=true });
  var a0=acct(); if(a0 && a0.email && !a0.business && !isOp(a0)) step2();
  f.onsubmit=function(e){
    e.preventDefault();
    if(!s1.hidden){
      var nm=el('name').value.trim(), em=el('email').value.trim();
      if(!nm) return bad('Your first name, please.',el('name'));
      if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) return bad('That email doesn’t look right.',el('email'));
      var a={name:nm,email:em,bay:BAY,intent:intent||'',at:Date.now()};
      if(isOp(a)){ saveAcct(a); location.href='#'; return }
      a.sent=sendLead('start',{name:nm,email:em,intent:intent||''});
      saveAcct(a); step2(); return;
    }
    var a2=acct()||{}, sh=el('shop').value.trim(), ph=el('phone').value.trim();
    if(sh.length<2) return bad('What’s the shop called?',el('shop'));
    if(ph.replace(/\D/g,'').length<7) return bad('A mobile we can text the demo to.',el('phone'));
    a2.business=sh; a2.phone=ph; a2.bay=BAY; a2.at=Date.now();
    a2.sent=sendLead('signup',a2);
    saveAcct(a2); host.innerHTML=doneHtml(a2); personalise();
    setTimeout(function(){ location.href=PORTAL },2400);
  };
}
function signUp(intent){
  var s=openSheet('<h2>See it work for your shop.</h2><p class="sub">A free demo line in your shop&rsquo;s name. No card.</p><div class="suh"></div>','Try it free');
  mountSu(s.querySelector('.suh'),intent);
  setTimeout(function(){ var i=s.querySelector('input:not([hidden])'); if(i) i.focus() },420);
}
function signIn(){
  var s=openSheet('<h2>Sign in</h2><p class="sub">The email you signed up with. It opens your dashboard.</p>'+
    '<form class="su" novalidate><input name="email" type="email" inputmode="email" autocomplete="email" placeholder="Email" aria-label="Email">'+
    '<p class="err" role="alert" hidden></p><button class="btn pri wide" type="submit">Open my dashboard <span class="ar">&rarr;</span></button>'+
    '<button class="lnk" type="button" data-up="Sign in" style="justify-self:center">New here? Try it free</button></form>','Sign in');
  var f=s.querySelector('form'), inp=f.querySelector('input'), err=f.querySelector('.err');
  wire(s);
  setTimeout(function(){ inp.focus() },420);
  f.onsubmit=function(e){
    e.preventDefault();
    var em=inp.value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)){ err.textContent='That email doesn’t look right.'; err.hidden=false; inp.classList.add('bad'); return }
    var a=acct();
    if(isOp({email:em})){ saveAcct({name:'Ezra',email:em,at:Date.now()}); location.href='#'; return }
    if(!(a && (a.email||'').toLowerCase()===em)) saveAcct({name:'',email:em,at:Date.now(),sent:true,returning:true});
    sendLead('signin',{email:em,business:(a&&a.email&&a.email.toLowerCase()===em&&a.business)||''});
    location.href=PORTAL;
  };
}
function wire(root){
  $$('[data-up]',root).forEach(function(b){ if(b._w) return; b._w=1; b.addEventListener('click',function(e){ e.preventDefault(); var m=$('menu'); if(m&&m.classList.contains('on')) $('mClose').click(); signUp(b.getAttribute('data-up')) }) });
  $$('[data-in]',root).forEach(function(b){ if(b._w) return; b._w=1; b.addEventListener('click',function(e){ e.preventDefault(); signIn() }) });
}

/* ===== motion: reveal, words assemble, numbers count ===== */
function splitWords(el){
  if(el._s) return; el._s=1; var i=0;
  (function walk(node){
    [].slice.call(node.childNodes).forEach(function(n){
      if(n.nodeType===3){
        var frag=document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function(w){
          if(!w) return;
          if(/^\s+$/.test(w)){ frag.appendChild(document.createTextNode(w)); return }
          var s=document.createElement('span'); s.className='w'; s.style.setProperty('--i',i++); s.textContent=w; frag.appendChild(s);
        });
        node.replaceChild(frag,n);
      } else if(n.nodeType===1 && !n.classList.contains('w')) walk(n);
    });
  })(el);
}
function countUp(el){
  if(el._c) return; el._c=1;
  var to=+el.getAttribute('data-count'), fmt=el.getAttribute('data-fmt')||'', dur=1100, t0=0;
  function out(v){ return fmt==='money'?money(v):fmt==='x'?v.toFixed(1)+'×':Math.round(v).toLocaleString('en-US') }
  if(RM){ el.textContent=out(to); return }
  requestAnimationFrame(function step(t){ if(!t0) t0=t; var p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,3); el.textContent=out(to*e); if(p<1) requestAnimationFrame(step) });
}
function reveal(){
  $$('[data-words]').forEach(splitWords);
  var els=$$('.rv,[data-words],[data-count]');
  if(!('IntersectionObserver' in window)||RM){ els.forEach(function(e){ e.classList.add('in'); if(e.hasAttribute('data-count')) countUp(e) }); return }
  var io=new IntersectionObserver(function(es){
    es.forEach(function(x){ if(!x.isIntersecting) return; x.target.classList.add('in'); if(x.target.hasAttribute('data-count')) countUp(x.target); io.unobserve(x.target) });
  },{rootMargin:'0px 0px -8% 0px',threshold:.12});
  els.forEach(function(e){ io.observe(e) });
}
/* scroll work happens once a frame, never in the scroll event */
var onFrame=[], ticking=false;
function frame(){ ticking=false; for(var i=0;i<onFrame.length;i++) onFrame[i]() }
addEventListener('scroll',function(){ if(!ticking){ ticking=true; requestAnimationFrame(frame) } },{passive:true});
addEventListener('resize',function(){ requestAnimationFrame(frame) });

function personalise(){
  var a=acct(), b=$('wshop');
  if(b) b.textContent=(a&&a.business)||BAYS[BAY].shop;
}

/* =========================================================== HOME */
var THREAD={
  resto:[
    {t:'sys',x:'7:12 AM · Missed call'},
    {t:'me',x:'Hey, it’s Dale. We’re on a car right now. What are you building? Send a photo.',n:'Sent automatically · 41 s'},
    {t:'them',x:'’70 Chevelle. Want an LS, brakes and suspension.',img:'../img/chevelle-rough.webp'},
    {t:'me',x:'Three ways to build it:',q:[['Driver','$38,000'],['Pro-touring','$64,000'],['Full build','$92,000']],n:'Photo quote · Dale approved'},
    {t:'me',x:'Still thinking? Here’s a Chevelle we finished last spring.',n:'Quote chaser · day 3'},
    {t:'them',x:'Let’s do pro-touring. When can it come in?'},
    {t:'me',x:'Bay 2 opens 3 March. A $2,500 deposit holds it.',b:'Deposit paid ✓'},
    {t:'me',x:'Week 14: primer’s on. 23 new photos in your build page.',n:'Build tracker · Fridays'}
  ],
  mod:[
    {t:'sys',x:'4:48 PM · Missed call'},
    {t:'me',x:'Hey, it’s Marcus. We’re on the dyno. What’s the car and what are you after?',n:'Sent automatically · 38 s'},
    {t:'them',x:'GR Supra. Coilovers, wheels and a tune.',img:'../img/part-coil.webp'},
    {t:'me',x:'Three ways to do it:',q:[['Street','$4,800'],['Track','$8,900'],['Full','$14,500']],n:'Photo quote · Marcus approved'},
    {t:'me',x:'Still deciding? Here’s a Supra on the same coilovers.',n:'Quote chaser · day 3'},
    {t:'them',x:'Track package. When can you fit it?'},
    {t:'me',x:'Thursday 8 am is open. A $300 deposit holds it.',b:'Deposit paid ✓'},
    {t:'me',x:'Your Supra’s on the dyno now. Sheet and video are in your job page.',n:'Job tracker · live'}
  ],
  detail:[
    {t:'sys',x:'8:15 AM · Missed call'},
    {t:'me',x:'Hi, it’s Jess. We’re mid-correction. What car, and what are you thinking?',n:'Sent automatically · 44 s'},
    {t:'them',x:'New 911 GT3. Front PPF and ceramic?',img:'../img/911-wide.webp'},
    {t:'me',x:'Three ways to protect it:',q:[['Front PPF','$2,400'],['Front + ceramic','$3,900'],['Full body','$7,800']],n:'Photo quote · Jess approved'},
    {t:'me',x:'Still deciding? A GT3 we wrapped last month.',n:'Quote chaser · day 3'},
    {t:'them',x:'Front plus ceramic. When?'},
    {t:'me',x:'Tuesday 8 am is open. A $250 deposit holds it.',b:'Deposit paid ✓'},
    {t:'me',x:'Your 911 is ready. Thirty seconds for a review?',b:'★★★★★ posted',n:'5-star engine'}
  ]
};
var CAPS=['Missed call. Nobody free.','Texted back in under a minute.','Photo in. Three prices out.','Quote chased on day 3.','Booked. Deposit paid.','Updates send themselves.'];
var CAPAT=[0,1,3,4,6,7];
var PROBS=[
  {q:'Calls missed while you’re on a car',v:function(m){return m.A*.6}},
  {q:'Messages answered the next day',v:function(m){return m.A*.4}},
  {q:'Hours quoting people who never pay',h:'specH'},
  {q:'Quotes nobody follows up',v:function(m){return m.B}},
  {q:'“Any update?” calls all week',h:'updH'},
  {q:'Extras agreed, never billed',qd:'Bookings that don’t show up',v:function(m){return m.C}},
  {q:'Happy customers: no review, no return',v:function(m){return m.D}}
];
var CYC=[
  {ic:'call', l:'Answer',   t:'Every call answered', e:'Nobody rings the next shop'},
  {ic:'ask',  l:'Qualify',  t:'Budget asked first',  e:'Only real buyers reach you'},
  {ic:'photo',l:'Quote',    t:'A price in 15 minutes', e:'Quotes out the same day'},
  {ic:'chase',l:'Follow up',t:'Chased for 21 days',  e:'Quiet quotes turn into jobs'},
  {ic:'cal',  l:'Book',     t:'Held by a deposit',   e:'Fewer no-shows'},
  {ic:'star', l:'Come back',t:'A review, then repeat work', e:'More stars, more repeat jobs'}
];

function home(){
  /* logo first, once a visit */
  var sp=$('splash');
  if(sp){
    var seen=false; try{ seen=sessionStorage.getItem('webber.m.splash')==='1'; sessionStorage.setItem('webber.m.splash','1') }catch(e){}
    if(seen||RM) sp.remove(); else setTimeout(function(){ sp.classList.add('out'); setTimeout(function(){ sp.remove() },760) },1250);
  }
  /* hero: the car drifts with scroll and leans toward a touch */
  var car=$('hcar'), stage=$('stage');
  if(car && !RM){
    onFrame.push(function(){ var y=Math.min(scrollY,400); car.style.setProperty('--ty',(y*.12).toFixed(1)+'px') });
    stage.addEventListener('pointermove',function(e){
      var r=stage.getBoundingClientRect(), dx=(e.clientX-r.left)/r.width-.5;
      car.style.setProperty('--tx',(dx*16).toFixed(1)+'px'); car.style.setProperty('--tr',(dx*2.4).toFixed(2)+'deg');
    });
    stage.addEventListener('pointerleave',function(){ car.style.setProperty('--tx','0px'); car.style.setProperty('--tr','0deg') });
  }
  /* the problems */
  var list=$('plist'), off={};
  try{ off=JSON.parse(localStorage.getItem('webber.m.notus')||'{}') }catch(e){}
  function paintProbs(){
    var m=model(), vals=PROBS.map(function(p){ return p.h?0:p.v(m) }), mx=Math.max.apply(null,vals)||1, tot=0, hrs=0;
    list.innerHTML=PROBS.map(function(p,i){
      var q=(BAY==='detail'&&p.qd)?p.qd:p.q, val=p.h?Math.round(m[p.h])+' h':kfmt(vals[i]), w=p.h?Math.min(100,m[p.h]/3):vals[i]/mx*100;
      if(!off[i]){ if(p.h) hrs+=m[p.h]; else tot+=vals[i] }
      return '<li><button class="pr" type="button" aria-pressed="'+(off[i]?'true':'false')+'" data-i="'+i+'" aria-label="'+esc(q)+', '+esc(val)+' a year. Tap if this is not you.">'+
        '<span class="pn">0'+(i+1)+'</span><span class="pq">'+esc(q)+'</span><b class="pc">'+val+'</b><span class="pb"><i style="--w:'+w.toFixed(1)+'%"></i></span></button></li>';
    }).join('');
    $$('.pr',list).forEach(function(b){ b.onclick=function(){ var i=b.getAttribute('data-i'); off[i]=!off[i]; try{ localStorage.setItem('webber.m.notus',JSON.stringify(off)) }catch(e){} paintProbs() } });
    var tv=$('tot'); tv.setAttribute('data-count',Math.round(tot)); tv._c=0;
    if(tv.classList.contains('in')||tv._seen) countUp(tv); else tv.textContent=money(0);
    $('toth').textContent=Math.round(hrs).toLocaleString('en-US');
    $$('.seg button').forEach(function(b){ b.setAttribute('aria-checked',b.getAttribute('data-bay')===BAY?'true':'false') });
  }
  $$('.seg button').forEach(function(b){ b.onclick=function(){ setBay(b.getAttribute('data-bay')); paintProbs(); paintThread(); personalise() } });
  var tv=$('tot');
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ if(es[0].isIntersecting){ tv._seen=1; countUp(tv) } },{threshold:.5}).observe(tv);
  paintProbs();

  /* the night block opens out of a card as it arrives */
  var nw=$('nightwrap');
  if(nw && !RM){
    onFrame.push(function(){
      var r=nw.getBoundingClientRect(), vh=innerHeight, p=Math.min(1,Math.max(0,(vh-r.top)/(vh*.75)));
      nw.style.setProperty('--cx',((1-p)*18).toFixed(1)); nw.style.setProperty('--cr',((1-p)*26).toFixed(1));
    });
  }

  /* the loop */
  var ring=$('ring'), cc=$('cc'), eg=$('eg'), N=CYC.length, cur=0, timer=0, pinned=0, inView=false, nds=[];
  var R=118, C=150, arc=$('arc'), dot=$('dot'), circ=2*Math.PI*R;
  arc.setAttribute('r',R); arc.style.strokeDasharray=circ.toFixed(1); arc.style.strokeDashoffset=circ.toFixed(1);
  CYC.forEach(function(c,i){
    var a=-Math.PI/2+i*2*Math.PI/N, b=document.createElement('button');
    b.type='button'; b.className='nd'; b.setAttribute('aria-label',(i+1)+'. '+c.l);
    b.style.left=((C+R*Math.cos(a))/300*100)+'%'; b.style.top=((C+R*Math.sin(a))/300*100)+'%';
    b.innerHTML=ico(c.ic); b.onclick=function(){ pinned=Date.now(); show(i) };
    ring.appendChild(b); nds.push(b);
  });
  function show(i){
    cur=i; var c=CYC[i];
    nds.forEach(function(n,k){ n.classList.toggle('on',k===i) });
    arc.style.strokeDashoffset=(circ*(1-(i+1)/N)).toFixed(1);
    var a=-Math.PI/2+i*2*Math.PI/N; dot.setAttribute('cx',(C+R*Math.cos(a)).toFixed(1)); dot.setAttribute('cy',(C+R*Math.sin(a)).toFixed(1));
    cc.innerHTML='<span class="n">0'+(i+1)+' · '+esc(c.l.toUpperCase())+'</span><h3>'+esc(c.t)+'</h3>';
    cc.classList.remove('sw'); void cc.offsetWidth; cc.classList.add('sw');
    eg.textContent='→ '+c.e;
  }
  function tick(){ clearTimeout(timer); if(!inView||RM) return; timer=setTimeout(function(){ if(Date.now()-pinned>9000) show((cur+1)%N); tick() },2800) }
  show(0);
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ inView=es[0].isIntersecting; if(inView) tick(); else clearTimeout(timer) },{threshold:.3}).observe(ring);

  /* one missed call, played by the scroll */
  var w=$('watch'), thr=$('thr'), cap=$('wcap'), dots=$$('#wdots i'), done=$('wdone'), mb=$('mban'), msgs=[], shown=-1;
  function paintThread(){
    thr.innerHTML=THREAD[BAY].map(function(m){
      return '<div class="msg '+m.t+'">'+esc(m.x)+(m.img?'<img src="'+m.img+'" alt="" loading="lazy" decoding="async">':'')+
        (m.q?'<div class="q">'+m.q.map(function(r){ return '<div><span>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></div>' }).join('')+'</div>':'')+
        (m.b?'<span class="bt">'+esc(m.b)+'</span>':'')+(m.n?'<span class="n">'+esc(m.n)+'</span>':'')+'</div>';
    }).join('');
    msgs=$$('.msg',thr); shown=-1; play(true);
  }
  function play(force){
    var r=w.getBoundingClientRect(), span=w.offsetHeight-innerHeight, p=Math.min(1,Math.max(0,-r.top/(span||1)));
    var n=RM?msgs.length:Math.round(p*(msgs.length+1))-1;
    if(n===shown&&!force) return;
    if(n>shown && n>=0 && mb && !RM){ mb.classList.remove('hop'); void mb.offsetWidth; mb.classList.add('hop') }
    shown=n;
    msgs.forEach(function(m,i){ m.classList.toggle('in',i<=n) });
    var lift=0; msgs.forEach(function(m,i){ if(i>n) lift+=m.offsetHeight+6 });
    thr.style.transform='translateY('+lift+'px)';
    var step=0; CAPAT.forEach(function(at,k){ if(n>=at) step=k });
    cap.textContent=n<0?'Scroll to play one missed call.':CAPS[step];
    dots.forEach(function(d,k){ d.classList.toggle('on',n>=0&&k<=step) });
    done.classList.toggle('on',n>=msgs.length-1);
    if(mb) mb.classList.toggle('doze',n<0);
  }
  onFrame.push(function(){ play(false) });
  paintThread(); personalise();

  /* start, inline */
  mountSu($('suHost'),'Home');
  /* floating "try it" between the hero and the start section */
  var fab=$('fab'), hero=$('hero'), st=$('start');
  onFrame.push(function(){
    var wr=w.getBoundingClientRect();
    var on=hero.getBoundingClientRect().bottom<0 && st.getBoundingClientRect().top>innerHeight*.9 && !(wr.top<innerHeight*.5 && wr.bottom>innerHeight*.5);
    fab.classList.toggle('on',on);
  });
  frame();
}

/* =========================================================== SUB-PAGES */
function pageNav(){
  var i=-1; PAGES.forEach(function(p,k){ if(p[0]===PAGE) i=k });
  var host=$('next'); if(!host||i<0) return;
  var nx=PAGES[i+1];
  host.outerHTML=(nx?'<a class="next rv" href="'+nx[1]+'"><span><small>Next</small><b>'+nx[2]+'</b></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>'
      :'<a class="next rv" href="./"><span><small>Back to</small><b>Home</b></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>')+
    '<div class="pcta rv"><p>Hear it answer your own shop&rsquo;s calls.</p><button class="btn pri" type="button" data-up="'+PAGE+'">Try it free <span class="ar">&rarr;</span></button></div>';
  var k=$('pgNo'); if(k) k.textContent='0'+(i+1)+' / 0'+PAGES.length;
}
function fix(){
  var tabs=$$('.tabs button'), panels=$$('.panel');
  tabs.forEach(function(t,i){ t.onclick=function(){
    tabs.forEach(function(x,k){ x.setAttribute('aria-selected',k===i?'true':'false'); x.tabIndex=k===i?0:-1 });
    panels.forEach(function(p,k){ p.hidden=k!==i; if(k===i) $$('.it',p).forEach(function(it){ it.style.animation='none'; void it.offsetWidth; it.style.animation='' }) });
  } });
}
function number(){
  var KEYS=[['avg','Average job value'],['enq','Calls, DMs and forms a month'],['miss','Share missed or answered late'],['past','Past customers in your phone']];
  var host=$('rngs');
  function fmt(k,v){ return k==='avg'?money(v):k==='miss'?v+'%':Math.round(v).toLocaleString('en-US') }
  function build(){
    var b=BAYS[BAY];
    host.innerHTML=KEYS.map(function(k){ var d=b[k[0]];
      return '<div class="rng"><label for="r'+k[0]+'"><span>'+k[1]+'</span><output id="o'+k[0]+'"></output></label><input id="r'+k[0]+'" type="range" data-k="'+k[0]+'" min="'+d[1]+'" max="'+d[2]+'" step="'+d[3]+'" value="'+V[k[0]]+'"></div>' }).join('');
    $$('input',host).forEach(function(inp){ inp.oninput=function(){ V[inp.getAttribute('data-k')]=+inp.value; calc() } });
    $$('.seg button').forEach(function(x){ x.setAttribute('aria-checked',x.getAttribute('data-bay')===BAY?'true':'false') });
    calc();
  }
  function calc(){
    var m=model();
    $$('input',host).forEach(function(inp){ var k=inp.getAttribute('data-k'); $('o'+k).textContent=fmt(k,V[k]); inp.style.setProperty('--f',((V[k]-inp.min)/(inp.max-inp.min)*100).toFixed(1)+'%') });
    $('rTot').textContent=money(m.tot); $('rWin').textContent=money(m.win); $('rY1').textContent=money(m.y1);
    $('rX').textContent=m.mult.toFixed(1)+'×'; $('rTier').textContent=m.t.name;
  }
  $$('.seg button').forEach(function(x){ x.onclick=function(){ setBay(x.getAttribute('data-bay')); build() } });
  $('save').onclick=function(){
    var a=acct(), m=model();
    if(!a||!a.email){ signUp('Your number'); return }
    a.numbers={bay:BAY,avg:V.avg,enq:V.enq,miss:V.miss,past:V.past,tot:Math.round(m.tot)}; saveAcct(a);
    sendLead('numbers',{email:a.email,business:a.business||'',numbers:a.numbers});
    $('save').textContent='Saved to your dashboard ✓';
  };
  var a=acct(); if(a&&a.numbers&&a.numbers.bay===BAY){ ['avg','enq','miss','past'].forEach(function(k){ if(a.numbers[k]!=null) V[k]=a.numbers[k] }) }
  build();
}
function pricing(){
  var bs=$$('.pay button');
  function set(mode){
    bs.forEach(function(b){ b.setAttribute('aria-pressed',b.getAttribute('data-pay')===mode?'true':'false') });
    $$('[data-p]').forEach(function(p){ var v=+p.getAttribute('data-p');
      p.innerHTML=(mode==='split'?money(Math.round(v*1.1/2))+' × 2':money(v))+'<small>+ '+money(+p.getAttribute('data-mo'))+' a month from go-live</small>' });
    $('payNote').textContent=mode==='split'?'Half to start, half at go-live. Splitting adds 10%.':'One payment to start.';
  }
  bs.forEach(function(b){ b.onclick=function(){ set(b.getAttribute('data-pay')) } });
  set('full');
  var track=$('plans'), cards=$$('.plan',track), dots=$$('.pdots i'), rec=recTier();
  cards.forEach(function(c,i){ if(i===rec){ c.classList.add('rec'); c.insertAdjacentHTML('afterbegin','<span class="tg">Fits your shop</span>') } });
  function onScroll(){ var mid=track.scrollLeft+track.clientWidth/2, best=0, bd=1e9;
    cards.forEach(function(c,i){ var d=Math.abs(c.offsetLeft+c.offsetWidth/2-mid); if(d<bd){ bd=d; best=i } });
    dots.forEach(function(d,i){ d.classList.toggle('on',i===best) }) }
  track.addEventListener('scroll',function(){ requestAnimationFrame(onScroll) },{passive:true});
  requestAnimationFrame(function(){ var c=cards[rec]; track.scrollLeft=c.offsetLeft-(track.clientWidth-c.offsetWidth)/2; onScroll() });
}
function days(){
  var tl=$('tl'), items=$$('li',tl);
  onFrame.push(function(){
    var r=tl.getBoundingClientRect(), mid=innerHeight*.6, p=Math.min(1,Math.max(0,(mid-r.top)/r.height));
    tl.style.setProperty('--fill',(p*100).toFixed(1)+'%');
    items.forEach(function(li){ li.classList.toggle('on',li.getBoundingClientRect().top<mid) });
  });
  frame();
}

/* =========================================================== go */
buildChrome();
var inits={home:home,fix:fix,number:number,pricing:pricing,days:days};
if(PAGE!=='home') pageNav();
if(inits[PAGE]) inits[PAGE]();
wire(document);
reveal();
if(location.hash==='#signin') signIn();
if(location.hash==='#start'&&PAGE==='home'){ var s=$('start'); if(s) setTimeout(function(){ s.scrollIntoView() },60) }
})();
