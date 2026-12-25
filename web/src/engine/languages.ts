import type { LangCode } from './types'
// name: in its own script, so a reader finds it without knowing English.
export const languages: { code: LangCode; name: string; english: string; font: string }[] = [
  { code: 'en-IN', name: 'English', english: 'English', font: 'Anek Latin Variable' },
  { code: 'hi-IN', name: 'हिन्दी', english: 'Hindi', font: 'Anek Devanagari Variable' },
  { code: 'bn-IN', name: 'বাংলা', english: 'Bengali', font: 'Anek Bangla Variable' },
  { code: 'ta-IN', name: 'தமிழ்', english: 'Tamil', font: 'Anek Tamil Variable' },
  { code: 'te-IN', name: 'తెలుగు', english: 'Telugu', font: 'Anek Telugu Variable' },
  { code: 'mr-IN', name: 'मराठी', english: 'Marathi', font: 'Anek Devanagari Variable' },
  { code: 'gu-IN', name: 'ગુજરાતી', english: 'Gujarati', font: 'Anek Gujarati Variable' },
  { code: 'kn-IN', name: 'ಕನ್ನಡ', english: 'Kannada', font: 'Anek Kannada Variable' },
  { code: 'ml-IN', name: 'മലയാളം', english: 'Malayalam', font: 'Anek Malayalam Variable' },
  { code: 'pa-IN', name: 'ਪੰਜਾਬੀ', english: 'Punjabi', font: 'Anek Gurmukhi Variable' },
  { code: 'od-IN', name: 'ଓଡ଼ିଆ', english: 'Odia', font: 'Anek Odia Variable' },
]
export const languageOf = (code: LangCode) => languages.find((l) => l.code === code) ?? languages[0]
