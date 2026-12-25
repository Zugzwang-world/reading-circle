// "ईदगाह" by Premchand, the whole story, in Hindi.
// Free to use in India: Premchand died in 1936, more than 60 years ago.
// Sections 1 to 4 are from प्रेमचंद की सर्वश्रेष्ठ कहानियाँ (1950), as Hindi Wikisource gives it:
// https://hi.wikisource.org/wiki/प्रेमचंद_की_सर्वश्रेष्ठ_कहानियां/ईदगाह
// Sections 5 to 12 are from मानसरोवर, भाग १ (1947), put right against its printed pages:
// https://hi.wikisource.org/wiki/मानसरोवर_१/ईदगाह
// The Wikisource text is CC BY-SA 4.0, and so is our corrected copy of it.
// Two slips still in it are put right as the 1950 printing has them: "पटकर" is "पटककर" and "बँध-बँधे" is "बँधे-बँधे".
// Only the shape is here. The words are in long/idgah-text.ts, fetched when they are wanted.
import type { Book } from '../engine/types.js'

export const idgah: Book = {
  id: "idgah",
  title: "Idgah",
  author: "Premchand",
  year: "1933",
  kind: "language",
  language: "hi-IN",
  hook: "Three paise in his pocket, and a whole fair",
  blurb: "ईदगाह, in Premchand's own Hindi. It is Eid morning, and little Hamid sets out for the fair with the other boys. The whole story is here.",
  credit: { text: "The opening from प्रेमचंद की सर्वश्रेष्ठ कहानियाँ (1950), with ten misprints corrected; the rest from मानसरोवर, भाग १ (1947), with 461 scanning and printing slips corrected. Text: Hindi Wikisource contributors, CC BY-SA 4.0.", source: "Hindi Wikisource", url: "https://hi.wikisource.org/wiki/मानसरोवर_१/ईदगाह", licence: "CC BY-SA 4.0" },
  names: ["हामिद", "अमीना", "महमूद", "मोहसिन", "नूरे", "सम्मी", "आबिद", "फहीमन", "चौधरी कायमअली", "जुमराती", "ईदगाह"],
  characters: [
    { id: "mahmud", name: "महमूद", who: "गाँव का लड़का, जेब में बारह पैसे" },
    { id: "mohsin", name: "मोहसिन", who: "गाँव का लड़का, जेब में पन्द्रह पैसे" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "ईद की सुबह", minutes: 2,
      ask: { question: "गाँव में सब लोग कहाँ जाने की तैयारी कर रहे हैं?", expected: "ईदगाह।", proofLineId: "p1.l6" },
      paragraphs: [],
    },
    {
      id: "s2", number: 2, title: "हामिद", minutes: 2,
      ask: { question: "हामिद के हिसाब से उसके अब्बाजान क्या करने गये हैं?", expected: "रुपये कमाने।", proofLineId: "p1.l7" },
      paragraphs: [],
    },
    {
      id: "s3", number: 3, title: "तीन पैसे", minutes: 2,
      ask: { question: "अमीना हामिद के साथ मेले क्यों नहीं जा सकती?", expected: "उसे घर पर सेवैयाँ पकानी हैं।", proofLineId: "p1.l11" },
      paragraphs: [],
    },
    {
      id: "s4", number: 4, title: "जिन्नात के रुपये", minutes: 2,
      ask: { question: "सुना है कि रात को बची हुई मिठाइयाँ कौन खरीद ले जाता है?", expected: "जिन्नात।", proofLineId: "p6.l6" },
      paragraphs: [],
    },
    {
      id: "s5", number: 5, title: "रास्ते की बातें", minutes: 3,
      ask: { question: "मोहसिन के हिसाब से कानिसटिबिल रात को असल में क्या करते हैं?", expected: "चोरी कराते हैं।", proofLineId: "p6.l8" },
      paragraphs: [],
    },
    {
      id: "s6", number: 6, title: "सब एक कतार में", minutes: 4,
      ask: { question: "हामिद घोड़ों और ऊँटों वाली चर्खी पर क्यों नहीं बैठता?", expected: "उसके पास बस तीन पैसे हैं, एक पैसा चक्कर पर खर्च नहीं कर सकता।", proofLineId: "p3.l13" },
      paragraphs: [],
    },
    {
      id: "s7", number: 7, title: "मिठाई की खुशबू", minutes: 4,
      ask: { question: "लोहे की दुकान पर हामिद को दादी की कौन-सी बात याद आती है?", expected: "रोटी उतारते समय तवे से उनका हाथ जल जाता है।", proofLineId: "p16.l8" },
      paragraphs: [],
    },
    {
      id: "s8", number: 8, title: "यह कितने का है?", minutes: 3,
      ask: { question: "हामिद के हिसाब से अम्माँ चिमटा देखकर क्या कहेंगी?", expected: "कि मेरा बच्चा अम्माँ के लिए चिमटा लाया है।", proofLineId: "p1.l12" },
      paragraphs: [],
    },
    {
      id: "s9", number: 9, title: "दो दल", minutes: 4,
      ask: { question: "मोहसिन कहता है कि चिमटे का मुँह रोज़ आग में जलेगा। हामिद क्या जवाब देता है?", expected: "कि आग में बहादुर ही कूदते हैं।", proofLineId: "p14.l2" },
      paragraphs: [],
    },
    {
      id: "s10", number: 10, title: "मैदान किसका?", minutes: 3,
      ask: { question: "खिलौने तो टूट-फूट जायँगे, पर हामिद के चिमटे का क्या होगा?", expected: "वह बरसों बना रहेगा।", proofLineId: "p3.l6" },
      paragraphs: [],
    },
    {
      id: "s11", number: 11, title: "मेलेवाले आ गये", minutes: 3,
      ask: { question: "घर पहुँचकर मोहसिन के भिश्ती का क्या हुआ?", expected: "छोटी बहन ने छीना और वह नीचे गिरकर टूट गया।", proofLineId: "p1.l3" },
      paragraphs: [],
    },
    {
      id: "s12", number: 12, title: "अब मियाँ हामिद", minutes: 3,
      ask: { question: "हामिद चिमटा लाने की क्या वजह बताता है?", expected: "दादी की उँगलियाँ तवे से जल जाती थीं।", proofLineId: "p8.l1" },
      paragraphs: [],
    },
  ],
}
