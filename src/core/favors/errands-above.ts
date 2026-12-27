import { NOT_TODAY } from './constants'
import type { ErrandDef } from './types'

/** Errands that somebody on the first deck has for whoever dares to go down. */
export const ERRANDS_ABOVE: Record<string, ErrandDef> = {
  plate: {
    deck: 11,
    label: "The chef's lunch",
    call: 'My lunch is on deck 11. I never eat up here. I know the cook.',
    notice:
      'THE CHEF HAS NOT EATEN HERE TODAY: Do not read anything into this.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'cook',
        pages: [
          'The crew cook keeps a plate for me, on deck 11. Down there they use salt.',
          'I cannot go myself. People would see me enjoy it.',
        ],
        answers: [
          {
            label: 'Fetch the plate',
            hint: 'Below deck 10 the crew will notice you',
            reply: [
              'Take the stairs. If anybody asks, you are lost. You have the face for it.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'messcook',
        todo: 'Fetch the plate from {who}',
        pages: [
          'For the chef? Came down once, and asked what that smell was. It was food.',
          'Here. Keep it level.',
        ],
        answers: [
          {
            label: 'Take the covered plate',
            hint: 'It is heavy, in a good way',
            gets: 'plate',
            reply: ['Say that the white stuff is salt. Say it slowly.'],
          },
        ],
      },
      {
        npc: 'cook',
        todo: 'Take the covered plate up to {who}',
        pages: ['Do I smell an onion? A real one?'],
        answers: [
          {
            label: 'Give the covered plate',
            hint: 'It is still warm',
            gives: 'plate',
            reply: [
              'Real food. I will eat it behind the fridge. If the guests see it, they will all want some.',
              'Here. It is what I save by not eating here.',
            ],
          },
        ],
      },
    ],
  },

  manual: {
    deck: 11,
    label: 'The towel manual',
    call: 'I can only fold a swan. The book with the other animals is on deck 11.',
    notice:
      'MISSING: One towel manual. Until it is back, every animal is a swan. Please act surprised.',
    friendsAfter: 2,
    thing: { prop: 'locker', room: 'bunks', isLocked: true },
    steps: [
      {
        npc: 'steward',
        pages: [
          'I have folded nine swans today. Two were meant to be a monkey. There is a manual for the rest.',
          'It is in my cabin, on deck 11. My key is in there with it. This fork opens it. I cannot leave. I have started a swan.',
        ],
        answers: [
          {
            label: 'Take the fork',
            hint: 'Below deck 10 the crew will notice you',
            gets: 'fork',
            reply: [
              'Listen to each pin before you push it. They are like guests. Every one of them has a complaint.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        todo: 'Find the towel manual in the locker {where}',
        locked: 'The bent fork opens the door. The manual is {where}',
        pages: [
          'TOWELS, A GUIDE. Page one is the swan. After that, somebody has torn out the pages. From the inside.',
          'One sentence is underlined: NEVER FOLD TWO THAT CAN SEE EACH OTHER.',
        ],
        answers: [
          {
            label: 'Take the towel manual',
            hint: 'Hold it shut',
            gets: 'manual',
            reply: ['It is warm. Something in it moves over, to make room.'],
          },
        ],
      },
      {
        npc: 'steward',
        todo: 'Take the towel manual up to {who}',
        pages: ['You have it! Give it here. Slowly. They are all looking.'],
        answers: [
          {
            label: 'Give the towel manual',
            hint: 'With both hands',
            gives: 'manual',
            reply: [
              'One swan. That is all it ever said. Then who folded the monkey? No. Do not turn around.',
              'Take this. Leave the door open when you go. They like that.',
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
      sign: 'Locked. PARIS, says the door. Somebody has added: WISH YOU WERE HERE.',
      isLocked: true,
    },
    steps: [
      {
        npc: 'cook',
        pages: [
          'I trained in Paris. Paris is a storeroom on deck 12. The door fell shut behind me.',
          'I went in as a waiter. Forty minutes later I came out as a chef. I had had time to think.',
          'My diploma is still in there. The door only opens for a fork. This is the fork.',
        ],
        answers: [
          {
            label: 'Take the fork',
            hint: 'Below deck 10 the crew will notice you',
            gets: 'fork',
            reply: [
              'Do not rush it. Each pin will tell you what it wants. It is exactly like eggs.',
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
          'Next to the last one hangs an empty flour bag. It says DIPLOMA, in gravy.',
        ],
        answers: [
          {
            label: 'Take the diploma',
            hint: 'It is signed by whoever opened the door',
            gets: 'diploma',
            reply: [
              'It says that the holder has survived Paris. It smells of Sunday.',
            ],
          },
        ],
      },
      {
        npc: 'cook',
        todo: 'Take the diploma up to {who}',
        pages: ['You have been to Paris! Is it still dark? Is the flour well?'],
        answers: [
          {
            label: 'Give the diploma',
            hint: 'Hold it by the dry corner',
            gives: 'diploma',
            health: 12,
            reply: [
              'It goes over the stove. Whoever asks where I trained can ask the wall.',
              'Sit down, you eat for nothing today. No, not from there. That is for the guests.',
            ],
          },
        ],
      },
    ],
  },

  form: {
    deck: 12,
    label: 'One guest too many',
    call: 'One, two ... no. One too many again. Every morning, since March.',
    notice:
      'TO THE GUEST WHO IS NOT ON THE LIST: Please come and sign that you are not here.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'muster',
        pages: [
          'I have one guest more than is on my list. There is a form for that. Form 12-B, Proof of Absence.',
          'They only have to sign that they are not here. Nobody has ever seen them. Try deck 12.',
        ],
        answers: [
          {
            label: 'Take the form',
            hint: 'Below deck 10 the crew will notice you',
            gets: 'form',
            reply: [
              'In block letters, please. If nobody is there, leave a note.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'stowaway',
        todo: 'Find the guest who is not there, {where}',
        pages: [
          'Did the muster officer send you? No? Good. What is that in your hand?',
        ],
        answers: [
          {
            label: 'Give Form 12-B',
            hint: 'There is a box for the date of arrival',
            gives: 'form',
            reply: [
              'Proof that I am not here! In writing! I have wanted that for months.',
              'I will send it up with the towels. Take this. It fell out of a suitcase.',
            ],
          },
        ],
      },
    ],
  },

  applause: {
    deck: 14,
    label: 'Applause from the wall',
    call: 'Somebody claps after every song. It is not the audience. We have checked the audience.',
    notice:
      'WANTED: Whoever claps in the wall during the show. You are not in trouble. You are early.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'band',
        pages: [
          'It comes out of the pipe behind the drums. It is always the same person. They mean it.',
          'Find out who it is. And ask if they would like a seat.',
        ],
        answers: [
          {
            label: 'Follow the pipe',
            hint: 'It goes down to deck 14. They will notice you there',
            reply: [
              'If they ask for a tenth song, say no. Say it nicely. We have never been asked.',
            ],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'engineer',
        todo: 'Find out who is clapping. The pipe ends {where}',
        pages: [
          'Clapping? That is me. When they stop playing, she stops running. So I clap, and they start again.',
          'We have crossed an ocean on encores. My hands are sore. Would you?',
        ],
        answers: [
          {
            label: 'Clap for a while',
            hint: '5 minutes. The ship needs it',
            minutes: 5,
            flag: 'clapped',
            reply: [
              'Louder. There. She goes a little faster. You have the hands of an engineer.',
            ],
            sight:
              'The pipe takes it up. Far above you, a trumpet takes a bow.',
          },
          {
            label: 'Keep your hands in your pockets',
            hint: 'You found out what you came for',
            reply: [
              'No? Then tell them to play something long. Tell them to play all of it.',
            ],
          },
        ],
      },
      {
        npc: 'band',
        todo: 'Bring the name of the fan to {who}',
        pages: ['Well? Who is it? Is it a critic?'],
        answers: [
          {
            label: 'Say that they have a fan down there',
            hint: 'It is nearly true',
            flag: 'fan',
            reply: [
              'A fan, in an engine room? They will have dozens of those.',
              'Oh. That kind. We have never had that kind. Here, take this. We feel rich.',
            ],
          },
          {
            label: 'Say why the Chief is clapping',
            hint: 'They will never dare to stop again',
            reply: [
              'If we stop, the ship stops? So that is why nobody ever told us to.',
              'I would have asked for more than soup. Here, take this. We will not have time to spend it.',
            ],
          },
        ],
      },
    ],
  },

  birthday: {
    deck: 14,
    label: "The engineer's birthday",
    call: 'Can you keep a secret? It is 50 years old today.',
    notice:
      'HAPPY BIRTHDAY to the engineer, who cannot read this. You are down there.',
    friendsAfter: 2,
    steps: [
      {
        npc: 'steward',
        pages: [
          'The engineer turns 50 today. Everybody has signed the card. Nobody wants to go down there.',
          'Would you take it to deck 14? You have a file already. It will not show.',
        ],
        answers: [
          {
            label: 'Take the card',
            hint: 'Deck 14 is the bottom. They will notice you there',
            gets: 'card',
            reply: ['Do not sing. The boilers join in.'],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'engineer',
        todo: 'Take the birthday card down to {who}',
        pages: [
          'It is my birthday. Nobody has said a word. I can hear them not saying it.',
        ],
        answers: [
          {
            label: 'Give the birthday card',
            hint: 'It says 50. It says it quite loudly',
            gives: 'card',
            reply: [
              'Fifty. The engines are fifty-two. Nobody ever brings THEM a card.',
              'There is money in it. What would I buy down here? You have it. I will keep the envelope.',
            ],
          },
        ],
      },
    ],
  },

  judy: {
    deck: 14,
    label: 'A wife who turns left',
    call: 'Have you seen my wife? She went to look for me. I was right here, several times.',
    notice: 'LOST: One wife. Answers to Judy. Turns left.',
    friendsAfter: 2,
    wake: 'She looks at the clean towel. It is what she went out for. It all comes back. She is well, and lost.',
    steps: [
      {
        npc: 'lost',
        pages: [
          'My wife went to ask where the towels come from. I said that I would wait. Then I went for a towel.',
          'We both always turn left, you see. So we never meet. Tell her that I am standing still.',
        ],
        answers: [
          {
            label: 'Look for Judy',
            hint: 'Towels come from deck 14. They will notice you there',
            reply: ['I will be right here. Or a bit to the left.'],
          },
          NOT_TODAY,
        ],
      },
      {
        npc: 'judy',
        todo: 'Judy went to see where the towels come from. Look {where}',
        pages: [
          'Trudy is standing still? She never stands still. She told me so herself, going past.',
          'Good. Tell her that I am standing still, too.',
        ],
        answers: [
          {
            label: 'Say that one of them has to move',
            hint: 'Two people who both wait will wait',
            gets: 'cleanTowel',
            reply: [
              'Then it had better be me. Midnight, at the stairs. She is to stand still. STILL.',
              'And give her this. She went out for it on day one.',
            ],
          },
          {
            label: 'Take the message as it is',
            hint: 'It is not your marriage',
            gets: 'cleanTowel',
            reply: [
              'Good. Then we both stand still, at midnight, at the stairs. And give her this. She went out for it on day one.',
            ],
          },
        ],
      },
      {
        npc: 'lost',
        todo: 'Take the clean towel up to {who}',
        pages: [
          'She is standing still as well? That is the closest we have been all week.',
        ],
        answers: [
          {
            label: 'Give her the clean towel',
            hint: 'It is still warm',
            gives: 'cleanTowel',
            reply: [
              'A towel! So that is what they look like. I went out for this. I can go back now.',
              'Midnight, at the stairs, standing still. Take this. I was saving it for a map.',
            ],
          },
        ],
      },
    ],
  },
}
