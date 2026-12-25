// Which way the phone leans: -1 is left side low, 1 is right side low. Read here and used here, never stored.
type AskFirst = { requestPermission?: () => Promise<string> }
let asked = false

export function watchTilt(onTilt: (tilt: number) => void): () => void {
  const read = (e: DeviceOrientationEvent) => {
    if (e.gamma === null) return
    const lean = Math.abs(e.gamma) < 7 ? 0 : (e.gamma - Math.sign(e.gamma) * 7) / 32 // nobody holds a phone quite level
    onTilt(Math.max(-1, Math.min(1, lean)))
  }
  addEventListener('deviceorientation', read)
  return () => removeEventListener('deviceorientation', read)
}
// An iPhone asks the adult first, and only straight after a tap.
export function askForTilt() {
  const how = globalThis.DeviceOrientationEvent as unknown as AskFirst | undefined
  if (asked || !how?.requestPermission) return
  asked = true
  how.requestPermission().catch(() => {})
}
