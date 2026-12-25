import type { StageProps } from '../engine/stage-types'
export default function Children({ section, onDone }: StageProps) {
  return <button onClick={onDone}>Children: {section.title}</button>
}
