// Lays what Saaras heard beside the line, word by word. It finds the longest run of words the two share, in order,
// so one word left out does not make every word after it look different.
import { asSounded } from './asSounded'
import { splitWords } from './splitWords'

export type SaidWord = { word: string; same: boolean; heard: string } // heard: what came instead, or empty

const sharedStart = (a: string, b: string): number => {
  let n = 0
  while (n < a.length && a[n] === b[n]) n++
  return n
}

export function compareWords(line: string, heardText: string): SaidWord[] {
  const words = splitWords(line).map((w) => w.text)
  // A pair such as सानी-पानी is compared as two words, because Saaras may write it with or without the hyphen.
  const mine = words.flatMap((word, of) => word.split('-').map((part) => ({ of, sound: asSounded(part) })))
  const heard = splitWords(heardText).flatMap((w) => w.text.split('-')).map((text) => ({ text, sound: asSounded(text) }))

  // longest[i][j]: how many words the rest of the line from i and the rest of what was heard from j share, in order
  const longest = Array.from({ length: mine.length + 1 }, () => new Array<number>(heard.length + 1).fill(0))
  for (let i = mine.length - 1; i >= 0; i--) {
    for (let j = heard.length - 1; j >= 0; j--) {
      longest[i][j] = mine[i].sound === heard[j].sound ? longest[i + 1][j + 1] + 1 : Math.max(longest[i + 1][j], longest[i][j + 1])
    }
  }

  const result: SaidWord[] = words.map((word) => ({ word, same: true, heard: '' }))
  let gapMine: typeof mine = []
  let gapHeard: typeof heard = []
  const closeGap = () => {
    // सुननेवाला and सुनने वाला are the same sounds, cut differently.
    const joined = (parts: { sound: string }[]) => parts.map((p) => p.sound).join('')
    if (gapMine.length > 0 && joined(gapMine) !== joined(gapHeard)) {
      for (const part of gapMine) result[part.of].same = false
      // Each word that came instead goes to the word it starts most like, further along than the one before it.
      let next = 0
      for (const h of gapHeard) {
        let at = Math.min(next, gapMine.length - 1)
        for (let n = at + 1; n < gapMine.length; n++) if (sharedStart(h.sound, gapMine[n].sound) > sharedStart(h.sound, gapMine[at].sound)) at = n
        const said = result[gapMine[at].of]
        said.heard = said.heard ? `${said.heard} ${h.text}` : h.text
        next = at + 1
      }
    }
    gapMine = []
    gapHeard = []
  }
  let i = 0
  let j = 0
  while (i < mine.length || j < heard.length) {
    if (i < mine.length && j < heard.length && mine[i].sound === heard[j].sound) { closeGap(); i++; j++ }
    else if (j >= heard.length || (i < mine.length && longest[i + 1][j] >= longest[i][j + 1])) gapMine.push(mine[i++])
    else gapHeard.push(heard[j++])
  }
  closeGap()
  return result
}
