/** What a satisfied guest says before they bite. {name} is filled in. */
export const RAVES = [
  '{name} leans in. "You have to try the stew," they tell your elbow.',
  '{name} leans in, mouth open. "We have already booked again."',
  '{name} leans in and holds your arm like a drumstick. "Such friendly staff."',
  '{name} leans in and tucks in a napkin. "Worth every penny."',
  '{name} leans in. "Five stars," they tell your neck.',
]

/** What the player thinks once bitten, by the minutes they have left. */
export const SYMPTOMS: Partial<Record<number, string>> = {
  40: 'You think the carpet is nice. You have never thought that.',
  20: 'You catch yourself humming the jingle. There is a jingle.',
  10: 'You fill in a survey. You give them all fives.',
}

/** What wakes them up: something on their final bill. */
export const FURY: Record<string, string> = {
  chairman: 'A chair handling fee? I have been doing that for FREE.',
  rival: 'NINE towels? I brought my OWN towels! From HOME!',
  widow: 'A late checkout fee? I LIVE here, dear.',
  expert:
    'Forty-one cruises, and they charge me for the LANYARD. For BOTH lanyards.',
  honeymoon: 'An ocean view supplement? It is a STICKER!',
  influencer: 'Thirty dollars for Wi-Fi, and nobody FILMED me?',
  lawyer:
    'Nine pages, and every one is wrong. See this smile? This is not the same smile.',
  buffeteer: 'A shrimp fee? I was up to two-forty! This puts me BACK!',
  birder: 'They have charged me per GULL.',
  conspiracist: 'It is made out to Lyle. HOW DO THEY KNOW?',
  quizzer:
    'Question one. What, exactly, is a "sitting fee"? You have ten seconds.',
  lost: 'It says which cabin I am in. Oh, thank goodness. It says HOW MUCH?',
}
