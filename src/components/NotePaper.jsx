import { useEffect, useRef } from 'react'
import { formatStamp, zigzagPath, tornPath } from '../lib/utils'

/**
 * Renders the *paper* of a note — the bit that looks like stationery.
 *
 * Deliberately shared between the board and the composer: the preview you type
 * into is literally the same component that ends up pinned, which is what makes
 * the fly-to-board animation read as one continuous object.
 */
export default function NotePaper({
  note,
  template,
  category,
  editable = false,
  onTextChange,
  placeholder,
  autoFocus = false,
}) {
  const inputRef = useRef(null)
  const text = note.text ?? ''
  const stamp = formatStamp(note.createdAt || Date.now())

  // Grow the textarea with its content so the paper itself grows.
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }, [text, template.id, editable])

  /**
   * Builds the text field. Deliberately a plain function rather than a nested
   * component: declaring a component inside a render makes React treat it as a
   * new type on every keystroke, which remounts the textarea and drops the
   * caret. Calling a function just returns elements, so the node survives.
   */
  const textField = (children) => {
    if (editable) {
      return (
        <textarea
          ref={inputRef}
          className="note-text paper-input"
          value={text}
          rows={1}
          autoFocus={autoFocus}
          placeholder={placeholder ?? template.placeholder}
          onChange={(e) => onTextChange?.(e.target.value)}
          onPointerDown={(e) => e.stopPropagation()}
        />
      )
    }
    return <div className="note-text">{children ?? text}</div>
  }

  const clipStyle = {}
  let paperClass = ''

  if (template.id === 'receipt') clipStyle.clipPath = zigzagPath(16, 2.4)
  if (template.id === 'torn') clipStyle.clipPath = tornPath(note.seed || 3)
  if (template.id === 'stamp' || template.id === 'photostamp') paperClass = 'perforated'

  const body = (() => {
    switch (template.id) {
      /* ------------------------------------------------------ written */
      case 'sticky':
        return textField()

      case 'index':
        return (
          <>
            {textField()}
            <div className="note-meta">
              {stamp.dd}.{stamp.mm}.{stamp.yy}
            </div>
          </>
        )

      case 'receipt':
        return (
          <>
            <div className="rc-head">
              <div>
                Date
                <b>
                  {stamp.dd}/{stamp.mm}
                </b>
              </div>
              <div>
                Mood
                <b>{category.label}</b>
              </div>
              <div>
                No.
                <b>{stamp.time.replace(':', '')}</b>
              </div>
            </div>
            <div className="rc-title">Guest Check</div>
            <div className="rc-rule" />
            {textField()}
            <div className="rc-foot">
              <span>thank you</span>
              <span>please come again</span>
            </div>
          </>
        )

      case 'ticket':
        return (
          <>
            <div className="tk-stub">
              <span>admit one</span>
            </div>
            <div className="tk-body">
              <div className="tk-row">
                <span>{category.label}</span>
                <span>
                  {stamp.dd} · {stamp.mm}
                </span>
              </div>
              {textField()}
              <div className="tk-checks" />
            </div>
          </>
        )

      case 'torn':
        return textField()

      case 'letter': {
        const cut = text.search(/[.!?\n]/)
        const lead = cut > 0 ? text.slice(0, cut + 1) : ''
        const rest = cut > 0 ? text.slice(cut + 1) : text
        return (
          <>
            {textField(
              <>
                {lead && <span className="hl">{lead}</span>}
                {rest}
              </>
            )}
            <span className="lt-mark">{category.glyph}</span>
          </>
        )
      }

      case 'stamp':
        return (
          <div className="st-inner">
            <span className="st-val">{stamp.dd}·{stamp.mm}</span>
            <div className="st-country">from my head</div>
            {textField()}
          </div>
        )

      case 'label':
        return (
          <>
            <div className="lb-head">
              <b>HELLO</b>
              <span>MY THOUGHT IS</span>
            </div>
            {textField()}
          </>
        )

      /* -------------------------------------------------------- photos */
      case 'polaroid':
        return (
          <>
            <img className="ph" src={note.image.src} alt={note.text || 'pinned photo'} draggable="false" />
            <div className="pl-cap">
              {editable ? (
                <textarea
                  ref={inputRef}
                  className="paper-input"
                  style={{ font: 'inherit', textAlign: 'center', color: 'inherit' }}
                  value={text}
                  rows={1}
                  placeholder="say something about it…"
                  onChange={(e) => onTextChange?.(e.target.value)}
                  onPointerDown={(e) => e.stopPropagation()}
                />
              ) : (
                text || `${stamp.dd}.${stamp.mm}.${stamp.yy}`
              )}
            </div>
          </>
        )

      case 'washi':
        return <img className="ph" src={note.image.src} alt={note.text || 'pinned photo'} draggable="false" />

      case 'filmstrip':
        return (
          <>
            <img className="ph" src={note.image.src} alt={note.text || 'pinned photo'} draggable="false" />
            <div className="pl-cap">{text || `roll ${stamp.dd}${stamp.mm} · 36exp`}</div>
          </>
        )

      case 'photostamp':
        return (
          <>
            <img className="ph" src={note.image.src} alt={note.text || 'pinned photo'} draggable="false" />
            <div className="ps-cap">{text || 'air mail'}</div>
          </>
        )

      default:
        return textField()
    }
  })()

  return (
    <div className="note-body">
      <div className={`paper ${paperClass}`} style={clipStyle}>
        {body}
      </div>
    </div>
  )
}
