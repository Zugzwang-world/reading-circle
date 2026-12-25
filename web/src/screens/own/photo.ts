// Gets a photo ready to be read, on the reader's own device: turned the right way, made smaller, and stripped of
// everything a camera adds, such as where it was taken. It also finds the printed rows, for the thread to follow.
const MANY_ROWS = 14
const LONGEST_SIDE = 1800 // small print is still sharp at this size, and the file is a few hundred KB

export type Photo = {
  blob: Blob
  url: string // to show it; call URL.revokeObjectURL when done
  ratio: number // width divided by height
  rows: number[] // where the printed rows are, 0 at the top and 1 at the bottom
  looksPrinted: boolean // many rows, all the same height and the same distance apart: a book, not a hand
}

export async function preparePhoto(file: Blob): Promise<Photo> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(picture.width * scale)
  canvas.height = Math.round(picture.height * scale)
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', 0.84))
  if (!blob) throw new Error('The photo could not be made smaller')
  const seen = lookAt(picture)
  picture.close()
  return { blob, url: URL.createObjectURL(blob), ratio: canvas.width / canvas.height, ...seen }
}

// Only a strip is looked at, so paper held at a slant still shows its rows one under another.
function lookAt(picture: ImageBitmap): Pick<Photo, 'rows' | 'looksPrinted'> {
  const width = 90, height = 500
  const small = document.createElement('canvas')
  small.width = width
  small.height = height
  const draw = small.getContext('2d', { willReadFrequently: true })!
  draw.drawImage(picture, picture.width * 0.22, 0, picture.width * 0.3, picture.height, 0, 0, width, height)
  const { data } = draw.getImageData(0, 0, width, height)
  const grey = (x: number, y: number) => { const i = (y * width + x) * 4; return data[i] * 0.3 + data[i + 1] * 0.59 + data[i + 2] * 0.11 }

  // A row of print changes from light to dark again and again; a gap between rows does not.
  const busy = Array.from({ length: height }, (_, y) => {
    let sum = 0
    for (let x = 1; x < width; x++) sum += Math.abs(grey(x, y) - grey(x - 1, y))
    return sum / width
  })
  const most = Math.max(...busy)
  const rows: number[] = []
  const heights: number[] = []
  for (let y = 1, from = -1; y < height; y++) {
    const inRow = busy[y] > most * 0.3
    if (inRow && from < 0) from = y
    if (!inRow && from >= 0) {
      if (y - from >= 3) { rows.push((from + y) / 2 / height); heights.push(y - from) }
      from = -1
    }
  }
  // Too few or far too many means the strip was not over plain text, so the thread takes even steps instead.
  const useful = rows.length >= 2 && rows.length <= 45
  const gaps = rows.slice(1).map((r, i) => r - rows[i])
  const looksPrinted = rows.length >= MANY_ROWS && unevenness(gaps) < 0.16 && unevenness(heights) < 0.3
  return { rows: useful ? rows : Array.from({ length: 14 }, (_, i) => 0.14 + i * 0.053), looksPrinted }
}

// How far the values stray from their middle one: 0 when they are all alike.
function unevenness(values: number[]): number {
  const middle = [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)]
  const off = values.map((v) => Math.abs(v - middle) / middle).sort((a, b) => a - b)
  return off.slice(0, Math.ceil(off.length * 0.8)).reduce((a, b) => a + b, 0) / Math.ceil(off.length * 0.8) // paragraph gaps are let off
}
