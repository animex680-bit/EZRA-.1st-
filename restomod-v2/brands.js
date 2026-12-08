/* ============================================================================
   BRANDS.JS  —  the ONLY file you edit to rebrand this site.
   ----------------------------------------------------------------------------
   index.html, style.css, app.js, scene.js never change. The 3D car, images,
   cards and every animation are fixed. Everything below — name, logo, slogans,
   numbers, figures, copy, accent colour, the car's paint list — is swappable.

   TO SWAP CLIENT:  change window.ACTIVE to another key below.
   TO ADD CLIENT :  copy one whole block, rename the key, rewrite the strings.
   TO PREVIEW ANY:  add ?b=<key> to the URL.   ?dev=1 shows a live switcher.
   ============================================================================ */

window.ACTIVE = 'ironclad';        // <<<<<< THE ONE LINE THAT SWITCHES CLIENT

window.BRANDS = {

/* ========================================================================== */
ironclad: {
  name:'IRONCLAD', name2:'MOTORWORKS', monogram:'IC',
  logo:null,                       // 'assets/img/logo.png' overrides the wordmark
  legal:'Ironclad Motorworks LLC',
  trade:'Restomod & Pro-Touring',
  city:'Detroit, Michigan',
  address:'1140 Beaufait Ave, Detroit, MI 48207',
  phone:'(313) 555-0142', email:'build@ironcladmotorworks.com',
  instagram:'@ironcladmotorworks',
  since:1998,
  theme:{ accent:'#E0452B', accent2:'#36D1FF' },
  /* the car's colours in the paint bay — the first one is what it wears all the way down the page */
  paints:[ {name:'Madeira maroon', hex:'#4a0b12', code:'GM 1965 · R'}, {name:'Tuxedo black', hex:'#0b0c0f', code:'GM 1965 · A'},
           {name:'Cortez silver', hex:'#9ea3aa', code:'GM 1966 · K'}, {name:'Marina blue', hex:'#1b3557', code:'GM 1967 · E'},
           {name:'Hugger orange', hex:'#c24a18', code:'GM 1969 · 72'}, {name:'Ermine white', hex:'#e6e2d8', code:'GM 1965 · C'} ],

  nav:[ ['Capability','#services'], ['Evidence','#proof'], ['Process','#process'],
        ['Builds','#builds'], ['Shop','#faq'] ],
  navCta:'Start a build',

  hero:{
    eyebrow:'Detroit · Est. 1998 · Chassis-up builds',
    title:['WE FINISH','WHAT','DETROIT STARTED'],
    sub:'Chassis-up restomods for people who were never going to sell the car. Modern suspension, modern power, the body you remember.',
    ctas:[ {label:'Start a build', href:'#quote'}, {label:'See the evidence', href:'#proof'} ],
    badges:['LS / Coyote swaps','Full metal fab','In-house paint','Chassis dyno']
  },

  marquee:['CHASSIS-UP RESTOMOD','METAL FABRICATION','LS & COYOTE SWAPS','SHOW PAINT',
           'CUSTOM INTERIOR','CHASSIS DYNO','SUSPENSION DESIGN','CONCOURS DETAIL'],

  stats:[
    {v:412,  suffix:'',   label:'Cars delivered'},
    {v:27,   suffix:'',   label:'Years on the floor'},
    {v:1180, suffix:'hp', label:'Biggest build to date'},
    {v:98,   suffix:'%',  label:'Owners who came back'}
  ],

  services:{
    kicker:'Capability',
    title:'Everything happens under one roof',
    sub:'Nothing gets farmed out. The car goes in once and comes out finished.',
    items:[
      { code:'01', name:'Chassis-Up Restomod', from:'from $140,000', dur:'14–26 months',
        blurb:'The full commission. Body off, every system rebuilt or replaced, modern drivetrain, finished to show standard.',
        bullets:['Body-off teardown and media blast','Rust repair and panel fabrication','Modern chassis, brakes, steering','Drivetrain selection and install'] },
      { code:'02', name:'Powertrain & Swaps', from:'from $28,000', dur:'8–16 weeks',
        blurb:'LS, LT, Coyote and Hellcat packages engineered to live in the car, not just fit in it.',
        bullets:['Engine and trans package build','Custom mounts and crossmembers','Fuel, cooling and exhaust systems','Standalone harness and tune'] },
      { code:'03', name:'Metal & Body', from:'from $18,000', dur:'6–20 weeks',
        blurb:'English wheel, bead roller, TIG. We make the panel rather than wait for a reproduction that does not fit.',
        bullets:['Panel fabrication and patch work','Gap setting and body alignment','Shaving, tucking, smoothing','Block work to show standard'] },
      { code:'04', name:'Paint & Finish', from:'from $22,000', dur:'10–18 weeks',
        blurb:'Downdraft booth, custom mixed colour, and the block sanding hours nobody photographs.',
        bullets:['Colour development and spray-outs','Base-clear and single stage','Wet sand and machine polish','Stripe and graphic layout'] },
      { code:'05', name:'Interior & Trim', from:'from $14,000', dur:'6–12 weeks',
        blurb:'Seats, dash, headliner and wiring built around how the car will actually be driven.',
        bullets:['Upholstery and leather work','Dash fabrication and gauges','Sound deadening and climate','Audio integration'] },
      { code:'06', name:'Tuning & Validation', from:'from $3,400', dur:'1–3 weeks',
        blurb:'In-house chassis dyno. The car leaves with a sheet, not a story.',
        bullets:['Chassis dyno pulls and tuning','Alignment and corner balance','Shakedown and heat cycling','Delivery documentation'] }
    ]
  },

  ba:{
    kicker:'Evidence',
    title:'The same car, 19 months apart',
    sub:'Drag the handle. Nothing here is a render — this is the car as it arrived and the car as it left.',
    beforeLabel:'As delivered to us',
    afterLabel:'As delivered to the owner',
    caption:'1970 Chevelle SS · chassis-up · LS7 / T56 · 19 months on the floor',
    specs:[ {k:'Hours logged', v:'2,840'}, {k:'Panels fabricated', v:'11'},
            {k:'Final output', v:'687 hp'}, {k:'Paint stages', v:'7'} ]
  },

  process:{
    kicker:'Process',
    title:'How a commission actually runs',
    sub:'No surprises, no silence. You get photographs every Friday and a number you can plan around.',
    steps:[
      {n:'01', title:'Conversation', dur:'Week 0',     body:'We talk about the car, the budget and how you want it to drive. No quote until we have seen it.'},
      {n:'02', title:'Assessment',   dur:'Week 1–3',   body:'The car comes in, goes on the lift and gets stripped far enough to price honestly. You get a scope document.'},
      {n:'03', title:'Build sheet',  dur:'Week 3–5',   body:'Every part, every hour, every decision written down and signed off before a single dollar is spent.'},
      {n:'04', title:'The floor',    dur:'Month 2–20', body:'Metal, drivetrain, paint, trim. Photographs every Friday and a named builder who answers the phone.'},
      {n:'05', title:'Validation',   dur:'Final month',body:'Dyno, alignment, 500 shakedown miles and a punch list we close before you ever see it.'},
      {n:'06', title:'Delivery',     dur:'Day one',    body:'Enclosed transport, the full build archive, and the car running the way we said it would.'}
    ]
  },

  band1:{ kicker:'Nights on the floor', line:'The hours nobody photographs are the ones you pay for.',
          sub:'Block sanding. Gap setting. Re-doing the panel that was already fine. That is the whole job.' },

  builds:{
    kicker:'Selected work',
    title:'Twelve that left the floor',
    sub:'Every car below was commissioned, built and delivered by this shop.',
    items:[
      {name:'Bellweather',   spec:'LS3 / T56',        year:'2024', tag:'Restomod'},
      {name:'Nightshift',    spec:'Coyote / 10R80',   year:'2024', tag:'Pro-Touring'},
      {name:'Quarterline',   spec:'LT4 / 8L90',       year:'2023', tag:'Restomod'},
      {name:'Foundry',       spec:'LS7 / T56 Magnum', year:'2023', tag:'Full build'},
      {name:'Graveyard Sun', spec:'Hellcat / 8HP',    year:'2023', tag:'Swap'},
      {name:'Ironwood',      spec:'427 / TKX',        year:'2022', tag:'Restoration'},
      {name:'Cold Open',     spec:'LS3 / 4L80E',      year:'2022', tag:'Restomod'},
      {name:'Mercy Road',    spec:'Coyote / TR6060',  year:'2022', tag:'Pro-Touring'},
      {name:'Blacklist',     spec:'LT1 / 6L80',       year:'2021', tag:'Swap'},
      {name:'Half Measure',  spec:'454 / TH400',      year:'2021', tag:'Restoration'},
      {name:'Northgate',     spec:'LS1 / T56',        year:'2020', tag:'Restomod'},
      {name:'Last Call',     spec:'Coyote / 6R80',    year:'2020', tag:'Full build'}
    ]
  },

  sheet:{
    kicker:'The build sheet',
    title:'You get the paperwork, not a promise',
    sub:'Every commission ships with the document below. Scroll and it flattens out.',
    rows:[
      {k:'Commission',      v:'IC-0412'},
      {k:'Vehicle',         v:'1970 Chevelle SS 396'},
      {k:'Scope',           v:'Chassis-up restomod'},
      {k:'Drivetrain',      v:'LS7 427 / T56 Magnum'},
      {k:'Measured output', v:'687 hp · 612 lb-ft'},
      {k:'Hours logged',    v:'2,840'},
      {k:'Floor time',      v:'19 months'},
      {k:'Delivered',       v:'March 2024'}
    ],
    note:'Signed by the lead builder. Countersigned by the owner. Filed with the car.'
  },

  band2:{ kicker:'Shakedown', line:'Five hundred miles before you ever see it.',
          sub:'Heat cycles, hard stops, a punch list we close ourselves. The car is sorted before delivery, not after.' },

  reviews:{
    kicker:'Owners',
    title:'What people say once the car is home',
    items:[
      {quote:'I had been quoted by three shops who all wanted a deposit before they would look at it. These people put it on a lift for two hours and then told me what it would really cost.', name:'Ray Okafor', car:'1969 Camaro · LS3', rating:5},
      {quote:'Nineteen months is a long time to trust someone with your father’s car. I got photographs every Friday for nineteen months.', name:'Dana Whitlock', car:'1970 Chevelle SS', rating:5},
      {quote:'It drives like a car that was designed this way, not one that had a big engine dropped in it. That is the whole difference.', name:'Marcus Hale', car:'1967 Mustang · Coyote', rating:5},
      {quote:'The build sheet was eleven pages before they touched it. Final invoice landed inside four percent of it.', name:'Theo Brandt', car:'1972 C10 · LT4', rating:5}
    ]
  },

  faq:{
    kicker:'Shop',
    title:'The questions worth asking',
    items:[
      {q:'What does a full build actually cost?', a:'Chassis-up commissions here run from $140,000 and most land between $180,000 and $320,000. The number depends on the condition of the shell and how far you want to go. You get a written scope before anything is spent.'},
      {q:'How long will my car be on the floor?', a:'Fourteen to twenty-six months for a full build. Swaps and paint-only work run eight to twenty weeks. We only take on as many cars as we can staff properly, so there is usually a queue.'},
      {q:'Can I see it while it is being built?', a:'Yes. You get photographs every Friday, and you are welcome on the floor by appointment any week of the build. Most owners come three or four times.'},
      {q:'Do you work on cars you did not build?', a:'For service, tuning and detail work, yes. For paint correction or repair of someone else’s build, we assess first — sometimes the honest answer is that it needs redoing.'},
      {q:'What do you need from me to start?', a:'Photographs of the car, what you want it to be, and a budget range. If it looks like a fit we get the car in for a two-hour assessment before anyone commits.'},
      {q:'Do you arrange transport?', a:'Enclosed transport both ways, anywhere in the continental US. It is quoted separately and at cost.'}
    ]
  },

  cta:{
    kicker:'Start here',
    title:'Tell us about the car',
    sub:'Photographs and a rough idea are enough. We will tell you honestly whether it is a fit, and what it would take.',
    button:'Send it over',
    note:'We reply to every enquiry within two working days.',
    fields:{ name:'Your name', contact:'Email or phone', car:'Year, make, model', scope:'What do you want done?' }
  },

  hours:[ ['Monday – Friday','8:00 – 18:00'], ['Saturday','9:00 – 14:00'], ['Sunday','Closed'] ],
  footer:{ blurb:'A twenty-seven person shop on the east side of Detroit building cars people keep for the rest of their lives.' }
},

/* ========================================================================== */
apexline: {
  name:'APEXLINE', name2:'DETAIL STUDIO', monogram:'AX',
  logo:null,
  legal:'Apexline Detail Studio',
  trade:'Ceramic · PPF · Correction',
  city:'Scottsdale, Arizona',
  address:'7420 E Acoma Dr, Scottsdale, AZ 85260',
  phone:'(480) 555-0199', email:'book@apexlinedetail.com',
  instagram:'@apexlinedetail',
  since:2014,
  theme:{ accent:'#5CC8FF', accent2:'#FF7A18' },
  paints:[ {name:'Piano black', hex:'#07080a', code:'Corrected · 9H'}, {name:'Liquid silver', hex:'#b4b8be', code:'Full PPF'},
           {name:'Deep ocean', hex:'#0f2a46', code:'4-stage'}, {name:'Guards red', hex:'#a3141c', code:'Ceramic'},
           {name:'Chalk', hex:'#d9d6cf', code:'Satin PPF'}, {name:'Python green', hex:'#2f5d3a', code:'Ceramic'} ],

  nav:[ ['Services','#services'], ['Results','#proof'], ['Process','#process'],
        ['Work','#builds'], ['FAQ','#faq'] ],
  navCta:'Book the car in',

  hero:{
    eyebrow:'Scottsdale · Since 2014 · Climate-controlled studio',
    title:['PAINT','DOES NOT','FORGIVE'],
    sub:'Correction, paint protection film and ceramic coating done in a sealed studio by two people who have been doing only this for eleven years.',
    ctas:[ {label:'Book the car in', href:'#quote'}, {label:'See the results', href:'#proof'} ],
    badges:['Full-front PPF','9H ceramic','Multi-stage correction','Paint depth logged']
  },

  marquee:['PAINT CORRECTION','FULL-FRONT PPF','9H CERAMIC COATING','TRACK PREP',
           'INTERIOR RESTORATION','GLASS COATING','WHEEL-OFF DETAIL','PPF REMOVAL'],

  stats:[
    {v:2140, suffix:'',   label:'Cars through the studio'},
    {v:11,   suffix:'',   label:'Years, this work only'},
    {v:7,    suffix:'yr', label:'Coating warranty'},
    {v:4.9,  suffix:'/5', label:'Across 318 reviews', dec:1}
  ],

  services:{
    kicker:'Services',
    title:'Four things, done properly',
    sub:'We do not wash cars, we do not tint, and we do not take eight cars a week. Two bays, no queue jumping.',
    items:[
      { code:'01', name:'Multi-Stage Correction', from:'from $1,450', dur:'2–4 days',
        blurb:'Measured paint depth, compounded and refined until the defects are gone rather than filled.',
        bullets:['Paint depth mapped and logged','Two to four stage compound and polish','Swirl, etch and sanding mark removal','Photographed under inspection light'] },
      { code:'02', name:'Paint Protection Film', from:'from $2,900', dur:'3–5 days',
        blurb:'Computer-cut or bulk-wrapped film with the edges tucked, not trimmed on the paint.',
        bullets:['Full front, track pack or full car','Self-healing top coat','Wrapped edges, no visible lines','Ten year film warranty'] },
      { code:'03', name:'Ceramic Coating', from:'from $1,800', dur:'3–4 days',
        blurb:'Nine-H coating over corrected paint. Coating bad paint only locks the defects in.',
        bullets:['Correction included as prep','Paint, glass, wheels and trim','Seven year warranty, registered','Annual inspection included'] },
      { code:'04', name:'Interior Restoration', from:'from $780', dur:'1–2 days',
        blurb:'Leather, Alcantara and carpet brought back without the shine and the smell.',
        bullets:['Deep extraction and steam','Leather clean and feed','Alcantara lift and reset','Ozone and odour treatment'] },
      { code:'05', name:'Track & Event Prep', from:'from $640', dur:'1 day',
        blurb:'Pre-event protection and post-event decontamination, turned around overnight.',
        bullets:['Rubber and brake dust removal','Sacrificial film on strike zones','Glass and optics prep','Overnight turnaround'] },
      { code:'06', name:'Maintenance Program', from:'$220 / visit', dur:'Quarterly',
        blurb:'Coated cars booked in every quarter so the coating actually lasts the seven years.',
        bullets:['Quarterly wash and decontamination','Coating top-up and inspection','Warranty kept valid','Priority booking'] }
    ]
  },

  ba:{
    kicker:'Results',
    title:'Two days apart, same panel',
    sub:'Drag the handle. Left is how it arrived. Right is after correction, film and coating.',
    beforeLabel:'On arrival',
    afterLabel:'On collection',
    caption:'1970 Chevelle SS · four-stage correction · full-front PPF · 9H ceramic',
    specs:[ {k:'Correction stages', v:'4'}, {k:'Clear removed', v:'4.1 µm'},
            {k:'Gloss reading', v:'94 GU'}, {k:'Studio hours', v:'38'} ]
  },

  process:{
    kicker:'Process',
    title:'What happens to your car',
    sub:'Every car follows the same six steps, and you get photographs at each one.',
    steps:[
      {n:'01', title:'Inspection',      dur:'Day 0',      body:'Paint depth mapped panel by panel under inspection lighting. You see the readings before we quote.'},
      {n:'02', title:'Decontamination', dur:'Day 1',      body:'Wheels off, chemical and mechanical decontamination, full strip of old sealant and wax.'},
      {n:'03', title:'Correction',      dur:'Day 1–3',    body:'Compound and refine in stages until the defects are gone. Depth re-measured as we go.'},
      {n:'04', title:'Protection',      dur:'Day 3–4',    body:'Film applied in a sealed room, then coating over the top. Nothing rushed, nothing in dust.'},
      {n:'05', title:'Cure',            dur:'Day 4–5',    body:'Infrared cure and twenty-four hours untouched. Moving a coated car too early ruins it.'},
      {n:'06', title:'Handover',        dur:'Collection', body:'Walk around under the same lights, the care instructions, and your warranty registered on the spot.'}
    ]
  },

  band1:{ kicker:'The studio at night', line:'Dust is the enemy. So we sealed the room.',
          sub:'Filtered air, controlled humidity, and inspection lighting that shows every defect we have not fixed yet.' },

  builds:{
    kicker:'Recent work',
    title:'Twelve out of the studio',
    sub:'A sample from the last six months. Every car photographed under the same lights.',
    items:[
      {name:'Graphite',    spec:'Full front PPF', year:'2025', tag:'PPF'},
      {name:'Nightfall',   spec:'4-stage + 9H',   year:'2025', tag:'Ceramic'},
      {name:'Dunes',       spec:'Track pack',     year:'2025', tag:'Event'},
      {name:'Low Tide',    spec:'Full car PPF',   year:'2025', tag:'PPF'},
      {name:'Afterglow',   spec:'3-stage + 9H',   year:'2025', tag:'Correction'},
      {name:'Shortwave',   spec:'Interior resto', year:'2024', tag:'Interior'},
      {name:'Saltline',    spec:'Glass + wheels', year:'2024', tag:'Ceramic'},
      {name:'Pitch',       spec:'2-stage + seal', year:'2024', tag:'Correction'},
      {name:'Hardcourt',   spec:'Full front PPF', year:'2024', tag:'PPF'},
      {name:'Cinder',      spec:'Track prep',     year:'2024', tag:'Event'},
      {name:'Longwave',    spec:'4-stage + 9H',   year:'2024', tag:'Ceramic'},
      {name:'Field Notes', spec:'Maintenance',    year:'2024', tag:'Program'}
    ]
  },

  sheet:{
    kicker:'Your paint report',
    title:'Every car leaves with its own numbers',
    sub:'Readings, stages and warranty, on paper. Scroll and it flattens out.',
    rows:[
      {k:'Job number',    v:'AX-2140'},
      {k:'Vehicle',       v:'1970 Chevelle SS 396'},
      {k:'Service',       v:'Correction + PPF + 9H'},
      {k:'Average depth', v:'118 µm'},
      {k:'Clear removed', v:'4.1 µm'},
      {k:'Gloss, after',  v:'94 GU'},
      {k:'Studio hours',  v:'38'},
      {k:'Warranty to',   v:'March 2033'}
    ],
    note:'Signed by the technician who did the work. Registered with the coating manufacturer.'
  },

  band2:{ kicker:'Cure', line:'Twenty-four hours where nobody touches it.',
          sub:'Infrared cure, then a full day untouched in filtered air. Collect it early and the warranty means nothing.' },

  reviews:{
    kicker:'Owners',
    title:'What people say after a year',
    items:[
      {quote:'They showed me the paint depth readings before quoting and told me one panel had already been resprayed badly. Nobody else had mentioned it.', name:'Priya Raman', car:'Porsche 992 GT3', rating:5},
      {quote:'A year of Arizona sun and it still beads like the week I collected it. The quarterly visits are worth every cent.', name:'Collin Barr', car:'Audi RS6', rating:5},
      {quote:'The film edges are tucked. You genuinely cannot find where it ends, which is the entire point.', name:'Sofia Delgado', car:'BMW M4 CSL', rating:5},
      {quote:'Two people, two bays, and they refused to rush my car to fit another one in. That told me everything.', name:'Wes Ferrier', car:'Mercedes-AMG GT', rating:5}
    ]
  },

  faq:{
    kicker:'FAQ',
    title:'Before you book',
    items:[
      {q:'Why does coating cost more than the quote down the road?', a:'Because correction is included. Coating un-corrected paint seals the swirls in under a seven year layer. The cheap quote is usually coating only.'},
      {q:'How long will you have my car?', a:'Three to five days for correction with film or coating. One to two days for interior work. We will not compress it — the cure time is not negotiable.'},
      {q:'Is the warranty real?', a:'Seven years, registered with the manufacturer in your name, conditional on the quarterly maintenance visits which are included for the first year.'},
      {q:'Can you take film off a car someone else wrapped?', a:'Yes, and we do a lot of it. Removal is quoted separately because badly applied film often takes clear coat with it.'},
      {q:'Do you work on new cars from the dealer?', a:'Especially new cars. Factory paint usually arrives with wash marks and transport defects. The best time to protect it is before the first wash.'},
      {q:'Do you offer mobile detailing?', a:'No. This work needs filtered air, controlled lighting and a cure room. Anything done in a driveway is a different service.'}
    ]
  },

  cta:{
    kicker:'Book',
    title:'Tell us about the car',
    sub:'Photographs in daylight and what is bothering you. We will tell you what it needs and what it does not.',
    button:'Send it over',
    note:'We reply to every enquiry within one working day.',
    fields:{ name:'Your name', contact:'Email or phone', car:'Year, make, model', scope:'What do you want done?' }
  },

  hours:[ ['Monday – Friday','7:30 – 17:30'], ['Saturday','By appointment'], ['Sunday','Closed'] ],
  footer:{ blurb:'A two-bay sealed studio in Scottsdale doing correction, film and coating and nothing else.' }
},

/* ========================================================================== */
halcyon: {
  name:'HALCYON', name2:'RESTORATION', monogram:'HR',
  logo:null,
  legal:'Halcyon Restoration Co.',
  trade:'Concours Restoration',
  city:'Monterey, California',
  address:'318 Ribera Rd, Monterey, CA 93940',
  phone:'(831) 555-0170', email:'studio@halcyonrestoration.com',
  instagram:'@halcyonrestoration',
  since:1986,
  theme:{ accent:'#C9A55C', accent2:'#7FD4C1' },
  paints:[ {name:'Regency green', hex:'#17321f', code:'Original 1965'}, {name:'Tuxedo black', hex:'#0b0c0f', code:'Original 1965'},
           {name:'Ermine white', hex:'#e6e2d8', code:'Original 1965'}, {name:'Silver blue', hex:'#5d7388', code:'Original 1965'},
           {name:'Evening orchid', hex:'#5a3b4d', code:'Original 1965'}, {name:'Madeira maroon', hex:'#4a0b12', code:'Original 1965'} ],

  nav:[ ['Disciplines','#services'], ['Evidence','#proof'], ['Method','#process'],
        ['Archive','#builds'], ['Enquiries','#faq'] ],
  navCta:'Begin an enquiry',

  hero:{
    eyebrow:'Monterey · Est. 1986 · Concours preparation',
    title:['ORIGINAL','IS A','STANDARD'],
    sub:'Correct, documented, period-accurate restoration for cars that will be judged. Forty years of it, on the same street.',
    ctas:[ {label:'Begin an enquiry', href:'#quote'}, {label:'See the evidence', href:'#proof'} ],
    badges:['Concours preparation','Period-correct finishes','Archive research','Judged class winners']
  },

  marquee:['CONCOURS PREPARATION','PERIOD-CORRECT PAINT','COACHWORK','ARCHIVE RESEARCH',
           'MECHANICAL REBUILD','TRIM AND UPHOLSTERY','PLATING AND BRIGHTWORK','JUDGING SUPPORT'],

  stats:[
    {v:264, suffix:'',  label:'Cars restored'},
    {v:39,  suffix:'',  label:'Years in Monterey'},
    {v:41,  suffix:'',  label:'Class awards won'},
    {v:100, suffix:'%', label:'Documented to the archive'}
  ],

  services:{
    kicker:'Disciplines',
    title:'Six disciplines, one standard',
    sub:'Every car is researched before it is touched. Correct beats impressive, every time.',
    items:[
      { code:'01', name:'Concours Restoration', from:'from $220,000', dur:'24–42 months',
        blurb:'Complete, documented, period-correct restoration to the standard the class is judged at.',
        bullets:['Archive and factory records research','Body-off, nut-and-bolt rebuild','Period-correct finishes throughout','Full photographic documentation'] },
      { code:'02', name:'Coachwork & Metal', from:'from $46,000', dur:'8–24 months',
        blurb:'Hand-formed panels, lead loading and the gap discipline the original coachbuilder used.',
        bullets:['Hand-formed replacement panels','Lead loading where original','Wood frame repair','Original gap specification'] },
      { code:'03', name:'Mechanical Rebuild', from:'from $38,000', dur:'6–14 months',
        blurb:'Engine, gearbox, axle and brakes rebuilt to original tolerance with original part numbers where they exist.',
        bullets:['Engine rebuild to original spec','Gearbox and final drive','Braking and suspension','Correct fasteners throughout'] },
      { code:'04', name:'Paint & Brightwork', from:'from $54,000', dur:'10–20 months',
        blurb:'Correct colour, correct depth, correct orange peel. Plating done the way the factory did it.',
        bullets:['Colour matched to original records','Period-appropriate finish','Nickel and chrome plating','Stainless and alloy polishing'] },
      { code:'05', name:'Trim & Upholstery', from:'from $28,000', dur:'5–12 months',
        blurb:'Correct hides, correct weaves, correct stitch count, sourced from the original mills where they still run.',
        bullets:['Original specification materials','Hand-stitched to original pattern','Carpet and headlining','Hood and tonneau work'] },
      { code:'06', name:'Concours Support', from:'from $6,500', dur:'Per event',
        blurb:'Preparation, transport and on-field support for the weekend the car is judged.',
        bullets:['Pre-event preparation','Enclosed transport and handling','Documentation portfolio','On-field support'] }
    ]
  },

  ba:{
    kicker:'Evidence',
    title:'Thirty-one months between these two photographs',
    sub:'Drag the handle. Same car, same angle, same lighting. Nothing retouched.',
    beforeLabel:'As found',
    afterLabel:'As judged',
    caption:'1970 Chevelle SS 396 · concours restoration · 31 months · class award, 2024',
    specs:[ {k:'Hours logged', v:'4,610'}, {k:'Parts researched', v:'1,240'},
            {k:'Judging score', v:'99.2'}, {k:'Months on floor', v:'31'} ]
  },

  process:{
    kicker:'Method',
    title:'Research first, metal second',
    sub:'A restoration that is not documented is just an expensive repaint.',
    steps:[
      {n:'01', title:'Research',     dur:'Month 0–3',   body:'Factory records, build sheets and period photographs. We establish what correct means before we quote.'},
      {n:'02', title:'Disassembly',  dur:'Month 2–6',   body:'Catalogued, bagged, photographed and numbered. Every fastener recorded in the archive file.'},
      {n:'03', title:'Coachwork',    dur:'Month 5–20',  body:'Metal, wood and lead brought back to original specification by hand.'},
      {n:'04', title:'Finishing',    dur:'Month 16–30', body:'Paint, plating and brightwork, matched to records rather than to taste.'},
      {n:'05', title:'Assembly',     dur:'Month 26–38', body:'Reassembled with correct hardware, shimmed and set to factory tolerance.'},
      {n:'06', title:'Presentation', dur:'Final month', body:'Shakedown, final detail, the documentation portfolio and the car on the field.'}
    ]
  },

  band1:{ kicker:'Nights in the shop', line:'Correct is quieter than impressive.',
          sub:'The right orange peel. The right fastener head. The judge will find it, so we do it first.' },

  builds:{
    kicker:'The archive',
    title:'Twelve from the archive',
    sub:'Each car documented end to end. The portfolio travels with the car.',
    items:[
      {name:'Pebble',      spec:'Concours · class award',  year:'2024', tag:'Restoration'},
      {name:'Laguna',      spec:'Mechanical rebuild',      year:'2024', tag:'Mechanical'},
      {name:'Cypress',     spec:'Coachwork · lead loaded', year:'2023', tag:'Coachwork'},
      {name:'Point Lobos', spec:'Concours · 99.2',         year:'2023', tag:'Restoration'},
      {name:'Carmel',      spec:'Trim and upholstery',     year:'2023', tag:'Trim'},
      {name:'Seventeen',   spec:'Paint and brightwork',    year:'2022', tag:'Finishing'},
      {name:'Jacks Peak',  spec:'Concours preparation',    year:'2022', tag:'Support'},
      {name:'Asilomar',    spec:'Full restoration',        year:'2022', tag:'Restoration'},
      {name:'Fan Shell',   spec:'Engine and gearbox',      year:'2021', tag:'Mechanical'},
      {name:'Spanish Bay', spec:'Coachwork · hand formed', year:'2021', tag:'Coachwork'},
      {name:'Sand Hill',   spec:'Concours · class award',  year:'2020', tag:'Restoration'},
      {name:'Ribera',      spec:'Archive research only',   year:'2020', tag:'Research'}
    ]
  },

  sheet:{
    kicker:'The documentation',
    title:'The portfolio travels with the car',
    sub:'Four hundred pages of it. Scroll and the cover sheet flattens out.',
    rows:[
      {k:'File',            v:'HR-0264'},
      {k:'Vehicle',         v:'1970 Chevelle SS 396'},
      {k:'Scope',           v:'Concours restoration'},
      {k:'Records sourced', v:'Factory build sheet'},
      {k:'Hours logged',    v:'4,610'},
      {k:'Parts researched',v:'1,240'},
      {k:'Floor time',      v:'31 months'},
      {k:'Judged',          v:'99.2 — class award'}
    ],
    note:'Compiled by the project historian. Photographed at every stage. Four hundred and eleven pages.'
  },

  band2:{ kicker:'The field', line:'The weekend it is judged, we are standing next to it.',
          sub:'Enclosed transport, on-field preparation and the documentation in hand when the judge asks.' },

  reviews:{
    kicker:'Owners',
    title:'What owners say when the car is judged',
    items:[
      {quote:'They spent three months in the archive before touching the car. I thought that was slow. It is the reason it scored what it scored.', name:'Edward Lindqvist', car:'1970 Chevelle SS 396', rating:5},
      {quote:'Every fastener bagged, numbered and photographed. When the judge asked about the hood hinge bolts they had the record.', name:'Margot Sheehan', car:'1963 Corvette split window', rating:5},
      {quote:'Thirty-one months and four hundred pages. There is nothing about this car I cannot answer.', name:'Hollis Verano', car:'1967 Shelby GT500', rating:5},
      {quote:'They talked me out of two upgrades I wanted because they were not correct. That is why I used them again.', name:'Jean-Pierre Audet', car:'1965 Mustang fastback', rating:5}
    ]
  },

  faq:{
    kicker:'Enquiries',
    title:'Before you enquire',
    items:[
      {q:'What does a concours restoration cost?', a:'From $220,000, and most land between $300,000 and $600,000. The number depends on what the car is, what survives, and what the class demands. Research comes first and is quoted on its own.'},
      {q:'How long will it take?', a:'Twenty-four to forty-two months. We run six cars at a time and no more. There is usually a waiting list of twelve to eighteen months before a car comes in.'},
      {q:'Do you restore cars that will not be judged?', a:'Yes, and we will say so if a full concours specification is money you do not need to spend. Driver-standard restorations are a different and much shorter conversation.'},
      {q:'Can you finish a restoration someone else started?', a:'Sometimes. We assess first, and we are honest when the correct answer is to undo what has been done. That assessment is quoted separately.'},
      {q:'Will you source a car for me?', a:'Yes. Forty years in Monterey means we usually know where the right car is before it is advertised.'},
      {q:'What happens at the end?', a:'Shakedown, final detail, the documentation portfolio, and if you want it, us standing on the field with you the weekend it is judged.'}
    ]
  },

  cta:{
    kicker:'Enquiries',
    title:'Tell us about the car',
    sub:'What it is, what survives, and what you want it to be. We will tell you honestly what the right scope is.',
    button:'Send it over',
    note:'Every enquiry is answered personally within three working days.',
    fields:{ name:'Your name', contact:'Email or phone', car:'Year, make, model', scope:'What do you want done?' }
  },

  hours:[ ['Monday – Friday','8:30 – 17:00'], ['Saturday','By appointment'], ['Sunday','Closed'] ],
  footer:{ blurb:'A thirty-nine year old restoration shop on Ribera Road preparing cars that will be judged.' }
},

/* ========================================================================== */
blacksmith: {
  name:'BLACKSMITH', name2:'GARAGE', monogram:'BG',
  logo:null,
  legal:'Blacksmith Garage TX',
  trade:'Fabrication & Swaps',
  city:'Austin, Texas',
  address:'5505 Burleson Rd, Austin, TX 78744',
  phone:'(512) 555-0188', email:'shop@blacksmithgarage.tx',
  instagram:'@blacksmithgarage',
  since:2009,
  theme:{ accent:'#FF4D2E', accent2:'#8FE34C' },
  paints:[ {name:'Gunmetal satin', hex:'#3c4046', code:'Satin clear'}, {name:'Tuxedo black', hex:'#0b0c0f', code:'Gloss'},
           {name:'Hugger orange', hex:'#c24a18', code:'Gloss'}, {name:'Primer grey', hex:'#6a6c6f', code:'Flat'},
           {name:'Daytona yellow', hex:'#d9a514', code:'Gloss'}, {name:'Fathom green', hex:'#1d3b31', code:'Gloss'} ],

  nav:[ ['What we do','#services'], ['Proof','#proof'], ['How it runs','#process'],
        ['Builds','#builds'], ['Questions','#faq'] ],
  navCta:'Get it quoted',

  hero:{
    eyebrow:'Austin · Since 2009 · Fabrication and swaps',
    title:['IF IT','DOES NOT EXIST','WE MAKE IT'],
    sub:'Engine swaps, roll cages, custom chassis and one-off fabrication for cars nobody makes parts for any more.',
    ctas:[ {label:'Get it quoted', href:'#quote'}, {label:'See the proof', href:'#proof'} ],
    badges:['TIG and MIG','Tube chassis','Standalone wiring','In-house dyno']
  },

  marquee:['ENGINE SWAPS','TUBE CHASSIS','ROLL CAGES','ONE-OFF FABRICATION',
           'STANDALONE WIRING','EXHAUST FABRICATION','SUSPENSION DESIGN','DYNO TUNING'],

  stats:[
    {v:680,  suffix:'',   label:'Swaps completed'},
    {v:16,   suffix:'',   label:'Years in the shop'},
    {v:1420, suffix:'hp', label:'Highest dyno pull'},
    {v:92,   suffix:'%',  label:'Repeat and referral'}
  ],

  services:{
    kicker:'What we do',
    title:'Six things we are genuinely good at',
    sub:'We turn away more work than we take. These are the jobs we do well.',
    items:[
      { code:'01', name:'Engine Swaps', from:'from $19,000', dur:'6–14 weeks',
        blurb:'LS, LT, Coyote, 2JZ and K-series packages engineered to live in the car long term.',
        bullets:['Engine and trans package','Custom mounts and crossmembers','Cooling, fuel and exhaust','Standalone harness and tune'] },
      { code:'02', name:'Chassis & Cages', from:'from $8,400', dur:'3–10 weeks',
        blurb:'Certified cages, tube front ends and full tube chassis, built on the jig and documented.',
        bullets:['NHRA and SCCA certified cages','Tube front and rear clips','Full tube chassis','Certification paperwork'] },
      { code:'03', name:'Suspension Design', from:'from $6,800', dur:'3–8 weeks',
        blurb:'Geometry worked out properly, not a coilover kit bolted to the stock pickup points.',
        bullets:['Geometry modelled before cutting','Custom control arms','Coilover and mount fabrication','Corner balance and alignment'] },
      { code:'04', name:'Exhaust Fabrication', from:'from $2,600', dur:'1–3 weeks',
        blurb:'Stainless and titanium, mandrel bent and TIG welded, built on the car.',
        bullets:['Stainless and titanium','Back-purged TIG welds','Headers and collectors','Sound tuned on the dyno'] },
      { code:'05', name:'Wiring & Electronics', from:'from $3,900', dur:'2–5 weeks',
        blurb:'Standalone harnesses laid out, labelled and loomed so the next person can read them.',
        bullets:['Standalone ECU harnesses','Chassis rewire','Data logging and dash','Labelled and documented'] },
      { code:'06', name:'Dyno & Tuning', from:'from $1,200', dur:'2–5 days',
        blurb:'In-house dyno. Pulls, tune, and a sheet you can actually read.',
        bullets:['Load-bearing chassis dyno','Street and track maps','Datalog review','Printed dyno sheet'] }
    ]
  },

  ba:{
    kicker:'Proof',
    title:'Eleven months, start to finish',
    sub:'Drag the handle. Came in on a trailer in pieces. Left under its own power.',
    beforeLabel:'How it arrived',
    afterLabel:'How it left',
    caption:'1970 Chevelle SS · tube front end · LS7 / T56 · 687 hp on our dyno',
    specs:[ {k:'Shop hours', v:'1,960'}, {k:'Tube fabricated', v:'184 ft'},
            {k:'Dyno result', v:'687 hp'}, {k:'Months', v:'11'} ]
  },

  process:{
    kicker:'How it runs',
    title:'Straight answers, in order',
    sub:'You will know the number before we start and you will hear from us every week.',
    steps:[
      {n:'01', title:'Talk',        dur:'Week 0',        body:'What the car is for. Street, track, drag or show. The answer changes everything after it.'},
      {n:'02', title:'Teardown',    dur:'Week 1–2',      body:'Car in, on the lift, apart far enough to price it honestly. No quote off photographs.'},
      {n:'03', title:'The number',  dur:'Week 2–3',      body:'Written scope, parts list and hours. Signed before a single cut is made.'},
      {n:'04', title:'Fabrication', dur:'Week 3–12',     body:'Metal, mounts, wiring, exhaust. Photographs every week and a builder who picks up the phone.'},
      {n:'05', title:'Dyno',        dur:'Final 2 weeks', body:'Pulls, tune, heat cycles and a shakedown before you see it.'},
      {n:'06', title:'Keys',        dur:'Delivery',      body:'Dyno sheet, wiring diagram, parts list and the car sorted — not a list of things to sort.'}
    ]
  },

  band1:{ kicker:'After hours', line:'The quote is the easy part. The jig is where it is won.',
          sub:'Everything built on the jig, measured twice, documented. The next person who opens this car will know what we did.' },

  builds:{
    kicker:'Recent builds',
    title:'Twelve out of the shop',
    sub:'Everything below was fabricated, wired and tuned here.',
    items:[
      {name:'Anvil',      spec:'LS7 / T56 · tube front', year:'2025', tag:'Full build'},
      {name:'Backdraft',  spec:'2JZ / W58',              year:'2025', tag:'Swap'},
      {name:'Caliper',    spec:'Cage · SCCA cert',       year:'2025', tag:'Chassis'},
      {name:'Dustbowl',   spec:'LT4 / 8L90',             year:'2024', tag:'Swap'},
      {name:'Ember',      spec:'Full tube chassis',      year:'2024', tag:'Chassis'},
      {name:'Flatline',   spec:'Coyote / TR6060',        year:'2024', tag:'Swap'},
      {name:'Groundwork', spec:'Suspension redesign',    year:'2024', tag:'Suspension'},
      {name:'Hardtack',   spec:'Ti exhaust · headers',   year:'2023', tag:'Exhaust'},
      {name:'Ironhide',   spec:'K24 / sequential',       year:'2023', tag:'Swap'},
      {name:'Jawbone',    spec:'Chassis rewire',         year:'2023', tag:'Electronics'},
      {name:'Kiln',       spec:'1420 hp dyno record',    year:'2022', tag:'Dyno'},
      {name:'Longshot',   spec:'LS3 / 4L80E',            year:'2022', tag:'Swap'}
    ]
  },

  sheet:{
    kicker:'The paperwork',
    title:'Every car leaves with its file',
    sub:'Dyno sheet, wiring diagram, parts list. Scroll and it flattens out.',
    rows:[
      {k:'Job',             v:'BG-0680'},
      {k:'Vehicle',         v:'1970 Chevelle SS 396'},
      {k:'Scope',           v:'Tube front · LS7 swap'},
      {k:'Drivetrain',      v:'LS7 427 / T56 Magnum'},
      {k:'Dyno result',     v:'687 hp · 612 lb-ft'},
      {k:'Shop hours',      v:'1,960'},
      {k:'Tube fabricated', v:'184 ft'},
      {k:'Delivered',       v:'August 2025'}
    ],
    note:'Dyno sheet, wiring diagram and full parts list. Handed over with the keys.'
  },

  band2:{ kicker:'Shakedown', line:'It gets driven hard before you get it.',
          sub:'Heat cycles, hard stops, and every leak and rattle found by us instead of by you on the first weekend.' },

  reviews:{
    kicker:'Customers',
    title:'What people say after the first season',
    items:[
      {quote:'Three shops quoted me off photographs. These guys made me bring the car in and the number came in lower than two of them.', name:'Dale Fontenot', car:'1972 Nova · LS3', rating:5},
      {quote:'The harness is labelled. Every wire. I have had cars back from shops where it was a bird nest behind the dash.', name:'Nikki Ortiz', car:'S13 · 2JZ', rating:5},
      {quote:'They told me the cage I wanted would not certify for the class I was running and redrew it. Saved me a season.', name:'Brent Oyelaran', car:'Fox Body · road race', rating:5},
      {quote:'Dyno sheet, wiring diagram, parts list, all in a folder. Eleven months and it has not been back once.', name:'Carla Mbeki', car:'1970 Chevelle SS', rating:5}
    ]
  },

  faq:{
    kicker:'Questions',
    title:'Straight answers',
    items:[
      {q:'Will you quote off photographs?', a:'No. Every quote we have ever given off photographs has been wrong. Bring the car in, we will spend two hours on it, and then you get a real number.'},
      {q:'How long is the wait?', a:'Usually eight to sixteen weeks before a car comes in, depending on the bay. Swaps run six to fourteen weeks once it is here, fabrication jobs longer.'},
      {q:'Can I supply my own parts?', a:'Yes, and plenty of people do. We will tell you if something you bought is not going to work before we fit it rather than after.'},
      {q:'Do you certify cages?', a:'NHRA and SCCA, built on the jig with the paperwork. Tell us the class and the rulebook before we start bending tube.'},
      {q:'What if it goes over budget?', a:'We stop and call you. Nothing gets added to the invoice that you have not agreed to first. That is the whole policy.'},
      {q:'Do you tune cars you did not build?', a:'Yes, on our dyno. If we find something unsafe we will tell you and stop, and you still only pay for the time used.'}
    ]
  },

  cta:{
    kicker:'Get it quoted',
    title:'Tell us about the car',
    sub:'What it is, what you want it to do, and roughly what you want to spend. We will tell you if it is a fit.',
    button:'Send it over',
    note:'We answer every message within two working days.',
    fields:{ name:'Your name', contact:'Email or phone', car:'Year, make, model', scope:'What do you want done?' }
  },

  hours:[ ['Monday – Friday','7:00 – 17:00'], ['Saturday','8:00 – 12:00'], ['Sunday','Closed'] ],
  footer:{ blurb:'A fabrication shop on Burleson Road in Austin building the parts nobody makes any more.' }
}

};


/* ============================================================================
   DEFAULTS — any brand can override any of these by adding the same key.
   ============================================================================ */
window.BRAND_DEFAULTS = {
  story:{
    stripStatus:'Body off the frame · panels out',     // the counter pill in chapter 02
    calloutTag:'Service',                               // small tag on each service callout
    coat:['Bare steel', 'Epoxy primer']                 // finish names while the paint goes on
  },
  bay:{
    kicker:'Paint bay',
    title:'Try a colour on it',
    sub:'Every car leaves in a colour mixed for it. Pick one and watch the gun go down the body.',
    hint:'Drag the car to turn it',
    cta:'Start with this colour'
  },
  paints:[ {name:'Tuxedo black', hex:'#0b0c0f'}, {name:'Cortez silver', hex:'#9ea3aa'}, {name:'Madeira maroon', hex:'#4a0b12'},
           {name:'Marina blue', hex:'#1b3557'}, {name:'Hugger orange', hex:'#c24a18'}, {name:'Ermine white', hex:'#e6e2d8'} ]
};
