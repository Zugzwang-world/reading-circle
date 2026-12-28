// The light of the journey, from the first night to the morning at the last stop. Six colours of sky, three of hill, eight cloths for the fields.
type RGB = [number, number, number]
const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB
export interface Light { sky: RGB[]; hill: RGB[]; cloth: RGB[]; stitch: RGB; line: RGB; star: number; sun: [number, number, number, number]; disc: RGB; bank: RGB }
const make = (sky: string[], hill: string[], cloth: string[], stitch: string, line: string, star: number, sun: Light['sun'], disc: string, bank: string): Light =>
  ({ sky: sky.map(hex), hill: hill.map(hex), cloth: cloth.map(hex), stitch: hex(stitch), line: hex(line), star, sun, disc: hex(disc), bank: hex(bank) })
// sun: x (0 to 1 across), height above the horizon in screens, radius in screens, how much of it shows
export const lights: Light[] = [
  /* 0 night */ make(['#0c0f2c', '#10143a', '#161b4c', '#1f2563', '#2d2f74', '#45397c'], ['#1c2259', '#252c6d', '#141843'], ['#26307f', '#7a2348', '#1b5560', '#4a2f7c', '#2f6350', '#8f3840', '#2a409c', '#a96d22'], '#c9bfa8', '#f2b01e', 1, [0.8, 0.3, 0.06, 1], '#f4e7c4', '#10132f'),
  /* 1 late night, cooler and emptier */ make(['#080a20', '#0b0e2a', '#101536', '#161c46', '#1d2654', '#293463'], ['#141a45', '#1b2354', '#0e1230'], ['#171d50', '#351a3a', '#143543', '#2a2150', '#1c3a3b', '#4a232f', '#1a2762', '#54391f'], '#8f8c93', '#f2b01e', 0.75, [0.86, 0.45, 0.05, 1], '#dcd8cc', '#0b0e24'),
  /* 2 the lamp: a warm deep red evening for the theatre */ make(['#2a0f28', '#3b1230', '#571a38', '#7a2740', '#a63e43', '#d0633f'], ['#3f1733', '#55203c', '#2a0f28'], ['#5a1f3e', '#8f2f39', '#33234f', '#a8562a', '#4a1c36', '#74303f', '#27305f', '#c07a25'], '#f3d9b0', '#f2b01e', 0.25, [0.5, 0.05, 0.15, 1], '#f6c04a', '#260d22'),
  /* 3 first light */ make(['#2c2a63', '#58407a', '#94557f', '#cd7178', '#ee9a6d', '#f9c983'], ['#5b4079', '#7a4d80', '#3d3268'], ['#3b3f86', '#a24159', '#2f6c72', '#7a4a86', '#c26a45', '#4f7a5a', '#b34f63', '#e0a03a'], '#fff1d8', '#f2b01e', 0.12, [0.68, 0.03, 0.13, 1], '#ffe29a', '#2d2a5c'),
  /* 4 morning */ make(['#8cc7cf', '#a9d6d2', '#c6e2d2', '#e0ebcf', '#f3eecb', '#fbe9bd'], ['#5c9aa0', '#7bb0a9', '#3f7f8a'], ['#2f7f86', '#d2584f', '#3a4b9c', '#e9a52b', '#4f8f57', '#cf4a78', '#7b5aa5', '#f0dfb8'], '#fffaf0', '#e29a10', 0, [0.76, 0.24, 0.075, 1], '#fff6d6', '#245b66'),
]
const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB
export function lightAt(at: number): Light {
  const i = Math.min(lights.length - 2, Math.max(0, Math.floor(at))), t = Math.min(1, Math.max(0, at - i)), a = lights[i], b = lights[i + 1]
  const all = (k: 'sky' | 'hill' | 'cloth') => a[k].map((c, n) => mix(c, b[k][n], t))
  return { sky: all('sky'), hill: all('hill'), cloth: all('cloth'), stitch: mix(a.stitch, b.stitch, t), line: mix(a.line, b.line, t), star: a.star + (b.star - a.star) * t, sun: a.sun.map((v, n) => v + (b.sun[n] - v) * t) as Light['sun'], disc: mix(a.disc, b.disc, t), bank: mix(a.bank, b.bank, t) }
}
export const css = (c: RGB) => `rgb(${c.map((v) => Math.round(v * 255)).join(' ')})`
