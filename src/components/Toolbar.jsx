import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { IconImage, IconTidy, IconPalette } from './Icons'
import { BOARD_THEMES, CATEGORIES } from '../lib/constants'

export default function Toolbar({
  counts,
  active,
  onToggle,
  theme,
  onTheme,
  onTidy,
  onAddImage,
  zoom,
  onZoom,
  showZoom,
}) {
  const [palette, setPalette] = useState(false)

  return (
    <header className="topbar">
      <div className="brand">
        <h1>
          pin<em>board</em>
        </h1>
        <small>a place to put your head down</small>
      </div>

      <div className="filters">
        {CATEGORIES.map((c) => {
          const n = counts[c.id] || 0
          const on = active.has(c.id)
          return (
            <motion.button
              key={c.id}
              className={`chip ${on ? 'on' : ''}`}
              style={{ '--c': c.accent }}
              onClick={() => onToggle(c.id)}
              whileTap={{ scale: 0.94 }}
              title={c.hint}
            >
              <span className="dot" />
              {c.label}
              {n > 0 && <span className="count">{n}</span>}
            </motion.button>
          )
        })}
      </div>

      <div className="spacer" />

      <div className="tools">
        {showZoom && (
          <div className="zoom">
            <button onClick={() => onZoom(-0.1)} aria-label="zoom out">
              –
            </button>
            <span>{Math.round(zoom * 100)}%</span>
            <button onClick={() => onZoom(0.1)} aria-label="zoom in">
              +
            </button>
          </div>
        )}

        <button className="icon-btn" onClick={onAddImage} title="pin a photo">
          <IconImage />
        </button>

        <button className="icon-btn" onClick={onTidy} title="tidy the board">
          <IconTidy />
        </button>

        <div style={{ position: 'relative' }}>
          <button
            className={`icon-btn ${palette ? 'on' : ''}`}
            onClick={() => setPalette((v) => !v)}
            title="board style"
          >
            <IconPalette />
          </button>
          <AnimatePresence>
            {palette && (
              <motion.div
                className="theme-pop"
                initial={{ opacity: 0, y: -8, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 400, damping: 26 }}
              >
                {BOARD_THEMES.map((t) => (
                  <button
                    key={t.id}
                    className={`swatch ${theme === t.id ? 'on' : ''}`}
                    style={{ '--s': t.swatch }}
                    title={t.label}
                    onClick={() => {
                      onTheme(t.id)
                      setPalette(false)
                    }}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
