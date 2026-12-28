// Calls every special moment once on the running app and prints one line for each.
// Run it with the app open (npm run dev):  node scripts/check-moments.ts
const HOME = process.env.APP_URL ?? 'http://localhost:5173'
const AT_ONCE = 4 // Sarvam allows a set number of calls a minute, so we do not send everything together

// good returns a short note about the reply, or throws with what was wrong.
type Check = { name: string; body: object; status?: number; good: (reply: any) => string }

const need = (ok: boolean, wrong: string) => {
  if (!ok) throw new Error(wrong)
}
const words = (text: string) => text.split(/\s+/).filter(Boolean).length

const checks: Check[] = [
  {
    name: 'lean',
    body: { book: 'kabir', section: 's1', view: 'I keep running to temples, but I never sit quietly at home.' },
    good: ({ weights }) => {
      const all = Object.values(weights as Record<string, number>)
      const spread = Math.max(...all) - Math.min(...all)
      need(all.every((w) => w >= 0 && w <= 1), 'a weight was outside 0 to 1')
      need(spread >= 0.4, `the phrases barely differ (${spread.toFixed(2)})`)
      return `${all.join(' ')}`
    },
  },
  {
    name: 'diagram',
    body: { book: 'leaf', section: 's1', question: 'What is chlorophyll for?', answer: 'It is the food that the plant makes.', lang: 'en-IN' },
    good: ({ arrowIds, note }) => {
      need(arrowIds.length >= 1 && arrowIds.length <= 4, `it chose ${arrowIds.length} arrows`)
      return `${arrowIds.join(', ')}: ${note ?? '(no sentence passed the check)'}`
    },
  },
  {
    name: 'continue',
    body: { book: 'home-coming', section: 's1', characterId: 'phatik', steer: 'Phatik says sorry', lang: 'en-IN' },
    good: ({ text }) => {
      need(words(text) >= 100 && words(text) <= 175, `it wrote ${words(text)} words`)
      return `${words(text)} words: ${text.slice(0, 80)}...`
    },
  },
  {
    name: 'continue (not a novel)',
    body: { book: 'leaf', section: 's1', steer: 'The leaf falls', lang: 'en-IN' },
    status: 403,
    good: ({ error }) => error,
  },
  {
    name: 'gloss',
    body: { book: 'idgah', section: 's1', lineId: 'p1.l12', lang: 'en-IN' },
    good: ({ literal, meaning, more, words: list }) => {
      need(Boolean(literal), 'the line as a whole was missing')
      need(list.length === 11, `it gave ${list.length} of 11 words`)
      need(list.filter((w: { means: string }) => w.means).length >= 9, 'too many words were left without a meaning')
      need((more === 'shown') === Boolean(meaning), `"more" says ${more}, and the meaning is "${meaning}"`) // most lines are plain
      return `${literal} (${list.length} words, ${more})`
    },
  },
  {
    name: 'gloss (in Tamil)',
    body: { book: 'idgah', section: 's1', lineId: 'p1.l18', lang: 'ta-IN' },
    good: ({ literal }) => {
      need(/\p{Script=Tamil}/u.test(literal), 'it was not in Tamil')
      return literal
    },
  },
  {
    name: 'next',
    body: { finished: 'home-coming', done: ['home-coming'], thoughts: ['Why do only women cook in my house?'], lang: 'en-IN' },
    good: ({ picks }) => {
      need(picks.length === 3, `it gave ${picks.length} picks`)
      need(picks.every((p: { book: string }) => p.book !== 'home-coming'), 'it offered the finished book')
      return `${picks[0].book} (${picks[0].score}): ${picks[0].reason}`
    },
  },
  {
    name: 'next (nothing said)',
    body: { finished: 'home-coming', done: [], thoughts: [], lang: 'en-IN' },
    good: ({ picks }) => `${picks.map((p: { book: string }) => p.book).join(', ')}: ${picks[0].reason}`,
  },
  {
    name: 'own',
    body: { title: 'A Game of Thrones', author: 'George R. R. Martin', chapter: 'Chapter 1', said: ['The father made his son watch something hard.'], lang: 'en-IN' },
    good: ({ question }) => {
      need(!/bran|stark|winterfell|wolf|wolves|sword|behead|execut|desert|wall/i.test(question), `it gave the plot away: ${question}`)
      return question
    },
  },
]

let failed = 0
const waiting = [...checks]
async function worker() {
  for (let check = waiting.shift(); check; check = waiting.shift()) {
    const { name, body, status = 200, good } = check
    const started = Date.now()
    try {
      const res = await fetch(`${HOME}/api/${name.split(' ')[0]}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const reply = await res.json()
      need(res.status === status, `answered ${res.status}: ${reply.error ?? ''}`)
      console.log(`ok    ${name}  ${Date.now() - started} ms  ${good(reply)}`)
    } catch (err) {
      failed++
      console.log(`FAIL  ${name}  ${Date.now() - started} ms  ${err instanceof Error ? err.message : err}`)
    }
  }
}
await Promise.all(Array.from({ length: AT_ONCE }, worker))
console.log(failed === 0 ? `All ${checks.length} passed` : `${failed} of ${checks.length} failed`)
process.exit(failed === 0 ? 0 : 1)

export {}
