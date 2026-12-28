import { isCodeRed } from '../code-red'
import { timeAt } from '../time'
import type { Line } from './types'

/** What is said on the decks below the main one, by role or character. */
export const BELOW_LINES: Record<string, readonly Line[]> = {
  porter: [
    { text: 'Your bags went up. Or down. It was definitely one of those.' },
    {
      text: "I carry bags to the wrong cabin, and then I carry them back. That's called job security.",
    },
    {
      text: 'People down here always ask me for a room with a view. I show them the peephole in the door.',
    },
    {
      text: "The rope across the stairs isn't there to stop you. It's there so we can say there was a rope.",
    },
    {
      text: 'When we hit the iceberg, every suitcase slid one cabin to the left. So far, nobody wants to trade back.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "I've delivered nine suitcases in the dark. When the lights come back on, we'll all find out where.",
      when: m => m.dark,
    },
    {
      text: "Guest Relations asked me to describe you. I said seven feet tall, with a parrot. You're welcome.",
      when: m => m.suspicion >= 40,
    },
    {
      text: "Now that we're at Code Red, I'm not touching any doors. I knock with my foot. Everybody thinks it's the police.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "The happy guests don't take the stairs, so I'd stay down here a while. No windows, no biting. That's our new slogan.",
      when: m => m.zombies > 0,
    },
    {
      text: "The stairs are longer on the way up than on the way down. Most people find that out at about midnight. By then it's too late.",
      when: m => m.clock > timeAt(20),
    },
  ],
  sleeper: [
    {
      text: "Shh. Do you hear that hum? No? Then it stopped. It'll start again as soon as you leave.",
    },
    {
      text: 'I asked for a quiet cabin. "THIS ONE IS VERY QUIET!" they said. They had to shout.',
    },
    {
      text: "I've slept eleven minutes since Sunday. They were very good minutes.",
    },
    {
      text: "So you're the one with the loud feet. I've heard so much about you. All of it through the ceiling.",
    },
    {
      text: "Good morning. Last night somebody upstairs dropped a shoe. I've been waiting for the other one ever since.",
      when: m => m.clock < timeAt(10),
    },
    {
      text: 'We hit an iceberg? All I know is, everybody ran upstairs, it got quiet, and I slept like a baby.',
      when: m => m.seen('iceberg'),
    },
    {
      text: 'No lights, no pumps, no hum. This is the best hour of my whole vacation. Please whisper.',
      when: m => m.dark,
    },
    {
      text: 'The happy guests never sleep? Then they never snore, either. Could I get one as a neighbor?',
      when: m => m.zombies > 0,
    },
    {
      text: "If you go to bed at nine, I hear it. If you don't, I hear that, too.",
      when: m => m.clock > timeAt(19),
    },
  ],
  window: [
    {
      text: "I paid extra for an ocean view. It's a very good photo of the ocean.",
    },
    {
      text: "My window won't open, because it's a photo of the ocean. I complained, and the company sent me a photo of an open window.",
    },
    {
      text: "At night I turn my photo of the ocean around. The back is black, so it's very realistic.",
    },
    {
      text: "My window's a photo, but the curtain is real. I close it when I change. You never know who's out there.",
    },
    {
      text: "An iceberg? That's the nice thing about having a photo for a window. In mine, it's always June.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "They say a giant wave hit us. I was watching my ocean view the whole time, and it never moved. That's a quality photo.",
      when: m => m.afterWave,
    },
    {
      text: "When the lights went out, so did my photo of the ocean. The real one stays on. I'll give it that.",
      when: m => m.dark,
    },
    {
      text: 'Is that a postcard with the ocean on it? On this deck, that counts as a window. I paid extra for mine.',
      when: m => m.carries('postcard'),
    },
    {
      text: "I hear the happy guests can't stop raving about the view. Is their photo better than mine?",
      when: m => m.zombies > 0,
    },
    {
      text: 'Want to see the sunset? I hold a lamp in front of my photo of the ocean and lower it very slowly.',
      when: m => m.clock > timeAt(18),
    },
  ],
  messcook: [
    {
      text: "Trevor! You've lost weight. And height.",
      when: m => m.carries('overalls'),
    },
    {
      text: "I can tell you're a guest. You looked at that potato like it was an old friend.",
    },
    {
      text: 'You look awfully hungry for somebody who paid for a buffet. Sit down.',
    },
    { text: "Down here, we call it soup because it's soup." },
    {
      text: "I cook for two hundred people, and they all come back the next day. The chef upstairs can't say that.",
    },
    { text: "That's real salt. Upstairs they've only seen pictures of it." },
    {
      text: "This soup's been simmering since the ship was launched. Technically, it outranks the captain.",
    },
    {
      text: "The power's out, but the soup's still hot. Hold out your bowl, and yell if I miss.",
      when: m => m.dark,
    },
    {
      text: "That iceberg stirred the pot for me. First help I've had all week.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "Nobody down here is sick. We don't touch your buffet tongs.",
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: "The kitchen upstairs sent me some of its shrimp once, and I sent it back under guard. Don't eat it, and don't turn your back on it.",
      when: m => m.due('dodgyShrimp') || m.seen('dodgyShrimp'),
    },
    {
      text: 'Guest Relations asked about you at breakfast. I told them you were polite. I had to guess.',
      when: m => m.suspicion >= 50,
    },
    {
      text: "Satisfied guests? From THAT kitchen? Something's very wrong.",
      when: m => m.zombies > 0,
    },
    {
      text: "The chef sent the plate back. It's been licked clean. I'm going to frame it.",
      when: m => m.flag('done:plate'),
    },
    {
      text: "The night shift's up, and they want to know what day it is. We're drawing straws for who has to tell them.",
      when: m => m.flag('done:gong'),
    },
    {
      text: "The crew's had its coffee. Somebody just said good morning and meant it.",
      when: m => m.flag('done:coffee'),
    },
  ],
  deckhand: [
    {
      text: 'Trevor! Where have you been? You owe me a shift. You owe everybody a shift.',
      when: m => m.carries('overalls'),
    },
    { text: 'You must be lost. Nobody who works here walks that fast.' },
    {
      text: 'My partner and I show guests the laundry. I do the talking, my partner does the smiling. Guests prefer the talking.',
    },
    {
      text: "Showing guests the laundry isn't a hobby. It's a real job. There's a schedule, and we get dental.",
    },
    {
      text: "I carry things down to deck 14, and I've never had to carry anything back up. I asked why once, and they gave me a raise.",
    },
    {
      text: 'The trick with a heavy sack is to lift with your knees. And to keep your mouth shut.',
    },
    {
      text: "There's no deck 13. Ask anybody. Just don't ask why the stairs from 12 to 14 are so long.",
    },
    {
      text: 'The last time we took somebody to the laundry in the dark, it was the captain. Now we bring a flashlight.',
      when: m => m.dark,
    },
    {
      text: "You're the guest from the photo on our wall! You get the laundry tour tonight. No need to sign up. We did that for you.",
      when: m => m.suspicion >= 60,
    },
    {
      text: "You saw the laundry, and you came back? I'll have to ask somebody if that's allowed.",
      when: m => m.flag('reviewed'),
    },
    {
      text: "I painted that whole side of the ship. The iceberg scratched it and didn't even leave a note.",
      when: m => m.seen('iceberg'),
    },
    {
      text: 'That big wave scrubbed the whole deck clean. If anybody asks, I did it.',
      when: m => m.afterWave,
    },
    {
      text: "Usually we have to talk guests into seeing the laundry. The happy ones say yes before I'm done asking. Where's the skill in that?",
      when: m => m.zombies > 0,
    },
    {
      text: "At midnight, my partner and I start looking for guests who are still up. Be in your cabin by then. I'm telling you as a friend.",
      when: m => m.clock > timeAt(20),
    },
    {
      text: 'Your advice works. This morning, guests ran away from us. Now they just walk away fast.',
      when: m => m.flag('done:invite'),
    },
  ],
  escort: [
    {
      text: 'Trevor? But we showed you the laundry in April. Nobody comes back from that. You look well rested.',
      when: m => m.carries('overalls'),
    },
    {
      text: 'When we come for a guest, my partner talks and I smile. We tried it the other way around once. It was worse.',
    },
    {
      text: 'Everybody asks about the sack. It says LAUNDRY right on it. One size fits most.',
    },
    {
      text: "We hardly ever get a guest all the way to the laundry. They slip us $75, or they yell for witnesses. It's discouraging.",
    },
    {
      text: "All I do is walk next to people. You'd be surprised what they confess.",
    },
    {
      text: "We're on our break from guests. No, don't leave. Sit down. I bet you could use a break from guests, too.",
    },
    {
      text: "You're on our list for tonight. Wear good shoes. It's a lot of stairs to the laundry.",
      when: m => m.suspicion >= 60,
    },
    {
      text: "You paid us to lose your file. It's in the second drawer, if you ever need it.",
      when: m => m.flag('bribed'),
    },
    {
      text: 'You yelled for witnesses, and people actually came. I was so happy for you.',
      when: m => m.flag('shouted'),
    },
    {
      text: 'I smile at guests for a living. When the lights go out, I get to rest my face.',
      when: m => m.dark,
    },
    {
      text: "We counted the guests after the iceberg, and there's one more than before. Nobody wants to count again.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "Have you seen those happy guests smile? It's all teeth. For once, mine isn't the scariest smile on the ship.",
      when: m => m.zombies > 0,
    },
    {
      text: "I like you, so please be in your cabin by midnight. I'd hate to have to show you the laundry.",
      when: m => m.clock > timeAt(21),
    },
    {
      text: 'I tried the new smile on a woman on the stairs. She smiled BACK. I had to sit down for a while.',
      when: m => m.flag('done:smile'),
    },
    {
      text: 'We tried your new invitation on the porter, and it worked right away. We had to bring the porter back.',
      when: m => m.flag('done:invite'),
    },
  ],
  mechanic: [
    { text: 'I can fix anything that holds still.' },
    {
      text: "Nice jumpsuit. I've patched it twice. Trevor was in it both times.",
      when: m => m.carries('overalls'),
    },
    {
      text: 'The company sends me the right part in the wrong size. So I make the ship the wrong size to match.',
    },
    { text: "If it rattles, it's loose. If it stops rattling, it fell off." },
    {
      text: "Every lock on this ship came out of the same box. The box said TOYS. Don't tell anybody with a fork.",
    },
    {
      text: 'I put a plate over the dent from the iceberg. A dinner plate. It fits perfectly.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "I was holding two wires when the lights went out. Now I can't tell which is which. Don't move.",
      when: m => m.dark,
    },
    {
      text: "I never look at faces, only at shoes. Those are vacation shoes, and they'll get you caught.",
      when: m => m.suspicion >= 40,
    },
    {
      text: 'That wrench says FOR CHAIRS ONLY. Who does that to a good wrench?',
      when: m => m.carries('wrench'),
    },
    {
      text: "You've got tape? Hide it. If the company sees a whole roll, they'll build another ship out of it.",
      when: m => m.carries('tape'),
    },
    {
      text: 'I took a look at one of those happy guests. All the parts are there. Must be the wiring.',
      when: m => m.zombies > 0,
    },
    {
      text: "We have BRAKES? I've worked on this ship for years, and nobody told me. What's next, steering?",
      when: m => m.flag('done:part'),
    },
  ],
  storekeeper: [
    {
      text: 'One jumpsuit, missing since May. One Trevor, missing since April.',
      when: m => m.carries('overalls'),
    },
    {
      text: "Everything in the storeroom is on my list, and you're not. You see my problem.",
    },
    {
      text: "If it's not on a shelf, it doesn't exist. If it's on two shelves, I can't sleep.",
    },
    {
      text: "I ordered eleven barrels of mustard. There was a discount. I don't want to talk about it.",
    },
    {
      text: 'We sailed with four thousand napkins and one safety manual. Guess what we ran out of first.',
    },
    {
      text: 'One iceberg, large. Delivered to the wrong end of the ship. Nobody signed for it.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "I don't need a light. Third shelf, left side, second can. No, that was a mouse.",
      when: m => m.dark,
    },
    {
      text: "The happy guests eat and eat, but nobody's asked for a napkin since lunch. I don't want to know what they're using.",
      when: m => m.zombies > 0,
    },
    {
      text: "I made an index card for you. It's filed under U, for Unexpected.",
      when: m => m.suspicion >= 40,
    },
    {
      text: "I count everything in the morning. In the afternoon I count it again, to see if it's still true.",
      when: m => m.clock < timeAt(12),
    },
    {
      text: "Twelve barrels, just like you said. The list is perfect. I only wish one of the barrels hadn't sneezed.",
      when: m => m.flag('done:count') && m.flag('twelve'),
    },
    {
      text: 'Eleven barrels, and two shoes under S. The shoes are on my list now, so I have to look after them. They like soup.',
      when: m => m.flag('done:count') && !m.flag('twelve'),
    },
  ],
  stowaway: [
    {
      text: "Trevor? I thought I was the only one on this ship who isn't here.",
      when: m => m.carries('overalls'),
    },
    {
      text: "You didn't see me, and I didn't see you. All my friendships start like this.",
    },
    {
      text: "I came for seven nights, and that was in March. Nobody's told me to leave, so it must be included.",
    },
    {
      text: 'The trick to hiding on a ship is to look like luggage. I wear a tag, just in case.',
    },
    {
      text: "The crew counts the guests in every port. There's always one too many, so they cross somebody off the list. I'm not on it.",
    },
    {
      text: 'That was an iceberg? Where I was hiding, it was mostly falling cans.',
      when: m => m.seen('iceberg'),
    },
    {
      text: "The lights are out! That's when I do my grocery shopping. Do you need anything?",
      when: m => m.dark,
    },
    {
      text: "Everybody down here is talking about you. It used to be me. I don't miss it. Okay, maybe a little.",
      when: m => m.suspicion >= 50,
    },
    {
      text: "So the happy guests never want to go home again? Amateurs. I've been here since March.",
      when: m => m.zombies > 0,
    },
    {
      text: 'Get back to your cabin before midnight. I was late once, and now I live here.',
      when: m => m.clock > timeAt(19),
    },
    {
      text: "I have it in writing now. I'm officially not here. I've never felt so at home.",
      when: m => m.flag('done:form'),
    },
  ],
  engineer: [
    {
      text: "Trevor, you're early. That's how I know you're not Trevor.",
      when: m => m.carries('overalls'),
    },
    {
      text: "One of these engines is tired, and another one's bitter about it. I stand between them.",
    },
    {
      text: "If the engine stops, don't worry. If it stops twice, hold my coffee and stand back.",
    },
    {
      text: "The wheel on the bridge isn't connected to anything. Don't tell the captain.",
    },
    { text: "I can hear a loose screw from here. It's usually a guest." },
    {
      text: 'On paper, this ship does twenty-two knots. In the water, she does what she can.',
    },
    {
      text: "A guest! Stand over there. No, wait, that's hot. Over there. No, that's hot, too. Can you hover?",
      when: m => m.suspicion < 50,
    },
    {
      text: "The lights? The captain pressed something. The captain's always pressing something.",
      when: m => m.dark,
    },
    {
      text: "The iceberg left a crack, so I put some tape on the inside. Please don't lean on that wall.",
      when: m => m.seen('iceberg'),
    },
    {
      text: 'The wave? I was upside down for a while. So was my coffee. It happens.',
      when: m => m.afterWave,
    },
    {
      text: "Somebody turned the wheel on the bridge today. It isn't connected, so we all leaned to the left, to be polite.",
      when: m => m.flag('steered'),
    },
    {
      text: "You're the guest from the file? I expected somebody taller. Here, hold this.",
      when: m => m.suspicion >= 50,
    },
    {
      text: 'The guests with the green faces? Green or not, they paid for my fuel. Be nice to them.',
      when: m => m.zombies > 0,
    },
    {
      text: 'I hung the birthday card where the fuel gauge was. The gauge never had anything nice to say.',
      when: m => m.flag('done:birthday'),
    },
    {
      text: "My hands feel better already. That was the best clapping we've had down here all year.",
      when: m => m.flag('done:applause') && m.flag('clapped'),
    },
    {
      text: "Forty switches, and now forty labels. The last one says MUSIC. I'm going to sleep so well tonight.",
      when: m => m.flag('done:switch'),
    },
  ],
  launderer: [
    {
      text: "That's Trevor's jumpsuit. I washed it for him in April. He never got it dirty again.",
      when: m => m.carries('overalls'),
    },
    {
      text: "Welcome to the laundry. Everybody's so nervous when they get here. I can't imagine why.",
    },
    {
      text: 'With all this steam, nobody ever comes looking for people in here. You could hide in here all day.',
    },
    {
      text: 'No red socks in with the white towels. Everything else about laundry is just opinion.',
    },
    {
      text: 'The two from deck 11 bring guests down here at night. I always put out cookies, but nobody ever stays for one.',
    },
    {
      text: "People leave notes in their pockets. By now, I've read this whole ship, cover to cover.",
    },
    {
      text: 'Your review is up on the wall. I ironed it first.',
      when: m => m.flag('reviewed'),
    },
    {
      text: "The two from deck 11 want me to keep a machine free tonight. A big one. I think it's for you.",
      when: m => m.suspicion >= 60,
    },
    {
      text: "The machines have stopped. It's so quiet in here, you can hear the towels drip.",
      when: m => m.dark,
    },
    {
      text: 'The towel animals? I only wash them. What they do upstairs is their own business.',
      when: m => m.seen('towelAnimals'),
    },
    {
      text: "That green on your hand won't wash out. I've tried everything in here. But pay for something, anything, and it's gone in a second.",
      when: m => m.bitten,
    },
    {
      text: 'I washed the sea out of four hundred bathrobes and found a crab. He helps me fold now.',
      when: m => m.afterWave,
    },
    {
      text: "The happy guests never send me any laundry. They'd wear the same shirt forever, and love it.",
      when: m => m.zombies > 0,
    },
    {
      text: "We're open all night. That's when it gets busy.",
      when: m => m.clock > timeAt(20),
    },
    {
      text: "Thanks to you, the two from deck 11 invite guests so nicely now. I'm expecting a full house tonight, so I'm baking extra cookies.",
      when: m => m.flag('done:invite'),
    },
  ],
  stoker: [
    {
      text: 'Every hot shower upstairs is thanks to me. Not one review has ever mentioned it.',
    },
    {
      text: "It's warm in here. It's warm in here in January. I've never owned a coat.",
    },
    {
      text: 'That gauge has been in the red since we left. It ran out of red, so I painted some more.',
    },
    {
      text: "I talk to the boilers, and they hiss back. That's more than I ever got from my brother.",
    },
    {
      text: "A boiler will light up the whole room, if you let it. Don't let it.",
      when: m => m.dark,
    },
    {
      text: "I heard the iceberg knock, so I said come on in, it's nice and warm. Good thing it didn't.",
      when: m => m.seen('iceberg'),
    },
    {
      text: 'When that wave hit, the pressure went up. Then the boilers went up. Then I did. We came down in a different order.',
      when: m => m.afterWave,
    },
    {
      text: 'They need hot water and soap up there. I can do the hot water, but the soap is up to you.',
      when: m => isCodeRed(m.outbreak),
    },
    {
      text: 'The happy guests have stopped showering, so I had hot water left over. I made four hundred gallons of tea.',
      when: m => m.zombies > 0,
    },
    {
      text: "You're not crew, are you? That's all right. I haven't seen a face down here since spring.",
      when: m => m.suspicion < 60,
    },
  ],
  judy: [
    {
      text: 'My wife went to get a towel and never came back. I came down here to look for her, and they gave me an apron.',
    },
    {
      text: "My wife and I both always turn left. I drew a map of it once, and it's two circles that never touch.",
    },
    {
      text: 'I met my wife in a revolving door. It took most of an afternoon.',
    },
    {
      text: "I know my wife's still on this ship. I've washed her pillowcase twice.",
    },
    {
      text: "Everybody who's lost on this ship ends up at the buffet. By now, my wife must have been there twice.",
      when: m => m.clock > timeAt(15),
    },
    {
      text: 'Nobody can see me in the dark, so I tried turning right for once. I walked into a wall. Never again.',
      when: m => m.dark,
    },
    {
      text: "The whole ship turned right today, and then we hit an iceberg. I'm just saying. I always turn left.",
      when: m => m.seen('iceberg'),
    },
    {
      text: "If my wife's one of those happy guests, you can't miss her. She'll be the one walking in circles.",
      when: m => m.zombies > 0,
    },
    {
      text: "Five to midnight, at the stairs. My wife and I have never had a plan before. I've told all the washing machines.",
      when: m => m.flag('done:judy'),
    },
  ],
}
