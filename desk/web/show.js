// The display: only works, one after another, filling the screen, for a computer or a
// screen you leave on as a picture. It shows the kinds you chose, and only works whose
// shape suits this screen, so little is cut off. How often it changes is this browser's
// own choice.
'use strict'
const PACES = [[1, 'Every minute'], [5, 'Every 5 minutes'], [15, 'Every 15 minutes'], [30, 'Every 30 minutes']]
const PACE = 'masterwall-display-pace'
// where people or things are, and so heads: less may be cut off above and below
const CLOSE = new Set(['portraits', 'people-and-daily-life', 'religious', 'history-and-legends', 'animals', 'still-life-and-flowers', 'violence', 'nudes-and-erotic-art'])
let state = null, deck = [], dealt = '', front = $('one'), clock = 0, turn = 0, up = null, telling = 0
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
async function step() {
  clearTimeout(clock)
  if (!state) return
  const mine = ++turn
  if (document.hidden) { clock = setTimeout(step, pace() * 60000); return }
  let list
  try { list = await shuffled() } catch { say('The list of works didn’t load. Trying again in a minute.'); if (mine === turn) clock = setTimeout(step, 60000); return }
  if (mine !== turn) return
  for (let tries = 0; tries < 6 && list.length; tries++) {
    const w = list.shift(); list.push(w)
    names([w, ...list.slice(0, 3)].map(w => w.id)).then(() => { if (up === w) tell(w) }, () => {})
    const back = front === $('one') ? $('two') : $('one')
    // the biggest Wikimedia makes only of a big enough picture
    let ok = await load(back, picture(w, need(w)))
    if (!ok && need(w) > 1920) ok = await load(back, picture(w, 1920))
    if (mine !== turn) return
    if (!ok) continue
    back.classList.add('on'); front.classList.remove('on'); front = back; up = w
    say('')
    tell(w, true)
    break
  }
  if (up === null) say('Wikimedia doesn’t answer. Trying again in a minute.')
  clock = setTimeout(step, up ? pace() * 60000 : 60000)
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
const inside = location.search === '?inside' && parent !== window
const leave = () => { try { parent.holder().ownerDocument.exitFullscreen().catch(() => {}) } catch {} }
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {})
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
  if (first || gone) step()
}
let unhear = null
try { if (inside) unhear = parent.echo(hear) } catch {}
if (unhear) addEventListener('pagehide', unhear)
else listen(hear, () => say('This page lost its connection to your ship. Reload it to try again.'))
wake()
