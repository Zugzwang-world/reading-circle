// The first screen of a scripture section: the verse itself, large, and one clear way into it.
// The lines around the verse follow below for anyone who wants to read them first.
import { languageOf } from '../../engine/languages'
import type { LangCode, SectionMoment } from '../../engine/types'
import { say, wordsLang } from '../../engine/words'
import { Button } from '../../ui/parts'
import { typeset } from './typeset'
import { Verse } from './Verse'

type Props = {
  verse: NonNullable<SectionMoment['verse']>
  text: string // the verse in the language of the page
  lang: LangCode
  next: { step: string; about: string }
  onNext: () => void
}

export function VerseOpening({ verse, text, lang, next, onNext }: Props) {
  const english = lang === 'en-IN'
  return (
    <section className="read-opening">
      <Verse reference={verse.ref} original={verse.original} />
      <p className="read-opening-words" lang={lang} data-long={text.length > 190 || undefined} style={english ? undefined : { fontFamily: `'${languageOf(lang).font}', var(--ui)` }}>
        {english ? typeset(text) : text}
      </p>
      <p className="read-opening-ref" lang={wordsLang()}>{/^\d/.test(verse.ref) ? say('Verse {ref}', { ref: say(verse.ref) }) : say(verse.ref)}</p>
      <div className="read-opening-next" lang={wordsLang()}>
        <Button type="button" onClick={onNext}>{next.step}</Button>
      </div>
      <p className="read-opening-about" lang={wordsLang()}>{next.about}</p>
      <h2 className="read-opening-around" lang={wordsLang()}>{say('The lines around it')}</h2>
    </section>
  )
}
