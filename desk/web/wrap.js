// One picture in its frame: an SVG with the picture inside, drawn at exactly the
// window's size. #fit fills the window unless that would crop too much, then the dark
// mat; #dark and #sand are always on a mat. A screen taller than it is wide gets the
// part of the picture with the most to see in it. The same frame as the built-in works.
'use strict'
const Wrap = (() => {
  // How much may be cut off to fill the window: at the sides, and above and below.
  // Less of a picture with people or things in it, as that's where heads are
  const SIDES = .33, ENDS = .33, ENDS_CLOSE = .25
  const CLOSE = new Set(['portraits', 'people-and-daily-life', 'religious', 'history-and-legends', 'animals', 'still-life-and-flowers', 'violence', 'nudes-and-erotic-art'])
  const PHONE = .5 // the shape of a phone's screen, width over height
  const hue = (r, g, b) => { const h = Math.max(r, g, b), l = Math.min(r, g, b), d = h - l; if (!d) return [0, 0]
    const at = h === r ? ((g - b) / d + 6) % 6 : h === g ? (b - r) / d + 2 : (r - g) / d + 4, light = (h + l) / 2
    return [at * 60, d / (1 - Math.abs(2 * light - 1))] }
  function colours(bitmap) { // a beige tinted by the picture, and whether names read on it as on light
    const c = document.createElement('canvas'); c.width = 48; c.height = 48
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bitmap, 0, 0, 48, 48)
    const p = g.getImageData(0, 0, 48, 48).data, sum = [0, 0, 0]; let lum = 0
    const line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
    for (let i = 0; i < p.length; i += 4) { for (let k = 0; k < 3; k++) sum[k] += p[i + k]; lum += .2126 * line(p[i]) + .7152 * line(p[i + 1]) + .0722 * line(p[i + 2]) }
    const n = p.length / 4, [h, s] = hue(...[196, 172, 136].map((b, k) => (.62 * b + .38 * sum[k] / n) / 255))
    const mat = l => 'hsl(' + Math.min(36, Math.max(20, h - 6)).toFixed(1) + ' ' + (Math.min(.24, Math.max(.11, s * .75)) * 100).toFixed(1) + '% ' + l + '%)'
    return { dark: mat(17), sand: mat(57), over: lum / n > .18 ? 'light' : 'dark' }
  }
  // Where to cut: 0 is the left or top edge, 1 the right or bottom. The part with the
  // most detail, but rather near the middle
  function focus(bitmap, close) {
    const r = bitmap.width / bitmap.height, H = 64, W = Math.round(H * r), c = document.createElement('canvas'); c.width = W; c.height = H
    const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(bitmap, 0, 0, W, H)
    const p = g.getImageData(0, 0, W, H).data, at = (x, y, k) => p[(y * W + x) * 4 + k]
    const cols = new Array(W).fill(0), rows = new Array(H).fill(0)
    for (let y = 2; y < H - 3; y++) for (let x = 2; x < W - 3; x++) { // not the very edge: scans have borders
      let d = 0; for (let k = 0; k < 3; k++) d += Math.abs(at(x + 1, y, k) - at(x, y, k)) + Math.abs(at(x, y + 1, k) - at(x, y, k))
      d = Math.min(d, 160); cols[x] += d; rows[y] += d
    }
    const best = (list, part) => { const n = list.length, w = Math.max(1, Math.round(n * part)), room = n - w; if (room < 1) return .5
      const all = list.reduce((a, b) => a + b, 0) || 1; let top = -1, spot = .5
      for (let i = 0; i <= room; i++) { const f = i / room, score = list.slice(i, i + w).reduce((a, b) => a + b, 0) / all / part - .35 * (2 * f - 1) ** 2; if (score > top) { top = score; spot = f } }
      return spot }
    const down = best(rows, .72), mid = close ? .3 : .55 // up and down: mostly a fixed place, a little of the detail
    return { fx: best(cols, PHONE / r), fy: .7 * mid + .3 * down }
  }
  const text = blob => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(r.result.slice(r.result.indexOf(',') + 1)); r.onerror = () => no(r.error); r.readAsDataURL(blob) })
  async function wrap(work, blob, bitmap) {
    const r = bitmap.width / bitmap.height, made = colours(bitmap), close = CLOSE.has(work.type)
    const lo = r * (1 - SIDES), hi = r / (1 - (close ? ENDS_CLOSE : ENDS)), { fx, fy } = focus(bitmap, close)
    const k = v => Math.round(v * 10000) + '/10000'
    const head = '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><style>' +
'svg{--r:' + r.toFixed(5) + ';--mat:' + made.dark + ';--deep:.55;--lit:.10;' +
'--aw:calc(100vw - 48px);--ah:calc(100vh - 122px);--l:24px;' +
'--w:min(var(--aw),calc(var(--ah)*var(--r)));--h:calc(var(--w)/var(--r));' +
'--x:max(var(--l),calc((100vw - var(--w))/2));--y:calc(58px + (var(--ah) - var(--h))/2)}' +
'@media (min-aspect-ratio:1/1){svg{--l:290px;--aw:calc(100vw - 314px)}}' +
'#bg{width:100%;height:100%;fill:var(--mat)}' +
'.at{x:var(--x);y:var(--y);width:var(--w);height:var(--h)}' +
'#s1{fill:#000;opacity:var(--deep);filter:url(#soft);transform:translateY(7px)}' +
'#cut{x:calc(var(--x) - 5px);y:calc(var(--y) - 5px);width:calc(var(--w) + 10px);height:calc(var(--h) + 10px);fill:var(--mat);stroke:#fff;stroke-opacity:var(--lit)}' +
'#edge{fill:none;stroke:#000;stroke-opacity:.45}' +
'#sand:target~*{--mat:' + made.sand + ';--deep:.34;--lit:.55}' +
'@media (min-aspect-ratio:' + k(lo) + ') and (max-aspect-ratio:' + k(hi) + '){' +
'#dark:not(:target)~#sand:not(:target)~*{--w:max(100vw,calc(100vh*var(--r)));--h:calc(var(--w)/var(--r));--x:calc((100vw - var(--w))*.5);--y:calc((100vh - var(--h))*' + fy.toFixed(3) + ')}' +
'#dark:not(:target)~#sand:not(:target)~.mat{display:none}}' +
'@media (max-aspect-ratio:9999/10000){' +
'#dark:not(:target)~#sand:not(:target)~*{--w:max(100vw,calc(100vh*var(--r)));--h:calc(var(--w)/var(--r));--x:calc((100vw - var(--w))*' + fx.toFixed(3) + ');--y:calc((100vh - var(--h))*.5)}' +
'#dark:not(:target)~#sand:not(:target)~.mat{display:none}}' +
'</style><defs><filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter></defs>' +
'<g id="fit"/><g id="dark"/><g id="sand"/><rect id="bg" class="mat"/><rect id="s1" class="at mat"/><rect id="cut" class="mat"/>' +
'<image class="at" preserveAspectRatio="none" xlink:href="data:' + blob.type + ';base64,'
    return { file: new Blob([head, await text(blob), '"/><rect id="edge" class="at mat"/></svg>'], { type: 'image/svg+xml' }), light: made.over === 'light' }
  }
  return { wrap }
})()
