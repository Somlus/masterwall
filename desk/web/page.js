// The app's page, which is also its page in Starscape's Settings.
'use strict'
// in Settings it lies on Settings itself, so it paints no color of its own
try { if (frameElement?.classList.contains('theirs')) document.documentElement.classList.add('in-settings') } catch {}
let state = null, listed = ''
const say = text => { $('note').textContent = text; $('note').hidden = !text }
const ask = json => { say(''); return change(json).catch(e => { say(e.message); if (state) draw(state) }) }
const TIMES = [[5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, 'hour'], [180, '3 hours'], [720, '12 hours'], [1440, 'day'], [10080, 'week']]
const KINDS = [['landscapes', 'Landscapes'], ['people-and-daily-life', 'People and daily life'], ['asian-and-middle-eastern', 'Asian and Middle Eastern'],
  ['sea-and-boats', 'Sea and boats'], ['towns-and-buildings', 'Towns and buildings'], ['religious', 'Religious'], ['animals', 'Animals'],
  ['still-life-and-flowers', 'Still life and flowers'], ['portraits', 'Portraits'], ['winter-scenes', 'Winter scenes'], ['history-and-legends', 'History and legends'],
  ['violence', 'Violence', 'Battles, hunts, martyrs and myths, some hard to look at.'], ['nudes-and-erotic-art', 'Nudes and erotic art', 'Nude adults, and some erotic scenes.']]
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el }
const flip = (el, on) => el.setAttribute('aria-checked', String(on))
const link = w => make('a', { href: /^https:\/\/commons\.wikimedia\.org\//.test(w.source) ? w.source : '#', target: '_blank', rel: 'noopener noreferrer', textContent: 'Wikimedia Commons' })

// Starscape keeps its desktop on the ship, and a copy in the browser. If the ship has none
// but this browser does, it hasn't been sent yet, and putting the card on an empty one
// would lose it. A phone's copy is of its own home screen, so that says nothing.
const unsent = () => {
  if (Math.min(screen.width, screen.height) < 600) return false
  try { return JSON.parse(localStorage.starscape).desk.length > 0 } catch { return false }
}
function caption(s) {
  const on = s.caption === 'set' || s.caption === 'moved'
  const unknown = s.caption === 'odd' || (s.caption === 'none' && unsent())
  flip($('caption'), on)
  $('caption').disabled = !s.starscape || unknown
  $('corner').hidden = s.caption !== 'moved'
  $('about-caption').textContent = s.starscape && unknown
    ? 'Your ship doesn’t have your desktop’s layout yet. Open Starscape in this browser, then reload this page.'
    : 'A card on your Starscape desktop. Made bigger, it shows other works, one after another.' + (on ? '' : ' It goes at the lower left.')
}

function draw(s) {
  state = s
  caption(s)
  for (const el of document.querySelectorAll('section')) el.hidden = false
  $('switch').textContent = s.on ? 'Switch off' : 'Start'
  $('switch').disabled = !s.on && !s.starscape
  $('said').textContent = !s.starscape
    ? 'Starscape isn’t installed on this ship, or isn’t running. Masterwall changes Starscape’s background, so it needs Starscape first.'
    : s.on && s.away ? 'On. Wikimedia doesn’t load at the moment, so a built-in work is up until it does.'
    : s.on ? (s.keep || !s.next ? 'On, and keeping this one.' : 'On. The next picture comes at ' + new Date(s.next).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.')
    : s.why === 'yours' ? 'Something else set the background, so Masterwall stopped.'
    : s.why === 'off' ? 'Switched off. Your own background is back.' : 'Ready to start. Your present background is kept, and comes back when you switch this off.'
      + (['off', 'none'].includes(s.caption) && !$('caption').disabled ? ' A card goes at the lower left of your desktop.' : '')
  $('before').hidden = !s.back
  $('link').value = s.display ? location.origin + s.display : ''
  const w = s.on && s.now
  $('current').hidden = $('next').hidden = !w
  if (w) {
    const pic = w.live ? picture(w, 960) : w.pic + '#fit'
    if ($('pic').getAttribute('src') !== pic) $('pic').src = pic
    $('pic').alt = [w.title, w.artist].filter(Boolean).join(', ')
    $('title').textContent = w.title
    $('by').textContent = w.live ? byline(w) : w.artist + ' (' + w.place + '), ' + w.year
    $('from').replaceChildren(...(!w.live ? [[w.credit, w.licence].filter(Boolean).join('. ') + '. Picture from ', link(w)] : w.source ? ['Details and rights: ', link(w)] : []))
  }
  // never is a choice too: it keeps the one that's up
  const times = TIMES.some(([m]) => m === s.minutes) ? TIMES : [[s.minutes, s.minutes + ' minutes'], ...TIMES]
  $('minutes').replaceChildren(make('option', { value: 'keep', textContent: 'Never', selected: s.keep }),
    ...times.map(([m, t]) => make('option', { value: m, textContent: 'Every ' + t, selected: !s.keep && m === s.minutes })))
  const off = new Set(s.off), shown = KINDS.filter(([k]) => !off.has(k)).length
  if (!$('kinds').childElementCount) $('kinds').append(...KINDS.map(([k, name, note]) => {
    const el = make('button', { className: 'switch', name: k }, make('span', {}, make('b', { textContent: name }), ...(note ? [make('small', { textContent: note })] : [])), make('i'))
    el.setAttribute('role', 'switch')
    return el
  }))
  // the last one left stays on
  for (const el of $('kinds').children) { flip(el, !off.has(el.name)); el.disabled = shown === 1 && !off.has(el.name) }
  // an update can change the works while this page is open
  const list = JSON.stringify(s.works)
  if (list !== listed) $('works').replaceChildren(...s.works.map(w =>
    make('li', {}, make('strong', { textContent: w.title }), ' ' + byline(w) + '. ' + [w.credit, w.licence].filter(Boolean).join('. ') + '. ', link(w))))
  listed = list
}
$('switch').onclick = () => ask(state.on ? { off: true } : { on: true, bare: !unsent() })
$('back').onclick = () => ask({ back: true })
$('leave').onclick = () => ask({ back: false })
$('next').onclick = () => ask({ next: true })
$('minutes').onchange = e => ask(e.target.value === 'keep' ? { keep: true } : { minutes: Number(e.target.value) })
$('caption').onclick = e => {
  const on = e.currentTarget.getAttribute('aria-checked') !== 'true'
  flip(e.currentTarget, on)
  ask(on ? { caption: 'on', bare: !unsent() } : { caption: 'off' })
}
$('move').onclick = () => ask({ caption: 'corner' })
// the display on the whole screen; where the browser won't, at its own address
$('display').hidden = !holder()
$('open').hidden = !!holder()
$('display').onclick = () => fill()
$('copy').onclick = async () => {
  const text = $('link').value
  let done = false
  try { await navigator.clipboard.writeText(text); done = true } catch {}
  if (!done) { $('link').focus(); $('link').select() }
  $('copied').textContent = done ? 'Copied' : ''
  setTimeout(() => { $('copied').textContent = '' }, 2500)
}
$('relink').onclick = () => { say(''); change({ relink: true }).then(() => { $('copied').textContent = 'New link made'; setTimeout(() => { $('copied').textContent = '' }, 2500) }, e => say(e.message)) }
$('kinds').onclick = e => {
  const el = e.target.closest('.switch')
  if (!el || el.disabled) return
  const on = el.getAttribute('aria-checked') !== 'true'
  flip(el, on)
  ask({ kind: el.name, show: on })
}

let newest = null
listen(async s => { newest = s; await named(s.now); if (newest === s) draw(s) }, () => say('This page lost its connection to your ship. Reload it to try again.'))
