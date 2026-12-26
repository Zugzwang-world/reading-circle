// The type a piece of writing is set in: its own script's face, or in English the face given.
import { languageOf } from '../../engine/languages'
import type { LangCode } from '../../engine/types'

export const faceOf = (code: LangCode, latin?: string) => ({ fontFamily: code === 'en-IN' ? latin : `'${languageOf(code).font}', var(--ui)` })
