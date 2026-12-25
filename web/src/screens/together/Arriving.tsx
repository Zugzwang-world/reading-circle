// The app holds back entrances on the first screen it shows, so a page does not animate as it loads.
// A note is different: it should always be seen arriving, even when its link is what opened the app.
import type { ReactNode } from 'react'
import { PresenceContext } from 'motion/react'

export const Arriving = ({ children }: { children: ReactNode }) => <PresenceContext.Provider value={null}>{children}</PresenceContext.Provider>
