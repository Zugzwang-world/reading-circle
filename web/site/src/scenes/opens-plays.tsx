// The six windows, in the order they sit in the coach.
import type { ComponentType } from 'react'
import { Children, Hindi, Novel, Scripture, SelfHelp, Textbook, type MiniProps } from './opens-minis'

export const PLAYS: { id: string; name: string; line: string; cloth: string; Mini: ComponentType<MiniProps> }[] = [
  { id: 'scripture', name: 'Scripture', line: 'One verse, many readers', cloth: 'kanjivaram', Mini: Scripture },
  { id: 'novel', name: 'Novel', line: 'Take a side, steer the scene', cloth: 'kantha', Mini: Novel },
  { id: 'textbook', name: 'Textbook', line: 'Drag the sun, the leaf slows', cloth: 'ajrakh', Mini: Textbook },
  { id: 'children', name: 'Children', line: 'Their drawing gets up and walks', cloth: 'phulkari', Mini: Children },
  { id: 'language', name: 'Hindi stories', line: 'A line, opened word by word', cloth: 'madras', Mini: Hindi },
  { id: 'selfhelp', name: 'Self-help', line: 'Try one small thing today', cloth: 'ikat', Mini: SelfHelp },
]
