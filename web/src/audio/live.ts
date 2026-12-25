// Saaras's words while the reader is still speaking. It hears the same microphone as the recorder and only ever adds:
// if anything at all goes wrong, finish() gives null, and the recording is sent to /api/listen as before.
import type { LiveEvent, TraceStep } from '../engine/api-types'
import workletUrl from './pcm-worklet.js?url&no-inline'
import type { Listener } from './recorder'

const READY_WITHIN_MS = 1500 // for the socket to open and Saaras to be listening
const WORKLET_WITHIN_MS = 500 // the recording never waits longer than this for us
const FINAL_WITHIN_MS = 3000 // for the last words, after the reader stops
const MAY_MISS_MS = 400 // more sound than this unsent, and the words cannot be trusted
const BYTES_A_MS = 32 // 16 kHz, 16 bits, one channel

export type Said = { settled: string; open: string } // open: Saaras may still change it
export const nothingSaid: Said = { settled: '', open: '' }
export type LiveHeard = { text: string; step: TraceStep }
export type Live = Listener & {
  finish: (stoppedAt: number) => Promise<LiveHeard | null> // stoppedAt: the reader's last sound, or their tap
  heardNothing: () => boolean // Saaras listened to all of it and found no words
}

export const canHearLive = () => typeof window.AudioWorkletNode === 'function' && typeof window.WebSocket === 'function'

export function openLive(about: { book?: string; section?: string; lang?: string }, onSaid: (said: Said) => void): Live {
  let socket: WebSocket | null = null
  let node: AudioWorkletNode | null = null
  let worklet: Promise<boolean> = Promise.resolve(false)
  let session: Extract<LiveEvent, { event: 'session.begin' }> | null = null // there once Saaras is listening
  const waiting: ArrayBuffer[] = [] // sound from before then
  const parts: { text: string; final: boolean }[] = [] // one for each stretch of speech, in order
  let bytes = 0
  let updates = 0
  let began = 0
  let stopped = 0
  let asked = false // we have told Saaras the reader has stopped
  let outcome: 'open' | 'done' | 'failed' = 'open'
  let flushing: Promise<void> | null = null
  let flushed = () => {}
  let ready = () => {}
  let settled = () => {}
  const whenReady = new Promise<void>((resolve) => { ready = resolve })
  const whenSettled = new Promise<void>((resolve) => { settled = resolve })
  let readyBy = 0
  let finalBy = 0

  function end(how: 'done' | 'failed') {
    if (outcome !== 'open') return
    outcome = how
    clearTimeout(readyBy)
    clearTimeout(finalBy)
    waiting.length = 0
    node?.disconnect()
    socket?.close()
    ready()
    settled()
  }
  const fail = () => end('failed')

  const gotItAll = () => bytes / BYTES_A_MS >= stopped - began - MAY_MISS_MS
  const join = (from: { text: string }[]) => from.map((p) => p.text.trim()).filter(Boolean).join(' ')
  function show() {
    const all = parts.filter(Boolean)
    const firstOpen = all.findIndex((p) => !p.final)
    const cut = firstOpen < 0 ? all.length : firstOpen
    onSaid({ settled: join(all.slice(0, cut)), open: join(all.slice(cut)) })
  }

  function receive(heard: LiveEvent) {
    if (outcome !== 'open') return
    if (heard.event === 'session.begin') {
      session = heard
      clearTimeout(readyBy)
      for (const sound of waiting.splice(0)) socket?.send(sound)
      ready()
    } else if (heard.event === 'transcript.partial' || heard.event === 'transcript.final') {
      const final = heard.event === 'transcript.final'
      if (!final && parts[heard.utterance_idx]?.final) return
      parts[heard.utterance_idx] = { text: heard.text, final }
      updates += 1
      show()
    } else if (heard.event === 'session.end') {
      end(asked ? 'done' : 'failed')
    } else if (heard.event === 'error') {
      fail()
    }
  }

  function piece(sound: ArrayBuffer) {
    if (outcome !== 'open') return
    bytes += sound.byteLength
    if (session && socket?.readyState === WebSocket.OPEN) socket.send(sound)
    else waiting.push(sound)
  }

  const flush = () => (flushing ??= new Promise<void>((resolve) => {
    stopped = performance.now()
    if (!node || outcome !== 'open') return resolve()
    const late = window.setTimeout(resolve, 150)
    flushed = () => { clearTimeout(late); node?.disconnect(); resolve() }
    node.port.postMessage('flush')
  }))

  return {
    // In the tap, so the worklet is loading while the browser opens the microphone.
    prepare(context) {
      worklet = context.audioWorklet?.addModule(workletUrl).then(() => true, () => false) ?? Promise.resolve(false)
    },

    // The recorder starts once this resolves, so both hear the reader from the same moment. It never throws.
    async hear(source) {
      try {
        const loaded = await Promise.race([worklet, new Promise<boolean>((r) => setTimeout(r, WORKLET_WITHIN_MS, false))])
        if (!loaded || outcome !== 'open') return fail()
        const query = new URLSearchParams(Object.entries(about).filter((e): e is [string, string] => e[1] !== undefined))
        socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/live?${query}`)
        socket.onmessage = (message) => { try { receive(JSON.parse(message.data)) } catch { fail() } }
        socket.onerror = socket.onclose = fail
        readyBy = window.setTimeout(fail, READY_WITHIN_MS)
        node = new AudioWorkletNode(source.context, 'pcm')
        node.port.onmessage = ({ data }) => (data === 'flushed' ? flushed() : piece(data))
        source.connect(node).connect(source.context.destination) // it gives out silence; this only keeps it running
        began = performance.now()
      } catch {
        fail()
      }
    },

    flush,
    drop: fail,
    heardNothing: () => outcome === 'done' && gotItAll() && !join(parts.filter(Boolean)),

    async finish(stoppedAt) {
      if (!socket) return null
      await flush()
      await whenReady
      if (outcome === 'open' && socket.readyState === WebSocket.OPEN) {
        asked = true
        socket.send('{"event":"end"}')
        finalBy = window.setTimeout(fail, FINAL_WITHIN_MS)
      } else fail()
      await whenSettled

      const all = parts.filter(Boolean)
      const text = join(all)
      const whole = all.every((p) => p.final || !p.text.trim()) && gotItAll()
      if (outcome !== 'done' || !session || !whole || !text) return null
      return {
        text,
        step: {
          product: 'Saaras',
          model: session.model,
          endpoint: '/speech-to-text-realtime/ws',
          did: session.names ? 'Wrote your words down while you spoke, knowing the names in this book' : 'Wrote your words down while you spoke',
          ms: Math.max(1, Math.round(performance.now() - stoppedAt)),
          input: `${Math.round(bytes / 1000)} KB of sound`,
          output: text.slice(0, 300),
          numbers: { updateCount: updates },
        },
      }
    },
  }
}
