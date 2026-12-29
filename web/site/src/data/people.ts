import type { ChapterId } from '../guide/chapters'
import type { Line } from '../guide/Guide'
/** Somebody who tried a stop, in their own words. */
export interface Person {
  /** as they gave it. Without one, no name is shown */ name?: string
  /** the same letter at every stop where the same person speaks, so that nobody is counted twice */ who?: string
  /** their own sentences, word for word */ liked?: string; better?: string
  /** the short cut the tour plays, its first picture, and how long it is */ clip?: string; poster?: string; seconds?: number
  /** subtitles for it (.vtt), and all of it, for whoever wants to see more */ words?: string; whole?: string
  /** what the guide says before and after it */ meet?: Line; heard?: Line
}
declare const __PEOPLE__: Partial<Record<ChapterId, Person>>
/** Their faces and words are not part of this code: build.mjs takes them from a folder beside it, if there is one. A stop without a person shows nothing of this. */
export const PEOPLE = __PEOPLE__
export const theirs = (file: string) => `${import.meta.env.BASE_URL}people/${file}`
for (const p of Object.values(PEOPLE)) for (const line of [p?.meet, p?.heard]) if (line?.src) line.src = theirs(line.src)
/** How much longer a stop takes with its person, in seconds. */
export const longer = (p?: Person) => (p ? (p.meet?.seconds ?? 0) + (p.clip ? (p.seconds ?? 15) : 0) + (p.heard?.seconds ?? 0) + 1 : 0)
