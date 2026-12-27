import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What the crew says, by role. */
export const STAFF_LINES: Record<string, readonly Line[]> = {
  captain: [
    { text: 'You are on my bridge. I would like you to be on less of it.' },
    { text: 'People think I steer. Mostly I wave, and sign laminated things.' },
    { text: 'That button is the horn. That one is also the horn.' },
    { text: 'I have a hat for calm seas and a hat for the other thing.' },
    {
      text: 'We are exactly where we are. I had it checked.',
      when: m => m.clock < timeAt(12),
    },
    {
      text: [
        'Between us, the radar has gone a funny shade of ice.',
        'It is probably fine. Do you know where your muster station is?',
      ],
      when: m => m.due('iceberg'),
    },
    {
      text: 'We nudged some ice. The ice has been spoken to.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'A swell is due. I would stay off the open deck, were I you.',
      when: m => m.due('rogueWave'),
    },
    {
      text: 'I called that wave a ripple on purpose. Panic is a service charge.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'The lights? I pressed a new button. I am not proud.',
      when: m => m.dark,
    },
    {
      text: 'Guest Relations sent me your file. It has chapters.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'Someone steered my ship. The fingerprints are sunscreen.',
      when: m => m.flag('steered'),
    },
    {
      text: 'I count passengers, not pulses. The number is correct.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Head office had already ordered the trophy.',
      when: m => m.flag('spoiled'),
    },
    {
      text: 'There is a new pedal on my bridge. I am told that it is also the horn.',
      when: m => m.flag('done:part'),
    },
  ],
  cook: [
    { text: 'Everything is fresh. Fresh is a feeling.' },
    { text: 'The soup of the day is yesterday. It is very good.' },
    {
      text: 'Wash your hands before the tongs. I do not say this for the tongs.',
    },
    { text: 'My soup came second in a contest. It was a contest for paint.' },
    { text: 'Gravy is not a drink. I have had to make a sign.' },
    {
      text: 'The shrimp came aboard before I did. We do not make eye contact.',
      when: m => m.due('dodgyShrimp'),
    },
    {
      text: 'You sniffed my shrimp. In front of the other shrimp.',
      when: m => m.flag('sniffed'),
    },
    {
      text: 'You ate the shrimp? Hm. No, nothing. Sit near the door.',
      when: m => m.flag('shrimp'),
    },
    {
      text: 'Head office says it is not the food. Head office brings sandwiches.',
      when: m => m.outbreak >= 5,
    },
    {
      text: 'No power, no fridges. Tonight everything is a warm salad.',
      when: m => m.dark,
    },
    {
      text: 'We hit ice? Good. We were low.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Nobody ever asked for seconds before. I am not going to ask why.',
      when: m => m.zombies > 0,
    },
    {
      text: 'They were happy. And you had to show them the price.',
      when: m => m.flag('spoiled'),
    },
    {
      text: 'The diploma hangs over the stove. It is slowly turning back into gravy.',
      when: m => m.flag('done:paris'),
    },
    {
      text: 'That was a real onion. I have told nobody. I have told the other onions.',
      when: m => m.flag('done:plate'),
    },
  ],
  bartender: [
    { text: 'Water is four dollars. The glass is included. For now.' },
    { text: 'The Blue One is blue all the way through. So are you, after.' },
    { text: 'Tips go to a jar. The jar goes to head office.' },
    { text: 'People tell me their secrets. I sell them to trivia.' },
    { text: 'Alcohol dries you out. I am required to mumble that.' },
    {
      text: 'You look dry. I say that as a professional and as a menu.',
      when: m => m.clock > timeAt(11) && m.clock < timeAt(16),
    },
    {
      text: 'Guest Relations asked what you drink. I said fast.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'If you find any of that iceberg, bring me a lump. Trust me.',
      when: m => m.seen('iceberg') && !m.flag('iceDrink'),
    },
    {
      text: 'I poured one out for the lights. It was yours. Four dollars.',
      when: m => m.dark,
    },
    {
      text: 'They say spirits kill the bug. They do not. Soap does. Tragic.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'You look happy. I can fix that. What are you having?',
      when: m => m.bitten,
    },
    {
      text: 'They do not drink and they do not tip. I was against it from the start.',
      when: m => m.zombies > 0,
    },
  ],
  doctor: [
    { text: 'Drink water. That is most of medicine. The rest is billing.' },
    { text: 'Soap and a sink. The gel dispensers are mainly for morale.' },
    { text: 'I am a real doctor. It says so on the lanyard.' },
    { text: 'If it is under three days, we call it a quirk.' },
    {
      text: 'You are an interesting color. Not a paint color. A cheese color.',
      when: m => m.sick,
    },
    {
      text: 'We are at Code Red. It is a nice sign. They reuse it.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'I have run out of buckets. I have not run out of patients.',
      when: m => m.outbreak >= 8,
    },
    {
      text: 'You look battered. Did you read the waiver, or walk into it?',
      when: m => m.health < 45,
    },
    {
      text: 'The machines are off, but I can still tut by hand.',
      when: m => m.dark,
    },
    {
      text: 'Never go in the water after a wave. Or before. Or up on the rail.',
      when: m => m.seen('rogueWave') || m.due('railingSelfie'),
    },
    {
      text: 'Shrimp? I will fetch the good bucket. You will want it.',
      when: m => m.flag('shrimp'),
    },
    {
      text: 'Three guests came in to say they feel fine. I have isolated them.',
      when: m => m.due('zombies'),
    },
    {
      text: 'You look content. It is serious, but it is not expensive. Yet.',
      when: m => m.bitten,
    },
    {
      text: 'Medically, they have no pulse. Commercially, they are our best guests.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I told one what the treatment costs. He was cured before I could start.',
      when: m => m.zombies > 0,
    },
    {
      text: 'They all have a pulse again. It is very high.',
      when: m => m.flag('spoiled'),
    },
  ],
  muster: [
    { text: 'If the alarm goes, come here. Do not pack. People pack.' },
    { text: 'This whistle is for attracting attention. Mine, usually.' },
    { text: 'There is a life jacket in your wardrobe. It is not a costume.' },
    { text: 'The seats are bolted down. That should not worry you.' },
    {
      text: 'The briefing is this morning. Six people came last time. Six!',
      when: m => m.clock < timeAt(10),
    },
    {
      text: 'Forecast says ice. Learn the way here with your eyes shut.',
      when: m => m.due('iceberg'),
    },
    {
      text: 'You came when the bell rang. I have told my mother about you.',
      when: m => m.flag('mustered'),
    },
    {
      text: 'We have enough lifeboats now. They changed the rules, long ago.',
      when: m => m.seen('unsinkable'),
    },
    {
      text: 'Power is out, so I shall be shouting the safety video.',
      when: m => m.dark,
    },
    {
      text: 'After a wave like that, the deck is just a suggestion.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'I counted them. They all stood still for it. Best drill of my life.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I count the right number of guests now. I have counted again, for pleasure.',
      when: m => m.flag('done:form'),
    },
  ],
  band: [
    { text: 'We play until we are told to stop. Nobody has thought to.' },
    { text: 'Requests are ten dollars. Silence is forty.' },
    { text: 'My contract says "until the end." It does not say of what.' },
    { text: 'We know nine songs. One of them is tuning up.' },
    {
      text: 'The drummer fainted at lunch. It opened up the middle section.',
      when: m => m.outbreak >= 4,
    },
    {
      text: 'We felt the bump. We went up a key. It seemed only right.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Someone asked us to stop. It is not one of the nine songs.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'We do not need lights. We have not looked at the music since June.',
      when: m => m.dark,
    },
    {
      text: 'The wave took a music stand. It took the good one.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'Late set tonight. Anyone may sing. We cannot stress that enough.',
      when: m => m.clock > timeAt(17),
    },
    {
      text: 'They stay for the whole set. We have had to learn a tenth song.',
      when: m => m.zombies > 0,
    },
    {
      text: 'The solo is back. One man has cried already. He had ordered a trivia night.',
      when: m => m.flag('done:trumpet'),
    },
    {
      text: 'We have a fan in the engine room. All the loud ones are for the Chief now.',
      when: m => m.flag('done:applause') && m.flag('fan'),
    },
    {
      text: 'We cannot stop now. I told the drummer why. Nobody has put the sticks down since.',
      when: m => m.flag('done:applause') && !m.flag('fan'),
    },
    {
      text: 'The speakers are quiet. Now people have to listen to us. Neither side was ready.',
      when: m => m.flag('quiet'),
    },
  ],
  security: [
    { text: 'We are Guest Relations. We relate to guests. At length.' },
    { text: 'You are not in trouble. That is a different form.' },
    {
      text: 'Guests may go down to deck 10. I am only going to say it kindly once.',
    },
    { text: 'I am not writing. My hand is resting. In sentences.' },
    {
      text: 'We have a file on you now. It is mostly question marks.',
      when: m => m.suspicion >= 30,
    },
    {
      text: 'Nice suit. We have a photo of Trevor. It is blank.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'You have a memorable face. We printed it. For the staff room.',
      when: m => m.suspicion >= 60,
    },
    {
      text: 'The laundry is lovely at night. Very private. Very loud.',
      when: m => m.suspicion >= 80,
    },
    {
      text: 'You have seen no boxes. The boxes agree.',
      when: m => m.carries('names'),
    },
    {
      text: 'In the dark, all guests are equally suspicious. It is restful.',
      when: m => m.dark,
    },
    {
      text: 'Spotless record. Suspicious, in its way.',
      when: m => m.suspicion === 0 && m.clock > timeAt(12),
    },
    {
      text: 'Not one complaint since lunch. I have had to invent some.',
      when: m => m.zombies > 0,
    },
    {
      text: 'You have reviewed WHAT? We do not have a form for that. We are making one.',
      when: m => m.flag('reviewed'),
    },
    {
      text: 'You are handing out bills? To happy guests? That goes in the file.',
      when: m => m.flag('billed'),
    },
    {
      text: 'Nothing but complaints again. I feel like myself.',
      when: m => m.flag('spoiled'),
    },
  ],
  clerk: [
    { text: 'Everything here has the name of the ship on it. So you know.' },
    { text: 'The mugs are made by hand. I may not say whose.' },
    { text: 'That is the price with the discount. Nobody has seen the other.' },
    { text: 'No refunds. No exchanges. We do sighing on request.' },
    { text: 'You break it, you buy it. It breaks you, the same.' },
    {
      text: 'We took in four hundred ICEBERG mugs today. Nobody will say why.',
      when: m => m.due('iceberg'),
    },
    {
      text: 'New in: the dent, as a fridge magnet. We had them ready.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The till is out. I can still take your money. I have pockets.',
      when: m => m.dark,
    },
    {
      text: 'All of it has been wiped down. Not the stamps. Those you lick.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'We sell a mug with your face on it. Guest Relations ordered one.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'They do not come in here. They have seen the prices.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Happy guests buy nothing. Angry ones want proof. Welcome back.',
      when: m => m.flag('spoiled'),
    },
  ],
  steward: [
    { text: 'I folded your towel into a swan. Please do not name it.' },
    { text: 'If you need anything, I will be here, needing things also.' },
    { text: 'Below deck 10 it is crew only. The clue is in the smell.' },
    { text: 'I have mopped this ship end to end. It is winning.' },
    {
      text: 'Trevor? You are on the wrong deck. You are always on the wrong deck.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'Kindly be in your cabin by midnight. We tidy what is left out.',
      when: m => m.clock > timeAt(18),
    },
    {
      text: 'I only do one swan. If there are more, that was not me.',
      when: m => m.seen('towelAnimals'),
    },
    {
      text: 'Someone went off in the corridor. I use soap. I trust nothing.',
      when: m => m.seen('publicVomiting'),
    },
    {
      text: 'Was that you with the plant? The plant has been moved. It asked.',
      when: m => m.flag('plant'),
    },
    {
      text: 'I found ice in the pool. I have added a towel.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I know this ship in the dark. It is better. You see less.',
      when: m => m.dark,
    },
    {
      text: 'Tip jars help us forget faces. I am nearly out of forgetting.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'A guest thanked me this morning. I have told the doctor.',
      when: m => m.due('zombies'),
    },
    {
      text: 'They do not sleep, so I have no beds to make. Do not fix this.',
      when: m => m.zombies > 0,
    },
    {
      text: 'They will not follow you into the pool. The sign says to shower first.',
      when: m => m.zombies > 0,
    },
    {
      text: 'They leave you alone during a meal, a show or a nap. They take you for one of them.',
      when: m => m.zombies > 0,
    },
    {
      text: 'A guest shouted at me today. I nearly cried. It was lovely.',
      when: m => m.flag('spoiled'),
    },
    {
      text: 'I hear that I repaired something today. I was very good, they say.',
      when: m => m.flag('credited'),
    },
    {
      text: 'You went down there, and you came back? I had already started on your cabin.',
      when: m => m.flag('done:birthday'),
    },
  ],
}
