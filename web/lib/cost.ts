// About what a call costs, from Sarvam's price page as it stood on 26 December 2026, in rupees before tax.
// The local server prints it, and the page online holds it against the day's budget (limits.ts).
const PER_THOUSAND_LETTERS: Record<string, number> = { '/translate': 2, '/text-to-speech': 2, '/voices/clone': 2 }
const PER_MILLION_TOKENS: Record<string, [read: number, written: number]> = {
  '/v2/chat/completions': [10, 25], // Sarvam 105B
  '/v2/systemone': [4, 0], // Prism
  '/v2/embeddings': [2, 0],
}
const SPEECH_A_MINUTE = 0.49
const SPEECH_TO_TEXT = 0.1 // one answer of about twelve seconds
const PAGE_READ = 0.5 // Document AI, one page
const DICTATE_A_MINUTE = 0.5
const DICTATE_LONGEST = 30 // seconds: counted when a reply does not say how long the recording was
// Sarvam names no price for making a voice. It is counted as one rupee, so that making voices uses up a visitor's part of the day too.
const VOICE_MADE = 1
// Nor for one answer of a Cowork agent. Set SARVAM_COWORK_RUPEES once the first ones have been paid for.
export const coworkAnswer = () => Number(process.env.SARVAM_COWORK_RUPEES) || 2

let spent = 0
export const spentSoFar = () => spent

export const costOfSpeech = (seconds: number) => (seconds / 60) * SPEECH_A_MINUTE

/** Adds one call to the count, and says what it cost. */
export function countCost(path: string, body: any, data: any): number {
  const before = spent
  const field = (name: string) => (body instanceof FormData ? body.get(name) : body?.[name])
  const letters = String(field('input') ?? field('text') ?? '').length
  const tokens = PER_MILLION_TOKENS[path]
  if (PER_THOUSAND_LETTERS[path]) spent += (letters / 1000) * PER_THOUSAND_LETTERS[path]
  else if (tokens) {
    // Where the reply does not say how many tokens were read, four letters are counted as one.
    const read = data?.usage?.prompt_tokens ?? data?.usage?.input_tokens ?? JSON.stringify(body).length / 4
    spent += (read * tokens[0] + (data?.usage?.completion_tokens ?? 0) * tokens[1]) / 1_000_000
  } else if (path === '/speech-to-text') spent += SPEECH_TO_TEXT
  else if (path === '/v2/dictate') spent += ((data?.usage?.audio_duration_s ?? DICTATE_LONGEST) / 60) * DICTATE_A_MINUTE
  else if (path === '/voices/create') spent += VOICE_MADE
  else if (path.endsWith('/parse')) spent += PAGE_READ
  return spent - before
}
