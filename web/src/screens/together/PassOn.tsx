// A circle's link, ready to be sent: what is inside it, row by row, and the ways to send it. With no notes yet it is an invitation.
import { linkOf, SAMPLE } from '../../engine/circle'
import { useReader } from '../../engine/store'
import { useTogether, type Circle } from '../../engine/together'
import type { Book } from '../../engine/types'
import { say } from '../../engine/words'
import { NoteList } from './NoteList'
import { SendIt } from './SendIt'
import { useKeptUntil } from './VoiceKept'

export const nameOf = (circle: Pick<Circle, 'id' | 'name'>) => (circle.id === SAMPLE ? say('A sample circle') : circle.name || say('Our circle'))

export function PassOn({ circle, book, done, onDone }: { circle: Circle; book: Book; done: string; onDone: () => void }) {
  const kept = useTogether((k) => k)
  const progress = useReader((s) => s.progress[book.id])
  const { link, going, staying } = linkOf(kept, circle, book.id)
  const until = useKeptUntil(going.filter((n) => n.mine)) // while Sarvam keeps a copy of their voice, "no server keeps them" needs its other half
  const title = say(book.title), name = nameOf(circle), n = going.length
  const words = !n
    ? (kept.name ? say('{name} asks you to read {title} together, each at your own pace.', { name: kept.name, title }) : say('Come and read {title} with me, each at our own pace.', { title }))
    : n === 1 ? say('{circle}: one note is tied into {title}. It opens when you reach its line.', { circle: name, title }) : say('{circle}: {n} notes are tied into {title}. Each opens when you reach its line.', { circle: name, n, title })
  return (
    <div className="PassOn">
      {n > 0 && (
        <details>
          <summary>{n === 1 ? say('One note goes with this link') : say('{n} notes go with this link', { n })}</summary>
          <NoteList notes={going} progress={progress} />
        </details>
      )}
      {staying.length > 0 && <p className="PassOn-staying">{staying.length === 1 ? say('The link is full, so the oldest note stays behind. Whoever has had it before keeps it.') : say('The link is full, so the {n} oldest notes stay behind. Whoever has had them before keeps them.', { n: staying.length })}</p>}
      <SendIt
        words={words} link={link} done={done} onDone={onDone}
        fine={until ? say('Anyone who has this link can read these notes and pass them on. They travel inside the link itself, so no server keeps them. Sarvam keeps the copy of your voice until {date}, or until you take it back.', { date: until })
          : n ? say('Anyone who has this link can read these notes and pass them on. They travel inside the link itself, so no server keeps them. Sarvam sees the words only if they are translated or read aloud.') : say('Whoever opens it can read the book here at once. There is nothing to sign up for.')}
      />
    </div>
  )
}
