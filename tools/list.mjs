// Makes /desk/web/works.gz, the list of works as the pages have it: 0.2.0's, with the
// corrections in changes.json and the links to Wikipedia.
//
//   git show 099c55b:desk/web/works.gz > /tmp/works.gz
//   node list.mjs /tmp/works.gz wikipedia-links.json ../desk/web/works.gz
//   node slim.mjs ../desk/web/works.gz > ../desk/web/works.txt
//
// wikipedia-links.json: {"work": {Wikidata number: address}, "artist": {the same}}, the
// article about the work itself, and the one about who made it.
import { readFileSync, writeFileSync } from 'node:fs'
import { gunzipSync, gzipSync } from 'node:zlib'
import vm from 'node:vm'

const [from, links, to] = process.argv.slice(2)
const text = gunzipSync(readFileSync(from)).toString('utf8')
const { WORKS, KINDS } = vm.runInNewContext(text + ';({ WORKS, KINDS })', {})
const wiki = JSON.parse(readFileSync(links)), change = JSON.parse(readFileSync(new URL('changes.json', import.meta.url)))

const article = u => {
  if (!u) return ''
  const m = u.match(/^https:\/\/en\.wikipedia\.org\/wiki\/([^\t?#]+)$/)
  if (!m) throw new Error('not an article: ' + u)
  return decodeURIComponent(m[1]).replace(/_/g, ' ')
}
// The article is about the artist named with the work. Wikidata may have another one for
// a work of two, so it's the one most works of that name have
const count = new Map()
for (const w of WORKS) {
  const a = article(wiki.artist[w.id]), c = count.get(w.artist) ?? count.set(w.artist, new Map()).get(w.artist)
  if (a) c.set(a, (c.get(a) ?? 0) + 1)
}
const of = new Map([...count].map(([name, c]) => [name, change.noArticle.includes(name) ? '' : [...c].sort((a, b) => b[1] - a[1])[0]?.[0] ?? '']))
for (const [name, a] of Object.entries(change.article)) of.set(name, a)
for (const [id, c] of Object.entries(change.works)) {
  const w = WORKS.find(w => w.id === id)
  if (!w) throw new Error('not in the list: ' + id)
  for (const k of ['year', 'artist', 'title', 'out']) if (c[k] !== undefined) w[k] = c[k]
}

const T = [...new Set(WORKS.map(w => w.type))].sort(), A = [...new Set(WORKS.map(w => w.artist))]
const line = w => {
  const m = w.url.match(/\/thumb\/\w\/(\w\w)\/([^/]+)\/1920px-([^/]+)$/)
  const name = decodeURIComponent(m[2]).replace(/_/g, ' '), bare = name.replace(/\.[^.]*$/, ''), own = change.articleOfWork[w.id] ?? article(wiki.work[w.id])
  const out = [w.id.slice(1), T.indexOf(w.type), w.h, w.bytes / 1000, w.year ?? '', A.indexOf(w.artist), w.title === bare ? '=' : w.title, m[1], name,
    m[3] === m[2] ? '' : m[3], w.original ?? '', w.ours ? 1 : '', own === w.title ? '=' : own, w.out ? 1 : '']
  if (out.some(x => /[\t\n]/.test(String(x)))) throw new Error('a tab in ' + w.id)
  return out.join('\t').replace(/\t+$/, '')
}
const js = "// The works: Wikidata number, type, height at 1920 wide, kB, year, artist, title, folder, file, its name if another, original title, 1 if the English is our translation, its article in Wikipedia, 1 if it's no longer used\n"
  + 'const KINDS=' + JSON.stringify(KINDS) + '\n'
  + 'const WORKS=(()=>{const T=' + JSON.stringify(T) + ',A=' + JSON.stringify(A) + ',P=' + JSON.stringify(A.map(a => { const p = of.get(a) ?? ''; return p === a ? 1 : p })) + '\n'
  + "const enc=s=>encodeURIComponent(s).replace(/['()*!]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase())\n"
  + 'return ' + JSON.stringify(WORKS.map(line).join('\n')) + String.raw`.split('\n').map(l=>{const[i,t,h,k,y,a,n,d,f,z,o,m,p,x]=l.split('\t'),u=enc(f.replace(/ /g,'_')),title=n==='='?f.replace(/\.[^.]*$/,''):n
return{id:'Q'+i,type:T[t],title,artist:A[a],year:y?+y||y:null,w:1920,h:+h,bytes:k*1000,folder:d,file:u,thumb:z||'',url:'https://thumb.wikimedia.org/wikipedia/commons/thumb/'+d[0]+'/'+d+'/'+u+'/1920px-'+(z||u),article:p==='='?title:p||'',about:P[a]===1?A[a]:P[a],...(o&&{original:o,ours:!!m}),...(x&&{out:true})}})})()
`
writeFileSync(to, gzipSync(js, { level: 9 }))

// the same works, pictures and names as before, but for the changes
const now = vm.runInNewContext(js + ';WORKS', {})
if (now.length !== WORKS.length) throw new Error('works lost')
now.forEach((w, i) => { for (const k of ['id', 'type', 'title', 'artist', 'year', 'h', 'bytes', 'url', 'original', 'ours']) if (w[k] !== WORKS[i][k]) throw new Error(w.id + ' ' + k + ': ' + w[k] + ' / ' + WORKS[i][k]) })
console.log(now.length, 'works,', now.filter(w => w.article).length, 'with an article,', now.filter(w => !w.article && w.about).length, 'by someone with one,', now.filter(w => !w.article && !w.about).length, 'with neither,', now.filter(w => w.out).length, 'out')
