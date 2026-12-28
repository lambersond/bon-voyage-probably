import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What the passengers say, by character. */
export const PASSENGER_LINES: Record<string, readonly Line[]> = {
  mate: [
    {
      text: "I'll be right here if you need me. I'll also be here if you don't.",
    },
    { text: "I read the brochure so you don't have to. We're in danger." },
    {
      text: 'I packed eleven books and no socks. One of the books is about packing.',
    },
    { text: 'You snore in Morse code. I looked it up. It says "help."' },
    {
      text: "The tap water tastes like pennies. They say it's the minerals. I say it's the pennies.",
    },
    {
      text: "I put your cabin key somewhere safe: my back pocket. If you want it, get it yourself. I'm not rolling over.",
      when: m => !m.flag('picked:mate'),
    },
    {
      text: "Go on, have fun. If you hear a foghorn out there, that's just me.",
      when: m => m.flag('mateSick'),
    },
    {
      text: "You held the bucket for me. I'll never speak of it. To anyone. Ever.",
      when: m => m.flag('nursed'),
    },
    {
      text: "You left me alone with that bucket. The lamp stayed. I'm having dinner with the lamp.",
      when: m => m.flag('avoided'),
    },
    {
      text: 'We hit an iceberg? And I slept through it? Best vacation ever.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "One of those towel animals was by the door. An hour later, it was by the bed. It's gotten more exercise today than I have.",
      when: m => m.seen('towelAnimals'),
    },
    {
      text: "When that bill came under the door, I hid under my blanket. Don't tell the crew. They'd charge us for blanket use.",
      when: m => m.seen('billUnderDoor'),
    },
    {
      text: "It's bedtime, and you're still alive. Go to bed before something else happens.",
      when: m => m.clock > timeAt(21),
    },
    {
      text: "We're safe in here. The happy guests obey our DO NOT DISTURB sign. The steward never did.",
      when: m => m.zombies > 0,
    },
    {
      text: 'The gifts are packed. I had to take my shoes out to make room. What size are you?',
      when: m => m.flag('done:mateGifts'),
    },
  ],
  chairman: [
    { text: 'I had every single chair facing north. Then the ship turned.' },
    {
      text: 'I rearrange the deck chairs on this ship. People laugh when I say that, and nobody will tell me why.',
    },
    {
      text: 'Nobody pays me to line up these chairs. The crew did offer to pay me if I stopped.',
    },
    {
      text: 'One chair out of line, and next thing you know, people are sitting wherever they like.',
    },
    {
      text: "The brochure says this ship can't sink. It says so twice, in bold. You don't do that if you're sure.",
      when: m => !m.seen('iceberg'),
    },
    {
      text: 'Yes, I know, we hit an iceberg. Could you hand me that chair, please?',
      when: m => m.seen('iceberg'),
    },
    {
      text: "The ship's been leaning half a degree since the iceberg. I've angled all the chairs to match.",
      when: m => m.seen('iceberg'),
    },
    {
      text: 'That wave rearranged every chair I had. Nine hours of work, gone. And the worst part? The spacing is better now.',
      when: m => m.afterWave,
    },
    {
      text: "The power's out? Fine by me. Deck chairs don't need electricity. That's why I trust them.",
      when: m => m.dark,
    },
    {
      text: 'There was some drama about chair six today. I moved it to the back, where it can rest.',
      when: m => m.seen('deckChairWar'),
    },
    {
      text: 'Everybody takes pictures of the sunset. Nobody ever mentions how straight the chairs are.',
      when: m => m.clock > timeAt(18),
    },
    {
      text: "Those happy guests keep bumping into my chairs. I'm walking right behind them with a ruler.",
      when: m => m.zombies > 0,
    },
    {
      text: "Thanks to you, not one chair is rattling. It's quiet. Too quiet.",
      when: m => m.flag('done:wrench'),
    },
  ],
  rival: [
    {
      text: 'I was out here at four this morning, putting towels on chairs. The sun came second.',
    },
    {
      text: "I've reserved nine chairs. I only need one. That's called winning.",
    },
    {
      text: 'That patch of shade is mine from two until five. I have a chart.',
    },
    { text: "I'm here to relax, and I'm going to beat everybody at it." },
    {
      text: 'Somebody messed with my towel. I can tell by the folds. And I can tell by your face who was behind it.',
      when: m => m.flag('rival'),
    },
    {
      text: 'I filed a complaint about you with the crew. Under "damage," I wrote "emotional."',
      when: m => m.flag('rival'),
    },
    {
      text: 'My friend! I saved you a chair. And a spare. And a spare for the spare.',
      when: m => m.flag('ally'),
    },
    {
      text: 'If the crew ever gives you trouble, use my name. It works once. Everybody at Guest Relations knows me. I complain a lot.',
      when: m => m.flag('ally'),
    },
    {
      text: "That wave almost took one of my chairs. The moon makes the tides, right? So I'm suing the moon.",
      when: m => m.afterWave,
    },
    {
      text: "You're telling me there was a whole iceberg out there with no towel on it? I could've had that.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "The guests are so happy now, they never sit down. All nine of my chairs are safe. It's paradise.",
      when: m => m.zombies > 0,
    },
    {
      text: 'All nine of my chairs are covered again, thanks to you. I count them every hour. In between, I worry.',
      when: m => m.flag('done:towel'),
    },
  ],
  widow: [
    {
      text: "I live aboard, dear. It's cheaper than my house, and there's more soup.",
    },
    { text: "I've outlasted four captains on this ship. And one carpet." },
    {
      text: "Never sit in the front row, dear. That's where the magician looks for volunteers.",
    },
    {
      text: "Tip early, wash your hands often, and stay off the railing, dear. That's how you get to my age.",
    },
    {
      text: 'If a bill comes under your door, dispute it, dear. Have your knitting ready. They keep you on hold forever.',
      when: m => m.due('billUnderDoor') || m.seen('billUnderDoor'),
    },
    {
      text: 'When we hit that iceberg, my cocktail slid across the room. So I sit over here now. Life is simple.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "Don't worry about the lights, dear. That's just the captain making toast. They'll come back on when it's done.",
      when: m => m.dark,
    },
    {
      text: "The crew is whispering about you, dear. Leave the bartender a good tip, and they'll whisper nicer things.",
      when: m => m.suspicion >= 40,
    },
    {
      text: "I never catch the stomach bug. I've carried a bar of soap in my purse for forty years. Not the same bar, dear.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "A man just told me the food here is wonderful. He can't be well, dear. I'd keep away from him.",
      when: m => m.due('zombies'),
    },
    {
      text: 'If you want to cure one of those happy guests, dear, show them what things cost here. Then stand back.',
      when: m => m.zombies > 0,
    },
    {
      text: "I've tied my keys to my cocktail glass, dear. That's the one thing I never lose.",
      when: m => m.flag('done:captains'),
    },
    {
      text: 'Somebody was in my cabin, dear. My four captains saw everything.',
      when: m => m.flag('done:captains') && m.flag('secret:captains'),
    },
  ],
  expert: [
    { text: "This is my forty-first cruise. I haven't enjoyed a single one." },
    {
      text: "You're walking the deck the wrong way. Real cruisers go clockwise. I have a certificate.",
    },
    {
      text: 'On a good ship, the captain asks for my advice. This one asked me to leave the bridge.',
    },
    { text: "I'm Titanium tier. That means I get a second lanyard." },
    {
      text: 'I can smell a big wave coming. Be indoors when it gets here. Forty-one cruises, and this nose is never wrong.',
      when: m => m.due('rogueWave'),
    },
    {
      text: "That wave? I've seen bigger ones in a hot tub. When I tell people back home, it'll be a hundred feet tall.",
      when: m => m.afterWave,
    },
    {
      text: 'My knee hurts. That means ice ahead. This knee has been on so many cruises, it has its own loyalty card.',
      when: m => m.due('iceberg'),
    },
    {
      text: "I hit a better iceberg back in '98. That one had a real crunch to it.",
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Blackouts are normal. I packed a glow stick to match every outfit.',
      when: m => m.dark,
    },
    {
      text: "Code Red means there's no line at the buffet. That sounds great until you think about why.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "In forty-one cruises, I've never seen anybody leave the buffet smiling. If you see it today, walk faster.",
      when: m => m.zombies > 0,
    },
    {
      text: 'Thanks for the keys. On a good ship, the crew finds them before you even lose them.',
      when: m => m.flag('done:hats'),
    },
    {
      text: "Somebody's been in my cabin. Captain Olsen's hat is on the floor. My hat, I mean. They're all MY hats.",
      when: m => m.flag('done:hats') && m.flag('secret:hats'),
    },
  ],
  honeymoon: [
    {
      text: "We're on our honeymoon! My husband's at the casino. There's no casino on this ship. He's so mysterious.",
    },
    {
      text: "Our cabin has a porthole! It's a sticker, but we look out of it together.",
    },
    { text: 'We wrote our own vows. His had a refund policy.' },
    {
      text: "My husband said he'd show me the world. So far, it's mostly carpet.",
    },
    {
      text: 'We promised "in sickness and in health." Then my husband got sick at breakfast. I thought we\'d start with health.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "We saw the iceberg! My husband said I was cooler. He's getting better at compliments.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "The power's out! It's just like a candlelight dinner. Without the candles. Or the dinner.",
      when: m => m.dark,
    },
    {
      text: 'My husband wanted to climb the railing for a photo. I told him "till death do us part" isn\'t a dare.',
      when: m => m.due('railingSelfie'),
    },
    {
      text: "Sunset's at about 7:30! Go stand at the railing and hold somebody's hand. Or just hold the railing.",
      when: m => m.clock > timeAt(16) && m.clock < timeAt(19, 30),
    },
    {
      text: 'My husband came back from lunch and said he was happy. With the FOOD. I called the doctor right away.',
      when: m => m.zombies > 0,
    },
  ],
  influencer: [
    {
      text: "Could you hold this light for me? Higher. I can't pay you, but it's, like, great exposure.",
    },
    {
      text: 'I\'m filming "A Day in My Life." This is breakfast, take nine. I\'m so full.',
    },
    {
      text: "The Wi-Fi is thirty dollars, so I'm just posting this one in my heart.",
    },
    {
      text: 'Can you move over? You\'re in my shot, and you\'re giving, like, "background character."',
    },
    {
      text: 'The best photos are from up on the railing. My lawyer says I have to add: literally never do that.',
      when: m => m.due('railingSelfie'),
    },
    {
      text: "I filmed the wave from inside. I'll add the danger later, in editing.",
      when: m => m.afterWave,
    },
    {
      text: "I'm not paying for Wi-Fi, so I showed people my iceberg selfie in person. Eleven likes. ELEVEN.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "My phone's at two percent, and the power's out. I might literally have to talk to people.",
      when: m => m.dark,
    },
    {
      text: "Wait, you're, like, wanted by the crew? Can we collab?",
      when: m => m.suspicion >= 50,
    },
    {
      text: "I finally have followers in real life. They're kind of slow, but they never leave.",
      when: m => m.zombies > 0,
    },
    {
      text: "I did an unboxing video with the gifts. Now they literally won't go back in the boxes.",
      when: m => m.flag('done:influencerGifts'),
    },
  ],
  lawyer: [
    {
      text: "I'm on vacation, so I don't give legal advice. That'll be ninety dollars.",
    },
    {
      text: 'I read the fine print on your ticket. If you fall, you can sue for anything except your knees. Guess what everybody lands on.',
    },
    {
      text: "Never sign for a towel on this ship. Without a signature, it's legally a gift.",
    },
    {
      text: 'On paper, this ocean is a lake. The safety rules for lakes are a lot shorter.',
    },
    {
      text: "If you get a bill, dispute it. They'll drop it. Nobody in that office can explain it, either.",
      when: m => m.due('billUnderDoor') || m.seen('billUnderDoor'),
    },
    {
      text: 'The buffet shrimp is Exhibit A in my next lawsuit. And people keep eating the evidence.',
      when: m => m.due('dodgyShrimp') || m.flag('shrimp'),
    },
    {
      text: 'The brochure says UNSINKABLE, in writing. Then we hit an iceberg. I may never have to work again.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I never saw that list in your bag. But if the crew ever comes for you, mention it. Once. Loudly.',
      when: m => m.carries('names'),
    },
    {
      text: 'If the crew offers to show you the laundry, say no. And say it in front of witnesses.',
      when: m => m.suspicion >= 60,
    },
    {
      text: 'If one of those satisfied guests bites you, don\'t say "thank you." Legally, that counts as permission.',
      when: m => m.zombies > 0,
    },
    {
      text: 'For the record, my keys were never lost. They were on a fact-finding mission.',
      when: m => m.flag('done:towels'),
    },
    {
      text: "Somebody saw the towels in my cabin. The lawsuit's already written. I just need a name to put on it.",
      when: m => m.flag('done:towels') && m.flag('secret:towels'),
    },
  ],
  buffeteer: [
    {
      text: "This is plate six. You've got to pace yourself. It's a marathon, not a snack.",
    },
    {
      text: "I paid nine hundred dollars for this cruise. So far, I've eaten about two-forty of it.",
    },
    {
      text: "Rookies fill up on bread. Sure, they live longer. But they're still rookies.",
    },
    {
      text: 'I never take my plate outside. The gulls out there work in teams.',
    },
    {
      text: 'I eat everything on that buffet except the shrimp. One of them looked at me. I looked away first.',
      when: m => m.due('dodgyShrimp'),
    },
    {
      text: 'You ate the shrimp? Nice try. It only counts if it stays down.',
      when: m => m.flag('shrimp'),
    },
    {
      text: 'The ship tipped, and a whole cheesecake slid right up to me. I took it as a sign.',
      when: m => m.seen('iceberg') || m.afterWave,
    },
    {
      text: "I can't see what I'm eating. This is what trust feels like.",
      when: m => m.dark,
    },
    {
      text: "Everybody's too sick to eat, so I have the buffet to myself. I feel bad about it. I also feel full.",
      when: m => m.outbreak >= 5,
    },
    {
      text: "A man ate nine shrimp at the buffet an hour ago, and he's still smiling. Nobody beats those shrimp. Something's wrong.",
      when: m => m.due('zombies'),
    },
    {
      text: "The happy guests cut the line. I respect the hunger. I don't respect the cutting.",
      when: m => m.zombies > 0,
    },
    {
      text: 'I put the gifts on a plate, out of habit. One of them is missing a bite now.',
      when: m => m.flag('done:buffeteerGifts'),
    },
  ],
  birder: [
    { text: "That's a gull. That's also a gull. This is going very well." },
    {
      text: 'I came to see an albatross. I thought I had one this morning. It was a hat.',
    },
    {
      text: "Shh. That gull just found a fry. Any second now, there'll be two gulls.",
    },
    {
      text: "I can't swim, so I never lean on the railing. If I fell in, the gulls would laugh at me.",
    },
    {
      text: 'All the gulls have gone inside. INSIDE the ship. Gulls know when a big wave is coming.',
      when: m => m.due('rogueWave'),
    },
    {
      text: "That wave dropped a little seabird in my hood. It's a petrel, and we're friends now.",
      when: m => m.afterWave,
    },
    {
      text: 'I saw a penguin on that iceberg. It turned out to be a bucket, but I cried anyway.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "Shh. An owl! No, wait. That's just somebody inside, stubbing their toe in the dark.",
      when: m => m.dark,
    },
    {
      text: 'The gulls are clocking out for the night. They have a better union than the crew does.',
      when: m => m.clock > timeAt(18),
    },
    {
      text: "The happy guests all walk like herons, so I counted them as herons. It's the best heron day of my life.",
      when: m => m.zombies > 0,
    },
    {
      text: 'A gull went through all the gifts. Then it left its review on my hat.',
      when: m => m.flag('done:birderGifts'),
    },
  ],
  conspiracist: [
    {
      text: 'Count the decks with me. Nine, ten, eleven, twelve, fourteen. So what are they hiding on thirteen?',
    },
    {
      text: 'The pattern in the carpet is a map. I followed it for two days. It leads to more carpet.',
    },
    {
      text: "I'm not Lyle. If anybody asks for Lyle, you've never met him. Neither have I.",
    },
    {
      text: 'Free soup, every single day. Nobody gives away soup for free. Ask yourself what they want.',
    },
    {
      text: "The latch on the crew office door is going to give out today. You didn't hear it from me. You heard it from Lyle.",
      when: m => m.due('wrongDoor'),
    },
    {
      text: "You've got the list of names! Is there a Lyle on it? I'm asking for a friend.",
      when: m => m.carries('names'),
    },
    {
      text: "The crew turned off the lights so they can count us in secret. I'm standing on one leg, so I only count as half.",
      when: m => m.dark,
    },
    {
      text: "Ice doesn't just float around in the ocean. Oh, it does? And who told you that?",
      when: m => m.seen('iceberg'),
    },
    {
      text: "Nobody folds those towel animals. They're just holding still until you leave.",
      when: m => m.seen('towelAnimals') || m.due('towelAnimals'),
    },
    {
      text: "The crew has a real file on you. I'm so jealous.",
      when: m => m.suspicion >= 30,
    },
    {
      text: 'I SAID not to trust the free soup. Okay, it was the shrimp. But I was close.',
      when: m => m.zombies > 0,
    },
  ],
  quizzer: [
    {
      text: "First question: which ocean are we on? Don't worry. The captain got it wrong, too.",
    },
    { text: 'Second place wins a pen. First place wins a pen with a cap.' },
    {
      text: "I'm not mingling. I'm collecting wrong answers for my next quiz. Please, keep talking.",
    },
    {
      text: 'What was built with lifeboats, a gift shop, and no brakes? If you said "this ship," that\'s one point. Try not to think about it.',
    },
    {
      text: "What works on norovirus, hand sanitizer or soap? It's soap. I'm giving you that one for free.",
      when: m => m.outbreak >= 2,
    },
    {
      text: "Round four was icebergs. I wrote it this morning, and then we hit one. I've changed round five. It was sharks.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "How much of an iceberg is underwater? Most of it. Remember that. It's going to come up today.",
      when: m => m.due('iceberg'),
    },
    {
      text: "The power's out, but trivia goes on. Just shout your answers. I'll know you by your mistakes.",
      when: m => m.dark,
    },
    {
      text: "Name one guest the crew is watching. Here's a hint: you're wearing their shoes.",
      when: m => m.suspicion >= 50,
    },
    {
      text: 'How many happy guests are right behind you? Take your time. They will.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Thanks for the gifts. Next question: who forgot the wrapping paper? Correct. Me again.',
      when: m => m.flag('done:quizzerGifts'),
    },
    {
      text: 'My best question was "What was built with lifeboats, a gift shop, and no brakes?" Then you went and fixed the brakes. Thanks a lot.',
      when: m => m.flag('done:part'),
    },
  ],
  lost: [
    { text: 'I went to get a towel on day one. What day is it?' },
    {
      text: "My cabin's right next to a potted plant. It turns out they all are.",
    },
    { text: 'The maps all say YOU ARE HERE. I know that. But where is HERE?' },
    {
      text: "I have a system. I always turn left. So far, I've run into myself twice.",
    },
    {
      text: 'After the iceberg, everybody was running, so I followed them. It was a party! We all got orange vests and whistles.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "Oh good. Now everybody's lost.",
      when: m => m.dark,
    },
    {
      text: "That puddle in the corridor was the best landmark I've had all week.",
      when: m => m.seen('publicVomiting'),
    },
    {
      text: "On day one, I told my wife I was just going to get a towel, and I'd be right back. I stand by that.",
      when: m => m.clock > timeAt(15),
    },
    {
      text: "Be back in your cabin by midnight. That's when the crew locks up. I found that out from inside a closet.",
      when: m => m.clock > timeAt(19),
    },
    {
      text: "I asked one of the happy guests for directions. They all know the way! It's just always the way to the buffet.",
      when: m => m.zombies > 0,
    },
    {
      text: 'I have my keys! Now I just need the door. I keep turning left and checking every one I find. People are being very nice about it.',
      when: m => m.flag('done:notes'),
    },
    {
      text: "Somebody's been in my cabin? That's wonderful! What does it look like?",
      when: m => m.flag('done:notes') && m.flag('secret:notes'),
    },
    {
      text: "I'm meeting my wife at the stairs at five to midnight. All I have to do is stand still. Finally, directions I can follow.",
      when: m => m.flag('done:judy'),
    },
  ],
}
