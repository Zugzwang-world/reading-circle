// Reads a photo of someone's own handwriting with Sarvam's Document AI.
// It is a job, not one call: hand the photo over, ask until it is done, then fetch the words.
// Nothing about the photo or the words is kept or logged here.
import type { VisionStep } from '../src/engine/api-types.js'
import type { LangCode } from '../src/engine/types.js'
import { MissingKeyError, SarvamError, sarvamJson } from './sarvam.js'

const JOBS = '/doc-ai/v1/job'
const MODEL = 'sarvam-vision-v1'
const ASK_AGAIN_MS = 1200
const GIVE_UP_MS = 45_000
const FINISHED = ['completed', 'partially_completed', 'failed', 'rejected']

type Block = { text?: string; layout_tag?: string; reading_order?: number }
// pageNumber: a number was printed or written at the edge, as books have and notes seldom do.
export type Handwriting = { lines: string[]; pageNumber: boolean; step: VisionStep }

export async function readHandwriting(photo: Blob, lang: LangCode): Promise<Handwriting> {
  const started = Date.now()
  const form = new FormData()
  form.set('file', new File([photo], photo.type === 'image/png' ? 'notes.png' : 'notes.jpg', { type: photo.type }))
  form.set('language', lang)
  form.set('model', MODEL)
  form.set('content_type', 'handwritten')
  form.set('auto_orient', 'true') // notes photographed upside down are turned before they are read
  const { data: job } = await sarvamJson(`${JOBS}/parse`, form)

  let status = String(job?.status ?? '').toLowerCase()
  while (!FINISHED.includes(status)) {
    if (Date.now() - started > GIVE_UP_MS) throw new DOMException('Document AI is still reading', 'TimeoutError')
    await new Promise((r) => setTimeout(r, ASK_AGAIN_MS))
    status = String((await getJson(`${JOBS}/${job.job_id}/status`)).status ?? '').toLowerCase()
  }
  if (status === 'failed' || status === 'rejected') throw new Error(`Document AI ended a photo as ${status}`)

  const results = await getJson(`${JOBS}/${job.job_id}/results`)
  const blocks = results?.documents?.[0]?.pages?.[0]?.blocks
  return {
    ...wordsIn(Array.isArray(blocks) ? blocks : []),
    step: { product: 'Sarvam Vision', model: MODEL, did: 'Read your handwriting', ms: Date.now() - started, input: `${Math.round(photo.size / 1000)} KB photo` },
  }
}

// The shared helper always sends a body, and a GET may not have one.
async function getJson(path: string): Promise<any> {
  const apiKey = process.env.SARVAM_API_KEY
  if (!apiKey) throw new MissingKeyError('The server has no Sarvam key yet')
  const res = await fetch(`https://api.sarvam.ai${path}`, { headers: { 'api-subscription-key': apiKey }, signal: AbortSignal.timeout(15_000) })
  if (!res.ok) throw new SarvamError(res.status, `Sarvam answered ${res.status} on a handwriting job`)
  return res.json()
}

// ---- from blocks to lines ----

const PICTURE = /image|photo|chart|diagram|advert|logo|signature/ // Document AI describes these in words of its own
const NUMBER = /page-?number|folio/

function wordsIn(blocks: Block[]): { lines: string[]; pageNumber: boolean } {
  const tag = (b: Block) => String(b.layout_tag ?? '').toLowerCase()
  const inOrder = [...blocks].sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
  const lines = inOrder
    .filter((b) => !PICTURE.test(tag(b)) && !NUMBER.test(tag(b)))
    .flatMap((b) => String(b.text ?? '').replace(/<[^>]+>/g, ' ').replace(/[*_#`]{1,3}/g, '').split(/\n+/)) // each written row stays a row
    .map((row) => row.replace(/\s+/g, ' ').trim())
    .filter((row) => /[\p{L}\p{N}]/u.test(row))
  return { lines, pageNumber: inOrder.some((b) => NUMBER.test(tag(b))) }
}
