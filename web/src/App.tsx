import { Suspense, lazy, useEffect } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { getBook, getSection } from './books'
import { useRoute } from './engine/router'
import { useReader } from './engine/store'
import { wordsLang } from './engine/words'
import NoticeLayer from './ui/NoticeLayer'
import TracePanel from './ui/TracePanel'
import Shelf from './screens/Shelf'
import CameUndone from './screens/CameUndone'
import './ui/words.css'

const BookDoor = lazy(() => import('./screens/BookDoor'))
const ReadingRoom = lazy(() => import('./screens/ReadingRoom'))
const MyThread = lazy(() => import('./screens/MyThread'))
const OwnBook = lazy(() => import('./screens/OwnBook'))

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
  if (name === 'thread') return <MyThread />
  if (name === 'own') return <OwnBook id={id || 'new'} />
  return <Shelf lost={path.length > 0} />
}

export default function App() {
  const { path } = useRoute()
  // Reading the language here draws every screen again when it changes, so all the words change together.
  const lang = useReader((s) => s.lang)
  useEffect(() => { document.documentElement.lang = wordsLang().slice(0, 2) }, [lang])
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={path.join('/') || 'shelf'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <CameUndone>
            <Suspense fallback={null}>
              <Screen path={path} />
            </Suspense>
          </CameUndone>
        </motion.div>
      </AnimatePresence>
      <NoticeLayer />
      <TracePanel />
    </>
  )
}
