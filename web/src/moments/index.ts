// Which special moment opens for which kind of book.
import { lazy } from 'react'
import type { Kind } from '../engine/types'
import type { StageComponent } from '../engine/stage-types'

export const moments: Record<Kind, StageComponent> = {
  scripture: lazy(() => import('./Scripture')),
  novel: lazy(() => import('./Novel')),
  textbook: lazy(() => import('./Textbook')),
  children: lazy(() => import('./Children')),
  language: lazy(() => import('./Language')),
  selfhelp: lazy(() => import('./SelfHelp')),
}
