// The app's own words, in the reader's language. The English sentence is the key,
// so anything nobody has translated yet stays in English and nothing can show a blank.
// In a component: say('Listen'), or say('Line {n}', { n: 4 }) where {n} is a place to fill.
// To add a language: copy words/hi.ts, translate the right-hand side, and add it to the table below.
import { Fragment, createElement, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { getReader, useReader } from './store'
import type { LangCode } from './types'
import { hindi } from './words/hi'
import { hostHindi } from './words/host-hi'
import { titlesEnglish } from './words/titles-en'

export type Words = Record<string, string>
const translated: Partial<Record<LangCode, Words>> = { 'hi-IN': { ...hindi, ...hostHindi } }

// The books' titles, first lines and verses are a large table of their own, fetched only when its language is chosen.
const fetchBookWords: Partial<Record<LangCode, () => Promise<Words>>> = {
  'hi-IN': () => import('./words/books-hi').then((file) => file.booksHindi),
}
const bookWords: Partial<Record<LangCode, Words>> = {}

/** App.tsx calls this, so every screen is drawn again when the table arrives. Until then the books' words are in English. */
export function useBookWords(): Words | undefined {
  const lang = useReader((s) => s.lang)
  const [, arrived] = useState(0)
  useEffect(() => {
    if (bookWords[lang]) return
    fetchBookWords[lang]?.().then((words) => { bookWords[lang] = words; arrived((n) => n + 1) }, () => {})
  }, [lang])
  return bookWords[lang]
}

const listed = (english: string) => translated[getReader().lang]?.[english] || bookWords[getReader().lang]?.[english] || (wordsLang() === 'en-IN' ? titlesEnglish[english] : undefined)
// A whole book's chapters and parts are named by their numbers, so one translated sentence serves them all.
const numbered = /^Chapter (\d+)(?:, part (\d+))?$/
function find(english: string): string {
  const found = listed(english)
  if (found) return found
  const at = numbered.exec(english)
  if (!at) return english
  return (listed(at[2] ? 'Chapter {c}, part {p}' : 'Chapter {n}')?.replace(/\{[cn]\}/, at[1]).replace('{p}', at[2])) || english
}

export const say = (english: string, fill: Record<string, string | number> = {}): string =>
  find(english).replace(/\{(\w+)\}/g, (place, name: string) => (name === 'chapter' ? chapterInWords(String(fill[name] ?? place)) : String(fill[name] ?? place)))

/** A chapter of a brought book, as the reader reads it now. A number follows the app's language, a name stays as they typed it. */
const chapterByNumber = /^(?:Chapter|अध्याय) (\d+)$/
export const chapterInWords = (chapter: string): string => {
  const at = chapterByNumber.exec(chapter)
  return at ? find('Chapter {n}').replace('{n}', at[1]) : chapter
}

/** The same, when a place is filled with something drawn, such as a book's title in bold. */
export const sayWith = (english: string, fill: Record<string, ReactNode>): ReactNode[] =>
  find(english).split(/\{(\w+)\}/).map((part, i) => createElement(Fragment, { key: i }, i % 2 ? fill[part] : part))

/** The language the app's own words are in right now. English when the reader's language has none yet. */
export const wordsLang = (): LangCode => (translated[getReader().lang] ? getReader().lang : 'en-IN')

export const dayInWords = (at: number, how: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) =>
  new Date(at).toLocaleDateString(wordsLang(), how)

/** The language a book's title or first line is drawn in: the reader's when we have it in theirs, otherwise the book's own. */
export const drawnIn = (words: string, own: LangCode): LangCode => (find(words) === words ? own : wordsLang())
