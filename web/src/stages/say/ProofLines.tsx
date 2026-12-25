// The line that proves the answer, brought forward on its piece of the page, with the lines around it dimmed.
import type { CSSProperties, Ref } from 'react'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import type { ShownLine } from './useLines'

// English is set in the reading serif; every other script in its own Anek.
export const readingFont = (lang: LangCode): CSSProperties => ({ fontFamily: lang === 'en-IN' ? 'var(--read)' : `'${languageOf(lang).font}', var(--read)` })

function Words({ line }: { line: ShownLine }) {
  return <span lang={line.shownLang} style={readingFont(line.shownLang)}>{line.shown} </span>
}

export default function ProofLines({ lines, lineIds, lineRef, loose }: { lines: ShownLine[]; lineIds: string[]; lineRef?: Ref<HTMLElement>; loose?: boolean }) {
  const first = lines.findIndex((l) => lineIds.includes(l.id))
  if (first < 0) return null
  // Lines that follow each other are one piece; a proof further on gets a piece of its own below.
  let last = first
  while (last + 1 < lines.length && lineIds.includes(lines[last + 1].id)) last++
  const proof = lines.slice(first, last + 1)
  const elsewhere = lines.slice(last + 1).filter((l) => lineIds.includes(l.id))
  const before = lines[first - 1]
  const after = lines[last + 1]
  const originals = proof.map((l) => l.original).filter(Boolean).join(' ')

  return (
    <div className="ProofLines" data-loose={loose}>
      <p className="ProofLines-near" data-side="before">{before && <Words line={before} />}</p>
      <figure className="ProofLines-line" ref={lineRef}>
        <blockquote>{proof.map((l) => <Words key={l.id} line={l} />)}</blockquote>
        {originals && <figcaption lang="en-IN">{originals}</figcaption>}
      </figure>
      {after && !elsewhere.includes(after) && <p className="ProofLines-near" data-side="after"><Words line={after} /></p>}
      {elsewhere.map((l) => <p key={l.id} className="ProofLines-also"><Words line={l} /></p>)}
    </div>
  )
}
