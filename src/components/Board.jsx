import { forwardRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Note from './Note'
import Decorations from './Decorations'
import { IconArrowDown } from './Icons'
import {
  CATEGORY_BY_ID,
  TEXT_TEMPLATE_BY_ID,
  PHOTO_TEMPLATE_BY_ID,
} from '../lib/constants'

const templateFor = (note) =>
  (note.kind === 'image' ? PHOTO_TEMPLATE_BY_ID : TEXT_TEMPLATE_BY_ID)[note.template] ||
  (note.kind === 'image' ? PHOTO_TEMPLATE_BY_ID.polaroid : TEXT_TEMPLATE_BY_ID.sticky)

const Board = forwardRef(function Board(
  {
    notes,
    board,
    scale,
    scaleRef,
    isMobile,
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
  return (
    <div className="board-stage">
      <div className={`board-frame theme-${theme}`}>
        <div className="board-viewport" ref={viewportRef} {...dnd}>
          <div
            className="board-plate"
            ref={plateRef}
            style={{ width: board.w * scale, height: board.h * scale }}
          >
            <div
              style={{
                position: 'relative',
                width: board.w,
                height: board.h,
                transform: `scale(${scale})`,
                transformOrigin: '0 0',
              }}
            >
              <div className="board-surface" />
              <div className="board-vignette" />

              <Decorations board={board} isMobile={isMobile} />

              {notes.length === 0 && (
                <motion.div
                  className="empty-hint"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.7 }}
                >
                  <h2>nothing pinned yet</h2>
                  <p>the board is listening</p>
                  <IconArrowDown className="arrow" />
                </motion.div>
              )}

              <AnimatePresence>
                {notes.map((note) => (
                  <Note
                    key={note.id}
                    note={note}
                    template={templateFor(note)}
                    category={CATEGORY_BY_ID[note.category] || CATEGORY_BY_ID.thought}
                    board={board}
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
            </div>
          </div>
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
