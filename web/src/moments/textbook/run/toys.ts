// The three running pictures, made from the same parts: a sun to drag, openings to shut, threads to tie, places to send sugar.
// Places are in the drawing's own units, 400 wide and 500 tall.
import type { Point } from '../route'
import type { Works } from './engine'

type Common = {
  id: string
  arrows: string[] // the threads of the map this control plays out, so a reader's mix-up opens the right one
  first: string // what to do first, when the picture opens with this one off
  tag: Point
}
export type Control = Common & (
  | { kind: 'sun'; track: Point[]; up: [number, number]; rest: number; noon: number } // up: between these two, 0 to 1 along the track, it shines
  | { kind: 'stomata'; at: Point }
  | { kind: 'tie'; at: Point; turn: number; give: string; take: string }
  | { kind: 'send'; at: Point; name: string }
)
export type Toy = {
  id: string
  works: Works
  controls: Control[]
  names: { text: string; at: Point }[]
  string?: { from: Point; to: Point } // the thread the sugar is strung on
  tokens?: Record<string, Point[]> // where carriers wait
  walls?: { from: Point; to: Point; most: number } // the stem that sugar is built into
  sun?: boolean // the drawing has no sun of its own
}

const at = (x: number, y: number): Point => ({ x, y })
// The sun comes up from behind the leaf and goes down behind it.
const arc = (from: number, till: number, low: number, high: number) =>
  Array.from({ length: 41 }, (_, i) => at(from + ((till - from) * i) / 40, low - (low - high) * Math.sin((Math.PI * i) / 40)))

const slice: Toy = {
  id: 'leaf/s1',
  string: { from: at(28, 8), to: at(28, 384) },
  names: [{ text: 'Water', at: at(238, 470) }, { text: 'Carbon dioxide', at: at(340, 395) }, { text: 'Sugar', at: at(30, 402) }],
  controls: [
    { kind: 'sun', id: 'sun', arrows: ['n1', 'n2', 'n3'], first: 'It is night in the leaf. Drag the sun up and see where the light lands.', tag: at(0, 42), track: arc(132, 366, 142, 36), up: [0.17, 0.83], rest: 0.02, noon: 0.4 },
    { kind: 'stomata', id: 'stomata', arrows: ['n4', 'n5'], first: 'The stomata are shut. Open the stomata and see what comes in from the air.', at: at(309, 296), tag: at(309, 340) },
    { kind: 'tie', id: 'water', arrows: ['n6', 'n7', 'n8'], first: 'The stem is tied with a thread. Untie the thread and watch the water rise.', at: at(69, 338), turn: 0, tag: at(136, 350), give: 'Untie the stem', take: 'Tie the stem' },
  ],
  works: {
    places: [at(148, 146), at(239, 126), at(200, 146), at(317, 126), at(278, 146), at(343, 146)],
    room: { light: 1, water: 3, carbon: 3 },
    start: { light: 0, water: 1, carbon: 1 },
    streams: [
      { id: 'light', thing: 'light', path: [], from: 'sun', works: 'end', takes: 1.1, every: 0.24, control: 'sun', fills: 'light' },
      { id: 'water', thing: 'water', path: [at(230, 486), at(132, 470), at(74, 432), at(69, 340), at(68, 270), at(92, 252), at(196, 252)], works: 'end', takes: 5.4, every: 0.95, control: 'water', gate: 0.42, fills: 'water' },
      { id: 'carbon', thing: 'carbon', path: [at(396, 372), at(338, 350), at(309, 322), at(309, 292), at(306, 258)], works: 'end', takes: 4.4, every: 0.95, control: 'stomata', gate: 0.41, fills: 'carbon' },
      { id: 'oxygen', thing: 'oxygen', path: [at(300, 236), at(309, 292), at(286, 326), at(238, 368), at(206, 392)], works: 'start', takes: 4, control: 'stomata', gate: 0.5 },
      { id: 'sugar', thing: 'sugar', path: [at(96, 62), at(28, 26)], works: 'start', takes: 1.5 },
    ],
    jobs: [{ uses: ['light', 'water', 'carbon'], every: 0.95, sends: ['oxygen', 'sugar'], makes: true }],
  },
}

const chloroplast: Toy = {
  id: 'leaf/s2',
  string: { from: at(388, 482), to: at(14, 482) },
  names: [{ text: 'Water', at: at(364, 262) }, { text: 'Oxygen', at: at(350, 62) }, { text: 'Carbon dioxide', at: at(345, 404) }, { text: 'ATP and NADPH', at: at(96, 268) }, { text: 'Thylakoids', at: at(88, 206) }, { text: 'Calvin cycle', at: at(170, 396) }, { text: 'Sugar', at: at(352, 458) }],
  tokens: { empty: [0, 1, 2, 3, 4, 5].map((i) => at(138 - i * 19, 246)), full: [at(150, 324), at(172, 318), at(194, 322), at(214, 334), at(129, 334), at(230, 350)] },
  controls: [
    { kind: 'sun', id: 'sun', arrows: ['t1', 't3', 't4', 't5', 't8'], first: 'It is dark and the wheel has stopped. Drag the sun up and watch what gets it going.', tag: at(0, 38), track: arc(84, 244, 172, 30), up: [0.2, 0.8], rest: 0.02, noon: 0.36 },
    { kind: 'tie', id: 'water', arrows: ['t2'], first: 'The water is held back. Let the water reach the chloroplast and see where the oxygen comes from.', at: at(318, 222), turn: 62, tag: at(330, 184), give: 'Let the water in', take: 'Hold back the water' },
    { kind: 'tie', id: 'carbon', arrows: ['t6', 't7'], first: 'The carbon dioxide is held back. Let the carbon dioxide reach the wheel and see what the wheel builds.', at: at(322, 366), turn: 84, tag: at(316, 322), give: 'Let the carbon dioxide in', take: 'Hold back the carbon dioxide' },
  ],
  works: {
    places: [at(112, 101), at(168, 116), at(196, 101), at(136, 131), at(180, 146)],
    room: { light: 1, water: 3, carbon: 3, empty: 6, full: 6 },
    start: { light: 0, water: 1, carbon: 1, empty: 6, full: 0 },
    streams: [
      { id: 'light', thing: 'light', path: [], from: 'sun', works: 'end', takes: 0.8, every: 0.24, control: 'sun', fills: 'light' },
      { id: 'water', thing: 'water', path: [at(396, 244), at(352, 236), at(318, 222), at(262, 182)], works: 'end', takes: 3.6, every: 1, control: 'water', gate: 0.26, fills: 'water' },
      { id: 'carbon', thing: 'carbon', path: [at(396, 358), at(360, 366), at(322, 366), at(270, 378), at(222, 392)], takes: 3.2, every: 1, control: 'carbon', gate: 0.38, fills: 'carbon' },
      { id: 'oxygen', thing: 'oxygen', path: [at(246, 84), at(312, 48), at(400, 22)], works: 'start', takes: 2.8 },
      { id: 'down', thing: 'empty', path: [at(138, 246), at(172, 226), at(200, 188), at(246, 226), at(240, 296), at(206, 328)], takes: 2.6, fills: 'full', turns: { at: 0.36, into: 'full' } },
      { id: 'back', thing: 'empty', path: [at(128, 372), at(82, 356), at(48, 312), at(43, 246)], takes: 2.2, fills: 'empty' },
      { id: 'sugar', thing: 'sugar', path: [at(214, 420), at(292, 446), at(388, 482)], takes: 1.6 },
    ],
    jobs: [
      { uses: ['light', 'water', 'empty'], every: 0.9, sends: ['oxygen', 'down'] },
      { uses: ['full', 'carbon'], every: 1.05, sends: ['back', 'sugar'], makes: true },
    ],
  },
}

const roads: Record<string, Point[]> = {
  cells: [at(230, 108), at(150, 96), at(106, 118), at(108, 200), at(158, 238)],
  cellulose: [at(230, 108), at(150, 96), at(106, 118), at(108, 240), at(104, 318)],
  starch: [at(230, 108), at(150, 96), at(106, 118), at(108, 260), at(108, 390), at(134, 448)],
}
const world: Toy = {
  id: 'leaf/s3',
  sun: true,
  walls: { from: at(107, 384), to: at(107, 176), most: 16 },
  names: [{ text: 'Oxygen', at: at(362, 236) }, { text: 'Carbon dioxide', at: at(214, 282) }],
  controls: [
    { kind: 'sun', id: 'sun', arrows: [], first: 'It is night. Drag the sun up and see what the leaf keeps and what it lets go.', tag: at(0, 42), track: arc(214, 490, 96, 44).slice(0, 21), up: [0.5, 1.01], rest: 0.02, noon: 1 },
    { kind: 'stomata', id: 'stomata', arrows: ['w1', 'w2', 'w3', 'w4', 'w5'], first: 'The stomata are shut. Open them and see what goes out, and what comes in again.', at: at(292, 140), tag: at(322, 180) },
    { kind: 'send', id: 'cells', arrows: ['w6'], first: 'Send the sugar to the cells and see what it does there.', at: at(162, 240), tag: at(0, 0), name: 'Cells' },
    { kind: 'send', id: 'cellulose', arrows: ['w7'], first: 'Send the sugar to the walls and see what it turns into.', at: at(62, 368), tag: at(0, 0), name: 'Cellulose' },
    { kind: 'send', id: 'starch', arrows: ['w8', 'w9'], first: 'Send the sugar down to the potato and see how it is kept.', at: at(136, 456), tag: at(0, 0), name: 'Starch' },
  ],
  works: {
    places: [at(226, 92), at(196, 72), at(178, 112), at(238, 122)],
    room: { light: 1, carbon: 3, cells: 40, cellulose: 40, starch: 14 },
    start: { light: 0, carbon: 2, cells: 0, cellulose: 0, starch: 3 },
    streams: [
      { id: 'light', thing: 'light', path: [], from: 'sun', works: 'end', takes: 0.9, every: 0.24, control: 'sun', fills: 'light' },
      { id: 'carbon', thing: 'carbon', path: [at(240, 306), at(258, 262), at(290, 208), at(292, 142), at(262, 112)], works: 'end', takes: 4.2, every: 1, control: 'stomata', gate: 0.68, fills: 'carbon' },
      { id: 'oxygen', thing: 'oxygen', path: [at(270, 116), at(292, 142), at(316, 208), at(352, 262), at(332, 312), at(296, 336)], works: 'start', takes: 5, control: 'stomata', gate: 0.24 },
      { id: 'cells', thing: 'sugar', path: roads.cells, takes: 3, fills: 'cells', warms: true },
      { id: 'cellulose', thing: 'sugar', path: roads.cellulose, takes: 3.2, fills: 'cellulose' },
      { id: 'starch', thing: 'sugar', path: roads.starch, takes: 4, fills: 'starch' },
      { id: 'night', thing: 'sugar', path: [at(134, 448), at(108, 390), at(108, 270), at(158, 238)], takes: 2.6, fills: 'cells', warms: true },
    ],
    jobs: [
      ...['cells', 'cellulose', 'starch'].map((id) => ({ uses: ['light', 'carbon'], every: 1.1, sends: ['oxygen', id], makes: true, when: (on: Record<string, boolean>) => on[id] })),
      { uses: ['starch'], every: 1.5, sends: ['night'], when: (on) => !on.sun },
    ],
  },
}

const toys: Record<string, Toy> = Object.fromEntries([slice, chloroplast, world].map((t) => [t.id, t]))
export const toyFor = (bookId: string, sectionId: string): Toy | undefined => toys[`${bookId}/${sectionId}`]

// The control that plays out most of the reader's own threads, the surest thread first. With none, the picture opens at night.
export function controlFor(toy: Toy, theirs: string[]): Control {
  const score = (c: Control) => theirs.reduce((sum, id, i) => sum + (c.arrows.includes(id) ? 1 + (theirs.length - i) / 100 : 0), 0)
  return [...toy.controls].sort((a, b) => score(b) - score(a))[0]
}
