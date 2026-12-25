import { homeComing } from './home-coming.js'
import type { StoryText } from './types.js'

export * from './types.js'

export const stories: Record<string, StoryText> = {
  [homeComing.id]: homeComing,
}

export const defaultStoryId = homeComing.id

export function getStory(id: string): StoryText | undefined {
  return Object.hasOwn(stories, id) ? stories[id] : undefined
}
