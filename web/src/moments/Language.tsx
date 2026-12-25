import type { StageProps } from '../engine/stage-types'
export default function Language({ section, onDone }: StageProps) {
  return <button onClick={onDone}>Language: {section.title}</button>
}
