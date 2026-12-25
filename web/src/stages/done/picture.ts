// Draws their finished cloth as a picture to keep or send: 1080 by 1350, made on the device and never uploaded.
import type { Book, Thought } from '../../engine/types'
import { languageOf } from '../../engine/languages'
import { say, wordsLang } from '../../engine/words'

const W = 1080
const H = 1350

export async function savePicture(o: { cloth: HTMLElement | null; book: Book; kept?: Thought }): Promise<boolean> {
  const blob = await drawPicture(o)
  const name = `${o.book.id}-cloth.png`
  const file = new File([blob], name, { type: 'image/png' })
  // On a phone the share sheet is where pictures are saved from; everywhere else, download it.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return true } catch (e) { if ((e as Error).name === 'AbortError') return false }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  return true
}

export async function drawPicture({ cloth, book, kept }: { cloth: HTMLElement | null; book: Book; kept?: Thought }): Promise<Blob> {
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H })
  const c = canvas.getContext('2d')!
  const style = getComputedStyle(cloth ?? document.documentElement)
  const dye = (name: string) => style.getPropertyValue(name).trim()
  const font = kept ? languageOf(kept.lang).font : 'Anek Latin Variable'
  const maker = say('Woven with Reading Circle')
  // The title and the last line may each be in another script, and a canvas only uses fonts that are already loaded.
  const titleFont = languageOf(book.language).font, makerFont = languageOf(wordsLang()).font
  await Promise.all([document.fonts.load(`700 60px '${font}'`, kept?.text), document.fonts.load("760 60px 'Anek Latin Variable'"), document.fonts.load(`640 38px '${titleFont}'`, book.title), document.fonts.load(`440 30px '${makerFont}'`, maker)])

  // The cloth itself, exactly as it is on the screen.
  c.fillStyle = dye('--dye')
  c.fillRect(0, 0, W, H)
  const woven = cloth?.querySelector('canvas')
  if (woven?.width) {
    const scale = Math.max(W / woven.width, H / woven.height)
    c.drawImage(woven, (W - woven.width * scale) / 2, (H - woven.height * scale) / 2, woven.width * scale, woven.height * scale)
  }

  // A cotton patch sewn on, as tall as their line needs.
  const words = kept?.text ?? book.title
  const { size, lines } = fit(c, words, font, 760, 420)
  const left = 110
  const wide = W - left * 2
  const tall = 150 + lines.length * size * 1.2 + 176
  const top = Math.round((H - tall) / 2)
  c.save()
  c.shadowColor = 'rgb(14 17 48 / .45)'; c.shadowBlur = 40; c.shadowOffsetY = 14
  c.fillStyle = dye('--cotton')
  c.fillRect(left, top, wide, tall)
  c.restore()

  // The turmeric thread: through the cloth, round the patch as a running stitch, and tied beside their words.
  c.strokeStyle = dye('--turmeric'); c.lineCap = 'round'; c.lineWidth = 8
  c.beginPath(); c.moveTo(left + 74, -10); c.bezierCurveTo(left + 120, top * 0.4, left + 30, top * 0.8, left + 74, top + 150); c.stroke()
  c.beginPath(); c.moveTo(left + 74, top + 150); c.bezierCurveTo(left + 44, top + tall * 0.5, left + 104, top + tall * 0.7, left + 74, H + 10); c.stroke()
  c.lineWidth = 6; c.setLineDash([20, 15])
  c.strokeRect(left + 20, top + 20, wide - 40, tall - 40)
  c.setLineDash([])
  c.fillStyle = dye('--turmeric')
  c.beginPath(); c.ellipse(left + 74, top + 150, 24, 20, 0, 0, Math.PI * 2); c.fill()
  c.strokeStyle = dye('--turmeric-deep'); c.lineWidth = 5
  c.beginPath(); c.moveTo(left + 56, top + 142); c.quadraticCurveTo(left + 76, top + 150, left + 82, top + 168); c.moveTo(left + 68, top + 132); c.quadraticCurveTo(left + 88, top + 140, left + 94, top + 156); c.stroke()

  c.textBaseline = 'alphabetic'
  c.fillStyle = dye('--ink')
  c.font = `700 ${size}px '${font}', sans-serif`
  lines.forEach((text, i) => c.fillText(text, left + 128, top + 105 + size * (0.82 + i * 1.2)))
  const under = top + 105 + lines.length * size * 1.2 + 74
  c.font = `640 38px 'Anek Latin Variable', '${titleFont}', sans-serif`
  c.fillText(kept ? book.title : book.author, left + 128, under)
  c.fillStyle = dye('--ink-soft')
  c.font = `440 30px 'Anek Latin Variable', '${makerFont}', sans-serif`
  c.fillText(maker, left + 128, under + 46)

  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('The picture did not draw'))), 'image/png'))
}

/** The largest size at which their words fit the patch, and where the lines break. */
function fit(c: CanvasRenderingContext2D, text: string, font: string, wide: number, tall: number) {
  for (let size = 86; ; size -= 4) {
    c.font = `700 ${size}px '${font}', sans-serif`
    const lines: string[] = []
    for (const word of text.split(/\s+/)) {
      const longer = lines.length ? `${lines.at(-1)} ${word}` : word
      if (lines.length && c.measureText(longer).width <= wide - 60) lines[lines.length - 1] = longer
      else lines.push(word)
    }
    if (lines.length * size * 1.2 <= tall || size <= 34) return { size, lines: lines.slice(0, 14) }
  }
}
