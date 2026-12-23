import { stat } from '../body'
import { GUEST_RELATIONS } from '../constants'
import {
  inEarshot,
  narrate,
  npcName,
  roll,
  say,
  setFlag,
  shortName,
  toast,
  type SceneFn,
} from '../context'
import { pass } from '../minute'
import { timeAt } from '../time'
import { followUp } from './follow-up'
import type { Incident, Rule } from './types'

const rule: Rule = {
  from: [timeAt(9, 30), timeAt(13)],
  to: timeAt(18),
  ready: c => inEarshot(c, 'rival'),
}

const scene: SceneFn = c => ({
  speaker: npcName(c, 'rival'),
  incident: 'deckChairWar',
  pages: [
    'That chair is taken. You can tell by the towel.',
    'I put it there at four in the morning. I have not sat in it yet.',
  ],
  choices: [
    {
      label: 'Move the towel and lie down',
      hint: '30 minutes of rest, and an enemy',
      run: q => {
        pass(q, 30)
        stat(q, 'health', 8)
        stat(q, 'suspicion', 6)
        setFlag(q, 'rival')
        followUp(q, 'rivalReports', roll(q, 80, 140))
        say(
          q,
          npcName(q, 'rival'),
          'I am not angry. I am writing. Those are different faces.',
        )
      },
    },
    {
      label: 'Admire the folding',
      hint: '15 minutes of towel talk. You may make a friend',
      run: q => {
        pass(q, 15)
        setFlag(q, 'ally')
        say(
          q,
          npcName(q, 'rival'),
          'You noticed the corners! Nobody notices the corners.',
          'If you are ever in trouble with the crew, use my name.',
        )
      },
    },
    {
      label: 'Report the towel to a steward',
      hint: 'By the book. Somebody will be upset',
      run: q => {
        stat(q, 'suspicion', -6)
        setFlag(q, 'rival')
        followUp(q, 'rivalReports', roll(q, 80, 140))
        say(
          q,
          npcName(q, 'steward'),
          'A towel left alone. I will need to call the towel people.',
        )
      },
    },
    {
      label: 'Walk away',
      hint: 'Nobody wins. That is fine',
      run: q => toast(q, 'You have the moral high ground. It has no chairs.'),
    },
  ],
})

const rivalReports: SceneFn = c => ({
  speaker: GUEST_RELATIONS,
  pages: [
    `${shortName(c, 'rival')} has filed a complaint about you.`,
    'It runs to nine pages. There is a diagram of the towel.',
  ],
  choices: [
    {
      label: 'Say sorry, with drinks',
      hint: '$15. The feud ends',
      run: q => {
        stat(q, 'money', -15)
        setFlag(q, 'rival', 0)
        setFlag(q, 'ally')
        narrate(q, 'The drinks are accepted. The diagram is kept, framed.')
      },
    },
    {
      label: 'Deny everything',
      hint: 'Free. It goes in your file',
      run: q => {
        stat(q, 'suspicion', 18)
        say(q, GUEST_RELATIONS, 'Denied. With two underlines. Noted.')
      },
    },
  ],
})

export const deckChairWar: Incident = {
  id: 'deckChairWar',
  rule,
  scenes: { deckChairWar: scene, rivalReports },
}
