import {driveId,folders,subalbums} from '../../data.js'
import {makePool, poskoId} from '../../galeriPilihan.js'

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

async function listFromDrive(id, key) {
  const files = new Map()
  const hashes = new Map()
  const query = new URLSearchParams({
    q: "'" + id + "' in parents and trashed=false",
    pageSize: "1000",
    fields: id === poskoId
      ? "nextPageToken,incompleteSearch,files(id,name,mimeType,createdTime,md5Checksum)"
      : "nextPageToken,incompleteSearch,files(id,name,mimeType,createdTime)",
    supportsAllDrives: "true",
    includeItemsFromAllDrives: "true"
  })
  // One deadline for all pages. Never put credentials in a URL or the client.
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
      if (type && valid(f.id)) {
        if (f.md5Checksum) hashes.set(f.id, f.md5Checksum)
        files.set(f.id, { id: f.id, name: f.name, kind: type, createdTime: f.createdTime })
      }
    }
    if (!data.nextPageToken) break
    if (tokens.has(data.nextPageToken)) throw Error("Repeated Drive page")
    tokens.add(data.nextPageToken)
    query.set("pageToken", data.nextPageToken)
  }
  // Sort after pagination. A newly uploaded photo may have an older filename.
  const sorted = [...files.values()].sort((a, b) => timestamp(b) - timestamp(a) ||
    a.name.localeCompare(b.name, "id", { numeric: true }))
  return { files: sorted, mode: "api", partial, hashes }
}

async function loadFolder(id) {
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim()
  if (key) {
    try {
      const data = await listFromDrive(id, key)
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

async function readFolder(id, fresh = false) {
  if (inFlight.has(id)) return inFlight.get(id)
  const saved = cache.get(id)
  if (!fresh && saved && saved.expires > Date.now()) return saved.value
  const task = loadFolder(id).then(value => {
    if (cache.size >= 100 && !cache.has(id)) cache.delete(cache.keys().next().value)
    cache.set(id, { expires: Date.now() + TTL, value })
    return value
  }).finally(() => inFlight.delete(id))
  inFlight.set(id, task)
  return task
}

// Only public video files listed in Random di POSKO can be streamed through this route.
// Forward a single byte range, including a seek to the MP4 index at the end of a file.
async function poskoVideo(req, id) {
  const error = status => new Response(null, {status, headers: {'Cache-Control': 'no-store'}})
  if (!valid(id)) return error(400)
  if (req.headers.get('sec-fetch-site') === 'cross-site') return error(403)
  const key = process.env.GOOGLE_DRIVE_API_KEY?.trim()
  if (!key) return error(503)
  const range = req.headers.get('range')
  if (range && !/^bytes=(?:\d{1,16}-\d{0,16}|-\d{1,16})$/.test(range)) return error(416)
  const album = await readFolder(poskoId)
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
  if (path[0] !== driveId || path.length > 8 || !path.every(valid)) return new Response(null, {status:400})
  const headers = { "Cache-Control": "private, no-store" }
  try {
    if (params.has('video')) return await poskoVideo(req, params.get('video'))
    // A fixed, verified public subfolder. Do not enumerate the entire Drive on home visits.
    if (params.get("pilihan") === "1") {
      const source = await readFolder(poskoId, params.get("refresh") === "1")
      const pool = makePool(source.files, source.hashes)
      return Response.json(pool, { headers })
    }
    // Validate new subfolders against the parent. Separate Vercel instances may
    // still have a parent list from before the new folder was created.
    for (let i = 1; i < path.length; i++) {
      const parent = path[i-1], child = path[i]
      const known = parent === driveId ? folders : subalbums[parent] || []
      if (known.some(f => f.id === child)) continue
      const contains = data => data.files.some(f => f.kind === "folder" && f.id === child)
      const cached = cache.get(parent)?.expires > Date.now()
      if (!contains(await readFolder(parent)) && !(cached && contains(await readFolder(parent, true)))) {
        return new Response(null, {status:404, headers})
      }
    }
    const data = await readFolder(path.at(-1), params.get("refresh") === "1")
    const {files, mode, partial} = data
    return Response.json({files, mode, partial}, { headers })
  } catch {
    return Response.json({ files: [], mode: "offline", partial: true }, {status:503, headers})
  }
}
