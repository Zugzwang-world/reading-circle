// The section's lines in the reader's language. Until the translation is here, or if it fails, the book's own words stand.
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../engine/api'
import { numberedLines, type NumberedLine } from '../../engine/lines'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode, Section } from '../../engine/types'

export type ShownLine = NumberedLine & {
  shown: string
  shownLang: LangCode
  original?: string // the book's words, when the line is shown translated
  meaning?: { text: string; lang: LangCode } // what it says in the reader's language, when the book's words are shown
}

export function useLines(book: Book, section: Section, lang: LangCode): ShownLine[] {
  const [words, setWords] = useState<Record<string, string>>({})
  const away = lang !== book.language
  // In a book read to learn its language, the line stays in that language and its meaning is set under it.
  const beside = book.kind === 'language'
  useEffect(() => {
    setWords({})
    if (!away) return
    let here = true
    api.translate(book.id, section.id, lang)
      .then((reply) => { showTrace('Put the lines in your language', reply.trace); if (here) setWords(reply.lines) })
      .catch(() => {})
    return () => { here = false }
  }, [book.id, section.id, lang, away])

  return useMemo(() => numberedLines(section).map((line) => {
    const own = words[line.id]
    if (beside) return { ...line, shown: line.text, shownLang: book.language, meaning: own ? { text: own, lang } : undefined }
    return { ...line, shown: own ?? line.text, shownLang: own ? lang : book.language, original: own ? line.text : undefined }
  }), [section, words, lang, book.language, beside])
}
