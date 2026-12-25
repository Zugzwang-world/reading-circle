// The notes as they were read, each written row on its own stitched line. Tap a word that was read wrong to mend it.
import { useRef, useState, type CSSProperties, type FormEvent, type MouseEvent } from 'react'
import type { HandwritingReply } from '../../engine/api-types'
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'
import { say } from '../../engine/words'
import { Button, Icon } from '../../ui/parts'

type Props = { read: HandwritingReply; onTold: (text: string, lang: LangCode) => void }
// One word of a row, or the whole row when it was opened from the keyboard.
type Fix = { row: number; word: number | null; text: string }

// "Chapter 3" on a row of its own at the top is a heading, so it is set off from what follows.
function asOneText(rows: string[]): string {
  const [first = '', ...rest] = rows
  const heading = rest.length > 0 && first.split(' ').length <= 4 && !/[.,:;?!।]$/.test(first)
  return [heading ? `${first}:` : first, ...rest].join(' ')
}

export default function NotesSlip({ read, onTold }: Props) {
  const [rows, setRows] = useState(read.lines)
  const [fix, setFix] = useState<Fix | null>(null)
  const slip = useRef<HTMLOListElement>(null)
  const font = { fontFamily: `'${languageOf(read.lang).font}', var(--ui)` }

  const tap = (e: MouseEvent) => {
    const word = (e.target as HTMLElement).closest<HTMLElement>('[data-w]')
    if (word) setFix({ row: Number(word.dataset.row), word: Number(word.dataset.w), text: word.textContent ?? '' })
  }
  // The keyboard goes back to the row it came from.
  const close = () => {
    const row = fix?.row ?? 0
    setFix(null)
    requestAnimationFrame(() => slip.current?.querySelectorAll('li')[row]?.focus({ preventScroll: true }))
  }
  const mend = (e: FormEvent) => {
    e.preventDefault()
    if (!fix) return
    const words = rows[fix.row].split(' ')
    if (fix.word === null) words.splice(0, words.length, fix.text)
    else words[fix.word] = fix.text
    const text = words.join(' ').replace(/\s+/g, ' ').trim()
    setRows(text ? rows.map((r, i) => (i === fix.row ? text : r)) : rows.filter((_, i) => i !== fix.row)) // emptied: the row goes
    close()
  }

  return (
    <>
      <ol className="slip" ref={slip} lang={read.lang} style={font} onClick={tap}>
        {rows.map((row, r) => (
          <li key={r} style={{ '--i': Math.min(r, 14) } as CSSProperties} tabIndex={0} role="button" aria-label={say('Line {n}: {text}. Press Enter to correct it', { n: r + 1, text: row })}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return
              e.preventDefault() // or the same key press would go on into the field and send it
              setFix({ row: r, word: null, text: row })
            }}>
            {row.split(' ').map((word, w) => <span key={w}><span data-row={r} data-w={w} data-fixing={(fix?.row === r && fix.word === w) || undefined}>{word}</span> </span>)}
          </li>
        ))}
      </ol>
      {fix ? (
        <form className="slip-fix" onSubmit={mend} onKeyDown={(e) => { if (e.key === 'Escape') close() }}>
          <label>{fix.word === null ? say('What does this line say?') : say('What does this word say?')}
            <input autoFocus lang={read.lang} style={font} value={fix.text} maxLength={300} autoComplete="off" autoCapitalize="off" spellCheck={false} onFocus={(e) => e.target.select()} onChange={(e) => setFix({ ...fix, text: e.target.value })} />
          </label>
          <div className="own-actions"><Button type="submit">{say('Mend it')}</Button><Button type="button" tone="ghost" onClick={close}>{say('Leave it')}</Button></div>
        </form>
      ) : (
        <>
          <p className="slip-note">{say('Sarvam Vision read this in {n} seconds. Tap a word that is wrong.', { n: (read.step.ms / 1000).toFixed(1) })}</p>
          <div className="own-actions"><Button disabled={rows.length === 0} onClick={() => onTold(asOneText(rows), read.lang)}>{say('That’s what happened')}<Icon name="arrow" /></Button></div>
        </>
      )}
    </>
  )
}
