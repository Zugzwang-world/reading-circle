// A small stage for each section, sewn from flat patches and running stitch, in pale dyes so the drawing stays the brightest thing on it.
// Drawn in hundredths of the cloth's width. A prop stands with its foot at 0,0 and grows upwards.
import { paint } from './paint'

type Shape = { d: string; dye: string; fill?: number; line?: number; stitched?: boolean }
export type Prop = { x: number; y?: number; bends: number; shapes: Shape[] } // bends: 0 is wood and brick, 1 is a flower stalk
export const GROUND = 0.99 // how far down the cloth the ground is

const patch = (d: string, dye: string, fill = 0.22): Shape => ({ d, dye, fill, line: 0.55, stitched: true })
const rod = (d: string, dye: string, line = 1.1): Shape => ({ d, dye, line })
const seam = (d: string, dye: string, line = 0.6): Shape => ({ d, dye, line, stitched: true })

const leaf = (x: number, y: number) => `M${x} ${y}c-4 -3 -3.4 -7 0 -5.4c3.4 -1.6 4 2.4 0 5.4l.6 3.4`
const pipal = (x: number, tall = 1): Prop => ({
  x, bends: 0.16, shapes: [
    patch(`M-4 0C-2 ${-14 * tall} -4 ${-22 * tall} -3 ${-34 * tall}H4C3 ${-22 * tall} 3 ${-12 * tall} 6 0Z`, 'walnut', 0.34),
    patch(`M0 ${-30 * tall}C-20 ${-24 * tall} -27 ${-42 * tall} -17 ${-50 * tall}C-19 ${-66 * tall} 3 ${-73 * tall} 10 ${-61 * tall}C26 ${-63 * tall} 29 ${-43 * tall} 19 ${-37 * tall}C16 ${-28 * tall} 8 ${-27 * tall} 0 ${-30 * tall}Z`, 'leaf', 0.26),
    { d: [[-13, -40], [-6, -52], [3, -41], [9, -52], [16, -44], [-2, -62]].map(([a, b]) => leaf(a, b * tall)).join(''), dye: 'leaf', fill: 0.32, line: 0.5 },
  ],
})
const cage = (x: number, open: boolean): Prop => ({
  x, bends: 0.02, shapes: [
    patch('M-16 0V-32Q0 -45 16 -32V0Z', 'indigo-500', 0.1),
    rod(`M-16 0V-32M-10 0V-35M-4 0V-37${open ? '' : 'M2 0V-38M8 0V-36'}M16 0V-32M-17 0H17M-16 -32Q0 -45 16 -32`, 'walnut'),
    ...(open ? [patch('M16 0L28 5V-24L16 -32Z', 'walnut', 0.12), rod('M16 0L28 5V-24L16 -32M20 1.6V-29M24 3.4V-26.6', 'walnut', 0.9)]
      : [rod('M1 -20h8M5 -23v6', 'madder', 1.4)]),
  ],
})
const sun = (x: number, y: number): Prop => ({ x, y, bends: 0, shapes: [patch('M0 -7a7 7 0 1 0 .1 0Z', 'turmeric', 0.5), seam('M0 -11a11 11 0 1 0 .1 0Z', 'turmeric')] })
const hills = (dye = 'leaf'): Prop => ({ x: 50, bends: 0, shapes: [patch('M-50 0C-40 -16 -26 -17 -14 -7C-4 -20 16 -22 26 -9C34 -16 44 -14 50 -10V0Z', dye, 0.13)] })
const grass = (x: number): Prop => ({ x, bends: 0.8, shapes: [rod('M-4 0Q-5 -5 -8 -8M-1.5 0Q-2 -7 -3 -11M1 0Q2 -6 4 -10M3.5 0Q5 -4 8 -7', 'leaf', 0.8)] })
const wheel = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-15 0V-6H15V0Z', 'walnut', 0.26), rod('M0 -6V-20M-13 -6L0 -20L13 -6', 'walnut', 1),
    seam('M0 -34a14 14 0 1 0 .1 0Z', 'indigo-500', 1), rod('M0 -33V-7M-13 -20H13M-9 -29L9 -11M9 -29L-9 -11', 'indigo-500', 0.6),
  ],
})
// The jackal asks to hear it again, and the Brahman spins as long a yarn as he can.
const yarn: Prop = { x: 14, y: -56, bends: 0.1, shapes: [seam('M0 4C8 -8 18 -6 17 2C16 9 7 7 10 0C14 -10 30 -9 30 0C30 8 21 8 23 1C27 -10 44 -10 45 0C46 9 36 9 38 1C42 -8 58 -9 70 -3', 'turmeric-deep', 0.8)] }
const wall = (tall: number): Prop => ({
  x: 50, bends: 0, shapes: [patch(`M-50 0V${-tall}H50V0Z`, 'madder', 0.12), seam(`M-50 ${-tall / 2}H50M-34 0V${-tall / 2}M-10 0V${-tall / 2}M14 0V${-tall / 2}M38 0V${-tall / 2}M-22 ${-tall / 2}V${-tall}M2 ${-tall / 2}V${-tall}M26 ${-tall / 2}V${-tall}`, 'madder', 0.45), rod(`M-50 ${-tall}H50`, 'madder', 1.3)],
})
const tiffin = (x: number): Prop => ({
  x, bends: 0.03, shapes: [
    patch('M-12 0V-10H12V0Z', 'indigo-500', 0.26), patch('M-12 -10.8V-20H12V-10.8Z', 'indigo-500', 0.18), rod('M-14 0V-23M14 0V-23M-12 0H12M-12 -10.4H12', 'indigo-500', 0.9),
    patch('M-11 -24L10 -34L13 -28L-9 -19Z', 'indigo-500', 0.3), // the lid, left open
    seam('M-5 -25q-3 -4 0 -7t0 -7M2 -30q-3 -4 0 -7t0 -7', 'walnut', 0.6),
  ],
})
const flower = (x: number, tall: number, dye: string): Prop => ({
  x, bends: 1, shapes: [
    rod(`M0 0Q2 ${-tall / 2} 0 ${-tall}`, 'leaf', 1), patch(`M.8 ${-tall * 0.4}q8 -7 11 0q-6 4 -11 0Z`, 'leaf', 0.34),
    ...[0, 72, 144, 216, 288].map((turn) => { const a = (turn * Math.PI) / 180, px = Math.cos(a) * 4.6, py = -tall + Math.sin(a) * 4.6; return patch(`M${px} ${py - 3.7}a3.7 3.7 0 1 0 .1 0Z`, dye, 0.4) }),
    patch(`M0 ${-tall - 2.2}a2.2 2.2 0 1 0 .1 0Z`, 'turmeric', 0.8),
  ],
})
const butterfly = (x: number, y: number): Prop => ({ x, y, bends: 0.6, shapes: [patch('M0 0C-9 -11 -14 -3 -8 0C-13 4 -6 9 0 1C6 9 13 4 8 0C14 -3 9 -11 0 0Z', 'turmeric', 0.6), rod('M0 -3V4M0 -3L-2 -7M0 -3L2 -7', 'ink', 0.6)] })
const ants = (y: number): Prop => ({ x: 24, y, bends: 0, shapes: [{ d: [0, 9, 18, 27, 36].map((a) => `M${a} 0h.1M${a + 2.2} -.3h.1M${a + 4.2} 0h.1`).join(''), dye: 'ink', line: 1.7 }] })
const gate = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-23 0V-44H-17V0ZM17 0V-44H23V0Z', 'madder', 0.24), rod('M-17 -3H17M-17 -30H17M-11 -1V-34M-5.5 -1V-36M0 -1V-37M5.5 -1V-36M11 -1V-34', 'indigo-500', 1), seam('M-17 -36Q0 -46 17 -36', 'indigo-500', 0.9),
  ],
})
const hibiscus = (x: number): Prop => ({
  x, bends: 0.4, shapes: [patch('M-13 0C-21 -10 -13 -21 -6 -20C-3 -29 9 -27 10 -19C19 -18 20 -6 13 0Z', 'leaf', 0.3), { d: [[-8, -11], [2, -18], [9, -9]].map(([a, b]) => `M${a} ${b - 3}a3 3 0 1 0 .1 0Z`).join(''), dye: 'madder', fill: 0.6, line: 0.4, stitched: true }],
})

// For the mongoose's garden and the bungalow beside it. The cobra's hole is only a mound with a dark mouth.
const dot = (x: number, y: number, r: number) => `M${x} ${y - r}a${r} ${r} 0 1 0 .1 0Z`
const oval = (x: number, y: number, a: number, b: number) => `M${x - a} ${y}a${a} ${b} 0 1 0 ${2 * a} 0a${a} ${b} 0 1 0 ${-2 * a} 0Z`
const bungalow = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-17 0V-27H17V0Z', 'walnut', 0.12), patch('M-20 -26L-11 -43H11L20 -26Z', 'madder', 0.3), seam('M-17 -31H17M-13 -37H13', 'madder', 0.6),
    rod('M-17 0V-26M-6 0V-26M6 0V-26M17 0V-26M-19 0H19', 'walnut', 1), patch('M-4 0V-16Q0 -21 4 -16V0Z', 'walnut', 0.36), seam('M-14 -18h5v8h-5zM9 -18h5v8h-5z', 'indigo-500', 0.8),
  ],
})
const thornBush = (x: number, nest: boolean): Prop => ({
  x, bends: 0.3, shapes: [
    patch('M-14 0C-23 -7 -19 -19 -11 -19C-12 -29 1 -32 6 -25C14 -30 23 -20 16 -14C24 -9 20 -1 13 0Z', 'leaf', 0.24),
    rod('M-5 0L-11 -20M0 0L1 -27M6 0L14 -18', 'walnut', 0.9), rod('M-8 -10l-5 -2M-9 -15l4 -3M1 -13l-5 -3M1 -20l5 -3M9 -9l1 -6M11 -13l5 1', 'walnut', 0.6),
    // two big leaves stitched together, full of cotton
    ...(nest ? [patch('M-9 -34Q-13 -21 0 -19Q-4 -27 -9 -34ZM9 -34Q13 -21 0 -19Q4 -27 9 -34Z', 'leaf', 0.55), patch(dot(-3.6, -29, 3) + dot(0, -31, 3.2) + dot(3.6, -29, 3), 'indigo-300', 0.24), seam('M0 -28V-19', 'walnut', 0.8)] : []),
  ],
})
const grassBank = (x: number): Prop => ({
  x, bends: 0.7, shapes: [
    patch('M-17 0Q-9 -10 0 -8Q10 -11 17 0Z', 'leaf', 0.24),
    rod('M-13 -3Q-14 -18 -17 -26M-9 -5Q-9 -22 -13 -34M-4 -7Q-2 -22 -6 -30M0 -7Q-1 -26 1 -39M4 -7Q6 -20 11 -30M8 -6Q9 -24 6 -33M12 -4Q14 -17 18 -23', 'leaf', 0.9),
    patch([[-17, -27], [-13, -35], [1, -40], [11, -31], [6, -34]].map(([a, b]) => oval(a, b, 1.1, 2.6)).join(''), 'turmeric-deep', 0.5),
  ],
})
const hole = (x: number): Prop => ({
  x, bends: 0, shapes: [patch('M-17 0Q-14 -15 0 -16Q14 -15 17 0Z', 'walnut', 0.26), patch('M-7 0Q-7 -10 0 -10Q7 -10 7 0Z', 'walnut-deep', 0.7), seam('M-13 -4l4 -5M8 -11l5 5M-3 -13h6', 'walnut', 0.7)],
})
const melonBed = (x: number): Prop => ({
  x, bends: 0.08, shapes: [
    patch('M-20 0Q-17 -6 0 -6Q17 -6 20 0Z', 'walnut', 0.28), rod('M-18 -6Q-10 -18 -2 -10T13 -15T21 -8', 'leaf', 0.8),
    patch(oval(-10, -8, 7, 5.6) + oval(5, -7, 6, 5) + oval(16, -5, 4, 3.4), 'leaf', 0.36),
    seam('M-10 -13.6q-5 5.6 0 11.2M-10 -13.6q5 5.6 0 11.2M5 -12q-4 5 0 10M5 -12q4 5 0 10', 'turmeric-deep', 0.7),
    patch('M-4 -12c-7 -1 -9 -8 -3 -8c1 -5 8 -5 8 0c6 0 3 8 -5 8ZM14 -12c-5 -1 -6 -6 -2 -6c1 -4 6 -3 6 1c4 1 2 5 -4 5Z', 'leaf', 0.3),
  ],
})
const castor = (x: number): Prop => {
  const hand = (cx: number, cy: number, r: number) => `M${Array.from({ length: 14 }, (_, i) => { const a = (i * Math.PI) / 7, far = i % 2 ? r * 0.45 : r; return `${(cx + far * Math.sin(a)).toFixed(1)} ${(cy - far * Math.cos(a)).toFixed(1)}` }).join('L')}Z`
  return { x, bends: 0.5, shapes: [rod('M-3 0Q-6 -16 -9 -24M0 0Q1 -20 2 -36M4 0Q8 -12 12 -20', 'walnut', 1), patch(hand(-10, -28, 11), 'leaf', 0.3), patch(hand(3, -40, 12), 'leaf', 0.24), patch(hand(12, -22, 9), 'leaf', 0.34)] }
}
const bamboo = (x: number): Prop => ({
  x, bends: 0.45, shapes: [
    rod('M-5 0Q-6 -30 -8 -58M1 0Q2 -36 4 -68M7 0Q9 -24 13 -47', 'leaf', 1.5), seam('M-8 -18h5M-9 -36h5M-1 -22h5M0 -44h5M5 -16h5M7 -32h5', 'walnut', 0.8),
    patch([[-8, -58], [4, -68], [13, -47], [2, -46], [-7, -38]].map(([a, b]) => `M${a} ${b}q9 0 12 9q-10 -1 -12 -9ZM${a} ${b}q-9 0 -12 9q10 -1 12 -9ZM${a} ${b}q4 5 1 13q-5 -6 -1 -13Z`).join(''), 'leaf', 0.4),
  ],
})
const orangeTree = (x: number): Prop => {
  const tree = pipal(x, 0.72)
  return { ...tree, shapes: [...tree.shapes, patch([[-12, -34], [-4, -43], [6, -32], [14, -40], [8, -46]].map(([a, b]) => dot(a, b, 2.4)).join(''), 'turmeric-deep', 0.8)] }
}
// Moonlight through a window with an arched top, and on the floor where it falls.
const moonWindow = (x: number): Prop => ({
  x, y: -50, bends: 0, shapes: [
    patch('M-13 0V-20Q0 -38 13 -20V0Z', 'indigo-500', 0.3), patch('M2 -25a7 7 0 1 0 6 11a6.4 6.4 0 0 1 -6 -11Z', 'turmeric', 0.75), rod('M-13 0V-20Q0 -38 13 -20V0H-13ZM-4 0V-27M-13 -9H13', 'walnut', 0.7),
    patch(dot(-8, -20, 0.8) + dot(8, -6, 0.8) + dot(-8, -4, 0.8), 'turmeric', 0.9), seam('M-10 3L-18 30M0 3L-4 34M10 3L10 28', 'indigo-300', 0.7),
  ],
})
const lamp = (x: number): Prop => ({
  x, bends: 0.05, shapes: [
    rod('M0 0V-24M-7 0H7', 'walnut', 1.2), patch('M-7 -24H7L4 -29H-4Z', 'turmeric-deep', 0.55), patch('M-4 -29C-9 -34 -4 -37 -3 -40V-45H3V-40C4 -37 9 -34 4 -29Z', 'indigo-300', 0.2),
    patch('M0 -30q4 -4.6 0 -10q-4 5.4 0 10Z', 'turmeric', 0.95), seam('M0 -48a13 13 0 1 0 .1 0Z', 'turmeric', 0.6),
  ],
})
const writingTable = (x: number): Prop => ({
  x, bends: 0.02, shapes: [
    patch('M-17 -20H17V-16H-17Z', 'walnut', 0.4), rod('M-14 -16V0M14 -16V0M-14 -6H14', 'walnut', 1.2),
    patch('M-9 -20V-25H-6V-28H-2V-25H1V-20Z', 'indigo-500', 0.7), patch(oval(5, -20.4, 3.6, 1.1), 'ink', 0.6), // a little ink spilt
    patch('M1 -25C3 -33 9 -39 15 -41C14 -34 10 -28 4 -25Z', 'turmeric-deep', 0.3), rod('M-3 -24L12 -38', 'walnut', 0.5),
  ],
})
const waterJar = (x: number): Prop => ({
  x, bends: 0.02, shapes: [
    patch('M-6 0C-17 -5 -17 -23 -6 -29C-4 -31 -4 -33 -6 -35H6C4 -33 4 -31 6 -29C17 -23 17 -5 6 0Z', 'madder', 0.34), rod('M-7.5 -35.5H7.5', 'madder', 1.6),
    seam('M-13 -19Q0 -14 13 -19M-13 -12Q0 -7 13 -12', 'walnut', 0.7),
  ],
})
const bathtub = (x: number): Prop => ({
  x, bends: 0.02, shapes: [
    patch('M-16 -17H16L12 -3H-12Z', 'indigo-500', 0.2), rod('M-18 -17H18M-10 -3L-13 0M10 -3L13 0', 'indigo-500', 1.1), seam('M-12 -12q4 -3 8 0t8 0t8 0', 'teal', 0.8),
    patch(oval(-11, -28, 4.4, 2.6), 'walnut', 0.3), rod('M-7 -29L1 -32', 'walnut', 1), // the tin dipper, hung up
  ],
})
// The bath water runs out through a brick pulled from the foot of the wall.
const sluice: Prop = { x: 36, bends: 0, shapes: [patch('M-6 0V-3Q0 -9 6 -3V0Z', 'walnut-deep', 0.7), seam('M-9 0V-4Q0 -13 9 -4V0', 'madder', 0.8)] }
const stable = (x: number): Prop => ({
  x, bends: 0, shapes: [
    patch('M-14 0V-34H14V0Z', 'madder', 0.14), patch('M-18 -33L0 -46L18 -33Z', 'walnut', 0.32), patch('M-8 0V-23H8V0Z', 'walnut', 0.28), rod('M-8 -23L8 0M8 -23L-8 0M-8 -23H8', 'walnut', 0.9),
  ],
})
const rubbishHeap = (x: number): Prop => ({
  x, bends: 0.05, shapes: [
    patch('M-13 0C-12 -6 -7 -11 -2 -9C1 -14 8 -11 9 -8C13 -7 14 -3 15 0Z', 'walnut', 0.28), rod('M-8 -5l7 -8M2 -7l10 -4M-11 -2l9 -3', 'walnut-deep', 0.8), patch(dot(5, -4, 2.4), 'indigo-500', 0.4),
  ],
})
const ditch = (x: number): Prop => ({
  x, bends: 0, shapes: [patch('M-16 0Q-12 -9 0 -8Q12 -9 16 0Z', 'teal', 0.2), seam('M-12 -2q3 -3 6 0t6 0t6 0t6 0M-9 -6q3 -2.4 6 0t6 0t6 0', 'teal', 0.9)],
})
const dust: Prop = {
  x: 50, bends: 0, shapes: [patch('M-22 0Q-15 -5 -7 -3Q0 -7 8 -3Q16 -6 22 0Z', 'walnut', 0.18), patch([[-19, -7], [-12, -9], [13, -9], [20, -6], [-24, -3], [25, -3]].map(([a, b]) => dot(a, b, 0.8)).join(''), 'walnut', 0.5)],
}
const post = (x: number): Prop => ({
  x, bends: 0, shapes: [patch('M-3 0V-78H3V0Z', 'walnut', 0.28), rod('M-6 0H6M-6 -78H6M-5 -70Q0 -74 5 -70', 'walnut', 1.2), seam('M0 -6V-66', 'walnut', 0.6)],
})
const verandaRoof: Prop = {
  x: 50, y: -84, bends: 0, shapes: [patch('M-48 0V-9H48V0Z', 'madder', 0.3), patch(`M-48 0${Array.from({ length: 12 }, () => 'q4 7 8 0').join('')}Z`, 'leaf', 0.3), seam('M-46 -4.5H46', 'turmeric-deep', 0.7)],
}
const matting: Prop = { x: 50, bends: 0, shapes: [patch('M-46 0V-6H46V0Z', 'turmeric', 0.18), seam(`${Array.from({ length: 12 }, (_, i) => `M${-44 + i * 8} -1l4 -4`).join('')}`, 'turmeric-deep', 0.6)] }
const chair = (x: number): Prop => ({
  x, bends: 0, shapes: [patch('M-9 -16H9V-12H-9Z', 'walnut', 0.45), rod('M-8 0V-34M-8 -12V0M8 -12V0M-8 -26H-3M-8 -34H-3', 'walnut', 1.4), patch('M-7 -32H-3V-18H-7Z', 'walnut', 0.24)],
})

const stages: Record<string, Prop[]> = {
  // Each leaves the middle clear for what the child is asked to draw.
  'rikki-tikki-tavi/s1': [hills(), sun(76, -74), ditch(19), bungalow(77), grass(36), grass(62)],
  'rikki-tikki-tavi/s2': [wall(14), moonWindow(30), lamp(13), writingTable(80)],
  'rikki-tikki-tavi/s3': [hills(), sun(50, -78), bamboo(15), thornBush(79, false), grass(66)],
  'rikki-tikki-tavi/s4': [hills(), sun(72, -76), thornBush(17, true), grassBank(82)],
  'rikki-tikki-tavi/s5': [hills(), sun(50, -78), castor(19), castor(81), dust],
  'rikki-tikki-tavi/s6': [wall(22), moonWindow(66), lamp(14), waterJar(84)],
  'rikki-tikki-tavi/s7': [wall(26), moonWindow(22), sluice, bathtub(80)],
  'rikki-tikki-tavi/s8': [hills(), sun(30, -76), thornBush(79, true), flower(16, 26, 'lac'), grass(32), grass(62)],
  'rikki-tikki-tavi/s9': [hills('walnut'), stable(15), rubbishHeap(32), thornBush(79, true)],
  'rikki-tikki-tavi/s10': [wall(20), sun(38, -74), melonBed(24), bungalow(77)],
  'rikki-tikki-tavi/s11': [matting, verandaRoof, post(9), post(91), chair(19), hibiscus(79)],
  'rikki-tikki-tavi/s12': [hills('walnut'), sun(24, -70), grassBank(17), hole(79), grass(36)],
  'rikki-tikki-tavi/s13': [hills(), sun(50, -78), orangeTree(17), thornBush(80, true), flower(33, 18, 'lac'), flower(64, 22, 'madder')],
  'tiger-brahman/s1': [hills(), sun(50, -74), cage(30, true), pipal(78, 0.92), grass(58)],
  'tiger-brahman/s2': [hills('walnut'), yarn, wheel(76), grass(20), grass(48)],
  'tiger-brahman/s3': [hills(), sun(54, -74), pipal(22, 0.8), cage(66, false), grass(42)],
  'samira-lunch/s1': [wall(24), sun(24, -62), tiffin(74), grass(16)],
  'samira-lunch/s2': [wall(18), ants(-21), flower(18, 34, 'lac'), flower(78, 42, 'madder'), flower(88, 26, 'lac'), butterfly(54, -58), grass(34), grass(66)],
  'samira-lunch/s3': [wall(26), pipal(26, 1.05), grass(56), grass(84)],
  'samira-lunch/s4': [wall(16), gate(38), hibiscus(78), grass(14), grass(62)],
}
export const stageOf = (bookId: string, sectionId: string): Prop[] => stages[`${bookId}/${sectionId}`] ?? [hills(), sun(74, -62), grass(20), grass(48), grass(80)]

// Everything on a stage that can sway, and how far it is swaying.
export class Scenery {
  private sway: number[]
  private speed: number[]
  private cut: Path2D[][]
  constructor(readonly props: Prop[]) {
    this.sway = props.map(() => 0); this.speed = props.map(() => 0)
    this.cut = props.map((p) => p.shapes.map((s) => new Path2D(s.d)))
  }
  shake(force: number) { this.speed = this.speed.map((v, i) => v + force * (i % 2 ? 1 : -1)) }
  // Things lean a little as something passes, and with the phone.
  move(dt: number, passing: number, pace: number, tilt: number) {
    this.props.forEach((p, i) => {
      const push = Math.max(0, 1 - Math.abs(p.x / 100 - passing) / 0.13) * pace * 16 + tilt * 9
      this.speed[i] += (push - this.sway[i] * 60 - this.speed[i] * 3.4) * dt
      this.sway[i] += this.speed[i] * dt
    })
  }
  // sewn, 0 to 1: how much of the stage is standing. Each prop rises from the ground in its turn.
  draw(c: CanvasRenderingContext2D, w: number, sewn: number) {
    const unit = w / 100
    this.props.forEach((p, i) => {
      const t = Math.min(1, Math.max(0, sewn * 1.7 - (i / this.props.length) * 0.7)), up = 1 - (1 - t) ** 3
      if (!up) return
      c.save()
      c.translate(p.x * unit, GROUND * w + (p.y ?? 0) * unit)
      c.transform(1, 0, -this.sway[i] * p.bends, 1, 0, 0)
      c.scale(unit, unit * (p.y ? 1 : up))
      c.lineCap = 'round'; c.lineJoin = 'round'
      p.shapes.forEach((s, j) => {
        const path = this.cut[i][j]
        c.setLineDash(s.stitched ? [1.7, 1.3] : [])
        if (s.fill) { c.globalAlpha = s.fill * 0.66 * up; c.fillStyle = paint(s.dye); c.fill(path) }
        if (s.line) { c.globalAlpha = 0.42 * up; c.strokeStyle = paint(s.dye); c.lineWidth = s.line; c.stroke(path) }
      })
      c.restore()
    })
    // The ground: a long running stitch, pulled through from the left.
    c.save()
    c.scale(unit, unit)
    c.beginPath(); c.moveTo(8, GROUND * 100); c.lineTo(8 + 84 * Math.min(1, sewn * 1.4), GROUND * 100)
    c.setLineDash([3.4, 2]); c.lineCap = 'round'; c.lineWidth = 1; c.globalAlpha = 0.8; c.strokeStyle = paint('turmeric-deep'); c.stroke()
    c.restore()
    c.globalAlpha = 1
  }
}
