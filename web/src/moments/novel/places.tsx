// Which backdrop each section plays in front of, and the light it starts in. Chosen from what the section's text says.
// A reader's turn can move the story: a steer that names another place in the book brings that place on.
// A whole book is set chapter by chapter.
import type { ReactNode } from 'react'
import type { Light } from './light'
import { bakerStreet, chimneys, study, studyWall, villa, villaTrees } from './scenery/baker'
import { bedLamp, houseFront, innerRoom, policeVan, quilt, roofsFar, schoolRoom, schoolSky, sickRoom } from './scenery/city'
import { balloon, bungalow, gardenCity, gardenFar, gardenHeart, sunKitchen } from './scenery/garden'
import { chapel, chapelWall, concertHall, fleetSky, fleetStreet, hallWall, lane, laneSky, mews, mewsWall, office, officeWall, pawnshop, squareHouses, vault, vaultWall } from './scenery/london'
import { deadShore, deep, drawingRoom, hedges, later, laterFar, redSun, roomWall, roseGarden, teaTable, teaTrees, wayDown } from './scenery/long'
import { courtFar, courtyard, highWindows, latticeFar, outerRoom, zenana } from './scenery/rooms'
import { barge, flowersFront, mudFlat, reeds, riverFar } from './scenery/village'

export type Backdrop = {
  name: string // said to someone who cannot see the cloth
  back: ReactNode
  middle: ReactNode
  front?: ReactNode // in front of the puppets, low and at the edges
}
const backdrops = {
  river: { name: 'the river bank', back: riverFar, middle: mudFlat, front: reeds },
  landing: { name: 'the landing by the river', back: riverFar, middle: barge, front: reeds },
  house: { name: 'the uncle’s house in the city', back: roofsFar, middle: houseFront },
  van: { name: 'the uncle’s house in the rain', back: roofsFar, middle: policeVan },
  inside: { name: 'a room in the aunt’s house', back: roofsFar, middle: innerRoom },
  school: { name: 'the schoolroom', back: schoolSky, middle: schoolRoom },
  sickbed: { name: 'a bed by a lamp', back: roofsFar, middle: <>{sickRoom}{bedLamp}</> },
  street: { name: 'Baker Street at night', back: chimneys, middle: bakerStreet },
  study: { name: 'the room in Baker Street', back: studyWall, middle: study },
  villa: { name: 'a villa with long windows', back: villaTrees, middle: villa },
  garden: { name: 'the garden city', back: gardenFar, middle: gardenCity, front: flowersFront },
  bungalow: { name: 'Sister Sara’s house', back: gardenHeart, middle: bungalow, front: flowersFront },
  kitchen: { name: 'a kitchen that cooks on sunlight', back: balloon, middle: sunKitchen },
  zenana: { name: 'the inner room', back: latticeFar, middle: zenana },
  outer: { name: 'the outer room', back: highWindows, middle: outerRoom },
  courtyard: { name: 'a courtyard', back: courtFar, middle: courtyard },
  drawingroom: { name: 'a drawing room', back: roomWall, middle: drawingRoom },
  deep: { name: 'a way down under the ground', back: deep, middle: wayDown },
  roses: { name: 'a garden of rose trees', back: hedges, middle: roseGarden, front: flowersFront },
  tea: { name: 'a long tea table under the trees', back: teaTrees, middle: teaTable },
  later: { name: 'the far future', back: laterFar, middle: later },
  redshore: { name: 'a shore under a huge red sun', back: redSun, middle: deadShore },
  chapel: { name: 'a small chapel', back: chapelWall, middle: chapel },
  office: { name: 'a bare office with a deal table and two wooden chairs', back: officeWall, middle: office },
  square: { name: 'a pawnbroker’s shop in a London square', back: squareHouses, middle: pawnshop },
  fleet: { name: 'Fleet Street, crowded with red-haired men', back: fleetSky, middle: fleetStreet },
  concert: { name: 'a concert hall', back: hallWall, middle: concertHall },
  vault: { name: 'a bank cellar', back: vaultWall, middle: vault },
  mews: { name: 'the stables beside the villa', back: mewsWall, middle: mews },
  lane: { name: 'a quiet street at night', back: laneSky, middle: lane },
} satisfies Record<string, Backdrop>
export type PlaceName = keyof typeof backdrops
export const backdropOf = (name: PlaceName): Backdrop => backdrops[name]

// Someone may begin a section sitting on a log or lying in a bed.
export type Seat = { who: string; on: 'log' | 'bed' }
export type Place = { at: PlaceName; light: Light; log?: boolean; seat?: Seat }

const sections: Record<string, Place> = {
  'home-coming/s1': { at: 'river', light: 'noon', log: true, seat: { who: 'makhan', on: 'log' } },
  'home-coming/s2': { at: 'landing', light: 'noon' },
  'home-coming/s3': { at: 'house', light: 'evening' },
  'home-coming/s4': { at: 'inside', light: 'lamp' },
  'home-coming/s5': { at: 'school', light: 'noon' },
  'home-coming/s6': { at: 'van', light: 'rain' },
  'home-coming/s7': { at: 'sickbed', light: 'fever', seat: { who: 'phatik', on: 'bed' } },
  'scandal-in-bohemia/s1': { at: 'study', light: 'lamp' },
  'scandal-in-bohemia/s2': { at: 'street', light: 'night' },
  'scandal-in-bohemia/s3': { at: 'study', light: 'fire' },
  'scandal-in-bohemia/s4': { at: 'study', light: 'lamp' },
  'scandal-in-bohemia/s5': { at: 'study', light: 'night' },
  'scandal-in-bohemia/s6': { at: 'study', light: 'lamp' },
  'scandal-in-bohemia/s7': { at: 'study', light: 'lamp' },
  'scandal-in-bohemia/s8': { at: 'study', light: 'night' },
  'scandal-in-bohemia/s9': { at: 'study', light: 'fire' },
  'scandal-in-bohemia/s10': { at: 'mews', light: 'morning' }, // Holmes tells of the stables and the villa beside them
  'scandal-in-bohemia/s11': { at: 'villa', light: 'noon' },
  'scandal-in-bohemia/s12': { at: 'chapel', light: 'noon' },
  'scandal-in-bohemia/s13': { at: 'study', light: 'evening' },
  'scandal-in-bohemia/s14': { at: 'villa', light: 'evening' },
  'scandal-in-bohemia/s15': { at: 'drawingroom', light: 'lamp' },
  'scandal-in-bohemia/s16': { at: 'lane', light: 'night' },
  'scandal-in-bohemia/s17': { at: 'street', light: 'night' },
  'scandal-in-bohemia/s18': { at: 'drawingroom', light: 'morning' },
  'scandal-in-bohemia/s19': { at: 'drawingroom', light: 'morning' },
  'the-red-headed-league/s1': { at: 'study', light: 'morning' },
  'the-red-headed-league/s2': { at: 'study', light: 'morning' },
  'the-red-headed-league/s3': { at: 'study', light: 'morning' },
  'the-red-headed-league/s4': { at: 'square', light: 'noon' },
  'the-red-headed-league/s5': { at: 'fleet', light: 'noon' },
  'the-red-headed-league/s6': { at: 'office', light: 'noon' },
  'the-red-headed-league/s7': { at: 'office', light: 'noon' },
  'the-red-headed-league/s8': { at: 'office', light: 'morning' },
  'the-red-headed-league/s9': { at: 'study', light: 'noon' },
  'the-red-headed-league/s10': { at: 'study', light: 'noon' },
  'the-red-headed-league/s11': { at: 'square', light: 'noon' },
  'the-red-headed-league/s12': { at: 'concert', light: 'lamp' },
  'the-red-headed-league/s13': { at: 'study', light: 'night' },
  'the-red-headed-league/s14': { at: 'study', light: 'lamp' },
  'the-red-headed-league/s15': { at: 'vault', light: 'lamp' },
  'the-red-headed-league/s16': { at: 'vault', light: 'night' },
  'the-red-headed-league/s17': { at: 'vault', light: 'lamp' },
  'the-red-headed-league/s18': { at: 'study', light: 'fire' },
  'sultanas-dream/s1': { at: 'garden', light: 'morning' },
  'sultanas-dream/s2': { at: 'garden', light: 'noon' },
  'sultanas-dream/s3': { at: 'garden', light: 'evening' },
  'sultanas-dream/s4': { at: 'bungalow', light: 'morning' },
  'sultanas-dream/s5': { at: 'kitchen', light: 'noon' },
  'home-and-world/s1': { at: 'zenana', light: 'morning' },
  'home-and-world/s2': { at: 'zenana', light: 'lamp' },
  'home-and-world/s3': { at: 'zenana', light: 'evening' },
  'home-and-world/s4': { at: 'outer', light: 'lamp' },
  'home-and-world/s5': { at: 'outer', light: 'noon' },
  'home-and-world/s6': { at: 'zenana', light: 'lamp' },
  'cabuliwallah/s2': { at: 'courtyard', light: 'morning' },
  'cabuliwallah/s4': { at: 'courtyard', light: 'morning' },
  'cabuliwallah/s5': { at: 'outer', light: 'morning' },
  'cabuliwallah/s6': { at: 'outer', light: 'morning' },
}
// For a whole book: where most of it happens, then the chapters that happen somewhere else.
const room: Place = { at: 'drawingroom', light: 'lamp' }
const byChapter: Record<string, { mostly: Place; chapters: Record<number, Place> }> = {
  alice: {
    mostly: { at: 'roses', light: 'noon' },
    chapters: {
      1: { at: 'deep', light: 'lamp' }, 2: { at: 'deep', light: 'lamp' }, 3: { at: 'river', light: 'noon' }, 4: { at: 'drawingroom', light: 'noon' },
      5: { at: 'roses', light: 'morning' }, 6: { at: 'drawingroom', light: 'fire' }, 7: { at: 'tea', light: 'noon' }, 10: { at: 'river', light: 'evening' },
      11: { at: 'drawingroom', light: 'noon' }, 12: { at: 'drawingroom', light: 'noon' },
    },
  },
  'time-machine': {
    mostly: { at: 'later', light: 'noon' },
    chapters: {
      1: room, 2: room, 3: room, 4: { at: 'drawingroom', light: 'strange' }, 6: { at: 'later', light: 'evening' }, 9: { at: 'deep', light: 'night' },
      10: { at: 'later', light: 'night' }, 12: { at: 'later', light: 'fire' }, 13: { at: 'later', light: 'morning' }, 14: { at: 'redshore', light: 'evening' },
      15: room, 16: room, 17: room,
    },
  },
  'pride-and-prejudice': {
    mostly: room,
    chapters: {
      1: { at: 'drawingroom', light: 'morning' }, 2: { at: 'drawingroom', light: 'evening' }, 7: { at: 'villa', light: 'rain' }, 15: { at: 'villa', light: 'noon' },
      33: { at: 'villa', light: 'evening' }, 35: { at: 'villa', light: 'morning' }, 36: { at: 'villa', light: 'morning' }, 43: { at: 'villa', light: 'noon' },
      56: { at: 'villa', light: 'noon' }, 58: { at: 'villa', light: 'evening' },
    },
  },
}
const moves: Record<string, [RegExp, Partial<Place> & { at: PlaceName }][]> = {
  'home-coming': [
    [/\b(boat|barge|river|sets? out for home|village|marbles)\b/i, { at: 'landing' }],
    [/\b(teacher|school)\b/i, { at: 'school' }],
    [/\b(fever|bed|dawn)\b/i, { at: 'sickbed' }],
  ],
  'scandal-in-bohemia': [[/\b(Irene|Adler)\b/, { at: 'villa' }], [/\bold door\b|(?<!Baker )\bstreet\b/i, { at: 'street', light: 'night' }]],
  'the-red-headed-league': [
    [/\b(cellar|vault|crates?|tunnel|watchman|lantern)\b/i, { at: 'vault', light: 'lamp' }],
    [/\b(Fleet Street|crowd)\b/i, { at: 'fleet', light: 'noon' }],
    [/\b(office|copying)\b/i, { at: 'office', light: 'noon' }],
    [/\b(shop|pawn\w*|Coburg|neighbou?rs?|slips home|stays at home)\b/i, { at: 'square', light: 'noon' }],
    [/\b(concert|violin|music)\b/i, { at: 'concert', light: 'lamp' }],
  ],
  'sultanas-dream': [[/\b(kitchen|sun-heat|laboratory|universit)/i, { at: 'kitchen' }], [/\b(indoors|Calcutta|letter home)\b/i, { at: 'bungalow' }]],
  'home-and-world': [[/\b(gate|goes|outside|visitor)\b/i, { at: 'outer' }]],
  alice: [[/\b(tea|hatter|dormouse)\b/i, { at: 'tea' }], [/\b(garden|roses?|croquet)\b/i, { at: 'roses' }], [/\b(river|sister|shore|swims?)\b/i, { at: 'river' }]],
  'time-machine': [[/\b(underground|well|shaft|tunnel|below)\b/i, { at: 'deep' }], [/\b(dinner|home|guests)\b/i, { at: 'drawingroom' }]],
  'pride-and-prejudice': [[/\b(garden|walks?|park|outside|carriage)\b/i, { at: 'villa' }]],
}
export function placeFor(bookId: string, sectionId: string, steer = '', chapter?: number): Place {
  const book = byChapter[bookId]
  const here = sections[`${bookId}/${sectionId}`] ?? book?.chapters[chapter!] ?? book?.mostly ?? { at: 'courtyard', light: 'lamp' }
  const moved = steer ? moves[bookId]?.find(([words]) => words.test(steer))?.[1] : undefined
  return moved && moved.at !== here.at ? { light: here.light, ...moved } : here
}
export { quilt }
