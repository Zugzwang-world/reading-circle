// Which backdrop each section plays in front of, and the light it starts in. Chosen from what the section's text says.
// A reader's turn can move the story: a steer that names another place in the book brings that place on.
import type { ReactNode } from 'react'
import type { Light } from './light'
import { bakerStreet, chimneys, study, studyWall, villa, villaTrees } from './scenery/baker'
import { bedLamp, houseFront, innerRoom, policeVan, quilt, roofsFar, schoolRoom, schoolSky, sickRoom } from './scenery/city'
import { balloon, bungalow, gardenCity, gardenFar, gardenHeart, sunKitchen } from './scenery/garden'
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
const moves: Record<string, [RegExp, Partial<Place> & { at: PlaceName }][]> = {
  'home-coming': [
    [/\b(boat|barge|river|sets? out for home|village|marbles)\b/i, { at: 'landing' }],
    [/\b(teacher|school)\b/i, { at: 'school' }],
    [/\b(fever|bed|dawn)\b/i, { at: 'sickbed' }],
  ],
  'scandal-in-bohemia': [[/\b(Irene|Adler)\b/, { at: 'villa' }], [/\b(old door|street)\b/i, { at: 'street' }]],
  'sultanas-dream': [[/\b(kitchen|sun-heat|laboratory|universit)/i, { at: 'kitchen' }], [/\b(indoors|Calcutta|letter home)\b/i, { at: 'bungalow' }]],
  'home-and-world': [[/\b(gate|goes|outside|visitor)\b/i, { at: 'outer' }]],
}
export function placeFor(bookId: string, sectionId: string, steer = ''): Place {
  const here = sections[`${bookId}/${sectionId}`] ?? { at: 'courtyard', light: 'lamp' }
  const moved = steer ? moves[bookId]?.find(([words]) => words.test(steer))?.[1] : undefined
  return moved && moved.at !== here.at ? { light: here.light, ...moved } : here
}
export { quilt }
