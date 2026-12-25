// The section folded away: every word is a stitch as long as the word, so the page keeps its real shape without
// giving the answer away. While Sarvam writes the question, the thread is sewn through the lines one after another.
// While it checks an answer, AnswerThread looks through the same lines and marks the one it is at.
import { memo, useEffect, useRef } from 'react'
import type { Section } from '../../engine/types'

const PER_LINE = 230 // milliseconds the thread spends on one line

export default memo(function Stitches({ section, sewing }: { section: Section; sewing: boolean }) {
  const page = useRef<HTMLDivElement>(null)
  const bead = useRef<HTMLSpanElement>(null)

  // Written straight to the page: a section has hundreds of stitches, too many to render again for every line.
  useEffect(() => {
    if (!sewing) return
    const rows = [...page.current!.querySelectorAll<HTMLElement>('[data-n]')]
    let at = -1
    const sew = () => {
      at = (at + 1) % (rows.length + 2)
      if (!at) rows.forEach((row) => row.setAttribute('data-state', 'plain'))
      rows[at - 1]?.setAttribute('data-state', 'sewn')
      rows[at]?.setAttribute('data-state', 'now')
      const last = rows[at]?.lastElementChild as HTMLElement | null
      // The bead leads the thread: it waits at the end of the line being sewn.
      if (last && bead.current) bead.current.style.transform = `translate(${last.offsetLeft + last.offsetWidth}px, ${last.offsetTop}px)`
    }
    sew()
    const clock = window.setInterval(sew, PER_LINE)
    return () => { clearInterval(clock); rows.forEach((row) => row.setAttribute('data-state', 'plain')) }
  }, [sewing, section])

  let n = -1
  return (
    <div className="Stitches" ref={page} data-sewing={sewing} aria-hidden>
      {section.paragraphs.map((p) => (
        <p key={p.id}>
          {p.lines.map((line) => {
            n++
            return (
              <span key={line.id} data-n={n} data-state="plain">
                {line.text.split(/\s+/).map((word, i) => <i key={i} style={{ width: `${Math.max(2, word.length)}ch` }} />)}
              </span>
            )
          })}
        </p>
      ))}
      <span className="Stitches-bead" ref={bead} />
    </div>
  )
})
