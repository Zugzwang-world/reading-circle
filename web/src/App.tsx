import { Suspense, lazy, useEffect, useState } from 'react'
import { AnimatePresence, motion, preloadFeatures } from 'motion/react'
import { getBook, getSection } from './books'
import { useRoute } from './engine/router'
import { hasPart } from './engine/parts'
import { getReader, useReader } from './engine/store'
import { useBookWords, wordsLang } from './engine/words'
import { ThreadLayer, useCarriedThread } from './thread'
import { moments } from './moments'
import { fetchKept } from './engine/kept-with-app'
import { keepTheApp } from './offline/keep'
import { fetchLetters } from './offline/letters'
import NoticeLayer from './ui/NoticeLayer'
import TracePanel from './ui/TracePanel'
import Shelf from './screens/Shelf'
import { later } from './screens/later'
import CameUndone from './screens/CameUndone'
import Fetching from './screens/long/Fetching'
import { useLongBooks } from './screens/long/useLongBooks'
import './ui/words.css'

const BookDoor = later(() => import('./screens/BookDoor'))
const ReadingRoom = later(() => import('./screens/ReadingRoom'))
const fetchThread = () => import('./screens/MyThread')
const fetchWords = () => import('./screens/Words')
const fetchHostPage = () => import('./stages/done/host/HostPage')
const fetchOwnBook = () => import('./screens/OwnBook')
const MyThread = lazy(fetchThread)
const Words = lazy(fetchWords)
const OwnBook = lazy(fetchOwnBook)
const HandsFree = lazy(() => import('./screens/HandsFree'))
const Arrive = lazy(() => import('./screens/together/Arrive'))
const CircleArrives = lazy(() => import('./screens/together/CircleArrives'))
const HostPage = lazy(fetchHostPage)

function Screen({ path }: { path: string[] }) {
  const [name, id = '', sectionId = ''] = path
  if (name === 'book') {
    const book = getBook(id)
    if (book) return <BookDoor book={book} />
  }
  if (name === 'read') {
    const found = getSection(id, sectionId || 's1')
    if (found) return <ReadingRoom key={`${id}/${found.section.id}`} {...found} />
    const book = getBook(id)
    if (book) return <BookDoor book={book} /> // the book is here, only that section is not
  }
  if (name === 'handsfree') {
    const found = getSection(id, sectionId || 's1')
    if (found) return <HandsFree key={`${id}/${found.section.id}`} {...found} />
  }
  if (name === 'thread') return <MyThread />
  if (name === 'words') return <Words />
  if (name === 'own') return <OwnBook id={id || 'new'} />
  if (name === 'note') return <Arrive key={id} packed={id} /> // a note someone sent, carried whole in the address
  if (name === 'circle') return <CircleArrives key={sectionId} bookId={id} packed={sectionId} /> // the same for a whole circle's notes
  if (name === 'host' && hasPart('host')) return <HostPage />
  return <Shelf lost={path.length > 0} />
}

export default function App() {
  const { path } = useRoute()
  useCarriedThread('screen', path.join('/'))
  // The next two screens are fetched while this one is looked at, so the first tap has nothing to wait for.
  useEffect(() => {
    const soon = setTimeout(() => { void BookDoor.fetchAhead(); void ReadingRoom.fetchAhead() }, 600)
    return () => clearTimeout(soon)
  }, [])
  // What can be used without a connection is fetched once the first screen has settled. Hands-free is all voice, so it is not.
  useEffect(() => keepTheApp([fetchThread, fetchWords, fetchOwnBook, preloadFeatures, fetchLetters, () => fetchKept(getReader().lang), ...(hasPart('host') ? [fetchHostPage] : []), ...Object.values(moments).map((m) => m.fetchAhead)]), [])
  // Reading the language here draws every screen again when it changes, so all the words change together.
  const lang = useReader((s) => s.lang)
  useBookWords() // the books' titles and verses in that language, once they have been fetched
  useEffect(() => { document.documentElement.lang = wordsLang().slice(0, 2) }, [lang])
  // A whole book's words are fetched before its screen is drawn. Notices quote lines, so they wait for the first time too.
  const words = useLongBooks(path)
  const [started, setStarted] = useState(false)
  useEffect(() => { if (words === 'ready') setStarted(true) }, [words])
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div data-screen="screen" key={path.join('/') || 'shelf'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <CameUndone>
            <Suspense fallback={null}>
              {words === 'ready' ? <Screen path={path} /> : <Fetching failed={words === 'failed'} />}
            </Suspense>
          </CameUndone>
        </motion.div>
      </AnimatePresence>
      <ThreadLayer />
      {started && <NoticeLayer />}
      <TracePanel />
    </>
  )
}
