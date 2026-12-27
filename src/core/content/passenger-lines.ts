import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What the passengers say, by character. */
export const PASSENGER_LINES: Record<string, readonly Line[]> = {
  mate: [
    { text: 'I will be here if you need me. I will also be here if not.' },
    { text: 'I read the brochure so you do not have to. We are in danger.' },
    { text: 'I packed eleven books and no socks.' },
    { text: 'You snore in what I think is Morse. It says "help."' },
    { text: 'The tap water tastes of pennies. That is minerals. Or pennies.' },
    {
      text: 'I have put your key somewhere safe. It is in my back pocket. I cannot reach it.',
      when: m => !m.flag('picked:mate'),
    },
    {
      text: 'Go on, have fun. I will just lie here and make the noise.',
      when: m => m.flag('mateSick'),
    },
    {
      text: 'You held the bucket. I will never speak of it. To anyone. Ever.',
      when: m => m.flag('nursed'),
    },
    {
      text: 'You could have asked if I was all right. The lamp did.',
      when: m => m.flag('avoided'),
    },
    {
      text: 'Was that ice? I slept through ice? I am having a great time.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The towel monkey was by the door. Now it is by the bed.',
      when: m => m.seen('towelAnimals'),
    },
    {
      text: 'A bill came. I hid it. It slid back out.',
      when: m => m.seen('billUnderDoor'),
    },
    {
      text: 'It is bedtime. You smell of deck. Did you win?',
      when: m => m.clock > timeAt(21),
    },
    {
      text: 'There is a sign on our door. They read it. Nobody ever reads it.',
      when: m => m.zombies > 0,
    },
    {
      text: 'The gifts are packed. I took out my shoes to make room. You packed shoes, yes?',
      when: m => m.flag('done:mateGifts'),
    },
  ],
  chairman: [
    { text: 'This one was facing north. Now it is facing north by a bit.' },
    { text: 'I rearrange the deck chairs. It is not a metaphor. Is it?' },
    { text: 'Nobody pays me. Nobody has asked me to stop. I checked twice.' },
    { text: 'A chair out of line is how it starts. Then what? Hats.' },
    {
      text: 'They say this ship cannot sink. Said it twice. In bold.',
      when: m => !m.seen('iceberg'),
    },
    {
      text: 'Yes, I heard the bump. Pass me that chair, would you.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'We are listing half a degree. I have angled the chairs to match.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The wave undid nine hours of work. It has no eye for spacing.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'I can do this in the dark. The chairs come to me.',
      when: m => m.dark,
    },
    {
      text: 'There was a war over chair six. I am not ready to discuss it.',
      when: m => m.seen('deckChairWar'),
    },
    {
      text: 'Evening light. Shows up every crooked leg. Horrible. Lovely.',
      when: m => m.clock > timeAt(18),
    },
    {
      text: 'They bump the chairs. Always to the left. I follow with a ruler.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Listen. Nothing rattles. I do not trust it.',
      when: m => m.flag('done:wrench'),
    },
  ],
  rival: [
    { text: 'I was up at four. The towel does not lay itself.' },
    { text: 'I have nine chairs. I use one. That is called winning.' },
    { text: 'That shade is mine from two until five. I have a chart.' },
    { text: 'I am here to relax, and I will beat anyone at it.' },
    {
      text: 'You touched my towel. I know its folds. I know its folds!',
      when: m => m.flag('rival'),
    },
    {
      text: 'I have written to the crew about you. In pen.',
      when: m => m.flag('rival'),
    },
    {
      text: 'Friend! I have reserved you a chair. And a spare. And a spare.',
      when: m => m.flag('ally'),
    },
    {
      text: 'If you need a word put in with Guest Relations, I know them all.',
      when: m => m.flag('ally'),
    },
    {
      text: 'The wave took a chair. MY chair. I am suing the moon.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'An iceberg? With no towel on it?',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'They never sit down. I have nine chairs and no enemies. It is paradise.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Nine chairs, and all of them held. I count them on the hour. And between hours.',
      when: m => m.flag('done:towel'),
    },
  ],
  widow: [
    { text: 'I live aboard. It is cheaper than my house and has more soup.' },
    { text: 'I have outlasted four captains and a carpet.' },
    { text: 'Never sit in row one, dear. That is where the magician looks.' },
    { text: 'Tip early, wash often, and never go up on the rail.' },
    {
      text: 'The bill is always wrong. Dispute it. Bring a cardigan.',
      when: m => m.due('billUnderDoor') || m.seen('billUnderDoor'),
    },
    {
      text: 'My cocktail slid to port. So I moved to port. Life is simple.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Dark, is it? I had wondered why everyone looked so well.',
      when: m => m.dark,
    },
    {
      text: 'The crew is whispering about you. Buy someone a drink, dear.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'I never catch it. Forty years of bar soap in my handbag.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'That man said the food was good, dear. I would keep away from him.',
      when: m => m.due('zombies'),
    },
    {
      text: 'Cheerful, are they? Show them a price, dear, and stand well back.',
      when: m => m.zombies > 0,
    },
    {
      text: 'The keys go under my pillow tonight, dear. The captains will have to move up.',
      when: m => m.flag('done:captains'),
    },
    {
      text: 'Somebody has been in my cabin, dear. The captains are looking the other way.',
      when: m => m.flag('done:captains') && m.flag('secret:captains'),
    },
  ],
  expert: [
    { text: 'This is my forty-first cruise. I have never once enjoyed it.' },
    { text: 'You are walking the deck wrong. You go with the varnish.' },
    { text: 'On a good ship the bridge is where I say it is.' },
    { text: 'I am Titanium tier. It means I get a second lanyard.' },
    {
      text: 'I smell weather. Be indoors when it gets here. Trust the nose.',
      when: m => m.due('rogueWave'),
    },
    {
      text: 'That was a nine-foot wave. I will be calling it thirty.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'My knee says ice. My knee has a loyalty card.',
      when: m => m.due('iceberg'),
    },
    {
      text: 'I hit a better iceberg in ninety-eight. More of a crunch.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Blackouts are normal. I have a glow stick for every outfit.',
      when: m => m.dark,
    },
    {
      text: 'Code Red means the buffet has no line. Think about it. Do not.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'Nobody comes back from that buffet smiling. I would walk faster.',
      when: m => m.zombies > 0,
    },
    {
      text: 'On a good ship, the keys would have found me.',
      when: m => m.flag('done:hats'),
    },
    {
      text: 'Somebody has moved my hats. I can tell. I know them all by name. Their names.',
      when: m => m.flag('done:hats') && m.flag('secret:hats'),
    },
  ],
  honeymoon: [
    {
      text: 'We are on our honeymoon! He is in the casino. There is no casino.',
    },
    { text: 'Our cabin has a porthole. It is a sticker. It is very romantic.' },
    { text: 'We wrote our own vows. His had a refund policy.' },
    { text: 'He said he would show me the world. So far it is mostly carpet.' },
    {
      text: 'He got sick at breakfast. In sickness and in health, I guess. Fast.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'We saw the iceberg! He said I was cooler. He is learning.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Candles! Oh. The power is out. It is still nice.',
      when: m => m.dark,
    },
    {
      text: 'He tried to take a photo up on the rail. I said marriage first.',
      when: m => m.due('railingSelfie'),
    },
    {
      text: 'Sunset is about half past seven. Stand at the rail. Just stand.',
      when: m => m.clock > timeAt(16) && m.clock < timeAt(19, 30),
    },
    {
      text: 'He came back from lunch and said he was happy. I called the medic.',
      when: m => m.zombies > 0,
    },
  ],
  influencer: [
    { text: 'Hold this light. No, up. You have such good arms for free.' },
    { text: 'I am doing a day in my life. This is take nine of breakfast.' },
    { text: 'The Wi-Fi is thirty dollars. I am posting this in my heart.' },
    { text: 'Can you move? You are giving background.' },
    {
      text: 'The good angle is one rung up. My lawyer says I never said that.',
      when: m => m.due('railingSelfie'),
    },
    {
      text: 'I filmed the wave from indoors. I will add the danger later.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'The iceberg blinked. I got eleven likes. I know. ELEVEN.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'No light, no content. I may have to have a conversation.',
      when: m => m.dark,
    },
    {
      text: 'You are, like, wanted? Can we collab?',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'I finally have real followers. They are slow, but they never leave.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I unboxed the gifts for a video. Now they will not go back in.',
      when: m => m.flag('done:influencerGifts'),
    },
  ],
  lawyer: [
    { text: 'I am on vacation. That will be ninety dollars.' },
    { text: 'I read the ticket. You waived your knees.' },
    { text: 'Never sign for a towel. Never.' },
    { text: 'Legally, this is a lake. I would not test it.' },
    {
      text: 'Dispute the bill. They hate it. It costs them a stapler.',
      when: m => m.due('billUnderDoor') || m.seen('billUnderDoor'),
    },
    {
      text: 'Shrimp and liability start the same way. Quietly.',
      when: m => m.due('dodgyShrimp') || m.flag('shrimp'),
    },
    {
      text: 'The brochure said unsinkable. In writing. I may retire.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'You saw a door you should not have? Say nothing. Loudly.',
      when: m => m.carries('names'),
    },
    {
      text: 'If they invite you to the laundry, decline. Get witnesses.',
      when: m => m.suspicion >= 60,
    },
    {
      text: 'If one bites you, do not say thank you. Legally, that is a tip.',
      when: m => m.zombies > 0,
    },
    {
      text: 'If anybody asks, the keys were never lost. They were on a fact-finding mission.',
      when: m => m.flag('done:towels'),
    },
    {
      text: 'Somebody has seen the towels. I have already written to them. I only need a name.',
      when: m => m.flag('done:towels') && m.flag('secret:towels'),
    },
  ],
  buffeteer: [
    { text: 'Plate six. I am pacing myself against the clock and the cook.' },
    { text: 'I paid nine hundred dollars. I am up to about two-forty.' },
    { text: 'Rookies fill up on bread. Rookies also live longer. Fine.' },
    { text: 'I do not go outside. There are no lids out there.' },
    {
      text: 'The shrimp looked at me. I looked away first.',
      when: m => m.due('dodgyShrimp'),
    },
    {
      text: 'You went for the shrimp. I will save you a seat. An aisle seat.',
      when: m => m.flag('shrimp'),
    },
    {
      text: 'The ship tipped and the cheesecake came to me. I took it as a sign.',
      when: m => m.seen('iceberg') || m.seen('rogueWave'),
    },
    {
      text: 'I cannot see the food. This is how trust works.',
      when: m => m.dark,
    },
    {
      text: 'Everyone sick, no line. I feel bad. I feel full. Both.',
      when: m => m.outbreak >= 5,
    },
    {
      text: 'A man had nine of the shrimp. He left an hour ago. He is still smiling.',
      when: m => m.due('zombies'),
    },
    {
      text: 'They cut the line. I respect the hunger. I do not respect that.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I put the gifts on a plate, out of habit. I have been back for seconds.',
      when: m => m.flag('done:buffeteerGifts'),
    },
  ],
  birder: [
    { text: 'That is a gull. That is also a gull. This is going very well.' },
    { text: 'I came for the albatross. I have seen a hat.' },
    { text: 'Shh. It has a fry. It is about to become two gulls.' },
    { text: 'I do not swim. I simply never put a foot wrong near the rail.' },
    {
      text: 'The gulls have all gone inside. Gulls know waves. Hm.',
      when: m => m.due('rogueWave'),
    },
    {
      text: 'The wave brought me a petrel. It is in my hood. We are friends.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'There was a penguin on the ice. It was a bucket. I wept anyway.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Owls are out. No. Life jackets. Life jackets are out.',
      when: m => m.dark,
    },
    {
      text: 'Dusk. The gulls clock off. They have a better union than us.',
      when: m => m.clock > timeAt(18),
    },
    {
      text: 'They walk like herons. I have listed them as herons.',
      when: m => m.zombies > 0,
    },
    {
      text: 'A gull has been through the gifts. It left a review. It is on my hat.',
      when: m => m.flag('done:birderGifts'),
    },
  ],
  conspiracist: [
    {
      text: 'Count the decks. Nine, ten, eleven, twelve, fourteen. Suspicious.',
    },
    { text: 'The carpet pattern is a map. It leads to more carpet.' },
    { text: 'I am not Lyle. If Lyle asks, I am also not here.' },
    { text: 'Ask yourself who profits from soup.' },
    {
      text: 'The latch on the office door will give up today. I did not tell you. Lyle did.',
      when: m => m.due('wrongDoor'),
    },
    {
      text: 'You looked inside! Were the boxes numbered? Do not tell me. Do.',
      when: m => m.carries('names'),
    },
    {
      text: 'They turned it off to count us. I am standing on one leg.',
      when: m => m.dark,
    },
    {
      text: 'Ice does not just float around. Oh. It does? Who told you that?',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The towel ones are not folded. They are resting.',
      when: m => m.seen('towelAnimals') || m.due('towelAnimals'),
    },
    {
      text: 'They have a file on you. I am jealous.',
      when: m => m.suspicion >= 30,
    },
    {
      text: 'I SAID ask who profits from soup.',
      when: m => m.zombies > 0,
    },
  ],
  quizzer: [
    { text: 'Which sea are we in? Wrong. Nobody ever gets that one.' },
    { text: 'Second place wins a pen. First place wins a pen with a cap.' },
    { text: 'I do not mingle. I gather question material.' },
    { text: 'What has forty lifeboats and no brakes? That is one point.' },
    {
      text: 'What works on norovirus: gel or soap? Soap. That one is free.',
      when: m => m.outbreak >= 2,
    },
    {
      text: 'Round four is icebergs. I wrote it this morning. I feel ill.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'How much of an iceberg is below the water? Ask me why. Do not.',
      when: m => m.due('iceberg'),
    },
    {
      text: 'We play on in the dark. I accept answers by smell.',
      when: m => m.dark,
    },
    {
      text: 'Name a guest the crew is watching. No, I need you to say it.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'How many of them are there? Take your time. They will.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Question two. Who forgot the wrapping paper? I withdraw the question.',
      when: m => m.flag('done:quizzerGifts'),
    },
    {
      text: 'What has forty lifeboats AND brakes? Thank you. Now I have to reprint the round.',
      when: m => m.flag('done:part'),
    },
  ],
  lost: [
    { text: 'I went to get a towel on day one. What day is it?' },
    { text: 'My cabin is near a plant. They are all near a plant.' },
    { text: 'The signs say "you are here." I know that. Where is here?' },
    { text: 'I have a system. I always turn left. I have met myself twice.' },
    {
      text: 'I followed the people running. Lovely room. Lots of whistles.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Oh good, now everyone is lost.',
      when: m => m.dark,
    },
    {
      text: 'There is a puddle back there. I use it as a landmark.',
      when: m => m.seen('publicVomiting'),
    },
    {
      text: 'If you find Cabin 212, tell my wife I have gone for a towel.',
      when: m => m.clock > timeAt(15),
    },
    {
      text: 'Someone locks up at midnight. I heard it from inside a closet.',
      when: m => m.clock > timeAt(19),
    },
    {
      text: 'I followed a group that seemed to know the way. It was the buffet.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I have the keys now. I try them on every door. People are very nice about it.',
      when: m => m.flag('done:notes'),
    },
    {
      text: 'Somebody has been in my cabin! What does it look like?',
      when: m => m.flag('done:notes') && m.flag('secret:notes'),
    },
    {
      text: 'Midnight, at the stairs. I am not to move. It is the first direction that I have understood.',
      when: m => m.flag('done:judy'),
    },
  ],
}
