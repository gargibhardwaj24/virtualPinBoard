import { useRef, useState } from 'react'
import { useMotionValueEvent } from 'framer-motion'

const TILE_W = 760
const TILE_H = 510
const TILE_RADIUS = 2

/** Decorative world tiles are generated around the camera as it moves. */
export default function Decorations({ camX, camY, camScale }) {
  const currentTile = useRef(null)
  const [tileOrigin, setTileOrigin] = useState(() => tileAtCamera(camX, camY, camScale))

  const syncTiles = () => {
    const next = tileAtCamera(camX, camY, camScale)
    if (currentTile.current?.x === next.x && currentTile.current?.y === next.y) return
    currentTile.current = next
    setTileOrigin(next)
  }

  useMotionValueEvent(camX, 'change', syncTiles)
  useMotionValueEvent(camY, 'change', syncTiles)
  useMotionValueEvent(camScale, 'change', syncTiles)

  const tiles = []
  for (let row = -TILE_RADIUS; row <= TILE_RADIUS; row += 1) {
    for (let column = -TILE_RADIUS; column <= TILE_RADIUS; column += 1) {
      const tileX = tileOrigin.x + column
      const tileY = tileOrigin.y + row
      tiles.push(
        <Tile key={`${tileX}:${tileY}`} x={tileX} y={tileY} />
      )
    }
  }

  return tiles
}

function tileAtCamera(camX, camY, camScale) {
  const scale = camScale.get() || 1
  return {
    x: Math.floor(-camX.get() / scale / TILE_W),
    y: Math.floor(-camY.get() / scale / TILE_H),
  }
}

function Tile({ x, y }) {
  const random = seededRandom(x, y)
  const decorations = []
  const count = 2 + Math.floor(random() * 3)

  for (let index = 0; index < count; index += 1) {
    decorations.push(
      <Decoration
        key={index}
        type={Math.floor(random() * 4)}
        left={random() * (TILE_W - 90)}
        top={random() * (TILE_H - 90)}
        rotation={random() * 24 - 12}
        delay={random() * -8}
      />
    )
  }

  return (
    <div className="board-world" style={{ left: x * TILE_W, top: y * TILE_H }}>
      {decorations}
    </div>
  )
}

function Decoration({ type, left, top, rotation, delay }) {
  const style = { left, top, '--r': `${rotation}deg`, animationDelay: `${delay}s` }

  if (type === 0) {
    return <div className="deco deco-tape deco-drift" style={{ ...style, width: 82, height: 25 }} />
  }

  if (type === 1) {
    return (
      <div className="deco deco-star deco-glow" style={style}>
        <Star size={28 + Math.round(left % 28)} fill={left % 2 ? '#F7D46B' : '#F29BC0'} />
      </div>
    )
  }

  if (type === 2) {
    return (
      <div className="deco deco-drift" style={style}>
        <svg width="38" height="38" viewBox="0 0 44 44">
          <rect x="1" y="1" width="42" height="42" rx="10" fill="#FBE38F" />
          <circle cx="15" cy="18" r="2.6" fill="#4A3A18" />
          <circle cx="29" cy="18" r="2.6" fill="#4A3A18" />
          <path d="M13 26c2.6 4 15.4 4 18 0" stroke="#4A3A18" strokeWidth="2.6" strokeLinecap="round" fill="none" />
        </svg>
      </div>
    )
  }

  return (
    <div
      className="deco"
      style={{
        ...style,
        width: 52,
        height: 52,
        backgroundImage: 'linear-gradient(45deg,#3A63C8 25%,transparent 25% 75%,#3A63C8 75%),linear-gradient(45deg,#3A63C8 25%,transparent 25% 75%,#3A63C8 75%)',
        backgroundColor: '#F5D96B',
        backgroundSize: '13px 13px',
        backgroundPosition: '0 0, 6.5px 6.5px',
        opacity: 0.85,
        boxShadow: '0 4px 10px rgba(70,40,12,.28)',
      }}
    />
  )
}

function seededRandom(x, y) {
  let seed = (x * 374761393 + y * 668265263) | 0
  return () => {
    seed = (seed ^ (seed >>> 13)) * 1274126177
    return ((seed ^ (seed >>> 16)) >>> 0) / 4294967296
  }
}

function Star({ size = 40, fill = '#F7D46B' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <path
        d="M20 1.5c1.2 8.6 9.9 17.3 18.5 18.5-8.6 1.2-17.3 9.9-18.5 18.5C18.8 29.9 10.1 21.2 1.5 20 10.1 18.8 18.8 10.1 20 1.5Z"
        fill={fill}
      />
    </svg>
  )
}
