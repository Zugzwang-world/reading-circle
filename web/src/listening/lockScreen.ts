// What the lock screen and the headphones show and can do while the voice reads.
import { say } from '../engine/words'
import type { Book, Section } from '../engine/types'
import { clothPicture } from '../thread/Cloth'

type Actions = { play: () => void; pause: () => void; next: () => void; previous: () => void }

const pictures = new Map<string, string>() // each book's cloth is drawn once
function pictureOf(book: Book) {
  const drawn = pictures.get(book.id) ?? clothPicture(book.id, book.kind)
  pictures.set(book.id, drawn)
  return drawn
}

let shown = ''
export function lockScreen(on: { book: Book; section: Section; paused: boolean } | null, actions: Actions) {
  if (!('mediaSession' in navigator)) return
  const session = navigator.mediaSession
  const keys = { play: actions.play, pause: actions.pause, nexttrack: actions.next, previoustrack: actions.previous }
  if (!on) {
    if (!shown) return
    shown = ''
    session.metadata = null
    session.playbackState = 'none'
    for (const key of Object.keys(keys)) session.setActionHandler(key as MediaSessionAction, null)
    return
  }
  const { book, section, paused } = on
  const title = say(section.title), album = say(book.title), artist = say(book.author)
  const next = [book.id, section.id, title, album, artist].join('|')
  if (next !== shown) {
    shown = next
    session.metadata = new MediaMetadata({ title, album, artist, artwork: [{ src: pictureOf(book), sizes: '512x512', type: 'image/png' }] })
    for (const [key, act] of Object.entries(keys)) session.setActionHandler(key as MediaSessionAction, act)
  }
  session.playbackState = paused ? 'paused' : 'playing'
}
