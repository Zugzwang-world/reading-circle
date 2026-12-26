// The reader's cloth as a picture worth sending: the cloth hanging from its rod, one line they kept, and the
// book's name. 1080 by 1350, made on this device and never uploaded.
import type { Book, Thought } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { drawnIn, say, wordsLang } from '../../engine/words'
import { dyes, mix, thin } from '../cloth/loom'
import { hang } from './hang'
import { paintCloth } from './paint'
import { planOf } from './plan'
import { withFringe } from './weaving'
import { eveningsOf, type Reader } from './words'

// What the picture needs to know of a book, so that one the reader brought can be drawn too.
// typed: the reader typed the title, so it is drawn as they typed it and never looked up among our words.
export type Pictured = Pick<Book, 'id' | 'title' | 'kind' | 'language' | 'part'> & { typed?: boolean }

const W = 1080, H = 1350, SIDE = 150, ROD = 74, FRINGE = 62, PAD = 60

export async function drawPortrait({ book, reader, kept }: { book: Pictured; reader: Reader; kept?: Thought }): Promise<Blob> {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H })
  const c = canvas.getContext('2d')!, dye = dyes()
  const face = (lang: Book['language']) => `'${languageOf(lang).font}', 'Anek Latin Variable', sans-serif`
  const mine = kept ? face(kept.lang) : '', title = face(book.typed ? book.language : drawnIn(book.title, book.language))
  const maker = say('Woven from what I said about it, with Reading Circle')
  // When the app holds only some of the book, the picture says so too.
  const called = book.typed ? book.title : say(book.title)
  const name = book.part ? say('From {title}', { title: called }) : called
  await Promise.all([document.fonts.load(`700 60px ${mine || title}`, kept?.text ?? name), document.fonts.load(`640 40px ${title}`, name), document.fonts.load(`440 28px ${face(wordsLang())}`, maker)])

  c.fillStyle = dye.indigo900; c.fillRect(0, 0, W, H)
  const glow = c.createRadialGradient(W * 0.42, H * 0.3, 60, W * 0.5, H * 0.4, H * 0.75)
  glow.addColorStop(0, dye.indigo700); glow.addColorStop(1, dye.indigo950)
  c.globalAlpha = 0.75; c.fillStyle = glow; c.fillRect(0, 0, W, H); c.globalAlpha = 1

  // The words are measured first; the cloth takes all the room that is left.
  const line = kept && fit(c, kept.text.trim().replace(/\s+/g, ' '), mine, W - SIDE * 2 + 60)
  const said = line ? line.rows.length * line.size * 1.22 + 26 : 0
  const w = W - SIDE * 2, h = Math.round(H - ROD - 178 - said)
  const bands = planOf(eveningsOf(reader, book.id))
  const painted = paintCloth(book.kind, bands, { w, h: h - FRINGE, ratio: 1.5 })
  const flat = withFringe(book.kind, painted, { w, h, ratio: 1.5 }, h - FRINGE)
  const air = document.createElement('canvas'), hung = hang(air, flat, w, h, PAD, true, 1.5)
  c.save()
  c.shadowColor = thin(dye.indigo950, 0.8); c.shadowBlur = 46; c.shadowOffsetY = 26; c.shadowOffsetX = 10
  if (hung) c.drawImage(air, SIDE - PAD, ROD - PAD, w + PAD * 2, h + PAD * 2)
  else c.drawImage(flat, SIDE, ROD, w, h)
  c.restore()
  hung?.stop()

  // The rod, and the turmeric thread it hangs by.
  c.strokeStyle = dye.turmeric; c.lineWidth = 6; c.lineCap = 'round'
  c.beginPath(); c.moveTo(SIDE - 24, ROD - 8); c.lineTo(W / 2, -26); c.lineTo(W - SIDE + 24, ROD - 8); c.stroke()
  const wood = c.createLinearGradient(0, ROD - 20, 0, ROD + 12)
  wood.addColorStop(0, mix(dye.walnut, dye.cotton, 0.25)); wood.addColorStop(0.35, dye.walnut); wood.addColorStop(1, dye.walnutDeep)
  c.fillStyle = wood; c.beginPath(); c.roundRect(SIDE - 52, ROD - 20, w + 104, 32, 16); c.fill()

  const left = SIDE - 30
  let y = ROD + h + 34
  c.textBaseline = 'alphabetic'
  if (line) {
    c.fillStyle = dye.cotton; c.font = `700 ${line.size}px ${mine}`
    for (const row of line.rows) { y += line.size * 0.96; c.fillText(row, left, y); y += line.size * 0.26 }
    y += 14
  }
  c.fillStyle = kept ? dye.indigo300 : dye.cotton; c.font = `640 40px ${title}`
  c.fillText(name, left, y + 38, W - SIDE * 2 + 60)
  c.fillStyle = dye.indigo300; c.font = `440 28px ${face(wordsLang())}`
  c.fillText(maker, left, y + 80)
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The picture did not draw'))), 'image/png'))
}

/** The largest size at which their line fits; a very long one is cut at a word. */
function fit(c: CanvasRenderingContext2D, text: string, face: string, wide: number) {
  for (let size = 64; ; size -= 4) {
    c.font = `700 ${size}px ${face}`
    const rows = ['']
    for (const word of text.split(' ')) {
      const longer = `${rows.at(-1)} ${word}`.trim()
      if (!rows.at(-1) || c.measureText(longer).width <= wide) rows[rows.length - 1] = longer
      else rows.push(word)
    }
    if (rows.length <= (size > 50 ? 2 : 3)) return { size, rows } // two rows if they fit, three smaller ones if not
    if (size <= 40) return { size, rows: [...rows.slice(0, 2), `${rows[2].split(' ').slice(0, -1).join(' ')}…`] }
  }
}
