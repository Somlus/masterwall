// Copies pictures from Wikimedia Commons into the ship's own bucket, from this page.
// The ship decides and signs; the bytes go browser to bucket and never through the ship.
'use strict'
const Bucket = (() => {
  const TYPES = ['image/jpeg', 'image/png', 'image/webp']
  const FROM = /^https:\/\/thumb\.wikimedia\.org\/wikipedia\/commons\/[^?#]+$/
  const MOST = 18e6            // bytes in one picture, before its frame
  const AT_ONCE = 2, GAP = 1000, RATE = 20e6 / 8 // Wikimedia asks for 2 at once and 25 Mbit/s at most
  const CLEARING = 330e3       // rustfs frees the room of deleted files only after 5 minutes
  const sleep = (ms, signal) => new Promise((yes, no) => {
    if (signal?.aborted) return no(signal.reason)
    const t = setTimeout(yes, ms); signal?.addEventListener('abort', () => { clearTimeout(t); no(signal.reason) }, { once: true })
  })
  // code: a key into words.js. again: worth trying later without the owner doing anything
  class Problem extends Error { constructor(code, detail = '', again = false) { super(code); Object.assign(this, { code, detail, again }) } }
  class Skip extends Error {}

  function make({ home, works, may = () => true, hear, name = w => w.id.toLowerCase() + '.svg', retry = 300000, turnaround = 10000 }) {
    const me = Math.random().toString(36).slice(2, 14)
    const skip = new Set(), byName = new Map(works.map(w => [name(w), w]))
    let state = null, have = new Map(), rest = new Set(), phase = 'loading', problem = null, until = 0, target = null, note = {}
    let running = null, stop = null, changed = false, acl = true, seen = false, nextAt = 0, holdTill = 0, hold = 0, later = 0, blocked = false, removed = 0
    let old = false, times = [], pace = 0 // old: the owner changed something, here or on another page
    addEventListener('securitypolicyviolation', () => { blocked = true })

    const tell = (p, more = {}) => { if (p) phase = p; Object.assign(note, more); hear(view()) }
    const plan = () => Plan.plan({ works, have, amount: state.amount, shares: state.shares, may, skip, name })
    const sum = list => list.reduce((a, k) => a + (have.get(k) || 0), 0)
    // have and bytes: all of ours in the bucket. count: those in use
    const view = () => ({ phase, problem, until, state, have, rest, count: have.size - rest.size, bytes: sum([...have.keys()]), unused: rest.size, unusedBytes: sum([...rest]),
      freeing: state ? state.out.length : 0, target, pace: speed(), skipped: [...skip].map(k => byName.get(k)), moving: !state || state.quiet < 40, measured: measured(), strays: note.strays || 0 })
    // seconds for one picture: as measured in this run, else in the last one, else a guess
    const speed = () => pace || Number(kept('masterwall-pace')) || 2
    const kept = (key, v) => { try { return v === undefined ? localStorage[key] : localStorage[key] = v } catch { return '' } }
    // enough to go on for saying how long it takes: six pictures in the last while. When
    // another page copies, that's seen from the count
    let seenAt = []
    const measured = () => {
      if (phase !== 'elsewhere') return times.length > 5 ? (times.at(-1) - times[0]) / 1000 / (times.length - 1) : 0
      const a = seenAt[0], b = seenAt.at(-1); return b && b.n - a.n > 5 ? (b.at - a.at) / 1000 / (b.n - a.n) : 0
    }
    function watched() {
      const n = have.size, was = seenAt.at(-1); if (was && was.n === n) return
      if (was && n < was.n) seenAt = []
      seenAt.push({ at: Date.now(), n }); if (seenAt.length > 10) seenAt.shift()
    }
    function timed() {
      times.push(Date.now()); if (times.length > 40) times.shift()
      if (times.length > 5) kept('masterwall-pace', pace = (times.at(-1) - times[0]) / 1000 / (times.length - 1))
    }

    // --- the ship ---
    async function load() {
      let res
      try { res = await fetch(home + '/store', { credentials: 'same-origin', cache: 'no-store' }) } catch { throw new Problem('ship', '', true) }
      if (res.status === 403) throw new Problem('login')
      if (!res.ok) throw new Problem('ship', String(res.status), true)
      state = await res.json(); have = new Map(Object.entries(state.have)); rest = new Set(state.rest); old = false; watched()
      return state
    }
    const post = (body, more = {}) => fetch(home + '/change', { method: 'POST', credentials: 'same-origin', cache: 'no-store',
      headers: { 'content-type': 'application/json', 'x-masterwall': state.token }, body: JSON.stringify(body), ...more })
    async function ask(op, more = {}, fresh = false) {
      let res
      try { res = await post({ op, by: me, ...more }) } catch { throw new Problem('ship', '', true) }
      const said = await res.json().catch(() => ({}))
      if (said.rev !== undefined && said.rev !== state.rev) { old = true; changed = !!running }
      if (res.ok) return said
      if (said.no === 'page' && !fresh) { await load(); return ask(op, more, true) }
      if (said.no === 'simple') throw new Problem('paused') // Advanced was switched off
      if (said.no === 'login' || said.no === 'page') throw new Problem('login')
      throw new Problem(said.no || 'ship', String(res.status))
    }

    // the first of each visit: can it be shown at all? Until it can, works come from Wikimedia
    async function shows(url) {
      const ok = await loads(url + '?' + Date.now(), 20000)
      await post({ lost: !ok, by: browser }).catch(() => {})
      if (!ok) throw new Problem('private')
      seen = true
    }

    // --- the bucket ---
    async function unreachable(url) {
      await sleep(50)
      if (blocked) { blocked = false; return new Problem('reload') }
      if (location.protocol === 'https:' && url.startsWith('http:')) return new Problem('mixed')
      if (navigator.onLine === false) return new Problem('internet', '', true)
      // no answer we may read: is it there at all, or there but closed to web pages?
      try { await fetch(new URL(url).origin + '/', { mode: 'no-cors', credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(10000) }); return new Problem('cors') }
      catch { return new Problem('offline', '', true) }
    }
    async function s3(url, init = {}) {
      let res
      try { res = await fetch(url, { credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer', ...init }) }
      catch (e) { if (init.signal?.aborted) throw init.signal.reason; throw await unreachable(url) }
      if (res.ok) return res
      const text = await res.text().catch(() => ''), code = /<Code>([^<]{1,80})<\/Code>/.exec(text)?.[1] || '', said = /<Message>([^<]{1,200})<\/Message>/.exec(text)?.[1] || ''
      const is = (c, again) => new Problem(c, code || String(res.status), again)
      if (/expired/i.test(said) || code === 'ExpiredToken') throw is('expired')
      if (code === 'InvalidAccessKeyId') throw is('key')
      if (code === 'SignatureDoesNotMatch') throw is('secret')
      if (code === 'RequestTimeTooSkewed') throw is('clock')
      if (code === 'NoSuchBucket') throw is('bucket')
      if (/Quota|StorageFull|InsufficientStorage|DiskFull|TooManyObjects/i.test(code) || res.status === 507 || /no space|disk full|storage reached/i.test(said)) throw is('space')
      if (/AuthorizationHeaderMalformed|PermanentRedirect|IllegalLocation/.test(code) || res.status === 301) throw is('region')
      if (res.status === 403 || res.status === 401) throw is('denied')
      if (res.status >= 500 || res.status === 429) throw is('trouble', true)
      throw is('odd')
    }
    // sign and send; an address that ran out on the way is signed once more
    async function signed(op, more, init) {
      for (let go = 0; ; go++) {
        const to = await ask(op, more)
        try { return { to, res: await s3(to.url, { ...init, headers: to.headers || {} }) } }
        catch (e) {
          if (e.code === 'expired' && go === 0) continue
          if (e.code === 'expired') throw new Problem('clock')
          if (e.code === 'trouble' && go < 2) { await sleep(2000 * (go + 1), init.signal); continue }
          throw e
        }
      }
    }

    // --- counting what's there. Only our own folder is ever listed ---
    async function recount(signal) {
      const there = new Map(); let token = '', strays = 0
      do {
        const { res } = await signed('list', { token }, { method: 'GET', signal })
        const xml = new DOMParser().parseFromString(await res.text(), 'text/xml')
        const one = (el, tag) => el.getElementsByTagName(tag)[0]?.textContent || ''
        for (const el of xml.getElementsByTagName('Contents')) {
          const key = one(el, 'Key')
          if (!key.startsWith(state.folder)) throw new Problem('odd', 'list')
          const file = key.slice(state.folder.length)
          // only what the ship knows it stored, or what we'd have stored under this name
          if (have.has(file) || byName.has(file)) there.set(file, Number(one(el, 'Size'))); else if (file !== 'check.svg') strays++
        }
        token = one(xml, 'IsTruncated') === 'true' ? one(xml, 'NextContinuationToken') : ''
      } while (token)
      const found = [...there].filter(([k, n]) => have.get(k) !== n), gone = [...have.keys()].filter(k => !there.has(k))
      do {
        const f = found.splice(0, 500), g = gone.splice(0, 500)
        await ask('fix', { found: Object.fromEntries(f), gone: g, last: !found.length && !gone.length })
      } while (found.length || gone.length)
      have = there; note.strays = strays
    }

    // --- does the storage work? ---
    // A tiny picture is stored, looked at the way the desktop would, and deleted
    async function test() {
      await load()
      const where = state.link.where, file = new Blob(['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 8" width="8" height="8"><rect width="8" height="8" fill="#765"/></svg>'], { type: 'image/svg+xml' })
      const put = () => signed('try', { where, size: file.size, acl, delete: false }, { method: 'PUT', body: file })
      const sent = await put().catch(e => { if (!(acl && e.code === 'odd')) throw e; acl = false; return put() })
      let ok
      try { ok = await loads(sent.to.public + '?' + Date.now(), 20000) }
      finally { await signed('try', { where, delete: true }, { method: 'DELETE' }) }
      if (!ok) { await sleep(50); throw new Problem(blocked ? 'reload' : 'private') }
    }

    // --- Wikimedia, politely ---
    async function turn(signal) {
      for (;;) {
        const now = Date.now(), at = Math.max(nextAt, holdTill)
        if (now >= at) { nextAt = now + GAP; return }
        if (holdTill > now) { until = holdTill; tell('waiting') }
        await sleep(at - now, signal)
        if (phase === 'waiting') tell('copying')
      }
    }
    async function picture(w, signal) {
      if (!FROM.test(w.url)) throw new Skip('address')
      let lost = 0
      for (;;) {
        await turn(signal)
        let res
        try { res = await fetch(w.url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal }) }
        catch (e) {
          if (signal.aborted) throw signal.reason
          await sleep(50); if (blocked) { blocked = false; throw new Problem('reload') }
          if (++lost > 3) throw new Problem(navigator.onLine === false ? 'internet' : 'wikimedia', '', true)
          await sleep(3000 * lost ** 2, signal); continue
        }
        if (res.status === 429 || res.status >= 500) { // told to slow down: everything waits
          if (Date.now() >= holdTill) {
            if (++hold > 5) throw new Problem('wikimedia', String(res.status), true)
            const said = Number(res.headers.get('retry-after')) * 1000
            holdTill = Date.now() + Math.min(3600e3, Math.max(said || 0, 60e3 * 2 ** (hold - 1)))
          }
          continue
        }
        if (!res.ok) throw new Skip('status ' + res.status)
        const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
        if (!TYPES.includes(type) || !FROM.test(res.url) || Number(res.headers.get('content-length')) > MOST) { res.body?.cancel(); throw new Skip('type') }
        const parts = []; let size = 0
        try { for (const r = res.body.getReader(); ;) { const { done, value } = await r.read(); if (done) break; size += value.length; if (size > MOST) { r.cancel(); throw new Skip('size') } parts.push(value) } }
        catch (e) { if (signal.aborted) throw signal.reason; if (e instanceof Skip || ++lost > 3) throw e instanceof Skip ? e : new Problem('wikimedia', '', true); continue }
        nextAt = Math.max(nextAt, Date.now() + size / RATE * 1000 - GAP); hold = 0
        const blob = new Blob(parts, { type }), b = new Uint8Array(await blob.slice(0, 12).arrayBuffer())
        const real = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg' : b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 ? 'image/png'
          : String.fromCharCode(...b.slice(0, 4), ...b.slice(8, 12)) === 'RIFFWEBP' ? 'image/webp' : ''
        if (real !== type || size < 2000) throw new Skip('not a picture')
        let bitmap; try { bitmap = await createImageBitmap(blob) } catch { throw new Skip('not a picture') }
        if (w.w && w.h && Math.abs(bitmap.width / bitmap.height / (w.w / w.h) - 1) > .03) { bitmap.close(); throw new Skip('another shape') }
        return { blob, bitmap }
      }
    }

    // --- one work, start to end ---
    async function copy(w, signal) {
      const file = name(w)
      const { blob, bitmap } = await picture(w, signal)
      let made, light; try { ({ file: made, light } = await Wrap.wrap(w, blob, bitmap)) } finally { bitmap.close() }
      if (changed) { if (old) await load(); if (!plan().add.includes(w)) return true } // not wanted any more
      let sent
      try { sent = await signed('put', { name: file, size: made.size, acl }, { method: 'PUT', body: made, signal }) }
      catch (e) {
        if (e.code === 'full') return false
        if (!(acl && e.code === 'odd')) throw e
        acl = false // some buckets take no access setting on a file
        sent = await signed('put', { name: file, size: made.size, acl }, { method: 'PUT', body: made, signal })
      }
      if (!seen) await shows(sent.to.public)
      await ask('stored', { name: file, light, goal: target.count }); have.set(file, made.size); rest.delete(file); timed()
      return true
    }
    async function remove(file, signal) { await signed('delete', { name: file }, { method: 'DELETE', signal }); await ask('deleted', { name: file }); have.delete(file); rest.delete(file); state.out = state.out.filter(k => k !== file); removed = Date.now(); tell() }

    const same = (a, b) => a.length === b.size && a.every(k => b.has(k))
    async function run(signal) {
      problem = null; if (phase !== 'elsewhere') tell('checking')
      await load(); changed = false
      if (!state.deep) return tell('paused')
      if (state.link.is !== 'ready') return tell('unconnected')
      target = plan()
      // the owner hasn't agreed to the storage's address as it is now: nothing of it is shown
      if (have.size && state.agreed !== 'yes') throw new Problem(state.agreed)
      if (!state.run && !state.out.length) return tell('paused')
      await ask('begin', { goal: target.count })
      const beat = setInterval(() => ask('beat').catch(() => {}), 30000)
      let done = false; times = []
      try {
        await recount(signal)
        const up = [...have.keys()].find(k => !rest.has(k))
        if (!seen && up) await shows(state.base + up)
        // each round looks again at what the owner wants, and works toward that
        for (;;) {
          if (old) await load()
          changed = false
          const p = target = plan()
          // copied while the choice changed: not shown, and the owner is asked about it
          if (!same(p.rest, rest)) { await ask('rest', { rest: p.rest }); rest = new Set(p.rest); state.out = state.out.filter(k => rest.has(k)) }
          for (const file of state.out.filter(k => have.has(k))) { if (changed) break; tell('removing'); await remove(file, signal) }
          if (changed) continue
          if (!state.run) break
          if (!p.add.length) { done = true; break }
          const queue = p.add.slice(); let full = false, bad = null
          tell('copying')
          await Promise.all(Array.from({ length: AT_ONCE }, async () => {
            while (queue.length && !changed && !full && !bad) {
              const w = queue.shift()
              try { if (!await copy(w, signal)) full = true }
              catch (e) { if (e instanceof Skip) skip.add(name(w)); else bad ??= e }
              tell()
            }
          }))
          if (bad && !(changed && bad.code === 'paused')) throw bad
          if (full && !changed) { done = true; break }
        }
        await recount(signal); tell(state.run ? 'done' : 'paused')
      } catch (e) {
        // stopped halfway: a file on its way may have arrived or not. The ship's count
        // is right again once we've looked
        if (e === 'pause') await recount().catch(() => {})
        throw e
      } finally { clearInterval(beat); await ask('end', { done }).catch(() => {}) }
    }
    function go() {
      if (running) return running
      clearTimeout(later); stop = new AbortController()
      return running = run(stop.signal).catch(e => {
        if (e === 'pause') return tell('paused')
        if (e.code === 'paused') { changed = true; return }
        problem = e instanceof Problem ? e : new Problem('bug', String(e?.message || e))
        if (problem.code === 'busy') { problem = null; later = setTimeout(go, turnaround); target = plan(); return tell('elsewhere') }
        if (problem.code === 'space' && Date.now() - removed < CLEARING) { // full, but room is on its way
          problem = null; until = removed + CLEARING; later = setTimeout(go, until - Date.now()); return tell('clearing')
        }
        if (problem.again) later = setTimeout(go, retry)
        tell('stopped')
      }).finally(() => { running = null; if (changed) { changed = false; go() } })
    }
    // --- what the owner can do ---
    // What isn't in the new choice stops being shown with the same request. It's only
    // deleted after free()
    async function choose(amount, shares, more = {}) {
      if (!state) await load()
      const { rest, count } = Plan.plan({ works, have, amount, shares, may, skip, name })
      await ask('choose', { amount, shares, rest, goal: count, ...more }); await after()
    }
    async function halt() { if (!running) return; changed = false; stop.abort('pause'); await running.catch(() => {}) }
    async function after() { await load(); target = plan(); if (running) { changed = true; tell() } else await go() }
    addEventListener('pagehide', () => { if (running && state) post({ op: 'end', by: me }, { keepalive: true }).catch(() => {}) })
    addEventListener('pageshow', e => { if (e.persisted) go() })
    addEventListener('online', () => { if (phase === 'stopped' && problem?.again) go() })
    return {
      again: () => { skip.clear(); return go() },
      go, view, choose, test, busy: () => !!running,
      pause: async () => { await ask('run', { run: false }); await halt(); await load(); tell('paused') },
      resume: async () => { await ask('run', { run: true }); await after() },
      // what's stored stays, and is all that's wanted
      stop: async () => { await ask('run', { run: false }); await halt(); await load(); await ask('choose', { amount: { works: have.size - rest.size }, shares: state.shares, rest: [...rest], stop: true }); await load(); target = plan(); tell('paused') },
      keep: async () => { await ask('keep'); await load(); if (running) changed = true; tell() },
      free: async () => { await ask('free'); await after() },
      removeAll: async () => { await choose({ works: 0 }, state.shares); await ask('free'); await after() },
      startOver: async where => { await ask('forget', { where }); await after() },
      // the same bucket by another way: what's known of it stays
      agree: async where => { await ask('agree', { where }); await after() },
      preview: (amount, shares) => Plan.plan({ works, have, amount, shares, may, skip, name }),
    }
  }
  return { make, Problem }
})()
