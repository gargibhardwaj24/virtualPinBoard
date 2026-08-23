import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import NotePaper from './NotePaper'
import { IconX, IconPen, IconImage, IconPlus } from './Icons'
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  TEXT_TEMPLATES,
  TEXT_TEMPLATE_BY_ID,
  PHOTO_TEMPLATES,
  PHOTO_TEMPLATE_BY_ID,
} from '../lib/constants'
import { pick, readImageFile } from '../lib/utils'

const sheet = {
  hidden: { opacity: 0, y: 40, scale: 0.94 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 260,
      damping: 26,
      staggerChildren: 0.045,
      delayChildren: 0.06,
    },
  },
}

const row = {
  hidden: { opacity: 0, y: 12 },
  shown: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 320, damping: 26 } },
}

/* Exit is a plain object rather than a variant label on purpose: a label would
   propagate down to every staggered child and the sheet could only unmount once
   all of them had reported back. The object keeps the teardown to one element. */
const sheetExit = { opacity: 0, y: 24, scale: 0.96, transition: { duration: 0.18 } }

/* Put the caret straight in the paper on desktop. On a phone that would throw
   the keyboard up over the sheet before you've even seen it, so let them tap. */
const hasPointer =
  typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches

/**
 * The write-it-down sheet. The preview on the right is the real note component,
 * so when you hit "pin it" we can hand its screen rect to the board and let the
 * very same paper fly across.
 */
export default function Composer({ open, onClose, onPin, seedImage }) {
  const [mode, setMode] = useState('write')
  const [text, setText] = useState('')
  const [catId, setCatId] = useState('thought')
  const [textTpl, setTextTpl] = useState('sticky')
  const [photoTpl, setPhotoTpl] = useState('polaroid')
  const [image, setImage] = useState(null)
  const [busy, setBusy] = useState(false)

  const previewRef = useRef(null)
  const fileRef = useRef(null)

  /* fresh sheet every time it opens */
  useEffect(() => {
    if (!open) return
    setText('')
    setBusy(false)
    if (seedImage) {
      setImage(seedImage)
      setMode('photo')
      setPhotoTpl(pick(PHOTO_TEMPLATES).id)
    } else {
      setImage(null)
      setMode('write')
      setTextTpl(pick(TEXT_TEMPLATES).id)
    }
  }, [open, seedImage])

  const category = CATEGORY_BY_ID[catId]
  const template =
    mode === 'photo' ? PHOTO_TEMPLATE_BY_ID[photoTpl] : TEXT_TEMPLATE_BY_ID[textTpl]

  const draftNote = {
    text,
    image,
    createdAt: Date.now(),
    seed: 3,
  }

  const canPin = mode === 'photo' ? !!image : text.trim().length > 0
  const over = mode === 'write' && text.length > template.maxChars

  const pinIt = () => {
    if (!canPin) return
    const rect = previewRef.current?.getBoundingClientRect()
    onPin(
      {
        kind: mode === 'photo' ? 'image' : 'text',
        text: text.trim(),
        image,
        category: catId,
        template: template.id,
      },
      rect
    )
  }

  const choosePhoto = async (file) => {
    if (!file) return
    setBusy(true)
    try {
      const img = await readImageFile(file)
      setImage(img)
      setMode('photo')
    } catch (err) {
      console.warn('[pinboard] image failed', err)
    } finally {
      setBusy(false)
    }
  }

  const onKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      pinIt()
    }
  }

  return (
    <motion.div
      className="composer"
      variants={sheet}
      initial="hidden"
      animate="shown"
      exit={sheetExit}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={onKeyDown}
    >
      <button className="close-x" onClick={onClose} aria-label="close">
        <IconX />
      </button>

      {/* ------------------------------------------------------- controls */}
      <div className="composer-left">
        <motion.div variants={row}>
          <h2>
            what's <em>on your mind?</em>
          </h2>
        </motion.div>

        <motion.div variants={row} className="tpl-row" style={{ paddingBottom: 0 }}>
          <button
            className={`tpl-btn ${mode === 'write' ? 'on' : ''}`}
            onClick={() => setMode('write')}
          >
            <IconPen style={{ verticalAlign: '-3px', marginRight: 6 }} />
            write it
          </button>
          <button
            className={`tpl-btn ${mode === 'photo' ? 'on' : ''}`}
            onClick={() => {
              setMode('photo')
              if (!image) fileRef.current?.click()
            }}
          >
            <IconImage
              width="15"
              height="15"
              style={{ verticalAlign: '-3px', marginRight: 6 }}
            />
            pin a photo
          </button>
        </motion.div>

        <motion.div variants={row}>
          <div className="field-label">
            <span>how does it feel</span>
            <span className="hint">{category.hint}</span>
          </div>
          <div className="cat-grid">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`cat-btn ${c.id === catId ? 'on' : ''}`}
                style={{ '--c': c.accent, '--p': c.paper }}
                onClick={() => setCatId(c.id)}
              >
                <span className="g">{c.glyph}</span>
                <span className="n">{c.label}</span>
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div variants={row}>
          <div className="field-label">
            <span>{mode === 'photo' ? 'frame it' : 'on what paper'}</span>
            <button
              className="hint"
              style={{ cursor: 'pointer' }}
              onClick={() =>
                mode === 'photo'
                  ? setPhotoTpl(pick(PHOTO_TEMPLATES).id)
                  : setTextTpl(pick(TEXT_TEMPLATES).id)
              }
            >
              surprise me ✦
            </button>
          </div>
          <div className="tpl-row wrap">
            {(mode === 'photo' ? PHOTO_TEMPLATES : TEXT_TEMPLATES).map((t) => (
              <button
                key={t.id}
                className={`tpl-btn ${t.id === template.id ? 'on' : ''}`}
                onClick={() => (mode === 'photo' ? setPhotoTpl(t.id) : setTextTpl(t.id))}
              >
                {t.label}
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div variants={row} className="composer-actions">
          <button className="btn-ghost" onClick={onClose}>
            not now
          </button>
          <button className="btn-pin" onClick={pinIt} disabled={!canPin || busy}>
            <IconPlus />
            {busy ? 'loading…' : mode === 'photo' ? 'pin the photo' : 'pin it up'}
          </button>
        </motion.div>
      </div>

      {/* -------------------------------------------------- live preview */}
      <motion.div className="composer-right" variants={row}>
        <div className="preview-holder">
          {mode === 'photo' && !image ? (
            <button
              className="btn-ghost"
              style={{ padding: '38px 26px', textAlign: 'center', lineHeight: 1.5 }}
              onClick={() => fileRef.current?.click()}
            >
              <IconImage width="28" height="28" />
              <br />
              choose a photo
              <br />
              <small style={{ opacity: 0.6 }}>or drop one on the board</small>
            </button>
          ) : (
            <motion.div
              ref={previewRef}
              key={`${template.id}-${catId}`}
              className={`note is-preview preview-note tpl-${template.id} ${
                template.clipped ? 'clipped' : ''
              }`}
              style={{
                width: template.w,
                '--paper': category.paper,
                '--ink': category.ink,
                '--accent': category.accent,
              }}
              initial={{ opacity: 0, y: 14, rotate: -3, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotate: -1.4, scale: 1 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            >
              <NotePaper
                note={draftNote}
                template={template}
                category={category}
                editable
                onTextChange={setText}
                autoFocus={hasPointer}
              />
              {mode === 'write' && (
                <span className={`char-count ${over ? 'over' : ''}`}>
                  {text.length}/{template.maxChars}
                </span>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          choosePhoto(e.target.files?.[0])
          e.target.value = ''
        }}
      />
    </motion.div>
  )
}
