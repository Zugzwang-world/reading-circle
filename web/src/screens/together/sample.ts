// A circle for someone who has nobody to try it with yet. We wrote these four notes, and every screen that shows them says so.
// Nothing can be added to it, so that those words are never said about somebody else's note.
import { pack, SAMPLE, type OpenedCircle } from '../../engine/circle'
import { routes } from '../../engine/router'
import { idOf, type Note } from '../../engine/together'
import type { LangCode } from '../../engine/types'

export const SAMPLE_BOOK = 'home-coming'
const day = Date.UTC(2026, 11, 27) / 86_400_000
type Ours = Pick<Note, 'sectionId' | 'lineId' | 'lang' | 'dye' | 'words'> & { also: Partial<Record<LangCode, string>> } // also: what it says, in our own words
const written: Ours[] = [
  { sectionId: 's1', lineId: 'p3.l1', lang: 'hi-IN', dye: 'madder', words: 'माखन एक शब्द नहीं बोलता और फिर भी जीत जाता है। क्या तुम किसी ऐसे को जानते हो?',
    also: { 'en-IN': 'Makhan does not say a word, and he wins all the same. Do you know anyone like that?' } },
  { sectionId: 's1', lineId: 'p6.l2', lang: 'bn-IN', dye: 'teal', words: 'সবাই হাসছে, শুধু ফটিক একটু ভয় পেয়েছে। আমার মনে হয় সে খারাপ ছেলে নয়।',
    also: { 'en-IN': 'Everyone is laughing, only Phatik is a little scared. I do not think he is a bad boy.', 'hi-IN': 'सब हँस रहे हैं, बस फटिक थोड़ा डरा हुआ है। मुझे नहीं लगता कि वह बुरा लड़का है।' } },
  { sectionId: 's2', lineId: 'p8.l1', lang: 'ta-IN', dye: 'leaf', words: 'அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை. இதைப் படித்தபோது எனக்கு வருத்தமாக இருந்தது.',
    also: { 'en-IN': 'His mother did not ask a single question. It made me sad to read this.', 'hi-IN': 'माँ ने एक सवाल तक नहीं पूछा। यह पढ़कर मुझे दुख हुआ।' } },
  { sectionId: 's3', lineId: 'p2.l4', lang: 'en-IN', dye: 'lac', words: 'She is glad to be rid of him, and it still hurts her that he is so glad to go. I read this line twice.',
    also: { 'hi-IN': 'उसके जाने से माँ को राहत है, फिर भी उन्हें चुभता है कि वह जाने को इतना ख़ुश है। मैंने यह पंक्ति दो बार पढ़ी।' } },
]
const notes = written.map(({ also, ...n }) => ({ also, note: { ...n, bookId: SAMPLE_BOOK, from: 'Sample reader', to: null, day } satisfies Note }))
const ours = new Map(notes.map(({ note, also }) => [idOf(note), also]))

export const sampleRoute = () => routes.circle(SAMPLE_BOOK, pack({ id: SAMPLE, name: '', books: [] }, { name: '', dye: 'madder' }, notes.map((n) => n.note)))
/** False for a link that calls itself the sample and holds anything we did not write. */
export const isSound = (opened: OpenedCircle) => opened.circle.id !== SAMPLE || opened.notes.every((n) => ours.has(n.id))
/** One of our four notes in another language, for when Sarvam cannot carry it over. */
export const inOurWords = (id: string, lang: LangCode) => ours.get(id)?.[lang]
