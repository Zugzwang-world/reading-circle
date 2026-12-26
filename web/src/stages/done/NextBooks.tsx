// The thread runs on from the finished cloth to the next book. The reason comes from what the reader said.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { say } from '../../engine/words'
import type { Book } from '../../engine/types'
import { api } from '../../engine/api'
import { getReader } from '../../engine/store'
import { showTrace } from '../../engine/trace'
import { nextInOrder, rememberOffer } from '../../engine/next-book'
import { go, routes } from '../../engine/router'
import { books, getBook } from '../../books'
import { inShelfOrder } from '../../screens/shelf/kinds'
import { Bead, Cloth, Knot, ThreadPath } from '../../thread'
import { Button } from '../../ui/parts'
import { threadThrough, useKnots } from './useKnots'
import './NextBooks.css'

type Pick = { book: Book; reason: string }

// finished: the id of the book just closed, from the shelf or brought by the reader. words: what they said about it.
type Props = { finished: string; words: string[]; show: boolean; children?: ReactNode }

export default function NextBooks({ finished, words, show, children }: Props) {
  const [picks, setPicks] = useState<Pick[]>()
  const [fromWords, setFromWords] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const seen = useInView(box, { once: true, amount: 0.15 })
  const still = useReducedMotion()
  const { w, h, at } = useKnots(box, picks)

  useEffect(() => {
    let gone = false
    const { finished: done, lang } = getReader()
    const left = books.filter((b) => b.id !== finished && !done[b.id])
    // A book from the shelf leads to one like it. A brought book has no kind to go by, so the shelf's own order stands.
    const shelved = getBook(finished)
    // Without a reason from their words, the book's own description is shown, and nothing pretends otherwise.
    const plain = () => (shelved ? nextInOrder(shelved, left) : inShelfOrder(left)).slice(0, 3).map((book) => ({ book, reason: say(book.blurb) }))
    api.next({ finished, done: Object.keys(done), thoughts: words, lang })
      .then((r) => {
        if (gone) return
        showTrace('Found your next book', r.trace)
        const found = r.picks.map((p) => ({ book: getBook(p.book), reason: p.reason })).filter((p): p is Pick => Boolean(p.book && p.book.id !== finished))
        setPicks(found.length ? found.map((p) => ({ ...p, reason: (words.length && p.reason) || say(p.book.blurb) })) : plain())
        setFromWords(words.length > 0 && found.some((p) => p.reason))
      })
      .catch(() => { if (!gone) setPicks(plain()) })
    return () => { gone = true }
  }, [finished])

  // Once they have seen it, this is the book a note will offer later.
  useEffect(() => { if (show && seen && picks?.[0]) rememberOffer(finished, picks[0].book.id) }, [show, seen, picks, finished])

  const start = { x: at[0]?.x ?? 20, y: -8 }
  return (
    <section className="nextBooks" ref={box} data-show={show || undefined}>
      <svg className="nextBooks-thread" width={w} height={h} aria-hidden>
        {at.length > 0 && <ThreadPath d={threadThrough([start, ...at], 8)} progress={show && (seen || still) ? 1 : 0} slack={seen ? 0 : 0.6} width={3.4} />}
        {at.map((p, i) => <Knot key={i} x={p.x} y={p.y} r={i ? 7 : 10} tied={show && seen} />)}
      </svg>
      <h2 className="nextBooks-title">{say(picks && !picks.length ? 'That is the whole shelf' : fromWords ? 'Your thread goes on, from what you said' : 'Your thread goes on')}</h2>
      {children && !(picks && !picks.length) && <div className="nextBooks-own">{children}</div>}
      {!picks && <p className="nextBooks-wait"><Bead state="thinking" size={18} /> {say('Looking for the book that comes after this one')}</p>}
      {picks && !picks.length && <p className="nextBooks-wait"><span>{say('Bring a book of your own, and read it here.')}</span> <Button tone="main" onClick={() => go(routes.own())}>{say('Add your book')}</Button></p>}
      <ol className="nextBooks-list">
        {picks?.slice(0, 3).map(({ book, reason }, i) => (
          <li key={book.id} className="nextBooks-pick" data-first={i === 0 || undefined} data-kind={book.kind}>
            <span className="nextBooks-place" data-knot aria-hidden />
            <Cloth seed={book.id} kind={book.kind} className="nextBooks-cloth" />
            <div>
              <h3>{say(book.title)}</h3>
              <p className="nextBooks-by">{say(book.author)}</p>
              <p className="nextBooks-reason">{reason}</p>
              <Button tone={i === 0 ? 'main' : 'quiet'} aria-label={say('Open {title}', { title: say(book.title) })} onClick={() => go(routes.book(book.id))}>{say(i === 0 ? 'Read this next' : 'Open this one')}</Button>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
