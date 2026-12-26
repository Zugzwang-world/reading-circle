// The bridge between one reader's browser and Saaras's realtime service: sound goes up, words come down.
// The key stays on this side. Nothing that passes through is stored or logged.
/// <reference path="./ws.d.ts" />
import { AsyncLocalStorage } from 'node:async_hooks'
import { waitUntil } from '@vercel/functions'
import WebSocket from 'ws'
import { getBook } from '../src/books/index.js'
import type { LiveEvent } from '../src/engine/api-types.js'
import { languages } from '../src/engine/languages.js'
import { costOfSpeech } from './cost.js'
import { addSpent } from './limits.js'

const SARVAM = 'wss://api.sarvam.ai/speech-to-text-realtime/ws'
const MODEL = 'saaras:v4'
const BYTES_A_SECOND = 32_000 // 16 kHz, 16 bits, one channel

// One session, whatever the browser does: this long and this much sound at most.
export const MOST_MS = 40_000
export const MOST_BYTES = (MOST_MS / 1000) * BYTES_A_SECOND
export const MOST_FRAME = 16_000 // half a second, the most Saaras takes in one piece

type Open = (url: string, key: string) => WebSocket
const openSarvam: Open = (url, key) => new WebSocket(url, { headers: { 'api-subscription-key': key }, handshakeTimeout: 5000, maxPayload: 1_000_000 })

// The realtime service spells Odia its own way. A language we do not know is left for Saaras to hear.
function codeFor(lang: string | null): string {
  const known = languages.find((l) => l.code === lang)?.code
  return known === 'od-IN' ? 'or-IN' : known ?? 'auto'
}

export function bridge(browser: WebSocket, query: URLSearchParams, open: Open = openSarvam) {
  const key = process.env.SARVAM_API_KEY
  const book = getBook(query.get('book') ?? '')
  const tell = (event: LiveEvent) => { if (browser.readyState === WebSocket.OPEN) browser.send(JSON.stringify(event)) }
  // A child's voice is never recorded, so it is never passed on either.
  if (!key || book?.kind === 'children') {
    tell({ event: 'error' })
    return browser.close(1008)
  }

  // The book's names go along so they come back spelt right.
  const names = (book?.names ?? []).filter((name) => name.length <= 64).slice(0, 50)
  const settings = new URLSearchParams({
    language_code: codeFor(query.get('lang')), model: MODEL, mode: 'transcribe', stream_type: 'fast',
    endpointing: 'vad', encoding: 'linear16', sample_rate: '16000',
  })
  if (names.length > 0) settings.set('keyterms', JSON.stringify(names))
  const sarvam = open(`${SARVAM}?${settings}`, key)

  const forThem = AsyncLocalStorage.snapshot() // the sockets forget whose they are, and the cost is this visitor's
  const waiting: string[] = [] // sound that arrived before Saaras was ready for it
  let ready = false
  let ending = false // the reader has stopped, and the last words are on their way
  let bytes = 0
  let over = false

  function close(failed: boolean) {
    if (over) return
    over = true
    clearTimeout(limit)
    waiting.length = 0
    if (ready) forThem(() => waitUntil(addSpent(costOfSpeech(bytes / BYTES_A_SECOND))))
    if (failed) tell({ event: 'error' })
    browser.close(failed ? 1011 : 1000)
    if (sarvam.readyState === WebSocket.CONNECTING) sarvam.terminate()
    else sarvam.close(1000)
  }
  const limit = setTimeout(() => close(true), MOST_MS)
  const up = (message: object) => {
    const text = JSON.stringify(message)
    if (ready) sarvam.send(text)
    else waiting.push(text)
  }

  browser.on('message', (data, isBinary) => {
    if (over || ending) return
    if (isBinary) {
      bytes += data.length
      if (bytes > MOST_BYTES || data.length > MOST_FRAME) return close(true)
      up({ event: 'audio_input', audio: data.toString('base64') })
    } else if (String(data) === '{"event":"end"}') {
      ending = true
      up({ event: 'end' })
    }
  })
  browser.on('close', () => close(false))
  browser.on('error', () => close(true))

  sarvam.on('message', (raw) => {
    if (over) return
    let heard
    try { heard = JSON.parse(String(raw)) } catch { return }
    const { event, utterance_idx } = heard
    if (event === 'session.begin') {
      ready = true
      for (const text of waiting.splice(0)) sarvam.send(text)
      tell({ event, model: MODEL, names: names.length > 0 })
    } else if (event === 'vad.speech_start' || event === 'vad.speech_end') {
      tell({ event, utterance_idx })
    } else if (event === 'transcript.partial' || event === 'transcript.final') {
      tell({ event, utterance_idx, text: String(heard.text ?? '') })
    } else if (event === 'session.end') {
      if (ending) tell({ event })
      close(!ending) // Saaras leaves the socket open for us to close
    } else if (event === 'error') {
      console.error(`live: Saaras said ${heard.code}`) // the code only, never words
      close(true)
    }
  })
  sarvam.on('error', (err) => { if (!over) console.error(`live: ${err instanceof Error ? err.message : 'no connection'}`); close(true) })
  sarvam.on('close', (code) => { if (!over) console.error(`live: Saaras closed the socket (${code})`); close(true) })
}
