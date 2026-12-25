// The section folded away: every word is a stitch as long as the word, so the page keeps its real shape without
// giving the answer away. While Sarvam works on these lines, the thread is sewn through them one after another.
import { memo, useEffect, useRef, useState } from 'react'
import type { Section } from '../../engine/types'

const PER_LINE = 230 // milliseconds the thread spends on one line

export default memo(function Stitches({ section, sewing }: { section: Section; sewing: boolean }) {
  const page = useRef<HTMLDivElement>(null)
  const bead = useRef<HTMLSpanElement>(null)
  const [at, setAt] = useState(-1)
  const count = section.paragraphs.reduce((n, p) => n + p.lines.length, 0)

  useEffect(() => {
    if (!sewing) return setAt(-1)
    setAt(0)
    const clock = window.setInterval(() => setAt((n) => (n + 1) % (count + 2)), PER_LINE)
    return () => clearInterval(clock)
  }, [sewing, count])

  // The bead leads the thread: it waits at the end of the line being sewn.
  useEffect(() => {
    const line = page.current?.querySelector<HTMLElement>(`[data-n="${at}"]`)
    const last = line?.lastElementChild as HTMLElement | null
    if (last && bead.current) bead.current.style.transform = `translate(${last.offsetLeft + last.offsetWidth}px, ${last.offsetTop}px)`
  }, [at])

  let n = -1
  return (
    <div className="Stitches" ref={page} data-sewing={sewing} aria-hidden>
      {section.paragraphs.map((p) => (
        <p key={p.id}>
          {p.lines.map((line) => {
            n++
            return (
              <span key={line.id} data-n={n} data-state={n === at ? 'now' : n < at ? 'sewn' : 'plain'}>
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
