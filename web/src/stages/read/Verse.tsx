// The verse in its own script. It is shown large and never read aloud: the app does not put a voice to scripture's Sanskrit.
export function Verse({ reference, original }: { reference: string; original: string[] }) {
  return (
    <figure className="read-verse">
      <blockquote lang="sa">{original.map((line, i) => <span key={i}>{line}</span>)}</blockquote>
      <figcaption>Verse {reference}, in the original Sanskrit</figcaption>
    </figure>
  )
}
