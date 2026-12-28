// The seal that rides in a note's link and lets the note be heard in its writer's own voice. It holds which copy of
// the voice, the copy's last day, and the server's mark over both and over the note. Only the server can make or check
// the mark (lib/seal.ts). The app reads the day and the copy.
import { fromAddress, toAddress } from './letters.js'

export const MARK_BYTES = 16
export const isSeal = (text: unknown): text is string => typeof text === 'string' && /^[A-Za-z0-9_-]{20,120}$/.test(text)

// Sarvam names a voice "svc-" and a uuid, whose 16 bytes are packed. Any other name is carried as it is spelt.
const UUID = /^svc-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
const PACKED = 1, SPELT = 2 // the first byte: how the name is written. The next two are the day, in both
const MOST_SPELT = 64 // letters of a name, so that a seal stays short enough for a link

export function packSeal(voice: string, until: number, mark: Uint8Array): string {
  const packed = UUID.test(voice)
  if (!packed && !new RegExp(`^[\\x21-\\x7e]{1,${MOST_SPELT}}$`).test(voice)) throw new Error('That voice cannot be sealed')
  const name = packed ? voice.slice(4).replace(/-/g, '').match(/../g)!.map((two) => parseInt(two, 16)) : [...voice].map((c) => c.charCodeAt(0))
  return toAddress(Uint8Array.from([packed ? PACKED : SPELT, until >> 8, until & 255, ...name, ...mark]))
}

/** What a seal says. It says nothing about whether the mark is right. */
export function readSeal(seal: unknown): { voice: string; until: number } | null {
  if (!isSeal(seal)) return null
  let bytes: Uint8Array
  try { bytes = fromAddress(seal) } catch { return null }
  const [form, high, low] = bytes, name = bytes.slice(3, -MARK_BYTES)
  const until = high * 256 + low
  if (form === SPELT && name.length) return { voice: String.fromCharCode(...name), until }
  if (form !== PACKED || name.length !== 16) return null
  const hex = [...name].map((b) => b.toString(16).padStart(2, '0')).join('')
  return { voice: `svc-${hex.replace(/^(.{8})(.{4})(.{4})(.{4})/, '$1-$2-$3-$4-')}`, until }
}
