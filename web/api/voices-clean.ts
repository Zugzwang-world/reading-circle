// GET /api/voices-clean, once a day (vercel.json). Deletes our copies of voices whose days are over, also those whose
// writers never came back. It needs no secret: all it can do is what is due anyway.
import { onlyWith } from '../lib/parts.js'
import { serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { cleanUp } from '../lib/voices.js'

export default serve({
  async GET() {
    onlyWith('voice')
    return json({ deleted: await cleanUp() })
  },
})
