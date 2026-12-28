// The five notes of the sample circle, which we wrote ourselves. The page shows them (screens/together/sample.ts), and the
// server reads them when the host is asked about the sample (api/host-ready.ts).
import type { LangCode } from './types.js'
import type { Note } from './together.js'

export const SAMPLE_BOOK = 'home-coming'
type Ours = Pick<Note, 'sectionId' | 'lineId' | 'lang' | 'dye' | 'words' | 'from'> & { also: Partial<Record<LangCode, string>> } // also: what it says, in our own words
export const sampleWritten: Ours[] = [
  { sectionId: 's1', lineId: 'p3.l1', lang: 'hi-IN', from: 'Sample reader A', dye: 'madder', words: 'माखन एक शब्द नहीं बोलता और फिर भी जीत जाता है। क्या तुम किसी ऐसे को जानते हो?',
    also: { 'en-IN': 'Makhan does not say a word, and he wins all the same. Do you know anyone like that?' } },
  { sectionId: 's1', lineId: 'p6.l2', lang: 'bn-IN', from: 'Sample reader B', dye: 'teal', words: 'সবাই হাসছে, শুধু ফটিক একটু ভয় পেয়েছে। আমার মনে হয় সে খারাপ ছেলে নয়।',
    also: { 'en-IN': 'Everyone is laughing, only Phatik is a little scared. I do not think he is a bad boy.', 'hi-IN': 'सब हँस रहे हैं, बस फटिक थोड़ा डरा हुआ है। मुझे नहीं लगता कि वह बुरा लड़का है।' } },
  { sectionId: 's2', lineId: 'p8.l1', lang: 'ta-IN', from: 'Sample reader C', dye: 'leaf', words: 'அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை. இதைப் படித்தபோது எனக்கு வருத்தமாக இருந்தது.',
    also: { 'en-IN': 'His mother did not ask a single question. It made me sad to read this.', 'hi-IN': 'माँ ने एक सवाल तक नहीं पूछा। यह पढ़कर मुझे दुख हुआ।' } },
  // The same line as the one before, seen differently. This is where the host begins.
  { sectionId: 's2', lineId: 'p8.l1', lang: 'hi-IN', from: 'Sample reader A', dye: 'madder', words: 'माँ की आँखों के सामने अभी-अभी एक बेटे ने दूसरे को पीटा है। पूछने को बचा ही क्या था?',
    also: { 'en-IN': 'One son has just beaten the other before his mother\'s eyes. What was there left to ask?' } },
  { sectionId: 's3', lineId: 'p2.l4', lang: 'en-IN', from: 'Sample reader D', dye: 'lac', words: 'She is glad to be rid of him, and it still hurts her that he is so glad to go. I read this line twice.',
    also: { 'hi-IN': 'उसके जाने से माँ को राहत है, फिर भी उन्हें चुभता है कि वह जाने को इतना ख़ुश है। मैंने यह पंक्ति दो बार पढ़ी।' } },
]
