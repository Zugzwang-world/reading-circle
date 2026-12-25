// The lamp behind the cloth: what the written words say about the hour, the weather and the temper of things.
export type Light = 'lamp' | 'morning' | 'noon' | 'evening' | 'night' | 'rain' | 'fever' | 'fire' | 'soft' | 'storm' | 'strange'

// The first line that fits wins, so weather and illness come before the plain time of day.
const words: [Light, RegExp][] = [
  ['rain', /\b(rain\w*|storm\w*|drenched|downpour|thunder)\b|बारिश|बरस/i],
  ['fever', /\b(fever\w*|delirious|burning|shiver\w*)\b|बुख़ार|बुखार/i],
  ['night', /\b(night|midnight|moon\w*|stars?|starlit|dark|darkness)\b|रात|चाँद|अँधेरा|अंधेरा/i],
  ['fire', /\b(fire|firelight|flames?|embers|hearth)\b|आग/i],
  ['lamp', /\b(lamp\w*|candle\w*|lantern)\b|दीया|दीपक|लालटेन|चिराग़/i],
  ['evening', /\b(evening|sunset|dusk|twilight)\b|शाम|साँझ/i],
  ['morning', /\b(morning|dawn|sunrise|daybreak)\b|सुबह|सवेर/i],
  ['noon', /\b(noon|midday|sun|sunlight|sunshine|daylight)\b|दोपहर|धूप|सूरज/i],
]
export const lightIn = (text: string): Light | undefined => words.find(([, w]) => w.test(text))?.[0]
