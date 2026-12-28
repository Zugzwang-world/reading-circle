// A recording sent by the browser as the body of a request: what kind of file it may be, and how big.
import { Problem } from './request.js'

// The service takes up to 30 seconds, which is at most a few megabytes of sound.
const MAX_BYTES = 4_000_000
const MIN_BYTES = 1_000

// A name Sarvam can read, matched to the recording's type. Some browsers label a sound-only recording as video.
const FILE_NAMES: [RegExp, string][] = [
  [/^(audio|video)\/webm$/, 'answer.webm'],
  [/^(audio|video)\/mp4$|^audio\/(x-m4a|aac)$/, 'answer.mp4'],
  [/^audio\/ogg$/, 'answer.ogg'],
  [/^audio\/(mpeg|mp3)$/, 'answer.mp3'],
  [/^audio\/(wav|x-wav|wave)$/, 'answer.wav'],
]

export async function readRecording(request: Request): Promise<File> {
  // The type is sent on without its ";codecs=" part.
  const type = (request.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase()
  const fileName = FILE_NAMES.find(([pattern]) => pattern.test(type))?.[1]
  if (!fileName) throw new Problem(400, 'That file is not a recording we can read.')

  const audio = await request.arrayBuffer()
  if (audio.byteLength > MAX_BYTES) throw new Problem(400, 'That recording is too long. Keep it under 30 seconds.')
  if (audio.byteLength < MIN_BYTES) throw new Problem(400, 'That recording was empty. Try again.')
  return new File([audio], fileName, { type })
}
