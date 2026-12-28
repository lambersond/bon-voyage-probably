import type { Notice } from './types'

/** What the crew already knows about the day. The first that is true is up. */
export const DUTY_BOARD: readonly Notice[] = [
  {
    text: 'WHO WANTS TO TELL THE CAPTAIN ABOUT THE ICE? SIGN UP HERE. So far, nobody has.',
    when: m => m.due('iceberg'),
  },
  {
    text: 'BIG WAVE COMING. EAT YOUR SOUP NOW, OR WEAR IT LATER.',
    when: m => m.due('rogueWave'),
  },
  {
    text: "THE OLD SHRIMP HAS GONE UP TO THE BUFFET. IF YOU'RE UPSTAIRS TODAY, DON'T EAT IT.",
    when: m => m.due('dodgyShrimp'),
  },
  {
    text: "THE NEW BUTTON TURNS OFF ALL THE LIGHTS. WE HID IT BEHIND THE HORN, SO THE CAPTAIN WON'T PRESS IT.",
    when: m => m.due('powerLoss'),
  },
  {
    text: "HAVE YOU SEEN THIS GUEST? It's a photo of you. Somebody drew a mustache on it. It suits you.",
    when: m => m.suspicion >= 50,
  },
]
