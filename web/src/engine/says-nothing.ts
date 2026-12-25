// Some replies say nothing: "idk", "no", "पता नहीं". The companion still answers them, but they are not kept on the
// reader's thread. Anything under three words counts, and so does a longer way of saying "I do not know", in English,
// in Hindi, or in Hindi typed in English letters: a reply made of these words alone.
const shrugging = new Set((
  'i im am do does not dont know no idea sure really idk dunno nothing maybe honestly just actually have cant can say um umm hmm well nope nah ' +
  'मुझे मुझको पता नहीं नही है मालूम कुछ मैं जानता जानती हूँ हूं शायद कह कहना सकता सकती यार ' +
  'mujhe mujhko pata nahi nahin nai nhi hai maloom malum kuch main mai janta janti jaanta jaanti hoon hu shayad keh sakta sakti yaar'
).split(' '))

export function saysNothing(text: string): boolean {
  const words = text.toLowerCase().normalize('NFC').replace(/['’]/g, '').match(/[\p{L}\p{M}\p{N}]+/gu) ?? []
  return words.length < 3 || words.every((word) => shrugging.has(word))
}
