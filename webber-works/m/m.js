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
  resto:{l:'Restomod',shop:'Whitcomb Fabrication',avg:[90000,10000,250000,1000],enq:[10,2,120,1],miss:[15,0,50,1],jobs:[8,1,60,1],past:[60,0,2000,10],close:.05,qwin:.02,rep:.01,updWk:5,specWk:2},
  mod:{l:'Performance',shop:'Northline Performance',avg:[6500,1000,40000,250],enq:[40,5,300,5],miss:[15,0,50,1],jobs:[110,5,600,5],past:[500,0,5000,50],close:.15,qwin:.06,rep:.03,updWk:3,specWk:3},
  detail:{l:'Detail & PPF',shop:'Glasshouse Detail Co.',avg:[1800,300,12000,100],enq:[50,5,400,5],miss:[15,0,50,1],jobs:[300,10,1500,10],past:[800,0,6000,50],close:.25,qwin:.08,rep:.06,updWk:2,specWk:2}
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
var MENU=[
  ['build','./#build','What we build','How each problem gets fixed'],
  ['number','./#number','Your number','What it’s costing you'],
  ['pricing','pricing.html','Pricing','Three ways in, fixed prices'],
  ['guarantee','guarantee.html','The guarantee','3× in 90 days, or stop paying'],
  ['days','days.html','The 21 days','From first call to live'],
  ['faq','faq.html','Questions','The honest answers']
];
var PAGES=[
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
    MENU.map(function(p,i){ return '<li><a href="'+p[1]+'" style="--i:'+(i+1)+'"'+(PAGE===p[0]?' aria-current="page"':'')+'><small>0'+(i+1)+'</small><span class="ml">'+p[2]+'<span>'+p[3]+'</span></span></a></li>' }).join('')+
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
  $$('a',m).forEach(function(a){ a.addEventListener('click',function(){ if((a.getAttribute('href')||'').indexOf('#')>-1 && PAGE==='home') set(false) }) });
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
    {t:'sys',x:'7:12 AM · Missed call · (602) 555-0148',k:0},
    {t:'me',x:'Hey, it’s Dale at Whitcomb Fab. We’re on a car right now. What are you building? Send a photo and you’ll have real numbers today.',n:'Sent automatically · 41 s',k:0},
    {t:'them',x:'’70 Chevelle. Running a 350, want an LS, brakes and suspension.',img:'../img/chevelle-rough.webp',k:1},
    {t:'me',x:'Three ways to build it:',q:[['Driver','$38,000'],['Pro-touring','$64,000'],['Full build','$92,000']],n:'Photo quote · Dale approved it',k:1},
    {t:'me',x:'Still thinking it over? Here’s a Chevelle we finished last spring: 41 photos.',n:'Quote chaser · day 3',k:2},
    {t:'them',x:'Let’s do pro-touring. When can it come in?',k:2},
    {t:'me',x:'Bay 2 opens 3 March. A $2,500 deposit holds it.',b:'Deposit paid ✓',k:3},
    {t:'me',x:'Week 14 on your Chevelle: primer’s on. 23 new photos in your build portal.',n:'Build tracker · every Friday',k:4},
    {t:'me',x:'Change order: Wilwood 6-piston front brakes, +$2,840.',b:'Approved ✓ · on invoice 4',n:'Signed in the portal',k:5}
  ],
  mod:[
    {t:'sys',x:'4:48 PM · Missed call · (512) 555-0148',k:0},
    {t:'me',x:'Hey, it’s Marcus at Northline. We’re on the dyno right now. What’s the car and what are you after? Photos help.',n:'Sent automatically · 38 s',k:0},
    {t:'them',x:'GR Supra. Want coilovers, wheels and a tune.',img:'../img/part-coil.webp',k:1},
    {t:'me',x:'Three ways to do it:',q:[['Street','$4,800'],['Track','$8,900'],['Full','$14,500']],n:'Photo quote · Marcus approved it',k:1},
    {t:'me',x:'Still deciding? Here’s a Supra on the same coilovers, with its dyno sheet.',n:'Quote chaser · day 3',k:2},
    {t:'them',x:'Track package. When can you fit it?',k:2},
    {t:'me',x:'Thursday 8 am is open. A $300 deposit holds it.',b:'Deposit paid ✓',k:3},
    {t:'me',x:'Your Supra’s on the dyno now. Sheet and video are in your job page.',n:'Job tracker · live',k:4},
    {t:'me',x:'We found worn rear bushings: +$640 to replace them while it’s apart.',b:'Approved ✓ · added to invoice',n:'Signed before it’s fitted',k:5}
  ],
  detail:[
    {t:'sys',x:'8:15 AM · Missed call · (480) 555-0148',k:0},
    {t:'me',x:'Hi, it’s Jess at Glasshouse. We’re mid-correction right now. What car, and what are you thinking? A photo helps.',n:'Sent automatically · 44 s',k:0},
    {t:'them',x:'New 911 GT3. Front PPF and ceramic?',img:'../img/911-wide.webp',k:1},
    {t:'me',x:'Three ways to protect it:',q:[['Front PPF','$2,400'],['Front + ceramic','$3,900'],['Full body','$7,800']],n:'Photo quote · Jess approved it',k:1},
    {t:'me',x:'Still deciding? Before and after of a GT3 we wrapped last month.',n:'Quote chaser · day 3',k:2},
    {t:'them',x:'Front plus ceramic. When?',k:2},
    {t:'me',x:'Tuesday 8 am is open. A $250 deposit holds it.',b:'Deposit paid ✓',k:3},
    {t:'me',x:'Reminder: drop-off tomorrow at 8. Reply R to reschedule.',n:'No-show shield',k:4},
    {t:'me',x:'Your 911 is ready. Thirty seconds for a review? It helps a small shop more than you’d think.',b:'★★★★★ posted',n:'5-star engine · at handover',k:5}
  ]
};
var STEPS={
  resto:['Front desk texts back in 41 s','Photo quote: three prices','Quote chaser, day 3','Deposit holds the bay','Build tracker, every Friday','Change order, signed and billed'],
  mod:['Front desk texts back in 38 s','Photo quote: three prices','Quote chaser, day 3','Deposit holds the slot','Job tracker: dyno sheet','Add-on approved before it’s fitted'],
  detail:['Front desk texts back in 44 s','Photo quote: three prices','Quote chaser, day 3','Deposit holds the slot','No-show shield reminder','Review asked at handover']
};
/* the seven problems, in the desktop's words. v = what it costs a year, h = unpaid hours instead */
var INV={
  resto:{h:'Invoice 0148',r:[['Paint and bodywork','Billed'],['Bigger brakes, agreed by phone','Never billed'],['Extra wiring, “while you’re in there”','Never billed']],s:'Money left behind'},
  mod:{h:'Job 0148',r:[['Coilovers, fitted','Billed'],['Worn bushings, “yeah, do it”','Never billed'],['Alignment after','Never billed']],s:'Money left behind'},
  detail:{h:'Saturday',r:[['8:00 · Full correction','Booked'],['Deposit taken','None'],['Reminder sent','None']],s:'No-show'}
};
var PROBS=[
  {q:'Do you miss calls because everyone’s busy working?',p:'Most callers don’t leave a voicemail. They call the next shop on Google.',v:function(m){return m.A*.6},z:'waf'},
  {q:'Do messages wait until the next day for a reply?',p:'Customers message a few shops at once. The first one to reply usually gets the job.',v:function(m){return m.A*.4},z:'race'},
  {q:'Do you waste hours quoting people who never pay?',p:'Nobody checks their budget before you start the quote.',h:'specH',z:'cells'},
  {q:'Do quotes go out and then nobody follows up?',p:'People who go quiet are usually busy, not saying no.',v:function(m){return m.B},z:'fu'},
  {q:'Do customers keep calling to ask how their car is going?',qx:'Do customers keep calling to ask if their car is ready?',p:'Every one of those calls takes someone off a car.',h:'updH',z:'calls'},
  {q:'Do extra jobs get agreed on the phone and never billed?',p:'Nothing gets written down, so nothing gets invoiced.',
    qm:'Do add-ons get fitted and never invoiced?',pm:'Agreed on the lift, never written down.',
    qd:'Do customers book and then not show up?',pd:'No deposit, no reminder. The bay sits empty all day.',v:function(m){return m.C},z:'inv'},
  {q:'Do happy customers leave without a review, and never come back?',p:'New customers pick the shop with more stars. Old ones forget you.',v:function(m){return m.D},z:'stars'}
];
function probText(p){
  if(BAY==='detail') return [p.qd||p.qx||p.q, p.pd||p.p];
  if(BAY==='mod') return [p.qm||p.qx||p.q, p.pm||p.p];
  return [p.q,p.p];
}
var PHONE_I='<svg viewBox="0 0 24 24">'+ICON.call+'</svg>';
function viz(p){
  var b=BAYS[BAY], i, h='';
  if(p.z==='waf'){
    for(i=0;i<100;i++) h+='<i'+(i<21?' class="on" style="--d:'+i+'"':'')+'></i>';
    return '<span class="vk">Every 100 calls, at the worst sites</span><div class="waf">'+h+'</div><p class="vs"><b>Up to 21</b> are missed or dropped. The best sites miss about 10. Marchex, 2026.</p>';
  }
  if(p.z==='race') return '<span class="vk">One enquiry, three shops</span><div class="race">'+
    '<div class="win"><div class="lb"><span><b>Shop A</b> replied in 2 minutes</span><em>Got the job</em></div><div class="rb"><i style="--w:5%"></i></div></div>'+
    '<div><div class="lb"><span><b>Shop B</b> replied 3 hours later</span></div><div class="rb"><i style="--w:38%"></i></div></div>'+
    '<div class="you"><div class="lb"><span><b>You</b> replied next morning</span><em>Too late</em></div><div class="rb"><i style="--w:100%"></i></div></div></div>';
  if(p.z==='cells'){
    var g=QG[BAY], nx=g.p.split('x').length-1;
    for(i=0;i<10;i++) h+='<i class="'+g.p[i]+'" style="--d:'+i+'">'+(g.p[i]==='w'?'✓':g.p[i]==='x'?'✕':'–')+'</i>';
    return '<span class="vk">Example: your last 10 quotes</span><div class="cells">'+h+'</div><p class="vs"><b>'+nx+' of 10</b> never had the budget. <b>'+(nx*g.h)+' hours</b> gone. <span class="lg"><i class="w"></i>job <i class="x"></i>no budget <i class="o"></i>went elsewhere</span></p>';
  }
  if(p.z==='fu') return '<span class="vk">One quote, the next 21 days</span><div class="fu">'+
    [['s','Day 0','Quote sent'],['x','Day 3','No follow-up'],['x','Day 7','No follow-up'],['x','Day 14','No follow-up'],['l','Day 21','Booked elsewhere']]
      .map(function(d,k){ return '<span class="'+d[0]+'"><i style="--d:'+k+'"></i>'+d[1]+'<small>'+d[2]+'</small></span>' }).join('')+'</div>';
  if(p.z==='calls'){
    var n=b.updWk*3;
    for(i=0;i<n;i++) h+='<i style="--d:'+i+'">'+PHONE_I+'</i>';
    return '<span class="vk">Example: one week of “any update?” calls</span><div class="calls">'+h+'</div><p class="vs"><b>'+n+' calls</b> × 20 minutes = <b>'+b.updWk+' hours</b> off the tools, every week.</p>';
  }
  if(p.z==='inv'){
    var v=INV[BAY];
    return '<div class="inv"><div class="rh"><span>'+esc(v.h)+'</span><span>Status</span></div>'+
      v.r.map(function(r,k){ return '<div class="rl'+(k?' miss':'')+'"><span>'+esc(r[0])+'</span><b>'+esc(r[1])+'</b></div>' }).join('')+
      '<p class="vs"><b>'+esc(v.s)+'</b></p></div>';
  }
  return '<span class="vk">Example numbers</span><div class="stars">'+
    '<div class="sr"><span>Your shop · 38 reviews</span><b>4.3★</b><div class="rb"><i style="--w:18%"></i></div></div>'+
    '<div class="sr them"><span>The shop down the road · 212 reviews</span><b>4.9★</b><div class="rb"><i style="--w:100%"></i></div></div></div>';
}
/* the last 10 quotes, per shop: x count × hours × (quotes a year / 10) ≈ the unpaid hours in model() */
var QG={resto:{p:'xoxxwxxoxx',h:3},mod:{p:'xwxoxwxwxo',h:1.5},detail:{p:'wxwxowxwxw',h:1}};
var CYC=[
  {ic:'call',  l:'Answer',    t:'Every call and message answered', p:'A missed call gets a text back from your number within a minute, day or night.', e:'Nobody rings the next shop'},
  {ic:'ask',   l:'Qualify',   t:'It asks what you would ask',      p:'The car, the budget and the timing, before anyone at the shop spends a minute.', e:'Only real buyers reach you'},
  {ic:'photo', l:'Quote',     t:'A price in 15 minutes',           p:'Photos in, a quote from your own price sheet out. You approve it with one tap.', e:'Quotes out the same day'},
  {ic:'chase', l:'Follow up', t:'Every quote chased for 21 days',  p:'Friendly nudges that stop the moment they reply.', e:'Quiet quotes turn into jobs'},
  {ic:'cal',   l:'Book',      t:'Booked, with a deposit',          p:'Straight into your calendar, with reminders. Customers update themselves.', e:'Fewer no-shows, no chasing'},
  {ic:'star',  l:'Come back', t:'A review, then the next job',     p:'A review asked for at handover. A check-in months later brings them back.', e:'More stars, more repeat work'}
];
function clamp01(v){ return v<0?0:v>1?1:v }
/* ===== what we build: three dark cards that stack as you scroll; each fix flips from the pain to the cure ===== */
var BUILD=[
  {k:'Answer',t:'Every call, message and DM answered in seconds',items:[
    ['call','Never-miss front desk','“I’ll call him back at lunch.”','Every missed call gets a text back from your number in under a minute. After hours, an assistant answers and books the call-back.','Live by day 10',''],
    ['inbox','One inbox','“Who’s answering the DMs?”','Every channel in one place, answered in seconds in your voice. You take over when it’s a real job.','Live by day 10','Online bookings made after hours: 43%'],
    ['ask','Tyre-kicker filter','“Three hours on a guy who was just curious.”','Budget, timeline and the car, asked up front. Only buyers reach you.','Live by day 10','']]},
  {k:'Quote & book',t:'Prices in minutes, chased for 21 days, slots held by a deposit',items:[
    ['photo','15-minute photo quote','“Send me photos, I’ll get back to you.”','He uploads photos and gets three prices from your own price sheet. You approve with one tap.','Live by day 18',''],
    ['chase','Quote chaser','“He went quiet, so it’s a no.”','21 days of follow-up after every quote. It stops the second he replies.','Live by day 18','Firms that never replied to a lead: 23%'],
    ['shield','No-show shield','“He didn’t show. The bay sat empty.”','A deposit holds every slot. Reminders go out. Cancellations go to the waitlist.','Live by day 10','Fewer no-shows and late cancels: 23%']]},
  {k:'Keep them',t:'Updates without the phone calls, then the reviews and the repeat work',items:[
    ['doc','Build tracker','“Any update on my car?” Third time this week.','Photos from WhatsApp become a written update every Friday. Changes are signed and billed inside it.','Live by day 21',''],
    ['star','5-star engine','“Great car. Nobody asked for a review.”','Every customer is asked at the right moment. Replies drafted for you.','Live by day 18','Only use 4★ or more: 68%'],
    ['heart','Lifetime value engine','“Hundreds of past customers. None hear from me.”','Offers, check-ups and next stages go out on a schedule, booked into your calendar.','First send, days 7–14','']]}
];
function buildCards(){
  var host=$('mvs'); if(!host) return;
  host.innerHTML=BUILD.map(function(c,ci){
    return '<article class="mvc" style="--n:'+ci+'"><header><span class="mvn">0'+(ci+1)+'</span><div><h3>'+esc(c.k)+'</h3><p>'+esc(c.t)+'</p></div></header>'+
      c.items.map(function(it){
        return '<button class="hc" type="button" aria-pressed="false"><span class="hcf fa"><span class="hct"><span class="ic">'+ico(it[0])+'</span><b>'+esc(it[1])+'</b></span>'+
          '<span class="pain">'+esc(it[2])+'</span><span class="hf"><span>'+esc(it[4])+'</span><span class="hvl">Tap to see the fix</span></span></span>'+
          '<span class="hcf ba"><span class="how">How it’s solved</span><span class="cure">'+esc(it[3])+'</span>'+(it[5]?'<span class="stat">'+esc(it[5])+'</span>':'')+'</span></button>';
      }).join('')+'</article>';
  }).join('');
  $$('.hc',host).forEach(function(b){ b.onclick=function(){ var on=!b.classList.contains('open'); b.classList.toggle('open',on); b.setAttribute('aria-pressed',on?'true':'false') } });
  /* each card sinks back a little as the next one slides over it */
  var cards=$$('.mvc',host);
  if(!RM) onFrame.push(function(){
    for(var i=0;i<cards.length-1;i++){
      var a=cards[i].getBoundingClientRect(), b=cards[i+1].getBoundingClientRect();
      var q=clamp01((a.bottom-b.top)/Math.max(1,a.height)), k=Math.round(q*100);
      if(cards[i]._k===k) continue; cards[i]._k=k;
      cards[i].style.transform='scale('+(1-q*0.06).toFixed(3)+')'; cards[i].style.setProperty('--dk',(q*0.5).toFixed(2));
    }
  });
}

/* ===== the build portal: scroll moves the car through the build ===== */
var TRK={
  resto:{n:['Bare steel','Epoxy primer','Paint and clear','Handover'],ms:['Teardown and media blast','Epoxy primer and bodywork','Paint and clear','Reassembly and handover'],
    upd:[['Friday update · week 6','Shell is back from blasting. 31 new photos, and the rust repair on the rear quarters is mapped.'],['Friday update · week 14','Primer’s on and the panels are blocked straight. 23 new photos.'],['Friday update · week 22','Colour and clear are down. Cut and buff starts Monday.'],['Friday update · week 30','Reassembly done. Handover booked for Saturday 10 am, with the Build Book.']],
    co:'Change order: Wilwood 6-piston front brakes, <b>+$2,840</b>',h:'The page your collector checks. <span class="th">Instead of calling you.</span>',c:'Your Chevelle',u:'whitcombfab.com/build/chevelle-0148',img:['../img/chevelle-rough-a.webp','../img/chevelle-done-a.webp']},
  mod:{n:['Booked in','On the lift','On the dyno','Ready'],ms:['Booked in, parts checked','Coilovers and wheels fitted','Tune and dyno pulls','Alignment and handover'],
    upd:[['Update · day 1','The car is in and every part is here. 6 photos.'],['Update · day 2','Coilovers and wheels are on. 14 photos.'],['Update · day 3','Tune is done. Dyno sheet and video are in your job page.'],['Update · day 4','Alignment done. Ready to collect Friday from 2 pm.']],
    co:'Add-on: worn rear bushings, <b>+$640</b>',h:'The page your customer checks. <span class="th">Instead of calling you.</span>',c:'Job 0148 · the build so far',u:'northlineperformance.com/job/supra-0148',img:['../img/part-coil.webp']},
  detail:{n:['Wash and decon','Correction','PPF and ceramic','Ready'],ms:['Wash, decon and inspection','Two-stage paint correction','Front PPF and ceramic coat','Final check and handover'],
    upd:[['Update · day 1','Washed and decontaminated. 12 photos of the paint under the lights.'],['Update · day 2','Correction done. Before and after photos are in your job page.'],['Update · day 3','Front PPF is on and the ceramic is curing.'],['Update · day 4','Ready to collect tomorrow from 9 am. Aftercare guide attached.']],
    co:'Add-on: ceramic on the wheels, <b>+$350</b>',h:'The page your customer checks. <span class="th">Instead of calling you.</span>',c:'Job 0148 · correction and coating',u:'glasshousedetail.com/job/gt3-0148',img:['../img/911-wide.webp']}
};
function tracker(){
  var sec=$('tracker'); if(!sec) return function(){};
  var pv=$('pview'), last='';
  function paint(){
    var K=TRK[BAY];
    $('trh').innerHTML=K.h; $('trc').textContent=K.c; $('purl').textContent=K.u;
    pv.classList.toggle('one',K.img.length<2);
    $('pimA').src=K.img[0]; $('pimB').src=K.img[K.img.length-1];
    $$('.ms',sec).forEach(function(m,i){ m.innerHTML='<i>✓</i>'+esc(K.ms[i]) });
    var co=$('co'); co.classList.remove('ok'); co.querySelector('span').innerHTML=K.co; $('cov').textContent='Approve';
    last='';
  }
  onFrame.push(function(){
    var v=pv.getBoundingClientRect(); if(v.bottom<-300||v.top>innerHeight*1.4) return;
    var p=clamp01((innerHeight*0.85-v.top)/(innerHeight*0.95)), idx=p<0.3?0:p<0.62?1:p<0.9?2:3, key=Math.round(p*100)+BAY;
    if(key===last) return; last=key;
    var K=TRK[BAY];
    pv.style.setProperty('--fo',clamp01((p-0.4)/0.45).toFixed(3));
    $('sname').textContent=K.n[idx];
    $$('.ms',sec).forEach(function(m,i){ m.className='ms'+(i<idx?' done':(i===idx?' now':'')) });
    $('uwk').textContent=K.upd[idx][0]; $('utx').textContent=K.upd[idx][1];
  });
  $('cov').onclick=function(){ var co=$('co'), ok=co.classList.toggle('ok'); this.textContent=ok?'Approved ✓':'Approve' };
  paint();
  return paint;
}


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

  /* ---- the problems: each row morphs into a card when tapped; one open at a time ---- */
  var list=$('plist'), off={}, openI=-1;
  try{ off=JSON.parse(localStorage.getItem('webber.m.notus')||'{}') }catch(e){}
  var CHEV='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  function build(){
    list.innerHTML=PROBS.map(function(p,i){
      var tx=probText(p);
      return '<li class="pc" data-i="'+i+'"><button class="pch" type="button" aria-expanded="false" aria-controls="pd'+i+'">'+
        '<span class="pn">0'+(i+1)+'</span><span class="pq">'+esc(tx[0])+'</span><b class="pcv"></b>'+CHEV+'<span class="pb"><i></i></span></button>'+
        '<div class="pd" id="pd'+i+'" role="region"><div class="pdi"><div class="pdin">'+
          '<p style="--k:0">'+esc(tx[1])+'</p>'+
          '<div class="vz" style="--k:1">'+viz(p)+'</div>'+
          '<div class="pcost" style="--k:2"><div><span>'+(p.h?'Unpaid hours, a year':'Costs you, a year')+'</span><b class="pcb"></b></div>'+
          '<button class="nous" type="button" aria-pressed="false">Not us</button></div>'+
        '</div></div></div></li>';
    }).join('');
    $$('.pc',list).forEach(function(li){
      var i=+li.getAttribute('data-i');
      li.querySelector('.pch').onclick=function(){ toggle(i) };
      li.querySelector('.nous').onclick=function(e){ e.stopPropagation(); off[i]=!off[i]; try{ localStorage.setItem('webber.m.notus',JSON.stringify(off)) }catch(x){} paint() };
    });
    if(openI>-1) setOpen(openI,true,true);
    paint();
  }
  function setOpen(i,on,quiet){
    var li=list.children[i]; if(!li) return;
    li.classList.toggle('open',on); li.querySelector('.pch').setAttribute('aria-expanded',on?'true':'false');
    if(on && !quiet && !RM){
      /* once it has grown, make sure the whole card is in view */
      setTimeout(function(){ var r=li.getBoundingClientRect(), bar=60, lim=innerHeight-90;
        var d=r.top<bar?r.top-bar:(r.bottom>lim?Math.min(r.bottom-lim,r.top-bar):0); if(d) scrollBy({top:d,behavior:'smooth'}) },560);
    }
  }
  function toggle(i){
    var was=openI;
    if(was>-1) setOpen(was,false);
    openI=(was===i)?-1:i;
    if(openI>-1) setOpen(openI,true);
  }
  function paint(){
    var m=model(), vals=PROBS.map(function(p){ return p.h?0:p.v(m) }), mx=Math.max.apply(null,vals)||1, tot=0, hrs=0;
    PROBS.forEach(function(p,i){
      var li=list.children[i], val=p.h?Math.round(m[p.h])+' h':kfmt(vals[i]), w=p.h?Math.min(100,m[p.h]/3):vals[i]/mx*100;
      if(!off[i]){ if(p.h) hrs+=m[p.h]; else tot+=vals[i] }
      li.classList.toggle('off',!!off[i]);
      li.querySelector('.pcv').textContent=val;
      li.querySelector('.pcb').textContent=p.h?Math.round(m[p.h]).toLocaleString('en-US')+' h':money(vals[i]);
      li.querySelector('.pb i').style.setProperty('--w',w.toFixed(1)+'%');
      var nb=li.querySelector('.nous'); nb.setAttribute('aria-pressed',off[i]?'true':'false'); nb.textContent=off[i]?'Not us ✓':'Not us';
    });
    var tv=$('tot'); tv.setAttribute('data-count',Math.round(tot)); tv._c=0;
    if(tv._seen) countUp(tv); else tv.textContent=money(0);
    $('toth').textContent=Math.round(hrs).toLocaleString('en-US');
    $$('.seg button').forEach(function(b){ b.setAttribute('aria-checked',b.getAttribute('data-bay')===BAY?'true':'false') });
  }
  var calcBuild=$('rngs')?number(true):null, trkPaint=tracker();
  buildCards();
  $$('.seg button').forEach(function(b){ b.onclick=function(){ setBay(b.getAttribute('data-bay')); build(); paintThread(); personalise(); trkPaint(); if(calcBuild) calcBuild() } });
  var tv=$('tot');
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ if(es[0].isIntersecting&&!tv._seen){ tv._seen=1; countUp(tv) } },{threshold:.5}).observe(tv);
  build();

  /* ---- THE TURN (the desktop's): the problems lift off it, its words assemble with the scroll,
     then the paper comes back tile by tile ---- */
  var sec=$('twist'), words=[];
  $$('[data-tw]',sec).forEach(function(p){
    p.innerHTML=p.textContent.split(/\s+/).map(function(w){ return '<span>'+esc(w)+'</span>' }).join(' ');
  });
  words=$$('[data-tw] span',sec);
  var NW=words.length, pin=sec.querySelector('.twpin'), inner=sec.querySelector('.twc'), lastT='';
  var TT=$('twTiles'), tiles=[], tlast=-1;
  function grid(){
    var cell=64, c=Math.ceil(pin.offsetWidth/cell), r=Math.ceil(pin.offsetHeight/cell), h='';
    TT.style.gridTemplateColumns='repeat('+c+',1fr)'; TT.style.gridTemplateRows='repeat('+r+',1fr)';
    for(var k=0;k<c*r;k++) h+='<i></i>'; TT.innerHTML=h; tiles=[].slice.call(TT.children);
    tiles.forEach(function(t,k){ var x=k%c, y=Math.floor(k/c); t._d=(x+(r-1-y))/Math.max(1,c+r-2) });
    tlast=-1;
  }
  if(!RM){ grid(); var gw=innerWidth; addEventListener('resize',function(){ if(innerWidth!==gw){ gw=innerWidth; grid() } }) }
  onFrame.push(function(){
    var r=sec.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    var ih=innerHeight, y=-r.top;
    var p=RM?1:clamp01((y-ih*0.45)/(ih*0.7));
    var rv=RM?1:clamp01(y/ih), e=1-Math.pow(1-rv,3);
    var cv=RM?0:clamp01((y-(sec.offsetHeight-ih*1.62))/(ih*0.6));
    if(tiles.length){
      var tk=Math.round(cv*240);
      if(tk!==tlast){ tlast=tk;
        for(var q=0;q<tiles.length;q++){
          var v=clamp01((cv-tiles[q]._d*0.62)/0.38), e2=v*v*(3-2*v), sk=Math.round(e2*50);
          if(tiles[q]._k!==sk){ tiles[q]._k=sk; tiles[q].style.transform=sk?'scale('+(sk/50*1.04).toFixed(3)+') rotate('+((1-sk/50)*-18).toFixed(1)+'deg)':'scale(0)' }
        }
        TT.classList.toggle('full',cv>=1);
      }
    }
    var T='translate3d(0,'+((1-e)*9).toFixed(2)+'vh,0) scale('+(0.9+0.1*e-0.06*cv).toFixed(4)+')';
    if(T!==lastT){ inner.style.transform=T; lastT=T; pin.style.setProperty('--dim',((1-e)*0.55+cv*0.45).toFixed(3)) }
    for(var k=0;k<NW;k++){
      var v2=clamp01(p*NW*1.05-k*1.0), key=Math.round(v2*20);
      if(words[k]._k===key) continue; words[k]._k=key;
      words[k].style.opacity=(0.3+0.7*v2).toFixed(2);
      words[k].style.transform='translateY('+((1-v2)*0.32).toFixed(3)+'em)';
    }
  });

  /* ---- NIGHTFALL: a circle of night opens how it works ---- */
  var fl=$('flow');
  onFrame.push(function(){
    var r=fl.getBoundingClientRect(); if(r.top>innerHeight||r.bottom<0) return;
    var ih=innerHeight, t=RM?1:clamp01((ih-r.top)/(ih*0.9)), e=t*t*(3-2*t);
    var need=Math.hypot(fl.offsetWidth/2,ih-r.top)+40, R=RM?9999:Math.round(need*e);
    if(fl._k===R) return; fl._k=R; fl.style.setProperty('--iris',R+'px');
  });
  /* ---- STACK: how it works sticks by its bottom edge and sinks back as the missed call slides over ---- */
  var stk=$('stk'), fin=fl.querySelector('.fin'), w=$('watch');
  if(!RM){
    var size=function(){ stk.style.setProperty('--ft',Math.min(0,innerHeight-fl.offsetHeight)+'px') };
    size(); addEventListener('resize',size);
    var sl=-1;
    onFrame.push(function(){
      var r=w.getBoundingClientRect(); if(r.top>innerHeight||r.bottom<0) return;
      var q=clamp01((innerHeight-r.top)/innerHeight), k=Math.round(q*200);
      if(k===sl) return; sl=k;
      fin.style.transform='scale('+(1-q*0.07).toFixed(4)+') translateY('+(q*-2).toFixed(2)+'vh)';
      fl.style.setProperty('--sd',(q*0.6).toFixed(3));
    });
  }

  /* ---- the loop ---- */
  var ring=$('ring'), cc=$('cc'), eg=$('eg'), cd=$('cdesc'), N=CYC.length, cur=0, timer=0, pinned=0, inView=false, nds=[];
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
    cc.innerHTML='<span class="n">0'+(i+1)+'</span><h3>'+esc(c.t)+'</h3>';
    cd.textContent=c.p; eg.textContent='→ '+c.e;
    [cc,cd].forEach(function(el){ el.classList.remove('sw'); void el.offsetWidth; el.classList.add('sw') });
  }
  function tick(){ clearTimeout(timer); if(!inView||RM) return; timer=setTimeout(function(){ if(Date.now()-pinned>9000) show((cur+1)%N); tick() },3200) }
  show(0);
  if('IntersectionObserver' in window) new IntersectionObserver(function(es){ inView=es[0].isIntersecting; if(inView) tick(); else clearTimeout(timer) },{threshold:.3}).observe(ring);

  /* ---- one missed call, played by the scroll ---- */
  var thr=$('thr'), cap=$('wcap'), dots=$$('#wdots i'), done=$('wdone'), mb=$('mban'), msgs=[], shown=-1;
  function paintThread(){
    thr.innerHTML=THREAD[BAY].map(function(m){
      return '<div class="msg '+m.t+'">'+esc(m.x)+(m.img?'<img src="'+m.img+'" alt="" loading="lazy" decoding="async">':'')+
        (m.q?'<div class="q">'+m.q.map(function(r){ return '<div><span>'+esc(r[0])+'</span><span>'+esc(r[1])+'</span></div>' }).join('')+'</div>':'')+
        (m.b?'<span class="bt">'+esc(m.b)+'</span>':'')+(m.n?'<span class="n">'+esc(m.n)+'</span>':'')+'</div>';
    }).join('');
    msgs=$$('.msg',thr); shown=-2; play(true);
  }
  function play(force){
    var r=w.getBoundingClientRect(), span=w.offsetHeight-innerHeight, p=clamp01(-r.top/(span||1));
    var n=RM?msgs.length-1:Math.round(p*(msgs.length+1))-1;
    if(n===shown&&!force) return;
    if(n>shown && n>=0 && mb && !RM){ mb.classList.remove('hop'); void mb.offsetWidth; mb.classList.add('hop') }
    shown=n;
    msgs.forEach(function(m,i){ m.classList.toggle('in',i<=n) });
    var lift=0; msgs.forEach(function(m,i){ if(i>n) lift+=m.offsetHeight+6 });
    thr.style.transform='translateY('+lift+'px)';
    var th=THREAD[BAY], step=n>=0?th[Math.min(n,th.length-1)].k:-1;
    cap.textContent=n<0?'Scroll to play one missed call.':STEPS[BAY][step];
    dots.forEach(function(d,k){ d.classList.toggle('on',k<=step) });
    done.classList.toggle('on',n>=msgs.length-1);
    if(mb) mb.classList.toggle('doze',n<0);
  }
  onFrame.push(function(){ play(false) });
  paintThread(); personalise();

  /* start, inline */
  mountSu($('suHost'),'Home');
  /* floating "try it": not over the hero, the turn, the phone or the sign-up */
  var fab=$('fab'), hero=$('hero'), st=$('start');
  onFrame.push(function(){
    var mid=innerHeight*.5, over=function(el){ var b=el.getBoundingClientRect(); return b.top<mid && b.bottom>mid };
    var on=hero.getBoundingClientRect().bottom<0 && st.getBoundingClientRect().top>innerHeight*.9 && !over(w) && !over(sec) && !over($('number')) && !over($('zoom')) && !over($('build'));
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
function number(inHome){
  var KEYS=[['avg','Average job value'],['enq','Calls, DMs and forms a month'],['miss','Share missed or answered late'],['jobs','Jobs a year'],['past','Past customers in your phone']];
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
    $('rX').textContent=m.mult.toFixed(1)+'×'; $('rTier').textContent=m.t.name; $('rY1l').textContent='Year one, '+m.t.name;
    var L=[['Missed & late enquiries',m.A],['Quotes nobody chased',m.B],[BAY==='detail'?'No-shows':'Changes never billed',m.C],['Past customers never asked back',m.D]], mx=Math.max(m.A,m.B,m.C,m.D)||1;
    $('brk').innerHTML=L.map(function(l){ return '<div class="bl"><span>'+l[0]+'</span><b>'+money(l[1])+'</b><span class="rb"><i style="--w:'+(l[1]/mx*100).toFixed(1)+'%"></i></span></div>' }).join('');
  }
  if(!inHome) $$('.seg button').forEach(function(x){ x.onclick=function(){ setBay(x.getAttribute('data-bay')); build() } });
  $('save').onclick=function(){
    var a=acct(), m=model();
    if(!a||!a.email){ signUp('Your number'); return }
    a.numbers={bay:BAY,avg:V.avg,enq:V.enq,miss:V.miss,jobs:V.jobs,past:V.past,tot:Math.round(m.tot)}; saveAcct(a);
    sendLead('numbers',{email:a.email,business:a.business||'',numbers:a.numbers});
    $('save').textContent='Saved to your dashboard ✓';
  };
  var a=acct(); if(a&&a.numbers&&a.numbers.bay===BAY){ ['avg','enq','miss','jobs','past'].forEach(function(k){ if(a.numbers[k]!=null) V[k]=a.numbers[k] }) }
  build();
  return build;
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
function guarantee(){
  /* THROUGH THE x: hold, zoom into the x until it is the whole screen, arrive in the night */
  var z=$('zoom'), zt=$('zt'), zx=$('zx'), zk=$('zk'), zs=$('zs'), pin=z&&z.querySelector('.zpin'); if(!z||RM) return;
  var P=[252,251,227], Vd=[16,15,12], last='';
  function origin(){ zt.style.transformOrigin=(zx.offsetLeft+zx.offsetWidth*0.5).toFixed(1)+'px '+(zx.offsetTop+zx.offsetHeight*0.56).toFixed(1)+'px' }
  origin(); addEventListener('resize',origin); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(origin);
  onFrame.push(function(){
    var r=z.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight) return;
    var span=z.offsetHeight-innerHeight, p=clamp01(-r.top/span);
    var q=clamp01((p-0.1)/0.74), sc=1+Math.pow(q,3.4)*70;
    var bg=clamp01((p-0.66)/0.2), mix=function(i){ return Math.round(P[i]+(Vd[i]-P[i])*bg) };
    var key=sc.toFixed(2)+'|'+bg.toFixed(3); if(key===last) return; last=key;
    zt.style.transform='scale('+sc.toFixed(3)+')';
    var fo=(1-clamp01(p/0.2)).toFixed(3); zk.style.opacity=fo; zs.style.opacity=fo;
    zs.style.transform='translateY('+((1-fo)*30).toFixed(1)+'px)';
    pin.style.setProperty('--zbg','rgb('+mix(0)+','+mix(1)+','+mix(2)+')');
  });
  frame();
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
var inits={home:function(){ home(); guarantee() },pricing:pricing,guarantee:guarantee,days:days};
if(PAGE!=='home') pageNav();
if(inits[PAGE]) inits[PAGE]();
wire(document);
reveal();
if(location.hash==='#signin') signIn();
if(location.hash==='#start'&&PAGE==='home'){ var s=$('start'); if(s) setTimeout(function(){ s.scrollIntoView() },60) }
})();
