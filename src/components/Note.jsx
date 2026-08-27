import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { animate, motion, useMotionValue } from 'framer-motion'
import NotePaper from './NotePaper'
import { Pushpin, Paperclip, IconTrash, IconExpand } from './Icons'
import { clamp } from '../lib/geometry'

const LAND = { type: 'spring', stiffness: 190, damping: 17, mass: 0.9 }
const SETTLE = { type: 'spring', stiffness: 260, damping: 22 }

/**
 * One pinned thing. Owns its own drag (pointer events rather than framer's
 * `drag`, because the board sits under a CSS scale transform and we need the
 * pointer delta divided by that scale to keep the paper under the finger).
 */
export default function Note({
  note,
  template,
  category,
  board,
  scaleRef,
  muted,
  dustbinRef,
  onMove,
  onOpen,
  onRemove,
  onFront,
  onDragStart,
  onDragHover,
  onDragEnd,
}) {
  const targetX = note.nx * board.w
  const targetY = note.ny * board.h

  // Start life at the composer's position when this note was just written, so
  // the very first animation is the flight across the screen.
  const x = useMotionValue(note.flight ? targetX + note.flight.dx : targetX)
  const y = useMotionValue(note.flight ? targetY + note.flight.dy : targetY)

  const ref = useRef(null)
  const drag = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [landed, setLanded] = useState(!note.flight)
  const overBin = useRef(false)

  const checkDustbin = () => {
    const bin = dustbinRef?.current
    const el = ref.current
    if (!bin || !el) return
    const b = bin.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const cx = r.left + r.width / 2
    const cy = r.top + r.height / 2
    const hit = cx >= b.left && cx <= b.right && cy >= b.top && cy <= b.bottom
    if (hit !== overBin.current) {
      overBin.current = hit
      onDragHover?.(note.id, hit)
    }
  }

  /**
   * Drives the paper to wherever it belongs — on arrival, on a board reflow,
   * after a tidy. Written so it is safe to tear down and re-run at any moment
   * (StrictMode does exactly that), which means never relying on "did this
   * effect already run once": it always animates from the current position.
   */
  useLayoutEffect(() => {
    if (dragging) return
    if (Math.abs(x.get() - targetX) < 0.5 && Math.abs(y.get() - targetY) < 0.5) return
    const opts = landed ? SETTLE : LAND
    const ctrlX = animate(x, targetX, opts)
    const ctrlY = animate(y, targetY, landed ? SETTLE : { ...LAND, damping: 15 })
    return () => {
      ctrlX.stop()
      ctrlY.stop()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetX, targetY, dragging, landed])

  /* the pin only goes in once the paper has arrived */
  useEffect(() => {
    if (landed) return
    const t = setTimeout(() => setLanded(true), 340)
    return () => clearTimeout(t)
  }, [landed])

  /* ------------------------------------------------------------- dragging */

  const onPointerDown = (e) => {
    if (e.button === 1 || e.button === 2) return
    if (e.target.closest('.note-tool')) return
    const el = ref.current
    el.setPointerCapture(e.pointerId)
    drag.current = {
      px: e.clientX,
      py: e.clientY,
      ox: x.get(),
      oy: y.get(),
      moved: false,
      id: e.pointerId,
    }
    setDragging(true)
    overBin.current = false
    onFront(note.id)
  }

  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const s = scaleRef.current || 1
    const dx = (e.clientX - d.px) / s
    const dy = (e.clientY - d.py) / s
    if (!d.moved && Math.hypot(dx * s, dy * s) > 5) {
      d.moved = true
      onDragStart?.(note.id)
    }
    if (!d.moved) return

    const w = ref.current?.offsetWidth || template.w
    const h = ref.current?.offsetHeight || 200
    x.set(clamp(d.ox + dx, -w * 0.25, board.w - w * 0.75))
    y.set(clamp(d.oy + dy, -8, board.h - h * 0.6))
    checkDustbin()
  }

  const endDrag = (e) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    setDragging(false)
    try {
      ref.current?.releasePointerCapture(e.pointerId)
    } catch {
      /* pointer already gone */
    }
    const doomed = overBin.current
    overBin.current = false
    onDragEnd?.()
    if (!d.moved) {
      onOpen(note.id)
      return
    }
    if (doomed) {
      onRemove(note.id)
      return
    }
    onMove(note.id, x.get() / board.w, y.get() / board.h)
  }

  /* ------------------------------------------------------------ fasteners */

  const fastener = (() => {
    if (!landed) return null
    const drop = {
      initial: { y: -26, scale: 1.7, opacity: 0 },
      animate: { y: 0, scale: 1, opacity: 1 },
      transition: { type: 'spring', stiffness: 520, damping: 16, delay: 0.04 },
    }
    switch (note.fastener) {
      case 'clip':
        return (
          <motion.div className="fastener clip" {...drop}>
            <Paperclip size={26} />
          </motion.div>
        )
      case 'tape-1':
        return (
          <motion.div
            className={`fastener tape tape-top ${note.tape}`}
            initial={{ scaleX: 0.2, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 0.92 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            style={{ rotate: note.tapeRot }}
          />
        )
      case 'tape-2':
        return (
          <>
            <motion.div
              className={`fastener tape tape-tl ${note.tape}`}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.92 }}
              transition={{ type: 'spring', stiffness: 340, damping: 20 }}
            />
            <motion.div
              className={`fastener tape tape-tr ${note.tape}`}
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1, opacity: 0.92 }}
              transition={{ type: 'spring', stiffness: 340, damping: 20, delay: 0.06 }}
            />
          </>
        )
      default:
        return (
          <motion.div className="fastener pin" {...drop}>
            <Pushpin color={note.pin} size={28} />
          </motion.div>
        )
    }
  })()

  /* ---------------------------------------------------------------- paint */

  return (
    <motion.div
      ref={ref}
      className={[
        'note',
        `tpl-${template.id}`,
        template.clipped ? 'clipped' : '',
        muted ? 'is-muted' : '',
        dragging ? 'is-dragging' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      style={{
        x,
        y,
        width: template.w,
        zIndex: dragging ? 9999 : note.z,
        '--paper': category.paper,
        '--ink': category.ink,
        '--accent': category.accent,
      }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      exit={{ opacity: 0, transition: { duration: 0.34 } }}
    >
      <motion.div
        style={{ position: 'relative' }}
        initial={
          note.flight
            ? { rotate: note.flight.rot0 ?? 0, scale: note.flight.scale ?? 1 }
            : { rotate: note.rot, scale: 0.9, opacity: 0 }
        }
        animate={{
          rotate: note.rot,
          scale: dragging ? 1.05 : 1,
          opacity: 1,
        }}
        whileHover={{ scale: dragging ? 1.05 : 1.03 }}
        exit={{ scale: 0.55, rotate: note.rot + 22, y: 70, opacity: 0 }}
        transition={note.flight ? LAND : SETTLE}
      >
        <NotePaper note={note} template={template} category={category} />
        {fastener}

        <div className="note-tools">
          <button
            className="note-tool"
            title="open"
            onClick={(e) => {
              e.stopPropagation()
              onOpen(note.id)
            }}
          >
            <IconExpand />
          </button>
          <button
            className="note-tool danger"
            title="take it down"
            onClick={(e) => {
              e.stopPropagation()
              onRemove(note.id)
            }}
          >
            <IconTrash />
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}
