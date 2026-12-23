export const USERNAME_MIN = 3
export const USERNAME_MAX = 16

/** Ordinary names that hold one of the words below, or look as if they do. */
export const HARMLESS = /maine_?coon|nazli|scunthorpe|van_?dyke|whittier/gi

/** Reserved as a whole name only. "Dev_Patel" and "CatOwner" are ordinary. */
export const RESERVED_NAMES = [
  'account',
  'anonymous',
  'bot',
  'company',
  'dev',
  'developer',
  'guest',
  'guestrelations',
  'help',
  'null',
  'owner',
  'root',
  'server',
  'system',
  'undefined',
]

/** These look official next to other words too, such as "StaffTeam". */
export const RESERVED_WORDS = [
  'crew',
  'cruisedirector',
  'helpdesk',
  'mod',
  'officer',
  'purser',
  'security',
  'staff',
  'support',
  'webmaster',
]

export const RESERVED_ANYWHERE = [
  'administrator',
  'bonvoyage',
  'captain',
  'moderator',
  'official',
  'sysadmin',
  'theadmin',
]

/** Slurs and curses that never appear inside an ordinary word. */
export const BLOCKED_ANYWHERE = [
  'beaner',
  'chinaman',
  'cunt',
  'fagot',
  'faggot',
  'fuck',
  'golliwog',
  'heilhitler',
  'hitler',
  'jigaboo',
  'kkk',
  'nigga',
  'nigger',
  'nignog',
  'raghead',
  'retard',
  'shemale',
  'siegheil',
  'towelhead',
  'tranny',
  'wetback',
]

/** Slurs that do appear inside ordinary words, such as "raccoon". */
export const BLOCKED_WORDS = [
  'chink',
  'coon',
  'dyke',
  'fag',
  'gook',
  'gyppo',
  'jap',
  'kike',
  'nazi',
  'negro',
  'paki',
  'rape',
  'rapist',
  'shit',
  'spastic',
  'spic',
]

export const LOOKALIKES: Record<string, string> = {
  l: 'i',
  '0': 'o',
  '1': 'i',
  '3': 'e',
  '4': 'a',
  '5': 's',
  '7': 't',
  '8': 'b',
  '9': 'g',
}

/** Two letters that look like one. Often they are just two letters. */
export const LOOKALIKE_PAIRS: Record<string, string> = { rn: 'm', vv: 'w' }
