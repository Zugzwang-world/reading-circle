import type { Line, Section } from './types.js'
export type NumberedLine = Line & { n: number; paragraph: string }
// Lines with their running number in the section (1, 2, 3 ...), for display and for prompts.
export function numberedLines(section: Section): NumberedLine[] {
  let n = 0
  return section.paragraphs.flatMap((p) => p.lines.map((l) => ({ ...l, n: ++n, paragraph: p.id })))
}
