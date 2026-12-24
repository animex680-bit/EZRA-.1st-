import { NICHES } from '../engine/data.js';
import { MRR, headcount, density, launched, derive } from '../engine/engine.js';
// g: 2 strong, 1 workable, 0 weak. Some outcomes are uncertain on purpose: a good decision can still go badly.
const m = (k, x, n) => ({ k, x, m: n });
const n = S => NICHES[S.offer.niche].name.toLowerCase();
const top = S => [...S.clients].filter(c => c.live && c.monthly).sort((a, b) => b.monthly - a.monthly)[0];
export const CARDS = [
  { id: 'cousin', lesson: 'momtest', s: [1, 1], t: 'Everyone loves your idea', d: () => 'You told eight friends about Webber. All eight said it is brilliant. None of them runs a business. You have a free Saturday.', o: [
    { t: 'Call five owners and ask how they handled the problem last week', fx: { known: 1.5, energy: -4 }, g: 2, r: 'Two of them talk for an hour. You learn which step hurts, and what it costs them. That is worth more than eight compliments.' },
    { t: 'Survey 100 people online about the idea', fx: { energy: -4 }, g: 0, r: '71 people say they "would definitely use it". None of them answers your follow-up. Promises about the future cost nothing to make.' },
    { t: 'Start building, since the feedback is so strong', fx: { sys: 2, mod: m('win', .92, 3) }, g: 0, r: 'You build something tidy for a problem you have not confirmed. Your next pitches feel slightly off.' } ] },
  { id: 'demo', lesson: 'unscalable', s: [1, 2], t: 'An owner is interested', d: S => `The owner of a small ${NICHES[S.offer.niche].short.toLowerCase()} firm says, "Looks useful. Email me something." They are at their desk now.`, o: [
    { t: 'Ask for 20 minutes now and set up the first step while they watch', fx: { opps: 1, warm: 1, energy: -3 }, g: 2, r: 'They share their screen. By the end the first step is running and they are asking about price.' },
    { t: 'Send a polished PDF tonight', fx: { energy: -2 }, g: 0, r: 'It is a beautiful PDF. It is opened once, for nine seconds.' },
    { t: 'Book a call for next week', chance: .4, fx: { opps: 1 }, bad: {}, g: 1, r: 'They turn up. You got lucky: a lot can change in a week.', rb: 'They reschedule twice and then go quiet.' } ] },
  { id: 'cheap', lesson: 'charge', s: [1, 2], t: '"Can you do it for half?"', c: S => S.opps.length > 0 || S.clients.length > 0, d: () => 'A buyer likes you but says a freelancer offered to do it for half your price. It is the end of the month and your bank balance is making you nervous.', o: [
    { t: 'Keep the price and cut the scope to match their budget', fx: { opps: 1, rep: 2 }, g: 2, r: 'You take out two features they did not need. They respect the logic, and your price stays intact for the next client.' },
    { t: 'Match the freelancer', fx: { opps: 2, offerPrice: .75, morale: -2 }, g: 0, r: 'They say yes at once, and tell a friend your new price. Your standard offer is now worth 25% less.' },
    { t: 'Hold firm and walk away politely', fx: { warm: 1 }, g: 1, r: 'You lose this one. A month later they ask how it would work, because the freelancer vanished.' } ] },
  { id: 'aihype', lesson: 'hype', s: [1, 4], t: 'A buyer who has been burned', d: () => 'The buyer folds their arms. "The last people sold us an AI agent. It cost a fortune and we switched it off. Why are you different?"', o: [
    { t: 'Ask what the task costs them today and agree how to measure the drop', fx: { rep: 4, opps: 1, mod: m('win', 1.12, 3) }, g: 2, r: 'You work out the cost per item together. Now it is a sum, not a leap of faith, and the sum is on your side.' },
    { t: 'Explain why your AI is more advanced', fx: { rep: -1 }, g: 0, r: 'That is word for word what the last people said.' },
    { t: 'Offer to do it free to prove yourself', fx: { warm: 1, energy: -9 }, g: 1, r: 'They accept, and then treat it like something free. You learn a lot, but it takes weeks.' } ] },
  { id: 'scope', lesson: 'recurring', s: [1, 3], t: '"Just one more small thing"', c: S => S.clients.length > 0, d: S => `${S.clients[0].name} has asked for the fourth "small extra" this month. None of it is in the agreement.`, o: [
    { t: 'Say yes, and quote it as a small monthly add-on', fx: { priceTop: 1.12, rep: 1 }, g: 2, r: 'They pick two of the four and pay for them. The other two were not important after all.' },
    { t: 'Do it free to keep them happy', fx: { energy: -8, topHealth: 5 }, g: 0, r: 'They are happy. They send the fifth request the next morning.' },
    { t: 'Refuse. It is not in the contract', fx: { topHealth: -12 }, g: 1, r: 'You are right, and they are annoyed. Being right was cheaper than working for free, but there was a better way to say it.' } ] },
  { id: 'latepay', lesson: 'cash', s: [1, 4], t: 'An invoice is 40 days late', c: S => S.clients.length > 0, d: () => 'A client you like has not paid. They keep saying "it is with accounts". Their next piece of work is due to start on Monday.', o: [
    { t: 'Call the person who pays, and pause Monday\'s work until it clears', fx: { arCollect: .7, topHealth: -3, cashMRR: .15 }, g: 2, r: 'It turns out the invoice was missing an order number. It is paid in two days. Nobody was offended.' },
    { t: 'Keep working and send another friendly email', fx: { cashMRR: -.35 }, g: 0, r: 'You have now lent them two months of work instead of one.' },
    { t: 'Threaten legal action', fx: { cashMRR: .1, topHealth: -30, rep: -3 }, g: 0, r: 'They pay, and start looking for your replacement the same day.' } ] },
  { id: 'whale', lesson: 'concentrate', s: [1, 3], t: 'A giant contract, slightly off your path', d: S => `A company outside ${n(S)} offers you a contract worth several normal clients. It needs work you have never done, it starts now, and it would become most of your income.`, o: [
    { t: 'Take it all', fx: { custom: 5, energy: -8 }, g: 0, r: 'The money is real. So is the work: nothing you have built can be reused, and everything else waits behind it.' },
    { t: 'Offer the one part that matches what you already sell', chance: .55, fx: { opps: 2, rep: 2, warm: 2 }, bad: { warm: 1 }, g: 2, r: 'They agree. You get a strong name on your list without rebuilding the company around it.', rb: 'They wanted everything from one supplier and went elsewhere. You keep your focus, and it still stings.' },
    { t: 'Turn it down', fx: { rep: 1 }, g: 1, r: 'Quiet, disciplined and slightly painful. Your next month goes to clients who look like each other.' } ] },
  { id: 'niche', lesson: 'beachhead', s: [1, 2], t: 'Your friend says niching down is a mistake', d: S => `"Why only ${n(S)}? Automation is for everybody. You are leaving money on the table."`, o: [
    { t: 'Stay narrow and ask each happy client for two introductions', fx: { warm: 4 }, g: 2, r: 'They all know each other. One owner forwards your message to a group of thirty others.' },
    { t: 'Rewrite the pitch for any business', fx: { mod: [m('leads', .8, 5), m('win', .88, 5)] }, g: 0, r: 'Now the message is for everybody, and nobody feels it is for them. Replies fall.' },
    { t: 'Keep the niche, and accept the odd outsider who comes to you', fx: { warm: 1 }, g: 1, r: 'Reasonable, as long as "the odd one" does not become half your week.' } ] },
  { id: 'nodecision', lesson: 'position', s: [1, 4], t: 'The deal nobody is winning', c: S => S.opps.length > 0 && S.month > 3, d: () => 'A buyer has gone quiet for three weeks. They have not picked a rival. They have not picked anything.', o: [
    { t: 'Shrink the first step: a two-week pilot with a clear way out', fx: { opps: 1, mod: m('win', 1.1, 3) }, g: 2, r: 'They were afraid of choosing wrong, not of you. A smaller door is easier to walk through.' },
    { t: 'Send a comparison table against your competitors', fx: {}, g: 0, r: 'There was no competitor. You have now introduced them to four.' },
    { t: 'Offer 20% off if they sign this week', chance: .35, fx: { opps: 1, offerPrice: .93 }, bad: { offerPrice: .95 }, g: 0, r: 'They sign, and learn that your prices are flexible.', rb: 'Price was never the worry. Now they wonder why it was so high.' } ] },
  { id: 'cofounder', lesson: 'firstsales', s: [1, 2], t: '"I will handle all your sales"', d: () => 'A confident salesperson offers to take over selling completely, so that you can "focus on building". You have closed only a handful of deals yourself.', o: [
    { t: 'Keep selling, and write down what makes people say yes', fx: { mod: m('win', 1.1, 5), sys: 1.5, energy: -3 }, g: 2, r: 'By the tenth call you know the three questions everybody asks. That is something you can teach later.' },
    { t: 'Hand it over. Selling drains you', fx: { cashMRR: -1.2, mod: m('win', .75, 4) }, g: 0, r: 'They ask you how you usually pitch it. You realise nobody knows yet, including you.' },
    { t: 'Do calls together for a month', fx: { cashMRR: -.5, opps: 1 }, g: 1, r: 'Useful, and a little early. You learn from each other, but you are paying for it before the process exists.' } ] },
  { id: 'manualfirst', lesson: 'manual', s: [1, 3], t: 'Should you build the tool now?', d: () => 'You have an idea for a clever tool that would run this whole service by itself. It would take six weeks. You have delivered the service only a few times.', o: [
    { t: 'Do the next ones by hand and time every step', fx: { sys: 3, known: .5 }, g: 2, r: 'One step eats 60% of the time, and it was not the one you wanted to automate.' },
    { t: 'Build the whole tool', fx: { energy: -10, sys: 2, mod: m('leads', .75, 2) }, g: 0, r: 'Six weeks later it works perfectly for the last client, and only for them.' },
    { t: 'Automate just the slowest step this weekend', fx: { energy: -5, mod: m('work', .88, 8) }, g: 2, r: 'Small, slightly ugly and used every day. Builds are quicker for months.' } ] },
  { id: 'breaks', lesson: 'constraint', s: [2, 4], t: 'It broke at 2 in the morning', c: S => S.clients.filter(c => c.live).length > 3, d: S => `An automation failed overnight. ${top(S)?.name || 'A client'} found out before you did, from an angry customer.`, o: [
    { t: 'Fix it, tell them exactly what happened, then build the alert that would have caught it', fx: { topHealth: 4, sys: 2.5, energy: -5 }, g: 2, r: 'They are calmer after a straight answer than they would have been with no failure at all. And it will not happen that way again.' },
    { t: 'Fix it quietly and hope nobody asks', fx: { topHealth: -14, rep: -2 }, g: 0, r: 'They ask.' },
    { t: 'Give them a free month', fx: { cashMRR: -.2, topHealth: 5 }, g: 1, r: 'Generous. But the cause is still there, and you have now put a price on failure.' } ] },
  { id: 'full', lesson: 'util', s: [2, 4], t: 'Your team is proudly 100% booked', c: S => S.team.builder > 0, d: () => 'Every builder has a full calendar for six weeks. A teammate calls it "the dream". Then someone gets the flu.', o: [
    { t: 'Plan at about 75% from now on, and raise prices for new clients', fx: { offerPrice: 1.08, morale: 7, health: 3 }, g: 2, r: 'You sell a little less, at a better price. Deadlines start being kept.' },
    { t: 'Ask everybody to push through', fx: { morale: -12, health: -4 }, g: 0, r: 'They do. Two of them quietly update their CVs.' },
    { t: 'Bring in a contractor for the gap', fx: { cashMRR: -.35, mod: m('work', .9, 2) }, g: 1, r: 'It covers this month and costs you most of the margin. Fine once. Expensive as a habit.' } ] },
  { id: 'hire', lesson: 'scorecard', s: [2, 5], t: 'Two candidates, one chair', d: () => 'One is charming and "just gets it". The other is quieter, but scored higher on your paid work sample.', o: [
    { t: 'Go with the work sample', chance: .8, fx: { morale: 5, mod: m('work', .93, 8) }, bad: { morale: -1 }, g: 2, r: 'Within a month they have improved a process that nobody asked them to touch.', rb: 'It does not work out this time. Good methods improve the odds. They do not promise a result.' },
    { t: 'Go with your gut', chance: .4, fx: { morale: 3 }, bad: { cashMRR: -.6, morale: -7 }, g: 0, r: 'It works out. Be careful what you learn from that.', rb: 'Charm did not help with the actual job. Three months and a hard conversation later, you start again.' },
    { t: 'Hire neither and keep looking', fx: { energy: -4 }, g: 1, r: 'Sometimes right. Here you had good evidence and did not use it.' } ] },
  { id: 'ceotrap', lesson: 'leverage', s: [2, 4], t: 'They all wait for you', c: S => headcount(S) >= 3, d: () => 'You were offline for one day. When you come back there are 14 questions waiting, and three projects have stopped.', o: [
    { t: 'Answer them, then write the rule behind each answer', fx: { sys: 4, morale: 5, energy: -4 }, g: 2, r: 'Eleven of the fourteen were the same three questions. Next week there are four.' },
    { t: 'Answer them all as fast as you can', fx: { energy: -7 }, g: 0, r: 'You feel important and exhausted. Tomorrow there will be 14 more.' },
    { t: 'Tell the team to be more independent', fx: { morale: -7 }, g: 0, r: 'They would love to be. Nobody has told them what a good decision looks like here.' } ] },
  { id: 'firstmeeting', lesson: 'delegate', s: [2, 5], t: 'Your best builder is about to lead a client call', c: S => S.team.builder > 0, d: () => 'They are the strongest person on the team, and have never run a client meeting. It is with an important client.', o: [
    { t: 'Prepare it together, sit in silently, review it after', fx: { morale: 6, topHealth: 3, energy: -2 }, g: 2, r: 'A shaky start and a strong finish. Next time they will not need you.' },
    { t: 'Leave them alone. They are brilliant', chance: .4, fx: { morale: 4 }, bad: { topHealth: -12, morale: -7 }, g: 0, r: 'They manage. It could easily have gone the other way.', rb: 'They promise three things you do not sell. Being great at building did not prepare them for this.' },
    { t: 'Run it yourself again', fx: { energy: -4, morale: -3 }, g: 0, r: 'The call goes fine, and you are still the only one who can do it.' } ] },
  { id: 'discount', lesson: 'concentrate', s: [2, 4], t: 'Your biggest client wants 25% off', c: S => derive(S).top > .15, d: S => { const c = top(S); return `${c.name} is ${Math.round(c.monthly / Math.max(1, MRR(S)) * 100)}% of your revenue. They want a quarter off, or they will "look at the market".`; }, o: [
    { t: 'Offer a lower price in return for a longer contract and a public case study', fx: { priceTop: .9, topHealth: 12, rep: 5, warm: 2 }, g: 2, r: 'You gave something and got something. The case study brings two calls the same week.' },
    { t: 'Give them the 25%', fx: { priceTop: .75, topHealth: 5 }, g: 0, r: 'They thank you, and make a note to ask again next year.' },
    { t: 'Refuse, and show them what you have saved them', chance: .6, fx: { topHealth: 6, rep: 1 }, bad: { dropTop: 1 }, g: 1, r: 'The number is large. They drop the request.', rb: 'They leave. How much this hurts is exactly how concentrated you were.' } ] },
  { id: 'soc', lesson: 'trust', s: [2, 4], t: 'A 214-question security form', c: S => !S.systems.security, d: () => 'A large buyer loves the demo. Then their security team sends a spreadsheet with 214 questions, and asks for your independent audit report. You do not have one.', o: [
    { t: 'Be honest about the gap and start the certification now', fx: { sys: 5, cashMRR: -.4, rep: 2 }, g: 2, r: 'This deal pauses. The next one will not. Honesty keeps the door open.' },
    { t: 'Answer "yes" to everything and sort it out later', chance: .35, fx: { opps: 1 }, bad: { rep: -14, topHealth: -15 }, g: 0, r: 'It slides through. You are now contractually promising things that are not true.', rb: 'They check. Word travels fast between security teams.' },
    { t: 'Go back to smaller clients', fx: { warm: 1 }, g: 1, r: 'A fair choice for now. But every bigger buyer will send the same form.' } ] },
  { id: 'feast', lesson: 'specialize', s: [2, 4], t: 'A huge month, then silence', d: () => 'You spent last month closing deals and won several. This month there is nobody to talk to. It happened last quarter too.', o: [
    { t: 'Block two hours every morning for finding buyers, whatever else is happening', fx: { mod: m('leads', 1.22, 6) }, g: 2, r: 'It feels wasteful on busy days. Three months later the empty months have stopped.' },
    { t: 'Do a big burst of outreach now', fx: { opps: 2, energy: -9 }, g: 1, r: 'It works, and it sets up the same silence two months from now.' },
    { t: 'Rebrand. The website feels tired', fx: { cashMRR: -.5, morale: 3 }, g: 0, r: 'It looks lovely. The phone is still quiet.' } ] },
  { id: 'agencyoffer', lesson: 'recurring', s: [2, 3], t: 'Somebody wants to buy Webber', c: S => MRR(S) > 8000, d: S => `A larger agency offers to buy you. The price is low. "Most of this walks out of the door if you do," they say.`, o: [
    { t: 'Ask exactly what would make it worth more, and work on that', fx: { sys: 5, rep: 1 }, g: 2, r: 'Three answers: monthly contracts, no dominant client, and systems that run without you. That is a free plan for the next year.' },
    { t: 'Be offended', fx: { morale: 1 }, g: 0, r: 'Satisfying. They were also right.' },
    { t: 'Negotiate for a few months to see where it goes', fx: { energy: -9, mod: m('leads', .85, 3) }, g: 0, r: 'It goes nowhere, and your pipeline dries up while you talk.' } ] },
  { id: 'cacshock', lesson: 'unit', s: [3, 5], t: 'Marketing says it is working', c: S => S.ads > 0 || S.team.seller > 1, d: () => 'The dashboard is full of green arrows. Leads are up 60%. You ask what one new customer costs, all salaries included. Nobody knows.', o: [
    { t: 'Work it out per channel, and cut whatever returns less than 3 to 1', fx: { mod: m('leads', 1.12, 6), cashMRR: .2 }, g: 2, r: 'Half the spend was bringing people who never buy. You move it to the half that does.' },
    { t: 'Double the budget while it is hot', fx: { cashMRR: -.8, mod: m('leads', 1.15, 3) }, g: 0, r: 'More leads, more arrows, less money. You still do not know the cost of a customer.' },
    { t: 'Pause all marketing', fx: { mod: m('leads', .72, 4), cashMRR: .3 }, g: 0, r: 'You stop the waste and the good part together.' } ] },
  { id: 'prepay', lesson: 'payback', s: [3, 5], t: 'Growing fast, running dry', d: () => 'Sales has its best quarter ever, and the bank balance is falling. Every new customer costs you today and pays you back over a year or more.', o: [
    { t: 'Offer 10% off to anyone who pays the year in advance', fx: { cashMRR: 1.6, mod: m('win', 1.03, 3) }, g: 2, r: 'A quarter of customers take it. They have just funded your growth without taking any of your shares.' },
    { t: 'Borrow to cover the gap', fx: { cashMRR: 1, energy: -2, mod: m('leads', .97, 6) }, g: 1, r: 'It works if the customers stay. You have added a monthly payment to a tight year.' },
    { t: 'Ignore it. Growth is what matters', fx: { mod: m('leads', 1.05, 3), cashMRR: -.5, morale: 1 }, g: 0, r: 'Many fast-growing companies have said this in their last good quarter.' } ] },
  { id: 'quiet', lesson: 'retention', s: [2, 5], t: 'The quiet customer', c: S => S.clients.length > 4 || S.sw.count > 20, d: () => 'A good customer has not logged in, called or complained for six weeks. Payments still arrive on time.', o: [
    { t: 'Call them today', fx: { health: 4, known: .3 }, g: 2, r: 'Their manager left, and the new one did not know what you do. Twenty minutes fixes it. You make this a weekly habit.' },
    { t: 'No news is good news', fx: { dropWorst: 1 }, g: 0, r: 'The cancellation arrives by email, two lines long.' },
    { t: 'Send everybody a satisfaction survey', fx: { health: 1 }, g: 1, r: 'The happy ones answer. The quiet one stays quiet.' } ] },
  { id: 'doorsprice', lesson: 'doors', s: [3, 6], t: 'Three weeks of meetings about one page', d: () => 'The team has spent three weeks debating two versions of the pricing page. Both sides have slides. Changing it back would take ten minutes.', o: [
    { t: 'Pick one now, measure it for two weeks, switch if it loses', fx: { mod: m('win', 1.06, 5), morale: 4 }, g: 2, r: 'It loses. You switch. The whole thing took less time than one more meeting.' },
    { t: 'Commission research to be sure', fx: { cashMRR: -.12, morale: -3 }, g: 0, r: 'Six weeks later the report recommends testing both.' },
    { t: 'Let them agree between themselves', fx: { morale: -6 }, g: 0, r: 'Whoever has more stamina wins. That is a poor way to choose a price.' } ] },
  { id: 'onedoor', lesson: 'doors', s: [3, 6], t: 'A five-year exclusive deal', d: () => 'A big distributor wants the exclusive right to sell your product for five years. Money up front. They want an answer by Friday.', o: [
    { t: 'Slow down. Refuse the deadline, and offer a one-year trial in one region', chance: .6, fx: { cashMRR: .5, rep: 2 }, bad: { rep: 1 }, g: 2, r: 'They grumble and accept. You can undo this version if it goes wrong.', rb: 'They walk away. You have lost some money and kept five years of freedom.' },
    { t: 'Sign. Speed wins', fx: { cashMRR: 1.5, mod: m('leads', .78, 24) }, g: 0, r: 'The cheque clears. Then you find out how many customers you may no longer speak to.' },
    { t: 'Say no at once', fx: {}, g: 1, r: 'Safe. You might have found a smaller version that worked.' } ] },
  { id: 'rewrite', lesson: 'focus', s: [3, 6], t: 'Eleven top priorities', c: S => S.product.started, d: () => 'You ask each team lead for the company\'s top priority. You get eleven different answers. Everything is late.', o: [
    { t: 'Choose three. Announce the eight that stop today', fx: { mat: 5, morale: 5, techDebt: -5 }, g: 2, r: 'Two people are upset about their project. Everybody else is relieved. Things start to ship.' },
    { t: 'Hire a project office to coordinate all eleven', fx: { cashMRR: -.35, morale: -2 }, g: 0, r: 'You now have eleven late projects with excellent reporting.' },
    { t: 'Set tighter deadlines', fx: { techDebt: 9, morale: -7, mat: 3 }, g: 0, r: 'Dates are met by cutting corners. You will meet those corners again.' } ] },
  { id: 'raise', lesson: 'pricing', s: [3, 6], t: 'You have not raised prices in two years', c: S => S.month > 24, d: () => 'The product does twice what it did, and costs the same as it did two years ago. The team is nervous about touching the price.', o: [
    { t: 'Raise it 10% for new customers now, and for the rest at renewal with 60 days\' notice', fx: { priceAll: 1.07, offerPrice: 1.1, health: -2 }, g: 2, r: 'A handful complain and almost nobody leaves. You were cheaper than your customers thought you should be.' },
    { t: 'Raise everyone 30% tomorrow', fx: { priceAll: 1.22, health: -17, rep: -5, mod: m('churn', 1.9, 4) }, g: 0, r: 'The increase was fair. The surprise was not. People leave over how it was done.' },
    { t: 'Leave it alone', fx: {}, g: 0, r: 'Nothing happens. That is the trouble: you will never see the money you did not charge.' } ] },
  { id: 'debt', lesson: 'focus', s: [3, 6], t: 'The engineers want to stop and tidy up', c: S => S.product.debt > 30, d: S => 'Your lead engineer says every new feature now takes twice as long, and an outage is coming. They want six weeks with no new features.', o: [
    { t: 'Agree to it, with three named problems and a finish date', fx: { techDebt: -28, mat: -1, morale: 6 }, g: 2, r: 'Boring and invisible, and the next quarter is the fastest you have ever had.' },
    { t: 'Say later. Sales needs features', fx: { mat: 4, techDebt: 11, morale: -7 }, g: 0, r: 'Sales gets its features. The engineers get a pager that never stops.' },
    { t: 'Spend one day in five on it from now on', fx: { techDebt: -13, morale: 3 }, g: 2, r: 'Slower to feel, easier to keep up. It never becomes a crisis.' } ] },
  { id: 'copycat', lesson: 'war', s: [4, 6], t: 'A giant launches your product, free', c: S => launched(S), d: () => 'A company a thousand times your size has added a basic version of your product to theirs, at no charge. Your team chat has gone very quiet.', o: [
    { t: 'Say plainly that this is a threat, and put everyone on the one thing they cannot match', fx: { mat: 5, connectors: 5, morale: 3, mod: m('win', .95, 4), energy: -7 }, g: 2, r: 'Theirs is free and shallow. Yours is wired into how customers trade with each other. You make that gap wider.' },
    { t: 'Cut your price in half', fx: { priceAll: .72, mod: m('win', .95, 3) }, g: 0, r: 'You cannot beat free. You can only earn less.' },
    { t: 'Tell the team not to worry', fx: { morale: -9, mod: m('win', .78, 6) }, g: 0, r: 'They worry, and now they also wonder what else you are not saying.' } ] },
  { id: 'drift', lesson: 'vision', s: [4, 6], t: 'Two teams, two companies', c: S => headcount(S) > 20, d: () => 'Sales is promising a tool for small shops. Product is building for big enterprises. Both are sure they are following your plan.', o: [
    { t: 'Write one page on who you serve and why, and repeat it every week for a quarter', fx: { morale: 8, mat: 3, mod: m('win', 1.08, 6) }, g: 2, r: 'By week six you are bored of hearing yourself. By week eight they start saying it back to you.' },
    { t: 'Remind everybody in one all-hands meeting', fx: { morale: 2 }, g: 1, r: 'They nod. Half of them heard the version they already believed.' },
    { t: 'Let each team follow its own customers', fx: { mat: -4, techDebt: 9, mod: m('pmf', .92, 6) }, g: 0, r: 'You are now funding two companies with one bank account.' } ] },
  { id: 'apichoice', lesson: 'api', s: [3, 5], t: 'The quick way or the clean way', c: S => S.product.started, d: () => 'An engineer can connect two internal tools directly today, with a shortcut. The alternative is a proper interface, which takes three weeks.', o: [
    { t: 'Build the proper interface', fx: { mat: -1, techDebt: -8, connectors: 3 }, g: 2, r: 'Three slow weeks. Four months later a customer\'s own developers connect to it without calling you.' },
    { t: 'Take the shortcut', fx: { mat: 3, techDebt: 10 }, g: 0, r: 'It ships today, and becomes the thing nobody dares to touch.' },
    { t: 'Take the shortcut, with a date to replace it', chance: .35, fx: { mat: 3, techDebt: 2 }, bad: { mat: 3, techDebt: 9 }, g: 1, r: 'To everybody\'s surprise, you actually replace it.', rb: 'The date passes, as these dates usually do.' } ] },
  { id: 'logo', lesson: 'partners', s: [4, 6], t: 'A famous partner is calling', c: S => S.product.started, d: () => 'A household name wants an integration. It would take a quarter of your engineers\' time. Your own customers have been asking for something duller for months.', o: [
    { t: 'Build the dull one first', fx: { connectors: 6, health: 3, mod: m('churn', .9, 6) }, g: 2, r: 'No press release. Usage doubles in the group that asked for it.' },
    { t: 'Build the famous one', fx: { connectors: 2, rep: 4 }, g: 0, r: 'A great announcement. Eleven customers switch it on.' },
    { t: 'Give the partner your developer guide and offer to help them build it', chance: .5, fx: { connectors: 4, rep: 3 }, bad: { rep: 1 }, g: 2, r: 'They build it themselves. That is what a platform is for.', rb: 'They lose interest. That tells you how much they wanted it.' } ] },
  { id: 'introduce', lesson: 'network', s: [2, 6], t: 'Two customers who trade with each other', c: S => S.clients.length > 4 || S.sw.count > 40, d: () => 'You notice that two of your customers send each other hundreds of orders a month, as PDF attachments. Both pay you. Neither knows the other does.', o: [
    { t: 'Introduce them and connect their systems', fx: { warm: 4, health: 3, rep: 3, connectors: 2 }, g: 2, r: 'The orders now arrive by themselves. Both ask if you can do the same with their other partners. That question is a business model.' },
    { t: 'Say nothing. It might get complicated', fx: {}, g: 0, r: 'It might. It was also the most valuable thing on your desk this month.' },
    { t: 'Quote each of them separately for the work', fx: { cashMRR: .3 }, g: 1, r: 'You get paid twice for a one-time job, and miss the bigger idea.' } ] },
  { id: 'takerate', lesson: 'platform', s: [5, 6], t: 'How much should you take?', c: S => S.sw.links > 100, d: () => 'Outside developers now sell add-ons on your network. Finance wants to raise your share from 15% to 40%. "They have nowhere else to go."', o: [
    { t: 'Keep 15% and publish a promise not to raise it', fx: { connectors: 10, rep: 5, mod: m('conn', 1.35, 12) }, g: 2, r: 'Three firms move their whole roadmap onto your network. Your slice is thinner and the pie is much bigger.' },
    { t: 'Raise it to 40%', fx: { cashMRR: .5, connectors: -14, rep: -7, mod: m('conn', .5, 12) }, g: 0, r: 'One excellent quarter. Then the best builders start sending customers somewhere else.' },
    { t: 'Go to 25% with better tools', fx: { cashMRR: .2, connectors: 1 }, g: 1, r: 'Some grumbling, some leave, most stay. They are watching for the next rise.' } ] },
  { id: 'burnout', lesson: 'longroad', s: [1, 6], c: S => S.energy < 48, w: 3, t: 'You have not had a day off in months', d: () => 'You fall asleep at your desk and send a client the wrong file. Someone close to you asks how long this will go on.', o: [
    { t: 'Take a real week off and tell clients in advance', fx: { energy: 34, health: -2 }, g: 2, r: 'Nothing burns down. You come back and solve in an hour what had been stuck for two weeks.' },
    { t: 'Push through until the next milestone', fx: { energy: -11 }, g: 0, r: 'There is always a next milestone.' },
    { t: 'Work four days for a month', fx: { energy: 18 }, g: 1, r: 'Better. This is a ten-year job, and you have just remembered that.' } ] },
  { id: 'crunch', lesson: 'cash', s: [1, 6], c: S => S.cash < 0, w: 99, t: 'The account is empty', d: () => 'You cannot cover this month\'s bills. If you stay below zero for three months, Webber closes. Choose how to buy time.', o: [
    { t: 'Call every client who owes you, and offer a discount to anyone who pays ahead', fx: { arCollect: .9, cashMRR: 1.1, energy: -7 }, g: 2, r: 'It is an uncomfortable week of phone calls. Money comes in without debt, and without giving up shares.' },
    { t: 'Put it on personal credit', fx: { cash: 4000, energy: -11 }, g: 1, r: 'You have bought a month or so. The risk has moved from the company to you.' },
    { t: 'Wait. A big deal is close', chance: .15, fx: { opps: 1, cashMRR: .5 }, bad: { energy: -9 }, g: 0, r: 'It lands. You will tell this story for years, and it is a terrible plan.', rb: 'It is still close. It has been close for three months.' } ] },
];
