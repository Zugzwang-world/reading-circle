// The section's lines in the reader's language. Until the translation is here, or if it fails, the book's own words stand.
import { useEffect, useMemo, useState } from 'react'
import { api } from '../../engine/api'
import { numberedLines } from '../../engine/lines'
import { showTrace } from '../../engine/trace'
import type { Book, LangCode, Section } from '../../engine/types'

export function useLines(book: Book, section: Section, lang: LangCode) {
  const [words, setWords] = useState<Record<string, string>>({})
  // In a book read to learn its language, the line stays in that language; its meaning opens in the next stage.
  const translated = lang !== book.language && book.kind !== 'language'
  useEffect(() => {
    setWords({})
    if (!translated) return
    let here = true
    api.translate(book.id, section.id, lang)
      .then((reply) => { showTrace('Put the lines in your language', reply.trace); if (here) setWords(reply.lines) })
      .catch(() => {})
    return () => { here = false }
  }, [book.id, section.id, lang, translated])

  return useMemo(() => numberedLines(section).map((line) => {
    const own = words[line.id]
    return { ...line, shown: own ?? line.text, shownLang: own ? lang : book.language, original: own ? line.text : undefined }
  }), [section, words, lang, book.language])
}
export type ShownLine = ReturnType<typeof useLines>[number]
