// The app is updated while people have it open. Then the files of the version they hold are gone from the server,
// and a screen they have not opened yet cannot be fetched. Opening the page again brings the new version;
// what is on their thread is kept in the browser, so nothing is lost.
export const nameIn = (html: string) => html.match(/\/assets\/index-[\w-]+\.js/)?.[0]
const TRIED = 'reading-circle:opened-version'

/** True when a newer version is there and is now being opened. False when something else went wrong, such as the connection. */
export async function openNewerVersion(): Promise<boolean> {
  try {
    const page = await fetch('/', { cache: 'no-store', signal: AbortSignal.timeout(4000) })
    const there = page.ok ? nameIn(await page.text()) : undefined
    if (!there || there === nameIn(document.documentElement.outerHTML)) return false
    if (sessionStorage.getItem(TRIED) === there) return false // tried once already, so it is not tried for ever
    sessionStorage.setItem(TRIED, there)
    location.reload()
    return true
  } catch {
    return false
  }
}
