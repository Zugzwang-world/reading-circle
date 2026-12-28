// The stops of the ride, in order. Each scene is one file; this list says where the camera, the light and the train are.
import { createElement, lazy, Suspense, type ComponentType } from 'react'
import type { SceneDef, Shot } from '../play/Journey'
import { OPEN } from '../data/open'
import { ROLL, SPEED } from './tunnel-roll'
import Start from './Start'

const later = (get: () => Promise<{ default: ComponentType }>): ComponentType => { const C = lazy(get); return () => createElement(Suspense, { fallback: null }, createElement(C)) }
const shot = (cam: number, light: number, wide: Partial<Shot>, tall: Partial<Shot> = {}) => (w: boolean): Shot => ({ cam, light, horizon: 0.66, seam: 0.88, train: 0.6, size: 1, roll: 5, speed: 0.08, ...wide, ...(w ? {} : tall) })

/** The two new features can be left out until they have run on Sarvam (data/open.ts). */
const here = (s: SceneDef) => !(s.id === 'voice' || s.id === 'host') || OPEN[s.id] !== 'away'

export const scenes: SceneDef[] = ([
  { id: 'start', dur: 17, tone: 'night', board: ['पहला पन्ना', 'First page', 'প্রথম পাতা'], C: Start, shot: shot(0.5, 0, { train: 0.6, roll: 15, speed: 0.07 }, { train: 0.74 }) },
  { id: 'life', noBoard: true, dur: 13, tone: 'night', board: ['पन्ना 12', 'Page 12', 'ಪುಟ 12'], C: later(() => import('./Life')), shot: shot(4.5, 0.8, { train: -0.25 }) },
  { id: 'readers', noBoard: true, dur: 10, tone: 'night', board: ['पाठक', 'Readers', 'વાચકો'], C: later(() => import('./Readers')), shot: shot(8, 1, { train: 2.4 }, { train: 5.5 }) },
  { id: 'question', dur: 9, alive: true, tone: 'night', board: ['सवाल', 'The question', 'கேள்வி'], C: later(() => import('./Question')), shot: shot(11.5, 1.45, { train: 0.52 }) },
  { id: 'steps', dur: 17, alive: true, tone: 'night', board: ['पाँच कदम', 'Five steps', 'ఐదు అడుగులు'], C: later(() => import('./Steps')), shot: shot(15, 2, { train: 0.64 }) },
  { id: 'opens', noBoard: true, dur: 14, alive: true, tone: 'night', board: ['किताबें', 'What opens', 'പുസ്തകങ്ങൾ'], C: later(() => import('./Opens')), shot: shot(18.5, 2.3, { train: 2.4 }, { train: -0.25 }) },
  { id: 'circle', noBoard: true, dur: 12, alive: true, tone: 'night', board: ['साथ पढ़ें', 'Read with friends', 'একসঙ্গে পড়ি'], C: later(() => import('./Circle')), shot: shot(21.5, 2.38, { train: -0.25 }) },
  { id: 'voice', noBoard: true, dur: 17, alive: true, tone: 'night', board: ['अपनी आवाज़', 'Your own voice', 'உங்கள் குரல்'], C: later(() => import('./Voice')), shot: shot(25, 2.5, { train: -0.25 }) },
  { id: 'host', noBoard: true, dur: 21.5, alive: true, tone: 'night', board: ['बातचीत', 'The host', 'আড্ডা'], C: later(() => import('./Host')), shot: shot(28.5, 2.6, { train: -0.25 }) },
  { id: 'models', noBoard: true, dur: 15, alive: true, tone: 'night', board: ['जंक्शन', 'Sarvam Junction', 'ਜੰਕਸ਼ਨ'], C: later(() => import('./Models')), shot: shot(32, 2.7, { train: -0.25 }) },
  { id: 'signal', noBoard: true, dur: 14, tone: 'night', board: ['सिग्नल', 'The signal', 'ସିଗନାଲ'], C: later(() => import('./Signal')), shot: shot(35.5, 2.9, { train: -0.25 }) },
  { id: 'tunnel', noBoard: true, dur: 13.5, alive: true, tone: 'night', board: ['सुरंग', 'No signal', 'સુરંગ'], C: later(() => import('./Tunnel')), shot: shot(39, 2.95, { train: -0.25, roll: ROLL, speed: SPEED }) },
  { id: 'stall', noBoard: true, dur: 6, alive: true, tone: 'night', board: ['किताबों की दुकान', 'Bookstall', 'पुस्तकांचे दुकान'], C: later(() => import('./Stall')), shot: shot(45, 3, { train: -0.25 }) },
  { id: 'last', noBoard: true, dur: 12, alive: true, tone: 'day', board: ['आख़िरी पन्ना', 'Last page', 'শেষ পাতা'], C: later(() => import('./Last')), shot: shot(49, 4, { train: 0.56 }) },
  { id: 'end', noBoard: true, dur: 6, tone: 'day', board: ['आपकी किताब', 'Your book', 'আপনার বই'], C: later(() => import('./End')), shot: shot(52.5, 4, { train: 0.78, roll: 6 }, { train: 0.8 }) },
] as SceneDef[]).filter(here)
