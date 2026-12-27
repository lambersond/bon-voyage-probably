import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What is said on the decks below the main one, by role or character. */
export const BELOW_LINES: Record<string, readonly Line[]> = {
  porter: [
    { text: 'Your bags went up. Or down. It was one of the two.' },
    {
      text: 'I carry things to cabins, and then I carry them back. I call it a career.',
    },
    { text: 'People ask me for a room with a view. I show them the peephole.' },
    {
      text: 'The rope at the stairs is not to stop you. It is so that we can say there was a rope.',
    },
    {
      text: 'The bump moved every suitcase one cabin to the left. Nobody has complained. Some have thanked me.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I have delivered nine suitcases in the dark. I knew them by the smell.',
      when: m => m.dark,
    },
    {
      text: 'They asked me to describe you. I said tall. You are welcome.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'I used to knock with my hand. Since Code Red I knock with my foot.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'They do not take the stairs. I would stay down here a while. We have a carpet.',
      when: m => m.zombies > 0,
    },
    {
      text: 'It is longer on the way up than on the way down. Everybody finds that out at about midnight.',
      when: m => m.clock > timeAt(20),
    },
  ],
  sleeper: [
    {
      text: 'Shh. Do you hear that? No? Then it has stopped. It will go on when you leave.',
    },
    {
      text: 'I asked for a quiet cabin. They told me it was quiet. They had to shout.',
    },
    {
      text: 'I have slept eleven minutes since Sunday. They were very good minutes.',
    },
    { text: 'You walk on your heels. I knew that before I knew you.' },
    {
      text: 'Good morning. I was there for all of it.',
      when: m => m.clock < timeAt(10),
    },
    {
      text: 'Was that ice? It was the first thing all week that put me to sleep.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'No lights, no pumps, no hum. This is the best hour of my holiday. Whisper.',
      when: m => m.dark,
    },
    {
      text: 'I hear that they are quiet up there now, and content. Is there a form?',
      when: m => m.zombies > 0,
    },
    {
      text: 'If you go to bed at nine, I shall know. If you do not, I shall know that, too.',
      when: m => m.clock > timeAt(19),
    },
  ],
  window: [
    {
      text: 'I paid extra for the sea view. It is a very good photo of the sea.',
    },
    {
      text: 'The window does not open. I wrote to them about it. On the back of the window.',
    },
    { text: 'At night I turn the sea around. That way it gets dark.' },
    { text: 'The curtain is real. That is the part that hurts.' },
    {
      text: 'Ice, you say? In my window it is June.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'They say there was a wave. I kept a close eye on the sea. It did not move.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'My sea went out with the lights. A real one would not do that.',
      when: m => m.dark,
    },
    {
      text: 'Is that a postcard? With a sea on it? Do you know what a second window costs here?',
      when: m => m.carries('postcard'),
    },
    {
      text: 'They tell me that everybody up there loves the view now. I would like to try that.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Would you like to see the sunset? I hold a lamp behind it.',
      when: m => m.clock > timeAt(18),
    },
  ],
  messcook: [
    {
      text: 'Trevor! You have lost weight. And height.',
      when: m => m.carries('overalls'),
    },
    { text: 'You are a guest. I can tell. You saw the menu and you smiled.' },
    { text: 'You are thin for somebody who paid for a buffet. Sit down.' },
    { text: 'Down here it is called soup because it is soup.' },
    {
      text: 'I cook for two hundred, and they all come back. Nobody upstairs can say that.',
    },
    { text: 'That is the good salt. Upstairs they have a picture of it.' },
    {
      text: 'This pot has been going since the ship was launched. It has a bunk of its own.',
    },
    {
      text: 'No lights? I season by ear.',
      when: m => m.dark,
    },
    {
      text: 'The bump? It stirred the pot for me. First help I have had all week.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'Nobody down here is ill. We do not touch your tongs.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'They once sent me some shrimp. I sent it back up. With an escort.',
      when: m => m.due('dodgyShrimp') || m.seen('dodgyShrimp'),
    },
    {
      text: 'They asked about you at breakfast. I said that you were polite. I had to guess.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'Satisfied guests? From THAT kitchen? Something is very wrong.',
      when: m => m.zombies > 0,
    },
    {
      text: 'The chef sent the plate back. It has been licked. I am going to frame it.',
      when: m => m.flag('done:plate'),
    },
    {
      text: 'The night shift is awake. They have asked what day it is. We are drawing straws.',
      when: m => m.flag('done:gong'),
    },
    {
      text: 'They have had their coffee. Somebody said good morning, and meant it.',
      when: m => m.flag('done:coffee'),
    },
  ],
  deckhand: [
    {
      text: 'Trevor. You owe me a shift. You owe everybody a shift.',
      when: m => m.carries('overalls'),
    },
    { text: 'You are lost. I can tell. People who know the way walk slower.' },
    { text: 'There are two of us. The other one does the smiling.' },
    { text: 'We show people the laundry. It is not a hobby. There is a rota.' },
    { text: 'I carry things down. Nobody ever asks me to carry them up.' },
    {
      text: 'The trick with a heavy sack is to lift with the knees. And to say nothing.',
    },
    {
      text: 'There is no deck 13. Ask anybody. Then watch them count the stairs.',
    },
    {
      text: 'In the dark we do not have to smile. It is like a day off.',
      when: m => m.dark,
    },
    {
      text: 'You are the one from the photo! We have you down for tonight. Wear something warm.',
      when: m => m.suspicion >= 60,
    },
    {
      text: 'You have seen the laundry, and you came back? I will have to ask somebody.',
      when: m => m.flag('reviewed'),
    },
    {
      text: 'The ice scratched my paint. I am still waiting for a statement from the ice.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The wave washed the deck. I had washed it. Now it looks like I did a good job.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'Upstairs they follow us now. It takes the work out of it.',
      when: m => m.zombies > 0,
    },
    {
      text: 'We start at ten. Go to bed. I mean that kindly.',
      when: m => m.clock > timeAt(20),
    },
    {
      text: 'It is the new words. This morning they ran. Now they only walk fast.',
      when: m => m.flag('done:invite'),
    },
  ],
  escort: [
    {
      text: 'Trevor? But we showed you the laundry. In April. You look rested.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'The other one does the talking, and I do the smiling. We tried it the other way round. It was worse.',
    },
    {
      text: 'Yes, that is a sack. It is for laundry. We are going there anyway.',
    },
    {
      text: 'They find $75, or they find witnesses. Hardly anybody finds the laundry. It is quite far down.',
    },
    {
      text: 'All I do is walk next to people. You would be surprised what they confess.',
    },
    {
      text: 'Sit down. This is our break from guests. No, stay. We can have it together.',
    },
    {
      text: "You are down for eight o'clock. Wear good shoes. It is mostly stairs.",
      when: m => m.suspicion >= 60,
    },
    {
      text: 'You paid us to lose your file. It is in the second drawer, if you ever need it.',
      when: m => m.flag('bribed'),
    },
    {
      text: 'You shouted for witnesses, and they came. I was so pleased for you.',
      when: m => m.flag('shouted'),
    },
    {
      text: 'I am off when it is dark. Nobody can see who is smiling.',
      when: m => m.dark,
    },
    {
      text: 'We counted the guests after the ice. One more than before. Nobody wants to count again.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'They all smile with the wrong muscles now. For once it is not me.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Be in your cabin at midnight, please. I would hate to meet you at work.',
      when: m => m.clock > timeAt(21),
    },
    {
      text: 'I smiled at a woman on the stairs. She smiled back. I had to sit down for a while.',
      when: m => m.flag('done:smile'),
    },
    {
      text: 'We tried the new words on the porter, who came along at once. We had to take the porter back.',
      when: m => m.flag('done:invite'),
    },
  ],
  mechanic: [
    { text: 'I can mend anything that holds still.' },
    {
      text: 'Nice suit. I have mended it twice. Trevor was in it, both times.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'They send the right part in the wrong size. So I make the ship the wrong size. Here and there.',
    },
    { text: 'If it rattles, it is loose. If it stops rattling, it has gone.' },
    {
      text: 'All the locks aboard came out of one box. The box said TOYS. I sanded that off.',
    },
    {
      text: 'There is a plate over the dent. It is a dinner plate. It fits.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I was holding two wires. Now I do not know which one was which. Do not move.',
      when: m => m.dark,
    },
    {
      text: 'I never look at faces. I look at shoes. Yours will get you caught.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'FOR CHAIRS ONLY? Who does that to a good wrench?',
      when: m => m.carries('wrench'),
    },
    {
      text: 'You have tape! Put it away. They would only build a second ship.',
      when: m => m.carries('tape'),
    },
    {
      text: 'I had a look at one of the guests up there. It is not a parts problem.',
      when: m => m.zombies > 0,
    },
    {
      text: 'We have brakes. I have not slept since. What else do we have?',
      when: m => m.flag('done:part'),
    },
  ],
  storekeeper: [
    {
      text: 'One boiler suit, missing since May. One Trevor, missing since April.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'Everything in there is on my list. You are not on my list. You see the trouble.',
    },
    {
      text: 'If it is not on a shelf, it does not exist. If it is on two, I cannot sleep.',
    },
    {
      text: 'Mustard, eleven barrels. There was a discount. I do not want to talk about it.',
    },
    {
      text: 'We have four thousand napkins and one safety manual. The manual was the first to run out.',
    },
    {
      text: 'One iceberg, large. It was delivered to the wrong end, and nobody signed for it.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'I do not need a light. Third shelf, left hand, second tin. That was a mouse.',
      when: m => m.dark,
    },
    {
      text: 'Nobody has ordered anything since lunch. No refills, no complaints. I may count the napkins again.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I have a card on you. It is under U, for Unexpected.',
      when: m => m.suspicion >= 40,
    },
    {
      text: 'I take stock in the morning. In the afternoon I take it again, to see if it was true.',
      when: m => m.clock < timeAt(12),
    },
    {
      text: 'Twelve barrels. I look at the list, and I feel calm. Then I look at the barrels.',
      when: m => m.flag('done:count') && m.flag('twelve'),
    },
    {
      text: 'Eleven barrels, and one entry under S. The shoes have asked for a shelf.',
      when: m => m.flag('done:count') && !m.flag('twelve'),
    },
  ],
  stowaway: [
    {
      text: 'Trevor? I thought that I was the only one aboard who is not here.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'You did not see me, and I did not see you. All my friendships start like this.',
    },
    {
      text: 'I came for seven nights. That was in March. Nobody fetched me, so it must be included.',
    },
    { text: 'The trick is to look like luggage. If in doubt, have a tag.' },
    {
      text: 'They count the guests in every port. I am one too many, so they cross out somebody else.',
    },
    {
      text: 'So that was ice? In my corner it was mostly tins.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The lights are out. This is when I do my shopping.',
      when: m => m.dark,
    },
    {
      text: 'They talk about you down here. It used to be me. I do not miss it. I do, a little.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'I hear that nobody up there wants to go home any more. Beginners.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Go up before midnight. I was late once.',
      when: m => m.clock > timeAt(19),
    },
    {
      text: 'I have it in writing now. I am nowhere. I have never felt so at home.',
      when: m => m.flag('done:form'),
    },
  ],
  engineer: [
    {
      text: 'Trevor, you are early. That is how I know that you are not Trevor.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'She has two engines. One is tired and the other is bitter. I stand between them.',
    },
    { text: 'If it stops, do not worry. If it stops twice, hold my coat.' },
    {
      text: 'The wheel upstairs is not connected to anything. Do not tell the captain.',
    },
    { text: 'I can hear a loose screw from here. It is usually a guest.' },
    {
      text: 'On paper she does twenty-two knots. In water she does what she can.',
    },
    {
      text: 'A guest! Stand there. No, there. That part is hot. Every part is that part.',
      when: m => m.suspicion < 50,
    },
    {
      text: 'The captain has pressed something. The captain always presses something.',
      when: m => m.dark,
    },
    {
      text: 'We hit ice. I have put tape on it. From the inside.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The wave? I was upside down for a bit. It happens.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'Somebody turned the wheel today. We talked about it all through lunch. Nothing had happened.',
      when: m => m.flag('steered'),
    },
    {
      text: 'You are the guest from the file. I expected somebody taller. Hold this.',
      when: m => m.suspicion >= 50,
    },
    {
      text: 'Those things up there? They pay for the fuel as well. Let them be.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I have put the card where the fuel gauge was. It says more.',
      when: m => m.flag('done:birthday'),
    },
    {
      text: 'My hands are better. Yours was the best encore that we have had this year.',
      when: m => m.flag('done:applause') && m.flag('clapped'),
    },
    {
      text: 'Forty switches, forty labels. The last one says MUSIC. I look at it before I go to sleep.',
      when: m => m.flag('done:switch'),
    },
  ],
  launderer: [
    {
      text: "That is Trevor's suit. It has been looking for him.",
      when: m => m.carries('overalls'),
    },
    { text: 'Welcome to the laundry. People arrive so tense.' },
    { text: 'Nobody looks for anybody in here. It is the steam.' },
    { text: 'White things with white things. The rest is opinion.' },
    {
      text: 'Guests come down at night, with the two from deck 11. They never stay for tea.',
    },
    {
      text: 'There is always paper in the pockets. I have read this ship from cover to cover.',
    },
    {
      text: 'Your review is on the wall. I have ironed it.',
      when: m => m.flag('reviewed'),
    },
    {
      text: 'They asked me to keep a machine free tonight. A big one. For you, I think.',
      when: m => m.suspicion >= 60,
    },
    {
      text: 'The machines have stopped. Listen. That is what a towel sounds like.',
      when: m => m.dark,
    },
    {
      text: 'The animals? I only wash them. What they do upstairs is their business.',
      when: m => m.seen('towelAnimals'),
    },
    {
      text: 'If you turn green: forty degrees, and no spin.',
      when: m => m.bitten,
    },
    {
      text: 'I have washed the sea out of four hundred bathrobes. It is in the drum now. It wants out.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'They hand in nothing to wash. They wear the same thing every day, and they love it.',
      when: m => m.zombies > 0,
    },
    {
      text: 'We are open all night. That is when it gets busy.',
      when: m => m.clock > timeAt(20),
    },
    {
      text: 'The two from deck 11 came to see me. They had never been inside. I have had to bake again.',
      when: m => m.flag('done:invite'),
    },
  ],
  stoker: [
    { text: 'Every hot shower up there is me. It has never been in a review.' },
    {
      text: 'It is warm in here. It is warm in here in January. I have never owned a coat.',
    },
    {
      text: 'That gauge has been in the red since we left. So I painted some more red.',
    },
    {
      text: 'I talk to the boilers. They hiss. It is more than I got from my brother.',
    },
    {
      text: 'A boiler makes its own light, if you let it. Do not let it.',
      when: m => m.dark,
    },
    {
      text: 'The ice knocked. I said come in, please, it is so warm. It thought about it.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The pressure went up. Then all of us went up.',
      when: m => m.seen('rogueWave'),
    },
    {
      text: 'They need hot water up there, and they need soap. I can only do the one.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'Nobody has showered up there since lunch. They say that they are fine as they are.',
      when: m => m.zombies > 0,
    },
    {
      text: 'You are not crew. It is all right. I have not seen a face in here since spring.',
      when: m => m.suspicion < 60,
    },
  ],
  judy: [
    {
      text: 'I went to find my wife. I thought: where do towels come from? They gave me an apron.',
    },
    {
      text: 'I always turn left. So does she. I have drawn it. It is two circles.',
    },
    {
      text: 'We met in a revolving door. It took most of an afternoon.',
    },
    {
      text: 'I know that she is aboard. I have washed her pillowcase twice.',
    },
    {
      text: 'She will have found the buffet by now. Everybody who is lost finds the buffet.',
      when: m => m.clock > timeAt(15),
    },
    {
      text: 'I turned right once, in the dark. I met a wall. So that is what it is like.',
      when: m => m.dark,
    },
    {
      text: 'The whole ship turned right today. I felt it. So it can be done.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'If she is one of them, look for the one who walks in a circle.',
      when: m => m.zombies > 0,
    },
    {
      text: 'Midnight, at the stairs. We have never had a plan before. I have told all the washers.',
      when: m => m.flag('done:judy'),
    },
  ],
}
