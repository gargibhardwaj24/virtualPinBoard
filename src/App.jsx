import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent } from 'framer-motion'

import Toolbar from './components/Toolbar'
import Board from './components/Board'
import Composer from './components/Composer'
import NoteViewer from './components/NoteViewer'
import { IconDustbin, IconPlus } from './components/Icons'

import {
  CATEGORY_BY_ID,
  PHOTO_TEMPLATES,
  PHOTO_TEMPLATE_BY_ID,
  PIN_COLORS,
  TAPE_STYLES,
  TEXT_TEMPLATE_BY_ID,
} from './lib/constants'
import {
  DEFAULT_H,
  DEFAULT_W,
  estimateHeight,
  findSpot,
  MOBILE_BREAKPOINT,
  tidyLayout,
  toWorld,
} from './lib/geometry'
import { loadBoard, pick, randRange, readImageFile, saveBoard, uid } from './lib/utils'

const templateOf = (kind, id) =>
  kind === 'image'
    ? PHOTO_TEMPLATE_BY_ID[id] || PHOTO_TEMPLATE_BY_ID.polaroid
    : TEXT_TEMPLATE_BY_ID[id] || TEXT_TEMPLATE_BY_ID.sticky

export default function App() {
  const [notes, setNotes] = useState([])
  const [theme, setTheme] = useState('cork')
  const [filter, setFilter] = useState(() => new Set())
  const [composerOpen, setComposerOpen] = useState(false)
  const [seedImage, setSeedImage] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [dropping, setDropping] = useState(false)
  const [toast, setToast] = useState(null)
  const [loaded, setLoaded] = useState(false)

  const viewportRef = useRef(null)
  const plateRef = useRef(null)
  const fileRef = useRef(null)
  const dustbinRef = useRef(null)
  const scaleRef = useRef(1)
  const zTop = useRef(20)
  const dragDepth = useRef(0)

  const [dragNote, setDragNote] = useState(null)

  /* ------------------------------------------------- infinite camera */

  const camX = useMotionValue(0)
  const camY = useMotionValue(0)
  const camScale = useMotionValue(1)
  const cameraRef = useRef({ x: 0, y: 0, scale: 1 })
  const keepCameraSync = () => {
    cameraRef.current.x = camX.get()
    cameraRef.current.y = camY.get()
    cameraRef.current.scale = camScale.get()
    scaleRef.current = camScale.get()
  }
  useMotionValueEvent(camScale, 'change', keepCameraSync)
  useMotionValueEvent(camX, 'change', () => (cameraRef.current.x = camX.get()))
  useMotionValueEvent(camY, 'change', () => (cameraRef.current.y = camY.get()))

  const [size, setSize] = useState({ w: 1200, h: 700 })
  const measuredRef = useRef(false)

  // Measure the real viewport before fitting the camera, otherwise the fit
  // below would run against the initial placeholder size (1200×700) and the
  // board would open zoomed in.
  useLayoutEffect(() => {
    const el = viewportRef.current
    if (!el) return
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      measuredRef.current = true
      setSize({ w: width, h: height })
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // On first real measurement, fit the whole board into view (fully zoomed
  // out). Runs only once so resizing the window never yanks the camera out
  // from under the user.
  useEffect(() => {
    if (!measuredRef.current || !size.w || !size.h) return
    measuredRef.current = false
    const fit = Math.min(size.w / DEFAULT_W, size.h / DEFAULT_H) * 0.92
    camScale.set(fit)
    camX.set(size.w / 2)
    camY.set(size.h / 2)
    keepCameraSync()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size.w, size.h])

  const isMobile = size.w < MOBILE_BREAKPOINT

  /* ----------------------------------------------------------- persistence */

  useEffect(() => {
    const saved = loadBoard()
    if (saved) {
      const migrated = (saved.notes || []).map((n) => {
        const { x, y } = toWorld(n)
        return { ...n, x, y, nx: undefined, ny: undefined }
      })
      setNotes(migrated)
      if (saved.theme) setTheme(saved.theme)
      zTop.current = migrated.reduce((m, n) => Math.max(m, n.z || 0), 20) + 1
    }
    setLoaded(true)
  }, [])

  useEffect(() => {
    if (!loaded) return
    // `flight` is a one-render animation hint, never something to persist.
    const clean = notes.map(({ flight, ...rest }) => rest)
    const res = saveBoard({ notes: clean, theme, version: 1 })
    if (!res.ok) {
      showToast('out of storage — remove a photo or two')
    }
  }, [notes, theme, loaded])

  const showToast = useCallback((msg) => {
    setToast({ id: uid(), msg })
    setTimeout(() => setToast(null), 2600)
  }, [])

  /* -------------------------------------------------------------- pinning */

  /**
   * Builds the note and, if we know where the composer preview was sitting on
   * screen, the delta it should fly in from. The board scrolls to the landing
   * spot *before* we measure, so the numbers describe where the paper will
   * actually be when the spring starts.
   */
  const pinNote = useCallback(
    (draft, previewRect, at) => {
      const template = templateOf(draft.kind, draft.template)
      const h = estimateHeight(template, draft)
      const spot = at ?? findSpot(notes, { w: template.w, h })

      const targetX = spot.x
      const targetY = spot.y

      let flight = null
      if (previewRect && viewportRef.current) {
        const cam = cameraRef.current
        const vpRect = viewportRef.current.getBoundingClientRect()
        const noteScreenX = vpRect.left + cam.x + targetX * cam.scale
        const noteScreenY = vpRect.top + cam.y + targetY * cam.scale
        flight = {
          dx: (previewRect.left - noteScreenX) / cam.scale,
          dy: (previewRect.top - noteScreenY) / cam.scale,
          scale: previewRect.width / (template.w * cam.scale),
          rot0: -1.4,
        }
      }

      const usesDefault = Math.random() < 0.62
      const note = {
        id: uid(),
        kind: draft.kind,
        text: draft.text || '',
        image: draft.image || null,
        category: draft.category,
        template: template.id,
        x: targetX,
        y: targetY,
        w: template.w,
        h,
        rot: randRange(-4.2, 4.2),
        z: ++zTop.current,
        seed: Math.floor(Math.random() * 999),
        fastener: usesDefault ? template.tape : pick(['pin', 'tape-1', 'tape-2', 'clip']),
        tape: pick(TAPE_STYLES),
        tapeRot: randRange(-5, 5),
        pin: pick(PIN_COLORS),
        createdAt: Date.now(),
        flight,
      }

      setNotes((prev) => [...prev, note])
      return note
    },
    [notes]
  )

  const handlePin = (draft, previewRect) => {
    setComposerOpen(false)
    setSeedImage(null)
    pinNote(draft, previewRect)
  }

  /* --------------------------------------------------------------- photos */

  const addImageFiles = useCallback(
    async (files, point) => {
      const list = [...files].filter((f) => f.type.startsWith('image/')).slice(0, 8)
      if (!list.length) return
      for (const [i, file] of list.entries()) {
        try {
          const image = await readImageFile(file)
          const template = pick(PHOTO_TEMPLATES)
          let at
          if (point && viewportRef.current) {
            const cam = cameraRef.current
            const vpRect = viewportRef.current.getBoundingClientRect()
            at = {
              x: (point.x - vpRect.left - cam.x) / cam.scale - template.w / 2 + i * 26,
              y: (point.y - vpRect.top - cam.y) / cam.scale - 60 + i * 22,
            }
          }
          pinNote(
            {
              kind: 'image',
              text: '',
              image,
              category: 'remember',
              template: template.id,
            },
            null,
            at
          )
        } catch (err) {
          console.warn('[pinboard] skipped a file', err)
          showToast("couldn't read that one")
        }
      }
    },
    [pinNote, showToast]
  )

  /* ------------------------------------------------------- drag & drop in */

  const dnd = {
    onDragEnter: (e) => {
      if (![...(e.dataTransfer?.types || [])].includes('Files')) return
      e.preventDefault()
      dragDepth.current += 1
      setDropping(true)
    },
    onDragOver: (e) => {
      if (![...(e.dataTransfer?.types || [])].includes('Files')) return
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
    },
    onDragLeave: () => {
      dragDepth.current = Math.max(0, dragDepth.current - 1)
      if (dragDepth.current === 0) setDropping(false)
    },
    onDrop: (e) => {
      e.preventDefault()
      dragDepth.current = 0
      setDropping(false)
      addImageFiles(e.dataTransfer.files, { x: e.clientX, y: e.clientY })
    },
  }

  /* ------------------------------------------------------------- handlers */

  const moveNote = useCallback((id, x, y) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, x, y, flight: null } : n)))
  }, [])

  const bringToFront = useCallback((id) => {
    setNotes((prev) => {
      const top = ++zTop.current
      return prev.map((n) => (n.id === id ? { ...n, z: top } : n))
    })
  }, [])

  const removeNote = useCallback(
    (id) => {
      setNotes((prev) => prev.filter((n) => n.id !== id))
      showToast('taken down')
    },
    [showToast]
  )

  /* ------------------------------------------------ drag-to-delete */

  const beginDrag = useCallback((id) => {
    setDragNote({ id, over: false })
  }, [])

  const onDragHover = useCallback((id, over) => {
    setDragNote((prev) => (prev && prev.id === id ? { ...prev, over } : prev))
  }, [])

  const endDrag = useCallback(() => {
    setDragNote(null)
  }, [])

  const updateNote = useCallback((id, patch) => {
    setNotes((prev) => prev.map((n) => (n.id === id ? { ...n, ...patch, flight: null } : n)))
  }, [])

  const tidy = () => {
    const cam = cameraRef.current
    const s = cam.scale || 1
    // The world point currently sitting under the viewport's centre, so the
    // freshly tidied grid lands exactly where the user is looking — never
    // somewhere off-screen.
    const cx = (size.w / 2 - cam.x) / s
    const cy = (size.h / 2 - cam.y) / s
    setNotes((prev) => tidyLayout(prev, { cx, cy, vpw: size.w, vph: size.h, scale: s }))
    showToast('straightened up')
  }

  const toggleFilter = (id) =>
    setFilter((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })

  const counts = useMemo(() => {
    const c = {}
    for (const n of notes) c[n.category] = (c[n.category] || 0) + 1
    return c
  }, [notes])

  /* ------------------------------------------------------------ shortcuts */

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setComposerOpen(false)
        setOpenId(null)
        return
      }
      const typing = /^(input|textarea)$/i.test(e.target?.tagName || '')
      if (typing || composerOpen || openId) return
      if (e.key === 'n' || e.key === 'N') {
        e.preventDefault()
        setSeedImage(null)
        setComposerOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [composerOpen, openId])

  const openNote = notes.find((n) => n.id === openId) || null

  /* ------------------------------------------------------------------ ui */

  return (
    <div className="app">
      <Toolbar
        counts={counts}
        active={filter}
        onToggle={toggleFilter}
        theme={theme}
        onTheme={setTheme}
        onTidy={tidy}
        onAddImage={() => fileRef.current?.click()}
      />

      <Board
        ref={viewportRef}
        plateRef={plateRef}
        notes={notes}
        camX={camX}
        camY={camY}
        camScale={camScale}
        cameraRef={cameraRef}
        scaleRef={scaleRef}
        theme={theme}
        filter={filter}
        dropping={dropping}
        dustbinRef={dustbinRef}
        onMove={moveNote}
        onOpen={setOpenId}
        onRemove={removeNote}
        onFront={bringToFront}
        onDragStart={beginDrag}
        onDragHover={onDragHover}
        onDragEnd={endDrag}
        {...dnd}
      />

      <AnimatePresence>
        {dragNote && (
          <motion.div
            ref={dustbinRef}
            className={`dustbin${dragNote.over ? ' active' : ''}`}
            initial={{ scale: 0.6, opacity: 0, y: 20 }}
            animate={{ scale: dragNote.over ? 1.35 : 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0, y: 20 }}
            transition={{ type: 'spring', stiffness: 340, damping: 20 }}
          >
            <IconDustbin width={30} height={30} />
            <span>{dragNote.over ? 'let go to delete' : 'drag here to delete'}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        className="fab"
        onClick={() => {
          setSeedImage(null)
          setComposerOpen(true)
        }}
        initial={{ opacity: 0, y: 30, scale: 0.8 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.35, type: 'spring', stiffness: 320, damping: 20 }}
        whileHover={{ scale: 1.05, y: -3 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="plus">
          <IconPlus />
        </span>
        get it out of your head
      </motion.button>

      <AnimatePresence>
        {composerOpen && (
          <motion.div
            className="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setComposerOpen(false)}
          >
            <Composer
              open={composerOpen}
              seedImage={seedImage}
              onClose={() => setComposerOpen(false)}
              onPin={handlePin}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {openNote && (
          <motion.div
            className="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            onClick={() => setOpenId(null)}
          >
            <NoteViewer
              note={openNote}
              template={templateOf(openNote.kind, openNote.template)}
              category={CATEGORY_BY_ID[openNote.category] || CATEGORY_BY_ID.thought}
              onClose={() => setOpenId(null)}
              onRemove={removeNote}
              onUpdate={updateNote}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          addImageFiles(e.target.files)
          e.target.value = ''
        }}
      />
    </div>
  )
}
