// The card on the Starscape desktop. Thin, it's the caption of the work on your desktop:
// frosted glass, as Starscape gives a card a plain back, so the card draws the piece of
// the background it covers, blurred, and the words on top. The filters in style.css
// squeeze that picture into a narrow range of light, so the words read on any of them.
// Two squares by two or bigger, it shows other works, one after another, and one you
// like can go on your desktop.
'use strict'
let state = null
const outside = () => { try { return parent !== window && parent.document && window.frameElement ? parent : null } catch { return null } }
const out = outside(), body = document.body
// two squares are 172 pixels
const big = () => innerWidth >= 150 && innerHeight >= 150

function draw() {
  const wide = big()
  body.classList.toggle('big', wide)
  wide && !filling ? slides() : still()
  const w = state && state.on && state.now
  body.classList.toggle('off', !w)
  body.classList.toggle('high', innerHeight > 120)
  $('title').textContent = w ? w.title : 'Masterwall'
  $('artist').textContent = w ? w.artist : !state ? '' : !state.starscape ? 'Needs Starscape on this ship.' : 'Switched off. Click to open it.'
  $('year').textContent = w ? w.year : ''
  $('from').textContent = w && !w.live ? w.credit : ''
  if (w) {
    $('keep').textContent = state.keep ? 'Resume changing' : 'Keep this picture'
    body.classList.toggle('light', w.over === 'light')
  }
  told()
  if (wide) return
  fit()
  if (!w || !out) return
  const at = window.frameElement.getBoundingClientRect()
  Object.assign($('glass').style, { left: -at.left + 'px', top: -at.top + 'px', width: out.innerWidth + 'px', height: out.innerHeight + 'px',
    backgroundImage: 'url("' + (w.live ? w.pic : w.pic + '#fit') + '")' })
}
// One calm size for every title. It gets smaller only if a long title needs it, and
// artist and year then share a line. The buttons take the place of those lines; where
// there's no room for them there, they take the place of all the words.
let fitted = ''
function fit() {
  const words = $('words'), title = $('title'), who = $('who'), high = innerHeight > 120, small = innerWidth < 200
  const key = [innerWidth, innerHeight, words.textContent, $('keep').textContent, body.className.replace(/ ?(acting|touch|light|line|only|cut|over)\b/g, '')].join('|')
  if (key === fitted) return
  fitted = key
  const coarse = matchMedia('(pointer: coarse)').matches
  const tries = [17.5, 17, 16.5, 16, 15.5, 15, 14.5, 14].flatMap(size => [[size, false], [size, true], ...(coarse || size < 16 ? [[size, false, 0, true], [size, true, 0, true]] : [])])
  // too long even then: a title that ends in …, and last, the title alone
  const shorter = [4, 3, 2, 1].map(lines => [14, true, lines, true])
  const below = () => { const next = [$('ask'), $('from')].find(el => el.offsetHeight); return next ? next.offsetTop : innerHeight - 2 }
  const fits = ([size, line, lines, over]) => {
    body.classList.toggle('cut', !!lines); body.style.setProperty('--lines', lines || 9)
    body.classList.toggle('line', line); body.classList.toggle('over', !!over)
    body.style.setProperty('--size', size + 'px'); body.style.setProperty('--who', size > 14 ? '13.5px' : '12.5px')
    return words.scrollHeight <= innerHeight && title.scrollWidth <= title.clientWidth && who.scrollWidth <= who.clientWidth
      && (small || over || !who.offsetHeight || who.offsetTop + $('acts').offsetHeight <= below())
  }
  body.classList.remove('only'); body.classList.toggle('small', small)
  $('acts').style.top = ''
  if (!tries.some(fits) && !shorter.some(fits)) { body.classList.add('only'); tries.some(fits) || shorter.some(fits) }
  title.title = body.classList.contains('cut') ? title.textContent : ''
  if (!small && !body.classList.contains('over') && who.offsetHeight) $('acts').style.top = Math.min(who.offsetTop + 4, Math.max(who.offsetTop, below() - $('acts').offsetHeight)) + 'px'
}
let soon = 0
const again = () => { cancelAnimationFrame(soon); soon = requestAnimationFrame(draw) }
addEventListener('resize', again)

// --- one work after another ---
const HOLD = 15000 // how long each stays
let deck = [], dealt = '', up = null, running = false, filling = false, clock = 0, turn = 0, front = $('one')
// the works of the kinds you want, in an order of chance
async function shuffled() {
  const off = new Set(state.off), key = state.list + [...off].sort()
  if (key === dealt && deck.length) return deck
  const all = (await works(state.list)).filter(w => !off.has(w.kind))
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]] }
  dealt = key; deck = all
  return deck
}
const waiting = () => document.hidden || body.classList.contains('acting')
// wide enough to cover the card, if the work is a little wider than it is high
const need = () => Math.max(innerWidth, innerHeight * 1.5) * (devicePixelRatio || 1)
async function step() {
  clearTimeout(clock)
  if (!running || !state || waiting()) return
  const mine = ++turn
  let list
  try { list = await shuffled() } catch { if (mine === turn) clock = setTimeout(step, 60000); return }
  if (mine !== turn || !running) return
  for (let tries = 0; tries < 6 && list.length; tries++) {
    const w = list.shift(); list.push(w)
    names([w, ...list.slice(0, 4)].map(w => w.id)).then(told, () => {})
    const back = front === $('one') ? $('two') : $('one')
    back.src = picture(w, Math.min(need(), 1920))
    const ok = await back.decode().then(() => true, () => false)
    if (mine !== turn || !running) return
    if (!ok) continue
    back.classList.add('on'); front.classList.remove('on'); front = back; up = w
    told()
    break
  }
  if (!waiting()) clock = setTimeout(step, HOLD)
}
function slides() {
  if (running || !state) return
  running = true
  step()
}
function still() {
  running = false; clearTimeout(clock); turn++
}
// what's up, with its names once Wikidata has said them
function told() {
  const n = up && known.get(up.id), here = state && state.on && state.now?.id === up?.id
  $('named').textContent = n ? n.title : ''
  $('by').textContent = n ? byline(n) : ''
  front.alt = n ? n.title + (n.artist ? ', ' + n.artist : '') : ''
  $('desk').textContent = here ? 'On your desktop' : 'Make it my desktop'
  $('desk').disabled = !up || here
}
$('desk').onclick = () => {
  if (!up) return
  $('desk').disabled = true
  change({ set: up.id }).catch(() => { $('desk').textContent = 'Try again'; $('desk').disabled = false })
}
$('skip').onclick = () => { running && step() }
// the display, on the whole screen. Where the browser won't, it opens in a window
$('full').hidden = !holder()
$('open').hidden = !!holder()
$('full').onclick = () => {
  if (!fill(() => { filling = false; again() })) return
  filling = true; still(); show(false)
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && running) step() })

// The buttons stay hidden until you point at the card or tap it. Starscape keeps the
// pointer to itself, so we listen on its side; a tap reaches us as a click on
// whatever is under it, which for the first tap is #tap. While they're up, the works
// stay where they are.
let hiding = 0
const show = on => {
  clearTimeout(hiding); body.classList.toggle('acting', on)
  if (on) clearTimeout(clock)
  else if (running) { clearTimeout(clock); clock = setTimeout(step, HOLD / 3) }
}
const box = out ? window.frameElement.closest('.placed') ?? window.frameElement.parentElement : document.documentElement
const heard = [
  [box, 'pointerenter', e => { if (e.target === box && e.pointerType !== 'touch') show(true) }],
  [box, 'pointerleave', e => { if (e.target === box && e.pointerType !== 'touch') show(false) }],
  [(out ?? window).document, 'pointerdown', e => {
    if (e.pointerType !== 'touch') return
    if (!box.contains(e.target)) return show(false)
    if (body.classList.contains('acting')) return
    body.classList.add('touch')
    setTimeout(() => body.classList.remove('touch'), 1500)
  }],
]
$('tap').onclick = () => { body.classList.remove('touch'); show(true); hiding = setTimeout(() => show(false), 6000) }
if (out) {
  // the window or the card's place in it changed, or a phone's page was swiped
  heard.push([out, 'resize', again], [out.document, 'scroll', again], [out.document, 'transitionend', again])
  const moved = new MutationObserver(again)
  for (let el = window.frameElement, n = 0; el && n < 3; el = el.parentElement, n++) moved.observe(el, { attributes: true, attributeFilter: ['style', 'class'] })
  addEventListener('pagehide', () => { moved.disconnect(); for (const [on, what, then] of heard) on.removeEventListener(what, then, true) })
}
for (const [on, what, then] of heard) on.addEventListener(what, then, true)
$('next').onclick = () => change({ next: true }).catch(() => {})
$('keep').onclick = () => change({ keep: !state.keep }).catch(() => {})
let newest = null
listen(async s => { newest = s; await named(s.now); if (newest === s) { state = s; draw() } }, () => {})
draw()
