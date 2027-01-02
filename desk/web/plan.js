// Which pictures should be in the bucket. No network, no page: numbers in, a list out.
'use strict'
const Plan = (() => {
  // a fixed shuffle, so the same settings always choose the same works
  const mix = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ h >>> 15) >>> 0 }
  const GROW = 1.36 // a picture in its SVG frame, against the picture alone
  const guess = w => Math.ceil(w.bytes * GROW * 1.1) + 3000 // a little over, so the limit holds

  // n works shared out by weight; a type that runs out passes its share on
  function share(n, types) {
    const got = new Map(types.map(t => [t.id, 0]))
    let open = types.filter(t => t.weight > 0 && t.size > 0), left = Math.min(n, open.reduce((a, t) => a + t.size, 0))
    while (left > 0 && open.length) {
      const sum = open.reduce((a, t) => a + t.weight, 0), round = left
      const parts = open.map(t => ({ t, exact: round * t.weight / sum })).map(p => ({ ...p, whole: Math.floor(p.exact) }))
      let over = round - parts.reduce((a, p) => a + p.whole, 0)
      parts.sort((a, b) => (b.exact - b.whole) - (a.exact - a.whole) || (a.t.id < b.t.id ? -1 : 1))
      for (const p of parts) {
        const want = p.whole + (over > 0 ? 1 : 0); if (over > 0) over--
        const add = Math.min(want, p.t.size - got.get(p.t.id))
        got.set(p.t.id, got.get(p.t.id) + add); left -= add
      }
      open = open.filter(t => got.get(t.id) < t.size)
    }
    return got
  }

  // works: [{id, type, bytes}], have: Map of name to bytes, amount: {works: n} or {bytes: n},
  // out on a work: no longer in the list, only here to be known and deleted.
  // shares: {type: weight}, may(work): false for what the owner has switched off
  function plan({ works, have, amount, shares, may = () => true, skip = new Set(), name = w => w.id.toLowerCase() + '.svg' }) {
    const by = new Map()
    for (const w of works) {
      if (w.out || !may(w) || skip.has(name(w))) continue
      if (!by.has(w.type)) by.set(w.type, [])
      by.get(w.type).push(w)
    }
    const order = w => [have.has(name(w)) ? 0 : 1, mix(w.id)]
    const types = [...by].map(([id, list]) => {
      list = list.map(w => [order(w), w]).sort((a, b) => a[0][0] - b[0][0] || a[0][1] - b[0][1] || (a[1].id < b[1].id ? -1 : 1)).map(p => p[1])
      return { id, list, size: list.length, weight: shares[id] ?? 0 }
    })
    const choose = n => { const got = share(n, types); return { got, list: types.flatMap(t => t.list.slice(0, got.get(t.id))) } }
    const size = list => list.reduce((a, w) => a + (have.get(name(w)) ?? guess(w)), 0)
    const most = types.reduce((a, t) => a + (t.weight > 0 ? t.size : 0), 0)
    let n = Math.min(amount.works ?? most, most)
    if (amount.bytes !== undefined) {
      let lo = 0, hi = most
      while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); size(choose(mid).list) <= amount.bytes ? lo = mid : hi = mid - 1 }
      n = lo
    }
    const { got, list } = choose(n), want = new Set(list.map(name))
    // the order to copy in: the kinds take turns by their shares, counting what's there,
    // so that a part of the pictures already has the mix that was chosen
    const queue = types.flatMap(t => {
      const mine = t.list.slice(0, got.get(t.id)), there = mine.filter(w => have.has(name(w))).length
      return mine.slice(there).map((w, i) => ({ w, at: (there + i + .5) / mine.length }))
    }).sort((a, b) => a.at - b.at || mix(a.w.id) - mix(b.w.id))
    return {
      count: list.length, bytes: size(list), perType: Object.fromEntries(got), most,
      add: queue.map(q => q.w), addBytes: queue.reduce((a, q) => a + guess(q.w), 0),
      rest: [...have.keys()].filter(k => !want.has(k)),
    }
  }
  return { plan, share, guess }
})()
if (typeof module !== 'undefined') module.exports = Plan
