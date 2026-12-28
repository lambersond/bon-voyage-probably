import type { RoomKind } from '../types'

/** What catches the eye in a room of the crew, the first time that day. */
export const FIRST_LOOKS: Partial<Record<RoomKind, string>> = {
  mess: "Every spoon on the wall has a name on it. One says VISITOR. It's still in its wrapper.",
  bunks:
    "There's a towel swan on one of the pillows. Somebody folds them for the crew, too. Nobody knows who.",
  stores:
    'Everything in here has a label. One shelf is empty. Its label says EMPTY ON PURPOSE.',
  workshop:
    "There's a fake arm on the bench, in a captain's sleeve. It has a crank. You turn it, and it waves.",
  engine:
    "There's a deck chair behind the engine, with a towel on it. So people save chairs down here, too.",
  boilers:
    'One tomato grows behind the boiler. It may be the only fresh food on board. It has a bodyguard.',
  control:
    "There's a map with a pin for where the ship is. The pin isn't on the map. It's stuck in the frame.",
  laundry:
    "There's a plate of cookies on dryer four. The card says FOR OUR GUEST. The card has faded.",
  // Only where the office is the one that nobody should find.
  crew: "Nine telephones, each with its own name tag. All of them are ringing. There's only one chair.",
}
