// The display: only works, one after another, filling the screen, for a computer or a
// screen you leave on as a picture. It shows the kinds you chose, and only works whose
// shape suits this screen, so little is cut off. How often it changes is this browser's
// own choice.
'use strict'
const PACES = [[1, 'Every minute'], [5, 'Every 5 minutes'], [15, 'Every 15 minutes'], [30, 'Every 30 minutes']]
const PACE = 'masterwall-display-pace'
// where people or things are, and so heads: less may be cut off above and below
const CLOSE = new Set(['portraits', 'people-and-daily-life', 'religious', 'history-and-legends', 'animals', 'still-life-and-flowers', 'violence', 'nudes-and-erotic-art'])
let state = null, deck = [], dealt = '', front = $('one'), clock = 0, up = null, telling = 0, ahead = null, busy = false, spin = 0
const pace = () => { try { const n = Number(localStorage[PACE]); if (PACES.some(([m]) => m === n)) return n } catch {} return 5 }
const body = document.body

// filling this screen, does it lose at most a third at the sides, or above and below?
function suits(w, screen) {
  if (!w.shape) return false
  if (w.shape >= screen) return 1 - screen / w.shape <= 1 / 3
  return 1 - w.shape / screen <= (CLOSE.has(w.kind) ? .25 : 1 / 3)
}
async function shuffled() {
  const screen = innerWidth / innerHeight, off = new Set(state.off)
  const key = state.list + [...off].sort() + screen.toFixed(2)
  if (key === dealt && deck.length) return deck
  const mine = (await works(state.list)).filter(w => !off.has(w.kind))
  const fit = mine.filter(w => suits(w, screen))
  // nearly all the works are wide, so a screen on its side gets those that lose least
  const cut = w => w.shape >= screen ? 1 - screen / w.shape : 1 - w.shape / screen
  const all = fit.length >= 30 ? fit : mine.filter(w => w.shape).sort((a, b) => cut(a) - cut(b)).slice(0, 300)
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]] }
  dealt = key; deck = all
  return deck
}
// as wide as it has to be to cover the screen, as sharp as the screen is
const need = w => Math.max(innerWidth, innerHeight * w.shape) * (devicePixelRatio || 1)
const load = (img, src) => { img.src = src; return img.decode().then(() => true, () => false) }
// One comes at a time: pressing Next again while one is on its way does nothing more,
// and its spokes turn if it takes a moment. The next one is always on its way already
async function step() {
  clearTimeout(clock)
  if (!state || busy) return
  if (document.hidden) { clock = setTimeout(step, pace() * 60000); return }
  busy = true; waits(true)
  let list
  try { list = await shuffled() } catch { busy = false; waits(false); say('The list of works didn’t load. Trying again in a minute.'); clock = setTimeout(step, 60000); return }
  let shown = false
  for (let tries = 0; tries < 6 && list.length && !shown; tries++) {
    const w = list.shift(); list.push(w)
    names([w, ...list.slice(0, 3)].map(w => w.id)).then(() => { if (up === w) tell(w) }, () => {})
    const on = ahead?.w === w ? ahead.src : fetched(w, need(w))
    ahead = null
    const src = await on
    if (src && !state.off.includes(w.kind)) shown = await put(w, src)
  }
  busy = false; waits(false)
  if (!shown && !up) say('Wikimedia doesn’t answer. Trying again in a minute.')
  warm(list)
  clock = setTimeout(step, up ? pace() * 60000 : 60000)
}
const warm = list => { const w = list[0]; if (w && ahead?.w !== w) ahead = { w, src: fetched(w, need(w)) } }
const waits = on => { clearTimeout(spin); if (on) spin = setTimeout(() => $('next').classList.add('wait'), 150); else $('next').classList.remove('wait') }
// up, over the one before: fading, or at once
async function put(w, src, fade = true, fresh = true) {
  if (!state) return false
  const back = front === $('one') ? $('two') : $('one')
  for (const img of [front, back]) img.classList.toggle('at-once', !fade)
  if (!await load(back, src)) return false
  back.classList.add('on'); front.classList.remove('on'); front = back; up = w
  say(''); tell(w, fresh)
  return true
}
// At first, a picture this browser has already: the one the card was showing, or the
// work on the desktop. Then that work as sharp as this screen, and then the others
async function begin() {
  const now = state.on && state.now
  const id = asked.get('id') || (now ? now.id : '')
  const quick = asked.get('pic') || (now ? (now.live ? now.pic : now.pic + '#fit') : '')
  const first = { id, kind: now?.id === id ? now.kind : '' }
  if (!id || !quick || !await put(first, quick, false)) return step()
  names([id]).then(() => { if (up === first) tell(first) }, () => {})
  let list = []
  try { list = await shuffled() } catch {}
  const w = list.find(w => w.id === id)
  if (w) { list.splice(list.indexOf(w), 1); list.push(w); if (up === first) up = w }
  const had = Number(/\/(\d+)px-/.exec(quick)?.[1] || 0)
  if (w && width(need(w)) > had) {
    const src = await fetched(w, need(w))
    if (up !== w) return
    if (src) await put(w, src, true, false)
  }
  if (up !== w && up !== first) return
  warm(list)
  clock = setTimeout(step, pace() * 60000)
}
// what it is, for a few seconds after it comes
function tell(w, fresh = false) {
  const n = known.get(w.id)
  $('title').textContent = n ? n.title : ''
  $('by').textContent = n ? byline(n) : ''
  front.alt = n ? n.title + (n.artist ? ', ' + n.artist : '') : ''
  $('named').hidden = !n
  if (!fresh) return
  body.classList.add('told'); clearTimeout(telling)
  telling = setTimeout(() => body.classList.remove('told'), 8000)
}
const say = text => { $('note').textContent = text; $('note').hidden = !text }

// The buttons, and the pointer, come when you move it or touch the screen, and go
// after a while
let hiding = 0
const wake = () => { body.classList.add('awake'); clearTimeout(hiding); hiding = setTimeout(() => body.classList.remove('awake'), 3000) }
for (const what of ['pointermove', 'pointerdown', 'keydown']) addEventListener(what, wake)
$('bar').addEventListener('pointerenter', () => { clearTimeout(hiding) })
$('bar').addEventListener('pointerleave', wake)

$('pace').replaceChildren(...PACES.map(([m, t]) => Object.assign(document.createElement('option'), { value: m, textContent: t, selected: m === pace() })))
$('pace').onchange = e => { try { localStorage[PACE] = e.target.value } catch {} clearTimeout(clock); clock = setTimeout(step, pace() * 60000) }
$('next').onclick = () => step()
// Put on the whole screen by the card or the page, it's in them, and leaving full
// screen takes it away. Opened at its own address, it has a button to fill the screen
const asked = new URLSearchParams(location.search)
const inside = asked.has('inside') && parent !== window
// By its link, on a screen not logged in, such as a TV: it asks the ship only which
// kinds to leave out, now and then, and changes nothing
const shared = /^\/apps\/masterwall\/show\/[0-9a-f]{32}$/.test(location.pathname)
const leave = () => { try { parent.holder().ownerDocument.exitFullscreen().catch(() => {}) } catch {} }
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})
if (shared) $('leave').hidden = true
if (inside) {
  $('leave').hidden = true
  Object.assign($('full'), { hidden: false, textContent: 'Leave full screen', onclick: leave })
} else if (document.fullscreenEnabled) {
  $('full').hidden = false
  $('full').onclick = full
  document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; awake() })
}
addEventListener('keydown', e => {
  if (e.target.closest?.('select')) return
  if (e.key === 'f') inside ? leave() : document.fullscreenEnabled && full()
  if (e.key === 'ArrowRight') step()
})
// The screen stays on while this is in sight. Browsers allow it only on https, or on
// this computer's own address
let lock = null
async function awake() {
  if (lock || document.visibilityState !== 'visible' || !navigator.wakeLock) return
  try { lock = await navigator.wakeLock.request('screen'); lock.addEventListener('release', () => { lock = null }) } catch {}
}
document.addEventListener('visibilitychange', () => { awake(); if (!document.hidden && state && !up) step() })
awake()

const hear = s => {
  const first = !state, gone = up && s.off.includes(up.kind)
  state = s
  if (first) begin()
  else if (gone) step()
}
let unhear = null
try { if (inside) unhear = parent.echo(hear) } catch {}
if (unhear) addEventListener('pagehide', unhear)
else if (shared) ask()
else listen(hear, () => say('This page lost its connection to your ship. Reload it to try again.'))
// every 5 minutes. A link that was replaced stops here; a ship that doesn't answer
// is asked again
async function ask() {
  const res = await fetch(location.pathname + '/status.json', { cache: 'no-store' }).catch(() => null)
  if (res?.status === 404) return gone()
  const s = res?.ok ? await res.json().catch(() => null) : null
  if (s) hear(s)
  setTimeout(ask, 5 * 60000)
}
function gone() {
  clearTimeout(clock); state = null; busy = true
  for (const img of [$('one'), $('two')]) { img.classList.remove('on'); img.removeAttribute('src') }
  $('named').hidden = true; $('bar').hidden = true
  say('This link has been replaced. Ask for the new one.')
}
wake()
