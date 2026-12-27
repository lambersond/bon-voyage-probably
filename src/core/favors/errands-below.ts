import { NOT_TODAY } from './constants'
import type { ErrandDef } from './types'

/** However the player shows how it is done. */
const TRIED_ON_YOU =
  'You get it back at once, with all the teeth. Behind you, somebody drops a tray.'

const A_GUEST_WHO_STAYS =
  'Here, that is yours. We get $40 for every guest who does not scream.'

const A_GUEST_WHO_CAME =
  'Here. We get $40 for every guest who arrives there. You did. So that is yours.'

/** Errands of the crew, for guests who have come this far by themselves. */
export const ERRANDS_BELOW: Record<string, ErrandDef> = {
  smile: {
    deck: 11,
    label: 'Smiling, for beginners',
    call: 'Can I ask you something? You did not scream. I noticed that at once.',
    notice:
      'TO WHOEVER SMILES AT THE GUESTS ON THE STAIRS: Please stop. We have had letters.',
    friendsAfter: 3,
    steps: [
      {
        npc: 'escort',
        pages: [
          'I smile at guests for a living. They say that I use the wrong muscles.',
          'Nobody has ever told me which ones are right. You smile for nothing. Could you show me?',
        ],
        answers: [
          {
            label: 'Smile back',
            hint: 'Slowly. Somebody is taking notes',
            reply: [
              'Ah. It starts at the eyes. I have always started with the teeth.',
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the postcard',
            hint: 'It is of a ship',
            needs: 'postcard',
            reply: [
              'It is a ship. It has no ... oh. At the front. What a lovely smile.',
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the brochure',
            hint: 'It is damp, but they are happy',
            needs: 'brochure',
            reply: [
              'All of them are smiling at a salad. So that is how it is done.',
            ],
            sight: TRIED_ON_YOU,
          },
          {
            label: 'Show the photo',
            hint: 'It is of you',
            needs: 'photo',
            reply: ['That is you. Your eyes are shut. You look so brave.'],
            sight: TRIED_ON_YOU,
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'messcook',
        todo: 'Ask how that smile looks to {who}',
        pages: [
          'Somebody smiled at me just now. I took it for a cramp, and handed out soup.',
          'Then the soup got a smile, too. Now nobody wants the soup.',
        ],
        answers: [
          {
            label: 'Say that it is for work',
            hint: 'It is true, in a way',
            reply: [
              'Then think of something nice while you do it. And not of work.',
            ],
          },
          {
            label: 'Ask what was wrong with it',
            hint: 'Quietly. Somebody is looking over here',
            reply: [
              'It all came out at once. Fewer teeth. That is all: fewer teeth.',
            ],
          },
        ],
      },
      {
        npc: 'escort',
        todo: 'Pass on what the crew cook thinks to {who}',
        pages: ['Well? You two were whispering. Was it the teeth?'],
        answers: [
          {
            label: 'Say that it is nearly there',
            hint: 'It is not',
            reply: ['Nearly! Nobody has ever said nearly.', A_GUEST_WHO_STAYS],
          },
          {
            label: 'Say: fewer teeth',
            hint: 'Many fewer',
            reply: [
              'Fewer teeth. All right. How many are you used to?',
              A_GUEST_WHO_STAYS,
            ],
          },
        ],
      },
    ],
  },

  gong: {
    deck: 11,
    label: 'Wake the night shift',
    call: 'Shh. Do you hear that snoring? That is the night shift. It is at work.',
    notice: 'TO THE NIGHT SHIFT: It was last night.',
    friendsAfter: 2,
    thing: { prop: 'bunk', room: 'bunks' },
    steps: [
      {
        npc: 'messcook',
        pages: [
          'The night shift has slept through the night shift. Words do not help. They work next to an engine.',
          'Take the gong. They have never once been late for dinner.',
        ],
        answers: [
          {
            label: 'Take the gong',
            hint: 'They are asleep on this deck, all of them',
            gets: 'gong',
            reply: [
              'Once is enough. Twice is a drill, and then we all have to get into a boat.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Sound the gong at the bunks {where}',
        pages: [
          'A heap of blankets, snoring. A note on it says NIGHT SHIFT. Somebody has added a question mark.',
        ],
        answers: [
          {
            label: 'Sound the gong',
            hint: 'A minute. They will hear it on the bridge',
            minutes: 1,
            reply: [
              'The blankets sit up, say AYE, and walk to work. They are still blankets.',
            ],
          },
          { label: 'Let them sleep', stays: true },
        ],
      },
      {
        npc: 'messcook',
        todo: 'Take the gong back to {who}',
        pages: ['That was you? There are waves in the soup.'],
        answers: [
          {
            label: 'Give back the gong',
            hint: 'It is still humming',
            gives: 'gong',
            reply: [
              'Thank you. Never do it again. The bridge has asked who won.',
              'This is from the day shift. They have been up since yesterday.',
            ],
          },
        ],
      },
    ],
  },

  coffee: {
    deck: 12,
    label: 'Coffee for the crew',
    call: 'We are out of coffee. The day shift has started to say what it thinks.',
    notice:
      'COFFEE: There is none. Please do not talk to anybody until there is.',
    friendsAfter: 2,
    thing: { prop: 'shelf', room: 'stores' },
    steps: [
      {
        npc: 'messcook',
        pages: [
          'That was the last pot. There is one more sack, in the stores on deck 12.',
          'I cannot leave the pot alone. It sulks. Would you go?',
        ],
        answers: [
          {
            label: 'Fetch the sack',
            hint: 'One deck further down. They notice you sooner there',
            reply: [
              'Not the one that says DECAF. We had that once. There was a meeting.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the sack of coffee on the shelves {where}',
        pages: [
          'A sack that says CREW COFFEE. The one next to it says GUEST COFFEE. It is smaller, and somebody has added: SAND?',
        ],
        answers: [
          {
            label: 'Take the crew coffee',
            hint: 'With a sack on your back, you work here',
            gets: 'coffee',
            reply: [
              'Nobody looks at a person under a sack. They look away, in case you want help.',
            ],
          },
        ],
      },
      {
        npc: 'messcook',
        todo: 'Take the sack of coffee up to {who}',
        pages: ['Is that it? Put it down. Gently. That is the whole morning.'],
        answers: [
          {
            label: 'Give the sack of coffee',
            hint: 'They have started to look at the soup',
            gives: 'coffee',
            reply: [
              'Good. In ten minutes they can smile again. We were down to one smile for the whole ship.',
              'And that is the coffee money. It has been lonely.',
            ],
          },
        ],
      },
    ],
  },

  count: {
    deck: 12,
    label: 'Twelve barrels of mustard',
    call: 'Do you count? I do not trust my numbers today. Or my mustard.',
    notice:
      'MUSTARD: There are eleven barrels. If you know of any others, tell the stores. No questions.',
    friendsAfter: 3,
    thing: { prop: 'barrel', room: 'stores' },
    steps: [
      {
        npc: 'storekeeper',
        pages: [
          'On Monday there were eleven barrels of mustard. On Tuesday there were twelve. Nobody orders mustard on a Tuesday.',
          'I cannot count them again. They have started to look back. Would you?',
        ],
        answers: [
          {
            label: 'Go and count the mustard',
            hint: 'It is in the stores on this deck',
            reply: [
              'Slowly, please. And do not tell me that it is about right. Nothing is about right.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Count the barrels of mustard {where}',
        pages: [
          'You count eleven barrels of mustard. Then you count the twelfth. The twelfth has shoes.',
          '"Say twelve," says the barrel.',
        ],
        answers: [
          {
            label: 'Nod at the barrel',
            hint: 'It seems to know what it wants',
            reply: ['"Thank you," says the barrel. It holds its breath again.'],
          },
          {
            label: 'Count again',
            hint: 'A minute. It will be twelve again',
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
        todo: 'Say how many there are to {who}',
        pages: ['Well? How many are there?'],
        answers: [
          {
            label: 'Say: twelve',
            hint: 'It is what the barrel would say',
            flag: 'twelve',
            reply: [
              'Twelve. So I was right on Tuesday. I will write it down before it changes.',
              'Here. That is for being sure. I have not been sure since Monday.',
            ],
          },
          {
            label: 'Say: eleven, and two shoes',
            hint: 'It is what you saw',
            reply: [
              'Shoes? They go under S. Then they are on the list, and nobody can say anything.',
              'Here. That is for the shoes. I have to pay for whatever comes in.',
            ],
          },
        ],
      },
    ],
  },

  part: {
    deck: 14,
    label: 'One part left over',
    call: 'You there. Does this look as if it belongs to something?',
    notice:
      'FOUND: One part. It came out of the ship. The ship says that it is fine.',
    friendsAfter: 2,
    thing: { prop: 'controls', room: 'control' },
    steps: [
      {
        npc: 'mechanic',
        pages: [
          'I took the ship apart, and I put it together again. There is one part left over.',
          'It still runs. That is what worries me.',
        ],
        answers: [
          {
            label: 'Take the part',
            hint: 'Something further down must be missing it',
            gets: 'leftover',
            reply: [
              'Try the control room, on deck 14. If one light goes out, that is good. If all of them go out, come back.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find what the leftover part is missing from, {where}',
        pages: [
          'A red light says NO BRAKES. It has been on since the maiden voyage. Somebody has hung a hat on it.',
          'Under the hat is a hole. It has the shape of your part.',
        ],
        answers: [
          {
            label: 'Put the part in',
            hint: '5 minutes',
            minutes: 5,
            gives: 'leftover',
            reply: [
              'It fits. The light goes out. Below you, something very large says: oh.',
              '"Brakes?" says a pipe, with the voice of {mechanic}. "We have brakes? Do not tell the bridge. They will want to try them."',
              'Then $40 comes down the pipe, rolled up. It has soot on it.',
            ],
          },
          { label: 'Put the hat back', stays: true },
        ],
      },
    ],
  },

  switch: {
    deck: 14,
    label: 'The switch nobody knows',
    call: 'There is one switch here that nobody knows. It keeps me awake.',
    notice:
      'THE SWITCH WITHOUT A LABEL: Does anybody know what it does? Do not try it. Just tell me.',
    friendsAfter: 2,
    thing: { prop: 'controls', room: 'control' },
    steps: [
      {
        npc: 'engineer',
        pages: [
          'There are forty switches in the control room, and thirty-nine labels. I have not slept well in nine years.',
          'Would you flip it? I will stay here and listen. If it gets quiet, run.',
        ],
        answers: [
          {
            label: 'Go and flip it',
            hint: 'The control room is on this deck',
            reply: ['Count to three first. I would like to be sitting down.'],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Flip the switch without a label {where}',
        pages: [
          'There it is. Somebody has put tape over it, and a smaller piece of tape over the tape.',
        ],
        answers: [
          {
            label: 'Flip the switch',
            hint: 'A minute. Nobody knows what it does',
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
        todo: 'Say what has happened to {who}',
        pages: [
          'I heard it. Something has stopped, and it was not me. What was it?',
        ],
        answers: [
          {
            label: 'Say that it was the music',
            hint: 'The speakers. All of them',
            reply: [
              'So THAT was the music. Should I turn it back on? No. Give them a day to think.',
              'Here. I was saving that for a doctor.',
            ],
          },
          {
            label: 'Say that nobody has noticed',
            hint: 'They will, at dinner',
            reply: [
              'Nine years, and nobody notices. I could have slept.',
              'Here. I was saving that for a doctor.',
            ],
          },
        ],
      },
    ],
  },

  invite: {
    deck: 14,
    label: 'Guests for the laundry',
    call: 'You are a guest. May I ask you something? Why does nobody ever stay?',
    notice:
      'THE LAUNDRY asks again: does anybody know a guest who would stay for a cookie?',
    friendsAfter: 2,
    steps: [
      {
        npc: 'launderer',
        pages: [
          'Guests come as far as my door, at night. Then they find $75, and they go home. I put out cookies.',
          'Nobody has ever had one. Is it how they are invited? The two from deck 11 do that. Could you ask?',
        ],
        answers: [
          {
            label: 'Ask the two from deck 11',
            hint: 'One of them is always in the crew mess',
            reply: [
              'Take one for the way. I bake them in dryer four. They taste of soap, in a good way.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'escort',
        todo: 'Ask how they invite people to the laundry: {who}',
        pages: [
          'How we put it? I smile, and the other one says: would you like to see the laundry?',
          'Then they find $75, or they scream. We have never been inside ourselves. Is it the words?',
        ],
        answers: [
          {
            label: 'Tell them to mention the cookies',
            hint: 'People like to know what they get',
            flag: 'cookies',
            reply: [
              'There are COOKIES? Eleven years, and nobody has told us that there are cookies.',
              A_GUEST_WHO_CAME,
            ],
          },
          {
            label: 'Tell them to say please',
            hint: 'It has never hurt anybody',
            flag: 'please',
            reply: [
              'Would you like to see the laundry, PLEASE? Oh, that is good. I have goose bumps.',
              A_GUEST_WHO_CAME,
            ],
          },
          {
            label: 'Tell them to leave the sack at home',
            hint: 'People look at the sack',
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
