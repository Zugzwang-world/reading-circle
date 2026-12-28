// One untidy sentence, the note it becomes, and the languages a friend may read it in.
// The words are ours, written as an example (the note is the app's own sample note for this line); none is a reply from Sarvam.
export interface Said { w: string; /** its width at 1.9 rem */ n: number; keep?: boolean }
export const RAMBLE: Said[] = [
  { w: 'हाँ…', n: 3.7 }, { w: 'तो,', n: 3.0 }, { w: 'मतलब', n: 5.0 }, { w: 'माखन…', n: 5.6 }, { w: 'माखन', n: 4.8, keep: true },
  { w: 'एक', n: 3.2, keep: true }, { w: 'शब्द', n: 3.9, keep: true }, { w: 'उम्म…', n: 5.0 }, { w: 'नहीं', n: 3.8, keep: true }, { w: 'बोलता', n: 5.2, keep: true },
  { w: 'और', n: 3.4, keep: true }, { w: 'रुको,', n: 4.1 }, { w: 'फिर', n: 3.4 }, { w: 'फिर', n: 3.4, keep: true }, { w: 'भी', n: 3.0, keep: true }, { w: 'जीत', n: 3.5, keep: true }, { w: 'जाता', n: 4.0, keep: true }, { w: 'है।', n: 3.0, keep: true },
]
export const GLOSS = 'Makhan does not say a word, and he wins all the same.'
export const HEARD = [
  { code: 'ta', name: 'தமிழ்', english: 'Tamil', size: 1.42, words: 'மாக்கன் ஒரு வார்த்தைகூடப் பேசவில்லை, ஆனாலும் அவன்தான் ஜெயிக்கிறான்.' },
  { code: 'te', name: 'తెలుగు', english: 'Telugu', size: 1.5, words: 'మాఖన్ ఒక్క మాట కూడా మాట్లాడడు, అయినా గెలిచేది అతనే.' },
  { code: 'kn', name: 'ಕನ್ನಡ', english: 'Kannada', size: 1.5, words: 'ಮಾಖನ್ ಒಂದು ಮಾತೂ ಆಡುವುದಿಲ್ಲ, ಆದರೂ ಗೆಲ್ಲುವುದು ಅವನೇ.' },
  { code: 'bn', name: 'বাংলা', english: 'Bangla', size: 1.7, words: 'মাখন একটা কথাও বলে না, তবু জিতে যায় সে-ই।' },
]
/** Recordings for this stop, once there are real ones: a voice copied by Sarvam, with its owner's yes.
    A name here (a file in public/voice) puts a play button on the note. Until then the wave moves without sound. */
export const CLIPS: Partial<Record<'said' | 'ta' | 'te' | 'kn' | 'bn', string>> = {}
