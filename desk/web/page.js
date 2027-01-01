// The app's page, which is also its settings.
'use strict'
let state = null, listed = ''
const say = text => { $('note').textContent = text; $('note').hidden = !text }
const ask = json => { say(''); return change(json).catch(e => { say(e.message); if (state) draw(state) }) }
const TIMES = [[5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, 'hour'], [180, '3 hours'], [720, '12 hours'], [1440, 'day'], [10080, 'week']]
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el }
const link = w => make('a', { href: /^https:\/\/commons\.wikimedia\.org\//.test(w.source) ? w.source : '#', target: '_blank', rel: 'noopener noreferrer', textContent: 'Wikimedia Commons' })

// Starscape keeps its desktop on the ship, and a copy in the browser. If the ship has none
// but this browser does, it hasn't been sent yet, and putting the caption on an empty one
// would lose it. A phone's copy is of its own home screen, so that says nothing.
const unsent = () => {
  if (Math.min(screen.width, screen.height) < 600) return false
  try { return JSON.parse(localStorage.starscape).desk.length > 0 } catch { return false }
}
function caption(s) {
  const on = s.caption === 'set' || s.caption === 'moved'
  const unknown = s.caption === 'odd' || (s.caption === 'none' && unsent())
  $('caption').checked = on
  $('caption').disabled = !s.starscape || unknown
  $('corner').hidden = s.caption !== 'moved'
  $('about-caption').textContent = s.starscape && unknown
    ? 'Your ship doesn’t have your desktop’s layout yet. Open Starscape in this browser, then reload this page.'
    : 'A small card on your Starscape desktop with the title, the artist and two buttons.' + (on ? '' : ' It goes at the lower left.')
}

function draw(s) {
  state = s
  caption(s)
  for (const id of ['top', 'sets', 'help']) $(id).hidden = false
  $('switch').textContent = s.on ? 'Switch off' : 'Start'
  $('switch').disabled = !s.on && !s.starscape
  $('said').textContent = !s.starscape
    ? 'Starscape isn’t installed on this ship, or isn’t running. Masterwall changes Starscape’s background, so it needs Starscape first.'
    : s.on && s.confirm ? 'On, with the built-in works, until you confirm the address of your storage on this page.'
    : s.on && s.away ? 'On. Your storage doesn’t load at the moment, so a built-in work is up until it does.'
    : s.on ? (s.keep ? 'On, and keeping this one.' : 'On. The next picture comes at ' + new Date(s.next).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.')
    : s.why === 'yours' ? 'Something else set the background, so Masterwall stopped.'
    : s.why === 'off' ? 'Switched off. Your own background is back.' : 'Ready to start. Your present background is kept, and comes back when you switch this off.'
      + (['off', 'none'].includes(s.caption) && !$('caption').disabled ? ' A caption goes at the lower left of your desktop.' : '')
  $('before').hidden = !s.back
  const w = s.on && s.now
  $('current').hidden = $('acts').hidden = !w
  if (w) {
    if (!$('pic').src.endsWith(w.pic + '#fit')) $('pic').src = w.pic + '#fit'
    $('pic').style.aspectRatio = w.shape + ' / 10000'
    $('pic').alt = w.title + ', ' + w.artist
    $('title').textContent = w.title
    $('was').textContent = Words.original(w)
    $('by').textContent = w.stored ? byline(w) : w.artist + ' (' + w.place + '), ' + w.year
    $('ask').textContent = s.question ? w.question : ''
    $('from').replaceChildren(...(!w.stored ? [[w.credit, w.licence].filter(Boolean).join('. ') + '. Picture from ', link(w)] : w.source ? ['Details and rights: ', link(w)] : []))
    $('keep').textContent = s.keep ? 'Resume changing' : 'Keep this picture'
  }
  const times = TIMES.some(([m]) => m === s.minutes) ? TIMES : [[s.minutes, s.minutes + ' minutes'], ...TIMES]
  $('minutes').replaceChildren(...times.map(([m, t]) => make('option', { value: m, textContent: t, selected: m === s.minutes })))
  $('look').value = s.look
  $('question').checked = s.question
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
$('keep').onclick = () => ask({ keep: !state.keep })
$('minutes').onchange = e => ask({ minutes: Number(e.target.value) })
$('look').onchange = e => ask({ look: e.target.value })
$('question').onchange = e => ask({ question: e.target.checked })
$('caption').onchange = e => ask(e.target.checked ? { caption: 'on', bare: !unsent() } : { caption: 'off' })
$('move').onclick = () => ask({ caption: 'corner' })

// --- downloading into the ship's own storage. What you choose counts once you press the button ---
let bucket = null, last = null, worked = false, linked = '', edited = false, sure = 0
const amount = () => { const n = Math.min(Number($('much').max), Math.max(0, Number($('much').value))); return $('unit').value === 'bytes' ? { bytes: Math.round(n * 1e6) } : { works: Math.round(n) } }
const shares = () => Object.fromEntries([...$('shares').querySelectorAll('input')].map(i => [i.name, Number(i.value)]))
const apart = id => !KINDS.find(k => k.id === id).start // violence and nudity: only ever up if you raise them yourself
function limits() {
  const want = shares(), shut = new Set(KINDS.map(k => k.id).filter(apart)), open = WORKS.filter(w => want[w.type] || !shut.has(w.type))
  const most = $('unit').value === 'bytes' ? Math.ceil(open.reduce((a, w) => a + Plan.guess(w), 0) / 1e6) : open.length
  $('slide').max = $('much').max = most; $('slide').value = $('much').value
}
const costs = p => ({ n: p.add.length, bytes: p.addBytes, secs: p.add.length * last.pace })
function sums() {
  const want = shares(), none = !Object.values(want).some(Boolean), p = bucket.preview(amount(), want), c = costs(p)
  const first = !last.have.size && !last.state.run
  $('about').textContent = $('unit').value === 'bytes' ? Words.many(p.count) : 'about ' + Words.size(p.bytes)
  for (const i of $('shares').querySelectorAll('input')) i.nextElementSibling.textContent = p.perType[i.name] || 0
  const drop = p.rest.filter(k => !last.rest.has(k)).length
  const does = [c.n && 'Copies ' + Words.many(c.n) + ', about ' + Words.size(c.bytes) + ', in ' + Words.time(c.secs) + ', to ' + Words.at(last.state.link) + '.', drop && 'Stops showing ' + Words.many(drop) + '. You choose what happens to the files.'].filter(Boolean).join(' ')
  $('plan').textContent = none ? 'At least one kind has to get a share.' : !edited && !first ? '' : does || (first ? 'Choose at least one picture.' : 'Nothing to copy for this.')
  $('apply').textContent = first ? 'Download' : 'Save'
  $('apply').disabled = none || (first ? !p.count : !edited)
}
function fill(s) { // the controls, as the ship has them
  const bytes = s.amount.bytes !== undefined
  $('unit').value = bytes ? 'bytes' : 'works'; $('much').value = bytes ? Math.round(s.amount.bytes / 1e6) : s.amount.works
  const unset = !Object.keys(s.shares).length
  $('shares').replaceChildren(...KINDS.filter(k => WORKS.some(w => w.type === k.id)).map(k =>
    make('label', {}, make('span', { textContent: k.label }), make('input', { type: 'range', min: 0, max: 100, name: k.id, value: s.shares[k.id] ?? (unset ? k.start : 0) }), make('output'), k.note ? make('small', { textContent: k.note }) : '')))
  limits()
}
function show(v) {
  last = v
  $('store').hidden = false
  if (!v.state) { $('link').textContent = 'Pictures to download'; $('linked').textContent = Words.progress(v); return }
  const said = Words.link(v.state.link), key = JSON.stringify(v.state.link), ready = v.state.link.is === 'ready'
  if (key !== linked) {
    linked = key; $('link').textContent = said.title; $('linked').textContent = said.text
    $('ways').replaceChildren(...said.ways.map((w, n) => make('details', { open: n === 0 }, make('summary', { textContent: w.title }),
      w.text ? make('p', { textContent: w.text }) : make('ol', {}, ...w.steps.map(t => make('li', { textContent: t }))))))
    $('public').textContent = Words.PUBLIC
    ready ? $('sets').before($('store')) : $('top').before($('store')) // without storage, that's the first thing to say
  }
  $('copying').hidden = !ready; $('again').hidden = ready
  if (!ready) { $('going').hidden = true; return }
  if (!edited) fill(v.state)
  $('now').textContent = Words.progress(v)
  const busy = ['copying', 'waiting', 'clearing', 'elsewhere', 'removing'].includes(v.phase), left = v.target ? v.target.count - v.count : 0
  const held = v.phase === 'paused' && left > 0 && v.have.size > 0, bad = v.phase === 'stopped'
  worked ||= busy
  // the panel at the top: while there's something going on, and to the end of it
  $('going').hidden = !(busy || held || bad || (v.phase === 'checking' && v.state.run && left > 0) || (worked && ['done', 'paused', 'checking'].includes(v.phase) && v.target) || v.skipped.length)
  const [title, more] = Words.state(v), numbers = Words.numbers(v)
  if ($('state').textContent !== title) $('state').textContent = title
  $('more').textContent = more; $('numbers').textContent = numbers
  $('bar').hidden = !v.target; $('bar').max = v.target?.count || 1; $('bar').value = v.target?.count ? v.count : 1; $('bar').setAttribute('aria-valuetext', numbers)
  $('pause').hidden = !(bad || held || (busy && v.phase !== 'removing'))
  $('pause').textContent = bad ? 'Try again' : held ? 'Go on' : 'Pause'
  $('stop').hidden = !(held || (busy && v.phase !== 'removing')) || !v.count
  $('over').textContent = Words.OVER[v.problem?.code] || ''; $('over').hidden = !Words.OVER[v.problem?.code]
  $('missed').hidden = !v.skipped.length; $('which').textContent = Words.missed(v); $('retry').hidden = busy
  $('open').textContent = Words.OPEN; $('open').hidden = !(busy || held) || v.phase === 'removing'
  // stored, but outside the choice: the owner decides, now or later
  const freeing = v.freeing > 0
  $('unused').hidden = !v.unused || freeing; $('unused').classList.toggle('ask', v.state.ask)
  $('spare').textContent = (v.state.ask ? Words.many(v.unused) + ' in your storage ' + (v.unused === 1 ? 'is' : 'are') + ' outside what you chose, and no longer shown. What should happen to the files?'
    : 'Not in use: ' + Words.many(v.unused) + ', ' + Words.size(v.unusedBytes) + '. If you choose them again, nothing has to be copied.') + ' All of Masterwall’s files take ' + Words.size(v.bytes) + '.'
  $('free').textContent = 'Delete ' + (v.unused === 1 ? 'it' : 'them') + ' and free ' + Words.size(v.unusedBytes); $('hold').hidden = !v.state.ask
  $('none').hidden = $('stored').hidden = !v.have.size || freeing
  if (Date.now() - sure > 6000) $('none').textContent = 'Delete all downloaded pictures'
  if ($('stored').open) files()
  sums()
}
const files = () => { const by = new Map(WORKS.map(w => [w.id.toLowerCase() + '.svg', w]))
  $('files').replaceChildren(...[...last.have.keys()].map(k => by.get(k)).filter(Boolean).sort((a, b) => a.artist < b.artist ? -1 : 1).map(w =>
    make('li', {}, make('strong', { textContent: w.title }), ' ' + byline({ artist: w.artist, year: year(w.year) }) + '. ' + (w.original ? Words.original(w) + '. ' : ''), link({ source: page(w) })))) }
const edit = () => { edited = true; $('big').hidden = true; sums() }
const doing = what => what.catch(e => { say(Words.problem(e)) })
$('much').oninput = () => { $('slide').value = $('much').value; edit() }
$('slide').oninput = () => { $('much').value = $('slide').value; edit() }
$('unit').onchange = e => { // the same amount, counted the other way
  const p = bucket.preview(e.target.value === 'bytes' ? { works: Number($('much').value) } : { bytes: Number($('much').value) * 1e6 }, shares())
  $('much').value = e.target.value === 'bytes' ? Math.ceil(p.bytes / 1e6) : p.count; limits(); edit()
}
$('shares').oninput = e => {
  if (apart(e.target.name)) { limits(); if (Number($('much').value) > Number($('much').max)) $('much').value = $('much').max }
  edit()
}
$('even').onclick = () => { for (const i of $('shares').querySelectorAll('input')) if (!apart(i.name)) i.value = 50; edit() }
function apply() { say(''); $('big').hidden = true; const a = amount(), s = shares(); edited = false; doing(bucket.choose(a, s, { where: last.state.link.where })) } // the address on show
$('apply').onclick = () => {
  const c = costs(bucket.preview(amount(), shares()))
  if (!Words.BIG(c.n, c.bytes, c.secs)) return apply()
  $('warn').textContent = 'This is a big download: ' + Words.many(c.n) + ', about ' + Words.size(c.bytes) + '. It takes ' + Words.time(c.secs) + ', or longer on a slow connection. ' + Words.OPEN
  $('yes').textContent = 'Download ' + Words.many(c.n); $('big').hidden = false; $('yes').focus()
}
$('yes').onclick = apply
$('retry').onclick = () => doing(bucket.again())
$('nope').onclick = () => { $('big').hidden = true }
$('stop').onclick = () => { edited = false; doing(bucket.stop()) }
$('free').onclick = () => doing(bucket.free())
$('hold').onclick = () => doing(bucket.keep())
$('pause').onclick = () => { say(''); doing(last.phase === 'stopped' ? bucket.go() : last.phase === 'paused' ? bucket.resume() : bucket.pause()) }
$('over').onclick = () => doing(/^(again|update)$/.test(last.problem?.code) ? bucket.agree(last.state.link.where) : bucket.startOver(last.state.link.where))
$('none').onclick = () => { // asks once more
  if (Date.now() - sure > 6000) { sure = Date.now(); $('none').textContent = 'Press again to delete ' + Words.many(last.have.size) + ', ' + Words.size(last.bytes); setTimeout(() => bucket && show(bucket.view()), 6100); return }
  sure = 0; edited = false; doing(bucket.removeAll())
}
$('stored').ontoggle = () => { if ($('stored').open) files() }
$('again').onclick = () => location.reload()

async function hear(s) {
  await named(s); draw(s)
  if (bucket) { // changed on another page. While this one is busy, look again when it has finished
    const look = () => { const b = bucket.view().state; if (b && s.rev > b.rev && !bucket.busy()) bucket.go() }
    if (bucket.busy()) bucket.go().then(look); else look()
    return
  }
  try { await list(s.list) } catch (e) { return say(e.message + ' Reload this page to try again.') }
  if (!bucket) { bucket = Bucket.make({ home: HOME, works: WORKS, hear: show }); bucket.go() }
}
listen(hear, () => say('This page lost its connection to your ship. Reload it to try again.'))
