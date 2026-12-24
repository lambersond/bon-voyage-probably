/** Starting one more quietly expires the oldest, so nobody is locked out. */
export const MAX_OPEN_RUNS = 5
export const MAX_STARTS_PER_HOUR = 60
/** From one address, whoever is signed in. Guests cost nothing to make. */
export const MAX_ADDRESS_STARTS_PER_HOUR = 120
/** Bad logs a run can send before it is closed for good. */
export const MAX_ATTEMPTS = 5
