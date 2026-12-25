// The verse in its first language. It is shown large and never read aloud: here the original is only for the eye.
// Some originals are in Devanagari, some in Bengali, and some were printed in Latin letters, so the script is read from the text.
import { say } from '../../engine/words'
function scriptOf(text: string): { lang?: string; font: string } {
  if (/[\u0980-\u09ff]/.test(text)) return { lang: 'bn', font: "'Anek Bangla Variable', var(--ui)" }
  if (/[\u0900-\u097f]/.test(text)) return { lang: 'sa', font: "'Anek Devanagari Variable', var(--ui)" }
  return { font: 'var(--read)' }
}

export function Verse({ reference, original }: { reference: string; original: string[] }) {
  const { lang, font } = scriptOf(original.join(' '))
  return (
    <figure className="read-verse">
      <blockquote lang={lang} style={{ fontFamily: font }}>{original.map((line, i) => <span key={i}>{line}</span>)}</blockquote>
      <figcaption>{say(/^\d/.test(reference) ? 'Verse {ref}, in the original' : '{ref}, in the original', { ref: reference })}</figcaption>
    </figure>
  )
}
