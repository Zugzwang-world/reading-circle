// Which special moment opens for which kind of book.
import type { Kind } from '../engine/types'
import type { StageComponent } from '../engine/stage-types'
import { later } from '../screens/later'

export const moments: Record<Kind, StageComponent & { fetchAhead: () => Promise<void> }> = {
  scripture: later(() => import('./Scripture')),
  novel: later(() => import('./Novel')),
  textbook: later(() => import('./Textbook')),
  children: later(() => import('./Children')),
  language: later(() => import('./Language')),
  selfhelp: later(() => import('./SelfHelp')),
}
