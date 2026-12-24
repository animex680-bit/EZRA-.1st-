// All money is US dollars. Values marked [S] come from a cited source (see content/market.js).
// Values marked [M] are modelling assumptions, chosen so that the averages land near the sourced benchmarks.

export const NICHES = {
  distribution: { name: 'Wholesale & distribution', short: 'Distribution', cycle: 1.0, churn: 1.0, compliance: 0, network: 1.0, blurb: 'Buys from many suppliers, sells to many shops. Every order touches another business.' },
  logistics:    { name: 'Freight & logistics', short: 'Logistics', cycle: 1.0, churn: 1.05, compliance: 0, network: 1.0, blurb: 'Quotes, bookings and status updates pass between shippers, carriers and warehouses all day.' },
  manufacturing:{ name: 'Manufacturing', short: 'Manufacturing', cycle: 1.5, churn: 0.75, compliance: 0, network: 0.9, blurb: 'Slow to buy and slow to leave. Purchase orders and supplier paperwork are the daily grind.' },
  clinics:      { name: 'Healthcare clinics', short: 'Clinics', cycle: 1.3, churn: 0.85, compliance: 1, network: 0.5, blurb: 'Real admin pain, but patient data rules mean they will ask how you protect it.' },
  property:     { name: 'Property management', short: 'Property', cycle: 0.8, churn: 1.35, compliance: 0, network: 0.6, blurb: 'Decides quickly on small budgets, and leaves quickly too.' },
  finance:      { name: 'Insurance & finance', short: 'Finance', cycle: 1.8, churn: 0.65, compliance: 2, network: 0.7, blurb: 'The biggest budgets and the hardest gate. Expect security reviews before anyone signs.' },
};

// Yearly value to a small client if the problem is fully solved [M], except invoices, which is worked from [S]:
// Ardent Partners 2025: $12.88 an invoice for most firms, $2.78 for best in class. 250 invoices a month x 12 x $10.10 = $30,300.
export const PROBLEMS = {
  invoices:  { name: 'Invoice processing', value: 30300, dp: 14, blurb: 'Read, match, approve and post supplier invoices.' },
  orders:    { name: 'Order entry between companies', value: 36000, dp: 18, blurb: 'Move orders from one company\'s system into another\'s without retyping.' },
  onboarding:{ name: 'Client & supplier onboarding', value: 22000, dp: 11, blurb: 'Collect documents, run checks, set up accounts.' },
  support:   { name: 'Customer support triage', value: 26000, dp: 12, blurb: 'Sort, answer and route incoming requests.' },
  leads:     { name: 'Lead response & booking', value: 24000, dp: 9, blurb: 'Answer every enquiry in minutes and book the meeting.' },
  reporting: { name: 'Reporting & reconciliation', value: 18000, dp: 10, blurb: 'Pull numbers from five tools into one trusted report.' },
};

export const FIT = {
  distribution: { invoices: 1.2, orders: 1.4, onboarding: .8, support: .8, leads: .5, reporting: .9 },
  logistics:    { invoices: 1.1, orders: 1.3, onboarding: .8, support: 1.2, leads: .7, reporting: .9 },
  manufacturing:{ invoices: 1.2, orders: 1.2, onboarding: 1.1, support: .6, leads: .5, reporting: 1.1 },
  clinics:      { invoices: .8, orders: .4, onboarding: 1.4, support: 1.1, leads: 1.1, reporting: .8 },
  property:     { invoices: .9, orders: .3, onboarding: 1.0, support: 1.2, leads: 1.3, reporting: .8 },
  finance:      { invoices: .9, orders: .5, onboarding: 1.5, support: 1.2, leads: .8, reporting: 1.3 },
};

export const SIZES = {
  small: { name: 'Small', people: '10–50 staff', mult: 1, dp: 1, cycle: 1, maint: .8, reply: 1, churn: 1.25 },
  mid:   { name: 'Mid-size', people: '50–500 staff', mult: 4, dp: 3.4, cycle: 2.4, maint: 4.6, reply: .75, churn: .8 },
  ent:   { name: 'Enterprise', people: '500+ staff', mult: 20, dp: 14, cycle: 5.5, maint: 20, reply: .4, churn: .45 },
};

export const MODELS = {
  hourly:   { name: 'Hourly work', win: 1.05, recurring: 0, setup: .55, blurb: 'Easy to say yes to. You stop earning when you stop typing.' },
  project:  { name: 'Fixed project', win: 1.0, recurring: 0, setup: 1, blurb: 'One fee, one build. Next month you start from zero again.' },
  retainer: { name: 'Setup + monthly', win: .92, recurring: 1, setup: .35, blurb: 'A build fee, then a monthly fee to run and improve it.' },
  outcome:  { name: 'Paid on results', win: 1.12, recurring: 1.35, setup: .1, blurb: 'You earn a share of what you save them. Big upside, slow cash, and you carry the risk.' },
};

export const GUARANTEES = {
  none:  { name: 'No guarantee', win: .85, risk: 0, blurb: 'The buyer carries all the risk.' },
  pilot: { name: 'Paid pilot first', win: 1.12, risk: .01, blurb: 'Small paid test, then the full contract.' },
  works: { name: 'Pay when it works', win: 1.3, risk: .05, blurb: 'You carry the risk. Setup fees arrive later, and failures get refunded.' },
};

export const TERMS = {
  upfront: { name: 'Paid up front', win: .94, late: .05, blurb: 'Money first. A few buyers walk away.' },
  net30:   { name: '30 days', win: 1, late: .43, blurb: 'Normal. Around 4 in 10 invoices will be late.' },   // [S] Atradius 2025, US 43%
  net60:   { name: '60 days', win: 1.06, late: .85, blurb: 'Buyers love it. You are lending them money for free.' },
};

// Loaded monthly cost at high-cost-city rates [M]. The cost level chosen at the start scales these.
export const ROLES = {
  builder:  { name: 'Automation builder', plural: 'Automation builders', pay: 7500, from: 1, blurb: 'Delivers client work. About 22 work units a month.' },
  seller:   { name: 'Salesperson', plural: 'Salespeople', pay: 9000, from: 2, blurb: 'Runs sales calls and closes. Plus 10% commission.' },
  sdr:      { name: 'Prospector', plural: 'Prospectors', pay: 5500, from: 2, blurb: 'Finds and contacts buyers so closers can close.' },
  ops:      { name: 'Operations lead', plural: 'Operations leads', pay: 7500, from: 2, blurb: 'Turns what is in your head into systems other people can run.' },
  csm:      { name: 'Client success manager', plural: 'Client success managers', pay: 6500, from: 3, blurb: 'Keeps clients healthy and growing.' },
  manager:  { name: 'Team lead', plural: 'Team leads', pay: 13000, from: 3, blurb: 'Leads about eight people so you do not have to.' },
  engineer: { name: 'Product engineer', plural: 'Product engineers', pay: 12500, from: 3, blurb: 'Builds the software that replaces custom work.' },
  marketer: { name: 'Marketer', plural: 'Marketers', pay: 8000, from: 3, blurb: 'Makes marketing spend work harder.' },
};

export const COST_LEVELS = {
  lean: { name: 'Lean, remote-first', mult: .45 },
  mid:  { name: 'Mid-cost city', mult: .7 },
  high: { name: 'High-cost city', mult: 1 },
};

export const STARTS = {
  side:   { name: 'Side hustle', cash: 4000, draw: 0, blocks: 6, equity: 100, blurb: '$4,000 saved. Your job pays the rent, so you only have evenings and weekends.' },
  full:   { name: 'All in', cash: 18000, draw: 2500, blocks: 10, equity: 100, blurb: '$18,000 saved and every hour you have. You need $2,500 a month to live.' },
  duo:    { name: 'Two founders', cash: 24000, draw: 4500, blocks: 17, equity: 50, duo: 1, blurb: '$24,000 between you and nearly twice the hours. You own half each, and two people have to live from it. Many partnerships end early.' },
  backed: { name: 'Backed by people you know', cash: 60000, draw: 3000, blocks: 10, equity: 90, blurb: '$60,000 from friends and family for 10% of the company.' },
};

export const SYSTEMS = {
  playbook:  { name: 'Delivery templates', cost: 8, stage: 1, lesson: 'manual', effect: 'Each build takes 18% less work.', blurb: 'Reusable workflows, checklists and a definition of done.' },
  onboard:   { name: 'Client onboarding', cost: 6, stage: 1, lesson: 'manual', effect: 'New clients start happier and stay longer.', blurb: 'Kick-off, access, first win and handover, the same way every time.' },
  crm:       { name: 'Sales process', cost: 7, stage: 1, lesson: 'specialize', effect: 'You win 12% more of your deals.', blurb: 'Every deal has a stage, a next step and a date.' },
  billing:   { name: 'Billing & collections', cost: 5, stage: 1, lesson: 'cash', effect: 'Late payments fall by half.', blurb: 'Automatic invoices, reminders and a stop-work rule.' },
  monitor:   { name: 'Monitoring & alerts', cost: 10, stage: 2, lesson: 'constraint', effect: 'Running each client takes 25% less work, and outages hurt less.', blurb: 'You find the broken automation before the client does.' },
  hiring:    { name: 'Hiring scorecards', cost: 7, stage: 2, lesson: 'scorecard', effect: 'New hires get up to speed faster and fewer leave.', blurb: 'Written criteria, a paid work sample and a first-month plan.' },
  metrics:   { name: 'Weekly scorecard', cost: 8, stage: 2, lesson: 'leverage', effect: 'Unlocks sharper advice, and leadership costs you less time.', blurb: 'One page of numbers the whole team sees every Monday.' },
  security:  { name: 'Security certification', cost: 24, stage: 2, lesson: 'trust', effect: 'Opens enterprise and regulated buyers.', blurb: 'Policies, access control and an outside audit such as SOC 2.' },
  api:       { name: 'Everything behind an API', cost: 22, stage: 3, lesson: 'api', effect: 'Product and connectors get built 30% faster.', blurb: 'Every internal tool is built as if an outside company will use it.' },
  partner:   { name: 'Partner programme', cost: 20, stage: 4, lesson: 'platform', effect: 'Outside developers build connectors for you.', blurb: 'Docs, a sandbox and a share of the revenue.' },
};

export const STAGES = [
  { n: 1, name: 'Solo operator', job: 'Find a painful problem and get three people to pay you to fix it.', cap: 1 },
  { n: 2, name: 'Productized agency', job: 'Sell the same thing to the same kind of client, every month.', cap: 1 },
  { n: 3, name: 'Real company', job: 'Build a team and systems that work when you are not in the room.', cap: 3 },
  { n: 4, name: 'Software company', job: 'Turn the work you repeat into a product that sells without your hours.', cap: 3 },
  { n: 5, name: 'Business network', job: 'Connect companies to each other, so every new customer helps the rest.', cap: 3 },
  { n: 6, name: 'Big technology company', job: 'Reach $100 million a year without breaking what got you here.', cap: 3 },
];

const A = ['Harbor','Northline','Cedar','Atlas','Bright','Copper','Delta','Evergreen','Falcon','Granite','Highland','Iron Bay','Juniper','Keystone','Lakeside','Meridian','Nova','Oakfield','Pioneer','Quarry','Ridgeway','Summit','Tidewater','Union','Vista','Westgate','Yarrow','Zenith','Amber','Birch','Crestview','Dover'];
const B = { distribution: ['Supply','Wholesale','Trading','Distributors'], logistics: ['Freight','Logistics','Carriers','Haulage'], manufacturing: ['Fabrication','Industries','Components','Works'], clinics: ['Clinic','Health','Medical','Dental Group'], property: ['Property','Lettings','Estates','Residences'], finance: ['Insurance','Capital','Mutual','Assurance'] };
export const makeName = (niche, r, used) => { for (let i = 0; i < 40; i++) { const n = A[r() * A.length | 0] + ' ' + B[niche][r() * 4 | 0]; if (!used.has(n)) return n; } return A[r() * A.length | 0] + ' ' + B[niche][0] + ' ' + (2 + (r() * 90 | 0)); };
