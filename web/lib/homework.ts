// What the host reads before a talk: the whole book with numbered lines, what the reader said, and the notes their circle left.
// Sarvam Cowork and Sarvam 105B are given the same text and answer in the same shape. Nobody's name is in it.
import { numberedLines } from '../src/engine/lines.js'
import type { Book, LangCode, Line, Section } from '../src/engine/types.js'
import { namesUsed } from './names.js'
import { englishName } from './request.js'

export type BookLine = Line & { n: number; section: Section }
export type Spoken = { line?: BookLine; text: string } // text is in the reader's language

/** Every line of the book with one running number. */
export function linesOf(book: Book): BookLine[] {
  let n = 0
  return book.sections.flatMap((section) => numberedLines(section).map((l) => ({ id: l.id, text: l.text, n: ++n, section })))
}

export function homework(book: Book, lang: LangCode, lines: BookLine[], said: Spoken[], notes: Required<Spoken>[]): string {
  const language = englishName(lang)
  const names = namesUsed(lines.map((l) => l.text).join('\n'), lang)
  return [
    `Book: "${book.title}"`,
    ...book.sections.flatMap((s) => [`Part ${s.number}, "${s.title}"`, ...lines.filter((l) => l.section === s).map((l) => `[${l.n}] ${l.text}`)]),
    ...(said.length ? ['What the reader said while reading:', ...said.map((s) => `- reader${s.line ? `, at line ${s.line.n}` : ''}: "${s.text}"`)] : ['The reader said nothing while reading.']),
    ...(notes.length ? ['Notes their friends left:', ...notes.map((n, i) => `- friend ${i + 1}, at line ${n.line.n}: "${n.text}"`)] : ['Nobody left them a note.']),
    ...(names.length ? [`Names, spelt exactly like this: ${names.map(([from, to]) => `${from} = ${to}`).join(', ')}.`] : []),
    'Put the line first where two people felt differently, if there is one. If nobody else left a note, look for two things the reader said that pull apart, and put the later one first.',
    'whose: "reader", "friend 1", "friend 2" and so on, and only people whose words are at that line.',
    'why: one sentence of at most 30 words that the host says aloud just before the question. It begins with the moment in the story, in a few words and with the name of the one it is about, and then says what was felt there. Where two people differ, give both views. Never write "friend 1" in it: say "one of you" and "another". The reader\'s own words are "you". When you quote someone, copy their words exactly as they stand above.',
    'ask: one question of at most 14 words, said aloud to the reader. Where two people differ, it is about the very thing they differ on, so that the reader can take either side or neither. It asks what the reader felt or would have done there, never what happened, and it is never a test. Where only one person left words, it goes one step further than those words and never asks them again.',
    `Write why and ask in ${language}${lang === 'en-IN' ? '' : ', in its own script, in simple spoken words and never an English word in its letters, with the respectful word for "you"'}.`,
  ].join('\n')
}
