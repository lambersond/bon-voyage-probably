import { NOT_TODAY } from './constants'
import type { ErrandDef } from './types'

/** Errands that somebody on the first deck has for whoever dares to go down. */
export const ERRANDS_ABOVE: Record<string, ErrandDef> = {
  plate: {
    deck: 11,
    label: "The chef's lunch",
    call: 'My lunch is down on deck 11. I never eat what we serve up here. I know the chef.',
    notice:
      'THE CHEF HAS NOT EATEN HERE TODAY: Do not read anything into this.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'cook',
        pages: [
          'The crew cook keeps a plate of lunch for me, down on deck 11. They use salt down there. And vegetables.',
          "Would you get it for me? If the guests saw me enjoying my food, they'd ask questions.",
        ],
        answers: [
          {
            label: 'Go get the plate',
            hint: 'The crew gets suspicious below deck 10',
            reply: [
              "Take the stairs. If anybody asks, you're lost. You've got the face for it.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'messcook',
        todo: "Get the chef's plate from {who}",
        pages: [
          'For the chef? The poor thing came down here once and asked me what that smell was. It was food.',
          'Here. Keep it level.',
        ],
        answers: [
          {
            label: 'Take the covered plate',
            hint: "It's heavy, in a good way",
            gets: 'plate',
            reply: [
              'If the chef asks, the white stuff is called salt. Say it slowly.',
            ],
          },
        ],
      },
      {
        npc: 'cook',
        todo: 'Take the covered plate up to {who}',
        pages: ['Do I smell an onion? A real one?'],
        answers: [
          {
            label: 'Give the chef the covered plate',
            hint: "It's still warm",
            gives: 'plate',
            reply: [
              "Real food. I'll eat it behind the fridge. If the guests see it, they'll all want some.",
              'Here, take this. I never eat my own cooking, so I save a fortune on stomach pills.',
            ],
          },
        ],
      },
    ],
  },

  manual: {
    deck: 11,
    label: 'The towel manual',
    call: 'I can only fold swans. The book with the other towel animals is on deck 11.',
    notice:
      'LOCKED IN A CABIN: One towel manual. Until we get it out, every towel animal will be a swan. Please act surprised.',
    friendsAfter: 2,
    thing: { prop: 'locker', room: 'bunks', isLocked: true },
    steps: [
      {
        npc: 'steward',
        pages: [
          "I've folded nine towel swans today. Two of them were supposed to be monkeys. I need my manual.",
          "It's locked in my cabin on deck 11, and so is my key. This fork opens the door. I'd go, but I'm in the middle of a swan.",
        ],
        answers: [
          {
            label: 'Take the fork',
            hint: 'The crew gets suspicious below deck 10',
            gets: 'fork',
            reply: [
              'Listen to each pin in the lock before you push it. Pins are like guests. Every one has a different complaint.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the towel manual in the locker {where}',
        locked: 'The bent fork opens the door. The manual is {where}',
        pages: [
          'TOWELS: A GUIDE. Page one is the swan. The pages with the other animals are ripped out. From the inside.',
          'One sentence is underlined: NEVER FOLD TWO ANIMALS THAT CAN SEE EACH OTHER.',
        ],
        answers: [
          {
            label: 'Take the towel manual',
            hint: 'Hold it shut',
            gets: 'manual',
            reply: [
              'The book is warm. Something inside it rolls over and goes back to sleep.',
            ],
          },
        ],
      },
      {
        npc: 'steward',
        todo: 'Take the towel manual up to {who}',
        pages: ['You found it! Hand it over. Slowly. The swans are watching.'],
        answers: [
          {
            label: 'Give the steward the towel manual',
            hint: 'With both hands',
            gives: 'manual',
            reply: [
              "There's only the swan in this book. So who folded the monkey behind you? No. Don't turn around.",
              'Here, take this. And be nice to the swan in your cabin. Swans talk.',
            ],
          },
        ],
      },
    ],
  },

  paris: {
    deck: 12,
    label: 'A diploma from Paris',
    call: 'My diploma is still in Paris. I left in a hurry.',
    notice:
      'LOST: One diploma, in Paris. The owner can cook, and would like to prove it.',
    friendsAfter: 2,
    thing: {
      prop: 'shelf',
      room: 'stores',
      name: 'Paris',
      sign: 'Locked. The sign says PARIS. Under it, somebody wrote WISH YOU WERE HERE.',
      isLocked: true,
    },
    steps: [
      {
        npc: 'cook',
        pages: [
          'I trained in Paris. Paris is a storeroom on deck 12. The door locked behind me.',
          'I went in as a waiter. Forty minutes later, I came out as a chef. I had a lot of time to think.',
          "My diploma is still in there. Could you go get it? The door's locked, but this fork opens it.",
        ],
        answers: [
          {
            label: 'Take the fork',
            hint: 'The crew gets suspicious below deck 10',
            gets: 'fork',
            reply: [
              "Don't rush the lock. Listen to each pin. It's like taking egg orders: every one is different.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the diploma on the shelves {where}',
        locked: 'The bent fork opens the door. The diploma is {where}',
        pages: [
          'Flour, up to the ceiling. There are forty scratches in the wall, one for each minute.',
          'Next to the last scratch hangs an empty flour bag. It says DIPLOMA, in gravy.',
        ],
        answers: [
          {
            label: 'Take the diploma',
            hint: 'Signed by the person who let the chef out',
            gets: 'diploma',
            reply: [
              'It says the chef survived forty minutes in Paris. With honors.',
            ],
          },
        ],
      },
      {
        npc: 'cook',
        todo: 'Take the diploma up to {who}',
        pages: [
          "You've been to Paris! Is it still dark in there? How's the flour?",
        ],
        answers: [
          {
            label: 'Give the chef the diploma',
            hint: 'Hold it by the dry corner',
            gives: 'diploma',
            health: 12,
            reply: [
              "It's going right over the stove. If anybody asks, I trained in Paris. It's not even a lie.",
              "Sit down and eat, it's on me. No, not from the buffet. That's for the guests. And take this, too.",
            ],
          },
        ],
      },
    ],
  },

  form: {
    deck: 12,
    label: 'One guest too many',
    call: "I count the guests every morning. Since March, there's been one too many.",
    notice:
      'TO THE GUEST WHO IS NOT ON THE LIST: Please come and sign that you are not here.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'muster',
        pages: [
          "There's one more guest on this ship than on my list. Luckily, there's a form for that. Form 12-B, Proof of Absence.",
          "Find that guest, and have them sign that they're not here. Nobody's ever seen them. Try deck 12.",
        ],
        answers: [
          {
            label: 'Take the form',
            hint: 'The crew gets suspicious below deck 10',
            gets: 'form',
            reply: [
              "Block letters, please. And if nobody's there, have them sign it anyway.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'stowaway',
        todo: "Find the guest who isn't there, {where}",
        pages: [
          "You can't see me. I'm not here. Wait, is that a form from the muster officer?",
        ],
        answers: [
          {
            label: 'Give Gil the form',
            hint: "There's even a box for the date of arrival",
            gives: 'form',
            reply: [
              "Proof that I'm not here! In writing! I've wanted that for months.",
              "I'll sign it and send it up with the towels. Take this. It fell out of a suitcase.",
            ],
          },
        ],
      },
    ],
  },

  applause: {
    deck: 14,
    label: 'Applause from the wall',
    call: "Somebody claps after every song. It isn't the audience. We checked the audience.",
    notice:
      'WANTED: The person who claps inside the wall during our show. You are not in trouble. We just want to know what you liked.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'band',
        pages: [
          "After every song, clapping comes out of the pipe behind the drums. It's always the same person, and they sound like they mean it.",
          "Could you find out who it is? And ask if they'd like a seat. We have plenty of empty ones.",
        ],
        answers: [
          {
            label: 'Follow the pipe',
            hint: 'It goes down to deck 14. The crew gets suspicious fast there',
            reply: [
              "If they ask for one more song, say no, but be nice. We only know nine. Nobody's ever wanted a tenth.",
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'engineer',
        todo: "Find out who's clapping. The pipe ends {where}",
        pages: [
          "The clapping? That's me. When the band stops playing, the engine stops running. So I clap until they start again.",
          "We've crossed a whole ocean on encores. My hands are sore. Could you take over for a bit?",
        ],
        answers: [
          {
            label: 'Clap for a while',
            hint: '5 minutes. The ship needs it',
            minutes: 5,
            flag: 'clapped',
            reply: [
              "Louder. There, the engine's picking up speed. You have the hands of an engineer.",
            ],
            sight:
              'The clapping goes up the pipe. Far above you, a trumpet player takes a bow.',
          },
          {
            label: 'Keep your hands in your pockets',
            hint: 'You found out what you came for',
            reply: [
              'No? Then tell the band to play something long. And to play all of it.',
            ],
          },
        ],
      },
      {
        npc: 'band',
        todo: 'Report back on the clapping to {who}',
        pages: ['Well? Who is it? Is it a critic?'],
        answers: [
          {
            label: "Say there's a fan down there",
            hint: "It's almost true",
            flag: 'fan',
            reply: [
              'A fan? In an engine room? They must have dozens of those.',
              "Oh. That kind of fan. We've never had one of those. Here, take this. Today we feel rich.",
            ],
          },
          {
            label: 'Say the engine runs on their music',
            hint: "They'll never dare to stop again",
            reply: [
              "If we stop, the ship stops? So that's why nobody ever told us to stop.",
              "We keep this whole ship moving, and they pay us in soup? Here, take what's in the swear jar. It'll be full again in a minute.",
            ],
          },
        ],
      },
    ],
  },

  birthday: {
    deck: 14,
    label: "The engineer's birthday",
    call: 'Can you keep a secret? The chief engineer turns 50 today.',
    notice:
      'HAPPY BIRTHDAY to the chief engineer, who never comes up here to read this. Could somebody go down to the engine room and say it?',
    friendsAfter: 2,
    steps: [
      {
        npc: 'steward',
        pages: [
          'Everybody signed a card for the chief engineer, who turns 50 today. Nobody wants to take it down there.',
          "Would you take it down to deck 14? Guests aren't allowed there, so it'll be a real surprise.",
        ],
        answers: [
          {
            label: 'Take the card',
            hint: 'Deck 14 is the bottom. The crew gets suspicious fast there',
            gets: 'card',
            reply: ["Don't sing down there. The boilers join in."],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'engineer',
        todo: 'Take the birthday card down to {who}',
        pages: [
          "It's my birthday. Nobody's said a word. I can hear them not saying it.",
        ],
        answers: [
          {
            label: 'Give the engineer the birthday card',
            hint: 'It says 50 in very loud glitter',
            gives: 'card',
            reply: [
              'Fifty. The engines are fifty-two. Nobody ever brings THEM a card.',
              "There's money in here, but what would I buy on deck 14? You take it. I'll keep the envelope. It's so clean.",
            ],
          },
        ],
      },
    ],
  },

  judy: {
    deck: 14,
    label: 'A wife who turns left',
    call: 'Have you seen my wife? She went to look for me, and I was right here. Several times.',
    notice: 'LOST: One wife. Answers to Judy. Always turns left.',
    friendsAfter: 2,
    wake: "Trudy looks at the clean towel. That's what she went out for! It all comes back to her. She's cured, and lost again.",
    steps: [
      {
        npc: 'lost',
        pages: [
          "On day one, I went to get a towel. My wife Judy went looking for me, down where the towels come from. Now we're both lost.",
          "We both always turn left, so we never meet. Could you find her and tell her I'm standing still?",
        ],
        answers: [
          {
            label: 'Look for Judy',
            hint: 'Towels come from deck 14. The crew gets suspicious fast there',
            reply: ["I'll be right here. Or a little to the left."],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'judy',
        todo: 'Find Judy {where}. She went there to look for Trudy',
        pages: [
          "Trudy's standing still? She never stands still. In our wedding photos, she's a blur.",
          "Good. Then tell her I'm standing still, too.",
        ],
        answers: [
          {
            label: 'Say one of them has to move',
            hint: "If they both wait, they'll wait forever",
            gets: 'cleanTowel',
            reply: [
              'Then it had better be me. Tell her five to midnight, at the stairs. And she has to stand still. STILL.',
              "And give her this towel. It's what she went out for on day one.",
            ],
          },
          {
            label: 'Just pass the message along',
            hint: "It's not your marriage",
            gets: 'cleanTowel',
            reply: [
              "Good. Then we'll both stand still, at five to midnight, at the stairs. And give her this towel. She went out for it on day one.",
            ],
          },
        ],
      },
      {
        npc: 'lost',
        todo: 'Take the clean towel up to {who}',
        pages: ['You found Judy? How is she? Still turning left?'],
        answers: [
          {
            label: 'Give her the clean towel',
            hint: 'Still warm from the dryer',
            gives: 'cleanTowel',
            reply: [
              "A towel! That's all I went out for. Now I can finally go back to my cabin. Which way is it?",
              "Five to midnight, at the stairs? It's a date. I'll stand very still. Take this. I was saving it for a map.",
            ],
          },
        ],
      },
    ],
  },
}
