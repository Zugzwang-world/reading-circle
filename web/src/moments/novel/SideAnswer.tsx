// The companion's answer to the side a reader took, with the line of the book it rests on. The room for it is there from
// the start and never changes height, so the choices under it do not move when the answer comes, or when none does.
import { motion, useReducedMotion } from 'motion/react'
import type { ReflectReply } from '../../engine/api-types'
import { languageOf } from '../../engine/languages'
import type { Book, LangCode, Section } from '../../engine/types'
import { readingFont } from '../../stages/say/ProofLines'
import { useLines } from '../../stages/say/useLines'
import { Bead } from '../../thread'

export type Answer = ReflectReply | 'coming' | 'none'

export function SideAnswer({ book, section, lang, answer }: { book: Book; section: Section; lang: LangCode; answer: Answer }) {
  const still = useReducedMotion()
  const lines = useLines(book, section, lang)
  const said = typeof answer === 'object' ? answer : null
  const line = lines.find((l) => l.id === said?.lineId)
  return (
    <div className="novel-answer" role="status">
      {answer === 'coming' && <Bead state="thinking" size={26} />}
      {said && (
        <motion.div initial={{ opacity: 0, y: still ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
          <p className="novel-answer-words" data-long={said.reply.length > 200 || undefined} lang={lang} style={{ fontFamily: `'${languageOf(lang).font}', var(--display)` }}>
            <Bead state="speaking" size={26} />{said.reply}
          </p>
          {line && <p className="novel-answer-line" lang={line.shownLang} style={readingFont(line.shownLang)}>{line.shown}</p>}
        </motion.div>
      )}
    </div>
  )
}
