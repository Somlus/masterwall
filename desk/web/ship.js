// The app's one connection to its own agent, on this ship, and what the page and the
// card both need: the list of works, with their names, and their pictures at Wikimedia.
'use strict'
const HOME = '/apps/masterwall'
const channel = '/~/channel/' + Date.now() + '-' + Math.random().toString(16).slice(2)
let count = 0, token = ''

async function send(...actions) {
  const res = await fetch(channel, { method: 'PUT', credentials: 'same-origin',
    headers: { 'content-type': 'application/json' }, body: JSON.stringify(actions) })
  if (!res.ok) throw new Error('The ship answered ' + res.status)
}
// Changes go to the app's own address, not over the channel: the ship checks there
// that this page sent them, and that it has the token the ship gave it. The token is
// new after every update of the app: then we ask for it, once.
async function change(json, again = false) {
  const res = await fetch(HOME + '/change', { method: 'POST', credentials: 'same-origin',
    headers: { 'content-type': 'application/json', 'x-masterwall': token }, body: JSON.stringify(json) })
  if (res.status === 403 && !again) {
    const now = await fetch(HOME + '/token', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)
    if (now) { token = now.token; return change(json, true) }
  }
  if (!res.ok) throw new Error(res.status === 403 ? 'Your ship refused that change. Reload this page and try again.' : 'Your ship refused that change.')
}
// hear(state) is called with everything there is to show, at first and at each change.
// The ship has room for so many open pages, each on a path of its own. If this one had to
// make way, it comes back after a while.
let joined = false
async function listen(hear, lost) {
  joined = true
  const join = () => send({ id: ++count, action: 'subscribe', ship: window.ship, app: 'masterwall', path: '/ui/p' + Math.random().toString(36).slice(2, 14) })
  try { await join() }
  catch (e) { lost(); return }
  const from = new EventSource(channel, { withCredentials: true })
  from.onmessage = e => {
    const m = JSON.parse(e.data)
    send({ id: ++count, action: 'ack', 'event-id': Number(e.lastEventId) }).catch(() => {})
    if (m.response === 'diff') { token = m.json.token; lastHeard = m.json; hear(m.json); mind(m.json); tend(m.json); for (const f of echoes) f(m.json) }
    if (m.response === 'quit') setTimeout(() => join().catch(lost), 15000 + Math.random() * 15000)
    if (m.response === 'subscribe' && m.err) lost()
  }
  from.onerror = () => { if (from.readyState === 2) lost() }
}
// The display, when it's in this page, hears what this page hears, over this page's
// connection: in Starscape a card has only the one it shares
let lastHeard = null
const echoes = new Set()
function echo(f) { echoes.add(f); if (lastHeard) f(lastHeard); return () => echoes.delete(f) }

// Starscape keeps a full address for a built-in picture, and a ship can have more than
// one. Use an https one if we're on it: a page on https can't load from http.
// Otherwise change it only if the picture doesn't load from where it is now. We
// can only try the address this page came with: its rules allow no other, and a
// picture they stopped says nothing about the address.
let minded = false, stopped = false
addEventListener('securitypolicyviolation', () => { stopped = true })
function mind(s) {
  if (!s.on || !s.now || s.now.live || s.now.stored) return
  const here = location.origin, mine = () => change({ here: true }).catch(() => {})
  if (location.protocol === 'https:') { if (!s.address.startsWith('https:')) mine(); return }
  if (minded) return
  minded = true
  if (s.address === here) return
  const test = new Image()
  test.onerror = () => setTimeout(() => { if (!stopped) mine() }, 100)
  test.src = s.address + s.works[0].pic
}

// --- the works ---
// The list: each work with its names, its kind, its shape, and where its picture is. It's
// a script, packed small. See /tools/list.mjs
let listing = null
const works = src => listing ??= new Promise((yes, no) => {
  const el = Object.assign(document.createElement('script'), { src })
  el.onload = () => yes(WORKS.map(w => Object.assign(w, { kind: w.type, shape: w.w / w.h, live: true })))
  el.onerror = () => { listing = null; el.remove(); no(new Error('The list of works didn’t load.')) }
  document.head.append(el)
})
// those of the kinds you want, in an order of chance. In Advanced, the higher a kind's
// slider, the more of it comes early
async function dealt(s, suits = all => all) {
  const off = new Set(s.off)
  const all = suits((await works(s.list)).filter(w => !w.out && !off.has(w.kind)))
  const many = new Map()
  for (const w of all) many.set(w.kind, (many.get(w.kind) ?? 0) + 1)
  const weight = w => s.shares ? Math.max(s.shares[w.kind] ?? 0, 1) / many.get(w.kind) : 1
  return all.map(w => [Math.log(Math.random()) / weight(w), w]).sort((a, b) => b[0] - a[0]).map(([, w]) => w)
}
const hand = s => s.list + [...s.off].sort() + JSON.stringify(s.shares)
// Wikimedia makes pictures in these widths only. 3840 only of a picture that big
const WIDTHS = [330, 500, 960, 1280, 1920, 3840]
const width = px => WIDTHS.find(w => w >= px) || 3840
const picture = (w, px = 1920) => 'https://thumb.wikimedia.org/wikipedia/commons/thumb/' + w.folder[0] + '/' + w.folder + '/' + w.file + '/' + width(px) + 'px-' + (w.thumb || w.file)
// A work's picture, downloaded and ready to show: its address, or '' if it won't come.
// Wikimedia makes the biggest only of a big enough picture, so then one size down
function fetched(w, px) {
  const img = new Image()
  const get = src => { img.src = src; return img.decode().then(() => src, () => '') }
  return get(picture(w, px)).then(src => src || (width(px) > 1920 ? get(picture(w, 1920)) : ''))
}
const source = w => w.live ? 'https://commons.wikimedia.org/wiki/File:' + w.file : w.source

const year = y => y == null ? '' : y < 0 ? -y + ' BC' : String(y)
// a work with its names, from the list. Without the list, its title is empty
async function named(w, list) {
  if (!w || !/^Q\d+$/.test(w.id)) return w
  const n = await works(list).then(all => all.find(n => n.id === w.id), () => null)
  return Object.assign(w, { title: n?.title ?? '', artist: n?.artist ?? '', year: n?.year ?? null, shape: n?.shape, original: n?.original, ours: n?.ours,
    article: n?.article ?? '', about: n?.about ?? '', source: n ? source(n) : '' })
}
// The article in Wikipedia about the work, or else about who made it. Nothing asks
// Wikipedia for anything until you press it
function article(el, w) {
  const name = w && (w.article || w.about)
  el.hidden = !name
  if (!name) return el.removeAttribute('href')
  el.href = 'https://en.wikipedia.org/wiki/' + encodeURIComponent(name.replace(/ /g, '_'))
  el.target = '_blank'; el.rel = 'noopener noreferrer'
  el.textContent = w.article ? 'Wikipedia: work' : 'Wikipedia: artist'
  el.title = name + ', in a new tab'
}
// a picture that's an address in the status: ours and stored ones have a mat
const face = (w, s) => w.live ? w.pic : w.pic + '#' + s.look

// Is Wikimedia really loading? If not, the ship is told, and shows one of the built-in
// works until this or another browser says that it loads again. In Advanced the same
// goes for the storage: then the works come from Wikimedia instead.
const browser = (() => { try { return localStorage['masterwall-browser'] ||= Math.random().toString(36).slice(2, 12) } catch { return Math.random().toString(36).slice(2, 12) } })()
const loads = (url, wait = 12000) => new Promise(yes => {
  const i = new Image(), t = setTimeout(() => { i.src = ''; yes(false) }, wait)
  i.onload = () => { clearTimeout(t); yes(true) }
  i.onerror = () => { clearTimeout(t); yes(false) }
  i.referrerPolicy = 'no-referrer'; i.src = url
})
function watch(what) {
  let tending = '', timer = 0, look = () => {}
  addEventListener('online', () => look())
  return (bad, url) => {
    if (tending === bad + (url || '')) return
    const mine = tending = bad + (url || ''); clearTimeout(timer); look = () => {}
    if (!url) return
    look = async () => {
      clearTimeout(timer)
      const ok = await loads(url + (bad ? '?' + Date.now() : ''))
      if (tending !== mine) return
      if (ok === bad && navigator.onLine !== false) change({ [what]: !ok, by: browser }).catch(() => {})
      timer = setTimeout(look, bad ? 60000 : 300000)
    }
    look()
  }
}
const wikimedia = watch('away'), storage = watch('lost')
function tend(s) {
  measure(s)
  wikimedia(s.away, s.away ? s.trial : s.on && s.now?.live ? picture(s.now, 330) : '')
  storage(s.lost, s.lost ? s.spare : s.on && s.now?.stored ? s.now.pic : '')
}
// Starscape draws the names on your desktop dark on a light picture and light on a dark
// one. The ship can't look at a picture, so the first browser to show one does
const measured = new Set()
function measure(s) {
  const w = s.on && !s.away && s.now
  if (!w?.live || w.measured || measured.has(w.id)) return
  measured.add(w.id)
  const i = new Image()
  i.crossOrigin = 'anonymous'; i.referrerPolicy = 'no-referrer'
  i.onload = () => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 40
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0, 64, 40)
    let p; try { p = g.getImageData(0, 0, 64, 40).data } catch { return }
    const line = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4
    let lum = 0
    for (let k = 0; k < p.length; k += 4) lum += .2126 * line(p[k]) + .7152 * line(p[k + 1]) + .0722 * line(p[k + 2])
    change({ light: lum / (p.length / 4) > .18, id: w.id }).catch(() => {})
  }
  i.src = picture(w, 330)
}
addEventListener('pagehide', () => { if (joined) fetch(channel, { method: 'PUT', keepalive: true, credentials: 'same-origin',
  headers: { 'content-type': 'application/json' }, body: JSON.stringify([{ id: ++count, action: 'delete' }]) }).catch(() => {}) })
const $ = id => document.getElementById(id)
const byline = w => [w.artist, year(w.year)].filter(Boolean).join(', ')
const script = src => new Promise((yes, no) => document.head.append(Object.assign(document.createElement('script'), { src, onload: yes, onerror: () => no(new Error('Part of this page didn’t load. Reload it.')) })))

// --- the display, filling the screen ---
// From a click on the card or the page. In Starscape, this page runs in a box of
// Starscape's, and the browser lets that box fill the screen, with the display put
// in it: so one click puts the works on the whole screen. It's the browser's own
// call on the box we're in, the same page's, so nothing of Starscape's changes. In a
// tab of its own, the page itself fills the screen.
function holder() {
  try { if (frameElement && frameElement.ownerDocument.fullscreenEnabled) return frameElement } catch {}
  return document.fullscreenEnabled ? document.documentElement : null
}
// start: the work to open with, and an address of its picture this browser has
function fill(ended = () => {}, start = null) {
  const it = holder()
  if (!it) return false
  const doc = it.ownerDocument
  const at = new URLSearchParams({ inside: '', ...(start?.id && start.pic ? { id: start.id, pic: start.pic } : {}) })
  const frame = Object.assign(document.createElement('iframe'), { src: HOME + '/show?' + at, title: 'Masterwall', className: 'filling' })
  const done = () => {
    if (doc.fullscreenElement === it) return
    doc.removeEventListener('fullscreenchange', done)
    frame.remove(); echoes.clear(); ended()
  }
  doc.addEventListener('fullscreenchange', done)
  document.body.append(frame)
  frame.addEventListener('load', () => frame.contentWindow.focus())
  // now, while the click still counts
  it.requestFullscreen().catch(() => { doc.removeEventListener('fullscreenchange', done); frame.remove(); echoes.clear(); ended() })
  return true
}
