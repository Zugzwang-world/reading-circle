// The writer's own voice for one note, step by step: asked, copied, heard, sealed. The screens only draw what this says.
// A copy that is not tied into a note is taken back at Sarvam when it is left out or the cloth is closed.
import { useEffect, useRef, useState } from 'react'
import { useClip } from '../../audio/useClip'
import { joined } from '../../audio/wav'
import { api } from '../../engine/api'
import type { NoteSaid, TraceStep, VoiceCopy } from '../../engine/api-types'
import { keepCopy } from '../../engine/my-voice'
import type { Version } from '../../engine/together'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'

const ENOUGH = 8 // seconds of sound: less makes a poor copy
const SEAL_WAIT = 8000 // milliseconds the folding will wait for a seal

export type VoiceStep =
  | { at: 'ask' } | { at: 'no' } | { at: 'making' } | { at: 'more'; why: 'short' | 'unclear' } | { at: 'made' } | { at: 'failed' }
// How the hearing stands. words: the note's words it was made from. text: what is being said, perhaps in another language.
// versions: how many translations Sarvam wrote of them, when the reply shows it.
export type Heard = { lang: LangCode; words: string; text: string; versions?: number; state: 'getting' | 'ready' | 'blocked' | 'unsure' | 'failed' }
type Sound = { url: string; text: string; proof?: string; versions?: number }
// Every step of the reply's trace but the check itself is one version a translator wrote.
const written = (trace: TraceStep[]) => trace.filter((s) => s.product !== 'Sarvam Prism' && s.product !== 'This app').length || undefined

export function useOwnVoice(note: NoteSaid, takes: Blob[], setTakes: (takes: Blob[]) => void, theirTongue: LangCode) {
  const [step, setStep] = useState<VoiceStep>({ at: 'ask' })
  const [heard, setHeard] = useState<Heard | null>(null)
  const clip = useClip()
  const now = useRef({ note, theirTongue })
  now.current = { note, theirTongue }
  const copy = useRef<VoiceCopy | null>(null)
  const turn = useRef(0) // goes up whenever what is on its way no longer matters
  const seals = useRef(new Map<string, string>())
  const sounds = useRef(new Map<string, Sound>())
  const once = useRef(false) // one language has been answered for, so a later failure loses only that hearing
  const tying = useRef(false)

  // The phone remembers a copy once a note is tied to it. One left out is taken back at once, and is only remembered
  // if Sarvam still has it, so that taking the voice back later asks again.
  const takeBackNow = (made: VoiceCopy) => void api.takeVoiceBack([made]).then((reply) => { if (reply.left.length) void keepCopy(made) }, () => void keepCopy(made))
  function drop() {
    if (copy.current) takeBackNow(copy.current)
    copy.current = null
    once.current = false
    seals.current.clear()
    sounds.current.clear()
  }
  useEffect(() => () => { turn.current++; if (!tying.current) drop() }, [])
  function give(up: 'no' | 'failed') {
    turn.current++
    clip.stop()
    drop()
    setHeard(null)
    setStep({ at: up })
  }

  async function sealed(made: VoiceCopy) {
    const said = now.current.note, key = JSON.stringify(said)
    const seal = seals.current.get(key) ?? (await api.sealVoice(made, said)).seal
    seals.current.set(key, seal)
    return seal
  }

  function versionFor(lang: LangCode): Version | undefined {
    const sound = sounds.current.get(`${lang} ${now.current.note.words}`)
    return sound?.proof ? { lang, text: sound.text, proof: sound.proof } : undefined
  }

  async function make(from: Blob[]) {
    const mine = ++turn.current
    setStep({ at: 'making' })
    setHeard(null)
    try {
      const { wav, seconds } = await joined(from)
      if (mine !== turn.current) return
      if (seconds < ENOUGH) return setStep({ at: 'more', why: 'short' })
      const reply = await api.makeVoice(wav, { book: now.current.note.book, lang: now.current.note.lang })
      showTrace('Made a copy of your voice', reply.trace)
      if ('problem' in reply) { if (mine === turn.current) setStep({ at: 'more', why: reply.problem }); return }
      if (mine !== turn.current) return takeBackNow(reply.copy)
      copy.current = reply.copy
      setStep({ at: 'made' })
      void hear(now.current.theirTongue)
    } catch {
      if (mine === turn.current) give('failed')
    }
  }

  // Carries the words into a language, has them said in the copy, and plays them.
  async function hear(lang: LangCode) {
    const made = copy.current
    if (!made) return
    const mine = ++turn.current
    const said = now.current.note, key = `${lang} ${said.words}`
    const stands = (state: Heard['state'], sound?: Sound) => setHeard({ lang, words: said.words, text: sound?.text ?? '', versions: sound?.versions, state })
    clip.stop()
    try {
      let sound = sounds.current.get(key)
      if (!sound) {
        stands('getting')
        let text = said.words, proof: string | undefined, versions: number | undefined
        if (lang !== said.lang) {
          const reply = await api.carry({ text: said.words, from: said.lang, to: lang, closely: true })
          showTrace('Put your words into their language', reply.trace)
          if (mine !== turn.current) return
          if (reply.unsure || !reply.proof) { once.current = true; return stands('unsure') }
          text = reply.text.trim()
          proof = reply.proof
          versions = written(reply.trace)
        }
        const spoken = await api.sayInVoice({ seal: await sealed(made), note: said, text, lang, proof })
        showTrace('Said it in your voice', spoken.trace)
        sound = { url: spoken.url, text, proof, versions }
        sounds.current.set(key, sound)
      }
      if (mine !== turn.current) return
      once.current = true
      stands('ready', sound)
      if (!(await clip.play(sound.url)) && mine === turn.current) stands('blocked', sound)
    } catch {
      if (mine !== turn.current) return
      if (once.current) stands('failed')
      else give('failed')
    }
  }

  return {
    step, heard, playing: clip.playing, level: clip.level,
    words: note.words, wrote: note.lang,
    // The three below are called straight from a tap, so that the sound may start when it comes.
    yes() { clip.unlock(); void make(takes) },
    pick(lang: LangCode) { clip.unlock(); void hear(lang) },
    again() { if (heard) { clip.unlock(); void hear(heard.lang) } },
    unlock: clip.unlock,
    no: () => setStep({ at: 'no' }),
    ask: () => setStep({ at: 'ask' }),
    leaveOut: () => give('no'),
    /** One more recording. After a noisy one it takes the others' place, otherwise it joins them. */
    more(sound: Blob) {
      const all = step.at === 'more' && step.why === 'unclear' ? [sound] : [...takes, sound]
      setTakes(all)
      void make(all)
    },
    /** At the folding: the seal for the note exactly as it is now, and the version of it the writer heard, in their language
     *  if there is one. failed: they said yes and it cannot go. */
    async seal(): Promise<{ seal?: string; heard?: Version; failed: boolean }> {
      const made = copy.current
      if (!made) return { failed: step.at === 'more' }
      turn.current++
      clip.stop()
      tying.current = true
      try {
        const late = new Promise<never>((_, no) => setTimeout(no, SEAL_WAIT))
        return { seal: await Promise.race([sealed(made), late]), heard: versionFor(theirTongue) ?? (heard ? versionFor(heard.lang) : undefined), failed: false }
      } catch {
        drop()
        return { failed: true }
      }
    },
    /** The note is tied with its seal, so the copy stays, and is remembered as that note's. */
    tied(noteId: string) {
      if (copy.current) void keepCopy(copy.current, noteId)
      copy.current = null
    },
  }
}
export type OwnVoiceState = ReturnType<typeof useOwnVoice>
