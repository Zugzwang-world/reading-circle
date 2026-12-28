// The land outside the train, all of it cloth: a tie-dyed sky, hills of ikat, and fields that are patches of a quilt, sewn
// together with running stitches. One picture drawn by the graphics card, sharp at any size and with nothing to load.
import type { Light } from './light'

const vert = `#version 300 es
in vec2 p; out vec2 v; void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`

const frag = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec2 uSize;            // in css pixels
uniform float uHor, uCam, uZoom, uT, uStar, uOpen, uSeam;
uniform vec3 uSky[6], uHill[3], uCloth[8], uStitch, uDisc, uBank;
uniform vec4 uSun;
float h1(float n) { return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
float h2(vec2 q) { return fract(sin(dot(q, vec2(127.1, 311.7))) * 43758.5453); }
// A crisp edge at any distance: 1 where d < 0.
float cut(float d, float w) { return 1. - smoothstep(-w, w, d); }
float tri(float x) { return abs(fract(x) - .5) * 2.; }

// The cloths. q: place in the patch in threads, k: which cloth, w: how large one pixel is in the same measure.
float motif(vec2 q, float k, float w) {
  float far = smoothstep(.9, .34, w);       // too small to see: it turns into its own average
  if (far <= 0.) return .22;
  float m;
  if (k < 1.) m = cut(abs(fract(q.y * .5) - .5) - .13, w * .5);                                                        // stripes
  else if (k < 2.) { float a = cut(abs(fract(q.x * .42) - .5) - .16, w * .42), b = cut(abs(fract(q.y * .42) - .5) - .16, w * .42); m = a * .55 + b * .55; } // checks
  else if (k < 3.) { vec2 c = fract(q * .5) - .5; float r = length(c); m = cut(abs(r - .25) - .07, w * .5) + cut(r - .07, w * .5); }  // tie-dye rings
  else if (k < 4.) { vec2 c = abs(fract(q * vec2(.3, .36)) - .5); float d = c.x + c.y; d += .03 * tri(q.y * 2.); m = cut(abs(d - .36) - .06, w * .36) + cut(d - .13, w * .36); } // ikat
  else if (k < 5.) { vec2 c = fract(q * .4) - .5; float a = atan(c.y, c.x), r = length(c); m = cut(r - .3 * abs(cos(a * 2.)) - .06, w * .4); }          // flowers
  else if (k < 6.) { vec2 g = q * .34; vec2 c = fract(g) - .5; float s = max(abs(c.x), abs(c.y)), d = (abs(c.x) + abs(c.y)) * .72; m = cut(abs(max(s, d) - .3) - .045, w * .34) + cut(min(s, d) - .12, w * .34); } // block print
  else m = cut(abs(fract(q.y * .3 + .12 * tri(q.x * .3)) - .5) - .12, w * .3);                                          // zigzag
  return mix(.22, clamp(m, 0., 1.), far);
}
float dash(float along, float w) { return cut(abs(fract(along) - .5) - .3, w); }

void main() {
  vec2 px = v * uSize; px.y = uSize.y - px.y;               // from the top, in css pixels
  float H = uSize.y, hor = uHor * H;
  vec2 c = vec2((px.x - uSize.x * .5) / uZoom, 0.);
  vec3 col;
  float weave = .5 + .25 * sin(px.x * 3.1416 * .66) * sin(px.y * 3.1416 * .66);
  // ---- sky
  float sy = (hor - px.y) / H;                              // screens above the horizon
  float bend = .012 * sin(px.x / H * 2.3 + 1.) + .006 * sin(px.x / H * 5.1);
  float s = clamp((sy / uZoom + bend) / .92, 0., 1.);
  float f = (1. - pow(s, .8)) * 5.6; int i = int(clamp(floor(f), 0., 5.)), j = int(clamp(floor(f) + 1., 0., 5.));
  col = mix(uSky[i], uSky[j], smoothstep(1. - fwidth(f) * 1.2, 1., fract(f)));
  // running stitches along the seams of the sky
  { float e = abs(fract(f + .5) - .5); float ln = cut(e - .9 / H / .15, .7 / H / .15); col = mix(col, mix(uSky[j], uStitch, .55), ln * dash(px.x / 13. + float(i) * .37, .08) * .5); }
  // tied dots for stars
  { vec2 g = vec2(px.x / uZoom + uCam * 7., sy * H / uZoom) / 46.; vec2 id = floor(g); float r = h2(id); vec2 at = vec2(h2(id + 7.), h2(id + 13.)) * .56 + .22; float d = length(fract(g) - at) * 46.;
    float tw = .72 + .28 * sin(uT * (.6 + r) + r * 40.); float z = 1.1 + 2.1 * h2(id + 3.);
    float calm = uSize.x > uSize.y ? smoothstep(.40, .52, px.x / uSize.x) + smoothstep(.09, .03, px.y / uSize.y) : smoothstep(.07, .02, px.y / uSize.y) + smoothstep(.40, .5, px.y / uSize.y);   // few stars behind the words
    float dot = cut(d - z * .55, .7) + .75 * cut(abs(d - z * 1.9) - .5, .6);
    col = mix(col, uDisc, dot * step(.5, r) * mix(.16, 1., clamp(calm, 0., 1.)) * uStar * tw * smoothstep(.02, .2, sy)); }
  // the moon or the sun: a disc with a ring of kantha stitches
  { vec2 q = vec2(px.x - uSun.x * uSize.x, px.y - (hor - uSun.y * H * uZoom)); float r = length(q), R = uSun.z * H; float w = 1.;
    col = mix(col, uDisc, cut(r - R, w) * uSun.w);
    for (int n = 0; n < 4; n++) { float rr = R * (1.28 + float(n) * .3); float a = atan(q.y, q.x) * (18. + float(n) * 6.) / 6.2832 * 2. + uT * (.05 + .02 * float(n)); col = mix(col, uDisc, cut(abs(r - rr) - 1.1, .8) * dash(a, .04) * (.62 - .13 * float(n)) * uSun.w); } }
  // ---- hills of ikat, two rows
  for (int n = 0; n < 2; n++) {
    float par = n == 0 ? .05 : .11, x = c.x / H + uCam * par + float(n) * 3.7;
    float top = (n == 0 ? .115 : .062) + (n == 0 ? .05 : .03) * sin(x * 2.1 + float(n)) + .026 * sin(x * 4.7 + 1.3) + .006 * (tri(x * 30.) - .5);
    float yy = sy / uZoom, d = (yy - top);
    float m = cut(d, 1. / H) * step(0., sy);
    vec3 hc = uHill[n]; vec2 q = vec2(x * 46., (top - yy) * 90.); float w = 90. / H / uZoom;
    float ik = motif(q * vec2(1., 1.3), 3.5, w);
    hc = mix(hc, uHill[2 - n], ik * .5);
    hc = mix(hc, uStitch, cut(abs(d + .011) - .0014, .8 / H) * dash(x * 40., .1) * .55);
    col = mix(col, hc, m);
  }
  // ---- the quilt of fields
  if (px.y > hor) {
    float d = (px.y - hor) / H / uZoom;                     // screens below the horizon
    float z = .34 / (d + .012);                             // how far away
    float X = c.x / H * z * 1.5 + uCam * 1.55;
    float lz = log(z) * 1.75, row = floor(lz), fy = fract(lz);
    float wide = 1.15 * exp(row / 1.75 * .72), xs = X / wide + h1(row) * 9. + .10 * sin(fy * 3.14159 + row);
    float cell = floor(xs), fx = fract(xs); float r = h2(vec2(cell, row)), r2 = h2(vec2(cell + 40., row + 9.));
    float ci = floor(r * 7.99);
    vec3 base = uCloth[int(ci)], over = uCloth[int(mod(ci + 1. + floor(r2 * 5.99), 8.))];
    // The pattern lies flat on the ground: it is measured in ground units, so it runs away with the field.
    float zz = exp((row + fy) / 1.75); vec2 q = vec2(X * 7.2, log(zz) * 1.75 * 9. ); float w = max(fwidth(q.x), fwidth(q.y)); w = min(w, 2.);
    float m = motif(q, floor(r2 * 6.99), w * .8);
    col = mix(base, over, m * .72);
    col *= .93 + .12 * h2(vec2(cell, row + 77.));
    // seams, sewn
    float px1 = fwidth(xs), py1 = fwidth(lz); px1 = min(px1, .2); py1 = min(py1, .2);
    float ex = min(fx, 1. - fx) / px1, ey = min(fy, 1. - fy) / py1;
    float seam = 1. - smoothstep(.6, 1.8, min(ex, ey)); col = mix(col, uHill[2], seam * .7);
    float inx = abs(ex - 6.) - 1.0, iny = abs(ey - 6.) - 1.0;
    float st = max(cut(inx, .7) * dash(lz * 11., .12) * step(5., ey), cut(iny, .7) * dash(X * 4.2 / max(1., wide * .55), .12) * step(5., ex));
    col = mix(col, uStitch, st * .75 * smoothstep(1.4, .5, z * .16));
    // haze towards the hills
    col = mix(col, uHill[1], smoothstep(5., 26., z) * .8);
  }
  // ---- the bank the line runs on
  { float d = (px.y - uSeam * H); float edge = 3. * sin(px.x * .011 + uCam * 9.) + 2. * sin(px.x * .031 + uCam * 23.);
    float m = cut(-(d - 10. * uZoom - edge), 1.); vec3 b = uBank; float x = px.x + uCam * 640. * uZoom;
    b = mix(b, uStitch, cut(abs(d - 24. * uZoom - edge) - .9, .7) * dash(x / 17., .07) * .5);
    b = mix(b, uHill[1], motif(vec2(x, d) / 9., 2.5, .11) * .22 * smoothstep(30., 90., d));
    col = mix(col, b, m * step(.001, uSeam)); }
  col *= .965 + .07 * weave;
  // ---- before the thread has passed, the land is still folded: plain dark cloth
  if (uOpen < 1.) {
    float x = px.x / uSize.x, y = (px.y - uSeam * H) / H;
    float e = uOpen * 1.5 - .25 - abs(y) * .42 + .010 * tri(px.y / 22.) ;
    float m = cut(x - e, 1.2 / uSize.x);
    vec3 dark = vec3(.031, .036, .098) * (.9 + .25 * weave);
    dark = mix(dark, uStitch, cut(abs(x - e - 9. / uSize.x) - 1. / uSize.x, .8 / uSize.x) * dash(px.y / 15., .08) * .5 * step(.02, uOpen));
    col = mix(dark, col, m);
  }
  o = vec4(col, 1.);
}`

export interface View { cam: number; horizon: number; zoom: number; t: number; open: number; seam: number }
export class Land {
  private gl: WebGL2RenderingContext; private at: Record<string, WebGLUniformLocation | null> = {}
  W = 1; H = 1; sharp = 1
  constructor(readonly canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })
    if (!gl) throw new Error('No WebGL')
    this.gl = gl
    const build = (type: number, text: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader'); return s }
    const p = gl.createProgram()!; gl.attachShader(p, build(gl.VERTEX_SHADER, vert)); gl.attachShader(p, build(gl.FRAGMENT_SHADER, frag)); gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'link')
    gl.useProgram(p)
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const a = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['uSize', 'uHor', 'uCam', 'uZoom', 'uT', 'uStar', 'uOpen', 'uSeam', 'uSky', 'uHill', 'uCloth', 'uStitch', 'uDisc', 'uBank', 'uSun']) this.at[n] = gl.getUniformLocation(p, n)
  }
  size(W: number, H: number, dpr: number) { this.W = W; this.H = H; const k = Math.min(dpr, 2) * this.sharp; this.canvas.width = Math.round(W * k); this.canvas.height = Math.round(H * k); this.gl.viewport(0, 0, this.canvas.width, this.canvas.height) }
  draw(v: View, l: Light) {
    const { gl, at } = this
    gl.uniform2f(at.uSize, this.W, this.H); gl.uniform1f(at.uHor, v.horizon); gl.uniform1f(at.uCam, v.cam); gl.uniform1f(at.uZoom, v.zoom); gl.uniform1f(at.uT, v.t); gl.uniform1f(at.uStar, l.star); gl.uniform1f(at.uOpen, v.open); gl.uniform1f(at.uSeam, v.seam)
    gl.uniform3fv(at.uSky, l.sky.flat()); gl.uniform3fv(at.uHill, l.hill.flat()); gl.uniform3fv(at.uCloth, l.cloth.flat()); gl.uniform3fv(at.uStitch, l.stitch); gl.uniform3fv(at.uDisc, l.disc); gl.uniform3fv(at.uBank, l.bank); gl.uniform4fv(at.uSun, l.sun)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
