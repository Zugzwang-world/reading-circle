import { go, routes } from '../../engine/router'
import { updateSection } from '../../engine/store'
import { goTo, type Note } from '../../engine/together'

/** Takes the reader to a note whose line they have already read. The reading page opens it as they get there. */
export function visit(note: Note, id: string) {
  goTo(id)
  updateSection(note.bookId, note.sectionId, { stage: 'read', lineId: note.lineId })
  go(`${routes.read(note.bookId, note.sectionId)}?stage=read`)
}
