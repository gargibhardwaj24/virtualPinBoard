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
 * Lays every note out on a tidy grid in world space.
 *
 * Each column reserves a slot exactly as wide as the widest note, so papers of
 * differing widths (stamp 190 … index card 300) can never overlap a neighbour.
 * The whole grid is centred horizontally inside the world and anchored below
 * the heading film, so nothing strays off the board or covers the title.
 */
export function tidyLayout(notes) {
  if (!notes.length) return notes

  const gap = 26
  const margin = 70
  const maxW = Math.max(...notes.map((n) => n.w || 220), 60)
  const colW = maxW + gap

  // How many equal-width columns fit within the world, never more than notes.
  const avail = DEFAULT_W - margin * 2
  const cols = Math.max(1, Math.min(notes.length, Math.floor(avail / colW)))

  // Reserve the top strip for the heading film, then centre the grid.
  const topY = 250
  const usedW = cols * colW - gap
  const startX = margin + (avail - usedW) / 2

  const heights = new Array(cols).fill(0)

  return notes.map((n, i) => {
    let col = 0
    for (let c = 1; c < cols; c++) if (heights[c] < heights[col]) col = c
    const x = startX + col * colW
    const y = topY + heights[col]
    heights[col] += (n.h || 220) + gap
    return {
      ...n,
      x,
      y,
      nx: undefined,
      ny: undefined,
      rot: ((i % 5) - 2) * 1.1,
    }
  })
}
