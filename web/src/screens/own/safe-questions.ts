// Questions written by hand, for when Sarvam cannot be reached or nothing it wrote passed the check.
// Each one works for any book and gives nothing away. The server uses them, and so does the screen when the server is out of reach.
import type { TraceStep } from '../../engine/api-types.js'
import type { LangCode } from '../../engine/types.js'

const english = [
  'What is still in your mind from this chapter?',
  'Which moment would you tell a friend about first?',
  'Who did you find yourself siding with, and when did that start?',
  'Where did you slow down, or want to read a line again?',
  'What do you want to find out next?',
  'If you could ask someone in this chapter one thing, what would it be?',
]
const hindi = [
  'इस अध्याय से अब तक मन में क्या बना हुआ है?',
  'किसी दोस्त को सबसे पहले कौन-सा पल सुनाएँगे?',
  'आपका मन किसकी तरफ़ होने लगा, और कब से?',
  'आप कहाँ धीमे हुए, या कौन-सी पंक्ति फिर से पढ़ने का मन हुआ?',
  'आगे क्या जानने का मन है?',
  'इस अध्याय में किसी से एक बात पूछ सकें, तो क्या पूछेंगे?',
]

/** One of them in the reader's language if we have written it there, and in English if not. Asking again gives another. */
export function safeQuestion(lang: LangCode): { question: string; lang: LangCode } {
  const at = Math.floor(Date.now() / 1000) % english.length
  return lang === 'hi-IN' ? { question: hindi[at], lang } : { question: english[at], lang: 'en-IN' }
}
export const readyStep = (question: string): TraceStep => ({
  product: 'This app', model: 'none', did: 'Asked a question written ahead of time', ms: 0, cached: true, output: question,
})
