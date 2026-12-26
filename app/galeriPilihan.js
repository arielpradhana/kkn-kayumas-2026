// DOKUMENTASI / Random di POSKO
export const poskoId = '1LA3R-3Nenf7eFLUvejPbIjDmJhhn4Mx_'
const compare = new Intl.Collator('id', { numeric: true, sensitivity: 'base' }).compare
const key = name => name.normalize('NFKC').toLowerCase().trim()
  .replace(/^(?:(?:copy|salinan)(?: of| dari)?[ _-]+)+/, '')
  .replace(/(?:(?:\.(?:jpe?g|png|webp|avif|heic|heif|gif|mov|mp4|m4v|webm|avi|mkv|3gp))|(?:\s*\(\d+\))|(?:[ _-]+(?:copy|salinan|edited|edit)(?: \d+)?))+$/i, '')
  .replace(/\d+/g, n => n.replace(/^0+(?=\d)/, ''))

// Keep the original positions in filename order, independent of upload time.
export function makePool(files, hashes) {
  const ids = new Set(), names = new Set(), contents = new Set()
  const photos = [], videos = []
  for (const file of files) {
    const { id, name, kind } = file
    if (!id || !name || ids.has(id) || (kind !== 'photo' && kind !== 'video')) continue
    if (kind === 'photo' && /\.(?:cr[23]|dng|nef|arw|raf|raw|orf|rw2|tiff?)$/i.test(name)) continue
    const identity = kind + ':' + (key(name) || name.toLowerCase())
    const digest = hashes?.get(id)
    if (names.has(identity) || (digest && contents.has(digest))) continue
    if (digest) contents.add(digest)
    ids.add(id)
    names.add(identity)
    const target = kind === 'photo' ? photos : videos
    target.push({id, name, kind})
  }
  const order = (a, b) => compare(a.name, b.name) || compare(a.id, b.id)
  return { photos: photos.sort(order), videos: videos.sort(order) }
}

// Count valid continuations at each index so even files in the middle get a
// chance. No retries, no shrinking the gap by filtering the previous draw first.
function spaced(list, limit, previous) {
  const n = list.length
  if (!n || !limit) return []
  const count = Math.min(limit, Math.max(1, Math.floor(n / 2)))
  const gap = Math.max(2, Math.floor(n / (count + 2)))
  function draw(exclude) {
    const ways = Array.from({ length: count + 1 }, () => new Float64Array(n + gap))
    ways[0].fill(1)
    for (let left = 1; left <= count; left++) {
      for (let i = n - 1; i >= 0; i--) {
        const take = exclude.has(list[i].id) ? 0 : ways[left - 1][i + gap]
        ways[left][i] = ways[left][i + 1] + take
      }
    }
    if (!ways[count][0]) return null
    const result = []
    for (let i = 0, left = count; left > 0;) {
      const skip = ways[left][i + 1]
      if (Math.random() * ways[left][i] < skip || exclude.has(list[i].id)) {
        i++
      } else {
        result.push(list[i])
        left--
        i += gap
      }
    }
    return result
  }
  // For tiny albums prioritize spacing within the new set over avoiding repeats.
  return draw(previous) || draw(new Set())
}

function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

export function selectMedia(pool, lastIds = []) {
  const previous = new Set(lastIds)
  const clips = spaced(pool.videos, pool.photos.length ? 2 : 12, previous)
  const photos = shuffle(spaced(pool.photos, 12 - clips.length, previous))
  const cover = photos.findIndex(item => item.id !== lastIds[0])
  if (cover > 0) photos.unshift(...photos.splice(cover, 1))
  // Preserve a photo on the large cover. Keep video previews apart.
  if (!photos.length) return shuffle(clips)
  for (const [index, clip] of clips.entries()) {
    const start = index ? 7 : 1
    photos.splice(Math.min(photos.length, start + Math.floor(Math.random() * 5)), 0, clip)
  }
  return photos
}
