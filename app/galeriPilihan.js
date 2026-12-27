// Used by the root gallery and all nested album views.
const compare = new Intl.Collator('id', {numeric:true, sensitivity:'base'}).compare
export const byAlbumName = (a,b) => compare(a.name.trim(), b.name.trim()) || compare(a.id,b.id)

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

// The server keeps full metadata. Give the browser a fresh sample from every
// real folder, including intermediate folders that also have their own photos.
export function makePool(sources) {
  const photos = [], videos = []
  const ids = new Set(), checksums = new Set()
  for (const {path, names, data} of shuffle(sources.slice())) {
    const albumId = path[1] || path[0]
    const album = names.join(' / ') || 'Dokumentasi'
    let pictures = 0, clips = 0
    for (const f of shuffle(data.files.slice())) {
      const video = f.kind === 'video'
      if (video ? clips >= 3 : f.kind !== 'photo' || pictures >= 8) continue
      if (!video && /\.(?:cr[23]|dng|nef|arw|raf|raw|orf|rw2|tiff?)$/i.test(f.name)) continue
      const digest = data.hashes?.get(f.id)
      if (ids.has(f.id) || (digest && checksums.has(digest))) continue
      ids.add(f.id)
      if (digest) checksums.add(digest)
      const item = {id:f.id, name:f.name, kind:f.kind, albumId, album}
      if (video) {
        videos.push({...item, path:path.join('/')})
        clips++
      } else {
        photos.push(item)
        pictures++
      }
      if (clips >= 3 && pictures >= 8) break
    }
  }
  return {photos, videos}
}

// Draw albums before files, so a large album cannot crowd out a small one.
// All descendants of an album share one slot, including videos.
export function selectMedia(pool, previous = []) {
  const groups = new Map()
  const used = new Set(previous.map(item => item?.id))
  const old = new Set(previous.map(item => item?.albumId))
  for (const file of [...pool.photos, ...pool.videos]) {
    if (!file.albumId || !file.id) continue
    if (!groups.has(file.albumId)) groups.set(file.albumId, {id:file.albumId, photo:[], video:[]})
    groups.get(file.albumId)[file.kind].push(file)
  }
  const albums = shuffle([...groups.values()])
  const chosen = new Set()
  function pick(kind) {
    // Prefer an unseen file from an album outside the previous draw.
    let best, rank = Infinity
    for (const group of albums) {
      if (chosen.has(group.id) || !group[kind].length) continue
      const repeat = group[kind].every(f => used.has(f.id))
      const score = 2 * Number(repeat) + Number(old.has(group.id))
      if (score < rank) { best = group; rank = score }
      if (rank === 0) break
    }
    if (!best) return
    chosen.add(best.id)
    const files = best[kind]
    const fresh = files.filter(item => !used.has(item.id))
    const options = fresh.length ? fresh : files
    return options[Math.floor(Math.random()*options.length)]
  }
  const photos = [], videos = []
  // Let mixed albums contribute photos as well as videos across visits.
  for (let n = 0; n < 10; n++) {
    const photo = pick('photo')
    if (!photo) break
    photos.push(photo)
  }
  for (let n = 0; n < 2; n++) {
    const clip = pick('video')
    if (!clip) break
    videos.push(clip)
  }
  while (photos.length + videos.length < 12) {
    const photo = pick('photo')
    if (!photo) break
    photos.push(photo)
  }
  // When the only video album already has a slot, alternate its media
  // instead of always excluding its photos (or always hiding its clips).
  if (!videos.length && photos.length) {
    const mixed = photos.findIndex(item => {
      const clips = groups.get(item.albumId).video
      if (!clips.length || clips.some(clip => used.has(clip.id))) return false
      return old.has(item.albumId) || Math.random() < .5
    })
    if (mixed >= 0) {
      const [item] = photos.splice(mixed,1)
      chosen.delete(item.albumId)
      videos.push(pick('video'))
    }
  }
  if (!photos.length) return videos
  shuffle(photos)
  videos.forEach((clip, i) => {
    const start = i ? 7 : 1
    photos.splice(Math.min(photos.length, start + Math.floor(Math.random()*5)), 0, clip)
  })
  return photos
}
