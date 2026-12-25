// Many readers type Hindi, Tamil and the rest in English letters. Mayura understands that kind of writing well, so
// their words are put into plain English before another model answers them. What they wrote is never changed on the page.
import type { TraceStep } from '../src/engine/api-types.js'
import { languages } from '../src/engine/languages.js'
import { translateSpeech } from './sarvam.js'

// The commonest words of English. Where hardly any of them turn up, the words are probably another language.
const COMMON = new Set(('the a an i you he she it we they me him her us them my your his its our their this that these those is am are was were be been being '
  + 'do does did have has had will would can could should may might not no yes and or but so if because when while as than then of to in on at by for with from '
  + 'about into out up down over who what which where why how all some any one two just only very more most never always there here now like know think say said '
  + "want get go i'm i'd i've it's don't didn't that's one's").split(' '))

export function mayBeMixed(text: string): boolean {
  const words = text.toLowerCase().replace(/’/g, "'").match(/[a-z']+/g) ?? []
  return words.length > 1 && !/[\u0900-\u0dff]/.test(text) && words.filter((w) => COMMON.has(w)).length / words.length < 0.25
}

/** The same words in plain English, and how they got there. Nothing when they were English already, or Mayura cannot be reached. */
export async function understood(text: string): Promise<{ text: string; step: TraceStep } | undefined> {
  if (!mayBeMixed(text)) return undefined
  try {
    const { text: english, step, from } = await translateSpeech(text, 'auto', 'en-IN')
    const language = languages.find((l) => l.code === from)
    if (!language || from === 'en-IN') return undefined
    return { text: english, step: { ...step, did: `Understood your ${language.english}, typed in English letters` } }
  } catch {
    return undefined
  }
}
