// The homework for the sample circle. The agent "Reading Circle host" did it in Sarvam Cowork, from the text lib/homework.ts writes
// about our five sample notes. Every talk about somebody's own notes is prepared when they ask for it.
import type { HostPoint } from './api-types.js'
import type { LangCode } from './types.js'

export const PREPARED = { book: 'home-coming', on: '2026-12-28' }
type Prepared = Pick<HostPoint, 'sectionId' | 'lineId' | 'whose' | 'why' | 'ask'>[]
export const preparedIn: Partial<Record<LangCode, Prepared>> = {
  'en-IN': [
    { sectionId: 's2', lineId: 'p8.l1', whose: [2, 3], why: 'At the beating, one of you was sad Phatik\'s mother "did not ask a single question", another asked "What was there left to ask?"', ask: 'Would you have wanted his mother to ask Phatik a question there?' },
    { sectionId: 's1', lineId: 'p3.l1', whose: [0], why: 'At the log, one of you noticed Makhan "does not say a word, and he wins all the same".', ask: 'Have you known someone like Makhan, who wins without speaking?' },
    { sectionId: 's3', lineId: 'p2.l4', whose: [4], why: 'At Phatik\'s leaving, one of you read the line twice: "She is glad to be rid of him, and it still hurts her that he is so glad to go."', ask: 'What did you feel when she was glad to be rid of him?' },
  ],
  'hi-IN': [
    { sectionId: 's2', lineId: 'p8.l1', whose: [2, 3], why: 'माँ के हाथ फटिक पर उठे; आप में से एक ने कहा, "माँ ने एक सवाल तक नहीं पूछा।" दूसरे ने कहा, "पूछने को बचा ही क्या था?"', ask: 'उस पल आप माँ की जगह होते, तो क्या करते?' },
    { sectionId: 's1', lineId: 'p6.l2', whose: [1], why: 'लट्ठा लुढ़कते ही सब हँस पड़े; एक ने कहा कि फटिक बस थोड़ा डरा हुआ है, "मुझे नहीं लगता कि वह बुरा लड़का है।"', ask: 'उस हँसी के बीच आपको फटिक पर क्या महसूस हुआ?' },
    { sectionId: 's3', lineId: 'p2.l4', whose: [4], why: 'फटिक के जाने की बात पर आप में से एक को माँ की राहत भी दिखी और यह चुभन भी कि "वह जाने को इतना ख़ुश है"।', ask: 'क्या आपने कभी ऐसी राहत में चुभन महसूस की है?' },
  ],
}
