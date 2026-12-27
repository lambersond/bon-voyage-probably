import type { RoomKind } from '../types'

/** What catches the eye in a room of the crew, the first time that day. */
export const FIRST_LOOKS: Partial<Record<RoomKind, string>> = {
  mess: 'Every spoon on the wall has a name on it. One says VISITOR. It is still in its wrapper.',
  bunks:
    'On one of the pillows sits a towel swan. Somebody does this for the crew, too. Nobody knows who.',
  stores:
    'Everything in here has a label. So does the shelf. So does the label.',
  workshop:
    "An arm in a captain's sleeve lies on the bench. It has a handle. You turn it, and it waves.",
  engine:
    'Behind the engine stands a deck chair, with a towel on it. So they do that down here, too.',
  boilers:
    'Behind the boiler grows one tomato. It is the only fresh thing aboard. It has a night watchman.',
  control:
    'A map on the wall shows where we are. There is a pin in it. The pin is in the frame.',
  laundry:
    'On dryer four stands a plate of cookies. The card says FOR OUR GUEST. The card has faded.',
  // Only where the office is the one that nobody should find.
  crew: 'Nine telephones, each with its own name tag. All of them are ringing. There is one chair.',
}
