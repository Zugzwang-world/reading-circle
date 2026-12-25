// The drawn scenes, by book and section. A textbook section without one gets the same threads on plain cloth.
import type { ComponentType } from 'react'
import LeafSlice from './LeafSlice'
import Chloroplast from './Chloroplast'
import LeafAndWorld from './LeafAndWorld'
import { candleScenes } from './candle/scenes'

// What moves along a thread. A thread with no flow says where something is, so nothing moves on it.
// 'split' is water on the way in and oxygen on the way out.
export type Flow = 'light' | 'water' | 'split' | 'carbon' | 'oxygen' | 'energy' | 'sugar'
export type Scene = {
  Art?: ComponentType
  alt: string
  flows: Record<string, Flow>
  bends: Record<string, { bend?: number; at?: number }> // at: where along the thread its verb sits, 0 to 1
}

const scenes: Record<string, Scene> = {
  ...candleScenes,
  'leaf/s1': {
    Art: LeafSlice,
    alt: 'A leaf cut open. The sun is above it, a stem runs down to roots in the soil, and one small opening faces the air below.',
    flows: { n1: 'light', n4: 'carbon', n5: 'carbon', n6: 'water', n7: 'water', n8: 'water' },
    bends: { n1: { bend: 0.1 }, n3: { bend: -0.12 }, n5: { bend: -0.12 }, n6: { bend: 0.16 }, n8: { bend: 0.14 } },
  },
  'leaf/s2': {
    Art: Chloroplast,
    alt: 'Inside a chloroplast. Stacks of flat discs sit near the top, under the sun. A wheel, the Calvin cycle, turns in the fluid below.',
    flows: { t1: 'light', t2: 'split', t3: 'energy', t5: 'energy', t6: 'carbon', t7: 'sugar' },
    bends: { t2: { bend: -0.95 }, t3: { bend: -0.2 }, t4: { bend: 0.1 }, t5: { at: 0.4 }, t6: { bend: 0.05, at: 0.42 }, t7: { bend: 0.12 }, t8: { at: 0.42 } },
  },
  'leaf/s3': {
    Art: LeafAndWorld,
    alt: 'A plant with a large leaf, and a potato under the soil. A person and a cow stand beside it.',
    flows: { w1: 'oxygen', w2: 'oxygen', w3: 'oxygen', w4: 'carbon', w5: 'carbon', w6: 'energy', w7: 'sugar', w8: 'sugar', w9: 'sugar' },
    bends: { w2: { bend: -0.15, at: 0.55 }, w3: { bend: -0.14, at: 0.36 }, w4: { bend: 0.22, at: 0.62 }, w5: { bend: -0.14 }, w6: { bend: 0.1, at: 0.45 }, w7: { bend: -0.12, at: 0.62 }, w8: { bend: -0.05, at: 0.6 }, w9: { bend: -0.2 } },
  },
}
const plain: Scene = { alt: 'A map of this section, stitched on plain cloth.', flows: {}, bends: {} }
export const sceneFor = (bookId: string, sectionId: string): Scene => scenes[`${bookId}/${sectionId}`] ?? plain
