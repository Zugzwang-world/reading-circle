// "यह भी कोई खाना है!", Ritu Singh's Hindi telling of Bharati Jagannathan's "Samira's Awful Lunch" (Pratham Books, 2016 and 2009).
// Released by its publisher under CC BY 4.0, so it may be shared with credit; the licence is on the story's own credits page.
// Source: https://storyweaver.org.in/en/stories/922-yeh-bhi-koi-khana-hai
// Four misprints in the source are corrected (दिमे to दिये, and the dots in सिर्फ़, सफ़ेद and हैं), because a reader asks
// about single words here. Otherwise the text is unchanged, cut into lines and short sections. The pictures are not included.
import type { Book } from '../engine/types.js'

export const samiraLunchHindi: Book = {
  id: "samira-lunch-hindi",
  title: "यह भी कोई खाना है!",
  author: "Bharati Jagannathan",
  translator: "Ritu Singh",
  year: "2016",
  blurb: "A short, funny Hindi story about a girl who hates her packed lunch. Good for the small phrases a dictionary never explains.",
  credit: { text: "This story: यह भी कोई खाना है! is translated by Ritu Singh. The © for this translation lies with Pratham Books, 2016. Based on Original story: 'Samira's Awful Lunch', by Bharati Jagannathan. © Pratham Books, 2009. Some rights reserved. Released under CC BY 4.0 license (https://creativecommons.org/licenses/by/4.0/). Published on StoryWeaver by Pratham Books. Changes: cut into lines and short sections, and four misprints corrected.", source: "StoryWeaver, Pratham Books", url: "https://storyweaver.org.in/en/stories/922-yeh-bhi-koi-khana-hai", licence: "CC BY 4.0" },
  kind: "language",
  language: "hi-IN",
  hook: "Everyday Hindi, and a very fussy eater",
  names: ["समीरा", "अम्मा", "उपमा", "इडली", "पराँठे", "बैंगन"],
  characters: [
    { id: "samira", name: "समीरा", who: "इसे अपना टिफ़िन पसंद नहीं" },
    { id: "amma", name: "अम्मा", who: "समीरा की माँ" },
  ],
  sections: [
    {
      id: "s1", number: 1, title: "टिफ़िन का डिब्बा", minutes: 1,
      ask: { question: "समीरा ने नूडल को किसके जैसा बताया था?", expected: "केंचुए जैसा।", proofLineId: "p1.l4" },
      paragraphs: [
        { id: "p1", lines: [
          { id: "p1.l1", text: "समीरा ने अपना टिफ़िन का डिब्बा खोलते ही मुँह बनाया, “उँह! भला पराँठे और बैंगन की सब्ज़ी भी कोई खाता है? मैं तो न खाऊँ।”" },
          { id: "p1.l2", text: "ज़ोर से डिब्बा बंद कर के वह स्कूल के बरामदे में चली गई।" },
          { id: "p1.l3", text: "पिछले हफ़्ते अम्मा ने उसे नूडल दिये थे।" },
          { id: "p1.l4", text: "“नूडल तो केंचुए जैसे लगते हैं,” घर वापस जा कर समीरा भुनभुनाई थी।" },
        ] },
        { id: "p2", lines: [
          { id: "p2.l1", text: "अगले दिन अम्मा ने मूँगफली-मटर वाला उपमा बनाया था।" },
          { id: "p2.l2", text: "समीरा ने सिर्फ़ मूँगफली चुन कर खा ली थीं।" },
          { id: "p2.l3", text: "“इडली खाओगी?”" },
          { id: "p2.l4", text: "अम्मा ने पूछा था।" },
          { id: "p2.l5", text: "“खेलने के लिये अच्छी रहेंगी। पर मैं खाऊँगी नहीं,” समीरा ने कहा था।" },
        ] },
        { id: "p3", lines: [
          { id: "p3.l1", text: "और आज पराँठे और बैंगन की सब्ज़ी थी।" },
        ] },
      ],
    },
    {
      id: "s2", number: 2, title: "चींटियाँ, तितली और फूल", minutes: 2,
      ask: { question: "तितलियाँ समीरा से क्या पीने को कहती हैं?", expected: "फूलों का रस।", proofLineId: "p7.l4" },
      paragraphs: [
        { id: "p4", lines: [
          { id: "p4.l1", text: "दीवार के साथ-साथ चींटियों की फ़ौज चली जा रही थी।" },
          { id: "p4.l2", text: "उन्होंने पूछा, “समीरा, सब बच्चे खाना खा रहे हैं, तुम क्यों नहीं?”" },
          { id: "p4.l3", text: "समीरा ने कहा, “मुझे न पराँठे पसंद हैं, न सब्जियाँ। मैं खाना नहीं खाऊँगी।”" },
          { id: "p4.l4", text: "“ठीक कहा। भला सब्जियाँ भी कोई खाता है!”" },
          { id: "p4.l5", text: "चींटियों ने उसकी बात में हाँ मिलाई।" },
        ] },
        { id: "p5", lines: [
          { id: "p5.l1", text: "वे बड़ी सावधानी से एक तिलचट्टा ले जा रही थीं।" },
          { id: "p5.l2", text: "उन्होंने उसका एक पंख अलग कर के समीरा को दिया, “यह खा कर देखो। बहुत स्वादिष्ट है।”" },
          { id: "p5.l3", text: "“छी! छी! मुझे नहीं खाना गंदा, सड़ा तिलचट्टा,” कहते हुए समीरा बगीचे की ओर दौड़ गई।" },
        ] },
        { id: "p6", lines: [
          { id: "p6.l1", text: "वहाँ रंग-बिरंगे फूल खिले थे।" },
          { id: "p6.l2", text: "तितलियाँ एक से दूसरे फूल पर मँडरा रही थीं।" },
          { id: "p6.l3", text: "संतरी रंग व काली-सफ़ेद धारियों वाली एक सुंदर तितली ने पूछा, “अरे समीरा! क्या हुआ? सब बच्चे खाना खा रहे हैं, तुम क्यों नहीं?”" },
        ] },
        { id: "p7", lines: [
          { id: "p7.l1", text: "समीरा ने जवाब दिया, “मुझे न पराँठे पसंद हैं, न सब्जियाँ। मैं खाना नहीं खाऊँगी।”" },
          { id: "p7.l2", text: "“ठीक कहा। भला सब्जियाँ भी कोई खाता है!”" },
          { id: "p7.l3", text: "तितलियों ने उसकी बात में हाँ मिलाई।" },
          { id: "p7.l4", text: "“क्यों न हमारी तरह फूलों का रस पी लो? बहुत मीठा है।”" },
        ] },
        { id: "p8", lines: [
          { id: "p8.l1", text: "समीरा ने एक फूल के बीच में अपनी जीभ डाली, किन्तु उसे कुछ न मिला।" },
          { id: "p8.l2", text: "“मुझे नहीं चाहिए रस-फस। तुम मुझे बुद्धू बनाना चाहती हो,” कहते हुए समीरा मैदान की तरफ़ दौड़ी, जहाँ एक विशाल पीपल का पेड़ था।" },
        ] },
      ],
    },
    {
      id: "s3", number: 3, title: "चिड़ियों की सलाह", minutes: 2,
      ask: { question: "कौवे ने समीरा के लिए नीचे क्या फेंका?", expected: "आधा खाया हुआ चूहा।", proofLineId: "p10.l2" },
      paragraphs: [
        { id: "p9", lines: [
          { id: "p9.l1", text: "उस पर एक कौवा बैठा था।" },
          { id: "p9.l2", text: "कौवे ने आवाज़ दी, “अरे समीरा! सब बच्चे खाना खा रहे हैं, तुम क्यों नहीं?”" },
          { id: "p9.l3", text: "समीरा ने फिर वही जवाब दिया, “मुझे न पराँठे पसंद हैं, न सब्जियाँ। मैं खाना नहीं खाऊँगी।”" },
          { id: "p9.l4", text: "“ठीक कहा। भला सब्जियाँ भी कोई खाता है!”" },
          { id: "p9.l5", text: "कौवे ने उसकी बात में हाँ मिलाई।" },
        ] },
        { id: "p10", lines: [
          { id: "p10.l1", text: "“यह लो, मैं तुम्हें एक अच्छी चीज़ देता हूँ।”" },
          { id: "p10.l2", text: "और उसने एक आधा खाया हुआ चूहा समीरा के लिए नीचे फेंका।" },
          { id: "p10.l3", text: "“छी! छी! कितना गंदा है। अपना चूहा तुम्हीं रखो,” चिल्लाती हुई समीरा वहाँ से दौड़ गई।" },
          { id: "p10.l4", text: "वह एक दीवार के साथ खड़ी हो गई।" },
        ] },
        { id: "p11", lines: [
          { id: "p11.l1", text: "वहीं कुछ गौरैयाँ बैठी थीं।" },
          { id: "p11.l2", text: "वे बोलीं, “अरे समीरा! सब बच्चे खाना खा रहे हैं, तुम क्यों नहीं?”" },
          { id: "p11.l3", text: "समीरा ने कहा, “मुझे न पराँठे पसंद हैं, न सब्जियाँ। मैं खाना नहीं खाऊँगी।”" },
          { id: "p11.l4", text: "“ठीक कहा। भला सब्जियाँ भी कोई खाता है!”" },
          { id: "p11.l5", text: "गौरैयाँ भी उसकी बात में हाँ मिला बैठीं।" },
        ] },
        { id: "p12", lines: [
          { id: "p12.l1", text: "“लो, बाजरे के दाने, बड़े कुरकुरे और पौष्टिक हैं।”" },
          { id: "p12.l2", text: "समीरा ने एक दाना चबाया और मुँह बनाया, “यह तो बहुत सख़्त हैं और मेरे लिए बहुत थोड़े।”" },
        ] },
        { id: "p13", lines: [
          { id: "p13.l1", text: "एक नर्मदिल गौरैया ने पूछा, “तुम्हें रस-भरे केंचुए ला कर दूँ? ज़रा ठहरो।”" },
          { id: "p13.l2", text: "“ना, ना, मुझे नहीं चाहिएँ,” कहते हुए समीरा वहाँ से भाग खड़ी हुई।" },
          { id: "p13.l3", text: "वह स्कूल के फाटक के पास पहुँची।" },
        ] },
      ],
    },
    {
      id: "s4", number: 4, title: "फाटक पर गाय", minutes: 1,
      ask: { question: "गाय के हिसाब से घास कब बहुत मीठी होती है?", expected: "बारिश के बाद।", proofLineId: "p15.l1" },
      paragraphs: [
        { id: "p14", lines: [
          { id: "p14.l1", text: "फाटक के बाहर एक गाय आराम से चारा चर रही थी।" },
          { id: "p14.l2", text: "समीरा को देखते ही बोली, “मू...। अरे समीरा! सब बच्चे खाना खा रहे हैं, तुम क्यों नहीं?”" },
          { id: "p14.l3", text: "समीरा ने जवाब दिया, “मुझे न पराँठे पसंद हैं, न बैंगन की सब्ज़ी। मैं खाना नहीं खाऊँगी।”" },
        ] },
        { id: "p15", lines: [
          { id: "p15.l1", text: "“ठीक कहा। पके हुए बैंगन तो एकदम बेकार होते हैं। मैं तुम्हारे लिए घास तोड़ती हूँ- बारिश के बाद तो बहुत मीठी होती है।" },
          { id: "p15.l2", text: "वह जो तुम्हारे पास गुड़हर की झाड़ी है, उसके साथ खाओ । मज़ा आ जाएगा! कितनी खुशकिस्मत हो समीरा, काश मैं फाटक के अंदर आ सकती।”" },
        ] },
        { id: "p16", lines: [
          { id: "p16.l1", text: "समीरा ने तंग आकर कहा, “मुझे कोई घास-वास, झाड़ी-वाड़ी नहीं खानी। यह तो अच्छा है कि फाटक बंद है। गुड़हर के फूल तो बहुत सुंदर होते हैं। मैं नहीं चाहती कि तुम उन्हें खाओ।”" },
        ] },
        { id: "p17", lines: [
          { id: "p17.l1", text: "यह कह कर समीरा दौड़ती हुई अपनी कक्षा में वापस पहुँची।" },
          { id: "p17.l2", text: "उसने झट से अपना डिब्बा खोला।" },
          { id: "p17.l3", text: "“मेरे पराँठे और बैंगन कितने अच्छे हैं!”" },
          { id: "p17.l4", text: "यह सोचकर जल्दी से खाना खाने लगी।" },
        ] },
      ],
    },
  ],
}
