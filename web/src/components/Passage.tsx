import type { NumberedLine, StoryText } from '../data/stories'

type Props = { story: StoryText; lines: NumberedLine[]; highlighted: Set<string> }

// The passage as numbered lines, grouped by paragraph. Each line carries its stable id in data-line.
export function Passage({ story, lines, highlighted }: Props) {
  return (
    <article className="passage" aria-label={`${story.title}, ${story.part}`}>
      {story.paragraphs.map((p) => (
        <div className="paragraph" key={p.id}>
          {lines
            .filter((l) => l.paragraph === p.id)
            .map((l) => (
              <p key={l.id} id={`line-${l.id}`} data-line={l.id} className={highlighted.has(l.id) ? 'line is-proof' : 'line'}>
                <span className="line-no" aria-hidden="true">
                  {l.n}
                </span>
                <span className="line-text">{l.text}</span>
              </p>
            ))}
        </div>
      ))}
    </article>
  )
}
