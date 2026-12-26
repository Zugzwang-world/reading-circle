// The land outside the window, all of it cloth: a sky in dyed strips, hills, and fields that are patches of one quilt.
// The graphics card draws it, so there is no picture to load and it is sharp at every size.
const CORNERS = `#version 300 es
in vec2 corner; void main() { gl_Position = vec4(corner, 0., 1.); }`

const CLOTH = `#version 300 es
precision highp float;
uniform vec2 size;        // of the window, in the page's pixels
uniform float sharp;      // the screen's own pixels in one of the page's
uniform float horizon;    // how far down the hills meet the fields, 0 to 1
uniform float travel;     // how far the train has come
uniform vec3 colours[16]; // sky 0-4, hills 5-6, fields 7-12, stitch 13, moonlight 14, sunlight 15
uniform float stars;
uniform vec2 moon, sun;
out vec4 result;

float chance(vec2 at) { return fract(sin(dot(at, vec2(41.31, 289.17))) * 24634.6345); }
float inside(float edge, float soft) { return smoothstep(soft, -soft, edge); } // 1 where edge is below 0
float sewn(float along) { return inside(abs(fract(along) - .5) - .3, .06); }   // a running stitch
float zigzag(float x) { return abs(fract(x) - .5) * 2.; }

// The pattern of one patch. at: the place in the patch, in threads. soft: one pixel in the same measure.
float pattern(vec2 at, float which, float soft) {
  float near = smoothstep(.55, .2, soft); // far away a pattern is too small to see, and is one even colour
  if (near <= 0.) return .3;
  vec2 cell = fract(at) - .5;
  float ring = length(cell), line;
  if (which < 1.) line = inside(abs(cell.y) - .2, soft);                                                    // stripes
  else if (which < 2.) line = inside(abs(ring - .3) - .07, soft) + inside(ring - .1, soft);                  // tie-dyed rings
  else if (which < 3.) line = inside(abs(abs(cell.x) + abs(cell.y) - .38) - .06, soft) + inside(abs(cell.x) + abs(cell.y) - .13, soft); // ikat diamonds
  else if (which < 4.) line = inside(ring - .16 - .2 * abs(cos(atan(cell.y, cell.x) * 2.)), soft);           // flowers of a block print
  else if (which < 5.) line = inside(abs(fract(at.y + .3 * zigzag(at.x)) - .5) - .16, soft);                 // a zigzag
  else line = .5 * inside(abs(cell.x) - .2, soft) + .5 * inside(abs(cell.y) - .2, soft);                     // checks
  return mix(.3, min(line, 1.), near);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x / sharp, size.y - gl_FragCoord.y / sharp);
  float tall = size.y, hills = horizon * tall, x = (px.x - size.x * .5) / tall;
  float up = (hills - px.y) / tall; // above the foot of the hills, in window heights
  float one = 1. / tall;            // one pixel in the same measure
  vec3 stitch = colours[13], c;

  // the sky, in five strips with a seam sewn along each
  float strip = clamp((1. - up / horizon) * 5. + .16 * sin(x * 2.4 + 1. + travel * .12) + .07 * sin(x * 6.1), 0., 4.999);
  int s = int(strip);
  c = colours[s];
  float toSeam = fract(strip) * horizon / 5.;
  if (s > 0) c = mix(c, stitch, inside(abs(toSeam - 5. * one) - .7 * one, .6 * one) * sewn(px.x / 13. + float(s) * .4) * .4);
  { // stars, tied like bandhani dots
    vec2 grid = vec2(px.x / 40. + travel * .5, up * tall / 40.), knot = floor(grid);
    vec2 place = vec2(chance(knot + 3.), chance(knot + 9.)) * .6 + .2;
    float far = length(fract(grid) - place) * 40., big = 1. + 1.5 * chance(knot + 5.);
    c = mix(c, colours[14], (inside(far - big * .6, .6) + .6 * inside(abs(far - big * 2.) - .45, .5)) * step(.52, chance(knot)) * stars * smoothstep(.12, .3, up) * .85);
  }
  for (int k = 0; k < 2; k++) { // the moon, then the sun, each in rings of stitches
    vec2 at = k == 0 ? moon : sun;
    vec3 shine = colours[14 + k];
    vec2 off = vec2(px.x - at.x * size.x, (up - at.y) * tall);
    float r = length(off), full = (k == 0 ? .055 : .085) * tall, turn = atan(off.y, off.x) / 6.28318;
    c = mix(c, shine, inside(r - full, .8));
    for (int n = 1; n < 4; n++) c = mix(c, shine, inside(abs(r - full * (1. + .34 * float(n))) - .7, .6) * sewn(turn * (16. + 8. * float(n))) * (.62 - .14 * float(n)));
  }

  // two rows of hills
  for (int n = 0; n < 2; n++) {
    float k = float(n), at = x + travel * (.05 + .07 * k) + k * 4.1;
    float top = (n == 0 ? .13 : .06) + (.045 - .018 * k) * sin(at * 2.3 + k) + .02 * sin(at * 5.3 + 1.7);
    float under = top - up;
    vec3 cloth = mix(colours[5 + n], colours[6 - n], .3 * pattern(vec2(at * 13., under * 24.), 2.5, 24. * one));
    cloth = mix(cloth, stitch, inside(abs(under - 6. * one) - .7 * one, .6 * one) * sewn(at * tall / 12.) * .5);
    c = mix(c, cloth, inside(-under, one) * step(0., up));
  }

  // the fields: patches sewn together, smaller the further away they are
  if (up < 0.) {
    float away = .3 / (.02 - up), depth = log(away) * 1.9, row = floor(depth), down = fract(depth);
    float across = x * away * 1.35 + travel * 1.1;
    float width = 1.1 * exp(row * .4), patches = across / width + chance(vec2(row, 2.)) * 7. + .09 * sin(down * 3.14159 + row * 2.);
    float patchNo = floor(patches), side = fract(patches), luck = chance(vec2(patchNo, row));
    int dye = int(luck * 5.999), over = int(mod(float(dye) + 1. + floor(chance(vec2(patchNo + 31., row)) * 4.999), 6.));
    vec2 threads = vec2(across * 2.6, depth * 5.2 / 1.9 * 1.3);
    float soft = max(fwidth(threads.x), fwidth(threads.y));
    vec3 field = mix(colours[7 + dye], colours[7 + over], .62 * pattern(threads, floor(chance(vec2(patchNo, row + 17.)) * 5.999), min(soft, 1.)));
    // the seam, and a row of stitches on both sides of it
    float acrossSeam = min(side, 1. - side) / max(fwidth(patches), 1e-4), downSeam = min(down, 1. - down) / max(fwidth(depth), 1e-4);
    float toEdge = min(acrossSeam, downSeam);
    field = mix(field, colours[6], (1. - smoothstep(.8, 2., toEdge / sharp)) * .75);
    float rows = max(inside(abs(downSeam / sharp - 6.) - .8, .6) * sewn(across * 26. / away) * step(5., acrossSeam / sharp), inside(abs(acrossSeam / sharp - 6.) - .8, .6) * sewn(depth * 7.) * step(5., downSeam / sharp));
    field = mix(field, stitch, rows * .6 * smoothstep(5., 1.5, away));
    c = mix(field, colours[5], smoothstep(4., 15., away) * .85); // the far fields go pale before the hills
  }
  c *= .97 + .06 * sin(px.x * 2.1) * sin(px.y * 2.1); // the weave
  result = vec4(c, 1.);
}`

// How sharp the land may be. A device that can't keep up while it moves gets a softer picture instead of a jerky one.
const SHARP = [1.5, 1, 0.6]
let softer = 0

export type Picture = { fit: (width: number, height: number) => void; draw: (light: number[], travel: number, horizon: number) => void; end: () => void }

/** Nothing comes back when the device can't draw it. The page is whole without the land. */
export function paintOn(canvas: HTMLCanvasElement): Picture | undefined {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) return
  const program = gl.createProgram()
  for (const [type, text] of [[gl.VERTEX_SHADER, CORNERS], [gl.FRAGMENT_SHADER, CLOTH]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return
    gl.shaderSource(shader, text)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (import.meta.env.DEV) console.warn(...(gl.getAttachedShaders(program) ?? []).map((s) => gl.getShaderInfoLog(s)))
    return
  }
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW) // one triangle larger than the window
  gl.enableVertexAttribArray(gl.getAttribLocation(program, 'corner'))
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'corner'), 2, gl.FLOAT, false, 0, 0)
  const place = (name: string) => gl.getUniformLocation(program, name)
  const [size, sharp, horizon, travel, colours, stars, moon, sun] = ['size', 'sharp', 'horizon', 'travel', 'colours', 'stars', 'moon', 'sun'].map(place)
  let shape = [0, 0], last = 0, late = 0
  return {
    fit(width, height) {
      shape = [width, height]
      const dpr = Math.min(devicePixelRatio, SHARP[softer])
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(size, width, height)
      gl.uniform1f(sharp, dpr)
    },
    draw(light, at, hills) {
      const since = performance.now() - last // a longer gap is a rest, not a late frame
      last += since
      late = since > 27 && since < 160 ? late + 1 : 0
      if (late > 4 && softer < SHARP.length - 1) {
        softer++
        late = 0
        this.fit(shape[0], shape[1])
      }
      gl.uniform1f(horizon, hills)
      gl.uniform1f(travel, at)
      gl.uniform3fv(colours, light.slice(0, 48))
      gl.uniform1f(stars, light[48])
      gl.uniform2f(moon, light[49], light[50])
      gl.uniform2f(sun, light[51], light[52])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    end: () => gl.getExtension('WEBGL_lose_context')?.loseContext(), // a browser keeps only a few of these at a time
  }
}
