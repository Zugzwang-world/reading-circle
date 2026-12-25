// The line that proves the answer, brought forward on its piece of the page, with the lines around it dimmed.
import type { CSSProperties, Ref } from 'react'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import type { ShownLine } from './useLines'

// English is set in the reading serif; every other script in its own Anek.
export const readingFont = (lang: LangCode): CSSProperties => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)` })

const wordsOf = (text: string) => new Set(text.toLowerCase().split(/[\s.,;:!?"'।]+/).filter((w) => w.length > 3))
// When several lines prove the answer, the one that shares the most words with it comes forward.
export function mainProof(lines: ShownLine[], lineIds: string[], expected: string): ShownLine | undefined {
  const wanted = wordsOf(expected)
  const shared = (l: ShownLine) => [...wordsOf(l.shown)].filter((w) => wanted.has(w)).length
  return lines.filter((l) => lineIds.includes(l.id)).sort((a, b) => shared(b) - shared(a) || a.n - b.n)[0]
}

type Props = { lines: ShownLine[]; main: ShownLine; lineIds?: string[]; lineRef?: Ref<HTMLElement>; loose?: boolean }

export default function ProofLines({ lines, main, lineIds = [], lineRef, loose }: Props) {
  // The main line, its two neighbours, and any other line that is part of the proof, in the order of the page.
  const near = lines.filter((l) => l.id === main.id || Math.abs(l.n - main.n) === 1 || lineIds.includes(l.id))
  return (
    <div className="ProofLines" data-loose={loose}>
      {near.map((l) => l.id === main.id
        ? (
          <figure key={l.id} className="ProofLines-line" ref={lineRef}>
            <blockquote lang={l.shownLang} style={readingFont(l.shownLang)}>{l.shown}</blockquote>
            {l.original && <figcaption>{l.original}</figcaption>}
          </figure>
        )
        : <p key={l.id} className="ProofLines-near" data-proof={lineIds.includes(l.id)} data-next={l.n === main.n + 1} lang={l.shownLang} style={readingFont(l.shownLang)}><span>{l.shown}</span></p>)}
    </div>
  )
}
