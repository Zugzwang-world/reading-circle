// What the host's stop shows. The notes are from the app's sample circle, which we wrote. The homework is a real reply of
// Sarvam's Cowork to those notes, prepared in Cowork itself on 28 December 2026, the same reply the app carries
// (web/src/stages/done/host): `why` and `ask` are its own words, unchanged. The rest of the talk is ours, written as an
// example; none of it is a reply from Sarvam.
export const DIFFER = {
  line: 'His mother took Makhan’s side in a moment, and pulled Phatik away…',
  why: 'At the beating, one of you was sad Phatik’s mother ‘did not ask a single question’, another asked ‘What was there left to ask?’',
  ask: 'Would you have wanted his mother to ask Phatik a question there?',
  notes: [
    { who: 'Reader C', lang: 'ta', words: 'அம்மா ஒரு கேள்வி கூடக் கேட்கவில்லை…', gloss: 'His mother did not ask a single question. It made me sad to read this.', dye: '#2f7a4c', cord: '#8fd6a0' },
    { who: 'Reader A', lang: 'hi', words: '…पूछने को बचा ही क्या था?', gloss: 'One son has just beaten the other… What was there left to ask?', dye: '#a8366a', cord: '#ff9ccb' },
  ],
}
export const PICKS = [
  { line: '…moved to a more comfortable position.', short: '…a more comfortable position.', ask: 'Have you known someone like Makhan, who wins without speaking?', tie: '#7a4a9a' },
  { line: '…extreme eagerness to get away.', short: '…extreme eagerness to get away.', ask: 'What did you feel when she was glad to be rid of him?', tie: '#c98a0b' },
]
export const MADE = 'Prepared in Cowork on 28 December, from sample notes.'
/** The host says it is an AI, gives both views, then asks. `one` and `other` are where each view begins, counted in words. */
export const TALK = {
  hello: `I am an AI. ${DIFFER.why} Would you have wanted his mother to ask Phatik a quest…`,
  one: 7, other: 20,
  first: 'Yes. Why he was so angry.',
  then: 'And what would he say?',
  last: 'That nobody ever believes him.',
}
/** A talk with the real host, once there is one: a file in public/voice, recorded on Sarvam, with the date it was made. */
export const TALK_CLIP: { file: string; made: string } | null = null
