// Which earlier thing to set beside a new one: the one that shares the most words that carry meaning, and when
// none shares any, the newest. It is plain counting, and nothing on the screen claims more for it than that.
import type { Thought } from '../../engine/types'

// Words that turn up in nearly everything anyone says, so sharing one says nothing.
const PASSING = new Set((
  'a about after all also am an and any are as at be because been being but by can could did do does even feel felt for from had has have he her here him his how i if in into is it its just know like me more much my no not of on one only or our out over really said says she so some than that the their them then there they thing things think this to too up very was we were what when where which who why will with would you your ' +
  'और का की के को से में पर ने है हैं था थी थे हो हूँ कि जो तो भी ही यह ये वह वो वे एक उस इस उन इन मैं मुझे मेरा मेरी मेरे हम हमें आप आपको कुछ कोई क्या क्यों कैसे कब नहीं लिए गया गई गए रहा रही रहे हुआ हुई हुए कर करके किया करता करती करते होता होती होते अपना अपनी अपने बहुत फिर अब तक साथ बाद जब तब जैसे वाला वाली वाले लगा लगता लगती बात'
).split(' '))

const meaningful = (text: string) => new Set((text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? []).filter((word) => word.length > 1 && !PASSING.has(word)))

export function besideOf<T extends { text: string; at: number }>(words: string, earlier: T[]): T | undefined {
  const mine = meaningful(words)
  const shared = (t: T) => [...meaningful(t.text)].filter((word) => mine.has(word)).length
  return [...earlier].sort((a, b) => shared(b) - shared(a) || b.at - a.at)[0]
}

/** The answer just given to this chapter's question, and one thing they said about another chapter. */
export function pairFor(thoughts: Thought[], chapter: string): { mine: Thought; other: Thought } | undefined {
  const mine = thoughts.filter((t) => t.sectionId === chapter && t.kind === 'answer').at(-1)
  if (!mine) return undefined
  const other = besideOf(mine.text, thoughts.filter((t) => t.sectionId !== chapter && (t.kind === 'note' || t.kind === 'answer')))
  return other && { mine, other }
}
