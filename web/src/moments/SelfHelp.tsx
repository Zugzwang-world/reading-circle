import type { StageProps } from '../engine/stage-types'
export default function SelfHelp({ section, onDone }: StageProps) {
  return <button onClick={onDone}>SelfHelp: {section.title}</button>
}
