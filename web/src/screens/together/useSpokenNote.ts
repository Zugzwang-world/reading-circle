// What the cloth remembers of a note that was said aloud: the recordings, the language they were in, and the words
// as they were heard beside the words as they were written. All of it stays in memory and goes with the cloth.
import { useRef, useState } from 'react'
import { MOST_WORDS } from '../../engine/together'
import type { LangCode } from '../../engine/types'
import { wordChanges, tally } from '../../engine/word-changes'
import type { SaidAloud } from './SayIt'

export const fitted = (words: string) => [...words].slice(0, MOST_WORDS).join('')
const after = (old: string, more: string) => `${old.trim()} ${more}`.trim()
export type Said = { heard: string; clean: string }

export function useSpokenNote(text: string, write: (words: string) => void) {
  const [takes, setTakes] = useState<Blob[]>([])
  const [lang, setLang] = useState<LangCode | null>(null) // the language they were heard to speak
  const [said, setSaid] = useState<Said | null>(null)
  const [untangle, setUntangle] = useState<{ from: string; to: string } | null>(null) // words coming untangled just now

  // A recording can end long after it began, and the writer may have typed meanwhile.
  const now = useRef({ text, said })
  now.current = { text, said }

  function add(spoken: SaidAloud) {
    const { text, said } = now.current
    const next = fitted(after(text, spoken.text))
    write(next)
    setTakes((all) => [...all, spoken.sound])
    if (spoken.lang) setLang(spoken.lang)
    // Words cut off for length were not left out by anybody, so nothing is said about tidying then.
    if (next !== after(text, spoken.text)) return setSaid(null)
    const before = said && said.clean === text ? said : { heard: text, clean: text }
    setSaid({ heard: after(before.heard, spoken.heard), clean: next })
    const from = after(text, spoken.heard)
    if (spoken.tidied && changed(from, next)) setUntangle({ from, to: next })
  }
  return {
    takes, setTakes, lang: text.trim() ? lang : null, said, untangle, add, untangled: () => setUntangle(null),
    forget: () => { setTakes([]); setSaid(null); setUntangle(null) },
  }
}

/** Whether any word differs. Capitals and commas alone are not worth showing. */
export function changed(heard: string, clean: string) {
  const changes = wordChanges(heard, clean), { out, fixed } = tally(changes, heard)
  return out > 0 || fixed > 0 || changes.some((c) => c.kind === 'in')
}
