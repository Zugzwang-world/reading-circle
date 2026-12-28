// Which of the two new features have run on Sarvam in the live app. This is the one place that says so.
//   'open'   it has run on Sarvam, end to end, in the live app: nothing on the site says otherwise
//   'soon'   it is built and waits for its first run on Sarvam: every place that shows it says so
//   'away'   it is left out of the site altogether: its stop, its houses on the junction and its visit
export type State = 'open' | 'soon' | 'away'
export const OPEN: { voice: State; host: State } = { voice: 'soon', host: 'soon' }
/** What the site says beside a feature that waits. */
export const WAITS = { short: 'Not open yet', long: 'Waits for its first run on Sarvam' }
