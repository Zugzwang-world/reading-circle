import type { ComponentType } from 'react'
import type { Book, LangCode, Section } from './types'
// Every stage of the loop gets the same things and calls onDone when the reader moves on.
export type StageProps = { book: Book; section: Section; lang: LangCode; onDone: () => void }
export type StageComponent = ComponentType<StageProps>
