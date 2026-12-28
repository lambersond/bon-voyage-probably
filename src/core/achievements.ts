import type { AchievementDef } from './types'

const def = (
  id: string,
  name: string,
  description: string,
  secret = false,
): AchievementDef => ({ id, name, description, secret })

export const ACHIEVEMENTS: AchievementDef[] = [
  def('survivor', 'Still Here', 'End the day alive and in your own cabin.'),
  def('refundDenied', 'Refund Denied', 'Die on vacation.'),
  def(
    'activities',
    'Activities Director',
    'Finish 4 goals in one day and live.',
  ),
  def('overbooked', 'Overbooked', 'Finish 5 goals in one day and live.'),
  def('intern', 'Underpaid Intern', 'Do all 3 favors in one day and live.'),
  def(
    'soap',
    'Soap Opera',
    'Wash your hands 5 times, never catch norovirus, and live.',
  ),
  def(
    'moist',
    'Moist',
    'Live through the day without dropping below 50 water.',
  ),
  def(
    'muster',
    'Muster Material',
    'Reach the muster station with 5 minutes to spare.',
  ),
  def('sniff', 'The Nose Knows', 'Sniff the shrimp, then walk away.'),
  def('mingler', 'Knows Everybody', 'Talk to 15 people in one day.'),
  def('model', 'Model Passenger', 'End the day alive and with 0 suspicion.'),
  def('review', 'First Review', 'Write the first review of the laundry.'),
  def(
    'employee',
    'Employee of the Day',
    'Do all 3 errands below deck in one day and live.',
  ),
  def('fork', 'Fork in the Door', 'Pick 3 locks in one day and live.'),
  def(
    'pockets',
    'Self-Service',
    'Empty 3 pockets in one day, never get caught, and live.',
  ),
  def('broke', 'All Inclusive', 'End the day alive and with no money left.'),
  def('killjoy', 'Killjoy', 'Give every satisfied guest their bill.'),
  def('eventful', 'Eventful Crossing', 'Live through 8 incidents in one day.'),
  def(
    'rocks',
    'On the Rocks',
    'Have a drink with a real piece of iceberg in it.',
    true,
  ),
  def(
    'frontRow',
    'Front Row Seat',
    'Be out on deck when the rogue wave hits, and live.',
    true,
  ),
  def(
    'botanist',
    'Botanist',
    'Use a potted plant because the toilet is too far away.',
    true,
  ),
  def(
    'chairs',
    'Half a Degree to Port',
    'Rearrange a deck chair after the iceberg.',
    true,
  ),
  def('towels', 'They Know Your Name', 'Leave a tip for a towel animal.', true),
  def('helm', 'Hands on the Helm', 'Steer the ship and live.', true),
  def(
    'inspection',
    'Room Inspection',
    "Open a cabin with keys that aren't yours.",
    true,
  ),
  def(
    'witness',
    'Witness Protection',
    'Get a copy of the list of guests nobody would miss, and live.',
    true,
  ),
  def(
    'clean',
    'Came Out Clean',
    'Let two of the crew show you the laundry, and live.',
    true,
  ),
  def(
    'retail',
    'Retail Therapy',
    'Turn green, pay for something in time, and live.',
    true,
  ),
]
