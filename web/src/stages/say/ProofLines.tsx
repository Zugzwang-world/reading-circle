// The line that proves the answer, brought forward on its piece of the page, with the lines around it dimmed.
import type { CSSProperties, Ref } from 'react'
import { languageOf } from '../../engine/languages'
import { partThatAnswers, telling } from '../../engine/part-of-line'
import type { LangCode } from '../../engine/types'
import type { ShownLine } from './useLines'

// English is set in the reading serif; every other script in its own Anek.
export const readingFont = (lang: LangCode): CSSProperties => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)` })

// When several lines prove the answer, the one that says most of it comes forward. A word counts for more the fewer lines
// of the section have it: everybody is "the boys" on this page, but only one line rolls the log. The words of the question
// count a little too. Tried on the 493 questions written with the books: of the proof line and its four neighbours this
// picks the right one 452 times. Counting shared words alone did 403 times.
export function mainProof(lines: ShownLine[], lineIds: string[], { question, expected }: { question: string; expected: string }): ShownLine | undefined {
  const answer = new Set(telling(expected)), asked = new Set(telling(question))
  const words = new Map(lines.map((l) => [l.id, new Set(telling(l.shown))]))
  const linesWith = (w: string) => lines.filter((l) => words.get(l.id)!.has(w)).length
  const says = (l: ShownLine) => [...words.get(l.id)!].reduce((sum, w) => sum + (answer.has(w) ? 1 : asked.has(w) ? 0.2 : 0) / linesWith(w), 0)
  return lines.filter((l) => lineIds.includes(l.id)).map((l) => ({ l, says: says(l) })).sort((a, b) => b.says - a.says || a.l.n - b.l.n)[0]?.l
}

export function Meaning({ of }: { of: ShownLine }) {
  return of.meaning ? <span className="ProofLines-meaning" lang={of.meaning.lang} style={readingFont(of.meaning.lang)}>{of.meaning.text}</span> : null
}

// A very long line can fill the screen. Where one part of it answers, that part is marked and the rest steps back.
function Marked({ text, answer }: { text: string; answer?: string }) {
  const part = answer ? partThatAnswers(text, answer) : null
  if (!part) return text
  return <span className="ProofLines-rest">{text.slice(0, part.from)}<mark>{text.slice(part.from, part.to)}</mark>{text.slice(part.to)}</span>
}

type Props = { lines: ShownLine[]; main: ShownLine; lineIds?: string[]; lineRef?: Ref<HTMLElement>; loose?: boolean; answer?: string }

export default function ProofLines({ lines, main, lineIds = [], lineRef, loose, answer }: Props) {
  // The main line, its two neighbours, and any other line that is part of the proof, in the order of the page.
  const near = lines.filter((l) => l.id === main.id || Math.abs(l.n - main.n) === 1 || lineIds.includes(l.id))
  return (
    <div className="ProofLines" data-loose={loose}>
      {near.map((l) => l.id === main.id
        ? (
          <figure key={l.id} className="ProofLines-line" ref={lineRef}>
            <blockquote lang={l.shownLang} style={readingFont(l.shownLang)}><Marked text={l.shown} answer={answer} /></blockquote>
            {l.original && <figcaption>{l.original}</figcaption>}
            {l.meaning && <figcaption><Meaning of={l} /></figcaption>}
          </figure>
        )
        : <p key={l.id} className="ProofLines-near" data-proof={lineIds.includes(l.id)} data-next={l.n === main.n + 1} lang={l.shownLang} style={readingFont(l.shownLang)}><span>{l.shown}</span><Meaning of={l} /></p>)}
    </div>
  )
}
