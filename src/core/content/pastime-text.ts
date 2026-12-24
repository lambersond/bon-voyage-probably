import type { PastimeId } from '../types'

/** What comes to mind while the player does very little. */
export const PASTIME_TEXT: Record<PastimeId, readonly string[]> = {
  railing: [
    'The sea. It goes all the way down, they say.',
    'A gull looks at you. You look at the gull. Nobody wins.',
    'You think about the horizon. It does not think about you.',
    'The railing is warm, and only a little loose.',
  ],
  swim: [
    'The water is warm. You decide to think it is heated.',
    'A bandage floats by. You swim around it, with respect.',
    'You do a length. It is a short pool. You do another.',
    'Somebody jumps in. The pool gets shallower for a moment.',
  ],
  poolside: [
    'Your feet are in the water. The rest of you is jealous.',
    'A child explains the rules of a game. You are now losing it.',
    'Someone asks if this seat is free. It is the floor.',
    'You are relaxing. You check. Yes, still relaxing.',
  ],
  deckChair: [
    'You close one eye. The other one guards the chair.',
    'The chair goes back one more notch than you wanted.',
    'You do nothing, competitively.',
    'A steward walks by and looks at your lack of a towel.',
  ],
  chair: [
    'You sit. It is the best part of the day so far.',
    'The chair is bolted down. You feel oddly seen.',
    'From here you can see the exit. That is nice.',
    'You rest your feet. They have opinions about today.',
  ],
}
