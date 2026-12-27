// The book's own thread: a knot for each thing the reader said, chapter after chapter, newest at the bottom.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { languageOf } from '../../engine/languages'
import type { Thought } from '../../engine/types'
import { Knot, ThreadPath } from '../../thread'
import { chapterInWords, say } from '../../engine/words'

const X = 14

export default function OwnThread({ thoughts }: { thoughts: Thought[] }) {
  const list = useRef<HTMLDivElement>(null)
  const [shape, setShape] = useState<{ knots: number[]; height: number }>({ knots: [], height: 0 })

  // The knots sit beside the first line of each thought, wherever the text has pushed it.
  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const measure = () => setShape({
      knots: [...el.querySelectorAll<HTMLElement>('[data-knot]')].map((n) => n.offsetTop + 14),
      height: el.offsetHeight,
    })
    measure()
    const watch = new ResizeObserver(measure)
    watch.observe(el)
    return () => watch.disconnect()
  }, [thoughts])

  const chapters = useMemo(() => {
    const groups: { name: string; thoughts: Thought[] }[] = []
    for (const t of thoughts) {
      const last = groups[groups.length - 1]
      if (last?.name === t.sectionId) last.thoughts.push(t)
      else groups.push({ name: t.sectionId, thoughts: [t] })
    }
    return groups
  }, [thoughts])

  // Between knots the thread wanders a little to one side and then the other.
  const d = useMemo(() => {
    let path = `M${X} 0`
    let from = 0
    for (const [i, y] of [...shape.knots, shape.height].entries()) {
      const side = i % 2 ? -7 : 7
      const third = (y - from) / 3
      path += ` C${X + side} ${from + third} ${X + side} ${y - third} ${X} ${y}`
      from = y
    }
    return path
  }, [shape])

  if (!thoughts.length) return null
  return (
    <section className="own-thread" aria-label={say('What you have said about this book')}>
      <svg className="own-thread__line" width={X * 2} height={shape.height} aria-hidden>
        {shape.height > 0 && <ThreadPath d={d} width={3} />}
        {shape.knots.map((y, i) => <Knot key={i} x={X} y={y} r={7} />)}
      </svg>
      <div ref={list} className="own-thread__list">
        {chapters.map((c, i) => (
          <div key={`${c.name}-${i}`} className="own-thread__chapter">
            <h3>{chapterInWords(c.name)}</h3>
            {c.thoughts.map((t) => (
              <p key={t.id} data-knot data-kind-of={t.kind} lang={t.lang} style={t.lang === 'en-IN' ? undefined : { fontFamily: `'${languageOf(t.lang).font}', var(--ui)` }}>{t.text}</p>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}
