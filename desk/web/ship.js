// The app's one connection to its own agent, on this ship.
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
    const now = await fetch(HOME + '/store', { credentials: 'same-origin', cache: 'no-store' }).then(r => r.ok ? r.json() : null).catch(() => null)
    if (now) { token = now.token; return change(json, true) }
  }
  if (!res.ok) throw new Error(res.status === 403 ? 'Your ship refused that change. Reload this page and try again.' : 'Your ship refused that change.')
}
// hear(state) is called with everything there is to show, at first and at each change.
// The ship has room for so many open pages, each on a path of its own. If this one had to
// make way, it comes back after a while.
async function listen(hear, lost) {
  const join = () => send({ id: ++count, action: 'subscribe', ship: window.ship, app: 'masterwall', path: '/ui/p' + Math.random().toString(36).slice(2, 14) })
  try { await join() }
  catch (e) { lost(); return }
  const from = new EventSource(channel, { withCredentials: true })
  from.onmessage = e => {
    const m = JSON.parse(e.data)
    send({ id: ++count, action: 'ack', 'event-id': Number(e.lastEventId) }).catch(() => {})
    if (m.response === 'diff') { token = m.json.token; hear(m.json); mind(m.json); tend(m.json) }
    if (m.response === 'quit') setTimeout(() => join().catch(lost), 15000 + Math.random() * 15000)
    if (m.response === 'subscribe' && m.err) lost()
  }
  from.onerror = () => { if (from.readyState === 2) lost() }
}
// Starscape keeps a full address for the picture, and a ship can have more than
// one. Use an https one if we're on it: a page on https can't load from http.
// Otherwise change it only if the picture doesn't load from where it is now. We
// can only try the address this page came with: its rules allow no other, and a
// picture they stopped says nothing about the address.
let minded = false, stopped = false
addEventListener('securitypolicyviolation', () => { stopped = true })
function mind(s) {
  if (!s.on || !s.now) return
  const here = location.origin, mine = () => change({ here: true }).catch(() => {})
  if (location.protocol === 'https:') { if (!s.address.startsWith('https:')) mine(); return }
  if (minded) return
  minded = true
  if (s.address === here) return
  const test = new Image()
  test.onerror = () => setTimeout(() => { if (!stopped) mine() }, 100)
  test.src = s.address + (s.now.stored ? s.works[0].pic : s.now.pic)
}
// Titles of downloaded works are in a list that only pages have. named(s) fills them in.
let listing = null
const list = src => listing ??= new Promise((yes, no) => {
  const el = document.createElement('script')
  el.onload = () => yes(new Map(WORKS.map(w => [w.id.toLowerCase() + '.svg', w])))
  el.onerror = () => { listing = null; el.remove(); no(new Error('The list of works didn’t load.')) }
  el.src = src; document.head.append(el)
})
const page = w => 'https://commons.wikimedia.org/wiki/File:' + (w.url.split('/thumb/')[1] || '').split('/')[2]
const year = y => y == null ? '' : y < 0 ? -y + ' BC' : String(y)
async function named(s) {
  if (!s.now?.stored) return s
  const w = await list(s.list).then(l => l.get(s.now.id), () => null)
  Object.assign(s.now, w ? { title: w.title, artist: w.artist, year: year(w.year), source: page(w), original: w.original, ours: w.ours, shape: Math.round(w.w / w.h * 10000) }
    : { title: 'A work from your storage', artist: '', year: '', source: '', shape: 15000 }, { credit: '', licence: '', place: '', question: '' })
  return s
}
// Is the picture in the storage really loading? If not, the ship is told, and shows one
// of the built-in works until this or another browser says that it loads again.
const browser = (() => { try { return localStorage['masterwall-browser'] ||= Math.random().toString(36).slice(2, 12) } catch { return Math.random().toString(36).slice(2, 12) } })()
const loads = (url, wait = 12000) => new Promise(yes => {
  const i = new Image(), t = setTimeout(() => { i.src = ''; yes(false) }, wait)
  i.onload = () => { clearTimeout(t); yes(true) }
  i.onerror = () => { clearTimeout(t); yes(false) }
  i.referrerPolicy = 'no-referrer'; i.src = url
})
let barred = ''
addEventListener('securitypolicyviolation', e => { barred = e.blockedURI })
let tending = '', timer = 0, look = () => {}
function tend(s) {
  const url = s.away ? s.trial : s.on && s.now?.stored ? s.now.pic : ''
  if (tending === s.away + (url || '')) return
  const mine = tending = s.away + (url || ''); clearTimeout(timer); look = () => {}
  if (!url) return
  look = async () => {
    clearTimeout(timer)
    const ok = await loads(url + (s.away ? '?' + Date.now() : ''))
    await new Promise(yes => setTimeout(yes, 50))
    if (tending !== mine) return
    // this page may be older than the storage's address: its rules then stop the picture
    if (!ok && barred.startsWith(new URL(url).origin)) {
      if (Date.now() - (Number(sessionStorage['masterwall-again']) || 0) > 60000) { sessionStorage['masterwall-again'] = Date.now(); location.reload() }
      return
    }
    if (ok === s.away && navigator.onLine !== false) change({ away: !ok, by: browser }).catch(() => {})
    timer = setTimeout(look, s.away ? 60000 : 300000)
  }
  look()
}
addEventListener('online', () => look())
addEventListener('pagehide', () => { fetch(channel, { method: 'PUT', keepalive: true, credentials: 'same-origin',
  headers: { 'content-type': 'application/json' }, body: JSON.stringify([{ id: ++count, action: 'delete' }]) }).catch(() => {}) })
const $ = id => document.getElementById(id)
const byline = w => [w.artist, w.year].filter(Boolean).join(', ')
