// The word a reader asks about, on the page: which one is under the finger, and the mark on it.
// The line's text is never cut into pieces; a range over it is enough for both.
import { useLayoutEffect, type RefObject } from 'react'
import { wordAt, wordsOf } from '../../engine/word-at'

const SPARE = 5 // pixels round a word that still count as on it

const textOf = (line: Element | null | undefined) => (line?.firstChild instanceof Text ? line.firstChild : null)

type Spots = {
  caretPositionFromPoint?: (x: number, y: number) => { offsetNode: Node; offset: number } | null
  caretRangeFromPoint?: (x: number, y: number) => Range | null // Safari
}
function caretAt(x: number, y: number): { node: Node; offset: number } | null {
  const page = document as unknown as Spots
  if (page.caretPositionFromPoint) {
    const spot = page.caretPositionFromPoint(x, y)
    return spot && { node: spot.offsetNode, offset: spot.offset }
  }
  const range = page.caretRangeFromPoint?.(x, y)
  return range ? { node: range.startContainer, offset: range.startOffset } : null
}

/** The number of the word under this point of the screen, or null when the point is on no word. */
export function wordUnder(line: Element, x: number, y: number): number | null {
  const node = textOf(line)
  const caret = node && caretAt(x, y)
  if (!node || !caret || caret.node !== node) return null
  const at = wordAt(node.data, caret.offset)
  // The browser gives the nearest letter even for a tap on empty space, so the word's own rectangle is checked.
  const on = Array.from(rangeOf(node, at)?.getClientRects() ?? []).some((r) => x >= r.left - SPARE && x <= r.right + SPARE && y >= r.top - SPARE && y <= r.bottom + SPARE)
  return on ? at : null
}

const plain = (word: string) => word.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu, '')

// The word at this number, or the whole expression round it. The page is set with curly marks, so words are compared, not letters.
function rangeOf(node: Text, at: number, phrase?: string | null): Range | null {
  const words = wordsOf(node.data)
  if (!words[at]) return null
  let [from, to] = [at, at]
  const wanted = phrase ? wordsOf(phrase).map((w) => plain(w.text)) : []
  for (let start = Math.max(0, at - wanted.length + 1); wanted.length > 1 && start <= at; start++) {
    if (wanted.every((w, i) => words[start + i] && plain(words[start + i].text) === w)) { [from, to] = [start, start + wanted.length - 1]; break }
  }
  const range = document.createRange()
  range.setStart(node, words[from].from)
  range.setEnd(node, words[to].to)
  return range
}

/** Where the word stands on the screen now. */
export function wordBox(sheet: Element | null, lineId: string, at: number): DOMRect | undefined {
  const node = textOf(sheet?.querySelector(`[data-line="${lineId}"]`))
  return (node && rangeOf(node, at))?.getClientRects()[0]
}

/** Tints the word being asked about. look: changes when the page is laid out again, since a turned line is a new element. */
export function useAskedMark(sheet: RefObject<HTMLElement | null>, lineId: string | null, at: number | null, phrase: string | null, look: unknown) {
  useLayoutEffect(() => {
    if (!lineId || at === null || !('highlights' in CSS)) return
    const node = textOf(sheet.current?.querySelector(`[data-line="${lineId}"]`))
    const range = node && rangeOf(node, at, phrase)
    if (!range) return
    CSS.highlights.set('asked-word', new Highlight(range))
    return () => { CSS.highlights.delete('asked-word') }
  }, [sheet, lineId, at, phrase, look])
}
