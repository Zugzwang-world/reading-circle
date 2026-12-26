// The light over the land says how far they are in a book: night at the first page, a little paler after every section,
// first light near the end, and morning once the book is finished. The night is dyed like the room of its kind of book.
import type { Kind } from '../engine/types'

type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
const mix = (a: RGB, b: RGB, t: number): RGB => a.map((v, i) => v + (b[i] - v) * t) as RGB

type Light = {
  sky: RGB[] // five strips of cloth, from the top down to the hills
  hill: RGB[] // the far row and the near one
  field: RGB[] // six cloths for the quilt
  stitch: RGB; moonlight: RGB; sunlight: RGB
  stars: number
  moon: [number, number]; sun: [number, number] // across, 0 to 1, and height over the hills in window heights
}

const DARK = hex('#05061a')
const rooms: Record<Kind, [string, string]> = { // the room's dye and its brighter cloth, as in rooms.css
  scripture: ['#14183a', '#3a45a0'], novel: ['#6e1b26', '#c04a3e'], textbook: ['#1f4a2f', '#4f9160'],
  children: ['#a52a5b', '#e0628f'], language: ['#232a63', '#4f5cc0'], selfhelp: ['#1a1c2c', '#565b80'],
}

function night(kind: Kind): Light {
  const [room, cloth] = rooms[kind].map(hex)
  return {
    sky: [mix(room, DARK, 0.62), mix(room, DARK, 0.45), mix(room, DARK, 0.26), mix(room, cloth, 0.08), mix(room, cloth, 0.3)],
    hill: [mix(mix(room, cloth, 0.2), DARK, 0.12), mix(room, DARK, 0.5)],
    field: ['#2b3690', '#8a2a4a', '#1d6068', '#b0741f', '#35694f', '#55358a'].map((c) => mix(mix(hex(c), room, 0.16), DARK, 0.1)),
    stitch: hex('#cfc6ae'), moonlight: hex('#f4e7c4'), sunlight: hex('#f2b01e'), stars: 1, moon: [0.67, 0.5], sun: [0.67, -0.25],
  }
}
// The night grows thin: the moon is low and the sky over the hills turns warm.
function beforeDawn(kind: Kind): Light {
  const dark = night(kind)
  return {
    ...dark, stars: 0.6, moon: [0.78, 0.24], sun: [0.67, -0.16],
    sky: [dark.sky[1], mix(dark.sky[2], hex('#3a2f72'), 0.45), mix(dark.sky[3], hex('#5d4180'), 0.55), mix(dark.sky[4], hex('#94557f'), 0.6), mix(dark.sky[4], hex('#d2737a'), 0.75)],
    hill: [mix(dark.hill[0], hex('#5b4079'), 0.5), mix(dark.hill[1], hex('#3d3268'), 0.4)],
    field: dark.field.map((c, i) => mix(c, dawn.field[i], 0.45)),
  }
}
const dawn: Light = {
  sky: ['#3a2f6b', '#6b4681', '#b0607f', '#e58670', '#f9c57f'].map(hex), hill: ['#7a4d80', '#4b3a70'].map(hex),
  field: ['#46509c', '#b34f63', '#2f7a80', '#e0a03a', '#558a62', '#7f55a0'].map(hex),
  stitch: hex('#fff1d8'), moonlight: hex('#f4e7c4'), sunlight: hex('#ffe29a'), stars: 0.12, moon: [0.86, -0.2], sun: [0.67, 0.04],
}
const morning: Light = {
  sky: ['#86c3cd', '#a4d3d2', '#c4e1d2', '#e6eccd', '#fbe9bd'].map(hex), hill: ['#6aa7a8', '#3f7f8a'].map(hex),
  field: ['#3a4b9c', '#d2584f', '#2f7f86', '#e9a52b', '#4f8f57', '#cf4a78'].map(hex),
  stitch: hex('#fffaf0'), moonlight: hex('#f4e7c4'), sunlight: hex('#fff6d6'), stars: 0, moon: [0.86, -0.4], sun: [0.67, 0.47],
}

const flat = (l: Light) => [...l.sky, ...l.hill, ...l.field, l.stitch, l.moonlight, l.sunlight].flat().concat(l.stars, l.moon, l.sun)

/** done: how much of the book is read, 0 to 1. Only a finished book has its morning. The numbers go to the picture in this order. */
export function lightAt(kind: Kind, done: number): number[] {
  if (done >= 1) return flat(morning)
  const steps = [night(kind), beforeDawn(kind), dawn].map(flat)
  const at = Math.max(0, done) * 2, from = Math.min(1, Math.floor(at))
  return steps[from].map((v, i) => v + (steps[from + 1][i] - v) * (at - from))
}
