// Our own test run of 29 December 2026, in the evening, India time: the app's own code asking Sarvam's real service, with
// every call timed on our side. The words are what went in and what came back that evening, shortened only where "…" stands.
// `big` is the middle one of the times, so half of the calls were quicker. Times are never measured on this page.
import type { ModelId } from './models'
import bulbul from '../run/bulbul.mp3'
import copied from '../run/copied-voice.mp3'
import talk from '../run/host-talk.mp3'
import note from '../run/note.webp'

/** The commit that the links to the code stay with, so that a line is still that line tomorrow. */
const CODE = 'https://github.com/Zugzwang-world/reading-circle/blob/0368258be0f2ae17243e4699d5bc27aaa40ab094/web/'
export const RUN = { on: '29 December 2026', short: '29 Dec 2026' }

export interface Ran {
  id: ModelId | 'gemma'; name: string; model: string
  /** what it did for the reader */ job: string
  big: string; unit: string; /** what the big figure is */ of: string
  went: string; goes?: string; came: string; comes?: string
  sound?: { src: string; says: string }; picture?: { src: string; alt: string }
  file: string; line: number
}
export const RAN: Ran[] = [
  { id: '105b', name: 'Sarvam 105B', model: 'sarvam-105b', job: 'Writes the question about the page you have just read.', big: '0.5', unit: 's', of: 'the middle of 52 calls',
    went: 'The first section of The Home-Coming, in 26 numbered lines', came: 'Why did Phatik order the log to be rolled with Makhan on it?', file: 'lib/chat.ts', line: 47 },
  { id: 'prism', name: 'Sarvam Prism', model: 'sarvam-prism', job: 'Checks every question, answer and translation against the lines.', big: '0.2', unit: 's', of: 'the middle of 115 calls',
    went: '“He told them to roll the log with his brother still sitting on it.” Is that what line 17 says?', came: 'right 0.95 · partly 0.02 · not yet 0.02 · no answer 0.01', file: 'lib/prism.ts', line: 27 },
  { id: 'bulbul', name: 'Bulbul v4 Flash', model: 'bulbul:v4-flash', job: 'Reads the page, the question and the recap aloud.', big: '1.1', unit: 's', of: 'the middle of 5 calls',
    went: 'What does Phatik tell the boys to do when his brother will not get off the log?', came: '5.4 seconds of speech', sound: { src: bulbul, says: 'Hear it' }, file: 'api/speak.ts', line: 35 },
  { id: 'saaras', name: 'Saaras v4', model: 'saaras:v4', job: 'Writes down what you say, and knows the names in the book.', big: '0.4', unit: 's', of: 'the middle of 8 recordings',
    went: 'A spoken answer, said by a made-up voice', came: 'He told them to roll the log with his brother still sitting on it.', file: 'api/listen.ts', line: 27 },
  { id: 'translate', name: 'Sarvam Translate', model: 'sarvam-translate:v1', job: 'Carries the pages into 11 languages, line by line.', big: '1.4', unit: 's', of: 'the middle of 37 calls',
    went: 'One day Phatik lost his lesson-book.', came: 'ஒரு நாள் ஃபடிக் தனது பாடப்புத்தகத்தை தொலைத்துவிட்டார்.', comes: 'ta', file: 'lib/sarvam.ts', line: 114 },
  { id: 'mayura', name: 'Mayura', model: 'mayura:v1', job: 'Carries what readers say to each other, in a spoken tone.', big: '1.3', unit: 's', of: 'the middle of 10 calls',
    went: 'அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை. இதைப் படித்தபோது எனக்கு வருத்தமாக இருந்தது.', goes: 'ta', came: 'Mom didn’t even ask a single question. I felt disheartened after reading this.', file: 'lib/sarvam.ts', line: 103 },
  { id: 'vision', name: 'Sarvam Vision', model: 'sarvam-vision-v1', job: 'Reads a photo of your own notes.', big: '2', unit: 's', of: 'two readings: 1.9 and 2.5 seconds',
    went: 'A note we made with a handwriting font', picture: { src: note, alt: 'A note in a handwriting font: Ch 4. The uncle takes him to Calcutta. He is happy to leave but his mother is too quick to say yes! I felt bad for him here.' },
    came: '… He is happy to leave but his mother is too quick to say yes! I felt bad for him here. …', file: 'lib/document.ts', line: 8 },
  { id: 'gemma', name: 'EmbeddingGemma', model: 'embeddinggemma-2', job: 'Finds the books nearest to what you said, for “which next”.', big: '0.6', unit: 's', of: 'the middle of 8 calls',
    went: 'My own mother did that once, and I still remember it.', came: 'The Home and the World 0.68 · A Scandal in Bohemia 0.65 · Samira’s Awful Lunch 0.65', file: 'lib/embed.ts', line: 11 },
  { id: 'dictate', name: 'Dictate', model: 'dictate-v1', job: 'Turns a note you say into the note you meant.', big: '1.7', unit: 's', of: 'for a spoken note of 12 seconds',
    went: 'A note in Hindi, said by a made-up voice', came: 'देखो, मुझे लगता है कि फटिक अंदर से डरा हुआ था। …', comes: 'hi', file: 'lib/tidy.ts', line: 27 },
  { id: 'studio', name: 'Content Studio', model: 'voice cloning (beta)', job: 'Says your note in your own voice, in your friend’s language.', big: '3', unit: 's', of: 'to make the copy, deleted after the run',
    went: 'The same Hindi note, and 12 seconds of the made-up voice', came: 'The note in Tamil, in a copy of that voice', sound: { src: copied, says: 'Hear the AI voice' }, file: 'lib/voices.ts', line: 118 },
  { id: 'cowork', name: 'Cowork', model: 'our agent', job: 'Reads the finished book and your circle’s notes, and prepares the host.', big: '14', unit: 's', of: 'for three questions in English, 20 in Hindi',
    went: 'The Home-Coming and the notes of our sample circle', came: 'What would you have felt, sitting on that log as Makhan?', file: 'lib/cowork.ts', line: 39 },
  { id: 'agents', name: 'Voice Agents', model: 'our host', job: 'Talks the story over with you, and stops when you speak.', big: '109', unit: 's', of: 'the first whole talk',
    went: 'A made-up reader: “I think she was tired. She had two sons shouting at her.”', came: '“It sounds like you really remember that feeling of not being believed.”', sound: { src: talk, says: 'Hear 35 seconds' }, file: 'src/stages/done/host/liveTalk.ts', line: 243 },
]
export const codeOf = (r: Pick<Ran, 'file' | 'line'>) => `${CODE}${r.file}#L${r.line}`
/** What the run says of one of the models a step shows, by its model's name. */
export const ranAs = (model: string) => RAN.find((r) => r.model === model)
