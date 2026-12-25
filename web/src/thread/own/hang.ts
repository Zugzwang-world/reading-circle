// The finished cloth hanging from its rod. The picture is stretched over a fine net, folded by its own weight,
// and lit from the left. A few springs move it, and it stops drawing as soon as it hangs still.
const COLUMNS = 72, ROWS = 40

const VERTEX = `
attribute vec2 uv; uniform vec2 size; uniform float pad, loose, sway, breeze, t; uniform vec3 poke;
varying vec2 at; varying float light;
float depth(vec2 p) {
  float hang = .34 + .66 * p.y;
  float folds = sin(p.x * 16.5 + sin(p.y * 2.1 + .6) * .8 + .4) * .62 + sin(p.x * 29. - p.y * 1.7 + 1.9) * .2;
  float wind = breeze * p.y * (sin(p.x * 3.4 - p.y * 3. + t * 2.1) + .4 * sin(p.x * 7. + t * 3.3));
  vec2 d = p - poke.xy; d.y *= size.y / size.x;
  return size.x * (loose * hang * folds * .036 + wind * .02 - poke.z * .07 * exp(-dot(d, d) * 26.));
}
void main() {
  float z = depth(uv), e = .006;
  float across = (depth(uv + vec2(e, 0.)) - depth(uv - vec2(e, 0.))) / (2. * e * size.x);
  float down = (depth(uv + vec2(0., e)) - depth(uv - vec2(0., e))) / (2. * e * size.y);
  light = 1. - across * .36 + down * .3 + z / size.x * 2.2;
  float x = (uv.x - .5) * size.x * (1. - .035 * loose * (.35 + .65 * uv.y)) + sway * pow(uv.y, 1.6) + sway * .12 * sin(uv.y * 5.);
  float y = uv.y * size.y * (1. + (loose - 1.) * .018) + z * .3 * uv.y;
  float near = 1. + z * .0009;
  gl_Position = vec4(x * near / (size.x * .5 + pad), 1. - 2. * (y + pad) / (size.y + 2. * pad), 0., 1.);
  at = uv;
}`
const FRAGMENT = `
precision highp float; varying vec2 at; varying float light; uniform sampler2D cloth; uniform float loose;
void main() { vec4 c = texture2D(cloth, at); gl_FragColor = vec4(c.rgb * mix(1., clamp(light, .5, 1.28), min(1., loose)), c.a); }`

export type Hanging = { push: (sideways: number) => void; touch: (u: number, v: number, speed: number) => void; stop: () => void }

/** Returns nothing when the browser cannot draw it; the flat cloth is then left as it is. */
export function hang(canvas: HTMLCanvasElement, picture: HTMLCanvasElement, w: number, h: number, pad: number, still: boolean, ratio = Math.min(devicePixelRatio || 1, 2)): Hanging | undefined {
  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: still })
  if (!gl) return
  canvas.width = Math.round((w + pad * 2) * ratio); canvas.height = Math.round((h + pad * 2) * ratio)
  gl.viewport(0, 0, canvas.width, canvas.height)
  const program = gl.createProgram()!
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, code); gl.compileShader(shader); gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
  gl.useProgram(program)

  const net: number[] = []
  const corner = (c: number, r: number) => net.push(c / COLUMNS, r / ROWS)
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLUMNS; c++) { corner(c, r); corner(c + 1, r); corner(c, r + 1); corner(c, r + 1); corner(c + 1, r); corner(c + 1, r + 1) }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(net), gl.STATIC_DRAW)
  const uv = gl.getAttribLocation(program, 'uv')
  gl.enableVertexAttribArray(uv); gl.vertexAttribPointer(uv, 2, gl.FLOAT, false, 0, 0)
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture)
  for (const [name, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, name, value)
  const place = (name: string) => gl.getUniformLocation(program, name)
  const at = { loose: place('loose'), sway: place('sway'), breeze: place('breeze'), t: place('t'), poke: place('poke') }
  gl.uniform2f(place('size'), w, h); gl.uniform1f(place('pad'), pad)
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  // loose: 0 is flat on the loom, 1 is hanging. Each value has its own speed, so it can overshoot and settle.
  const s = { loose: still ? 1 : 0, looseBy: 0, sway: 0, swayBy: still ? 0 : 62, breeze: still ? 0 : 1, poke: 0, pokeBy: 0, u: 0.5, v: 0.5, t: 0 }
  let frame = 0, last = 0
  const draw = () => {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    gl.uniform1f(at.loose, s.loose); gl.uniform1f(at.sway, s.sway); gl.uniform1f(at.breeze, s.breeze); gl.uniform1f(at.t, s.t); gl.uniform3f(at.poke, s.u, s.v, s.poke)
    gl.drawArrays(gl.TRIANGLES, 0, net.length / 2)
  }
  const step = (now: number) => {
    const dt = Math.min(0.032, last ? (now - last) / 1000 : 0.016)
    last = now; s.t += dt
    s.looseBy += ((1 - s.loose) * 34 - s.looseBy * 4.6) * dt; s.loose += s.looseBy * dt
    s.swayBy += (-s.sway * 13 - s.swayBy * 1.25) * dt; s.sway += s.swayBy * dt
    s.pokeBy += (-s.poke * 60 - s.pokeBy * 7) * dt; s.poke += s.pokeBy * dt
    s.breeze *= Math.exp(-dt * 0.42)
    draw()
    const moving = Math.abs(s.looseBy) + Math.abs(1 - s.loose) + Math.abs(s.sway) * 0.1 + Math.abs(s.swayBy) * 0.05 + s.breeze + Math.abs(s.poke) > 0.05
    if (moving) frame = requestAnimationFrame(step)
    else { frame = 0; last = 0 }
  }
  const wake = () => { if (!frame && !still) { last = 0; frame = requestAnimationFrame(step) } }
  draw()
  wake()
  const within = (v: number, most: number) => Math.max(-most, Math.min(most, v))
  return {
    push: (sideways) => { s.swayBy = within(s.swayBy + sideways, 150); s.breeze = Math.min(1, s.breeze + Math.abs(sideways) * 0.004); wake() },
    touch: (u, v, speed) => { s.u = u; s.v = v; s.pokeBy = within(s.pokeBy + 1.2 + speed * 0.3, 7); wake() },
    stop: () => { cancelAnimationFrame(frame); gl.getExtension('WEBGL_lose_context')?.loseContext() },
  }
}
