import { forwardRef, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Note from './Note'
import Decorations from './Decorations'
import { IconArrowDown } from './Icons'
import {
  CATEGORY_BY_ID,
  TEXT_TEMPLATE_BY_ID,
  PHOTO_TEMPLATE_BY_ID,
} from '../lib/constants'
import { DEFAULT_H, DEFAULT_W } from '../lib/geometry'

const templateFor = (note) =>
  (note.kind === 'image' ? PHOTO_TEMPLATE_BY_ID : TEXT_TEMPLATE_BY_ID)[note.template] ||
  (note.kind === 'image' ? PHOTO_TEMPLATE_BY_ID.polaroid : TEXT_TEMPLATE_BY_ID.sticky)

const MIN_ZOOM = 0.25
const MAX_ZOOM = 3

const Board = forwardRef(function Board(
  {
    notes,
    camX,
    camY,
    camScale,
    cameraRef,
    scaleRef,
    theme,
    filter,
    dropping,
    plateRef,
    dustbinRef,
    onMove,
    onOpen,
    onRemove,
    onFront,
    onDragStart,
    onDragHover,
    onDragEnd,
    ...dnd
  },
  viewportRef
) {
  const pointers = useRef(new Map())
  const gesture = useRef(null)
  const [panning, setPanning] = useState(false)

  const releasePointer = (e) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size === 0) gesture.current = null
    if (pointers.current.size < 2) setPanning(false)
  }

  const sync = () => {
    cameraRef.current.x = camX.get()
    cameraRef.current.y = camY.get()
    cameraRef.current.scale = camScale.get()
    scaleRef.current = camScale.get()
  }

  const zoomAt = (sx, sy, nextScale) => {
    const s = camScale.get()
    const clamped = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextScale))
    const ratio = clamped / s
    camX.set(sx - (sx - camX.get()) * ratio)
    camY.set(sy - (sy - camY.get()) * ratio)
    camScale.set(clamped)
    sync()
  }

  const onWheel = (e, el) => {
    if (e.ctrlKey) return
    e.preventDefault()
    const rect = el.getBoundingClientRect()
    zoomAt(e.clientX - rect.left, e.clientY - rect.top, camScale.get() * Math.exp(-e.deltaY * 0.0016))
  }

  useEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const listener = (e) => onWheel(e, el)
    el.addEventListener('wheel', listener, { passive: false })
    return () => el.removeEventListener('wheel', listener)
  }, [])

  const onPointerDown = (e) => {
    if (e.button === 1 || e.button === 2) return
    if (e.target.closest('.note')) return
    e.currentTarget.setPointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    setPanning(true)

    if (pointers.current.size === 1) {
      gesture.current = {
        camX0: camX.get(),
        camY0: camY.get(),
        startX: e.clientX,
        startY: e.clientY,
      }
    } else if (pointers.current.size === 2) {
      const [idA, idB] = [...pointers.current.keys()]
      const a = pointers.current.get(idA)
      const b = pointers.current.get(idB)
      gesture.current = {
        startDist: Math.hypot(b.x - a.x, b.y - a.y),
        startScale: camScale.get(),
        midX0: (a.x + b.x) / 2 - camX.get(),
        midY0: (a.y + b.y) / 2 - camY.get(),
      }
    }
  }

  const onPointerMove = (e) => {
    const map = pointers.current
    if (!map.has(e.pointerId) || !gesture.current) return
    map.get(e.pointerId).x = e.clientX
    map.get(e.pointerId).y = e.clientY

    if (map.size === 1) {
      const g = gesture.current
      camX.set(g.camX0 + (e.clientX - g.startX))
      camY.set(g.camY0 + (e.clientY - g.startY))
      sync()
    } else if (map.size === 2) {
      const [idA, idB] = [...map.keys()]
      const a = map.get(idA)
      const b = map.get(idB)
      const g = gesture.current
      const curDist = Math.hypot(b.x - a.x, b.y - a.y)
      const clamped = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, (curDist / g.startDist) * g.startScale)
      )
      const ratio = clamped / g.startScale
      const midX = (a.x + b.x) / 2
      const midY = (a.y + b.y) / 2
      camScale.set(clamped)
      camX.set(midX - g.midX0 * ratio)
      camY.set(midY - g.midY0 * ratio)
      sync()
    }
  }

  return (
    <div className="board-stage">
      <div className={`board-frame theme-${theme}`}>
        <div
          className={`board-viewport${panning ? ' is-panning' : ''}`}
          ref={viewportRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={releasePointer}
          onPointerCancel={releasePointer}
          {...dnd}
        >
          <motion.div
            className="board-canvas"
            ref={plateRef}
            style={{ x: camX, y: camY, scale: camScale }}
          >
            {/* world-anchored backdrop: vignette + printed decorations */}
            <div
              className="board-world"
              style={{
                position: 'absolute',
                left: -DEFAULT_W / 2,
                top: -DEFAULT_H / 2,
                width: DEFAULT_W,
                height: DEFAULT_H,
              }}
            >
              <div className="board-vignette" />
              <Decorations world={{ w: DEFAULT_W, h: DEFAULT_H }} />
            </div>

            <AnimatePresence>
              {notes.map((note) => (
                <Note
                  key={note.id}
                  note={note}
                  template={templateFor(note)}
                  category={CATEGORY_BY_ID[note.category] || CATEGORY_BY_ID.thought}
                  scaleRef={scaleRef}
                  muted={filter.size > 0 && !filter.has(note.category)}
                  dustbinRef={dustbinRef}
                  onMove={onMove}
                  onOpen={onOpen}
                  onRemove={onRemove}
                  onFront={onFront}
                  onDragStart={onDragStart}
                  onDragHover={onDragHover}
                  onDragEnd={onDragEnd}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {notes.length === 0 && (
            <motion.div
              className="empty-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              <h2>nothing pinned yet</h2>
              <p>the board is listening</p>
              <IconArrowDown className="arrow" />
            </motion.div>
          )}
        </div>

        <AnimatePresence>
          {dropping && (
            <motion.div
              className="drop-veil"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <motion.span
                initial={{ scale: 0.85, rotate: -3 }}
                animate={{ scale: 1, rotate: 2 }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.9 }}
              >
                let it go — it'll stick
              </motion.span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
})

export default Board
