// GET /api/host-open?of=... : the address of one talk with the host, for Sarvam's own package in the browser. The package
// is given /api/host-open?of= as its base, so what it would have asked Sarvam arrives here as parameters. None of them
// is read: which agent is talked to is set on the server, and so is the key. The address that comes back lets whoever
// holds it talk on our account, so it is never logged.
import { PASS_HEADER } from '../src/engine/host.js'
import { addTalk, mayTalk } from '../lib/limits.js'
import { onlyWith } from '../lib/parts.js'
import { Problem, serve } from '../lib/request.js'
import { json } from '../lib/sarvam.js'
import { isHostPass } from '../lib/seal.js'

const BASE_URL = 'https://apps.sarvam.ai/api/app-runtime'
const NOT_NOW = 'The host cannot be reached right now.'

// org/workspace/app/version, as SARVAM_HOST_AGENT holds them.
function agent() {
  const parts = (process.env.SARVAM_HOST_AGENT ?? '').split('/')
  const key = process.env.SARVAM_VOICE_AGENTS_KEY
  if (parts.length !== 4 || parts.some((p) => !p) || !key) throw new Problem(503, 'The host is not set up on this server.')
  const [org, workspace, app, version] = parts.map(encodeURIComponent)
  return { key, url: `${BASE_URL}/orgs/${org}/workspaces/${workspace}/apps/${app}/url?interaction_type=call&version=${version}` }
}

// Whether there is room, the asking and the counting go one at a time, so that many asks at once cannot all slip past.
let last: Promise<unknown> = Promise.resolve()
function inTurn<T>(work: () => Promise<T>): Promise<T> {
  const turn = last.then(work)
  last = turn.catch(() => {})
  return turn
}

async function address({ key, url }: ReturnType<typeof agent>): Promise<{ url: string; reference_id: string } | null> {
  try {
    const res = await fetch(url, { headers: { 'X-API-Key': key }, signal: AbortSignal.timeout(10_000) })
    if (!res.ok) {
      console.error(`Voice Agents answered ${res.status}`)
      return null
    }
    const data = await res.json()
    if (typeof data?.url === 'string' && data.url && typeof data.reference_id === 'string') return { url: data.url, reference_id: data.reference_id }
    console.error('Voice Agents sent no address')
  } catch {
    console.error('Voice Agents could not be reached')
  }
  return null
}

export default serve({
  async GET(request) {
    onlyWith('host')
    if (!isHostPass(request.headers.get(PASS_HEADER))) throw new Problem(403, 'This talk has to be prepared first.')
    const ours = agent()
    return inTurn(async () => {
      if (!(await mayTalk())) return json({ error: 'There is no room for another talk today. You can talk it over in writing.' }, 429)
      const given = await address(ours)
      // Sarvam's refusal is ours to deal with. It says nothing about the rest of the app.
      if (!given) return json({ error: NOT_NOW }, 502)
      await addTalk()
      return json(given)
    })
  },
})
