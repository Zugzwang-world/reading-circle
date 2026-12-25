// Gives the picture to the adult's own device. It is made here, on the phone, and nothing is sent to us.
import { INSIDE, paintBorder, paintCloth, paintPiece } from './paint'
import type { Piece } from './stitches'

const WIDE = 1600

export async function savePicture(pieces: Piece[], shape: number): Promise<'saved' | 'closed'> {
  const canvas = document.createElement('canvas')
  canvas.width = WIDE
  canvas.height = Math.round(WIDE / shape)
  const c = canvas.getContext('2d')!
  paintCloth(c, canvas.width, canvas.height)
  c.save()
  c.translate((canvas.width * (1 - INSIDE)) / 2, (canvas.height * (1 - INSIDE)) / 2)
  c.scale(INSIDE, INSIDE)
  c.beginPath(); c.rect(0, 0, canvas.width, canvas.height); c.clip()
  for (const piece of pieces) paintPiece(c, WIDE, piece)
  c.restore()
  paintBorder(c, canvas.width, canvas.height, 1)
  const blob = await new Promise<Blob>((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made.'))), 'image/png'))
  const file = new File([blob], 'our-drawing.png', { type: 'image/png' })
  // On a phone the system's own sheet can put it in the photo gallery. Elsewhere it is an ordinary download.
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return 'saved' } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'closed'
    }
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = file.name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000)
  return 'saved'
}
