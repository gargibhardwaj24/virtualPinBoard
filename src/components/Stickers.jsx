/**
 * Collage stickers — the bits and bobs glued onto the pinterest papers.
 *
 * Drawn rather than photographed, for three reasons: they stay sharp at every
 * board zoom, they cost nothing in the localStorage blob, and they can take a
 * colour from the note's mood the way the rest of the stationery does.
 *
 * The gradient and pattern ids repeat across instances on purpose. Every
 * definition is identical, so a browser resolving `url(#id)` to the first one
 * in the document lands on the same paint either way — the same shortcut the
 * pushpin in Icons.jsx already takes.
 */

const STAR =
  'M30 4 36.8 20.7 54.7 22 40.9 33.6 45.3 50.8 30 41.5 14.7 50.8 19.1 33.6 5.3 22 23.2 20.7Z'

/** The chrome charm that hangs off the corner of the gingham note. */
export const StarCharm = ({ size = 52 }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
    <defs>
      <radialGradient id="chromeStar" cx="0.34" cy="0.26" r="0.85">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="0.3" stopColor="#e6eaee" />
        <stop offset="0.62" stopColor="#a4acb4" />
        <stop offset="0.85" stopColor="#767e87" />
        <stop offset="1" stopColor="#4f565e" />
      </radialGradient>
    </defs>
    {/* stroking with the fill is what rounds the points into a puffy charm */}
    <path
      d={STAR}
      fill="url(#chromeStar)"
      stroke="url(#chromeStar)"
      strokeWidth="7"
      strokeLinejoin="round"
    />
    <path
      d={STAR}
      fill="none"
      stroke="#5b636b"
      strokeWidth="1.1"
      strokeLinejoin="round"
      opacity="0.6"
    />
    <path d="M24 15 30 12.5 27.5 22 21 24Z" fill="#fff" opacity="0.6" />
    <path d="M33 34.5 42 32l-3 9-7-2.5Z" fill="#3f464e" opacity="0.26" />
  </svg>
)

/** A stitched fabric star — denim by default, gold if you ask for it. */
export const FabricStar = ({ size = 34, color = '#4E6A99', edge = '#33486E' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
    <path d={STAR} fill={color} stroke={color} strokeWidth="6" strokeLinejoin="round" />
    <path d={STAR} fill="none" stroke={edge} strokeWidth="1.2" strokeLinejoin="round" opacity="0.55" />
    <path
      d={STAR}
      fill="none"
      stroke="#fffaf0"
      strokeWidth="1.1"
      strokeDasharray="3 3.4"
      strokeLinejoin="round"
      opacity="0.8"
      transform="translate(30 30) scale(0.74) translate(-30 -30)"
    />
  </svg>
)

/** A four-hole button — wooden, or covered in gingham. */
export const Button = ({ size = 26, face = '#B5844C', rim = '#8A5F31', gingham = false }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    {gingham && (
      <defs>
        <pattern id="btnGingham" width="9" height="9" patternUnits="userSpaceOnUse">
          <rect width="9" height="9" fill="#fdfaf3" />
          <rect width="4.5" height="9" fill="#7D9CC8" opacity="0.55" />
          <rect width="9" height="4.5" fill="#7D9CC8" opacity="0.55" />
        </pattern>
      </defs>
    )}
    <circle cx="16" cy="16" r="15" fill={gingham ? 'url(#btnGingham)' : face} />
    <circle cx="16" cy="16" r="15" fill="none" stroke={rim} strokeWidth="1.2" opacity="0.7" />
    <circle cx="16" cy="16" r="11" fill="none" stroke={rim} strokeWidth="1" opacity="0.45" />
    <g fill="#4a3a26" opacity="0.72">
      <circle cx="12.4" cy="12.4" r="1.7" />
      <circle cx="19.6" cy="12.4" r="1.7" />
      <circle cx="12.4" cy="19.6" r="1.7" />
      <circle cx="19.6" cy="19.6" r="1.7" />
    </g>
    <path
      d="M6 11a11.5 11.5 0 0 1 8-6"
      fill="none"
      stroke="#fff"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.4"
    />
  </svg>
)

/** Gingham ribbon tied over a black one, the way the doily card wears it. */
export const Bow = ({ size = 62 }) => (
  <svg width={size} height={size * 0.76} viewBox="0 0 82 62" fill="none">
    <defs>
      <pattern id="bowGingham" width="8" height="8" patternUnits="userSpaceOnUse">
        <rect width="8" height="8" fill="#fdf4ee" />
        <rect width="4" height="8" fill="#CF4A5E" opacity="0.6" />
        <rect width="8" height="4" fill="#CF4A5E" opacity="0.6" />
      </pattern>
    </defs>
    {/* the black ribbon sits lower, so it reads as the one underneath */}
    <g fill="#231f22">
      <path d="M41 30C25 13 5 18 8 31c-3 13 17 16 33 1Z" />
      <path d="M41 30c16-17 36-12 33 1 3 13-17 16-33 1Z" />
      <path d="M36 34c-5 11-11 19-18 26l11-3c4-8 8-15 10-21Z" />
      <path d="M46 34c5 11 11 19 18 26l-11-3c-4-8-8-15-10-21Z" />
    </g>
    <g fill="url(#bowGingham)" stroke="#A83A4C" strokeWidth="1" strokeLinejoin="round">
      <path d="M41 26C26 10 7 15 10 27c-3 12 16 15 31 1Z" />
      <path d="M41 26c15-16 34-11 31 1 3 12-16 15-31 1Z" />
      <path d="M36 30c-5 10-10 18-16 24l10-3c4-7 7-14 9-19Z" />
      <path d="M46 30c5 10 10 18 16 24l-10-3c-4-7-7-14-9-19Z" />
    </g>
    <ellipse cx="41" cy="27" rx="7.5" ry="6.5" fill="url(#bowGingham)" stroke="#A83A4C" strokeWidth="1" />
  </svg>
)

/** The lily leaning on the corner of the blush collage. */
export const Lily = ({ size = 74 }) => (
  <svg width={size} height={size} viewBox="0 0 80 80" fill="none">
    <defs>
      <radialGradient id="lilyPetal" cx="0.5" cy="0.95" r="1">
        <stop offset="0" stopColor="#E4749F" />
        <stop offset="0.42" stopColor="#F2A6C2" />
        <stop offset="1" stopColor="#FDE6EE" />
      </radialGradient>
    </defs>
    <g transform="translate(40 40)">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M0 0C-9-11-11-27 0-37c11 10 9 26 0 37Z"
            fill="url(#lilyPetal)"
            stroke="#DD7EA1"
            strokeWidth="0.7"
          />
          <path d="M0-2v-31" stroke="#D46D95" strokeWidth="0.8" opacity="0.5" />
        </g>
      ))}
      {[-34, -12, 12, 34].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 0v-15" stroke="#C98A5E" strokeWidth="1.1" strokeLinecap="round" />
          <ellipse cx="0" cy="-16.5" rx="1.9" ry="3.4" fill="#A9663A" />
        </g>
      ))}
      <circle r="4" fill="#F6C4D6" />
    </g>
  </svg>
)

/** A cut-and-paste starburst for the poster board. */
export const Burst = ({ size = 46, color = '#F4CE38' }) => (
  <svg width={size} height={size} viewBox="0 0 60 60" fill="none">
    <path
      d="M59 31 40.6 34.9 49.6 49.8 34.4 40.9 30.5 59 26.1 41 11 49.6 19.4 34.4 1 30.5 19.6 25.9 10.6 11 26 19.5 30.2 1 34.5 19.4 49.4 10.7 40.7 26Z"
      fill={color}
      stroke={color}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
)

/** Halftone megaphone, shouting off the top corner of the poster. */
export const Megaphone = ({ size = 42 }) => (
  <svg width={size} height={size * 0.92} viewBox="0 0 48 44" fill="none">
    <defs>
      <pattern id="megaDots" width="4" height="4" patternUnits="userSpaceOnUse">
        <rect width="4" height="4" fill="#b9b9c0" />
        <circle cx="1.6" cy="1.6" r="1.15" fill="#5d5d67" />
      </pattern>
    </defs>
    <path
      d="M6 26 4 21l3-9 22-9 5 32-22-6Z"
      fill="url(#megaDots)"
      stroke="#3f3f48"
      strokeWidth="1.4"
      strokeLinejoin="round"
    />
    <path d="m10 25 3 13 7 2-3-13Z" fill="#8f8f99" stroke="#3f3f48" strokeWidth="1.3" strokeLinejoin="round" />
    <ellipse cx="31.5" cy="19" rx="3.6" ry="16" fill="#d6d6dc" stroke="#3f3f48" strokeWidth="1.4" />
    <g stroke="#F4CE38" strokeWidth="2.6" strokeLinecap="round">
      <path d="M39 12h5M39 20h6M39 28l5 3" />
    </g>
  </svg>
)

/**
 * A cut-out hand curling over the edge of the poster sheet.
 *
 * Fingers of equal length read as corrugated cardboard rather than a hand,
 * so they taper the way real ones do and the thumb comes in underneath.
 */
export const HandGrip = ({ size = 38, skin = '#DDA279', line = '#A9714B' }) => (
  <svg width={size} height={size * 1.35} viewBox="0 0 40 54" fill="none">
    <g stroke={line} strokeWidth="1.2" strokeLinejoin="round">
      {/* thumb, tucked below and behind */}
      <path d="M7 40c4 1 9 4 11 8 1.6 3.4-1.6 5.6-4.4 4L4 46Z" fill={skin} />
      {/* the back of the hand */}
      <path d="M1 6.5C1 3 3.4.8 7 .8h4c3.6 0 6 2.2 6 5.7v38c0 3.6-2.4 6-6 6H7c-3.6 0-6-2.4-6-6Z" fill={skin} />
      {/* index down to little finger, each one shorter than the last */}
      <rect x="9" y="5" width="27" height="8.6" rx="4.3" fill={skin} />
      <rect x="9" y="15.4" width="30" height="8.8" rx="4.4" fill={skin} />
      <rect x="9" y="26" width="28" height="8.6" rx="4.3" fill={skin} />
      <rect x="9" y="36.4" width="23" height="8" rx="4" fill={skin} />
    </g>
    {/* knuckle creases, just enough to break up the bars */}
    <g stroke={line} strokeWidth="0.9" strokeLinecap="round" opacity="0.4">
      <path d="M24 7.2v4.2M26 17.6v4.4M25 28.2v4.2M21 38.4v4" />
    </g>
  </svg>
)
