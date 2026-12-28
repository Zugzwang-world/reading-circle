// The words of the line in order, each with its small meaning under it. A word we are not sure of says so.
import type { GlossReply } from '../../engine/api-types'
import { say } from '../../engine/words'

type Props = {
  words: GlossReply['words']
  shown: number[] // which of them, by their place in the line
  picked: number | null
  onPick: (i: number) => void
  bookLang: string
  own: { fontFamily: string } // the story's script
  theirs: { fontFamily: string } // the reader's
  lang: string
}

export function WordByWord({ words, shown, picked, onPick, bookLang, own, theirs, lang }: Props) {
  return (
    <ol className="language-pairs">
      {shown.map((i) => ({ ...words[i], i })).map(({ i, ...w }) => (
        <li key={i}>
          <button type="button" data-pair={i} aria-pressed={picked === i} data-unsure={!w.means || undefined} onClick={() => onPick(i)}>
            <b lang={bookLang} style={own}>{w.word}</b>
            <span lang={w.means ? lang : undefined} style={theirs}>{w.means || say('not sure')}</span>
          </button>
        </li>
      ))}
    </ol>
  )
}
