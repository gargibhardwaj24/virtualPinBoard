import { STORAGE_KEY } from './constants'

export const uid = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

export const randRange = (a, b) => a + Math.random() * (b - a)

/* ------------------------------------------------------------------ storage */

export function loadBoard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const data = JSON.parse(raw)
    if (!data || !Array.isArray(data.notes)) return null
    return data
  } catch (err) {
    console.warn('[pinboard] could not read saved board', err)
    return null
  }
}

export function saveBoard(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return { ok: true }
  } catch (err) {
    // Almost always the 5MB quota, hit by pasting in big photos.
    console.warn('[pinboard] could not save board', err)
    return { ok: false, error: err }
  }
}

/* ------------------------------------------------------------------- images */

/**
 * Shrinks a picked image before it ever reaches storage. Full-size phone
 * photos blow through the localStorage quota after two or three pins.
 */
export function readImageFile(file, maxEdge = 1000, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('not an image'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(reader.error)
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('could not decode image'))
      img.onload = () => {
        const ratio = Math.min(1, maxEdge / Math.max(img.width, img.height))
        const w = Math.round(img.width * ratio)
        const h = Math.round(img.height * ratio)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.imageSmoothingQuality = 'high'
        ctx.drawImage(img, 0, 0, w, h)
        // PNGs with transparency would go black as JPEG, so keep those as PNG.
        const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
        resolve({ src: canvas.toDataURL(type, quality), w, h })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })
}

/* -------------------------------------------------------------------- misc */

export function formatStamp(ts) {
  const d = new Date(ts)
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return { dd, mm, yy: String(d.getFullYear()).slice(2), time: d.toTimeString().slice(0, 5) }
}

export function relativeTime(ts) {
  const diff = Date.now() - ts
  const min = Math.round(diff / 60000)
  if (min < 1) return 'just now'
  if (min < 60) return `${min}m ago`
  const hr = Math.round(min / 60)
  if (hr < 24) return `${hr}h ago`
  const day = Math.round(hr / 24)
  if (day < 7) return `${day}d ago`
  return new Date(ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

/** Zigzag / perforated clip-paths, generated once and reused. */
export function zigzagPath(teeth = 18, depth = 2.2) {
  const pts = ['0% 0%', '100% 0%']
  const step = 100 / teeth
  for (let i = teeth; i > 0; i--) {
    pts.push(`${(i - 0.5) * step}% ${100 - depth}%`)
    pts.push(`${(i - 1) * step}% 100%`)
  }
  return `polygon(${pts.join(',')})`
}

export function tornPath(seed = 1) {
  const rows = 14
  const top = []
  const bottom = []
  let s = seed * 9301
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  for (let i = 0; i <= rows; i++) {
    const p = (i / rows) * 100
    top.push(`${p}% ${1 + rnd() * 2.6}%`)
  }
  for (let i = rows; i >= 0; i--) {
    const p = (i / rows) * 100
    bottom.push(`${p}% ${97.4 - rnd() * 2.6}%`)
  }
  return `polygon(${[...top, ...bottom].join(',')})`
}
