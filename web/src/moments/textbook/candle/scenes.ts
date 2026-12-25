// The candle's four scenes: what each one shows, what travels along its threads, and how the threads curve round the drawing.
import type { Scene } from '../scenes'
import Brightness from './Brightness'
import CupAndClimb from './CupAndClimb'
import DarkMiddle from './DarkMiddle'
import WhereItGoes from './WhereItGoes'

export const candleScenes: Record<string, Scene> = {
  'candle/s1': {
    Art: CupAndClimb,
    alt: 'A burning candle in a dark room, cut open. Air rises past its sides. Melted wax lies in a cup at the top, with the wick standing in it.',
    flows: { k1: 'energy', k2: 'oxygen', k3: 'oxygen', k4: 'energy', k5: 'water', k6: 'water', k7: 'water' },
    bends: { k1: { bend: 0.12 }, k2: { bend: 0.06 }, k3: { bend: -0.12 }, k4: { bend: 0.1, at: 0.3 }, k5: { bend: -0.1 }, k6: { bend: 0.1 }, k7: { bend: 0.22, at: 0.62 } },
  },
  'candle/s2': {
    Art: DarkMiddle,
    alt: 'A burning candle in a dark room. The middle of its flame is dark. A bent glass tube waits beside it, and a glass flask has pale vapour lying at the bottom.',
    flows: { v2: 'carbon', v3: 'water', v4: 'carbon', v5: 'carbon', v6: 'carbon', v7: 'energy' },
    bends: { v1: { bend: 0.1 }, v2: { bend: -0.06, at: 0.22 }, v3: { bend: -0.2, at: 0.5 }, v4: { at: 0.7 }, v5: { bend: -0.1, at: 0.6 }, v6: { bend: 0.06, at: 0.58 }, v7: { bend: 0.5, at: 0.4 } },
  },
  'candle/s3': {
    Art: Brightness,
    alt: 'A tall flame, close up. It is dark around the wick and brightest above, where small specks glow. A glass tube reaches into the bright part and lets out something black.',
    flows: { g2: 'carbon', g4: 'light', g5: 'energy', g6: 'energy', g7: 'carbon' },
    bends: { g1: { bend: 0.1 }, g2: { bend: -0.1 }, g5: { bend: 0.1 }, g6: { bend: -0.08, at: 0.4 } },
  },
  'candle/s4': {
    Art: WhereItGoes,
    alt: 'Two burning candles on a table in a dark room. One is under a glass jar that has gone cloudy, with a dim light behind it. A cold spoon is held over the other.',
    flows: { d1: 'oxygen', d2: 'oxygen', d3: 'oxygen', d4: 'oxygen', d5: 'oxygen', d7: 'water', d8: 'water' },
    bends: { d1: { bend: -0.1 }, d2: { bend: 0.08 }, d3: { bend: 0.1 }, d4: { bend: -0.14, at: 0.6 }, d5: { bend: 0.12 }, d6: { bend: -0.04, at: 0.42 }, d7: { bend: -0.08 } },
  },
}
