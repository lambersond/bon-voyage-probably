import type { PastimeId } from '../types'

/** What comes to mind while the player does very little. */
export const PASTIME_TEXT: Record<PastimeId, readonly string[]> = {
  railing: [
    'You look at the sea. They say it goes all the way down.',
    'A gull looks at you. You look at the gull. Nobody wins.',
    'You stare at the horizon and think deep thoughts. Most of them are about snacks.',
    'The railing is warm, and only a little loose.',
  ],
  swim: [
    "The water is warm. You choose to believe it's heated.",
    'A bandage floats by. You give it the right of way.',
    "It's such a short pool that you meet yourself coming back.",
    'Somebody does a cannonball. Most of the pool is on the deck now.',
  ],
  poolside: [
    'Your feet are in the water. The rest of you is jealous.',
    "A kid explains the rules of a game to you. Apparently, you're already losing.",
    "Somebody asks if this seat is taken. You're sitting on the floor.",
    "You're relaxing. You check. Yes, still relaxing.",
  ],
  deckChair: [
    'You close one eye. The other one guards the chair.',
    'The chair leans back one notch further than you wanted. This is your life now.',
    "You do nothing. You're surprisingly good at it.",
    'A steward walks by and stares. Most chairs here just have a towel on them. Yours has a person.',
  ],
  chair: [
    "You're sitting down. It's the best part of the day so far.",
    'Something creaks when you lean back. You decide it was the chair.',
    "You can see the exit from here. On this ship, that's a luxury.",
    'You rest your feet. They have opinions about today.',
  ],
}
