// Ways to sell, step by step. The player adopts one, and each suits a different kind of company. The size of each effect is my assumption.
import { ORG, PAID, happyN } from './market.js';
const s = (t, i, who, time, act, done, lose) => ({ t, i, who, time, act, done, lose });
export const PROC = {
  founder: { name: 'You sell it yourself', for: 'Your first 10 to 20 clients', plus: 'No change to your numbers. You learn what buyers say, first hand.', steps: [
    s('Pick 20 names', 'list', 'You', '1 hour a day', 'Choose one kind of business. For each name, write one true thing you noticed about them.', 'Every name has one sentence nobody else could say.', 'The list is random, so every call starts from nothing.'),
    s('Call or visit', 'phone', 'You', '1 hour a day', 'Say who you are, what you noticed, and ask for twenty minutes. Do not explain the service.', 'A day and a time are agreed.', 'You pitch on the first call.'),
    s('Remind them', 'bell', 'You', '5 minutes', 'Send the invite while you are on the phone. Remind them the day before and an hour before.', 'They turn up.', 'The meeting is booked and quietly forgotten.'),
    s('Ask, then listen', 'ear', 'You', '20 minutes', 'Ask what happens, how often, what it costs, what they tried and who else decides.', 'They have said a number out loud.', 'You talk more than they do.'),
    s('Say the price', 'tag', 'You', '10 minutes', 'Repeat their problem in their words. Say one price. Then stop talking.', 'They have heard the price from you, not from a PDF.', 'You soften the price before they answer.'),
    s('Ask for a yes', 'pen', 'You', 'Same call', 'Ask if they want to start, and agree the first date. If not, agree the day you talk again.', 'Signed and first payment sent, or a date in both calendars.', '"Let me know" is the last thing you say.'),
    s('Deliver and ask', 'heart', 'You', '2 to 4 weeks', 'Finish it, show them the result, then ask who else has this problem.', 'You have a result you may show, and one name.', 'You never ask, so the next client starts cold.') ], no: [5, 'Not now: ring again in 90 days'] },
  outbound: { name: 'A calling team', for: 'You know who buys and why, and want more of them', plus: 'Cold calls and messages bring 15% more replies. Needs an outreach rep and a seller.', steps: [
    s('Build the list', 'list', 'Outreach rep', 'Daily', 'Add companies that match your last ten good clients. One owner for the list.', 'Every name fits the written description.', 'Anyone with a phone number goes in.'),
    s('First contact', 'phone', 'Outreach rep', '2 weeks each', 'Call, message and email over two weeks. Stop when they say no.', 'They answered, or had a fair number of tries.', 'One email, then silence.'),
    s('Check the fit', 'check', 'Outreach rep', '5 minutes', 'Ask three questions: do they have the problem, is it worth fixing, who decides?', 'All three answers are written down.', 'Meetings are booked to hit a target.'),
    s('Hand over', 'hands', 'Rep and seller', 'Same day', 'The rep introduces the seller by name and passes on the notes.', 'The buyer never repeats themselves.', 'The seller starts from zero.'),
    s('Meeting', 'ear', 'Seller', '30 minutes', 'Find the cost of the problem and the people who must agree.', 'The next step has a date and a name.', 'A product demo in the first five minutes.'),
    s('Offer', 'tag', 'Seller', 'Within 2 days', 'Go through the price together, live. One page, one start date.', 'A yes, a no, or a date.', 'The offer is emailed and never discussed.'),
    s('Pass to delivery', 'gear', 'Seller and builder', '1 day', 'Tell the builder what was promised, in writing.', 'The builder and the client agree what "done" means.', 'The builder finds out what was promised from the client.') ], no: [5, 'No: write down why, in their words'] },
  inbound: { name: 'They come to you', for: 'Your content or ads already bring people', plus: 'People who find you buy 10% more often, but cold calls get 10% fewer replies. Needs content or ads running.', steps: [
    s('They see you', 'mega', 'Marketer', 'All the time', 'Answer the questions buyers really ask, price included.', 'You know which page or ad brought them.', 'You post about yourself.'),
    s('One clear page', 'page', 'Marketer', 'Always on', 'One promise, one proof, one button.', 'A stranger can say what you do after five seconds.', 'Five buttons and no price.'),
    s('They ask', 'chat', 'The buyer', '2 minutes', 'Ask for a name, a number and the problem. Nothing else.', 'The request reaches one person at once.', 'A form with twelve boxes.'),
    s('Reply fast', 'bolt', 'You or a seller', 'Within the hour', 'Ring them while they are still thinking about it.', 'You spoke, or left one message and tried again.', 'You answer on Monday.'),
    s('Meeting', 'ear', 'Seller', '20 minutes', 'Ask what made them get in touch today. Then the cost and who decides.', 'Next step has a date.', 'You think they are already sold.'),
    s('Price and start', 'tag', 'Seller', 'Same call', 'Name the price. Agree the start date.', 'A yes, a no or a date.', 'You send a quote and hope.'),
    s('Show the result', 'chart', 'Marketer', 'Each month', 'Turn finished work into the next thing people see.', 'One new result published.', 'The content dries up when you are busy.') ], no: [4, 'Not ready: keep sending useful things'] },
  referral: { name: 'Clients bring clients', for: 'You have three or more happy clients', plus: 'Happy clients send you 35% more people, but cold calls get 10% fewer replies.', steps: [
    s('A clear result', 'chart', 'You', 'At handover', 'Write down what changed, with a number the client agrees with.', 'They would say it to a friend.', 'The job is done and nobody measured it.'),
    s('Ask on a good day', 'heart', 'You', '2 minutes', 'Ask right after they thank you: "Who else do you know with this problem?"', 'You have a name, not "I will think about it".', 'You wait until sales are slow.'),
    s('Make it easy', 'chat', 'You', '5 minutes', 'Write the introduction for them, so they only press send.', 'The message has been sent.', 'You ask them to write it.'),
    s('Warm meeting', 'hands', 'You', '20 minutes', 'Start with what your client told them. Then ask your usual questions.', 'They described their own problem.', 'You skip the questions because they are warm.'),
    s('Same price', 'tag', 'You', 'Same call', 'Charge what you always charge.', 'A yes, a no or a date.', 'You discount to please everybody.'),
    s('Say thank you', 'gift', 'You', 'Same week', 'Tell the client what happened, whatever the outcome.', 'They would do it again.', 'They never hear how it went.') ], no: [4, 'No: thank both people anyway'] },
  pilot: { name: 'Small test, then the full contract', for: 'Mid-size companies that are nervous', plus: 'Mid-size buyers say yes 10% more often. Small ones 5% less, because it slows them down.', steps: [
    s('Find one sore spot', 'search', 'Seller', '1 meeting', 'Pick one painful step in one team. Not the whole company.', 'One team, one step, one owner.', 'You offer to fix everything.'),
    s('Agree the test', 'pen', 'Seller', '1 week', 'Write down what counts as success, the price, and what happens after a pass.', 'The next contract is agreed before the test starts.', 'The test is free, so nobody cares about it.'),
    s('Run it', 'gear', 'Builder', '30 days', 'Build only that step. Report once a week in three lines.', 'The number moved, or you know why it did not.', 'The test grows every week.'),
    s('Show the number', 'chart', 'Seller', '30 minutes', 'Bring the person who pays into the room. Let their own team tell the story.', 'They compare it with what you wrote down.', 'You show it to people who cannot sign.'),
    s('Full contract', 'tag', 'Seller', '2 weeks', 'Move to the monthly fee you agreed at the start.', 'Signed.', 'You start to negotiate from zero.'),
    s('Next team', 'door', 'Client success', 'After 3 months', 'Ask which team has the same problem.', 'A second team starts.', 'You wait for them to ask.') ], no: [3, 'Failed: say so first, and refund what you promised'] },
  enterprise: { name: 'Selling to a big company', for: 'Buyers with 500 or more staff', plus: 'Big buyers say yes 15% more often. Small ones 12% less, because it is far too heavy for them.', steps: [
    s('Find your ally', 'hands', 'Seller', '1 to 2 months', 'Find one person who suffers from the problem and wants it gone.', 'They introduce you to somebody else.', 'Your only contact is curious, not in pain.'),
    s('Map who decides', 'people', 'Seller', '2 weeks', 'List who uses it, who pays, who can block it, and what each one fears.', 'You have met more than half of them.', 'You meet the blocker in the last week.'),
    s('Agree the cost', 'chart', 'Seller and ally', '1 month', 'Work out the cost of doing nothing, using their numbers.', 'Their finance person agrees with the figure.', 'It is your number, not theirs.'),
    s('Security check', 'shield', 'You and an engineer', '1 to 2 months', 'Answer the questionnaire. Have your certificate and insurance ready.', 'Approved in writing.', 'You see the questions for the first time now.'),
    s('Legal and buying team', 'pen', 'Seller', '1 to 2 months', 'Know what you will not give up. Trade every discount for something.', 'Final version agreed.', 'You cut the price at the end to save the quarter.'),
    s('One team first', 'door', 'Builder', '2 months', 'Start with one department and make it work well.', 'The department asks for more.', 'You start everywhere on the same day.'),
    s('Spread', 'people', 'Client success', 'All year', 'Meet the sponsor every three months with one page of results.', 'More teams, and a renewal nobody argues about.', 'Your ally changes job and nobody else knows you.') ], no: [4, 'Stalled: ask your ally what changed'] },
  self: { name: 'They buy it without you', for: 'Software that small companies can start alone', plus: 'Your software reaches 6% more buyers when you aim at small companies. Needs launched software.', steps: [
    s('Try it', 'page', 'The buyer', '1 minute', 'Let them start without a call and without a card.', 'They are inside.', 'A form asks for their phone number.'),
    s('First win', 'bolt', 'The product', '10 minutes', 'Lead them to one useful result on the first day.', 'They did the one thing that makes people stay.', 'An empty screen.'),
    s('Come back', 'bell', 'The product', 'Week 1', 'Remind them of work that is waiting, not of you.', 'Used on three different days.', 'Ten emails about features.'),
    s('Pay', 'tag', 'The buyer', 'Day 14', 'Ask for money when they hit a limit that matters.', 'They paid without talking to you.', 'Nobody knows what the paid version is for.'),
    s('Invite a partner', 'link', 'The buyer', 'Month 1', 'Let them connect a supplier or a customer.', 'One new company joined through them.', 'Sharing needs your help.'),
    s('Call the big ones', 'phone', 'Seller', 'As it happens', 'Ring accounts that grow quickly.', 'A larger contract.', 'You ring everybody, or nobody.') ], no: [3, 'Left: ask why, in one question'] },
};
const need = {
  outbound: S => S.team.sdr > 0 && S.team.seller > 0 ? '' : 'You need an outreach rep and a seller first.', inbound: S => Object.values(S.mk.org).some(Boolean) || S.ads > 0 ? '' : 'Start some content or ads first.',
  referral: S => happyN(S) >= 3 ? '' : `You need three happy clients. You have ${happyN(S)}.`, enterprise: S => S.stage >= 3 ? '' : 'Opens at stage 3.', self: S => S.product.started && S.product.mat >= 35 ? '' : 'You need launched software first.',
};
export const lacks = (S, k) => need[k]?.(S) || '';
export function procF(S, o = S.offer) { // a method you cannot staff does nothing for you
  const k = S.proc, f = { win: 1, reply: 1, ref: 1, own: 1, soft: 1 }; if (!k || k === 'founder' || lacks(S, k)) return f;
  if (k === 'outbound') f.reply = 1.15; if (k === 'inbound') { f.own = 1.1; f.reply = .9; } if (k === 'referral') { f.ref = 1.35; f.reply = .9; }
  if (k === 'pilot') f.win = o.size === 'mid' ? 1.1 : o.size === 'small' ? .95 : 1.03; if (k === 'enterprise') f.win = o.size === 'ent' ? 1.15 : o.size === 'mid' ? 1.02 : .88; if (k === 'self') { f.soft = S.product.seg === 'smb' ? 1.06 : 1; f.win = .97; } return f;
}
export function adopt(S, k) { if (k === S.proc) return 'same'; const l = lacks(S, k); if (l) return l; S.proc = k; if (S.month > 2) S.mods.push({ k: 'win', x: .93, m: 2 }); return 'ok'; }
export function suggest(S) { if (S.offer.size === 'ent' && !lacks(S, 'enterprise')) return 'enterprise'; if (S.offer.size === 'mid') return 'pilot'; if (!lacks(S, 'outbound') && S.stage >= 2) return 'outbound'; if (happyN(S) >= 4) return 'referral'; return 'founder'; }
