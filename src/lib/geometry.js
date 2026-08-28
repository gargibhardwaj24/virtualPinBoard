/**
 * The board is now an INFINITE canvas. Notes live in a single world space of
 * plain pixels; a camera pan/zoom transform decides how that world is shown.
 *
 * Positions are stored as `x`, `y` in world pixels. Old saved notes used
 * normalised `nx`/`ny` fractions — those are converted to world pixels on load
 * (see DEFAULT_W / DEFAULT_H) so nothing breaks.
 */

/** World size that old normalised positions map onto; also the cork backdrop size. */
export const DEFAULT_W = 1520
export const DEFAULT_H = 1020

export const MOBILE_BREAKPOINT = 760

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

/** Migrate a persisted note's normalised position into world pixels. */
export function toWorld(note) {
  if (note.nx != null && note.ny != null) {
    return { x: note.nx * DEFAULT_W, y: note.ny * DEFAULT_H }
  }
  return { x: note.x ?? 0, y: note.y ?? 0 }
}

/**
 * Rough rendered height, needed before the note exists in the DOM so the
 * placement search has something to avoid. Close enough for scatter purposes.
 */
const TEXT_HEIGHTS = {
  sticky: 210,
  index: 172,
  receipt: 236,
  ticket: 112,
  torn: 152,
  letter: 174,
  stamp: 164,
  label: 138,
  gingham: 244,
  bloom: 252,
  doily: 238,
  poster: 268,
}

export function estimateHeight(template, note) {
  if (note?.image?.w) {
    const imgH = (template.w - photoPadding(template.id).x) * (note.image.h / note.image.w)
    return Math.round(imgH + photoPadding(template.id).y)
  }
  const base = TEXT_HEIGHTS[template.id] || 200
  const extra = Math.max(0, ((note?.text?.length || 0) - 90) * 0.55)
  return Math.round(base + extra)
}

function photoPadding(id) {
  switch (id) {
    case 'polaroid':
      return { x: 22, y: 66 }
    case 'washi':
      return { x: 10, y: 10 }
    case 'filmstrip':
      return { x: 16, y: 58 }
    case 'photostamp':
      return { x: 20, y: 46 }
    default:
      return { x: 16, y: 16 }
  }
}

/**
 * Finds a resting place for a new note on the infinite canvas: sample spots
 * around the centroid of the existing notes (or the origin when it's empty)
 * and keep the one furthest from everything already pinned.
 */
export function findSpot(notes, size, rng = Math.random) {
  const w = size.w
  const h = size.h || size.w

  const cx = notes.length ? notes.reduce((a, n) => a + toWorld(n).x, 0) / notes.length : 0
  const cy = notes.length ? notes.reduce((a, n) => a + toWorld(n).y, 0) / notes.length : 0
  const radius = notes.length ? 420 : 160

  let best = null
  let bestScore = -Infinity

  for (let i = 0; i < 60; i++) {
    const x = cx + (rng() * 2 - 1) * radius
    const y = cy + (rng() * 2 - 1) * radius

    let score = Infinity
    for (const n of notes) {
      const p = toWorld(n)
      const dx = Math.abs(p.x + (n.w || 220) / 2 - (x + w / 2))
      const dy = Math.abs(p.y + (n.h || 220) / 2 - (y + h / 2))
      const gapX = dx - (w + (n.w || 220)) / 2
      const gapY = dy - (h + (n.h || 220)) / 2
      score = Math.min(score, Math.max(gapX, gapY))
    }

    if (score === Infinity) score = 999
    const centreBias = 1 - Math.hypot((x + w / 2) - cx, (y + h / 2) - cy) / 1400
    const total = score + centreBias * 40

    if (total > bestScore) {
      bestScore = total
      best = { x, y }
    }
    if (score > 90) break
  }

  return best || { x: cx, y: cy }
}

/**
 * Arranges every note starting from the CENTRE and spiralling outward, so the
 * pile grows roundly into every side rather than a column stack from the top.
 *
 * The centre (opts.cx / opts.cy) is the point the user is currently looking at
 * — the camera centre — so the fresh tidy appears exactly where they're
 * looking. Each note is placed at the first spot on an Archimedean spiral
 * where it doesn't overlap anything already laid down, and it stays inside the
 * visible viewport (opts.vpw / opts.vph in world px) whenever there's room.
 */
export function tidyLayout(notes, opts = {}) {
  if (!notes.length) return notes

  const gap = 26
  const worldPerPx = opts.scale > 0 ? 1 / opts.scale : 1
  const vw = (opts.vpw || DEFAULT_W) * worldPerPx
  const vh = (opts.vph || DEFAULT_H) * worldPerPx
  const cx = opts.cx != null ? opts.cx : 0
  const cy = opts.cy != null ? opts.cy : 0

  const viewL = cx - vw / 2
  const viewT = cy - vh / 2
  const viewR = cx + vw / 2
  const viewB = cy + vh / 2

  const placed = []
  const out = []

  const overlaps = (x, y, w, h) =>
    placed.some(
      (p) =>
        Math.max(0, Math.min(x + w, p.x + p.w) - Math.max(x, p.x)) > 1 &&
        Math.max(0, Math.min(y + h, p.y + p.h) - Math.max(y, p.y)) > 1
    )

  // Estimate the largest on-screen radius we may need to search: half the
  // viewport diagonal plus one note-sized margin. Beyond this the viewport is
  // genuinely full and we fall back to the nearest overlapping spot.
  const maxR = Math.hypot(vw, vh) / 2 + Math.max(...notes.map((n) => Math.max(n.w || 220, n.h || 220))) + gap

  // Ring packing: each note is placed on the first concentric ring (spaced by
  // ringStep) at the first angle where it fits, scanning rings outward from the
  // centre. This yields a dense, round pile that fills every side, not a column.
  const ANGLE_STEP = 0.12

  for (let i = 0; i < notes.length; i++) {
    const n = notes[i]
    const w = n.w || 220
    const h = n.h || 220
    const ringStep = Math.min(h, 220) + gap

    let foundView = null
    let bestFree = null
    let bestFreeDist = Infinity
    let bestOverlap = null
    let bestOverlapDist = Infinity

    outer: for (let rad = 0; rad <= maxR; rad += ringStep) {
      for (let a = 0; a < 2 * Math.PI; a += ANGLE_STEP) {
        const x = cx + Math.cos(a) * rad - w / 2
        const y = cy + Math.sin(a) * rad - h / 2
        const d = Math.hypot(x + w / 2 - cx, y + h / 2 - cy)
        const inView = x >= viewL && y >= viewT && x + w <= viewR && y + h <= viewB

        if (!overlaps(x, y, w, h)) {
          if (inView) {
            foundView = { x, y }
            break outer
          }
          if (d < bestFreeDist) {
            bestFreeDist = d
            bestFree = { x, y }
          }
        } else if (d < bestOverlapDist) {
          bestOverlapDist = d
          bestOverlap = { x, y }
        }
      }
    }

    const spot = foundView || bestFree || bestOverlap || { x: cx - w / 2, y: cy - h / 2 }
    const sx = spot.x
    const sy = spot.y

    placed.push({ x: sx, y: sy, w, h })
    out.push({
      ...n,
      x: Math.round(sx),
      y: Math.round(sy),
      nx: undefined,
      ny: undefined,
      rot: ((i % 3) - 1) * 0.7,
    })
  }

  return out
}
