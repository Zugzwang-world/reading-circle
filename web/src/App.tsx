import { Suspense, lazy } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { getBook, getSection } from './books'
import { useRoute } from './engine/router'
import NoticeLayer from './ui/NoticeLayer'
import TracePanel from './ui/TracePanel'
import Shelf from './screens/Shelf'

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
  }
  if (name === 'thread') return <MyThread />
  if (name === 'own') return <OwnBook id={id || 'new'} />
  return <Shelf />
}

export default function App() {
  const { path } = useRoute()
  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={path.join('/') || 'shelf'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.22 }}>
          <Suspense fallback={null}>
            <Screen path={path} />
          </Suspense>
        </motion.div>
      </AnimatePresence>
      <NoticeLayer />
      <TracePanel />
    </>
  )
}
