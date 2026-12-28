/** What a satisfied guest says before they bite. {name} is filled in. */
export const RAVES = [
  '{name} leans in and tells your elbow, "You have to try the stew."',
  '{name} leans in, mouth open. "We\'ve already booked our next cruise."',
  '{name} leans in and holds your arm like a drumstick. "Such friendly staff."',
  '{name} leans in and tucks in a napkin. "Worth every penny."',
  '{name} leans in and sniffs your neck. "Five stars."',
]

/** What the player thinks once bitten, by the minutes they have left. */
export const SYMPTOMS: Partial<Record<number, string>> = {
  40: "You think the carpet is nice. You've never thought that before.",
  20: "You catch yourself humming the cruise line's jingle. You didn't even know it had one.",
  10: 'You fill out a guest survey and give everything a five.',
}

/** What wakes them up: something on their final bill. */
export const FURY: Record<string, string> = {
  chairman: "A chair handling fee? I've been doing that for FREE.",
  rival: 'NINE towels? I brought my OWN towels! From HOME!',
  widow: 'A late checkout fee? I LIVE here, dear.',
  expert:
    'Forty-one cruises, and they charge me for the LANYARD. For BOTH lanyards.',
  honeymoon: 'An ocean view fee? Our porthole is a STICKER!',
  influencer:
    'Thirty dollars for Wi-Fi? I was literally green, and nobody FILMED it?',
  lawyer: "Nine pages, and not one of these fees is legal. NOW I'm smiling.",
  buffeteer:
    'A shrimp fee? I paid nine hundred for this cruise and ate two-forty of it back! Now I have to start OVER!',
  birder: 'They charged me per GULL.',
  conspiracist: 'This bill is made out to Lyle. HOW DO THEY KNOW?',
  quizzer:
    'Question one. What, exactly, is a "sitting fee"? You have ten seconds.',
  lost: "It says which cabin I'm in. Oh, thank goodness. Wait. It says HOW MUCH?",
}
