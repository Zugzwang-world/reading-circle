// A stand-in for Sarvam. It takes the place of fetch, answers in the shapes Sarvam answers in, and writes down what it was asked.
// A test says what each model would answer; anything it does not say gets a harmless reply.
export type Asked = { method: string; path: string; body: any } // body: what was sent as JSON, or the form itself
export type Judged = { noul?: number; choice?: string; probabilities?: Record<string, number> }
type Judge = (question: string, state: any, criteria: any) => Judged
type Answers = {
  translate?: (line: string, body: any) => string // one line of a page, or a person's words
  write?: (user: string, body: any, nth: number) => object | string // what 105B replies: an object, or text that is not JSON
  judge?: Judge // Prism, one question at a time
  status?: Partial<Record<'translate' | 'write' | 'judge', number>> // a status other than 200
  other?: (asked: Asked) => Response | undefined // anything else, such as the voice routes
}

export const asked: Asked[] = []
export const times = (part: string) => asked.filter((a) => a.path.includes(part)).length

const reply = (data: unknown, status = 200) => Response.json(data, { status })
const which = (path: string) => (path === '/translate' ? 'translate' : path.includes('chat') ? 'write' : path.includes('systemone') ? 'judge' : undefined)

export function sarvamAnswers(answers: Answers): void {
  asked.length = 0
  let written = 0
  globalThis.fetch = async (address, init) => {
    const { host, pathname: path } = new URL(String(address))
    if (host !== 'api.sarvam.ai') throw new Error(`Nothing here may call ${host}`)
    const body = init?.body instanceof FormData ? init.body : init?.body ? JSON.parse(String(init.body)) : undefined
    const now = { method: init?.method ?? 'GET', path, body }
    asked.push(now)
    const answered = answers.other?.(now)
    if (answered) return answered
    const kind = which(path)
    if (!kind) throw new Error(`The stand-in does not know ${path}`)
    const status = answers.status?.[kind]
    if (status) return reply({ error: { message: 'pretend' } }, status)
    if (kind === 'translate') {
      const line = (text: string) => answers.translate?.(text, body) ?? text
      const text = String(body.input).split('\n').map((row) => { const [, n, words] = /^(\[\d+\] )?(.*)$/.exec(row)!; return (n ?? '') + line(words) }).join('\n')
      return reply({ translated_text: text, source_language_code: body.source_language_code })
    }
    if (kind === 'write') {
      const said = answers.write?.(body.messages.at(-1).content, body, ++written) ?? {}
      return reply({ choices: [{ message: { content: typeof said === 'string' ? said : JSON.stringify(said) } }], usage: { prompt_tokens: 10, completion_tokens: 10 } })
    }
    const judged = Object.entries<any>(body.questions).map(([id, q]) => [id, answers.judge?.(id, body.state, q.criteria) ?? (q.type === 'noul' ? { noul: 0.02 } : firstOf(q.criteria))])
    return reply({ answers: Object.fromEntries(judged) })
  }
}
const firstOf = (criteria: object) => { const [first] = Object.keys(criteria); return { choice: first, probabilities: { [first]: 1 } } }

/** Calls one of our server functions the way the app does. */
export async function call(name: string, send?: object, query = '', headers: Record<string, string> = {}): Promise<{ status: number; body: any }> {
  const { default: fn } = await functions[`../api/${name}.ts`]()
  const response: Response = await fn.fetch(new Request(`http://localhost/api/${name}${query}`, { headers, ...(send && { method: 'POST', body: JSON.stringify(send) }) }))
  return { status: response.status, body: await response.json() }
}
const functions = import.meta.glob('../api/*.ts') as Record<string, () => Promise<any>>
