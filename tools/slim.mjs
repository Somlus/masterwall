// Makes /desk/web/works.txt, the list of works to choose from, out of the big list
// that 0.2.0 had as /desk/web/works.gz. Only what's needed to pick a work and find its
// picture: the names are asked of Wikidata when a work is shown.
//
//   git show 099c55b:desk/web/works.gz > /tmp/works.gz
//   node slim.mjs /tmp/works.gz > ../desk/web/works.txt
//
// One line for each work, its fields apart by tabs:
//
//   Wikidata number   kind   y if it suits a desktop, else n   shape   folder   file   thumbnail?
//
// Its shape is its width over its height, times 1000.
//
// The picture is https://thumb.wikimedia.org/wikipedia/commons/thumb/<folder's first
// letter>/<folder>/<file>/<width>px-<file>. For long names Wikimedia calls the small ones
// otherwise, such as <width>px-thumbnail.jpg: then that name is last on the line. <file>
// is as it goes in an address.
//
// Suits a desktop: filling a screen 1.7 times as wide as it is high cuts off at most a
// third at the sides, or above and below, and a quarter for pictures with people or
// things in them, where heads are.
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import vm from 'node:vm'

const text = gunzipSync(readFileSync(process.argv[2])).toString('utf8')
const { WORKS } = vm.runInNewContext(text + ';({ WORKS })', {})
const CLOSE = new Set(['portraits', 'people-and-daily-life', 'religious', 'history-and-legends', 'animals', 'still-life-and-flowers', 'violence', 'nudes-and-erotic-art'])
const SCREEN = 1.7, SIDES = 1 / 3, ENDS = 1 / 3, ENDS_CLOSE = .25
const out = []
for (const w of WORKS) {
  const m = w.url.match(/^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\/thumb\/(\w)\/(\w\w)\/([^/\t]+)\/1920px-([^/\t]+)$/)
  if (!m || m[2][0] !== m[1] || !/^Q\d+$/.test(w.id)) throw new Error('unexpected: ' + w.id + ' ' + w.url)
  const thumb = m[4] === m[3] ? '' : m[4]
  if (!/^thumbnail\.\w+$/.test(thumb || 'thumbnail.x')) throw new Error('unexpected thumbnail: ' + w.url)
  const r = w.w / w.h
  const fits = r >= SCREEN * (1 - (CLOSE.has(w.type) ? ENDS_CLOSE : ENDS)) && r <= SCREEN / (1 - SIDES)
  out.push([w.id, w.type, fits ? 'y' : 'n', Math.round(r * 1000), m[2], m[3], thumb].join('\t').replace(/\t$/, ''))
}
process.stdout.write(out.join('\n') + '\n')
