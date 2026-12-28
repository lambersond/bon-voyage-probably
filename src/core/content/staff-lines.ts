import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What the crew says, by role. */
export const STAFF_LINES: Record<string, readonly Line[]> = {
  captain: [
    { text: "You're on my bridge. I'd like you to be on less of it." },
    {
      text: 'People think I steer the ship. Goodness, no. I wave, and I sign photos. I assume somebody else is steering.',
    },
    { text: 'That button is the horn. That one is also the horn.' },
    {
      text: 'I have a hat for calm seas and a hat for emergencies. If you see me change hats, please act natural.',
    },
    {
      text: "If anybody asks where we are, we're at sea. I had it checked this morning.",
      when: m => m.clock < timeAt(12),
    },
    {
      text: [
        "Between us, there's ice on the radar. I had somebody wipe the screen. It's still there.",
        "It's probably fine. Do you know where your muster station is?",
      ],
      when: m => m.due('iceberg'),
    },
    {
      text: 'We did not "hit" an iceberg. We nudged it. And I\'ve had a serious talk with the ice.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "We're expecting a bit of a swell today. If I were you, I'd stay off the open deck.",
      when: m => m.due('rogueWave'),
    },
    {
      text: 'I called that wave a ripple on purpose. When people panic, we have to hand out free drinks.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: "The lights? I pressed a new button. I'm not proud of it.",
      when: m => m.dark,
    },
    {
      text: 'Guest Relations sent me your file. It has chapters.',
      when: m => m.suspicion >= 50,
    },
    {
      text: "You turned my wheel, and the ship kept going straight. I've been thinking about that ever since.",
      when: m => m.flag('steered'),
    },
    {
      text: "I count passengers, not pulses. And nobody's missing.",
      when: m => m.zombies > 0,
    },
    {
      text: "Everybody's complaining again, thanks to you. Head office had already engraved our trophy for Happiest Guests.",
      when: m => m.flag('spoiled'),
    },
    {
      text: "There's a new pedal on my bridge. They tell me it's another horn. Funny, though. Every time I honk, we slow down.",
      when: m => m.flag('done:part'),
    },
  ],
  cook: [
    { text: 'Everything here is fresh. Fresh is a feeling, not a date.' },
    {
      text: 'The soup of the day is from yesterday. It was very good yesterday.',
    },
    {
      text: 'Wash your hands before you touch the tongs. And after. I know those tongs.',
    },
    {
      text: 'My soup won second place in a contest once. It was a paint contest.',
    },
    { text: "Gravy is not a drink. I've had to put up a sign." },
    {
      text: "The buffet shrimp has been on this ship longer than I have. We don't make eye contact.",
      when: m => m.due('dodgyShrimp'),
    },
    {
      text: 'You sniffed my shrimp. In front of the other shrimp.',
      when: m => m.flag('sniffed'),
    },
    {
      text: "You ate the shrimp? Hm. No, no, it's nothing. Just stay close to a restroom.",
      when: m => m.flag('shrimp'),
    },
    {
      text: "Head office says it's not my food that's making people sick. When they visit, they bring their own sandwiches.",
      when: m => m.outbreak >= 5,
    },
    {
      text: 'No power, no fridges. Everything on the menu is now a warm salad.',
      when: m => m.dark,
    },
    {
      text: 'We hit an iceberg? Good. We were running low on ice.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "The happy guests keep coming back for seconds. Nobody has ever done that before. I'm not going to ask why.",
      when: m => m.zombies > 0,
    },
    {
      text: 'For once, people loved my food. Then you had to go and show them the bill.',
      when: m => m.flag('spoiled'),
    },
    {
      text: "I hung my diploma over the stove. It's written in gravy, so the steam got to it. Now it just says DIP.",
      when: m => m.flag('done:paris'),
    },
    {
      text: 'That lunch you brought me had a real onion in it. I cried. I told everybody it was the onion.',
      when: m => m.flag('done:plate'),
    },
  ],
  bartender: [
    { text: 'Water is four dollars. The glass is included. For now.' },
    {
      text: 'The Blue One is our house cocktail. People love it. Their tongues go back to normal in about a week.',
    },
    {
      text: 'Tips go into this jar. The jar goes to head office. Head office says thank you.',
    },
    {
      text: 'People tell me their secrets. I sell them to the guy who runs trivia.',
    },
    { text: "Alcohol dries you out. I'm required to mumble that." },
    {
      text: "You look thirsty. That's my professional opinion. It's also my business model.",
      when: m => m.clock > timeAt(11) && m.clock < timeAt(16),
    },
    {
      text: 'Guest Relations asked me what you drink. I said, "Fast."',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'There are pieces of that iceberg out on deck. Bring me a chunk, and your next drink is on the house. And on the rocks.',
      when: m => m.seen('iceberg') && !m.flag('iceDrink'),
    },
    {
      text: "The lights died, so I poured one out for them. It was your drink. That'll be four dollars.",
      when: m => m.dark,
    },
    {
      text: "People keep telling me liquor kills the stomach bug. It doesn't. Soap does. It breaks my heart.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'You look happy. I can fix that. Order something, and then take a good look at the bill.',
      when: m => m.bitten,
    },
    {
      text: "The happy guests don't drink and they don't tip. I was against this from the start.",
      when: m => m.zombies > 0,
    },
  ],
  doctor: [
    { text: "Drink water. That's most of medicine. The rest is billing." },
    {
      text: 'Wash your hands with soap, at a sink. The hand sanitizer is mostly for morale.',
    },
    { text: "I'm a real doctor. It says so on my lanyard." },
    {
      text: "If you're sick for less than three days, we don't call that an illness. We call that a cruise.",
    },
    {
      text: "You're an interesting color. For sixty dollars, I can make it less interesting.",
      when: m => m.sick,
    },
    {
      text: "We're at Code Red. That's the stomach bug. It happens so often that we don't take the sign down anymore.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "I've run out of buckets. I haven't run out of patients.",
      when: m => m.outbreak >= 8,
    },
    {
      text: 'You look pretty beat up. I can patch you up. If anybody asks, you came aboard like that.',
      when: m => m.health < 45,
    },
    {
      text: "The power's out, so none of my machines work. Except the card reader. That one has a battery.",
      when: m => m.dark,
    },
    {
      text: "Stay off the railing. That's how people end up in the sea, and I don't make house calls out there.",
      when: m => m.seen('rogueWave') || m.due('railingSelfie'),
    },
    {
      text: "You ate the shrimp? Then you can use my personal bucket. It's the good one.",
      when: m => m.flag('shrimp'),
    },
    {
      text: "Three guests came in just to tell me how great they feel. I've put them in isolation.",
      when: m => m.due('zombies'),
    },
    {
      text: "You're smiling. I'm afraid that's a symptom. Luckily, the only known cure is a bill.",
      when: m => m.bitten,
    },
    {
      text: "Medically, our satisfied guests have no pulse. Commercially, they're the best guests we've ever had.",
      when: m => m.zombies > 0,
    },
    {
      text: 'I told one of the satisfied guests what treatment costs. He was cured before I could start.',
      when: m => m.zombies > 0,
    },
    {
      text: "All the guests have a pulse again. It's very high. They've seen their bills.",
      when: m => m.flag('spoiled'),
    },
  ],
  muster: [
    {
      text: "If the alarm goes off, come straight here. Don't pack first. People always pack first.",
    },
    {
      text: "I blow this whistle to get people's attention. One of these days, it's going to work.",
    },
    {
      text: "Your cabin comes with a life jacket in the closet. It's not a costume.",
    },
    {
      text: "All the seats in here are bolted down. That shouldn't worry you.",
    },
    {
      text: 'Six people came to my last safety briefing. Six! I had to borrow a chair.',
      when: m => m.clock < timeAt(10),
    },
    {
      text: "There's ice in the forecast. Practice getting here until you can do it with your eyes closed.",
      when: m => m.due('iceberg'),
    },
    {
      text: "You showed up, and you were on time. I've told my mother about you.",
      when: m => m.flag('mustered'),
    },
    {
      text: "The brochure says UNSINKABLE, but we do carry enough lifeboats for everybody. The last unsinkable ship didn't.",
      when: m => m.seen('unsinkable'),
    },
    {
      text: "The power's out, so I'll be shouting the safety video.",
      when: m => m.dark,
    },
    {
      text: "After a wave like that, everybody asks me where the lifeboats are. I've been waiting all year for that question.",
      when: m => m.afterWave,
    },
    {
      text: 'I counted the satisfied guests. They all stood perfectly still for it. Best drill of my life.',
      when: m => m.zombies > 0,
    },
    {
      text: 'My list finally matches the number of guests. I counted them all again, just for fun.',
      when: m => m.flag('done:form'),
    },
  ],
  band: [
    {
      text: "We play until somebody tells us to stop. So far, nobody's thought of it.",
    },
    { text: 'Requests are ten dollars. Silence is forty.' },
    {
      text: 'My contract says we play "until the end." It doesn\'t say the end of what.',
    },
    { text: 'We know nine songs. One of them is just us tuning up.' },
    {
      text: "The stomach bug got our drummer. He fainted mid-song and hit every drum on the way down. Best solo we've ever had.",
      when: m => m.outbreak >= 4,
    },
    {
      text: 'When we hit the iceberg, we threw in a key change. It felt like the right moment.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Somebody yelled "Iceberg!" Sorry. We only know nine songs, and that isn\'t one of them.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "We don't need lights. We haven't looked at the sheet music since June.",
      when: m => m.dark,
    },
    {
      text: "When the wave hit, all our music stands fell over at once. It's the most together we've ever sounded.",
      when: m => m.afterWave,
    },
    {
      text: "On karaoke night, anybody can come up and sing. That's the night we play the loudest.",
      when: m => m.clock > timeAt(17),
    },
    {
      text: "The satisfied guests stay for the whole show. We're on our third time through all nine songs.",
      when: m => m.zombies > 0,
    },
    {
      text: 'The solo is back, thanks to you. One man cried. He thought it was trivia night.',
      when: m => m.flag('done:trumpet'),
    },
    {
      text: 'We have a fan down in the engine room. From now on, all the loud songs are for the Chief.',
      when: m => m.flag('done:applause') && m.flag('fan'),
    },
    {
      text: "I told the rest of the band that the engine stops when we do. Nobody's put an instrument down since.",
      when: m => m.flag('done:applause') && !m.flag('fan'),
    },
    {
      text: 'The music on the speakers stopped, so now people have to listen to us. Neither side was ready.',
      when: m => m.flag('quiet'),
    },
  ],
  security: [
    {
      text: "We're Guest Relations. We relate to guests. Sometimes for hours.",
    },
    { text: "You're not in trouble. That's a different form." },
    {
      text: "Guests can go down as far as deck 10. I'm only going to say that nicely once.",
    },
    {
      text: "Don't mind the notebook. I'm not writing about you. How do you spell your last name?",
    },
    {
      text: "We have a file on you now. So far, it's mostly question marks.",
      when: m => m.suspicion >= 30,
    },
    {
      text: 'That jumpsuit says Trevor. We never had a Trevor here. We made very sure of that.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'You have such a memorable face. We printed it out for the crew break room.',
      when: m => m.suspicion >= 60,
    },
    {
      text: "You should see our laundry at night. It's very private, and so loud that nobody can hear a thing.",
      when: m => m.suspicion >= 80,
    },
    {
      text: "There's no such thing as a list of names. And you're nowhere near the top of it.",
      when: m => m.carries('names'),
    },
    {
      text: 'In the dark, every guest looks equally suspicious. I find that very relaxing.',
      when: m => m.dark,
    },
    {
      text: "Your record is spotless. That's a little suspicious, don't you think?",
      when: m => m.suspicion === 0 && m.clock > timeAt(12),
    },
    {
      text: "We haven't had a single complaint since lunch. I've had to make some up.",
      when: m => m.zombies > 0,
    },
    {
      text: "You wrote a review of the LAUNDRY? We don't have a form for that. We're making one.",
      when: m => m.flag('reviewed'),
    },
    {
      text: "You're handing out bills? To happy guests? That's going in your file.",
      when: m => m.flag('billed'),
    },
    {
      text: 'The complaints are back. I finally feel like myself again.',
      when: m => m.flag('spoiled'),
    },
  ],
  clerk: [
    {
      text: "Everything here has the ship's name on it. That pillow is two dollars. The name is fourteen.",
    },
    { text: "Our mugs are made by hand. I'm not allowed to say whose." },
    {
      text: "That's already the discount price. Nobody has ever seen the full price.",
    },
    { text: 'No refunds, no exchanges. If it helps, I can sigh with you.' },
    {
      text: 'If you break it, you buy it. If it breaks you, you still have to buy it.',
    },
    {
      text: 'We just got in four hundred ICEBERG mugs. Nobody will tell me why.',
      when: m => m.due('iceberg'),
    },
    {
      text: 'The fridge magnets with the iceberg dent on them just sold out. We had them made last week.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The cash register is down. I can still take your money, though. I have pockets.',
      when: m => m.dark,
    },
    {
      text: 'We wiped down everything in here because of the stomach bug. Except the stamps. You lick those.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'We have a mug with your face on it now. Guest Relations ordered it.',
      when: m => m.suspicion >= 50,
    },
    {
      text: "The happy guests never come in here. They've seen the prices.",
      when: m => m.zombies > 0,
    },
    {
      text: "Happy guests buy nothing. Angry guests buy postcards, so they can tell everybody at home. It's good to have them back.",
      when: m => m.flag('spoiled'),
    },
  ],
  steward: [
    {
      text: "I folded your towel into a swan. Please don't name it. It only makes laundry day harder.",
    },
    { text: "If you need anything, I'll be right here, also needing things." },
    {
      text: "It's crew only below deck 10. If you smell good food, you've gone too far down.",
    },
    { text: "I've mopped this ship from end to end. The ship is winning." },
    {
      text: "Trevor? You're on the wrong deck. You're always on the wrong deck.",
      when: m => m.carries('overalls'),
    },
    {
      text: "Please be in your cabin by midnight. We put away everything that's been left out. And everyone.",
      when: m => m.clock > timeAt(18),
    },
    {
      text: "I only make one swan per cabin. If you have more animals in there, that wasn't me.",
      when: m => m.seen('towelAnimals'),
    },
    {
      text: 'When somebody gets sick in the corridor, I mop it up, I wash my hands with soap, and then I wash the soap.',
      when: m => m.seen('publicVomiting'),
    },
    {
      text: "Was that you, with the potted plant? We moved it to another deck. It's been through enough.",
      when: m => m.flag('plant'),
    },
    {
      text: 'There are chunks of iceberg all over the deck. Somebody already reserved one with a towel.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I know my way around this ship in the dark. I like it better this way. You see less of it.',
      when: m => m.dark,
    },
    {
      text: 'People keep asking me about you. I have a terrible memory, and a tip makes it even worse.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'A guest thanked me this morning. I told the doctor right away.',
      when: m => m.due('zombies'),
    },
    {
      text: "The happy guests never sleep, so I have no beds to make. Please don't fix this.",
      when: m => m.zombies > 0,
    },
    {
      text: "If the happy guests are after you, get in the pool. The sign says to shower first, and they haven't.",
      when: m => m.zombies > 0,
    },
    {
      text: "During a meal, a nap or a show, the happy guests leave you alone. They figure you're already happy.",
      when: m => m.zombies > 0,
    },
    {
      text: 'A guest yelled at me today. I almost cried. It was beautiful.',
      when: m => m.flag('spoiled'),
    },
    {
      text: 'I hear I repaired something today. Everybody says I did a great job. Do you know what it was?',
      when: m => m.flag('credited'),
    },
    {
      text: "You went down there, and you came back? Oh. I'd already started clearing out your cabin.",
      when: m => m.flag('done:birthday'),
    },
  ],
}
