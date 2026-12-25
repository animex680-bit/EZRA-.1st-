// The call trainer: five invented buyers and what you can say to them.
// Each option is [grade 0-2, what you say, how it moves trust, how it moves the size of the problem, why]. {x} is filled in from the buyer.
export const BUYERS = {
  dana: { name: 'Dana', shop: 'a car workshop with four lifts', set: 'garage', svc: 'calls', niche: 'autos', mood: 'Busy and short. Not rude, just mid-job.', time: 0, trust: 34,
    saw: 'I rang your workshop twice yesterday afternoon and it went to voicemail both times', prob: 'missed calls', probs: 'phone calls that nobody can pick up', why: 'You said you rang us twice. That stuck with me.',
    what: 'The phone rings while I am under a car. If I get to it, great. If not, they ring the next garage.', often: 'Eight, maybe ten a day in the busy weeks. I have never counted properly.', cost: 'A normal job is about $400. If two of those were real jobs… I do not love that number.', tried: 'My sister answered phones for a while. She has her own job now. After that, nothing.', who: 'It is my garage, but my partner Lou does the books. Lou sees every new bill.', when: 'Winter tyres start in five weeks. It gets silly then.', good: 'I would finish a job without running to the office.', other: 'Parts deliveries are late sometimes. That is just life.',
    sum: 'you miss eight to ten calls a day, some are $400 jobs, and winter tyres start in five weeks', hook: 'two lost jobs a day would hurt', worth: 60000, second: 'Lou', small: 'It is a few missed calls. Everybody misses calls.', worry: 'What if it says something stupid to one of my regulars?' },
  marco: { name: 'Marco', shop: 'a shop that restores classic cars', set: 'garage', svc: 'quotes', niche: 'autos', mood: 'Proud of the work, tired of salespeople.', time: 1, trust: 28,
    saw: 'I sent a question through your website nine days ago and have not had an answer yet', prob: 'slow quotes', probs: 'quote requests that wait for days', why: 'You said nine days. I went and looked, and you were right.',
    what: 'Every build is different, so every quote is me at the kitchen table at night. Some never go out.', often: 'We get about fifteen requests a month. I answer maybe half.', cost: 'One restoration is $30,000 and up. I lost one in spring because I was slow. He told me so.', tried: 'We paid somebody for a system two years ago. It cost a fortune and we switched it off.', who: 'Me. Nobody else signs here.', when: 'The spring show is when people start planning builds. So before that.', good: 'I would have my evenings back, and the serious ones would hear from me the same day.', other: 'Finding good painters is hard. That is another story.',
    sum: 'fifteen requests come in each month, half get no answer, and one slow reply cost you a $30,000 build', hook: 'one slow reply cost you a $30,000 build', worth: 90000, second: 'my wife', small: 'People who are serious wait for us.', worry: 'The last people promised the same thing. Why would you be different?' },
  priya: { name: 'Priya', shop: 'a dental clinic with three dentists', set: 'clinic', svc: 'bookings', niche: 'clinics', mood: 'Friendly, agrees with everything, decides nothing.', time: 2, trust: 48,
    saw: 'your booking page has no reminder on it, and two recent reviews mention forgotten appointments', prob: 'empty chairs', probs: 'patients who book and then do not come', why: 'The reviews. My dentists read those reviews.',
    what: 'People book weeks ahead and forget. Then a dentist stands there with nothing to do.', often: 'Six or seven a week, across three chairs.', cost: 'An empty hour is around $180. So more than $1,000 a week, I suppose.', tried: 'The front desk rings people when they have time. They rarely have time.', who: 'I run the clinic, but the two owners approve anything monthly.', when: 'We are hiring a fourth dentist in March. I would want it sorted by then.', good: 'The front desk would stop chasing, and I would stop apologising to dentists.', other: 'Supplies have gone up a lot this year.',
    sum: 'six or seven people a week do not come, each empty hour costs about $180, and a fourth dentist starts in March', hook: 'empty chairs cost more than $1,000 a week', worth: 50000, second: 'the owners', small: 'It is part of running a clinic, really.', worry: 'Patient data worries me. Where would it all be kept?' },
  tom: { name: 'Tom', shop: 'a wholesaler that supplies 200 cafés', set: 'store', svc: 'collections', niche: 'distribution', mood: 'Talks about money first and last.', time: 1, trust: 36,
    saw: 'your order form says payment in 14 days, and suppliers like you usually wait far longer than that', prob: 'late payments', probs: 'customers who pay late', why: 'Fourteen days. I laughed, because nobody pays in fourteen days.',
    what: 'We deliver on Monday and get paid whenever. My office manager spends Fridays sending reminders.', often: 'At any moment about a third of customers are late.', cost: 'Around $40,000 is always out there. I pay for an overdraft because of it.', tried: 'The accounting package can send reminders. We set it up once and it annoyed our best customers.', who: 'I decide. My accountant will have an opinion.', when: 'The overdraft is up for renewal at the end of next quarter.', good: 'I would drop the overdraft and get Fridays back.', other: 'Diesel. Do not get me started.',
    sum: 'a third of customers are late, about $40,000 is always outstanding, and you pay for an overdraft to cover it', hook: 'about $40,000 is always out there', worth: 26000, second: 'my accountant', small: 'Late payers are normal in this trade.', worry: 'If it annoys one big café group, I lose more than I save.' },
  ama: { name: 'Ama', shop: 'a freight firm with 35 trucks', set: 'truck', svc: 'progress', niche: 'logistics', mood: 'Sharp. Asks hard questions and respects good answers.', time: 1, trust: 32,
    saw: 'your site asks customers to phone for a delivery update, so your team must answer the same question all day', prob: 'status calls', probs: 'people phoning to ask where their load is', why: 'You described my Tuesday without having met me.',
    what: 'Customers ring to ask where the truck is. We ring the driver. The driver stops to answer. Everybody loses.', often: 'Sixty calls a day. We counted in March.', cost: 'Two people do almost nothing else. That is about $90,000 a year in wages.', tried: 'We gave customers a tracking link. Half of them never open it, so they still ring.', who: 'Operations is mine. Anything touching the trucking software goes through our IT person.', when: 'Our biggest customer renews in four months, and they complained about updates.', good: 'My two best people could plan routes instead of answering phones.', other: 'Drivers. There are never enough drivers.',
    sum: 'sixty calls a day take two people, about $90,000 a year, and your biggest customer has complained before a renewal', hook: 'those calls cost $90,000 a year in wages', worth: 90000, second: 'our IT person', small: 'It is annoying, but it works.', worry: 'What happens when your thing is wrong and my customer plans around it?' },
};

// ---------- the first call
export const OPEN = [
  [2, '"{name}? This is {me} from {co}. You do not know me. {Saw}. That is why I am calling."', 14, 5, 'Your name, the truth that this is a cold call, and one thing you noticed yourself. The reason comes before any request.'],
  [2, '"Hi {name}, {me} from {co}. The reason I am calling is that {saw}. Is that normal there?"', 13, 6, 'Saying the reason early went with about twice as many meetings in one large set of recorded calls. It is specific, so it cannot be a script.'],
  [1, '"Hi {name}, how are you today? I am {me} from {co}. We help local businesses with things like {prob}, and I wanted to introduce myself and see if there is a way to work together."', 4, 2, 'Friendly, and any competitor could say the second half. It gets you a few seconds, not a reason to stay.'],
  [1, '"Good morning, is this the owner? I have a quick question about how you handle {prob}."', 3, 2, 'A fair question, but they do not know who is asking or why. Many people hang up on that.'],
  [0, '"Hi {name}, this is {me} from {co}. Did I catch you at a bad time? I only need a few minutes to explain who we are, what we do and how we work with businesses like yours."', -8, 0, 'You offered a way out before giving a reason to stay. In the same call data this opener did worse than average.'],
  [0, '"Hi {name}! {me} from {co}. We build AI automation for all kinds of businesses, and companies save up to 40% of their time with it. I would love to show you what that could look like."', -14, -2, 'A claim with no proof, about you and not about them. They have heard it before.'],
];
export const PUSH = [
  { say: '"I am in the middle of something. What is this about?"', o: [
    [2, '"One sentence, then you decide. I think {probs} cost you work, and I would like to find out if I am right."', 10, 6, 'They asked you to be short, so you cut words. You also left the decision with them.'],
    [2, '"Then I will be short. {Saw}. Does that happen a lot?"', 9, 8, 'You took them at their word and went straight to the one thing that is about them.'],
    [1, '"No problem. When is a better time today? I will ring then and take two minutes."', 5, 0, 'Polite, and people remember it when you really do ring back. You still have not given them a reason to pick up.'],
    [1, '"Sorry to disturb you. I can send the details by email and you can look at them later."', -2, -1, 'It feels helpful. Most emails like that are never opened, and now you have nothing booked.'],
    [0, '"It only takes a minute! We work with AI agents that connect to all your tools, and what makes us different from the others is that…"', -13, -2, 'They asked for less and got more, and faster. Speeding up under pressure sounds nervous.'],
    [0, '"I promise you will not want to miss this. Businesses just like yours are saving thousands every month, and it takes no work at all."', -15, -3, 'A promise nobody can check. It sounds like every other sales call this week.'] ] },
  { say: '"We are not interested, thanks."', o: [
    [2, '"Fair enough. Is that because {prob} are not a problem, or because it is me calling?"', 9, 5, 'That "no" came too fast to be a judgement. One calm question finds out whether it is real. Ask once, never twice.'],
    [2, '"That is fine. {Saw}, so I had to ask. Is somebody already looking after that?"', 9, 6, 'No argument, one fact, one question. If they still say no, thank them and stop.'],
    [1, '"I understand. May I ring again in a few months, in case something changes?"', 3, 0, 'Respectful. It also gives up on somebody who may simply have been busy.'],
    [1, '"Okay. Could I at least send you a short video about what we do?"', 0, 0, 'A smaller request teaches them that saying no worked. It rarely leads anywhere.'],
    [0, '"I understand, but you have not heard what we can do for you yet. If you give me two minutes, I am sure you will see it differently."', -12, -1, 'The word "but" cancels the first half. Now it is an argument, and nobody buys after losing one.'],
    [0, '"Most people say that at first. Then they see the results and change their minds."', -14, -2, 'You just told them they do not know their own mind.'] ] },
  { say: '"How did you get this number?"', o: [
    [2, '"From your website. If you do not want calls, say so and I take it off my list now."', 13, 2, 'A straight answer and a real way out. In many countries you must be able to give both.'],
    [2, '"It is on your contact page. I rang because {saw}."', 11, 6, 'Honest source, honest reason. Most of the suspicion goes away.'],
    [1, '"It is public. I do my research before I call anybody."', 2, 0, 'True, and a little cold. They wanted to know if you are safe to talk to.'],
    [1, '"I am sorry about that. Should I send an email instead?"', 0, -1, 'An apology for nothing wrong makes the call sound worse than it is.'],
    [0, '"We have a database of business owners in your area."', -13, 0, 'Now they are an entry in a list. That was exactly their fear.'],
    [0, '"Do not worry about that at all. The important thing is that I am calling with some very good news for your business, and it will only take a moment."', -18, -2, 'Avoiding the question is the quickest way to lose somebody. This is how scams sound.'] ] },
];
export const ASK = [
  [2, '"Is it worth twenty minutes to see what this costs you? If it is small, we stop there."', 10, 5, 'It asks whether it is worth it before asking when. The honest way out makes it easy to agree.'],
  [2, '"Can we look at it for twenty minutes, with anybody else who decides?"', 9, 4, 'A small, clear request, and it gets the second person into the room. Without them you will hear "I need to ask".'],
  [1, '"Would you be open to a demo of our system some time next week? I can show you all the features and answer any questions you have."', 1, 0, 'It asks for time to look at you. They have not yet agreed that they have a problem.'],
  [1, '"Shall I send you some times and you pick one that suits you?"', 1, 0, 'Reasonable, but it leaves the work with them. Book it while you are both on the phone.'],
  [0, '"I can do the whole thing for $99, but only this month, and only if you say yes today. After that it goes back to the normal price."', -14, -5, 'An invented deadline, and a price for a problem nobody has measured. Buyers know this trick well.'],
  [0, '"Great, so I will send you a contract this afternoon, you sign it, and we can get started straight away."', -16, -3, 'They agreed to nothing. Pushing past that costs you the call.'],
];
// ---------- between the calls
export const HOLD = [
  [2, 'Send the invite while you are on the phone. Remind them the day before and an hour before.', 12, .92, 'In a review of medical trials, reminders cut missed appointments from 21% to 15%. Those were patients, not buyers, but nothing in your favour costs less.'],
  [2, 'Move it to tomorrow. Send the invite now, with one question for them to answer first.', 11, .9, 'The longer the wait, the more often people forget why they said yes. Answering a question makes them part of it.'],
  [1, 'Send a calendar invite tonight and trust them to come. They are adults.', 0, .68, 'Better than nothing. With no reminder and no reason in the invite, a busy person has usually forgotten by then.'],
  [1, 'Write a warm email that thanks them, introduces you and {co}, attaches your brochure, and has the date at the bottom.', -2, .6, 'The date is the only thing that matters, and you hid it under yourself.'],
  [0, 'Say "talk next week then", leave it relaxed so it does not feel like pressure, and ring them when it suits you.', -4, .34, 'No date, no invite, no meeting. This is how booked calls quietly disappear.'],
  [0, 'Send a message every day until the meeting, with useful articles and a few customer stories, so that they do not forget you.', -14, .45, 'Two reminders with a reason help. Five messages without one make them regret giving you their number.'],
];
export const MISSED = [
  [2, 'Ring once, then write: "We missed each other. Is 4 pm or tomorrow at 9 better?"', 4, .72, 'No blame, and two times to choose from. Most people who miss a call feel a bit guilty and pick one.'],
  [2, 'Write the next day: "Is it a no, or bad timing? Both are fine."', 3, .62, 'You give them permission to say no. That gets more answers than another "just checking in".'],
  [1, 'Write: "Hope you are well! I am just checking in about our call. Let me know when you have some time and we can find a new date."', -1, .3, 'It hands them a job with no date. They will do it later, which means never.'],
  [0, 'Do nothing. If they were serious they would have come, and running after people makes you look desperate.', 0, .06, 'People who forget are often still interested. One short message is the cheapest sale you will ever make.'],
  [0, 'Write: "I waited 20 minutes for you this morning. I am a small business too, so please respect my time and let me know next time."', -30, .05, 'You may be right, and you have just ended it.'],
];
// ---------- the meeting
export const FRAME = [
  [2, '"I will ask questions first. Then I say what it costs, or that I cannot help. Fair?"', 10, 0, 'They know what comes, that a price is coming, and that "no" is allowed. It earns you the right to ask for a decision later.'],
  [2, '"Before I say anything about us: what made you take this call?"', 9, 6, 'Their answer is their own reason to buy, in their own words. Write it down. You will need it when you name the price.'],
  [1, '"Thanks so much for making time today. Let me start by telling you a little about {co}, how we began and the kind of work we do."', -2, -2, 'Polite, and it spends their best minutes on you.'],
  [1, '"So, tell me about your business."', 2, 1, 'Too wide. They expected you to know the basics already.'],
  [0, '"I have prepared a demo for you. I will share my screen and go through everything it does, and you can stop me at any time with questions."', -8, -7, 'An answer to a question nobody has asked yet. Everything you show is now something they can decide they do not need.'],
  [0, '"I will be honest with you, we only have two places left this month and a lot of people are asking, so it is good that we are talking today."', -14, -2, 'If it is true, say it at the end. If it is not, they will feel it now.'],
];
// questions for the middle of the meeting. k: what you learn
export const QS = {
  what:  { g: 2, q: '"Walk me through the last time it happened. What did you do?"', t: 5, n: 9, why: 'A real event gives you facts. "Do you have a problem with this?" gives you a polite shrug.' },
  often: { g: 2, q: '"How often does that happen in a normal week?"', t: 3, n: 11, why: 'A number they say out loud is a number they believe.' },
  cost:  { g: 2, q: '"And when it happens, what does it cost you?" Then say nothing.', t: 3, n: 20, need: 'often', why: 'This question sets the price. Let them do the sum, because they argue with your numbers and never with their own.' },
  tried: { g: 2, q: '"What have you already tried?"', t: 8, n: 5, why: 'You learn what failed before, so you do not walk into the same wall.' },
  who:   { g: 2, q: '"If this makes sense, who else has to agree?"', t: 3, n: 2, why: 'Ask early. In one set of call data, small firms rarely bought when the person who decides was not there.' },
  when:  { g: 2, q: '"Is there a date when this has to be better?"', t: 3, n: 10, why: 'A date they already have is worth more than any deadline you invent.' },
  good:  { g: 2, q: '"If this was gone by then, what would be different for you?"', t: 6, n: 8, need: 'what', why: 'Now they describe the result, not you.' },
  other: { g: 1, q: '"What other problems do you have at the moment?"', t: 1, n: 0, why: 'Friendly, but it leads away from the problem you can solve. A few problems explored well beat a long list.' },
  lead:  { g: 0, q: '"You would like to save time and money, right?"', t: -9, n: -2, why: 'Nobody can say no to that, and everybody notices the trick.' },
  demo:  { g: 0, q: '"Let me quickly show you how our system handles this."', t: -5, n: -9, why: 'Too early. Each feature gives them one more thing to decide they do not need.' },
  boast: { g: 0, q: '"We use the newest AI models, with agents, a dashboard and 40 integrations."', t: -9, n: -7, why: 'A list of features makes people think about price. Talk about their shop.' },
};
export const TOLD = { lead: 'Sure. Who would not?', demo: 'Okay… I see a lot of buttons.', boast: 'Right. I am not really a computer person.' };
export const SUM = [
  [2, '"Let me check I have it right: {sum}. What did I miss?"', 12, 12, 'Their facts, their numbers, and room to correct you. When they say "that is it", they have agreed the problem is worth fixing.', 'cost'],
  [2, '"Of everything you told me, which part bothers you most?"', 8, 8, 'They choose what the rest of the call is about. Now you know what to put next to the price.'],
  [1, '"Okay, I think I have everything I need. I have seen this many times before, so I know exactly what is going on and what you need. Let me explain it."', -2, -1, 'Maybe you do. They have not heard you say what you understood, so they cannot trust it.'],
  [1, '"Based on this, I calculate that we can save you a lot every year."', -1, 2, 'Your sum, not theirs. People defend their own numbers and doubt yours.'],
  [0, '"Wow, that is terrible. You are losing a fortune here every single month, and honestly it will only get worse if you do nothing about it. I see it all the time, and it ends badly."', -11, 3, 'Making it bigger than they did feels like pressure, and a little like an insult.'],
];
export const PRICE = [
  [2, '"It is {price}. It is live in three weeks." Then you stop talking.', 7, 5, 'Flat, complete, and quiet afterwards. Whoever speaks first after a price usually gives something away.'],
  [2, '"You said {hook}. Fixing that is {price}."', 8, 9, 'The price now stands next to their own number and not next to "a website" or "some software".', 'cost'],
  [1, '"We have three packages. I will email you a PDF with all the options."', -3, -4, 'The price arrives when you are not there to talk about it. Say it on the call.'],
  [1, '"Normally it is quite a bit more, but because you are one of our first customers here, for you I could do {price}."', -4, -1, 'You have shown that the number moves, so now they will push it.'],
  [0, '"Before I tell you the price, may I ask what your budget is? Then I can see what we could do for that amount and put something together for you."', -6, -2, 'They will say a low number or none. You know the size of the problem, so name the price first.'],
  [0, '"So, um, it would be somewhere around {price}, but that is only a first idea and we can definitely talk about it if it is too much."', -12, -4, 'If you do not believe the number, they will not either. Practise saying it out loud ten times.'],
];
export const OBJ = {
  cost: { say: '"That is a lot of money for {prob}."', from: 'You never found out what the problem costs them, so the price had nothing to stand next to.', o: [
    [2, 'Wait two seconds. "Compared to what?"', 8, 9, 'You find out what they are comparing it with. Often it is the wrong thing, and they hear that themselves.'],
    [2, '"Fair. How many must it fix each month to pay for itself?"', 7, 13, 'They do the sum you should have asked for earlier. Late, but not too late.'],
    [1, '"I can do less for less. Which part matters least to you?"', 3, 0, 'Much better than a discount: you remove work, not value. First find out if price is the real problem.'],
    [0, '"I understand, but if you look at everything you get, it is very cheap."', -10, -3, 'You are arguing about a feeling. And "cheap" is not what you want to be.'],
    [0, '"Okay, I understand. What if I take 20% off and we start this week? I would really like to work with you."', -9, -5, 'Same work for less money. You taught them that the first price was invented.'] ] },
  who: { say: '"I need to talk about this with {second}."', from: 'You did not ask who else decides, so you are finding out at the worst moment.', o: [
    [2, '"Of course. What will they ask first? Can we all speak on Thursday?"', 9, 3, 'You help them prepare and you get into the room. Nobody else can sell this as well as you can.'],
    [2, '"That makes sense. And what do you think yourself, before you ask?"', 7, 4, 'It separates a real second person from a polite no.'],
    [1, '"Sure. I will send a one-page summary you can show them."', 2, 0, 'Useful as an extra. Alone, it means that a sheet of paper does your selling.'],
    [0, '"Oh. I thought you were the person who decides here? It would have been good to know that before we started."', -18, -2, 'You have embarrassed them. That is a hard thing to repair.'],
    [0, '"No problem at all! Take your time, talk it through together, and just let me know what they say when you are ready."', -3, -3, 'Friendly, with no date and no plan. Expect silence.'] ] },
  tried: { say: '"We have tried something like this before, and it went badly."', from: 'You never asked what they had tried, so the old failure came out at the end and not at the start.', o: [
    [2, '"What went wrong? I want you to notice that in the first week with me."', 11, 4, 'You take the old failure seriously and show an early warning. That is an answer they can check.'],
    [2, '"Then pay a third now, and the rest when it works as we wrote down."', 12, 4, 'It moves the risk to you, and only for something you control: that it works as agreed.'],
    [1, '"I am sorry to hear that. We are very different from them."', -1, 0, 'Kind, and the other firm said that too.'],
    [0, '"That happens a lot. They clearly did not know what they were doing. We are professionals, so that will not happen with us."', -11, 0, 'The buyer chose them. You just criticised the buyer.'],
    [0, '"I guarantee that you will make more money with this. If you do not see a big difference in the first month, I would be very surprised."', -13, 0, 'You cannot control that, and they know it. Only promise what you control.'] ] },
  real: { say: '"{worry}"', from: 'This is a good sign. Nobody asks about details of something they have already refused.', o: [
    [2, '"That can happen. Here is how you would notice before your customers do."', 13, 4, 'You admit the risk and show the plan. That builds more trust than "it cannot happen".'],
    [2, '"What would you need to see before you felt safe with that?"', 11, 5, 'They tell you what the test is. Now you only have to pass it.'],
    [1, '"We have never had a problem with that."', -3, 0, 'You are new, so it proves little. If it is not true, it is also a lie.'],
    [0, '"That will not happen. The technology is extremely good now, much better than a year ago, and it learns from every conversation."', -13, 0, 'You promised something you cannot control, to somebody who will remember it.'],
    [0, '"You do not need to worry about the technical side."', -12, -1, 'They asked, so it matters to them. This sounds like hiding something.'] ] },
};
export const CLOSE = [
  [2, '"I think it fits. Shall we start on Monday, with one hour together?"', 9, 3, 'A clear request with a day and the one thing you need from them. Then wait for the answer.'],
  [2, '"Is there anything that would stop you from starting this month?"', 8, 2, 'If something is in the way, you hear it now and not in an email in three weeks.'],
  [1, '"What do you think?"', 0, 0, 'Open and easy to escape. "I need to think about it" is the natural reply.'],
  [1, '"I will write everything down in a detailed proposal and send it over by Friday, and then you can read it in peace."', -1, -3, 'More work for you and a pause for them. If they are ready, ask. If they are not, a document will not change that.'],
  [0, '"I should say that this offer is only good until midnight. Tomorrow I have to give your place to somebody else."', -20, -3, 'Invented pressure, from somebody they were starting to trust.'],
  [0, '"Take all the time you need, there is no pressure at all! You have my number, so just call me whenever you feel ready."', -3, -4, 'It sounds kind. A deal with no next step almost always dies.'],
];
export const REPLY = { // what they answer, by grade of what you said: [0, 1, 2]
  open: [['"Uh huh."', '"Not another one."'], ['"Fine, thanks. What is it?"', '"It depends. Who is this?"'], ['"Huh. Yes, that sounds like us."', '"…Okay, go on."']],
  push: [['"I really have to go."', '"Listen, no."'], ['"Hm. Maybe."', '"If you like."'], ['"All right. Quickly then."', '"Okay, that is a fair question."']],
  frame: [['"…Okay."', '"If you must."'], ['"Sure."', '"Where do you want me to start?"'], ['"Good. I like that."', '"{why}"']],
  sum: [['"I would not say it like that."'], ['"I suppose so."', '"If you say so."'], ['"Yes. That is exactly it."', '"Put like that, it is worse than I thought."']],
  price: [['"Right… so what is the real price?"'], ['"Hm. Okay."'], ['There is a pause. You let it be quiet.', '"Okay. Let me think about that for a second."']],
  obj: [['"Mm. Not sure about this."', '"That is not really what I asked."'], ['"I guess that could help."'], ['"Okay. That is a good answer."', '"Fair enough. I can live with that."']],
};
export const REMIND = [
  ['Right after booking', 'Hi [name], good to talk. We speak on [day] at [time], [your number] calling you. I will bring one thing: what [problem] really costs you. If you decide with somebody else, bring them along. – [you]'],
  ['The day before', 'Hi [name], tomorrow at [time] we look at [problem]. One question so I can prepare: how often did it happen this week? A rough number is fine. – [you]'],
  ['An hour before', 'Hi [name], I will ring you at [time], in about an hour. If something came up, reply with a better time and we move it. – [you]'],
  ['If they did not come', 'Hi [name], we missed each other. Is [time 1] or [time 2] better? If it is a no, that is fine too, just tell me. – [you]'],
];
export const LAW = 'Check the rules before you ring strangers. They depend on where the person you call lives. In South Africa, the regulator\'s 2024 guidance treats phone calls like electronic messages, which would mean asking permission first. Marketers dispute that, and new opt-out rules arrived in 2026. The UK and EU have their own do-not-call rules. I read summaries of the South African rules, not the law itself.';
