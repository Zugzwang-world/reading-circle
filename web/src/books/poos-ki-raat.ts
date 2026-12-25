// "पूस की रात" by Premchand, the whole story, in Hindi, from मानसरोवर, भाग १ (1947).
// Free to use in India: Premchand died in 1936, more than 60 years ago.
// Text taken from Hindi Wikisource and put right against the printed pages. The Wikisource text is CC BY-SA 4.0,
// and so is our corrected copy of it: https://hi.wikisource.org/wiki/मानसरोवर_१/पूस_की_रात
// What the old printing itself spells its own way, such as "तरेतरी" and "बिच्छु", is left as printed.
// Only the shape is here. The words are in long/poos-ki-raat-text.ts, fetched when they are wanted.
import type { Book } from '../engine/types.js'

export const poosKiRaat: Book = {
  id: "poos-ki-raat",
  title: "Poos ki Raat",
  author: "Premchand",
  year: "1930",
  kind: "language",
  language: "hi-IN",
  hook: "A winter night, a thin sheet, and a dog",
  blurb: "पूस की रात, in Premchand's own Hindi. Halku has saved three rupees for a blanket, and a man has come to collect what he owes. The whole story is here.",
  credit: { text: "From मानसरोवर, भाग १ (1947), with 218 scanning slips corrected. Text: Hindi Wikisource contributors, CC BY-SA 4.0.", source: "Hindi Wikisource", url: "https://hi.wikisource.org/wiki/मानसरोवर_१/पूस_की_रात", licence: "CC BY-SA 4.0" },
  names: ["हल्कू", "मुन्नी", "जबरा", "जब्बर", "जबरू", "सहना", "पूस", "कम्मल"],
  sections: [
    {
      id: "s1", number: 1, title: "तीन रुपये", minutes: 3,
      ask: { question: "हल्कू ने तीन रुपये किस लिए जमा किये थे?", expected: "कम्बल के लिए।", proofLineId: "p9.l2" },
      paragraphs: [],
    },
    {
      id: "s2", number: 2, title: "हल्कू और जबरा", minutes: 3,
      ask: { question: "हल्कू कल से जबरा के लिए क्या करने की बात कहता है?", expected: "खेत पर पुआल बिछा देगा, ताकि जबरा को जाड़ा न लगे।", proofLineId: "p8.l2" },
      paragraphs: [],
    },
    {
      id: "s3", number: 3, title: "सात तारों के नीचे", minutes: 3,
      ask: { question: "जबरा को गोद में सुलाकर हल्कू को कैसा लगता है?", expected: "ऐसा सुख मिलता है, जो महीनों से न मिला था।", proofLineId: "p1.l2" },
      paragraphs: [],
    },
    {
      id: "s4", number: 4, title: "पत्तियों की आग", minutes: 3,
      ask: { question: "आग के पास हल्कू जबरा को कौन-सा खेल खेलने को बुलाता है?", expected: "अलाव को कूदकर पार करने का।", proofLineId: "p12.l1" },
      paragraphs: [],
    },
    {
      id: "s5", number: 5, title: "राख की गर्मी", minutes: 4,
      ask: { question: "आख़िर में हल्कू को किस बात की खुशी है?", expected: "अब रात की ठण्ड में खेत पर सोना नहीं पड़ेगा।", proofLineId: "p20.l1" },
      paragraphs: [],
    },
  ],
}
