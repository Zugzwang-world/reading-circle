// A word written the way it sounds, so two spellings of one word can be told to be the same.
const NUMBERS = 'शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस बीस'.split(' ')

// Hindi has more than one right spelling for many words, and a voice carries no spelling: गयी and गई, पन्द्रह and पंद्रह,
// बारह and 12 all sound the same. So they are written one way before comparing.
export const asSounded = (word: string): string =>
  (NUMBERS[Number(word.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966)))] ?? word)
    .normalize('NFD').replace(/\u093c/g, '') // the dot under ज़, ड़, फ़
    .replace(/ँ/g, 'ं')
    .replace(/[ङञणनम]्(?=[क-भ])/g, 'ं')
    .replace(/ं(?=.)/g, '') // पराँठे and पराठे; at the end of a word it stays, because है and हैं are two words
    .replace(/यी/g, 'ई').replace(/ये/g, 'ए').replace(/ाय(ं?)$/, 'ाए$1')
    .replace(/^ना$/, 'न')
    .toLowerCase()
