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
  ],
  cook: [
    { text: 'Everything is fresh. Fresh is a feeling.' },
    { text: 'The soup of the day is yesterday. It is very good.' },
    {
      text: 'Wash your hands before the tongs. I do not say this for the tongs.',
    },
    { text: 'I trained in Paris. Paris is a storeroom on this deck.' },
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
  ],
  security: [
    { text: 'We are Guest Relations. We relate to guests. At length.' },
    { text: 'You are not in trouble. That is a different form.' },
    { text: 'This area is crew only. I am only going to say it kindly once.' },
    { text: 'I am not writing. My hand is resting. In sentences.' },
    {
      text: 'We have a file on you now. It is mostly question marks.',
      when: m => m.suspicion >= 30,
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
      when: m => m.flag('evidence'),
    },
    {
      text: 'In the dark, all guests are equally suspicious. It is restful.',
      when: m => m.dark,
    },
    {
      text: 'Spotless record. Suspicious, in its way.',
      when: m => m.suspicion === 0 && m.clock > timeAt(12),
    },
  ],
  steward: [
    { text: 'I folded your towel into a swan. Please do not name it.' },
    { text: 'If you need anything, I will be here, needing things also.' },
    { text: 'The crew doors are for crew. The clue is in the paint.' },
    { text: 'I have mopped this ship end to end. It is winning.' },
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
  ],
}
