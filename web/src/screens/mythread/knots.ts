// Everything the reader has said, from every place it is kept, as one list in the order they said it.
import type { AnswerRecord, Book, Kind, LangCode } from '../../engine/types'
import type { KeptWord, ReaderState } from '../../engine/store'
import { setReader } from '../../engine/store'
import { getBook, getSection } from '../../books'
import { lineOf, toLine } from '../../engine/notices'
import { routes } from '../../engine/router'
import { OWN_KIND, threadId } from '../own/own-books'
import { labelOf } from '../../stages/done/words'
import { chapterInWords, dayInWords, say } from '../../engine/words'

export type SaidKnot = {
  type: 'said'; id: string; bookId: string; at: number; label: string; text: string; lang: LangCode
  title: string; kind?: Kind; line?: string; where: string; to: string
  change: (s: ReaderState, keep: boolean) => ReaderState // takes the knot off, or ties it back on
}
export type ClothKnot = { type: 'cloth'; id: string; at: number; book: Pick<Book, 'id' | 'title' | 'author' | 'kind' | 'part'>; seed: string; to: string }
export type AnyKnot = SaidKnot | ClothKnot

export function knotsOf(state: Pick<ReaderState, 'thoughts' | 'progress' | 'finished' | 'ownBooks' | 'lang'>): AnyKnot[] {
  const knots: AnyKnot[] = []
  for (const t of state.thoughts) {
    const book = getBook(t.bookId)
    const section = book?.sections.find((s) => s.id === t.sectionId)
    const own = state.ownBooks.find((b) => threadId(b.id) === t.bookId)
    const copy = own?.said.find((o) => o.text.trim() === t.text.trim()) // a reader's own book keeps the words a second time
    knots.push({
      type: 'said', id: t.id, bookId: t.bookId, at: t.at, label: labelOf(t), text: t.text, lang: t.lang, title: book?.title ?? own?.title ?? 'A book', kind: book?.kind,
      where: section?.title ?? (own ? t.sectionId : ''), line: section && lineOf(section, t.lineId)?.text,
      to: book && section ? toLine(book.id, section.id, t.lineId) : routes.own(own?.id),
      change: (s, keep) => ({
        ...s,
        thoughts: keep ? [...s.thoughts, t] : s.thoughts.filter((o) => o.id !== t.id),
        ownBooks: !own || !copy ? s.ownBooks : s.ownBooks.map((b) => (b.id !== own.id ? b : { ...b, said: keep ? [...b.said, copy] : b.said.filter((o) => o.at !== copy.at) })),
      }),
    })
  }
  // Answers are kept with the section's progress. One that was also saved as a thought is shown once.
  for (const [bookId, sections] of Object.entries(state.progress)) {
    for (const [sectionId, { answers }] of Object.entries(sections)) {
      const book = getBook(bookId)
      const section = book?.sections.find((s) => s.id === sectionId)
      if (!book || !section) continue
      for (const a of answers) {
        if (!a.answer.trim() || state.thoughts.some((t) => t.kind === 'answer' && t.bookId === bookId && t.text.trim() === a.answer.trim())) continue
        knots.push({
          type: 'said', id: `${bookId}-${sectionId}-${a.at}`, bookId, at: a.at, label: 'Your answer', text: a.answer, lang: state.lang, title: book.title, kind: book.kind,
          where: section.title, line: lineOf(section, a.lineIds[0])?.text, to: toLine(bookId, sectionId, a.lineIds[0]),
          change: (s, keep) => withAnswers(s, bookId, sectionId, (old) => (keep ? [...old, a] : old.filter((o) => o.at !== a.at))),
        })
      }
    }
  }
  for (const own of state.ownBooks) {
    for (const said of own.said) {
      if (state.thoughts.some((t) => t.bookId === threadId(own.id) && t.text.trim() === said.text.trim())) continue
      knots.push({
        type: 'said', id: `${own.id}-${said.at}`, bookId: own.id, at: said.at, label: 'What you said', text: said.text, lang: state.lang, title: own.title, where: said.chapter, to: routes.own(own.id),
        change: (s, keep) => ({ ...s, ownBooks: s.ownBooks.map((b) => (b.id !== own.id ? b : { ...b, said: keep ? [...b.said, said] : b.said.filter((o) => o.at !== said.at) })) }),
      })
    }
  }
  for (const [bookId, at] of Object.entries(state.finished)) {
    const book = getBook(bookId)
    const own = state.ownBooks.find((b) => threadId(b.id) === bookId)
    if (book) knots.push({ type: 'cloth', id: `cloth-${bookId}`, at, book, seed: `${bookId}-woven`, to: routes.book(bookId) })
    if (own) knots.push({ type: 'cloth', id: `cloth-${bookId}`, at, book: { ...own, id: bookId, kind: OWN_KIND }, seed: own.title, to: routes.own(own.id) })
  }
  return knots.sort((a, b) => a.at - b.at)
}

function withAnswers(s: ReaderState, bookId: string, sectionId: string, change: (a: AnswerRecord[]) => AnswerRecord[]): ReaderState {
  const old = s.progress[bookId]?.[sectionId]
  if (!old) return s
  return { ...s, progress: { ...s.progress, [bookId]: { ...s.progress[bookId], [sectionId]: { ...old, answers: change(old.answers) } } } }
}

export const takeOff = (knot: SaidKnot) => setReader((s) => knot.change(s, false))
export const tieBack = (knot: SaidKnot) => setReader((s) => knot.change(s, true))

export const dayOf = (at: number) => dayInWords(at)

/** The whole thread as plain text, to keep outside the app. */
export function asText(knots: AnyKnot[], words: KeptWord[] = []): string {
  const parts = knots.map((k) => {
    const day = dayInWords(k.at, { day: 'numeric', month: 'long', year: 'numeric' })
    // Titles from the shelf are said in the reader's language. What they typed about their own book stays as typed.
    const ours = !!getBook(k.type === 'cloth' ? k.book.id : k.bookId)
    const words = (text: string) => (ours ? say(text) : text)
    if (k.type === 'cloth') return `${day}\n${say(k.book.part ? 'Read all that Reading Circle holds of {title} ({author})' : 'Finished {title} ({author})', { title: words(k.book.title), author: words(k.book.author) })}`
    return [day, `${words(k.title)}${k.where ? `, ${words(chapterInWords(k.where))}` : ''}`, `${say(k.label)}: ${k.text}`, k.line && say('The line: {line}', { line: k.line })].filter(Boolean).join('\n')
  })
  const kept = words.map((w) => {
    const place = getSection(w.bookId, w.sectionId)
    const line = place && lineOf(place.section, w.lineId)?.text
    const day = dayInWords(w.at, { day: 'numeric', month: 'long', year: 'numeric' })
    return [day, place && `${say(place.book.title)}, ${say(place.section.title)}`, `${w.phrase}: ${w.means}`, line && say('The line: {line}', { line })].filter(Boolean).join('\n')
  })
  return `${say('My thread, from Reading Circle')}\n\n${[...parts, ...(kept.length ? [say('Words you kept'), ...kept] : [])].join('\n\n')}\n`
}
export function saveText(knots: AnyKnot[], words: KeptWord[] = []) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([asText(knots, words)], { type: 'text/plain;charset=utf-8' }))
  link.download = 'my-thread.txt'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
}
