/* =====================================================================
   WEBBER — the client dashboard.
   One page, eight views, three states:
     prospect  signed up on webber.works, nothing bought yet (built from their sign-up)
     building  days 1-21: the build, what we need from them, approvals
     live      day 22 on: the scoreboard against their 3x number
   Where the data comes from, in order:
     ?p=TOKEN   a private project link -> projects/TOKEN.json (written by Ezra)
     ?example   the example build, labelled as an example everywhere
     an account from the sign-up on webber.works -> the prospect view
     otherwise  the sign-in screen
   Plans, prices, guarantees and the 21 days are copied from webber.works.
   If the offer changes there, change PLANS / PHASES / GUARANTEES here.
   ===================================================================== */
(function(){
'use strict';

/* ---------------- constants ---------------- */
var AKEY='webber.account', TKEY='webber.portal.token', SCKEY='webber.portal.scenario';
var EMAIL='ezra@webber.works';
/* Where uploaded files go: a receiving endpoint (see docs/SITE.md, open decision 6), or set
   uploadUrl in a project file). Empty: files stay on the client's device and the page says so. */
var UPLOAD_URL='';
var DAY=864e5;
var RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
var HOVER=matchMedia('(hover:hover)').matches;
var PHONE=matchMedia('(max-width: 900px)').matches;

var PLANS={
  nml:{ key:'nml', name:'Never Miss a Lead', setup:3500, monthly:497, target:10500, who:'Smaller and mobile detail shops',
    incl:[['Your website, rebuilt with all of this inside it','site'],['Front desk: missed-call text-back and a 24/7 AI receptionist','frontdesk'],
          ['One inbox for calls, texts, DMs and Google','inbox'],['Deposit booking and reminders','deposits'],['Google profile tune-up','gbp'],['The Monday scoreboard','scoreboard']],
    nots:['No photo quoting and no quote chaser','No build portal or change orders','No reactivation campaign to past customers'], next:'booked' },
  booked:{ key:'booked', name:'Booked-Solid Shop System', setup:9997, monthly:1497, target:29991, who:'Detail, PPF and ceramic studios doing $30k+ a month',
    incl:[['Everything in Never Miss a Lead','nml'],['15-minute photo quote and the 21-day quote chaser','photoquote,chaser'],['No-show shield, waitlist and digital check-in','noshow'],
          ['5-star engine and the lifetime value engine','reviews,ltv'],['Bonus: the “cash in 14 days” offer to your past customers','cash14'],['Monthly tuning against your 3× number','tuning']],
    nots:['No build portal, weekly build updates or e-signed change orders','Built around bookings, not long builds'], next:'autopilot' },
  autopilot:{ key:'autopilot', name:'Build Shop Autopilot', setup:14997, monthly:1997, target:44991, who:'Restomod and performance shops with $10k+ jobs',
    incl:[['Everything in the Booked-Solid system','booked'],['Build tracker portal on your 3D site','tracker'],['WhatsApp photos turned into a written update every week','whatsapp'],
          ['E-signed change orders and milestone invoices','changeorders'],['Tyre-kicker qualifying before you get on the phone','qualify'],['The Build Book at handover','buildbook']],
    nots:['It won’t fix labour shortages, install quality or parts lead times','You still approve every quote the system sends'], next:null }
};
var PLAN_AUTOS={
  nml:['site','frontdesk','inbox','deposits','gbp','scoreboard'],
  booked:['site','frontdesk','inbox','deposits','gbp','scoreboard','photoquote','chaser','noshow','reviews','ltv','cash14'],
  autopilot:['site','frontdesk','inbox','deposits','gbp','scoreboard','photoquote','chaser','noshow','reviews','ltv','cash14','tracker','whatsapp','changeorders','qualify','buildbook']
};
var AUTOS={
  site:{n:'Your new website',d:'Rebuilt with everything below inside it, on your domain.',day:21,ic:'globe'},
  frontdesk:{n:'Never-miss front desk',d:'Missed-call text-back in under a minute, and a 24/7 AI receptionist that knows your prices.',day:9,ic:'phone'},
  inbox:{n:'One inbox',d:'Calls, texts, DMs and Google messages in one place.',day:9,ic:'inbox'},
  deposits:{n:'Deposit booking & reminders',d:'A slot is only held with a deposit. Reminders go out on their own.',day:10,ic:'cal'},
  gbp:{n:'Google profile tune-up',d:'Categories, photos, services and hours set up to be found.',day:14,ic:'pin'},
  scoreboard:{n:'The Monday scoreboard',d:'Every Monday: what came in, what was booked, and from where.',day:21,ic:'chart'},
  photoquote:{n:'15-minute photo quote',d:'Customers send photos; you get a priced draft to approve.',day:13,ic:'cam'},
  chaser:{n:'21-day quote chaser',d:'Every quote followed up until they reply. It stops the second they do.',day:15,ic:'repeat'},
  noshow:{n:'No-show shield',d:'Deposits, a waitlist that fills gaps, and digital check-in.',day:17,ic:'shield'},
  reviews:{n:'5-star engine',d:'A review ask after every job, at the right moment.',day:16,ic:'star'},
  ltv:{n:'Lifetime value engine',d:'Check-ins months later that bring customers back.',day:18,ic:'heart'},
  cash14:{n:'“Cash in 14 days” offer',d:'A campaign to your past customers. Usually the first money in.',day:14,ic:'send'},
  tracker:{n:'Build tracker portal',d:'Your customers watch their car being built, on your 3D site.',day:17,ic:'layers'},
  whatsapp:{n:'Weekly build updates',d:'Your WhatsApp photos turned into a written update every week.',day:18,ic:'msg'},
  changeorders:{n:'E-signed change orders',d:'Every extra is priced, signed and invoiced. Nothing absorbed.',day:18,ic:'sign'},
  qualify:{n:'Tyre-kicker qualifying',d:'Budget and timeline asked before anyone gets your phone time.',day:16,ic:'filter'},
  buildbook:{n:'The Build Book',d:'A handover book of the whole build, for the customer to keep.',day:20,ic:'book'}
};
var PHASES=[
  {n:'Onboarding',a:1,b:3,s:'One 90-minute call. You send logins and prices.'},
  {n:'Every lead caught',a:4,b:10,s:'Text-back, one inbox, deposits.'},
  {n:'Past customers',a:7,b:14,s:'The first campaign. Usually the first money in.'},
  {n:'Quotes on autopilot',a:10,b:18,s:'Photo quotes, the chaser, reviews.'},
  {n:'Go live',a:18,b:21,s:'Your new site on your domain.'},
  {n:'Tune',a:22,b:90,s:'Weekly, against your 3× number.'}
];
/* who:'you' tasks are the client's part. Their completion day comes from the project file (P.you). */
var TASKS=[
  {id:'kickoff',ph:0,day:1,who:'both',t:'The 90-minute onboarding call',n:'Your prices, your hours, the jobs you want more of.'},
  {id:'price-sheet',ph:0,day:3,who:'you',t:'Send your price sheet',n:'Rough is fine. The 21-day clock starts when we have it.',go:'assets'},
  {id:'access',ph:0,day:3,who:'you',t:'Give us access (invites, never passwords)',n:'Google profile, domain, Meta and your phone line.',go:'assets'},
  {id:'checklist',ph:0,day:3,who:'us',t:'Write your dated go-live checklist',n:'Every step to day 21, with a date beside it.'},
  {id:'frontdesk',ph:1,day:9,who:'us',t:'Front desk: text-back and AI receptionist',auto:'frontdesk'},
  {id:'inbox',ph:1,day:9,who:'us',t:'One inbox for calls, texts, DMs and Google',auto:'inbox'},
  {id:'deposits',ph:1,day:10,who:'us',t:'Deposit booking and reminders',auto:'deposits'},
  {id:'test-call',ph:1,day:10,who:'you',t:'Ring your own line and try to stump it',n:'Tell us anything it gets wrong.'},
  {id:'past-list',ph:2,day:8,who:'you',t:'Export your past-customer list',n:'From your invoicing or booking software, or a spreadsheet.',plans:'booked,autopilot',go:'assets'},
  {id:'approve-campaign',ph:2,day:12,who:'you',t:'Approve the past-customer message',plans:'booked,autopilot',go:'build'},
  {id:'cash14',ph:2,day:14,who:'us',t:'Send the “cash in 14 days” offer',auto:'cash14',plans:'booked,autopilot'},
  {id:'gbp',ph:2,day:14,who:'us',t:'Google profile tune-up',auto:'gbp'},
  {id:'photoquote',ph:3,day:13,who:'us',t:'15-minute photo quote',auto:'photoquote',plans:'booked,autopilot'},
  {id:'chaser',ph:3,day:15,who:'us',t:'The 21-day quote chaser',auto:'chaser',plans:'booked,autopilot'},
  {id:'approve-quotes',ph:3,day:16,who:'you',t:'Approve your quote templates',plans:'booked,autopilot',go:'build'},
  {id:'reviews',ph:3,day:16,who:'us',t:'5-star engine',auto:'reviews',plans:'booked,autopilot'},
  {id:'qualify',ph:3,day:16,who:'us',t:'Tyre-kicker qualifying',auto:'qualify',plans:'autopilot'},
  {id:'noshow',ph:3,day:17,who:'us',t:'No-show shield, waitlist and check-in',auto:'noshow',plans:'booked,autopilot'},
  {id:'tracker',ph:3,day:17,who:'us',t:'Build tracker portal',auto:'tracker',plans:'autopilot'},
  {id:'ltv',ph:3,day:18,who:'us',t:'Lifetime value engine',auto:'ltv',plans:'booked,autopilot'},
  {id:'changeorders',ph:3,day:18,who:'us',t:'E-signed change orders and milestone invoices',auto:'changeorders',plans:'autopilot'},
  {id:'whatsapp',ph:3,day:18,who:'us',t:'WhatsApp photos into weekly updates',auto:'whatsapp',plans:'autopilot'},
  {id:'review-site',ph:4,day:19,who:'you',t:'Review your new site, page by page',go:'build'},
  {id:'buildbook',ph:4,day:20,who:'us',t:'The Build Book template',auto:'buildbook',plans:'autopilot'},
  {id:'sign-checklist',ph:4,day:20,who:'both',t:'Sign the go-live checklist together'},
  {id:'golive',ph:4,day:21,who:'us',t:'Switch your domain to the new site',auto:'site'},
  {id:'scoreboard',ph:4,day:21,who:'us',t:'First Monday scoreboard',auto:'scoreboard'},
  {id:'tune',ph:5,day:28,who:'us',t:'Weekly tuning against your 3× number'},
  {id:'monthly-review',ph:5,day:50,who:'you',t:'30-minute monthly review',n:'Part of the 3× promise.'},
  {id:'day90',ph:5,day:90,who:'both',t:'Day 90: the 3× check'}
];
var BAYS=[
  {id:'logo',n:'Logo & brand',h:'Your logo file, brand colours, any fonts.',need:1,ic:'spark'},
  {id:'work',n:'Photos of your work',h:'Finished cars, the shop, the team. Phone photos are fine: send the biggest you have.',need:12,ic:'cam'},
  {id:'prices',n:'Price sheet',h:'What you charge, even rough. The front desk quotes from it.',need:1,ic:'doc',clock:true},
  {id:'past',n:'Past-customer list',h:'A spreadsheet export is perfect. Used only for your own campaign.',need:1,ic:'users'},
  {id:'reviews',n:'Reviews & kind words',h:'Screenshots of messages or reviews you’re proud of.',need:3,ic:'star'},
  {id:'other',n:'Anything else',h:'Brochures, your old site, videos, build sheets.',need:0,ic:'plus'}
];
var ACCESS=[
  {id:'gbp',n:'Google Business Profile',h:'Profile settings → Managers → Add → '+EMAIL},
  {id:'domain',n:'Your domain',h:'Invite '+EMAIL+' at your registrar, or tell us who hosts it.'},
  {id:'meta',n:'Instagram & Facebook',h:'Meta Business settings → Partners → Add partner.'},
  {id:'phone',n:'Your phone line',h:'Tell us your carrier. Missed calls are forwarded; your number never changes.'},
  {id:'tools',n:'Booking or invoicing software',h:'If you use one, invite '+EMAIL+' as a user.'}
];

/* ---------------- tiny helpers ---------------- */
function $(id){ return document.getElementById(id) }
function $$(s,root){ return Array.prototype.slice.call((root||document).querySelectorAll(s)) }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c] }) }
function money(n){ return '$'+Math.round(n).toLocaleString('en-US') }
function kmoney(n){ return n>=1e4?'$'+(n/1000).toFixed(n>=1e5?0:1).replace(/\.0$/,'')+'k':money(n) }
function clamp(v,a,b){ return v<a?a:v>b?b:v }
function plural(n,w,ws){ return n+' '+(n===1?w:(ws||w+'s')) }
function fmtDate(d){ return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}) }
function fmtDay(d){ return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}) }
function store(k,v){ try{ if(v===undefined) return JSON.parse(localStorage.getItem(k)||'null'); localStorage.setItem(k,JSON.stringify(v)) }catch(e){ return null } }
function toast(t){ var el=$('toast'); el.textContent=t; el.classList.add('on'); clearTimeout(toast._t); toast._t=setTimeout(function(){ el.classList.remove('on') },3200) }
function firstName(s){ return String(s||'').trim().split(/\s+/)[0] }
function greeting(){ var h=new Date().getHours(); return h<12?'Good morning':h<18?'Good afternoon':'Good evening' }
function words(s,cls,start){ var i=start||0; return esc(s).split(/(\s+)/).map(function(w){ return /^\s+$/.test(w)||!w?w:'<span class="w'+(cls?' '+cls:'')+'" style="--i:'+(i++)+'">'+w+'</span>' }).join('') }

var IC={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  build:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  layers:'<path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
  upload:'<path d="M12 16V4M6 10l6-6 6 6M4 20h16"/>',
  plan:'<path d="M3 7h18v12H3zM3 11h18M7 15h4"/>',
  bill:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  msg:'<path d="M4 5h16v11H8l-4 4z"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  more:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>',
  bell:'<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
  inbox:'<path d="M3 13h5l2 3h4l2-3h5M5 5h14l2 8v6H3v-6z"/>',
  cal:'<path d="M4 6h16v14H4zM8 3v5M16 3v5M4 11h16"/>',
  pin:'<path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  cam:'<path d="M4 7h4l2-2h4l2 2h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3"/>',
  shield:'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  heart:'<path d="M12 20s-8-4.9-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.1 12 20 12 20z"/>',
  send:'<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
  sign:'<path d="M3 21h18M5 17l9.5-9.5 3 3L8 20H5zM14 6l2-2 4 4-2 2"/>',
  filter:'<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6M20 4v14h-6"/>',
  doc:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.6-5 7-5s6.2 1.5 7 5M16 4.5a3.5 3.5 0 0 1 0 7M18 15c2 .6 3.4 2.2 4 5"/>',
  spark:'<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  check:'<path d="m5 12 5 5L20 7"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>',
  x:'<path d="M6 6l12 12M18 6 6 18"/>',
  left:'<path d="m15 18-6-6 6-6"/>',right:'<path d="m9 18 6-6-6-6"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>'
};
function ic(n){ return '<svg viewBox="0 0 24 24" aria-hidden="true">'+(IC[n]||'')+'</svg>' }

/* ---------------- state ---------------- */
var P=null, MODE='gate', TOKEN='', D=0, STAGE='prospect', START=null, PLAN=null, LOCAL={}, LKEY='', ACC=null, SCEN='building';

function parseStart(s){
  if(!s) return null;
  var m=/^(-?\d+)d$/.exec(s);
  if(m){ var t=new Date(); t.setHours(0,0,0,0); return new Date(t.getTime()+(+m[1])*DAY) }
  var d=new Date(s+'T00:00:00'); return isNaN(d)?null:d;
}
function dayDate(n){ return new Date(START.getTime()+(n-1)*DAY) }
function hasPlan(list){ return !list || list.split(',').indexOf(PLAN.key)>-1 }
function myAutos(){ return PLAN_AUTOS[PLAN.key] }
function myTasks(){ return TASKS.filter(function(t){ return hasPlan(t.plans) }) }

function setup(){
  ACC=store(AKEY);
  PLAN=PLANS[P.plan]||PLANS.booked;
  LKEY='webber.portal.local.'+(TOKEN||MODE);
  LOCAL=store(LKEY)||{};
  LOCAL.appr=LOCAL.appr||{}; LOCAL.access=LOCAL.access||{}; LOCAL.msgs=LOCAL.msgs||[]; LOCAL.prefs=LOCAL.prefs||{digest:true,updates:true,needs:true};
  if(P.prospect){ STAGE='prospect'; D=0; START=new Date(Date.now()+7*DAY); START.setHours(0,0,0,0); return }
  var sc=P.scenarios&&P.scenarios[SCEN];
  START=parseStart((sc&&sc.start)||P.start)||new Date();
  var today=new Date(); today.setHours(0,0,0,0);
  D=Math.floor((today-START)/DAY)+1;
  if(P.asOf){ var a=parseStart(P.asOf); if(a) D=Math.floor((a-START)/DAY)+1 }
  STAGE=D<1?'prospect':D<=21?'building':'live';
}
function saveLocal(){ store(LKEY,LOCAL) }

/* ---------------- derived facts ---------------- */
function youDone(id){
  if(LOCAL.done&&LOCAL.done[id]) return true;
  var v=P.you&&P.you[id]; return v!=null&&v<=D;
}
function taskState(t){
  if(STAGE==='prospect') return 'next';
  if(t.who==='you'||t.who==='both'){
    if(t.id==='access') return accessDone()?'done':(D>=t.day?'you':'next');
    if(t.id==='sign-checklist'&&LOCAL.signed) return 'done';
    if(youDone(t.id)) return 'done';
    if(t.who==='both'&&t.day<D) return 'done';
    if(D>=t.day-3) return t.day<D?'late':'you';
    return 'next';
  }
  var us=P.us&&P.us[t.id]; if(us!=null) return us<=D?'done':(D>=t.day-3?'now':'next');
  if(t.day<D||(t.day===D&&t.id!=='day90')) return 'done';
  return D>=t.day-4?'now':'next';
}
function autoState(k){
  var a=AUTOS[k]; if(STAGE==='prospect') return 'queued';
  if(D>=a.day) return STAGE==='live'?'live':'ready';
  return D>=a.day-4?'building':'queued';
}
function accessDone(){
  if(P.sample&&D>3) return true;
  return ACCESS.every(function(a){ return LOCAL.access[a.id] || (P.access&&P.access[a.id]) });
}
function approvals(){
  return (P.approvals||[]).map(function(a){
    var ap=LOCAL.appr[a.id]!=null?LOCAL.appr[a.id]:a.approved;
    return {id:a.id,t:a.title,ready:a.ready,approved:ap,state:STAGE==='prospect'||a.ready>D?'draft':(ap!=null&&(LOCAL.appr[a.id]!=null||ap<=D))?'ok':'wait'};
  });
}
function yourPart(){
  var out=[];
  if(STAGE==='prospect'){
    if(ACC&&!ACC.sent&&ACC.business&&MODE==='prospect') out.push({t:'Send us your details',s:'So we can set up your demo line. One tap opens an email with everything filled in.',ic:'send',cta:'Send',
      href:'mailto:'+EMAIL+'?subject='+encodeURIComponent('Demo line \u2014 '+(ACC.business||ACC.name))+'&body='+encodeURIComponent('Name: '+(ACC.name||'')+'\nShop: '+(ACC.business||'')+'\nEmail: '+(ACC.email||'')+'\nMobile for the demo text: '+(ACC.phone||''))});
    out.push({t:'Call your demo line',s:'We set one up in your shop’s name, free. Ring it and watch it answer.',ic:'phone',href:'mailto:'+EMAIL+'?subject='+encodeURIComponent('Demo line for '+P.shop),cta:'Ask for it'});
    out.push({t:'Pick your plan',s:'We recommend '+PLAN.name+' from your numbers. Change it any time before you start.',ic:'plan',go:'plan',cta:'See plans'});
    out.push({t:'Book the 90-minute onboarding call',s:'Your 21 days start once we have your logins and price sheet.',ic:'cal',href:calHref(),cta:'Book'});
    out.push({t:'Start dropping your photos',s:'Optional now. It saves a day later.',ic:'upload',go:'assets',cta:'Open'});
    return out;
  }
  myTasks().forEach(function(t){
    var st=taskState(t);
    if((t.who==='you'||t.who==='both')&&(st==='you'||st==='late'))
      out.push({t:t.t,s:(st==='late'?'Waiting on you since '+fmtDate(dayDate(t.day))+'. ':'Due '+fmtDate(dayDate(t.day))+'. ')+(t.n||''),ic:t.id==='access'?'key':t.id==='test-call'?'phone':'check',go:t.go||'build',cta:'Open',late:st==='late',task:t.id});
  });
  approvals().forEach(function(a){ if(a.state==='wait') out.push({t:'Approve: '+a.t,s:'Ready since '+fmtDate(dayDate(a.ready))+'. Approve it or leave a note.',ic:'check',appr:a.id,cta:'Approve'}) });
  if(STAGE==='building'){
    var miss=BAYS.filter(function(b){ return b.need && bayCount(b.id)<b.need });
    if(miss.length) out.push({t:'Send your '+miss.map(function(b){ return b.n.toLowerCase() }).slice(0,2).join(' and '),s:plural(miss.length,'folder')+' still waiting for files.',ic:'upload',go:'assets',cta:'Upload'});
  }
  return out;
}
function cumulative(){
  var w=weeksShown(), c=0; return w.map(function(x){ c+=x.booked; return c });
}
function weeksShown(){
  var all=P.weekly||[]; if(STAGE!=='live') return [];
  if(!P.sample) return all;
  return all.slice(0,clamp(Math.floor((D-21)/7),0,all.length));
}
function bookedSoFar(){ var c=cumulative(); return c.length?c[c.length-1]:0 }
function goLive(){ return dayDate(21) }

/* billing: from the project file if it lists invoices; otherwise from the plan and pay mode */
function invoices(){
  if(P.invoices) return P.invoices.map(function(v){ return {id:v.id,date:parseStart(v.date)||dayDate(v.day||1),desc:v.desc,amt:v.amount,status:v.status||'due',url:v.url||''} });
  var out=[], half=Math.round(PLAN.setup*1.1/2), n=1;
  function inv(day,desc,amt){ var st=STAGE==='prospect'?'quote':(day<=D?(P.sample?'paid':((P.paid||[]).indexOf('W-'+pad(n))>-1?'paid':'due')):'upcoming');
    out.push({id:'W-'+pad(n++),date:dayDate(day),day:day,desc:desc,amt:amt,status:st,url:P.payUrl||''}) }
  if(P.pay==='full') inv(1,'Setup — '+PLAN.name,PLAN.setup);
  else { inv(1,'Setup, first half — '+PLAN.name,half); inv(21,'Setup, second half (at go-live)',half) }
  for(var m=0;m<4;m++){ var day=21+m*30; inv(day,STAGE==='prospect'?'Monthly fee, month '+(m+1):'Monthly — '+dayDate(day).toLocaleDateString('en-GB',{month:'long'}),PLAN.monthly) }
  return out;
}
function pad(n){ return (n<10?'00':n<100?'0':'')+n }

/* ---------------- loading ---------------- */
function qs(k){ var m=new RegExp('[?&]'+k+'(=([^&#]*))?').exec(location.search); return m?(m[2]!=null?decodeURIComponent(m[2]):''):null }
function boot(){
  var tok=qs('p');
  if(tok!=null && /^[a-z0-9-]{6,64}$/i.test(tok)){ store(TKEY,tok) }
  else tok=store(TKEY);
  var ex=qs('example');
  SCEN=store(SCKEY)||'building';
  if(ex!=null){ if(ex) SCEN=ex; return fetchProject('sample',true) }
  if(tok) return fetchProject(tok,false);
  var a=store(AKEY);
  if(a&&(a.email||a.name)){ MODE='prospect'; P=prospectFrom(a); return start() }
  MODE='gate'; renderGate();
}
function fetchProject(tok,isExample){
  fetch('projects/'+tok+'.json',{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json() }).then(function(j){
    P=j; TOKEN=isExample?'':tok; MODE=isExample?'example':'client';
    if(isExample){ var a=store(AKEY); if(a&&a.business) P.shop=a.business; if(a&&a.name) P.owner=firstName(a.name);
      if(SCEN==='prospect'){ var pp=prospectFrom(a||{}); pp.shop=P.shop; pp.owner=P.owner; pp.plan=P.plan; pp.sample=true; pp.scenarios=P.scenarios; P=pp } }
    start();
  }).catch(function(){
    if(!isExample){ try{ localStorage.removeItem(TKEY) }catch(e){} toast('That project link didn’t open. Ask Ezra for a fresh one.') }
    MODE='gate'; renderGate();
  });
}
function prospectFrom(a){
  var nm=a.numbers||{}, key='booked';
  for(var k in PLANS) if(PLANS[k].name===nm.tier) key=k;
  if(!nm.tier) key=nm.bay==='resto'||nm.bay==='mod'?'autopilot':'booked';
  return {prospect:true, shop:a.business||'Your shop', owner:firstName(a.name)||'', email:a.email||'', plan:key, estimate:nm.tot||0, bay:nm.bay||''};
}
function start(){
  setup(); renderShell(); route();
  addEventListener('hashchange',route);
}

/* ---------------- shell ---------------- */
var VIEWS=[
  {id:'overview',n:'Overview',ic:'home'},{id:'build',n:'Build',ic:'build'},{id:'assets',n:'Assets',ic:'upload'},
  {id:'results',n:'Results',ic:'chart'},{id:'plan',n:'Your plan',ic:'plan'},{id:'billing',n:'Billing',ic:'bill'},
  {id:'messages',n:'Messages',ic:'msg'},{id:'settings',n:'Settings',ic:'gear'}
];
function renderShell(){
  var nYou=yourPart().length, sideProg=STAGE==='prospect'?0:STAGE==='building'?Math.round(D/21*100):Math.round(clamp(bookedSoFar()/PLAN.target,0,1)*100);
  var nav=VIEWS.map(function(v){
    return '<a href="#/'+v.id+'" data-v="'+v.id+'">'+ic(v.ic)+'<span>'+v.n+'</span>'+(v.id==='overview'&&nYou?'<span class="badge">'+nYou+'</span>':'')+'</a>' }).join('');
  var tabs=[['overview','Home','home'],['build','Build','build'],['assets','Assets','upload'],['billing','Billing','bill'],['more','More','more']].map(function(t){
    return '<a href="#/'+t[0]+'" data-v="'+t[0]+'">'+ic(t[2])+t[1]+(t[0]==='overview'&&nYou?'<span class="badge">'+nYou+'</span>':'')+'</a>' }).join('');
  var who=P.owner||firstName(ACC&&ACC.name)||P.shop;
  $('app').innerHTML='<div class="amb" aria-hidden="true"><i></i><i></i><i></i></div><div class="topline" id="topline" aria-hidden="true"></div>'+
    '<aside class="side" aria-label="Dashboard">'+
      '<a class="brand" href="../" title="Back to webber.works">'+'<i></i>WEBBER</a>'+
      '<nav class="nav" aria-label="Sections"><span class="navInd" id="navInd" aria-hidden="true"></span>'+nav+'</nav><div class="grow"></div>'+
      '<div class="sideCard"><small>'+(STAGE==='live'?'Your 3× number':STAGE==='building'?'Build progress':'Not started yet')+'</small>'+
        '<b>'+(STAGE==='live'?kmoney(bookedSoFar())+' of '+kmoney(PLAN.target):STAGE==='building'?'Day '+D+' of 21':'Your 21 days start at onboarding')+'</b>'+
        '<div class="bar"><i style="--w:'+sideProg+'%"></i></div></div>'+
      '<div class="who"><span class="av">'+esc((P.shop||'?').charAt(0).toUpperCase())+'</span><div><b>'+esc(P.shop)+'</b><small>'+esc(PLAN.name)+'</small></div></div>'+
    '</aside>'+
    '<main class="main" id="main">'+
      '<header class="top"><h1 id="vt">Overview</h1><div class="sp"></div>'+
        '<span class="pill'+(STAGE==='live'?' good':'')+'"><i></i>'+(STAGE==='live'?'Live · day '+D+' of 90':STAGE==='building'?'Building · day '+D+' of 21':'Not started')+'</span>'+
        '<a class="iconBtn" href="#/overview" aria-label="'+plural(nYou,'thing')+' need you">'+ic('bell')+(nYou?'<span class="dot"></span>':'')+'</a>'+
        '<a class="iconBtn" href="#/settings" aria-label="Settings" style="text-decoration:none"><span class="av" style="width:32px;height:32px;font-size:12.5px">'+esc((who||'?').charAt(0).toUpperCase())+'</span></a>'+
      '</header>'+
      demoBanner()+
      '<div id="view"></div>'+
    '</main>'+
    '<nav class="tabs" aria-label="Sections">'+tabs+'</nav>';
  $$('.demo [data-sc]').forEach(function(b){ b.onclick=function(){ store(SCKEY,b.getAttribute('data-sc')); location.search='?example='+b.getAttribute('data-sc') } });
  var ex=$('exitDemo'); if(ex) ex.onclick=function(){ try{ localStorage.removeItem(SCKEY) }catch(e){} location.href=location.pathname };
}
function demoBanner(){
  if(MODE==='example') return '<div class="demo" role="note"><span><b>Example build.</b> Every name and number here is made up to show how your dashboard works.</span>'+
    '<span class="seg" role="group" aria-label="Show the example at">'+
      [['prospect','Not started'],['building','Building'],['live','Live']].map(function(s){ return '<button type="button" data-sc="'+s[0]+'" aria-pressed="'+(SCEN===s[0])+'">'+s[1]+'</button>' }).join('')+
    '</span><button type="button" class="link" id="exitDemo" style="min-height:36px">Leave the example</button></div>';
  if(MODE==='prospect') return '<div class="demo" role="note"><span><b>You haven’t started a build yet.</b> This is your space: it fills in from the onboarding call on. Already a client? Open the private link Ezra sent you. </span><a class="link" href="?example" style="min-height:36px">See an example build →</a></div>';
  return '';
}

function route(){
  var id=(location.hash.replace(/^#\/?/,'')||'overview').split('?')[0];
  var v=VIEWS.filter(function(x){ return x.id===id })[0] || (id==='more'?{id:'more',n:'More'}:VIEWS[0]);
  $$('.nav a,.tabs a').forEach(function(a){ var on=a.getAttribute('data-v')===v.id||(v.id!=='overview'&&a.getAttribute('data-v')==='more'&&['plan','messages','settings','results','more'].indexOf(v.id)>-1&&PHONE);
    if(a.getAttribute('data-v')===v.id||on) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current') });
  $('vt').textContent=v.n;
  document.title=v.n+' — '+(P.shop||'Webber');
  var host=$('view'); host.innerHTML='<div class="view">'+(R[v.id]||R.overview)()+'</div>';
  scrollTo(0,0);
  var tl=$('topline'); if(tl&&!RM){ tl.classList.remove('go'); void tl.offsetWidth; tl.classList.add('go') }
  var ind=$('navInd'), cur=document.querySelector('.nav a[aria-current]');
  if(ind){ if(cur){ ind.style.opacity=1; ind.style.transform='translateY('+(cur.offsetTop+10)+'px)'; ind.style.height=(cur.offsetHeight-20)+'px' } else ind.style.opacity=0 }
  after(host, v.id);
}

/* ---------------- views ---------------- */
var R={};

R.overview=function(){
  var you=yourPart(), h='';
  var name=P.owner||firstName(ACC&&ACC.name)||'';
  var head, line, stats, acts;
  if(STAGE==='prospect'){
    head=greeting()+(name?', '+name:'')+'. Your build starts the day we talk.';
    line='Nothing is built yet, and nothing is owed. When you’re ready, it’s <b>one 90-minute call and a few taps</b>, and your shop is live <b>21 days</b> after we have your logins and price sheet.';
    stats=[['Recommended plan',PLAN.name.replace(' Shop System','').replace('Build Shop ','')],P.estimate?['Slipping a year (your estimate)',kmoney(P.estimate)]:['Live in','21 days'],['Your part',plural(you.length,'step')]];
    acts='<a class="btn blue" href="'+calHref()+'">Book the onboarding call</a><a class="btn ghost" href="#/plan">Compare plans</a>';
  } else if(STAGE==='building'){
    var ph=PHASES.filter(function(p){ return D>=p.a&&D<=p.b }).pop()||PHASES[0];
    head=greeting()+(name?', '+name:'')+'. Day '+D+' of 21.';
    line='We’re in <b>'+ph.n+'</b>: '+ph.s.toLowerCase()+' Go-live is booked for <b>'+fmtDate(goLive())+'</b>.'+(you.length?' <b>'+plural(you.length,'thing needs','things need')+' you.</b>':' Nothing needs you right now.');
    stats=[['Go-live',fmtDate(goLive())],['Built so far',myAutos().filter(function(k){ return autoState(k)==='ready' }).length+' of '+myAutos().length],['Your part',you.length?plural(you.length,'item'):'All clear']];
    acts='<a class="btn blue" href="#/build">See the build</a><a class="btn ghost" href="#/assets">Send assets</a>';
  } else {
    var b=bookedSoFar(), pct=Math.round(b/PLAN.target*100);
    head=greeting()+(name?', '+name:'')+'. You’re '+pct+'% of the way to 3×.';
    line='<b>'+money(b)+'</b> booked through the system since go-live, against <b>'+money(PLAN.target)+'</b> by day 90. '+(90-D>0?(90-D)+' days to go.':'Day 90 has passed.');
    stats=[['Booked',kmoney(b)],['Day',D+' of 90'],['Avg reply',(P.replySeconds||'—')+(P.replySeconds?' s':'')]];
    acts='<a class="btn blue" href="#/results">Open the scoreboard</a><a class="btn ghost" href="#/build">Updates</a>';
  }
  h+='<section class="hero fxhost"><div class="fxbg" data-fx="tron" data-preset="portalTiles" aria-hidden="true"></div>'+sparks(PHONE?8:16)+
    '<div><h2 class="wa">'+(function(){ var c=head.indexOf('. ')+2, lead=head.slice(0,c); return words(lead)+' '+words(head.slice(c),'gr',lead.split(/\s+/).length) })()+'</h2>'+
    '<p>'+line+'</p><div class="heroStats">'+stats.map(function(s){ return '<div class="hs"><small>'+esc(s[0])+'</small><b>'+esc(s[1])+'</b></div>' }).join('')+'</div>'+
    '<div class="heroActs">'+acts+'</div></div>'+stackHtml()+'</section>';

  h+='<div class="grid" style="margin-top:18px">';
  /* your part */
  h+='<section class="card c7 tilt'+(you.length?' glow':'')+'"><div class="cardHd"><div><span class="k">Your part</span><h2>'+(you.length?'What we need from you':'Nothing needs you right now')+'</h2>'+
    '<p class="sub">'+(STAGE==='building'?'The 21-day clock only moves when these are done.':STAGE==='live'?'The 3× promise needs a 30-minute review once a month.':'Four steps, in any order.')+'</p></div></div>'+
    (you.length?'<div class="todo">'+you.slice(0,5).map(todoHtml).join('')+'</div>':'<div class="empty">All clear. We’ll ping you the moment something needs you.</div>')+'</section>';
  /* ring or gauge */
  if(STAGE==='live') h+='<section class="card c5 tilt glow"><span class="k">The 3× promise</span><h2>Booked through the system</h2><p class="sub">Every booking is tagged to the automation that won it.</p>'+gaugeHtml(bookedSoFar(),PLAN.target)+'</section>';
  else h+='<section class="card c5 tilt"><span class="k">'+(STAGE==='building'?'Build progress':'Your 21 days')+'</span><h2>'+(STAGE==='building'?'On track for '+fmtDate(goLive()):'Starts with one call')+'</h2>'+
    '<div style="display:flex;align-items:center;gap:22px;margin-top:16px;flex-wrap:wrap">'+ringHtml(STAGE==='building'?D/21:0,STAGE==='building'?String(D):'0',STAGE==='building'?'of 21 days':'days in')+
    '<div style="flex:1;min-width:160px">'+PHASES.slice(0,5).map(function(p){ var st=phaseState(p); return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;font-size:14px"><span>'+esc(p.n)+'</span>'+chip(st)+'</div>' }).join('')+'</div></div></section>';

  /* live: KPIs */
  if(STAGE==='live'){
    var w=weeksShown(), sum=function(k){ return w.reduce(function(a,x){ return a+x[k] },0) };
    h+=kpi('c3','Calls answered',sum('calls'),'',w.map(function(x){ return x.calls }))+kpi('c3','Missed calls texted back',sum('textbacks'),'',w.map(function(x){ return x.textbacks }))+
       kpi('c3','Quotes won',sum('won'),' of '+sum('quotes'),w.map(function(x){ return x.won }))+kpi('c3','New reviews',sum('reviews'),'',w.map(function(x){ return x.reviews }));
  }
  /* carousel + feed */
  h+='<section class="card c7"><div class="cardHd"><div><span class="k">Your new site</span><h2>Page by page</h2><p class="sub">Drag to turn. Tap Approve when a page is right.</p></div>'+
     (P.previewUrl?'<a class="link" href="'+esc(P.previewUrl)+'" target="_blank" rel="noopener">Open preview '+ic('arrow').replace('<svg','<svg style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2"')+'</a>':'')+'</div>'+carouselHtml()+'</section>';
  h+='<section class="card c5"><div class="cardHd"><div><span class="k">Latest</span><h2>From Ezra</h2></div><a class="link" href="#/build">All updates</a></div>'+feedHtml(3)+'</section>';
  /* plan + money */
  h+='<section class="card c6 tilt"><span class="k">Your plan</span><h2>'+esc(PLAN.name)+'</h2><p class="sub">'+money(PLAN.setup)+' setup + '+money(PLAN.monthly)+' a month from go-live. Guarantee: '+money(PLAN.target)+' booked in 90 days, or no monthly fee until it is.</p>'+
     '<div style="margin-top:14px"><a class="btn sm ghost" href="#/plan">What’s included</a></div></section>';
  var nx=invoices().filter(function(v){ return v.status!=='paid' })[0];
  h+='<section class="card c6 tilt"><span class="k">Billing</span><h2>'+(STAGE==='prospect'?'Nothing to pay yet':nx?'Next: '+money(nx.amt)+' on '+fmtDate(nx.date):'All paid')+'</h2>'+
     '<p class="sub">'+(STAGE==='prospect'?'You pay once you’ve heard your demo line and chosen a plan. In full, or half now and half at go-live.':nx?esc(nx.desc)+'.':'Nothing outstanding.')+'</p>'+
     '<div style="margin-top:14px"><a class="btn sm ghost" href="#/billing">Open billing</a></div></section>';
  h+='</div>';
  return h;
};

function todoHtml(x){
  var act=x.appr?'<button class="btn sm blue" type="button" data-appr="'+x.appr+'">'+x.cta+'</button>'
    :x.href?'<a class="btn sm" href="'+esc(x.href)+'">'+x.cta+'</a>'
    :'<a class="btn sm" href="#/'+(x.go||'build')+'">'+x.cta+'</a>';
  return '<div class="td'+(x.late?' late':'')+'"><span class="ic">'+ic(x.ic)+'</span><div class="grow"><b>'+esc(x.t)+'</b><small>'+esc(x.s)+'</small></div>'+act+'</div>';
}
function phaseState(p){
  if(STAGE==='prospect') return 'next';
  if(D>p.b) return 'done'; if(D>=p.a) return 'now'; return 'next';
}
function chip(st,txt){
  var L={done:'Done',now:'In progress',next:'Coming up',you:'Needs you',late:'Waiting on you',live:'Live',ready:'Ready · on test',building:'Building',queued:'Queued',ok:'Approved',wait:'Needs your OK',draft:'In progress',paid:'Paid',due:'Due',upcoming:'Upcoming',quote:'If you start'};
  var C={done:'done',ok:'done',paid:'done',live:'done',ready:'now',now:'now',building:'now',due:'you',you:'you',wait:'you',late:'late'};
  return '<span class="chip '+(C[st]||'next')+'"><i></i>'+esc(txt||L[st]||st)+'</span>';
}
function ringHtml(f,big,small){
  var r=56, c=2*Math.PI*r;
  return '<div class="ring"><svg viewBox="0 0 132 132"><circle class="tr" cx="66" cy="66" r="'+r+'"/><circle class="fl" cx="66" cy="66" r="'+r+'" stroke-dasharray="'+c.toFixed(1)+'" stroke-dashoffset="'+c.toFixed(1)+'" data-off="'+(c*(1-clamp(f,0,1))).toFixed(1)+'"/></svg>'+
    '<div class="ct"><div><b class="num" data-count="'+esc(big)+'">'+esc(big)+'</b><small>'+esc(small)+'</small></div></div></div>';
}
function gaugeHtml(v,t){
  var f=clamp(v/t,0,1), L=Math.PI*120;
  return '<div class="gauge"><svg viewBox="-10 -10 280 150"><path class="gt" d="M10 130 A120 120 0 0 1 250 130"/>'+
    '<path class="gf" d="M10 130 A120 120 0 0 1 250 130" stroke-dasharray="'+L.toFixed(1)+'" stroke-dashoffset="'+L.toFixed(1)+'" data-off="'+(L*(1-f)).toFixed(1)+'"/></svg>'+
    '<div class="gv"><b class="num" data-count="'+v+'" data-fmt="money">'+money(v)+'</b><small>of '+money(t)+' · '+Math.round(f*100)+'%</small></div></div>';
}
function kpi(cls,label,v,suffix,series){
  return '<section class="card '+cls+' kpi tilt"><span class="k">'+esc(label)+'</span><span class="v"><span class="num" data-count="'+v+'">'+v+'</span><small style="font-size:15px;color:var(--mute);font-weight:600">'+esc(suffix||'')+'</small></span>'+
    sparkHtml(series)+'<span class="d">Since go-live'+(P.sample?' · example':'')+'</span></section>';
}
function sparkHtml(s){
  if(!s||s.length<2) return '';
  var mx=Math.max.apply(null,s)||1, mn=Math.min.apply(null,s), W=200, H=38;
  var pts=s.map(function(v,i){ return [i/(s.length-1)*W, H-4-((v-mn)/((mx-mn)||1))*(H-8)] });
  var d='M'+pts.map(function(p){ return p[0].toFixed(1)+' '+p[1].toFixed(1) }).join(' L');
  return '<svg class="spark" viewBox="0 0 200 38" preserveAspectRatio="none"><path d="'+d+' L200 38 L0 38Z" fill="url(#ag)"/><path class="sl" pathLength="1" d="'+d+'" fill="none" stroke="#1f5cff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>';
}

/* the stack: six layers of the site, lit as each phase is built */
function stackHtml(){
  var L=[['Accounts, domain, your prices',0],['Front desk & one inbox',1],['Past-customer campaign',2],['Quotes, reviews & no-shows',3],['Your new site, live',4],['Tuning to 3×',5]];
  var layers=L.map(function(l,i){
    var st=phaseState(PHASES[l[1]]); var cls=st==='done'?' built':st==='now'?' now':'';
    return '<div class="layer'+cls+'" style="--i:'+i+'"><div class="ui"><i></i><i></i></div><span class="tag">'+esc(l[0])+'</span></div>' }).join('');
  return '<div class="stackWrap" id="stackWrap" aria-hidden="true"><div class="stack" id="stack">'+layers+'</div>'+
    '<div class="stackKey"><span style="--k:linear-gradient(135deg,#1f5cff,#38c4ff)">Built</span><span style="--k:#38c4ff">Building now</span><span style="--k:rgba(160,190,255,.35)">Coming up</span></div></div>';
}

/* the 3D carousel of the site's pages */
function carouselHtml(){
  var shop=esc(P.shop), A=approvals(), apOf=function(id){ return A.filter(function(a){ return a.id===id })[0] };
  var pages=[
    {t:'Home',u:'/',appr:'home',body:'<h4>'+shop+'</h4><div class="ln2"></div><div class="ln2 s"></div><div class="ph"></div><span class="cta">Get a quote</span>'},
    {t:'Front desk',u:'/ text',appr:'textback',body:'<h4>It answers.</h4><div class="msg">Missed you — this is '+shop+'. What can we do for your car?</div><div class="msg me">Price for a full respray?</div><div class="msg">From your price sheet: … Want a slot for a look?</div>'},
    {t:'Booking',u:'/book',appr:'site',body:'<h4>Pick a slot</h4><div class="fld"></div><div class="fld"></div><div class="ln2 s"></div><span class="cta">Hold it with a deposit</span>'}
  ];
  if(PLAN.key!=='nml') pages.splice(1,0,{t:'Photo quote',u:'/quote',appr:'quotes',body:'<h4>Send 3 photos</h4><div class="ph" style="height:60px"></div><div class="fld"></div><span class="cta">Get my price in 15 min</span>'});
  if(PLAN.key==='autopilot') pages.push({t:'Build tracker',u:'/build/your-car',appr:'site',body:'<h4>Your car, week 6</h4><div class="ph" style="height:70px"></div><div class="ln2"></div><div class="ln2 s"></div><span class="cta">See the change order</span>'});
  pages.push({t:'Reviews',u:'/reviews',appr:'site',body:'<h4>★★★★★</h4><div class="ln2"></div><div class="ln2 s"></div><div class="ln2"></div><div class="ln2 s"></div>'});
  CAR.pages=pages;
  return '<div class="car" id="car" role="region" aria-roledescription="carousel" aria-label="Pages of your new site"><div class="carRing" id="carRing">'+
    pages.map(function(p,i){ var a=apOf(p.appr), st=STAGE==='prospect'?'queued':a?a.state:'draft';
      return '<article class="pg" data-i="'+i+'" aria-label="'+esc(p.t)+'"><div class="bar"><i></i><i></i><i></i><span>'+shop.toLowerCase().replace(/[^a-z0-9]+/g,'')+'.com'+esc(p.u)+'</span></div><div class="in">'+p.body+'</div><div class="st">'+chip(st==='queued'?'next':st,st==='queued'?'Not started':null)+'</div></article>' }).join('')+
    '</div><div class="carNav"><button type="button" id="carPrev" aria-label="Previous page">'+ic('left')+'</button><span class="lbl" id="carLbl" aria-live="polite"></span>'+
    '<button type="button" id="carNext" aria-label="Next page">'+ic('right')+'</button></div></div>';
}
var CAR={pages:[]};

function feedHtml(n){
  var list=(P.updates||[]).filter(function(u){ return STAGE!=='prospect'&&u.day<=D }).slice().reverse();
  if(!list.length) return '<div class="empty">Ezra writes here as the build moves — at least once a week. The first update lands after your onboarding call.</div>';
  return '<div class="feed">'+list.slice(0,n||99).map(function(u){ return '<div class="fi"><small>'+fmtDate(dayDate(u.day))+' · day '+u.day+'</small><b>'+esc(u.title)+'</b><p>'+esc(u.body)+'</p></div>' }).join('')+'</div>';
}

R.build=function(){
  var h='<div class="grid">';
  var f=STAGE==='prospect'?0:clamp((D-.5)/21,0,1);
  h+='<section class="card c12"><div class="cardHd"><div><span class="k">The 21 days</span><h2>'+(STAGE==='prospect'?'Live 21 days after we have your logins and price sheet':STAGE==='building'?'Day '+D+' of 21 · go-live '+fmtDate(goLive()):'Live since '+fmtDate(goLive()))+'</h2>'+
     '<p class="sub">Your part: one call and a few taps. The clock starts when we have your logins and your price sheet.</p></div></div>'+
     '<div class="tline">'+(STAGE==='building'?'<b class="tdot" style="left:'+(f*100).toFixed(1)+'%;top:25px"></b>':'')+'<span class="today" style="left:'+(f*100).toFixed(1)+'%">'+(STAGE==='prospect'?'Not started':STAGE==='live'?'Live':'Today · day '+D)+'</span><div class="rail"><i data-w="'+(f*100).toFixed(1)+'%"></i></div></div>'+
     '<div class="ph6">'+PHASES.map(function(p){ var st=phaseState(p); return '<div class="phc '+st+'"><small>Days '+p.a+'–'+p.b+'</small><b>'+esc(p.n)+'</b>'+chip(st)+'</div>' }).join('')+'</div></section>';
  /* tasks by phase */
  h+='<section class="card c7"><div class="cardHd"><div><span class="k">Every step</span><h2>Who does what, and when</h2></div></div><div class="tasks">'+
    myTasks().slice().sort(function(a,b){ return a.day-b.day }).map(function(t){ var st=taskState(t);
      var date=STAGE==='prospect'?'Day '+t.day:fmtDate(dayDate(t.day));
      return '<div class="tk '+(st==='done'?'done':st==='now'||st==='you'||st==='late'?'now':'')+'"><span class="ck">'+ic('check')+'</span><div><b>'+esc(t.t)+'</b><small>'+(t.who==='you'?'You':t.who==='both'?'You and Ezra':'Ezra')+' · '+date+(t.n?' · '+esc(t.n):'')+'</small></div>'+chip(st)+'</div>' }).join('')+'</div></section>';
  /* approvals + checklist */
  var A=approvals();
  h+='<section class="card c5"><div class="cardHd"><div><span class="k">Approvals</span><h2>Nothing goes live without your OK</h2></div></div><div class="tasks">'+
    (A.length?A.map(function(a){ return '<div class="tk '+(a.state==='ok'?'done':a.state==='wait'?'now':'')+'"><span class="ck">'+ic('check')+'</span><div><b>'+esc(a.t)+'</b><small>'+(a.state==='draft'?'Being made':a.state==='ok'?'Approved':'Ready for you')+'</small></div>'+
      (a.state==='wait'?'<button class="btn sm blue" type="button" data-appr="'+a.id+'">Approve</button>':chip(a.state))+'</div>' }).join(''):'<div class="empty">Each page and message comes here for your OK before it goes live.</div>')+'</div>'+
    '<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><span class="k">The go-live checklist</span><p class="sub" style="margin-top:0">A dated checklist we both sign. It’s what the “live in 21 days” guarantee is measured against.</p>'+
    (STAGE==='prospect'?'<p class="sub">Written after your onboarding call.</p>':LOCAL.signed||D>20?'<p style="margin:10px 0 0;font-weight:600;color:var(--good)">'+ic('check').replace('<svg','<svg style="width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.5;vertical-align:-3px"')+' Signed</p>'
      :'<button class="btn sm" type="button" id="signCk"'+(D<18?' disabled':'')+'>'+(D<18?'Ready to sign on day 18':'Sign the checklist')+'</button>')+'</div></section>';
  /* automations */
  h+='<section class="card c12"><div class="cardHd"><div><span class="k">What’s being built</span><h2>Your automations</h2><p class="sub">Each one is tested on a test number before it touches a real customer.</p></div></div><div class="auto">'+
    myAutos().map(function(k){ var a=AUTOS[k], st=autoState(k); return '<div class="au tilt'+(st==='live'||st==='ready'?' live':'')+'"><span class="ic">'+ic(a.ic)+'</span><b>'+esc(a.n)+'</b><p>'+esc(a.d)+'</p>'+chip(st,st==='queued'&&STAGE!=='prospect'?'From day '+(a.day-4):null)+'</div>' }).join('')+'</div></section>';
  h+='<section class="card c12"><div class="cardHd"><div><span class="k">Updates</span><h2>Every update, newest first</h2></div></div>'+feedHtml()+'</section>';
  return h+'</div>';
};

/* ---------------- assets ---------------- */
var FILES=[], CURBAY='work';
function bayCount(id){ var pre=(P.assets&&P.assets[id])||(P.sample&&STAGE!=='prospect'?{logo:1,work:D>5?9:4,prices:1,past:D>=12?1:0,reviews:2,other:0}[id]:0)||0; return pre+FILES.filter(function(f){ return f.bay===id }).length }
R.assets=function(){
  var h='<div class="grid">';
  h+='<section class="card c12"><div class="cardHd"><div><span class="k">Send us your stuff</span><h2>Drop it into the right folder</h2><p class="sub">'+
     (STAGE==='building'?'Your price sheet and logins start the 21-day clock. Everything else helps us make it look like your shop.':STAGE==='live'?'New photos keep the site and the build updates fresh. Send them whenever.':'Optional for now. Anything you send now saves a day later.')+'</p></div></div>'+
     '<div class="bays">'+BAYS.map(function(b){ var n=bayCount(b.id), w=b.need?clamp(n/b.need,0,1)*100:n?100:0;
       return '<button type="button" class="bay tilt'+(b.id===CURBAY?' on':'')+'" data-bay="'+b.id+'" aria-pressed="'+(b.id===CURBAY)+'"><span class="ic" style="width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:var(--ice);color:var(--blue);margin-bottom:10px">'+ic(b.ic).replace('<svg','<svg style="width:19px;height:19px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round"')+'</span><b>'+esc(b.n)+'</b><small>'+esc(b.h)+'</small>'+
         '<div class="meter"><i style="--w:'+w.toFixed(0)+'%"></i></div><div class="n">'+(b.need?Math.min(n,b.need)+' of '+b.need:plural(n,'file'))+(b.clock?' · starts the clock':'')+'</div></button>' }).join('')+'</div></section>';
  var bay=BAYS.filter(function(b){ return b.id===CURBAY })[0];
  var url=P.uploadUrl||UPLOAD_URL;
  h+='<section class="card c7"><label class="drop" id="drop" for="fileIn"><span class="big">'+ic('upload')+'</span><b>Drop files for “'+esc(bay.n)+'”</b><small>or tap to choose · photos, PDFs, spreadsheets, videos</small>'+
     '<input type="file" id="fileIn" multiple class="sr"></label><div class="files" id="files"></div>'+
     '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px"><button type="button" class="btn blue" id="sendFiles">Send to Ezra</button><small id="sendNote" style="color:var(--mute);flex:1;min-width:200px">'+
     (url?'Files go straight into your shop’s folder.':MODE==='example'?'Example: nothing is sent anywhere.':'Sending is switched on when your build starts. Until then your files stay safely on this device, ready to go.')+'</small></div></section>';
  h+='<section class="card c5"><div class="cardHd"><div><span class="k">Access</span><h2>Logins, the safe way</h2><p class="sub">Every one of these is an invite into an account that stays in your name.</p></div></div>'+
     '<div class="warnBox" style="margin-bottom:14px">'+ic('lock')+'<span><b>Never send a password</b> here, by email or by text. If something asks for one, tell Ezra instead.</span></div>'+
     '<div class="access">'+ACCESS.map(function(a){ var on=!!(LOCAL.access[a.id]||(P.access&&P.access[a.id])||(P.sample&&D>3));
       return '<div class="acc"><div class="grow"><b>'+esc(a.n)+'</b><small>'+esc(a.h)+'</small></div><span class="tgWrap"><button type="button" class="tg" data-acc="'+a.id+'" aria-pressed="'+on+'" aria-label="'+esc(a.n)+' done"></button></span></div>' }).join('')+'</div></section>';
  return h+'</div>';
};

/* files live in IndexedDB: a phone photo is 3-6 MB, far past what localStorage holds */
var DB=null;
function db(cb){
  if(DB) return cb(DB);
  if(!window.indexedDB) return cb(null);
  var r=indexedDB.open('webber-portal',1);
  r.onupgradeneeded=function(){ r.result.createObjectStore('files',{keyPath:'id'}) };
  r.onsuccess=function(){ DB=r.result; cb(DB) }; r.onerror=function(){ cb(null) };
}
function loadFiles(cb){ db(function(d){ if(!d){ cb(); return } var out=[], tx=d.transaction('files','readonly').objectStore('files').openCursor();
  tx.onsuccess=function(e){ var c=e.target.result; if(c){ if(c.value.proj===LKEY) out.push(c.value); c.continue() } else { FILES=out; cb() } } }) }
function putFile(f){ db(function(d){ if(d) d.transaction('files','readwrite').objectStore('files').put(f) }) }
function delFile(id){ db(function(d){ if(d) d.transaction('files','readwrite').objectStore('files').delete(id) }) }
function addFiles(list){
  Array.prototype.forEach.call(list,function(fl){
    var f={id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),proj:LKEY,bay:CURBAY,name:fl.name,size:fl.size,type:fl.type,added:Date.now(),sent:false,blob:fl};
    FILES.push(f); putFile(f);
  });
  var dz=$('drop'); if(dz) burstAt(dz);
  route(); toast(plural(list.length,'file')+' added to “'+BAYS.filter(function(b){ return b.id===CURBAY })[0].n+'”');
}
function filesHtml(){
  var mine=FILES.filter(function(f){ return f.bay===CURBAY });
  if(!mine.length) return '';
  return mine.map(function(f){
    var th=/^image\//.test(f.type)?'<span class="th" style="background-image:url('+URL.createObjectURL(f.blob)+')"></span>':'<span class="th">'+esc((f.name.split('.').pop()||'').slice(0,4))+'</span>';
    return '<div class="fl" data-f="'+f.id+'">'+th+'<div><b>'+esc(f.name)+'</b><small>'+(f.size<1048576?Math.max(1,Math.round(f.size/1024))+' KB':(f.size/1048576).toFixed(1)+' MB')+' · '+(f.sent?'Sent':'On this device')+'</small></div>'+
      '<button type="button" class="x" data-del="'+f.id+'" aria-label="Remove '+esc(f.name)+'">'+ic('x')+'</button><div class="prog"><i style="--w:'+(f.sent?100:0)+'%"></i></div></div>' }).join('');
}
function sendFiles(){
  var url=P.uploadUrl||UPLOAD_URL, todo=FILES.filter(function(f){ return !f.sent });
  if(!todo.length){ toast('Nothing new to send.'); return }
  if(MODE==='example'){ toast('Example build: nothing was sent.'); return }
  if(!url){ toast('Kept on this device. Sending opens when your build starts.'); return }
  var btn=$('sendFiles'); btn.disabled=true; var left=todo.length;
  todo.forEach(function(f){
    var r=new FileReader();
    r.onload=function(){
      var body=JSON.stringify({token:TOKEN,shop:P.shop,bay:f.bay,name:f.name,type:f.type,data:String(r.result).split(',')[1]});
      fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:body}).then(function(){
        f.sent=true; putFile(f); var row=document.querySelector('[data-f="'+f.id+'"] .prog i'); if(row) row.style.setProperty('--w','100%');
      }).catch(function(){}).then(function(){ if(--left===0){ btn.disabled=false; route(); toast('Sent. Ezra gets a note with every file.') } });
    };
    r.readAsDataURL(f.blob);
  });
}

/* ---------------- plan ---------------- */
R.plan=function(){
  var h='<div class="grid">';
  var autos=myAutos();
  h+='<section class="card c5"><span class="k">Your plan</span><div class="passWrap"><div class="pass" id="pass" tabindex="0" role="button" aria-label="Your plan card. Press to turn it over.">'+
     '<div class="face"><small>Webber · '+(STAGE==='prospect'?'Recommended':'Member since '+fmtDay(START))+'</small><div class="pn">'+esc(PLAN.name)+'</div><span class="chipc"></span>'+
       '<div class="pp"><b>'+money(PLAN.setup)+'</b> <span>+ '+money(PLAN.monthly)+'/mo</span></div><div class="gtee">'+'Guarantee: '+kmoney(PLAN.target)+' booked in 90 days</div></div>'+
     '<div class="face back"><small>What it does</small><ul>'+PLAN.incl.slice(0,6).map(function(x){ return '<li>'+esc(x[0])+'</li>' }).join('')+'</ul></div>'+
     '</div></div><p class="sub" style="text-align:center">Drag or tap to turn it over. For: '+esc(PLAN.who)+'.</p></section>';
  h+='<section class="card c7"><div class="cardHd"><div><span class="k">Included</span><h2>Everything in '+esc(PLAN.name)+'</h2></div></div><div class="incl">'+
    autos.map(function(k){ return '<div class="ii"><span class="grow">'+esc(AUTOS[k].n)+'</span>'+chip(autoState(k))+'</div>' }).join('')+
    (PLAN.key!=='nml'?'<div class="ii"><span class="grow">Monthly tuning against your 3× number</span>'+chip(STAGE==='live'?'live':'queued',STAGE==='live'?'Running':'From go-live')+'</div>':'')+
    '</div><div style="margin-top:16px"><span class="k">What this plan doesn’t do</span><ul class="nots">'+PLAN.nots.map(function(n){ return '<li>'+esc(n)+'</li>' }).join('')+'</ul></div></section>';
  /* guarantees */
  var b=bookedSoFar();
  var G=[
    ['試','Hear it answer your own shop’s calls first','A free demo line in your shop’s name, before you pay.',STAGE==='prospect'?chip('you','Ask for yours'):chip('done','Done')],
    ['三','3× your setup fee booked in 90 days','Or no monthly fee until it is. Still short at day 180? Your whole setup fee back.',STAGE==='live'?chip(b>=PLAN.target?'done':'now',Math.round(b/PLAN.target*100)+'% · day '+D+' of 90'):chip('next','Counts from day 1')],
    ['期','Live in 21 days','Or your first month is free. Measured against the go-live checklist we both sign.',STAGE==='live'?chip('done','Met · '+fmtDate(goLive())):STAGE==='building'?chip('now','Booked for '+fmtDate(goLive())):chip('next','From your logins & prices')],
    ['答','Every enquiry answered, or $100 back','For each one missed because of something on our side.',STAGE==='live'?chip('done',(P.missedOurSide||0)+' missed · $'+((P.missedOurSide||0)*100)+' credit'):chip('next','From go-live')],
    ['自','Leave after 90 days and keep everything','30 days’ notice. It’s all built in accounts in your name.',STAGE==='prospect'?chip('next','No lock-in'):chip('done','Earliest exit '+fmtDate(dayDate(90)))],
    ['一','We won’t build it for the shop down the road','One shop per trade, per city. Written into your contract.',chip(STAGE==='prospect'?'next':'done',STAGE==='prospect'?'Held when you sign':'Yours')]
  ];
  h+='<section class="card c12"><div class="cardHd"><div><span class="k">Your guarantees</span><h2>Six promises, and where each one stands</h2>'+
     '<p class="sub">The 3× promise needs a few things from you: logins within 5 days, quotes approved within 4 business hours, your price sheet kept current, the past-customer campaign allowed to run, booked jobs honoured, and a 30-minute review once a month. Refunds are capped at the setup fee.</p></div></div>'+
     '<div class="gts">'+G.map(function(g){ return '<div class="gt tilt"><span class="kj" aria-hidden="true">'+g[0]+'</span><b>'+esc(g[1])+'</b><p>'+esc(g[2])+'</p>'+g[3]+'</div>' }).join('')+'</div></section>';
  /* other plans */
  var nx=PLAN.next&&PLANS[PLAN.next];
  if(STAGE==='prospect'){
    h+=Object.keys(PLANS).map(function(k){ var p=PLANS[k]; return '<section class="card c4 tilt'+(k===PLAN.key?'" style="border-color:rgba(31,92,255,.55);box-shadow:0 0 0 3px rgba(31,92,255,.12),var(--shadow)':'')+'"><span class="k">'+(k===PLAN.key?'Recommended for you':'For '+esc(p.who.toLowerCase()))+'</span><h2>'+esc(p.name)+'</h2>'+
      '<p class="sub"><b style="color:var(--ink);font-size:20px;font-family:var(--disp)">'+money(p.setup)+'</b> + '+money(p.monthly)+' a month from go-live</p><p class="sub">Guarantee: '+money(p.target)+' booked in 90 days.</p>'+
      '<div style="margin-top:14px"><a class="btn sm '+(k===PLAN.key?'blue':'ghost')+'" href="'+calHref(p.name)+'">Talk about this one</a></div></section>' }).join('');
  } else if(nx){
    h+='<section class="card c12 up"><span class="k" style="color:var(--nmute)">If you outgrow it</span><h2>'+esc(nx.name)+'</h2><p class="sub">'+money(nx.setup)+' + '+money(nx.monthly)+' a month · for '+esc(nx.who.toLowerCase())+'. It adds:</p>'+
       '<ul>'+nx.incl.slice(1).map(function(x){ return '<li>'+esc(x[0])+'</li>' }).join('')+'</ul><a class="btn blue" href="'+calHref(nx.name)+'">Talk to Ezra about it</a></section>';
  }
  return h+'</div>';
};

/* ---------------- billing ---------------- */
R.billing=function(){
  var inv=invoices(), paid=inv.filter(function(v){ return v.status==='paid' }), nx=inv.filter(function(v){ return v.status==='due'||v.status==='upcoming' })[0];
  var paidSum=paid.reduce(function(a,v){ return a+v.amt },0), setupTotal=P.pay==='full'?PLAN.setup:Math.round(PLAN.setup*1.1/2)*2;
  var setupPaid=paid.filter(function(v){ return /^Setup/.test(v.desc) }).reduce(function(a,v){ return a+v.amt },0);
  var h='<div class="grid"><div class="c12 tiles">';
  if(STAGE==='prospect'){
    h+='<div class="bt dark"><small>Owed today</small><b>$0</b><span>Nothing is due until you start.</span></div>'+
       '<div class="bt"><small>'+esc(PLAN.name)+' setup</small><b>'+money(PLAN.setup)+'</b><span>Or '+money(Math.round(PLAN.setup*1.1/2))+' × 2 (+10%)</span></div>'+
       '<div class="bt"><small>Monthly, from go-live</small><b>'+money(PLAN.monthly)+'</b><span>Not before your site is live.</span></div>'+
       '<div class="bt"><small>Guarantee</small><b>'+kmoney(PLAN.target)+'</b><span>Booked in 90 days, or no monthly fee.</span></div>';
  } else {
    h+='<div class="bt dark"><small>Next payment</small><b>'+(nx?money(nx.amt):'$0')+'</b><span>'+(nx?fmtDate(nx.date)+' · '+esc(nx.desc):'Nothing scheduled')+'</span></div>'+
       '<div class="bt"><small>Setup fee</small><b>'+money(setupPaid)+'</b><span>paid of '+money(setupTotal)+(P.pay!=='full'?' (split, +10%)':'')+'</span></div>'+
       '<div class="bt"><small>Monthly fee</small><b>'+money(PLAN.monthly)+'</b><span>'+(STAGE==='live'?'Since '+fmtDate(goLive()):'Starts at go-live, '+fmtDate(goLive()))+'</span></div>'+
       '<div class="bt"><small>Paid to date</small><b class="num" data-count="'+paidSum+'" data-fmt="money">'+money(paidSum)+'</b><span>'+plural(paid.length,'invoice')+'</span></div>';
  }
  h+='</div>';
  h+='<section class="card c7"><div class="cardHd"><div><span class="k">Invoices</span><h2>'+(STAGE==='prospect'?'What you’d pay, and when':'Every invoice')+'</h2></div></div><div class="tblWrap"><table><thead><tr><th>Invoice</th><th>Date</th><th>What for</th><th class="r">Amount</th><th>Status</th><th></th></tr></thead><tbody>'+
     inv.map(function(v){ var act=v.status==='due'?(v.url?'<a class="btn sm blue" href="'+esc(v.url)+'" target="_blank" rel="noopener">Pay</a>':'<span style="font-size:13px;color:var(--mute)">Emailed to you</span>'):v.status==='paid'?'<a class="link" href="#" data-rcpt="'+v.id+'">Receipt</a>':'';
       return '<tr><td class="num">'+v.id+'</td><td>'+(STAGE==='prospect'?'Day '+(v.day||1):fmtDate(v.date))+'</td><td>'+esc(v.desc)+'</td><td class="r num">'+money(v.amt)+'</td><td>'+chip(v.status)+'</td><td class="r">'+act+'</td></tr>' }).join('')+
     '</tbody></table></div></section>';
  h+='<section class="card c5"><span class="k">How you pay</span><h2>'+(P.pay==='full'?'In full, up front':'Half to start, half at go-live')+'</h2><p class="sub">'+(P.pay==='full'?'One payment to start. The monthly fee starts when you go live.':'Splitting adds 10%. The monthly fee starts at go-live.')+'</p>'+
     '<div class="warnBox" style="margin-top:16px">'+ic('lock')+'<span><b>Paid through PayPal.</b> Your card stays with PayPal — we never see it or store it. Every invoice comes by email with a PayPal link.</span></div>'+
     '<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><span class="k">The 3× rule on your bill</span><p class="sub" style="margin-top:0">If you haven’t booked '+money(PLAN.target)+' through the system by day 90, the monthly fee stops until you have. Still short at day 180? Your whole setup fee back.</p></div></section>';
  if(STAGE==='live'){
    h+='<section class="card c12"><div class="cardHd"><div><span class="k">Worth it?</span><h2>What it booked against what you’ve paid</h2><p class="sub">Booked through the system, by week since go-live.'+(P.sample?' Example figures.':'')+'</p></div></div><div id="roi"></div>'+
       '<div class="legend"><span style="--k:#1f5cff">Booked through the system</span><span style="--k:#0a0e17">Paid to Webber</span></div></section>';
  }
  return h+'</div>';
};

/* ---------------- results ---------------- */
R.results=function(){
  var h='<div class="grid">';
  if(STAGE!=='live'){
    h+='<section class="card c12"><span class="k">The Monday scoreboard</span><h2>Counting starts at go-live'+(STAGE==='building'?', '+fmtDate(goLive()):'')+'</h2><p class="sub">From then, every Monday: calls answered, missed calls texted back, quotes sent and won, new reviews, and every booking tagged to the automation that won it — against your 3× number of '+money(PLAN.target)+'.</p>'+
       '<div id="ghost" style="margin-top:18px;opacity:.55"></div></section>';
    return h+'</div>';
  }
  var w=weeksShown(), sum=function(k){ return w.reduce(function(a,x){ return a+x[k] },0) };
  h+=kpi('c3','Booked through the system',bookedSoFar(),'',cumulative()).replace('data-count="'+bookedSoFar()+'"','data-count="'+bookedSoFar()+'" data-fmt="money"').replace('>'+bookedSoFar()+'<','>'+money(bookedSoFar())+'<');
  h+=kpi('c3','Calls answered',sum('calls'),'',w.map(function(x){ return x.calls }))+kpi('c3','Quotes won',sum('won'),' of '+sum('quotes'),w.map(function(x){ return x.won }))+
     '<section class="card c3 kpi tilt"><span class="k">Average reply</span><span class="v"><span class="num" data-count="'+(P.replySeconds||0)+'">'+(P.replySeconds||0)+'</span><small style="font-size:15px;color:var(--mute);font-weight:600"> seconds</small></span><span class="d">Every reply is in the inbox log'+(P.sample?' · example':'')+'</span></section>';
  h+='<section class="card c8"><div class="cardHd"><div><span class="k">Your 3× number</span><h2>'+money(bookedSoFar())+' of '+money(PLAN.target)+'</h2><p class="sub">Running total by week since go-live. The dotted line is the pace you’re on.'+(P.sample?' Example figures.':'')+'</p></div></div>'+
     '<div id="area"></div><div class="legend"><span style="--k:#1f5cff">Booked</span><span class="dash">3× your setup fee</span><span style="--k:#9db8ff">Pace to day 90</span></div></section>';
  h+='<section class="card c4"><div class="cardHd"><div><span class="k">Who won it</span><h2>Bookings by automation</h2></div></div><div class="hbars" id="byAuto"></div></section>';
  h+='<section class="card c6"><div class="cardHd"><div><span class="k">Where they came from</span><h2>Enquiries by channel</h2></div></div><div class="hbars" id="chan"></div></section>';
  h+='<section class="card c6"><div class="cardHd"><div><span class="k">5-star engine</span><h2>Your Google reviews</h2></div></div><div style="display:grid;grid-template-columns:minmax(0,1fr);gap:22px">'+
     '<div data-fx="rating" data-preset="portalStars" data-props="'+esc(JSON.stringify({data:P.reviewsBefore||'5, 1',title:'Before'}))+'"></div>'+
     '<div data-fx="rating" data-preset="portalStars" data-props="'+esc(JSON.stringify({data:P.reviewsNow||P.reviewsBefore||'5, 1',title:'Now'}))+'"></div></div></section>';
  return h+'</div>';
};

/* ---------------- messages ---------------- */
R.messages=function(){
  var list=(P.messages||[]).filter(function(m){ return STAGE!=='prospect'&&m.day<=D }).map(function(m){ return {from:m.from,text:m.text,when:fmtDate(dayDate(m.day))} })
    .concat(LOCAL.msgs.map(function(m){ return {from:'you',text:m.text,when:new Date(m.at).toLocaleString('en-GB',{weekday:'short',hour:'2-digit',minute:'2-digit'})} }));
  var h='<div class="grid"><section class="card c8"><div class="cardHd"><div><span class="k">Messages</span><h2>You and Ezra</h2><p class="sub">Ezra reads every message himself.</p></div></div>'+
    '<div class="thread" id="thread">'+(list.length?list.map(function(m){ return '<div class="bub '+(m.from==='you'?'you':'')+'">'+esc(m.text)+'<small>'+(m.from==='you'?'You':'Ezra')+' · '+esc(m.when)+'</small></div>' }).join(''):'<div class="empty">Ask anything. Questions about the build, the bill or an idea you had at 11pm.</div>')+'</div>'+
    '<form class="compose" id="compose"><label class="sr" for="msgIn">Message</label><textarea id="msgIn" placeholder="Write to Ezra…" required></textarea><button class="btn blue" type="submit">Send</button></form></section>';
  h+='<section class="card c4"><span class="k">Talk it through</span><h2>Book a call</h2><p class="sub">15 minutes, about anything. The monthly 30-minute review is booked here too.</p><div style="margin-top:14px"><a class="btn" href="'+calHref()+'">Book a call</a></div>'+
     '<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><span class="k">Email</span><a class="link" href="mailto:'+EMAIL+'">'+EMAIL+'</a></div></section></div>';
  return h;
};

/* ---------------- settings ---------------- */
R.settings=function(){
  var a=ACC||{}, pr=LOCAL.profile||{};
  var h='<div class="grid"><section class="card c7"><span class="k">Your shop</span><h2>Details</h2><form id="prof" style="margin-top:16px">'+
    field('pShop','Shop name',pr.shop||P.shop)+field('pName','Your name',pr.name||a.name||P.owner||'')+field('pMail','Email',pr.email||a.email||P.email||'','email')+field('pPhone','Mobile',pr.phone||a.phone||'','tel')+
    '<button class="btn" type="submit">Save</button></form></section>';
  var prefs=[['digest','The Monday scoreboard','Every Monday, by email.'],['updates','Build updates','When Ezra posts an update.'],['needs','When something needs me','An approval, a missing file, an invoice.']];
  h+='<section class="card c5"><span class="k">Notifications</span><h2>What we send you</h2><div class="access" style="margin-top:14px">'+prefs.map(function(p){
    return '<div class="acc"><div class="grow"><b>'+p[1]+'</b><small>'+p[2]+'</small></div><span class="tgWrap"><button type="button" class="tg" data-pref="'+p[0]+'" aria-pressed="'+!!LOCAL.prefs[p[0]]+'" aria-label="'+p[1]+'"></button></span></div>' }).join('')+'</div>'+
    '<div style="margin-top:18px;padding-top:16px;border-top:1px solid var(--line)"><span class="k">Your data</span><p class="sub" style="margin-top:0">Your website, your numbers and every automation are built in accounts in your name. Leave after 90 days and keep all of it.</p>'+
    '<button class="btn ghost sm" type="button" id="signOut" style="margin-top:12px">Sign out of this device</button></div></section></div>';
  return h;
};
function field(id,l,v,t){ return '<div class="field"><label for="'+id+'">'+l+'</label><input id="'+id+'" type="'+(t||'text')+'" value="'+esc(v)+'" autocomplete="off"></div>' }

/* phones: the views that don't fit in the tab bar */
R.more=function(){
  return '<div class="grid">'+[['results','Results','The Monday scoreboard and your 3× number.','chart'],['plan','Your plan','What’s included and your six guarantees.','plan'],
    ['messages','Messages','You and Ezra.','msg'],['settings','Settings','Your details, notifications, sign out.','gear']].map(function(x){
    return '<a class="card c12 td" href="#/'+x[0]+'" style="text-decoration:none;color:inherit"><span class="ic">'+ic(x[3])+'</span><div class="grow"><b>'+x[1]+'</b><small>'+x[2]+'</small></div>'+ic('right').replace('<svg','<svg style="width:18px;height:18px;stroke:var(--mute);fill:none;stroke-width:2"')+'</a>' }).join('')+'</div>';
};

function calHref(about){ return P&&P.calendarUrl?P.calendarUrl:'mailto:'+EMAIL+'?subject='+encodeURIComponent((about?'About '+about:'A call')+' — '+((P&&P.shop)||'my shop')) }

/* ---------------- after a view is in the page ---------------- */
function after(host,id){
  /* Framer components (Tron Tiles, Rating Breakdown) */
  $$('[data-fx]',host).forEach(function(el){ if(window.__fxMount) window.__fxMount(el) });
  /* count up */
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); countUp(e.target) }) },{threshold:.4});
  $$('[data-count]',host).forEach(function(el){ if(!isNaN(+el.getAttribute('data-count'))) io.observe(el) });
  /* rings, gauges and rails fill once they're in the page */
  requestAnimationFrame(function(){ requestAnimationFrame(function(){
    $$('[data-off]',host).forEach(function(el){ el.style.strokeDashoffset=el.getAttribute('data-off') });
    $$('.tline .rail i',host).forEach(function(el){ el.style.width=el.getAttribute('data-w') });
    $$('.hb .tr i',host).forEach(function(el){ el.style.width=el.getAttribute('data-w') });
  }) });
  tilt(host); reveal(host); magnet(host);
  $$('[data-appr]',host).forEach(function(b){ b.onclick=function(){ approve(b.getAttribute('data-appr'),b) } });
  if($('stackWrap')){ stack3d(); parallax() }
  if($('car')) carousel();
  if(id==='assets') wireAssets();
  if(id==='plan') pass3d();
  if(id==='results') charts();
  if(id==='billing'&&$('roi')) roiChart();
  if(id==='messages') wireMessages();
  if(id==='settings') wireSettings();
  var sc=$('signCk'); if(sc) sc.onclick=function(){ burstAt(sc); LOCAL.signed=true; saveLocal(); toast('Signed. Ezra signs it too and you both get a copy.'); renderShell(); route() };
}
/* ---------------- v2 motion helpers ---------------- */
function sparks(n){
  if(RM) return '';
  var o=''; for(var i=0;i<n;i++) o+='<i class="spk" aria-hidden="true" style="left:'+(4+Math.random()*92).toFixed(1)+'%;--t:'+(7+Math.random()*7).toFixed(1)+'s;--dl:-'+(Math.random()*12).toFixed(1)+'s;--dx:'+Math.round(Math.random()*60-30)+'px"></i>';
  return o;
}
/* cards on screen rise in sequence; the rest rise as they scroll in */
function reveal(host){
  var els=$$('.view .card,.view .tiles>.bt',host);
  if(RM||!('IntersectionObserver' in window)) return;
  var vis=0;
  els.forEach(function(el){ el.classList.add('rv') });
  var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target);
    e.target.style.setProperty('--d',Math.min(vis++,8)); e.target.classList.add('in');
    setTimeout(function(){ e.target.classList.remove('rv','in'); e.target.style.removeProperty('--d') },1700) }) },{threshold:.08,rootMargin:'0px 0px -6% 0px'});
  requestAnimationFrame(function(){ els.forEach(function(el){ io.observe(el) }); setTimeout(function(){ vis=0 },600) });
}
/* primary buttons lean a few pixels toward the pointer */
function magnet(host){
  if(!HOVER||RM) return;
  $$('.btn.blue,.heroActs .btn',host).forEach(function(b){
    b.classList.add('mag');
    b.addEventListener('pointermove',function(e){ var r=b.getBoundingClientRect(); b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.18).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.28).toFixed(1)+'px)' });
    b.addEventListener('pointerleave',function(){ b.style.transform='' });
  });
}
/* a small burst of blue and white from an element: approved, signed, sent */
function burstAt(el){
  if(RM) return;
  var r=el.getBoundingClientRect(), d=document.createElement('div'), C=['#1f5cff','#38c4ff','#4d86ff','#ffffff','#0a0e17'], h='<b></b>';
  for(var i=0;i<18;i++){ var a=Math.PI*2*i/18+Math.random()*.4, dist=50+Math.random()*60;
    h+='<i style="--c:'+C[i%C.length]+';--x:'+(Math.cos(a)*dist).toFixed(0)+'px;--y:'+(Math.sin(a)*dist).toFixed(0)+'px;--r:'+Math.round(Math.random()*540-270)+'deg"></i>' }
  d.className='burst'; d.style.left=(r.left+r.width/2)+'px'; d.style.top=(r.top+r.height/2)+'px'; d.innerHTML=h;
  document.body.appendChild(d); setTimeout(function(){ d.remove() },1000);
}
/* the stack drifts a little as the page scrolls */
var parBound=false;
function parallax(){
  if(parBound||RM) return; parBound=true; var tick=false;
  addEventListener('scroll',function(){ if(tick) return; tick=true; requestAnimationFrame(function(){ tick=false; var w=$('stackWrap'); if(w) w.style.transform='translateY('+(scrollY*-.12).toFixed(1)+'px)' }) },{passive:true});
}
function countUp(el){
  var to=+el.getAttribute('data-count'), fm=el.getAttribute('data-fmt');
  var f=function(v){ return fm==='money'?money(v):Math.round(v).toLocaleString('en-US') };
  if(RM){ el.textContent=f(to); return }
  var t0=performance.now(), dur=1300;
  (function st(t){ var p=Math.min(1,(t-t0)/dur), e=1-Math.pow(1-p,3); el.textContent=f(to*e); if(p<1) requestAnimationFrame(st) })(t0);
}
function approve(id,el){
  if(el) burstAt(el);
  LOCAL.appr[id]=D; saveLocal();
  toast(MODE==='example'?'Approved (example).':'Approved. Ezra is told straight away.');
  renderShell(); route();
}

/* tilt + glow: cards lean a few degrees toward the pointer and the light follows it */
function tilt(host){
  if(!HOVER||RM) return;
  $$('.tilt',host).forEach(function(c){
    c.addEventListener('pointermove',function(e){
      var r=c.getBoundingClientRect(), x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height;
      c.style.setProperty('--mx',(x*100).toFixed(1)+'%'); c.style.setProperty('--my',(y*100).toFixed(1)+'%');
      c.style.transform='perspective(1000px) rotateX('+((.5-y)*4).toFixed(2)+'deg) rotateY('+((x-.5)*5).toFixed(2)+'deg) translateY(-2px)';
    });
    c.addEventListener('pointerleave',function(){ c.style.transform='' });
  });
}

/* the stack follows the pointer and opens up on hover; on touch it opens when tapped */
function stack3d(){
  var w=$('stackWrap'), s=$('stack');
  if(RM){ w.classList.add('open'); return }
  w.addEventListener('pointermove',function(e){ if(e.pointerType!=='mouse') return; var r=w.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5;
    s.style.setProperty('--rx',(56-y*14).toFixed(1)+'deg'); s.style.setProperty('--rz',(-36+x*22).toFixed(1)+'deg') });
  w.addEventListener('pointerleave',function(){ s.style.removeProperty('--rx'); s.style.removeProperty('--rz') });
  w.addEventListener('click',function(){ w.classList.toggle('open') });
  if(!HOVER) setTimeout(function(){ w.classList.add('open') },900);
}

/* the carousel: a ring of pages; drag to turn, arrows to step, slow auto-turn while on screen */
function carousel(){
  var ring=$('carRing'), car=$('car'), n=CAR.pages.length, cards=$$('.pg',ring), idx=0, ang=0, step=360/n;
  var w=ring.offsetWidth, r=Math.round((w/2)/Math.tan(Math.PI/n))+40;
  cards.forEach(function(c,i){ c.style.transform='rotateY('+(i*step)+'deg) translateZ('+r+'px)' });
  function set(a,anim){ ang=a; ring.classList.toggle('drag',!anim); ring.style.transform='translateZ(-'+r+'px) rotateY('+ang+'deg)';
    var cur=((Math.round(-ang/step)%n)+n)%n; idx=cur; $('carLbl').textContent=CAR.pages[cur].t+' · '+(cur+1)+' of '+n;
    cards.forEach(function(c,i){ var d=Math.abs((((i*step+ang)%360)+540)%360-180); c.style.filter=d<150?'brightness(.9) saturate(.8)':'none'; c.setAttribute('aria-hidden',i!==cur) }) }
  set(0,true);
  $('carPrev').onclick=function(){ set(Math.round(ang/step)*step+step,true) };
  $('carNext').onclick=function(){ set(Math.round(ang/step)*step-step,true) };
  var down=null, a0=0, moved=false;
  car.addEventListener('pointerdown',function(e){ if(e.target.closest('button')) return; down=e.clientX; a0=ang; moved=false; car.setPointerCapture(e.pointerId) });
  car.addEventListener('pointermove',function(e){ if(down==null) return; var dx=e.clientX-down; if(Math.abs(dx)>4) moved=true; set(a0+dx*.35,false) });
  function up(){ if(down==null) return; down=null; set(Math.round(ang/step)*step,true) }
  car.addEventListener('pointerup',up); car.addEventListener('pointercancel',up);
  car.addEventListener('keydown',function(e){ if(e.key==='ArrowRight') $('carNext').click(); if(e.key==='ArrowLeft') $('carPrev').click() });
  if(RM) return;
  var vis=false, hover=false, t=setInterval(function(){ if(!document.contains(car)){ clearInterval(t); return } if(vis&&!hover&&down==null&&!document.hidden) $('carNext').click() },7600);
  new IntersectionObserver(function(es){ vis=es[0].isIntersecting },{threshold:.5}).observe(car);
  car.addEventListener('pointerenter',function(){ hover=true }); car.addEventListener('pointerleave',function(){ hover=false });
}

/* the plan pass: drag to turn it, tap to flip; the light follows the pointer */
function pass3d(){
  var p=$('pass'), rot=0, down=null, r0=0, moved=false;
  function set(a,anim){ rot=a; p.classList.toggle('drag',!anim); p.style.transform='rotateY('+rot+'deg)' }
  p.addEventListener('pointerdown',function(e){ down=e.clientX; r0=rot; moved=false; p.setPointerCapture(e.pointerId) });
  p.addEventListener('pointermove',function(e){
    var r=p.getBoundingClientRect(); $$('.face',p).forEach(function(f){ f.style.setProperty('--mx',((e.clientX-r.left)/r.width*100).toFixed(0)+'%'); f.style.setProperty('--my',((e.clientY-r.top)/r.height*100).toFixed(0)+'%') });
    if(down==null) return; var dx=e.clientX-down; if(Math.abs(dx)>5) moved=true; if(moved) set(r0+dx*.6,false) });
  function up(){ if(down==null) return; down=null; set(moved?Math.round(rot/180)*180:rot+180,true) }
  p.addEventListener('pointerup',up); p.addEventListener('pointercancel',up);
  p.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); set(rot+180,true) } });
}

/* ---------------- charts (hand-drawn SVG: light, crisp, no library) ---------------- */
function lineChart(host,o){
  /* o: {series:[{v:[],cls,dash,area}], max, xs:[labels], target, tip(i)} */
  var W=680,H=270,L=56,Rr=14,T=14,B=30, iw=W-L-Rr, ih=H-T-B, n=o.xs.length;
  o.max=niceMax(o.max);
  var X=function(i){ return L+(n<2?0:i/(n-1))*iw }, Y=function(v){ return T+ih-(v/o.max)*ih };
  var s='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(o.label)+'">';
  for(var g=0;g<=4;g++){ var v=o.max*g/4, y=Y(v); s+='<line class="gl" x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y+'" y2="'+y+'"/><text class="ax" x="'+(L-8)+'" y="'+(y+4)+'" text-anchor="end">'+kmoney(v)+'</text>' }
  o.xs.forEach(function(x,i){ if(n>8&&i%2) return; s+='<text class="ax" x="'+X(i)+'" y="'+(H-8)+'" text-anchor="middle">'+esc(x)+'</text>' });
  if(o.target!=null) s+='<line class="tgt" x1="'+L+'" x2="'+(W-Rr)+'" y1="'+Y(o.target)+'" y2="'+Y(o.target)+'"/><text class="ax" x="'+(W-Rr)+'" y="'+(Y(o.target)-8)+'" text-anchor="end" style="fill:var(--ink);font-weight:600">3× = '+kmoney(o.target)+'</text>';
  o.series.forEach(function(se){
    var pts=[]; se.v.forEach(function(v,i){ if(v!=null) pts.push([X(se.off?i+se.off:i),Y(v)]) }); if(pts.length<2) return;
    var d='M'+pts.map(function(p){ return p[0].toFixed(1)+' '+p[1].toFixed(1) }).join(' L'), len=0;
    for(var k=1;k<pts.length;k++) len+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);
    if(se.area) s+='<path class="ar" d="'+d+' L'+pts[pts.length-1][0].toFixed(1)+' '+(T+ih)+' L'+pts[0][0].toFixed(1)+' '+(T+ih)+'Z" fill="url(#ag)"/>';
    s+='<path class="ln'+(RM?'':' draw')+'" d="'+d+'" style="--len:'+Math.ceil(len)+';stroke:'+(se.color||'#1f5cff')+(se.dash?';stroke-dasharray:4 6;animation:none':'')+(se.w?';stroke-width:'+se.w:'')+'"/>';
    if(se.dots){ var lp=pts[pts.length-1]; s+='<circle class="now" cx="'+lp[0].toFixed(1)+'" cy="'+lp[1].toFixed(1)+'" r="6" fill="none" stroke="'+(se.color||'#1f5cff')+'" stroke-width="2"/>';
      pts.forEach(function(p,k){ s+='<circle class="pt" style="--i:'+k+'" cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="4" fill="#fff" stroke="'+(se.color||'#1f5cff')+'" stroke-width="2.5"/>' }) }
  });
  s+='<line class="cross" x1="0" x2="0" y1="'+T+'" y2="'+(T+ih)+'"/><circle class="hot" r="6" fill="#1f5cff" stroke="#fff" stroke-width="3"/><rect x="'+L+'" y="'+T+'" width="'+iw+'" height="'+ih+'" fill="transparent" class="hit"/></svg>';
  host.innerHTML='<div class="chart">'+s+'<div class="tip"></div></div>';
  var svg=host.querySelector('svg'), tip=host.querySelector('.tip'), cross=host.querySelector('.cross'), hot=host.querySelector('.hot');
  function show(e){
    var r=svg.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W, i=clamp(Math.round((x-L)/iw*(n-1)),0,n-1);
    var v=o.series[0].v[i]; if(v==null){ hide(); return }
    cross.setAttribute('x1',X(i)); cross.setAttribute('x2',X(i)); cross.style.opacity=.25; hot.setAttribute('cx',X(i)); hot.setAttribute('cy',Y(v)); hot.style.opacity=1;
    tip.innerHTML=o.tip(i); tip.style.left=(X(i)/W*100)+'%'; tip.style.top=(Y(v)/H*100)+'%'; tip.style.opacity=1;
  }
  function hide(){ tip.style.opacity=0; cross.style.opacity=0; hot.style.opacity=0 }
  svg.addEventListener('pointermove',show); svg.addEventListener('pointerleave',hide);
}
function niceMax(v){ if(!(v>0)) return 1; var e=Math.pow(10,Math.floor(Math.log10(v))), m=v/e; return (m<=1?1:m<=2?2:m<=2.5?2.5:m<=4?4:m<=5?5:m<=8?8:10)*e }
function charts(){
  var ghost=$('ghost');
  if(ghost){ var xs=[]; for(var i=0;i<=10;i++) xs.push('W'+i);
    lineChart(ghost,{label:'Your 3x number, once you are live',xs:xs,max:PLAN.target*1.25,target:PLAN.target,series:[{v:xs.map(function(_,i){ return PLAN.target/10*i }),dash:true,color:'#9db8ff'}],tip:function(i){ return 'Week '+i+': pace to 3×' }}); return }
  var c=cumulative(), weeks=Math.ceil((90-21)/7), xs2=[], vals=[0].concat(c), pace=[];
  for(var j=0;j<=weeks;j++) xs2.push(j?'W'+j:'Live');
  var last=vals[vals.length-1], k=vals.length-1, per=k?last/k:0;
  for(j=0;j<=weeks;j++) pace.push(j<k?null:last+per*(j-k));
  lineChart($('area'),{label:'Booked through the system against your 3x number',xs:xs2,max:Math.max(PLAN.target*1.2,pace[weeks]||0),target:PLAN.target,
    series:[{v:vals,area:true,dots:true},{v:pace,dash:true,color:'#9db8ff'}],tip:function(i){ return i?'<b>'+money(vals[i])+'</b> by week '+i+'<br>+'+money(vals[i]-vals[i-1])+' that week':'Go-live' }});
  bars($('byAuto'),(P.byAutomation||[]).map(function(a){ return {n:a.name,v:a.booked} }),bookedSoFar(),true);
  bars($('chan'),(P.channels||[]).map(function(a){ return {n:a.name,v:a.n} }),null,false);
}
function bars(host,rows,scaleTo,isMoney){
  if(!host) return; var tot=rows.reduce(function(a,r){ return a+r.v },0)||1, k=scaleTo?scaleTo/tot:1, mx=0;
  rows=rows.map(function(r){ var v=Math.round(r.v*k); if(v>mx) mx=v; return {n:r.n,v:v} });
  host.innerHTML=rows.map(function(r){ return '<div class="hb"><div class="t"><span>'+esc(r.n)+'</span><b>'+(isMoney?money(r.v):r.v)+'</b></div><div class="tr"><i data-w="'+(r.v/mx*100).toFixed(1)+'%"></i></div></div>' }).join('');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ $$('.tr i',host).forEach(function(i){ i.style.width=i.getAttribute('data-w') }) }) });
}
function roiChart(){
  var c=[0].concat(cumulative()), xs=c.map(function(_,i){ return i?'W'+i:'Live' }), inv=invoices();
  var paidBy=c.map(function(_,i){ var day=21+i*7; return inv.filter(function(v){ return v.status==='paid'&&(v.day||1)<=day }).reduce(function(a,v){ return a+v.amt },0) });
  lineChart($('roi'),{label:'Booked against paid',xs:xs,max:Math.max(c[c.length-1],paidBy[paidBy.length-1])*1.15||1,series:[{v:c,area:true,dots:true},{v:paidBy,color:'#0a0e17',w:2}],
    tip:function(i){ return '<b>'+money(c[i])+'</b> booked<br>'+money(paidBy[i])+' paid' }});
}

/* ---------------- wiring per view ---------------- */
function wireAssets(){
  loadFiles(function(){ var host=$('files'); if(host) host.innerHTML=filesHtml(); wireFiles();
    $$('.bay').forEach(function(b){ var id=b.getAttribute('data-bay'), bb=BAYS.filter(function(x){ return x.id===id })[0], n=bayCount(id); var m=b.querySelector('.meter i'); if(m) m.style.setProperty('--w',(bb.need?clamp(n/bb.need,0,1)*100:n?100:0).toFixed(0)+'%'); b.querySelector('.n').textContent=(bb.need?Math.min(n,bb.need)+' of '+bb.need:plural(n,'file'))+(bb.clock?' · starts the clock':'') }) });
  $$('.bay').forEach(function(b){ b.onclick=function(){ CURBAY=b.getAttribute('data-bay'); route() } });
  var drop=$('drop'), inp=$('fileIn');
  inp.onchange=function(){ if(inp.files.length) addFiles(inp.files) };
  ['dragenter','dragover'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.add('over') }) });
  ['dragleave','drop'].forEach(function(t){ drop.addEventListener(t,function(e){ e.preventDefault(); drop.classList.remove('over') }) });
  drop.addEventListener('drop',function(e){ if(e.dataTransfer&&e.dataTransfer.files.length) addFiles(e.dataTransfer.files) });
  $('sendFiles').onclick=sendFiles;
  $$('[data-acc]').forEach(function(t){ t.onclick=function(){ var id=t.getAttribute('data-acc'), on=t.getAttribute('aria-pressed')!=='true'; t.setAttribute('aria-pressed',on); LOCAL.access[id]=on; saveLocal();
    if(on) toast('Thanks. Ezra checks the invite and ticks it off.') } });
}
function wireFiles(){ $$('[data-del]').forEach(function(b){ b.onclick=function(){ var id=b.getAttribute('data-del'); FILES=FILES.filter(function(f){ return f.id!==id }); delFile(id); route() } }) }
function wireMessages(){
  var th=$('thread'); if(th) th.scrollTop=th.scrollHeight;
  $('compose').onsubmit=function(e){ e.preventDefault(); var t=$('msgIn').value.trim(); if(!t) return;
    LOCAL.msgs.push({text:t,at:Date.now()}); saveLocal(); route();
    if(MODE==='example'){ toast('Example build: kept on this page only.'); return }
    location.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('From '+P.shop)+'&body='+encodeURIComponent(t);
  };
}
function wireSettings(){
  $('prof').onsubmit=function(e){ e.preventDefault(); LOCAL.profile={shop:$('pShop').value.trim(),name:$('pName').value.trim(),email:$('pMail').value.trim(),phone:$('pPhone').value.trim()};
    if(LOCAL.profile.shop) P.shop=LOCAL.profile.shop; saveLocal(); toast('Saved.'); renderShell(); route() };
  $$('[data-pref]').forEach(function(t){ t.onclick=function(){ var k=t.getAttribute('data-pref'), on=t.getAttribute('aria-pressed')!=='true'; t.setAttribute('aria-pressed',on); LOCAL.prefs[k]=on; saveLocal() } });
  $('signOut').onclick=function(){ try{ localStorage.removeItem(AKEY); localStorage.removeItem(TKEY); localStorage.removeItem(SCKEY) }catch(e){} location.href=location.pathname };
}

/* ---------------- sign in ---------------- */
function renderGate(){
  $('app').innerHTML='<div class="gate"><section class="l fxhost"><div class="fxbg" data-fx="tron" data-preset="portalTiles" aria-hidden="true"></div>'+
    '<a class="brand" href="../" style="padding:0"><i></i>WEBBER</a>'+
    '<div><h1 class="wa">'+words('Your shop, built while you work.')+'</h1><p>Your build, what we need from you, your plan and your bill. In one place, on your phone.</p></div>'+
    '<p style="font-size:13px">Every login is an invite into an account in your name. Never a password.</p></section>'+
    '<section class="r"><form id="gateF" novalidate><h2>Open your dashboard</h2><p class="sub" style="color:var(--mute);margin:0 0 20px">Use the email you gave us on webber.works.</p>'+
      field('gName','Your name','')+field('gShop','Shop name','')+field('gMail','Email','','email')+
      '<p id="gErr" style="color:var(--bad);font-size:13.5px;min-height:20px;margin:0 0 8px"></p><button class="btn blue" type="submit" style="width:100%">Open my dashboard</button>'+
      '<div class="or">or</div><a class="btn ghost" href="?example" style="width:100%">Explore an example build</a>'+
      '<p style="font-size:13px;color:var(--mute);margin-top:18px">Started a build? Ezra sends you a private link that opens it directly.</p></form></section></div>';
  var a=store(AKEY)||{}; $('gName').value=a.name||''; $('gShop').value=a.business||''; $('gMail').value=a.email||'';
  $('gateF').onsubmit=function(e){ e.preventDefault(); var em=$('gMail').value.trim(), nm=$('gName').value.trim();
    if(!/^\S+@\S+\.\S+$/.test(em)){ $('gErr').textContent='That email doesn’t look right.'; return }
    if(!nm){ $('gErr').textContent='Your name, please.'; return }
    var acc=store(AKEY)||{}; acc.name=nm; acc.business=$('gShop').value.trim()||acc.business||''; acc.email=em.toLowerCase(); acc.at=acc.at||Date.now(); store(AKEY,acc);
    location.href=location.pathname };
  $$('[data-fx]').forEach(function(el){ if(window.__fxMount) window.__fxMount(el) });
}

/* ---------------- splash, then go ---------------- */
var sp=$('splash');
if(RM||sessionStorage.getItem('webber.portal.seen')){ sp.remove() }
else { try{ sessionStorage.setItem('webber.portal.seen','1') }catch(e){} setTimeout(function(){ sp.classList.add('gone'); setTimeout(function(){ sp.remove() },700) },1250) }
boot();
})();
