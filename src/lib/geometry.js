/**
 * The board has its own coordinate space so that note positions survive a
 * resize, a device rotation, or the jump between phone and desktop.
 *
 * Positions are stored normalised (nx, ny in 0..1). Rendering multiplies them
 * back up by the current profile's size, so the same note lands in the same
 * relative spot on a 1500-wide desktop board and a 760-wide phone board — but
 * takes up proportionally more room on the phone, which is what you want when
 * the whole thing is scaled down to fit a 390px screen.
 */

export const DESKTOP_BOARD = { w: 1520, h: 1020 }
export const MOBILE_BOARD = { w: 760, h: 1120 }

export const MOBILE_BREAKPOINT = 760

export function boardProfile(viewportWidth) {
  return viewportWidth < MOBILE_BREAKPOINT ? MOBILE_BOARD : DESKTOP_BOARD
}

/**
 * Scale that makes the cork fill the whole board area, like background-size:
 * cover. We scale by the LARGER of the two ratios so the surface always
 * reaches every border of the viewport (any overflow is clipped away), instead
 * of leaving an empty strip of frame around a small, centred board.
 */
export function fitScale(viewportWidth, viewportHeight, board) {
  if (!viewportWidth || !viewportHeight) return 1
  const byWidth = viewportWidth / board.w
  const byHeight = viewportHeight / board.h
  return clamp(Math.max(byWidth, byHeight), 0.3, 1.15)
}

export function clamp(v, lo, hi) {
  return Math.min(hi, Math.max(lo, v))
}

/**
 * Finds a resting place for a new note: sample candidate spots, keep the one
 * furthest from everything already pinned. Cheap, and it produces the pleasant
 * scattered-but-not-overlapping look of a real board.
 */
export function findSpot(notes, board, size, rng = Math.random) {
  const pad = 26
  const w = size.w
  const h = size.h || size.w
  const minX = pad
  const minY = pad + 4
  const maxX = Math.max(minX, board.w - w - pad)
  const maxY = Math.max(minY, board.h - h - pad)

  let best = null
  let bestScore = -Infinity

  for (let i = 0; i < 60; i++) {
    const x = minX + rng() * (maxX - minX)
    const y = minY + rng() * (maxY - minY)
    let score = Infinity

    for (const n of notes) {
      const nx = n.nx * board.w
      const ny = n.ny * board.h
      const dx = Math.abs(nx + (n.w || 220) / 2 - (x + w / 2))
      const dy = Math.abs(ny + (n.h || 220) / 2 - (y + h / 2))
      // Overlap-aware distance: negative when the boxes intersect.
      const gapX = dx - (w + (n.w || 220)) / 2
      const gapY = dy - (h + (n.h || 220)) / 2
      score = Math.min(score, Math.max(gapX, gapY))
    }

    if (score === Infinity) score = 999
    // A little bias toward the middle so the board fills from the centre out.
    const centreBias =
      1 - Math.hypot((x + w / 2) / board.w - 0.5, (y + h / 2) / board.h - 0.5) * 0.9
    const total = score + centreBias * 40

    if (total > bestScore) {
      bestScore = total
      best = { x, y }
    }
    if (score > 90) break // good enough, stop early
  }

  return { nx: best.x / board.w, ny: best.y / board.h }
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

/** Lays every note out on a tidy staggered grid, keeping a hand-pinned feel. */
export function tidyLayout(notes, board) {
  const gap = 22
  const colW = 260
  const cols = Math.max(1, Math.floor((board.w - gap) / (colW + gap)))
  const startX = (board.w - (cols * colW + (cols - 1) * gap)) / 2
  const heights = new Array(cols).fill(gap + 8)

  return notes.map((n, i) => {
    let col = 0
    for (let c = 1; c < cols; c++) if (heights[c] < heights[col]) col = c
    const x = startX + col * (colW + gap) + (colW - (n.w || 220)) / 2
    const y = heights[col]
    heights[col] += (n.h || 220) + gap
    return {
      ...n,
      nx: clamp(x, 8, board.w - (n.w || 220) - 8) / board.w,
      ny: clamp(y, 8, Math.max(8, board.h - 80)) / board.h,
      rot: ((i % 5) - 2) * 1.1,
    }
  })
}
