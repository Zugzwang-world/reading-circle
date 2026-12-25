// The few words that steer the reading by voice. Only a very short reply counts, so an answer that happens
// to contain "again" is still an answer. All languages are tried together, because people mix them.
export type Command = 'stop' | 'again' | 'yes' | 'no'

const words: Record<Command, string> = {
  stop: 'stop pause wait enough रुको रुकिए रुक ठहरो ठहरिए बस থামো থামুন দাঁড়াও நிறுத்து நிறுத்துங்கள் போதும் ఆపు ఆపండి ఆగు ఆగండి చాలు थांब थांबा બસ થોભો રોકો ನಿಲ್ಲಿಸು ನಿಲ್ಲಿಸಿ ಸಾಕು നിർത്തൂ നിർത്തു മതി ਰੁਕੋ ਬੱਸ ରୁହ ବନ୍ଦ',
  again: 'again repeat फिर दोबारा दुबारा আবার மீண்டும் மறுபடியும் మళ్ళీ మళ్లీ पुन्हा परत ફરી ફરીથી ಮತ್ತೆ ಮತ್ತೊಮ್ಮೆ വീണ്ടും ਦੁਬਾਰਾ ਫਿਰ ପୁଣି',
  no: 'no nope later नहीं नही ना बाद না পরে இல்லை வேண்டாம் பிறகு లేదు వద్దు नाही नको नंतर ના નહીં પછી ಇಲ್ಲ ಬೇಡ ಆಮೇಲೆ ഇല്ല വേണ്ട പിന്നെ ਨਹੀਂ ਨਾ ନା ନାହିଁ ପରେ',
  yes: 'yes yeah yep ok okay sure next continue हाँ हां जी ठीक चलो चलिए चलें आगे अगला ज़रूर হ্যাঁ হ্যা চলো চলুন ঠিক ஆம் ஆமா ஆமாம் சரி அடுத்து అవును సరే సరి हो होय चला पुढे હા ચાલો આગળ ઠીક ಹೌದು ಸರಿ ಮುಂದೆ അതെ ശരി ਹਾਂ ਚਲੋ ਅੱਗੇ ਠੀਕ ହଁ ଠିକ ଚାଲ',
}
const lists = (Object.entries(words) as [Command, string][]).map(([command, list]) => [command, new Set(list.split(' '))] as const)

// most: how many words may still be a command. After an open question only one or two, so "he tried again" stays an answer.
export function commandIn(text: string, most = 2): Command | null {
  const said = text.toLowerCase().split(/[\s.,!?।'"-]+/).filter(Boolean)
  if (said.length > most) return null
  return lists.find(([, list]) => said.some((w) => list.has(w)))?.[0] ?? null
}
