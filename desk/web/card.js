// The caption. The whole card is frosted glass: Starscape gives a card a plain back,
// so the card draws the piece of the background it covers, blurred, and the words on
// top. The filters in style.css squeeze that picture into a narrow range of light, so
// the words read on any of them.
'use strict'
let state = null
const outside = () => { try { return parent !== window && parent.document && window.frameElement ? parent : null } catch { return null } }
const out = outside(), body = document.body

function draw() {
  const w = state && state.on && state.now
  body.classList.toggle('off', !w)
  body.classList.toggle('high', innerHeight > 120)
  $('title').textContent = w ? w.title : 'Masterwall'
  $('artist').textContent = w ? w.artist : !state ? '' : !state.starscape ? 'Needs Starscape on this ship.' : 'Switched off. Click to open it.'
  $('year').textContent = w ? w.year : ''
  $('ask').textContent = w && state.question ? w.question : ''
  $('from').textContent = w ? w.credit : ''
  if (w) {
    $('keep').textContent = state.keep ? 'Resume changing' : 'Keep this picture'
    body.classList.toggle('light', state.look === 'sand' || (state.look === 'fit' && w.over === 'light'))
  }
  fit()
  if (!w || !out) return
  const at = window.frameElement.getBoundingClientRect()
  Object.assign($('glass').style, { left: -at.left + 'px', top: -at.top + 'px', width: out.innerWidth + 'px', height: out.innerHeight + 'px',
    backgroundImage: 'url("' + w.pic + '#' + state.look + '")' })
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

// The buttons stay hidden until you point at the card or tap it. Starscape keeps the
// pointer to itself, so we listen on its side; a tap reaches us as a click on
// whatever is under it, which for the first tap is #tap.
let hiding = 0
const show = on => { clearTimeout(hiding); body.classList.toggle('acting', on) }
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
// The copying goes on here too while this desktop is open, on a computer. The ship lets
// one page at a time do it.
let copier = null
const script = src => new Promise((yes, no) => { const el = document.createElement('script'); el.onload = yes; el.onerror = no; el.src = src; document.head.append(el) })
async function copy(s) {
  if (!s.copy || matchMedia('(pointer: coarse)').matches || navigator.connection?.saveData) return
  copier ??= (async () => { await list(s.list); for (const f of ['plan', 'wrap', 'bucket']) await script(HOME + '/' + f + '.js'); return Bucket.make({ home: HOME, works: WORKS, hear: () => {}, turnaround: 60000 }) })()
  try { const c = await copier; if (!c.busy()) c.go() } catch { copier = null }
}
// a thin line along the lower edge while pictures are being added
function adding(a) {
  $('adding').hidden = !a || !a.goal || a.count >= a.goal
  if (a) { $('adding').setAttribute('aria-label', a.count + ' of ' + a.goal + ' pictures added'); $('adding').firstChild.style.width = Math.min(100, a.count / a.goal * 100) + '%' }
}
let newest = null
listen(async s => { newest = s; copy(s); adding(s.adding); await named(s); if (newest === s) { state = s; draw() } }, () => {})
draw()
