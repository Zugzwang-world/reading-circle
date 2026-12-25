// Shows the word being read. The voice sends no word times, so they are worked out from how long each word is.
// The words are never cut up or drawn again: the browser tints the word, and a length of thread slides under it.
import { useEffect, useRef, type RefObject } from 'react'
import { useMotionValueEvent, type MotionValue } from 'motion/react'
import type { Places } from './usePlaces'

type Word = { from: number; to: number; until: number } // until: how far through the line this word ends, 0 to 1

function wordsIn(text: string): Word[] {
  let sum = 0
  const words = [...text.matchAll(/\S+/g)].map((m) => {
    sum += 2 + m[0].length + (/[,;:\u2014]/.test(m[0]) ? 4 : 0) + (/[.!?\u0964]/.test(m[0]) ? 6 : 0)
    return { from: m.index, to: m.index + m[0].length, until: sum }
  })
  return words.map((w) => ({ ...w, until: w.until / sum }))
}

export function WordMark({ sheet, places, lineId, within }: { sheet: RefObject<HTMLElement | null>; places: Places; lineId: string; within: MotionValue<number> }) {
  const mark = useRef<HTMLDivElement>(null)
  const line = useRef<{ node: Text; words: Word[]; now: number } | null>(null)
  const show = () => {
    const l = line.current
    if (!l || !mark.current || !sheet.current) return
    const next = l.words.findIndex((w) => within.get() < w.until)
    const i = next < 0 ? l.words.length - 1 : next
    if (i === l.now || !l.words[i]) return
    l.now = i
    const range = document.createRange()
    range.setStart(l.node, l.words[i].from)
    range.setEnd(l.node, l.words[i].to)
    const word = range.getClientRects()[0]
    const box = sheet.current.getBoundingClientRect()
    if (!word) return
    if ('highlights' in CSS) CSS.highlights.set('read-word', new Highlight(range))
    const style = mark.current.style
    const y = Math.round(word.bottom - box.top - 2)
    style.transitionDuration = style.getPropertyValue('--row') === `${y}` ? '' : '0ms' // it does not fly across the page to a new row
    style.setProperty('--row', `${y}`)
    style.transform = `translate(${word.left - box.left}px, ${y}px) scaleX(${word.width / 100})`
    style.opacity = '1'
  }
  useEffect(() => {
    const node = sheet.current?.querySelector(`[data-line="${lineId}"]`)?.firstChild
    line.current = node instanceof Text ? { node, words: wordsIn(node.data), now: -1 } : null
    show()
  }, [lineId, places])
  useMotionValueEvent(within, 'change', show)
  useEffect(() => () => { if ('highlights' in CSS) CSS.highlights.delete('read-word') }, [])
  return <div className="read-word" ref={mark} aria-hidden="true" />
}
