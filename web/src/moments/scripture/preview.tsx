// Mounts the moment on its own with test data, for checking it before the book's file exists.
import { createRoot } from 'react-dom/client'
import Scripture from '../Scripture'
import { testBook } from './fixture'
import { setLang } from '../../engine/store'
import type { LangCode, View } from '../../engine/types'

export function mount(o: { lang?: LangCode; many?: boolean } = {}) {
  if (o.lang) setLang(o.lang)
  const book = structuredClone(testBook)
  if (o.many) {
    const lean = [['b'], ['b', 'c'], ['d', 'e'], ['g'], ['b', 'g']]
    book.sections[0].moment!.views = lean.map((leansOn, i): View => ({
      ...testBook.sections[0].moment!.views![0], id: `t${i}`, who: `TEST READER ${i + 1}`, when: String([800, 1290, 1882, 1929, 1965][i]), sortYear: [800, 1290, 1882, 1929, 1965][i], leansOn, form: i % 2 ? 'quote' : 'summary',
    }))
  }
  document.getElementById('root')!.remove()
  const el = document.body.appendChild(document.createElement('div'))
  el.className = 'room'
  el.dataset.kind = 'scripture'
  createRoot(el).render(<Scripture book={book} section={book.sections[0]} lang={o.lang ?? 'en-IN'} onDone={() => console.log('done')} />)
}
