import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { IconX, IconTrash } from './Icons'
import { relativeTime } from '../lib/utils'
import { TEXT_TEMPLATES, PHOTO_TEMPLATES } from '../lib/constants'

/** Tap a note to read it properly — and fix the typo you made on your phone. */
export default function NoteViewer({ note, template, category, onClose, onRemove, onUpdate }) {
  const [text, setText] = useState(note.text || '')
  const areaRef = useRef(null)

  useEffect(() => {
    const el = areaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text])

  const commit = () => {
    if (text !== note.text) onUpdate(note.id, { text })
  }

  const reroll = () => {
    const pool = note.kind === 'image' ? PHOTO_TEMPLATES : TEXT_TEMPLATES
    const others = pool.filter((t) => t.id !== note.template)
    const next = others[Math.floor(Math.random() * others.length)]
    onUpdate(note.id, { template: next.id })
  }

  return (
    <motion.div
      className="viewer"
      onClick={(e) => e.stopPropagation()}
      initial={{ opacity: 0, y: 30, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96, transition: { duration: 0.18 } }}
      transition={{ type: 'spring', stiffness: 280, damping: 26 }}
    >
      <button className="close-x" onClick={onClose} aria-label="close">
        <IconX />
      </button>

      <span className="v-cat" style={{ '--p': category.paper, '--i': category.ink }}>
        {category.glyph} {category.label}
      </span>

      {note.kind === 'image' && <img src={note.image.src} alt={note.text || 'pinned photo'} />}

      <textarea
        ref={areaRef}
        className="v-text paper-input"
        value={text}
        rows={1}
        placeholder={note.kind === 'image' ? 'add a caption…' : 'say it again…'}
        onChange={(e) => setText(e.target.value)}
        onBlur={commit}
      />

      <div className="v-time">
        pinned {relativeTime(note.createdAt)} · {template.label}
      </div>

      <div className="v-actions">
        <button
          onClick={() => {
            commit()
            reroll()
          }}
        >
          another paper ✦
        </button>
        <button
          className="danger"
          onClick={() => {
            onRemove(note.id)
            onClose()
          }}
        >
          <IconTrash style={{ verticalAlign: '-2px', marginRight: 6 }} />
          take down
        </button>
      </div>
    </motion.div>
  )
}
