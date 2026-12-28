// The server writes down in English what it did. A sentence with nothing to fill in is looked up in the table as it
// stands. The others are taken apart here, so that each can be said whole in the reader's language. Anything not listed
// stays as it came.
import { say, wordsLang } from '../../engine/words'

type Shape = [RegExp, (parts: string[]) => string]
const why = (reason: string) => say(reason)

// A reply that did not pass is asked for again, and each try says what was wrong. The commonest faults are named.
const faults = ['it was empty', 'it did not end with a question', 'it was longer than three sentences', 'it praised instead of listening', 'it did not use the polite form']
function tried(one: string) {
  const [, n, fault] = /^Try (\d+) was thrown away: (.+)$/.exec(one.replace(/\.$/, '')) ?? []
  if (!n) return ''
  const named = /^it was not (JSON|a JSON object)$/.test(fault) ? say('it was not in the shape we asked for')
    : faults.includes(fault) ? say(fault) : say('it did not pass our check')
  return say('Try {n} was thrown away: {why}.', { n, why: named })
}
const choices: Record<string, string> = { right: 'right', partly: 'partly', not_yet: 'not yet', no_answer: 'no answer' }
const offered = (list: string) => list.replace(/\((it is what the book does|it would suit any story|it does not belong here)\)/g, (_, reason: string) => `(${say(reason)})`)
const shapes: Shape[] = [
  [/^Wrote a question about this section$/, () => say('Wrote a question about this section.')],
  [/^Asked a question written ahead of time$/, () => say('Asked a question written ahead of time.')],
  [/^Used a question written ahead of time, because (.+)$/, ([reason]) => say('Used a question written ahead of time, because {why}.', { why: why(reason) })],
  [/^Left the question in (.+), because (.+)$/, ([language, reason]) => say('Left the question in {language}, because {why}.', { language: say(language), why: why(reason) })],
  [/^Carried the question into (.+)$/, ([language]) => say('Carried the question into {language}.', { language: say(language) })],
  [/^Checked that line (\S+) proves the answer$/, ([n]) => say('Checked that line {n} proves the answer.', { n })],
  [/^Checked whether line (\S+) proves the answer$/, ([n]) => say('Checked whether line {n} proves the answer.', { n })],
  [/^Checked that lines (.+) prove the answer$/, ([n]) => say('Checked that lines {n} prove the answer.', { n })],
  [/^Checked whether lines (.+) prove the answer$/, ([n]) => say('Checked whether lines {n} prove the answer.', { n })],
  // why a question was turned back
  [/^The answer to "(.+)" (only said the question again|gave a reason the lines do not give|was not clearly proved by the lines), so we asked for another question$/,
    ([question, fault]) => say('The answer to "{question}" {fault}, so we asked for another question.', { question, fault: say(fault) })],
  // the rest of what the server does, where a number or a name is filled in
  [/^Translated line (\d+)$/, ([n]) => say('Translated line {n}.', { n })],
  [/^Translated lines (\d+) to (\d+)$/, ([from, to]) => say('Translated lines {from} to {to}.', { from, to })],
  [/^Wrote (\d+) lines again$/, ([n]) => say('Wrote {n} lines again.', { n })],
  [/^Wrote a recap from the (\d+) lines you have read$/, ([n]) => say('Wrote a recap from the {n} lines you have read.', { n })],
  [/^Carried this into (.+)$/, ([language]) => say('Carried this into {language}.', { language: say(language) })],
  [/^Found how that could have happened in (\d+)$/, ([year]) => say('Found how that could have happened in {year}.', { year })],
  [/^Understood your (.+), typed in English letters$/, ([language]) => say('Understood your {language}, typed in English letters.', { language: say(language) })],
  [/^Compared your answer with line (\d+)$/, ([n]) => say('Compared your answer with line {n}.', { n })],
  [/^Compared your answer with lines (.+)$/, ([numbers]) => {
    const n = numbers.replace(' and ', ', ')
    return say('Compared your answer with lines {n}.', { n })
  }],
  // why something else was turned back
  [/^"(.+)" did not pass, so we threw it away$/, ([text]) => say('"{text}" did not pass, so we threw it away.', { text })],
  [/^Not shown, because it may say more than you or the book did: (.+)$/, ([text]) => say('Not shown, because it may say more than you or the book did: {text}.', { text })],
  [/^Not shown, because it may say more than you did: (.+)$/, ([text]) => say('Not shown, because it may say more than you did: {text}.', { text })],
  [/^Not shown, because Prism was not sure: (.+)$/, ([text]) => say('Not shown, because Prism was not sure: {text}.', { text })],
  [/^(\d+) of (\d+) judged you, tested you, or left the book or your own words, so we threw them away$/, ([n, all]) => say('{n} of {all} judged you, tested you, or left the book or your own words, so we threw them away.', { n, all })],
  [/^Thrown away: only (\d+)% sure it is true to the passage$/, ([p]) => say('Thrown away: only {p}% sure it is true to the passage.', { p })],
  [/^Not offered: (.+)$/, ([list]) => say('Not offered: {text}.', { text: offered(list) })],
  [/^Its first choice was "(\w+)", but at under 60 percent we do not repeat it as fact$/, ([choice]) => say('Its first choice was "{choice}", but at under 60 percent we do not repeat it as fact.', { choice: say(choices[choice] ?? choice) })],
  [/^(\d+) of (\d+) lines came back without their number and were asked for again$/, ([n, all]) => say('{n} of {all} lines came back without their number and were asked for again.', { n, all })],
  [/^Not close enough: (.+)$/, ([text]) => say('Not close enough: {text}.', { text })],
  // the questions for the host that did not pass: each one as it was written, then why, in brackets
  [/^Thrown out: (.+)$/, ([list]) => say('Thrown out: {text}.', { text: list.replace(/” \(([^()]+)\)/g, (_, reason: string) => `” (${say(reason)})`) })],
  [/^Thrown out, because the meaning changed: (.+)$/, ([text]) => say('Thrown out, because the meaning changed: {text}.', { text })],
  [/^(Try \d+ was thrown away: .+)$/, ([all]) => all.split(/\. (?=Try \d)/).map(tried).filter(Boolean).join(' ')],
  // the talk with the host, which the phone times itself
  [/^Talked with you for (\d+) seconds and heard you once$/, ([n]) => say('Talked with you for {n} seconds and heard you once.', { n })],
  [/^Talked with you for (\d+) seconds and heard you (\d+) times$/, ([n, times]) => say('Talked with you for {n} seconds and heard you {times} times.', { n, times })],
]

/** The sentence in the reader's language, or undefined when we do not have it. */
export function inTheirWords(text: string): string | undefined {
  if (wordsLang() === 'en-IN') return
  const plain = text.trim().replace(/[.\s]+$/, '')
  for (const [shape, sentence] of shapes) {
    const found = shape.exec(plain)
    if (found) return sentence(found.slice(1))
  }
  // "Checked whether" is how a check that found something wrong is told: the Hindi asks "or not" either way
  const whole = plain.replace(/^Checked whether /, 'Checked that ')
  const known = say(whole)
  if (known !== whole) return known
}
