// The app's own words, in the reader's language. The English sentence is the key,
// so anything nobody has translated yet stays in English and nothing can show a blank.
// In a component: say('Listen'), or say('Line {n}', { n: 4 }) where {n} is a place to fill.
// To add a language: copy words/hi.ts, translate the right-hand side, and add it to the table below.
import { Fragment, createElement } from 'react'
import type { ReactNode } from 'react'
import { getReader } from './store'
import type { LangCode } from './types'
import { hindi } from './words/hi'

export type Words = Record<string, string>
const translated: Partial<Record<LangCode, Words>> = { 'hi-IN': hindi }

const find = (english: string) => translated[getReader().lang]?.[english] || english

export const say = (english: string, fill: Record<string, string | number> = {}): string =>
  find(english).replace(/\{(\w+)\}/g, (place, name: string) => String(fill[name] ?? place))

/** The same, when a place is filled with something drawn, such as a book's title in bold. */
export const sayWith = (english: string, fill: Record<string, ReactNode>): ReactNode[] =>
  find(english).split(/\{(\w+)\}/).map((part, i) => createElement(Fragment, { key: i }, i % 2 ? fill[part] : part))

/** The language the app's own words are in right now. English when the reader's language has none yet. */
export const wordsLang = (): LangCode => (translated[getReader().lang] ? getReader().lang : 'en-IN')

export const dayInWords = (at: number, how: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) =>
  new Date(at).toLocaleDateString(wordsLang(), how)
