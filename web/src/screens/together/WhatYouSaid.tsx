// The quiet line under a tidied note: what Sarvam did, the words as they were said, and the way back to them.
import { useState } from 'react'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { tally, wordChanges, wordsIn } from '../../engine/word-changes'
import { changed, fitted, type Said } from './useSpokenNote'
import './WhatYouSaid.css'

function didWhat(out: number, fixed: number) {
  if (out === 1 && fixed === 1) return say('Tidied by Sarvam. One word was left out and one was put right.')
  if (out > 1 && fixed === 1) return say('Tidied by Sarvam. {n} words were left out and one was put right.', { n: out })
  if (out === 1 && fixed > 1) return say('Tidied by Sarvam. One word was left out and {n} were put right.', { n: fixed })
  if (out && fixed) return say('Tidied by Sarvam. {n} words were left out and {m} were put right.', { n: out, m: fixed })
  if (out) return out === 1 ? say('Tidied by Sarvam. One word was left out.') : say('Tidied by Sarvam. {n} words were left out.', { n: out })
  if (fixed) return fixed === 1 ? say('Tidied by Sarvam. One word was put right.') : say('Tidied by Sarvam. {n} words were put right.', { n: fixed })
  return say('Tidied by Sarvam.')
}

export function WhatYouSaid({ said, text, lang, onUse }: { said: Said; text: string; lang: LangCode; onUse: (words: string) => void }) {
  const [open, setOpen] = useState(false)
  if (!changed(said.heard, said.clean)) return null
  const raw = fitted(said.heard)
  const asSaid = text === raw
  const changes = wordChanges(said.heard, said.clean), { out, fixed } = tally(changes, said.heard)
  const h = wordsIn(said.heard), c = wordsIn(said.clean)
  const font = { fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--ui)` }
  return (
    <div className="WhatYouSaid">
      <p role="status">{asSaid ? say('These are your words as you said them.') : didWhat(out, fixed)}</p>
      <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>{open ? say('Close what you said') : say('See what you said')}</button>
      {open && (
        <div className="WhatYouSaid-open">
          <p className="WhatYouSaid-words" lang={lang} style={font}>
            {changes.map((change, i) => {
              const was = change.heard.map((w) => h[w]).join(' '), now = change.clean.map((w) => c[w]).join(' ')
              if (change.kind === 'out') return <span key={i}><del>{was}</del> </span>
              if (change.kind === 'fixed') return <span key={i}><del>{was}</del> <ins>{now}</ins> </span>
              return <span key={i}>{was || now} </span>
            })}
          </p>
          <button type="button" onClick={() => onUse(asSaid ? said.clean : raw)}>{asSaid ? say('Use the tidied words') : say('Use my words as I said them')}</button>
        </div>
      )}
    </div>
  )
}
