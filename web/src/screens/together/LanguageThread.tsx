// The thread that ties one language to another, on the friend's card and on the writer's own check.
import { ThreadPath } from '../../thread'

export function LanguageThread({ progress }: { progress: number }) {
  return (
    <svg className="LanguageThread" width="76" height="20" viewBox="0 0 76 20" aria-hidden="true">
      <path d="M2 8Q38 17 74 8" />
      <ThreadPath d="M2 8Q38 17 74 8" width={2.6} progress={progress} />
    </svg>
  )
}
