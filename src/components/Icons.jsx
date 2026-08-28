export const IconPlus = (p) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const IconX = (p) => (
  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" {...p}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
)

export const IconTrash = (p) => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 7h16M10 7V5h4v2M6 7l1 13h10l1-13" />
  </svg>
)

/** Big, filled dustbin used by the drag-to-delete zone. */
export const IconDustbin = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 7h16" />
    <path d="M9.5 7V5.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7" />
    <path d="M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9l.8-12" />
    <path d="M10 11v6M14 11v6" />
  </svg>
)

export const IconImage = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <rect x="3" y="4.5" width="18" height="15" rx="2.5" />
    <circle cx="8.5" cy="10" r="1.6" />
    <path d="M21 16l-5-5-6.5 8.5" />
  </svg>
)

export const IconTidy = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <rect x="3.5" y="3.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="3.5" width="7" height="10" rx="1.6" />
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.6" />
    <rect x="13.5" y="16.5" width="7" height="4" rx="1.6" />
  </svg>
)

export const IconPalette = (p) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" {...p}>
    <path d="M12 3.5c-4.7 0-8.5 3.6-8.5 8s3.8 8 8.5 8c1.3 0 2-.8 2-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.1 0-.9.8-1.7 1.8-1.7h1.4c2.4 0 4.3-1.9 4.3-4.2 0-3.4-3.4-6.1-8.5-6.1Z" />
    <circle cx="8" cy="10" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="12" cy="7.8" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="16" cy="10" r="1.1" fill="currentColor" stroke="none" />
  </svg>
)

export const IconPen = (p) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M4 20l4.5-1 9-9a2.1 2.1 0 0 0-3-3l-9 9L4 20Z" />
    <path d="M13.5 6.5l4 4" />
  </svg>
)

export const IconExpand = (p) => (
  <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5" />
  </svg>
)

export const IconArrowDown = (p) => (
  <svg viewBox="0 0 24 40" width="26" height="42" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" {...p}>
    <path d="M12 3c-4 8 4 14 0 22" strokeDasharray="3 4" />
    <path d="M7.5 21l4.5 6 4.5-6" />
  </svg>
)

/** A real-looking pushpin, drawn head-on from slightly above. */
export const Pushpin = ({ color = '#E45B6B', size = 30 }) => (
  <svg width={size} height={size * 1.05} viewBox="0 0 30 32" fill="none">
    <path d="M14.4 18.5 13 30.6c-.05.5.7.55.8.06l2.4-11.8-1.8-.36Z" fill="#B9AFA0" />
    <path d="M14.4 18.5 13 30.6c-.05.5.7.55.8.06l1.2-5.9-.6-6.26Z" fill="#8C8375" />
    <ellipse cx="15" cy="12" rx="9.2" ry="8.4" fill={color} />
    <ellipse cx="15" cy="12" rx="9.2" ry="8.4" fill="url(#pinShade)" />
    <ellipse cx="11.6" cy="8.2" rx="3.4" ry="2.4" fill="#fff" opacity="0.48" transform="rotate(-22 11.6 8.2)" />
    <ellipse cx="15" cy="16.6" rx="4.2" ry="2.5" fill="#000" opacity="0.16" />
    <defs>
      <radialGradient id="pinShade" cx="0.34" cy="0.28" r="0.85">
        <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
        <stop offset="0.55" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.3" />
      </radialGradient>
    </defs>
  </svg>
)

export const Paperclip = ({ size = 30 }) => (
  <svg width={size} height={size * 1.5} viewBox="0 0 30 45" fill="none">
    <path
      d="M9 30V11.5a5.5 5.5 0 0 1 11 0V32a8.5 8.5 0 0 1-17 0V13"
      stroke="#9AA3AC"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M9 30V11.5a5.5 5.5 0 0 1 11 0V32a8.5 8.5 0 0 1-17 0V13"
      stroke="#D6DCE2"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
  </svg>
)
