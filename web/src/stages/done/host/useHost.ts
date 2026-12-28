// The host for React: getting a talk ready, holding it, and what came out of it. The screens only draw what is here.
import { useEffect, useRef, useState } from 'react'
import { useMotionValue } from 'motion/react'
import { api } from '../../../engine/api'
import type { HostPoint, HostReadyReply, HostReadyRequest } from '../../../engine/api-types'
import { useReader } from '../../../engine/store'
import { showTrace } from '../../../engine/trace'
import { SAMPLE_BOOK } from '../../../screens/together/sample'
import { startTalk, type EndedBy, type Failed, type Ready, type Talk, type TalkEvent, type Turn } from './liveTalk'
import { canHost, forReader, forSample, type Friend } from './material'
import type { Times } from './talkRules'

export { canHost }
export type { EndedBy, Failed, Friend, Ready, Turn }

export type HostState =
  | { at: 'idle' | 'preparing' | 'not-ready' | 'ready' | 'opening' }
  // words: what the host said last. place: which of ready.points the talk is at.
  | { at: 'talking'; turn: Turn; words: string; place: number; windingDown: boolean }
  | { at: 'ended'; by: EndedBy }
  | { at: 'failed'; why: Failed }

export type Held = { friends: Friend[]; said: HostReadyRequest['said'] }

/** sample: the circle we wrote, on its own book. times: only a test hands in other ones. */
type Options = { sample?: boolean; times?: Times }

export function useHost(bookId: string, { sample = false, times }: Options = {}) {
  const lang = useReader((r) => r.lang)
  const [state, setState] = useState<HostState>({ at: 'idle' })
  const [ready, setReady] = useState<Ready | null>(null)
  const [said, setSaid] = useState<string[]>([]) // what the reader said, by place
  const [held, setHeld] = useState<Held | null>(null) // what the talk is being prepared from, to be seen while they wait
  const friends = useRef<Friend[]>([])
  const asked = useRef<(Held & { key: string; reply: Promise<HostReadyReply> }) | null>(null) // never paid for twice
  const talked = useRef({ since: 0, times: 0 }) // for "What Sarvam did": when the talk began, and how often they were heard
  const talk = useRef<Talk | null>(null)
  const turn = useRef(0) // goes up whenever what is on its way is no longer wanted
  const hostLoud = useMotionValue(0) // 0 to 1. Motion values, so that nothing is drawn again for them
  const readerLoud = useMotionValue(0)

  // Another book or language, or the screen is left: what was prepared or said belongs to what was there before.
  useEffect(() => {
    setState({ at: 'idle' })
    setReady(null)
    setSaid([])
    return () => {
      turn.current++
      talk.current?.stop()
      talk.current = null
      hostLoud.set(0)
      readerLoud.set(0)
    }
  }, [bookId, sample, lang])

  async function prepare() {
    if (talk.current) return
    const mine = ++turn.current
    if (!sample && !canHost(bookId)) return setState({ at: 'not-ready' })
    setState({ at: 'preparing' })
    const key = `${sample ? 'sample' : bookId} ${lang}`
    try {
      if (asked.current?.key !== key) {
        const { request, friends } = sample ? forSample(lang) : forReader(bookId, lang)
        asked.current = { key, friends, said: request.said, reply: api.hostReady(request).then((reply) => { showTrace('Got the talk ready', reply.trace); return reply }) }
      }
      const { reply, friends: theirs, said: own } = asked.current
      setHeld({ friends: theirs, said: own })
      const got = await reply
      if (turn.current !== mine) return
      if (!got.ready) return setState({ at: 'not-ready' })
      friends.current = theirs
      setReady(got)
      setSaid([])
      setState({ at: 'ready' })
    } catch {
      asked.current = null
      if (turn.current === mine) setState({ at: 'not-ready' })
    }
  }

  function hear(event: TalkEvent) {
    if (event.type === 'loud') {
      hostLoud.set(event.host)
      readerLoud.set(event.reader)
    } else if (event.type === 'opening') {
      setState({ at: 'opening' })
    } else if (event.type === 'said') {
      talked.current.times++
      setSaid((old) => Object.assign([...old], { [event.place]: event.answer }))
    } else if (event.type === 'ended' || event.type === 'failed') {
      talk.current = null
      traceTalk(talked.current)
      setState(event.type === 'ended' ? { at: 'ended', by: event.by } : { at: 'failed', why: event.why })
    } else {
      talked.current.since ||= Date.now()
      setState((old) => {
        const was = old.at === 'talking' ? old : { at: 'talking' as const, turn: 'host' as Turn, words: '', place: 0, windingDown: false }
        if (event.type === 'winding-down') return { ...was, windingDown: true }
        return { ...was, turn: event.type, place: event.place, words: event.type === 'host' ? event.words : was.words }
      })
    }
  }

  /** Call it from the tap itself. After a talk that failed it may be called again. */
  function begin() {
    if (!ready || talk.current) return
    asked.current = null // the next prepare() is for another talk
    talked.current = { since: 0, times: 0 }
    setSaid([])
    const mine = ++turn.current
    talk.current = startTalk({ ready, lang, bookId: sample ? SAMPLE_BOOK : bookId }, (event) => { if (turn.current === mine) hear(event) }, times)
  }

  /** "That is enough for me." */
  const finish = () => talk.current?.finish()

  /** Whose notes stand at this line. The reader's own words are not among them: see point.whose. */
  const who = (point: HostPoint): Friend[] => point.whose.flatMap((w) => (typeof w === 'number' && friends.current[w] ? [friends.current[w]] : []))

  /** What the reader had said at this line while reading, when it is one of the things the host was given. */
  const mine = (point: HostPoint): string | undefined => held?.said.find((s) => s.section === point.sectionId && s.line === point.lineId)?.text ?? held?.said.find((s) => s.section === point.sectionId)?.text

  const answers = (ready?.points ?? []).flatMap((point, i) => (said[i] ? [{ point, words: said[i] }] : []))

  return { state, ready, held, answers, who, mine, hostLoud, readerLoud, prepare, begin, finish }
}

// The talk itself, told as one step: how long it was and how often the reader was heard. Nothing of what was said.
function traceTalk({ since, times }: { since: number; times: number }) {
  if (!since) return
  const ms = Date.now() - since
  showTrace('Talked the book over out loud', [{ product: 'Sarvam Voice Agents', model: 'Reading Circle host', did: `Talked with you for ${Math.round(ms / 1000)} seconds and heard you ${times === 1 ? 'once' : `${times} times`}`, ms }])
}
