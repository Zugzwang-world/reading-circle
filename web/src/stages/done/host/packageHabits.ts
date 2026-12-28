// Two habits of Sarvam's package that have to be managed from outside it: what it writes to the console, and a timer
// it starts for every talk and never stops.

// The signed address of a talk, which lets whoever has it talk on our account, and, as a "message of unknown type",
// every sentence the reader says. The package's own lines all start like this; its two other lines carry the same things.
const PRIVATE = /^(\[SDK\] |WebSocket error:|Raw message:)/
const NAMES = ['log', 'warn', 'error'] as const

let talks = 0
let refuse = false
let real: Pick<Console, (typeof NAMES)[number]> | undefined

/** Keeps those lines out of the console while a talk is on. Call done() when the line is closed. */
export function quiet() {
  if (!talks++) {
    real = { log: console.log, warn: console.warn, error: console.error }
    for (const name of NAMES) {
      console[name] = (...said: unknown[]) => {
        // The one place the package can be stopped between getting an address and opening a line to it.
        if (refuse && said[0] === '[SDK] Got signed URL:') {
          refuse = false
          throw new Error('This talk was given up')
        }
        if (!(typeof said[0] === 'string' && PRIVATE.test(said[0]))) real![name](...said)
      }
    }
  }
  let on = true
  return {
    refuseAddress: () => { refuse = true },
    done: () => {
      if (!on) return
      on = false
      if (--talks) return
      refuse = false
      Object.assign(console, real)
    },
  }
}

/**
 * The package sets a timer of its own right after its audio has started, and nothing in it stops that timer.
 * Called at that moment, this notes the numbers of the timers set in the same turn, so that they can be stopped.
 */
export function noteTimers(into: number[]) {
  const set = window.setInterval as (handler: TimerHandler, ms?: number, ...rest: unknown[]) => number
  const noting = ((handler: TimerHandler, ms?: number, ...rest: unknown[]) => {
    const id = set.call(window, handler, ms, ...rest)
    into.push(id)
    return id
  }) as unknown as typeof window.setInterval
  window.setInterval = noting
  setTimeout(() => { if (window.setInterval === noting) window.setInterval = set as unknown as typeof window.setInterval })
}
