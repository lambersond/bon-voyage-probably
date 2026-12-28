import { NOT_TODAY } from './constants'
import type { ErrandDef } from './types'

/** However the player shows how it is done. */
const TRIED_ON_YOU =
  'Then they smile at you, with every tooth they have. Behind you, somebody drops a tray.'

const THE_BET = "Here, this is yours. My partner bet me $40 that you'd scream."

const A_GUEST_WHO_CAME =
  "Here. We get $40 for every guest who makes it to the laundry. You got there by yourself, so it's yours."

/** Errands of the crew, for guests who have come this far by themselves. */
export const ERRANDS_BELOW: Record<string, ErrandDef> = {
  smile: {
    deck: 11,
    label: 'Smiling, for beginners',
    call: "Can I ask you something? I smiled at you, and you didn't scream. That's rare.",
    notice:
      'TO THE PERSON WHO SMILES AT GUESTS ON THE STAIRS: Please stop. We are getting letters.',
    friendsAfter: 3,
    steps: [
      {
        npc: 'escort',
        pages: [
          'I smile at guests for a living. People tell me I use the wrong muscles.',
          'But nobody tells me which ones are right. You smile for free. Could you show me how?',
        ],
        answers: [
          {
            label: 'Smile back',
            hint: 'Slowly, so they can take notes',
            reply: [
              "Ah. It starts with the eyes. I've always started with the teeth.",
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the postcard',
            hint: "It's a picture of a ship",
            needs: 'postcard',
            reply: [
              "That's a ship. Ships don't smile. Oh, wait. There, at the front. What a lovely smile.",
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the brochure',
            hint: "It's damp, but everybody in it is smiling",
            needs: 'brochure',
            reply: [
              "Everyone in this brochure is smiling at a salad. So that's how it's done.",
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the photo',
            hint: "It's a picture of you",
            needs: 'photo',
            reply: [
              "That's you, getting on this ship. Your eyes are shut, and you're smiling. You're so brave.",
            ],
            sight: TRIED_ON_YOU,
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'messcook',
        todo: 'See how the new smile goes over with {who}',
        pages: [
          'Somebody just smiled at me. I thought it was a cramp, so I gave them some soup.',
          'Then they smiled at the soup, too. Now nobody wants the soup.',
        ],
        answers: [
          {
            label: "Say it's for work",
            hint: "It's true, in a way",
            reply: [
              'For work? Then tell them to think of something nice when they do it. Not work.',
            ],
          },
          {
            label: 'Ask what was wrong with the smile',
            hint: 'Quietly. The one with the smile is watching',
            reply: [
              "It all came out at once. Fewer teeth. That's all I ask. Fewer teeth.",
            ],
          },
        ],
      },
      {
        npc: 'escort',
        todo: "Take the cook's verdict back to {who}",
        pages: ['Well? You two were whispering. Was it the teeth?'],
        answers: [
          {
            label: "Say it's almost there",
            hint: "It isn't",
            reply: ["Almost! Nobody's ever said almost.", THE_BET],
          },
          {
            label: 'Say: fewer teeth',
            hint: 'A lot fewer',
            reply: [
              'Fewer teeth. All right. How many are you used to?',
              THE_BET,
            ],
          },
        ],
      },
    ],
  },

  gong: {
    deck: 11,
    label: 'Wake the night shift',
    call: "Shh. Hear that snoring? That's the night shift, hard at work.",
    notice: 'TO THE NIGHT SHIFT: Your shift was last night.',
    friendsAfter: 2,
    thing: { prop: 'bunk', room: 'bunks' },
    steps: [
      {
        npc: 'messcook',
        pages: [
          "The night shift slept through the night shift. Yelling doesn't help. They work next to an engine.",
          "Take the dinner gong to their bunks. They've never once been late for dinner.",
        ],
        answers: [
          {
            label: 'Take the gong',
            hint: "They're all asleep, right here on this deck",
            gets: 'gong',
            reply: [
              'Hit it once. Twice is a drill, and then we all have to get into a lifeboat.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Hit the gong at the bunks {where}',
        pages: [
          'A pile of blankets, snoring. The sign on it says NIGHT SHIFT. DO NOT DISTURB BEFORE DINNER.',
        ],
        answers: [
          {
            label: 'Hit the gong',
            hint: "1 minute. They'll hear it all the way up on the bridge",
            minutes: 1,
            reply: [
              'The blankets sit up, say AYE, and walk to work. Nobody takes the blankets off.',
            ],
          },
          { label: 'Let them sleep', stays: true },
        ],
      },
      {
        npc: 'messcook',
        todo: 'Take the gong back to {who}',
        pages: ['That was you? There are still waves in the soup.'],
        answers: [
          {
            label: 'Give back the gong',
            hint: "It's still humming",
            gives: 'gong',
            reply: [
              "Thank you. Never do that again. The captain just called to ask what's for dinner.",
              "Here. This is from the day shift. They've been up since yesterday.",
            ],
          },
        ],
      },
    ],
  },

  coffee: {
    deck: 12,
    label: 'Coffee for the crew',
    call: "We're out of coffee. The day shift has started saying what it really thinks.",
    notice:
      'COFFEE: There is none. Please do not talk to anybody until there is.',
    friendsAfter: 2,
    thing: { prop: 'shelf', room: 'stores' },
    steps: [
      {
        npc: 'messcook',
        pages: [
          "That was the last pot of coffee. There's one more sack, in a storeroom down on deck 12.",
          "I'd get it myself, but I can't leave the soup. It boils over out of spite. Would you go?",
        ],
        answers: [
          {
            label: 'Go get the coffee',
            hint: 'One deck deeper. The crew gets suspicious faster there',
            reply: [
              "Don't take the sack that says DECAF. We did that once. There was a meeting.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the sack of coffee on the shelves {where}',
        pages: [
          'One sack says CREW COFFEE. The one next to it says GUEST COFFEE. Under that: MAY CONTAIN COFFEE.',
        ],
        answers: [
          {
            label: 'Take the crew coffee',
            hint: 'With a sack on your back, you look like you work here',
            gets: 'coffee',
            reply: [
              'Nobody looks at a person carrying a heavy sack. They all look away, in case you ask for help.',
            ],
          },
        ],
      },
      {
        npc: 'messcook',
        todo: 'Take the sack of coffee up to {who}',
        pages: [
          "Is that the coffee? Put it down gently. That's everybody's good mood in there.",
        ],
        answers: [
          {
            label: 'Give the cook the sack of coffee',
            hint: 'The crew has started putting milk and sugar in the soup',
            gives: 'coffee',
            reply: [
              'Good. In ten minutes, the crew can smile again. We were down to one smile for the whole ship.',
              'And take this, from the coffee fund. We never ran out of money. Just coffee.',
            ],
          },
        ],
      },
    ],
  },

  count: {
    deck: 12,
    label: 'Twelve barrels of mustard',
    call: "Can you count? I don't trust my numbers today. Or my mustard.",
    notice:
      'MUSTARD: We have eleven barrels. If you know of any others, tell Inventory. No questions asked.',
    friendsAfter: 3,
    thing: { prop: 'barrel', room: 'stores' },
    steps: [
      {
        npc: 'storekeeper',
        pages: [
          'On Monday, I had eleven barrels of mustard. On Tuesday, I had twelve. Nobody delivers mustard in the middle of the ocean.',
          "I can't count them again. Last time, one of them looked back. Would you do it?",
        ],
        answers: [
          {
            label: 'Go count the mustard',
            hint: "It's in a storeroom on this deck",
            reply: [
              'Count slowly, please. And don\'t come back and tell me "about twelve." There is no "about" in mustard.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Count the barrels of mustard {where}',
        prompt: 'Count the barrels',
        pages: [
          'You count eleven barrels of mustard. Then you get to the twelfth. The twelfth is wearing shoes.',
          '"Say twelve," says the barrel.',
        ],
        answers: [
          {
            label: 'Nod at the barrel',
            hint: 'It seems to know what it wants',
            reply: [
              '"Thank you," says the barrel, and goes back to holding its breath.',
            ],
          },
          {
            label: 'Count again',
            hint: "1 minute. It'll be twelve again",
            minutes: 1,
            stays: true,
            reply: [
              'Eleven barrels, and two shoes. "Twelve," says the barrel, a little louder.',
            ],
          },
        ],
      },
      {
        npc: 'storekeeper',
        todo: 'Report your count to {who}',
        pages: ['Well? How many are there?'],
        answers: [
          {
            label: 'Say: twelve',
            hint: "It's what the barrel would want",
            flag: 'twelve',
            reply: [
              "Twelve. So I was right on Tuesday. I'll write it down before it changes again.",
              "Here. That's for being sure. I haven't been sure of anything since Monday.",
            ],
          },
          {
            label: 'Say: eleven, and two shoes',
            hint: "It's what you saw",
            reply: [
              "Shoes? I'll put them under S. Anything on my list is allowed to be here.",
              "Here. That's for the shoes. I pay for everything that shows up in my storeroom.",
            ],
          },
        ],
      },
    ],
  },

  part: {
    deck: 14,
    label: 'One part left over',
    call: 'Hey, you. Does this look like it belongs to something important?',
    notice:
      'FOUND: One part. It came out of the ship. The ship seems fine without it. So far.',
    friendsAfter: 2,
    thing: { prop: 'controls', room: 'control' },
    steps: [
      {
        npc: 'mechanic',
        pages: [
          "I took the ship apart and put it back together. Now there's one part left over.",
          "The ship still runs without it. That's what worries me. Could you find out where it goes?",
        ],
        answers: [
          {
            label: 'Take the part',
            hint: 'Something farther down must be missing it',
            gets: 'leftover',
            reply: [
              "Try the control room on deck 14. If one light goes out, that's good. If they all go out, come back.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the spot for the leftover part, {where}',
        pages: [
          "A red light says NO BRAKES. It's been on since the maiden voyage. Somebody has hung a hat on it.",
          'Under the hat is a hole, exactly the shape of your part.',
        ],
        answers: [
          {
            label: 'Put the part in',
            hint: '5 minutes',
            minutes: 5,
            gives: 'leftover',
            reply: [
              'It fits. The light goes out. Under your feet, something huge goes CLUNK for the first time in its life.',
              '"Brakes?" says a pipe on the wall. It\'s {mechanic}. "We have brakes? Don\'t tell the bridge. They\'ll want to try them."',
              'Then $40 comes down the pipe, rolled up and covered in soot.',
            ],
          },
          { label: 'Put the hat back', stays: true },
        ],
      },
    ],
  },

  switch: {
    deck: 14,
    label: 'The mystery switch',
    call: "There's a switch here, and nobody knows what it does. It keeps me up at night.",
    notice:
      'THE SWITCH WITHOUT A LABEL: Does anybody know what it does? Do not try it. Just tell me.',
    friendsAfter: 2,
    thing: { prop: 'controls', room: 'control' },
    steps: [
      {
        npc: 'engineer',
        pages: [
          "There are forty switches in the control room, and only thirty-nine labels. I haven't slept well in nine years.",
          "Would you flip the one without a label? I'll stay here and listen. If it gets quiet, run.",
        ],
        answers: [
          {
            label: 'Go flip the switch',
            hint: 'The control room is on this deck',
            reply: ["Count to three first. I'd like to be sitting down."],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Flip the switch without a label {where}',
        pages: [
          'There it is. Somebody put tape over it. Then somebody put tape over the tape.',
        ],
        answers: [
          {
            label: 'Flip the switch',
            hint: '1 minute. Nobody knows what it does',
            minutes: 1,
            flag: 'quiet',
            reply: [
              'Click. Nothing happens. Then, far above, the music stops. For the first time all day, people can hear the sea.',
            ],
          },
          { label: 'Leave it be', stays: true },
        ],
      },
      {
        npc: 'engineer',
        todo: 'Bring the news to {who}',
        pages: [
          "I heard it. Something stopped, and it wasn't my engines. What was it?",
        ],
        answers: [
          {
            label: 'Say it was the music',
            hint: 'Every speaker on the ship went quiet',
            reply: [
              'So THAT was the music. Should I turn it back on? No. Give people a day to think.',
              "Here. I was saving up for a sleep doctor. I won't need one now.",
            ],
          },
          {
            label: 'Say nobody misses the music',
            hint: 'They will, as soon as they hear each other chew',
            reply: [
              'It was only the music? And nobody misses it? Nine years! I could have been asleep this whole time.',
              "Here. This was for a sleep doctor. I'll just go to bed instead.",
            ],
          },
        ],
      },
    ],
  },

  invite: {
    deck: 14,
    label: 'Guests for the laundry',
    call: "You're a guest, right? Then tell me something. Why does nobody ever stay?",
    notice:
      'FROM THE LAUNDRY, AGAIN: Does anybody know a guest who would stay for a cookie?',
    friendsAfter: 2,
    steps: [
      {
        npc: 'launderer',
        pages: [
          'At night, two of the crew bring guests to my door. The guests pay them $75, just so they can leave. And I put out cookies!',
          "Nobody's ever had one. Maybe it's the invitation. The two from deck 11 do the inviting. Could you ask them how they do it?",
        ],
        answers: [
          {
            label: 'Ask the two from deck 11',
            hint: 'One of them is always in the crew mess',
            reply: [
              'Tell them about the cookies. I bake them in dryer four. They hardly taste like soap at all.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'escort',
        todo: 'Find out how guests get invited. Ask {who}',
        pages: [
          'How do we invite people? I hold the sack and smile. My partner says: Would you like to see the laundry?',
          'Then people pay us $75, or they scream. Hardly anybody ever goes inside. Is it something we said?',
        ],
        answers: [
          {
            label: 'Tell them to mention the cookies',
            hint: "People like to know what's in it for them",
            flag: 'cookies',
            reply: [
              'There are COOKIES? Eleven years on the job, and nobody told us there are cookies.',
              A_GUEST_WHO_CAME,
            ],
          },
          {
            label: 'Tell them to say please',
            hint: 'Saying please never hurt anybody',
            flag: 'please',
            reply: [
              "Would you like to see the laundry, PLEASE? Oh, that's good. I just got goose bumps.",
              A_GUEST_WHO_CAME,
            ],
          },
          {
            label: 'Tell them to leave the sack at home',
            hint: "It's about the size of a guest",
            flag: 'noSack',
            reply: [
              'The sack? It says LAUNDRY on it. We thought that would help.',
              A_GUEST_WHO_CAME,
            ],
          },
        ],
      },
    ],
  },
}
