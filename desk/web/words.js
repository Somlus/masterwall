// Everything the storage part says, in plain words. No markup: the page shows it as text.
'use strict'
const Words = (() => {
  const GROUNDSEG = ['Open GroundSeg and choose your ship.', 'Check that Remote Access is on. Without it (it uses StarTram), browsers can’t reach the storage. If it’s on and the storage still can’t be reached, switch it off and on again.', 'Under S3, press “Connect to Urbit”, and wait for “S3 connected!”.', 'Come back here and press “Check again”.']
  const OWN = ['With your storage provider, make a bucket whose files anyone can read, and an access key that can add, list and delete files in it.', 'In the bucket’s cross-site (CORS) rules, allow GET, HEAD, PUT and DELETE from this ship’s address, and all headers. Without such rules a web page can’t copy anything there. The storage GroundSeg makes with Remote Access has them; other storage often starts without.', 'In Landscape, open System Preferences, then Remote Storage. Fill in Endpoint, Access Key ID, Secret Access Key, Region and Bucket Name, and press Save.', 'Come back here and press “Check again”.']
  const WAYS = [{ title: 'If you use GroundSeg', steps: GROUNDSEG }, { title: 'If you have your own S3 storage', steps: OWN }, { title: 'If Tlon hosts your ship', text: 'Tlon’s own file hosting won’t work here: it lets apps add files but not delete them, so Masterwall couldn’t keep to the amount you choose. You can connect storage of your own instead, as above.' }]
  const PUBLIC = 'Pictures in your storage can be seen by anyone who has their address. They are all free, public works of art, but anyone who finds an address can also see that you keep that picture. Your ship’s name is part of the address. While pictures are copied, Wikimedia sees your ship’s web address and which pictures are asked for.'
  const PREVIEW = 'Until then, the works come straight from Wikimedia.'
  // where pictures go, in full: the owner agrees to this address by pressing the button beside it
  const at = l => 'the bucket “' + l.bucket + '” at ' + l.at
  // and where they're shown from, if that's another address (Public URL Base)
  const from = l => l.public && l.public !== l.at + '/' + l.bucket ? ' The pictures are shown from ' + l.public + '.' : ''
  function link(l) {
    switch (l.is) {
      case 'ready': return { title: 'Storage connected', text: 'Pictures go to ' + at(l) + ', in a folder of their own.' + from(l), ways: [] }
      case 'none': return { title: 'No storage connected', text: 'This part needs S3 storage, and your ship has none connected. Everything else works without it.', ways: WAYS }
      case 'absent': return { title: 'Your ship has no storage settings', text: 'They are part of Landscape, which isn’t running on this ship. Install or resume Landscape first, then connect storage. ' + PREVIEW, ways: WAYS }
      case 'partial': return { title: 'Your storage settings aren’t complete', text: 'Still empty: ' + l.missing.join(', ') + '. ' + PREVIEW, ways: WAYS.slice(0, 2) }
      case 'bad': return { title: 'One storage setting can’t be right', text: 'Check “' + l.field + '” in Landscape, under System Preferences, Remote Storage. ' + PREVIEW, ways: WAYS.slice(0, 2) }
      case 'hosted': return { title: 'Your ship uses Tlon’s file hosting', text: 'It lets apps add files but not delete them, so Masterwall can’t use it. To download pictures, connect storage of your own. In Remote Storage, switch off “Use Tlon file hosting” first; Tlon will then use your storage for new uploads too. ' + PREVIEW, ways: WAYS.slice(1, 2) }
      case 'inside': return { title: 'Your storage can’t be reached from a browser', text: 'GroundSeg connected storage that only works inside its own computer. ' + PREVIEW, ways: [{ title: 'To fix it', steps: ['Open GroundSeg and choose your ship.', 'Switch on Remote Access. It needs StarTram.', 'Under S3, press “Disconnect”, then “Connect to Urbit”, so your ship gets the new address.', 'Come back here and press “Check again”.'] }] }
      default: return { title: 'Your storage settings couldn’t be read', text: 'They are in a form this version doesn’t know. Updating Landscape or Masterwall may help. ' + PREVIEW, ways: [] }
    }
  }
  const SAID = {
    key: 'Your storage doesn’t know this Access Key ID. Connect the storage again, or correct the key in Remote Storage.',
    secret: 'Your storage refused the Secret Access Key. Connect the storage again, or correct the key in Remote Storage.',
    denied: 'Your storage refused. The key has to be allowed to add, list and delete files in this bucket.',
    clock: 'Your storage says the request was out of date. Your ship’s computer or your storage probably has the wrong time.',
    bucket: 'There is no bucket with this name. Check Bucket Name in Remote Storage.',
    region: 'Your storage is in another region. Check Region in Remote Storage.',
    space: 'Your storage is full. Choose a smaller amount, delete files you don’t use, or make room, then press “Try again”.',
    cors: 'Something answers at your storage’s address, but this page can’t use it, and the browser doesn’t say why. If you use GroundSeg, switch Remote Access off and on for your ship, then press “Try again”: the storage may have been left out of the StarTram connection. If that doesn’t help, or with other storage, check Bucket Name in Remote Storage, and that the bucket’s cross-site (CORS) rules allow GET, HEAD, PUT and DELETE from this ship’s address.',
    private: 'The picture was stored, but can’t be shown: files in this bucket aren’t open to read. Allow public reading of the bucket, then press “Try again”.',
    mixed: 'This page uses https but your storage only http, and browsers don’t allow that. Storage needs an https address.',
    offline: 'Your storage doesn’t answer. Copying goes on by itself when it’s back and this page is open. If you use GroundSeg and the storage is running there, switch Remote Access off and on for your ship, then press “Try again”.',
    trouble: 'Your storage had a problem of its own. This page will try again in a few minutes.',
    internet: 'This browser is offline. Copying goes on by itself when it’s back.',
    wikimedia: 'Wikimedia Commons doesn’t answer, or asked for a longer break. This page will try again in a few minutes.',
    ship: 'Your ship doesn’t answer. This page will try again in a few minutes.',
    login: 'You’re not logged in to your ship any more. Reload this page and log in.',
    reload: 'Your storage settings have changed. Reload this page.',
    link: 'Your storage is no longer connected.',
    lease: 'Another open page took over the copying.',
    moved: 'Your ship now uses another bucket. The pictures in the old one stay there, and Masterwall can’t remove them any more unless you connect it again. You can start again in the new one.',
    address: 'Your ship’s storage address isn’t the one you agreed to, so nothing is copied there yet.',
    again: 'The way to your storage has changed: whether it uses https, or the address its pictures are shown from (Public URL Base). Until you agree to it, nothing is copied, and the works come straight from Wikimedia. Your downloaded pictures are still there.',
    update: 'Masterwall was updated, and now also checks whether your storage uses https and where its pictures are shown from. So please confirm the address, once. Your downloaded pictures, your settings and the card are kept. Until you confirm, the works come straight from Wikimedia.',
  }
  const OVER = { moved: 'Start again in the new bucket', address: 'Use this address', again: 'Use this address', update: 'Yes, this is my storage' } // the button for it
  const problem = (p, l) => (SAID[p.code] || 'Something unexpected went wrong. Reload this page; if it happens again, please report it.') + (p.detail && !/^(200|409)$/.test(p.detail) ? ' (' + p.detail + ')' : '')
    + (l?.is === 'ready' && OVER[p.code] ? (p.code === 'update' ? ' It is ' : ' The address is now ') + at(l) + '.' + from(l) + (p.code === 'update' ? ' If that isn’t right' : ' If you didn’t change it') + ', don’t press “' + OVER[p.code] + '”, and check Remote Storage in System Preferences.' : '')
  // the same for the test when Advanced is opened. That has its own button, and copies nothing
  const TESTED = {
    offline: 'Your storage doesn’t answer. If you use GroundSeg and the storage is running there, switch Remote Access off and on for your ship, then press “Check again”.',
    trouble: 'Your storage had a problem of its own. Press “Check again” in a few minutes.',
    internet: 'This browser is offline.', ship: 'Your ship doesn’t answer. Press “Check again” in a few minutes.',
    private: 'Files can be stored there, but not shown: they aren’t open to read. Allow public reading of the bucket, then press “Check again”.',
    space: 'Your storage is full. Make room, then press “Check again”.',
  }
  const tested = p => TESTED[p.code] ? TESTED[p.code] + (p.detail && p.code === 'trouble' ? ' (' + p.detail + ')' : '') : problem(p).replace(/“Try again”/g, '“Check again”')
  const size = n => n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + ' MB'
  const many = n => n.toLocaleString('en') + (n === 1 ? ' picture' : ' pictures')
  const time = s => s < 90 ? 'about a minute' : s < 1200 ? 'about ' + Math.round(s / 60) + ' minutes' : s < 5400 ? 'about ' + Math.round(s / 300) * 5 + ' minutes' : 'about ' + Math.round(s / 1800) / 2 + ' hours'
  // so big that it should be asked about: n pictures, their bytes, and the seconds they'd take
  const BIG = (n, bytes, s) => n >= 400 || bytes >= 500e6 || s >= 1800
  const OPEN = 'You can go on using Masterwall while pictures are added; each one joins in as soon as it’s stored. For the copying, one of two things has to stay open: this page, or your Starscape desktop with Masterwall’s card on it, on a computer. On a phone or tablet it has to be this page, with the screen on. If you close them, or the computer sleeps, the copying stops. It goes on by itself, from where it was, the next time one of them is open.'
  const clock = at => new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  const left = v => v.target ? Math.max(0, v.target.count - v.count) : 0
  // the state in a few words, and what more there is to say
  function state(v) {
    switch (v.phase) {
      case 'checking': return ['Checking', 'Comparing with what’s in your storage.']
      case 'copying': return ['Copying', '']
      case 'removing': return ['Deleting files', many(v.freeing) + ' to go.']
      case 'waiting': return ['Waiting for Wikimedia', 'It asked for a break. Copying goes on at ' + clock(v.until) + '.']
      case 'clearing': return ['Waiting for space', 'Your storage is full, and still clearing out the files just deleted. The next try is at about ' + clock(v.until) + '.']
      case 'elsewhere': return v.moving ? ['Copying', 'Another open page is doing it.'] : ['Waiting, because the page that was copying was closed', 'This page takes over within two minutes.']
      case 'paused': return left(v) ? ['Paused', ''] : ['Stopped', 'What’s there stays.']
      case 'stopped': return [v.problem?.code === 'update' ? 'Please confirm your storage' : OVER[v.problem?.code] ? 'Your storage address has changed' : 'Stopped by an error', problem(v.problem, v.state?.link)]
      case 'done': return ['Done', '']
      default: return ['', '']
    }
  }
  // the numbers under the bar, all from what is really stored
  function numbers(v) {
    if (!v.target) return ''
    const used = v.bytes - v.unusedBytes, all = [v.count.toLocaleString('en') + ' of ' + many(v.target.count), size(used) + (left(v) ? ' of about ' + size(v.target.bytes) : '')]
    if (left(v) && v.measured && (v.phase === 'copying' || v.phase === 'elsewhere' && v.moving)) all.push(time(left(v) * v.measured) + ' left')
    return all.join(', ')
  }
  const missed = v => !v.skipped.length ? '' : (v.skipped.length === 1 ? 'One picture' : v.skipped.length + ' pictures') + ' couldn’t be copied: ' + v.skipped.slice(0, 5).map(w => w.title).join(', ') + (v.skipped.length > 5 ? ' and ' + (v.skipped.length - 5) + ' more' : '') + '. Others take their place where there are any.'
  // the same in one line, for among the settings
  function progress(v) {
    const now = many(v.count) + ', ' + size(v.bytes - v.unusedBytes) + ', in use'
    if (!v.count && (v.phase === 'paused' || v.phase === 'done')) return 'Nothing is downloaded yet. Choose how many pictures and which kinds below. Until the first one is stored, the works come straight from Wikimedia.'
    const [title, more] = state(v)
    if (v.phase === 'removing') return title + ': ' + more
    return title + (v.phase === 'done' ? '. ' : ': ') + (v.phase === 'done' || !v.target ? now : numbers(v)) + '.' + (more && v.phase === 'stopped' ? ' ' + more : '')
      + (v.phase === 'done' && v.strays ? ' The folder also holds ' + v.strays + (v.strays === 1 ? ' file that isn’t' : ' files that aren’t') + ' from Masterwall; it leaves ' + (v.strays === 1 ? 'it' : 'them') + ' alone.' : '')
  }
  // for a work whose title here is the English one
  const original = w => !w.original ? '' : (w.ours ? 'Our translation. ' : '') + 'Original title: ' + w.original
  return { original, link, at, tested, WAYS, OVER, problem, progress, state, numbers, missed, size, many, time, BIG, OPEN, PUBLIC, SAID }
})()
if (typeof module !== 'undefined') module.exports = Words
