// The app's one connection to its own agent, on this ship, and what the page and the
// card both need: the list of works, their pictures at Wikimedia, and their names.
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
  if (!s.on || !s.now || s.now.live) return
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
// The list: a line for each work, its Wikidata number, kind, whether it suits a desktop,
// its shape, and where its picture is. See /tools/slim.mjs
let listing = null
const works = src => listing ??= fetch(src, { credentials: 'same-origin' })
  .then(r => { if (!r.ok) throw new Error(); return r.text() })
  .then(text => text.split('\n').filter(Boolean).map(line => {
    const [id, kind, fits, shape, folder, file, thumb = ''] = line.split('\t')
    return { id, kind, fits: fits === 'y', shape: Number(shape) / 1000, folder, file, thumb, live: true }
  }))
  .catch(() => { listing = null; throw new Error('The list of works didn’t load.') })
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

// Names come from Wikidata: the title, who made it, and when. Kept for a while in this
// browser, so a work seen again needn't be asked for
const NAMES = 'masterwall-names', known = new Map()
try { for (const [id, n] of Object.entries(JSON.parse(localStorage[NAMES] || '{}'))) known.set(id, n) } catch {}
const keep = () => { try { localStorage[NAMES] = JSON.stringify(Object.fromEntries([...known].slice(-400))) } catch {} }
const wikidata = async (ids, claims = true) => {
  const res = await fetch('https://www.wikidata.org/w/api.php?' + new URLSearchParams({ action: 'wbgetentities', ids: ids.join('|'),
    props: claims ? 'labels|claims' : 'labels', languages: 'en|mul', languagefallback: '1', format: 'json', origin: '*' }),
    { credentials: 'omit', referrerPolicy: 'no-referrer' })
  if (!res.ok) throw new Error()
  return (await res.json()).entities || {}
}
const label = e => e?.labels?.en?.value || e?.labels?.mul?.value || ''
const ORD = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th')
function when(claims) {
  const c = (claims?.P571 || []).find(c => c.rank === 'preferred') || claims?.P571?.[0]
  const v = c?.mainsnak?.datavalue?.value, m = v && /^([+-])(\d+)-/.exec(v.time)
  if (!m) return ''
  const y = Number(m[2]), bc = m[1] === '-' ? ' BC' : ''
  const about = (c.qualifiers?.P1480 || []).some(q => q.datavalue?.value?.id === 'Q5727902') ? 'about ' : ''
  const at = v.precision >= 9 ? String(y) : v.precision === 8 ? Math.floor(y / 10) * 10 + 's' : v.precision === 7 ? ORD(Math.floor((y - 1) / 100) + 1) + ' century' : ''
  return at && about + at + bc
}
const UNKNOWN = new Set(['Q4233718', 'Q3204778']) // anonymous, unknown
async function names(ids) {
  const want = [...new Set(ids)].filter(id => /^Q\d+$/.test(id) && !known.has(id))
  for (let i = 0; i < want.length; i += 50) {
    const all = await wikidata(want.slice(i, i + 50)), who = new Map()
    for (const e of Object.values(all)) for (const c of e.claims?.P170 || []) { const id = c.mainsnak?.datavalue?.value?.id; if (id && !UNKNOWN.has(id)) who.set(id, '') }
    for (let j = 0, ask = [...who.keys()]; j < ask.length; j += 50) for (const [id, e] of Object.entries(await wikidata(ask.slice(j, j + 50), false))) who.set(id, label(e))
    for (const [id, e] of Object.entries(all)) {
      if (e.missing !== undefined) continue
      const by = (e.claims?.P170 || []).map(c => who.get(c.mainsnak?.datavalue?.value?.id)).filter(Boolean)
      const title = label(e) || e.claims?.P1476?.[0]?.mainsnak?.datavalue?.value?.text || 'Untitled'
      known.set(id, { title, artist: by.length ? by.join(' and ') : 'Unknown artist', year: when(e.claims) })
    }
  }
  if (want.length) keep()
  return known
}
// a work in the list, with its names if they're to be had. Without, its title is empty
async function named(w) {
  if (!w?.live) return w
  const n = await names([w.id]).then(k => k.get(w.id), () => null)
  return Object.assign(w, n || { title: '', artist: '', year: '' }, { source: source(w) })
}

// Is Wikimedia really loading? If not, the ship is told, and shows one of the built-in
// works until this or another browser says that it loads again.
const browser = (() => { try { return localStorage['masterwall-browser'] ||= Math.random().toString(36).slice(2, 12) } catch { return Math.random().toString(36).slice(2, 12) } })()
const loads = (url, wait = 12000) => new Promise(yes => {
  const i = new Image(), t = setTimeout(() => { i.src = ''; yes(false) }, wait)
  i.onload = () => { clearTimeout(t); yes(true) }
  i.onerror = () => { clearTimeout(t); yes(false) }
  i.referrerPolicy = 'no-referrer'; i.src = url
})
let tending = '', timer = 0, look = () => {}
function tend(s) {
  const url = s.away ? s.trial : s.on && s.now?.live ? picture(s.now, 330) : ''
  measure(s)
  if (tending === s.away + (url || '')) return
  const mine = tending = s.away + (url || ''); clearTimeout(timer); look = () => {}
  if (!url) return
  look = async () => {
    clearTimeout(timer)
    const ok = await loads(url + (s.away ? '?' + Date.now() : ''))
    if (tending !== mine) return
    if (ok === s.away && navigator.onLine !== false) change({ away: !ok, by: browser }).catch(() => {})
    timer = setTimeout(look, s.away ? 60000 : 300000)
  }
  look()
}
addEventListener('online', () => look())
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
const byline = w => [w.artist, w.year].filter(Boolean).join(', ')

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
