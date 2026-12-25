// A story is kept as paragraphs of lines. A line id ("p2.l5") never changes once published.
export type StoryLine = { id: string; text: string }
export type StoryParagraph = { id: string; lines: StoryLine[] }
export type StoryText = {
  id: string
  title: string
  author: string
  translator: string
  collection: string
  year: number
  part: string
  source: { name: string; url: string }
  paragraphs: StoryParagraph[]
}

// A line with its running number in the passage (1, 2, 3 ...), for display and for prompts.
export type NumberedLine = StoryLine & { n: number; paragraph: string }

export function numberedLines(story: StoryText): NumberedLine[] {
  let n = 0
  return story.paragraphs.flatMap((p) => p.lines.map((l) => ({ ...l, n: ++n, paragraph: p.id })))
}
