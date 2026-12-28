// The newest parts of the app, each with a switch of its own, so that one can be shown while the other is still being tried.
// VITE_NEW_PARTS=voice,host when the app is built, and the same for the functions (lib/parts.ts). Without it neither is offered.
export type Part = 'voice' | 'host'
const on: string[] = String(import.meta.env?.VITE_NEW_PARTS ?? '').split(',')
export const hasPart = (part: Part) => on.includes(part)
