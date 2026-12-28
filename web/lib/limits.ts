// The page online is open to anyone, and every answer from Sarvam costs something. So each day has a budget that all
// visitors share, and one visitor can use up only a part of it. Once it is gone, Sarvam is not asked again until the
// next day in India. The screens say so, and everything that needs no Sarvam carries on.
// On your own computer, with your own key, nothing is limited unless you set SARVAM_RUPEES_A_DAY.
import { AsyncLocalStorage } from 'node:async_hooks'
import { createHash } from 'node:crypto'
import { getCache } from '@vercel/functions'

const RUPEES_A_DAY = 300
const ONE_VISITORS_PART = 1 / 3
const VOICES_EACH = 6 // copies of a voice one visitor can have made in a day. The places at Sarvam are few, and everybody shares them
const TALKS_PART = 1 / 3 // the most that talks with the host may use of a day, so that they never starve the rest of the app
const A_TALK = 7 // rupees: two started minutes
const TALKS_EACH = 4 // for one visitor in a day
const TWO_DAYS = 2 * 24 * 60 * 60 // in seconds. By then the day is over everywhere, and the count is forgotten

function budget(): { all: number; each: number } | undefined {
  const set = Number(process.env.SARVAM_RUPEES_A_DAY || (process.env.VERCEL ? RUPEES_A_DAY : NaN))
  // A setting that is not a number must not open the purse.
  if (Number.isNaN(set)) return process.env.VERCEL ? { all: RUPEES_A_DAY, each: RUPEES_A_DAY * ONE_VISITORS_PART } : undefined
  return { all: set, each: set * ONE_VISITORS_PART }
}

// ---- who is asking ----
// An internet address, scrambled together with the day, so that it means nothing tomorrow. No name, no cookie.
const visitor = new AsyncLocalStorage<string>()
const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' })
// A home has one old-style address, and a whole block of new-style ones: the first four groups are the home.
const home = (address: string) => (address.includes(':') ? address.split(':').slice(0, 4).join(':') : address)
export const asVisitor = <T>(address: string | null | undefined, work: () => T): T =>
  visitor.run(createHash('sha256').update(`${today()} ${home(address ?? 'unknown')}`).digest('hex').slice(0, 24), work)

// ---- counting ----
// Vercel runs several copies of the server, so the count lives in a store they share. Each copy also counts for itself,
// in case the store is slow or away. Two copies that write in the same instant can lose one call, which is close enough.
const store = () => getCache({ namespace: 'spent' })
const own = new Map<string, number>()
const everyone = () => `${today()}/all`
const oneself = () => `${today()}/${visitor.getStore() ?? 'unknown'}`

async function spentBy(key: string): Promise<number> {
  const shared = Number(await store().get(key).catch(() => 0)) || 0
  return Math.max(shared, own.get(key) ?? 0)
}

/** Whether today's budget still has room, for everyone and for this visitor. */
export async function mayAsk(): Promise<boolean> {
  const most = budget()
  if (!most) return true
  const [all, each] = await Promise.all([spentBy(everyone()), spentBy(oneself())])
  return all < most.all && each < most.each
}

const myVoices = () => `${today()}/voices/${visitor.getStore() ?? 'unknown'}`
/** Whether this visitor may have one more copy of a voice made today. */
export const mayMakeVoice = async (): Promise<boolean> => !budget() || (await spentBy(myVoices())) < VOICES_EACH
export const addVoice = (): Promise<unknown> => (budget() ? count([myVoices()], 1) : Promise.resolve())

let queue: Promise<unknown> = Promise.resolve() // one after another, so that calls ending together are all counted
export function addSpent(rupees: number): Promise<unknown> {
  return budget() && rupees > 0 ? count([everyone(), oneself()], rupees) : Promise.resolve()
}
function count(keys: string[], more: number): Promise<unknown> {
  queue = queue.then(async () => {
    for (const key of keys) {
      const now = (await spentBy(key)) + more
      own.set(key, now)
      await store().set(key, now, { ttl: TWO_DAYS }).catch(() => {})
    }
  })
  return queue
}

// ---- talks with the host ----
// Sarvam hears of a talk only when it begins, and the browser then speaks with it directly. So a talk is counted in full
// when it is opened, whatever becomes of it.
const allTalks = () => `${today()}/talks`
const myTalks = () => `${today()}/talks/${visitor.getStore() ?? 'unknown'}`

/** Whether there is room today for one more talk, for everyone and for this visitor. */
export async function mayTalk(): Promise<boolean> {
  const most = budget()
  if (!most) return true
  const [all, each] = await Promise.all([spentBy(allTalks()), spentBy(myTalks())])
  return (await mayAsk()) && (all + 1) * A_TALK <= most.all * TALKS_PART && each < TALKS_EACH
}
export async function addTalk(): Promise<void> {
  if (!budget()) return
  void addSpent(A_TALK)
  await count([allTalks(), myTalks()], 1)
}
