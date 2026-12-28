// A note heard in the voice of the person who left it: asked for once for each language, then played.
import { useEffect, useRef, useState } from 'react'
import { useClip } from '../../audio/useClip'
import { api, Gone } from '../../engine/api'
import { useSarvam } from '../../engine/awake'
import { forgetSeal, sealed } from '../../engine/my-voice'
import { hasPart } from '../../engine/parts'
import type { Arrived } from '../../engine/together'
import { showTrace } from '../../engine/trace'
import type { LangCode } from '../../engine/types'
import type { Shown, Speaking } from './TwoTongues'

export function useTheirVoice(note: Arrived, aloud: Shown) {
  const clip = useClip()
  const sarvam = useSarvam()
  const [state, setState] = useState<'ready' | 'getting' | 'failed' | 'gone'>('ready')
  const [spoken, setSpoken] = useState<LangCode>(note.lang)
  const sounds = useRef(new Map<string, string>())
  const turn = useRef(0)
  useEffect(() => () => void turn.current++, [])

  // What will be heard: the version in the reader's language when the server will say it, and otherwise the writer's own.
  const translated = aloud.lang !== note.lang && !!aloud.proof
  const { text, lang } = translated ? aloud : { text: note.words, lang: note.lang }

  function stop() {
    turn.current++
    clip.stop()
    setState((was) => (was === 'getting' ? 'ready' : was))
  }

  async function hear() {
    const mine = ++turn.current
    const key = `${lang} ${text}`
    clip.unlock()
    setSpoken(lang)
    try {
      let url = sounds.current.get(key)
      if (!url) {
        setState('getting')
        const said = { book: note.bookId, section: note.sectionId, line: note.lineId, lang: note.lang, words: note.words }
        const reply = await api.sayInVoice({ seal: note.voice!, note: said, text, lang, proof: translated ? aloud.proof : undefined })
        showTrace('Said the note in their voice', reply.trace)
        url = reply.url
        sounds.current.set(key, url)
      }
      if (mine !== turn.current) return
      await clip.play(url) // where the browser wants another tap, the same button plays it at once
      if (mine === turn.current) setState('ready')
    } catch (err) {
      if (mine !== turn.current) return
      if (!(err instanceof Gone)) return setState('failed')
      forgetSeal(note.id)
      setState('gone')
    }
  }

  const speaking: Speaking | undefined = clip.playing ? { lang: spoken, at: clip.said } : undefined
  return {
    offered: hasPart('voice') && (state === 'gone' || (sarvam && sealed(note.id) === 'on')),
    state, lang, translated, playing: clip.playing, speaking, asking: state === 'getting' ? spoken : undefined, level: clip.level, hear, stop,
  }
}
