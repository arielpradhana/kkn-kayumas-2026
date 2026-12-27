import {driveId,folders,subalbums} from '../../data.js'
import {makePool} from '../../galeriPilihan.js'

// Only the shared Kayumas tree. Never forward cookies, sign-in pages or private URLs.
const valid=id=>/^[A-Za-z0-9_-]{12,90}$/.test(id)
const cache=new Map()
const clean=s=>s.replace(/<[^>]*>/g,' ').replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&#(\d+);/g,(_,i)=>String.fromCharCode(Number(i))).replace(/\s+/g,' ').trim().slice(0,150)
const kind=(name,t='')=>/folder/i.test(t)?'folder':/image\//.test(t)||/\.(jpe?g|png|heif|heic|webp|avif|gif|dng|cr3|tiff?)$/i.test(name)?'photo':/video\//.test(t)||/\.(mp4|m4v|mov|mkv|avi|webm|3gp)$/i.test(name)?'video':null

function publicRows(html){
 const all=new Map()
 const add=(id,name,k)=>{if(valid(id)&&name&&k)all.set(id,{id,name,kind:k})}
 // Public folder embed includes one anchor per shared file.
 for(const a of html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
    const m=a[1].match(/(?:\/(folders|file\/d)\/|[?&]id=)([\w-]{12,90})/i)
    if(!m)continue
    const name=clean(a[2].match(/class="[^"]*flip-entry-title[^"]*"[^>]*>([^<]+)/i)?.[1]||a[2])
    add(m[2],name,kind(name,m[1]))
 }
 if(!all.size)for(const row of html.split(/data-id="/).slice(1)){
   const id=row.split('"')[0],r=row.slice(0,18000)
   const name=clean(r.match(/class="[^"]*\b(?:KL4NAf|Q5txwe|flip-entry-title)\b[^"]*"[^>]*>([^<]+)/i)?.[1]||r.match(/>([^<>]{1,115}\.(?:jpe?g|png|heif|heic|webp|dng|mp4|mov|m4v|avi|webm))</i)?.[1]||r.match(/aria-label="([^"]+?) (?:Shared folder|folder|Folder bersama)/i)?.[1]||'')
   add(id,name,kind(name,r.match(/data-type="([^"]+)/)?.[1]||r.match(/application\/vnd\.google-apps\.folder|Shared folder|Folder bersama/i)?.[0]))
 }
 return [...all.values()]
}

const inFlight = new Map()
const TTL = 45_000
const timestamp = file => Date.parse(file.createdTime) || 0

// Group sibling lookups, keeping the true parent of each file. When Drive
// omits the parents field the caller retries those folders individually.
async function listFromDrive(ids, key) {
  const groups = new Map(ids.map(id => [id, {files:new Map(), hashes:new Map()}]))
  const parents = ids.map(id => "'" + id + "' in parents").join(" or ")
  const query = new URLSearchParams({
    q: (ids.length === 1 ? parents : "(" + parents + ")") + " and trashed=false",
    pageSize: "1000",
    fields: "nextPageToken,incompleteSearch,files(id,name,mimeType,parents,createdTime,md5Checksum)",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true"
  })
  const signal = AbortSignal.timeout(10_000)
  let partial = false
  const tokens = new Set()
  for (;;) {
    const res = await fetch("https://www.googleapis.com/drive/v3/files?" + query, {
      headers: { "X-Goog-Api-Key": key }, cache: "no-store", redirect: "error", signal
    })
    if (!res.ok) throw Error("Drive HTTP " + res.status)
    const data = await res.json()
    if (!Array.isArray(data.files)) throw Error("Invalid Drive response")
    partial ||= Boolean(data.incompleteSearch)
    for (const f of data.files) {
      const type = kind(f.name, f.mimeType)
      if (!type || !valid(f.id)) continue
      const parent = ids.length === 1 ? ids[0] : f.parents?.find(id => groups.has(id))
      if (!parent) throw Error("Missing parent")
      const group = groups.get(parent)
      if (f.md5Checksum) group.hashes.set(f.id, f.md5Checksum)
      group.files.set(f.id, {id:f.id, name:f.name, kind:type, createdTime:f.createdTime})
    }
    if (!data.nextPageToken) break
    if (tokens.has(data.nextPageToken)) throw Error("Repeated Drive page")
    tokens.add(data.nextPageToken)
    query.set("pageToken", data.nextPageToken)
  }
  if (partial && ids.length > 1) throw Error("Incomplete search")
  const results = new Map()
  for (const [id, {files, hashes}] of groups) {
    const sorted = [...files.values()].sort((a, b) => timestamp(b) - timestamp(a) ||
      a.name.localeCompare(b.name, "id", {numeric:true}))
    results.set(id, {files:sorted, mode:"api", partial, hashes})
  }
  return results
}

async function loadFolder(id) {
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim()
  if (key) {
    try {
      const data = (await listFromDrive([id], key)).get(id)
      // The configured root contains the day folders. An empty root may mean lost access.
      if (data.files.length || id !== driveId) return data
    } catch (err) {
      // Log only an HTTP status. Avoid logging headers, keys or private file data.
      console.warn("Album Kayumas:", /^Drive HTTP \d+$/.test(err.message) ? err.message : "Drive belum dapat dibaca")
    }
  }
  for (const url of ["https://drive.google.com/embeddedfolderview?id="+id,
                      "https://drive.google.com/drive/folders/"+id+"?hl=en"]) {
    try {
      const res = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(4_000),
        headers: { Accept: "text/html" } })
      if (!res.ok || new URL(res.url).hostname !== "drive.google.com") continue
      const rows = publicRows(await res.text())
      if (rows.length) return { files: rows, mode: "embed", partial: true }
    } catch {}
  }
  throw Error("unavailable")
}

function remember(id, value) {
  if (cache.size >= 100 && !cache.has(id)) cache.delete(cache.keys().next().value)
  cache.set(id, { expires: Date.now() + TTL, value })
  return value
}

async function readFolder(id, fresh = false) {
  if (inFlight.has(id)) return inFlight.get(id)
  const saved = cache.get(id)
  if (!fresh && saved && saved.expires > Date.now()) return saved.value
  const task = loadFolder(id).then(value => remember(id, value)).finally(() => inFlight.delete(id))
  inFlight.set(id, task)
  return task
}

async function parallel(list, limit, work) {
  let index = 0
  const worker = async () => {
    while (index < list.length) await work(list[index++])
  }
  await Promise.all(Array.from({length:Math.min(limit,list.length)}, worker))
}

async function readLevel(level, fresh, deadline) {
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim()
  const missing = [], singles = []
  for (const folder of level) {
    const saved = cache.get(folder.id)
    if (!fresh && saved?.expires > Date.now()) folder.data = saved.value
    else if (key && !inFlight.has(folder.id)) missing.push(folder)
    else singles.push(folder)
  }
  const batches = []
  while (missing.length) batches.push(missing.splice(0, 8))
  await parallel(batches, 4, async batch => {
    if (Date.now() >= deadline) return
    if (batch.length === 1) { singles.push(batch[0]); return }
    try {
      const result = await listFromDrive(batch.map(f=>f.id),key)
      for (const f of batch) f.data = remember(f.id, result.get(f.id))
    } catch {
      singles.push(...batch)
    }
  })
  await parallel(singles, 5, async f => {
    if (Date.now() >= deadline) return
    try { f.data = await readFolder(f.id, fresh) } catch { /* Keep the other albums available. */ }
  })
}

// Start at the shared documentation root. Never trust folder IDs from a
// browser when discovering the featured collection, including new albums.
async function collectSources(fresh) {
  const deadline = Date.now() + 16_000
  const root = await readFolder(driveId, fresh)
  const sources = []
  const seen = new Set([driveId])
  let level = [{id:driveId, path:[driveId], names:[], data:root}]
  let partial = false
  while (level.length) {
    const next = []
    for (const current of level) {
      const {path, names, data} = current
      if (!data) { partial = true; continue }
      partial ||= data.partial
      sources.push(current)
      for (const f of data.files) {
        if (f.kind !== 'folder' || seen.has(f.id)) continue
        seen.add(f.id)
        next.push({id:f.id, path:[...path,f.id], names:[...names,f.name]})
      }
    }
    if (!next.length) break
    if (Date.now() >= deadline) { partial = true; break }
    // Keep slow siblings from delaying already available albums past the UI
    // timeout. Late responses may still warm the short-lived folder cache.
    let timer
    try {
      await Promise.race([
        readLevel(next, fresh, deadline),
        new Promise(resolve => {timer = setTimeout(resolve, deadline - Date.now())})
      ])
    } finally {
      clearTimeout(timer)
    }
    level = next
  }
  return {sources, partial}
}

let collecting
function sharedSources(fresh) {
  if (!collecting) collecting = collectSources(fresh).finally(() => {collecting = null})
  return collecting
}

// Resolve a path one step at a time. For streaming, require a live Drive
// listing at every step, even for albums that exist in the offline index.
async function inGallery(path, strict) {
  for (let i=1; i<path.length; i++) {
    const parent = path[i-1], child = path[i]
    const known = parent === driveId ? folders : subalbums[parent] || []
    if (!strict && known.some(f => f.id === child)) continue
    const contains = data => (!strict || data.mode === 'api') &&
      data.files.some(f => f.kind === 'folder' && f.id === child)
    const cached = cache.get(parent)?.expires > Date.now()
    if (!contains(await readFolder(parent)) && !(cached && contains(await readFolder(parent, true)))) return false
  }
  return true
}

async function galleryVideo(req, id, path) {
  const error = status => new Response(null, {status, headers: {'Cache-Control': 'no-store'}})
  if (!valid(id)) return error(400)
  if (req.headers.get('sec-fetch-site') === 'cross-site') return error(403)
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim()
  if (!key) return error(503)
  const range = req.headers.get('range')
  if (range && !/^bytes=(?:\d{1,16}-\d{0,16}|-\d{1,16})$/.test(range)) return error(416)
  if (!await inGallery(path, true)) return error(404)
  const album = await readFolder(path.at(-1))
  if (album.mode !== 'api' || !album.files.some(f => f.id === id && f.kind === 'video')) {
    return error(404)
  }
  const headers = {'X-Goog-Api-Key': key, 'Accept-Encoding': 'identity'}
  if (range) headers.Range = range
  const upstream = await fetch('https://www.googleapis.com/drive/v3/files/' + id +
    '?alt=media&supportsAllDrives=true', {
    headers, signal: req.signal, redirect: 'error', cache: 'no-store'
  })
  const mime = upstream.headers.get('content-type')?.split(';')[0].trim().toLowerCase()
  if (![200, 206].includes(upstream.status) || !/^video\/[\w.+-]+$/.test(mime || '')) {
    await upstream.body?.cancel()
    return error(upstream.status === 416 ? 416 : 502)
  }
  const output = new Headers({
    'Content-Type': mime, 'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=300', 'X-Content-Type-Options': 'nosniff',
    'Cross-Origin-Resource-Policy': 'same-origin'
  })
  for (const name of ['content-length','content-range','etag','last-modified']) {
    const value = upstream.headers.get(name)
    if (value) output.set(name, value)
  }
  if (req.method === 'HEAD') await upstream.body?.cancel()
  // Pass the stream through without buffering the entire file in the function.
  return new Response(req.method === 'HEAD' ? null : upstream.body, {status:upstream.status, headers:output})
}

export async function GET(req) {
  const params = new URL(req.url).searchParams
  const path = (params.get("path") || driveId).split("/")
  if (path[0] !== driveId || new Set(path).size !== path.length || !path.every(valid)) return new Response(null, {status:400})
  const headers = { "Cache-Control": "private, no-store" }
  try {
    if (params.has('video')) return await galleryVideo(req, params.get('video'), path)
    if (params.get("pilihan") === "1") {
      const {sources, partial} = await sharedSources(params.get("refresh") === "1")
      const pool = makePool(sources)
      return Response.json({...pool, partial}, { headers })
    }
    if (!await inGallery(path, false)) return new Response(null, {status:404, headers})
    const data = await readFolder(path.at(-1), params.get("refresh") === "1")
    const {files, mode, partial} = data
    return Response.json({files, mode, partial}, { headers })
  } catch {
    return Response.json({ files: [], mode: "offline", partial: true }, {status:503, headers})
  }
}
