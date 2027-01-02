// The app's page, which is also its page in Starscape's Settings.
'use strict'
// in Settings it lies on Settings itself, so it paints no color of its own
try { if (frameElement?.classList.contains('theirs')) document.documentElement.classList.add('in-settings') } catch {}
let state = null, listed = ''
const say = text => { $('note').textContent = text; $('note').hidden = !text }
const ask = json => { say(''); return change(json).catch(e => { say(e.message); if (state) draw(state) }) }
const TIMES = [[5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, 'hour'], [180, '3 hours'], [720, '12 hours'], [1440, 'day'], [10080, 'week']]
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
  for (const el of document.querySelectorAll('section:not(#going)')) el.hidden = false
  $('switch').textContent = s.on ? 'Switch off' : 'Start'
  $('switch').disabled = !s.on && !s.starscape
  $('said').textContent = !s.starscape
    ? 'Starscape isn’t installed on this ship, or isn’t running. Masterwall changes Starscape’s background, so it needs Starscape first.'
    : s.on && s.confirm ? 'On. The works come straight from Wikimedia until you confirm the address of your storage.'
    : s.on && s.away && !s.now?.stored ? 'On. ' + (s.lost ? 'Neither your storage nor Wikimedia loads' : 'Wikimedia doesn’t load') + ' at the moment, so a built-in work is up until ' + (s.lost ? 'one' : 'it') + ' does.'
    : s.on && s.lost ? 'On. Your storage doesn’t load at the moment, so the works come straight from Wikimedia until it does.'
    : s.on ? (s.keep || !s.next ? 'On, and keeping this one.' : 'On. The next picture comes at ' + new Date(s.next).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) + '.')
    : s.why === 'yours' ? 'Something else set the background, so Masterwall stopped.'
    : s.why === 'off' ? 'Switched off. Your own background is back.' : 'Ready to start. Your present background is kept, and comes back when you switch this off.'
      + (['off', 'none'].includes(s.caption) && !$('caption').disabled ? ' A card goes at the lower left of your desktop.' : '')
  $('before').hidden = !s.back
  $('link').value = s.display ? location.origin + s.display : ''
  const w = s.on && s.now
  $('current').hidden = $('next').hidden = !w
  if (w) {
    const pic = w.live ? picture(w, 960) : face(w, s)
    if ($('pic').getAttribute('src') !== pic) $('pic').src = pic
    $('pic').alt = [w.title, w.artist].filter(Boolean).join(', ')
    $('title').textContent = w.title
    $('by').textContent = w.live || w.stored ? byline(w) : w.artist + ' (' + w.place + '), ' + w.year
    $('was').textContent = Words.original(w)
    article($('wiki'), w)
    $('from').replaceChildren(...(w.credit ? [[w.credit, w.licence].filter(Boolean).join('. ') + '. Picture from ', link(w)] : w.source ? ['Details and rights: ', link(w)] : []))
  }
  // never is a choice too: it keeps the one that's up
  const times = TIMES.some(([m]) => m === s.minutes) ? TIMES : [[s.minutes, s.minutes + ' minutes'], ...TIMES]
  $('minutes').replaceChildren(make('option', { value: 'keep', textContent: 'Never', selected: s.keep }),
    ...times.map(([m, t]) => make('option', { value: m, textContent: 'Every ' + t, selected: !s.keep && m === s.minutes })))
  const off = new Set(s.off), shown = KINDS.filter(k => !off.has(k.id)).length
  // in Advanced, the sliders do this
  $('kinds').hidden = s.deep
  $('first').hidden = !s.stored
  $('about-kinds').textContent = s.deep ? 'The sliders under Advanced say which kinds come, and how much of each.' : 'What the desktop, the card and the display choose from.'
  if (!$('kinds').childElementCount) $('kinds').append(...KINDS.map(({ id, label, note }) => {
    const el = make('button', { className: 'switch', name: id }, make('span', {}, make('b', { textContent: label }), ...(note ? [make('small', { textContent: note })] : [])), make('i'))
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

// --- Advanced: the sliders, and pictures in the ship's own storage ---
// trust: what the test said of the storage. '' before it, 'yes', or what's wrong with it
let bucket = null, last = null, worked = false, linked = '', edited = false, sure = 0, trust = '', testing = false
const amount = () => { const n = Math.min(Number($('much').max), Math.max(0, Number($('much').value))); return $('unit').value === 'bytes' ? { bytes: Math.round(n * 1e6) } : { works: Math.round(n) } }
const shares = () => Object.fromEntries([...$('shares').querySelectorAll('input')].map(i => [i.name, Number(i.value)]))
const apart = id => !KINDS.find(k => k.id === id).start // violence and nudity: only ever up if you raise them yourself
const ready = () => last?.state?.link.is === 'ready' && storageWorks()
const storageWorks = () => trust === 'yes' || ['copying', 'waiting', 'removing', 'elsewhere', 'clearing'].includes(last?.phase)
// nothing downloaded and nothing on its way, or no storage to do it with: then the
// sliders only say what comes from Wikimedia, and count at once. Otherwise once you save
const none = () => !last.have.size && !(last.state.run && last.state.amount.works !== 0)
const light = () => !ready() || none()
function limits() {
  const want = shares(), shut = new Set(KINDS.map(k => k.id).filter(apart)), open = WORKS.filter(w => !w.out && (want[w.type] || !shut.has(w.type)))
  const most = $('unit').value === 'bytes' ? Math.ceil(open.reduce((a, w) => a + Plan.guess(w), 0) / 1e6) : open.length
  $('slide').max = $('much').max = most; $('slide').value = $('much').value
}
const costs = p => ({ n: p.add.length, bytes: p.addBytes, secs: p.add.length * last.pace })
function sums() {
  const want = shares(), all = Object.values(want).reduce((a, n) => a + n, 0), p = bucket.preview(amount(), want), c = costs(p)
  const first = none(), count = ready()
  $('about').textContent = $('unit').value === 'bytes' ? Words.many(p.count) : 'about ' + Words.size(p.bytes)
  for (const i of $('shares').querySelectorAll('input')) i.nextElementSibling.textContent = count ? p.perType[i.name] || 0 : (all ? Math.round(i.value / all * 100) : 0) + '%'
  $('about-shares').textContent = 'The further to the right, the more you get of a kind. At the far left you get none. ' + (count ? 'The number is how many of them you’d have in your storage.' : 'The number is its part of all that comes.')
  const drop = p.rest.filter(k => !last.rest.has(k)).length
  const does = [c.n && 'Copies ' + Words.many(c.n) + ', about ' + Words.size(c.bytes) + ', in ' + Words.time(c.secs) + ', to ' + Words.at(last.state.link) + '.', drop && 'Stops showing ' + Words.many(drop) + '. You choose what happens to the files.'].filter(Boolean).join(' ')
  $('plan').textContent = !count ? '' : !all ? 'At least one kind has to get a share.' : !edited && !first ? '' : does || (first ? 'Choose at least one picture.' : 'Nothing to copy for this.')
  $('apply').textContent = first ? 'Download' : 'Save'
  $('apply').disabled = !all || (first ? !p.count : !edited)
}
function controls(s) { // as the ship has them
  const bytes = s.amount.bytes !== undefined
  $('unit').value = bytes ? 'bytes' : 'works'; $('much').value = bytes ? Math.round(s.amount.bytes / 1e6) : s.amount.works || (none() ? 100 : 0)
  const unset = !Object.keys(s.shares).length, off = new Set(state.off)
  const start = k => unset ? (off.has(k.id) ? 0 : 50) : 0
  if (!$('shares').childElementCount) $('shares').append(...KINDS.map(k =>
    make('label', {}, make('span', { textContent: k.label }), make('input', { type: 'range', min: 0, max: 100, name: k.id }), make('output'), k.note ? make('small', { textContent: k.note }) : '')))
  for (const i of $('shares').querySelectorAll('input')) if (i !== document.activeElement || !held) i.value = s.shares[i.name] ?? start(KINDS.find(k => k.id === i.name))
  limits()
}
let held = false // a slider is being moved
function show(v) {
  last = v
  if (!state || !v.state) return
  const deep = state.deep, { link } = v.state, is = link.is === 'ready', said = Words.link(link), bad = is && !storageWorks() && trust
  $('deep').disabled = false; flip($('deep'), deep)
  $('about-deep').textContent = deep ? 'Switching this off goes back to the simple settings.' + (v.have.size ? ' Your downloaded pictures stay in your storage.' : '')
    : v.have.size ? 'You still have ' + Words.many(v.have.size) + ' in your storage. Switch this on to use or delete them.' : 'Your kinds stay as they are until you move a slider.'
  $('weights').disabled = !deep; $('copying').disabled = !deep || !ready()
  $('at').textContent = testing ? 'Checking your storage' : bad ? 'Your storage doesn’t work yet' : said.title
  $('linked').textContent = testing ? 'A tiny test picture is stored in ' + Words.at(link) + ', looked at, and deleted.' : bad ? Words.tested(trust) : said.text
  const ways = testing || (is && !bad) ? [] : bad ? Words.WAYS.slice(0, 2) : said.ways, key = JSON.stringify(ways)
  if (key !== linked) $('ways').replaceChildren(...ways.map(w => make('details', {}, make('summary', { textContent: w.title }),
    w.text ? make('p', { textContent: w.text }) : make('ol', {}, ...w.steps.map(t => make('li', { textContent: t }))))))
  linked = key
  $('again').hidden = testing || (is && !bad)
  $('public').textContent = Words.PUBLIC
  if (!edited && !held) controls(v.state)
  $('look').value = v.state.look ?? state.look
  // the panel at the top: while there's something going on, and to the end of it
  const busy = ['copying', 'waiting', 'clearing', 'elsewhere', 'removing'].includes(v.phase), left = v.target ? v.target.count - v.count : 0
  const halted = v.phase === 'paused' && left > 0 && v.have.size > 0, wrong = v.phase === 'stopped', cut = !is && v.have.size > 0
  worked ||= busy
  $('going').hidden = !deep || !(cut || busy || halted || wrong || (v.phase === 'checking' && v.state.run && left > 0) || (worked && ['done', 'paused', 'checking'].includes(v.phase) && v.target) || v.skipped.length)
  const [title, more] = cut ? [said.title, said.text] : Words.state(v), numbers = cut ? '' : Words.numbers(v)
  if ($('doing').textContent !== title) $('doing').textContent = title
  $('about-doing').textContent = more; $('numbers').textContent = numbers
  $('bar').hidden = cut || !v.target; $('bar').max = v.target?.count || 1; $('bar').value = v.target?.count ? v.count : 1; $('bar').setAttribute('aria-valuetext', numbers)
  $('pause').hidden = cut || !(wrong || halted || (busy && v.phase !== 'removing'))
  $('pause').textContent = wrong ? 'Try again' : halted ? 'Go on' : 'Pause'
  $('stop').hidden = cut || !(halted || (busy && v.phase !== 'removing')) || !v.count
  $('over').textContent = Words.OVER[v.problem?.code] || ''; $('over').hidden = cut || !Words.OVER[v.problem?.code]
  $('missed').hidden = !v.skipped.length; $('skipped').textContent = Words.missed(v); $('retry').hidden = busy
  $('stay').textContent = !cut && (busy || halted) && v.phase !== 'removing' ? Words.OPEN : ''
  $('now').textContent = is && v.target ? Words.progress(v) : ''
  // stored, but outside the choice: the owner decides, now or later
  const freeing = v.freeing > 0
  $('unused').hidden = !v.unused || freeing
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
    make('li', {}, make('strong', { textContent: w.title }), ' ' + byline(w) + '. ' + (w.original ? Words.original(w) + '. ' : ''), link({ source: source(w) })))) }
const edit = () => { edited = true; $('big').hidden = true; sums() }
const doing = what => what.catch(e => { say(Words.problem(e)) })
$('much').oninput = () => { $('slide').value = $('much').value; edit() }
$('slide').oninput = () => { $('much').value = $('slide').value; edit() }
$('unit').onchange = e => { // the same amount, counted the other way
  const p = bucket.preview(e.target.value === 'bytes' ? { works: Number($('much').value) } : { bytes: Number($('much').value) * 1e6 }, shares())
  $('much').value = e.target.value === 'bytes' ? Math.ceil(p.bytes / 1e6) : p.count; limits(); edit()
}
// with nothing downloaded, a slider counts when you let go of it
const weigh = () => { held = false; if (!Object.values(shares()).some(Boolean)) { say('At least one kind has to get a share.'); return show(last) } ask({ shares: shares() }) }
$('shares').oninput = e => {
  if (apart(e.target.name)) { limits(); if (Number($('much').value) > Number($('much').max)) $('much').value = $('much').max }
  if (light()) { held = true; sums() } else edit()
}
$('shares').onchange = () => { if (light()) weigh() }
$('even').onclick = () => { for (const i of $('shares').querySelectorAll('input')) if (!apart(i.name)) i.value = 50; light() ? weigh() : edit() }
function apply() { say(''); $('big').hidden = true; const a = amount(), s = shares(); edited = false; doing(bucket.choose(a, s, { where: last.state.link.where })) } // the address on show
$('apply').onclick = () => {
  const c = costs(bucket.preview(amount(), shares()))
  if (!Words.BIG(c.n, c.bytes, c.secs)) return apply()
  $('warn').textContent = 'This is a big download: ' + Words.many(c.n) + ', about ' + Words.size(c.bytes) + '. It takes ' + Words.time(c.secs) + ', or longer on a slow connection. ' + Words.OPEN
  $('yes').textContent = 'Download ' + Words.many(c.n); $('big').hidden = false; $('yes').focus()
}
$('yes').onclick = apply
$('nope').onclick = () => { $('big').hidden = true }
$('retry').onclick = () => doing(bucket.again())
$('stop').onclick = () => { edited = false; doing(bucket.stop()) }
$('free').onclick = () => doing(bucket.free())
$('hold').onclick = () => doing(bucket.keep())
$('pause').onclick = () => { say(''); doing(last.phase === 'stopped' ? bucket.go() : last.phase === 'paused' ? bucket.resume() : bucket.pause()) }
$('over').onclick = () => doing(/^(again|update)$/.test(last.problem?.code) ? bucket.agree(last.state.link.where) : bucket.startOver(last.state.link.where))
$('none').onclick = () => { // asks once more
  if (Date.now() - sure > 6000) { sure = Date.now(); $('none').textContent = 'Press again to delete ' + Words.many(last.have.size) + ', ' + Words.size(last.bytes); setTimeout(() => show(bucket.view()), 6100); return }
  sure = 0; edited = false; doing(bucket.removeAll())
}
$('stored').ontoggle = () => { if ($('stored').open && last) files() }
$('look').onchange = e => ask({ look: e.target.value })
$('deep').onclick = async () => {
  const on = !state.deep
  flip($('deep'), on); $('deep').disabled = true; edited = false
  // what's on its way stops first
  if (!on && bucket.busy()) await bucket.pause().catch(() => {})
  await ask({ deep: on }); show(bucket.view())
}
// a page may only reach the storage that was connected when it was loaded
$('again').onclick = () => { history.replaceState(null, '', '#advanced'); location.reload() }

// This part is read from the ship only if it's in use or you open it. The storage is
// tested when you open it, unless pictures are being copied, which says enough
async function advanced() {
  if (!bucket) { bucket = Bucket.make({ home: HOME, works: WORKS, hear: show }); await bucket.go() }
  const s = last.state
  if (!$('advanced').open || testing || trust || storageWorks() || s?.link.is !== 'ready') return
  // pictures are stored, and the address isn't the one you agreed to: you first
  if (last.have.size && s.agreed !== 'yes') return
  testing = true; show(bucket.view())
  try { await bucket.test(); trust = 'yes' } catch (e) { trust = e.code ? e : Object.assign(e, { code: 'bug' }) }
  testing = false; show(bucket.view())
}
$('advanced').ontoggle = () => { if ($('advanced').open && state) advanced() }

let newest = null
async function hear(s) {
  newest = s
  try { await works(s.list) } catch (e) { return say(e.message + ' Reload this page to try again.') }
  await named(s.now, s.list)
  if (newest !== s) return
  draw(s)
  $('extra').hidden = false
  if (!bucket) {
    if (location.hash === '#advanced' && !$('advanced').open) $('advanced').open = true
    else if (s.deep || $('advanced').open) advanced()
    return
  }
  // changed on another page, or by a switch. While this one is busy, look again when it
  // has finished
  const look = () => { const b = bucket.view().state; if (b && (s.rev > b.rev || s.deep !== b.deep) && !bucket.busy()) bucket.go() }
  if (bucket.busy()) bucket.go().then(look); else look()
  show(bucket.view())
  if ($('advanced').open) advanced()
}
listen(hear, () => say('This page lost its connection to your ship. Reload it to try again.'))
