// The app is updated while people have it open. Then the files of the version they hold are gone from the server,
// and a screen they have not opened yet cannot be fetched. Opening the page again brings the new version;
// what is on their thread is kept in the browser, so nothing is lost.
export const nameIn = (html: string) => html.match(/\/assets\/index-[\w-]+\.js/)?.[0]
const TRIED = 'reading-circle:opened-version'

/** The name of a newer version, when the server has one. Nothing when it has not, or does not answer within the time given. */
export async function newerVersion(patience: number): Promise<string | undefined> {
  try {
    const page = await fetch('/', { cache: 'no-store', signal: AbortSignal.timeout(patience) })
    const there = page.ok ? nameIn(await page.text()) : undefined
    return there === nameIn(document.documentElement.outerHTML) ? undefined : there
  } catch {
    return undefined
  }
}

/** True when a newer version is there and is now being opened. False when something else went wrong, such as the connection. */
export async function openNewerVersion(): Promise<boolean> {
  const there = await newerVersion(4000)
  if (!there || !firstTry(there)) return false
  location.reload()
  return true
}
/** Each version is tried once, not for ever. */
export function firstTry(version: string): boolean {
  try {
    if (sessionStorage.getItem(TRIED) === version) return false
    sessionStorage.setItem(TRIED, version)
    return true
  } catch {
    return false
  }
}
