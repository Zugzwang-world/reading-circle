// GET /api/awake: can Sarvam answer just now? The shelf asks, so that a visitor is told before they tap and not after.
// It puts one tiny question to Prism. The CDN keeps the answer for five minutes, whoever asks.
import { decide } from '../lib/prism.js'
import { asVisitor } from '../lib/limits.js'
import { serve } from '../lib/request.js'
import { MissingKeyError, SarvamError, json } from '../lib/sarvam.js'

// No key, no credits, or the day's budget used up. A slow or busy moment is not a sleep.
const asleep = (err: unknown) => err instanceof MissingKeyError || (err instanceof SarvamError && [401, 402, 403].includes(err.status))

export default serve({
  GET: () =>
    // Asked in the app's own name: one visitor who has used up their part must not close the shop for everyone.
    asVisitor('the app itself', async () => {
      const awake = await decide('A book lies open.', { open: { type: 'noul', instructions: 'Is the book open?' } }, 'Looked whether Sarvam can answer').then(() => true, (err) => !asleep(err))
      return json({ awake }, 200, { 'Cache-Control': 'public, max-age=60, s-maxage=300' })
    }),
})
