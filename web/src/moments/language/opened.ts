// A line opened up: the reply of /api/gloss, with what the screen needs to know about how sure it is.
import type { GlossReply } from '../../engine/api-types.js'

// words: every word of the line, in order. An empty "means" is a word we are not sure of.
// literal: the whole line in one sentence, or empty when that sentence did not pass the check.
// meaning: what someone who grew up with the language hears in it, or empty.
// more: 'shown' when meaning holds something that passed the check, 'plain' when the line means just what it says,
// 'unsure' when there seems to be more in it than we can vouch for.
export type Opened = GlossReply & { more: 'shown' | 'plain' | 'unsure'; about: string }
