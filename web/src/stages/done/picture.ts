// Draws their finished cloth as a picture to keep or send: 1080 by 1350, made on the device and never uploaded.
import type { Book, Thought } from '../../engine/types'
import { drawPortrait } from '../../thread/own'
import type { Reader } from '../../thread/own/words'

export async function savePicture(o: { reader: Reader; book: Book; kept?: Thought }): Promise<boolean> {
  const blob = await drawPortrait(o)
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
