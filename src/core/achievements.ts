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
  def('sniff', 'Nose Knows', 'Sniff the shrimp, then walk away.'),
  def('mingler', 'Knows Everybody', 'Talk to 15 people in one day.'),
  def('model', 'Model Passenger', 'Live, and end the day with 0 suspicion.'),
  def('review', 'First Review', 'Write the first review of the laundry.'),
  def(
    'employee',
    'Employee of the Day',
    'Do all 3 errands below deck in one day and live.',
  ),
  def('fork', 'Fork in the Door', 'Pick 3 locks in one day and live.'),
  def(
    'pockets',
    'Hand Luggage',
    'Empty 3 pockets in one day, never get caught, and live.',
  ),
  def('broke', 'All Inclusive', 'Live, and end the day with no money left.'),
  def('killjoy', 'Killjoy', 'Give every satisfied guest aboard their bill.'),
  def('eventful', 'Eventful Crossing', 'Live through 8 incidents in one day.'),
  def('rocks', 'On the Rocks', 'Have a drink over genuine iceberg.', true),
  def(
    'frontRow',
    'Front Row Seat',
    'Meet a rogue wave outside, and live.',
    true,
  ),
  def('botanist', 'Botanist', 'Find another use for a potted plant.', true),
  def(
    'chairs',
    'Half a Degree to Port',
    'Rearrange a deck chair after the iceberg.',
    true,
  ),
  def('towels', 'They Know Your Name', 'Tip the towel animals.', true),
  def('helm', 'Hands on the Helm', 'Steer the ship and live.', true),
  def(
    'inspection',
    'Room Inspection',
    'Open a cabin with keys that are not yours.',
    true,
  ),
  def('witness', 'Unreliable Witness', 'See inside the boxes and live.', true),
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
